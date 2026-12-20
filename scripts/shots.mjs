// Visual QA: screenshots of a page at several scroll positions and viewports.
// Usage: BASE=http://localhost:4321 node scripts/shots.mjs [path] [outDir] [query]   (needs a running server)
import { chromium } from '@playwright/test';

const [path = '/', out = 'shots', query = '?quality=high'] = process.argv.slice(2);
const sizes = (process.env.SIZES || '1440x900').split(',').map((s) => s.split('x').map(Number));
// STOPS: viewport multiples ("0,1.5") or element selectors with an offset ("#horizon@0.9").
const stops = (process.env.STOPS || '0').split(',');
const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=vulkan', '--enable-unsafe-swiftshader'] });
for (const [w, h] of sizes) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => localStorage.setItem('kiln-intro-seen', '1'));
  await page.goto(`${process.env.BASE || 'http://localhost:4322'}${path}${query}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(Number(process.env.WAIT || 2500));
  const gpu = await page.evaluate(() => document.querySelector('[data-env-status]')?.textContent ?? '');
  for (const y of stops) {
    await page.evaluate((y) => {
      const [sel, f = '0'] = y.split('@');
      const el = isNaN(Number(sel)) ? document.querySelector(sel) : null;
      const top = el ? el.getBoundingClientRect().top + scrollY + el.offsetHeight * Number(f) : Number(sel) * innerHeight;
      window.scrollTo(0, top);
    }, y);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${w}x${h}-${y.replace(/[^a-z0-9]/gi, '_')}.png` });
  }
  console.log(w, h, gpu, errors.length ? 'ERRORS: ' + errors.join(' | ') : 'no console errors');
  await page.close();
}
await browser.close();
