/**
 * Spirit's and Opportunity's paths driven, from the PDS Geosciences Node Analyst's Notebook traverse tables
 * (one row per drive, positions corrected on orbital images by the MER team), written once to
 * public/traverses/<mission>.json (fixed: both missions have ended). Run: npx tsx tools/traverses/mer.ts
 *
 * - Spirit (MERA_traverse.csv): CORRECTED_X/Y in metres, Mars equirectangular projection centred at 175.5° E,
 *   0° N (PDS label), on the 3396.19 km sphere: the first row falls within 200 m of the published landing point.
 * - Opportunity (MERB_traverse_5130.csv): CORRECTED_X/Y in metres east and north of the landing point (the label
 *   gives no projection; south-east to Endeavour crater's rim as driven), placed from the catalogue's landing
 *   site so the path starts at its marker.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { compactPath, pathLengthM } from '../../pipeline/rovers';
import { LandingSitesSchema, RoverTraversesSchema } from '../../src/data/schemas';

const PAGE = 'https://an.rsl.wustl.edu/mera/AN/pages/mer/mer_traverse.htm';
const BASE = 'https://an.rsl.wustl.edu/mera/AN/meri/MER/traverse/';
const R_M = 3_396_190;
const DEG = 180 / Math.PI;
const USER_AGENT = 'Perigee tools (https://github.com/dlamarre-dev/Perigee)';

async function csv(name: string): Promise<{ x: number; y: number }[]> {
  const cache = resolve('tools/traverses/src', name);
  let text: string;
  try {
    text = await readFile(cache, 'utf8');
  } catch {
    const res = await fetch(BASE + name, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status !== 200) throw new Error(`HTTP ${res.status} for ${BASE + name}`);
    text = await res.text();
    await mkdir(dirname(cache), { recursive: true });
    await writeFile(cache, text);
  }
  const [head, ...rows] = text.trim().split(/\r?\n/);
  const cols = (head ?? '').split(',');
  const ix = cols.indexOf('CORRECTED_X');
  const iy = cols.indexOf('CORRECTED_Y');
  if (ix < 0 || iy < 0) throw new Error(`${name}: no CORRECTED_X/Y columns`);
  return rows.map((r) => {
    const f = r.split(',');
    return { x: Number(f[ix]), y: Number(f[iy]) };
  });
}

async function write(mission: string, lonLatDeg: number[], source: string): Promise<void> {
  const entry = RoverTraversesSchema.parse({
    [mission]: { lonLatDeg, lengthM: Math.round(pathLengthM(lonLatDeg)), source },
  })[mission];
  const file = join('public/traverses', `${mission}.json`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(entry)}\n`);
  console.log(`${file}: ${lonLatDeg.length / 2} points, ${((entry?.lengthM ?? 0) / 1000).toFixed(2)} km`);
}

const sites = LandingSitesSchema.parse(JSON.parse(await readFile('catalog/landing-sites/mars.json', 'utf8')));
const opportunity = sites.sites.find((s) => s.id === 'opportunity-landing');
if (!opportunity) throw new Error('opportunity-landing missing from the catalogue');

const spirit = await csv('MERA_traverse.csv');
await write(
  'mer-spirit',
  compactPath(spirit.map(({ x, y }) => [175.5 + (x / R_M) * DEG, (y / R_M) * DEG] as const)),
  PAGE,
);

const lat0 = opportunity.latDeg;
const lon0 = opportunity.lonDeg;
const cosLat0 = Math.cos(lat0 / DEG);
const opp = await csv('MERB_traverse_5130.csv');
await write(
  'mer-opportunity',
  compactPath(opp.map(({ x, y }) => [lon0 + (x / (R_M * cosLat0)) * DEG, lat0 + (y / R_M) * DEG] as const)),
  PAGE,
);
