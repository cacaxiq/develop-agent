---
description: Runs QA on the current state of the project
argument-hint: [story, e.g. S-002]
---

Requested scope: $ARGUMENTS

Follow the `develop:protocol` and `develop:orchestration` skills. Requires `.develop/backlog.md`.

Delegate the validation of the requested scope to the `develop:qa` agent, in the running product; with no argument, every story with tasks in `in-qa` or `done`. The report goes to the current cycle in `.develop/cycles/NN/qa.md`.

When it returns, update `state.md` and present the verdict, the criteria table and the findings with their destinations. Do not route fixes; that is what `/develop:cycle` is for.
