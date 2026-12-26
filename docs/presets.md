# Presets

Presets are the defaults each specialist falls back on. Precedence, highest first:

1. `.develop/config.yml` — what the user set.
2. `.develop/architecture.md` and ADRs — what the architect decided.
3. The presets below, which are also written into each agent. A preset says how to build in a stack once it is chosen; it does not choose the stack.

## Stack choice

There is no default stack for any layer. When `stack` in `config.yml` is empty, the architect chooses case by case from the requirements, records the choice in an ADR, and asks the user when the requirements do not clearly favor one option. The hosting provider is always the user's choice.

| Layer | Options with presets | Default |
|---|---|---|
| Backend | .NET (ASP.NET Core), Node (TypeScript, Fastify), Rust (Axum) | none — decided per project |
| Frontend | React + TypeScript + Vite, Vue, Svelte | none — decided per project |
| Database | PostgreSQL, SQLite for local-only apps | none — decided per project |
| Mobile | .NET MAUI, React Native (Expo), Flutter | none — decided per project |
| Desktop | Tauri 2, Electron, .NET (WPF / MAUI) | none — decided per project |
| Hosting | set in `infra.provider` | none — always asked |

Provider-independent infrastructure (Docker images, Docker Compose locally, GitHub Actions CI) is always produced.

## Per specialist

| Agent | Architecture preset | Test tools |
|---|---|---|
| `dev-backend` | vertical slices over a framework-free domain; REST + OpenAPI; problem-details errors | xUnit / Vitest / cargo test, Testcontainers |
| `dev-frontend` | feature folders; server state in a query cache; design tokens; i18n from day one | Vitest + Testing Library, Playwright, axe-core |
| `dev-database` | `snake_case`, UUID keys, timestamps in UTC, expand-then-contract migrations | migration tests on a real database |
| `dev-mobile` | MVVM; offline-tolerant data layer; secure storage | unit tests + platform UI tests |
| `dev-desktop` | thin UI over a core with an explicit, validated command API | unit tests + UI automation |
| `dev-ux` | built-in `design-baseline` skill unless Impeccable / UI UX Pro Max is installed | axe-core, keyboard walkthrough |
| `infra` | multi-stage images, one-command local environment, CI on every change | pipeline runs all suites |

The full conventions are in each agent file under `agents/`.
