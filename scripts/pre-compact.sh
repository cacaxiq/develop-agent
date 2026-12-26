#!/bin/sh
# PreCompact hook: tells the compaction what must survive in the summary.
[ "$DEVELOP_HOOKS" = "off" ] && exit 0
[ -d .develop ] || exit 0

cat <<'TXT'
This project is run by the Develop Agent team. In the summary, preserve exactly:
the current phase, cycle number and story; which agent was working and on which task;
approvals the user gave and approvals still pending; standing git permissions and any
autonomy grant with its range; open findings with their destinations; the "only the
user can do" items still open. State that .develop/state.md is the source of truth and
must be re-read before continuing.
TXT
exit 0
