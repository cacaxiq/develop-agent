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
[ -f "$proj/AGENTS.md" ] && [ -f "$proj/.github/copilot-instructions.md" ] || fail "install did not write the entry points"
[ -f "$proj/GEMINI.md" ] || fail "install did not write the entry points"
for f in .github/agents/develop-qa.agent.md .opencode/agents/develop-qa.md .codex/agents/develop-qa.toml .gemini/agents/develop-qa.md; do
  [ "$(ls "$proj/$(dirname "$f")" | wc -l)" -eq "$(ls "$here/../agents"/*.md | wc -l)" ] || fail "install: $(dirname "$f") does not have every role"
  grep -q 'VERDICT: APPROVED' "$proj/$f" && grep -q 'skills/testing/SKILL.md' "$proj/$f" || fail "install: $f is not complete"
done
head -3 "$proj/.github/agents/develop-qa.agent.md" | grep -q '^name: develop-qa$' && grep -q '^mode: subagent$' "$proj/.opencode/agents/develop-qa.md" || fail "install: wrong frontmatter"
[ "$(grep -c "'''" "$proj/.codex/agents/develop-qa.toml")" = 2 ] || fail "install: the Codex role is not valid TOML"
grep -rl 'CLAUDE_PLUGIN_ROOT\|`develop:' "$proj/.develop/team" --include='*.md' >/dev/null && fail "installed team still has plugin references"
grep -q '^model_tier: strong' "$proj/.develop/team/agents/architect.md" || fail "model tier was not rewritten"
mkdir -p "$proj/.opencode/agent" "$proj/.opencode/agents"; echo mine > "$proj/.opencode/agents/ours.md"; echo old > "$proj/.opencode/agent/develop-qa.md"
sh "$here/install.sh" opencode "$proj" >/dev/null; [ -f "$proj/.opencode/agents/ours.md" ] && [ ! -e "$proj/.opencode/agent" ] || fail "re-install touched what is not ours, or left the old folder"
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

# ---- checks by risk
w=$(mktemp -d); trap 'rm -rf "$tmp" "$w"' EXIT; cd "$w"
HOME=$w; export HOME
mkdir -p .develop/cycles/01 .develop/changes
rep() { printf '# report\n\nVERDICT: %s\n' "$2" > ".develop/cycles/$1.md"; }
chg() { printf -- '---\nid: %s\nstatus: in-progress\ncycles: [%s]\nrisk: %s\nfirst_use: %s\n---\n' "$1" "$2" "$3" "$4" > ".develop/changes/$1-x.md"; }
gate() { sh "$here/check-cycle.sh" "$1" >/dev/null; }
rep 01/verify PASSED; rep 01/qa APPROVED
gate 01 && fail "gate asked for less with no change record"
chg C-001 01 low no; gate 01 || fail "low risk asked for more than verify and QA"
chg C-001 01 "" no; gate 01 && fail "an empty risk did not count as high"
chg C-001 01 medium no; gate 01 && fail "medium risk passed with no review"
rep 01/review APPROVED; gate 01 || fail "medium risk asked for security"
chg C-002 "00, 1" high no; gate 01 && fail "the highest risk of the cycle did not count"
rep 01/security APPROVED; gate 01 || fail "high risk refused with every report"
rep 01/security REJECTED; chg C-002 02 high no; gate 01 && fail "a refusal of security was ignored at medium risk"
rm .develop/cycles/01/security.md
chg C-001 01 medium yes; gate 01 && fail "nobody new tried it and the gate passed"
rep 01/first-use APPROVED; gate 01 || fail "gate refused with first use approved"
printf 'cycle:\n  checks: all\n' > .develop/config.yml; gate 01 && fail "cycle.checks: all was ignored"
rm .develop/config.yml; printf 'checks: all\n' > .develop/policy.yml; gate 01 && fail "the policy on checks was ignored"

# ---- which model
pick() { want=$1; shift; got=$(sh "$here/pick-model.sh" "$@"); [ "$got" = "$want" ] || fail "pick-model $*: '$got', expected '$want'"; }
mkdir -p .develop/tasks; printf -- '---\nid: T-001\ntier: light   # a comment\n---\ntier: strong\n' > .develop/tasks/T-001-a.md
pick "strong opus" architect --risk low
pick "strong opus" security --risk low
pick "strong opus" reviewer --risk high; pick "standard sonnet" reviewer --risk medium
pick "standard sonnet" dev-backend; pick "standard sonnet" dev-backend --task T-009
pick "light haiku" dev-backend --task T-001 --risk medium; pick "standard sonnet" dev-backend --task T-001 --risk high
pick "standard sonnet" dev-backend --task T-001 --sent-back 1; pick "strong opus" dev-backend --task T-001 --sent-back 5
pick "light haiku" qa --risk low; pick "standard sonnet" qa --risk high; pick "standard sonnet" first-use
printf 'models:\n  tiers:\n    strong: big   # ours\n    standard:\n  qa: strong\n  dev-backend: tiny-model\nnotes: |\n  reviewer: light\n' > .develop/config.yml
pick "strong big" architect; pick "strong big" qa --risk low; pick "own tiny-model" dev-backend --sent-back 2
pick "standard sonnet" dev-frontend; pick "standard sonnet" reviewer --risk medium
sh "$here/pick-model.sh" qa --sent-back x >/dev/null 2>&1 && fail "pick-model took a word for a number"

# ---- records without hands
r() { sh "$here/record.sh" "$@" >out 2>&1; }
no() { m=$1; shift; r "$@" && fail "record.sh $1 $2: $m"; :; }
rm -rf .develop; mkdir -p .develop/specs .develop/stories .develop/tasks .develop/security
git init -q .; git config user.name t; git config user.email t@example.com
cp "$here/../templates/state.md" .develop/state.md
printf 'targets: [windows, macos]   # both\ndeploy:\n  environments:\n    - name: local\n' > .develop/config.yml
printf -- '---\nid: S-001\nstatus: pending\n---\n' > .develop/stories/S-001-files.md
printf -- '---\nid: SP-001\ntitle: Import & read "files" | all\nstatus: pending   # x\norder: 1\nstory: S-001\nchange:\n---\n\nstatus: of the body\n' > .develop/specs/SP-001-import.md
printf -- '---\nid: SP-0012\ntitle: Other\nstatus: pending\norder: 2\nstory: S-002\n---\n' > .develop/specs/SP-0012-other.md
printf -- '---\nid: T-001\nspec: SP-001\nstatus: in-progress\n---\n' > .develop/tasks/T-001-a.md
no "opened with no risk" open SP-001 --first-use no
no "opened without saying first use" open SP-001 --risk medium
r open SP-001 --risk medium --first-use no --request 'the owner said: a & b \n c' || fail "record.sh open: $(cat out)"
no "opened the same spec twice" open SP-001 --risk medium --first-use no
c=$(ls .develop/changes/C-001-import-read-files-all.md) || fail "the change record has another name"
grep -q '^risk: medium$' "$c" && grep -q '^spec: SP-001$' "$c" && grep -q '^story: S-001$' "$c" && grep -q '^cycles: \[01\]$' "$c" || fail "the change record is not filled in"
grep -qF 'the owner said: a & b \n c' "$c" || fail "the request was changed"
grep -q '^status: in progress$' .develop/specs/SP-001-import.md && grep -q '^status: of the body$' .develop/specs/SP-001-import.md || fail "the spec was not marked, or its body was touched"
grep -q '^- \*\*Spec:\*\* SP-001$' .develop/state.md || fail "the state does not say the spec"
no "closed with no report" close C-001 --what done
rep 01/verify PASSED; rep 01/review APPROVED; rep 01/qa REJECTED
no "closed with a refusal" close C-001 --what done
r again C-001 --risk high || fail "record.sh again: $(cat out)"
grep -q '^cycles: \[01, 02\]$' "$c" || fail "the second cycle is not in the record"
grep -q '|cycles/01/qa.md|' .develop/ledger.log || fail "the report that sent it back was not sealed"
grep -q '^change: C-001$' .develop/stories/S-001-files.md && grep -q '^status: in progress$' .develop/stories/S-001-files.md || fail "the story does not know its change"
no "lowered the risk" again C-001 --risk low
for f in verify:PASSED review:APPROVED security:APPROVED qa:APPROVED; do rep "02/${f%%:*}" "${f#*:}"; done
sh "$here/check-cycle.sh" 02 > out && fail "the gate passed with no target proven"; grep -q 'MISSING  target windows' out || fail "$(cat out)"
printf '| target: windows | run 1 | passed | |\n| target: macos | run 1 | failed | |\n\nVERDICT: PASSED\n' > .develop/cycles/02/verify.md
sh "$here/check-cycle.sh" 02 > out && fail "the gate took a target that failed"; grep -q 'MISSING  target macos' out && grep -q 'OK       target windows' out || fail "$(cat out)"
sed -i.bak 's/failed/passed/' .develop/cycles/02/verify.md; rm -f .develop/cycles/02/*.bak
sh "$here/check-cycle.sh" 02 > out || fail "the gate refuses proven targets: $(cat out)"
before=$(cat "$c" .develop/state.md)
no "closed with a task that was not delivered" close C-001 --what done
sed -i.bak 's/in-progress/in-review/' .develop/tasks/T-001-a.md; rm -f .develop/tasks/*.bak
sh "$here/ledger.sh" seal 02 >/dev/null; grep -q 'changes/' .develop/ledger.log && fail "an open change record was sealed"
no "closed with no commit" close C-001 --what done; grep -q 'no commit names' out || fail "no commit: $(cat out)"
git add -A; git commit -q -m "chore(records): open C-001"
git commit -q --allow-empty -m "feat: other" -m "Spec: SP-0012"
no "took the commit of another spec, or of the records" close C-001 --what done; grep -q 'no commit names' out || fail "$(cat out)"
git commit -q --allow-empty -m "feat: read" -m "Spec: SP-001"; one=$(git rev-parse --short HEAD)
git commit -q --allow-empty -m "fix: read" -m "Change: C-001"; two=$(git rev-parse --short HEAD)
no "closed without a publication" close C-001 --what done
rep 02/deploy FAILED; no "closed after a failed publication" close C-001 --what done
[ "$before" = "$(cat "$c" .develop/state.md)" ] || fail "a refused close changed the records"
rep 02/deploy PUBLISHED
for a in pitch architecture specs foundation; do sh "$here/board.sh" approve $a approved >/dev/null; done
r close C-001 --what 'A person reads "files" & more' --not-verified "a real bank" || fail "record.sh close: $(cat out)"
grep -q "^commits: \[$one, $two\]$" "$c" && grep -q "^published: local @ $two$" "$c" || fail "commits or version: $(grep '^commits\|^published' "$c")"
grep -qF 'A person reads "files" & more' "$c" && grep -q 'a real bank' "$c" && grep -q '^| security | APPROVED |$' "$c" && grep -q 'T-001-a' "$c" || fail "the trace is not complete"
grep -q '^status: done$' .develop/tasks/T-001-a.md || fail "the task was not marked done"
grep -q '^- Story: \[\[S-001-files\]\]$' "$c" && grep -q '| first use | not needed: nothing new to see |' "$c" && grep -q '^targets: \[windows, macos\]$' "$c" || fail "story, first use or targets are not in the record"
grep -q '<!--' "$c" && fail "the closed record still has template comments"
printf 'targets: [windows, macos, linux]\n' > .develop/config.yml; sh "$here/check-cycle.sh" 02 >/dev/null || fail "a new target broke a cycle that was closed before it"
grep -q '^status: accepted$' .develop/specs/SP-001-import.md && grep -q '^status: accepted$' .develop/stories/S-001-files.md || fail "spec or story not accepted"
grep -q '^status: pending$' .develop/specs/SP-0012-other.md || fail "another spec was touched"
grep -q '^- \*\*Spec:\*\* SP-0012$' .develop/state.md || fail "the state does not go on to the next spec"
[ "$(grep -c '| C-001 |' .develop/history.md)" = 1 ] || fail "history"
sh "$here/ledger.sh" verify >/dev/null || fail "the closed record was not sealed"
sh "$here/audit.sh" >/dev/null || fail "the audit refuses what record.sh closed"
no "closed twice" close C-001 --what done
cp -r .develop keep; back() { rm -rf .develop; cp -r keep .develop; }
rep 01/qa APPROVED; sh "$here/audit.sh" >/dev/null && fail "a refusal was turned into an approval and the audit passed"; back
rm -r .develop/cycles/01; sh "$here/audit.sh" >/dev/null && fail "a refused cycle was deleted and the audit passed"; back
rm .develop/ledger.log; sh "$here/audit.sh" >/dev/null && fail "the ledger was deleted and the audit passed"; back
printf -- '---\nid: C-009\nstatus: accepted\nspec:\ncycles: [02]\ncommits: []\n---\n' > .develop/changes/C-009-loose.md; sh "$here/audit.sh" >/dev/null && fail "a closed change with no spec and no commit passed the audit"; back
r open SP-001 --risk medium --first-use yes || fail "an accepted spec cannot be changed: $(cat out)"
n=.develop/changes/C-002-import-read-files-all.md
grep -q '^type: change-request$' $n && grep -q '^change: C-002$' .develop/specs/SP-001-import.md && grep -q '^status: in progress$' .develop/specs/SP-001-import.md || fail "the new change of an accepted spec is not right"
printf 'targets: []\n' > .develop/config.yml; rep 03/verify PASSED; rep 03/review APPROVED; rep 03/qa APPROVED; rep 03/first-use "NOT RUN"; rep 03/deploy PUBLISHED
sh "$here/check-cycle.sh" 03 | grep -q 'nobody new tried it' || fail "NOT RUN is not told"
git commit -q --allow-empty -m "feat: again" -m "Change: C-002"
r close C-002 --what "It does it differently" || fail "$(cat out)"
grep -q '| first use | NOT RUN |' $n || fail "the record hides that nobody new tried it"
sh "$here/audit.sh" >/dev/null || fail "the audit refuses two changes of one spec"
back; rm -rf keep
echo more >> .develop/cycles/02/qa.md
no "opened a loose change with no request" open - --title x --risk low --first-use no
r open - --title "A label" --request "change the label" --type tweak --risk low --first-use no || fail "tweak: $(cat out)"
grep -q '^cycles: \[03\]$' .develop/changes/C-002-a-label.md || fail "a tweak did not get its own cycle"
printf '| target: windows | r | passed | |\n| target: macos | r | passed | |\n| target: linux | r | passed | |\n\nVERDICT: PASSED\n' > .develop/cycles/03/verify.md; rep 03/qa APPROVED
no "closed over a sealed report that was edited" close C-002 --what done; grep -q 'sealed record was edited' out || fail "$(cat out)"
cd "$tmp"

echo "OK  gate, guard, board, ledger, install, audit, impact, report, risk, models and records behave as expected"
