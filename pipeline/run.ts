/**
 * Pipeline entry point.
 *
 *   tsx pipeline/run.ts gp      [--data-dir <dir>]   # GP "active" elements (every 4 h in CI)
 *   tsx pipeline/run.ts satcat  [--data-dir <dir>]   # SATCAT + group membership (daily in CI)
 *   tsx pipeline/run.ts horizons [--data-dir <dir>]  # JPL Horizons vectors for catalog/missions.json (daily)
 *   tsx pipeline/run.ts horizons --bootstrap-past     # once: also the 30 days before each window (archive)
 *   tsx pipeline/run.ts horizons --missing            # only the bodies without published vectors (new entries)
 *   tsx pipeline/run.ts rovers  [--data-dir <dir>]   # Mars rover positions from NASA MMGIS feeds (daily)
 *   tsx pipeline/run.ts sun     [--data-dir <dir>]   # NOAA SWPC solar active regions (daily)
 *   tsx pipeline/run.ts audit   [--data-dir <dir>]   # weekly maintenance audit → audit.json + audit.md
 *
 * The data directory holds the currently published files and is updated in place.
 * Outside CI a local guard refuses to hit CelesTrak twice for the same resource within 2 h.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { z } from 'zod';
import { LATEST_LEAP_SECOND } from '../src/astro/leapSeconds';
import { missingEphemerides, slowBodyDue } from './refresh';
import {
  LandingSitesSchema,
  RoverTraversesSchema,
  LaunchSitesSchema,
  MissionsCatalogSchema,
  EarthScienceCatalogSchema,
  GroupsSchema,
  MoonsCatalogSchema,
  CometsCatalogSchema,
  AsteroidsCatalogSchema,
  StarsCatalogSchema,
  OperatorsCatalogSchema,
  SatcatListSchema,
  SupGpRecordSchema,
  type Comet,
  type Groups,
  type Omm,
  type SatcatRecord,
} from '../src/data/schemas';
import { nameLine } from '../src/data/shards';
import {
  candidateItems,
  checkCelestrakGroups,
  checkSupGpFreshness,
  checkSupGpSets,
  parseSupGpFiles,
  checkEphemerisCoverage,
  checkLaunchSiteCodes,
  checkLeapSeconds,
  checkEarthScienceMembers,
  checkMoonAnchors,
  checkMoonEphemerides,
  checkOrbiterEphemerides,
  checkCometEphemerides,
  checkAsteroidEphemerides,
  checkCometCandidates,
  cometCandidatesUnreachable,
  parseSbdbComets,
  SBDB_COMETS_URL,
  checkOwnerCodes,
  checkStaleVerification,
  deepSpaceCandidates,
  parseCelestrakGroups,
  parseIanaLeapSeconds,
  parseIersLeapSeconds,
  leapSecondsUnreachable,
  renderMarkdown,
  type AuditItem,
  type SatcatLaunchRow,
} from './audit';
import { politeGet, ProviderError } from './http';
import { readManifest } from './publish';
import {
  NotUpdatedError,
  SATCAT_URL,
  SUPGP_INDEX_URL,
  fetchGp,
  fetchSatcatActive,
  fetchSupGp,
  gpUrl,
  supGpUrl,
} from './celestrak';
import {
  CENTER_CODES,
  PLANET_CENTERS,
  fetchMissionPast,
  fetchMissionVectors,
  fetchMoonVectors,
  parseSmallBodyPhysical,
  float64LittleEndian,
} from './horizons';
import {
  PAST_DAYS,
  archiveGpSnapshot,
  publishDatasets,
  publishEphemerides,
  publishMoonEphemerides,
  publishSmallBodyEphemerides,
  writeStats,
  writeSupplementalInfo,
  type EphemerisToWrite,
  type MoonEphemerisToWrite,
  type SmallBodyEphemerisToWrite,
} from './publish';
import { mergeSupplemental } from './supgp';
import { fetchRoverPositions, fetchRoverTraverses } from './rovers';
import { SWPC_REGIONS_URL, fetchSunRegions } from './sun';

const LOCAL_MIN_INTERVAL_MS = 2 * 3600_000;
const LOCAL_LOG = resolve('node_modules/.cache/perigee/fetch-log.json');

/** Local-only rate guard: checks every URL up front, then logs each one right before it is requested. */
class LocalFetchGuard {
  private constructor(
    private readonly log: Record<string, string>,
    private readonly enabled: boolean,
  ) {}

  static async load(): Promise<LocalFetchGuard> {
    const enabled = !process.env['CI'];
    const log = enabled && existsSync(LOCAL_LOG) ? JSON.parse(await readFile(LOCAL_LOG, 'utf8')) : {};
    return new LocalFetchGuard(log, enabled);
  }

  assertAllowed(urls: readonly string[]): void {
    if (!this.enabled) return;
    const now = Date.now();
    for (const url of urls) {
      const last = this.log[url];
      const elapsed = last ? now - Date.parse(last) : Infinity;
      if (elapsed < LOCAL_MIN_INTERVAL_MS) {
        const waitMin = Math.ceil((LOCAL_MIN_INTERVAL_MS - elapsed) / 60_000);
        throw new Error(
          `Refusing to re-fetch ${url} (last fetch ${last}); wait ${waitMin} min or use data:pull.`,
        );
      }
    }
  }

  async mark(url: string): Promise<void> {
    if (!this.enabled) return;
    this.log[url] = new Date().toISOString();
    await mkdir(dirname(LOCAL_LOG), { recursive: true });
    await writeFile(LOCAL_LOG, JSON.stringify(this.log, null, 2));
  }
}

async function loadOperators() {
  return OperatorsCatalogSchema.parse(JSON.parse(await readFile(resolve('catalog/operators.json'), 'utf8')));
}

/** Last downloaded records of each SupGP set (data branch), reused when CelesTrak reports no update. */
const SUPGP_SETS_PATH = 'earth/supgp-sets.json.gz';
const SupGpSetsSchema = z.record(
  z.string(),
  z.object({ fetchedAt: z.string(), records: z.array(SupGpRecordSchema) }),
);
type SupGpSets = z.infer<typeof SupGpSetsSchema>;

async function readSupGpSets(dataDir: string): Promise<SupGpSets> {
  const file = join(dataDir, SUPGP_SETS_PATH);
  if (!existsSync(file)) return {};
  const parsed = SupGpSetsSchema.safeParse(JSON.parse(gunzipSync(await readFile(file)).toString('utf8')));
  return parsed.success ? parsed.data : {};
}

/**
 * GP "active" elements, improved by the CelesTrak supplemental GP sets listed in catalog/operators.json
 * (`supplemental`): one request per resource, sequentially. SupGP is an enhancement, so its failures do not fail
 * the run: a set reported as not updated keeps its previous records; any other failure (CelesTrak answered 503
 * to the pipeline on 2026-10-05) stops the remaining SupGP requests of this run (CelesTrak policy) and keeps the
 * last records of every set, with a warning. A set left without update for days is flagged by the weekly audit.
 */
async function runGp(dataDir: string, guard: LocalFetchGuard): Promise<void> {
  const operators = await loadOperators();
  const supFiles = Object.keys(operators.supplemental);
  const url = gpUrl('active');
  guard.assertAllowed([url, ...supFiles.map(supGpUrl)]);
  const fetchedAt = new Date();
  await guard.mark(url);
  const { records: omm, rejected } = await fetchGp('active');
  if (rejected > 0) console.warn(`GP: ${rejected} malformed records dropped`);

  const previous = await readSupGpSets(dataDir);
  const sets: SupGpSets = {};
  let failure: unknown;
  for (const file of supFiles) {
    const prev = previous[file];
    if (failure === undefined) {
      try {
        await guard.mark(supGpUrl(file));
        const result = await fetchSupGp(file);
        if (result.rejected > 0) console.warn(`SupGP ${file}: ${result.rejected} malformed records dropped`);
        sets[file] = { fetchedAt: new Date().toISOString(), records: result.records };
        continue;
      } catch (err) {
        if (!(err instanceof NotUpdatedError)) {
          failure = err;
          console.warn(
            `::warning::SupGP ${file}: ${err instanceof Error ? err.message : String(err)}; remaining sets skipped this run`,
          );
        }
      }
    }
    if (prev) sets[file] = prev;
  }
  const merged = mergeSupplemental(
    omm,
    new Map(Object.entries(sets).map(([file, s]) => [file, s.records])),
    fetchedAt.getTime(),
  );
  // The first run of a new UTC day keeps the previous day's last set (30-day history, no extra request).
  await archiveGpSnapshot(dataDir, fetchedAt);
  await publishDatasets(dataDir, [
    {
      key: 'earth.gp',
      path: 'earth/gp-active.json.gz',
      source: url,
      fetchedAt,
      count: merged.omm.length,
      payload: merged.omm,
      shards: { path: 'earth/gp-active/{shard}.json.gz', norad: (o: Omm) => o.NORAD_CAT_ID },
      names: {
        path: 'earth/gp-names.txt.gz',
        text: merged.omm.map((o) => nameLine(o.NORAD_CAT_ID, o.OBJECT_NAME, o.OBJECT_ID)).join('\n'),
      },
    },
  ]);
  await mkdir(dirname(join(dataDir, SUPGP_SETS_PATH)), { recursive: true });
  await writeFile(join(dataDir, SUPGP_SETS_PATH), gzipSync(JSON.stringify(sets), { level: 9 }));
  await writeSupplementalInfo(
    dataDir,
    Object.fromEntries(
      Object.entries(sets).map(([file, s]) => [
        file,
        { fetchedAt: s.fetchedAt, count: s.records.length, used: merged.used[file] ?? 0 },
      ]),
    ),
  );
  console.log(
    `SupGP: ${Object.entries(merged.used)
      .map(([file, n]) => `${file} ${n}/${sets[file]?.records.length ?? 0}`)
      .join(', ')}`,
  );
}

async function readPublishedGroups(dataDir: string): Promise<Groups> {
  const file = join(dataDir, 'earth/groups.json.gz');
  if (!existsSync(file)) return {};
  try {
    return GroupsSchema.parse(JSON.parse(gunzipSync(await readFile(file)).toString('utf8')));
  } catch {
    return {};
  }
}

/** Catalogue counts for the machine interfaces: an enhancement, so a failure only warns. */
async function updateStats(dataDir: string): Promise<void> {
  try {
    await writeStats(dataDir, await loadOperators());
  } catch (err) {
    console.warn(`::warning::stats: ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function runSatcat(dataDir: string, guard: LocalFetchGuard): Promise<void> {
  const operators = await loadOperators();
  const groupNames = Object.keys(operators.groups);
  guard.assertAllowed([SATCAT_URL, ...groupNames.map(gpUrl)]);

  const fetchedAt = new Date();
  await guard.mark(SATCAT_URL);
  const { records, rejected } = await fetchSatcatActive();
  if (rejected > 0) console.warn(`SATCAT: ${rejected} malformed rows dropped`);

  const unknownOwners = [...new Set(records.map((r) => r.OWNER))].filter((o) => !(o in operators.owners));
  if (unknownOwners.length > 0) {
    console.warn(
      `SATCAT owner codes missing from catalog/operators.json: ${unknownOwners.sort().join(', ')}`,
    );
  }

  // One request per group, sequentially; any non-200 aborts the whole run. A group CelesTrak reports as not
  // updated since our last fetch keeps its previously published members.
  const previousGroups = await readPublishedGroups(dataDir);
  const groups: Groups = {};
  for (const name of groupNames) {
    await guard.mark(gpUrl(name));
    try {
      groups[name] = (await fetchGp(name)).records.map((o) => o.NORAD_CAT_ID);
    } catch (err) {
      if (!(err instanceof NotUpdatedError)) throw err;
      console.warn(err.message);
      const kept = previousGroups[name];
      if (kept) groups[name] = kept;
    }
  }
  const groupMembers = Object.values(groups).reduce((n, ids) => n + ids.length, 0);

  await publishDatasets(dataDir, [
    {
      key: 'earth.satcat',
      path: 'earth/satcat.json.gz',
      source: SATCAT_URL,
      fetchedAt,
      count: records.length,
      payload: records,
      shards: { path: 'earth/satcat/{shard}.json.gz', norad: (r: SatcatRecord) => r.NORAD_CAT_ID },
    },
    {
      key: 'earth.groups',
      path: 'earth/groups.json.gz',
      source: gpUrl('<group>'),
      fetchedAt,
      count: groupMembers,
      payload: groups,
    },
  ]);
}

/**
 * One Horizons request per mission (a second one when coverage ends inside the window, a third when it ends on
 * both sides), then one per mean-element moon of catalog/moons.json (solar view). A network or HTTP failure aborts
 * the run before anything is published; an answer without usable vectors for one mission only warns (it keeps its
 * previous file). Moons are an enhancement with a fallback: their first failure stops the remaining moon requests
 * and only warns; the moons gathered are published, the others keep their previous file (the audit flags them).
 */
async function runHorizons(
  dataDir: string,
  { bootstrapPast = false, onlyMissing = false } = {},
): Promise<void> {
  const catalog = MissionsCatalogSchema.parse(
    JSON.parse(await readFile(resolve('catalog/missions.json'), 'utf8')),
  );
  const moons = MoonsCatalogSchema.parse(JSON.parse(await readFile(resolve('catalog/moons.json'), 'utf8')));
  const comets = CometsCatalogSchema.parse(
    JSON.parse(await readFile(resolve('catalog/comets.json'), 'utf8')),
  );
  const asteroids = AsteroidsCatalogSchema.parse(
    JSON.parse(await readFile(resolve('catalog/asteroids.json'), 'utf8')),
  );
  const now = new Date();
  const previous = await readManifest(dataDir);
  const missing = missingEphemerides(previous, {
    missions: catalog.missions,
    moons: moons.moons,
    comets: comets.comets,
    asteroids: asteroids.asteroids,
  });
  if (onlyMissing) {
    console.log(`Without vectors: ${[...missing].join(', ') || 'none'}`);
    if (missing.size === 0) return;
  }
  /** Whether this run leaves a body out (`--missing`: everything already published). */
  const skipped = (key: string): boolean => onlyMissing && !missing.has(key);
  const out: EphemerisToWrite[] = [];
  for (const mission of catalog.missions) {
    if (mission.ephemeris !== 'horizons' || !mission.horizonsId || !mission.sampling) continue;
    if (skipped(`ephemerides:${mission.id}`)) continue;
    // Dwarf planets (natural objects around the Sun) are refreshed weekly, like the asteroids; the spacecraft daily.
    const slow = mission.objectType === 'natural' && mission.centralBody === 'sun';
    if (
      slow &&
      !missing.has(`ephemerides:${mission.id}`) &&
      !slowBodyDue(previous.ephemerides[mission.id], now)
    )
      continue;
    let vectors: Awaited<ReturnType<typeof fetchMissionVectors>>;
    try {
      vectors = await fetchMissionVectors(mission, now);
    } catch (err) {
      // Horizons answered (HTTP 200) but gave nothing usable for this mission (e.g. a new entry whose ephemeris
      // does not match its window): warn, keep its previous file, publish the others. Network and HTTP errors
      // still abort the run (provider policy).
      if (!(err instanceof ProviderError) || err.status !== 200) throw err;
      console.warn(`::warning::${mission.id}: ${err.message} (${err.url}); previous file kept`);
      continue;
    }
    const { data, url, clamped } = vectors;
    if (clamped) {
      console.warn(
        `${mission.id}: Horizons coverage ends ${clamped.kind} ${clamped.date.toISOString()}; window moved`,
      );
    }
    // Only on request (a manual run): one more request per mission, to start its 30-day archive at once.
    let pastRows: Float64Array | undefined;
    if (bootstrapPast && !clamped) {
      try {
        pastRows = await fetchMissionPast(mission, now, PAST_DAYS);
      } catch (err) {
        console.warn(`::warning::${mission.id}: no archive fill (${String(err)}); remaining fills skipped`);
        bootstrapPast = false;
      }
    }
    out.push({
      missionId: mission.id,
      horizonsId: mission.horizonsId,
      center: CENTER_CODES[mission.centralBody],
      centralBody: mission.centralBody,
      stepMin: mission.sampling.stepMin,
      source: url,
      fetchedAt: now,
      rows: data,
      bytes: float64LittleEndian(data),
      ...(clamped?.kind === 'after' ? { coverageEnd: clamped.date } : {}),
      ...(pastRows && pastRows.length > 0 ? { pastRows } : {}),
    });
  }

  // Spacecraft orbiting Mercury (`planetOrbit`): one more request each, relative to the planet and fine enough for
  // their orbit of a few hours. An enhancement: the client falls back to the heliocentric vectors above.
  const orbiterOut: MoonEphemerisToWrite[] = [];
  for (const mission of catalog.missions) {
    const orbit = mission.planetOrbit;
    if (!orbit?.sampling || !mission.horizonsId || skipped(`orbiters:${mission.id}`)) continue;
    const center = PLANET_CENTERS[orbit.planet];
    try {
      const { data, url } = await fetchMissionVectors({ ...mission, sampling: orbit.sampling, center }, now);
      orbiterOut.push({
        moonId: mission.id,
        horizonsId: mission.horizonsId,
        center,
        planet: orbit.planet,
        stepMin: orbit.sampling.stepMin,
        source: url,
        fetchedAt: now,
        rows: data,
        bytes: float64LittleEndian(data),
      });
    } catch (err) {
      console.warn(`::warning::${mission.id} around ${orbit.planet}: ${String(err)}; previous file kept`);
      if (!(err instanceof ProviderError) || err.status !== 200) break;
    }
  }
  await publishMoonEphemerides(dataDir, orbiterOut, 'orbiters');

  const moonOut: MoonEphemerisToWrite[] = [];
  for (const moon of moons.moons) {
    if (moon.model !== 'mean-elements' || skipped(`moons:${moon.id}`)) continue;
    try {
      const { data, url, center, stepMin } = await fetchMoonVectors(moon, now);
      moonOut.push({
        moonId: moon.id,
        horizonsId: String(moon.spkid),
        center,
        planet: moon.planet,
        stepMin,
        source: url,
        fetchedAt: now,
        rows: data,
        bytes: float64LittleEndian(data),
      });
    } catch (err) {
      console.warn(`::warning::moon ${moon.id}: ${String(err)}; remaining moons skipped this run`);
      break;
    }
  }
  await publishMoonEphemerides(dataDir, moonOut);

  // Comets and asteroids (catalog/comets.json, catalog/asteroids.json): like the missions, with the coverage
  // clamping and Horizons' object data; enhancements like the moons, so a failure only warns (a network or HTTP
  // error stops the remaining small-body requests). Asteroids barely change from day to day: refreshed weekly.
  const due = (kind: 'comets' | 'asteroids', id: string): boolean => {
    if (missing.has(`${kind}:${id}`)) return true;
    return !onlyMissing && (kind === 'comets' || slowBodyDue(previous[kind][id], now));
  };
  const bodies = [
    ...comets.comets.map((b) => ({ kind: 'comets' as const, body: b })),
    ...asteroids.asteroids.map((b) => ({ kind: 'asteroids' as const, body: b })),
  ];
  const smallOut: Record<'comets' | 'asteroids', SmallBodyEphemerisToWrite[]> = { comets: [], asteroids: [] };
  for (const { kind, body } of bodies) {
    if (!due(kind, body.id)) continue;
    try {
      const { data, url, clamped, result } = await fetchMissionVectors(
        { ...body, centralBody: 'sun' },
        now,
        true,
      );
      if (clamped)
        console.warn(
          `${kind} ${body.id}: Horizons coverage ends ${clamped.kind} ${clamped.date.toISOString()}`,
        );
      smallOut[kind].push({
        bodyId: body.id,
        ...parseSmallBodyPhysical(result),
        horizonsId: body.horizonsId,
        stepMin: body.sampling.stepMin,
        source: url,
        fetchedAt: now,
        rows: data,
        bytes: float64LittleEndian(data),
        ...(clamped?.kind === 'after' ? { coverageEnd: clamped.date } : {}),
      });
    } catch (err) {
      console.warn(`::warning::${kind} ${body.id}: ${String(err)}`);
      if (!(err instanceof ProviderError) || err.status !== 200) {
        console.warn('::warning::remaining comets and asteroids skipped this run');
        break;
      }
    }
  }
  await publishSmallBodyEphemerides(
    dataDir,
    'comets',
    smallOut.comets,
    new Set(comets.comets.map((c) => c.id)),
  );
  await publishSmallBodyEphemerides(
    dataDir,
    'asteroids',
    smallOut.asteroids,
    new Set(asteroids.asteroids.map((a) => a.id)),
  );
  await publishEphemerides(dataDir, out, now);
}

/** One request per rover feed declared in catalog/landing-sites/*.json. */
async function runRovers(dataDir: string): Promise<void> {
  const mars = LandingSitesSchema.parse(
    JSON.parse(await readFile(resolve('catalog/landing-sites/mars.json'), 'utf8')),
  );
  const fetchedAt = new Date();
  const positions = await fetchRoverPositions([mars]);
  for (const [id, p] of Object.entries(positions)) {
    console.log(`${id}: sol ${p.sol}, ${p.latDeg.toFixed(5)}, ${p.lonDeg.toFixed(5)}`);
  }
  const traverses = await fetchRoverTraverses([mars]);
  // A rover whose traverse failed this run keeps its published one.
  const published = (await readManifest(dataDir)).datasets['mars.rovers']?.traverses;
  if (published) {
    try {
      const previous = RoverTraversesSchema.parse(
        JSON.parse(gunzipSync(await readFile(join(dataDir, published.path))).toString('utf8')),
      );
      for (const [id, t] of Object.entries(previous)) traverses[id] ??= t;
    } catch (err) {
      console.warn('Previous traverses unreadable:', err instanceof Error ? err.message : err);
    }
  }
  const points = Object.values(traverses).reduce((n, t) => n + t.lonLatDeg.length / 2, 0);
  for (const [id, t] of Object.entries(traverses)) {
    console.log(`${id}: traverse of ${t.lonLatDeg.length / 2} points, ${(t.lengthM / 1000).toFixed(2)} km`);
  }
  await publishDatasets(dataDir, [
    {
      key: 'mars.rovers',
      path: 'mars/rovers.json.gz',
      source: 'https://mars.nasa.gov/mmgis-maps/',
      fetchedAt,
      count: Object.keys(positions).length,
      payload: positions,
      ...(points > 0
        ? { traverses: { path: 'mars/traverses.json.gz', count: points, payload: traverses } }
        : {}),
    },
  ]);
}

/** One request: the active regions NOAA SWPC lists for the last ~30 days. */
async function runSun(dataDir: string): Promise<void> {
  const fetchedAt = new Date();
  const regions = await fetchSunRegions();
  const last = regions[regions.length - 1]?.date;
  console.log(`${regions.length} region records, latest ${last ?? 'none'}`);
  await publishDatasets(dataDir, [
    {
      key: 'sun.regions',
      path: 'sun/regions.json.gz',
      source: SWPC_REGIONS_URL,
      fetchedAt,
      count: regions.length,
      payload: regions,
    },
  ]);
}

const CELESTRAK_INDEX_URL = 'https://celestrak.org/NORAD/elements/';
const IERS_LEAP_SECONDS_URL = 'https://hpiers.obspm.fr/iers/bul/bulc/Leap_Second.dat';
/** Same data in the IANA time zone database, used when the IERS server is down (offline in October 2026). */
const IANA_LEAP_SECONDS_URL = 'https://data.iana.org/time-zones/tzdb/leap-seconds.list';

/**
 * The latest leap second from IERS, else from IANA. An enhancement: when neither answers, the audit reports it as
 * an item and goes on.
 */
/** Comet candidates from one JPL SBDB query; an unreachable SBDB is an audit item, not a failure. */
async function cometCandidateItems(comets: readonly Comet[], now: Date): Promise<AuditItem[]> {
  try {
    const json: unknown = JSON.parse(await politeGet(SBDB_COMETS_URL, { accept: 'application/json' }));
    return checkCometCandidates(parseSbdbComets(json), comets, now);
  } catch (err) {
    return [cometCandidatesUnreachable(String(err))];
  }
}

async function leapSecondItems(now: Date): Promise<AuditItem[]> {
  const errors: string[] = [];
  for (const [url, parse] of [
    [IERS_LEAP_SECONDS_URL, parseIersLeapSeconds],
    [IANA_LEAP_SECONDS_URL, parseIanaLeapSeconds],
  ] as const) {
    try {
      return checkLeapSeconds(
        parse(await politeGet(url, { accept: 'text/plain' })),
        LATEST_LEAP_SECOND,
        now,
        url,
      );
    } catch (err) {
      console.warn(`Leap seconds: ${url} unavailable (${String(err)})`);
      errors.push(String(err));
    }
  }
  return [leapSecondsUnreachable([IERS_LEAP_SECONDS_URL, IANA_LEAP_SECONDS_URL], errors.join('; '))];
}
const satcatLaunchesUrl = (year: number): string =>
  `https://celestrak.org/satcat/records.php?INTDES=${year}&FORMAT=JSON`;
const horizonsLookupUrl = (cospar: string): string =>
  `https://ssd.jpl.nasa.gov/api/horizons_lookup.api?sstr=${encodeURIComponent(cospar)}&group=sct`;
/** Horizons lookups per run, at most (new deep-space payloads are rare). */
const MAX_HORIZONS_LOOKUPS = 8;

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(resolve(path), 'utf8'));
}

/**
 * Weekly maintenance audit: compares the published data and a few upstream lists with the curated catalog.
 * Writes audit.json and audit.md into the data directory (published with the data branch). Never edits catalog/.
 */
async function runAudit(dataDir: string, guard: LocalFetchGuard): Promise<void> {
  const now = new Date();
  const operators = await loadOperators();
  const launchSites = LaunchSitesSchema.parse(await readJson('catalog/launch-sites.json'));
  const missionsCatalog = MissionsCatalogSchema.parse(await readJson('catalog/missions.json'));
  const moon = LandingSitesSchema.parse(await readJson('catalog/landing-sites/moon.json'));
  const mars = LandingSitesSchema.parse(await readJson('catalog/landing-sites/mars.json'));
  const mercury = LandingSitesSchema.parse(await readJson('catalog/landing-sites/mercury.json'));
  const venus = LandingSitesSchema.parse(await readJson('catalog/landing-sites/venus.json'));
  const titan = LandingSitesSchema.parse(await readJson('catalog/landing-sites/titan.json'));
  const moons = MoonsCatalogSchema.parse(await readJson('catalog/moons.json'));
  const stars = StarsCatalogSchema.parse(await readJson('catalog/stars.json'));
  const earthScience = EarthScienceCatalogSchema.parse(await readJson('catalog/earth-science.json'));
  const manifest = await readManifest(dataDir);
  const satcat = SatcatListSchema.parse(
    JSON.parse(gunzipSync(await readFile(join(dataDir, 'earth/satcat.json.gz'))).toString('utf8')),
  );
  const missions = missionsCatalog.missions;
  const groupsPath = join(dataDir, 'earth/groups.json.gz');
  const publishedGroups = existsSync(groupsPath)
    ? GroupsSchema.parse(JSON.parse(gunzipSync(await readFile(groupsPath)).toString('utf8')))
    : {};
  const satcatNames = new Map(satcat.map((r) => [r.NORAD_CAT_ID, r.OBJECT_NAME]));

  // Upstream lists: one request each (CelesTrak ones go through the local 2 h guard too).
  const years =
    now.getUTCMonth() === 0 ? [now.getUTCFullYear() - 1, now.getUTCFullYear()] : [now.getUTCFullYear()];
  const celestrakUrls = [CELESTRAK_INDEX_URL, SUPGP_INDEX_URL, ...years.map(satcatLaunchesUrl)];
  guard.assertAllowed(celestrakUrls);
  await guard.mark(CELESTRAK_INDEX_URL);
  const indexGroups = parseCelestrakGroups(await politeGet(CELESTRAK_INDEX_URL, { accept: 'text/html' }));
  await guard.mark(SUPGP_INDEX_URL);
  const supGpFiles = parseSupGpFiles(await politeGet(SUPGP_INDEX_URL, { accept: 'text/html' }));
  const launches: SatcatLaunchRow[] = [];
  for (const year of years) {
    const url = satcatLaunchesUrl(year);
    await guard.mark(url);
    launches.push(
      ...(JSON.parse(
        await politeGet(url, { accept: 'application/json', timeoutMs: 300_000 }),
      ) as SatcatLaunchRow[]),
    );
  }
  const leapSeconds = await leapSecondItems(now);
  const comets = CometsCatalogSchema.parse(await readJson('catalog/comets.json'));
  const cometItems = await cometCandidateItems(comets.comets, now);
  const asteroids = AsteroidsCatalogSchema.parse(await readJson('catalog/asteroids.json'));

  const candidates = deepSpaceCandidates(launches, missions);
  const matches = new Map<string, { name: string; spkid: string }[]>();
  // By COSPAR designation first, then by name: the maintenance agent's sandbox cannot reach Horizons.
  const lookup = async (sstr: string): Promise<{ name: string; spkid: string }[]> => {
    const body = JSON.parse(await politeGet(horizonsLookupUrl(sstr), { accept: 'application/json' })) as {
      result?: { name: string; spkid: string }[];
    };
    return (body.result ?? []).map((r) => ({ name: r.name, spkid: r.spkid }));
  };
  for (const c of candidates.slice(0, MAX_HORIZONS_LOOKUPS)) {
    let found = await lookup(c.OBJECT_ID);
    if (found.length === 0) found = await lookup(c.OBJECT_NAME);
    matches.set(String(c.NORAD_CAT_ID), found);
  }

  const items: AuditItem[] = [
    ...checkLaunchSiteCodes(satcat, launchSites),
    ...checkOwnerCodes(satcat, operators),
    ...checkCelestrakGroups(indexGroups, operators),
    ...checkSupGpSets(supGpFiles, operators),
    ...checkSupGpFreshness(manifest, operators, now),
    ...candidateItems(candidates, matches),
    ...checkEphemerisCoverage(manifest, missions, now),
    ...checkStaleVerification(
      [
        { path: 'catalog/launch-sites.json', verified: launchSites.verified },
        { path: 'catalog/operators.json', verified: operators.verified },
        { path: 'catalog/landing-sites/moon.json', verified: moon.verified },
        { path: 'catalog/landing-sites/mars.json', verified: mars.verified },
        { path: 'catalog/landing-sites/mercury.json', verified: mercury.verified },
        { path: 'catalog/landing-sites/venus.json', verified: venus.verified },
        { path: 'catalog/landing-sites/titan.json', verified: titan.verified },
        { path: 'catalog/moons.json', verified: moons.verified },
        { path: 'catalog/earth-science.json', verified: earthScience.verified },
        { path: 'catalog/stars.json', verified: stars.verified },
        { path: 'catalog/comets.json', verified: comets.verified },
        { path: 'catalog/asteroids.json', verified: asteroids.verified },
      ],
      missions,
      now,
      earthScience.satellites,
      manifest.ephemerides,
    ),
    ...checkEarthScienceMembers(publishedGroups, earthScience.satellites, satcatNames),
    ...checkMoonAnchors(moons.moons, now),
    ...checkMoonEphemerides(manifest, moons.moons, now),
    ...checkOrbiterEphemerides(manifest, missions, now),
    ...checkCometEphemerides(manifest, comets.comets, now),
    ...checkAsteroidEphemerides(manifest, asteroids.asteroids, now),
    ...cometItems,
    ...leapSeconds,
  ];
  const report = { generatedAt: now.toISOString(), items };
  await writeFile(join(dataDir, 'audit.json'), `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(join(dataDir, 'audit.md'), renderMarkdown(report));
  console.log(renderMarkdown(report));
}

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  const dirFlag = rest.indexOf('--data-dir');
  const dataDir = resolve(dirFlag >= 0 ? (rest[dirFlag + 1] ?? '') : 'public/data');
  await mkdir(join(dataDir, 'earth'), { recursive: true });
  const guard = await LocalFetchGuard.load();

  switch (command) {
    case 'gp':
      await runGp(dataDir, guard);
      await updateStats(dataDir);
      break;
    case 'satcat':
      await runSatcat(dataDir, guard);
      await updateStats(dataDir);
      break;
    case 'horizons':
      await runHorizons(dataDir, {
        bootstrapPast: rest.includes('--bootstrap-past'),
        onlyMissing: rest.includes('--missing'),
      });
      break;
    case 'rovers':
      await runRovers(dataDir);
      break;
    case 'sun':
      await runSun(dataDir);
      break;
    case 'audit':
      await runAudit(dataDir, guard);
      break;
    default:
      throw new Error('Usage: tsx pipeline/run.ts <gp|satcat|horizons|rovers|sun|audit> [--data-dir <dir>]');
  }
}

main().catch((err: unknown) => {
  if (err instanceof NotUpdatedError) {
    // Not a failure: previously published data stays in place.
    console.log(err.message);
    return;
  }
  console.error(err);
  process.exitCode = 1;
});
