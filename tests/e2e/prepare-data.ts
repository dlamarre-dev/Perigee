/**
 * Writes deterministic fixture data into dist/data for the Playwright run, using the pipeline's own
 * publishing code. Never touches the network.
 */
import { readFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { float64LittleEndian, moonStepMin } from '../../pipeline/horizons';
import {
  publishSmallBodyEphemerides,
  publishDatasets,
  publishEphemerides,
  publishMoonEphemerides,
} from '../../pipeline/publish';
import { MARS_RADIUS_KM, MOON_RADIUS_KM } from '../../src/astro/bodies';
import { GM_KM3_S2, propagateKepler } from '../../src/astro/kepler';
import { utcToTdbJd } from '../../src/astro/time';
import {
  MissionsCatalogSchema,
  MoonsCatalogSchema,
  OmmListSchema,
  type SatcatRecord,
} from '../../src/data/schemas';
import { meanElementsState } from '../../src/astro/moons';

const dataDir = resolve('dist/data');
const omms = OmmListSchema.parse(JSON.parse(readFileSync(resolve('tests/fixtures/omm-sample.json'), 'utf8')));
const satcat: SatcatRecord[] = [
  {
    NORAD_CAT_ID: 25544,
    OBJECT_NAME: 'ISS (ZARYA)',
    OBJECT_ID: '1998-067A',
    OBJECT_TYPE: 'PAY',
    OPS_STATUS_CODE: '+',
    OWNER: 'ISS',
    LAUNCH_DATE: '1998-11-20',
    LAUNCH_SITE: 'TYMSC',
    PERIOD: 92.9,
    INCLINATION: 51.6,
    APOGEE: 425,
    PERIGEE: 416,
    RCS: null,
  },
];
const fetchedAt = new Date('2026-09-26T12:00:00Z');

await rm(dataDir, { recursive: true, force: true });
await publishDatasets(dataDir, [
  {
    key: 'earth.gp',
    path: 'earth/gp-active.json.gz',
    source: 'fixture',
    fetchedAt,
    count: omms.length,
    // The ISS as merged from CelesTrak's supplemental "iss" set (operator fit), the others as plain GP.
    payload: omms.map((o) => (o.NORAD_CAT_ID === 25544 ? { ...o, SOURCE: 'iss', RMS: 0.2 } : o)),
  },
  {
    key: 'earth.satcat',
    path: 'earth/satcat.json.gz',
    source: 'fixture',
    fetchedAt,
    count: 1,
    payload: satcat,
  },
  {
    key: 'earth.groups',
    path: 'earth/groups.json.gz',
    source: 'fixture',
    fetchedAt,
    count: 1,
    payload: { stations: [25544] },
  },
]);

// Synthetic lunar orbiter ephemeris for "lro": 100 km two-body polar orbit, 2 min step, ±2 days around the
// frozen test time. Not real data — only exercises loading, interpolation, picking and the panels.
const MU_MOON = GM_KM3_S2.moon;
const r0 = MOON_RADIUS_KM + 100;
const v0 = Math.sqrt(MU_MOON / r0);
const centreTdbJd = utcToTdbJd(new Date('2026-09-26T12:00:00Z'));
const stepS = 120;
const rows: number[] = [];
for (let k = -1440; k <= 1440; k++) {
  const s = propagateKepler({ posKm: [r0, 0, 0], velKmS: [0, v0 * 0.1, v0 * 0.995] }, k * stepS, MU_MOON);
  rows.push(centreTdbJd + (k * stepS) / 86_400, ...s.posKm, ...s.velKmS);
}
const table = Float64Array.from(rows);
await publishEphemerides(dataDir, [
  {
    missionId: 'lro',
    horizonsId: '-85',
    center: '500@301',
    centralBody: 'moon',
    stepMin: 2,
    source: 'fixture (synthetic Kepler orbit)',
    fetchedAt,
    rows: table,
    bytes: float64LittleEndian(table),
  },
]);

// Synthetic Mars orbiter ("mro", 300 km polar) and Phobos (9 376 km circular, equatorial) around the frozen
// test time. Not real data — only exercises the Mars view.
const MU_MARS = GM_KM3_S2.mars;
function synthetic(radiusKm: number, inclined: boolean, stepS: number, halfSpanS: number): Float64Array {
  const v = Math.sqrt(MU_MARS / radiusKm);
  const out: number[] = [];
  for (let t = -halfSpanS; t <= halfSpanS; t += stepS) {
    const s = propagateKepler(
      { posKm: [radiusKm, 0, 0], velKmS: inclined ? [0, v * 0.1, v * 0.995] : [0, v, 0] },
      t,
      MU_MARS,
    );
    out.push(centreTdbJd + t / 86_400, ...s.posKm, ...s.velKmS);
  }
  return Float64Array.from(out);
}
const mro = synthetic(MARS_RADIUS_KM + 300, true, 120, 2 * 86_400);
const phobos = synthetic(9376, false, 600, 2 * 86_400);
await publishEphemerides(
  dataDir,
  [
    ['mro', '-74', mro, 2],
    ['phobos', '401', phobos, 10],
  ].map(([missionId, horizonsId, rows, stepMin]) => ({
    missionId: missionId as string,
    horizonsId: horizonsId as string,
    center: '500@499',
    centralBody: 'mars' as const,
    stepMin: stepMin as number,
    source: 'fixture (synthetic Kepler orbit)',
    fetchedAt,
    rows: rows as Float64Array,
    bytes: float64LittleEndian(rows as Float64Array),
  })),
);

// Synthetic heliocentric "voyager-1" (hyperbolic escape, ~168 AU) around the frozen time — view D fixture.
const AU = 149_597_870.7;
const voyager: number[] = [];
for (let k = -60; k <= 365; k++) {
  const s = propagateKepler(
    { posKm: [168 * AU, 0, 20 * AU], velKmS: [16.9, 0.5, 1.5] },
    k * 86_400,
    GM_KM3_S2.sun,
  );
  voyager.push(centreTdbJd + k, ...s.posKm, ...s.velKmS);
}
const voyagerRows = Float64Array.from(voyager);
await publishEphemerides(dataDir, [
  {
    missionId: 'voyager-1',
    horizonsId: '-31',
    center: '500@10',
    centralBody: 'sun',
    stepMin: 1440,
    source: 'fixture (synthetic Kepler orbit)',
    fetchedAt,
    rows: voyagerRows,
    bytes: float64LittleEndian(voyagerRows),
  },
]);

// A synthetic dwarf planet candidate "quaoar" (circular orbit at 43 AU, 10-day steps): drawn once its box is ticked.
const quaoar: number[] = [];
const quaoarSpeed = Math.sqrt(GM_KM3_S2.sun / (43 * AU));
for (let k = -36; k <= 36; k++) {
  const s = propagateKepler(
    { posKm: [0, 43 * AU, 0], velKmS: [-quaoarSpeed, 0, 0] },
    k * 10 * 86_400,
    GM_KM3_S2.sun,
  );
  quaoar.push(centreTdbJd + 10 * k, ...s.posKm, ...s.velKmS);
}
const quaoarRows = Float64Array.from(quaoar);
await publishEphemerides(dataDir, [
  {
    missionId: 'quaoar',
    horizonsId: '50000;',
    center: '500@10',
    centralBody: 'sun',
    stepMin: 14400,
    source: 'fixture (synthetic Kepler orbit)',
    fetchedAt,
    rows: quaoarRows,
    bytes: float64LittleEndian(quaoarRows),
  },
]);

// A synthetic comet near perihelion (Encke-like, q = 0.34 AU, e = 0.85), 1.2 AU from the Sun at the frozen time:
// drawn with its orbit and tails once the comets box is ticked. Not real Horizons data.
const comet: number[] = [];
const encke = propagateKepler(
  { posKm: [0.34 * AU, 0, 0], velKmS: [0, Math.sqrt((GM_KM3_S2.sun * 1.85) / (0.34 * AU)), 3] },
  -60 * 86_400,
  GM_KM3_S2.sun,
);
for (let k = -60; k <= 365; k++) {
  const s = propagateKepler(encke, (k + 60) * 86_400, GM_KM3_S2.sun);
  comet.push(centreTdbJd + k, ...s.posKm, ...s.velKmS);
}
const cometRows = Float64Array.from(comet);
await publishSmallBodyEphemerides(
  dataDir,
  'comets',
  [
    {
      bodyId: 'encke',
      horizonsId: 'DES=2P;CAP;NOFRAG',
      stepMin: 1440,
      source: 'fixture (synthetic Kepler orbit)',
      fetchedAt,
      rows: cometRows,
      bytes: float64LittleEndian(cometRows),
      m1: 15.7,
      k1: 4.5,
    },
  ],
  new Set(['encke']),
);

// A synthetic Vesta (circular orbit at 2.36 AU): drawn once the asteroids box is ticked. Not real Horizons data.
const vesta: number[] = [];
const vestaStart = {
  posKm: [2.36 * AU, 0, 0] as const,
  velKmS: [0, Math.sqrt(GM_KM3_S2.sun / (2.36 * AU)), 0] as const,
};
for (let k = -60; k <= 365; k++) {
  const s = propagateKepler(vestaStart, k * 86_400, GM_KM3_S2.sun);
  vesta.push(centreTdbJd + k, ...s.posKm, ...s.velKmS);
}
const vestaRows = Float64Array.from(vesta);
await publishSmallBodyEphemerides(
  dataDir,
  'asteroids',
  [
    {
      bodyId: '4-vesta',
      horizonsId: '4;',
      stepMin: 1440,
      source: 'fixture (synthetic Kepler orbit)',
      fetchedAt,
      rows: vestaRows,
      bytes: float64LittleEndian(vestaRows),
      h: 3.25,
      g: 0.32,
    },
  ],
  new Set(['4-vesta']),
);

// Titan "Horizons" vectors (solar view): its own mean-element state, ±2 days around the frozen time, so the
// moon is positioned from a loaded ephemeris. Not real Horizons data.
const titan = MoonsCatalogSchema.parse(
  JSON.parse(readFileSync(resolve('catalog/moons.json'), 'utf8')),
).moons.find((m) => m.id === 'titan');
if (titan?.elements) {
  const stepMin = moonStepMin(titan.elements.periodDays);
  const titanRows: number[] = [];
  for (let t = -2 * 86_400; t <= 2 * 86_400; t += stepMin * 60) {
    const jd = centreTdbJd + t / 86_400;
    const s = meanElementsState(titan.elements, jd);
    titanRows.push(jd, ...s.posKm, ...s.velKmS);
  }
  const titanTable = Float64Array.from(titanRows);
  await publishMoonEphemerides(dataDir, [
    {
      moonId: 'titan',
      horizonsId: String(titan.spkid),
      center: '500@699',
      planet: 'saturn',
      stepMin,
      source: 'fixture (mean elements)',
      fetchedAt,
      rows: titanTable,
      bytes: float64LittleEndian(titanTable),
    },
  ]);
}

// BepiColombo MPO around Mercury (solar view), ±1 day around 2026-12-20: Mio's catalogue orbit an hour late. Its
// heliocentric vectors (which the view loads first) are a synthetic Kepler orbit. Not real Horizons data.
const missionsCatalog = MissionsCatalogSchema.parse(
  JSON.parse(readFileSync(resolve('catalog/missions.json'), 'utf8')),
);
const mioElements = missionsCatalog.missions.find((m) => m.id === 'mio')?.planetOrbit?.elements;
if (mioElements) {
  const midJd = Date.parse('2026-12-20T00:00:00Z') / 86_400_000 + 2_440_587.5;
  const around: number[] = [];
  for (let k = -288; k <= 288; k++) {
    const jd = midJd + (k * 5) / 1440;
    const s = meanElementsState(mioElements, jd - 1 / 24);
    around.push(jd, ...s.posKm, ...s.velKmS);
  }
  const rows = Float64Array.from(around);
  await publishMoonEphemerides(
    dataDir,
    [
      {
        moonId: 'bepicolombo',
        horizonsId: '-121',
        center: '500@199',
        planet: 'mercury',
        stepMin: 5,
        source: 'fixture (catalogue elements)',
        fetchedAt,
        rows,
        bytes: float64LittleEndian(rows),
      },
    ],
    'orbiters',
  );
}
