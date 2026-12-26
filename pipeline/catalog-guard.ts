/**
 * Guardrails for pull requests opened by the weekly maintenance agent (branches `maintenance/*`), enforced in
 * CI before auto-merge (CLAUDE.md §8, docs/maintenance-agent.md):
 * - only curated files may change (catalog/**, CLAUDE.md, src/astro/leapSeconds.ts);
 * - every catalog file still validates against its schema;
 * - no entry is deleted (an ended mission changes status instead);
 * - every added or changed entry cites https sources and carries a `verified` date that did not go back in
 *   time and is not in the future;
 * - no working note in a text visitors read (pipeline/visitorText.ts): those go to `internalNote`;
 * - at most MAX_CHANGED_ENTRIES entries change per pull request.
 *
 *   tsx pipeline/catalog-guard.ts <base-ref>
 */
import { execFileSync } from 'node:child_process';
import type { z } from 'zod';
import { findInternalWording } from './visitorText';
import {
  LandingSitesSchema,
  LaunchSitesSchema,
  MissionsCatalogSchema,
  EarthScienceCatalogSchema,
  ImagesCatalogSchema,
  ModelsCatalogSchema,
  MoonsCatalogSchema,
  StarsCatalogSchema,
  CometsCatalogSchema,
  AsteroidsCatalogSchema,
  OperatorsCatalogSchema,
} from '../src/data/schemas';

export const ALLOWED_PATHS: readonly RegExp[] = [
  /^catalog\/.+\.json$/,
  /^CLAUDE\.md$/,
  /^src\/astro\/leapSeconds\.ts$/,
];
export const MAX_CHANGED_ENTRIES = 40;
/** A new entry must have been verified within this many days (it was researched for this PR). */
export const NEW_ENTRY_MAX_AGE_DAYS = 14;

function daysBetween(from: string, to: string): number {
  return (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;
}

export interface ChangedFile {
  readonly path: string;
  /** Contents at the base commit (undefined for a new file). */
  readonly base?: string;
  /** Contents at the head commit (undefined for a deleted file). */
  readonly head?: string;
}

interface EntryList {
  readonly schema: z.ZodType;
  /** Entries keyed by id, from a parsed file. */
  readonly entries: (parsed: unknown) => Map<string, Record<string, unknown>>;
}

const byId = (list: readonly { id: string }[]): Map<string, Record<string, unknown>> =>
  new Map(list.map((e) => [e.id, e as unknown as Record<string, unknown>]));

const CATALOGS: Readonly<Record<string, EntryList>> = {
  'catalog/missions.json': {
    schema: MissionsCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof MissionsCatalogSchema>).missions),
  },
  'catalog/launch-sites.json': {
    schema: LaunchSitesSchema,
    entries: (p) => byId((p as z.infer<typeof LaunchSitesSchema>).sites),
  },
  'catalog/landing-sites/moon.json': {
    schema: LandingSitesSchema,
    entries: (p) => byId((p as z.infer<typeof LandingSitesSchema>).sites),
  },
  'catalog/landing-sites/mars.json': {
    schema: LandingSitesSchema,
    entries: (p) => byId((p as z.infer<typeof LandingSitesSchema>).sites),
  },
  'catalog/landing-sites/mercury.json': {
    schema: LandingSitesSchema,
    entries: (p) => byId((p as z.infer<typeof LandingSitesSchema>).sites),
  },
  'catalog/landing-sites/venus.json': {
    schema: LandingSitesSchema,
    entries: (p) => byId((p as z.infer<typeof LandingSitesSchema>).sites),
  },
  'catalog/landing-sites/titan.json': {
    schema: LandingSitesSchema,
    entries: (p) => byId((p as z.infer<typeof LandingSitesSchema>).sites),
  },
  'catalog/models.json': {
    schema: ModelsCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof ModelsCatalogSchema>).models),
  },
  'catalog/images.json': {
    schema: ImagesCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof ImagesCatalogSchema>).images),
  },
  'catalog/earth-science.json': {
    schema: EarthScienceCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof EarthScienceCatalogSchema>).satellites),
  },
  'catalog/moons.json': {
    schema: MoonsCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof MoonsCatalogSchema>).moons),
  },
  'catalog/asteroids.json': {
    schema: AsteroidsCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof AsteroidsCatalogSchema>).asteroids),
  },
  'catalog/comets.json': {
    schema: CometsCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof CometsCatalogSchema>).comets),
  },
  'catalog/stars.json': {
    schema: StarsCatalogSchema,
    entries: (p) => byId((p as z.infer<typeof StarsCatalogSchema>).stars),
  },
  'catalog/operators.json': {
    schema: OperatorsCatalogSchema,
    entries: (p) => {
      const o = p as z.infer<typeof OperatorsCatalogSchema>;
      const m = new Map<string, Record<string, unknown>>();
      for (const [k, v] of Object.entries(o.owners)) m.set(`owner:${k}`, v);
      for (const [k, v] of Object.entries(o.operators)) m.set(`operator:${k}`, v);
      for (const [k, v] of Object.entries(o.groups)) m.set(`group:${k}`, v);
      for (const [k, v] of Object.entries(o.supplemental)) m.set(`sup:${k}`, v);
      // Keyed by position within the operator (or host), not by content: editing a pattern or a payload name
      // is a change, not a deletion, and two payloads of one operator on one host stay distinct.
      const nth = new Map<string, number>();
      const key = (prefix: string): string => {
        const n = nth.get(prefix) ?? 0;
        nth.set(prefix, n + 1);
        return `${prefix}:${n}`;
      };
      for (const r of o.nameRules) m.set(key(`rule:${r.operator}`), r);
      for (const p of o.hostedPayloads) m.set(key(`hosted:${p.norad}:${p.operator}`), p);
      return m;
    },
  },
};

/** Working notes about a page that could not be read, in the agent's words. */
const UNREADABLE_PAGE =
  /\b(?:could not|couldn['’]t|cannot|can['’]t) be (?:fetched|read|opened|reached|loaded)|\b(?:HTTP |\()[45]\d\d\b|\bunreadable\b|\bblock(?:s|ed) automated\b/i;

/** A note about a page nobody could read must give its address, so the maintainer can open it at once. */
export const lacksPageUrl = (note: unknown): boolean =>
  typeof note === 'string' && UNREADABLE_PAGE.test(note) && !/https:\/\/\S+/.test(note);

const httpsSources = (e: Record<string, unknown>): boolean =>
  Array.isArray(e['sources']) &&
  e['sources'].length > 0 &&
  e['sources'].every((u) => typeof u === 'string' && u.startsWith('https://'));

export function checkChanges(files: readonly ChangedFile[], today: string): string[] {
  const errors: string[] = [];
  let changed = 0;
  for (const f of files) {
    if (!ALLOWED_PATHS.some((re) => re.test(f.path))) {
      errors.push(`${f.path}: the maintenance agent may not change this file`);
      continue;
    }
    const catalog = CATALOGS[f.path];
    if (!catalog) {
      // Every curated file the agent may touch is known; a new or renamed catalog file is not allowed.
      if (f.path.startsWith('catalog/')) errors.push(`${f.path}: unknown catalog file`);
      continue;
    }
    if (f.head === undefined) {
      errors.push(`${f.path}: catalog files may not be deleted`);
      continue;
    }
    let head: unknown;
    try {
      head = catalog.schema.parse(JSON.parse(f.head));
    } catch (err) {
      errors.push(`${f.path}: invalid (${err instanceof Error ? err.message.split('\n')[0] : String(err)})`);
      continue;
    }
    for (const w of findInternalWording(head))
      errors.push(
        `${f.path}: ${w.path} reads like a working note, "${w.match}" (${w.why}): move it to internalNote`,
      );
    // Parsed like the head (schema defaults applied), so only real edits count as changes.
    const baseRaw = f.base === undefined ? undefined : (JSON.parse(f.base) as unknown);
    const baseParsed = baseRaw === undefined ? undefined : catalog.schema.safeParse(baseRaw);
    const base = baseParsed?.success ? baseParsed.data : baseRaw;
    const headEntries = catalog.entries(head);
    const baseEntries = base === undefined ? new Map() : catalog.entries(base);
    for (const id of baseEntries.keys()) {
      if (!headEntries.has(id))
        errors.push(`${f.path}: entry "${id}" was deleted (change its status instead)`);
    }
    let changedHere = 0;
    let undatedChange = false;
    for (const [id, entry] of headEntries) {
      const before = baseEntries.get(id);
      if (before && JSON.stringify(before) === JSON.stringify(entry)) continue;
      changed++;
      changedHere++;
      // Owner, operator and group labels carry no per-entry sources (the file's sources cover them); name rules,
      // hosted payloads and supplemental GP sets do.
      const labelOnly = f.path === 'catalog/operators.json' && !/^(rule|hosted|sup):/.test(id);
      if (!labelOnly && !httpsSources(entry)) {
        errors.push(`${f.path}: entry "${id}" needs at least one https source`);
      }
      if (lacksPageUrl(entry['internalNote']))
        errors.push(
          `${f.path}: entry "${id}" has an internalNote about a page that could not be read: give its full https URL`,
        );
      const verified = entry['verified'];
      if (typeof verified === 'string') {
        if (verified > today) errors.push(`${f.path}: entry "${id}" has a future verified date ${verified}`);
        const prev = before?.['verified'];
        if (typeof prev === 'string' && verified < prev) {
          errors.push(`${f.path}: entry "${id}" verified date went back from ${prev} to ${verified}`);
        } else if (typeof prev === 'string' && verified === prev) {
          errors.push(`${f.path}: entry "${id}" changed without a new verified date`);
        } else if (!before && daysBetween(verified, today) > NEW_ENTRY_MAX_AGE_DAYS) {
          errors.push(`${f.path}: new entry "${id}" must be verified recently (got ${verified})`);
        }
      } else {
        // Entries without their own date (sites, labels, rules, hosted payloads): the file's date covers them.
        undatedChange = true;
      }
    }
    const fileVerified = (head as { verified?: string }).verified;
    const baseFileVerified = (base as { verified?: string } | undefined)?.verified;
    if (fileVerified && fileVerified > today) errors.push(`${f.path}: future verified date ${fileVerified}`);
    if (fileVerified && baseFileVerified && fileVerified < baseFileVerified) {
      errors.push(`${f.path}: verified date went back from ${baseFileVerified} to ${fileVerified}`);
    }
    if (changedHere > 0 && undatedChange && fileVerified && fileVerified === baseFileVerified) {
      errors.push(`${f.path}: entries changed without a new file verified date`);
    }
  }
  if (changed > MAX_CHANGED_ENTRIES) {
    errors.push(`${changed} entries changed: more than ${MAX_CHANGED_ENTRIES} in one maintenance PR`);
  }
  return errors;
}

function git(args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function show(ref: string, path: string): string | undefined {
  try {
    return git(['show', `${ref}:${path}`]);
  } catch {
    return undefined;
  }
}

function main(): void {
  const baseRef = process.argv[2];
  if (!baseRef) throw new Error('Usage: tsx pipeline/catalog-guard.ts <base-ref>');
  const mergeBase = git(['merge-base', baseRef, 'HEAD']).trim();
  // No rename detection: a renamed file must show as a deletion of its old path plus an addition.
  const paths = git(['diff', '--name-only', '--no-renames', mergeBase, 'HEAD']).split('\n').filter(Boolean);
  const files = paths.map((path) => {
    const base = show(mergeBase, path);
    const head = show('HEAD', path);
    return { path, ...(base !== undefined ? { base } : {}), ...(head !== undefined ? { head } : {}) };
  });
  const errors = checkChanges(files, new Date().toISOString().slice(0, 10));
  for (const e of errors) console.error(`✗ ${e}`);
  if (errors.length > 0) {
    process.exitCode = 1;
    return;
  }
  console.log(`✓ ${files.length} files checked`);
}

if (process.argv[1]?.endsWith('catalog-guard.ts')) main();
