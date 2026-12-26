#!/bin/sh
# Tests scripts/check-cycle.sh and scripts/guard-commit.sh in a throwaway project.
set -e
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
fail() { echo "FAIL  $1"; exit 1; }

mkdir -p .develop/cycles/01
sh "$here/check-cycle.sh" >/dev/null && fail "gate passed with no reports"
for f in verify:PASSED review:APPROVED security:APPROVED qa:REJECTED; do
  printf '# report\n\nVERDICT: %s\n' "${f#*:}" > ".develop/cycles/01/${f%%:*}.md"
done
sh "$here/check-cycle.sh" 01 >/dev/null && fail "gate passed with a rejected QA"
printf '# report\n\nVERDICT: APPROVED | REJECTED\n' > .develop/cycles/01/qa.md
sh "$here/check-cycle.sh" 01 >/dev/null && fail "gate passed with an unfilled template"
printf '# report\n\n`VERDICT: APPROVED`\n' > .develop/cycles/01/qa.md
sh "$here/check-cycle.sh" 01 >/dev/null || fail "gate refused an approved cycle"

git init -q .
commit='{"tool_name":"Bash","tool_input":{"command":"git commit -m x"}}'
echo ok > a.txt && git add a.txt
printf '%s' "$commit" | sh "$here/guard-commit.sh" 2>/dev/null || fail "guard blocked a clean commit"
echo 'TOKEN=x' > .env && git add -f .env
printf '%s' "$commit" | sh "$here/guard-commit.sh" 2>/dev/null && fail "guard allowed a .env file"
printf '%s' "$commit" | DEVELOP_HOOKS=off sh "$here/guard-commit.sh" 2>/dev/null || fail "guard ignored DEVELOP_HOOKS=off"
printf '{"tool_input":{"command":"ls"}}' | sh "$here/guard-commit.sh" 2>/dev/null || fail "guard blocked an unrelated command"

echo "OK  gate and guard behave as expected"
