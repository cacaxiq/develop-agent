---
description: Brings an existing repository under the team — reads the code and records what already exists
argument-hint: [focus or notes]
---

Notes from the user: $ARGUMENTS

Follow the `develop:protocol` and `develop:orchestration` skills. Use this when the project already has code and no `.develop/` records, or records that do not describe it. Nothing in the product is changed in this flow.

1. **Prepare.** Create `.develop/` from the templates as in step 0 of `/develop:start`. If a graph tool under `memory.graph` is available, build the index first; it makes the reading far cheaper.
2. **Read.** Delegate to `develop:architect` an **as-is** round: read the repository and write `architecture.md` describing what is there — structure, stack, data, contracts, delivery, tests — plus an ADR for each decision it can infer, marked `status: inferred`. It also fills in `stack` and `verify` in `config.yml` from what the repository actually uses, and lists what it could not determine.
3. **Requirements.** Delegate to `develop:po` to write the stories the product already fulfils, from the code, the tests and any documentation, each marked `inferred: true`. Inferred stories are the team's reading, not a commitment.
4. **Baseline specs.** Delegate to `develop:architect` to write one spec per existing capability with `type: existing` and `status: accepted`, and `specs/plan.md`. New work is planned after them, in order.
5. **Health.** Run the `verify` commands, delegate a `develop:security` audit of the repository as it is, and record the results in `.develop/baseline.md`: what passes, what fails, risks, missing tests. These are findings to plan, not to fix now.
6. **Confirm.** Present the as-is picture, the inferred stories and the baseline, with everything inferred or unknown called out. Record the user's approval with `board.sh approve adopt approved`. From here the project follows the normal flow: every new request is a change record and a spec.
