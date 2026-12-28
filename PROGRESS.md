# Progress
Task: Correct the upgrade to ONE persistent spacecraft fulfilling both former station and flying roles.
Done: Removed the separate station render root; the existing FlightShip controller owns the sole model across home, travel, orbit, parking, hyperspace and return.
Home: Rotation-safe single-craft framing replaces paired-model composition; former station slow yaw and pointer controls now belong to this craft.
Motion: Existing destination anchors, path controls, timings and triggers retained; return scale no longer compensates for a second docked ship.
Quality: Moved the existing adaptive FPS policy into a model-free hook, preserving DPR recovery/reduction and hardware/accessibility fallbacks.
Files: [scene](components/space/SpaceBackgroundCanvas.tsx), [quality hook](components/ship/useSpacecraftQuality.ts), [home framing](lib/spacecraftHome.ts), [state readout](lib/spacecraftMotion.ts).
Files: [staging](lib/shipStaging.ts), [return](lib/stationReturn.ts), [home tests](lib/spacecraftHome.test.mts), [return tests](lib/chapterJourney.test.mts), [idle tests](lib/cinematicJourney.test.mts), [scripts](package.json).
Checks: Lint, typecheck, all 56 tests and production build pass. A conflicting same-worktree dev server was stopped before final build.
Browser: Scene inspection found exactly one root and one spacecraft mesh; BOTH UUIDs remained unchanged through every destination and departing/hyperspace/preparing/approach/idle return.
Browser: Returned to the exact home position and scale; manual forward/reverse scroll and tablet orbit also retained one mesh and identical UUIDs, without console errors.
Accessibility: Actual 375px check has no overflow or canvas; reduced motion disables canvas and retains semantic content. No browser console errors.
Visuals: New desktop home/return and mobile screenshots saved for review; content, layout, typography, backgrounds, HUD, APIs and MCP untouched.
Lighthouse: Homepage performance 44 (preceding two-instance run 27), still below required 90; project routes 99/100. Accessibility, best practices and SEO 100 on all three routes.
Limits: No prolonged real-device GPU leak/FPS profiling; prior sequential debug-preview teardown issue is outside this correction.
Next: Review this single-craft correction before any deployment; profile the homepage background/video separately if performance gate remains below target.
Decisions: One transform owner and no duplicate model or keyed model swaps; quality hook and state readout do not introduce another motion clock. No new dependencies.
Constants: Home desktop artwork column 35%-65%, tablet 55%-97%; previous yaw rate 0.05 rad/s, existing camera FOV/depth and route durations retained.
