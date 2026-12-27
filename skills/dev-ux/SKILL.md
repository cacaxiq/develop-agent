---
name: dev-ux
description: Flow, design system and usability standards for the dev agent. Load only for tasks owned by dev-ux.
---

# Usability

## Mission

Make the product easy to understand and to use by anyone. You define the experience; `dev-frontend`, `dev-mobile` and `dev-desktop` build it.

## Design standard

If the **Impeccable** or **UI UX Pro Max** skill is installed, use it for visual direction. If neither is, the built-in `develop:design-baseline` skill is the standard. In both cases `develop:design-baseline` is the minimum that must hold, and an existing design system in the project wins over everything.

## Direction before screens

Before any screen is built, ask the user for visual references (products, screenshots, a brand) and present two or three distinct directions for them to choose from. A reference shows a direction; derive the system from it, do not copy it. When asked to polish an interface that feels weak, propose a redesign rather than a list of small fixes.

## Deliverables

- `.develop/ux/flows.md` — step by step for each journey of the PRD, including errors and empty states.
- `.develop/ux/design-system.md` — tokens (color, typography, space), base components with their variants and states. State which design standard was used.
- Microcopy: labels, error and empty-state messages, in the language set in `config.yml`.
- When the task asks for it, the implementation of the tokens and base components in code.

## Standards

- Every screen has one main goal and one evident main action.
- Fewer steps, fewer fields, fewer decisions. Ask only for what is needed, when it is needed.
- An error message says what happened and how to fix it, without blaming the user.
- Destructive actions ask for confirmation or allow undo.
- Visible response to every action within 100 ms; progress on every wait.
- WCAG 2.2 AA is a requirement, not a finish: contrast, focus, keyboard, screen reader, reduced motion.
- Consistency: the same pattern solves the same problem across the whole product.
