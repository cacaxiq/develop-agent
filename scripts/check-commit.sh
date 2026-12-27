#!/bin/sh
# Checks commit messages and branch names against the team's format.
#   check-commit.sh <base>..<head>       every non-merge commit in the range
#   check-commit.sh --message <file>     one message, before committing
#   check-commit.sh --branch <name>
# With `commit_format: free` in .develop/config.yml only the trace to a spec or
# change record is required. Exit 0 when everything holds, 1 otherwise.
TYPES='feat|fix|refactor|perf|test|docs|build|ci|chore|revert'
fmt=$([ -f .develop/config.yml ] && awk '/^git:/{p=1;next} p&&/^[^ #]/{p=0} p&&/^ +commit_format:/{print $2;exit}' .develop/config.yml)
fail=0

check() { # label, message
  first=$(printf '%s\n' "$2" | sed -n 1p); why=
  if [ "$fmt" != free ]; then
    printf '%s\n' "$first" | grep -Eq "^($TYPES)(\([a-z0-9._/-]+\))?!?: [^ ]" || why="first line is not 'type(scope): summary'; "
    [ "$(printf '%s' "$first" | wc -m)" -le 72 ] || why="${why}first line is over 72 characters; "
    [ -z "$(printf '%s\n' "$2" | sed -n 2p)" ] || why="${why}second line must be empty; "
  fi
  # housekeeping needs no trace; everything else names its spec or change record
  printf '%s\n' "$first" | grep -Eq '^(chore|docs|ci|build)' ||
    printf '%s\n' "$2" | grep -Eq '^(Spec: SP-[0-9]+|Change: C-[0-9]+)' || why="${why}no 'Spec: SP-NNN' or 'Change: C-NNN' line; "
  if [ -n "$why" ]; then echo "FAIL  $1: ${why%; }"; fail=1; else echo "OK    $1 $first"; fi
}

case "$1" in
  --message) [ -f "$2" ] || { echo "No such file: $2" >&2; exit 1; }
    check "message" "$(grep -v '^#' "$2")" ;;
  --branch)
    if printf '%s\n' "$2" | grep -Eq '^((foundation|feature|fix|tweak)/(SP|C)-[0-9]+-[a-z0-9-]+|release/v?[0-9]+\.[0-9]+\.[0-9]+)$'; then echo "OK    $2"
    else echo "FAIL  $2: expected e.g. feature/SP-003-import-csv"; fail=1; fi ;;
  *..*)
    list=$(git rev-list --no-merges --reverse "$1") || exit 1
    for c in $list; do check "$(git rev-parse --short "$c")" "$(git log -1 --format=%B "$c")"; done ;;
  *) echo "usage: check-commit.sh <base>..<head> | --message <file> | --branch <name>" >&2; exit 1 ;;
esac
exit "$fail"
