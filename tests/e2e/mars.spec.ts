import { expect, test } from '@playwright/test';

// Fixture data (tests/e2e/prepare-data.ts): synthetic ephemerides for "mro" and "phobos".
const FROZEN = 't=2026-09-26T12:00:00Z&rate=0';

test('lists Mars missions and natural satellites, with honest provenance', async ({ page }) => {
  await page.goto(`./?lang=en&view=mars&${FROZEN}`);
  const panel = page.locator('#side-panel');
  await expect(panel).toContainText('Around Mars');
  await expect(page.locator('.notice')).toBeHidden({ timeout: 20_000 });
  await panel.locator('[data-mission="mro"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.freshness')).toHaveAttribute('data-state', 'fresh');
  await expect(info).toContainText('-74');
  await panel.locator('[data-mission="tianwen-1"]').click();
  await expect(info.locator('.freshness')).toHaveAttribute('data-state', 'invalid');
  await expect(page).toHaveURL(/view=mars/);
});

test('picking selects Phobos under the pointer', async ({ page }) => {
  await page.goto(`./?lang=fr&view=mars&${FROZEN}&e2e`);
  await expect(page.locator('.notice')).toBeHidden({ timeout: 20_000 });
  const box = await page.locator('#viewport canvas').boundingBox();
  if (!box) throw new Error('no canvas');
  await expect(async () => {
    const ok = await page.evaluate(() =>
      (window as unknown as { __perigeeTest: { lookAt(id: string): boolean } }).__perigeeTest.lookAt(
        'phobos',
      ),
    );
    expect(ok).toBe(true);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('aside.info:visible .panel-title')).toHaveText('Phobos', { timeout: 1000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.locator('aside.info:visible')).toContainText('Rayon moyen');
});

test('a rover’s site shows the path it drove, behind a checkbox kept in the URL', async ({ page }) => {
  const points = (): Promise<number> =>
    page.evaluate(() =>
      (window as unknown as { __perigeeTest: { traversePoints(): number } }).__perigeeTest.traversePoints(),
    );
  await page.goto(`./?lang=en&view=mars&${FROZEN}&sel=site:spirit-last&e2e`);
  const toggle = page.locator('aside.info:visible #detail-toggle');
  await expect(page.locator('aside.info:visible .detail-toggle-row')).toContainText(
    /Show the path driven \(\d/,
  );
  await expect(toggle).toBeChecked();
  await expect.poll(points, { timeout: 20_000 }).toBeGreaterThan(1000);
  await toggle.uncheck();
  await expect(page).toHaveURL(/trav=0/);
  await expect.poll(points).toBe(0);
  await page.reload();
  await expect(page.locator('aside.info:visible #detail-toggle')).not.toBeChecked();
  expect(await points()).toBe(0);
});

test('following Curiosity comes down to its terrain, 20 m away', async ({ page }) => {
  const shaderErrors: string[] = [];
  page.on('console', (m) => {
    if (/WebGLProgram|shader/i.test(m.text())) shaderErrors.push(m.text());
  });
  // The terrain effect starts at the medium tier (software GPUs are low).
  await page.goto(`./?lang=en&view=mars&${FROZEN}&sel=site:curiosity-current&follow=1&quality=medium&e2e`);
  type Hook = {
    terrainTiles(): number;
    skyDensity(): number;
    camera(): { distanceKm: number; following: boolean };
  };
  const tiles = (): Promise<number> =>
    page.evaluate(() => (window as unknown as { __perigeeTest: Hook }).__perigeeTest.terrainTiles());
  const camera = (): Promise<{ distanceKm: number; following: boolean }> =>
    page.evaluate(() => (window as unknown as { __perigeeTest: Hook }).__perigeeTest.camera());
  await expect.poll(tiles, { timeout: 30_000 }).toBeGreaterThan(0);
  await expect.poll(async () => (await camera()).following, { timeout: 20_000 }).toBe(true);
  await expect.poll(async () => Math.round((await camera()).distanceKm * 1000), { timeout: 10_000 }).toBe(20);
  // Daytime at Gale on that date: the butterscotch sky is drawn, and every shader compiled.
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __perigeeTest: Hook }).__perigeeTest.skyDensity()),
    )
    .toBeGreaterThan(0.5);
  expect(shaderErrors).toEqual([]);
});
