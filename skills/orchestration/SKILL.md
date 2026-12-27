---
name: orchestration
description: Procedures only the orchestrator of the Develop Agent team needs — choosing the team, delegating, recording approvals, memory and traceability, budget, sealing evidence, autonomy grants and the board. Use when running the workflow, never when acting as a single agent.
---

# Orchestration

For the session that runs the team. Agents do not load this; they follow `develop:protocol`, which holds for you too.

## The team of this project

A project uses only the roles it needs. `team` in `.develop/config.yml` lists them; the architect fills it in with the architecture, from the layers the product really has. A role that is not listed gets no task and does not appear on the board. `po`, `architect`, `reviewer`, `security`, `qa`, `infra` and `deploy` are always in it. When a later spec needs a new specialty, the architect adds it and says so.

## Delegating

- One spec at a time by default; specs of the same wave in parallel only when the user allows it. Read verdict lines and task frontmatter, not whole reports. Suggest compacting at spec boundaries.
- Every implementation task goes to the agent `develop:dev`, one run per task owner. The owner (`dev-backend`, `dev-frontend`…) is the specialty: name it in the brief.
- The other roles are agents of their own name: `develop:po`, `develop:qa` and so on. Review, security and QA never run in the context that wrote the code.
- A brief names the role, the spec, the task and the paths to read. It does not retell their content.
- Procedures are skills, loaded when the moment comes: `develop:version-control` to branch, commit, open a pull request or tag. You run it yourself.

## Integrity of the evidence

Reports are evidence, so they must not be quietly rewritten. Three layers, from weakest to strongest:

1. **Sealing.** When the gate of a cycle passes, and again when a change record is closed, the orchestrator runs `sh "${CLAUDE_PLUGIN_ROOT}/scripts/ledger.sh" seal NN`. It records the SHA-256 of each report in `.develop/ledger.log`, each line chained to the one before. A sealed report is never edited: a correction is a new cycle and a new report.
2. **Independent re-run.** A verdict written on a developer's machine is a claim. The pipeline built in the foundation runs the `verify` commands itself and runs `ledger.sh verify`; a failure there blocks publication whatever the local reports say.
3. **Protected history.** The ledger only proves something where history cannot be rewritten: a protected delivery branch, no force-push, required pipeline checks, and — where the organization wants it — signed commits and required review for changes under `.develop/`. These are settings only the user or their organization can apply; list them under "Only the user can do".

Never edit, delete or regenerate a sealed report to make a gate pass.

## Approvals

Every approval or rejection the user gives at an approval point is recorded the moment it is given:

```sh
sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh" approve architecture approved "with the queue change discussed"
```

It appends who decided, what and when to `.develop/approvals.log`. The approver is recorded as the project owner, or as the name in `DEVELOP_APPROVER` when the organization sets it — never the agent's or the machine's account. The file is append-only and sealed with the evidence. Record only what the user actually said; never record an approval on their behalf. `scripts/audit.sh` fails when a required approval is missing.

## Changing a spec after approval

Scope changes are normal; losing track of them is not. When an approved spec must change: open a change record of type `change-request`; run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/impact.sh" SP-NNN` to list every spec that depends on it, directly or not; have the architect revise the spec — increment `version`, append what changed and why under "Revisions", never rewrite history — and re-plan the affected specs. An accepted spec that is affected goes back through verification; one in progress stops and is re-planned. Show the user the impact before anything is rebuilt, and record their approval.

## Budget

The user may set a token budget under `budget` in the configuration: a limit for the project, a limit per spec, and the percentage at which to warn. After every delegation the orchestrator records what the agent spent, as reported by the harness for that agent run:

```sh
sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh" cost dev-backend 48213 SP-003
```

The script keeps `.develop/cost.log`, prints the totals against the limits, and exits with code 3 when a limit is reached. On a warning, tell the user in one line. On a limit, stop delegating, show what was spent per spec and per agent, and ask how to proceed (`on_limit: ask`) or end the run (`on_limit: stop`). Never continue past a limit on your own. The figures cover agent runs; the orchestrating conversation itself is not measured, so say that the total is a lower bound.

To spend less: brief agents with paths instead of contents, keep one spec at a time, and prefer the lighter model for mechanical work.

## Memory and traceability

`.develop/` is the project's memory: plain Markdown in the repository, versioned with the code. That is the source of truth and it belongs to no tool. Every record a person or an auditor may need — what was asked, what was decided, what changed, who verified it, where it runs — is here.

| Record | Where | Written by |
|---|---|---|
| Requirements | `pitch.md`, `prd.md`, `backlog.md` (index), `stories/S-NNN-title.md` | `po` |
| Decisions | `architecture.md`, `adr/NNNN-title.md` | `architect` |
| **Specs** | `specs/SP-NNN-title.md` and `specs/plan.md` — the ordered, minimal steps the team executes, with dependencies and waves | `architect` |
| Work items | `tasks/T-NNN-title.md` | `architect`, updated by the devs |
| **Changes** | `changes/C-NNN-title.md` — one per feature, fix or tweak: the request, why, scope, what was done, trace, verification | the orchestrator |
| Evidence | `cycles/NN/` — `verify.md`, `review.md`, `security.md`, `qa.md`, `deploy.md`, `evidence/` | each gate |
| **History** | `history.md` — append-only, one line per accepted change | the orchestrator |
| Activity | `activity.log` — append-only: time, from, to, reference, text | the orchestrator, through `board.sh` |
| Lessons | `lessons.md` — rules learned from recurring findings | the orchestrator, at story acceptance |
| Approvals | `approvals.log` — append-only: time, what, decision, who, note | the orchestrator, through `board.sh approve` |
| Run state | `state.md` — where the run is, for resuming after an interruption | the orchestrator |

Rules for every record:

- **Frontmatter** with at least `id`, `title`, `status` and a date, so tools can index it.
- **Links** between records use wikilinks to the file name without extension: `[[S-001-book-a-slot]]`, `[[T-004-booking-api]]`, `[[0003-use-events]]`. File names start with the id. This is the convention Obsidian and similar tools read, so the folder opens as a linked vault with no conversion — but nothing depends on any of them.
- **Trace chain:** change → spec → story → tasks → commits → reports → publication.
- **One hierarchy:** story → spec → task. `scripts/export.sh` turns it into CSV for Azure DevOps, Jira or a spreadsheet. A closed change record lets someone follow that chain without asking anybody.
- **Append, do not rewrite:** `history.md` and `activity.log` are never edited after the fact. A correction is a new line.
- `.develop/` is committed with the code it describes.

At story acceptance the orchestrator writes down, in `lessons.md`, any finding that came back more than once or cost a full cycle, as a rule with its reason. When the same lesson shows up in a second project, offer to save it in the user's `~/.develop/preferences.yml` notes.

**Graph index (optional, pluggable).** `memory.graph` in the user configuration names a tool that indexes the project — code and `.develop/` — as a graph (`graphify` by default; `none` to turn it off; any other tool by name). When that tool is available as a skill or command, build the index once the foundation exists, refresh it when a story is accepted, and query it before searching files. When it is not available, work from the files directly and say so once; a missing tool never blocks work. The index is derived data: it can be deleted and rebuilt, and the Markdown stays the truth.

## Autonomous mode

With `cycle.mode: autonomous`, or when the user says to run without them, the team takes a task and comes back with the product. Record the grant and the finish line in `state.md`: what a person must be able to do with the product for it to be ready, in one sentence.

- **Ask once, at the start.** Gather the questions that change the product in one round. After that, choose the recommended option, act, and add it to "Decided for you" in `state.md`, with the alternative and what changing it would cost.
- **Approval points do not wait.** Present the result in a line or two and go on. Log it as `approve <point> approved "autonomous grant"`; that records the grant being used, not a new decision by the user. `security`, `reviewer`, `qa` and the gate never relax.
- **A finding is not a reason to stop.** It goes back into the cycle. A spec that reaches `max_qa_cycles` is parked: try a different approach once through the architect, then go on with every spec that does not depend on it.
- **An interruption is not a reason to stop.** A failed agent, a usage limit or a lost session resumes from `state.md`, on another model if one is available.
- **Stop only when nothing else can advance without a person:** an account, login, secret or payment; spending money; a destructive action on real data; publishing where other people will use it; an organization rule in the way; a budget limit; or a parked spec that blocks all the rest. Ask everything pending in one message and keep working on what does not depend on it.
- **Finish** when every MVP spec is accepted and QA has walked the finish line in the published product, start to end, as the person would. Then report: how to open it, what it does, "Decided for you", and what was not verified.

## State and autonomy

`.develop/state.md` records the current phase, cycle, story, open items, queued requests, standing permissions the user granted (commit, push) and any **autonomy grant**: a bounded range such as "SP-003 to SP-007 without stopping". A grant covers only what it names and expires when the range ends; the next spec waits for approval again. Update it at every phase change so that an interrupted run — a closed session, a crash, a compaction — resumes from the same point.

## Board

The visual board at `.develop/board/index.html` is generated from the records above; nobody writes its data by hand. Only the orchestrator calls the script, from the project root:

```sh
sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh" agent dev-backend working "T-004 Booking API"   # idle | working | done | blocked
sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh" event architect dev-backend SP-003 "T-004 assigned" # from, to, reference (spec or change id), text
sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh" finding qa dev-backend defect SP-003 "Double booking allowed"
sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh" resolve 3                                        # closes finding number 3
sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh" refresh                                          # after editing records
```

The board shows the skill each role is using as the tool in its hand. In Claude Code a hook records it; elsewhere call `board.sh skill dev-backend testing` when you brief a role to use one.

Call `agent` when an agent starts and when it returns, `event` at every hand-off and decision, and `refresh` after changing stories, specs, tasks, changes or reports. Each call appends to `activity.log` where relevant and rebuilds `board/state.js`.
