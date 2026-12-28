import { describe, expect, it } from 'vitest';
import { joinLivePosition } from '../src/data/traverses';

const path = {
  lonLatDeg: [137.3, -4.7, 137.388886, -4.8260233],
  lengthM: 38293.8,
  source: 'https://example.org/',
};
const at = (lonDeg: number, latDeg: number) => ({
  lonDeg,
  latDeg,
  sol: 5109,
  distanceTotalM: 38896.1,
  source: 'https://example.org/',
});

describe('joinLivePosition', () => {
  it('ends the path at the rover when its latest position is ahead', () => {
    const joined = joinLivePosition(path, at(137.3896942, -4.82914945));
    expect(joined.lonLatDeg).toEqual([...path.lonLatDeg, 137.3896942, -4.82914945]);
    expect(joined.lengthM).toBe(path.lengthM);
  });

  it('leaves the path alone without a position, already there, or too far away', () => {
    expect(joinLivePosition(path, undefined)).toBe(path);
    expect(joinLivePosition(path, at(137.388886, -4.8260233))).toBe(path);
    expect(joinLivePosition(path, at(137.5, -4.8260233))).toBe(path);
  });
});
