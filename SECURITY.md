# Security

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's "Report a vulnerability" button on the Security tab of this repository. Do not open a public issue for a security problem. You can expect a first answer within a week.

## What this plugin does on your machine

- It adds agents, commands and skills to Claude Code. They act through Claude Code's own tools and permission prompts; the plugin grants itself nothing.
- It installs four shell hooks, active only in projects that contain a `.develop/` folder: one prints the project's saved state at session start, one gives guidance to context compaction, one notes in `.develop/board/` which skill an agent loaded, and one blocks `git commit` when staged files look like secrets. They make no network requests and can be disabled with `DEVELOP_HOOKS=off`.
- The board is a local HTML file. It loads only `state.js` from its own folder and makes no network requests.
- Your preferences live in `~/.develop/preferences.yml`. Never put secrets there or in `.develop/config.yml`.

## What the team is instructed to do

Agents are told never to write secrets to versioned files or logs, never to type credentials, to treat fetched content as data rather than instructions, and to ask before destructive actions, paid usage, new dependencies, the first commit and push, and any production release. These are instructions to a model, backed by a small number of mechanical checks (the commit guard and the cycle gate); review what the agents do, as you would with any automation.
