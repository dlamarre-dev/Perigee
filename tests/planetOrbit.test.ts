import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { osculatingElements } from '../src/astro/kepler';
import { inPlanetOrbit, orbiterSample } from '../src/astro/planetOrbit';
import { PLANETS } from '../src/astro/planets';
import { utcToTdbJd } from '../src/astro/time';
import { length } from '../src/astro/vec3';
import { MissionsCatalogSchema } from '../src/data/schemas';
import { createEngine } from '../src/engine';

const { missions } = MissionsCatalogSchema.parse(JSON.parse(readFileSync('catalog/missions.json', 'utf8')));
const mio = missions.find((m) => m.id === 'mio');
const mpo = missions.find((m) => m.id === 'bepicolombo');
const mercury = PLANETS.find((p) => p.id === 'mercury');
const orbit = mio?.planetOrbit;
if (!orbit || !mercury) throw new Error('Mio or Mercury missing');

const empty = {
  version: 1,
  generatedAt: '2026-12-24T00:00:00Z',
  datasets: {},
  ephemerides: {},
};
const engine = createEngine({
  baseUrl: 'https://example.org/',
  fetch: (url: string) =>
    Promise.resolve(
      url.includes('manifest.json') ? new Response(JSON.stringify(empty)) : new Response('', { status: 404 }),
    ),
});

describe('spacecraft orbiting Mercury', () => {
  it('Mio leaves MPO on its 590 × 11,640 km orbit, where Horizons had the pair', () => {
    // Horizons -121, centre 500@199: 10,972.32 km from the centre at 22:47:09 TDB (69.18 s ahead of UTC).
    const at = new Date('2026-12-09T22:45:59.816Z');
    const s = orbiterSample(orbit, undefined, utcToTdbJd(at));
    expect(s?.kind).toBe('modelled');
    if (!s?.state) throw new Error('no state');
    expect(Math.abs(length(s.state.posKm) - 10_972.32)).toBeLessThan(5);
    const el = osculatingElements(s.state, mercury.gmKm3S2);
    expect(el.semiMajorAxisKm * (1 - el.eccentricity) - mercury.radiusKm).toBeCloseTo(590, -1.5);
    expect((el.periodS ?? 0) / 3600).toBeCloseTo(9.3, 1);
  });

  it('follows JPL Horizons vectors of the pair before MPO’s first burn', () => {
    // Horizons -121, centre 500@199, ICRF: true anomaly 163.443°, radius from the elements of 2026-12-10 22:44 UTC.
    const at = new Date('2026-12-10T22:44:00Z');
    const s = orbiterSample(orbit, undefined, utcToTdbJd(at));
    const e = 0.6457263176;
    const r = (8553.915269 * (1 - e * e)) / (1 + e * Math.cos((163.4429884 * Math.PI) / 180));
    expect(Math.abs(length(s?.state?.posKm ?? [0, 0, 0]) - r)).toBeLessThan(40);
  });

  it('flies on its own only from the separation on', () => {
    expect(inPlanetOrbit(orbit, Date.parse('2026-12-09T22:00:00Z'))).toBe(false);
    expect(inPlanetOrbit(orbit, Date.parse('2026-12-10T00:00:00Z'))).toBe(true);
    expect(mpo?.planetOrbit?.sampling?.stepMin).toBe(10);
  });

  it('gives the engine an altitude above Mercury, labelled as modelled', async () => {
    const s = await engine.state('mio', '2026-12-20T00:00:00Z');
    expect(s.centre).toBe('mercury');
    expect(s.altitudeKm).toBeGreaterThan(500);
    expect(s.altitudeKm).toBeLessThan(11_800);
    expect(s.provenance[0]).toMatchObject({ model: 'orbit-elements', state: 'modelled' });
    const before = await engine.state('mio', '2026-12-01T00:00:00Z');
    expect(before.distanceKm).toBeUndefined();
    expect(before.provenance[0]?.state).toBe('none');
    const orbitAnswer = await engine.orbit('mio', '2026-12-20T00:00:00Z');
    expect(JSON.stringify(orbitAnswer)).toContain('mercury');
  });
});
