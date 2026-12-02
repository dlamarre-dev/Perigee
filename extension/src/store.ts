/**
 * What the side panel remembers: the three slots and the language, in the browser's synced extension storage
 * (`chrome.storage.sync`; localStorage when panel.html is opened as a plain page). Nothing else is stored.
 */
import type { Lang } from '../../src/i18n';

export interface SlotObject {
  /** Engine id. */
  readonly id: string;
  /** Engine kind (`FoundObject.kind`). */
  readonly kind: string;
  /** Name in the language it was picked in (shown until the engine names it again). */
  readonly name: string;
  /** A rover (a site of type `rover-last-known`): named so rather than "landing site". */
  readonly rover?: true;
}

export interface PanelState {
  readonly slots: readonly (SlotObject | null)[];
  /** The language the visitor picked; none: the browser's (`browserLang`). */
  readonly lang?: Lang;
}

export const SLOT_COUNT = 3;
const KEY = 'perigee-live-tracker';

const isSlot = (v: unknown): v is SlotObject =>
  typeof v === 'object' &&
  v !== null &&
  typeof (v as SlotObject).id === 'string' &&
  /^[a-z0-9][a-z0-9:._-]{0,99}$/i.test((v as SlotObject).id) &&
  typeof (v as SlotObject).kind === 'string' &&
  typeof (v as SlotObject).name === 'string';

/** The browser's language when it is French, else English. */
export function browserLang(language: string | undefined): Lang {
  return language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

/** A stored value made safe: three slots, and a known language only if one was picked. */
export function normalizeState(raw: unknown): PanelState {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const slots = Array.isArray(r['slots']) ? r['slots'] : [];
  return {
    slots: Array.from({ length: SLOT_COUNT }, (_, i) => {
      const s: unknown = slots[i];
      return isSlot(s)
        ? { id: s.id, kind: s.kind, name: s.name.slice(0, 200), ...(s.rover === true ? { rover: true } : {}) }
        : null;
    }),
    ...(r['lang'] === 'fr' || r['lang'] === 'en' ? { lang: r['lang'] } : {}),
  };
}

const area = (): chrome.storage.StorageArea | undefined =>
  typeof chrome !== 'undefined' ? chrome.storage?.sync : undefined;

export async function loadState(): Promise<PanelState> {
  try {
    const a = area();
    if (a) return normalizeState((await a.get(KEY))[KEY]);
    return normalizeState(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return normalizeState(undefined);
  }
}

export async function saveState(state: PanelState): Promise<void> {
  try {
    const a = area();
    if (a) await a.set({ [KEY]: state });
    else localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save the panel state', err);
  }
}
