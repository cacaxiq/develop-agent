# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed
- The README says how to use the team, not only how to install it: starting in each tool (`/develop:start` in Claude Code, `/develop-team` in DeepSeek Harness, plain conversation in the others), taking over an existing project, day to day, and where everything is.
- It tells `~/.develop/preferences.yml` from `.develop/config.yml`: whose each is, which wins, and that the board's form only builds the first, which has to be downloaded and moved to `~/.develop/`.

## [1.0.1] - 2026-12-28

### Added
- **DeepSeek Harness.** The repository is also a bundle the harness installs (`package.json`, `dsh/`) and a plugin index with it (`index.json`). Adding `.claude-plugin/plugin.json` as an index was refused with `$.format must be 1`.

## [1.0.0] - 2026-12-28

What the first full run on a real product taught.

### Added
- **Every coding agent, not one.** The installer has `codex` and `gemini` besides `copilot` and `opencode`, and writes the roles as subagents in the form each tool reads. The README says how to install in each, and `docs/harnesses.md` what was tried in it.
- **Checks by risk.** A spec and its change record carry `low`, `medium` or `high`. The gate asks for the checks that risk needs: security at high, review at medium and high, QA always. With no risk recorded it asks for all, as before; `cycle.checks: all` or the policy keeps it so.
- **The model of each run is chosen by a script** (`pick-model.sh`) from the role, the task and the risk, and goes one tier up when work is sent back. No limit of spending is set or proposed. The cost log and the report say the model.
- **Somebody new in every cycle that shows something new** (`first-use`): a fresh agent with only the guide and the product.
- **`targets`**: the systems, browsers and devices the product must run on, proven on the walking skeleton and in every cycle. A change does not close while one is missing.
- **Records without hands** (`record.sh`): opens and closes change records, finding the commits, tasks and verdicts by itself. It refuses to close while something is missing.
- **`deploy.delivery`**: a product to download gets a release page with one lasting address, checked from outside; never a pipeline artifact.

### Changed
- An accepted spec is changed with a new change record of its own. What sends a cycle back is sealed, and the audit looks at every closed change, with a spec or without, and refuses a project whose ledger is gone.
- A small product gets a small process, never fewer checks; `deploy.delivery: local` is for the user's own machine.
- The README is a front page: the team at work, the product it built with its numbers and its cost, and how to install in each tool. The manual moved whole to `docs/guide.md`.
- OpenCode roles are in `.opencode/agents/`; the folder of earlier versions is cleaned on install.
- The architecture is an index with one file for each topic, and each task names the sections to read.
- An agent that has grown long is not continued; a second look reads the difference.
- The bar under the mine has every spec, in the order they are built, with buttons and swipe. It stands at the one being built and follows the team, but stays where you left it while that one does not change.

### Fixed
- The board looked for the current spec as if the state always named exactly one. With several, or a sentence, the bar stayed at the first three, and the energy of the miners never went down.
- The commit guard no longer takes a file name such as `undo-ask-again-…` for an access key. Real keys are still refused, and both cases are tested.

## [0.9.0] - 2026-12-27

### Changed
- The mine is now a 3D scene: a crew of robots with the same helmet and a different job each, the great gem at the centre, the vault and the delivery truck. Same data, same details, still one offline page, with a 2D version where WebGL is missing. A `#demo` mode plays a whole project in a minute.
- The board is built from `board/src`; the validator fails when the page was not rebuilt.
- The installer copies the board without its sources.

### Added
- The commit guard also runs the project's own `verify.secret_scan` and blocks the commit when it fails.

## [0.8.0] - 2026-12-27

### Added
- Each skill is a tool on the board: a miner holds the tool of the skill it is using, and its details list the skills with what they are for. A hook records the use.

## [0.7.0] - 2026-12-27

### Added
- Autonomous mode (`cycle.mode`): questions once at the start, then no interaction until the product is ready; stops only for what a person alone can resolve, and lists the choices it made.
- The great gem on the board: the finished product, filling as specs are accepted.

## [0.6.0] - 2026-12-27

### Changed
- Agents are only what needs its own context or independence: 8 instead of 14. The six devs became one `dev` agent that loads a single specialty per task; task owners (`dev-backend`…) are unchanged. `git` became the `version-control` skill.
- `protocol` split: what every agent needs stays, what only the orchestrator needs moved to `orchestration`. A dev run loads about half of what it did.
- The `AGENTS.md` block is an index with the few rules that always hold.

### Added
- `team` in `.develop/config.yml`: the roles a project uses. The board draws only those.
- The validator limits what an agent loads on every run.

## [0.5.0] - 2026-12-27

### Added
- `git` agent, the only one that commits, pushes, opens pull requests, merges and tags: branch and worktree per spec, one commit format with its trace and the agents that did the work, a pull request template with the evidence.
- `scripts/check-commit.sh` for commit messages and branch names; the audit checks that commits name their spec or change record.
- Git settings: who merges, base branch, commit format.

### Changed
- README rewritten: premises, step-by-step install and first run, day-to-day use, preferences, board, organizations, questions and problems.
### Changed
- Contributions go through pull requests against `develop`, reviewed by the maintainer; `main` and `develop` are protected.

## [0.4.1] - 2026-12-27

### Changed
- Preferences form rebuilt from a schema: every stack layer has an "I build this" checkbox (`none` when unticked) and a list of market options with "Decide per project" and "Other…"; the same lists for tools and infrastructure; security, memory, research, design, languages, git, budget and model tiers are now in the form. It can open an existing `preferences.yml`, reset, copy and download.
- A stack layer set to `none` is never part of the design.

### Fixed
- Approvals recorded the machine's git user as the approver. They now record the project owner, or `DEVELOP_APPROVER` when set.

## [0.4.0] - 2026-12-26

### Added
- Tool-neutral install: `scripts/install.sh` copies the team into a project as plain files with an `AGENTS.md` entry point, plus adapters for GitHub Copilot and OpenCode. Roles ask for a model tier that maps to any provider's models.
- Organization policy (`policy.yml`), approvals log, and `scripts/audit.sh`: an audit with no AI for CI, with GitHub Actions and Azure Pipelines templates.
- `/develop:adopt`: brings an existing repository under the team.
- Scope changes: spec versions and revisions, `scripts/impact.sh` for transitive dependents.
- `scripts/report.sh` and `/develop:report`; `/develop:sync` for Jira and Azure DevOps; `/develop:audit`.
- PO delivers strengths and weaknesses, feature suggestions and a roadmap.

## [0.3.0] - 2026-12-26

### Added
- `team` skill: the whole workflow driven by plain conversation; commands are optional shortcuts.
- Specs phase: minimal, ordered specifications with dependencies and parallel waves (`specs/SP-NNN`, `specs/plan.md`), executed one at a time.
- `scripts/export.sh` and `/develop:export`: CSV for Azure DevOps, Jira and spreadsheets.
- Traceability: change records (`changes/C-NNN`), append-only `history.md` and `activity.log`, `lessons.md`, one file per story, wikilinks between records.
- `scripts/ledger.sh`: SHA-256 chain that seals reports and detects later edits.
- Token budget: limits per project and per spec, `cost.log`, warnings and a hard stop.
- Optional graph index (`memory.graph`, Graphify by default) and market-research tool choice.

### Changed
- The board is now the mine: animated miners, gems for accepted specs, energy that drains with token spend, and click-through details with the full trace. Its data is generated from the records by `scripts/board.sh` instead of being written by the orchestrator.
- Cycles run per spec instead of per story; approvals add `specs` and `spec`.

## [0.2.0] - 2026-12-26

### Added
- `security` agent, running at four moments: design, foundation, every cycle and release. Uses the skill set under `security.skill` (`security-review` by default) plus its own checklist.
- Foundation phase: `infra` and `deploy` close the path from a commit to a running environment before any feature is written; every accepted story is published automatically.
- Deterministic `verify` step before review, and `scripts/check-cycle.sh`, a gate that reads the verdicts of a cycle before anything is published.
- Hooks, in plain shell: state restore on session start, compaction guidance, and a guard that blocks commits containing secrets. Disabled with `DEVELOP_HOOKS=off`.
- `engineering` skill (simplicity, clean architecture, DDD, TDD, clean code, scalability) and optional `stack-notes`.
- User preferences in `~/.develop/preferences.yml`, `/develop:setup`, and precedence project > user > architect.
- Visual board (`/develop:board`) with a preferences form.
- `/develop:security` and `/develop:doctor` commands.
- A default model per agent, with a `models` override.
- Repository validation (`scripts/validate.py`) and CI.

### Changed
- The architect is language-agnostic: domain, boundaries and contracts first, technology mapped last. No built-in default stack.
- QA must exercise the running product, check the full agreed scope and attach evidence.
- The PO restates the idea and asks open questions before writing requirements, and gives a critical go / no-go view.
- Approval points now include the foundation and each story plan, with bounded autonomy grants.
- Commits and pushes ask first; stories run one at a time by default.
- Languages split into conversation, artifacts, code and product.
- Agents and skills are referenced by their namespaced names (`develop:<name>`).

## [0.1.0] - 2026-12-26

### Added
- Initial skeleton: PO, architect, specialist devs, reviewer, QA, infra and deploy agents; `/develop:*` commands; protocol and testing skills; `.develop/` templates.
