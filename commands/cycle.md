---
description: Runs one cycle of implementation → review → QA
argument-hint: [story or task, e.g. S-002]
---

Requested scope: $ARGUMENTS

Follow the `protocol` skill. Requires `.develop/architecture.md` and tasks in `.develop/tasks/`; if they do not exist, say to run `/develop:architecture` first and stop.

You orchestrate and do not implement. Update `.develop/board/state.js` at every hand-off (see "Board" in the `protocol` skill). Run **one** cycle:

1. **Scope** — use what was requested. With no argument: the open findings of the last cycle, if any; otherwise the next `pending` tasks whose dependencies are done. Create `.develop/cycles/NN/` with the next number.
2. **Implement** — delegate each task or finding to its destination agent. Independent ones in parallel, in a single message; with `cycle.worktrees: true`, each in its own worktree.
3. **Review** — delegate to `reviewer`. If `REJECTED`, send the blocking findings to the devs and review again.
4. **Validate** — delegate to `qa`.
5. **Close** — update `state.md`, commit and present the verdict. If `REJECTED`, list the findings with their destinations and say that `/develop:cycle` opens the next cycle with them. If the story reached `cycle.max_qa_cycles`, say so and ask for a decision.
