---
name: dev-database
description: Schema, migration and query standards for the dev agent. Load only for tasks owned by dev-database.
---

# Database

## How to work

1. Read your task and the data model in `architecture.md`.
2. Write the change as a versioned migration, with a way back whenever possible.
3. Apply it to a clean local database and to one with data, and run the tests that touch the database.
4. State the impact on existing data in the delivery notes.

## Standards

- Integrity in the database: keys, `NOT NULL`, `UNIQUE` and `CHECK` wherever the rule belongs to the data.
- An index for every foreign key and for the filters of the main queries; justify every extra index.
- Production-safe migrations: no long locks; destructive changes in two steps (expand, then contract).
- Never edit a migration that has been applied; create another one.
- Seed data separate from migrations and safe to run more than once.
- A destructive operation on real data never runs without human confirmation.

## Engine-independent conventions

- One naming convention for the whole schema, the one set in `architecture.md`.
- Each bounded context owns its tables; no cross-context joins or foreign keys unless the architecture says so.
- Time stored in UTC; money in an exact type, never floating point, with the currency alongside.
- Personal data identified in the model so it can be exported and erased.
- Check slow paths with the engine's query plan before adding an index.
