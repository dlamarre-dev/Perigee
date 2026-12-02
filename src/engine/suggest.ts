/**
 * Suggestions as one types (the browser extension's search, from the first letter): every object the engine knows,
 * by name in either language, NORAD number, COSPAR id or JPL Horizons id, ranked. Pure: the caller passes the
 * satellite name index (`earth/gp-names.txt.gz`: NORAD, name, COSPAR per line).
 */
import { PLANETS } from '../astro/planets';
import { catalogs, sitesByBody, type FoundObject } from './objects';

export interface Suggestion extends FoundObject {
  /** Identifier shown beside the name: NORAD number, COSPAR id, JPL Horizons id, designation. */
  readonly detail?: string;
  /** A site that is a rover (its last known or latest published place). */
  readonly rover?: true;
}

interface Entry {
  readonly found: Suggestion;
  /** Folded names (both languages). */
  readonly names: readonly string[];
  /** Folded identifiers matched by prefix (id, NORAD, COSPAR, Horizons id, designation). */
  readonly ids: readonly string[];
}

const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const WORD_SPLIT = /[\s()/,-]+/;

let catalogIndex: Entry[] | undefined;

/** Rank of curated objects over satellites of the name index at equal match (satellites: 0). */
const KIND_BONUS: Partial<Record<string, number>> = { sun: 4, planet: 4, satellite: 3, moon: 2 };

/** The curated objects, built once. */
function catalogEntries(): Entry[] {
  if (catalogIndex) return catalogIndex;
  const entry = (found: Suggestion, ids: readonly (string | number | undefined)[]): Entry => ({
    found,
    // Names in both languages, and the short name in parentheses ("ISS", "HST", "CSS") as a name of its own.
    names: [
      ...new Set(
        [
          found.name.en,
          found.name.fr,
          ...[found.name.en, found.name.fr].map((n) => /\(([^)]+)\)\s*$/.exec(n)?.[1]),
        ]
          .filter((n): n is string => !!n)
          .map(fold),
      ),
    ],
    ids: [found.id, ...ids].flatMap((v) => (v === undefined || v === '' ? [] : [fold(String(v))])),
  });
  const horizons = (id: string | undefined): string | undefined =>
    id && /^-?\d+$/.test(id) ? id : undefined;
  const missionNorads = new Set<number>();
  const out: Entry[] = [
    entry({ id: 'sun', kind: 'sun', name: { en: 'Sun', fr: 'Soleil' } }, []),
    ...PLANETS.map((p) => entry({ id: p.id, kind: 'planet', name: p.name }, [])),
    ...catalogs.moons.map((m) => entry({ id: `moon:${m.id}`, kind: 'moon', name: m.name }, [])),
    ...catalogs.missions.map((m) => {
      if (m.norad) missionNorads.add(m.norad);
      const h = horizons(m.horizonsId);
      const detail = [h ? `JPL ${h}` : '', m.norad ? `NORAD ${m.norad}` : ''].filter(Boolean).join(' · ');
      return entry({ id: m.id, kind: 'mission', name: m.name, ...(detail ? { detail } : {}) }, [h, m.norad]);
    }),
    ...catalogs.science.map((s) =>
      entry({ id: String(s.norad), kind: 'satellite', name: s.name, detail: `NORAD ${s.norad}` }, [s.norad]),
    ),
    ...sitesByBody().flatMap(([, sites]) =>
      sites.map((s) =>
        entry(
          {
            id: `site:${s.id}`,
            kind: 'site',
            name: s.name,
            ...(s.type === 'rover-last-known' ? { rover: true as const } : {}),
          },
          [],
        ),
      ),
    ),
    ...catalogs.launchSites.map((s) => entry({ id: `launch:${s.id}`, kind: 'launch', name: s.name }, [])),
    ...catalogs.stars.map((s) =>
      entry({ id: `star:${s.id}`, kind: 'star', name: s.name, detail: s.designation }, [s.designation]),
    ),
    ...catalogs.comets.map((c) =>
      entry({ id: `comet:${c.id}`, kind: 'comet', name: c.name, detail: c.designation }, [c.designation]),
    ),
    ...catalogs.asteroids.map((a) =>
      entry({ id: `asteroid:${a.id}`, kind: 'asteroid', name: a.name, detail: a.designation }, [
        a.designation,
      ]),
    ),
  ];
  catalogNorads = missionNorads;
  catalogIndex = out;
  return out;
}

/** NORAD numbers already listed as catalogue missions (LRO…): their satellite entry is left out. */
let catalogNorads = new Set<number>();

/** Satellites of the name index, parsed once per text. */
interface SatIndex {
  readonly text: string;
  readonly norad: string[];
  readonly name: string[];
  readonly folded: string[];
  readonly cospar: string[];
}
let satIndex: SatIndex | undefined;

function satelliteIndex(text: string): SatIndex {
  if (satIndex?.text === text) return satIndex;
  const index: SatIndex = { text, norad: [], name: [], folded: [], cospar: [] };
  for (const line of text.split('\n')) {
    const [n = '', name = '', cospar = ''] = line.split('\t');
    if (!n) continue;
    index.norad.push(n);
    index.name.push(name);
    index.folded.push(fold(name));
    index.cospar.push(cospar.toLowerCase());
  }
  satIndex = index;
  return index;
}

/** Score of a match: exact, prefix of the name or an identifier, prefix of a word, substring (0: none). */
function scoreOf(q: string, names: readonly string[], ids: readonly string[]): number {
  let best = 0;
  for (const id of ids) {
    if (id === q) return 100;
    if (id.startsWith(q)) best = Math.max(best, 75);
  }
  for (const n of names) {
    if (n === q) return 100;
    if (n.startsWith(q)) best = Math.max(best, 80);
    else if (best < 60 && n.split(WORD_SPLIT).some((w) => w.startsWith(q))) best = 60;
    else if (best < 30 && q.length >= 2 && n.includes(q)) best = 30;
  }
  return best;
}

/**
 * Up to `limit` objects matching what was typed (one character is enough), best first: exact match, then
 * name or identifier prefix, word prefix, substring; curated objects before satellites at equal score, then
 * shorter names.
 */
export function suggestObjects(query: string, namesText: string | undefined, limit = 8): Suggestion[] {
  const q = fold(query.trim());
  if (!q) return [];
  const scored: { s: Suggestion; score: number; len: number }[] = [];
  for (const e of catalogEntries()) {
    const score = scoreOf(q, e.names, e.ids);
    // Curated objects first at equal score: the Sun and planets, then the featured Earth satellites (the ISS,
    // Hubble, Tiangong…), the moons, then the rest (the most searched for first).
    const bonus = KIND_BONUS[e.found.kind] ?? 1;
    if (score) scored.push({ s: e.found, score: score + bonus, len: e.found.name.en.length });
  }
  if (namesText) {
    const sats = satelliteIndex(namesText);
    const curated = new Set(scored.filter((x) => x.s.kind === 'satellite').map((x) => x.s.id));
    const digits = /^\d+$/.test(q);
    for (let i = 0; i < sats.norad.length; i++) {
      const n = sats.norad[i] ?? '';
      const folded = sats.folded[i] ?? '';
      const cospar = sats.cospar[i] ?? '';
      let score = 0;
      if (digits) score = n === q ? 100 : n.startsWith(q) ? 75 : 0;
      if (!score) score = scoreOf(q, [folded], [cospar]);
      if (!score || curated.has(n) || catalogNorads.has(Number(n))) continue;
      const name = sats.name[i] ?? n;
      scored.push({
        s: {
          id: n,
          kind: 'satellite',
          name: { en: name, fr: name },
          detail: `NORAD ${n} · ${cospar.toUpperCase()}`,
        },
        score,
        len: name.length,
      });
    }
  }
  scored.sort((a, b) => b.score - a.score || a.len - b.len || a.s.name.en.localeCompare(b.s.name.en));
  return scored.slice(0, limit).map((x) => x.s);
}
