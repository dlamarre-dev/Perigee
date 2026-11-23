import { describe, expect, it } from 'vitest';
import {
  dirToLatLonDeg,
  dirToLocal,
  edgeWeight,
  localToDir,
  terrainFrame,
  tileBoundsM,
  tileKey,
} from '../src/astro/terrainFrame';

const R = 3_389_500;

describe('terrain frame', () => {
  it('maps local metres to directions and back, to well under a centimetre over 40 km', () => {
    const f = terrainFrame(18.46, 77.34, R);
    for (const [x, y] of [
      [0, 0],
      [32_000, -32_000],
      [-12_345.6, 28_000.25],
      [40_000, 40_000],
    ] as const) {
      const back = dirToLocal(f, localToDir(f, x, y));
      expect(back).toBeDefined();
      expect(Math.abs((back?.[0] ?? NaN) - x)).toBeLessThan(1e-4);
      expect(Math.abs((back?.[1] ?? NaN) - y)).toBeLessThan(1e-4);
    }
  });

  it('puts the centre at its latitude and longitude, east and north where expected', () => {
    const f = terrainFrame(-4.708, 137.401, R);
    const [lat, lon] = dirToLatLonDeg(localToDir(f, 0, 0));
    expect(lat).toBeCloseTo(-4.708, 9);
    expect(lon).toBeCloseTo(137.401, 9);
    // 1 km east: same latitude, longitude up by 1 km / (R cos φ).
    const [latE, lonE] = dirToLatLonDeg(localToDir(f, 1000, 0));
    expect(latE).toBeCloseTo(-4.708, 6);
    expect(lonE - 137.401).toBeCloseTo(
      ((1000 / (R * Math.cos((-4.708 * Math.PI) / 180))) * 180) / Math.PI,
      7,
    );
    // 1 km north: latitude up by 1 km / R.
    const [latN] = dirToLatLonDeg(localToDir(f, 0, 1000));
    expect(latN + 4.708).toBeCloseTo(((1000 / R) * 180) / Math.PI, 7);
  });

  it('tiles the square as a quadtree from the south-west corner', () => {
    expect(tileBoundsM(64_000, 0, 0, 0)).toEqual({ x0: -32_000, y0: -32_000, sideM: 64_000 });
    expect(tileBoundsM(64_000, 2, 3, 1)).toEqual({ x0: 16_000, y0: -16_000, sideM: 16_000 });
    expect(tileKey(8, 120, 7)).toBe('8-120-7');
  });

  it('eases the relief to nothing at the edge', () => {
    const size = 64_000;
    expect(edgeWeight(size, 0.15, 0, 0)).toBe(1);
    expect(edgeWeight(size, 0.15, 27_000, -5_000)).toBe(1);
    expect(edgeWeight(size, 0.15, 32_000, 0)).toBe(0);
    const mid = edgeWeight(size, 0.15, 32_000 - 0.5 * 0.15 * 32_000, 1_000);
    expect(mid).toBeCloseTo(0.5, 9);
  });
});
