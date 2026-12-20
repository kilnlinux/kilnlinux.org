# Performance and test record

Measured 2026-12-20 on the production build (`npm run build`, served by `astro preview`).

## Lighthouse 12 (mobile preset, simulated slow 4G + 4× CPU throttle, headless Chromium)

| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 96 | 100 | 100 | 100 | 1.7 s | 2.6 s | 0 | 80 ms |
| `/features` | 100 | 100 | 100 | 100 | 1.4 s | 1.5 s | 0 | 0 ms |
| `/docs` | 100 | 100 | 100 | 100 | — | 1.5 s | 0.003 | 0 ms |
| `/download` | 99 | 100 | 100 | 100 | — | 1.7 s | 0 | 0 ms |

Home LCP (2.6 s) is just over the 2.5 s target. The LCP element is the hero headline, which the opening
sequence reveals; returning visitors and reduced-motion users skip the opening. Lab numbers, not field data:
INP has no field data yet.

## JavaScript (gzip -9)

| Bundle | Size | When it loads |
| --- | --- | --- |
| Home scroll script (GSAP + ScrollTrigger + page code) | 47 KB | On load |
| Other page scripts | ~1 KB | On load |
| React runtime + client | ~69 KB | When the first island scrolls into view |
| Desktop demo / Builder / Profiles / Recovery | 8.5 / 2.2 / 1.2 / 1.4 KB | When each scrolls into view |
| Three.js + Mars scene | 137 KB | Idle callback after load; never on unsupported devices |

Initial JavaScript ≈ 48 KB, under the 150 KB budget.

## Automated tests

`npm run test`: 72 tests (unit tests for the terminal parser, module resolver and TOML generator; page
loads without console errors, unique titles, every internal link, custom 404, reduced motion, WebGL-off
fallback, builder download, recovery timeline, desktop windowing and terminal, docs search, mobile menu,
motion toggle) on Chromium, Firefox and a Pixel 7 profile. 70 pass, 2 are mobile-only and skipped on desktop.

## Visual QA

Screenshots inspected at 390×844, 768×1024, 1440×900, 1920×1080 and 2560×1080, scrolling through all
seven chapters, plus every inner page at 1440×900.

## Not tested

- Real GPUs: the WebGL screenshots came from headless Chromium (Vulkan/SwiftShader). Frame rate on reference
  hardware, and the automatic quality tiers on real integrated and mobile GPUs, are unmeasured.
- Safari / WebKit: not installed in this environment. Firefox ran headless only (functional tests, not visual).
- Viewports 360, 430, 1024, 1366 were not screenshotted individually.
- Memory leaks over long sessions; WebGL context loss was not triggered.
- Screen readers (NVDA, Orca, VoiceOver) were not used; checks were automated (Lighthouse, roles in tests).
