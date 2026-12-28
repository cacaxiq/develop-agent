#!/bin/sh
# Installs the team into a project in a tool-neutral form, so it runs with any
# coding agent — not only as a Claude Code plugin.
#
#   install.sh <target> [project directory]
#
#   agents-md   AGENTS.md entry point, read by most coding agents (Cursor, Windsurf, Zed, ...)
#   copilot     agents-md + .github/copilot-instructions.md + .github/agents/ (VS Code, CLI, GitHub.com)
#   opencode    agents-md + .opencode/agents/ (any provider: DeepSeek, local models, ...)
#   codex       agents-md + .codex/agents/
#   gemini      agents-md + GEMINI.md + .gemini/agents/
#   all         everything above
#
# It copies agents, skills, commands, templates, scripts and the board to
# .develop/team/ and rewrites plugin-specific references to plain file paths.
# Re-run it to update. POSIX sh only.

target=$1
proj=${2:-.}
case "$target" in agents-md|copilot|opencode|codex|gemini|all) ;; *) echo "usage: install.sh <agents-md|copilot|opencode|codex|gemini|all> [project directory]" >&2; exit 1 ;; esac
src=$(cd "$(dirname "$0")/.." && pwd)
[ -d "$proj" ] || { echo "No such directory: $proj" >&2; exit 1; }
proj=$(cd "$proj" && pwd)
T="$proj/.develop/team"

rm -rf "$T"; mkdir -p "$T"
for d in agents skills commands templates scripts board; do cp -R "$src/$d" "$T/$d"; done
rm -rf "$T/board/src" "$T/board/sample"   # sources and sample data are for working on the board itself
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

This project is run by a team of roles that takes a request to a published change and records every step in `.develop/`. This block is only an index: open a file when you need it.

**Every session:** read `.develop/state.md` if it exists, then follow `.develop/team/skills/team/SKILL.md`. It routes whatever the user says, in plain language, to the right procedure.

**Always:**

- No feature, fix or tweak without a change record in `.develop/changes/`.
- Minimal means the simplest way to deliver the full agreed scope, never less scope.
- Ask first: new dependencies, spending, destructive actions, production.
- Before each commit run `printf 'git commit' | sh .develop/team/scripts/guard-commit.sh` and stop if it fails.
- Before a conversation is compacted or ended, update `.develop/state.md`.

**Roles** are in `.develop/team/agents/`; read the skills each one lists under `skills:`. With subagents, start one per role. Without them, take one role at a time; review, security and QA start from the files and the running product, never from your memory of writing the code. `model_tier` maps to a real model under `models.tiers` in `.develop/config.yml`.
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

# The roles as subagents, in the form each tool reads. The text is the same everywhere.
described() { awk '/^description:/{sub(/^description: /,""); gsub(/\\/,"\\\\"); gsub(/"/,"\\\""); print; exit}' "$1"; }
told() { # role file: what the subagent is told
  printf 'Before working, read these skills: %s\n' "$(awk '/^skills:/{sub(/^skills: */,""); gsub(/, /,", .develop/team/skills/"); print ".develop/team/skills/" $0; exit}' "$1" | sed 's#,#/SKILL.md,#g; s#$#/SKILL.md#')"
  awk 'f>=2{print} /^---$/{f++}' "$1"
}
roles() { # folder extension format
  mkdir -p "$proj/$1"; rm -f "$proj/$1"/develop-*
  for f in "$T"/agents/*.md; do
    n=develop-$(basename "$f" .md)
    case "$3" in
      toml) q="'''"; printf 'name = "%s"\ndescription = "%s"\ndeveloper_instructions = %s\n%s\n%s\n' "$n" "$(described "$f")" "$q" "$(told "$f")" "$q" ;;
      mode) printf -- '---\ndescription: "%s"\nmode: subagent\n---\n\n%s\n' "$(described "$f")" "$(told "$f")" ;;
      *) printf -- '---\nname: %s\ndescription: "%s"\n---\n\n%s\n' "$n" "$(described "$f")" "$(told "$f")" ;;
    esac > "$proj/$1/$n.$2"
  done
  echo "wrote $1/ ($(ls "$proj/$1" | grep -c '^develop-') roles)"
}
case "$target" in copilot|all) put "$proj/.github/copilot-instructions.md"; roles .github/agents agent.md name ;; esac
case "$target" in opencode|all)
  rm -f "$proj"/.opencode/agent/develop-*.md; rmdir "$proj/.opencode/agent" 2>/dev/null   # the folder of earlier versions
  roles .opencode/agents md mode ;; esac
case "$target" in codex|all) roles .codex/agents toml toml ;; esac
case "$target" in gemini|all) put "$proj/GEMINI.md"; roles .gemini/agents md name ;; esac
echo "Team installed in ${T#$proj/} ($(awk -F'"' '/"version"/{print $4}' "$T/version.json"))."
