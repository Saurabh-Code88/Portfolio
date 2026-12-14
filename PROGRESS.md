# Progress
Branch: feature/cinematic-space-redesign; targeted central Home hub correction; baseline fa10301.
Reference: Owner annotated side/top views identify the recessed circular hub, not the upper hull or antennas.
Done: Home dockingHub=[0,-0.10,0.35] in centered/normalized station coordinates, transformed by the fitted station pose.
Done: Upright ship stern aligned over hub X/Z, with0.032*fit-multiplier vertical air gap; no upper-envelope docking target.
Preserved: Original fit search, ship/station scales, station framing, camera, lighting and Home introduction copy.
Idle: Ship remains vertical with no axial idle spin; station journey yaw0.05rad/s ->0 so the offset hub stays beneath it.
Drag: Previous framing-ship Y reference retained separately for existing viewport/drag fitting; manual station drag remains available.
References: Existing shared Home composition automatically supplies departure and Return to Station endpoints.
CSS: Desktop introduction overflow visible/max-height none; nav identity min-width0/wrapping, actions do not shrink.
Regression: Configured hub transform, centered stern and positive air gap, static idle, fit/drag and shared endpoint tests pass.
Validation: lint0, typecheck0, test0(46/46), single production build0; diff check0.
Protected: No other ship destination poses, initialization/readiness/loading/canvas/GLB, scroll controller or fallback changes.
Browser: No automated captures. Hub coordinates are visual calibration from the supplied views, not a concave-mesh collision certificate.
Next: Owner verifies hub depth, antenna/surrounding-structure clearance, introduction/nav overflow, departure and return.
Delivery: fix: align ship to central home docking hub; no push, merge or deployment.
