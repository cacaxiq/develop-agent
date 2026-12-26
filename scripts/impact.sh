#!/bin/sh
# Lists every spec affected by a change to one spec: all that depend on it, directly or not.
#   impact.sh SP-003
[ -n "$1" ] || { echo "usage: impact.sh <spec id>" >&2; exit 1; }
set --  "$1" .develop/specs/SP-*.md
[ -f "$2" ] || { echo "No specs in .develop/specs/." >&2; exit 1; }
id=$1; shift
awk -v root="$id" '
  FNR == 1 { fm = 0 }
  $0 == "---" { fm++; next }
  fm == 1 && /^id:/ { cur = $2 }
  fm == 1 && /^title:/ { sub(/^title: */, ""); title[cur] = $0 }
  fm == 1 && /^status:/ { sub(/^status: */, ""); sub(/ *#.*/, ""); status[cur] = $0 }
  fm == 1 && /^depends_on:/ { s = $0; sub(/^depends_on: */, "", s); sub(/ *#.*/, "", s); gsub(/[\[\] ]/, "", s); deps[cur] = s }
  END {
    if (!(root in status)) { print "Unknown spec: " root; exit 1 }
    hit[root] = 0; changed = 1
    while (changed) { changed = 0
      for (s in deps) if (!(s in hit)) { n = split(deps[s], d, ","); for (i = 1; i <= n; i++) if (d[i] in hit) { hit[s] = hit[d[i]] + 1; changed = 1; break } } }
    count = 0
    for (s in hit) if (s != root) { count++
      printf "%s | distance %d | %s | %s%s\n", s, hit[s], status[s], title[s], (status[s] ~ /accepted/ ? " | ACCEPTED: must be re-verified" : (status[s] ~ /progress/ ? " | IN PROGRESS: stop and re-plan" : "")) }
    if (!count) print "No other spec depends on " root "."
  }' "$@" | sort
