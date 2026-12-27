#!/bin/sh
# Installs the team into a project in a tool-neutral form, so it runs with any
# coding agent — not only as a Claude Code plugin.
#
#   install.sh <target> [project directory]
#
#   agents-md   AGENTS.md entry point, read by most coding agents (Copilot, Codex, OpenCode, Cursor, ...)
#   copilot     agents-md + .github/copilot-instructions.md
#   opencode    agents-md + .opencode/agent/ subagents (any provider: DeepSeek, local models, ...)
#   all         everything above
#
# It copies agents, skills, commands, templates, scripts and the board to
# .develop/team/ and rewrites plugin-specific references to plain file paths.
# Re-run it to update. POSIX sh only.

target=$1
proj=${2:-.}
case "$target" in agents-md|copilot|opencode|all) ;; *) echo "usage: install.sh <agents-md|copilot|opencode|all> [project directory]" >&2; exit 1 ;; esac
src=$(cd "$(dirname "$0")/.." && pwd)
[ -d "$proj" ] || { echo "No such directory: $proj" >&2; exit 1; }
proj=$(cd "$proj" && pwd)
T="$proj/.develop/team"

rm -rf "$T"; mkdir -p "$T"
for d in agents skills commands templates scripts board; do cp -R "$src/$d" "$T/$d"; done
cp "$src/.claude-plugin/plugin.json" "$T/version.json"

# Build one sed program that turns plugin references into paths.
prog="$T/.rewrite.sed"
{
  echo 's#\${CLAUDE_PLUGIN_ROOT}/#.develop/team/#g'
  for f in "$src"/skills/*/SKILL.md; do n=$(basename "$(dirname "$f")"); echo "s#\`develop:$n\`#\`.develop/team/skills/$n/SKILL.md\`#g"; done
  for f in "$src"/agents/*.md; do n=$(basename "$f" .md); echo "s#\`develop:$n\`#the \`$n\` role (\`.develop/team/agents/$n.md\`)#g"; done
  for f in "$src"/commands/*.md; do n=$(basename "$f" .md); echo "s#\`/develop:$n\\([^\`]*\\)\`#\`.develop/team/commands/$n.md\\1\`#g; s#/develop:$n#.develop/team/commands/$n.md#g"; done
  echo '/^skills:/s/develop://g'
  echo 's/^model: opus$/model_tier: strong/; s/^model: sonnet$/model_tier: standard/; s/^model: haiku$/model_tier: light/'
  echo 's/`develop:<name>`/the role file in `.develop\/team\/agents\/`/g; s/`develop:<skill>`/the skill file in `.develop\/team\/skills\/`/g'
} > "$prog"
find "$T" -name '*.md' | while IFS= read -r f; do sed -f "$prog" "$f" > "$f.tmp" && mv "$f.tmp" "$f"; done
rm -f "$prog"

block() {
cat <<'TXT'
<!-- develop-agent:start -->
## Develop Agent team

This project is run by the Develop Agent team: a set of roles (PO, architect, specialist devs, reviewer, security, QA, infra, git, deploy) that take a request to a published change, with every step recorded in `.develop/`. The team is tool-neutral: these instructions work in any coding agent.

**Start here, every session:** read `.develop/state.md` if it exists, then follow `.develop/team/skills/team/SKILL.md`. It routes whatever the user says — an idea, "continue", a feature, a bug, "where are we" — to the right procedure in `.develop/team/commands/`. The user talks in plain language; they do not need commands.

**Roles** are the files in `.develop/team/agents/`. Each lists the skills it must read first (`skills:`) under `.develop/team/skills/`. To delegate to a role:

- If your tool can start subagents, start one whose instructions are the role file and its skills, and give it the brief.
- If it cannot, take the role yourself: read the role file and its skills, do only that role's work, write its outputs to `.develop/`, then go back to orchestrating. Review, security and QA must start from the files and the running product, never from your memory of having written the code.

**Models.** A role's `model_tier` is `strong`, `standard` or `light`. Map tiers to real models under `models.tiers` in `.develop/config.yml`; with no mapping, use the model you are running on.

**Scripts** are in `.develop/team/scripts/` and need only `sh`: `board.sh` (activity, cost, approvals, board data), `check-cycle.sh` (gate), `check-commit.sh` (commit and branch format), `ledger.sh` (seal and verify evidence), `audit.sh` (full audit, also run in CI), `export.sh`, `impact.sh`, `report.sh`.

**No hooks here.** Do by hand what a hook would do: before every commit run `printf 'git commit' | sh .develop/team/scripts/guard-commit.sh` and stop if it fails; before a long conversation is compacted or ended, update `.develop/state.md`.
<!-- develop-agent:end -->
TXT
}
put() { # file: replace the block if present, append otherwise
  f=$1; mkdir -p "$(dirname "$f")"; touch "$f"
  if grep -q 'develop-agent:start' "$f"; then
    awk '/develop-agent:start/{skip=1} !skip{print} /develop-agent:end/{skip=0}' "$f" > "$f.tmp" && mv "$f.tmp" "$f"
  fi
  [ -s "$f" ] && echo >> "$f"
  block >> "$f"
  echo "wrote ${f#$proj/}"
}

put "$proj/AGENTS.md"
case "$target" in copilot|all) put "$proj/.github/copilot-instructions.md" ;; esac
case "$target" in opencode|all)
  mkdir -p "$proj/.opencode/agent"
  for f in "$T"/agents/*.md; do
    n=$(basename "$f" .md)
    d=$(awk -F': ' '/^description:/{sub(/^description: /,""); print; exit}' "$f")
    { printf -- '---\ndescription: %s\nmode: subagent\n---\n\n' "$d"
      printf 'Before working, read these skills: %s\n' "$(awk '/^skills:/{sub(/^skills: */,""); gsub(/, /,", .develop/team/skills/"); print ".develop/team/skills/" $0}' "$f" | sed 's#,#/SKILL.md,#g; s#$#/SKILL.md#')"
      awk 'f>=2{print} /^---$/{f++}' "$f"
    } > "$proj/.opencode/agent/develop-$n.md"
  done
  echo "wrote .opencode/agent/ ($(ls "$proj/.opencode/agent" | wc -l | tr -d ' ') roles)"
  ;;
esac
echo "Team installed in ${T#$proj/} ($(awk -F'"' '/"version"/{print $4}' "$T/version.json"))."
