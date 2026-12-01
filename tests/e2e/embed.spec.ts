import { expect, test } from '@playwright/test';

// An outside page embeds Perigee in an iframe and drives it with the perigee:v1 postMessage API.
test('embed mode answers the postMessage API', async ({ page, baseURL }) => {
  const src = new URL('./?embed=1&lang=en&t=2026-09-26T12:00:00Z&rate=0', baseURL).href;
  await page.setContent(`<!doctype html><body style="margin:0">
    <iframe id="p" src="${src}" style="width:800px;height:600px;border:0"></iframe>
    <script>
      window.events = [];
      const pending = new Map();
      let next = 1;
      addEventListener('message', (e) => {
        const m = e.data;
        if (!m || m.type !== 'perigee:v1') return;
        if (m.event) window.events.push(m);
        else pending.get(m.id)?.(m);
      });
      window.call = (method, params) => new Promise((resolve) => {
        const id = next++;
        pending.set(id, resolve);
        document.getElementById('p').contentWindow.postMessage({ type: 'perigee:v1', id, method, params }, '*');
      });
    </script></body>`);
  await page.waitForFunction(
    () => (window as unknown as { events: { event: string }[] }).events.some((e) => e.event === 'ready'),
    undefined,
    { timeout: 30_000 },
  );

  const frame = page.frameLocator('#p');
  await expect(frame.locator('.toolbar')).toBeHidden();
  await expect(frame.locator('.time-control')).toBeHidden();
  await expect(frame.locator('.embed-credit')).toHaveText(/Open in Perigee/);

  type Reply = { ok: boolean; result: Record<string, unknown>; error?: string };
  const call = (method: string, params?: unknown): Promise<Reply> =>
    page.evaluate(
      ([m, p]) => (window as unknown as { call: (m: unknown, p: unknown) => Promise<Reply> }).call(m, p),
      [method, params] as const,
    );

  const set = await call('set', { sel: '25544' });
  expect(set.ok).toBe(true);
  await expect.poll(async () => (await call('get')).result['sel'], { timeout: 20_000 }).toBe('25544');
  await expect(frame.locator('.embed-credit')).toHaveAttribute('href', /sel=25544/);

  const bad = await call('set', { view: 'venus' });
  expect(bad.ok).toBe(false);

  const shot = await call('snapshot', { kind: 'shown' });
  expect(shot.ok).toBe(true);
  expect(String(shot.result['dataUrl'])).toMatch(/^data:image\/png;base64,/);

  const details = await call('get', { details: true });
  const d = details.result['details'] as { id: string; position: { provenance: { model: string }[] } };
  expect(d.id).toBe('25544');
  expect(d.position.provenance[0]?.model).toMatch(/^sgp4/);

  // "Recenter" goes back to the link the frame opened with (no selection, same date).
  await frame.locator('.embed-recenter').click();
  await expect.poll(async () => (await call('get')).result['sel'], { timeout: 20_000 }).toBeNull();
  expect((await call('get')).result['time']).toMatch(/^2026-09-26T12:00/);
});

// The browser extension's panel: three tracked objects of different kinds over the Sun and planets only, framed
// together, then one followed in its own view.
test('embed mode draws tracked objects, fits and follows them', async ({ page, baseURL }) => {
  const src = new URL(
    './?embed=1&view=solar&bare=1&lang=en&t=2026-09-26T12:00:00Z&rate=0&trk=25544,voyager-1!ff00ff,lro',
    baseURL,
  ).href;
  await page.setContent(`<!doctype html><body style="margin:0">
    <iframe id="p" src="${src}" style="width:800px;height:600px;border:0"></iframe>
    <script>
      window.events = [];
      const pending = new Map();
      let next = 1;
      addEventListener('message', (e) => {
        const m = e.data;
        if (!m || m.type !== 'perigee:v1') return;
        if (m.event) window.events.push(m);
        else pending.get(m.id)?.(m);
      });
      window.call = (method, params) => new Promise((resolve) => {
        const id = next++;
        pending.set(id, resolve);
        document.getElementById('p').contentWindow.postMessage({ type: 'perigee:v1', id, method, params }, '*');
      });
    </script></body>`);
  await page.waitForFunction(
    () => (window as unknown as { events: { event: string }[] }).events.some((e) => e.event === 'ready'),
    undefined,
    { timeout: 30_000 },
  );
  type Reply = { ok: boolean; result: Record<string, unknown>; error?: string };
  const call = (method: string, params?: unknown): Promise<Reply> =>
    page.evaluate(
      ([m, p]) => (window as unknown as { call: (m: unknown, p: unknown) => Promise<Reply> }).call(m, p),
      [method, params] as const,
    );
  const frame = page.frameLocator('#p');

  const state = (await call('get')).result;
  expect(state['bare']).toBe(true);
  expect(state['track']).toEqual([
    { id: '25544', color: '#ffb020' },
    { id: 'voyager-1', color: '#ff00ff' },
    { id: 'lro', color: '#7dff6b' },
  ]);
  // Fitted, all three are in sight with their own colour (the ISS and LRO stand off the Earth on leaders).
  expect((await call('set', { fit: 'tracked' })).ok).toBe(true);
  await expect(frame.locator('.label.label-tracked[data-shown="true"]')).toHaveCount(3, { timeout: 20_000 });
  await expect(frame.locator('.label.label-tracked', { hasText: /voyager 1/i })).toHaveCSS(
    'color',
    'rgb(255, 0, 255)',
  );
  // No spacecraft of the view's own besides them.
  await expect(frame.locator('.label-mission[data-shown="true"]')).toHaveCount(0);

  // Following one switches to its view; the tracked list stays.
  expect((await call('set', { view: 'earth', sel: '25544', follow: true })).ok).toBe(true);
  await page.waitForFunction(
    () =>
      (window as unknown as { events: { event: string; data: { following: boolean } }[] }).events.some(
        (e) => e.event === 'following' && e.data.following,
      ),
    undefined,
    { timeout: 30_000 },
  );
  const after = (await call('get')).result;
  expect(after['view']).toBe('earth');
  expect((after['track'] as unknown[]).length).toBe(3);
  await expect(frame.locator('.embed-credit')).toHaveAttribute('href', /trk=25544/);
});
