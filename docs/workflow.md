# Workflow

## Principles

- **Principles over languages.** The team enforces the `engineering` skill in any stack; technology comes from the user's configuration.
- **Files are the memory.** Every agent starts with no context; everything it needs is in `.develop/`. No decision lives only in the conversation.
- **The command orchestrates, the agents execute.** Subagents do not call other subagents. The command decides the next step by reading `state.md` and the verdict lines.
- **Publishable before it has features.** The path from a commit to a running environment is closed right after the architecture, so every later commit is published automatically.
- **Done means it works in the running product.** Green tests are necessary, not sufficient.
- **Minimal is never less scope.** The simplest implementation of everything that was agreed.
- **Gates are checked, not trusted.** A script reads the verdicts of the cycle before anything is published.

## What loads when

Context is paid for on every run, so each thing loads as late as it can:

| Loads | What |
|---|---|
| Every session | one-line descriptions of the agents and skills; in other tools, a short index in `AGENTS.md` |
| When the team runs | the `team` router and `orchestration`, in the main conversation only |
| When an agent starts | its role, the `protocol` and, for those that need them, `engineering` and `testing` |
| When the work calls for it | one specialty, `version-control`, `design-baseline`, `stack-notes`, a command's procedure |

`scripts/validate.py` fails when an agent would load more than 3,500 words on every run.

## Phases

| # | Phase | Agents | Output | Your approval |
|---|---|---|---|---|
| 1 | Discovery and pitch | `po` | `discovery.md`, `pitch.md`, `prd.md`, `backlog.md` | answers to the open questions; `pitch` |
| 2 | Architecture | `architect`, `security` | `architecture.md`, `adr/`, `tasks/`, `security/design.md` | `architecture` |
| 3 | Specs | `architect` | `specs/SP-NNN-*.md`, `specs/plan.md`, `tasks/` | `specs` |
| 4 | Foundation | `infra`, `deploy`, `security` | walking skeleton, pipeline, environments, `infra.md`, `security/foundation.md` | provider; first commit and push; `foundation` |
| 5 | Cycles, one spec at a time | `dev-*`, `reviewer`, `security`, `qa`, `deploy` | code and tests, `cycles/NN/` reports, a published increment | each `spec`, unless an autonomy grant covers it |
| 6 | Production release | `security`, `deploy` | release audit, `cycles/NN/deploy.md` | `production`, always |

## Talking instead of commanding

The `team` skill is the front door. It reads what the user says, restates it when it is long or ambiguous, and routes it: a new idea, "continue", a feature, a fix, a tweak, a status or history question, a publication, an approval, an autonomy grant, a budget or a preference. Features, fixes and tweaks each open a change record before any work, so nothing is done loose. Commands are shortcuts to the same flows.

## Specs

After the architecture is approved the architect cuts the work into specifications: minimal, ordered, each with its dependencies and a wave number. Specs in the same wave do not depend on each other and may run in parallel; a spec never starts before the ones it depends on are accepted. `SP-001` is always the foundation; what everything needs (data store, authentication, application shell) follows; then one user-facing step at a time. Each spec is detailed enough to be built by an agent with no other context and is broken into tasks, one owner each.

The hierarchy is story → spec → task, and `scripts/export.sh` writes it as CSV:

| Ours | Azure DevOps | Jira |
|---|---|---|
| Story `S-NNN` | Feature | Epic |
| Spec `SP-NNN` | User Story | Story |
| Task `T-NNN` | Task | Sub-task |

`work-items.csv` carries every field for spreadsheets. The import files were validated as well-formed CSV; they have not been imported into a live Azure DevOps or Jira instance by the maintainers.

## The foundation

After the pitch and the first validation of the architecture, and before the first feature commit:

1. `infra` builds the walking skeleton, the reproducible build, the local environment and the pipeline, and fills in the `verify` commands.
2. `deploy` publishes the skeleton through the configured route, checks health and exercises the way back.
3. `security` audits the pipeline and the environments.

The phase is closed only when a commit on the delivery branch reaches the first environment with no manual step. From then on each accepted story is live as soon as it is committed — on Docker, on a platform such as Coolify, or wherever the architecture defined. The provider is always your choice.

## A cycle

```
plan → implement → verify → review → security → QA → gate → commit / PR → publish → smoke → accepted
          ▲                                             │
          └────────────── findings sent back ───────────┘
```

| Step | Who | Report | Approving verdict |
|---|---|---|---|
| Verify | the orchestrator runs the `verify` commands | `cycles/NN/verify.md` | `PASSED` |
| Review, medium and high risk | `reviewer` | `cycles/NN/review.md` | `APPROVED` |
| Security, high risk | `security` | `cycles/NN/security.md` | `APPROVED` |
| QA | `qa`, in the running product | `cycles/NN/qa.md` | `APPROVED` |
| First use, when a person sees something new | a fresh agent with only the guide | `cycles/NN/first-use.md` | `APPROVED` |
| Publish | `deploy` confirms, `qa` smoke-tests | `cycles/NN/deploy.md` | `PUBLISHED` |

`scripts/check-cycle.sh` reads the risk in the change record, asks for the reports it needs and refuses the cycle unless all approve. With no risk recorded, or `cycle.checks: all`, it asks for all of them. `scripts/record.sh` opens and closes the change records; closing refuses while anything is missing.

### Where findings go

| Finding | Goes back to |
|---|---|
| implementation defect, missing scope, insufficient test | the `dev-*` that owns the task |
| usability or accessibility problem | `dev-ux` / the dev of the interface |
| vulnerability in code | the `dev-*` that owns the task |
| vulnerability in pipeline or environment | `infra` |
| design flaw | `architect` |
| ambiguous, contradictory or missing requirement | `po` |

The next cycle opens with only the open findings. On reaching `cycle.max_qa_cycles` for the same story the team stops and asks for a decision.

## Version control

Only the orchestrator commits, pushes, opens pull requests, merges and tags, following the `version-control` skill. Two modes, set by `git.pull_requests`:

| | Direct (default) | Pull request |
|---|---|---|
| Work happens on | the base branch | `feature/SP-003-import-csv`, one per spec |
| After the gate | commits are pushed and publish themselves | a pull request opens with its trace and evidence |
| Who merges | — | you, or the team with `merge_by: team`; the team never approves its own pull request |
| Suits | one person | a team, a protected branch |

A commit is `type(scope): summary` plus lines naming the spec, change record, tasks, agents and verifying cycle. `scripts/check-commit.sh <base>..HEAD` checks the format and can run in CI; `scripts/audit.sh` checks that each accepted spec's commits name it. A convention the repository already has takes precedence.

## Approval and autonomy

By default the team waits at `pitch`, `architecture`, `specs`, `foundation`, each `spec` and `production`. With `cycle.mode: autonomous` it does not wait: it runs to the finished product and stops only for what a person alone can resolve. In guided mode you can grant a bounded run — "run SP-003 to SP-007 without stopping" — which is recorded in `state.md`, covers only that range and expires with it. Dependencies outside the approved list, anything that costs money, destructive actions, and the first commit and push always ask.

## Security

The `security` agent runs at four moments — design, foundation, every cycle, release — using the skill set under `security.skill` (`security-review`, Claude Code's built-in, by default) plus its own checklist. A missing skill never means a skipped audit. Findings at or above `security.block_on` reject the cycle.

## Integrity of the evidence

A report written on a developer's machine is a claim, and local files can always be edited. The team therefore layers three things:

1. **Sealing.** When a gate passes, `scripts/ledger.sh seal` records the SHA-256 of each report in `.develop/ledger.log`, every line chained to the previous one. Sealed reports are never edited; a correction is a new cycle.
2. **Independent re-run.** The pipeline built in the foundation runs the `verify` commands itself and `ledger.sh verify`. A local "approved" does not publish anything the pipeline rejects.
3. **Protected history.** Protect the delivery branch, forbid force-push, require the pipeline checks, and optionally require signed commits and review for changes under `.develop/`.

The ledger alone is tamper-evident, not tamper-proof: someone who can rewrite history can rebuild the chain. Layers 2 and 3 are what turn it into a guarantee, and they live in the pipeline and the repository settings, outside the developer's machine.

## Organizations

- **Policy.** `.develop/policy.yml`, or the file named by `DEVELOP_POLICY`, sits above every project and developer: allowed stacks, required approvals and principles, the minimum security threshold, a maximum budget. Keep it where a developer cannot change it alone.
- **Approvals.** Each approval is appended to `.develop/approvals.log` with who decided and when.
- **Audit.** `scripts/audit.sh` uses no AI. It verifies the ledger, checks that every accepted spec has a closed change record with commits and a passing gate, that required approvals are recorded, that the project respects the policy and that spending is inside the budget. `templates/ci/` has pipeline definitions for GitHub Actions and Azure Pipelines that run it; make it a required check on the delivery branch.
- **Report.** `scripts/report.sh` writes status, cycles, cost and dates per spec.
- **Trackers.** `scripts/export.sh` writes CSV; the sync flow creates and updates items through a connector or CLI when one is available.

What runs on the developer's machine produces the records; what runs on the server checks them. The local reports are a working copy — the pipeline's verdict is the one that counts.

## Existing projects

The adopt flow reads a repository before anything is changed: the architect writes the as-is architecture and inferred decisions, the PO the stories the product already fulfils, both marked as inferred; existing capabilities become baseline specs; the verify commands and a security audit establish a baseline of what passes and fails. New work is then planned on top, like any other change.

## Scope changes

When an approved spec changes, `scripts/impact.sh` lists every spec that depends on it, directly or not. The spec gets a new `version` and an appended revision, the affected specs are re-planned, accepted ones are re-verified, and the user approves the impact before anything is rebuilt.

## Budget

`budget` in the configuration sets a token limit for the project and per spec. After each delegation the orchestrator records the agent's usage with `scripts/board.sh cost`; the script warns at the configured percentage and returns a distinct exit code at the limit, where the team stops and asks. Totals count agent runs, not the orchestrating conversation, so they are a lower bound.

No limit is set by default. `scripts/pick-model.sh` chooses the model of each run from the role, the task and the risk, and a stronger one for work that was sent back; `board.sh cost` records the model, and the report shows the tokens of each.

## Hooks

Four small shell hooks, with no dependencies, active only in projects that have `.develop/`, and disabled with `DEVELOP_HOOKS=off`:

- **SessionStart** puts `state.md` back into context after a new session, a resume or a compaction.
- **PreCompact** tells the compaction what must survive in the summary.
- **PostToolUse (Skill)** records which skill an agent loaded, for the board.
- **PreToolUse (Bash)** blocks a `git commit` that includes secret files or lines that look like private keys or access tokens, or that fails the project's own `verify.secret_scan`.

## Parallelism

Specs run one at a time, in plan order, and tasks in sequence, by default. Specs of the same wave may run in parallel when you ask for it; with `cycle.worktrees: true` each runs in its own git worktree. Pull requests are opt-in (`git.pull_requests`).

## The board

`scripts/board.sh` generates `.develop/board/state.js` from the records — stories, specs, tasks, changes, reports, findings, activity and cost — so nobody writes board data by hand. `.develop/board/index.html` reloads it every few seconds.

## Open items

- Approvals made from the board.
- A golden-path scenario test of the whole workflow.
- The full workflow run and reported on harnesses other than Claude Code.
- Two-way tracker sync tested against live Jira and Azure DevOps instances.
