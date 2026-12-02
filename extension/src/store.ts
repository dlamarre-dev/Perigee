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
}

export interface PanelState {
  readonly slots: readonly (SlotObject | null)[];
  readonly lang: Lang;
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

/** A stored value made safe: three slots, a known language (English by default). */
export function normalizeState(raw: unknown): PanelState {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const slots = Array.isArray(r['slots']) ? r['slots'] : [];
  return {
    slots: Array.from({ length: SLOT_COUNT }, (_, i) => {
      const s: unknown = slots[i];
      return isSlot(s) ? { id: s.id, kind: s.kind, name: s.name.slice(0, 200) } : null;
    }),
    lang: r['lang'] === 'fr' ? 'fr' : 'en',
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
