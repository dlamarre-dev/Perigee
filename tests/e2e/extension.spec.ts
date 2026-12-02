import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium, expect, test } from '@playwright/test';

// The browser extension (extension/, `npm run ext:build` first): its side panel opened as a tab, pointed at the
// preview server (`?site=`) instead of perigee.info.
const EXT = resolve('extension/dist');

test('the extension panel searches, tracks live and follows', async ({ baseURL }) => {
  test.skip(!existsSync(join(EXT, 'manifest.json')), 'extension not built (npm run ext:build)');
  test.setTimeout(120_000);
  const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'perigee-ext-')), {
    channel: 'chromium',
    headless: true,
    viewport: { width: 420, height: 900 },
    timezoneId: 'UTC',
    args: [
      `--disable-extensions-except=${EXT}`,
      `--load-extension=${EXT}`,
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });
  try {
    let [worker] = ctx.serviceWorkers();
    worker ??= await ctx.waitForEvent('serviceworker');
    const id = new URL(worker.url()).host;
    // perigee.info answers with Access-Control-Allow-Origin: *; the preview server does not.
    await ctx.route(`${baseURL}data/**`, async (route) => {
      const r = await route.fetch();
      await route.fulfill({ response: r, headers: { ...r.headers(), 'access-control-allow-origin': '*' } });
    });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`chrome-extension://${id}/panel.html?site=${encodeURIComponent(baseURL ?? '')}`);

    await expect(page.locator('.title')).toHaveText('Live tracker');
    const slot = page.locator('.slot').first();
    // Suggestions from the first letters; the ISS first.
    await slot.locator('input').fill('is');
    await expect(slot.locator('.suggestions li').first()).toContainText('International Space Station');
    await slot.locator('input').press('Enter');
    await expect(slot.locator('.name')).toHaveText(/International Space Station/i);
    // Live readings: the altitude changes from one second to the next.
    const altitude = slot.locator('.reading dd').first();
    await expect(altitude).toHaveText(/km/, { timeout: 30_000 });
    const first = await altitude.textContent();
    await expect.poll(() => altitude.textContent(), { timeout: 10_000 }).not.toBe(first);

    // A JPL Horizons id in the second slot.
    const second = page.locator('.slot').nth(1);
    await second.locator('input').fill('-31');
    await expect(second.locator('.suggestions li').first()).toContainText('Voyager 1');
    await second.locator('input').press('Enter');
    await expect(second.locator('.name')).toHaveText(/Voyager 1/i);

    // Follow: the embedded view switches to the Earth view and follows the ISS.
    await slot.locator('.follow').click();
    await expect(slot.locator('.follow')).toHaveText('Following', { timeout: 60_000 });
    // The view's Recenter: every tracked object again, nothing followed.
    await page.frameLocator('iframe.view-frame').locator('.embed-recenter').click();
    await expect(slot.locator('.follow')).toHaveText('Follow', { timeout: 30_000 });

    // French, remembered after a reload.
    await page.locator('.btn.lang').click();
    await expect(page.locator('.title')).toHaveText('Suivi en direct');
    await page.reload();
    await expect(page.locator('.title')).toHaveText('Suivi en direct');
    await expect(page.locator('.slot .name').first()).toHaveText(/Station spatiale internationale/i);
    expect(errors).toEqual([]);
  } finally {
    await ctx.close();
  }
});
