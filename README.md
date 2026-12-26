# Develop Agent

A full team of AI agents for software development. Starting from an idea, the agents work in cycles — pitch, architecture, implementation, review, QA, infrastructure and deploy — until the product is done.

Inspired by patterns such as OpenSpec and Everything Claude Code: artifacts versioned as files, an explicit workflow, and agents with well-defined roles.

> Status: **v0.1 — initial skeleton**. Roles, workflow, configuration and the visual board are defined; none of it has been battle-tested yet.

![The board: agents, hand-offs, tasks and activity](docs/board.png)

## What makes it different

- **Language-agnostic.** The team is opinionated about principles — simplicity, scalability, clean architecture, DDD, TDD, clean code — not about languages. There is no built-in default stack.
- **Set your tools once.** A personal preferences file tells the team what you always work with, so you never repeat it to the architect.
- **Visual.** A board shows the agents working, who handed what to whom and what QA sent back — readable by people who are not developers.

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
| `/develop:setup` | saves your stack, tools and principles once, for every project |
| `/develop:start <idea>` | full workflow, from idea to finished product |
| `/develop:board` | opens the visual board of the team |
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
| `architect` | simple, scalable, language-agnostic architecture (clean architecture, DDD, TDD), contracts, ADRs and a task plan per specialist |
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
2. **Architect** designs the domain, boundaries and contracts, maps them to your stack and breaks the backlog into tasks per specialist.
3. **Devs** implement test-first.
4. **Reviewer** reviews the code.
5. **QA** validates every acceptance criterion. If it rejects, or a requirement is ambiguous, the work goes back to the dev, the architect or the PO, and the cycle repeats.
6. **Infra** and **Deploy** publish according to the configuration.

Details in [docs/workflow.md](docs/workflow.md).

## Artifacts in your project

Everything the agents decide lives in `.develop/`, versioned with the code:

```
.develop/
├── config.yml          # your preferences: stack, tests, infra, deploy
├── templates/          # artifact templates, copied from the plugin
├── board/              # the visual board (index.html + state.js)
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

Run `/develop:setup` once to save what you always work with in `~/.develop/preferences.yml`: stack, tools, hosting, principles and free-text notes. Each project can override it in `.develop/config.yml`, which also holds the required test types, human approval gates, the QA cycle limit and how deploys are done.

Precedence: project `config.yml` > your `preferences.yml` > the architect's decision (recorded in an ADR, and asked when unclear). Details in [docs/configuration.md](docs/configuration.md).

## The board

`/develop:board` opens `.develop/board/index.html`, a single self-contained page with no server and no dependencies. It shows each agent's status, the hand-offs between them, the feedback paths from QA, stories, tasks, open findings and an activity log, and refreshes by itself while the team works. Its Preferences tab is a form that builds your `preferences.yml`.

## Repository layout

```
.claude-plugin/   plugin and marketplace manifests
agents/           the team's agents
commands/         the /develop:* commands
skills/           protocol, engineering principles, testing, design baseline, stack notes
board/            the visual board
templates/        templates for the .develop/ artifacts
docs/             workflow and configuration documentation
```

## License

[MIT](LICENSE)
