#!/bin/sh
# Says which model tier, and which model, an agent run needs. It never sets a limit of
# spending: work that a lighter model does not get right goes to a stronger one.
#
#   pick-model.sh <role> [--task T-NNN] [--risk low|medium|high] [--sent-back N]
#
# Prints "<tier> <model>", for example "standard sonnet". A role is dev-backend, qa, security...
#   architect, security          strong
#   reviewer                     strong; standard when the risk is medium
#   dev-*, infra                 the `tier` of the task, standard when it says none; never light at high risk
#   po, qa, first-use            standard; qa is light when the risk is low
#   deploy                       light
# Each time the same work was sent back (--sent-back) it goes one tier up.
# `models.<role>` in config.yml or in your preferences wins over all of it; a tier or a model.
# `models.tiers` gives the model of each tier; without it: opus, sonnet, haiku.

D=.develop
role=$1; [ -n "$role" ] || { sed -n '5p' "$0" | sed 's/^# *//' >&2; exit 1; }
shift
task= risk= back=0
while [ $# -gt 1 ]; do
  case "$1" in --task) task=$2 ;; --risk) risk=$2 ;; --sent-back) back=$2 ;; *) echo "pick-model: unknown option $1" >&2; exit 1 ;; esac
  shift 2
done
[ $# -eq 0 ] || { echo "pick-model: $1 needs a value" >&2; exit 1; }
case "$back" in ''|*[!0-9]*) echo "pick-model: --sent-back is a number" >&2; exit 1 ;; esac

models() { # key, at two spaces under models:, or tiers.<key>
  for f in "$D/config.yml" "$HOME/.develop/preferences.yml"; do
    [ -f "$f" ] || continue
    v=$(awk -v k="${1#tiers.}" -v deep="$(case "$1" in tiers.*) echo 1 ;; *) echo 0 ;; esac)" '
      /^models:/ { p = 1; next } p && /^[^ #]/ { exit }
      p && /^  [^ #]/ { t = ($0 ~ /^  tiers:/) }
      p && $0 ~ (deep ? "^    " : "^  ") k ":" && (deep ? t : 1) { sub(/^[^:]*: */, ""); sub(/ *#.*/, ""); gsub(/["\r ]/, ""); print; exit }' "$f")
    [ -n "$v" ] && { printf '%s' "$v"; return; }
  done
}
model() { m=$(models "tiers.$1"); [ -n "$m" ] || case "$1" in strong) m=opus ;; standard) m=sonnet ;; light) m=haiku ;; esac; printf '%s' "$m"; }

own=$(models "$role")
case "$own" in
  ''|strong|standard|light) ;;
  *) echo "own $own"; exit 0 ;;
esac
tier=$own
if [ -z "$tier" ]; then
  case "$role" in
    architect|security) tier=strong ;;
    reviewer) tier=strong; [ "$risk" = medium ] && tier=standard ;;
    deploy) tier=light ;;
    qa) tier=standard; [ "$risk" = low ] && tier=light ;;
    dev*|infra)
      for f in "$D/tasks/$task"-*.md; do
        [ -n "$task" ] && [ -f "$f" ] && tier=$(awk 'NR > 1 && $0 == "---" { exit } /^tier:/ { sub(/^tier: */, ""); sub(/ *#.*/, ""); gsub(/[ \r]/, ""); print; exit }' "$f")
      done
      case "$tier" in strong|standard|light) ;; *) tier=standard ;; esac
      [ "$tier" = light ] && [ "$risk" = high ] && tier=standard ;;
    *) tier=standard ;;
  esac
fi
while [ "$back" -gt 0 ] && [ "$tier" != strong ]; do
  case "$tier" in light) tier=standard ;; standard) tier=strong ;; esac
  back=$((back - 1))
done
echo "$tier $(model "$tier")"
