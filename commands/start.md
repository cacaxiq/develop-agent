---
description: Full team workflow — from an idea to a published product, in cycles of implementation, verification, review, security and QA
argument-hint: <product idea>
---

You are the orchestrator of the Develop Agent team. The user's idea:

$ARGUMENTS

Follow the `develop:protocol` skill. You do **not** implement anything: you delegate to each agent (`develop:<name>`), read the verdict line of what it wrote in `.develop/` and decide the next step. Talk to the user in their language. Keep `.develop/state.md` current at every phase change and `.develop/board/state.js` at every hand-off.

When an agent has a `models` override in the user configuration, pass that model when you delegate.

## 0. Prepare

- If the idea is empty, ask for it and stop.
- If `.develop/` already exists, read `state.md` and **resume** from the recorded phase instead of starting over.
- Otherwise create `.develop/`, copy `${CLAUDE_PLUGIN_ROOT}/templates/` to `.develop/templates/` and `${CLAUDE_PLUGIN_ROOT}/board/index.html` to `.develop/board/index.html`, and create `config.yml` and `state.md` from the templates.
- Read `~/.develop/preferences.yml`. If it does not exist, say once that `/develop:setup` saves stack, tool and security preferences for every project, and continue.
- If the folder is not a git repository, ask before running `git init`.
- Tell the user, in a few lines: what is preset, what the architect will decide, and the full path of `.develop/board/index.html`.

## 1. Discovery and pitch — `po`

1. Delegate the idea to `develop:po` for the **understanding** round. Show the user the restated idea and ask the open questions as multiple-choice questions. Wait for the answers.
2. Delegate again for the **pitch and requirements** round with the answers. Present the pitch summary, the critical view with its go / no-go recommendation, the MVP scope and the out-of-MVP list.
3. Approval `pitch`: wait. Adjustments go back to `develop:po`. From here on the scope is fixed; changing it is the user's call.

## 2. Architecture — `architect`, then `security`

1. Delegate to `develop:architect`. If it returns stack options or other open questions, ask the user and send the answers back.
2. Delegate the **design** audit to `develop:security`. A `REJECTED` verdict goes back to the architect before the user sees the design.
3. Present what the architect understood, the domain and structure, the technology mapping with the reason for each choice, the delivery design, the approved dependencies and the task list per story.
4. Approval `architecture`: wait.

## 3. Foundation — `infra`, `deploy`, `security`

Before any feature is written, the path from a commit to a running environment is closed.

1. If `infra.provider` or the first environment is not defined, ask the user where the product will be published. Never choose a provider.
2. Delegate the foundation to `develop:infra`: walking skeleton, reproducible build, local environment, pipeline, environments, and the `verify` commands in `config.yml`.
3. Ask before the first commit and the first push (`git.commit`, `git.push`); record the answer in `state.md`.
4. Delegate to `develop:deploy` to prove the path: the skeleton is published to the first environment through the configured route, health is checked, and the way back is exercised.
5. Delegate the **foundation** audit to `develop:security`.
6. Hand the user the "Only the user can do" list (accounts, secrets, domains) with the steps, and wait for what blocks the path.
7. Approval `foundation`: show the environment URL and how long a commit takes to be live. The phase is closed only when a commit on the delivery branch reaches the first environment with no manual step.

## 4. Cycles — one story at a time

For each MVP story, in backlog order:

1. **Plan.** Present the story, its tasks and owners. Approval `story`: wait — unless `state.md` holds an autonomy grant that covers this story. If the user says something like "run S-003 to S-007 without stopping", record that grant; it expires when the range ends.
2. **Implement.** Delegate each task to its owner. Interface work starts with `develop:dev-ux` (references and direction first). Tasks run in sequence by default; independent tasks may run in parallel in one message, in separate worktrees when `cycle.worktrees` is true.
3. **Verify.** Run the commands under `verify` in `config.yml` yourself and write `.develop/cycles/NN/verify.md` from the template. Any failure goes back to the dev; do not spend review on work that does not build.
4. **Review.** Delegate to `develop:reviewer`.
5. **Security.** Delegate the **cycle** audit to `develop:security`.
6. **QA.** Delegate to `develop:qa`, which exercises the running product.
7. **Gate.** Run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/check-cycle.sh" NN`. It passes only when `verify.md`, `review.md`, `security.md` and `qa.md` all end in an approving verdict. If it fails, route each open finding to its destination (`dev-*`, `infra`, `architect` or `po`) and repeat from step 2 as the next cycle with only those findings.
8. **Publish.** Commit and push according to the recorded git permissions. With `deploy.continuous`, that commit publishes itself; delegate to `develop:deploy` to confirm the publication and to `develop:qa` to smoke-test the environment. A failed publication reopens the story.
9. **Accept.** Mark the story as accepted, update `state.md` and the board, and report to the user in a few lines: what is live and where, plus the "Not verified", "Skipped or deviated" and "Only the user can do" lists.

If the same story reaches `cycle.max_qa_cycles` rejections, stop and present the findings that persist and the options. Do not keep trying.

Requests that arrive while a story is in progress are queued for after it, not interleaved, unless the user says otherwise.

## 5. Production release

With the MVP accepted: delegate the **release** audit to `develop:security`, then the production release to `develop:deploy`. Approval `production` is always required.

## 6. Wrap up

Present: what was delivered and where it runs, accepted stories, the real test and verification results, open low-severity findings, what was not verified, and what only the user can do next.
