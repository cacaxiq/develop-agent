#!/bin/sh
# Gate for a cycle: every report must exist and end in an approving verdict.
# Usage: check-cycle.sh [NN]   (default: the highest-numbered cycle)
# Exit 0 when the cycle may be published, 1 otherwise.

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

check verify.md PASSED
check review.md APPROVED
check security.md APPROVED
check qa.md APPROVED

if [ "$fail" -eq 0 ]; then
  echo "Cycle $n: gate passed."
else
  echo "Cycle $n: gate NOT passed."
fi
exit "$fail"
