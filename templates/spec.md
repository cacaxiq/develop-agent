---
id: SP-000
title:
type: feature            # foundation | feature | fix
status: pending          # pending | in progress | accepted
order: 1                 # position in the delivery sequence
wave: 1                  # specs in the same wave have no dependency on each other and may run in parallel
depends_on: []           # spec ids that must be accepted first, e.g. [SP-001, SP-002]
story:                   # the requirement it implements, e.g. S-003 (empty for the foundation)
owners: []               # agents involved, e.g. [dev-backend, dev-frontend]
priority: 2              # 1 highest – 4 lowest
estimate:                # relative size: XS | S | M | L
risk:                    # low | medium | high; decides which checks the cycle needs
change:                  # change record, once work starts
version: 1               # incremented on every approved revision
external:                # id in Jira or Azure DevOps, once synced
---

# SP-000 Title

## Goal
<!-- one or two sentences: what exists when this spec is done -->

## Scope
<!-- included; and explicitly not included -->

## Behavior
<!-- step by step, detailed enough that an agent with no other context builds the right thing:
     screens and states, inputs and validation, rules, errors, permissions -->

## Acceptance criteria
<!-- copied from the story with their ids, plus any technical criterion -->
- **S-000/AC-1** — Given … When … Then …

## Contracts and data
<!-- endpoints, events, schemas and tables this spec creates or changes -->

## Tasks
<!-- one per owner, in order -->
- [[T-000-title]]

## Tests
<!-- which unit, business, UI and accessibility tests prove it -->

## Depends on
<!-- why each dependency is needed -->

## Revisions
<!-- append-only: version, date, what changed, why, change record -->
