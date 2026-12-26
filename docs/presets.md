# Presets

Presets are the defaults each specialist falls back on. Precedence, highest first:

1. `.develop/config.yml` — what the user set.
2. `.develop/architecture.md` and ADRs — what the architect decided.
3. The presets below, which are also written into each agent.

## Default stack

Used by the architect when `stack` in `config.yml` is empty and no requirement points elsewhere.

| Layer | Default | Supported alternatives |
|---|---|---|
| Backend | .NET (ASP.NET Core) | Node (TypeScript, Fastify), Rust (Axum) |
| Frontend | React + TypeScript + Vite | Vue, Svelte |
| Database | PostgreSQL | SQLite for local-only apps |
| Mobile | .NET MAUI | React Native (Expo), Flutter |
| Desktop | Tauri 2 | Electron, .NET (WPF / MAUI) |
| Infra | Docker + Docker Compose, GitHub Actions | Terraform, provider-specific |

## Per specialist

| Agent | Architecture preset | Test tools |
|---|---|---|
| `dev-backend` | vertical slices over a framework-free domain; REST + OpenAPI; problem-details errors | xUnit / Vitest / cargo test, Testcontainers |
| `dev-frontend` | feature folders; server state in a query cache; design tokens; i18n from day one | Vitest + Testing Library, Playwright, axe-core |
| `dev-database` | `snake_case`, UUID keys, `timestamptz` in UTC, expand-then-contract migrations | migration tests on a real PostgreSQL |
| `dev-mobile` | MVVM; offline-tolerant data layer; secure storage | unit tests + platform UI tests |
| `dev-desktop` | thin UI over a core with an explicit, validated command API | unit tests + UI automation |
| `dev-ux` | built-in `design-baseline` skill unless Impeccable / UI UX Pro Max is installed | axe-core, keyboard walkthrough |
| `infra` | multi-stage images, one-command local environment, CI on every change | pipeline runs all suites |

The full conventions are in each agent file under `agents/`.
