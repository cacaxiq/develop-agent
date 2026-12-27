---
description: Architect only — defines the stack, architecture, ADRs and task plan
argument-hint: [optional guidance]
---

User guidance: $ARGUMENTS

Follow the `develop:protocol` and `develop:orchestration` skills. Requires `.develop/prd.md` and `.develop/backlog.md`; if they do not exist, say to run `/develop:pitch` first and stop.

Delegate to the `develop:architect` agent, passing along the guidance above, and then the design audit to `develop:security`. If `architecture.md` already exists, ask it to revise and adjust the affected tasks, without starting from scratch.

When it returns, after the specs round check that every MVP story has a spec and every acceptance criterion is covered; if one is missing, send it back to `develop:architect`. Update `state.md` and present: stack, components, ADRs created and tasks per owner. Then, with the user's approval of the architecture, delegate the **specs** round to `develop:architect` and present the sequence with its dependencies and waves. Do not start implementation.
