import { describe, expect, it } from 'vitest';
import { TraverseLine } from '../src/render/TraverseLine';
import { projector } from '../tools/terrain/raster';

describe('terrain source projections', () => {
  it('places LROC equirectangular pixels (centre longitude 180, true scale at the site)', () => {
    // NAC_DTM_APOLLO15.TIF: origin x −4 810 338 m at clon 180, latTs 26 on the 1737.4 km sphere.
    const p = projector({ kind: 'eqc', radiusM: 1_737_400, clonDeg: 180, latTsDeg: 26 });
    const [x, y] = p(26.13239, 3.6333);
    const kx = 1_737_400 * Math.cos((26 * Math.PI) / 180) * (Math.PI / 180);
    expect(x).toBeCloseTo(kx * (3.6333 - 180), 3);
    expect(x).toBeGreaterThan(-4_810_338);
    expect(x).toBeLessThan(-4_810_338 + 2555 * 2);
    expect(y).toBeCloseTo(1_737_400 * 26.13239 * (Math.PI / 180), 3);
  });

  it('keeps the Mars equirectangular and polar stereographic forms', () => {
    const eqc = projector({ kind: 'eqc', radiusM: 3_396_190, clonDeg: 0, latTsDeg: 0 });
    expect(eqc(-4.5, 137.4)[0]).toBeCloseTo(3_396_190 * 137.4 * (Math.PI / 180), 3);
    const polar = projector({ kind: 'polar', radiusM: 3_396_190, north: true, poleLonDeg: 0 });
    const [px, py] = polar(90, 0);
    expect(Math.hypot(px, py)).toBeLessThan(1e-6);
  });
});

describe('TraverseLine', () => {
  it('draws no segment across a break', () => {
    const path = [0, 0, 0.001, 0, 0.01, 0, 0.011, 0];
    const line = new TraverseLine(path, () => 1737.4, '#fff', [2]);
    expect(Array.from(line.line.geometry.getIndex()?.array ?? [])).toEqual([0, 1, 2, 3]);
    line.dispose();
  });
});
