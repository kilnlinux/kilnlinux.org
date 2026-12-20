<p align="center">
  <a href="https://www.kilnlinux.org">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/branding/kiln-wordmark.svg">
      <img src="public/branding/kiln-wordmark-mono.svg" alt="Kiln Linux" width="360">
    </picture>
  </a>
</p>

<p align="center">
  The website for <strong>Kiln Linux</strong>, a lightweight, modular Arch-based distribution in development for 2027.
  <br>
  <a href="https://www.kilnlinux.org">kilnlinux.org</a> ·
  <a href="https://github.com/kilnlinux">GitHub</a> ·
  <a href="ASSET_CREDITS.md">Credits</a>
</p>

<p align="center">
  <img src="public/og.jpg" alt="The Kiln Linux wordmark over a Curiosity rover photograph of Gale Crater on Mars" width="800">
</p>

## What's here

A static Astro site that walks you across the surface of Mars while it explains the OS.

- **Real-time Mars.** A Three.js scene with procedural terrain, instanced rocks, drifting dust and a sky shader
  that turns blue around the sun at dusk, as Martian sunsets do. Slower devices get a NASA Curiosity photograph
  instead.
- **Seven scroll chapters.** The camera travels forward, the OS splits into rock strata, and the landscape
  shrinks into a desktop wallpaper.
- **A desktop you can use.** A KDE Plasma–style demo in React: windows you can drag, resize, minimise and
  maximise, a launcher, quick settings, themes, wallpapers and a terminal that runs a fixed set of fake
  commands. Nothing you type is executed.
- **Build Your Kiln.** Pick a preset and modules, see dependencies explained, and download an example
  `kiln.toml`.
- **Docs, download and about pages.** Twelve searchable docs written in Markdown, each marked *Verified* or
  *Proposed*. The download page reads from one JSON file and stays an honest "not yet" until a real ISO exists.

No analytics, no trackers, no third-party requests.

## Quick start

You need Node.js 22.23 or newer.

```sh
npm install
npm run dev          # http://localhost:4321
```

| Command           | What it does                                           |
| ----------------- | ------------------------------------------------------ |
| `npm run dev`     | Dev server with hot reload                             |
| `npm run build`   | Static build into `dist/`                              |
| `npm run preview` | Serve the build locally                                |
| `npm run check`   | Astro and TypeScript diagnostics                       |
| `npm run lint`    | ESLint and Prettier check                              |
| `npm run format`  | Apply Prettier                                         |
| `npm run test`    | Playwright on Chromium, Firefox and a phone profile    |

Before the first test run: `npx playwright install chromium firefox`.

Handy URL switches: `?quality=high|medium|low` forces a 3D quality tier, `?webgl=0` shows the photo fallback.

## Updating the site

Most changes are data edits. No component holds release information.

| To change                                  | Edit                                       |
| ------------------------------------------ | ------------------------------------------ |
| Name, status, community links              | `src/config/site.ts` (empty links stay hidden) |
| Releases, checksums, mirrors, requirements | `src/data/release.json`                    |
| Benchmarks (real, reproducible runs only)  | `src/data/benchmarks.json`                 |
| Modules, presets, performance profiles     | `src/data/modules.ts`                      |
| Documentation                              | `src/content/docs/*.md`                    |

**Publishing a release:** fill in `current` in `release.json` (version, date, ISO URL, size, SHA-256,
signature URL, notes), move the old release into `previous`, and add mirrors and the signing-key fingerprint.
The download page switches from the development state on its own. Zod validates the file at build time, so a
typo fails the build instead of shipping.

## How it's built

[Astro](https://astro.build) renders every page to static HTML. JavaScript only loads where something moves or
responds:

- **Scroll story:** GSAP and ScrollTrigger, about 47 KB gzipped, the only script on first load.
- **Interactive parts:** React islands that hydrate when you scroll to them.
- **Mars scene:** Three.js, loaded after the page is idle and skipped on devices that can't run it. One GSAP
  ticker drives both scrolling and rendering. The scene pauses when it's off screen or the tab is hidden, and
  lowers its resolution if frames stay slow.

Reduced motion, from the OS setting or the footer toggle, turns off the opening, camera travel, particles and
pinning. Every bit of content stays in the HTML, so the site works without WebGL or JavaScript animation.

```
src/
├── animations/    scroll story and shared motion helpers
├── scenes/mars/   renderer, terrain, rocks, dust, sky, shaders, quality tiers
├── components/    brand, nav, home chapters, desktop demo, builder, profiles, recovery, ui
├── content/docs/  documentation (Markdown)
├── data/          release, benchmarks, modules
├── layouts/       base layout with SEO and structured data
└── pages/         routes
public/branding/   logo, wordmark and monochrome versions
tests/             Playwright tests
```

## Deploying

`npm run build` produces plain files in `dist/`. On Cloudflare Pages or Netlify, set the build command to
`npm run build` and the output directory to `dist`.

The site URL defaults to `https://www.kilnlinux.org`. Set `SITE_URL` at build time to change it, for example on a
preview deploy. Canonical tags, social previews, the sitemap and `robots.txt` all follow it. To serve from a
sub-path such as GitHub Pages, also set `BASE_PATH=/repo-name/`.

Measured Lighthouse scores, bundle sizes and what hasn't been tested yet are in
[PERFORMANCE.md](PERFORMANCE.md).

## Contributing

Issues and pull requests are welcome. Before opening a PR, run `npm run check`, `npm run lint` and
`npm run test`. Copy on the site follows two rules: no invented numbers, and planned features are labelled as
planned.

## Licence

Code is released under the [MIT licence](LICENSE). Mars photographs come from NASA/JPL-Caltech/MSSS, and the
fonts and icons keep their own licences. See [ASSET_CREDITS.md](ASSET_CREDITS.md). Kiln Linux is not affiliated
with Arch Linux or KDE.
