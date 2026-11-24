import { describe, expect, it } from 'vitest';
import { pathHeading } from '../src/astro/pathHeading';

const R = 3_389_500;
/** Degrees of latitude for a distance in metres. */
const deg = (m: number): number => (m / R) * (180 / Math.PI);

describe('rover heading from its path driven', () => {
  it('faces along the last metres driven', () => {
    // North 20 m, then east 20 m: at the end, facing east.
    const path = [0, 0, 0, deg(20), deg(20), deg(20)];
    const h = pathHeading(path, deg(20), deg(20), R);
    expect(h?.[0]).toBeCloseTo(1, 6);
    expect(h?.[1]).toBeCloseTo(0, 6);
  });

  it('reads the heading where the rover stands on the path, not at its end', () => {
    // South 30 m, then west 30 m; the rover is 10 m down the first leg: facing south.
    const path = [0, 0, 0, -deg(30), -deg(30), -deg(30)];
    const h = pathHeading(path, -deg(10), deg(0.5), R);
    expect(h?.[0]).toBeCloseTo(0, 3);
    expect(h?.[1]).toBeCloseTo(-1, 3);
  });

  it('gives nothing off the path or on a path too short', () => {
    const path = [0, 0, 0, deg(20)];
    expect(pathHeading(path, deg(10), deg(200), R)).toBeUndefined();
    expect(pathHeading([0, 0, 0, deg(2)], deg(2), 0, R)).toBeUndefined();
  });
});
