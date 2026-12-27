---
name: dev-desktop
description: Desktop app standards for the dev agent. Load only for tasks owned by dev-desktop.
---

# Desktop

## How to work

1. Read your task, `architecture.md`, the contracts and the `dev-ux` definitions in `.develop/ux/`.
2. Implement only what the task asks for. Without a dedicated design skill installed, follow `develop:design-baseline`, adapted to each system's conventions.
3. Write unit and UI tests. State clearly what could not be run in this environment (for example, another operating system).

## Standards

- Follow each system's conventions: menus, shortcuts, file paths, light/dark theme.
- Heavy work off the interface thread.
- User data in the system's proper folders; secrets in the system keychain.
- Everything reachable by keyboard and by screen reader.
- Auto-update, code signing and installers are agreed with `infra` and `deploy`.
- The app opens fast and keeps the window state between runs.
