#!/bin/sh
# PreToolUse hook for Bash: blocks a git commit that would include secrets.
# Active only in projects run by the Develop Agent team (.develop/ exists).
# Disable with DEVELOP_HOOKS=off.
[ "$DEVELOP_HOOKS" = "off" ] && exit 0
[ -d .develop ] || exit 0

input=$(cat)
printf '%s' "$input" | grep -Eq 'git[^"|;&]* commit' || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

files=$(git diff --cached --name-only 2>/dev/null)
# "git commit -a" also takes tracked, modified files
printf '%s' "$input" | grep -Eq 'commit[^"|;&]* -[a-zA-Z]*a' && files="$files
$(git diff --name-only 2>/dev/null)"

bad_files=$(printf '%s\n' "$files" | grep -E '(^|/)\.env($|\.)|\.pem$|\.p12$|\.pfx$|\.key$|(^|/)id_(rsa|ed25519|ecdsa)$|credentials\.json$' \
  | grep -Ev '\.env\.(example|sample|template)$')

bad_lines=$( { git diff --cached -U0 2>/dev/null; printf '%s' "$input" | grep -Eq 'commit[^"|;&]* -[a-zA-Z]*a' && git diff -U0 2>/dev/null; } \
  | grep -E '^\+[^+]' \
  | grep -En -- '-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36,}|xox[baprs]-[A-Za-z0-9-]{10,}|(^|[^A-Za-z0-9])sk-[A-Za-z0-9_-]{24,}' \
  | cut -c1-12 | head -5)

if [ -n "$bad_files" ] || [ -n "$bad_lines" ]; then
  {
    echo "Develop Agent blocked this commit: it appears to contain secrets."
    [ -n "$bad_files" ] && { echo "Files that must not be committed:"; printf '%s\n' "$bad_files" | sed 's/^/  /'; }
    [ -n "$bad_lines" ] && echo "Added lines match the pattern of a private key or access token."
    echo "Unstage them, keep secrets in the environment, add the files to .gitignore, and commit again."
    echo "If this is a false positive, tell the user; they can set DEVELOP_HOOKS=off."
  } >&2
  exit 2
fi

# The project's own scan, when it has one: a rule nobody runs protects nothing.
scan=$(awk '/^verify:/{p=1;next} p&&/^[^ #]/{p=0} p&&/^ +secret_scan:/{sub(/^ +secret_scan: */,"");sub(/  +#.*/,"");print;exit}' .develop/config.yml 2>/dev/null)
if [ -n "$scan" ] && ! out=$(sh -c "$scan" 2>&1); then
  { echo "Develop Agent blocked this commit: the project's secret scan did not pass."; printf '%s\n' "$out" | tail -15; } >&2
  exit 2
fi
exit 0
