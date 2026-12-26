#!/bin/sh
# Exports stories, specs and tasks as CSV for project-management tools.
# Run from the project root. Writes .develop/export/:
#   work-items.csv    every field, one row per item — opens in Excel or any spreadsheet
#   azure-devops.csv  Feature > User Story > Task, for Boards > Import Work Items
#   jira.csv          Epic > Story > Sub-task, for the CSV importer
# POSIX sh and awk only.

D=.develop
[ -d "$D" ] || { echo "No .develop/ here. Run this from the project root." >&2; exit 1; }
mkdir -p "$D/export"

set --
for f in "$D"/stories/*.md "$D"/specs/SP-*.md "$D"/tasks/*.md; do [ -f "$f" ] && set -- "$@" "$f"; done
[ $# -gt 0 ] || { echo "Nothing to export yet: no stories, specs or tasks." >&2; exit 1; }

for fmt in generic azure jira; do
  case $fmt in generic) out=work-items.csv ;; azure) out=azure-devops.csv ;; jira) out=jira.csv ;; esac
  awk -v fmt="$fmt" '
    function trim(s) { sub(/^[ \t\r]+/, "", s); sub(/[ \t\r]+$/, "", s); return s }
    function q(s) { gsub(/"/, "\"\"", s); return "\"" s "\"" }
    function row(a, b, c, d, e, f, g, h, i, j, k, l, m,   n) {
      n = split("", tmp)
      printf "%s,%s,%s,%s,%s,%s,%s", q(a), q(b), q(c), q(d), q(e), q(f), q(g)
      if (cols > 7) printf ",%s", q(h); if (cols > 8) printf ",%s", q(i); if (cols > 9) printf ",%s", q(j)
      if (cols > 10) printf ",%s", q(k); if (cols > 11) printf ",%s", q(l); if (cols > 12) printf ",%s", q(m)
      printf "\r\n"
    }
    function bare(s) { gsub(/[\[\]]/, "", s); return trim(s) }
    function state(s) {
      s = tolower(s)
      if (s ~ /accepted|done/) return fmt == "azure" ? "Closed" : (fmt == "jira" ? "Done" : s)
      if (s ~ /progress|review|qa/) return fmt == "azure" ? "Active" : (fmt == "jira" ? "In Progress" : s)
      return fmt == "azure" ? "New" : (fmt == "jira" ? "To Do" : s)
    }
    function prio(p) { if (fmt != "jira") return p; return p == 1 ? "Highest" : p == 2 ? "High" : p == 4 ? "Low" : "Medium" }
    FNR == 1 {
      n++; fm = 0; sec = ""
      kind[n] = FILENAME ~ /\/stories\// ? "story" : (FILENAME ~ /\/specs\// ? "spec" : "task")
    }
    { sub(/\r$/, "") }
    FNR == 1 && $0 == "---" { fm = 1; next }
    fm == 1 && $0 == "---" { fm = 2; next }
    fm == 1 {
      i = index($0, ":")
      if (i > 1 && substr($0, 1, 1) != " ") {
        key = trim(substr($0, 1, i - 1)); val = substr($0, i + 1); sub(/[ \t]+#.*$/, "", val)
        F[n, key] = trim(val)
      }
      next
    }
    /^## / { sec = trim(substr($0, 4)); next }
    sec != "" && $0 !~ /^<!--/ && $0 !~ /-->$/ {
      line = trim($0); if (line == "" && S[n, sec] == "") next
      S[n, sec] = S[n, sec] (S[n, sec] == "" ? "" : "\n") line
    }
    function desc(i,   d) {
      d = S[i, "Goal"]; if (S[i, "Behavior"] != "") d = d (d == "" ? "" : "\n\n") S[i, "Behavior"]
      if (S[i, "Scope"] != "") d = d (d == "" ? "" : "\n\n") "Scope:\n" S[i, "Scope"]
      if (d == "") d = S[i, "What to do"]
      if (F[i, "depends_on"] != "" && bare(F[i, "depends_on"]) != "") d = d (d == "" ? "" : "\n\n") "Depends on: " bare(F[i, "depends_on"])
      return d
    }
    function ac(i) { return S[i, "Acceptance criteria"] != "" ? S[i, "Acceptance criteria"] : S[i, "Acceptance criteria covered"] }
    function emit(i, level,   t, id, parent, tags) {
      id = F[i, "id"]; t = id " " F[i, "title"]
      parent = kind[i] == "spec" ? F[i, "story"] : (kind[i] == "task" ? (F[i, "spec"] != "" ? F[i, "spec"] : F[i, "story"]) : "")
      tags = kind[i] == "spec" ? "wave-" F[i, "wave"] : ""
      if (fmt == "generic")
        row(id, kind[i], F[i, "title"], parent, F[i, "status"], F[i, "priority"], F[i, "order"], F[i, "wave"],
            bare(F[i, "depends_on"]), kind[i] == "task" ? F[i, "owner"] : bare(F[i, "owners"]), F[i, "estimate"], desc(i), ac(i))
      else if (fmt == "azure")
        row(kind[i] == "story" ? "Feature" : (kind[i] == "spec" ? "User Story" : "Task"),
            level == 1 ? t : "", level == 2 ? t : "", level == 3 ? t : "", state(F[i, "status"]), F[i, "priority"], tags, desc(i), ac(i))
      else
        row(id, parent, kind[i] == "story" ? "Epic" : (kind[i] == "spec" ? "Story" : "Sub-task"), t,
            state(F[i, "status"]), prio(F[i, "priority"]), tags, desc(i) (ac(i) != "" ? "\n\nAcceptance criteria:\n" ac(i) : ""))
    }
    function tasks_of(sp, level,   i) { for (i = 1; i <= n; i++) if (kind[i] == "task" && (F[i, "spec"] == sp || (F[i, "spec"] == "" && sp == ""))) emit(i, level) }
    END {
      if (fmt == "generic") { cols = 13; row("ID", "Type", "Title", "Parent", "Status", "Priority", "Order", "Wave", "Depends On", "Owner", "Estimate", "Description", "Acceptance Criteria") }
      else if (fmt == "azure") { cols = 9; row("Work Item Type", "Title 1", "Title 2", "Title 3", "State", "Priority", "Tags", "Description", "Acceptance Criteria") }
      else { cols = 8; row("Issue ID", "Parent ID", "Issue Type", "Summary", "Status", "Priority", "Labels", "Description") }
      # specs in delivery order
      m = 0; for (i = 1; i <= n; i++) if (kind[i] == "spec") { m++; ord[m] = i }
      for (i = 2; i <= m; i++) { v = ord[i]; for (j = i - 1; j >= 1 && F[ord[j], "order"] + 0 > F[v, "order"] + 0; j--) ord[j + 1] = ord[j]; ord[j + 1] = v }
      # specs without a story first (the foundation), each with its tasks
      for (k = 1; k <= m; k++) if (F[ord[k], "story"] == "") { emit(ord[k], 1); tasks_of(F[ord[k], "id"], 2) }
      # then each story with its specs and their tasks
      for (i = 1; i <= n; i++) if (kind[i] == "story") {
        emit(i, 1)
        for (k = 1; k <= m; k++) if (F[ord[k], "story"] == F[i, "id"]) { emit(ord[k], 2); tasks_of(F[ord[k], "id"], 3) }
      }
    }
  ' "$@" > "$D/export/$out"
  echo "wrote $D/export/$out ($(($(grep -c '' "$D/export/$out") )) lines)"
done
