/**
 * Refresh cadence of the slow natural bodies (asteroids, dwarf planets): their Horizons vectors are fetched again
 * once they are a week old (they move smoothly; a weekly refresh is plenty) or their window ends within 300 days.
 * Spacecraft, moons and comets are fetched by every daily run.
 */
import { utcToTdbJd } from '../src/astro/time';
import type { Asteroid, Comet, Manifest, Mission, Moon } from '../src/data/schemas';
import { CENTER_CODES, PLANET_CENTERS } from './horizons';

export const SLOW_BODY_REFRESH_DAYS = 7;

export function slowBodyDue(
  entry: { readonly fetchedAt: string; readonly endTdbJd: number } | undefined,
  now: Date,
): boolean {
  if (!entry) return true;
  const ageDays = (now.getTime() - Date.parse(entry.fetchedAt)) / 86_400_000;
  // An unreadable fetchedAt (NaN age) counts as due.
  return !(ageDays < SLOW_BODY_REFRESH_DAYS) || entry.endTdbJd < utcToTdbJd(now) + 300;
}

/** The catalogue bodies a Horizons run fetches, and the manifest entries they are published under. */
export interface HorizonsCatalogs {
  readonly missions: readonly Mission[];
  readonly moons: readonly Moon[];
  readonly comets: readonly Pick<Comet, 'id' | 'horizonsId'>[];
  readonly asteroids: readonly Pick<Asteroid, 'id' | 'horizonsId'>[];
}

/**
 * Bodies of the catalogue whose vectors were never published, or were published for another Horizons record or
 * another centre: just added, or just corrected. As `<manifest list>:<id>`. The daily run would only fetch them the
 * next day (two comets added on 2026-12-26, 40 minutes after it, stayed without position or magnitude); a run
 * limited to them (`horizons --missing`, data-horizons-new.yml) follows every catalogue change instead.
 */
export function missingEphemerides(
  manifest: Pick<Manifest, 'ephemerides' | 'orbiters' | 'moons' | 'comets' | 'asteroids'>,
  catalogs: HorizonsCatalogs,
): Set<string> {
  const out = new Set<string>();
  const check = (
    list: 'ephemerides' | 'orbiters' | 'moons' | 'comets' | 'asteroids',
    id: string,
    horizonsId: string,
    center?: string,
  ): void => {
    const entry = manifest[list][id];
    if (entry?.horizonsId !== horizonsId || (center !== undefined && entry.center !== center))
      out.add(`${list}:${id}`);
  };
  for (const m of catalogs.missions) {
    if (!m.horizonsId) continue;
    if (m.ephemeris === 'horizons' && m.sampling)
      check('ephemerides', m.id, m.horizonsId, CENTER_CODES[m.centralBody]);
    if (m.planetOrbit?.sampling) check('orbiters', m.id, m.horizonsId, PLANET_CENTERS[m.planetOrbit.planet]);
  }
  for (const m of catalogs.moons) if (m.model === 'mean-elements') check('moons', m.id, String(m.spkid));
  for (const c of catalogs.comets) check('comets', c.id, c.horizonsId);
  for (const a of catalogs.asteroids) check('asteroids', a.id, a.horizonsId);
  return out;
}
