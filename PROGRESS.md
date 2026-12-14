# Progress
Branch: feature/cinematic-space-redesign; minimal reveal timing refinement; baseline c97ac69.
Done: Only lib/journeyMotion.ts, its existing regression test and this handoff changed.
Timing: Outgoing holds0-10%, fades10-32%; clear flight32-62%; incoming fades62-90%, holds90-100%.
Constants: CHAPTER_DEPARTURE_START=.10, END=.32; CHAPTER_ARRIVAL_START=.62, END=.90.
Behavior: Position-only smooth curves remain reversible; horizontal compensation and12px vertical limit unchanged.
Preserved: Existing content/veil opacity synchronization and hidden-content visibility/inert gating; controllers untouched.
Preserved: Session02.3 compact chapters and full reading route; mobile/tablet/reduced-motion behavior unchanged.
Protected: No ship, video, scrolling, layout, rendering, readiness, initialization or asset changes.
Validation: lint0, typecheck0, test0(46/46), one production build0; diff check0.
Regression: Full-visibility holds, fade midpoints, clear interval, monotonic fades, no overlap, stationarity and reverse traversal.
Browser: Not run, as requested; no automated captures or visual-rendering claim.
Next: Owner visual verification of manual scrolling; tune the four thresholds only after review.
Delivery: fix: refine chapter reveal timing; no push, merge or deployment.
