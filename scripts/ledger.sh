#!/bin/sh
# Tamper-evident ledger for the evidence of a project.
#
#   ledger.sh seal [NN]   records the SHA-256 of every report of cycle NN (default: the latest)
#                         and of the closed change records, chained to the previous entry
#   ledger.sh verify      checks the chain and that no sealed file changed afterwards
#
# .develop/ledger.log lines:  time|file|sha256 of the file|sha256 of the previous line
# Editing a sealed report, or any earlier line, breaks the chain and `verify` fails.
# This makes changes detectable. It is enforceable only where the developer cannot
# rewrite history: run `verify` in CI on a protected branch (see docs/workflow.md).

D=.develop
L=$D/ledger.log
[ -d "$D" ] || { echo "No .develop/ here. Run this from the project root." >&2; exit 1; }
if command -v sha256sum >/dev/null 2>&1; then sum() { sha256sum | cut -d' ' -f1; }
elif command -v shasum >/dev/null 2>&1; then sum() { shasum -a 256 | cut -d' ' -f1; }
else echo "Neither sha256sum nor shasum is available." >&2; exit 1; fi

case "$1" in
  seal)
    n=$2
    [ -n "$n" ] || n=$(ls "$D/cycles" 2>/dev/null | grep -E '^[0-9]+$' | sort -n | tail -1)
    touch "$L"; count=0
    for f in "$D/cycles/$n"/*.md "$D"/changes/*.md "$D"/security/*.md; do
      [ -f "$f" ] || continue
      # A change record is evidence once it is closed; until then it is still being written.
      case "$f" in "$D"/changes/*) grep -Eq '^status: *(accepted|rejected|cancelled)' "$f" || continue ;; esac
      h=$(sum < "$f")
      last=$(grep -F "|${f#.develop/}|" "$L" | tail -1 | cut -d'|' -f3)
      [ "$last" = "$h" ] && continue
      prev=$(tail -1 "$L" | sum)
      printf '%s|%s|%s|%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "${f#.develop/}" "$h" "$prev" >> "$L"
      count=$((count + 1))
    done
    echo "sealed $count record(s) in $L"
    ;;
  verify)
    [ -f "$L" ] || { echo "No ledger yet."; exit 0; }
    fail=0; prevline=""; i=0
    while IFS= read -r line; do
      i=$((i + 1))
      want=$(printf '%s\n' "$prevline" | sum); [ $i -eq 1 ] && want=$(printf '' | sum)
      got=$(printf '%s' "$line" | cut -d'|' -f4)
      [ "$got" = "$want" ] || { echo "BROKEN CHAIN at ledger line $i"; fail=1; }
      prevline=$line
    done < "$L"
    # the newest entry of each file must match the file as it is now
    for f in $(cut -d'|' -f2 "$L" | sort -u); do
      want=$(grep -F "|$f|" "$L" | tail -1 | cut -d'|' -f3)
      if [ ! -f "$D/$f" ]; then echo "MISSING  $f (sealed, now deleted)"; fail=1
      elif [ "$(sum < "$D/$f")" != "$want" ]; then echo "CHANGED  $f (differs from what was sealed)"; fail=1; fi
    done
    [ $fail -eq 0 ] && echo "Ledger intact: $i entries, every sealed record unchanged."
    exit $fail
    ;;
  *) echo "usage: ledger.sh seal [NN] | verify" >&2; exit 1 ;;
esac
