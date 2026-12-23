import { CustomBlending, OneFactor, ZeroFactor } from 'three';
import { describe, expect, it } from 'vitest';
import {
  ADAPT_S,
  DAZZLE,
  STAR_GAIN,
  adaptationOutputs,
  adaptationTarget,
  stepAdaptation,
} from '../src/render/lightAdaptation';
import { SunGlare } from '../src/render/SunGlare';
import type { SunMesh } from '../src/render/SunMesh';

describe('light adaptation', () => {
  it('adapts to the dark when the Sun is hidden, to daylight when it shows', () => {
    expect(adaptationTarget(0)).toBe(1);
    expect(adaptationTarget(1)).toBe(0);
    expect(adaptationTarget(0.5)).toBe(0);
  });

  it('takes ADAPT_S for a full transition, either way', () => {
    let level = 0;
    for (let t = 0; t < ADAPT_S - 1e-9; t += 0.05) level = stepAdaptation(level, 0, 0.05);
    expect(level).toBeCloseTo(1, 6);
    level = stepAdaptation(level, 1, ADAPT_S / 2);
    expect(level).toBeCloseTo(0.5, 6);
  });

  it('turns back from any point of a transition, from where it stands', () => {
    // Halfway into the dark, then the Sun again: back down from 0.5, not from 1.
    let level = stepAdaptation(0, 0, ADAPT_S / 2);
    expect(level).toBeCloseTo(0.5, 6);
    level = stepAdaptation(level, 1, ADAPT_S / 4);
    expect(level).toBeCloseTo(0.25, 6);
    level = stepAdaptation(level, 0, ADAPT_S / 4);
    expect(level).toBeCloseTo(0.5, 6);
  });

  it('keeps the starlight but never dazzles in mixed reality', () => {
    expect(adaptationOutputs(1, 1, 1, 1)).toMatchObject({ starlight: 1, dazzle: 0 });
  });

  it('leaves the frame transparent under the glare, so the room stays in sight', () => {
    const { material } = new SunGlare({} as SunMesh, 1).mesh;
    expect(material.blending).toBe(CustomBlending);
    expect([material.blendSrc, material.blendDst]).toEqual([OneFactor, OneFactor]);
    expect([material.blendSrcAlpha, material.blendDstAlpha]).toEqual([ZeroFactor, OneFactor]);
  });

  it('brightens the stars by a quarter in the dark and dazzles only while the Sun shows', () => {
    const dark = adaptationOutputs(1, 0, 1);
    expect(dark.starGain).toBeCloseTo(1 + STAR_GAIN, 6);
    expect(dark.starlight).toBe(1);
    expect(dark.dazzle).toBe(0);
    expect(adaptationOutputs(1, 1, 1).dazzle).toBe(DAZZLE);
    expect(adaptationOutputs(0, 1, 1).dazzle).toBe(0);
    // Effect switched off: nothing changes.
    expect(adaptationOutputs(1, 1, 0)).toEqual({ starlight: 0, starGain: 1, dazzle: 0 });
  });
});
