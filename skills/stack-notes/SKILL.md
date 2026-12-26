---
name: stack-notes
description: Optional idiom notes for common stacks (.NET, Node/TypeScript, Rust, React, Vue, Svelte, PostgreSQL, SQLite, .NET MAUI, React Native, Flutter, Tauri, Electron) used by the Develop Agent devs. Use after the stack is chosen, when implementing in one of these stacks, to apply the team's engineering principles in that stack's idiom.
---

# Stack notes

The team is stack-agnostic. The `develop:engineering` skill is the standard; these notes only show how it is usually expressed in some common stacks. They are examples, not a list of supported stacks and not a recommendation.

- Stack not listed here? Follow the official conventions and the standard tooling of that ecosystem, and apply the `develop:engineering` principles.
- `architecture.md` and `config.yml` always win over these notes.

## Back end

- **.NET** — ASP.NET Core minimal APIs, one folder per feature; EF Core behind repository ports; FluentValidation; nullable reference types on. Tests: xUnit, `WebApplicationFactory`, Testcontainers.
- **Node / TypeScript** — strict mode; Fastify with one plugin per feature; Zod schemas as the source of validation and types; Drizzle or Prisma behind ports. Tests: Vitest, Testcontainers.
- **Rust** — Axum on Tokio, one module per feature; `sqlx` with checked queries; `thiserror` for domain errors mapped in one place; `clippy` clean. Tests: `cargo test` against a real database.

## Front end

- **React** — TypeScript strict + Vite; feature folders; TanStack Query for server state; React Hook Form + Zod; i18next. Tests: Vitest + Testing Library, Playwright, axe-core.
- **Vue** — Vue 3 `<script setup>` + TypeScript; Pinia only for shared state; vue-i18n; same test tools.
- **Svelte** — SvelteKit + TypeScript; load functions for data; stores only for shared state; same test tools.

## Database

- **PostgreSQL** — `snake_case`; UUID keys; `timestamptz` in UTC; `numeric` for money; `text` over `varchar(n)`; explicit `ON DELETE`; `EXPLAIN ANALYZE` before adding an index.
- **SQLite** — `STRICT` tables; foreign keys enabled per connection; WAL mode; ISO 8601 UTC text for time; integer minor units for money.
- **Migrations** — the tool native to the back-end stack, reviewed as SQL whatever generated it.

## Mobile

- **.NET MAUI** — MVVM with CommunityToolkit.Mvvm; Shell navigation; `SecureStorage`; SQLite for offline. Tests: xUnit for view models, Appium for UI.
- **React Native** — Expo + TypeScript; Expo Router; TanStack Query; `expo-secure-store`. Tests: Jest + Testing Library, Maestro.
- **Flutter** — feature-first folders; Riverpod; `go_router`; `flutter_secure_storage`. Tests: `flutter_test`, `integration_test`.

## Desktop

- **Tauri** — Rust core, web UI; the UI reaches the system only through validated commands; minimal capabilities per window.
- **Electron** — `contextIsolation` on, `nodeIntegration` off, sandboxed renderer, typed preload bridge, strict CSP.
- **.NET (WPF / MAUI)** — MVVM; generic host for dependency injection; nothing blocking the dispatcher.
