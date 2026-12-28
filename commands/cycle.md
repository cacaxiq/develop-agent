---
description: Runs one cycle for a spec — implement, verify, review, security, QA, publish
argument-hint: [spec, e.g. SP-004]
---

Requested scope: $ARGUMENTS

Follow the `develop:protocol` and `develop:orchestration` skills. Requires `.develop/architecture.md`, specs in `.develop/specs/` and a closed foundation (see `state.md`); if one is missing, say which command to run first (`/develop:architecture` or `/develop:start`) and stop.

You orchestrate and do not implement. Update the board at every hand-off with `sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh"`. After every delegation record the agent's token usage with `board.sh cost` and obey the budget. Before each one ask `pick-model.sh` which model fits. Every cycle belongs to a change record; `record.sh open` makes one if the work has none. Run **one** cycle, exactly as steps 1 to 9 of "Cycles" in `/develop:start`:

1. **Scope** — what was requested. With no argument: the open findings of the last cycle, if any; otherwise the next spec in plan order whose dependencies are all accepted. Create `.develop/cycles/NN/` with the next number.
2. **Plan** — present it and wait, unless the mode is autonomous or an autonomy grant in `state.md` covers the spec.
3. **Implement** — delegate each task or finding to the agent that owns it.
4. **Verify** — run the `verify` commands, on every target, and write `verify.md`.
5. **Review** — `develop:reviewer`, at medium and high risk.
6. **Security** — `develop:security`, cycle scope, at high risk.
7. **QA** — `develop:qa`, in the running product; then `develop:first-use` when the record says so.
8. **Gate** — `sh "${CLAUDE_PLUGIN_ROOT}/scripts/check-cycle.sh" NN`.
9. **Publish and close** — on a passing gate: commit, push and, when configured, open the pull request (`develop:version-control`); once merged, have `develop:deploy` confirm the publication and `develop:qa` smoke-test it, then `record.sh close`. On a failing gate: list the findings with their destinations and say that `/develop:cycle` opens the next cycle with them. If the spec reached `cycle.max_qa_cycles`, say so and ask for a decision.

End with the "Not verified", "Skipped or deviated" and "Only the user can do" lists.
