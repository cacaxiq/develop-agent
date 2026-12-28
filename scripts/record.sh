#!/bin/sh
# Opens and closes change records, so that nobody fills them in by hand.
# Everything that can be read from the project is read: the commits, the tasks,
# the verdicts, the next spec. Run from the project root.
#
#   record.sh open <SP-NNN|-> --risk <low|medium|high> --first-use <yes|no>
#             [--cycle NN] [--type foundation|feature|fix|tweak|change-request] [--title T] [--story S-NNN]
#             [--request "what was asked, in the user's words"] [--why T]   without a spec, title and request are needed
#   A spec whose change is closed gets a new one, of type change-request.
#   record.sh again <C-NNN> [--cycle NN] [--risk <medium|high>]   the same change goes through one more cycle
#   record.sh close <C-NNN> --what "what a person can do now"
#             [--not-verified T] [--skipped T] [--only-user T] [--unpublished "why it is not published"]
#
# `close` refuses, and changes nothing, when a sealed report was edited, the gate
# does not pass, a task has not been delivered, no commit names the change or its spec, a
# target was not proven or the publication failed.

D=.develop
here=$(cd "$(dirname "$0")" && pwd)
[ -d "$D" ] || { echo "No $D/ here. Run this from the project root." >&2; exit 1; }
die() { echo "record: $1" >&2; exit 1; }
today=$(date -u +%Y-%m-%d)

fmv() { awk -v k="$2" 'NR == 1 && $0 == "---" { f = 1; next } f && $0 == "---" { exit } f && index($0, k ":") == 1 { sub("^" k ": *", ""); sub(/ *#.*/, ""); print; exit }' "$1"; }
setfm() { # file key value: in the frontmatter only
  V=$3 awk -v k="$2" 'NR == 1 && $0 == "---" { f = 1; print; next } f && $0 == "---" { if (!d) print k ": " ENVIRON["V"]; f = 0; print; next } f && index($0, k ":") == 1 { print k ": " ENVIRON["V"]; d = 1; next } { print }' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
}
setpart() { # file heading text: replaces the body of a section
  V=$3 awk -v h="## $2" '$0 == h { print; print ""; print ENVIRON["V"]; print ""; s = 1; next } /^## / { s = 0 } !s { print }' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
}
setrow() { # file first-cell value: a row of the verification table
  V=$3 awk -v c="| $2 |" 'index($0, c) == 1 { print c " " ENVIRON["V"] " |"; next } { print }' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
}
setstate() { # label value
  [ -f "$D/state.md" ] || return 0
  V=$2 awk -v l="- **$1:**" 'index($0, l) == 1 { print l " " ENVIRON["V"]; next } { print }' "$D/state.md" > "$D/state.tmp" && mv "$D/state.tmp" "$D/state.md"
}
one() { for f in "$D/$1/$2"-*.md; do [ -f "$f" ] && { echo "$f"; return; }; done; }
name() { basename "$1" .md; }
line() { printf '%s' "$1" | tr '\n|' '  '; }
top() { [ -f "$D/config.yml" ] && awk -v k="$1" 'index($0, k ":") == 1 { sub("^" k ": *", ""); sub(/ *#.*/, ""); gsub(/[\[\]" \r]/, ""); print; exit }' "$D/config.yml"; }
in_deploy() { [ -f "$D/config.yml" ] && awk -v k="$1" '/^deploy:/ { p = 1; next } p && /^[^ #]/ { exit } p && $0 ~ "^ +(- )?" k ":" { sub("^ +(- )?" k ": *", ""); sub(/ *#.*/, ""); gsub(/["\r]/, ""); print; exit }' "$D/config.yml"; }
last_cycle() { ls "$D/cycles" 2>/dev/null | grep -E '^[0-9]+$' | sort -n | tail -1; }
is_risk() { case "$1" in low|medium|high) ;; *) die "--risk is low, medium or high; in doubt, the higher one" ;; esac; }

cmd=$1; id=$2
[ $# -ge 2 ] || { sed -n '6,13p' "$0" | sed 's/^# *//' >&2; exit 1; }
shift 2
risk= first= cycle= type= why= title= story= request= what= notv=none skipped=none only=none unpub=
while [ $# -gt 0 ]; do
  [ $# -ge 2 ] || die "$1 needs a value"
  case "$1" in
    --risk) risk=$2 ;; --first-use) first=$2 ;; --cycle) cycle=$2 ;; --type) type=$2 ;; --title) title=$2 ;;
    --story) story=$2 ;; --request) request=$2 ;; --why) why=$2 ;; --what) what=$2 ;; --not-verified) notv=$2 ;;
    --skipped) skipped=$2 ;; --only-user) only=$2 ;; --unpublished) unpub=$2 ;;
    *) die "unknown option $1" ;;
  esac
  shift 2
done
case "$cycle" in '') ;; *[!0-9]*) die "--cycle is a number" ;; esac
next=$(last_cycle | sed 's/^0*//'); next=$(printf '%02d' $((${next:-0} + 1)))

case "$cmd" in
open)
  is_risk "$risk"
  case "$first" in yes|no) ;; *) die "--first-use is yes when a person will see or do something new, otherwise no" ;; esac
  spec=
  if [ "$id" != - ]; then
    spec=$(one specs "$id"); [ -n "$spec" ] || die "no spec $id"
    open=$(fmv "$spec" change)
    if [ -n "$open" ]; then # a closed change stays as it is: what changes now is a new one
      o=$(one changes "$open")
      case "$([ -n "$o" ] && fmv "$o" status)" in *accepted*|*rejected*|*cancelled*) type=${type:-change-request} ;; *) die "$id already has the change $open; use: record.sh again $open" ;; esac
    fi
    [ -n "$title" ] || title=$(fmv "$spec" title); [ -n "$story" ] || story=$(fmv "$spec" story)
  fi
  if [ -n "$spec" ]; then
    case "$(fmv "$spec" type)" in foundation|fix) type=${type:-$(fmv "$spec" type)} ;; esac
    request=${request:-"$id of the approved plan."}; why=${why:-"See the goal of [[$(name "$spec")]]."}; scope="See the scope of [[$(name "$spec")]]."
  else
    scope="What the request says, and nothing else."
    [ -n "$request" ] || die "--request is missing: what was asked, in the user's words"
  fi
  [ -n "$title" ] || die "--title is missing"
  type=${type:-feature}
  tpl=$D/templates/change.md; [ -f "$tpl" ] || tpl=$here/../templates/change.md
  n=$(ls "$D/changes" 2>/dev/null | sed -n 's/^C-0*\([0-9][0-9]*\)-.*/\1/p' | sort -n | tail -1)
  c=$(printf 'C-%03d' $((${n:-0} + 1)))
  slug=$(printf '%s' "$title" | tr 'A-Z' 'a-z' | tr -cs 'a-z0-9' '-' | cut -c1-60 | sed 's/^-//; s/-$//')
  f="$D/changes/$c-${slug:-change}.md"; cycle=${cycle:-$next}
  mkdir -p "$D/changes" "$D/cycles/$cycle/evidence"
  T="# $c $(line "$title")" awk '/^# C-000/ { print ENVIRON["T"]; next } { print }' "$tpl" > "$f"
  setfm "$f" id "$c"; setfm "$f" type "$type"; setfm "$f" title "$(line "$title")"; setfm "$f" status in-progress
  setfm "$f" requested "$today"; setfm "$f" spec "${spec:+$id}"; setfm "$f" story "$story"; setfm "$f" cycles "[$cycle]"
  setfm "$f" risk "$risk"; setfm "$f" first_use "$first"
  setpart "$f" Request "$request"; setpart "$f" Why "${why:-Not said.}"; setpart "$f" Scope "$scope"
  s=; [ -z "$story" ] || s=$(one stories "$story")
  if [ -n "$s" ]; then [ -n "$(fmv "$s" change)" ] || setfm "$s" change "$c"; [ -z "$spec" ] || setfm "$s" status "in progress"; fi
  if [ -n "$spec" ]; then setfm "$spec" status "in progress"; setfm "$spec" change "$c"; setstate Spec "$id"; fi
  case "$type" in foundation) setstate "Current phase" foundation ;; *) setstate "Current phase" cycles ;; esac
  setstate Cycle "$cycle"; setstate "Updated at" "$today"
  sh "$here/board.sh" refresh
  echo "$c opened in cycle $cycle: $f"
  ;;
again)
  f=$(one changes "$id"); [ -n "$f" ] || die "no change $id"
  case "$(fmv "$f" status)" in *accepted*) die "$id is closed; open a new change" ;; esac
  cycle=${cycle:-$next}
  # What sent it back is evidence too.
  sent=$(fmv "$f" cycles | tr -d '[] ' | awk -F, '{ print $NF }')
  if [ -n "$risk" ]; then
    is_risk "$risk"; r=$(fmv "$f" risk)
    case "$r-$risk" in high-medium|high-low|medium-low|-low|-medium) die "the risk of $id is ${r:-high}: it can go up, never down" ;; esac
    setfm "$f" risk "$risk"
  fi
  setfm "$f" cycles "[$(fmv "$f" cycles | tr -d '[] ' | sed 's/,/, /g; s/$/, /; s/^, $//')$cycle]"
  [ -z "$sent" ] || [ "$sent" = "$cycle" ] || [ ! -d "$D/cycles/$sent" ] || sh "$here/ledger.sh" seal "$sent"
  mkdir -p "$D/cycles/$cycle/evidence"; setstate Cycle "$cycle"; setstate "Updated at" "$today"
  sh "$here/board.sh" refresh; echo "$id goes on in cycle $cycle"
  ;;
close)
  f=$(one changes "$id"); [ -n "$f" ] || die "no change $id"
  case "$(fmv "$f" status)" in *accepted*) die "$id is already closed" ;; esac
  [ -n "$what" ] || die "--what is missing: what can a person do now?"
  sp=$(fmv "$f" spec); spec=; [ -z "$sp" ] || { spec=$(one specs "$sp"); [ -n "$spec" ] || die "$id names $sp, which does not exist"; }
  cycle=$(fmv "$f" cycles | tr -d '[] ' | awk -F, '{ print $NF }'); [ -n "$cycle" ] || die "$id names no cycle"
  R=$D/cycles/$cycle

  # 1. everything that would make it false, before a line is written
  sh "$here/ledger.sh" verify > "$D/record.tmp" 2>&1 || { cat "$D/record.tmp" >&2; rm -f "$D/record.tmp"; die "a sealed record was edited. A second look is a new cycle: record.sh again"; }
  rm -f "$D/record.tmp"
  sh "$here/check-cycle.sh" "$cycle" >&2 || die "the gate of cycle $cycle does not pass"
  tasks=
  if [ -n "$sp" ]; then
    for t in "$D"/tasks/T-*.md; do
      [ -f "$t" ] && [ "$(fmv "$t" spec)" = "$sp" ] || continue
      case "$(fmv "$t" status)" in done*|in-review*|in-qa*) tasks="${tasks:+$tasks, }[[$(name "$t")]]" ;; *) die "$(name "$t") is '$(fmv "$t" status)': it was not delivered" ;; esac
    done
  fi
  # The commits whose message names the change or its spec, oldest first; not the ones that only keep records.
  commits=$(git log --reverse --format='%h%x09%s' -E --grep="(^|[^A-Za-z0-9])($id${sp:+|$sp})([^0-9]|\$)" 2>/dev/null | awk -F'\t' '$2 !~ /^chore\(records\)/ { printf "%s%s", (n++ ? ", " : ""), $1 }')
  [ -n "$commits" ] || die "no commit names $id${sp:+ or $sp}"
  version=${commits##*, }
  published=
  if [ -f "$R/deploy.md" ]; then
    grep -Eq '^`?VERDICT: PUBLISHED' "$R/deploy.md" || die "$R/deploy.md does not say PUBLISHED"
    e=$(in_deploy name); published="${e:-first environment} @ $version"
  elif [ -n "$unpub" ]; then notv="$notv
Not published: $unpub"
  else die "there is no $R/deploy.md; publish it, or say why not with --unpublished"; fi

  # 2. the records
  # The gate approved what was delivered: those tasks are done.
  if [ -n "$sp" ]; then for t in "$D"/tasks/T-*.md; do [ -f "$t" ] && [ "$(fmv "$t" spec)" = "$sp" ] && case "$(fmv "$t" status)" in in-*) setfm "$t" status done ;; esac; done; fi
  setfm "$f" targets "[$(top targets | sed 's/,/, /g')]"; setfm "$f" status accepted; setfm "$f" closed "$today"; setfm "$f" commits "[$commits]"; setfm "$f" published "$published"
  setpart "$f" "What was done" "$what"
  reports=$(cd "$R" && ls ./*.md | sed 's#^\./##' | tr '\n' ' ' | sed 's/ $//; s/ /, /g')
  st=$(fmv "$f" story); s=; [ -z "$st" ] || s=$(one stories "$st")
  setpart "$f" Trace "${s:+- Story: [[$(name "$s")]]
}${spec:+- Spec: [[$(name "$spec")]]
}${tasks:+- Tasks: $tasks
}- Commits: $commits
- Reports: cycles/$cycle/ ($reports)"
  for r in "verify:verify" "review:review" "security:security" "QA in the running product:qa" "first use:first-use" "published:deploy"; do
    v=$([ -f "$R/${r#*:}.md" ] && grep -E '^`?VERDICT:' "$R/${r#*:}.md" | tail -1 | tr -d '`\r' | sed 's/^VERDICT: *//')
    case "$r" in first*) no="not needed: nothing new to see" ;; pub*) no="no" ;; *) no="not needed at $(fmv "$f" risk) risk" ;; esac
    setrow "$f" "${r%%:*}" "${v:-$no}"
  done
  setpart "$f" "Not verified" "$notv"; setpart "$f" "Skipped or deviated" "$skipped"; setpart "$f" "Only the user can do" "$only"
  if [ -n "$spec" ]; then
    setfm "$spec" status accepted; [ -n "$(fmv "$spec" change)" ] || setfm "$spec" change "$id"
    # The story, when nothing of it is left.
    if [ -n "$s" ]; then
      left=0; for o in "$D"/specs/SP-*.md; do [ "$(fmv "$o" story)" = "$st" ] && [ "$(fmv "$o" status)" != accepted ] && left=1; done
      [ "$left" = 1 ] || setfm "$s" status accepted
    fi
  fi
  [ -f "$D/history.md" ] || cp "$here/../templates/history.md" "$D/history.md"
  printf '| %s | %s | %s | %s | %s | %s | %s |\n' "$today" "$id" "$(fmv "$f" type)" "${st:-—}" "$(line "$what")" "$version" "${published:-no}" >> "$D/history.md"
  todo=$(for o in "$D"/specs/SP-*.md; do [ -f "$o" ] || continue; case "$(fmv "$o" status)" in accepted|cancelled) ;; *) echo "$(fmv "$o" order) $(fmv "$o" id)" ;; esac; done | sort -n | awk 'NR == 1 { print $2 }')
  case "$(fmv "$f" type)" in foundation) setstate "Foundation closed" yes; setstate "Current phase" cycles ;; esac
  [ -n "$todo" ] || setstate "Current phase" "every spec accepted"
  setstate Spec "${todo:-none, every spec is accepted}"; setstate "Updated at" "$today"
  sh "$here/ledger.sh" seal "$cycle"; sh "$here/board.sh" refresh
  sh "$here/audit.sh" > "$D/record.tmp"; rc=$?; grep '^FAIL' "$D/record.tmp" >&2; rm -f "$D/record.tmp"
  echo "$id closed: commits $commits; next: ${todo:-nothing left}"
  [ $rc -eq 0 ] || die "closed, but the audit fails on the lines above: correct them before the records are committed"
  ;;
*) die "unknown command: $cmd" ;;
esac
