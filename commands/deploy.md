---
description: Publishes to an environment, or closes the delivery foundation if it is not set up yet
argument-hint: [environment, e.g. production]
---

Requested environment: $ARGUMENTS

Follow the `develop:protocol` and `develop:orchestration` skills. With no argument, use the first environment under `deploy.environments` in `.develop/config.yml`.

1. If the foundation is not closed (`state.md`), run step 4 "Foundation" of `/develop:start` and stop there.
2. If the environment does not exist in `config.yml` or has no `how`, ask the user how it is published. Do not invent a procedure and do not choose a provider.
3. Run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/check-cycle.sh"` for the latest cycle. If it fails, show what is missing and stop, unless the user explicitly asks to publish anyway.
4. For production, delegate the **release** audit to `develop:security` first.
5. Delegate the publication to `develop:deploy`. When it asks for confirmation, pass the question on to the user with environment, version and how it will be published, and wait. Production always requires confirmation. For production, then tag the released commit (`develop:version-control`).
6. Delegate a smoke test of the environment to `develop:qa`.
7. Update `state.md` and present the real outcome: published and verified, published without verification, or rolled back — and why.
