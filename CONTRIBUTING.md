# Contributing

Thanks for helping improve Develop Agent.

## Ground rules

- **Language-agnostic.** Agents and skills state principles and process. Stack-specific material belongs only in `skills/stack-notes`, as an example.
- **No runtime dependencies.** Markdown, JSON and POSIX shell. Nothing that needs `npm install`.
- **English** for everything in the repository.
- **Small context.** Agents preload their skills; every line is paid for on every run. Prefer one precise sentence to three.
- **Agent, skill or rule?** An agent needs its own context or independence from who did the work. A procedure is a skill, loaded on demand. Only what holds in every run belongs in `protocol`.
- **Explain why.** A rule with its reason is followed better than a rule in capitals.

## Layout

| Path | Contains | Notes |
|---|---|---|
| `agents/<name>.md` | one agent | frontmatter: `name` (equal to the file name), `description`, `tools`, `model`, `skills` |
| `skills/dev-<name>/SKILL.md` | one dev specialty | loaded on demand by the `dev` agent for tasks owned by `dev-<name>`; keep the description to one line |
| `commands/<name>.md` | one `/develop:<name>` command | frontmatter: `description`, optional `argument-hint` |
| `skills/<name>/SKILL.md` | one skill | frontmatter: `name` (equal to the folder), `description` saying what it does and when to use it |
| `templates/` | artifacts copied into a project's `.develop/templates/` | |
| `hooks/hooks.json`, `scripts/` | hooks and the cycle gate | shell only; must be a no-op outside projects with `.develop/` |
| `board/index.html` | the visual board, built | one self-contained file, no external requests; never edited by hand |
| `board/src/` | the source of the board | edit here, then `npm ci && npm run build`; see its README |
| `board/sample/state.js` | invented data for working on the board | copy it beside `index.html` and open the page |

Refer to agents and skills by their namespaced names (`develop:po`, `develop:protocol`). Do not declare `agents` or `hooks` in `plugin.json`; they are discovered automatically.

## How changes get in

- Fork the repository and work on a branch of your fork.
- Open the pull request against **`develop`**. `main` holds released versions only and receives changes from `develop` at each release.
- Every pull request needs the automated checks to pass and the approval of the maintainer (see `.github/CODEOWNERS`). Nothing is merged without that review.
- Direct pushes to `main` and `develop` are not accepted.

## Before opening a pull request

```bash
python3 scripts/validate.py
```

```bash
sh scripts/test-gate.sh
```

```bash
claude plugin validate .
```

Then:

- add a line under `## [Unreleased]` in `CHANGELOG.md`;
- if you added an agent or a specialty, add it to `docs/guide.md` and to the board's node list;
- if you added a command, add it to the table in `docs/guide.md`;
- try the change in a real session with `claude --plugin-dir .`.

## Releasing

Done by the maintainer: merge `develop` into `main`, bump `version` in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`, move the Unreleased entries under the new version in `CHANGELOG.md`, and tag the commit.
