import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { browserLang, normalizeState } from '../extension/src/store';

describe('extension panel state', () => {
  it('keeps three valid slots and English by default', () => {
    expect(normalizeState(undefined)).toEqual({ slots: [null, null, null] });
    expect(
      normalizeState({
        slots: [
          { id: '25544', kind: 'satellite', name: 'ISS' },
          { id: 'bad id', kind: 'x', name: 'y' },
          3,
          'extra',
        ],
        lang: 'fr',
      }),
    ).toEqual({ slots: [{ id: '25544', kind: 'satellite', name: 'ISS' }, null, null], lang: 'fr' });
    expect(normalizeState({ lang: 'de' }).lang).toBeUndefined();
    expect(browserLang('fr-CA')).toBe('fr');
    expect(browserLang('FR')).toBe('fr');
    expect(browserLang('en-US')).toBe('en');
    expect(browserLang('de-DE')).toBe('en');
    expect(browserLang(undefined)).toBe('en');
  });

  it('manifest and package carry the same version, and only the side panel and storage permissions', () => {
    const manifest = JSON.parse(readFileSync('extension/public/manifest.json', 'utf8')) as {
      version: string;
      permissions: string[];
      host_permissions?: string[];
      content_scripts?: unknown;
    };
    const pkg = JSON.parse(readFileSync('extension/package.json', 'utf8')) as { version: string };
    expect(manifest.version).toBe(pkg.version);
    expect(manifest.permissions).toEqual(['sidePanel', 'storage']);
    expect(manifest.host_permissions).toBeUndefined();
    expect(manifest.content_scripts).toBeUndefined();
  });

  it('store texts fit the limits in both languages', () => {
    for (const lang of ['en', 'fr']) {
      const m = JSON.parse(readFileSync(`extension/public/_locales/${lang}/messages.json`, 'utf8')) as Record<
        string,
        { message: string }
      >;
      expect(m['extName']?.message.length).toBeLessThanOrEqual(75);
      expect(m['extDescription']?.message.length).toBeLessThanOrEqual(132);
    }
  });
});
