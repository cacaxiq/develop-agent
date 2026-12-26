---
description: Exports stories, specs and tasks as CSV for Azure DevOps, Jira or a spreadsheet
argument-hint: [azure | jira | excel]
---

Target: $ARGUMENTS

Run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/export.sh"` from the project root. It writes three files to `.develop/export/`, generated from the records, so they can be regenerated at any time:

| File | For | Hierarchy |
|---|---|---|
| `work-items.csv` | Excel or any spreadsheet | one row per item, with parent, order, wave and dependencies |
| `azure-devops.csv` | Azure DevOps, Boards → Queries → Import Work Items | Feature → User Story → Task |
| `jira.csv` | Jira's CSV importer | Epic → Story → Sub-task, linked by Issue ID and Parent ID |

Tell the user where the file for their target is, how many items it holds, and the one thing each tool needs at import: Azure DevOps expects a process with Feature, User Story and Task types (rename the first column's values for Scrum or Basic); Jira asks to map the columns, with "Issue ID" and "Parent ID" for the hierarchy. Dependencies between specs travel in the description and as a wave tag; the tools' own dependency links are not created by a CSV import. Do not claim the import was tested in the user's instance.
