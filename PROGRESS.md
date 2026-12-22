# Progress
Task: Further reduce persistent desktop text overflow; baseline d93166d.
Done: Extended reduced Home/Projects typography to all cinematic desktop heights, rather than only <=850px.
Home: Smaller name/supporting copy, compact highlights and local spacing keep both wings above the station map.
Projects: Smaller titles/body/stack labels, tighter stack wrapping and diagram-node spacing; every description and action retained.
Short windows: Added <=640px treatment for compact stack logos and Home spacing; main project body remains14px.
Preserved: Header typography, content, columns, mobile/fallback layouts, video/framing, ship/station poses/assets, flight/scroll/hyperspace and protected rendering architecture.
Verification: Native Edge tested Home and all five project selections at1024x650,1280x600,1440x768.
1024x650: Home bottom546px before map556px; all project bottoms<=603.16px (HUD limit618px).
1280x600: Home bottom500.38px before map506px; all project bottoms<=561.04px (HUD limit568px).
1440x768: Home bottom664px before map674px; all project bottoms<=678.69px (HUD limit736px).
Validation: Final sequential lint0; tests0 (50/50); production build0; typecheck0; diff check0; preview stopped before build.
Scope: CSS-only correction; no copy hidden, no nested scrolling introduced and no dependencies/controllers added.
Pending: INJ UX contributions/skills and conflicting Unified Mentor dates still require owner confirmation.
Next: Refresh preview and review; no push or deployment without owner instruction.
Delivery: fix: reduce desktop typography to prevent overflow; local commit only.
