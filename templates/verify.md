# Verify — cycle NN

Deterministic checks run by the orchestrator before review. A failing step sends the work back to the dev; the checkers only see work that passes.

| Step | Command | Exit code | Summary |
|---|---|---|---|
| build | | | |
| lint | | | |
| typecheck | | | |
| tests | | | |
| secret scan | | | |
<!-- one row for each entry of `targets` in config.yml, with the run that proves it:
| target: windows | <run or command> | passed | |
-->

VERDICT: PASSED | FAILED
