/**
 * Guards the catalogue texts visitors read ({ en, fr } values) against working notes: what to re-check, which page
 * could not be opened, how a value was chosen, how the site is built. Such notes belong in the entry's
 * `internalNote`, which is never shown. Run on every catalogue file by the tests, and by catalog-guard on the
 * maintenance agent's pull requests.
 */
interface Rule {
  readonly re: RegExp;
  readonly why: string;
}

const RULES: readonly Rule[] = [
  { re: /\bre-?(?:verif|check)|\bre-?vérifi/i, why: 'a reminder to re-check' },
  { re: /\b(?:TODO|FIXME|TBC)\b|to be confirmed by|à confirmer par/i, why: 'a to-do' },
  { re: /CLAUDE\.md|§|\.json\b|\bcatalog-guard\b|\baudit\b/i, why: 'project files or tools' },
  {
    re: /\bhorizonsId\b|\bcentralBody\b|\binternalNote\b|\bephemeris: |SATCAT (?:code|lists)|code SATCAT/i,
    why: 'data fields',
  },
  {
    re: /\bHTTP\b|\b40[34]\b(?! ?km)|could not be opened|n[’']a pas pu être ouverte/i,
    why: 'a page that failed to load',
  },
  {
    re: /(?:from|in) this environment|(?:depuis|dans) cet environnement|maintenance agent|agent de maintenance/i,
    why: "the agent's own situation",
  },
  {
    re: /\bsources? (?:read|opened|consulted|checked)\b|\bopened source|sources? (?:consultées?|ouvertes?|lues?)\b/i,
    why: 'how the research was done',
  },
  {
    re: /\b(?:no|not)\b[^.;]* as of 20\d\d-|\baucune?\b[^.;]* au 20\d\d-\d\d-\d\d/i,
    why: 'a dated search result ("no … found as of")',
  },
  {
    re: /\bas of 20\d\d-\d\d-\d\d|^confirmed:|^confirmé :|\bunverified\b|\bnon vérifiée?s?\b/i,
    why: 'a verification log',
  },
  {
    re: /show only|à afficher seulement|see \S+ entry|voir (?:la fiche|l[’']entrée)|refresh(?:ed)? from (?:the )?feed|depuis le flux/i,
    why: 'an instruction for the site',
  },
  {
    re: /\bWikip[eé]dia\b|\bNSSDCA\b|\bMars24\b|\bMMGIS\b/i,
    why: 'where a value comes from (the sources list it)',
  },
];

export interface InternalWording {
  /** Where the text is, e.g. "missions/mars-odyssey/notes/en". */
  readonly path: string;
  readonly match: string;
  readonly why: string;
}

/** Working notes found in the localized texts of a parsed catalogue value. */
export function findInternalWording(value: unknown, path = ''): InternalWording[] {
  if (typeof value !== 'object' || value === null) return [];
  const o = value as Record<string, unknown>;
  if (typeof o['en'] === 'string' && typeof o['fr'] === 'string') {
    return (['en', 'fr'] as const).flatMap((lang) => {
      const text = o[lang] as string;
      return RULES.flatMap(({ re, why }) => {
        const m = re.exec(text);
        return m ? [{ path: `${path}/${lang}`, match: m[0].slice(0, 80), why }] : [];
      });
    });
  }
  return Object.entries(o).flatMap(([key, v]) => {
    const id =
      Array.isArray(value) && typeof (v as { id?: unknown })?.id === 'string'
        ? (v as { id: string }).id
        : key;
    return findInternalWording(v, path ? `${path}/${id}` : id);
  });
}
