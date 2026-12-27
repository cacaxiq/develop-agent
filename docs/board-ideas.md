# Board ideas

**Done on 2026-12-27.** The mine was redesigned as a 3D scene with Three.js; its source and limits are in [board/src](../board/src/README.md). The direction below is kept as the brief it answered.

## Direction from the owner

- The current scene is liked as an idea and found too simple. It needs a more modern look, better illustration and richer interaction. 3D is welcome.
- It should make people outside development want to look, and be good enough to present the project on GitHub and in videos.
- Keep what already works: selecting a miner, a gem or a spec and seeing what was done, by whom, with which skill and at what cost.

## Each role looks like its job

Everyone keeps the **same helmet**, so they read as one crew. Clothes, posture and place tell them apart:

| Role | Character |
|---|---|
| `po`, `architect` | the bosses, outside the mine: one with the plan, one with the drawings |
| `infra` (Foundation) | site manager or foreman, preparing the ground |
| `dev-*` (Build) | the miners, each with the tool of the skill in use |
| `reviewer` (Check) | inspector |
| `security` (Check) | auditor |
| `qa` (Check) | head of quality |
| `deploy` | the truck driver outside, who loads the gems and delivers them |

## Decided

- Three.js for the scene and Motion for transitions, bundled into one page of under 2 MB that opens from a file with no network.
- One board for both uses, with a `#demo` mode and a short video for presentation.
- Reduced motion, keyboard use and a 2D version without WebGL were kept.
