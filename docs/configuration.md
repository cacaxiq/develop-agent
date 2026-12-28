# Configuration

The team is language-agnostic. What it is opinionated about are principles — simplicity, scalability, clean architecture, DDD, TDD, clean code — described in the [`engineering`](../skills/engineering/SKILL.md) skill. Technology is yours to choose, once, and the team follows it.

## Where preferences live

| File | Scope | Created by |
|---|---|---|
| `~/.develop/preferences.yml` | every project of yours | `/develop:setup`, the board's Preferences tab, or by hand |
| `.develop/policy.yml` or `DEVELOP_POLICY` | the organization — cannot be relaxed below | the organization, from `templates/policy.yml` |
| `.develop/config.yml` | one project | `/develop:start`, `/develop:setup project`, or by hand |

Precedence, highest first:

0. The organization policy.
1. `.develop/config.yml` — the project.
2. `~/.develop/preferences.yml` — you.
3. The architect's decision, recorded in an ADR. When the requirements do not clearly favor one option, the architect asks instead of picking.

There is no built-in default stack. An empty field means "decide per project". The hosting provider is never chosen for you.

## What you can set

- **`stack`** — back end, front end, database, mobile, desktop. Any technology is accepted.
- **`tools`** — unit and UI test tools, CI, package manager.
- **`infra`** — hosting provider and infrastructure-as-code tool.
- **`principles`** — clean architecture, DDD, TDD, SOLID. All on by default; the architect and the reviewer enforce the ones that are on.
- **`design.skill`** — Impeccable, UI UX Pro Max, or empty for the built-in [`design-baseline`](../skills/design-baseline/SKILL.md).
- **`security`** — the audit skill the security agent uses (`security-review` by default) and the severity that rejects a cycle.
- **`languages`** — conversation, artifacts, code and commits, and the product's UI languages.
- **`git`** — whether commits and pushes ask first, pull requests or direct commits, who merges, the base branch and the commit format.
- **`memory.graph`** — the graph index tool (`graphify` by default, `none` to turn off). The memory itself is always the Markdown in `.develop/`.
- **`research`** — the market-research tool used in discovery and its parameters; with none, Claude's own web research.
- **`budget`** — optional token limits for the project and per spec, the warning percentage and what to do at the limit. Empty by default: the team saves by choosing checks and models, not by stopping in the middle.
- **`cycle.checks`** — `by_risk` (default) or `all`. **`targets`** — where the product must run; each is proven from the foundation on. **`deploy.delivery`** — how a person gets the product: `url`, `download`, `store` or `local`.
- **`models`** — you do not have to choose any: `scripts/pick-model.sh` gives each run the lightest tier that fits the role, the task and the risk, and a stronger one when work is sent back. Here you may say which real model each tier (`strong`, `standard`, `light`) maps to, and fix the tier or the model of a role (`architect: strong`). See [harnesses.md](harnesses.md).
- **`cycle.human_approval`**, **`verify`**, **`dependencies.approval`**, **`deploy`** — project only: approval points, the deterministic checks, the dependency gate, and the environments.
- **`notes`** — free-text instructions in your own words, treated by every agent as coming from you.

Templates: [preferences.yml](../templates/preferences.yml), [config.yml](../templates/config.yml).

## Three ways to set it

1. **`/develop:setup`** — a guided set of questions inside Claude Code.
2. **The board** — `/develop:board`, Preferences tab: a form that builds the file for you to download.
3. **By hand** — edit the YAML.

## Stack notes

The [`stack-notes`](../skills/stack-notes/SKILL.md) skill holds optional idiom notes for some common stacks. They are examples of how the principles look in a given stack, not a list of supported stacks. A stack that is not listed works the same way: the devs follow that ecosystem's official conventions.
