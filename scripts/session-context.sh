#!/bin/sh
# SessionStart hook: when the project is run by the Develop Agent team, put the
# saved state back into context so a new, resumed or compacted session continues
# from where the team stopped. Prints nothing in other projects.
[ "$DEVELOP_HOOKS" = "off" ] && exit 0
[ -f .develop/state.md ] || exit 0

echo "[Develop Agent] This project is run by the Develop Agent team. Saved state from .develop/state.md:"
echo
head -c 4000 .develop/state.md
echo
echo "The user talks in plain language and needs no commands: handle what they ask through the develop:team skill, which routes it and records every change."
echo "Continue from this state. Before acting, re-read .develop/config.yml and the reports of the open cycle. Standing permissions and autonomy grants are only the ones recorded above."
exit 0
