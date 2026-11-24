import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodeHeights, encodeHeights } from '../src/data/terrainHeights';

const N = 129;
const ground = (): Float32Array => {
  const h = new Float32Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      h[y * N + x] = -2400 + 40 * Math.sin(x / 9) * Math.cos(y / 13) + 0.3 * Math.sin(x * 1.7 + y) + y * 0.8;
  return h;
};

describe('terrain height grids', () => {
  it('round-trips within half a quantisation step', () => {
    const h = ground();
    const back = decodeHeights(encodeHeights(h, N, 0.02), N);
    for (let k = 0; k < h.length; k++) expect(Math.abs((back[k] ?? NaN) - (h[k] ?? 0))).toBeLessThan(0.0101);
  });

  it('keeps the full range when the step would overflow 16 bits', () => {
    const h = new Float32Array(N * N).map((_, k) => (k % 2 ? 3000 : -5000));
    const back = decodeHeights(encodeHeights(h, N, 0.01), N);
    expect(back[0]).toBeCloseTo(-5000, 0);
    expect(back[1]).toBeCloseTo(3000, 0);
  });

  it('compresses smooth ground far better than plain 16-bit samples', () => {
    const h = ground();
    const packed = gzipSync(encodeHeights(h, N, 0.02)).length;
    const plain = new Uint8Array(N * N * 2);
    const lo = Math.min(...h);
    const step = (Math.max(...h) - lo) / 65535;
    h.forEach((v, k) => {
      const q = Math.round((v - lo) / step);
      plain[2 * k] = q & 0xff;
      plain[2 * k + 1] = q >> 8;
    });
    expect(packed).toBeLessThan(gzipSync(plain).length / 2);
  });
});
