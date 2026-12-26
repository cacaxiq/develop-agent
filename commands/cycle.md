---
description: Runs one cycle for a story — implement, verify, review, security, QA, publish
argument-hint: [story or task, e.g. S-002]
---

Requested scope: $ARGUMENTS

Follow the `develop:protocol` skill. Requires `.develop/architecture.md`, tasks in `.develop/tasks/` and a closed foundation (see `state.md`); if one is missing, say which command to run first (`/develop:architecture` or `/develop:start`) and stop.

You orchestrate and do not implement. Update `.develop/board/state.js` at every hand-off. Run **one** cycle, exactly as steps 1 to 9 of "Cycles" in `/develop:start`:

1. **Scope** — what was requested. With no argument: the open findings of the last cycle, if any; otherwise the next story in backlog order. Create `.develop/cycles/NN/` with the next number.
2. **Plan** — present it and wait, unless an autonomy grant in `state.md` covers the story.
3. **Implement** — delegate each task or finding to its destination agent (`develop:<owner>`).
4. **Verify** — run the `verify` commands and write `verify.md`.
5. **Review** — `develop:reviewer`.
6. **Security** — `develop:security`, cycle scope.
7. **QA** — `develop:qa`, in the running product.
8. **Gate** — `sh "${CLAUDE_PLUGIN_ROOT}/scripts/check-cycle.sh" NN`.
9. **Publish and close** — on a passing gate: commit and push per the recorded git permissions, have `develop:deploy` confirm the publication and `develop:qa` smoke-test it, then update `state.md`. On a failing gate: list the findings with their destinations and say that `/develop:cycle` opens the next cycle with them. If the story reached `cycle.max_qa_cycles`, say so and ask for a decision.

End with the "Not verified", "Skipped or deviated" and "Only the user can do" lists.
