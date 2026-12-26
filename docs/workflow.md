# Workflow

## Principles

- **Principles over languages.** The team enforces the `engineering` skill in any stack; technology comes from the user's configuration.
- **Files are the memory.** Every agent starts with no context; everything it needs is in `.develop/`. No decision lives only in the conversation.
- **The command orchestrates, the agents execute.** Subagents do not call other subagents. The command decides the next step by reading `state.md` and the verdict lines.
- **Publishable before it has features.** The path from a commit to a running environment is closed right after the architecture, so every later commit is published automatically.
- **Done means it works in the running product.** Green tests are necessary, not sufficient.
- **Minimal is never less scope.** The simplest implementation of everything that was agreed.
- **Gates are checked, not trusted.** A script reads the verdicts of the cycle before anything is published.

## Phases

| # | Phase | Agents | Output | Your approval |
|---|---|---|---|---|
| 1 | Discovery and pitch | `po` | `discovery.md`, `pitch.md`, `prd.md`, `backlog.md` | answers to the open questions; `pitch` |
| 2 | Architecture | `architect`, `security` | `architecture.md`, `adr/`, `tasks/`, `security/design.md` | `architecture` |
| 3 | Foundation | `infra`, `deploy`, `security` | walking skeleton, pipeline, environments, `infra.md`, `security/foundation.md` | provider; first commit and push; `foundation` |
| 4 | Cycles, one story at a time | `dev-*`, `reviewer`, `security`, `qa`, `deploy` | code and tests, `cycles/NN/` reports, a published increment | `story` plan, unless an autonomy grant covers it |
| 5 | Production release | `security`, `deploy` | release audit, `cycles/NN/deploy.md` | `production`, always |

## The foundation

After the pitch and the first validation of the architecture, and before the first feature commit:

1. `infra` builds the walking skeleton, the reproducible build, the local environment and the pipeline, and fills in the `verify` commands.
2. `deploy` publishes the skeleton through the configured route, checks health and exercises the way back.
3. `security` audits the pipeline and the environments.

The phase is closed only when a commit on the delivery branch reaches the first environment with no manual step. From then on each accepted story is live as soon as it is committed — on Docker, on a platform such as Coolify, or wherever the architecture defined. The provider is always your choice.

## A cycle

```
plan → implement → verify → review → security → QA → gate → commit → publish → smoke → accepted
          ▲                                             │
          └────────────── findings sent back ───────────┘
```

| Step | Who | Report | Approving verdict |
|---|---|---|---|
| Verify | the orchestrator runs the `verify` commands | `cycles/NN/verify.md` | `PASSED` |
| Review | `reviewer` | `cycles/NN/review.md` | `APPROVED` |
| Security | `security` | `cycles/NN/security.md` | `APPROVED` |
| QA | `qa`, in the running product | `cycles/NN/qa.md` | `APPROVED` |
| Publish | `deploy` confirms, `qa` smoke-tests | `cycles/NN/deploy.md` | `PUBLISHED` |

`scripts/check-cycle.sh` reads the first four and refuses the cycle unless all approve.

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

## Approval and autonomy

By default the team waits at `pitch`, `architecture`, `foundation`, each `story` plan and `production`. You can grant a bounded run — "run S-003 to S-007 without stopping" — which is recorded in `state.md`, covers only that range and expires with it. Dependencies outside the approved list, anything that costs money, destructive actions, and the first commit and push always ask.

## Security

The `security` agent runs at four moments — design, foundation, every cycle, release — using the skill set under `security.skill` (`security-review`, Claude Code's built-in, by default) plus its own checklist. A missing skill never means a skipped audit. Findings at or above `security.block_on` reject the cycle.

## Hooks

Three small shell hooks, with no dependencies, active only in projects that have `.develop/`, and disabled with `DEVELOP_HOOKS=off`:

- **SessionStart** puts `state.md` back into context after a new session, a resume or a compaction.
- **PreCompact** tells the compaction what must survive in the summary.
- **PreToolUse (Bash)** blocks a `git commit` that includes secret files or lines that look like private keys or access tokens.

## Parallelism

Stories run one at a time, and tasks in sequence, by default. Independent tasks may run in parallel; with `cycle.worktrees: true` each runs in its own git worktree. Pull requests are opt-in (`git.pull_requests`).

## The board

The orchestrating command rewrites `.develop/board/state.js` at every hand-off; `.develop/board/index.html` reloads it every few seconds. The schema is in the `protocol` skill.

## Open items

- Lessons carried between cycles and projects.
- Approvals made from the board.
- A golden-path scenario test of the whole workflow.
- Support for harnesses other than Claude Code.
