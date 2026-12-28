# Develop Agent

**A team of AI agents that takes a request and delivers it finished.**

You describe what you want in plain language. A product owner, an architect, specialist developers, a reviewer, a security auditor, a QA and a deploy specialist take it from idea to a published, verified change — and when a check finds a problem, the work goes back until it passes. Everything they decide and do is recorded in your repository.

![The mine: each agent is a miner, each accepted spec a gem](docs/board.png)

[Watch the 24-second tour](docs/mine.mp4) · [Run the offline demo](board/src/README.md)

> **Status: v1.0.** The team took a first real product from an idea to a program people download on Windows and Mac. That run was in Claude Code; for the other tools the installation was checked, and a full project in each has not been run yet. Reports are welcome.

---

## Contents

- [What you get](#what-you-get)
- [The premises](#the-premises)
- [Requirements](#requirements)
- [Install](#install)
- [Your first run, step by step](#your-first-run-step-by-step)
- [Working with the team day to day](#working-with-the-team-day-to-day)
- [Set your preferences once](#set-your-preferences-once)
- [The board](#the-board)
- [The team](#the-team)
- [What ends up in your repository](#what-ends-up-in-your-repository)
- [For organizations](#for-organizations)
- [Commands](#commands)
- [Questions and problems](#questions-and-problems)
- [Contributing](#contributing)

---

## What you get

- **A worker, not a chat.** Give it a task; it plans, builds, checks and publishes, and comes back to you only for decisions that are yours.
- **No commands to memorize.** "I have an idea…", "continue", "the login is broken", "where are we?", "publish it" — the team routes whatever you say.
- **A real process behind the conversation.** Discovery, architecture, specifications, a delivery pipeline before any feature, then one small spec at a time through verification, review, security and QA.
- **Proof instead of promises.** QA uses the running product. A script reads the verdicts before anything is published. Reports are sealed so later edits are detectable.
- **A record of everything.** What was asked, what was decided, what changed, who approved it and where it runs — plain Markdown in your repository.
- **Your stack, your tools, your model.** No built-in technology. Works in Claude Code, GitHub Copilot, OpenCode, Codex, Gemini CLI, Cursor and any other agent that reads `AGENTS.md`.
- **Something to look at.** A board where each agent is a miner you can watch working, and click for its full trace.

## The premises

These are the ideas the whole thing is built on. If you disagree with them, this is not the tool for you.

1. **Principles over languages.** The team is opinionated about simplicity, scalability, clean architecture, DDD, TDD and clean code — never about a language or framework. Technology is your choice, or the architect's with a written reason.
2. **Specs before code.** Nothing is built without a small, ordered specification that says exactly what "done" means and what it depends on.
3. **Publishable before it has features.** The path from a commit to a running environment is closed first, so every accepted spec is live as soon as it is committed.
4. **Done means it works in the running product.** Green tests are necessary and not sufficient.
5. **Minimal is never less scope.** The simplest implementation of everything that was agreed. Nobody shrinks the scope quietly.
6. **Ask, do not assume.** The team restates what it understood and asks what is open, as multiple-choice questions, before writing requirements or choosing technology.
7. **Files are the memory.** Agents start with no memory of the conversation; what is not written in `.develop/` does not exist. That is also what makes the work auditable and resumable.
8. **Gates are checked, not trusted.** Verdicts are read by a script, evidence is sealed, and a pipeline can re-run it all without any AI.
9. **You stay in charge.** Approvals at the points that matter, autonomy only when you grant it, and a hard stop for anything destructive, paid or irreversible.

## Requirements

| You need | Why |
|---|---|
| A coding agent: [Claude Code](https://claude.com/claude-code), GitHub Copilot, OpenCode, Codex, Gemini CLI, Cursor, or any other that reads `AGENTS.md` | runs the team |
| Git | versioning; the records live in the repository |
| A POSIX shell (`sh`) | the gate, board, audit and export scripts — on Windows, Git Bash provides it |

There is **nothing to `npm install`**. The plugin is Markdown, JSON and shell. The tools of whatever stack your product uses are dependencies of your product, not of the plugin; the architect lists them.

Optional, used when present: the `security-review` skill (Claude Code's built-in) for audits, a design skill such as Impeccable or UI UX Pro Max, and a graph index such as Graphify. Without them the team falls back to its own checklist, its built-in design baseline and the Markdown records.

## Install

It works with **any coding agent**. The team is the same everywhere: the same roles, procedures, scripts, records and board. Only the way in changes.

| Your tool | Install | How the roles run |
|---|---|---|
| **Claude Code** | plugin, below | as subagents, with hooks and `/develop:*` shortcuts |
| **GitHub Copilot** (VS Code, CLI, GitHub.com) | `copilot` | as custom agents, in `.github/agents/` |
| **OpenCode** (any provider, local models too) | `opencode` | as subagents, in `.opencode/agents/` |
| **OpenAI Codex** | `codex` | as custom agents, in `.codex/agents/` |
| **Gemini CLI** | `gemini` | as subagents, in `.gemini/agents/` |
| **Cursor, Windsurf, Zed** and any other that reads `AGENTS.md` | `agents-md` | one role at a time, or with the subagents of the tool |

What was tried in each one, and what was not, is in [docs/harnesses.md](docs/harnesses.md#what-has-been-tested).

### Claude Code

Inside Claude Code, run these two commands:

```
/plugin marketplace add cacaxiq/develop-agent
```

```
/plugin install develop@develop-agent
```

Then check the installation:

```
/develop:doctor
```

To update later: `/plugin marketplace update develop-agent`. To remove: `/plugin uninstall develop@develop-agent`.

### Every other tool

Clone this repository once:

```bash
git clone https://github.com/cacaxiq/develop-agent
```

Then install the team into your project, with the word of your tool from the table — here, `copilot`:

```bash
sh develop-agent/scripts/install.sh copilot /path/to/your/project
```

If people in the project use different tools, use `all`: they work on the same records. Then open your agent in the project and say what you want, as in Claude Code.

The command copies the team to `.develop/team/` and writes the files your tool reads. To update, `git pull` in the clone and run it again: it replaces only its own files and its own block in the instruction files. On Windows, run it in Git Bash. Gemini CLI asks you to approve the new roles the first time.

## Your first run, step by step

Open your agent in an empty folder (or an existing project — see [existing projects](#i-already-have-a-project)) and say what you want to build:

```
I want an app that imports my bank statements, categorizes the transactions and shows where my money goes each month.
```

Here is what happens, and what you will be asked.

| # | Step | What the team does | What you do |
|---|---|---|---|
| 1 | **Understanding** | The PO restates your idea — what it does and does *not* do — and lists the questions that change the product, as multiple choice with a recommendation. | Answer the questions. Correct anything it misread. |
| 2 | **Pitch** | Market research, strengths and weaknesses, a plain go / no-go, suggested features, a roadmap, the requirements and the stories. | Approve the pitch, or send it back. Accept or decline suggestions. |
| 3 | **Architecture** | The architect designs the domain, structure and contracts, then maps technology. Where the requirements do not point to one answer, it asks you. Security audits the design. | Choose between options when asked. Approve the architecture. |
| 4 | **Specs** | The work is cut into small ordered specifications with dependencies and parallel waves. | Approve the sequence; reorder, split or merge if you want. |
| 5 | **Foundation** | A walking skeleton, the pipeline and the first environment — before any feature. | Say where it will be published (a local environment counts). Allow the first commit. |
| 6 | **Cycles** | For each spec: implement test-first → deterministic checks on every system it must run on → review and security as the risk asks → QA in the running product → somebody new with only the guide → gate → commit or pull request → publish → smoke test. Findings go back to whoever owns them and the cycle repeats. | By default, approve each spec's plan. Or grant a run: *"do SP-002 to SP-008 without stopping."* |
| 7 | **Release** | A release audit, then production. | Confirm. Production always asks. |

At any moment you can ask "where are we?" or open the [board](#the-board). If the session is closed or the context is compacted, the team resumes from the saved state.

**Honest expectations for a first run:** the planning steps are thorough and take time and tokens — a small product goes through several rounds before the first line of code. That is the price of specs, traceability and gates. If you only need a quick script, this is more process than you want.

## Working with the team day to day

You do not need commands. Say it the way you would say it to a colleague:

| You say | The team |
|---|---|
| "continue" / "next" | resumes from the saved state |
| "add export to PDF" | opens a change record, writes the story and the spec, runs the cycle |
| "the import fails with accented names" | reproduces it, fixes it test-first, runs the checks |
| "change the title of the report screen" | makes the tweak, verifies it, records it |
| "the client changed their mind about SP-006" | shows the impact on dependent specs, revises, re-plans |
| "where are we?" / "what did we do last week?" | answers from the records, with ids |
| "run the next three specs without stopping" | records a bounded autonomy grant |
| "publish it" | runs the gate and the release flow |
| "how much has this cost?" | reports tokens per spec and per agent |
| "export this to Jira" | writes the CSV for Azure DevOps, Jira or a spreadsheet |
| "is everything in order?" | runs the audit |
| "always use pnpm" | offers to save it as a preference |

Every feature, fix or tweak gets a change record first, so nothing is done loose — even when the request is casual.

### I already have a project

Say so — *"take over this repository"* — or run `/develop:adopt`. The team reads the code before changing anything: it records the architecture as it is, the stories the product already fulfils and a baseline of what passes and fails, all marked as inferred for you to confirm. New work is planned on top.

## Set your preferences once

Tell the team what you always work with and it stops asking. Preferences live in `~/.develop/preferences.yml` and apply to every project; a project can override them in `.develop/config.yml`.

![The preferences form](docs/preferences.png)

Three ways to create the file:

1. **The form** — open the board and go to the Preferences tab. Tick the layers you build, pick from the lists (or "Decide per project", or type your own), and download the file.
2. **`/develop:setup`** — guided questions in the conversation.
3. **By hand** — copy [templates/preferences.yml](templates/preferences.yml).

What you can set: stack per layer (or `none` for a layer you never build), test tools, pipeline, where you publish, which principles to enforce, the security audit skill and its threshold, the graph index, the market-research tool, the design skill, languages (conversation, documents, code), git permissions, a token budget, model tiers, and free-text notes that every agent reads as coming from you.

Precedence: organization `policy.yml` → project `config.yml` → your `preferences.yml` → the architect's decision. Details in [docs/configuration.md](docs/configuration.md).

## The board

Ask to see the board, or run `/develop:board`. It opens `.develop/board/index.html` — one self-contained page, no server.

- Each agent is a **member of the crew**: the bosses plan outside, the miners dig, the inspectors check, the driver delivers. They move while they work, hold a gem when their part is done and are flagged when blocked.
- The **tool** in its hand is the skill it is using: a pickaxe for back end, a brush for front end, a shovel for the database, scales for testing. Its details list every skill.
- The **energy bar** under a miner drains as it spends tokens against your budget; a tired miner slows down.
- Each accepted spec becomes a **gem** in the vault and fills the **great gem**: the finished product.
- **Click anything** — a miner, a gem, a spec, a change — for its full trace: what was asked, what was done, tasks, gate verdicts, findings, cost and the activity trail.
- It refreshes by itself. Its data is generated from the records by a script, so it shows what actually happened.

## The team

Something is an **agent** only when it needs its own context or must be independent of whoever did the work:

| Agent | Role |
|---|---|
| `po` | discovery, critical pitch with go/no-go, feature suggestions, roadmap, requirements and stories |
| `architect` | simple, scalable, language-agnostic architecture; contracts, decision records, the specs and their tasks |
| `infra` | walking skeleton, reproducible build, pipeline and environments — before any feature |
| `dev` | implements one task, test-first, in the specialty that owns it |
| `reviewer` | correctness, architecture, scope, tests, dependencies |
| `security` | audits the design, the pipeline, every cycle and every release |
| `qa` | proves every criterion in the running product; approves or sends back |
| `deploy` | proves the delivery path, confirms each publication, releases to production |

The `dev` agent loads **one specialty** per task: `dev-backend`, `dev-frontend`, `dev-database`, `dev-mobile`, `dev-desktop` or `dev-ux`.

Procedures are **skills**, read only when their moment comes: branches, commits and pull requests, engineering principles, testing, the design baseline, stack notes.

**The team fits the project.** The architect lists the roles the product needs under `team` in `.develop/config.yml`. No mobile app means no mobile dev, in the work or on the board.

Each run gets a model **tier** — strong, standard or light — chosen by a script from the role, the task and the risk; you can map tiers to the models of whatever tool you use.

```
request → PO → Architect → Specs → Infra + Deploy ─► ┌ Devs → Verify → Reviewer → Security → QA ┐ ─► published
            (design audit)  (plan)   (foundation)    └──────────── sent back: next cycle ────────┘     per spec
```

Where findings go: a defect or missing scope to the dev that owns the task; a usability problem to `dev-ux`; a pipeline problem to `infra`; a design flaw to `architect`; an unclear requirement to `po`. After `max_qa_cycles` rejections of the same spec the team stops and asks you. The full flow is in [docs/workflow.md](docs/workflow.md).

## What ends up in your repository

Everything lives in `.develop/`, versioned with your code. It is plain Markdown with frontmatter and `[[wikilinks]]`, so it opens as a linked vault in Obsidian or any Markdown tool and depends on none of them.

```
.develop/
├── config.yml          # this project's settings
├── discovery.md        # what was understood, the questions and your answers
├── pitch.md  roadmap.md  prd.md  backlog.md
├── stories/            # S-NNN — one requirement each, with acceptance criteria
├── architecture.md     # the design
├── adr/                # decision records
├── specs/              # SP-NNN — the ordered steps, and plan.md
├── tasks/              # T-NNN — one owner each
├── changes/            # C-NNN — one record per feature, fix or tweak, with its trace
├── cycles/NN/          # verify, review, security, QA and deploy reports
├── security/           # design and foundation audits
├── history.md          # one line per accepted change (append-only)
├── activity.log        # hand-offs and decisions (append-only)
├── approvals.log       # who approved what, and when
├── cost.log            # tokens per agent and spec
├── ledger.log          # hash chain sealing the evidence
├── lessons.md          # what the team learned in this project
├── state.md            # where the run is, for resuming
├── board/              # the board
└── export/             # CSV for Azure DevOps, Jira, spreadsheets
```

The hierarchy is **story → spec → task**, which maps to Feature → User Story → Task in Azure DevOps and Epic → Story → Sub-task in Jira.

## For organizations

- **Policy above everyone.** A `policy.yml` sets allowed stacks, required approvals and principles, the minimum security threshold and a maximum budget. A project or a developer cannot relax it.
- **Who approved what.** Every approval is appended to a log with the person, the decision and the time.
- **An audit with no AI in it.** `scripts/audit.sh` checks the evidence chain, that every accepted spec has a closed change record with commits and a passing gate, the approvals, the policy and the budget. Templates for GitHub Actions and Azure Pipelines are in [templates/ci/](templates/ci/).
- **Tamper-evident evidence.** Reports are sealed in a SHA-256 chain. On its own that makes edits detectable; it becomes a guarantee when the pipeline re-runs the checks on a protected branch. What runs on the developer's machine produces the records — what runs on the server checks them.
- **Management view.** `scripts/report.sh` gives status, cycles, cost and dates per spec.
- **Trackers.** Export to CSV, or sync through a connector or CLI when one is available.

## Commands

Optional shortcuts; everything above works by conversation.

| Command | What it does |
|---|---|
| `/develop:start <idea>` | full workflow, from an idea to a published product |
| `/develop:adopt` | brings an existing repository under the team |
| `/develop:setup` | saves your preferences once, for every project |
| `/develop:pitch <idea>` | PO only: discovery, pitch, requirements and stories |
| `/develop:architecture` | architect only: design, technology mapping, then the specs |
| `/develop:cycle [spec]` | one cycle for a spec: implement → verify → review → security → QA → publish |
| `/develop:qa` | QA on the current state, in the running product |
| `/develop:security [scope]` | security audit of the design, foundation, cycle or release |
| `/develop:deploy [environment]` | publishes to an environment, or closes the delivery foundation |
| `/develop:status` | where the project is and what is left |
| `/develop:board` | opens the board |
| `/develop:report` | management report: status, cycles and cost per spec |
| `/develop:audit` | the check the pipeline runs: evidence, traceability, approvals, policy, budget |
| `/develop:export [target]` | CSV for Azure DevOps, Jira or a spreadsheet |
| `/develop:sync [target]` | synchronizes with Jira or Azure DevOps through a connector or CLI |
| `/develop:doctor` | checks that the plugin and the project are set up correctly |

## Questions and problems

**It asks too many questions.** That is by design at the start — a misread idea is the most expensive mistake. After the pitch and the architecture are approved, grant a run ("do the next five specs without stopping") and it will only stop for decisions that are yours.

**Can it run without me?** Yes. Say "do it all and call me when it is ready", or set `cycle.mode: autonomous`. It asks its questions once at the start, then works until the product passes every check. It stops only for what a person alone can resolve: a login or secret, spending, a destructive action on real data, publishing to other people, or a budget limit. Choices it made on the way are listed for you.

**It is spending a lot of tokens.** Say "it is spending too much": the team shows where it went. It already gives each run the lightest model that fits, asks for the checks the risk of a change needs, and moves to a stronger model only when work is sent back. You do not have to name models; you can, under `models`. A hard limit under `budget` exists for whoever needs one, but it can stop work in the middle.

**Which technology does it use?** Whatever you set. With nothing set, the architect chooses from the requirements, writes down why, and asks you when there is no clear winner. It never picks where you publish.

**Can I use it without Claude Code?** Yes, through `scripts/install.sh`. See [docs/harnesses.md](docs/harnesses.md) for what has and has not been tested.

**The session ended in the middle.** Open the agent again in the same folder and say "continue". The state is in `.develop/state.md`.

**A gate keeps failing.** Ask "why is SP-00N blocked?". After the configured number of rejections the team stops and shows the findings that persist and the options.

**What do the commits look like?** `feat(import): read CSV statements`, followed by the spec, the change record, the tasks, the agents that did the work and the cycle that verified it. You are the git author. Prefer pull requests? Set `git.pull_requests: true` and each spec gets its branch and a pull request with its evidence. If your repository already has a convention, the team follows it.

**Can a developer edit the reports to make a gate pass?** Locally, yes — files can always be edited. The ledger makes it detectable, and the pipeline audit on a protected branch makes it fail. See [docs/workflow.md](docs/workflow.md#integrity-of-the-evidence).

**Something is not working.** Run `/develop:doctor`. To switch the hooks off, set `DEVELOP_HOOKS=off`.

## Contributing

Pull requests are welcome and go to the `develop` branch; every change is reviewed by the maintainer. See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md). Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

```
.claude-plugin/   plugin and marketplace manifests
agents/           the team's agents
commands/         the /develop:* commands
skills/           team (router), orchestration, protocol, dev specialties, version control, engineering, testing, design baseline, stack notes
hooks/            session restore, compaction guidance, secret guard
scripts/          install, cycle gate, audit, board data, export, impact, report, ledger
board/            the board
templates/        templates for the .develop/ records, policy and pipelines
docs/             workflow, configuration and harness documentation
```

## License

[MIT](LICENSE)
