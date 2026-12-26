# Workflow

## Principles

- **Principles over languages.** The team enforces the `engineering` skill in any stack; technology comes from the user's configuration.
- **Files are the memory.** Every agent starts with no context; everything it needs is in `.develop/`. No decision lives only in the conversation.
- **The command orchestrates, the agents execute.** Subagents do not call other subagents. The command (`/develop:start`, `/develop:cycle`) decides the next step by reading `state.md` and the verdicts.
- **Done means tested.** A task without tests does not go to QA.
- **QA is the gate.** Only QA marks a story as accepted.

## Phases

| # | Phase | Agent | Output | Human approval (default) |
|---|---|---|---|---|
| 1 | Pitch | `po` | `pitch.md`, `prd.md`, `backlog.md` | yes |
| 2 | Architecture | `architect` | `architecture.md`, `adr/`, `tasks/` | yes |
| 3 | Implementation | `dev-*` | code + tests, updated tasks | no |
| 4 | Review | `reviewer` | `cycles/NN/review.md` | no |
| 5 | QA | `qa` | `cycles/NN/qa.md` with a verdict | no |
| 6 | Infra | `infra` | IaC, pipeline | no |
| 7 | Deploy | `deploy` | `cycles/NN/deploy.md` | yes (production) |

Phases 3 to 5 form the cycle and repeat.

## The QA cycle

QA ends its report with a verdict and, when it rejects, a list of findings. Each finding has a destination:

| Finding type | Goes back to |
|---|---|
| implementation defect | the `dev-*` that owns the task |
| missing or insufficient test | the `dev-*` that owns the task |
| usability or accessibility problem | `dev-ux` / `dev-frontend` |
| design flaw (contract, model, technical limit) | `architect` |
| ambiguous, contradictory or missing requirement | `po` |

The command opens the next cycle with only the open findings. On reaching `cycle.max_qa_cycles` it stops and asks for a human decision instead of trying again.

## Parallelism and worktrees

Tasks with no dependency between them run in parallel (for example `dev-backend` and `dev-frontend` against a contract already defined by the architect). With `cycle.worktrees: true`, each parallel task runs in its own git worktree and is integrated before review.

## The board

The orchestrating command rewrites `.develop/board/state.js` at every hand-off; `.develop/board/index.html` reloads it every few seconds. The schema is in the `protocol` skill.

## Open items

- Dedicated security agent.
- Support for harnesses other than Claude Code.
