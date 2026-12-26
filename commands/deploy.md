---
description: Prepares the infrastructure and publishes to the configured environment
argument-hint: [environment, e.g. staging]
---

Requested environment: $ARGUMENTS

Follow the `protocol` skill. With no argument, use the first environment under `deploy.environments` in `.develop/config.yml`.

1. If the environment does not exist in `config.yml` or has no `command`, say what needs to be filled in and stop. Do not invent a deploy procedure.
2. If the latest QA report does not end in `VERDICT: APPROVED`, warn and stop, unless the user explicitly asks to publish anyway.
3. If `.develop/infra.md` does not exist or is out of date, delegate the preparation to the `infra` agent.
4. Delegate the publication to the `deploy` agent. When it asks for confirmation, pass the question on to the user, with environment, version and command, and wait for the answer. Production always requires confirmation.
5. Update `state.md` and present the real outcome: published and verified, published without verification, or rolled back — and why.
