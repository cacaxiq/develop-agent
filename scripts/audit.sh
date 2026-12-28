#!/bin/sh
# Audits a project without any AI: evidence integrity, traceability, approvals,
# organization policy and budget. Meant to run in CI as a required check.
# Exit 0 when everything holds, 1 otherwise.
#
# Policy file: $DEVELOP_POLICY if set, else .develop/policy.yml.

D=.develop
here=$(cd "$(dirname "$0")" && pwd)
[ -d "$D" ] || { echo "No .develop/ here."; exit 1; }
P=${DEVELOP_POLICY:-$D/policy.yml}
fail=0
ok() { echo "PASS  $1"; }
bad() { echo "FAIL  $1"; fail=1; }

top() { [ -f "$1" ] && awk -v k="$2" '$0 ~ "^" k ":" { sub("^" k ": *", ""); sub(/ *#.*/, ""); gsub(/[\[\]" _]/, ""); print; exit }' "$1"; }
sub2() { [ -f "$1" ] && awk -v s="$2" -v k="$3" '$0 ~ "^" s ":" { p = 1; next } p && /^[^ #]/ { p = 0 } p && $0 ~ "^ +" k ":" { sub("^ +" k ": *", ""); sub(/ *#.*/, ""); gsub(/[\[\]" _]/, ""); print; exit }' "$1"; }
fmv() { awk -v k="$2" 'NR == 1 && $0 == "---" { f = 1; next } f && $0 == "---" { exit } f && $0 ~ "^" k ":" { sub("^" k ": *", ""); sub(/ *#.*/, ""); print; exit }' "$1"; }

# 1. evidence integrity
if sh "$here/ledger.sh" verify >/tmp/develop-ledger.$$ 2>&1; then ok "ledger: $(tail -1 /tmp/develop-ledger.$$)"; else bad "ledger: $(grep -E 'BROKEN|CHANGED|MISSING' /tmp/develop-ledger.$$ | head -3 | tr '\n' ';')"; fi
rm -f /tmp/develop-ledger.$$

# 2. traceability: every accepted spec has a closed change record; every closed change record, with a spec or
#    without, names the commits that did it and a cycle whose gate passes
started=0
for f in "$D"/specs/SP-*.md; do
  [ -f "$f" ] || continue
  id=$(fmv "$f" id); st=$(fmv "$f" status); ty=$(fmv "$f" type)
  case "$st" in *progress*|*accepted*) [ "$ty" = existing ] || started=1 ;; esac
  case "$st" in *accepted*) ;; *) continue ;; esac
  [ "$ty" = existing ] && continue
  has=0; done=0
  for c in "$D"/changes/*.md; do
    [ -f "$c" ] && [ "$(fmv "$c" spec)" = "$id" ] || continue
    has=1; case "$(fmv "$c" status)" in *accepted*) done=1 ;; esac
  done
  if [ $has = 0 ]; then bad "$id is accepted but has no change record"
  elif [ $done = 0 ]; then bad "$id is accepted but its change record is not closed"; fi
done
closed=0
for c in "$D"/changes/*.md; do
  [ -f "$c" ] || continue
  case "$(fmv "$c" status)" in *accepted*) ;; *) continue ;; esac
  closed=1; cid=$(fmv "$c" id); sp=$(fmv "$c" spec); id="$cid${sp:+ ($sp)}"
  if [ -z "$sp" ] && [ -z "$(fmv "$c" cycles | tr -d '[] ')" ] && [ -z "$(fmv "$c" commits | tr -d '[] ')" ]; then
    echo "NOTE  $id: closed with no spec, cycle or commit; it can only have changed records, not the product"; continue
  fi
  [ -n "$(fmv "$c" commits | tr -d '[] ')" ] || bad "$id: ${c#$D/} names no commit"
  for h in $(fmv "$c" commits | tr -d '[]' | tr ',' ' '); do
    git cat-file -e "$h^{commit}" 2>/dev/null || { echo "NOTE  $id: commit $h is not in this clone; its message was not checked"; continue; }
    git log -1 --format=%B "$h" | grep -Eq "$cid${sp:+|$sp}" && ok "$id: commit $h names its spec or change" || bad "$id: commit $h names neither the spec nor the change record"
  done
  last=$(fmv "$c" cycles | tr -d '[] ' | awk -F, '{ print $NF }')
  if [ -z "$last" ]; then bad "$id: ${c#$D/} names no cycle"
  elif sh "$here/check-cycle.sh" "$last" >/dev/null 2>&1; then ok "$id traced: ${c#$D/}, cycle $last gate passed"
  else bad "$id: cycle $last does not pass the gate"; fi
done
[ $closed = 0 ] || [ -s "$D/ledger.log" ] || bad "there are closed change records and no ledger: nothing proves that the evidence is as it was"

# 3. approvals recorded
req=$(top "$P" required_approvals); [ -n "$req" ] || req="pitch,architecture,specs,foundation"
if [ "$started" -eq 1 ]; then
  for a in $(echo "$req" | tr ',' ' '); do
    [ "$a" = production ] && continue
    if grep -q "|$a|approved|" "$D/approvals.log" 2>/dev/null; then ok "approval recorded: $a"; else bad "no recorded approval for: $a"; fi
  done
fi

# 4. organization policy
if [ -f "$P" ]; then
  for layer in backend frontend database mobile desktop; do
    allow=$(sub2 "$P" stack_allowed "$layer"); have=$(sub2 "$D/config.yml" stack "$layer")
    [ -n "$allow" ] && [ -n "$have" ] || continue
    case ",$allow," in *",$have,"*) ok "policy: $layer stack '$have' is allowed" ;; *) bad "policy: $layer stack '$have' is not in the allowed list ($allow)" ;; esac
  done
  rank() { case "$1" in low) echo 1 ;; medium) echo 2 ;; high) echo 3 ;; critical) echo 4 ;; *) echo 3 ;; esac; }
  pb=$(top "$P" security_block_on); cb=$(sub2 "$D/config.yml" security block_on)
  if [ -n "$pb" ]; then
    if [ "$(rank "${cb:-high}")" -le "$(rank "$pb")" ]; then ok "policy: security blocks at '${cb:-high}' (required: $pb or stricter)"; else bad "policy: security must block at '$pb' or stricter, project blocks at '$cb'"; fi
  fi
  pm=$(top "$P" budget_max_tokens_total); cm=$(sub2 "$D/config.yml" budget tokens_total)
  if [ -n "$pm" ]; then
    if [ -z "$cm" ]; then bad "policy: a token budget is required (max $pm), none is set"
    elif [ "$cm" -le "$pm" ]; then ok "policy: budget $cm within the organization maximum $pm"; else bad "policy: budget $cm exceeds the organization maximum $pm"; fi
  fi
else
  echo "NOTE  no policy file ($P); organization rules not checked"
fi

# 5. budget
lim=$(sub2 "$D/config.yml" budget tokens_total)
if [ -n "$lim" ] && [ -f "$D/cost.log" ]; then
  spent=$(awk -F'|' '{ s += $4 } END { print s + 0 }' "$D/cost.log")
  if [ "$spent" -le "$lim" ]; then ok "budget: $spent of $lim tokens"; else bad "budget: $spent tokens spent, limit $lim"; fi
fi

[ "$fail" -eq 0 ] && echo "AUDIT PASSED" || echo "AUDIT FAILED"
exit "$fail"
