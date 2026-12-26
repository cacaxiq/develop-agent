# Develop Agent

A full team of AI agents for software development. Starting from an idea, the agents work in cycles — pitch, architecture, implementation, review, QA, infrastructure and deploy — until the product is done.

Inspired by patterns such as OpenSpec and Everything Claude Code: artifacts versioned as files, an explicit workflow, and agents with well-defined roles.

> Status: **v0.1 — initial skeleton**. Roles, workflow and default presets are defined; none of it has been battle-tested yet.

## Requirements

| Dependency | Required | Used for |
|---|---|---|
| [Claude Code](https://claude.com/claude-code) | yes | runs the plugin (agents, commands and skills) |
| Git | yes | versioning, branches and worktrees |
| Node.js | **no** | the plugin is Markdown/JSON only; there is no `npm install` |

The tools of the stack chosen by the architect (for example the .NET SDK, Node, Rust, Playwright) are dependencies of **your project**, not of the plugin. The architect lists them in `.develop/architecture.md`.

Optional design skills: **Impeccable** and **UI UX Pro Max**. `dev-frontend` and `dev-ux` use them when installed. When they are not, the agents follow the built-in [`design-baseline`](skills/design-baseline/SKILL.md) skill, so the result never depends on a third-party skill.

## Installation

Inside Claude Code:

```
/plugin marketplace add cacaxiq/develop-agent
/plugin install develop@develop-agent
```

To update: `/plugin marketplace update develop-agent`.

## Usage

```
/develop:start a booking app for barbershops with online payment
```

| Command | What it does |
|---|---|
| `/develop:start <idea>` | full workflow, from idea to finished product |
| `/develop:pitch <idea>` | PO only: pitch, PRD and backlog |
| `/develop:architecture` | architect only: stack, architecture and task plan |
| `/develop:cycle [story]` | one cycle of implementation → review → QA |
| `/develop:qa` | runs QA on the current state |
| `/develop:deploy [environment]` | infrastructure and deploy, as configured |
| `/develop:status` | shows the current phase and what is left |

## The team

| Agent | Role |
|---|---|
| `po` | business pitch, PRD, backlog with acceptance criteria |
| `architect` | stack, architecture, ADRs, contracts and a task plan per specialist |
| `dev-backend` | APIs, business rules, integrations |
| `dev-frontend` | web interfaces |
| `dev-database` | data modeling, migrations, query performance |
| `dev-mobile` | iOS/Android apps |
| `dev-desktop` | desktop apps |
| `dev-ux` | usability, flows, design system, accessibility |
| `reviewer` | code review before QA |
| `qa` | business, UI and accessibility tests; approves or sends back |
| `infra` | infrastructure as code, CI/CD, observability |
| `deploy` | publishes to the configured environments |

## The workflow

```
idea → PO → Architect → ┌─ Devs (in parallel) → Reviewer → QA ─┐ → Infra → Deploy
                        └────────── rejected: go back ─────────┘
```

1. **PO** turns the idea into a pitch, a PRD and a backlog.
2. **Architect** defines the stack and breaks the backlog into tasks per specialist.
3. **Devs** implement, always with tests.
4. **Reviewer** reviews the code.
5. **QA** validates every acceptance criterion. If it rejects, or a requirement is ambiguous, the work goes back to the dev, the architect or the PO, and the cycle repeats.
6. **Infra** and **Deploy** publish according to the configuration.

Details in [docs/workflow.md](docs/workflow.md). Default stacks and conventions in [docs/presets.md](docs/presets.md).

## Artifacts in your project

Everything the agents decide lives in `.develop/`, versioned with the code:

```
.develop/
├── config.yml          # your preferences: stack, tests, infra, deploy
├── templates/          # artifact templates, copied from the plugin
├── pitch.md            # PO
├── prd.md              # PO
├── backlog.md          # PO — stories and acceptance criteria
├── architecture.md     # architect
├── adr/                # architecture decision records
├── ux/                 # flows and design system
├── tasks/              # one file per task, with owner and status
├── cycles/NN/          # review and QA reports of each cycle
└── state.md            # current phase and next steps
```

## Configuration

`/develop:start` creates `.develop/config.yml` from [templates/config.yml](templates/config.yml). There you set stack preferences (or let the architect decide), the required test types, human approval gates, the QA cycle limit and how deploys are done.

## Repository layout

```
.claude-plugin/   plugin and marketplace manifests
agents/           the team's agents
commands/         the /develop:* commands
skills/           shared protocol, testing standards, design baseline
templates/        templates for the .develop/ artifacts
docs/             workflow and presets documentation
```

## License

[MIT](LICENSE)
