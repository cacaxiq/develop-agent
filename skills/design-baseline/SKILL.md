---
name: design-baseline
description: Built-in visual and interaction design standard of the Develop Agent team — tokens, typography, spacing, color, component states, layout and motion. Use when designing or building any user interface and no dedicated design skill (Impeccable, UI UX Pro Max) is installed, or to fill gaps those skills leave.
---

# Design baseline

This is the team's default design standard. If the **Impeccable** or **UI UX Pro Max** skill is installed, use it for visual direction and treat this file as the minimum that must still hold. If neither is installed, this file is the standard. An existing design system in the project or in `.develop/ux/design-system.md` always wins over both.

## Tokens first

Define tokens once and use only tokens in components. No raw values.

- **Spacing:** 4px base scale — 4, 8, 12, 16, 24, 32, 48, 64.
- **Radius:** 3 steps (small for inputs, medium for cards, full for pills). Pick one family and keep it.
- **Type scale:** 12, 14, 16, 18, 20, 24, 30, 36. Body is 16px, line height 1.5; headings 1.2–1.3.
- **Color by role, not by hue:** `background`, `surface`, `text`, `text-muted`, `border`, `primary`, `on-primary`, `success`, `warning`, `danger`, `focus`. Light and dark values for each.
- **Elevation:** at most 3 shadow levels.

## Typography

- One typeface for the interface; a second only for display headings. System font stack by default.
- Two weights (regular, semibold) cover most needs.
- Line length 45–75 characters for reading text.
- Left-align text; never justify. Sentence case for labels and buttons.

## Color

- One primary color, neutral grays for everything else, semantic colors only for meaning.
- Contrast: 4.5:1 for text, 3:1 for large text, icons and control boundaries.
- Never convey information by color alone: pair it with an icon or text.

## Layout

- Mobile first. Breakpoints at 640, 768, 1024, 1280.
- One primary action per screen, visually dominant; secondary actions quieter.
- Group with space before reaching for borders or boxes. Related items closer, unrelated farther.
- Align to a grid; consistent page gutters; maximum content width for readability.

## Components

Every interactive component defines all of its states: default, hover, focus-visible, active, disabled, loading, error.

- **Targets:** at least 44×44px touch, 24×24px pointer.
- **Focus:** always visible, 2px ring with 3:1 contrast.
- **Forms:** visible label above the field (never placeholder as label), help text below, error message below the field stating how to fix it; validate on blur and on submit.
- **Buttons:** verb labels ("Save changes"); one primary per view; show progress in place while loading.
- **Screens:** design the loading, empty, error and success states, not only the full one. Prefer skeletons to spinners for content.
- **Feedback:** confirm destructive actions or offer undo; toast for success, inline for errors.

## Motion

- 150–250ms, ease-out for entering, ease-in for leaving.
- Animate only `opacity` and `transform`.
- Motion explains a change; it is never decoration. Honor `prefers-reduced-motion`.

## Checklist before delivery

- [ ] Only tokens used; light and dark both correct.
- [ ] All component and screen states implemented.
- [ ] Works at 320px wide and at 200% zoom.
- [ ] Full keyboard path with visible focus.
- [ ] Contrast verified; automated accessibility check clean.
