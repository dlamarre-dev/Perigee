/**
 * Spacecraft orbiting a planet that has no view of its own (catalog/missions.json `planetOrbit`: Mercury's): their
 * position relative to the planet, from Horizons vectors centred on it or from published orbital elements. Pure,
 * Float64, EQJ (ICRF) axes.
 */
import type { PlanetOrbit } from '../data/schemas';
import type { EphemerisTable } from './hermite';
import { meanElementsState } from './moons';
import { EphemerisTrack, LOW_ORBIT_MAX_EXTRAPOLATION_DAYS, type TrackSample } from './track';

/** In orbit at this date (from the insertion, or the separation from the spacecraft that carried it). */
export function inPlanetOrbit(orbit: PlanetOrbit | undefined, timeMs: number): orbit is PlanetOrbit {
  return orbit !== undefined && timeMs >= Date.parse(orbit.since);
}

export function orbiterTrack(table: EphemerisTable, planetGmKm3S2: number): EphemerisTrack {
  return new EphemerisTrack(table, {
    muKm3S2: planetGmKm3S2,
    maxExtrapolationDays: LOW_ORBIT_MAX_EXTRAPOLATION_DAYS,
  });
}

/**
 * Planet-relative sample, or undefined without data of its own (the caller falls back to the heliocentric vectors).
 */
export function orbiterSample(
  orbit: PlanetOrbit,
  track: EphemerisTrack | undefined,
  tdbJd: number,
): TrackSample | undefined {
  if (orbit.elements)
    return { kind: 'modelled', state: meanElementsState(orbit.elements, tdbJd), beyondS: 0 };
  return track?.sample(tdbJd);
}
