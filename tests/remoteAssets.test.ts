import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { isRemoteAsset } from '../src/render/remoteAssets';
import { remoteFiles, unitDigests, unitOf, unpushedUnits } from '../tools/assets/remote';

describe('remote assets', () => {
  it('send only the terrain tiles, the 8k maps and the full-quality models to the asset host', () => {
    expect(isRemoteAsset('terrain/gale/terrain.json')).toBe(true);
    expect(isRemoteAsset('terrain/gale/3/5_2.bin')).toBe(true);
    expect(isRemoteAsset('textures/mars/color-8k.ktx2')).toBe(true);
    expect(isRemoteAsset('textures/sky/stars-8k.ktx2')).toBe(true);
    expect(isRemoteAsset('models/iss-high.glb')).toBe(true);
    expect(isRemoteAsset('textures/mars/color-4k.ktx2')).toBe(false);
    expect(isRemoteAsset('textures/mars/color-4k.webp')).toBe(false);
    expect(isRemoteAsset('models/iss.glb')).toBe(false);
    expect(isRemoteAsset('shapes/phobos.json')).toBe(false);
    expect(isRemoteAsset('images/curiosity.webp')).toBe(false);
  });

  it('group a terrain into one unit and refuse a build whose files the host does not have', () => {
    expect(unitOf('terrain/gale/3/5_2.bin')).toBe('terrain/gale/');
    expect(unitOf('models/iss-high.glb')).toBe('models/iss-high.glb');

    const dir = mkdtempSync(join(tmpdir(), 'perigee-assets-'));
    const put = (path: string, text: string): void => {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    };
    put('terrain/gale/terrain.json', '{}');
    put('terrain/gale/0/0_0.bin', 'a');
    put('textures/moon/color-8k.ktx2', 'b');
    put('textures/moon/color-4k.ktx2', 'c');
    expect(remoteFiles(dir)).toEqual([
      'terrain/gale/0/0_0.bin',
      'terrain/gale/terrain.json',
      'textures/moon/color-8k.ktx2',
    ]);
    const pushed = { host: 'https://assets.example/', units: unitDigests(dir) };
    expect(Object.keys(pushed.units).sort()).toEqual(['terrain/gale/', 'textures/moon/color-8k.ktx2']);
    expect(unpushedUnits(unitDigests(dir), pushed)).toEqual([]);

    put('terrain/gale/0/0_0.bin', 'changed');
    expect(unpushedUnits(unitDigests(dir), pushed)).toEqual(['terrain/gale/']);
    expect(unpushedUnits(unitDigests(dir), undefined)).toHaveLength(2);
  });
});
