---
description: Sets your personal preferences (stack, tools, principles) once, for every project
argument-hint: [project]
---

Argument: $ARGUMENTS

Create or update the user's preferences so they never have to repeat them to the architect.

- With no argument, the target is the user-level file `~/.develop/preferences.yml` (valid for every project), created from `${CLAUDE_PLUGIN_ROOT}/templates/preferences.yml`.
- With the argument `project`, the target is `.develop/config.yml` of the current project (overrides the user-level file for this project only).

## Steps

1. If the target file exists, read it and show the current values in a short table.
2. Ask the user what they want to set, using interactive multiple-choice questions when available, a few at a time. Always offer "No preference — let the architect decide". Cover, in this order:
   - back end, front end, database;
   - mobile and desktop (skip if the user does not build those);
   - hosting provider and CI;
   - test tools;
   - principles to enforce (clean architecture, DDD, TDD, SOLID — all on by default);
   - security: the audit skill the security agent uses (`security-review`, Claude Code's built-in, by default; or another installed security skill) and the severity that blocks a cycle (`high` by default). Check that the chosen skill is available and say so if it is not;
   - design skill (Impeccable, UI UX Pro Max, or the built-in `develop:design-baseline`);
   - memory: the graph index tool (`graphify` by default — local and free; `none`; or another tool by name). Explain in one line that the memory itself is always plain Markdown in the repository, readable by Obsidian or any editor, and that the graph is an optional index on top. Check that the chosen tool is available and say how to install it if it is not;
   - languages: conversation, artifacts, code and commits;
   - git: whether to ask before commits and pushes; a pull request per spec or direct commits; who merges; the base branch; and the commit format;
   - budget: only if the user wants a hard limit — tokens for the project and per spec, the warning percentage, and what to do at the limit (ask or stop). Explain that the team already picks the lightest model and the checks that fit, that a limit can stop work in the middle, and that the count is a lower bound;
   - models: which real model each tier (`strong`, `standard`, `light`) maps to, when the user is not on Claude Code or wants different ones;
   - any free-text instruction, saved under `notes`.
3. Accept any technology the user names; the options you offer are suggestions, not a closed list.
4. Write the file, keeping fields the user did not touch. Never write secrets into it.
5. Show the final file and say where it is. Mention that the same file can be produced visually with the Preferences tab of the board (`/develop:board`).
