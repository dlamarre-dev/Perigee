/**
 * Store images of the browser extension (extension/store/images/<lang>/): five 1280 × 800 screenshots, a 440 × 280
 * promo tile and a 1400 × 560 marquee, in English and French. Each screenshot is a neutral browser window: on the
 * left a view of the site (captured first, as the README pictures), on the right the extension's real side panel
 * (extension/dist served over HTTP, pointed at the dev server), with a headline.
 *
 * Needs the dev server (`npm run dev`), fresh data (`npm run data:pull`), the extension built (`npm run ext:build`)
 * and a GPU (Chromium with ANGLE/D3D11, so the high quality tier and its effects are on).
 *
 *   npx tsx tools/screenshots/store.ts [extension/store/images] [en,fr] [shot,shot…]
 */
import { createServer } from 'node:http';
import { mkdirSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium, type Browser, type Page } from '@playwright/test';

const out = process.argv[2] ?? 'extension/store/images';
const langs = (process.argv[3] ?? 'en,fr').split(',') as ('en' | 'fr')[];
const only = process.argv[4]?.split(',');
const SITE = 'http://localhost:5173/Perigee/';
const PORT = 5180;
const STATIC = `http://localhost:${PORT}/`;
const T = '2026-10-17T20:30:00Z';

// Window geometry of the screenshots (CSS px).
const W = 1280;
const H = 800;
const PANEL_W = 380;
const TOP_BAR = 70;
const SITE_W = W - 32 - PANEL_W;
const SITE_H = H - 32 - TOP_BAR;
/** The side panel is drawn at this scale, so its three slots fit the window. */
const PANEL_SCALE = 0.86;

interface Shot {
  readonly name: string;
  readonly headline: Record<'en' | 'fr', string>;
  readonly sub: Record<'en' | 'fr', string>;
  /** The site's view on the left. */
  readonly site: {
    readonly params: string;
    /** Simulation time; null for real time (current elements: no "stale" warning). */
    readonly t?: string | null;
    readonly wait?: number;
    readonly act?: (p: Page) => Promise<void>;
  };
  /** The panel's slots, and what to do in it once loaded. */
  readonly slots: string;
  readonly panel?: (frame: ReturnType<Page['frameLocator']>) => Promise<void>;
  readonly panelWait?: number;
}

const closeFilters = async (p: Page): Promise<void> => {
  await p
    .locator('.toolbar button[aria-controls="side-panel"]')
    .click()
    .catch(() => undefined);
};
const minimizeInfo = async (p: Page): Promise<void> => {
  await p
    .locator('.info:not([hidden]) .panel-minimize')
    .click()
    .catch(() => undefined);
};
async function drag(page: Page, x0: number, y0: number, x1: number, y1: number): Promise<void> {
  await page.mouse.move(x0, y0);
  await page.mouse.down();
  await page.mouse.move(x1, y1, { steps: 20 });
  await page.mouse.up();
}
const cx = SITE_W / 2;
const cy = SITE_H / 2;

const SHOTS: readonly Shot[] = [
  {
    name: 'iss',
    headline: { en: 'Track the ISS live', fr: 'Suivez l’ISS en direct' },
    sub: {
      en: 'Three objects of your choice, live, beside any page.',
      fr: 'Trois objets de votre choix, en direct, à côté de n’importe quelle page.',
    },
    site: {
      params: 'view=earth&sel=25544&follow=1',
      t: null,
      act: async (p) => {
        await closeFilters(p);
        await minimizeInfo(p);
        await p.waitForTimeout(8000);
        await drag(p, cx - 100, cy + 160, cx - 100, cy + 40);
      },
    },
    slots: '25544,48274,20580',
    panelWait: 16000,
  },
  {
    name: 'solar-system',
    headline: { en: 'The solar system in your side panel', fr: 'Le système solaire dans votre panneau' },
    sub: {
      en: 'Voyager 1, New Horizons and Parker Solar Probe, framed together in one click.',
      fr: 'Voyager 1, New Horizons et Parker Solar Probe, cadrés ensemble en un clic.',
    },
    site: {
      params: 'view=solar&sel=saturn&follow=1',
      act: async (p) => {
        await minimizeInfo(p);
        await p.waitForTimeout(8000);
        await drag(p, cx, cy + 40, cx, cy - 30);
      },
    },
    slots: 'voyager-1,new-horizons,parker-solar-probe',
    panelWait: 16000,
  },
  {
    name: 'search',
    headline: { en: 'Find any object from the first letter', fr: 'Trouvez un objet dès la première lettre' },
    sub: {
      en: 'By name, NORAD number, COSPAR or JPL Horizons id, among more than 16,000 objects.',
      fr: 'Par nom, numéro NORAD, identifiant COSPAR ou JPL Horizons, parmi plus de 16 000 objets.',
    },
    site: {
      params: 'view=solar&sel=moon:io&rate=0&hide=juno&follow=1',
      t: '2026-10-18T00:45:00Z',
      act: async (p) => {
        await minimizeInfo(p);
        await p.waitForTimeout(9000);
        await p.mouse.move(cx, cy);
        for (let i = 0; i < 2; i++) await p.mouse.wheel(0, 250);
        await p.waitForTimeout(2500);
        await drag(p, cx - 40, cy + 60, cx - 40, cy - 60);
      },
    },
    slots: ',25544,voyager-1',
    panel: async (f) => {
      await f.locator('.slot').first().locator('input').fill('star');
    },
    panelWait: 12000,
  },
  {
    name: 'moon',
    headline: { en: 'Missions around the Moon', fr: 'Les missions autour de la Lune' },
    sub: {
      en: 'Follow LRO, Danuri or Chandrayaan-2 in their own view, with their altitude and speed.',
      fr: 'Suivez LRO, Danuri ou Chandrayaan-2 dans leur propre vue, avec leur altitude et leur vitesse.',
    },
    site: {
      params: 'view=moon&sel=site:apollo-17&follow=1&rate=0',
      t: '2026-11-23T21:15:00Z',
      wait: 16000,
      act: async (p) => {
        await closeFilters(p);
        await minimizeInfo(p);
      },
    },
    slots: 'lro,danuri,chandrayaan-2',
    panel: async (f) => {
      await f.locator('.slot').first().locator('.follow').click();
    },
    panelWait: 16000,
  },
  {
    name: 'mars',
    headline: { en: 'Rovers and orbiters on Mars', fr: 'Rovers et orbiteurs sur Mars' },
    sub: {
      en: 'Positions computed in your browser from NASA, ESA and JPL public data.',
      fr: 'Positions calculées dans votre navigateur à partir des données publiques de la NASA, de l’ESA et du JPL.',
    },
    site: {
      params: 'view=mars&sel=site:curiosity-current&rate=0&follow=1',
      t: '2026-10-17T16:30:00Z',
      act: async (p) => {
        await closeFilters(p);
        await minimizeInfo(p);
        await p.waitForTimeout(10000);
        await p.mouse.move(cx, cy);
        await p.mouse.wheel(0, 200);
        await p.waitForTimeout(300);
        await drag(p, cx, cy + 120, cx, cy - 60);
        await p.waitForTimeout(8000);
      },
    },
    slots: 'mro,site:perseverance-current,exomars-tgo',
    panel: async (f) => {
      await f.locator('.slot').first().locator('.follow').click();
    },
    panelWait: 16000,
  },
];

// --- Static server: the built extension, and the composed pages ------------------------------------------------
const pages = new Map<string, string>();
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.md': 'text/markdown',
};
const dist = 'extension/dist';
if (!existsSync(join(dist, 'panel.html'))) throw new Error('Build the extension first: npm run ext:build');
const server = createServer((req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/');
  const page = pages.get(path);
  if (page !== undefined) {
    res.writeHead(200, { 'content-type': TYPES['.html'] ?? 'text/html' });
    res.end(page);
    return;
  }
  const file = normalize(join(dist, path));
  if (!file.startsWith(normalize(dist)) || !existsSync(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise<void>((resolve) => server.listen(PORT, resolve));

const font = (prefix: string): string => {
  const f = readdirSync(join(dist, 'assets')).find((n) => n.startsWith(prefix) && n.endsWith('.woff2'));
  if (!f) throw new Error(`font ${prefix} not in the build`);
  return `/assets/${f}`;
};
const FONTS = `
@font-face { font-family: Rajdhani; font-weight: 700; src: url(${font('rajdhani-latin-700')}) format('woff2'); }
@font-face { font-family: Rajdhani; font-weight: 600; src: url(${font('rajdhani-latin-600')}) format('woff2'); }
@font-face { font-family: Saira; font-weight: 400; src: url(${font('saira-semi-condensed-latin-400')}) format('woff2'); }
@font-face { font-family: Saira; font-weight: 600; src: url(${font('saira-semi-condensed-latin-600')}) format('woff2'); }
`;

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const panelUrl = (slots: string, lang: string): string =>
  `${STATIC}panel.html?site=${encodeURIComponent(SITE)}&slots=${encodeURIComponent(slots)}&lang=${lang}`;
const extName = { en: 'Perigee live tracker', fr: 'Périgée – suivi en direct' };

/** The browser window, a site picture on the left and the side panel on the right. */
function windowPage(lang: 'en' | 'fr', siteImg: string, shot: Shot): string {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  * { box-sizing: border-box; }
  body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: radial-gradient(circle at 30% 20%, #0d2236, #02050a 70%); font-family: Saira, sans-serif; color: #dbe8f3; }
  .win { position: absolute; left: 16px; top: 16px; width: ${W - 32}px; height: ${H - 32}px; border: 1px solid #22384c; border-radius: 10px; overflow: hidden; background: #0b141e; box-shadow: 0 20px 60px rgb(0 0 0 / 60%); }
  .bar { height: ${TOP_BAR}px; background: #101b27; border-bottom: 1px solid #22384c; }
  .tabs { height: 36px; display: flex; align-items: flex-end; gap: 8px; padding: 0 12px; }
  .lights { display: flex; gap: 7px; margin: 0 10px 12px 2px; }
  .lights i { width: 11px; height: 11px; border-radius: 50%; background: #2a3c4e; display: block; }
  .tab { height: 28px; padding: 0 14px; display: flex; align-items: center; gap: 8px; background: #0b141e; border-radius: 8px 8px 0 0; font-size: 12px; color: #c9d8e6; }
  .tab img { width: 14px; height: 14px; }
  .addr { height: 34px; display: flex; align-items: center; gap: 10px; padding: 0 14px; }
  .addr .url { flex: 1; height: 24px; border-radius: 12px; background: #0b141e; display: flex; align-items: center; padding: 0 14px; font-size: 12px; color: #93a8bb; }
  .addr .ext { width: 24px; height: 24px; border-radius: 6px; background: #1d3a52; display: grid; place-items: center; }
  .addr .ext img { width: 16px; height: 16px; }
  .content { position: absolute; top: ${TOP_BAR}px; left: 0; right: 0; bottom: 0; display: flex; }
  .site { width: ${SITE_W}px; height: ${SITE_H}px; position: relative; }
  .site img { display: block; width: 100%; height: 100%; }
  .head { position: absolute; left: 0; right: 0; bottom: 0; padding: 60px 28px 24px; background: linear-gradient(180deg, transparent, rgb(2 5 10 / 88%) 55%); }
  .head h1 { margin: 0; font-family: Rajdhani, sans-serif; font-weight: 700; font-size: 38px; letter-spacing: 0.06em; text-transform: uppercase; color: #9fe6ff; text-shadow: 0 0 14px rgb(90 215 255 / 45%); }
  .head p { margin: 4px 0 0; font-size: 16px; color: #dbe8f3; max-width: 760px; }
  .side { width: ${PANEL_W}px; border-left: 1px solid #22384c; background: #02050a; display: flex; flex-direction: column; }
  .side-head { height: 34px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border-bottom: 1px solid #22384c; font-size: 12px; color: #c9d8e6; background: #101b27; }
  .side-head img { width: 16px; height: 16px; }
  .side-head span { flex: 1; }
  .frame-box { flex: 1; position: relative; overflow: hidden; }
  .frame-box iframe { position: absolute; left: 0; top: 0; border: 0; width: ${PANEL_W / PANEL_SCALE}px; height: ${(SITE_H - 34) / PANEL_SCALE}px; transform: scale(${PANEL_SCALE}); transform-origin: 0 0; }
  </style></head><body>
  <div class="win">
    <div class="bar">
      <div class="tabs"><div class="lights"><i></i><i></i><i></i></div><div class="tab"><img src="/icons/icon-32.png" alt="">Perigee</div></div>
      <div class="addr"><div class="url">perigee.info</div><div class="ext"><img src="/icons/icon-32.png" alt=""></div></div>
    </div>
    <div class="content">
      <div class="site"><img src="${siteImg}" alt=""><div class="head"><h1>${esc(shot.headline[lang])}</h1><p>${esc(shot.sub[lang])}</p></div></div>
      <div class="side"><div class="side-head"><img src="/icons/icon-32.png" alt=""><span>${esc(extName[lang])}</span>✕</div>
        <div class="frame-box"><iframe id="panel" src="${panelUrl(shot.slots, lang)}"></iframe></div></div>
    </div>
  </div></body></html>`;
}

async function captureSite(browser: Browser, lang: 'en' | 'fr', site: Shot['site']): Promise<string> {
  const ctx = await browser.newContext({
    viewport: { width: SITE_W, height: SITE_H },
    timezoneId: 'America/Toronto',
    locale: lang === 'fr' ? 'fr-CA' : 'en-US',
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('site error', e.message));
  // Embedded backgrounds (tiles): without the embed's corner buttons.
  await p.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style');
      style.textContent = '.embed-actions { display: none !important; }';
      document.head.append(style);
    });
  });
  const t = site.t === null ? '' : `&t=${site.t ?? T}`;
  await p.goto(`${SITE}?${site.params}&lang=${lang}${t}`, { timeout: 120_000 });
  await p.waitForTimeout(site.wait ?? 9000);
  await site.act?.(p);
  await p.mouse.move(SITE_W - 1, cy);
  await p.waitForTimeout(3000);
  const png = await p.screenshot({ type: 'png' });
  await ctx.close();
  return `data:image/png;base64,${png.toString('base64')}`;
}

async function compose(browser: Browser, lang: 'en' | 'fr', shot: Shot, index: number): Promise<void> {
  const siteImg = await captureSite(browser, lang, shot.site);
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, timezoneId: 'America/Toronto' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('panel error', e.message));
  const path = `/__shot-${lang}-${shot.name}.html`;
  pages.set(path, windowPage(lang, siteImg, shot));
  await page.goto(`${STATIC}${path.slice(1)}`);
  const frame = page.frameLocator('#panel');
  await frame.locator('.slot .name').first().waitFor({ timeout: 60_000 });
  await page.waitForTimeout(4000);
  await shot.panel?.(frame);
  await page.waitForTimeout(shot.panelWait ?? 12000);
  await page.mouse.move(2, 2);
  const file = join(out, lang, `screenshot-${index + 1}-${shot.name}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 92 });
  console.log('shot', file);
  await ctx.close();
}

/** Promo tile (440 × 280) and marquee (1400 × 560): the icon, the name and a line over a site picture. */
async function tiles(browser: Browser, lang: 'en' | 'fr'): Promise<void> {
  const bg = await captureSite(browser, lang, { params: 'view=earth&embed=1', t: T });
  const line = {
    en: 'The ISS, Voyager 1, Mars orbiters: live, in your side panel',
    fr: 'L’ISS, Voyager 1, les orbiteurs martiens : en direct, dans votre panneau',
  };
  for (const [w, h, name, title, sub] of [
    [440, 280, 'promo-440x280', 25, 13],
    [1400, 560, 'marquee-1400x560', 64, 26],
  ] as const) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const path = `/__tile-${lang}-${name}.html`;
    pages.set(
      path,
      `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
      body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #02050a url(${bg}) center / cover; font-family: Saira, sans-serif; }
      .shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgb(2 5 10 / 92%), rgb(2 5 10 / 55%) 55%, transparent); }
      .box { position: absolute; left: ${w * 0.06}px; top: 50%; transform: translateY(-50%); width: ${w * 0.7}px; }
      .box img { width: ${title * 1.6}px; height: ${title * 1.6}px; display: block; margin-bottom: ${title * 0.3}px; }
      h1 { margin: 0; font-family: Rajdhani, sans-serif; font-weight: 700; font-size: ${title}px; line-height: 1.05; letter-spacing: 0.06em; text-transform: uppercase; color: #9fe6ff; text-shadow: 0 0 14px rgb(90 215 255 / 45%); }
      p { margin: ${title * 0.25}px 0 0; font-size: ${sub}px; line-height: 1.3; color: #dbe8f3; }
      </style></head><body><div class="shade"></div><div class="box"><img src="/icons/icon-128.png" alt=""><h1>${esc(extName[lang])}</h1><p>${esc(line[lang])}</p></div></body></html>`,
    );
    await page.goto(`${STATIC}${path.slice(1)}`);
    await page.waitForTimeout(1500);
    const file = join(out, lang, `${name}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 92 });
    console.log('tile', file);
    await ctx.close();
  }
}

const browser = await chromium.launch({
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
});
try {
  for (const lang of langs) {
    mkdirSync(join(out, lang), { recursive: true });
    for (const [i, shot] of SHOTS.entries())
      if (!only || only.includes(shot.name)) await compose(browser, lang, shot, i);
    if (!only || only.includes('tiles')) await tiles(browser, lang);
  }
} finally {
  await browser.close();
  server.close();
}
