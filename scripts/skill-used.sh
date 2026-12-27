#!/bin/sh
# PostToolUse hook for the Skill tool: tells the board which skill an agent has
# just loaded. Never blocks. Active only where .develop/ exists.
[ "$DEVELOP_HOOKS" = "off" ] && exit 0
[ -d .develop/board ] || exit 0
input=$(cat)
get() { printf '%s' "$input" | tr '\n' ' ' | sed -n "s/.*\"$1\" *: *\"\([^\"]*\)\".*/\1/p"; }
skill=$(get skill); agent=$(get agent_type); id=$(get agent_id)
[ -n "$skill" ] && [ -n "$agent" ] || exit 0
agent=${agent#develop:}; skill=${skill#develop:}
# one agent plays every dev specialty: the specialty it loads says which miner it is
if [ "$agent" = dev ]; then
  map=.develop/board/dev-runs.txt
  case "$skill" in dev-*) agent=$skill; printf '%s|%s\n' "$id" "$agent" >> "$map" ;;
    *) agent=$(grep "^$id|" "$map" 2>/dev/null | tail -1 | cut -d'|' -f2) ;; esac
  [ -n "$agent" ] || exit 0
fi
sh "$(dirname "$0")/board.sh" skill "$agent" "$skill" >/dev/null 2>&1
exit 0
