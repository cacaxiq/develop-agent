---
description: Architect only — defines the stack, architecture, ADRs and task plan
argument-hint: [optional guidance]
---

User guidance: $ARGUMENTS

Follow the `develop:protocol` skill. Requires `.develop/prd.md` and `.develop/backlog.md`; if they do not exist, say to run `/develop:pitch` first and stop.

Delegate to the `develop:architect` agent, passing along the guidance above, and then the design audit to `develop:security`. If `architecture.md` already exists, ask it to revise and adjust the affected tasks, without starting from scratch.

When it returns, check that every MVP acceptance criterion is covered by some task; if one is missing, send it back to `architect`. Update `state.md` and present: stack, components, ADRs created and tasks per owner. Do not start implementation.
