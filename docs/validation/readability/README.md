# Desktop cinematic readability

Checkpoint: `b9ee85a`; branch: `feature/cinematic-space-redesign`.

## Change

Only application change: [desktop CSS](../../../app/globals.css). Shared layered shadows support reading copy, headings, metadata and navigation. Near-white body text uses 16–18px / 500 / 1.75; headings use weight600; metadata13px and technology labels14px. Existing font families, brand SVGs and icon filters remain intact.

Text-sized radial ellipses have explicit radii and transparent outer stops. They have no borders, panel fill, blur or fullscreen coverage. Their isolated negative stacking and `pointer-events:none` preserve station and content hit testing. Ellipses inherit the existing reveal targets’ opacity/transform, so the existing measured journey smoothly fades their contribution in either direction without another subscription or animation loop.

| Destination | Actual video moment (seconds, approximately) | Local peak opacity | Horizontal center |
|---|---:|---:|---:|
| Home | 0 | .22 | 45% |
| Toolkit | 3.4 | .32 | 46% |
| Projects | 7.6 | .36 | 47% |
| Research | 12 | .44 | 50% |
| Experience | 16.2 | .46 | 52% |
| Contact | 19.9917 | .46 | 50% |

Home retains its unobstructed docking composition. The sun moves under research copy, education and contact links, which receive stronger local support. Sun detail remains visible between text; contrast is confined to text-sized ellipses.

No initialization, readiness, canvas lifecycle, model loading, seeking, flight, station, hyperspace or responsive fallback implementation changed.

## Validation

- Final lint0; typecheck0; tests0 (45/45); production build0 (18 routes). The first build exited1 in the existing font loader while parsing a transient font response; the unchanged retry passed. No font substitution or build workaround was committed.
- Baseline: all six destinations at1024/1280/1440/1920×900, using actual decoded video frames. One baseline harness syntax error in an attempted renderer helper did not alter rendering; final capture helper was removed.
- Final screenshots: production server, original font faces verified loaded, unmodified native Edge/SwiftShader rendering. [Capture harness](../../../scripts/validate-readability.py) waits for the corresponding decoded video time.
- Paired1280 screenshots for all six destinations are retained here; the complete four-width capture set is generated locally. Production metadata records the four-width matrix and loaded font faces.
- Production interaction checks: exit0, 12 checks, no page/console errors. Station hover/drag, five cases and nested scrolling, keyboard Next/Previous, manual/reverse journey, hyperspace cleanup, 16 SVG routes, mobile375/tablet768, reduced motion and canvas-disabled fallback all pass. See [production results](production.json).
- Final full-render capture matrix: exit0, all24 decoded frames at the four requested widths, no page errors. See [frame/font metadata](after.json). Existing capped content areas still require nested scrolling, as at the checkpoint.

## Contrast sampling

The offline sampler measures representative foreground-core pixels on the first glyph's outer left contour in visible text runs against their nearby dark support. It uses the WCAG relative-luminance formula and excludes thick-stem interiors from the background measurement. The four-width sampling matrix uses an800px viewport height; visual captures use900px.

Result: exit0; 24 decoded-frame views, 276 measurable representative text runs, zero sampled failures. Normal-text minimum10.32:1 exceeds4.5:1; large-text minimum8.14:1 exceeds3:1. See the [raw samples and method](contrast.json).

| Width | Lowest representative sample |
|---|---:|
| 1024 | 12.36:1 |
| 1280 | 8.14:1 |
| 1440 | 9.53:1 |
| 1920 | 10.32:1 |

The contrast measurement uses the local text halo as the adjacent background. Local outline/halo support is described in [W3C technique G18](https://www.w3.org/WAI/WCAG22/Techniques/general/G18). These representative samples are not a full WCAG conformance audit of every letter or intermediate frame.

## Screenshots

| Destination | Before | After |
|---|---|---|
| Home | [before](before-1280-hero.png) | [after](after-1280-hero.png) |
| Toolkit | [before](before-1280-toolkit.png) | [after](after-1280-toolkit.png) |
| Projects | [before](before-1280-projects.png) | [after](after-1280-projects.png) |
| Research | [before](before-1280-research.png) | [after](after-1280-research.png) |
| Experience | [before](before-1280-experience.png) | [after](after-1280-experience.png) |
| Contact | [before](before-1280-contact.png) | [after](after-1280-contact.png) |

## Reproduction and limits

Python Playwright and Pillow are validation-only tools, installed outside the application. Set `READABILITY_OUT` outside the checkout while a development server is watching. Run the capture script with `before` or `after`; set `PORTFOLIO_PATH=/?ship=on` for production, `PORTFOLIO_URL` for a different host and `BROWSER_EXE` for a different Chromium executable. Defaults use local Edge and port3001.

[Contrast sampling](../../../scripts/validate-readability-contrast.py) samples decoded-frame screenshots offline, rather than analyzing pixels in the application. Local outline/halo measurements do not certify every antialiased edge, every intermediate travel frame, every display or hardware GPU performance. Mobile, tablet, reduced-motion and canvas-disabled views remain outside the new CSS selector.
