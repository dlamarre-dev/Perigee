import { expect, test, type Page } from '@playwright/test';

/** A headset's browser, as far as detection goes: sessions supported, none granted (no device here). */
async function fakeHeadset(page: Page, modes: readonly string[]): Promise<void> {
  await page.addInitScript((supported: readonly string[]) => {
    Object.defineProperty(navigator, 'xr', {
      configurable: true,
      value: {
        isSessionSupported: (mode: string) => Promise.resolve(supported.includes(mode)),
        requestSession: () => Promise.reject(new Error('no headset')),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });
  }, modes);
}

test('no headset button without WebXR sessions', async ({ page }) => {
  await page.goto('./?lang=en');
  await expect(page.locator('#viewport canvas')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('.xr-button')).toHaveCount(2);
  for (const button of await page.locator('.xr-button').all()) await expect(button).toBeHidden();
});

test('a headset gets the VR buttons and the welcome choice', async ({ page }) => {
  await fakeHeadset(page, ['immersive-vr', 'immersive-ar']);
  await page.goto('./?lang=en&welcome=1');
  const welcomeXr = page.getByRole('button', { name: 'Explore in VR' });
  await expect(welcomeXr).toBeVisible();
  await expect(page.locator('.xr-button', { hasText: 'Enter VR' })).not.toHaveAttribute('hidden');
  await expect(page.locator('.xr-button', { hasText: 'Mixed reality' })).not.toHaveAttribute('hidden');
  // No device behind the fake: the session is refused and the page says so.
  await welcomeXr.click();
  await expect(page.locator('.toast')).toHaveText('The headset session could not start.');
});
