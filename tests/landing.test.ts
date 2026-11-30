import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseSetParams } from '../src/app/embedApi';
import { resolve } from '../src/engine/objects';
import { nightPath, subsolarPoint, trackPath } from '../src/landing/GroundTrackMap';
import { forgetPlace, loadPlace, OBSERVER_KEY, roundPlace, savePlace } from '../src/landing/observer';
import {
  CREDITS_PATHS,
  listedObjects,
  renderAll,
  renderSitemap,
  topicCatalogueDate,
  viewQuery,
} from '../src/landing/render';
import { THEMES, TOPICS, themePath, topicPath } from '../src/landing/topics';

class MemoryStorage {
  private readonly map = new Map<string, string>();
  getItem(k: string): string | null {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, v);
  }
  removeItem(k: string): void {
    this.map.delete(k);
  }
}

const CTX = { site: 'https://perigee.info/', base: '/', version: '9.9.9' };
const TEMPLATE = readFileSync('landing.html', 'utf8');

describe('landing topics', () => {
  it('have unique ids and slugs, complete texts and known themes', () => {
    expect(TOPICS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const lang of ['en', 'fr'] as const) {
      expect(new Set(TOPICS.map((t) => t.slug[lang])).size).toBe(TOPICS.length);
      for (const t of TOPICS) {
        expect(t.slug[lang]).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(t.question[lang].length).toBeGreaterThan(10);
        expect(t.description[lang].length, `${t.id} description`).toBeLessThanOrEqual(170);
        expect(t.intro[lang].split(/\s+/).length, `${t.id} intro`).toBeGreaterThanOrEqual(70);
        expect(t.faq.length).toBeGreaterThanOrEqual(2);
        // The static answer line: one sentence, no em dash, before the live one replaces it.
        expect(t.lead[lang].length, `${t.id} lead`).toBeGreaterThan(40);
        expect(t.lead[lang]).not.toContain('—');
      }
    }
    for (const t of TOPICS) expect(THEMES.map((x) => x.id)).toContain(t.theme);
  });

  it('name objects the catalogues know, and related topics that exist', () => {
    for (const t of TOPICS) {
      for (const id of [t.target, ...(t.targets ?? [])].filter((x): x is string => !!x)) {
        expect(() => resolve(id), `${t.id}: ${id}`).not.toThrow();
      }
      for (const r of t.related)
        expect(
          TOPICS.map((x) => x.id),
          `${t.id} → ${r}`,
        ).toContain(r);
      if (t.kind === 'around' || t.kind === 'bodies' || t.kind === 'sites')
        expect(listedObjects(t).length, t.id).toBeGreaterThan(0);
    }
  });

  it('link to the app view in embed mode', () => {
    expect(viewQuery({ view: 'earth', sel: '25544', follow: true }, 'fr', true)).toBe(
      '?sel=25544&lang=fr&follow=1&embed=1',
    );
    // Around the Earth: the launch-site markers off.
    expect(viewQuery({ view: 'earth', sel: '25544', follow: true, hideLaunchSites: true }, 'en', true)).toBe(
      '?sel=25544&ls=0&lang=en&follow=1&embed=1',
    );
    for (const t of TOPICS.filter((x) => x.theme === 'earth'))
      expect(new URLSearchParams(viewQuery(t.view, 'en', true)).get('ls'), t.id).toBe('0');
    expect(viewQuery({ view: 'solar', params: { candidates: '1' } }, 'en', false)).toBe(
      '?view=solar&candidates=1&lang=en',
    );
    // The Apollo sites alone: the spacecraft around the Moon hidden, from the catalogue.
    const apollo = new URLSearchParams(viewQuery({ view: 'moon', hideMissions: true }, 'en', true));
    expect(apollo.get('hide')?.split(',')).toEqual(
      expect.arrayContaining(['lro', 'danuri', 'chandrayaan-2']),
    );
    // A page about one spacecraft hides the others, not it, nor the dwarf planets.
    const hide = new URLSearchParams(
      viewQuery({ view: 'solar', sel: 'voyager-1', hideMissions: true }, 'en', true),
    )
      .get('hide')
      ?.split(',');
    expect(hide).toContain('voyager-2');
    expect(hide).not.toContain('voyager-1');
    expect(hide).not.toContain('ceres');
  });
});

describe('landing pages', () => {
  const pages = renderAll(TEMPLATE, CTX);

  it('are written for every topic and language, plus the two indexes, the sections and the credits', () => {
    expect(pages.size).toBe(TOPICS.length * 2 + THEMES.length * 2 + 4);
    expect(pages.has('en/where-is-the-iss/index.html')).toBe(true);
    expect(pages.has('fr/ou-est-la-station-spatiale/index.html')).toBe(true);
    expect(pages.has('fr/index.html')).toBe(true);
    // Every credit of the About dialog is on the credits page; the other pages only link to it.
    const credits = pages.get(`${CREDITS_PATHS.fr}index.html`) ?? '';
    expect(credits).toContain('Solar System Scope (INOVE)');
    expect(credits).toContain('Saira, Omnibus-Type (OFL-1.1)');
    const topic = pages.get('fr/ou-est-la-station-spatiale/index.html') ?? '';
    expect(topic).toContain(`href="/${CREDITS_PATHS.fr}"`);
    expect(topic).not.toContain('Solar System Scope');
  });

  it('give each section a page with its topics only, linked from the index', () => {
    const hub = pages.get('fr/index.html') ?? '';
    for (const theme of THEMES) expect(hub).toContain(`href="/${themePath(theme, 'fr')}"`);
    const moon = THEMES.find((t) => t.id === 'moon');
    if (!moon) throw new Error('no moon theme');
    const html = pages.get(`${themePath(moon, 'fr')}index.html`) ?? '';
    expect(html).toContain('<h1>La Lune</h1>');
    expect(html).toContain('href="/fr/">← Tous les guides');
    expect(html).toContain('hreflang="en" href="https://perigee.info/en/the-moon/"');
    for (const t of TOPICS) {
      if (t.theme === 'moon') expect(html).toContain(`href="/${topicPath(t, 'fr')}"`);
      else expect(html).not.toContain(`href="/${topicPath(t, 'fr')}"`);
    }
  });

  it('carry their title, canonical, hreflang pair and structured data', () => {
    const html = pages.get('fr/ou-est-la-station-spatiale/index.html') ?? '';
    expect(html).toContain('<html lang="fr"');
    expect(html).toContain('<title>Où est la Station spatiale internationale ? | Périgée</title>');
    expect(html).toContain(
      '<link rel="canonical" href="https://perigee.info/fr/ou-est-la-station-spatiale/">',
    );
    expect(html).toContain('hreflang="en" href="https://perigee.info/en/where-is-the-iss/"');
    expect(html).toContain('hreflang="x-default" href="https://perigee.info/en/where-is-the-iss/"');
    // The 3D view loads only once the page has (src/landing/main.ts): its address waits in data-src.
    expect(html).toContain('data-src="/?sel=25544&amp;ls=0&amp;lang=fr&amp;follow=1&amp;embed=1"');
    expect(html).not.toMatch(/<iframe src=/);
    // The answer line starts with the topic's static sentence, never a "Computing…" placeholder.
    expect(html).toContain(`<span id="lp-answer-text">${TOPICS[0]?.lead.fr.replace(/'/g, '&#39;')}</span>`);
    expect(html).not.toContain('…</span>');
    expect(html).toContain('id="lp-locate"');
    expect(html).toContain('href="/confidentialite.html"');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) =>
      JSON.parse(m[1] ?? ''),
    );
    // Without a capture of the view, the shared image, and no page image (the ISS has a 3D model, no photo); Psyche's photo.
    expect(html).toContain('<meta property="og:image" content="https://perigee.info/og-image.jpg">');
    expect(blocks[0].primaryImageOfPage).toBeUndefined();
    const psyche = pages.get('en/where-is-psyche/index.html') ?? '';
    const psychePage = JSON.parse(
      /<script type="application\/ld\+json">(.*?)<\/script>/.exec(psyche)?.[1] ?? '{}',
    ) as { primaryImageOfPage?: unknown };
    expect(psychePage.primaryImageOfPage).toEqual({
      '@type': 'ImageObject',
      url: expect.stringMatching(/^https:\/\/perigee\.info\/images\/.+\.webp$/),
    });
    expect(blocks.map((b: { '@type': string }) => b['@type'])).toEqual([
      'WebPage',
      'BreadcrumbList',
      'FAQPage',
    ]);
    expect(html).not.toMatch(/<!--lp:/);
  });

  it('use the topic capture for sharing and as the view poster when there is one', () => {
    const html =
      renderAll(TEMPLATE, { ...CTX, assets: { 'landing/og/en/voyager-1.jpg': 'abc123' } }).get(
        'en/how-far-is-voyager-1/index.html',
      ) ?? '';
    expect(html).toContain(
      '<meta property="og:image" content="https://perigee.info/landing/og/en/voyager-1.jpg?v=abc123">',
    );
    expect(html).toMatch(/<meta property="og:image:alt" content="[^"]+">/);
    expect(html).toMatch(/<meta name="twitter:image:alt" content="[^"]+">/);
    expect(html).toContain('<img class="lp-poster" src="/landing/og/en/voyager-1.jpg?v=abc123"');
  });

  it('only ask for the place where it is used', () => {
    expect(pages.get('en/how-far-is-voyager-1/index.html')).not.toContain('id="lp-locate"');
    expect(pages.get('en/what-is-in-the-sky-tonight/index.html')).toContain('id="lp-locate"');
  });

  it('show the eclipse page’s map in place of the 3D view, with the place', () => {
    const html = pages.get('fr/prochaine-eclipse/index.html') ?? '';
    expect(html).toContain('id="lp-eclipse-map"');
    expect(html).toContain('id="lp-eclipse-here"');
    expect(html).not.toContain('<iframe');
    expect(html).toContain('id="lp-locate"');
    expect(html).toContain('Donnez votre position pour vous situer sur la carte');
  });

  it('are all in the sitemap with their alternates', () => {
    const xml = renderSitemap({ ...CTX, landingDate: '2026-01-01' }, '2026-10-30');
    for (const t of TOPICS) {
      expect(xml).toContain(`<loc>https://perigee.info/${topicPath(t, 'en')}</loc>`);
      expect(xml).toContain(`<loc>https://perigee.info/${topicPath(t, 'fr')}</loc>`);
    }
    expect(xml).toContain('<loc>https://perigee.info/</loc>');
    expect(xml).not.toMatch(/<loc>[^<]*\?/);
    expect(xml).toContain('<loc>https://perigee.info/fr/</loc>');
    expect(xml).toContain(`<loc>https://perigee.info/${CREDITS_PATHS.en}</loc>`);
    // Each page carries its own date: its texts' or its catalogue entries' latest verification, not the build's.
    const lastmodOf = (path: string): string | undefined =>
      new RegExp(String.raw`<loc>https://perigee\.info/${path}</loc>[\s\S]*?<lastmod>([^<]+)</lastmod>`).exec(
        xml,
      )?.[1];
    const voyager = TOPICS.find((t) => t.id === 'voyager-1');
    const planets = TOPICS.find((t) => t.id === 'planets');
    expect(voyager && planets).toBeTruthy();
    if (!voyager || !planets) return;
    expect(lastmodOf(topicPath(voyager, 'en'))).toBe(topicCatalogueDate(voyager));
    expect(lastmodOf(topicPath(planets, 'en'))).toBe('2026-01-01');
    expect(lastmodOf('en/')).toBe('2026-01-01');
  });
});

describe('landing place', () => {
  it('is rounded to about a kilometre and kept until forgotten', () => {
    expect(roundPlace(45.50171, -73.56732)).toEqual({ latDeg: 45.5, lonDeg: -73.57 });
    expect(roundPlace(10, 190)).toEqual({ latDeg: 10, lonDeg: -170 });
    const s = new MemoryStorage() as unknown as Storage;
    expect(loadPlace(s)).toBeUndefined();
    savePlace(s, { latDeg: 48.85661, lonDeg: 2.35222 });
    expect(JSON.parse(s.getItem(OBSERVER_KEY) ?? '')).toEqual({ latDeg: 48.86, lonDeg: 2.35 });
    expect(loadPlace(s)).toEqual({ latDeg: 48.86, lonDeg: 2.35 });
    forgetPlace(s);
    expect(loadPlace(s)).toBeUndefined();
    s.setItem(OBSERVER_KEY, '{"latDeg":95,"lonDeg":0}');
    expect(loadPlace(s)).toBeUndefined();
    s.setItem(OBSERVER_KEY, 'not json');
    expect(loadPlace(s)).toBeUndefined();
  });

  it('reaches the 3D view only through a checked embed parameter', () => {
    expect(parseSetParams({ observer: { latDeg: 45.5, lonDeg: -73.57 } })).toEqual({
      observer: { latDeg: 45.5, lonDeg: -73.57 },
    });
    expect(parseSetParams({ observer: null })).toEqual({ observer: null });
    expect(() => parseSetParams({ observer: { latDeg: 91, lonDeg: 0 } })).toThrow(/observer/);
    expect(() => parseSetParams({ observer: { latDeg: 0, lonDeg: 0, name: 'x' } })).toThrow(/observer/);
    expect(() => parseSetParams({ observer: '45,-73' })).toThrow(/observer/);
  });
});

describe('ground-track map', () => {
  it('puts the Sun overhead near the right place', () => {
    // June solstice at noon UTC: the Sun stands over the Tropic of Cancer, near Greenwich (equation of time −2 min).
    const june = subsolarPoint(new Date('2026-06-21T12:00:00Z'));
    expect(june.latDeg).toBeCloseTo(23.44, 1);
    expect(Math.abs(june.lonDeg)).toBeLessThan(1.5);
    // 18:00 UTC: a quarter turn west.
    expect(subsolarPoint(new Date('2026-06-21T18:00:00Z')).lonDeg).toBeCloseTo(-90, 0);
  });

  it('shades the side away from the Sun and cuts tracks at the antimeridian', () => {
    const d = nightPath({ latDeg: 20, lonDeg: 0 });
    // Northern summer: the night side holds the south pole (y = 180).
    expect(d.endsWith('L360 180L0 180Z')).toBe(true);
    expect(
      trackPath([
        { latDeg: 0, lonDeg: 170 },
        { latDeg: 1, lonDeg: 179 },
        { latDeg: 2, lonDeg: -172 },
      ]),
    ).toBe('M350.00 90.00L359.00 89.00M8.00 88.00');
  });
});

describe('guide pages: live readings and facts', () => {
  it('shows as many decimals as make the last digit move each second', async () => {
    const { LivePrecision } = await import('../src/landing/format');
    const p = new LivePrecision();
    // 17 km/s: whole kilometres.
    expect(p.decimals('a', 0, 0, 3)).toBe(0);
    expect(p.decimals('a', 17, 1000, 3)).toBe(0);
    // 0.05 km/s (the Moon's distance): tens of metres.
    p.decimals('b', 384_000, 0, 3);
    expect(p.decimals('b', 384_000.05, 1000, 3)).toBe(2);
    // Capped, and the minimum while the value stands still.
    p.decimals('c', 1, 0, 3, 1);
    expect(p.decimals('c', 1 + 1e-9, 1000, 3, 1)).toBe(3);
    p.decimals('d', 5, 0, 3, 1);
    expect(p.decimals('d', 5, 1000, 3, 1)).toBe(1);
  });

  it('gives a natural body no mission status and lists the panel facts', async () => {
    const { factsOf } = await import('../src/landing/facts');
    const { I18n } = await import('../src/i18n');
    const i18n = new I18n('en');
    const phobos = factsOf(resolve('phobos'), i18n);
    expect(phobos?.rows.map(([k]) => k)).not.toContain('Status');
    expect(phobos?.rows.map(([k]) => k)).toContain('Mean radius');
    const voyager = factsOf(resolve('voyager-1'), i18n);
    expect(voyager?.rows.map(([k]) => k)).toEqual(expect.arrayContaining(['Status', 'JPL Horizons ID']));
    expect(voyager?.sources.length).toBeGreaterThan(0);
    expect(voyager?.verified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
