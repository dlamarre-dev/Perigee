import { expect, test } from '@playwright/test';

const FROZEN = 't=2026-09-26T12:00:00Z&rate=0';

test('shows planets with distances and light time', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  const panel = page.locator('#side-panel');
  await expect(panel).toContainText('Solar system');
  await panel.locator('button[data-planet="jupiter"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Jupiter');
  await expect(info).toContainText('Distance to the Sun');
  // The planet itself, as drawn in the view.
  await expect(info.locator('figure.model-preview canvas')).toBeVisible();
  await expect(info).toContainText('light time');
  // How the position is computed, as for the moons.
  await expect(info.locator('.freshness')).toContainText('VSOP87');
  await expect(info.locator('.freshness')).toHaveAttribute('data-state', 'fresh');
  await expect(page).toHaveURL(/view=solar/);
  await expect(page).toHaveURL(/sel=jupiter/);
});

test('logarithmic scale is flagged as not to scale and kept in the URL', async ({ page }) => {
  await page.goto(`./?lang=fr&view=solar&${FROZEN}&sel=neptune`);
  await page.getByLabel('Distances logarithmiques (pas à l’échelle)').check();
  await expect(page).toHaveURL(/log=1/);
  await expect(page.locator('aside.info:visible .freshness')).toContainText('pas à l’échelle');
});

test('picking selects the planet under the pointer', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}&e2e`);
  const box = await page.locator('#viewport canvas').boundingBox();
  if (!box) throw new Error('no canvas');
  await expect(async () => {
    const ok = await page.evaluate(() =>
      (window as unknown as { __perigeeTest: { lookAt(id: string): boolean } }).__perigeeTest.lookAt('mars'),
    );
    expect(ok).toBe(true);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('aside.info:visible .panel-title')).toHaveText('Mars', { timeout: 1000 });
  }).toPass({ timeout: 20_000 });
});

test('spacecraft show heliocentric distance and interpolated provenance', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  await expect(page.locator('.notice')).toBeHidden({ timeout: 20_000 });
  await page.locator('#side-panel [data-mission="voyager-1"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.freshness')).toHaveAttribute('data-state', 'fresh');
  await expect(info).toContainText('Distance to the Sun');
  await expect(info).toContainText('AU');
});

test('a body hides the labels of objects behind it', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}&e2e`);
  const pluto = page.locator('.label', { hasText: /^Pluto$/ });
  type Hook = { lookThrough: (f: string, b: string, d: number, o: number) => boolean };
  const look = (offsetRadii: number) =>
    page.evaluate(
      (o) =>
        (window as unknown as { __perigeeTest: Hook }).__perigeeTest.lookThrough('saturn', 'pluto', 1.2e6, o),
      offsetRadii,
    );
  // Pluto just outside Saturn's disc: labelled.
  await expect(async () => {
    expect(await look(1.6)).toBe(true);
    await expect(pluto).toHaveAttribute('data-shown', 'true', { timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  // Pluto behind Saturn's disc: hidden.
  await expect(async () => {
    expect(await look(0.6)).toBe(true);
    await expect(pluto).toHaveAttribute('data-shown', 'false', { timeout: 1500 });
  }).toPass({ timeout: 15_000 });
});

test('moons unfold under the selected planet, fold again, and F toggles follow', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  const panel = page.locator('#side-panel');
  const moons = panel.locator('ul.moon-list[data-planet="jupiter"]');
  await expect(moons).toBeHidden();
  await panel.locator('button[data-planet="jupiter"]').click();
  await expect(moons).toBeVisible();
  await expect(panel.locator('button[data-planet="jupiter"]')).toHaveAttribute('aria-expanded', 'true');
  await moons.locator('[data-moon="europa"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Europa');
  await expect(info).toContainText('Jupiter');
  await expect(page).toHaveURL(/sel=moon(:|%3A)europa/);
  await expect(moons).toBeVisible();
  const follow = info.getByRole('button', { name: 'Follow' });
  await page.locator('#viewport canvas').focus();
  await page.keyboard.press('f');
  await expect(info.locator('button[aria-pressed="true"]')).toBeVisible();
  await page.keyboard.press('f');
  await expect(follow).toHaveAttribute('aria-pressed', 'false');
  await panel.locator('button[data-planet="saturn"]').click();
  await expect(moons).toBeHidden();
  await expect(panel.locator('ul.moon-list[data-planet="saturn"]')).toBeVisible();
});

test('F follows a moon selected a moment ago, even before the next frame (slow devices)', async ({
  page,
}) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  const panel = page.locator('#side-panel');
  await panel.locator('button[data-planet="jupiter"]').click();
  await expect(panel.locator('[data-moon="callisto"]')).toBeVisible();
  // Selection and key in one task, so no frame runs in between (what a slow device does): Callisto, too small
  // to show from here, has not been solved yet.
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>('[data-moon="callisto"]')?.click();
    const canvas = document.querySelector('#viewport canvas');
    canvas?.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true }));
  });
  await expect(
    page.locator('aside.info:visible').getByRole('button', { name: 'Stop following' }),
  ).toBeVisible();
});

test('a moon with Horizons vectors says so; the others keep their model', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}&sel=moon:titan`);
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Titan');
  await expect(info.locator('.freshness')).toContainText('JPL Horizons');
  await expect(info.locator('.freshness')).toHaveAttribute('data-state', 'fresh');
  await expect(info.locator('.sources a[href="https://ssd.jpl.nasa.gov/horizons/"]')).toHaveCount(1);
  // Rhea has no vectors in the fixture data: approximate, from mean elements.
  await page.goto(`./?lang=en&view=solar&${FROZEN}&sel=moon:rhea`);
  await expect(info.locator('.freshness')).toContainText('mean orbital elements');
});

test('the Sun can be selected: figures, Carrington rotation and where the sunspots come from', async ({
  page,
}) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  await page.locator('#side-panel button[data-sun]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Sun');
  await expect(info).toContainText('G2V');
  await expect(info).toContainText('Carrington rotation');
  await expect(info).toContainText('NOAA');
  await expect(page).toHaveURL(/sel=sun/);
  await page.reload();
  await expect(page.locator('aside.info:visible .panel-title')).toHaveText('Sun');
});

test('bright stars are named on demand, selectable from the list and by their name on the sky', async ({
  page,
}) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  const sirius = page.locator('.label-star', { hasText: /^Sirius$/ });
  await expect(page.locator('#star-list [data-star="sirius"]')).toBeHidden();
  await expect(sirius).toHaveAttribute('data-shown', 'false');
  await page.getByLabel('Identify the bright stars').check();
  await expect(page).toHaveURL(/stars=1/);
  await page.locator('#star-list [data-star="sirius"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Sirius');
  await expect(info).toContainText('α Canis Majoris');
  await expect(info).toContainText('light-years');
  await expect(info.getByRole('button', { name: 'Follow' })).toBeHidden();
  // An illustration, not a photograph.
  await expect(info.locator('figure.model-preview canvas')).toBeVisible();
  await expect(info.locator('figure.model-preview')).toContainText('not a photograph');
  await expect(page).toHaveURL(/sel=star%3Asirius|sel=star:sirius/);
  // The camera turned towards it: its name shows, with a leader line; a click on the name selects it again.
  await expect(sirius).toHaveAttribute('data-shown', 'true', { timeout: 10_000 });
  await expect(sirius).toHaveClass(/label-selected/);
  await info.getByRole('button', { name: 'Close' }).click();
  await expect(info).toBeHidden();
  // Click once the camera has finished turning: the label stays put over two reads (a slow CI runner could still
  // be gliding, and the click then missed the moving label).
  let last = '';
  await expect
    .poll(
      async () => {
        const b = await sirius.boundingBox();
        const key = b ? `${Math.round(b.x)},${Math.round(b.y)}` : '';
        const still = key !== '' && key === last;
        last = key;
        return still;
      },
      { intervals: [300], timeout: 15_000 },
    )
    .toBe(true);
  const box = await sirius.boundingBox();
  if (!box) throw new Error('no label');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator('aside.info:visible .panel-title')).toHaveText('Sirius');
});

test('comets are drawn on demand, listed with their magnitude, and selectable', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  const label = page.locator('.label-comet', { hasText: 'Comet Encke' });
  await expect(page.locator('#comet-list')).toBeHidden();
  await expect(label).toHaveAttribute('data-shown', 'false');
  await page.getByLabel('Show the comets').check();
  await expect(page).toHaveURL(/comets=1/);
  const row = page.locator('#comet-list [data-comet="encke"]');
  // Its estimated magnitude, once its vectors have loaded.
  await expect(row).toContainText(/mag ≈ \d/, { timeout: 15_000 });
  await row.click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Comet Encke');
  await expect(info).toContainText('2P/Encke');
  await expect(info).toContainText('Perihelion distance');
  await expect(info).toContainText('illustrative');
  await expect(info.locator('figure.model-preview img')).toBeVisible();
  await expect(page).toHaveURL(/sel=comet%3Aencke|sel=comet:encke/);
  // A link to a comet draws it even with the box unticked.
  await page.goto(`./?lang=en&view=solar&sel=comet:encke&${FROZEN}`);
  await expect(page.locator('aside.info:visible .panel-title')).toHaveText('Comet Encke');
  await expect(label).toHaveAttribute('data-shown', 'true', { timeout: 15_000 });
});

test('notable asteroids are listed by size and selectable', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  await expect(page.locator('#asteroid-list')).toBeHidden();
  await page.getByLabel('Show the notable asteroids').check();
  await expect(page).toHaveURL(/asteroids=1/);
  // Largest first: Vesta (Ceres stays among the dwarf planets).
  await expect(page.locator('#asteroid-list [data-asteroid]').first()).toHaveAttribute(
    'data-asteroid',
    '4-vesta',
  );
  await expect(page.locator('#asteroid-list [data-asteroid="1-ceres"]')).toHaveCount(0);
  await page.locator('#asteroid-list [data-asteroid="4-vesta"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Vesta');
  await expect(info).toContainText('Dawn');
  await expect(info).toContainText('Estimated magnitude', { timeout: 15_000 });
  await expect(page).toHaveURL(/sel=asteroid%3A4-vesta|sel=asteroid:4-vesta/);
});

test('dwarf planet candidates have their own box, largest first, apart from the IAU dwarf planets', async ({
  page,
}) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  const panel = page.locator('#side-panel');
  // The IAU dwarf planets stay with the celestial bodies; the candidates wait behind their box.
  await expect(panel.locator('[data-mission="eris"]')).toBeVisible();
  await expect(page.locator('#candidate-list')).toBeHidden();
  await page.getByLabel('Show the dwarf planet candidates').check();
  await expect(page).toHaveURL(/candidates=1/);
  await expect(page.locator('#candidate-list [data-mission]').first()).toHaveAttribute(
    'data-mission',
    'gonggong',
  );
  await expect(page.locator('#candidate-list [data-mission="2026-ed138"]')).toContainText('≈');
  await page.locator('#candidate-list [data-mission="quaoar"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Quaoar');
  await expect(info).toContainText('Dwarf planet candidate');
  await expect(info).toContainText('stellar occultations');
  await expect(info).toContainText('Weywot');
  await expect(info.locator('.freshness')).toHaveAttribute('data-state', 'fresh');
});

test("a star's illustration opens a 3D map with the Sun and the distance between them", async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&sel=star:sirius&${FROZEN}`);
  await page.locator('aside.info:visible .star-map-button').click();
  const map = page.getByRole('dialog', { name: 'Sirius and the Sun' });
  await expect(map).toBeVisible();
  await expect(map.locator('.star-map-stage > canvas')).toBeVisible();
  await expect(map.locator('.star-map-label.is-highlight')).toHaveText(['Sun', 'Sirius']);
  await expect(map.locator('.star-map-label.is-distance')).toHaveText('8.6 ly');
  // Only the Sun, the star and their distance are named until another star is clicked.
  await expect(map.locator('.star-map-label')).toHaveCount(3);
  // The gizmo's button switches to an orthographic projection and back.
  const toggle = map.locator('.view-gizmo-toggle');
  await expect(toggle).toHaveText(/persp/i);
  await toggle.click();
  await expect(toggle).toHaveText(/ortho/i);
  await page.keyboard.press('Escape');
  await expect(map).toBeHidden();
});

test('a link opens the star map (map=1, pick), alone in the frame in embed mode', async ({ page }) => {
  // The full app: the map follows the URL while open, and leaves it when closed.
  await page.goto(`./?lang=en&view=solar&sel=star:sirius&map=1&pick=star:vega&${FROZEN}`);
  const map = page.getByRole('dialog', { name: 'Sirius and the Sun' });
  await expect(map).toBeVisible();
  await expect(map.locator('.star-map-label.is-picked:not(.is-distance)')).toHaveText('Vega');
  await expect(map.locator('.star-map-label.is-distance.is-picked')).toHaveText('25 ly');
  await expect(page).toHaveURL(/map=1/);
  await expect(page).toHaveURL(/pick=star(%3A|:)vega/);
  await map.getByRole('button', { name: 'Close' }).click();
  await expect(map).toBeHidden();
  await expect(page).not.toHaveURL(/map=1/);
  // Embedded: no Close button, a link to the full app, Escape keeps it open.
  await page.goto(`./?lang=en&view=solar&sel=star:sirius&map=1&embed=1&${FROZEN}`);
  const embedded = page.locator('dialog.star-map.is-embedded');
  await expect(embedded).toBeVisible();
  await expect(embedded.getByRole('button', { name: 'Close' })).toBeHidden();
  await expect(embedded.getByRole('link', { name: /Open in Perigee/ })).toHaveAttribute('href', /map=1/);
  await page.keyboard.press('Escape');
  await expect(embedded).toBeVisible();
});

test('the stars within 20 light-years have their own box, nearest first', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  const nearby = page.locator('#nearby-star-list');
  await expect(nearby).toBeHidden();
  await page.getByLabel('Identify the stars within 20 light-years').check();
  await expect(page).toHaveURL(/nearby=1/);
  await expect(nearby.locator('li').first()).toContainText('Proxima Centauri');
  await expect(nearby.locator('li').first()).toContainText('4.25 ly');
  await nearby.locator('[data-star="barnards-star"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText("Barnard's Star");
  await expect(info).toContainText('0.0034 × the Sun');
});

test("a followed body's label gives way to its disc and comes back when zooming out", async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&sel=saturn&${FROZEN}`);
  const saturn = page.locator('.label', { hasText: /^Saturn$/ });
  await page.locator('#viewport canvas').focus();
  await page.keyboard.press('f');
  // Framed at ten radii: the disc spans far more than 10 px.
  await expect(saturn).toHaveAttribute('data-shown', 'false', { timeout: 15_000 });
  // Still following, far enough for the disc to shrink under 10 px.
  for (let i = 0; i < 40; i++) await page.keyboard.press('Minus');
  await expect(saturn).toHaveAttribute('data-shown', 'true', { timeout: 15_000 });
});

test('BepiColombo: its two orbiters are followed separately around Mercury', async ({ page }) => {
  const info = page.locator('aside.info:visible');
  await page.goto('./?lang=en&view=solar&t=2026-12-20T00:00:00Z&rate=0&sel=bepicolombo');
  await expect(info.locator('.panel-title')).toHaveText('BepiColombo MPO');
  await expect(info).toContainText('Mercury');
  await expect(info).toContainText('9.3 h');
  await expect(info.locator('.freshness')).toHaveAttribute('data-state', 'fresh');
  // Mio has no public ephemeris: modelled, and the panel says so.
  await page.locator('#side-panel [data-mission="mio"]').click();
  await expect(info.locator('.panel-title')).toHaveText('BepiColombo Mio');
  await expect(info.locator('.freshness')).toContainText('modelled');
  await expect(info).toContainText('Altitude');
  // Before the separation it had no position of its own.
  await page.goto('./?lang=en&view=solar&t=2026-12-01T00:00:00Z&rate=0&sel=mio');
  await expect(info.locator('.freshness')).toContainText('Not flying on its own yet');
});
