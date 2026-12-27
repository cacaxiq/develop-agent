# Any tool, any model

The team is a set of Markdown roles and procedures, shell scripts and plain-text records. Nothing in it needs a particular coding agent or model.

## Two ways to run it

| | Claude Code | Any other coding agent |
|---|---|---|
| Install | plugin marketplace | `sh scripts/install.sh <target> <project>` from a clone of this repository |
| Where the team lives | the plugin | `.develop/team/` inside the project |
| Entry point | the `team` skill and `/develop:*` commands | `AGENTS.md` |
| Delegation | subagents | subagents where the tool has them; otherwise one role at a time |
| Hooks | state restore, compaction guidance, commit guard | done by hand, as `AGENTS.md` instructs |
| Scripts, records, board, audit | same | same |

## Targets

```bash
sh scripts/install.sh agents-md /path/to/project
```

| Target | Writes | For |
|---|---|---|
| `agents-md` | `AGENTS.md`, `.develop/team/` | any agent that reads `AGENTS.md` |
| `copilot` | the above + `.github/copilot-instructions.md` | GitHub Copilot |
| `opencode` | the above + `.opencode/agent/develop-*.md` | OpenCode, with any provider it supports — DeepSeek, local models through Ollama, and others |
| `all` | everything | |

Re-run the command to update; it replaces `.develop/team/` and its own block in the instruction files, and touches nothing else.

## Models

Roles ask for a tier, not a model:

| Tier | Roles | Use |
|---|---|---|
| `strong` | po, architect, reviewer, security | judgment, design, audit |
| `standard` | devs, qa, infra, git, deploy | implementation and verification |
| `light` | — | mechanical work |

Map tiers to real models under `models.tiers` in `.develop/config.yml` or `~/.develop/preferences.yml`. With no mapping the team uses whatever model the tool is running. A smaller or local model can run the whole flow, but the gates matter more then: keep the pipeline audit as a required check.

## What has been tested

The Claude Code plugin is validated and its hooks, skill loading and scripts were exercised in live sessions. The neutral install is tested for what it writes — files, rewritten references, idempotent re-install — and its scripts are the same ones. Running the full workflow inside Copilot, OpenCode or with DeepSeek has not been tested by the maintainers yet; reports are welcome.
