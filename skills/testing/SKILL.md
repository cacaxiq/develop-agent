---
name: testing
description: Testing standards of the Develop Agent team — unit tests, business tests (acceptance criteria), end-to-end UI tests and accessibility tests. Use when implementing a task, reviewing code or validating a delivery in QA.
---

# Testing standards

Every task delivers tests along with the code. The required types come from `tests` in `.develop/config.yml`.

## Test-first

Unless `principles.tdd` is turned off, work in red → green → refactor: start with a failing business test for the acceptance criterion, add unit tests as the design emerges, write the simplest code that passes, then refactor with the suite green.

## Types

| Type | What it proves | Who writes it |
|---|---|---|
| Unit | an isolated rule or function behaves as expected | the dev of the task |
| Business | an acceptance criterion of the backlog is met | the dev; QA checks and completes |
| UI | a user flow works end to end in the real interface | `dev-frontend` / `dev-mobile` / `dev-desktop`; QA completes |
| Accessibility | the screen meets WCAG 2.2 AA | `dev-frontend` / `dev-ux`; QA checks |

## Rules

- **Traceability.** Every business test names the criterion it covers (`S-001/AC-2`) in its name or in a comment. A criterion without a test is a criterion not met.
- **Behavior, not implementation.** Test what the user or the caller observes.
- **The happy path is not enough.** Cover errors, boundaries and denied permissions.
- **Determinism.** No dependency on the clock, external network or execution order. Wait for the state a step means, never for a time: a test that passes here and fails on a slower or faster machine is wrong, not unlucky.
- **Where it will run.** The suites run on every entry of `targets`, from the first cycle. A failure on one target is a defect until its cause is known; repeating it until it passes is not a cause.
- **Never weaken a test to make it pass.** If the test is wrong, explain why in the delivery notes.
- **Actually run them.** Report the command and the real result; do not claim "passes" without having run it.

## Accessibility — minimum per screen

- Automated check (for example axe) with no serious violations.
- Full keyboard navigation, with visible focus and logical order.
- An accessible name on every control; an associated label on every field.
- AA contrast; no information conveyed by color alone.
- Form errors announced and linked to their field.

## Tools

The architect defines the tools in `architecture.md`, honoring `tools` in the user configuration and otherwise the standard of the chosen stack. Do not introduce another tool without an ADR.
