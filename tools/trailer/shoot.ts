/**
 * Shoots scenes of the running site frame by frame (virtual time, so nothing shows while loading) into lossless-ish
 * clips, or a contact sheet to judge the framing.
 *
 *   npx tsx tools/trailer/shoot.ts --out=<dir> [--sheet=6] [--scenes=iss,apollo] [--formats=landscape] [--langs=en]
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type CDPSession, chromium, type Browser, type Frame } from '@playwright/test';
import sharp from 'sharp';
import { installDirector } from './director';
import { CLIPS, FPS, metrics, SIZES } from './format';
import {
  lerp,
  perLang,
  SCENES,
  smooth,
  type Format,
  type Lang,
  type RateChange,
  type Scene,
  type Take,
} from './scenes';
import { fetchProps, installHeadset, sceneUrl, startStage } from './stage';
import { installVirtualClock } from './virtualClock';

const SITE = process.env['PERIGEE_SITE'] ?? 'http://localhost:5173/Perigee/';
const arg = (name: string): string | undefined =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

const CLEAN_CSS = '#app > *:not(#viewport, .label-layer) { display: none !important; }';
const NO_LABELS_CSS = '#viewport > *:not(canvas), .label-layer { display: none !important; }';
/**
 * Sizes of the app's points. The waypoint markers are multiplied by the pixel ratio twice (three.js, then their own
 * shader): divided here once, they keep the size they have on an ordinary screen. Portrait pixels are large: the
 * rest is reduced there.
 */
const POINTS: Record<Format, (scale: number) => readonly [markers: number, dots: number, reticle: number]> = {
  landscape: (scale) => [1.35 / scale, 1, 0.9],
  portrait: (scale) => [1 / scale, 0.5, 0.65],
};
/** The labels as on a wider screen, like the markers. */
const LABELS_CSS: Record<Format, string> = {
  landscape: '.label { font-size: 10px !important; }',
  portrait: '.label { font-size: 9px !important; padding: 0 4px !important; }',
};

type Props = Awaited<ReturnType<typeof fetchProps>>;
/** Which way the room's photograph faces when the visitor looks straight ahead (rad). */
const ROOM_YAW = 1.15;

type W = Record<string, (...a: unknown[]) => unknown>;

/** Empty date fields as a French browser words them (aaaa-mm-jj): Chromium has no Canadian French of its own. */
async function frenchDateField(cdp: CDPSession): Promise<void> {
  await cdp.send('DOM.enable');
  const { nodes } = await cdp.send('DOM.getFlattenedDocument', { depth: -1, pierce: true });
  const words: Record<string, string> = { yyyy: 'aaaa', dd: 'jj' };
  for (const n of nodes) {
    const word = n.nodeType === 3 ? words[n.nodeValue] : undefined;
    if (!word) continue;
    const { object } = await cdp.send('DOM.resolveNode', { nodeId: n.nodeId });
    if (!object.objectId) continue;
    await cdp.send('Runtime.callFunctionOn', {
      objectId: object.objectId,
      functionDeclaration: 'function (w) { this.data = w; }',
      arguments: [{ value: word }],
    });
  }
}

/** The camera's room: the stage page and the app inside turn together. */
async function openScene(
  browser: Browser,
  scene: Scene,
  format: Format,
  lang: Lang,
  scale: number,
  props: Props,
) {
  const size = SIZES[format];
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: scale,
    timezoneId: 'America/Toronto',
    locale: lang === 'fr' ? 'fr-CA' : 'en-US',
  });
  // tsx keeps function names with a helper the page does not have.
  await context.addInitScript('globalThis.__name = (f) => f');
  await context.addInitScript(installVirtualClock, Date.parse(scene.time));
  await context.addInitScript(installDirector);
  // The same clouds in every scene, so the Earth carries over the cuts.
  await context.addInitScript("sessionStorage.setItem('perigee-cloud-seed', '20261226')");
  if (scene.xr) {
    await context.addInitScript({ path: props.iwer });
    await context.addInitScript<'vr' | 'phone'>(installHeadset, scene.stage === 'phone' ? 'phone' : 'vr');
  }
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', metrics(format, scale));
  page.on('pageerror', (e) => console.log(scene.id, 'page error:', e.message));
  const pending = new Set<unknown>();
  page.on('request', (r) => pending.add(r));
  page.on('requestfinished', (r) => pending.delete(r));
  page.on('requestfailed', (r) => pending.delete(r));
  // The view inside the extension's panel, given the test hooks too.
  await page.route(
    (u) => u.href.startsWith(SITE) && u.searchParams.has('embed') && !u.searchParams.has('e2e'),
    (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      return route.fulfill({
        status: 302,
        headers: { location: `${route.request().url()}&e2e&quality=high` },
      });
    },
  );
  // The same cloud map, seeded into a cover twice as fine: at 4k, its edges show as blocks from the ISS's height.
  await page.route('**/src/render/clouds.ts*', async (route) => {
    const r = await route.fetch();
    const body = await r.text();
    const finer = body
      .replace('MAX_BAKE_WIDTH = 4096', 'MAX_BAKE_WIDTH = 16384')
      .replace('image?.width ?? 2048', '4 * (image?.width ?? 2048)');
    if (finer.length === body.length) throw new Error('clouds.ts changed: the finer cover is gone');
    await route.fulfill({ response: r, body: finer });
  });
  // The star map's dots are too large on a narrow screen.
  if (format === 'portrait')
    await page.route('**/src/ui/StarMap.ts*', async (route) => {
      const r = await route.fetch();
      const body = await r.text();
      const finer = body.replace('const DOT_PX = 5', 'const DOT_PX = 3').replace('DOT_PX = 11', 'DOT_PX = 7');
      if (finer === body) throw new Error('StarMap.ts changed: its dots are not reduced');
      await route.fulfill({ response: r, body: finer });
    });
  if (scene.noPluto)
    await page.route('**/src/astro/planets.ts*', async (route) => {
      const r = await route.fetch();
      const body = `${await r.text()}\nPLANETS.splice(PLANETS.findIndex((p) => p.id === 'pluto'), 1);`;
      await route.fulfill({ response: r, body });
    });
  await page.goto(sceneUrl(scene, SITE, lang, format), { timeout: 120_000 });
  const findApp = async (): Promise<Frame> => {
    for (let i = 0; i < 300; i++) {
      for (const f of page.frames())
        if (await f.evaluate(() => '__perigeeShell' in window).catch(() => false)) return f;
      await page.waitForTimeout(200);
    }
    throw new Error(`${scene.id}: the app did not start`);
  };
  let app = await findApp();
  if (scene.stageClick) {
    await page.waitForTimeout(6000);
    await page.frameLocator('iframe').locator(scene.stageClick).first().dispatchEvent('click');
    await page.waitForTimeout(6000);
    app = await findApp();
  }
  if (!scene.ui) await app.addStyleTag({ content: CLEAN_CSS + (scene.labels ? '' : NO_LABELS_CSS) });
  await app.addStyleTag({
    content: `.embed-actions, .toast, .embed-link { display: none !important; } ${LABELS_CSS[format]} ${scene.css ?? ''}`,
  });
  /** Calls a page function of the director or the stage in a frame. */
  const call = (f: Frame, name: string, ...args: unknown[]): Promise<unknown> =>
    f.evaluate(([n, a]) => (window as unknown as W)[n]?.(...a), [name, args] as [string, unknown[]]);
  const quiet = async (maxMs: number): Promise<void> => {
    const until = Date.now() + maxMs;
    let since = Date.now();
    while (Date.now() < until && Date.now() - since < 1200) {
      if (pending.size > 0) since = Date.now();
      await page.waitForTimeout(50);
    }
  };
  await call(app, '__sharp', scale);
  await quiet(20_000);
  await page.waitForTimeout(2500);
  for (const selector of scene.prepare ?? []) {
    const target = app.locator(selector).first();
    if (await target.isVisible()) await target.click();
  }
  // Left on the button, the pointer would make it blink.
  if (scene.prepare) await page.mouse.move(size.width / 2, size.height / 2);
  const take = (s: number): Take => ({
    lang,
    format,
    s,
    u: s / scene.durationS,
    tall: format === 'portrait',
  });
  const fovy = scene.stage === 'phone' ? ((await page.evaluate('window.__phoneFov')) as number) : undefined;
  const pose = async (s: number, cut = false): Promise<void> => {
    if (scene.xr) {
      const { head, left, right } = scene.xr(take(s));
      await call(app, '__device', { ...head, ...(fovy ? { fovy } : {}) }, left, right);
      if (scene.stage === 'phone') await call(page.mainFrame(), '__room', head.yaw + ROOM_YAW, head.pitch);
    }
    if (scene.pose) await call(app, '__pose', scene.pose(take(s)), cut || scene.noWarp === true);
    if (scene.stage) await call(page.mainFrame(), '__stage', s / scene.durationS, s);
  };
  // No panel of the page to mirror in the headset: only its dock shows.
  if (scene.xr && !scene.stage)
    await app.evaluate(() => document.querySelectorAll('.side-panel').forEach((el) => el.remove()));
  if (scene.xr) {
    // The anchor is where the visitor looks when the session starts: straight ahead.
    await call(app, '__device', { p: [0, 1.6, 0], yaw: 0, pitch: 0, ...(fovy ? { fovy } : {}) });
    await call(app, '__xrSharp', true);
    await app.evaluate(
      (i) => [...document.querySelectorAll<HTMLElement>('.xr-button')][i]?.click(),
      scene.stage === 'phone' ? 1 : 0,
    );
    await page.waitForTimeout(3000);
    await call(app, '__xrSharp', false);
    // Screen-sized points keep their size at the output's resolution (the dev server hands out the app's own module).
    if (scene.stage !== 'phone')
      await app.evaluate(
        async (r) => {
          const path = '/Perigee/src/render/pixelRatio.ts';
          const m = (await import(/* @vite-ignore */ path)) as { PIXEL_RATIO_UNIFORM: { value: number } };
          m.PIXEL_RATIO_UNIFORM.value = r;
        },
        scale * (format === 'portrait' ? 0.55 : 1),
      );
    await page.waitForTimeout(500);
  }
  for (const u of scene.rehearse ?? [0, 1]) {
    await pose(u * scene.durationS, true);
    await page.waitForTimeout(700);
    await quiet(12_000);
  }
  if (lang === 'fr') await frenchDateField(cdp);
  await pose(0, true);
  await page.waitForTimeout(800);
  // The finest maps and model the site has, all of them drawn before the first frame.
  const wantsGlobe = /view=(earth|moon|mars)/.test(scene.query) && !scene.stage;
  let detail = { maps: [] as number[], high: false };
  for (let i = 0; i < 120; i++) {
    // An embedded frame may sleep: its loop is turned by hand.
    await call(app, '__tick', 100);
    detail = (await call(app, '__detail')) as typeof detail;
    const wide = detail.maps.filter((m) => m >= 8192).length;
    if (pending.size === 0 && wide > 0 && (!scene.highModel || detail.high) && i > (wantsGlobe ? 12 : 4))
      break;
    await page.waitForTimeout(500);
  }
  if (scene.highModel && !detail.high) throw new Error(`${scene.id}: no full-quality model`);
  if (!detail.maps.some((m) => m >= 8192)) throw new Error(`${scene.id}: no 8k map`);
  await quiet(10_000);
  const tick = async (ms: number, times = 1): Promise<void> => {
    if (scene.noLines) await call(app, '__noLines', scene.noMarkers === true);
    if (!scene.xr) await call(app, '__markers', ...POINTS[format](scale));
    if (/view=(moon|mars)/.test(scene.query)) await call(app, '__ground');
    for (const f of page.frames())
      await f.evaluate(
        ([m, n]) => {
          for (let i = 0; i < n; i++) (window as unknown as W)['__tick']?.(m);
        },
        [ms, times] as const,
      );
  };
  for (const f of page.frames()) await call(f, '__freeze');
  const startClock = (rate: number): Promise<unknown> =>
    app.evaluate(
      ([time, r]) => {
        const { clock } = (
          window as unknown as {
            __perigeeShell: { clock: { jumpTo(d: Date): void; setRate(r: number): void } };
          }
        ).__perigeeShell;
        clock.jumpTo(new Date(time));
        clock.setRate(r);
      },
      [scene.time, rate] as const,
    );
  await startClock(0);
  await tick(1000 / 60, 30);
  await page.waitForTimeout(300);
  // Twice: the time bar settles on the rate, then the scene starts on its date.
  const rate = scene.query.includes('rate=0') ? 0 : (scene.rate ?? 1);
  await startClock(rate);
  await tick(1000 / 60, 40);
  await page.waitForTimeout(300);
  await startClock(rate);
  if (scene.wheel) {
    await page.mouse.move(size.width / 2, size.height / 2);
    await page.mouse.wheel(0, scene.wheel);
    await tick(1000 / 60, 60);
  }
  const picked = new Set<RateChange>();
  if (scene.drag) {
    await page.mouse.move(scene.drag.from[0] * size.width, scene.drag.from[1] * size.height);
    await page.mouse.down();
  }
  /** The pointer glides to the next rate and presses it. */
  const pointer = async (s: number): Promise<void> => {
    const rates = scene.rates ?? [];
    const next = rates.find((r) => r.at > s) ?? rates.at(-1);
    if (!next) return;
    const previous = rates[rates.indexOf(next) - 1];
    const to = (await call(app, '__rate', next.rate, false)) as [number, number];
    const from: [number, number] = previous
      ? ((await call(app, '__rate', previous.rate, false)) as [number, number])
      : [to[0] - 90, to[1] - 150];
    const t0 = previous?.at ?? -0.25;
    const k = smooth((s - t0 - 0.15) / Math.max(0.1, next.at - t0 - 0.2));
    const last = [...rates].reverse().find((r) => r.at <= s);
    const press = last ? Math.min(1, (s - last.at) / 0.4) : 0;
    await call(app, '__cursor', lerp(from[0], to[0], k), lerp(from[1], to[1], k), press, 1);
  };
  /** Advances to the instant `s` of the scene and waits until what it shows is loaded. */
  const advance = async (s: number, dtMs: number): Promise<void> => {
    for (const r of scene.rates ?? [])
      if (s >= r.at && !picked.has(r)) {
        picked.add(r);
        await call(app, '__rate', r.rate, true);
      }
    if (scene.rates) await pointer(s);
    if (scene.drag) {
      const k = smooth((s / scene.durationS) * 0.94 + 0.03);
      const { from, to } = scene.drag;
      await page.mouse.move(lerp(from[0], to[0], k) * size.width, lerp(from[1], to[1], k) * size.height);
    }
    await pose(s);
    await tick(dtMs);
    if (scene.settle) await tick(0, scene.settle);
    const until = Date.now() + 4000;
    while (pending.size > 0 && Date.now() < until) {
      await page.waitForTimeout(8);
      await tick(0, pending.size === 0 ? 4 : 1);
    }
  };
  return { page, cdp, advance, close: () => context.close() };
}

/** The page as drawn, in device pixels. */
export async function grab(cdp: CDPSession): Promise<Buffer> {
  const r = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  return Buffer.from(r.data, 'base64');
}

/** An encoder fed with PNG frames; the clip only gets its name once complete. */
export function clipWriter(path: string, codec: readonly string[]) {
  const partial = path.replace(/(\.\w+)$/, '.partial$1');
  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-framerate',
      String(FPS),
      '-threads',
      '3',
      '-c:v',
      'png',
      '-i',
      '-',
      ...codec,
      partial,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  return {
    write: async (png: Buffer): Promise<void> => {
      if (!ff.stdin.write(png)) await once(ff.stdin, 'drain');
    },
    end: async (): Promise<void> => {
      ff.stdin.end();
      const [code] = (await once(ff, 'close')) as [number];
      if (code !== 0) throw new Error(`ffmpeg failed on ${path}`);
      renameSync(partial, path);
    },
  };
}

/** Near-lossless intermediate (BT.709). */
export const CLIP_CODEC = [
  '-vf',
  'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-c:v',
  'libx264',
  '-preset',
  'ultrafast',
  // No look-ahead: 4K frames waiting in the encoder cost gigabytes.
  '-tune',
  'zerolatency',
  '-crf',
  '7',
  '-threads',
  '4',
  '-colorspace',
  'bt709',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
] as const;

async function sheet(
  browser: Browser,
  scene: Scene,
  format: Format,
  lang: Lang,
  out: string,
  props: Props,
  count: number,
) {
  const scale = SIZES[format].scale;
  const shot = await openScene(browser, scene, format, lang, scale, props);
  const w = format === 'landscape' ? 860 : 432;
  const h = format === 'landscape' ? 484 : 768;
  const tiles = [];
  const cols = format === 'landscape' ? 3 : count;
  let last = 0;
  for (let i = 0; i < count; i++) {
    const s = (scene.durationS * i) / (count - 1);
    // Several steps between two pictures, so what depends on the camera's speed behaves as in the film.
    const steps = 6;
    for (let k = 1; k <= steps; k++)
      await shot.advance(last + ((s - last) * k) / steps, ((s - last) * 1000) / steps);
    last = s;
    await shot.page.waitForTimeout(150);
    await shot.advance(s, 0);
    tiles.push({
      input: await sharp(await grab(shot.cdp))
        .resize(w, h)
        .toBuffer(),
      left: (i % cols) * w,
      top: Math.floor(i / cols) * h,
    });
  }
  await shot.close();
  const image = await sharp({
    create: { width: cols * w, height: Math.ceil(count / cols) * h, channels: 3, background: '#000' },
  })
    .composite(tiles)
    .jpeg({ quality: 88 })
    .toBuffer();
  writeFileSync(join(out, `sheet-${format}-${scene.id}-${lang}.jpg`), image);
}

async function film(
  browser: Browser,
  scene: Scene,
  format: Format,
  lang: Lang,
  out: string,
  props: Props,
): Promise<void> {
  const path = join(out, CLIPS, format, `${scene.id}${perLang(scene) ? `-${lang}` : ''}.mkv`);
  if (existsSync(path) && !process.argv.includes('--force')) return;
  mkdirSync(join(out, CLIPS, format), { recursive: true });
  const shot = await openScene(browser, scene, format, lang, SIZES[format].scale, props);
  const clip = clipWriter(path, CLIP_CODEC);
  const frames = Number(arg('frames') ?? Math.round(scene.durationS * FPS));
  const started = Date.now();
  for (let i = 0; i < frames; i++) {
    await shot.advance(i / FPS, 1000 / FPS);
    await clip.write(await grab(shot.cdp));
  }
  await clip.end();
  await shot.close();
  console.log(path, `${frames} frames, ${Math.round((Date.now() - started) / frames)} ms each`);
}

const out = arg('out') ?? '';
if (!out) throw new Error('--out=<dir> is required (outside the repository)');
mkdirSync(out, { recursive: true });
const only = arg('scenes')?.split(',');
const formats = (arg('formats') ?? 'landscape,portrait').split(',') as Format[];
const langs = (arg('langs') ?? 'en,fr').split(',') as Lang[];
const props = await fetchProps(out);
const stage = await startStage(props.room, SITE);
const n = Number(arg('sheet') ?? 0);
for (const lang of langs) {
  // The browser's own language: native fields (the date's yyyy-mm-dd, aaaa-mm-jj) follow it, not the page's.
  const browser = await chromium.launch({
    args: [
      '--use-angle=d3d11',
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      `--lang=${lang === 'fr' ? 'fr-CA' : 'en-US'}`,
    ],
  });
  for (const scene of SCENES) {
    if ((only && !only.includes(scene.id)) || (!perLang(scene) && lang !== langs[0])) continue;
    for (const format of formats)
      await (
        n
          ? sheet(browser, scene, format, lang, out, props, n)
          : film(browser, scene, format, lang, out, props)
      ).catch((e: unknown) => {
        console.log('FAILED', String(e).slice(0, 400));
        process.exitCode = 1;
      });
  }
  await browser.close();
}
stage.close();
process.exit(process.exitCode ?? 0);
