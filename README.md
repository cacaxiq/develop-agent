# Develop Agent

A full team of AI agents for software development. Starting from an idea, the agents work in cycles — discovery, architecture, a delivery foundation, then implementation, review, security and QA with every accepted story published — until the product is done.

Inspired by patterns such as OpenSpec and Everything Claude Code: artifacts versioned as files, an explicit workflow, and agents with well-defined roles.

> Status: **v0.2 — early**. The plugin validates and its gate script, hooks and board are tested; the full workflow has not yet been run end to end on a real product.

![The board: agents, hand-offs, tasks and activity](docs/board.png)

## What makes it different

- **Language-agnostic.** The team is opinionated about principles — simplicity, scalability, clean architecture, DDD, TDD, clean code — not about languages. There is no built-in default stack.
- **Set your tools once.** A personal preferences file tells the team what you always work with, so you never repeat it to the architect.
- **Deployable from day one.** The pipeline and the first environment are closed before any feature is written, so every accepted story is live.
- **Security in the flow.** A security agent audits the design, the pipeline, every cycle and every release.
- **Proven, not claimed.** QA uses the running product, and a gate script reads the verdicts before anything is published.
- **Visual.** A board shows the agents working, who handed what to whom and what QA sent back — readable by people who are not developers.

## Requirements

| Dependency | Required | Used for |
|---|---|---|
| [Claude Code](https://claude.com/claude-code) | yes | runs the plugin (agents, commands and skills) |
| Git | yes | versioning, branches and worktrees |
| A POSIX shell (`sh`) | yes | the cycle gate and the hooks; on Windows, Git Bash provides it |
| Node.js | **no** | the plugin is Markdown, JSON and shell; there is no `npm install` |

The tools of the stack chosen by the architect (for example the .NET SDK, Node, Rust, Playwright) are dependencies of **your project**, not of the plugin. The architect lists them in `.develop/architecture.md`.

The security agent uses Claude Code's built-in `security-review` skill by default; another security skill can be set in the configuration, and without one it falls back to its own checklist.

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
| `/develop:setup` | saves your stack, tools, security and git preferences once, for every project |
| `/develop:start <idea>` | full workflow, from idea to published product |
| `/develop:pitch <idea>` | PO only: discovery, pitch, PRD and backlog |
| `/develop:architecture` | architect only: design, technology mapping and task plan |
| `/develop:cycle [story]` | one cycle: implement → verify → review → security → QA → publish |
| `/develop:security [scope]` | security audit of the design, foundation, cycle or release |
| `/develop:qa` | runs QA on the current state, in the running product |
| `/develop:deploy [environment]` | publishes to an environment, or closes the delivery foundation |
| `/develop:board` | opens the visual board of the team |
| `/develop:status` | shows the current phase and what is left |
| `/develop:doctor` | checks that the plugin and the project are set up correctly |

## The team

| Agent | Role |
|---|---|
| `po` | discovery, critical pitch with go/no-go, PRD, backlog with acceptance criteria |
| `architect` | simple, scalable, language-agnostic architecture (clean architecture, DDD, TDD), contracts, ADRs, approved dependencies and a task plan |
| `infra` | walking skeleton, reproducible build, pipeline and environments — before any feature |
| `dev-backend` | APIs, business rules, integrations |
| `dev-frontend` | web interfaces |
| `dev-database` | data modeling, migrations, query performance |
| `dev-mobile` | iOS/Android apps |
| `dev-desktop` | desktop apps |
| `dev-ux` | usability, flows, design system, accessibility |
| `reviewer` | code review: correctness, architecture, scope, tests |
| `security` | audits design, pipeline, every cycle and every release |
| `qa` | proves every criterion in the running product; approves or sends back |
| `deploy` | proves the delivery path, confirms each publication, releases to production |

Each agent has a default model (a stronger one for `po`, `architect`, `reviewer` and `security`), which you can override under `models` in your configuration.

## The workflow

```
idea → PO → Architect → Infra + Deploy ─► ┌ Devs → Verify → Reviewer → Security → QA ┐ ─► published
            (design audit)  (foundation)  └──────────── sent back: next cycle ────────┘     per story
```

1. **PO** restates the idea, asks what is open, then writes the pitch, the PRD and the backlog.
2. **Architect** designs the domain, boundaries and contracts and maps them to your stack; **Security** audits the design.
3. **Infra** and **Deploy** close the path from a commit to a running environment, before any feature exists.
4. For each story: **Devs** implement test-first, the checks run, **Reviewer** and **Security** audit, and **QA** proves it in the running product. Anything rejected goes back to the dev, the architect or the PO and the cycle repeats.
5. An accepted story is committed and published automatically; **Deploy** confirms it and **QA** smoke-tests the environment.
6. Production is released with your confirmation.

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
├── discovery.md        # PO — what was understood and the open questions
├── adr/                # architecture decision records
├── infra.md            # environments, variables, how a commit is published
├── security/           # design and foundation audits
├── ux/                 # flows and design system
├── tasks/              # one file per task, with owner and status
├── cycles/NN/          # verify, review, security, QA and deploy reports of each cycle
└── state.md            # current phase and next steps
```

## Configuration

Run `/develop:setup` once to save what you always work with in `~/.develop/preferences.yml`: stack, tools, hosting, principles and free-text notes. Each project can override it in `.develop/config.yml`, which also holds the required test types, approval points, git permissions, the `verify` commands, the security threshold and the environments.

Precedence: project `config.yml` > your `preferences.yml` > the architect's decision (recorded in an ADR, and asked when unclear). Details in [docs/configuration.md](docs/configuration.md).

## The board

`/develop:board` opens `.develop/board/index.html`, a single self-contained page with no server and no dependencies. It shows each agent's status, the hand-offs between them, the feedback paths from QA, stories, tasks, open findings and an activity log, and refreshes by itself while the team works. Its Preferences tab is a form that builds your `preferences.yml`.

## Repository layout

```
.claude-plugin/   plugin and marketplace manifests
agents/           the team's agents
commands/         the /develop:* commands
skills/           protocol, engineering principles, testing, design baseline, stack notes
hooks/            session restore, compaction guidance, secret guard
scripts/          cycle gate, hook scripts, repository validation
board/            the visual board
templates/        templates for the .develop/ artifacts
docs/             workflow and configuration documentation
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md). Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
