/**
 * Which way a rover faces at the end of its path driven: the direction of its last metres of travel, from the
 * point of the path nearest its position. Pure; a sphere is close enough over a few metres.
 */

/** Distance travelled back along the path to read the heading (m): longer than the rover, shorter than a turn. */
const HEADING_BASE_M = 5;
/** A position farther than this from the path is not on it (a stale path, another rover): no heading (m). */
const MAX_OFF_PATH_M = 50;

/**
 * Unit vector [east, north] of the rover's travel at its position, or undefined when the position is off the path
 * or the path is too short to tell.
 * @param lonLatDeg path as lon, lat pairs (degrees, planetocentric, east-positive), oldest first
 */
export function pathHeading(
  lonLatDeg: readonly number[],
  latDeg: number,
  lonDeg: number,
  radiusM: number,
): readonly [number, number] | undefined {
  const n = Math.floor(lonLatDeg.length / 2);
  if (n < 2) return undefined;
  const rad = Math.PI / 180;
  const cosLat = Math.cos(latDeg * rad);
  // Local east/north metres around the position (equirectangular: exact enough within kilometres).
  const at = (k: number): [number, number] => {
    let dLon = (lonLatDeg[2 * k] ?? 0) - lonDeg;
    dLon -= 360 * Math.round(dLon / 360);
    return [dLon * rad * cosLat * radiusM, ((lonLatDeg[2 * k + 1] ?? 0) - latDeg) * rad * radiusM];
  };
  // Nearest point of the path, on its segments (the latest one wins a tie: the rover may have come back).
  let best = -1;
  let bestT = 0;
  let bestD = Infinity;
  let a = at(0);
  for (let k = 1; k < n; k++) {
    const b = at(k);
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const l2 = ex * ex + ey * ey;
    const t = l2 > 0 ? Math.min(1, Math.max(0, -(a[0] * ex + a[1] * ey) / l2)) : 0;
    const d = Math.hypot(a[0] + ex * t, a[1] + ey * t);
    if (d <= bestD) {
      bestD = d;
      best = k - 1;
      bestT = t;
    }
    a = b;
  }
  if (best < 0 || bestD > MAX_OFF_PATH_M) return undefined;
  // From the nearest point, back along the path until HEADING_BASE_M away.
  const p0 = at(best);
  const p1 = at(best + 1);
  const here: [number, number] = [p0[0] + (p1[0] - p0[0]) * bestT, p0[1] + (p1[1] - p0[1]) * bestT];
  for (let k = best; k >= 0; k--) {
    const p = at(k);
    const dx = here[0] - p[0];
    const dy = here[1] - p[1];
    const d = Math.hypot(dx, dy);
    if (d >= HEADING_BASE_M) return [dx / d, dy / d];
  }
  return undefined;
}
