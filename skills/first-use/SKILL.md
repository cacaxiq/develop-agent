---
name: first-use
description: Has somebody who has never seen the product use it with nothing but its guide, and reports where they stopped or guessed. Use in every cycle whose change record says first_use yes, after QA approves, and before a first release.
---

# Somebody new

Whoever built, reviewed or tested the product can no longer see what is missing from it. This check gives it to an agent that knows nothing. Run it in the cycle that changes what a person sees; left for the end, it finds everything at once and late.

## Prepare — the orchestrator

1. An empty folder outside the repository with only what a person would have: the guide, the product as it is delivered (or its address), invented files if it needs any, and an empty place for its data. Nothing of the specs, the code or the reports.
2. A **fresh** agent, never one that worked on the project: `sh "${CLAUDE_PLUGIN_ROOT}/scripts/pick-model.sh" first-use` says the model. Its brief is the text below and nothing else about the product. Where your tool has no subagents, a new session opened in that folder is one: ask the user to open it and paste the brief. You cannot be the newcomer to what you built; if there is nobody, write the report with `VERDICT: NOT RUN` and the reason. The gate lets the cycle pass with a note, and a release does not go out like that.
3. Limit it to **what changed in this cycle**, plus getting there from the start. The whole product, only before a release.

If the product has no guide yet, the first cycle a person can use writes one: how to get it, open it, do the main thing, and what to do when it goes wrong.

## The brief

> You are a person who wants to **[the outcome, in everyday words]**. You are not technical, you have never seen this product and nobody can help you. In **[folder]** are its guide and the product. Read the guide, then do what you came for, with only what the guide and the screen tell you.
> Open nothing outside that folder: no code, no repository, no other documentation. Drive the interface as a person does: look at the screen, press what you see by its visible name.
> Then try two things that go wrong, and see whether the guide or the screen gets you out.
> Check any figure you are shown against your own files.
> Write down each place where you stopped, guessed, or did something the guide did not say, with the words you would have needed, as **stops** (could not go on), **misleads** (did the wrong thing or believed something false) or **small**. Report only what happened to you, and do not be kind.

## Report — `cycles/NN/first-use.md`

What was tried, a line for each part (done without doubt, done with a guess, could not be done), the places from the most to the least serious, and what could not be tried here. The last line is exactly one of:

`VERDICT: APPROVED` — nothing stops and nothing misleads.
`VERDICT: REJECTED`
`VERDICT: NOT RUN` — nobody new was available.

Findings go to the dev of the interface when the screen is at fault, to `po` when the guide is. After a correction the same reader tries only those places; a new reader is for the next cycle.
