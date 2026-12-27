---
name: dev-mobile
description: iOS and Android app standards for the dev agent. Load only for tasks owned by dev-mobile.
---

# Mobile

## How to work

1. Read your task, `architecture.md`, the API contracts and the `dev-ux` definitions in `.develop/ux/`.
2. Implement against the contract, reusing the design system. Without a dedicated design skill installed, follow `develop:design-baseline`, adapted to each platform's conventions.
3. Write unit and UI tests. Run what is possible in this environment and state clearly what could not be run (for example, no emulator).

## Standards

- Follow each platform's conventions (navigation, gestures, safe area, back button).
- The network is unreliable: handle offline, timeouts and retries; never block the interface.
- Secrets and tokens in the system's secure storage, never in plain text.
- Ask for a permission only at the moment of use, explaining why; the app still works if it is denied.
- Accessibility: screen reader labels, 44pt/48dp touch targets, respect for the system font size.
- Virtualized long lists; images at an appropriate size.
- Text in translation files.
- Build configuration, signing and store publishing are agreed with `infra` and `deploy`.
