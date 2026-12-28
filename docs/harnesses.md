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

| Target | Writes, besides `.develop/team/` | For |
|---|---|---|
| `agents-md` | `AGENTS.md` | any agent that reads it: Cursor, Windsurf, Zed and others |
| `copilot` | `AGENTS.md`, `.github/copilot-instructions.md`, `.github/agents/develop-*.agent.md` | GitHub Copilot in VS Code, the CLI and GitHub.com |
| `opencode` | `AGENTS.md`, `.opencode/agents/develop-*.md` | OpenCode, with any provider it supports — DeepSeek, local models through Ollama, and others |
| `codex` | `AGENTS.md`, `.codex/agents/develop-*.toml` | OpenAI Codex |
| `gemini` | `AGENTS.md`, `GEMINI.md`, `.gemini/agents/develop-*.md` | Gemini CLI; it asks you to approve the roles the first time |
| `all` | everything | a project where people use different tools |

Re-run the command to update; it replaces `.develop/team/` and its own block in the instruction files, and touches nothing else.

## Models

Each run asks for a tier, not a model. `scripts/pick-model.sh` chooses it from the role, the task and the risk, and goes one tier up when work is sent back:

| Tier | Typical runs |
|---|---|
| `strong` | architecture, security, review of a risky change, a task with hard rules |
| `standard` | most tasks, QA, infrastructure, requirements |
| `light` | mechanical tasks, QA of a wording change, confirming a publication |

Without a mapping the names are Claude's: opus, sonnet, haiku. **In any other tool, map the tiers** to models you have, under `models.tiers` in `.develop/config.yml` or `~/.develop/preferences.yml`; a local model can be one of them. A tool that cannot choose a model for each run uses the one it is running. A smaller model can run the whole flow, but the gates matter more then: keep the pipeline audit as a required check.

## What has been tested

On 2026-12-28, with an empty project and the newest version of each tool:

| Tool | Tried | Not tried |
|---|---|---|
| Claude Code | a whole real product, from the idea to the download, with version 0.9; hooks, skills and scripts | the additions of 1.0 in a product of that size |
| Only `AGENTS.md`, one role at a time | two tiny products with 1.0, from the idea to closed records, by agents that had never seen it; what stopped them was corrected | anything larger |
| OpenCode 1.19.6 | it lists the eight roles as subagents | a project run in it |
| Gemini CLI 0.74.1 | it reads `GEMINI.md` and loads the eight roles once approved | a project run in it |
| Codex 0.180.0 | it gives `AGENTS.md` to the model; the role files are valid TOML | that it starts a role; a project run in it |
| GitHub Copilot | the files are where, and as, its documentation asks | anything in the tool itself, which needs an account |
| Cursor, Windsurf, Zed | — | everything; they are said to read `AGENTS.md` |

What the installer writes is tested automatically on every change. Reports of a full run in any tool are welcome.
