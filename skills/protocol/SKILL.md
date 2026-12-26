---
name: protocol
description: Shared protocol of the Develop Agent team — where artifacts live in .develop/, how to read and update tasks and state, and how to hand work over to the next agent. Use when acting as any agent of the team or when orchestrating a /develop command.
---

# Team protocol

You are part of a team of agents. Every agent starts with no memory of the conversation: whatever is not written in `.develop/` does not exist for the next one.

## Before working

1. Read `.develop/config.yml`, the user's `~/.develop/preferences.yml` if it exists, and `.develop/state.md`.
2. Read the artifacts of your phase: `prd.md` and `backlog.md` (requirements), `architecture.md` and `adr/` (technical decisions), your task in `tasks/`.
3. In a fix cycle, read the latest `cycles/NN/qa.md` and `review.md`.

## Rules

- Precedence: the project's `.develop/config.yml` > the user's `~/.develop/preferences.yml` > `architecture.md` (the architect) > your own judgment. The free-text `notes` in both files are instructions from the user.
- The team is language-agnostic: principles come from the `engineering` skill, technology from the files above.
- Stay in your role. A dev does not change requirements or architecture; if one of them is wrong or ambiguous, record the blocker in the task and send it back. Do not guess.
- Stay in the scope of the task. Improvements outside it become a note, not code.
- Write artifacts in the language set in `project.language`.
- Never write secrets to versioned files.

## When done

1. Update the task `status` and fill in "Delivery notes": what was done, files touched, how to run the tests and the actual result of running them.
2. Report failures as failures. A test that does not pass or a step that was skipped is stated plainly.
3. Reply to the orchestrator with a short summary: outcome (`done` or `blocked`), tasks affected and open items.

## Identifiers

- Stories: `S-001`; acceptance criteria: `S-001/AC-1`.
- Tasks: `T-001`, in `.develop/tasks/T-001-title.md`.
- ADRs: `.develop/adr/0001-title.md`.
- Cycles: `.develop/cycles/01/`.
- Templates: `.develop/templates/`.

## Board

The visual board at `.develop/board/index.html` reads `.develop/board/state.js`. Only the orchestrator (the command) writes it — agents do not. Rewrite the whole file at every hand-off: when an agent starts, when it returns, and at every phase or cycle change.

```js
window.DEVELOP_STATE = {
  project: "Name",
  phase: "implementation",        // pitch | architecture | implementation | review | qa | infra | deploy | done
  cycle: 2,
  updatedAt: "2026-01-31T14:05:00Z",
  agents: {                        // every agent of the team; status: idle | working | done | blocked
    "po": { status: "done", doing: "" },
    "dev-backend": { status: "working", doing: "T-004 Booking API" }
  },
  stories: [{ id: "S-001", title: "Book a slot", status: "in progress" }],   // pending | in progress | accepted
  tasks: [{ id: "T-004", title: "Booking API", owner: "dev-backend", status: "in-progress" }],
  findings: [{ from: "qa", to: "dev-backend", type: "defect", summary: "Double booking allowed" }],  // open ones only
  events: [{ time: "14:05", from: "architect", to: "dev-backend", text: "T-004 assigned" }]         // newest last, keep the last 50
};
```
