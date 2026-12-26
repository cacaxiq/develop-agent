---
name: engineering
description: Language-agnostic engineering principles of the Develop Agent team — simplicity, clean architecture, domain-driven design, test-driven development, clean code and scalability. Use when designing an architecture, implementing a task or reviewing code, in any language or framework.
---

# Engineering principles

These principles hold in every language and framework. The stack is a detail chosen per project; the principles are not. Where the idiom of a language differs in form, keep the intent.

## Simplicity first

- Build the simplest thing that satisfies the acceptance criteria. No speculative features, layers or abstractions (YAGNI).
- Prefer boring, well-known solutions. Every moving part must be justified by a requirement.
- A modular monolith is the starting point. Split into services only when a measured need (scale, team, deploy cadence) demands it.
- Introduce an abstraction on the second or third real use, not the first.

## Clean architecture

- Dependencies point inward: **domain** ← **application** (use cases) ← **adapters** (API, UI, persistence, integrations).
- The domain knows nothing about frameworks, databases, transport or UI.
- The application layer talks to the outside through **ports** (interfaces it owns); adapters implement them.
- Frameworks and drivers live at the edges and are replaceable without touching business rules.

## Domain-driven design

- **Ubiquitous language:** code uses the names from the PRD and the backlog. One concept, one name, everywhere.
- **Bounded contexts:** each has its own model and owns its data. Contexts talk through explicit contracts or events, never through each other's tables.
- **Aggregates** protect invariants and are the unit of consistency and of transaction. Reference other aggregates by identity.
- **Value objects** for concepts with rules (money, email, date range); avoid passing raw primitives around.
- **Domain events** record what happened and decouple contexts.
- Apply tactical patterns where the domain is complex. Plain CRUD stays plain.

## Test-driven development

- Red → green → refactor: write a failing test that states the behavior, make it pass with the simplest code, then clean up with the tests green.
- Start from the acceptance criterion: the business test comes first and drives the unit tests beneath it.
- Tests are the first client of the design. Code that is hard to test is telling you the design is wrong.
- Details in the `develop:testing` skill.

## Clean code

- Names reveal intent. Functions do one thing and are small enough to read at a glance.
- SOLID: single responsibility, open for extension, substitutable implementations, small interfaces, depend on abstractions.
- No duplication of knowledge (DRY) — but duplication is cheaper than the wrong abstraction.
- Explicit over clever. Errors are handled explicitly, never swallowed.
- Comments explain why, not what. Leave the code cleaner than you found it, within the scope of the task.

## Built to scale

Design so that scaling is a deployment decision, not a rewrite:

- Stateless processes; state lives in backing services (twelve-factor).
- Clear module boundaries today are service boundaries tomorrow, if ever needed.
- Slow or unreliable work goes through asynchronous boundaries (queues, events) with idempotent handlers.
- Every list is paginated; every external call has a timeout and a failure path.
- Cache deliberately, with an invalidation rule written down.
- Measure before optimizing: instrument first, then fix what the numbers show.

## Security and operability by design

- Validate at the boundary; authorize every operation, deny by default; least privilege everywhere.
- Secrets come from the environment, never from the code.
- Structured logs, health checks and metrics exist from the first deployable version.
