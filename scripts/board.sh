#!/bin/sh
# Records team activity and rebuilds the board's data from the project records.
# Run from the project root (the folder that contains .develop/).
#
#   board.sh agent <name> <idle|working|done|blocked> [what it is doing]
#   board.sh event <from> <to> <reference> <text>
#   board.sh finding <from> <to> <type> <reference> <summary>
#   board.sh skill <agent> <skill>       the skill the agent is using now
#   board.sh resolve <finding number>
#   board.sh approve <what> <approved|rejected> [note]   records who decided, in approvals.log
#   board.sh cost <agent> <tokens> [reference] [model]   records usage; exit 3 when a budget limit is reached
#   board.sh refresh
#
# POSIX sh and awk only. Data lives in plain text next to the records:
#   .develop/activity.log        time|from|to|reference|text   (append-only)
#   .develop/board/agents.txt    name|status|doing
#   .develop/board/findings.txt  number|open or closed|from|to|type|reference|summary
#   .develop/board/skills.txt   time|agent|skill
#   .develop/cost.log            time|agent|reference|tokens|model   (append-only; older lines have no model)

D=.develop
B=$D/board
[ -d "$D" ] || { echo "No .develop/ here. Run this from the project root." >&2; exit 1; }
mkdir -p "$B"
touch "$B/agents.txt" "$B/findings.txt" "$B/skills.txt" "$D/activity.log" "$D/cost.log"

# budget: project config first, then the user preferences
budget() { # key
  for f in "$D/config.yml" "$HOME/.develop/preferences.yml"; do
    [ -f "$f" ] || continue
    v=$(awk -v k="$1" '/^budget:/{p=1;next} p&&/^[^ #]/{p=0} p{ i=index($0,":"); key=substr($0,1,i-1); gsub(/ /,"",key); if(key==k){ val=substr($0,i+1); sub(/#.*$/,"",val); gsub(/[ _,\r]/,"",val); print val; exit } }' "$f")
    [ -n "$v" ] && { printf '%s' "$v"; return; }
  done
}
LIMIT_TOTAL=$(budget tokens_total); LIMIT_SPEC=$(budget tokens_per_spec); WARN_AT=$(budget warn_at); WARN_AT=${WARN_AT:-80}
over=0

now() { date -u +%Y-%m-%dT%H:%M:%SZ; }
clean() { printf '%s' "$*" | tr '\n|' '  '; }

cmd=$1
[ $# -gt 0 ] && shift
case "$cmd" in
  agent)
    [ $# -ge 2 ] || { echo "usage: board.sh agent <name> <status> [doing]" >&2; exit 1; }
    name=$1; status=$2; shift 2
    case "$status" in idle|working|done|blocked) ;; *) echo "status must be idle, working, done or blocked" >&2; exit 1 ;; esac
    doing=$(clean "$@")
    grep -v "^$name|" "$B/agents.txt" > "$B/agents.tmp" 2>/dev/null
    printf '%s|%s|%s\n' "$name" "$status" "$doing" >> "$B/agents.tmp"
    mv "$B/agents.tmp" "$B/agents.txt"
    ;;
  event)
    [ $# -ge 4 ] || { echo "usage: board.sh event <from> <to> <reference> <text>" >&2; exit 1; }
    from=$1; to=$2; ref=$3; shift 3
    printf '%s|%s|%s|%s|%s\n' "$(now)" "$from" "$to" "$ref" "$(clean "$@")" >> "$D/activity.log"
    ;;
  finding)
    [ $# -ge 5 ] || { echo "usage: board.sh finding <from> <to> <type> <reference> <summary>" >&2; exit 1; }
    from=$1; to=$2; type=$3; ref=$4; shift 4
    n=$(($(wc -l < "$B/findings.txt") + 1))
    text=$(clean "$@")
    printf '%s|open|%s|%s|%s|%s|%s\n' "$n" "$from" "$to" "$type" "$ref" "$text" >> "$B/findings.txt"
    printf '%s|%s|%s|%s|%s\n' "$(now)" "$from" "$to" "$ref" "Finding $n ($type): $text" >> "$D/activity.log"
    echo "finding $n"
    ;;
  skill)
    [ $# -ge 2 ] || { echo "usage: board.sh skill <agent> <skill>" >&2; exit 1; }
    printf '%s|%s|%s\n' "$(now)" "$(clean "$1")" "$(clean "${2#develop:}")" >> "$B/skills.txt"
    ;;
  resolve)
    [ $# -ge 1 ] || { echo "usage: board.sh resolve <finding number>" >&2; exit 1; }
    awk -F'|' -v n="$1" 'BEGIN{OFS="|"} $1==n{$2="closed"} {print}' "$B/findings.txt" > "$B/findings.tmp" && mv "$B/findings.tmp" "$B/findings.txt"
    printf '%s|%s|%s|%s|%s\n' "$(now)" "team" "" "" "Finding $1 resolved" >> "$D/activity.log"
    ;;
  approve)
    [ $# -ge 2 ] || { echo "usage: board.sh approve <what> <approved|rejected> [note]" >&2; exit 1; }
    what=$1; dec=$2; shift 2
    case "$dec" in approved|rejected) ;; *) echo "decision must be approved or rejected" >&2; exit 1 ;; esac
    who=${DEVELOP_APPROVER:-project owner}   # the person, never the agent or the machine account
    printf '%s|%s|%s|%s|%s\n' "$(now)" "$what" "$dec" "$(clean "$who")" "$(clean "$@")" >> "$D/approvals.log"
    printf '%s|%s|%s|%s|%s\n' "$(now)" "user" "team" "$what" "$what $dec by $(clean "$who")" >> "$D/activity.log"
    ;;
  cost)
    [ $# -ge 2 ] || { echo "usage: board.sh cost <agent> <tokens> [reference] [model]" >&2; exit 1; }
    case "$2" in ''|*[!0-9]*) echo "tokens must be a whole number" >&2; exit 1 ;; esac
    printf '%s|%s|%s|%s%s\n' "$(now)" "$1" "$3" "$2" "${4:+|$(clean "$4")}" >> "$D/cost.log"
    total=$(awk -F'|' '{ s += $4 } END { print s + 0 }' "$D/cost.log")
    spec=$(awk -F'|' -v r="$3" '$3 == r { s += $4 } END { print s + 0 }' "$D/cost.log")
    msg="Tokens: $total spent in the project"
    if [ -n "$LIMIT_TOTAL" ]; then
      pct=$((total * 100 / LIMIT_TOTAL)); msg="$msg, $pct% of the $LIMIT_TOTAL limit"
      [ "$pct" -ge 100 ] && over=1
      [ "$pct" -ge "$WARN_AT" ] && [ "$pct" -lt 100 ] && msg="$msg (WARNING: past $WARN_AT%)"
    fi
    if [ -n "$3" ] && [ -n "$LIMIT_SPEC" ]; then
      pct=$((spec * 100 / LIMIT_SPEC)); msg="$msg; $3: $spec, $pct% of the $LIMIT_SPEC per-spec limit"
      [ "$pct" -ge 100 ] && over=1
      [ "$pct" -ge "$WARN_AT" ] && [ "$pct" -lt 100 ] && msg="$msg (WARNING: past $WARN_AT%)"
    fi
    echo "$msg"
    [ "$over" -eq 1 ] && echo "LIMIT REACHED: stop delegating and ask the user how to proceed."
    ;;
  refresh|"") ;;
  *) echo "unknown command: $cmd" >&2; exit 1 ;;
esac

# ---- rebuild state.js -------------------------------------------------------

JSON_LIB='
function esc(s,   i, c, out) {
  out = ""
  for (i = 1; i <= length(s); i++) {
    c = substr(s, i, 1)
    if (c == "\\") out = out "\\\\"
    else if (c == "\"") out = out "\\\""
    else if (c < " ") out = out " "
    else out = out c
  }
  return out
}
function trim(s) { sub(/^[ \t\r]+/, "", s); sub(/[ \t\r]+$/, "", s); return s }
'

# Every record file as an object: frontmatter keys, its path, and its sections.
records() {
  dir=$1
  set --
  for f in "$dir"/*.md; do [ -f "$f" ] && [ "$(basename "$f")" != plan.md ] && set -- "$@" "$f"; done
  [ $# -gt 0 ] || return 0
  awk "$JSON_LIB"'
    function flush() {
      if (!started) return
      if (sec != "") { secs = secs (secs == "" ? "" : ",") "\"" esc(sec) "\":\"" text "\"" }
      printf "%s{%s\"file\":\"%s\",\"sections\":{%s}}", (count++ ? "," : ""), fields, esc(file), secs
    }
    FNR == 1 { flush(); started = 1; file = FILENAME; sub(/^\.develop\//, "", file); fields = ""; secs = ""; sec = ""; text = ""; fm = 0; len = 0 }
    { sub(/\r$/, "") }
    FNR == 1 && $0 == "---" { fm = 1; next }
    fm == 1 && $0 == "---" { fm = 2; next }
    fm == 1 {
      i = index($0, ":")
      if (i > 1 && substr($0, 1, 1) != " " && substr($0, 1, 1) != "#") {
        key = trim(substr($0, 1, i - 1)); val = substr($0, i + 1)
        sub(/[ \t]+#.*$/, "", val); val = trim(val)
        if (val ~ /^".*"$/ || val ~ /^\047.*\047$/) val = substr(val, 2, length(val) - 2)
        fields = fields "\"" esc(key) "\":\"" esc(val) "\","
      }
      next
    }
    /^## / {
      if (sec != "") { secs = secs (secs == "" ? "" : ",") "\"" esc(sec) "\":\"" text "\"" }
      sec = trim(substr($0, 4)); text = ""; len = 0; next
    }
    sec != "" {
      if ($0 ~ /^<!--.*-->$/) next
      if (len > 1200) next
      line = trim($0)
      if (line == "" && text == "") next
      text = text (text == "" ? "" : "\\n") esc(line); len += length(line)
    }
    END { flush() }
  ' "$@"
}

reports() {
  for f in "$D"/cycles/*/*.md; do
    [ -f "$f" ] || continue
    c=$(basename "$(dirname "$f")"); n=$(basename "$f" .md)
    v=$(grep -E '^`?VERDICT:' "$f" | tail -1 | tr -d '`\r' | sed 's/^VERDICT: *//')
    printf '%s|%s|%s|%s\n' "$c" "$n" "$v" "${f#.develop/}"
  done | awk -F'|' "$JSON_LIB"'{ printf "%s{\"cycle\":\"%s\",\"name\":\"%s\",\"verdict\":\"%s\",\"file\":\"%s\"}", (NR > 1 ? "," : ""), esc($1), esc($2), esc($3), esc($4) }'
}

field() { # label in state.md, e.g. "Current phase"
  [ -f "$D/state.md" ] || return 0
  grep -m1 -E "^- \*\*$1:\*\*" "$D/state.md" | sed -E "s/^- \*\*$1:\*\* *//" | tr -d '\r'
}
project=$( [ -f "$D/config.yml" ] && awk '/^project:/{p=1;next} p&&/^[^ ]/{p=0} p&&/^ +name:/{sub(/^ +name: */,"");sub(/ +#.*$/,"");print;exit}' "$D/config.yml" | tr -d '\r"')
q() { printf '%s' "$1" | awk "$JSON_LIB"'{ printf "%s", esc($0) }'; }

{
  printf 'window.DEVELOP_STATE = {\n'
  printf '"project":"%s","phase":"%s","cycle":"%s","spec":"%s","updatedAt":"%s",\n' \
    "$(q "$project")" "$(q "$(field 'Current phase')")" "$(q "$(field 'Cycle')")" "$(q "$(field 'Spec')")" "$(now)"
  team=$(sed -n 's/^team: *\[\(.*\)\].*/\1/p' "$D/config.yml" 2>/dev/null | head -1 | tr -d ' "\r')
  printf '"team":"%s",\n' "$(q "$team")"
  printf '"agents":{'
  awk -F'|' "$JSON_LIB"'NF >= 2 { printf "%s\"%s\":{\"status\":\"%s\",\"doing\":\"%s\"}", (n++ ? "," : ""), esc($1), esc($2), esc($3) }' "$B/agents.txt"
  printf '},\n"skills":['
  awk -F'|' "$JSON_LIB"'NF >= 3 { k = $2 "|" $3; c[k]++; last[$2] = $3; if (c[k] == 1) o[++n] = k }
    END { for (i = 1; i <= n; i++) { split(o[i], a, "|"); printf "%s{\"agent\":\"%s\",\"skill\":\"%s\",\"uses\":%d,\"last\":%s}", (i > 1 ? "," : ""), esc(a[1]), esc(a[2]), c[o[i]], (last[a[1]] == a[2] ? "true" : "false") } }' "$B/skills.txt"
  printf '],\n"stories":['; records "$D/stories"
  printf '],\n"specs":['; records "$D/specs"
  printf '],\n"tasks":['; records "$D/tasks"
  printf '],\n"changes":['; records "$D/changes"
  printf '],\n"decisions":['; records "$D/adr"
  printf '],\n"reports":['; reports
  printf '],\n"findings":['
  awk -F'|' "$JSON_LIB"'$2 == "open" { printf "%s{\"n\":\"%s\",\"from\":\"%s\",\"to\":\"%s\",\"type\":\"%s\",\"ref\":\"%s\",\"summary\":\"%s\"}", (n++ ? "," : ""), esc($1), esc($3), esc($4), esc($5), esc($6), esc($7) }' "$B/findings.txt"
  printf '],\n"events":['
  tail -n 200 "$D/activity.log" | awk -F'|' "$JSON_LIB"'NF >= 5 { printf "%s{\"time\":\"%s\",\"from\":\"%s\",\"to\":\"%s\",\"ref\":\"%s\",\"text\":\"%s\"}", (n++ ? "," : ""), esc($1), esc($2), esc($3), esc($4), esc($5) }'
  printf '],\n"cost":{"limitTotal":"%s","limitSpec":"%s","warnAt":"%s","entries":[' "$LIMIT_TOTAL" "$LIMIT_SPEC" "$WARN_AT"
  awk -F'|' "$JSON_LIB"'NF >= 4 { k = $2 SUBSEP $3; if (!(k in t)) { order[++n] = k }; t[k] += $4 }
    END { for (i = 1; i <= n; i++) { split(order[i], a, SUBSEP); printf "%s{\"agent\":\"%s\",\"ref\":\"%s\",\"tokens\":%d}", (i > 1 ? "," : ""), esc(a[1]), esc(a[2]), t[order[i]] } }' "$D/cost.log"
  printf ']}\n};\n'
} > "$B/state.tmp" && mv "$B/state.tmp" "$B/state.js"

[ "$over" -eq 1 ] && exit 3
exit 0
