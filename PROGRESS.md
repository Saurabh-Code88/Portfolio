# Progress
Branch: feature/cinematic-space-redesign; Session02A.3 cinematic hyperspace recall; baseline6a0bcfb.
Home: Existing docking coordinates/scales/orientation unchanged; reverted central-hub correction was not restored.
Sequence: Existing departing/hyperspace/preparing/approach phases now mean recall/rush/cut/vertical arrival, with final20% reserved for settling.
Timing: Recall1200ms, rush1500ms, existing preparation250-2200ms readiness gate unchanged, arrival/settle2300ms.
Recall: Centered ship,1.2*max(current,Home) scale, gradual upright alignment and analytical acceleration to12rad/s local-axis rotation.
Rush: Existing canvas raised above existing flat veil; aperture/halo removed; same44 radial streaks longer and faster.
Exhaust/lights: Existing enginePower peaks2.2 then returns0.55; existing rear point/key/fill/rim lights reused and restored.
Arrival: Existing station receives temporary2.4-unit downward offset easing to zero; ship follows a straight vertical path to exact Home.
Settle: Rotation brakes to whole turns, normal lighting/exhaust restored, Home introduction revealed only on completion; temporary CSS effects cleaned.
Control: Existing phase clock, Skip, interruption/cancellation, repeated-return guards and reset event retained; no new animation owner.
Protected: No Home staging, loading/readiness, mode/canvas/Suspense/GLB, WebGL/DPR/fallback, native scroll, video or normal chapter-transition changes.
Validation: lint0, typecheck0, test0(47/47), single production build0; diff check0.
Regression: Center/enlargement, longitudinal spin, monotonic braking/station rise, settled effects, exact Home endpoint, readiness timeout and cancellation.
Limits: No browser captures/visual claim; existing readiness stalls may extend the concealed cut. Owner verifies rhythm, lighting/exhaust and arrival.
Delivery: feat: redesign cinematic hyperspace recall; no push, merge or deployment.
