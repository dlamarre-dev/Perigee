import { expect, test, type Page } from '@playwright/test';
import { setRate } from './helpers';
import sharp from 'sharp';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

/** Fraction of pixels that are not background-black (decoded in Node, not in the page). */
async function nonBlackFraction(page: Page): Promise<number> {
  const png = await page.locator('#viewport canvas').screenshot();
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let lit = 0;
  const pixels = info.width * info.height;
  for (let i = 0; i < data.length; i += 3) {
    if ((data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0) > 60) lit++;
  }
  return lit / pixels;
}

test('renders the Earth in English', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./?lang=en');
  await expect(page.locator('#viewport canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recenter' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  // Let textures load and a few frames render.
  await page.waitForTimeout(1500);
  expect(await nonBlackFraction(page)).toBeGreaterThan(0.05);
  expect(errors).toEqual([]);
});

test('renders in French and switches language live', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./?lang=fr');
  await expect(page.getByRole('button', { name: 'Recentrer' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Recenter' })).toBeVisible();
  await expect(page).toHaveURL(/lang=en/);
  expect(errors).toEqual([]);
});

test('time controls update the URL', async ({ page }) => {
  await page.goto('./?lang=en');
  await setRate(page, 100);
  await expect(page).toHaveURL(/rate=100/);
  await page.getByRole('button', { name: 'Now' }).click();
  await expect(page).not.toHaveURL(/rate=/);
});

test('about panel shows the build version and the data refresh date', async ({ page }) => {
  await page.goto('./?lang=en');
  await page.getByRole('button', { name: 'About' }).click();
  const about = page.locator(
    'dialog.about:not(.report):not(.settings):not(.favorites):not(.favorites-confirm):not(.guides):not(.welcome)',
  );
  await expect(about).toContainText(/Version \d+\.\d+\.\d+ · commit \w+/);
  await expect(about).toContainText(/Data last refreshed: satellites \d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC/);
  await expect(about.getByRole('link', { name: 'GoatCounter' })).toBeVisible();
  // The privacy policy is a static page of public/, one per language.
  const policy = about.getByRole('link', { name: 'Privacy policy' });
  const response = await page.request.get((await policy.getAttribute('href')) ?? '');
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain('GoatCounter');
});

test('report form sends to Web3Forms with the type, message and optional e-mail', async ({ page }) => {
  let sent: Record<string, unknown> | undefined;
  await page.route('https://api.web3forms.com/**', async (route) => {
    sent = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' });
  });
  await page.goto('./?lang=en');
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Report a problem' });
  await expect(dialog).toBeVisible();
  // Empty description: the browser blocks the submission.
  await dialog.getByRole('button', { name: 'Send' }).click();
  expect(sent).toBeUndefined();
  await dialog.getByText('Wrong data', { exact: true }).click();
  await expect(dialog.getByLabel('Wrong data', { exact: true })).toBeChecked();
  await dialog.getByLabel('Description').fill('The ISS label is on the wrong side.');
  await dialog.getByLabel('E-mail (optional)').fill('visitor@example.com');
  await dialog.getByRole('button', { name: 'Send' }).click();
  await expect(dialog.locator('.report-status')).toHaveText('Thank you, your report was sent.');
  expect(sent).toMatchObject({
    type: 'data',
    message: 'The ISS label is on the wrong side.',
    email: 'visitor@example.com',
  });
});

test('report form shows an error when the service fails', async ({ page }) => {
  await page.route('https://api.web3forms.com/**', (route) => route.fulfill({ status: 500, body: '{}' }));
  await page.goto('./?lang=fr');
  await page.getByRole('button', { name: 'Signaler', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Signaler un problème' });
  await dialog.getByLabel('Description').fill('Un problème quelconque à signaler.');
  await dialog.getByRole('button', { name: 'Envoyer' }).click();
  await expect(dialog.locator('.report-status')).toHaveAttribute('data-state', 'error');
});

test('the top and bottom bars shrink step by step instead of wrapping', async ({ page }) => {
  await page.goto('./?lang=fr');
  await expect(page.getByRole('button', { name: 'Recentrer' })).toBeVisible();
  const fit = (sel: string) => page.locator(sel).getAttribute('data-fit');
  const height = async (sel: string) => (await page.locator(sel).boundingBox())?.height ?? 0;
  const seen = { toolbar: new Set<string | null>(), time: new Set<string | null>() };
  for (const width of [1600, 1250, 1100, 950, 760]) {
    await page.setViewportSize({ width, height: 800 });
    // The bars re-fit on the next frame after a resize (slow on software WebGL): wait for it.
    // One row of buttons for the top bar; one row for the bottom bar until the phone layout.
    await expect.poll(() => height('.toolbar'), { message: `top bar at ${width}px` }).toBeLessThan(70);
    await expect
      .poll(async () => ((await fit('.time-control')) === 'phone' ? 0 : height('.time-control')), {
        message: `bottom bar at ${width}px`,
      })
      .toBeLessThan(70);
    seen.toolbar.add(await fit('.toolbar'));
    seen.time.add(await fit('.time-control'));
  }
  expect([...seen.toolbar]).toEqual(expect.arrayContaining(['full', 'short', 'menu']));
  expect([...seen.time]).toEqual(expect.arrayContaining(['full', 'calendar', 'select', 'phone']));
});

test('a long dialog scrolls its body, its frame stays put', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 500 });
  await page.goto('./?lang=en');
  // A 500 px tall window gets the compact bars: "About" may sit in the "☰" menu, depending on the fonts, and
  // the bars re-fit once the fonts load. Retry until the click lands, opening the menu when needed.
  const about = page.locator('.toolbar button[aria-label="About"]');
  const menu = page.locator('.toolbar .menu-toggle');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const dialog = page.locator(
    'dialog.about:not(.report):not(.settings):not(.favorites):not(.favorites-confirm):not(.guides):not(.welcome)',
  );
  const isOpen = (): Promise<boolean> => dialog.evaluate((d) => (d as HTMLDialogElement).open);
  await expect(async () => {
    // A click that landed on an earlier try opened it: another one would close it (backdrop click).
    if (await isOpen()) return;
    if (!(await about.isVisible()) && (await menu.isVisible())) {
      if ((await menu.getAttribute('aria-expanded')) !== 'true') await menu.click();
    }
    await about.click({ timeout: 1_000 });
    expect(await isOpen()).toBe(true);
  }).toPass({ timeout: 15_000 });
  const body = dialog.locator('.dialog-body');
  await expect(body).toBeVisible();
  const scrolls = await body.evaluate((e) => e.scrollHeight > e.clientHeight);
  expect(scrolls).toBe(true);
  // Opens at the top (showModal would focus, and scroll to, a control further down).
  expect(await body.evaluate((e) => e.scrollTop)).toBe(0);
  expect(await dialog.evaluate((e) => getComputedStyle(e).overflow)).toBe('hidden');
});

test.describe('time zone', () => {
  test.use({ timezoneId: 'America/Toronto' });

  test('dates follow the computer’s zone by default; the zone list changes them everywhere', async ({
    page,
  }) => {
    await page.goto('./?lang=fr&t=2026-09-26T12:00:00Z&rate=0');
    const clock = page.locator('.time-value');
    await expect(clock).toContainText('2026-09-26 08:00:00');
    await expect(page.locator('.time-zone-name')).toHaveText('HAE');
    await expect(page.locator('.filters')).toContainText('2026-09-26 08:00 HAE');
    const zones = page.getByRole('combobox', { name: 'Fuseau horaire des dates affichées' });
    await zones.focus();
    await zones.selectOption('UTC');
    await expect(clock).toContainText('2026-09-26 12:00:00');
    await expect(page.locator('.time-zone-name')).toHaveText('UTC');
    await expect(page.locator('.filters')).toContainText('2026-09-26 12:00 UTC');
    // Remembered; Paris gets the usual English abbreviation, Montréal its own entry.
    await page.reload();
    await expect(page.locator('.time-zone-name')).toHaveText('UTC');
    await zones.focus();
    await zones.selectOption('Europe/Paris');
    await expect(clock).toContainText('2026-09-26 14:00:00');
    await expect(page.locator('.time-zone-name')).toHaveText('CEST');
    await zones.selectOption('America/Montreal');
    await expect(clock).toContainText('2026-09-26 08:00:00');
    await expect(page.locator('.time-zone-name')).toHaveText('HAE');
    // The URL keeps UTC.
    await expect(page).toHaveURL(/t=2026-09-26T12%3A00%3A00Z|t=2026-09-26T12:00:00Z/);
  });
});

test('the photo button downloads the view and the objects only, then confirms', async ({ page }) => {
  await page.goto('./?lang=fr&view=moon&t=2026-09-26T12:00:00Z&rate=0');
  await expect(page.locator('.notice')).toBeHidden({ timeout: 20_000 });
  const names: string[] = [];
  page.on('download', (d) => names.push(d.suggestedFilename()));
  await page.getByRole('button', { name: /^Photo/ }).click();
  const toast = page.locator('.toast');
  await expect(toast).toHaveText('Deux images téléchargées : la vue et les objets seulement');
  await expect.poll(() => names.length).toBe(2);
  expect(names).toEqual([
    'Périgée - Lune - 2026-09-26 12-00-00 UTC.png',
    'Périgée - Lune - 2026-09-26 12-00-00 UTC (objets seulement).png',
  ]);
  await expect(toast).toBeHidden({ timeout: 5_000 });
});

test('search metadata follow the language, one canonical URL; robots, sitemap and llms files are served', async ({
  page,
  request,
}) => {
  await page.goto('./?view=moon&lang=fr&sel=site:apollo-11');
  await expect(page).toHaveTitle('Périgée - les objets en orbite, en temps réel');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^Voyez tous les satellites/,
  );
  // One canonical URL, the site root, for every variant of the app (language, view, selection, time).
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://perigee.info/');
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://perigee.info/og-image.jpg',
  );
  for (const [file, text] of [
    ['robots.txt', 'Sitemap: https://perigee.info/sitemap.xml'],
    ['sitemap.xml', '<loc>https://perigee.info/</loc>'],
    ['llms.txt', '# Perigee'],
  ]) {
    const res = await request.get(`./${file}`);
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain(text);
  }
  expect((await request.get('./og-image.jpg')).headers()['content-type']).toBe('image/jpeg');
});

test('the Guides window lists the sections and opens one', async ({ page }) => {
  await page.goto('./?lang=fr');
  await page.locator('.guides-button').click();
  const dialog = page.locator('dialog.guides');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.guides-tile')).toHaveCount(8);
  await expect(dialog.locator('.guides-tile img')).toHaveCount(8);
  await dialog.locator('.guides-tile[data-theme="moon"]').click();
  await expect(page).toHaveURL(/\/fr\/la-lune\/$/);
  await expect(page.locator('h1')).toHaveText('La Lune');
  // One section only: fewer guides than the hub lists.
  const sectionCount = await page.locator('.lp-hub-list a').count();
  expect(sectionCount).toBeGreaterThan(0);
  await page.locator('.lp-hub-back a').click();
  await expect(page).toHaveURL(/\/fr\/$/);
  expect(await page.locator('.lp-hub-list a').count()).toBeGreaterThan(sectionCount);
});
