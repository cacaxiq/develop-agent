---
description: Shows the current phase of the project and what is left
---

Read only: do not change any file and do not delegate to agents.

If `.develop/` does not exist, say the project has not been started and that `/develop:start <idea>` begins the workflow.

Otherwise read `.develop/state.md`, `backlog.md`, `stories/`, `specs/` with `specs/plan.md`, `tasks/`, `changes/`, `history.md` and the last cycle in `cycles/`, and present briefly:

- current phase and cycle number, whether the foundation is closed and what is published where;
- specs in plan order: accepted, in progress, pending, and which is next and what it waits for;
- stories: accepted, in progress, pending;
- tasks by status and by owner;
- latest verify, reviewer, security and QA verdicts, with the open findings and their destinations;
- the last few accepted changes from `history.md`, and open change records;
- tokens spent in total, per spec and per agent, against the budget if one is set (`.develop/cost.log`);
- queued requests, blockers and decisions waiting for the user;
- the recommended next command.

If `state.md` disagrees with what the files show, point out the discrepancy.
