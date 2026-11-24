/**
 * Mars rover positions from NASA's MMGIS "current waypoint" GeoJSON feeds, and the paths driven from the MMGIS
 * traverse GeoJSON (one request per file per run). Fetch, validate and reformat only.
 */
import { z } from 'zod';
import type { LandingSites, RoverPositions, RoverTraverses } from '../src/data/schemas';
import { ProviderError, politeGet } from './http';

const WaypointFeedSchema = z.object({
  type: z.literal('FeatureCollection'),
  features: z
    .array(
      z.object({
        properties: z.object({
          sol: z.number().int().nonnegative(),
          lon: z.number().min(-180).max(360),
          lat: z.number().min(-90).max(90),
          dist_total_m: z.number().nonnegative().optional(),
        }),
      }),
    )
    .min(1),
});

/** Parses a waypoint feed; the last feature is the latest position. Longitudes normalised to [-180, 180]. */
export function parseWaypointFeed(json: unknown, url: string): RoverPositions[string] {
  const parsed = WaypointFeedSchema.safeParse(json);
  if (!parsed.success) throw new ProviderError(`Unexpected waypoint feed: ${parsed.error.message}`, url, 200);
  const latest = parsed.data.features[parsed.data.features.length - 1];
  if (!latest) throw new ProviderError('Empty waypoint feed', url, 200);
  const p = latest.properties;
  const lonDeg = p.lon > 180 ? p.lon - 360 : p.lon;
  return {
    latDeg: p.lat,
    lonDeg,
    sol: p.sol,
    ...(p.dist_total_m === undefined ? {} : { distanceTotalM: p.dist_total_m }),
    source: url,
  };
}

export async function fetchRoverPositions(catalogues: readonly LandingSites[]): Promise<RoverPositions> {
  const out: RoverPositions = {};
  for (const catalogue of catalogues) {
    for (const site of catalogue.sites) {
      if (!site.feed) continue;
      const url = site.feed.url;
      const body = await politeGet(url, {
        accept: 'application/json',
        retryAfterNetworkErrorMs: 10 * 60_000,
      });
      out[site.id] = parseWaypointFeed(JSON.parse(body), url);
    }
  }
  return out;
}

const Position = z.array(z.number()).min(2);
const TraverseFeedSchema = z.object({
  type: z.literal('FeatureCollection'),
  features: z
    .array(
      z.object({
        properties: z
          .object({
            sol: z.number().int().nonnegative().optional(),
            length: z.number().nonnegative().optional(),
            Length: z.number().nonnegative().optional(),
          })
          .nullable()
          .optional(),
        geometry: z.discriminatedUnion('type', [
          z.object({ type: z.literal('LineString'), coordinates: z.array(Position) }),
          z.object({ type: z.literal('MultiLineString'), coordinates: z.array(z.array(Position)) }),
        ]),
      }),
    )
    .min(1),
});

/** Mars radius used by MMGIS for its metric coordinates (m): only to drop repeated points. */
const MMGIS_RADIUS_M = 3_396_190;
/** Consecutive points closer than this are one point (the feeds repeat the rover's place at each stop). */
export const TRAVERSE_MIN_STEP_M = 0.5;

const round7 = (x: number): number => Math.round(x * 1e7) / 1e7;

/**
 * Flat [lon, lat, …] of a path: longitudes normalised to [-180, 180], points closer than TRAVERSE_MIN_STEP_M to
 * the previous kept one dropped, rounded to 1e-7°.
 */
export function compactPath(points: Iterable<readonly [lonDeg: number, latDeg: number]>): number[] {
  const out: number[] = [];
  let prevLon = NaN;
  let prevLat = NaN;
  const degToM = (Math.PI / 180) * MMGIS_RADIUS_M;
  for (const [rawLon, lat] of points) {
    if (!Number.isFinite(rawLon) || !Number.isFinite(lat)) continue;
    const lon = rawLon > 180 ? rawLon - 360 : rawLon;
    if (Number.isFinite(prevLon)) {
      const dx = (lon - prevLon) * Math.cos((lat * Math.PI) / 180) * degToM;
      const dy = (lat - prevLat) * degToM;
      if (Math.hypot(dx, dy) < TRAVERSE_MIN_STEP_M) continue;
    }
    out.push(round7(lon), round7(lat));
    prevLon = lon;
    prevLat = lat;
  }
  return out;
}

/** Length of a flat [lon, lat, …] path on the MMGIS sphere (m). */
export function pathLengthM(lonLatDeg: readonly number[]): number {
  const degToM = (Math.PI / 180) * MMGIS_RADIUS_M;
  let total = 0;
  for (let i = 2; i + 1 < lonLatDeg.length; i += 2) {
    const lat = lonLatDeg[i + 1] ?? 0;
    const dx = ((lonLatDeg[i] ?? 0) - (lonLatDeg[i - 2] ?? 0)) * Math.cos((lat * Math.PI) / 180) * degToM;
    const dy = (lat - (lonLatDeg[i - 1] ?? 0)) * degToM;
    total += Math.hypot(dx, dy);
  }
  return total;
}

/** Parses an MMGIS traverse GeoJSON: segments joined in file order (the order driven), then `compactPath`. */
export function parseTraverseFeed(json: unknown, url: string): RoverTraverses[string] {
  const parsed = TraverseFeedSchema.safeParse(json);
  if (!parsed.success) throw new ProviderError(`Unexpected traverse feed: ${parsed.error.message}`, url, 200);
  let lengthM = 0;
  let lastSol: number | undefined;
  const points: [number, number][] = [];
  for (const f of parsed.data.features) {
    lengthM += f.properties?.length ?? f.properties?.Length ?? 0;
    const sol = f.properties?.sol;
    if (sol !== undefined) lastSol = Math.max(lastSol ?? 0, sol);
    const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const line of lines) for (const [lon, lat] of line) points.push([lon ?? NaN, lat ?? NaN]);
  }
  const out = compactPath(points);
  if (out.length < 4) throw new ProviderError('Traverse feed with fewer than two points', url, 200);
  return {
    lonLatDeg: out,
    lengthM: Math.round(lengthM * 10) / 10,
    ...(lastSol === undefined ? {} : { lastSol }),
    source: url,
  };
}

/** The traverses of the sites whose feed names one; a failing feed is left out (with a warning). */
export async function fetchRoverTraverses(catalogues: readonly LandingSites[]): Promise<RoverTraverses> {
  const out: RoverTraverses = {};
  for (const catalogue of catalogues) {
    for (const site of catalogue.sites) {
      const url = site.feed?.traverse;
      if (!url) continue;
      try {
        const body = await politeGet(url, { accept: 'application/json' });
        out[site.id] = parseTraverseFeed(JSON.parse(body), url);
      } catch (err) {
        // An enhancement: the positions are still published, with the previous traverses.
        console.warn(`Traverse of ${site.id} unavailable:`, err instanceof Error ? err.message : err);
        // Stop requesting after a refused or failed request (not after a malformed answer).
        if (err instanceof ProviderError && err.status !== 200) break;
      }
    }
  }
  return out;
}
