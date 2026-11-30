/**
 * Search signals of every page the build writes: one canonical URL each, reciprocal hreflang pairs with an
 * x-default, and a sitemap of canonical https URLs without parameters (pages rendered as by the build).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderAll, renderSitemap } from '../src/landing/render';

const SITE = 'https://perigee.info/';
const CTX = { site: SITE, base: '/', version: '9.9.9' };
const pages = renderAll(readFileSync('landing.html', 'utf8'), CTX);
// The static pages of public/ and the app shell, at their published paths.
const statics = new Map([
  ['index.html', readFileSync('index.html', 'utf8')],
  ['privacy.html', readFileSync('public/privacy.html', 'utf8')],
  ['confidentialite.html', readFileSync('public/confidentialite.html', 'utf8')],
]);
const all = new Map([...pages, ...statics]);

/** The address a published file answers at. */
const urlOf = (file: string): string => SITE + file.replace(/(^|\/)index\.html$/, '$1');

const canonicalOf = (html: string): string[] =>
  [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1] ?? '');

const alternatesOf = (html: string): Map<string, string> =>
  new Map(
    [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [
      m[1] ?? '',
      m[2] ?? '',
    ]),
  );

describe('search signals', () => {
  it('give every page one self-referencing canonical URL, without parameters', () => {
    for (const [file, html] of all) {
      expect(canonicalOf(html), file).toEqual([urlOf(file)]);
    }
  });

  it('pair every page with its other language, both ways, with an x-default', () => {
    for (const [file, html] of all) {
      if (file === 'index.html') continue;
      const alt = alternatesOf(html);
      expect([...alt.keys()].sort(), file).toEqual(['en', 'fr', 'x-default']);
      const self = urlOf(file);
      expect([alt.get('en'), alt.get('fr')], file).toContain(self);
      for (const lang of ['en', 'fr']) {
        const href = alt.get(lang) ?? '';
        const otherFile = [...all.keys()].find((f) => urlOf(f) === href);
        expect(otherFile, `${file} → ${href}`).toBeDefined();
        const back = alternatesOf(all.get(otherFile ?? '') ?? '');
        expect(back.get('en'), `${href} ↔ ${file}`).toBe(alt.get('en'));
        expect(back.get('fr'), `${href} ↔ ${file}`).toBe(alt.get('fr'));
        expect(back.get('x-default'), `${href} ↔ ${file}`).toBe(alt.get('x-default'));
      }
    }
  });

  it('keep the app on the site root, with no language alternates', () => {
    const app = statics.get('index.html') ?? '';
    expect(alternatesOf(app).size).toBe(0);
    expect(app).not.toMatch(/href="[^"]*\?lang=/);
  });

  it('list in the sitemap only canonical https URLs without parameters, every page once', () => {
    const xml = renderSitemap({ ...CTX, landingDate: '2026-01-01' }, '2026-10-30');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? '');
    for (const loc of locs) expect(loc).toMatch(/^https:\/\/perigee\.info\/[^?#&]*$/);
    expect(new Set(locs).size).toBe(locs.length);
    const published = new Set([...all.keys()].map(urlOf));
    for (const loc of locs) expect(published, loc).toContain(loc);
    for (const url of published) expect(locs, url).toContain(url);
    for (const m of xml.matchAll(/hreflang="[^"]+" href="([^"]+)"/g)) expect(m[1]).not.toContain('?');
  });

  it('link the guides back to the site root or the hubs, not to an app URL with a language', () => {
    for (const [file, html] of pages) {
      expect(html, file).not.toMatch(/class="brand" href="[^"]*\?/);
      expect(html, file).not.toMatch(/class="lp-crumbs"[^>]*><a href="[^"]*\?/);
    }
  });
});
