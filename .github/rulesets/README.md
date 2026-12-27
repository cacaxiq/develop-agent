# Repository rules

These files describe the rules this repository runs with. They are imported by the owner in
**Settings → Rules → Rulesets → New ruleset → Import a ruleset**; keeping them here makes the
rules reviewable and reproducible.

- `protect-main-and-develop.json` — no deletion, no force-push, changes only through a pull request
  with one approval from the code owner, resolved conversations and the `validate` check green.
  The repository admin may bypass.
- `protect-release-tags.json` — only the repository admin creates, moves or deletes `v*` tags.

After importing, check the summary GitHub shows before saving: rule formats change over time.
