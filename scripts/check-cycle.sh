#!/bin/sh
# Gate for a cycle: every report it needs must exist and end in an approving verdict.
# Usage: check-cycle.sh [NN]   (default: the highest-numbered cycle)
# Exit 0 when the cycle may be published, 1 otherwise.
#
# What it needs comes from the change records that name the cycle. The highest risk counts:
#   high, or not said   verify, review, security, qa
#   medium              verify, review, qa
#   low                 verify, qa
# and first-use when one of them says `first_use: yes`. verify.md needs a row for every entry of `targets` in
# config.yml; a change that is closed keeps the ones it was proven on. `cycle.checks: all` in config.yml, or
# `checks: all` in the organization policy, asks for the three checks whatever the risk.

dir=".develop/cycles"
[ -d "$dir" ] || { echo "No $dir here. Run this from the project root."; exit 1; }

n="$1"
if [ -z "$n" ]; then
  n=$(ls "$dir" 2>/dev/null | grep -E '^[0-9]+$' | sort -n | tail -1)
fi
[ -n "$n" ] && [ -d "$dir/$n" ] || { echo "Cycle '$n' not found in $dir."; exit 1; }

fail=0
check() { # file, approving word
  f="$dir/$n/$1"
  if [ ! -f "$f" ]; then
    echo "MISSING  $f"; fail=1; return
  fi
  last=$(grep -E '^`?VERDICT:' "$f" | tail -1 | tr -d '`\r')
  case "$last" in
    "VERDICT: $2") echo "OK       $f ($last)" ;;
    "") echo "NO VERDICT  $f"; fail=1 ;;
    *) echo "BLOCKED  $f ($last)"; fail=1 ;;
  esac
}

fmv() { awk -v k="$2" 'NR == 1 && $0 == "---" { f = 1; next } f && $0 == "---" { exit } f && index($0, k ":") == 1 { sub("^" k ": *", ""); sub(/ *#.*/, ""); sub(/[ \r]+$/, ""); print; exit }' "$1"; }
now=$([ -f .develop/config.yml ] && awk '/^targets:/ { sub(/^targets: */, ""); sub(/ *#.*/, ""); gsub(/[\[\]" \r]/, ""); print; exit }' .develop/config.yml)
level=0; first=no; found=0; targets=
for f in .develop/changes/C-*.md; do
  [ -f "$f" ] || continue
  fmv "$f" cycles | tr -d '[]' | tr ',' '\n' | awk -v n="$n" '$1 != "" && $1 + 0 == n + 0 { ok = 1 } END { exit !ok }' || continue
  found=1
  case "$(fmv "$f" risk)" in low) r=1 ;; medium) r=2 ;; *) r=3 ;; esac
  [ "$r" -gt "$level" ] && level=$r
  [ "$(fmv "$f" first_use)" = yes ] && first=yes
  case "$(fmv "$f" status)" in *accepted*) targets="$targets,$(fmv "$f" targets | tr -d '[] ')" ;; *) targets="$targets,$now" ;; esac
done
[ "$found" = 1 ] || level=3
P=${DEVELOP_POLICY:-.develop/policy.yml}
if [ -f "$P" ] && grep -Eq '^checks: *all' "$P"; then level=3; fi
if [ -f .develop/config.yml ] && awk '/^cycle:/ { p = 1; next } p && /^[^ #]/ { p = 0 } p && /^ +checks: *all/ { ok = 1 } END { exit !ok }' .develop/config.yml; then level=3; fi

check verify.md PASSED
for t in $(printf '%s' "$targets" | tr ',' '\n' | sort -u); do
  if [ -f "$dir/$n/verify.md" ] && grep -Eqi "^\| *target: *$t *\|.*\| *passed *\|" "$dir/$n/verify.md"; then echo "OK       target $t"
  else echo "MISSING  target $t: verify.md needs the row | target: $t | <the run or command that proves it> | passed | |"; fail=1; fi
done
if [ "$level" -ge 2 ]; then check review.md APPROVED; fi
if [ "$level" -ge 3 ]; then check security.md APPROVED; fi
check qa.md APPROVED
if [ "$first" = yes ]; then
  if grep -Eq '^`?VERDICT: NOT RUN`? *$' "$dir/$n/first-use.md" 2>/dev/null; then echo "NOTE     nobody new tried it: $dir/$n/first-use.md says why. It has to be done before a release"
  else check first-use.md APPROVED; fi
fi
# A check that was not needed but was made, and refuses, counts.
for r in review security first-use; do
  [ -f "$dir/$n/$r.md" ] && grep -Eq '^`?VERDICT: REJECTED`? *$' "$dir/$n/$r.md" && [ "$(grep -E '^`?VERDICT:' "$dir/$n/$r.md" | tail -1 | tr -d '`\r ')" = "VERDICT:REJECTED" ] && { [ "$fail" = 1 ] || echo "BLOCKED  $dir/$n/$r.md refuses the cycle"; fail=1; }
done

if [ "$fail" -eq 0 ]; then
  echo "Cycle $n: gate passed."
else
  echo "Cycle $n: gate NOT passed."
fi
exit "$fail"
