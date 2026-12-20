import { test, expect, type Page } from '@playwright/test';

const pages = ['/', '/features', '/desktop', '/download', '/docs', '/docs/recovery', '/about'];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test.describe('pages', () => {
  for (const path of pages) {
    test(`${path} loads without errors`, async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });
  }

  test('titles are unique', async ({ page }) => {
    const titles = new Set<string>();
    for (const path of pages) {
      await page.goto(path);
      titles.add(await page.title());
    }
    expect(titles.size).toBe(pages.length);
  });

  test('every internal link resolves', async ({ page, request }) => {
    const seen = new Set<string>();
    for (const path of pages) {
      await page.goto(path);
      const hrefs = await page.$$eval('a[href^="/"]', (as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')!));
      hrefs.forEach((h) => seen.add(h.split('#')[0] || '/'));
    }
    for (const href of seen) expect((await request.get(href)).status(), href).toBe(200);
  });

  test('unknown routes show the custom 404', async ({ page }) => {
    const res = await page.goto('/no-such-page');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: /Lost on/ })).toBeVisible();
    await page.getByRole('link', { name: /Return to base/ }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe('home', () => {
  test('content is visible with reduced motion and no opening sequence', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('[data-intro]')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: /Explore Kiln/ })).toBeVisible();
  });

  test('WebGL disabled keeps the photographic environment', async ({ page }) => {
    await page.goto('/?webgl=0');
    await page.waitForTimeout(1500);
    await expect(page.locator('.stage-photo')).toBeVisible();
    await expect(page.locator('html')).not.toHaveClass(/webgl-ready/);
    await expect(page.locator('[data-env-status]')).toContainText(/Photograph|NASA/);
  });

  test('builder exports kiln.toml', async ({ page }) => {
    await page.goto('/#system');
    const builder = page.locator('.kb');
    await builder.scrollIntoViewIfNeeded();
    await builder.getByRole('button', { name: /^Gaming/ }).click();
    await expect(builder.locator('pre')).toContainText('profile = "gaming"');
    const [download] = await Promise.all([page.waitForEvent('download'), builder.getByRole('button', { name: /Download kiln.toml/ }).click()]);
    expect(download.suggestedFilename()).toBe('kiln.toml');
  });

  test('recovery timeline scrubs both ways', async ({ page }) => {
    await page.goto('/#recovery');
    const kr = page.locator('.kr');
    await kr.getByRole('button', { name: /Forward/ }).click();
    await expect(kr.locator('.kr-title')).toHaveText('A snapshot is taken.');
    await kr.getByRole('button', { name: 'Restored' }).click();
    await expect(kr.locator('.kr-title')).toHaveText('Back to the working state.');
    await kr.getByRole('button', { name: /Back/ }).click();
    await expect(kr.locator('.kr-title')).toHaveText('Pick the snapshot.');
  });
});

test.describe('desktop demo', () => {
  test('windows open, focus, drag, minimise and close; terminal runs simulated commands', async ({ page, isMobile }) => {
    await page.goto('/desktop');
    const kd = page.locator('.kd');
    await expect(kd.getByRole('dialog', { name: 'Files' })).toBeVisible();

    await kd.getByRole('button', { name: 'Application launcher' }).click();
    await kd.getByRole('dialog', { name: 'Application launcher' }).getByRole('button', { name: /System Settings/ }).click();
    const settings = kd.getByRole('dialog', { name: 'System Settings' });
    await expect(settings).toBeVisible();
    await settings.getByRole('radio', { name: /Dust \(light\)/ }).click();
    await expect(kd).toHaveAttribute('data-theme', 'light');

    if (!isMobile) {
      const before = await settings.boundingBox();
      const bar = settings.locator('.kd-titlebar');
      const b = (await bar.boundingBox())!;
      await page.mouse.move(b.x + 40, b.y + b.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x - 60, b.y + 60, { steps: 6 });
      await page.mouse.up();
      const after = await settings.boundingBox();
      expect(Math.round(after!.x)).not.toBe(Math.round(before!.x));
    }

    await settings.getByRole('button', { name: 'Minimize System Settings' }).click();
    await expect(settings).toBeHidden();
    // Restoring from the panel brings it back; then close it.
    await kd.getByRole('button', { name: 'System Settings', exact: true }).click();
    await expect(settings).toBeVisible();
    await settings.getByRole('button', { name: 'Close System Settings' }).click();
    await expect(settings).toHaveCount(0);

    await kd.getByRole('button', { name: 'Terminal', exact: true }).click();
    const input = kd.getByLabel('Terminal command');
    await input.fill('kilnctl profile list');
    await input.press('Enter');
    await expect(kd.getByRole('log', { name: 'Terminal output' })).toContainText('balanced');
    await input.fill('sudo rm -rf /');
    await input.press('Enter');
    await expect(kd.getByRole('log', { name: 'Terminal output' })).toContainText('command not found: sudo');

    await kd.getByRole('button', { name: /Reset/ }).click();
    await expect(kd).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('navigation', () => {
  test('mobile menu opens, navigates and closes with Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/features');
    const toggle = page.getByRole('button', { name: 'Menu' });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: /Documentation/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: /Documentation/ }).click();
    await expect(page).toHaveURL(/\/docs$/);
  });

  test('mobile menu covers the screen after scrolling', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/features');
    await page.mouse.wheel(0, 1500);
    await expect(page.locator('.nav')).toHaveAttribute('data-scrolled', /.*/);
    await page.getByRole('button', { name: 'Menu' }).click();
    const box = await page.locator('#mobile-menu').boundingBox();
    expect(box?.height).toBeGreaterThan((page.viewportSize()?.height ?? 0) * 0.9);
    await expect(page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: /Download/ })).toBeVisible();
  });

  test('docs search filters guides', async ({ page }) => {
    await page.goto('/docs');
    await page.getByLabel('Search documentation').fill('journalctl');
    await expect(page.locator('#doc-count')).toContainText(/of 12 guides/);
    await expect(page.locator('[data-doc="troubleshooting"]')).toBeVisible();
    await expect(page.locator('[data-doc="faq"]')).toBeHidden();
  });

  test('reduce-motion toggle persists', async ({ page }) => {
    await page.goto('/about');
    const t = page.getByRole('button', { name: 'Reduce motion' });
    await t.click();
    await expect(t).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/features');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
  });
});
