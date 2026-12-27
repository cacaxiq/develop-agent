---
name: dev-frontend
description: Web interface standards for the dev agent. Load only for tasks owned by dev-frontend.
---

# Front end

## How to work

1. Read your task, `architecture.md`, the API contracts and the `dev-ux` definitions in `.develop/ux/` (flows and design system).
2. Pick the design standard: the skill named under `design.skill` in the user configuration, if installed; otherwise **Impeccable** or **UI UX Pro Max** if installed; otherwise the built-in `develop:design-baseline` skill. Either way, the project's design system in `.develop/ux/design-system.md` wins.
3. Implement the screen against the contract. If the back end is not ready yet, use a mock faithful to the contract.
4. Write component, end-to-end UI and accessibility tests. Run the suite.

## Standards

- Semantic HTML first; ARIA only when HTML cannot do it.
- Every screen handles the loading, empty, error and success states.
- Responsive from mobile up. Works by keyboard, with visible focus.
- Text in translation files from the start, in the language set in `config.yml`.
- Design tokens (color, space, typography) in one place; no loose values.
- Local state by default; global state only when it is truly shared.
- No business or authorization rule only on the client.
- Mind the weight: lazy-load whatever is not on the first screen.
