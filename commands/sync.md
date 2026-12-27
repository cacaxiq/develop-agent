---
description: Synchronizes stories, specs and tasks with Jira or Azure DevOps
argument-hint: [jira | azure]
---

Target: $ARGUMENTS

Follow the `develop:protocol` and `develop:orchestration` skills. The records in `.develop/` are the source of truth; the tracker mirrors them.

1. Find a way to reach the tracker in this session: a connector or MCP server for it, or its command-line tool (`az boards`, a Jira CLI) already signed in. Never ask for or type credentials. If there is none, say so, run the export instead (`/develop:export`) and stop.
2. Show the user what will be created or updated — counts per type and the target project — and wait for a yes. Creating items in a shared tracker is visible to other people.
3. For each story, spec and task without an `external` id in its frontmatter, create the item (hierarchy as in the export: Feature → User Story → Task, or Epic → Story → Sub-task), with the description, acceptance criteria and dependency links, and write the returned id back as `external: <id>`.
4. For items that already have an `external` id, update status and fields that changed. Do not overwrite fields edited in the tracker without asking; list the differences instead.
5. Record the run with `board.sh event team tracker "" "Synced N items"` and report what was created, updated and skipped.
