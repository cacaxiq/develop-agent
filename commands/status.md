---
description: Shows the current phase of the project and what is left
---

Read only: do not change any file and do not delegate to agents.

If `.develop/` does not exist, say the project has not been started and that `/develop:start <idea>` begins the workflow.

Otherwise read `.develop/state.md`, `backlog.md`, the tasks in `tasks/` and the last cycle in `cycles/`, and present briefly:

- current phase and cycle number, whether the foundation is closed and what is published where;
- stories: accepted, in progress, pending;
- tasks by status and by owner;
- latest verify, reviewer, security and QA verdicts, with the open findings and their destinations;
- blockers and decisions waiting for the user;
- the recommended next command.

If `state.md` disagrees with what the files show, point out the discrepancy.
