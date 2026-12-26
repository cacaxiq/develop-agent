---
description: Opens the visual board of the team — agents, hand-offs, tasks and activity
---

The board is a single self-contained HTML page: no server, no dependencies.

1. Ensure `.develop/board/index.html` exists; if not, create `.develop/board/` and copy `${CLAUDE_PLUGIN_ROOT}/board/index.html` into it.
2. Refresh `.develop/board/state.js` from the current artifacts, following the "Board" section of the `develop:protocol` skill. If `.develop/` has no project yet, write an empty state (all agents `idle`, phase `not started`).
3. Try to open the page in the user's browser (`open` on macOS, `xdg-open` on Linux, `start` on Windows). If that is not possible in this environment, do not treat it as an error.
4. Tell the user the full path of `.develop/board/index.html`, that it refreshes by itself while the team works, and that its Preferences tab builds a `preferences.yml` visually.
