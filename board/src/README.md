# The mine

Open ../index.html directly. For sample data copy ../sample/state.js to ../state.js. Append #demo to the local URL and reload to replay a fictional 60-second project. Demo data stays in memory. The normal view reads window.DEVELOP_STATE every three seconds while visible. Use Tab and Enter to inspect a miner, a vault gem or a spec. Escape returns to the overview. On narrow screens swipe across the mine.

## Build and verification

From board/src with Node 22 and npm, run npm ci and npm run build. The build writes ../index.html. No network or build tools are needed to view it. The template retains the existing details, Preferences and SVG fallback. main.js supplies the demo. miner.js builds the scene, camera, tool models, state transitions and controls. The vault displays the last eight accepted gems. Its count and the spec list include all of them.

For browser tests install Edge, then run npm test, node verify.mjs, node demo-test.mjs and node rail-test.mjs (the bar of specs; BOARD_BROWSER may name another Chromium). The first test expects the sample beside the built HTML. The second uses a temporary copy to verify polling with 7 and 13 agents, keyboard focus, a short animation-frame measurement and the no-WebGL fallback. The last runs the full demo. Screenshots are in shots/. The cover is shots/Overview.png copied to ../../docs/board.png.

On Windows with Edge, Chrome, FFmpeg and npm dependencies installed, run ./movie.ps1 in PowerShell. It samples the actual scene at 24 fps with the deterministic ?preview#demo clock. HyperFrames renders film.html with the captured track and timed captions into ../../docs/mine.mp4. The video is silent.

## Credits and limits

Original procedural robot, tools, gem and truck geometry, LED faces, shadows and light sprites. The quarry, terraces and vault are a single background plate generated with OpenAI ImageGen for this project from the selected concept, encoded as WebP. The camera pans and scales the plate behind the 3D objects. There is no free orbit. System fonts only. Three.js and Motion are MIT licensed. Their notices and those of bundled dependencies are embedded in the HTML. HyperFrames and GSAP are video build tools only. No third-party character models, music or game assets.

Tested in desktop Edge on Windows using file URLs, offline mode, light and dark themes, reduced motion and a simulated 390 px viewport. No physical phone, Safari, Firefox, thermal or sustained low-end GPU testing. A short frame measurement is not a hardware guarantee.
