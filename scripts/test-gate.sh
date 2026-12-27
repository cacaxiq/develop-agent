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
# A key is refused; a file name such as task-... or ask-... is not one. Joined here so that this file holds no key.
tail=$(printf '%s' "again-and-order-in-the-list-of-movements")
printf 'see [[T-061-undo-ask-%s]]\n' "$tail" > note.md; git add note.md
printf '%s' "$commit" | sh "$here/guard-commit.sh" 2>/dev/null || fail "guard took a file name for a key"
for before in "" "key=" "\""; do
  printf '%ssk-%s\n' "$before" "$tail" > note.md; git add note.md
  printf '%s' "$commit" | sh "$here/guard-commit.sh" 2>/dev/null && fail "guard allowed a key after [$before]"
done
git rm -qf --cached note.md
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

# commit format
git config user.name t; git config user.email t@example.com
printf 'feat(import): read CSV\n\nBody.\n\nSpec: SP-003\n' > msg; sh "$here/check-commit.sh" --message msg >/dev/null || fail "commit check refused a good message"
printf 'added stuff\n' > msg; sh "$here/check-commit.sh" --message msg >/dev/null && fail "commit check allowed a loose message"
printf 'feat: no trace\n' > msg; sh "$here/check-commit.sh" --message msg >/dev/null && fail "commit check allowed a feature with no spec"
printf 'chore(records): close C-004\n' > msg; sh "$here/check-commit.sh" --message msg >/dev/null || fail "commit check refused housekeeping"
sh "$here/check-commit.sh" --branch feature/SP-003-import-csv >/dev/null || fail "branch check refused a good name"
sh "$here/check-commit.sh" --branch my-stuff >/dev/null && fail "branch check allowed a loose name"
git reset -q; git add a.txt; git commit -q -m "chore: base"; echo 2 >> a.txt; git commit -qam "wip"
sh "$here/check-commit.sh" HEAD~1..HEAD >/dev/null && fail "commit check missed a loose commit in a range"

# neutral install
root=$(cd "$here/.." && pwd); proj=$(mktemp -d)
sh "$here/install.sh" all "$proj" >/dev/null || fail "install failed"
[ -f "$proj/.develop/team/skills/dev-backend/SKILL.md" ] || fail "install left the specialties out"
[ -f "$proj/.develop/team/board/index.html" ] && [ ! -e "$proj/.develop/team/board/src" ] || fail "install must copy the board and not its sources"
[ -f "$proj/AGENTS.md" ] && [ -f "$proj/.github/copilot-instructions.md" ] && [ -f "$proj/.opencode/agent/develop-qa.md" ] || fail "install did not write the entry points"
grep -rl 'CLAUDE_PLUGIN_ROOT\|`develop:' "$proj/.develop/team" --include='*.md' >/dev/null && fail "installed team still has plugin references"
grep -q '^model_tier: strong' "$proj/.develop/team/agents/architect.md" || fail "model tier was not rewritten"
sh "$here/install.sh" agents-md "$proj" >/dev/null; [ "$(grep -c 'develop-agent:start' "$proj/AGENTS.md")" = 1 ] || fail "re-install duplicated the AGENTS.md block"
rm -rf "$proj"

# audit, impact, report
rm -f .develop/ledger.log .develop/ledger.log.bak .develop/cost.log; mkdir -p .develop/specs .develop/changes
printf -- '---\nid: SP-001\ntitle: Foundation\nstatus: accepted\norder: 1\ndepends_on: []\n---\n' > .develop/specs/SP-001-foundation.md
printf -- '---\nid: SP-002\ntitle: Login\nstatus: pending\norder: 2\ndepends_on: [SP-001]\n---\n' > .develop/specs/SP-002-login.md
printf -- '---\nid: SP-003\ntitle: Home\nstatus: pending\norder: 3\ndepends_on: [SP-002]\n---\n' > .develop/specs/SP-003-home.md
sh "$here/impact.sh" SP-001 | grep -q 'SP-003 | distance 2' || fail "impact missed a transitive dependent"
sh "$here/audit.sh" >/dev/null && fail "audit passed an accepted spec with no change record"
printf -- '---\nid: C-001\nstatus: accepted\nspec: SP-001\ncycles: [01]\ncommits: [abc1234]\n---\n' > .develop/changes/C-001-foundation.md
printf '# report\n\nVERDICT: APPROVED\n' > .develop/cycles/01/qa.md
for a in pitch architecture specs foundation; do sh "$here/board.sh" approve $a approved >/dev/null; done
sh "$here/ledger.sh" seal 01 >/dev/null
sh "$here/audit.sh" >/dev/null || fail "audit refused a traced, approved, sealed project"
git commit -q --allow-empty -m "feat: foundation"; loose=$(git rev-parse --short HEAD)
sed -i.bak "s/abc1234/$loose/" .develop/changes/C-001-foundation.md; sh "$here/ledger.sh" seal 01 >/dev/null
sh "$here/audit.sh" >/dev/null && fail "audit accepted a commit that does not name its spec"
sed -i.bak "s/$loose/abc1234/" .develop/changes/C-001-foundation.md; sh "$here/ledger.sh" seal 01 >/dev/null
printf 'security_block_on: high\nbudget_max_tokens_total: 500\n' > .develop/policy.yml
sh "$here/audit.sh" >/dev/null && fail "audit ignored a budget above the organization maximum"
sh "$here/report.sh" >/dev/null && grep -q 'SP-002 | Login' .develop/report.md || fail "report was not written"

printf 'team: [po, dev-backend, qa]\n' > .develop/config.yml; sh "$here/board.sh" refresh; grep -q '"team":"po,dev-backend,qa"' .develop/board/state.js || fail "board state does not carry the team"

hook() { printf '%s' "$1" | sh "$here/skill-used.sh"; }
hook '{"agent_id":"a1","agent_type":"develop:dev","tool_input":{"skill":"develop:dev-backend"}}'
hook '{"agent_id":"a1","agent_type":"develop:dev","tool_input":{"skill":"develop:stack-notes"}}'
grep -q '"agent":"dev-backend","skill":"stack-notes","uses":1,"last":true' .develop/board/state.js || fail "the skill in use was not recorded for the specialty"

git reset -q; echo z > z.txt; git add z.txt
printf 'verify:\n  secret_scan: sh -c "echo found; exit 1"   # custom\n' > .develop/config.yml
printf '%s' "$commit" | sh "$here/guard-commit.sh" 2>/dev/null && fail "guard ignored the project's failing secret scan"
printf 'verify:\n  secret_scan: true\n' > .develop/config.yml
printf '%s' "$commit" | sh "$here/guard-commit.sh" 2>/dev/null || fail "guard blocked although the project's scan passed"

echo "OK  gate, guard, board, ledger, install, audit, impact and report behave as expected"
