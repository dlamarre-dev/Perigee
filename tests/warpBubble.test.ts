import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { WarpBubble, warpFront, warpSpare, warpTargets } from '../src/render/WarpBubble';
import { effectUniform } from '../src/render/effects';

const C = 299_792.458;

describe('warp bubble', () => {
  it('stays off below the speed of light', () => {
    expect(warpTargets(0)).toEqual({ dark: 0, streak: 0 });
    expect(warpTargets(0.99 * C)).toEqual({ dark: 0, streak: 0 });
  });

  it('darkens the rear quickly and stretches the streaks with the speed', () => {
    expect(warpTargets(3.2 * C).dark).toBe(0.5);
    const slow = warpTargets(10 * C).streak;
    const fast = warpTargets(100 * C).streak;
    expect(slow).toBeGreaterThan(0);
    expect(fast).toBeGreaterThan(slow);
    expect(warpTargets(1000 * C).streak).toBeGreaterThan(fast);
    expect(warpTargets(100_000 * C).streak).toBe(1);
  });

  it('spares the Sun’s mesh behind the motion', () => {
    effectUniform('warp').value = 1;
    const warp = new WarpBubble();
    // Two seconds heading along +x at 1000 c, one frame per 1/60 s.
    let x = 0;
    for (let i = 0; i <= 120; i++) {
      warp.update([x, 0, 0], undefined, 1 / 60, false);
      x += (1000 * C) / 60;
    }
    const behind = new Vector3(-1e8, 0, 0);
    expect(warpFront(behind)).toBeCloseTo(0.5, 2);
    // The Sun's mesh, drawn behind the motion, keeps its light; a direction beside it does not.
    warpSpare(behind, 696_000, 1);
    expect(warpFront(behind)).toBe(1);
    expect(warpFront(new Vector3(-1e8, 1e7, 0))).toBeCloseTo(0.5, 2);
    // Half faded in: half spared.
    warpSpare(behind, 696_000, 0.5);
    expect(warpFront(behind)).toBeCloseTo(0.75, 2);
    // The next frame forgets it until the mesh is drawn again.
    warp.update([x, 0, 0], undefined, 1 / 60, false);
    expect(warpFront(behind)).toBeLessThan(0.6);
    warp.dispose();
  });
});
