/**
 * The Apollo 15, 16 and 17 Lunar Roving Vehicle traverses, from the Apollo Analyst's Notebook of the PDS
 * Geosciences Node (Washington University in St. Louis), written once to public/traverses/<mission>.json.
 * Run: npx tsx tools/traverses/apollo.ts
 *
 * The notebook's map services publish each traverse as polylines in metres on the Moon's 1737.4 km sphere,
 * equidistant cylindrical with centre longitude and true-scale latitude 0 (lon = x / R, lat = y / R). Its pieces
 * come in no particular order and do not all join (Apollo 16's is mapped in many short pieces): they are chained
 * from the lunar module outwards, each next piece the one whose end is nearest, reversed when needed, and a gap of
 * more than GAP_M starts a new piece (`breaks`) instead of being drawn as a straight line.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { LandingSitesSchema, RoverTraversesSchema } from '../../src/data/schemas';

const R_M = 1_737_400;
const DEG = 180 / Math.PI;
const GAP_M = 20;
/** Points closer than this to the previous one are dropped (m). */
const MIN_STEP_M = 0.5;
const USER_AGENT = 'Perigee tools (https://github.com/dlamarre-dev/Perigee)';
const SERVICE = 'https://anms.rsl.wustl.edu/arcgis/rest/services/Apollo';
const PAGE = 'https://an.rsl.wustl.edu/apollo/';
/** Map service and layer of each traverse. */
const LAYERS: Record<string, { site: string; service: string; layer: number }> = {
  'apollo-15': { site: 'apollo-15', service: 'Apollo15_vec', layer: 4 },
  'apollo-16': { site: 'apollo-16', service: 'Apollo16_vec', layer: 6 },
  'apollo-17': { site: 'apollo-17', service: 'Apollo17_vec', layer: 7 },
};

type Point = [x: number, y: number];

async function pieces(service: string, layer: number): Promise<Point[][]> {
  const url = `${SERVICE}/${service}/MapServer/${layer}/query?where=1%3D1&outFields=OBJECTID&returnGeometry=true&f=json`;
  const cache = resolve('tools/traverses/src', `${service}-${layer}.json`);
  let text: string;
  try {
    text = await readFile(cache, 'utf8');
  } catch {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status !== 200) throw new Error(`HTTP ${res.status} for ${url}`);
    text = await res.text();
    await mkdir(dirname(cache), { recursive: true });
    await writeFile(cache, text);
  }
  const json = JSON.parse(text) as { features: { geometry?: { paths?: Point[][] } }[] };
  return json.features.flatMap((f) => f.geometry?.paths ?? []).filter((p) => p.length > 1);
}

const dist = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The pieces chained from the point nearest `start`; the indices where a gap starts a new piece. */
function chain(all: Point[][], start: Point): { points: Point[]; breaks: number[] } {
  const left = all.map((p) => p.slice());
  const points: Point[] = [];
  const breaks: number[] = [];
  let end = start;
  while (left.length) {
    let best = 0;
    let reverse = false;
    let bestM = Infinity;
    left.forEach((p, i) => {
      const a = dist(p[0] as Point, end);
      const b = dist(p[p.length - 1] as Point, end);
      if (a < bestM) [bestM, best, reverse] = [a, i, false];
      if (b < bestM) [bestM, best, reverse] = [b, i, true];
    });
    const piece = left.splice(best, 1)[0] ?? [];
    if (reverse) piece.reverse();
    if (points.length && bestM > GAP_M) breaks.push(points.length);
    for (const q of piece) {
      const last = points[points.length - 1];
      if (last && dist(q, last) < MIN_STEP_M) continue;
      points.push(q);
    }
    end = points[points.length - 1] ?? end;
  }
  return { points, breaks: breaks.filter((b) => b < points.length) };
}

const sites = LandingSitesSchema.parse(JSON.parse(await readFile('catalog/landing-sites/moon.json', 'utf8')));
for (const [mission, { site, service, layer }] of Object.entries(LAYERS)) {
  const lm = sites.sites.find((s) => s.id === site);
  if (!lm) throw new Error(`${site} missing from the catalogue`);
  // Ground metres east and north (x shrunk by the cosine of the latitude), for the gaps and the length.
  const k = Math.cos(lm.latDeg / DEG);
  const local = (await pieces(service, layer)).map((p) => p.map(([x, y]): Point => [x * k, y]));
  const { points, breaks } = chain(local, [(lm.lonDeg / DEG) * R_M * k, (lm.latDeg / DEG) * R_M]);
  const cut = new Set(breaks);
  let lengthM = 0;
  for (let i = 1; i < points.length; i++)
    if (!cut.has(i)) lengthM += dist(points[i] as Point, points[i - 1] as Point);
  const lonLatDeg = points.flatMap(([x, y]) => [
    Math.round((x / k / R_M) * DEG * 1e7) / 1e7,
    Math.round((y / R_M) * DEG * 1e7) / 1e7,
  ]);
  const entry = RoverTraversesSchema.parse({
    [mission]: { lonLatDeg, breaks, lengthM: Math.round(lengthM), source: PAGE },
  })[mission];
  const file = join('public/traverses', `${mission}.json`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(entry)}\n`);
  console.log(
    `${file}: ${points.length} points in ${breaks.length + 1} pieces, ${(lengthM / 1000).toFixed(2)} km`,
  );
}
