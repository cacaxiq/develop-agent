---
description: Checks that the plugin and the project are set up correctly
---

Read only: change nothing. Check each item and print a table with ok / warning / problem and how to fix it.

**Plugin**
- `${CLAUDE_PLUGIN_ROOT}/templates/config.yml` and `${CLAUDE_PLUGIN_ROOT}/board/index.html` exist. If the path above was not resolved to a real folder, say the plugin root is unavailable and that reinstalling the plugin fixes it.
- The agents `develop:po`, `develop:architect`, `develop:security`, `develop:qa` are available to you.
- `sh` is available (the gate script and the hooks need it). Hooks are active unless `DEVELOP_HOOKS=off`.

**User**
- `~/.develop/preferences.yml` exists and parses; list what is preset. Missing is a warning: suggest `/develop:setup`.
- The skill named under `security.skill` (default `security-review`) is available. If not: warning — the security agent falls back to its manual checklist.
- The design skill named under `design.skill`, if any, is available. If not: the built-in `develop:design-baseline` is used.

**Project** (skip if `.develop/` does not exist)
- Git repository present; working tree state.
- `.develop/config.yml` parses; `verify` commands are filled in; `infra.provider` and the first environment are defined.
- `state.md` agrees with the files: phase, foundation closed or not, open cycle and its reports.
- `.develop/board/index.html` and `state.js` exist.
- No obvious secret in versioned files under `.develop/`.

End with the single most useful next command.
