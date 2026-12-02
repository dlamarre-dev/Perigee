import { describe, expect, it } from 'vitest';
import { parseTrack, serializeTrack, shortLabel, TRACK_COLORS } from '../src/app/tracked';
import { fitPoints } from '../src/camera/orbitMath';
import { sampleStepMs } from '../src/render/TrackedLayer';
import { length, sub, type Vec3 } from '../src/astro/vec3';

describe('tracked objects', () => {
  it('parses and writes the trk parameter', () => {
    expect(parseTrack('25544!ff0000,voyager-1,comet:12p!00FF00')).toEqual([
      { id: '25544', color: '#ff0000' },
      { id: 'voyager-1', color: TRACK_COLORS[1] },
      { id: 'comet:12p', color: '#00ff00' },
    ]);
    // Malformed ids and duplicates are skipped, a fourth entry dropped.
    expect(parseTrack('a b,mars,mars,lro,mro,juno').map((o) => o.id)).toEqual(['mars', 'lro', 'mro']);
    expect(parseTrack(null)).toEqual([]);
    const list = parseTrack('25544,mro');
    expect(parseTrack(serializeTrack(list))).toEqual(list);
    expect(serializeTrack([])).toBeUndefined();
  });

  it('samples faster near the central body and at slow rates', () => {
    expect(sampleStepMs(1, 7000)).toBe(30_000);
    expect(sampleStepMs(10_000, 7000)).toBe(600_000);
    expect(sampleStepMs(10_000, 1e9)).toBe(10_000_000);
    expect(sampleStepMs(1e6, 1e9)).toBe(86_400_000);
  });
});

describe('fitPoints', () => {
  const fov = (45 * Math.PI) / 180;
  const identity = { x: 0, y: 0, z: 0, w: 1 };

  it('fits every point within the field of view, one of them on its edge', () => {
    const points: Vec3[] = [
      [1.5e8, 0, 0],
      [-2.2e10, 5e9, 1e9],
      [2e8, -1e8, 3e7],
    ];
    for (const aspect of [0.6, 1, 1.8]) {
      const fit = fitPoints(points, identity, fov, aspect, 0.15, 100);
      expect(fit).toBeDefined();
      if (!fit) continue;
      // Camera looking down −z from target + D·z.
      const cam: Vec3 = [fit.targetKm[0], fit.targetKm[1], fit.targetKm[2] + fit.distanceKm];
      const tanY = Math.tan(fov / 2) * 0.85;
      const tanX = tanY * aspect;
      let tightest = 0;
      for (const p of points) {
        const d = sub(p, cam);
        const depth = -d[2];
        expect(depth).toBeGreaterThan(0);
        const use = Math.max(Math.abs(d[0]) / (tanX * depth), Math.abs(d[1]) / (tanY * depth));
        expect(use).toBeLessThanOrEqual(1 + 1e-9);
        tightest = Math.max(tightest, use);
      }
      expect(tightest).toBeGreaterThan(0.999);
      expect(length(fit.targetKm)).toBeGreaterThan(0);
    }
  });

  it('frames a single point from the minimum distance', () => {
    expect(fitPoints([[7000, 0, 0]], identity, fov, 1, 0.15, 500)).toEqual({
      targetKm: [7000, 0, 0],
      distanceKm: 500,
    });
    expect(fitPoints([], identity, fov, 1, 0.15, 500)).toBeUndefined();
  });
});

describe('tracked labels', () => {
  it('shortens long names to their head or acronym', () => {
    expect(shortLabel('Lunar Reconnaissance Orbiter (LRO)')).toBe('LRO');
    expect(shortLabel('Station spatiale internationale (ISS)')).toBe('ISS');
    expect(shortLabel('Curiosity (position récente)')).toBe('Curiosity');
    expect(shortLabel('Hayabusa2 (HAYABUSA2#)')).toBe('Hayabusa2');
    expect(shortLabel('Danuri (KPLO)')).toBe('Danuri (KPLO)');
    expect(shortLabel('Voyager 1')).toBe('Voyager 1');
    expect(shortLabel('Parker Solar Probe and something long')).toBe('Parker Solar Probe and something long');
  });
});
