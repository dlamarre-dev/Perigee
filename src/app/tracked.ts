/**
 * Tracked objects (embed mode, the browser extension's slots): up to three objects of any kind, each drawn in every
 * view with its own colour and label (src/render/TrackedLayer.ts). In the URL as `trk=<id>!<hex>,…`, the colour
 * optional (the slot's default otherwise); the embed API sets them with `set { track }` (./embedApi.ts).
 */

export interface TrackedObject {
  /** Engine id (src/engine/objects.ts `resolve`): NORAD number, mission id, planet, `moon:<id>`, `comet:<id>`… */
  readonly id: string;
  /** CSS hex colour `#rrggbb`. */
  readonly color: string;
}

export const MAX_TRACKED = 3;

/** Default colours of the three slots: amber, magenta, green (distinct from the cyan accent and the planets). */
export const TRACK_COLORS = ['#ffb020', '#ff5ad7', '#7dff6b'] as const;

const ID_RE = /^[a-z0-9][a-z0-9:._-]{0,99}$/i;
const COLOR_RE = /^#?([0-9a-f]{6})$/i;

/** True for a string usable as a tracked id (engine ids only use these characters). */
export const isTrackId = (id: string): boolean => ID_RE.test(id);

/** `#rrggbb` (lower case) from `rrggbb` or `#rrggbb`; undefined when malformed. */
export function normalizeColor(value: string): string | undefined {
  const m = COLOR_RE.exec(value.trim());
  return m?.[1] ? `#${m[1].toLowerCase()}` : undefined;
}

/** Parses `trk`: malformed entries are skipped, duplicates and entries past the third dropped. */
export function parseTrack(value: string | null | undefined): TrackedObject[] {
  const out: TrackedObject[] = [];
  for (const part of (value ?? '').split(',')) {
    const [rawId = '', rawColor] = part.split('!');
    const id = rawId.trim();
    if (!isTrackId(id) || out.some((o) => o.id === id)) continue;
    const color = (rawColor !== undefined ? normalizeColor(rawColor) : undefined) ?? TRACK_COLORS[out.length];
    if (!color) continue;
    out.push({ id, color });
    if (out.length === MAX_TRACKED) break;
  }
  return out;
}

/** `trk` value, or undefined for an empty list. */
export function serializeTrack(list: readonly TrackedObject[]): string | undefined {
  if (!list.length) return undefined;
  return list.map((o) => `${o.id}!${o.color.slice(1)}`).join(',');
}

/**
 * A tracked object's label, short enough to sit beside its marker in a narrow embedded view: a long name ending in
 * parentheses keeps its head when short ("Curiosity (recent position)" → "Curiosity"), else the acronym in them
 * ("Lunar Reconnaissance Orbiter (LRO)" → "LRO"); other names stay whole.
 */
export function shortLabel(name: string): string {
  if (name.length <= 18) return name;
  const m = /^(.*?)\s*\(([^()]{2,40})\)\s*$/.exec(name);
  if (!m?.[1] || !m[2]) return name;
  if (m[1].length <= 14) return m[1];
  return m[2].length <= 12 && /^[\p{Lu}\d][\p{Lu}\d .#/-]*$/u.test(m[2]) ? m[2] : name;
}
