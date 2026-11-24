/**
 * Height grids of the Mars terrain tiles (`public/terrain/<id>/<key>.bin`, gzip on top).
 *
 * Layout: Float32 LE base (m), Float32 LE step (m), then the n² heights quantised as q = round((h − base) / step),
 * each stored as the zigzag of its difference from the planar prediction left + up − up-left (wrapping in 16 bits),
 * low bytes of all samples first, then the high bytes. Smooth ground leaves small residuals whose high bytes are
 * nearly all zero, so gzip shrinks the grid several times better than plain 16-bit samples.
 */

const predict = (q: Uint16Array, n: number, k: number): number => {
  const x = k % n;
  const left = x > 0 ? (q[k - 1] ?? 0) : 0;
  if (k < n) return left;
  const up = q[k - n] ?? 0;
  if (x === 0) return up;
  return left + up - (q[k - n - 1] ?? 0);
};

/** Encodes an n × n grid (row-major) with a quantisation step of at least `minStepM`. */
export function encodeHeights(heights: Float32Array, n: number, minStepM: number): Uint8Array {
  let lo = Infinity;
  let hi = -Infinity;
  for (const h of heights) {
    lo = Math.min(lo, h);
    hi = Math.max(hi, h);
  }
  const base = Math.fround(lo);
  const step = Math.fround(Math.max(minStepM, (hi - base) / 65535, 1e-4));
  const count = n * n;
  const q = new Uint16Array(count);
  for (let k = 0; k < count; k++)
    q[k] = Math.min(65535, Math.max(0, Math.round(((heights[k] ?? 0) - base) / step)));
  const out = new Uint8Array(8 + 2 * count);
  const view = new DataView(out.buffer);
  view.setFloat32(0, base, true);
  view.setFloat32(4, step, true);
  for (let k = 0; k < count; k++) {
    const d = (((q[k] ?? 0) - predict(q, n, k)) << 16) >> 16; // wrapped to int16
    const z = ((d << 1) ^ (d >> 15)) & 0xffff;
    out[8 + k] = z & 0xff;
    out[8 + count + k] = z >> 8;
  }
  return out;
}

/** Decodes what `encodeHeights` wrote into metres. */
export function decodeHeights(bin: ArrayBuffer | Uint8Array, n: number): Float32Array {
  const bytes = bin instanceof Uint8Array ? bin : new Uint8Array(bin);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const base = view.getFloat32(0, true);
  const step = view.getFloat32(4, true);
  const count = n * n;
  const q = new Uint16Array(count);
  const heights = new Float32Array(count);
  for (let k = 0; k < count; k++) {
    const z = (bytes[8 + k] ?? 0) | ((bytes[8 + count + k] ?? 0) << 8);
    const d = (z >>> 1) ^ -(z & 1);
    q[k] = (predict(q, n, k) + d) & 0xffff;
    heights[k] = base + (q[k] ?? 0) * step;
  }
  return heights;
}
