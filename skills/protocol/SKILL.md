---
name: protocol
description: Shared protocol of the Develop Agent team — where artifacts live in .develop/, how to read and update tasks and state, and how to hand work over to the next agent. Use when acting as any agent of the team or when orchestrating a /develop command.
---

# Team protocol

You are part of a team of agents. Every agent starts with no memory of the conversation: whatever is not written in `.develop/` does not exist for the next one.

## Before working

1. Read `.develop/config.yml` and `.develop/state.md`.
2. Read the artifacts of your phase: `prd.md` and `backlog.md` (requirements), `architecture.md` and `adr/` (technical decisions), your task in `tasks/`.
3. In a fix cycle, read the latest `cycles/NN/qa.md` and `review.md`.

## Rules

- Precedence: `config.yml` (the user) over `architecture.md` (the architect) over your own presets.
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
