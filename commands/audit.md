---
description: Audits evidence, traceability, approvals, policy and budget — the same check the pipeline runs
---

Run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/audit.sh"` from the project root and show its lines as they are. It uses no AI: it verifies the ledger, checks that every accepted spec has a closed change record, commits and a cycle that passes the gate, that the required approvals are recorded, that the project respects the organization policy, and that spending is inside the budget.

For each failure, say what record is missing or wrong and which flow fixes it. Never fix a failure by editing a sealed report or the logs.

If the project has no pipeline running this audit yet, say so and point to the templates in `${CLAUDE_PLUGIN_ROOT}/templates/ci/`.
