import { expect, test, type Page } from '@playwright/test';

// Runs in the "mobile" Playwright project (phone viewport, touch).
const FROZEN = 't=2026-09-26T12:00:00Z&rate=0';

function viewport(page: Page): { width: number; height: number } {
  const v = page.viewportSize();
  if (!v) throw new Error('no viewport');
  return v;
}

async function noHorizontalOverflow(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

test('compact toolbar with a menu, view tabs and a docked time bar', async ({ page }) => {
  await page.goto('./?lang=en');
  await expect(page.locator('#viewport canvas')).toBeVisible();
  await noHorizontalOverflow(page);
  const toolbar = page.locator('.toolbar');
  const bar = await toolbar.boundingBox();
  if (!bar) throw new Error('no toolbar');
  // Brand + menu button on one row, view tabs on the second: well under a quarter of the screen.
  expect(bar.height).toBeLessThan(viewport(page).height * 0.2);
  await expect(page.getByRole('button', { name: 'Recenter' })).toBeHidden();

  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('button', { name: 'Recenter' })).toBeVisible();
  await page.getByRole('button', { name: 'FR', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  // Choosing an item closes the menu.
  await expect(page.getByRole('button', { name: 'Recentrer' })).toBeHidden();

  await page.getByRole('button', { name: 'Lune' }).click();
  await expect(page).toHaveURL(/view=moon/);

  const time = await page.locator('.time-control').boundingBox();
  if (!time) throw new Error('no time bar');
  expect(time.y + time.height).toBeLessThanOrEqual(viewport(page).height);
  expect(time.x).toBeGreaterThanOrEqual(0);
  expect(time.x + time.width).toBeLessThanOrEqual(viewport(page).width);
});

test('speed select drives the clock', async ({ page }) => {
  await page.goto('./?lang=en&view=solar');
  await page.locator('.rate-select').selectOption('100000');
  await expect(page).toHaveURL(/rate=100000/);
  // The Earth view caps the speed.
  await page.getByRole('button', { name: 'Earth' }).click();
  await expect(page.locator('.rate-select option[value="100000"]')).toBeDisabled();
  await expect(page).toHaveURL(/rate=10000(?!0)/);
});

test('panels are bottom sheets above the time bar, one expanded at a time', async ({ page }) => {
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Missions' }).click();
  const list = page.locator('#side-panel');
  await expect(list).toBeVisible();
  const sheet = await list.boundingBox();
  const time = await page.locator('.time-control').boundingBox();
  if (!sheet || !time) throw new Error('missing boxes');
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(time.y);
  await noHorizontalOverflow(page);

  await list.locator('button[data-planet="jupiter"]').click();
  const info = page.locator('aside.info:visible');
  await expect(info.locator('.panel-title')).toHaveText('Jupiter');
  // The mission list stays, collapsed under the details stacked above it.
  await expect(list).toBeVisible();
  await expect(list).toHaveClass(/collapsed/);
  await expect(info).not.toHaveClass(/collapsed/);
  const stacked = async (): Promise<boolean> => {
    const [a, b] = [await info.boundingBox(), await list.boundingBox()];
    return !!a && !!b && a.y + a.height <= b.y;
  };
  await expect.poll(stacked).toBe(true);

  // Collapsed, a sheet's content does not act: a tap on its first lines expands it, and the other one collapses.
  await list.locator('.panel-body').tap({ position: { x: 20, y: 40 } });
  await expect(list).not.toHaveClass(/collapsed/);
  await expect(info).toHaveClass(/collapsed/);
  await expect(info.locator('.panel-title')).toHaveText('Jupiter');
  await expect.poll(stacked).toBe(true);

  // Another object picked from the list expands its details again.
  await list.locator('button[data-planet="saturn"]').click();
  await expect(info.locator('.panel-title')).toHaveText('Saturn');
  await expect(info).not.toHaveClass(/collapsed/);
  await expect(list).toHaveClass(/collapsed/);

  // The grab bars switch them too.
  await list.locator('.sheet-grab').click();
  await expect(info).toHaveClass(/collapsed/);
  await info.locator('.sheet-grab').click();
  await expect(info).not.toHaveClass(/collapsed/);
  await expect(list).toHaveClass(/collapsed/);

  // Closing the details gives the room back to the list.
  await info.getByRole('button', { name: 'Close' }).click();
  await expect(list).not.toHaveClass(/collapsed/);
});

test('a tapped button does not stay highlighted, and the bars are not selectable text', async ({ page }) => {
  await page.goto('./?lang=en');
  const now = page.getByRole('button', { name: 'Now' });
  await expect(now).toBeVisible();
  const background = () => now.evaluate((e) => getComputedStyle(e).backgroundColor);
  const before = await background();
  await now.tap();
  await page.waitForTimeout(300);
  // Touch screens keep :hover on the last element touched: hover styles apply only with a real pointer.
  expect(await background()).toBe(before);
  for (const bar of ['.toolbar', '.time-control']) {
    expect(await page.locator(bar).evaluate((e) => getComputedStyle(e).userSelect)).toBe('none');
  }
  // The date field stays editable.
  expect(await page.locator('#time-jump').evaluate((e) => getComputedStyle(e).userSelect)).not.toBe('none');
});

test('the guided tour: speed list, then the menu and the panel before the filters', async ({ page }) => {
  await page.goto('./?lang=en&tutorial=1');
  const card = page.locator('.tutorial .tutorial-card');
  // On phones the speed is a list.
  await expect(card).toContainText('choose ×10', { timeout: 30_000 });
  await page.locator('.time-control .rate-select').selectOption('10');
  await expect(card).toContainText('choose ×1000');
  await page.locator('.time-control .rate-select').selectOption('1000');
  await expect(card).toContainText('press Now');
  await page.locator('.time-control .now-button').tap();
  await expect(card).toContainText('Open the menu.', { timeout: 30_000 });
  await page.locator('.menu-toggle').tap();
  await expect(card).toContainText('Open the panel.');
  await page.locator('button[aria-controls="side-panel"]').tap();
  await expect(card).toContainText('Tick the International Space Station');
  // A sheet lowered during the tour: the whole of it is lit, and a tap anywhere on it raises it again.
  const sheet = page.locator('.side-panel.filters');
  await sheet.locator('.sheet-grab').dispatchEvent('click');
  await expect(sheet).toHaveClass(/collapsed/);
  await expect(card).toContainText('Expand the panel.');
  const box = await sheet.boundingBox();
  if (!box) throw new Error('no sheet');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height - 12);
  await expect(sheet).not.toHaveClass(/collapsed/);
  await expect(card).toContainText('Tick the International Space Station');
  await page.locator('#f-science-25544').tap();
  await expect(page.locator('#f-science-25544')).toBeChecked();
});

test('the open menu is compact and its icon centred', async ({ page }) => {
  await fakePhoneAr(page);
  for (const lang of ['en', 'fr']) {
    await page.goto(`./?lang=${lang}&view=solar`);
    const button = page.locator('.menu-toggle');
    await button.click();
    await expect(page.locator('.xr-button').first()).toBeVisible();
    const menu = await page.locator('.toolbar-menu').boundingBox();
    if (!menu) throw new Error('no menu');
    expect(menu.height).toBeLessThan(viewport(page).height * 0.32);
    const offset = await button.evaluate((b) => {
      const icon = b.querySelector('.menu-icon')?.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      if (!icon) return 99;
      return Math.max(
        Math.abs(icon.x + icon.width / 2 - r.x - r.width / 2),
        Math.abs(icon.y + icon.height / 2 - r.y - r.height / 2),
      );
    });
    expect(offset).toBeLessThan(0.6);
    // No label cut off.
    const cut = await page
      .locator('.toolbar-menu .btn:visible')
      .evaluateAll((all) => all.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent));
    expect(cut).toEqual([]);
    await noHorizontalOverflow(page);
  }
});

/** A phone's mixed reality without a phone: one view, looking level from 1.5 m up, drawn on the page's canvas. */
async function fakePhoneAr(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const y = 1.5;
    const at = (h: number): Float32Array =>
      new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, h, 0, 1]);
    const transform = {
      position: { x: 0, y, z: 0, w: 1 },
      orientation: { x: 0, y: 0, z: 0, w: 1 },
      matrix: at(y),
      inverse: { matrix: at(-y) },
    };
    class FakeLayer {
      framebuffer = null;
      constructor(
        _session: unknown,
        private readonly gl: WebGL2RenderingContext,
      ) {}
      get framebufferWidth(): number {
        return this.gl.drawingBufferWidth;
      }
      get framebufferHeight(): number {
        return this.gl.drawingBufferHeight;
      }
      getViewport(): object {
        return { x: 0, y: 0, width: this.framebufferWidth, height: this.framebufferHeight };
      }
    }
    Object.assign(window, { XRWebGLLayer: FakeLayer, XRWebGLBinding: undefined });
    WebGL2RenderingContext.prototype.makeXRCompatible = () => Promise.resolve();
    class FakeSession extends EventTarget {
      domOverlayState = { type: 'screen' };
      environmentBlendMode = 'alpha-blend';
      enabledFeatures = ['local-floor', 'dom-overlay'];
      inputSources = [];
      renderState: { baseLayer?: FakeLayer } = {};
      updateRenderState(s: object): void {
        Object.assign(this.renderState, s);
      }
      requestReferenceSpace(): Promise<EventTarget> {
        return Promise.resolve(new EventTarget());
      }
      requestAnimationFrame(cb: (t: number, frame: unknown) => void): number {
        return window.requestAnimationFrame((t) => {
          const f = 1 / Math.tan(Math.PI / 6);
          const aspect = window.innerWidth / window.innerHeight;
          const projectionMatrix = new Float32Array([
            f / aspect,
            0,
            0,
            0,
            0,
            f,
            0,
            0,
            0,
            0,
            -1,
            -1,
            0,
            0,
            -0.04,
            0,
          ]);
          const views = [{ eye: 'none', projectionMatrix, transform }];
          cb(t, { session: this, getViewerPose: () => ({ transform, views }) });
        });
      }
      cancelAnimationFrame(id: number): void {
        window.cancelAnimationFrame(id);
      }
      end(): Promise<void> {
        this.dispatchEvent(Object.assign(new Event('end'), { session: this }));
        return Promise.resolve();
      }
    }
    Object.defineProperty(navigator, 'xr', {
      configurable: true,
      value: {
        isSessionSupported: () => Promise.resolve(true),
        requestSession: (_mode: string, init: { domOverlay?: { root?: Element } }) => {
          document.documentElement.dataset['arRoot'] = init.domOverlay?.root?.id ?? '';
          return Promise.resolve(new FakeSession());
        },
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });
  });
}

test('mixed reality on a phone keeps the page over the camera', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await fakePhoneAr(page);
  await page.goto(`./?lang=en&view=solar&${FROZEN}`);
  await page.locator('.menu-toggle').tap();
  await page.getByRole('button', { name: 'Mixed reality' }).tap();
  await expect(page.locator('body')).toHaveClass(/xr-handheld/);
  await expect(page.locator('html')).toHaveAttribute('data-ar-root', 'app');
  await expect(page.locator('.time-control')).toBeVisible();

  // The Sun floats ahead of the phone, in the middle of the screen: a tap selects it, in the page's own panel.
  const { width, height } = viewport(page);
  await expect(async () => {
    await page.touchscreen.tap(width / 2, height / 2);
    await expect(page.locator('aside.info:visible .panel-title')).toHaveText('Sun', { timeout: 1000 });
  }).toPass({ timeout: 20_000 });

  // Windows open inside the overlay, not in the top layer (which the browser does not draw there).
  await page.locator('.menu-toggle').tap();
  await expect(page.locator('.photo-button')).toBeHidden();
  await page.getByRole('button', { name: 'About' }).tap();
  const about = page.locator('dialog.about[open]');
  await expect(about).toBeVisible();
  expect(await about.evaluate((d) => d.matches(':modal'))).toBe(false);
  await about.getByRole('button', { name: 'Close' }).tap();
  await expect(about).toHaveCount(0);

  await page.locator('.menu-toggle').tap();
  await page.getByRole('button', { name: 'Exit mixed reality' }).tap();
  await expect(page.locator('body')).not.toHaveClass(/xr-handheld/);
  await page.locator('.menu-toggle').tap();
  await expect(page.getByRole('button', { name: 'Mixed reality' })).toBeVisible();
  expect(errors).toEqual([]);
});
