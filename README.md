# Develop Agent

A full team of AI agents for software development. Starting from an idea, the agents work in cycles — discovery, architecture, a delivery foundation, then implementation, review, security and QA with every accepted story published — until the product is done.

Inspired by patterns such as OpenSpec and Everything Claude Code: artifacts versioned as files, an explicit workflow, and agents with well-defined roles.

> Status: **v0.4 — early**. The plugin validates and its scripts, hooks and board are tested; the full workflow has not yet been run end to end on a real product.

![The mine: each agent is a miner, each accepted spec a gem](docs/board.png)

## What makes it different

- **Any tool, any model.** A Claude Code plugin, and a plain-files install for any agent that reads `AGENTS.md` — Copilot, OpenCode, Codex and others — with any model behind it, including DeepSeek and local ones.
- **Just talk.** No commands to remember: say what you want — an idea, "continue", "the login is broken", "publish it" — and the team routes it. Every change still gets a record.
- **Specs before code.** After the architecture, the work is cut into minimal, ordered specifications with explicit dependencies and parallel waves; agents execute them one by one. They export to Azure DevOps, Jira or a spreadsheet.
- **Traceable.** Requests, decisions, changes, evidence and history are plain Markdown in the repository, linked to each other, sealed in a hash-chained ledger and checked in CI.
- **Language-agnostic.** The team is opinionated about principles — simplicity, scalability, clean architecture, DDD, TDD, clean code — not about languages. There is no built-in default stack.
- **Set your tools once.** A personal preferences file tells the team what you always work with, so you never repeat it to the architect.
- **Deployable from day one.** The pipeline and the first environment are closed before any feature is written, so every accepted story is live.
- **Security in the flow.** A security agent audits the design, the pipeline, every cycle and every release.
- **Proven, not claimed.** QA uses the running product, and a gate script reads the verdicts before anything is published.
- **Built for organizations.** A policy file above every project and developer, a record of who approved what, and an audit with no AI in it that the pipeline runs as a required check.
- **Existing projects too.** The team can adopt a repository: read it, record what exists, and plan new work on top.
- **On a budget.** Set a token limit for the project and per spec; the team records what each agent spends and stops at the limit.
- **Visual.** The mine: each agent is a miner that digs while it works, tires as it spends tokens and finds a gem when a spec is accepted. Click anything for its full trace — readable by people who are not developers.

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

### Claude Code

```
/plugin marketplace add cacaxiq/develop-agent
/plugin install develop@develop-agent
```

To update: `/plugin marketplace update develop-agent`.

### Any other coding agent

Clone this repository and install the team into your project:

```bash
git clone https://github.com/cacaxiq/develop-agent
```

```bash
sh develop-agent/scripts/install.sh agents-md /path/to/your/project
```

Targets: `agents-md` (universal), `copilot`, `opencode`, `all`. Details and model tiers in [docs/harnesses.md](docs/harnesses.md).

## Usage

Just say what you want:

```
I have an idea: a booking app for barbershops with online payment.
```

The team takes it from there and asks when it needs you. Later, "continue", "add export to PDF", "the login is broken", "where are we?" or "publish it" all work the same way. The commands below are optional shortcuts.

| Command | What it does |
|---|---|
| `/develop:setup` | saves your stack, tools, security and git preferences once, for every project |
| `/develop:start <idea>` | full workflow, from idea to published product |
| `/develop:pitch <idea>` | PO only: discovery, pitch, PRD and backlog |
| `/develop:architecture` | architect only: design, technology mapping, then the specs |
| `/develop:cycle [spec]` | one cycle for a spec: implement → verify → review → security → QA → publish |
| `/develop:export [target]` | CSV of stories, specs and tasks for Azure DevOps, Jira or a spreadsheet |
| `/develop:security [scope]` | security audit of the design, foundation, cycle or release |
| `/develop:qa` | runs QA on the current state, in the running product |
| `/develop:deploy [environment]` | publishes to an environment, or closes the delivery foundation |
| `/develop:adopt` | brings an existing repository under the team |
| `/develop:audit` | evidence, traceability, approvals, policy and budget — the check the pipeline runs |
| `/develop:report` | management report: status, cycles and cost per spec |
| `/develop:sync [target]` | synchronizes with Jira or Azure DevOps through a connector or CLI |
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
idea → PO → Architect → Specs → Infra + Deploy ─► ┌ Devs → Verify → Reviewer → Security → QA ┐ ─► published
          (design audit) (plan)   (foundation)    └──────────── sent back: next cycle ────────┘     per spec
```

1. **PO** restates the idea, asks what is open, then writes the pitch, the PRD and the backlog.
2. **Architect** designs the domain, boundaries and contracts and maps them to your stack; **Security** audits the design.
3. **Architect** writes the specs: minimal, ordered, with dependencies and parallel waves. The first spec is always the foundation.
4. **Infra** and **Deploy** close the path from a commit to a running environment, before any feature exists.
5. For each spec, in order: **Devs** implement test-first, the checks run, **Reviewer** and **Security** audit, and **QA** proves it in the running product. Anything rejected goes back to the dev, the architect or the PO and the cycle repeats.
6. An accepted spec is committed and published automatically; **Deploy** confirms it and **QA** smoke-tests the environment.
7. Production is released with your confirmation.

Details in [docs/workflow.md](docs/workflow.md).

## Artifacts in your project

Everything the agents decide lives in `.develop/`, versioned with the code:

```
.develop/
├── config.yml          # your preferences: stack, tests, infra, deploy
├── templates/          # artifact templates, copied from the plugin
├── board/              # the mine (index.html + generated state.js)
├── pitch.md            # PO
├── prd.md              # PO
├── backlog.md          # PO — index of stories
├── stories/            # S-NNN — one requirement each, with acceptance criteria
├── architecture.md     # architect
├── discovery.md        # PO — what was understood and the open questions
├── adr/                # architecture decision records
├── specs/              # SP-NNN — the ordered steps the team executes, and plan.md
├── changes/            # C-NNN — one record per feature, fix or tweak, with its trace
├── history.md          # append-only line per accepted change
├── lessons.md          # rules learned from recurring findings
├── activity.log        # append-only hand-offs and decisions
├── cost.log            # tokens spent per agent and spec
├── approvals.log       # who approved what, and when
├── ledger.log          # hash chain sealing the evidence
├── policy.yml          # organization rules, if any
├── report.md           # management report
├── team/               # the team itself, when installed for tools other than Claude Code
├── export/             # CSV for Azure DevOps, Jira, spreadsheets
├── infra.md            # environments, variables, how a commit is published
├── security/           # design and foundation audits
├── ux/                 # flows and design system
├── tasks/              # one file per task, with owner and status
├── cycles/NN/          # verify, review, security, QA and deploy reports of each cycle
└── state.md            # current phase and next steps
```

## Configuration

Run `/develop:setup` once to save what you always work with in `~/.develop/preferences.yml`: stack, tools, hosting, principles and free-text notes. Each project can override it in `.develop/config.yml`, which also holds the required test types, approval points, git permissions, the `verify` commands, the security threshold and the environments.

Precedence: organization `policy.yml` > project `config.yml` > your `preferences.yml` > the architect's decision (recorded in an ADR, and asked when unclear). Details in [docs/configuration.md](docs/configuration.md).

## Memory and traceability

The memory is the `.develop/` folder itself: plain Markdown with frontmatter and `[[wikilinks]]`, versioned with the code. It opens as a linked vault in Obsidian or any Markdown tool, and depends on none. A graph index (`graphify` by default, if installed) can sit on top to let agents navigate instead of reading everything; it is derived data and can be rebuilt or swapped.

For audits, every accepted change has a record that links the request to the spec, the story, the tasks, the commits, the gate reports and the publication. Reports are sealed in `.develop/ledger.log`, a SHA-256 chain: edit a sealed report and `scripts/ledger.sh verify` fails. On its own that makes tampering detectable, not impossible — it becomes a guarantee when the pipeline re-runs the checks and verifies the ledger on a protected branch. See [docs/workflow.md](docs/workflow.md#integrity-of-the-evidence).

## The board

`/develop:board`, or just asking to see the board, opens `.develop/board/index.html`: a single self-contained page with no server and no dependencies, generated from the records by `scripts/board.sh`. Each agent is a miner — digging while it works, holding a gem when its part is done, flagged when blocked, and tiring as it spends tokens against the budget. Each accepted spec becomes a gem in the vault. Selecting a miner, a gem, a spec or a change opens its full trace: what was asked, what was done, tasks, gate verdicts, findings, cost and the activity trail. It refreshes by itself while the team works. Its Preferences tab is a form that builds your `preferences.yml`.

## Repository layout

```
.claude-plugin/   plugin and marketplace manifests
agents/           the team's agents
commands/         the /develop:* commands
skills/           team (conversation router), protocol, engineering principles, testing, design baseline, stack notes
hooks/            session restore, compaction guidance, secret guard
scripts/          install, cycle gate, audit, board data, export, impact, report, ledger, hook scripts
board/            the visual board
templates/        templates for the .develop/ artifacts
docs/             workflow, configuration and harness documentation
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md). Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
