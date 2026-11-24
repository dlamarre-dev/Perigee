/**
 * Builds the terrain tiles of catalog/terrains.json into public/terrain/<id>/ (src/render/TerrainPatch.ts).
 * Run: npx tsx tools/terrain/build.ts [id…]   (downloads cached in tools/terrain/src/, ignored by git)
 *
 * A terrain is a square of `sizeKm` on the plane tangent at its centre (src/astro/terrainFrame.ts), tiled as a
 * quadtree. Each tile holds GRID × GRID heights and a TEX × TEX colour image:
 * - heights (m, relative to `heightRefM`, the mean around the square's edge): the HiRISE DTMs where they cover
 *   (each faded in over ~1 km at its border), else the CTX DTMs (~500 m), else the HRSC DTMs blended, else MOLA,
 *   each model shifted onto the first HiRISE one (or the lower layers) by their median difference; eased to 0
 *   across the outer FEATHER of the half-side, where the patch meets the smooth body.
 * - colour: HRSC's red, green and blue reflectance, scaled so its mean matches the body's own map over the
 *   square, times the HiRISE images' luminance over its local mean (~100 m): HRSC's colour with HiRISE's detail,
 *   labelled "reconstructed colour"; eased into the body's map near the edge and where HRSC has no data.
 * Levels: 0–3 everywhere, 4 where a CTX DTM covers, 4–5 where a HiRISE DTM covers, then down to `maxLevel` along
 * the paths driven
 * (`detail.bufferM`) and around the sites (`detail.aroundSitesM`).
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import sharp from 'sharp';
import { MARS_RADIUS_KM, MOON_RADIUS_KM } from '../../src/astro/bodies';
import { latLonToUnit } from '../../src/astro/frames';
import {
  dirToLatLonDeg,
  dirToLocal,
  edgeWeight,
  localToDir,
  terrainFrame,
  tileBoundsM,
  tileKey,
  type TerrainFrame,
} from '../../src/astro/terrainFrame';
import {
  LandingSitesSchema,
  RoverTraversesSchema,
  TerrainIndexSchema,
  TerrainsCatalogSchema,
  type LandingSite,
  type TerrainEntry,
} from '../../src/data/schemas';
import { encodeHeights } from '../../src/data/terrainHeights';
import {
  rasterWindow,
  globeMap,
  hrscImage,
  molaWindow,
  type Grid,
  type LatLonBox,
  type Raster,
} from './raster';

export const GRID = 129;
export const TEX = 256;
export const FEATHER = 0.15;
/** Levels drawn everywhere, where a CTX DTM covers, and where a HiRISE DTM covers. */
const BASE_LEVELS = 3;
const CTX_LEVELS = 4;
const HIRISE_LEVELS = 5;
/** From this level, the fine (2 m heights, 1 m image) grids are sampled. */
const FINE_LEVEL = 6;
/** Height quantisation step, as a fraction of the vertex spacing. */
const HEIGHT_STEP = 0.01;
/** Blend half-width at an HRSC model's edge, in its own cells (50–75 m). */
const HRSC_BLEND_CELLS = 20;
/** How far each pixel's chroma is pulled towards the square's mean tone. */
const SATURATION_PULL = 0.4;
/** `--count`: print the planned tiles per level and stop. */
const COUNT_ONLY = process.argv.includes('--count');
/** `--upto=N`: stop at level N (a quick look at the colour; the index is then partial, rebuild before use). */
const UP_TO = Number(process.argv.find((a) => a.startsWith('--upto='))?.slice(7) ?? Infinity);

const smooth = (e0: number, e1: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
const toLinear = (c: number): number => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (l: number): number => {
  const v = l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, v)) * 255);
};
const median = (a: number[]): number => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? (s[Math.floor(s.length / 2)] ?? 0) : 0;
};

/** Latitude/longitude box of the square, with a margin. */
function boxOf(f: TerrainFrame, halfM: number, marginM = 0): LatLonBox {
  let south = 90;
  let north = -90;
  let west = 180;
  let east = -180;
  const h = halfM + marginM;
  for (let k = 0; k <= 40; k++) {
    const t = -h + (2 * h * k) / 40;
    for (const [x, y] of [
      [t, -h],
      [t, h],
      [-h, t],
      [h, t],
    ] as const) {
      const [lat, lon] = dirToLatLonDeg(localToDir(f, x, y));
      south = Math.min(south, lat);
      north = Math.max(north, lat);
      west = Math.min(west, lon);
      east = Math.max(east, lon);
    }
  }
  return { south, north, west, east };
}

/** Local metres of a lat/lon (inverse gnomonic). */
function toLocal(f: TerrainFrame, latDeg: number, lonDeg: number): [number, number] {
  return dirToLocal(f, latLonToUnit((latDeg * Math.PI) / 180, (lonDeg * Math.PI) / 180)) ?? [NaN, NaN];
}

/** The paths driven of these missions (flat lon/lat), from public/traverses/ and the local data copy. */
async function pathsOf(missions: readonly string[], sites: readonly LandingSite[]): Promise<number[][]> {
  const out: number[][] = [];
  let live: Record<string, { lonLatDeg: number[] }> = {};
  const liveFile = 'public/data/mars/traverses.json.gz';
  if (existsSync(liveFile))
    live = RoverTraversesSchema.parse(JSON.parse(gunzipSync(await readFile(liveFile)).toString()));
  for (const s of sites) {
    if (!s.mission || !missions.includes(s.mission)) continue;
    if (s.traverse) {
      out.push(
        RoverTraversesSchema.parse({
          t: JSON.parse(await readFile(join('public', s.traverse.path), 'utf8')),
        })['t']?.lonLatDeg ?? [],
      );
    } else if (s.feed?.traverse) {
      const t = live[s.id];
      if (t) out.push(t.lonLatDeg);
      else console.warn(`  no local traverse for ${s.id}: run the rovers pipeline or data:pull first`);
    }
  }
  return out;
}

async function build(entry: TerrainEntry, allSites: readonly LandingSite[]): Promise<void> {
  console.log(`terrain ${entry.id}`);
  const body = entry.body ?? 'mars';
  const radiusM = (body === 'moon' ? MOON_RADIUS_KM : MARS_RADIUS_KM) * 1000;
  const f = terrainFrame(entry.centre.latDeg, entry.centre.lonDeg, radiusM);
  const sizeM = entry.sizeKm * 1000;
  const half = sizeM / 2;
  const box = boxOf(f, half, 2000);

  // Detail region: the paths and the sites, in local metres.
  const sites = allSites.filter((s) => entry.sites.includes(s.id));
  const paths = await pathsOf(entry.detail.missions, allSites);
  const detailPts: [number, number][] = [];
  for (const p of paths)
    for (let i = 0; i + 1 < p.length; i += 2) detailPts.push(toLocal(f, p[i + 1] ?? 0, p[i] ?? 0));
  const sitePts = sites.map((s) => toLocal(f, s.latDeg, s.lonDeg));
  const pad = Math.max(entry.detail.bufferM, entry.detail.aroundSitesM) + 300;
  const all = [...detailPts, ...sitePts];
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const dMin: [number, number] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  const dMax: [number, number] = [Math.max(...xs) + pad, Math.max(...ys) + pad];
  const detailBox: LatLonBox = (() => {
    const corners = [
      [dMin[0], dMin[1]],
      [dMin[0], dMax[1]],
      [dMax[0], dMin[1]],
      [dMax[0], dMax[1]],
    ].map(([x, y]) => dirToLatLonDeg(localToDir(f, x ?? 0, y ?? 0)));
    return {
      south: Math.min(...corners.map((c) => c[0])),
      north: Math.max(...corners.map((c) => c[0])),
      west: Math.min(...corners.map((c) => c[1])),
      east: Math.max(...corners.map((c) => c[1])),
    };
  })();
  console.log(
    `  detail region ${((dMax[0] - dMin[0]) / 1000).toFixed(1)} × ${((dMax[1] - dMin[1]) / 1000).toFixed(1)} km, ${detailPts.length} path points`,
  );

  // Sources.
  // The global model under everything: MOLA on Mars unless the entry names one (LOLA on the Moon).
  const baseDem = entry.elevation.base;
  const mola = baseDem
    ? (await rasterWindow(baseDem.url, box, 100)).scaled(baseDem.scale ?? 1)
    : await molaWindow(box);
  const hrscDtms: Grid[] = [];
  for (const url of entry.elevation.hrsc) hrscDtms.push(await hrscImage(url));
  const hiUrls = entry.elevation.hirise ?? [];
  const hiCoarse: Grid[] = [];
  const hiFine: Grid[] = [];
  for (const url of hiUrls) {
    hiCoarse.push(await rasterWindow(url, box, 16));
    hiFine.push(await rasterWindow(url, detailBox, 2));
  }
  // Wide enough (~1 km of blend inside each HiRISE edge) that its offset from the lower models shows no step.
  const hiValid = hiCoarse.map((g) => g.validity(60));
  const ctx: Grid[] = [];
  for (const url of entry.elevation.ctx ?? []) ctx.push(await rasterWindow(url, box, 20));
  const ctxValid = ctx.map((g) => g.validity(25));
  const hrscColour = entry.image.colour;
  const [red, green, blue] = hrscColour
    ? await Promise.all([hrscImage(hrscColour.red), hrscImage(hrscColour.green), hrscImage(hrscColour.blue)])
    : [undefined, undefined, undefined];
  const colourValid = red?.validity(8);
  // HiRISE images: 0 is outside the image (black borders), never ground.
  const details: { coarse: Grid; fine: Grid; low: Grid; wide?: Grid; valid: Grid }[] = [];
  for (const d of entry.image.detail ?? []) {
    const url = typeof d === 'string' ? d : d.url;
    const options = {
      luminance: true,
      nodata: 0,
      ...(typeof d === 'string' || !d.overviews ? {} : { overviews: d.overviews }),
    };
    const meanM = typeof d === 'string' ? undefined : d.meanM;
    const coarse = await rasterWindow((typeof d === 'string' ? undefined : d.coarse) ?? url, box, 8, options);
    const low = coarse.boxBlur(6);
    // The detail fades out over ~1 km at the edge of each image's coverage, so its end draws no line.
    details.push({
      coarse,
      fine: await rasterWindow(url, detailBox, 1, options),
      low,
      ...(meanM ? { wide: coarse.boxBlur(Math.round(meanM / 16)) } : {}),
      valid: coarse.validity(120),
    });
  }
  const globe = await globeMap(`public/textures/${body}/color-4k.webp`);

  // Offsets of the HRSC and MOLA models onto the reference (HiRISE when present, else the first HRSC).
  const samples: [number, number][] = [];
  for (let j = 0; j < 80; j++)
    for (let i = 0; i < 80; i++) {
      const [lat, lon] = dirToLatLonDeg(
        localToDir(f, -half + ((i + 0.5) * sizeM) / 80, -half + ((j + 0.5) * sizeM) / 80),
      );
      samples.push([lat, lon]);
    }
  // The first model, finest first, that covers enough of the square for the others to be matched onto it (a small
  // HiRISE model, Victoria crater's, overlapped too few HRSC samples: they were all dropped).
  const coversEnough = (r: Raster): boolean =>
    samples.filter(([lat, lon]) => !Number.isNaN(r.sample(lat, lon))).length >= samples.length / 10;
  const reference: Raster | undefined = [...hiCoarse, ...ctx, ...hrscDtms].find(coversEnough);
  const offsetOnto = (r: Raster): number => {
    if (!reference || r === reference) return 0;
    const d: number[] = [];
    for (const [lat, lon] of samples) {
      const a = reference.sample(lat, lon);
      const b = r.sample(lat, lon);
      if (!Number.isNaN(a) && !Number.isNaN(b)) d.push(a - b);
    }
    return d.length > 50 ? median(d) : NaN;
  };
  const hrscOffsets = hrscDtms.map((g) => offsetOnto(g));
  let molaOffset = offsetOnto(mola);
  if (Number.isNaN(molaOffset)) molaOffset = 0;
  console.log(
    `  offsets onto the reference: HRSC ${hrscOffsets.map((o) => o.toFixed(1)).join(', ')} m, MOLA ${molaOffset.toFixed(1)} m`,
  );

  // The HRSC models disagree by metres to tens of metres where they meet (and with MOLA): each one fades in
  // over ~1–2 km from its edge, blended with the others and MOLA there, so no step shows along a strip's edge.
  const hrscValid = hrscDtms.map((g) => g.validity(HRSC_BLEND_CELLS));
  const lowHeight = (lat: number, lon: number): number => {
    let sum = 0;
    let weight = 0;
    for (let k = 0; k < hrscDtms.length; k++) {
      const o = hrscOffsets[k] ?? NaN;
      const dtm = hrscDtms[k];
      if (Number.isNaN(o) || !dtm) continue;
      const v = dtm.sample(lat, lon);
      if (Number.isNaN(v)) continue;
      const w = smooth(0.5, 1, hrscValid[k]?.sample(lat, lon) || 0);
      sum += w * (v + o);
      weight += w;
    }
    const rest = Math.max(0, 1 - weight);
    if (rest > 0) {
      sum += rest * (mola.sample(lat, lon) + molaOffset);
      weight += rest;
    }
    return sum / weight;
  };
  // The other CTX and HiRISE models: onto the reference where they overlap it, else onto the HRSC/MOLA ground.
  const offsetOntoLow = (r: Raster): number => {
    const d: number[] = [];
    for (const [lat, lon] of samples) {
      const b = r.sample(lat, lon);
      if (!Number.isNaN(b)) d.push(lowHeight(lat, lon) - b);
    }
    return d.length ? median(d) : 0;
  };
  const layerOffset = (r: Raster): number => {
    const o = offsetOnto(r);
    return Number.isNaN(o) ? offsetOntoLow(r) : o;
  };
  const ctxOffsets = ctx.map(layerOffset);
  const hiOffsets = hiCoarse.map(layerOffset);
  if (ctx.length + hiCoarse.length)
    console.log(
      `  CTX offsets ${ctxOffsets.map((o) => o.toFixed(1)).join(', ') || '-'} m, HiRISE ${hiOffsets.map((o) => o.toFixed(1)).join(', ') || '-'} m`,
    );
  // Layers from the lowest priority up, each faded in from its edge: the first listed model wins on top.
  const height = (lat: number, lon: number, fine: boolean): number => {
    let h = lowHeight(lat, lon);
    for (let k = ctx.length - 1; k >= 0; k--) {
      const w = smooth(0.5, 1, ctxValid[k]?.sample(lat, lon) || 0);
      const v = w > 0 ? (ctx[k]?.sample(lat, lon) ?? NaN) : NaN;
      if (!Number.isNaN(v)) h += (v + (ctxOffsets[k] ?? 0) - h) * w;
    }
    for (let k = hiCoarse.length - 1; k >= 0; k--) {
      const w = smooth(0.5, 1, hiValid[k]?.sample(lat, lon) || 0);
      if (w <= 0) continue;
      let v = fine ? (hiFine[k]?.sample(lat, lon) ?? NaN) : NaN;
      if (Number.isNaN(v)) v = hiCoarse[k]?.sample(lat, lon) ?? NaN;
      if (!Number.isNaN(v)) h += (v + (hiOffsets[k] ?? 0) - h) * w;
    }
    return h;
  };

  // Reference height: the mean around the edge.
  const edge: number[] = [];
  for (let k = 0; k < 400; k++) {
    const t = -half + (sizeM * k) / 400;
    for (const [x, y] of [
      [t, -half],
      [t, half],
      [-half, t],
      [half, t],
    ] as const) {
      const [lat, lon] = dirToLatLonDeg(localToDir(f, x, y));
      const v = lowHeight(lat, lon);
      if (!Number.isNaN(v)) edge.push(v);
    }
  }
  const heightRefM = Math.round(edge.reduce((a, b) => a + b, 0) / edge.length);

  // Colour: HRSC reflectance carries the atmosphere's haze, an offset that washes the ground out. Dark-object
  // subtraction removes most of it (90 % of each channel's 0.5th percentile over the square), then gains match
  // the globe map's linear colour in mean, so the patch keeps the globe's tone and gains contrast.
  const valid: [number, number, number][] = [];
  const hrscAt = (lat: number, lon: number): [number, number, number] =>
    red && green && blue
      ? [red.sample(lat, lon), green.sample(lat, lon), blue.sample(lat, lon)]
      : [NaN, NaN, NaN];
  for (const [lat, lon] of samples) {
    const v = hrscAt(lat, lon);
    if (!v.some((x) => Number.isNaN(x))) valid.push(v);
  }
  const haze = [0, 1, 2].map((k) => {
    const sorted = valid.map((v) => v[k] ?? 0).sort((a, b) => a - b);
    return 0.9 * (sorted[Math.floor(sorted.length * 0.005)] ?? 0);
  }) as [number, number, number];
  const sumG: [number, number, number] = [0, 0, 0];
  const sumH: [number, number, number] = [0, 0, 0];
  for (const [lat, lon] of samples) {
    const v = hrscAt(lat, lon);
    if (v.some((x) => Number.isNaN(x))) continue;
    const m = globe.sample(lat, lon);
    for (const k of [0, 1, 2] as const) {
      sumH[k] += Math.max(0, (v[k] ?? 0) - haze[k]);
      sumG[k] += toLinear(m[k]);
    }
  }
  const gains = sumH.map((h, k) => (h > 0 ? (sumG[k] ?? 0) / h : 1)) as [number, number, number];
  // The haze-free channels exaggerate colour differences (blue dunes): pull each pixel's chroma 40 % towards
  // the globe's mean tone over the square, at the same brightness.
  const tone = sumG.map((g) => g / Math.max(1e-9, (sumG[0] + sumG[1] + sumG[2]) / 3));
  console.log(
    `  haze ${haze.map((h) => h.toFixed(3)).join(', ')}, colour gains ${gains.map((g) => g.toFixed(3)).join(', ')}, height reference ${heightRefM} m`,
  );

  const colour = (
    lat: number,
    lon: number,
    x: number,
    y: number,
    fine: boolean,
    out: Uint8Array,
    o: number,
  ): void => {
    const g = globe.sample(lat, lon);
    const base = [toLinear(g[0]), toLinear(g[1]), toLinear(g[2])];
    // Detail below ~100 m from the first image covering; the broader shading (~100 m to `meanM`) from the
    // first image that has it, so a HiRISE strip inside a CTX image keeps the CTX's shading of larger features.
    let ratio = 1;
    let broad = 1;
    for (let k = details.length - 1; k >= 0; k--) {
      const d = details[k];
      if (!d) continue;
      const w = smooth(0.5, 1, d.valid.sample(lat, lon) || 0);
      if (w <= 0) continue;
      let l = fine ? d.fine.sample(lat, lon) : NaN;
      if (Number.isNaN(l)) l = d.coarse.sample(lat, lon);
      const low = d.low.sample(lat, lon);
      if (!Number.isNaN(l) && !Number.isNaN(low) && low > 0)
        ratio += (Math.min(2.5, Math.max(0.3, l / low)) - ratio) * w;
      const wide = d.wide?.sample(lat, lon) ?? NaN;
      if (!Number.isNaN(wide) && !Number.isNaN(low) && wide > 0)
        broad += (Math.min(2, Math.max(0.5, low / wide)) - broad) * w;
    }
    ratio = Math.min(2.5, Math.max(0.3, ratio * broad));
    // Where HRSC has no colour, the HiRISE detail still shades the globe's.
    const detailed = base.map((v) => v * ratio);
    let c = detailed;
    const [r, gr, b] = hrscAt(lat, lon);
    if (colourValid && !Number.isNaN(r) && !Number.isNaN(gr) && !Number.isNaN(b)) {
      const raw = [r, gr, b].map((v, k) => Math.max(0, v - (haze[k] ?? 0)) * (gains[k] ?? 1) * ratio);
      const lum = ((raw[0] ?? 0) + (raw[1] ?? 0) + (raw[2] ?? 0)) / 3;
      const own = raw.map((v, k) => v + (lum * (tone[k] ?? 1) - v) * SATURATION_PULL);
      const w = smooth(0.5, 1, colourValid.sample(lat, lon) || 0);
      c = own.map((v, k) => (detailed[k] ?? 0) + (v - (detailed[k] ?? 0)) * w);
    }
    const we = edgeWeight(sizeM, FEATHER, x, y);
    for (let k = 0; k < 3; k++) out[o + k] = toSrgb((base[k] ?? 0) + ((c[k] ?? 0) - (base[k] ?? 0)) * we);
  };

  // Which tiles.
  const coverage = (grids: readonly Grid[]): [number, number][] => {
    const pts: [number, number][] = [];
    for (const [lat, lon] of samples)
      if (grids.some((g) => !Number.isNaN(g.sample(lat, lon)))) pts.push(toLocal(f, lat, lon));
    return pts;
  };
  const hiBounds = coverage(hiCoarse);
  const ctxBounds = coverage(ctx);
  const cell = sizeM / 80;
  const nearAny = (
    pts: readonly [number, number][],
    x0: number,
    y0: number,
    side: number,
    pad2: number,
  ): boolean =>
    pts.some(([x, y]) => x > x0 - pad2 && x < x0 + side + pad2 && y > y0 - pad2 && y < y0 + side + pad2);
  const needed = (level: number, i: number, j: number): boolean => {
    if (level > UP_TO) return false;
    if (level <= BASE_LEVELS) return true;
    const { x0, y0, sideM } = tileBoundsM(sizeM, level, i, j);
    if (level <= HIRISE_LEVELS && nearAny(hiBounds, x0, y0, sideM, cell)) return true;
    if (level <= CTX_LEVELS && nearAny(ctxBounds, x0, y0, sideM, cell)) return true;
    if (level > entry.maxLevel) return false;
    return (
      nearAny(detailPts, x0, y0, sideM, entry.detail.bufferM) ||
      nearAny(sitePts, x0, y0, sideM, entry.detail.aroundSitesM)
    );
  };

  // Count first (cheap: no sampling), so a tree over the budget shows before any tile is built.
  const planned = new Map<number, number>();
  for (const stack: [number, number, number][] = [[0, 0, 0]]; stack.length;) {
    const [level, i, j] = stack.pop() ?? [0, 0, 0];
    planned.set(level, (planned.get(level) ?? 0) + 1);
    for (const [di, dj] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ] as const)
      if (needed(level + 1, 2 * i + di, 2 * j + dj)) stack.push([level + 1, 2 * i + di, 2 * j + dj]);
  }
  console.log(
    `  planned: ${[...planned]
      .sort((a, b) => a[0] - b[0])
      .map(([l, n]) => `L${l}: ${n}`)
      .join(', ')}`,
  );
  if (COUNT_ONLY) return;

  const outDir = join('public/terrain', entry.id);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  const tiles: string[] = [];
  let bytes = 0;
  let lowest = Infinity;
  let highest = -Infinity;
  const hash = createHash('sha256');
  const queue: [number, number, number][] = [[0, 0, 0]];
  const heights = new Float32Array(GRID * GRID);
  const rgb = new Uint8Array(TEX * TEX * 3);
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [level, i, j] = next;
    const { x0, y0, sideM } = tileBoundsM(sizeM, level, i, j);
    const fine = level >= FINE_LEVEL;
    let hMin = Infinity;
    let hMax = -Infinity;
    for (let vj = 0; vj < GRID; vj++)
      for (let vi = 0; vi < GRID; vi++) {
        const x = x0 + (vi * sideM) / (GRID - 1);
        const y = y0 + (vj * sideM) / (GRID - 1);
        const [lat, lon] = dirToLatLonDeg(localToDir(f, x, y));
        const h = (height(lat, lon, fine) - heightRefM) * edgeWeight(sizeM, FEATHER, x, y);
        heights[vj * GRID + vi] = h;
        hMin = Math.min(hMin, h);
        hMax = Math.max(hMax, h);
      }
    lowest = Math.min(lowest, hMin);
    highest = Math.max(highest, hMax);
    // Heights to a hundredth of the vertex spacing (2 cm at level 8), well below what shading can show.
    const bin = encodeHeights(heights, GRID, (sideM / (GRID - 1)) * HEIGHT_STEP);
    for (let pj = 0; pj < TEX; pj++)
      for (let pi = 0; pi < TEX; pi++) {
        const x = x0 + ((pi + 0.5) * sideM) / TEX;
        const y = y0 + sideM - ((pj + 0.5) * sideM) / TEX;
        const [lat, lon] = dirToLatLonDeg(localToDir(f, x, y));
        colour(lat, lon, x, y, fine, rgb, (pj * TEX + pi) * 3);
      }
    const key = tileKey(level, i, j);
    const gz = gzipSync(bin, { level: 9 });
    const webp = await sharp(Buffer.from(rgb), { raw: { width: TEX, height: TEX, channels: 3 } })
      .webp({ quality: 90, smartSubsample: true })
      .toBuffer();
    await writeFile(join(outDir, `${key}.bin`), gz);
    await writeFile(join(outDir, `${key}.webp`), webp);
    bytes += gz.length + webp.length;
    hash.update(gz).update(webp);
    tiles.push(key);
    if (tiles.length % 25 === 0)
      process.stdout.write(`  ${tiles.length} tiles, ${(bytes / 1e6).toFixed(1)} MB\r`);
    for (const [di, dj] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ] as const) {
      const c: [number, number, number] = [level + 1, 2 * i + di, 2 * j + dj];
      if (needed(...c)) queue.push(c);
    }
  }
  const index = TerrainIndexSchema.parse({
    id: entry.id,
    centre: entry.centre,
    sizeM,
    radiusM,
    grid: GRID,
    tex: TEX,
    feather: FEATHER,
    tiles,
    heightRefM,
    heightRangeM: [Math.floor(lowest), Math.ceil(highest)],
    version: hash.digest('hex').slice(0, 12),
  });
  await writeFile(join(outDir, 'terrain.json'), `${JSON.stringify(index)}\n`);
  const perLevel = new Map<number, number>();
  for (const t of tiles)
    perLevel.set(Number(t.split('-')[0]), (perLevel.get(Number(t.split('-')[0])) ?? 0) + 1);
  console.log(
    `  ${tiles.length} tiles (${[...perLevel].map(([l, n]) => `L${l}: ${n}`).join(', ')}), ${(bytes / 1e6).toFixed(1)} MB`,
  );
  if (bytes / 1e6 > entry.budgetMB)
    throw new Error(`${entry.id}: ${(bytes / 1e6).toFixed(1)} MB over the ${entry.budgetMB} MB budget`);
}

const catalogue = TerrainsCatalogSchema.parse(JSON.parse(await readFile('catalog/terrains.json', 'utf8')));
const sitesOf = async (body: string): Promise<LandingSite[]> =>
  LandingSitesSchema.parse(JSON.parse(await readFile(`catalog/landing-sites/${body}.json`, 'utf8'))).sites;
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
for (const entry of catalogue.terrains) {
  if (only.length && !only.includes(entry.id)) continue;
  await build(entry, await sitesOf(entry.body ?? 'mars'));
}
