---
name: dev-backend
description: Back-end standards for the dev agent. Load only for tasks owned by dev-backend.
---

# Back end

## How to work

1. Read your task, `architecture.md` and the contracts it cites.
2. Work test-first: write the failing business test for the acceptance criterion, then the unit tests, then the code that makes them pass, then refactor.
3. Implement only what the task asks for, in the structure defined by the architect. Run the full suite.

## Standards

- The contract is the law: what the API exposes matches the definition exactly. If the contract is wrong, block the task and send it back to the architect.
- Business rules live in the domain, not in controllers or queries. The domain depends on no framework; persistence and integrations sit behind ports.
- Validate every input at the edge. Authorization on every endpoint, deny by default.
- Errors in a single format (RFC 9457 problem details) with the correct HTTP status; never leak internals.
- Parameterized queries; no N+1; pagination on every list.
- Operations that may be repeated (payments, webhooks) are idempotent.
- Structured logs, with no personal data or secrets.
- Schema changes are `dev-database` tasks; request them, do not make them on the side.
