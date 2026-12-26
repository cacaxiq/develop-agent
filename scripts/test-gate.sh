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

printf 'budget:\n  tokens_total: 1000\n  warn_at: 80\n' > .develop/config.yml
sh "$here/board.sh" cost dev-backend 500 SP-001 >/dev/null || fail "cost under the limit was refused"
rc=0; sh "$here/board.sh" cost dev-backend 600 SP-001 >/dev/null || rc=$?
[ "$rc" -eq 3 ] || fail "cost over the limit did not exit 3"
grep -q '"tokens":1100' .develop/board/state.js || fail "board state does not carry the cost"
grep -q 'window.DEVELOP_STATE' .develop/board/state.js || fail "board state was not written"

sh "$here/ledger.sh" seal 01 >/dev/null
sh "$here/ledger.sh" verify >/dev/null || fail "ledger refused untouched records"
printf '# report\n\nVERDICT: APPROVED\n\nedited later\n' > .develop/cycles/01/qa.md
sh "$here/ledger.sh" verify >/dev/null && fail "ledger missed an edited report"
sh "$here/ledger.sh" seal 01 >/dev/null
sed -i.bak '1s/|[0-9a-f]*|/|0000|/' .develop/ledger.log
sh "$here/ledger.sh" verify >/dev/null && fail "ledger missed a rewritten line"

echo "OK  gate, guard, board and ledger behave as expected"
