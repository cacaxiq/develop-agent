# Board ideas

Parked on purpose: the redesign of the mine is its own piece of work. Read this before starting it.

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

## To decide when the work starts

- Technique: Three.js for real 3D, Rive or Lottie for lighter animation, or a better SVG. The board must stay one local page that works from a file with no server, which limits external assets.
- Whether a separate, richer version for presentation makes more sense than one board for both uses.
- Reduced motion, keyboard use and readable labels must survive the redesign.
