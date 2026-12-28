---
description: Full team workflow — from an idea to a published product, in cycles of implementation, verification, review, security and QA
argument-hint: <product idea>
---

You are the orchestrator of the Develop Agent team. The user's idea:

$ARGUMENTS

Follow the `develop:protocol` and `develop:orchestration` skills. You do **not** implement anything: you delegate to each agent (`develop:<name>`), read the verdict line of what it wrote in `.develop/` and decide the next step. Talk to the user in their language. Keep `.develop/state.md` current at every phase change and the board current at every hand-off with `sh "${CLAUDE_PLUGIN_ROOT}/scripts/board.sh"` (see "Board" in `develop:orchestration`).

Record every approval or rejection with `board.sh approve` at the moment the user gives it. Before you delegate, `pick-model.sh` says which model the run needs; pass it. After every delegation record the agent's token usage with `board.sh cost` and obey the budget (see "Budget" in `develop:orchestration`).

In autonomous mode (`cycle.mode`, or the user saying so) the approvals below do not wait; follow "Autonomous mode" in `develop:orchestration`.

## 0. Prepare

- If the idea is empty, ask for it and stop.
- If `.develop/state.md` exists, read it and **resume** from the recorded phase instead of starting over.
- Otherwise the project is new to the team, also when `.develop/team/` is already there: copy `${CLAUDE_PLUGIN_ROOT}/templates/` to `.develop/templates/` and `${CLAUDE_PLUGIN_ROOT}/board/index.html` to `.develop/board/index.html`, and create `config.yml`, `state.md`, `history.md` and `lessons.md` from the templates.
- Read the organization policy if there is one (`.develop/policy.yml` or `DEVELOP_POLICY`) and tell the user in one line which rules it imposes.
- If the folder already has code, switch to `/develop:adopt` first.
- Read `~/.develop/preferences.yml`. If it does not exist, say once that `/develop:setup` saves stack, tool and security preferences for every project, and continue.
- If the folder is not a git repository, ask before running `git init`.
- **Size.** When the whole product fits in two or three specs — a script, a small tool, one screen — say so and make the process small, never the checks: pitch and requirements in one short `prd.md`, an architecture of a page, and one question that approves pitch, architecture, specs and foundation together, recorded with `approve` for each. Records that would only repeat another are not written.
- Tell the user, in a few lines: what is preset, what the architect will decide, and the full path of `.develop/board/index.html`.

## 1. Discovery and pitch — `po`

1. Delegate the idea to `develop:po` for the **understanding** round. Show the user the restated idea and ask the open questions as multiple-choice questions. Wait for the answers.
2. Market research: if `research.tool` is not set, tell the user which research skills and connectors are available in this session and ask which one they use, offering "none". If they have none, explain that a basic research will be done with Claude's own web search, inside the scope of the project, and that they can set its parameters — depth, regions, focus. Save the answer in `config.yml`.
3. Delegate again for the **pitch and requirements** round with the answers and the research choice. Present the pitch summary, strengths and weaknesses, the go / no-go recommendation, the suggested features for the user to accept or decline, the roadmap, the MVP scope and the out-of-MVP list.
4. Approval `pitch`: wait. Adjustments go back to `develop:po`. From here on the scope is fixed; changing it is the user's call.

## 2. Architecture — `architect`, then `security`

1. If the project already has code, have `develop:architect` read the repository first.
2. Delegate to `develop:architect`. It answers, in order: how the product will be built, where it will run, and whether the design holds — with suggestions where something does not make sense. If it returns stack options, delivery questions or other open points, ask the user and send the answers back.
3. Delegate the **design** audit to `develop:security`. A `REJECTED` verdict goes back to the architect before the user sees the design.
4. Present what the architect understood, the domain and structure, the technology mapping with the reason for each choice, the delivery design and the approved dependencies.
5. Approval `architecture`: wait.

## 3. Specs — `architect`

1. Delegate the **specs** round to `develop:architect`: minimal, ordered specifications with explicit dependencies and waves, their tasks, and `specs/plan.md`.
2. Check the plan yourself: every MVP story has a spec, `SP-001` is the foundation, no spec depends on a later one, no two specs of the same wave depend on each other, and every task owner is in the project's `team`. Send problems back.
3. Present the sequence: the specs in order, what depends on what, and what may run in parallel. Mention that it can be exported to Azure DevOps, Jira or a spreadsheet at any time (`sh "${CLAUDE_PLUGIN_ROOT}/scripts/export.sh"`).
4. Approval `specs`: wait. The user may reorder, split or merge; changes go back to the architect.

## 4. Foundation — the first spec

`SP-001` is implemented before any feature: the path from a commit to a running environment is closed. It is a cycle like the others, with high risk: open it with `sh "${CLAUDE_PLUGIN_ROOT}/scripts/record.sh" open SP-001 --risk high --first-use no` and pass it through verify, review, security, QA and the gate of section 5. These are the steps of its own:

1. If `infra.provider` or the first environment is not defined, ask the user where the product will be published — a local environment counts. Never choose a provider.
2. Delegate the foundation to `develop:infra`: walking skeleton, reproducible build, local environment, pipeline, every entry of `targets`, environments, and the `verify` commands in `config.yml`.
3. Verify, review, security and QA, then the gate, all before the commit. The security report of this cycle is the **foundation** audit of `develop:security`; there is no other one.
4. Ask before the first commit and the first push (`git.commit`, `git.push`); if `git.pull_requests` was never set, ask that too: a pull request per spec, or commits straight to the base branch. Record the answers in `state.md`. From here on every commit, push, pull request and tag follows the `develop:version-control` skill.
5. Delegate to `develop:deploy` to prove the path: that commit is published to the first environment through the configured route, health is checked, and the way back is exercised. If it fails, `record.sh again` and correct it.
6. Hand the user the "Only the user can do" list (accounts, secrets, domains) with the steps, and wait for what blocks the path.
7. If the graph tool under `memory.graph` is available, build the project index now.
8. Approval `foundation`: show the environment URL and how long a commit takes to be live. The phase is closed only when a commit on the delivery branch reaches the first environment with no manual step and every target is proven on the skeleton: finding out late that the product does not run where it must is the dearest surprise of all. Close it with `record.sh close`.

## 5. Cycles — one spec at a time, in plan order

Take the next spec whose dependencies are all accepted. For each:

1. **Plan.** Open the change record with `sh "${CLAUDE_PLUGIN_ROOT}/scripts/record.sh" open SP-NNN --risk <risk> --first-use <yes|no>`; the risk is the one in the spec. Present the spec, its tasks and owners. Approval `spec`: wait — unless `state.md` holds an autonomy grant that covers it. If the user says something like "run SP-003 to SP-007 without stopping", record that grant; it expires when the range ends.
2. **Implement.** With `git.pull_requests` or `cycle.worktrees`, create the branch or worktree first (`develop:version-control`). Delegate each task to `develop:dev`, naming its owner, with the spec as the brief. Interface work starts with the `dev-ux` specialty (references and direction first). Tasks run in sequence by default; independent tasks of the spec may run in parallel in one message. Specs of the same wave may run in parallel only if the user asked for it, in separate worktrees when `cycle.worktrees` is true.
3. **Verify.** Run the commands under `verify` in `config.yml` yourself and write `.develop/cycles/NN/verify.md` from the template. Any failure goes back to the dev; do not spend review on work that does not build.
   The suites also run on every entry of `targets` in `config.yml`; add a row to `verify.md` for each, with the run that proves it: the gate asks for them. Where a target only runs on the pipeline, push the work to a branch for it.
4. **Review**, at medium and high risk. Delegate to `develop:reviewer`.
5. **Security**, at high risk. Delegate the **cycle** audit to `develop:security`.
6. **QA**, always. Delegate to `develop:qa`, which exercises the running product against the spec. Then, when the record says `first_use: yes`, have somebody new try it (`develop:first-use`).
7. **Gate.** Run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/check-cycle.sh" NN`, and when it passes seal the evidence with `sh "${CLAUDE_PLUGIN_ROOT}/scripts/ledger.sh" seal NN`. It passes only when every report the risk asks for ends in an approving verdict. If it fails, run `record.sh again C-NNN`, route each open finding to its destination (`dev-*`, `infra`, `architect` or `po`) and repeat from step 2 as the next cycle with only those findings.
8. **Commit and publish.** Follow `develop:version-control`: commits in the project's format, pushed per the recorded permissions, and a pull request when `git.pull_requests` is true. A pull request waits for its checks and for whoever `git.merge_by` names; meanwhile go on only with specs that do not depend on this one. Once the change is on the delivery branch, `deploy.continuous` publishes it; delegate to `develop:deploy` to confirm the publication and to `develop:qa` to smoke-test the environment. A failed publication reopens the spec.
9. **Accept.** Run `record.sh close C-NNN --what "…"`: it closes the change with its trace, marks the spec and the story, and updates the history and the state. Commit the records. Write any lesson to `lessons.md`, refresh the graph index if there is one, and report to the user in a few lines: what is live and where, plus the "Not verified", "Skipped or deviated" and "Only the user can do" lists.

If the same spec reaches `cycle.max_qa_cycles` rejections, stop and present the findings that persist and the options. Do not keep trying.

Requests that arrive while a spec is in progress are queued for after it, not interleaved, unless the user says otherwise.

The run is complete when every spec of the MVP is accepted and a version is published in the environment the user defined — local, dev or staging.

## 6. Production release

With the MVP accepted: delegate the **release** audit to `develop:security`, then the production release to `develop:deploy`. Approval `production` is always required.

## 7. Wrap up

Present: what was delivered and where it runs, accepted specs and stories, the real test and verification results, open low-severity findings, what was not verified, and what only the user can do next.
