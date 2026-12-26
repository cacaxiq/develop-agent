# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
