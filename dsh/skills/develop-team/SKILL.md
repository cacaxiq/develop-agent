---
name: develop-team
description: Run a project with the Develop Agent team (PO, architect, devs, reviewer, security, QA, infra, deploy), from an idea to a published change, with every step recorded in .develop/. Use when the user wants to start, continue, adopt or check a product or feature with the team.
---

# Develop Agent team

The team lives inside each project, in `.develop/team/`, with `AGENTS.md` as its entry point.

1. If the project has no `.develop/team/` directory, install it. This skill's directory is `dsh/skills/develop-team` inside the package, so the installer is three levels up:

   ```sh
   sh "<this skill's directory>/../../../scripts/install.sh" agents-md "<project root>"
   ```

   It writes `.develop/team/` and a block in `AGENTS.md`, and touches nothing else. Run it again to update after the plugin is updated.

2. Read `.develop/state.md` if it exists, then follow `.develop/team/skills/team/SKILL.md`. It routes what the user says to the right procedure.

3. Roles are in `.develop/team/agents/`. Start one subagent per role where delegation is available; otherwise take one role at a time. Review, security and QA start from the files and the running product, never from memory of writing the code.

4. `model_tier` in a role maps to a real model under `models.tiers` in `.develop/config.yml`; map the tiers to the models this profile has.
