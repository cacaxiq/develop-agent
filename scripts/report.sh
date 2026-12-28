#!/bin/sh
# Management report: status, cycles, cost and dates per spec. Writes .develop/report.md.
D=.develop
[ -d "$D/specs" ] || { echo "No specs yet." >&2; exit 1; }
touch "$D/cost.log"; mkdir -p "$D/board"; touch "$D/board/findings.txt"
{
  echo "# Delivery report"; echo; echo "Generated $(date -u +%Y-%m-%dT%H:%MZ) from the project records."; echo
  awk -F'|' '
    FILENAME ~ /cost\.log$/ { cost[$3] += $4; total += $4; agent[$2] += $4; m = ($5 == "" ? "not recorded" : $5); model[m] += $4; runs[m]++; next }
    FILENAME ~ /findings\.txt$/ { if ($2 == "open") open[$6]++; next }
    FNR == 1 { fm = 0; kind = FILENAME ~ /\/changes\// ? "c" : "s"; cur = "" }
    $0 == "---" { fm++; next }
    fm != 1 { next }
    { line = $0; i = index(line, ":"); key = substr(line, 1, i - 1); val = substr(line, i + 2); sub(/ *#.*/, "", val) }
    kind == "s" && key == "id" { cur = val; ids[++n] = val }
    kind == "s" && key == "title" { title[cur] = val }
    kind == "s" && key == "status" { status[cur] = val }
    kind == "s" && key == "order" { ord[cur] = val }
    kind == "s" && key == "estimate" { est[cur] = val }
    kind == "c" && key == "spec" { cur = val }
    kind == "c" && key == "requested" { req[cur] = val }
    kind == "c" && key == "closed" { clo[cur] = val }
    kind == "c" && key == "cycles" { g = val; gsub(/[\[\] ]/, "", g); cyc[cur] += (g == "" ? 0 : split(g, t, ",")) }
    END {
      for (i = 2; i <= n; i++) { v = ids[i]; for (j = i - 1; j >= 1 && ord[ids[j]] + 0 > ord[v] + 0; j--) ids[j + 1] = ids[j]; ids[j + 1] = v }
      for (i = 1; i <= n; i++) { s = status[ids[i]]; if (s ~ /accepted/) a++; else if (s ~ /progress/) p++; else q++ }
      printf "| Specs | Accepted | In progress | Pending | Tokens (agent runs) |\n|---|---|---|---|---|\n| %d | %d | %d | %d | %d |\n\n", n, a, p, q, total
      print "## By spec\n\n| Spec | Title | Status | Size | Cycles | Tokens | Requested | Closed | Open findings |\n|---|---|---|---|---|---|---|---|---|"
      for (i = 1; i <= n; i++) { s = ids[i]
        printf "| %s | %s | %s | %s | %d | %d | %s | %s | %d |\n", s, title[s], status[s], est[s], cyc[s], cost[s], req[s], clo[s], open[s] }
      print "\n## Tokens by agent\n\n| Agent | Tokens |\n|---|---|"
      for (g in agent) printf "| %s | %d |\n", g, agent[g]
      print "\n## Tokens by model\n\n| Model | Tokens | Runs |\n|---|---|---|"
      for (g in model) printf "| %s | %d | %d |\n", g, model[g], runs[g]
      print "\nA spec that needed more than one cycle was sent back at least once. Token figures count agent runs only."
    }' "$D/cost.log" "$D/board/findings.txt" "$D"/specs/SP-*.md $(ls "$D"/changes/*.md 2>/dev/null)
} > "$D/report.md"
echo "wrote $D/report.md"
