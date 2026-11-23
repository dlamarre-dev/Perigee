/**
 * Raster sources of the terrain tool, sampled by planetocentric latitude and east longitude (degrees):
 * - GeoTIFFs on the 3396.19 km sphere in the USGS "Mars equirectangular, centre longitude 0, true-scale latitude
 *   0" projection (HiRISE DTM/ortho mosaics, the controlled HiRISE and CTX DTMs of the USGS analysis-ready data)
 *   or its north/south polar stereographic one (Phoenix), read over HTTP range requests, only the rows and
 *   columns of a window at a chosen step, and cached on disk (tools/terrain/src/cache/) so a rerun downloads
 *   nothing;
 * - HRSC level-4 PDS3 images (sinusoidal or equirectangular), downloaded whole (tens of MB);
 * - the globe's own colour map (public/textures/mars/color-4k.webp), to balance the colours and fade into it.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fromFile, fromUrl, fromUrls, type GeoTIFF, type GeoTIFFImage, type MultiGeoTIFF } from 'geotiff';
import sharp from 'sharp';

export const USER_AGENT = 'Perigee tools (https://github.com/dlamarre-dev/Perigee)';
export const CACHE_DIR = resolve('tools/terrain/src');
const DEG = Math.PI / 180;

export interface Raster {
  /** Bilinear value at (lat, lon), NaN where the source has no data. */
  sample(latDeg: number, lonDeg: number): number;
}

/** A grid in projected metres: x = f(lon, lat), y = g(lat); row 0 at the top (largest y). */
export class Grid implements Raster {
  constructor(
    readonly data: Float32Array,
    readonly width: number,
    readonly height: number,
    /** Projected coordinates (m) of the centre of pixel (0, 0), and the step (m) between pixels. */
    readonly x0: number,
    readonly y0: number,
    readonly step: number,
    private readonly project: (latDeg: number, lonDeg: number) => [number, number],
  ) {}

  at(col: number, row: number): number {
    if (col < 0 || row < 0 || col >= this.width || row >= this.height) return NaN;
    return this.data[row * this.width + col] ?? NaN;
  }

  sample(latDeg: number, lonDeg: number): number {
    const [x, y] = this.project(latDeg, lonDeg);
    const fx = (x - this.x0) / this.step;
    const fy = (this.y0 - y) / this.step;
    const c = Math.floor(fx);
    const r = Math.floor(fy);
    const tx = fx - c;
    const ty = fy - r;
    const a = this.at(c, r);
    const b = this.at(c + 1, r);
    const d = this.at(c, r + 1);
    const e = this.at(c + 1, r + 1);
    if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(d) || Number.isNaN(e)) {
      // At the edge of the data: the nearest valid pixel.
      const near = this.at(Math.round(fx), Math.round(fy));
      return near;
    }
    return (a * (1 - tx) + b * tx) * (1 - ty) + (d * (1 - tx) + e * tx) * ty;
  }

  /** A copy blurred by a box of (2·radius + 1)² pixels (NaN pixels ignored), e.g. a low-pass luminance. */
  boxBlur(radius: number): Grid {
    const { width: w, height: h, data } = this;
    const pass = (src: Float32Array, horizontal: boolean): Float32Array => {
      const out = new Float32Array(src.length).fill(NaN);
      const n = horizontal ? w : h;
      const lines = horizontal ? h : w;
      for (let l = 0; l < lines; l++) {
        let sum = 0;
        let count = 0;
        const idx = (k: number): number => (horizontal ? l * w + k : k * w + l);
        for (let k = -radius; k <= radius; k++) {
          const v = k >= 0 && k < n ? (src[idx(k)] ?? NaN) : NaN;
          if (!Number.isNaN(v)) {
            sum += v;
            count++;
          }
        }
        for (let k = 0; k < n; k++) {
          if (count > 0) out[idx(k)] = sum / count;
          const outK = k - radius;
          const inK = k + radius + 1;
          const vo = outK >= 0 ? (src[idx(outK)] ?? NaN) : NaN;
          const vi = inK < n ? (src[idx(inK)] ?? NaN) : NaN;
          if (!Number.isNaN(vo)) {
            sum -= vo;
            count--;
          }
          if (!Number.isNaN(vi)) {
            sum += vi;
            count++;
          }
        }
      }
      return out;
    };
    return new Grid(pass(pass(data, true), false), w, h, this.x0, this.y0, this.step, this.project);
  }

  /** Fraction of valid pixels in a box of (2·radius + 1)² around each pixel (1 deep inside the data). */
  validity(radius: number): Grid {
    const mask = new Float32Array(this.data.length);
    for (let i = 0; i < mask.length; i++) mask[i] = Number.isNaN(this.data[i] ?? NaN) ? 0 : 1;
    return new Grid(mask, this.width, this.height, this.x0, this.y0, this.step, this.project).boxBlur(radius);
  }
}

/** USGS "Mars equirectangular, clon 0, latTs 0" on the 3396.19 km sphere: x = R·lon, y = R·lat. */
export const EQC_RADIUS_M = 3_396_190;
export const eqc = (latDeg: number, lonDeg: number): [number, number] => [
  EQC_RADIUS_M * lonDeg * DEG,
  EQC_RADIUS_M * latDeg * DEG,
];

/** Polar stereographic on the same sphere, true scale at the pole (`north`: centred on the north pole). */
export const polarStereographic =
  (north: boolean, poleLonDeg: number) =>
  (latDeg: number, lonDeg: number): [number, number] => {
    const s = north ? 1 : -1;
    const rho = 2 * EQC_RADIUS_M * Math.tan(Math.PI / 4 - (s * latDeg * DEG) / 2);
    const l = (lonDeg - poleLonDeg) * DEG;
    return [rho * Math.sin(l), -s * rho * Math.cos(l)];
  };

/** The projection of a GeoTIFF from its keys: only the two the USGS uses for Mars (see the header). */
function projectionOf(
  image: GeoTIFFImage,
  url: string,
): (latDeg: number, lonDeg: number) => [number, number] {
  const k = image.getGeoKeys() as Record<string, number | string | undefined> | null;
  const radius = Number(k?.['GeogSemiMajorAxisGeoKey'] ?? EQC_RADIUS_M);
  if (Math.abs(radius - EQC_RADIUS_M) > 1) throw new Error(`${url}: sphere of radius ${radius} m`);
  const transform = Number(k?.['ProjCoordTransGeoKey'] ?? 17);
  if (transform === 17) {
    const clon = Number(k?.['ProjCenterLongGeoKey'] ?? k?.['ProjNatOriginLongGeoKey'] ?? 0);
    const latTs = Number(k?.['ProjStdParallel1GeoKey'] ?? 0);
    if (clon !== 0 || latTs !== 0)
      throw new Error(`${url}: equirectangular with clon ${clon}, latTs ${latTs}`);
    return eqc;
  }
  if (transform === 15) {
    const lat0 = Number(k?.['ProjNatOriginLatGeoKey'] ?? 90);
    const scale = Number(k?.['ProjScaleAtNatOriginGeoKey'] ?? 1);
    if (Math.abs(Math.abs(lat0) - 90) > 1e-9 || scale !== 1)
      throw new Error(`${url}: polar stereographic ${lat0}, ${scale}`);
    return polarStereographic(lat0 > 0, Number(k?.['ProjStraightVertPoleLongGeoKey'] ?? 0));
  }
  throw new Error(`${url}: projection ${transform} not supported`);
}

export interface LatLonBox {
  readonly south: number;
  readonly north: number;
  readonly west: number;
  readonly east: number;
}

async function openTiff(url: string, overviews?: string): Promise<GeoTIFF | MultiGeoTIFF> {
  const http = { headers: { 'User-Agent': USER_AGENT }, cacheSize: 200, blockSize: 256 * 1024 } as never;
  // External overviews (GDAL `.ovr`): read with the main file, its images following the main one.
  if (overviews) return fromUrls(url, [overviews], http);
  // A copy downloaded whole into the cache is read locally.
  const local = join(CACHE_DIR, 'files', url.split('/').pop() ?? '');
  if (url.startsWith('http') && existsSync(local)) return fromFile(local);
  return url.startsWith('http') ? fromUrl(url, http) : fromFile(url);
}

async function pool<T>(items: readonly T[], size: number, run: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  let done = 0;
  const report = Math.max(1, Math.floor(items.length / 20));
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const item = items[next++] as T;
        await run(item);
        if (++done % report === 0) process.stdout.write(`  ${Math.round((100 * done) / items.length)}%\r`);
      }
    }),
  );
}

/**
 * A window of a GeoTIFF (equirectangular or polar stereographic, see the header) (band `band`, or the mean of the bands when `luminance`) at about `stepM` metres:
 * the overview whose pixels are closest to (not larger than) the step, every k-th row and column of it. Cached.
 */
export async function tiffWindow(
  url: string,
  box: LatLonBox,
  stepM: number,
  options: { luminance?: boolean; nodata?: number; overviews?: string } = {},
): Promise<Grid> {
  const key = createHash('sha1')
    .update(JSON.stringify([url, box, stepM, options]))
    .digest('hex')
    .slice(0, 16);
  const cacheFile = join(CACHE_DIR, 'cache', `${key}.f32`);
  const metaFile = `${cacheFile}.json`;
  if (existsSync(cacheFile) && existsSync(metaFile)) {
    const meta = JSON.parse(await readFile(metaFile, 'utf8')) as {
      width: number;
      height: number;
      x0: number;
      y0: number;
      step: number;
      polar?: { north: boolean; poleLonDeg: number };
    };
    const buf = await readFile(cacheFile);
    const data = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
    const project = meta.polar ? polarStereographic(meta.polar.north, meta.polar.poleLonDeg) : eqc;
    return new Grid(data, meta.width, meta.height, meta.x0, meta.y0, meta.step, project);
  }
  const tiff = await openTiff(url, options.overviews);
  const base = await tiff.getImage(0);
  const project = projectionOf(base, url);
  const keys = base.getGeoKeys() as Record<string, number | undefined> | null;
  const polar =
    project === eqc
      ? undefined
      : {
          north: Number(keys?.['ProjNatOriginLatGeoKey'] ?? 90) > 0,
          poleLonDeg: Number(keys?.['ProjStraightVertPoleLongGeoKey'] ?? 0),
        };
  const [resX] = base.getResolution();
  const nodata = options.nodata ?? base.getGDALNoData() ?? NaN;
  // Overviews: the coarsest whose pixel is still at most the step.
  let image: GeoTIFFImage = base;
  let res = Math.abs(resX ?? 1);
  const count = await tiff.getImageCount();
  for (let i = 1; i < count; i++) {
    const o = await tiff.getImage(i);
    const r = (Math.abs(resX ?? 1) * base.getWidth()) / o.getWidth();
    if (r <= stepM * 1.01 && r > res && o.getHeight() * base.getWidth() === o.getWidth() * base.getHeight()) {
      image = o;
      res = r;
    }
  }
  const k = Math.max(1, Math.round(stepM / res));
  const step = k * res;
  const [ox, oy] = base.getOrigin();
  // The box's outline in projected metres (a polar projection bends its edges).
  let xw = Infinity;
  let xe = -Infinity;
  let ys = Infinity;
  let yn = -Infinity;
  for (let a = 0; a <= 40; a++)
    for (let b = 0; b <= 40; b++) {
      if (a % 40 !== 0 && b % 40 !== 0) continue;
      const [x, y] = project(
        box.south + ((box.north - box.south) * a) / 40,
        box.west + ((box.east - box.west) * b) / 40,
      );
      xw = Math.min(xw, x);
      xe = Math.max(xe, x);
      ys = Math.min(ys, y);
      yn = Math.max(yn, y);
    }
  const c0 = Math.max(0, Math.floor((xw - (ox ?? 0)) / res));
  const c1 = Math.min(image.getWidth(), Math.ceil((xe - (ox ?? 0)) / res) + 1);
  const r0 = Math.max(0, Math.floor(((oy ?? 0) - yn) / res));
  const r1 = Math.min(image.getHeight(), Math.ceil(((oy ?? 0) - ys) / res) + 1);
  // A box beside the raster (one of several models over a terrain): an empty grid.
  if (c1 <= c0 || r1 <= r0) return new Grid(new Float32Array([NaN]), 1, 1, 0, 0, 1, project);
  const width = Math.ceil((c1 - c0) / k);
  const height = Math.ceil((r1 - r0) / k);
  const data = new Float32Array(width * height).fill(NaN);
  const tiled = image.getTileHeight() > 1;
  const bands = image.getSamplesPerPixel();
  const put = (row: number, rasters: ArrayLike<number>[], rowsIn: number, rIn: number): void => {
    const w = c1 - c0;
    for (let col = 0; col < width; col++) {
      const ci = col * k;
      let v = 0;
      let valid = true;
      const nb = options.luminance ? bands : 1;
      for (let b = 0; b < nb; b++) {
        const x = rasters[b]?.[rIn * w + ci] ?? NaN;
        if (x === nodata || Number.isNaN(x) || x < -1e30) valid = false;
        v += x;
      }
      if (rowsIn > 0 && valid) data[row * width + col] = v / nb;
    }
  };
  console.log(
    `  reading ${url.split('/').pop()} rows ${r0}–${r1} cols ${c0}–${c1} every ${k} (${step.toFixed(2)} m): ${width}×${height}`,
  );
  if (tiled) {
    // Tiled (COG): one read per band of rows, every k-th row kept.
    const band = 512;
    const starts = Array.from({ length: Math.ceil((r1 - r0) / band) }, (_, i) => r0 + i * band);
    await pool(starts, 6, async (s) => {
      const e = Math.min(r1, s + band);
      const rasters = (await image.readRasters({ window: [c0, s, c1, e] })) as unknown as ArrayLike<number>[];
      for (let r = s; r < e; r++) {
        if ((r - r0) % k !== 0) continue;
        put((r - r0) / k, rasters, e - s, r - s);
      }
    });
  } else {
    // Strips of one row: only the rows kept are read.
    const rows = Array.from({ length: height }, (_, i) => r0 + i * k).filter((r) => r < r1);
    await pool(rows, 24, async (r) => {
      const rasters = (await image.readRasters({
        window: [c0, r, c1, r + 1],
      })) as unknown as ArrayLike<number>[];
      put((r - r0) / k, rasters, 1, 0);
    });
  }
  const x0 = (ox ?? 0) + (c0 + 0.5) * res;
  const y0 = (oy ?? 0) - (r0 + 0.5) * res;
  await mkdir(dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, Buffer.from(data.buffer));
  await writeFile(metaFile, JSON.stringify({ width, height, x0, y0, step, ...(polar ? { polar } : {}) }));
  return new Grid(data, width, height, x0, y0, step, project);
}

/** Downloads a file once into the cache. */
export async function cached(url: string): Promise<Buffer> {
  const file = join(CACHE_DIR, 'files', url.split('/').pop() ?? 'file');
  if (existsSync(file)) return readFile(file);
  console.log(`  downloading ${url}`);
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (res.status !== 200) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, buf);
  return buf;
}

/**
 * An HRSC level-4 PDS3 image (attached label): 8-bit reflectance (DN·REFLECTANCE_SCALING_FACTOR +
 * REFLECTANCE_OFFSET, 0 = no data) or 16-bit MSB heights (m, −32768 = no data), sinusoidal or equirectangular.
 * Pixel (sample s, line l), 1-based: s = SAMPLE_PROJECTION_OFFSET + x / MAP_SCALE + 1, l = LINE_PROJECTION_OFFSET −
 * y / MAP_SCALE + 1, with x, y in km on the label's sphere.
 */
export async function hrscImage(url: string): Promise<Grid> {
  const buf = await cached(url);
  const head = buf.subarray(0, Math.min(buf.length, 200_000)).toString('latin1');
  const num = (key: string): number => {
    const m = new RegExp(`^\\s*${key}\\s*=\\s*(-?[\\d.]+(?:[eE][-+]?\\d+)?)`, 'm').exec(head);
    if (!m) throw new Error(`${url}: no ${key}`);
    return Number(m[1]);
  };
  const str = (key: string): string =>
    new RegExp(`^\\s*${key}\\s*=\\s*"?([A-Z_]+)`, 'm').exec(head)?.[1] ?? '';
  const recordBytes = num('RECORD_BYTES');
  const imagePtr = num('\\^IMAGE');
  const lines = num('LINES');
  const samples = num('LINE_SAMPLES');
  const bits = num('SAMPLE_BITS');
  const radiusKm = num('A_AXIS_RADIUS');
  const clon = num('CENTER_LONGITUDE');
  const scaleKm = num('MAP_SCALE');
  const lineOff = num('LINE_PROJECTION_OFFSET');
  const sampleOff = num('SAMPLE_PROJECTION_OFFSET');
  const projection = str('MAP_PROJECTION_TYPE');
  const reflectance = bits === 8;
  const rScale = reflectance ? num('REFLECTANCE_SCALING_FACTOR') : 1;
  const rOffset = reflectance ? num('MEX:REFLECTANCE_OFFSET') : 0;
  const start = (imagePtr - 1) * recordBytes;
  const data = new Float32Array(lines * samples);
  for (let i = 0; i < lines * samples; i++) {
    if (reflectance) {
      const dn = buf[start + i] ?? 0;
      data[i] = dn === 0 ? NaN : dn * rScale + rOffset;
    } else {
      const v = buf.readInt16BE(start + 2 * i);
      data[i] = v === -32768 ? NaN : v;
    }
  }
  const R = radiusKm * 1000;
  const project =
    projection === 'SINUSOIDAL'
      ? (latDeg: number, lonDeg: number): [number, number] => {
          let dl = lonDeg - clon;
          dl -= 360 * Math.round(dl / 360);
          return [R * dl * DEG * Math.cos(latDeg * DEG), R * latDeg * DEG];
        }
      : (latDeg: number, lonDeg: number): [number, number] => {
          let dl = lonDeg - clon;
          dl -= 360 * Math.round(dl / 360);
          return [R * dl * DEG, R * latDeg * DEG];
        };
  if (projection !== 'SINUSOIDAL' && projection !== 'EQUIRECTANGULAR')
    throw new Error(`${url}: projection ${projection} not supported`);
  // Pixel (0, 0) centre: s = 1, l = 1 → x = −sampleOff·scale, y = lineOff·scale (km).
  const step = scaleKm * 1000;
  return new Grid(data, samples, lines, -sampleOff * step, lineOff * step, step, project);
}

/** The globe's colour map (sRGB bytes, equirectangular, longitude −180 at the left edge). */
export async function globeMap(
  file: string,
): Promise<{ sample(latDeg: number, lonDeg: number): [number, number, number] }> {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const px = (c: number, r: number, k: number): number =>
    data[(Math.min(h - 1, Math.max(0, r)) * w + (((c % w) + w) % w)) * 3 + k] ?? 0;
  return {
    sample(latDeg, lonDeg) {
      const fx = ((lonDeg + 180) / 360) * w - 0.5;
      const fy = ((90 - latDeg) / 180) * h - 0.5;
      const c = Math.floor(fx);
      const r = Math.floor(fy);
      const tx = fx - c;
      const ty = fy - r;
      const out: [number, number, number] = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        out[k] =
          (px(c, r, k) * (1 - tx) + px(c + 1, r, k) * tx) * (1 - ty) +
          (px(c, r + 1, k) * (1 - tx) + px(c + 1, r + 1, k) * tx) * ty;
      }
      return out;
    },
  };
}

/**
 * MOLA MEGDR 64 px/deg topography (metres above the areoid, MSB int16, simple cylindrical tiles of 90° × 180°
 * starting at their north-west corner), only the rows of `box` read by range requests. The last resort under the
 * HiRISE and HRSC models (926 m pixels), so the terrain never has a hole.
 */
export async function molaWindow(box: LatLonBox): Promise<Grid> {
  const ppd = 64;
  const top = box.north > 0 ? 90 : 0;
  const west = box.west >= 180 || box.west < 0 ? 180 : 0;
  if (box.south < top - 90 || box.east > west + 180 || (box.west < 0 && box.east > 0))
    throw new Error('terrain box spans two MOLA tiles');
  const name = `megt${top === 90 ? '90' : '00'}n${west === 180 ? '180' : '000'}gb.img`;
  const url = `https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/mgsl_300x/meg064/${name}`;
  const width = 180 * ppd;
  const r0 = Math.max(0, Math.floor((top - box.north) * ppd) - 1);
  const r1 = Math.min(90 * ppd, Math.ceil((top - box.south) * ppd) + 1);
  const key = join(CACHE_DIR, 'files', `${name}.${r0}-${r1}`);
  let bytes: Buffer;
  if (existsSync(key)) bytes = await readFile(key);
  else {
    console.log(`  reading ${name} rows ${r0}–${r1}`);
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Range: `bytes=${r0 * width * 2}-${r1 * width * 2 - 1}` },
    });
    if (res.status !== 206) throw new Error(`HTTP ${res.status} for ${url}`);
    bytes = Buffer.from(await res.arrayBuffer());
    await mkdir(dirname(key), { recursive: true });
    await writeFile(key, bytes);
  }
  const height = r1 - r0;
  const data = new Float32Array(width * height);
  for (let i = 0; i < data.length; i++) data[i] = bytes.readInt16BE(2 * i);
  const lon0 = box.west < 0 ? box.west + 360 : box.west;
  const project = (latDeg: number, lonDeg: number): [number, number] => {
    let lon = lonDeg - west;
    if (lon < -90 && lon0 >= 180) lon += 360;
    return [lon, latDeg];
  };
  // Pixel centres: lon west + (c + 0.5)/ppd, lat top − (r + 0.5)/ppd.
  return new Grid(data, width, height, 0.5 / ppd, top - (r0 + 0.5) / ppd, 1 / ppd, project);
}
