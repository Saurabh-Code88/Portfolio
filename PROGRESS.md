# Progress
Task: Replace station and flying ship with the supplied shared stealth model; no redesign or deployment.
Done: Shared GLTF loading, transform-only clones, centered 2-unit normalization, measured hull/nozzles, cyan plasma, damped thrust, subtle pitch and soft rim.
Preserved: Content, layout, backgrounds, navigation timing, paths, orbit/parking, rotation controls, adaptive quality and fallbacks.
Files: [ShipModel](components/ship/ShipModel.tsx), [shared loader](components/ship/useStealthModel.ts), [StationModel](components/station/StationModel.tsx), [scene](components/space/SpaceBackgroundCanvas.tsx).
Files: [model helpers](lib/stealthModel.ts), [tests](lib/stealthModel.test.mts), [flight](lib/cinematicFlight.ts), [ship configuration](lib/ship.config.ts), [scripts](package.json), [asset](public/models/stealth-web.glb).
Checks: Lint, typecheck, 52 tests and production build pass; desktop model loading and all destination arrivals checked without console errors.
Return: Actual trigger verified departing/hyperspace/preparing/approach/idle, ending #hero without errors.
Accessibility: Real 375px headless check has no overflow, canvas or console errors; reduced-motion fallback retains content and disables canvas.
Visuals: Desktop baseline/updated screenshots compared; mobile updated screenshot checked. Valid mobile baseline comparison remains outstanding.
Lighthouse: Homepage performance 27 (fails >=90); project routes 97/98. Accessibility, best practices and SEO 100 on all three routes.
Performance: One cached model, shared geometry/materials/textures; source payload 4.85 MB versus old assets totaling 2.97 MB. No FPS/GPU-memory improvement claimed.
Limits: No baseline performance audit or prolonged real-GPU leak profiling; one DOM removeChild error observed during sequential debug-preview navigation needs follow-up.
Next: Fresh session for baseline performance profiling, debug-preview teardown and real-device visual/GPU review before approval/deployment.
Decisions: Keep supplied materials, existing paths/durations and original assets for rollback; no new dependencies or unrelated edits.
Constants to tune after review: normalized length 2, existing station diameter 4.6, rear sampling 4%, pitch 0.045 rad, rim floor 0.35.
