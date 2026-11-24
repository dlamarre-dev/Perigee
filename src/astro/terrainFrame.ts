/**
 * Local frame of a terrain patch on a spherical body (src/render/TerrainPatch.ts, tools/terrain/): a gnomonic
 * projection on the plane tangent at the patch's centre. Local metres (x east, y north on that plane) map to
 * body-frame directions through the centre of the body: straight lines of the plane are great circles, so a square
 * patch is bounded by four great circles, which the body's shader can cut out exactly (dot products only).
 *
 * The offline tool samples the source rasters at the directions of a regular grid in these metres, and the
 * client places the same grid at the same directions, so the two never disagree. Pure functions, no three.js.
 */
import { latLonToUnit } from './frames';
import { cross, normalize, type Vec3 } from './vec3';

export interface TerrainFrame {
  /** Unit direction of the centre (body frame). */
  readonly c: Vec3;
  /** Unit east and north at the centre, tangent to the body. */
  readonly e: Vec3;
  readonly n: Vec3;
  /** Metres per unit of the tangent plane (the body's radius). */
  readonly radiusM: number;
}

const DEG = Math.PI / 180;

export function terrainFrame(latDeg: number, lonDeg: number, radiusM: number): TerrainFrame {
  const c = latLonToUnit(latDeg * DEG, lonDeg * DEG);
  // East is undefined at a pole: fall back to +y there.
  const east = Math.hypot(c[0], c[1]) > 1e-9 ? normalize(cross([0, 0, 1], c)) : ([0, 1, 0] as Vec3);
  return { c, e: east, n: cross(c, east), radiusM };
}

/** Body-frame unit direction of local point (x east, y north, metres on the tangent plane). */
export function localToDir(f: TerrainFrame, xM: number, yM: number): Vec3 {
  const u = xM / f.radiusM;
  const v = yM / f.radiusM;
  return normalize([
    f.c[0] + f.e[0] * u + f.n[0] * v,
    f.c[1] + f.e[1] * u + f.n[1] * v,
    f.c[2] + f.e[2] * u + f.n[2] * v,
  ]);
}

/** Local metres of a body-frame direction (undefined beyond the frame's hemisphere). */
export function dirToLocal(f: TerrainFrame, d: Vec3): [xM: number, yM: number] | undefined {
  const dc = d[0] * f.c[0] + d[1] * f.c[1] + d[2] * f.c[2];
  if (dc <= 1e-9) return undefined;
  const de = d[0] * f.e[0] + d[1] * f.e[1] + d[2] * f.e[2];
  const dn = d[0] * f.n[0] + d[1] * f.n[1] + d[2] * f.n[2];
  return [(de / dc) * f.radiusM, (dn / dc) * f.radiusM];
}

/** Planetocentric latitude and east longitude (degrees, longitude in [-180, 180]) of a direction. */
export function dirToLatLonDeg(d: Vec3): [latDeg: number, lonDeg: number] {
  const r = Math.hypot(d[0], d[1], d[2]);
  return [Math.asin(Math.max(-1, Math.min(1, d[2] / r))) / DEG, Math.atan2(d[1], d[0]) / DEG];
}

/**
 * Tiles of a terrain: a quadtree over the square of side `sizeM` centred on the frame's centre. Tile (level, i, j)
 * has side sizeM / 2^level; i counts eastwards and j northwards from the south-west corner.
 */
export function tileBoundsM(
  sizeM: number,
  level: number,
  i: number,
  j: number,
): { x0: number; y0: number; sideM: number } {
  const sideM = sizeM / 2 ** level;
  return { x0: -sizeM / 2 + i * sideM, y0: -sizeM / 2 + j * sideM, sideM };
}

export const tileKey = (level: number, i: number, j: number): string => `${level}-${i}-${j}`;

/**
 * Weight of the terrain's own relief and colour at local (x, y): 1 inside, easing to 0 across the outer `feather`
 * fraction of the half-side, where the patch meets the smooth body (same heights, same map).
 */
export function edgeWeight(sizeM: number, feather: number, xM: number, yM: number): number {
  const half = sizeM / 2;
  const d = (half - Math.max(Math.abs(xM), Math.abs(yM))) / (half * feather);
  if (d >= 1) return 1;
  if (d <= 0) return 0;
  return d * d * (3 - 2 * d);
}
