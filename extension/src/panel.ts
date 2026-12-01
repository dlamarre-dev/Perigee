/**
 * Perigee live tracker: the browser's side panel. At the top, Perigee's 3D view in embed mode (an iframe of
 * perigee.info, driven by its postMessage API: tracked objects in their colours, the Sun and planets only, "fit
 * all", follow); below, three slots, each tracking any object Perigee knows, chosen by a search that suggests from
 * the first letter (name, NORAD number, COSPAR id, JPL Horizons id), with its live readings computed here by
 * Perigee's headless engine (src/engine) from the published data. English by default, French on request.
 */
import { z } from 'zod';
// MV3 pages forbid eval: zod must not probe for it (src/engine parses the catalogues with zod at load).
z.config({ jitless: true });

import '../../src/styles/shared';
import './panel.css';
import { engineIdOf } from '../../src/app/embedApi';
import { TRACK_COLORS, type TrackedObject } from '../../src/app/tracked';
import type { Engine, Provenance, Suggestion } from '../../src/engine';
import { I18n, type Lang } from '../../src/i18n';
import { liveFormats, readingsFor, type LiveFormats } from '../../src/landing/readings';
import { cacheStorage } from './cache';
import { EmbedClient } from './embed';
import { fill, STRINGS } from './strings';
import { loadState, normalizeState, saveState, SLOT_COUNT, type PanelState, type SlotObject } from './store';

const SITE = 'https://perigee.info/';

/**
 * The site shown and read: perigee.info, or a local development server (`?site=http://localhost:5173/Perigee/`,
 * for the store screenshots); no other origin is accepted.
 */
function siteUrl(param: string | null): string {
  if (!param) return SITE;
  try {
    const u = new URL(param);
    if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1'))
      return u.href.endsWith('/') ? u.href : `${u.href}/`;
  } catch {
    // Not a URL: the public site.
  }
  return SITE;
}

type Child = Node | string;
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | boolean | undefined> = {},
  children: readonly Child[] = [],
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...children);
  return e;
}

interface SlotUi {
  readonly index: number;
  readonly root: HTMLElement;
  readonly live: LiveFormats;
  /** Search box shown (empty slot, or "Change"). */
  searching: boolean;
  suggestions: Suggestion[];
  active: number;
  timer: number;
  query: string;
}

async function main(): Promise<void> {
  const params = new URLSearchParams(window.location.search);
  const site = siteUrl(params.get('site'));
  let state: PanelState = await loadState();
  // A preset (store screenshots, links): ?slots=<id>,<id>,<id>&lang=fr.
  const preset = params.get('slots');
  if (params.get('lang') === 'fr' || params.get('lang') === 'en')
    state = { ...state, lang: params.get('lang') as Lang };

  const i18n = new I18n(state.lang);
  const s = (): (typeof STRINGS)['en'] => STRINGS[i18n.lang];
  document.documentElement.lang = i18n.lang;

  const cache = cacheStorage();
  const engineReady: Promise<Engine> = import('../../src/engine').then((m) =>
    m.createEngine({ baseUrl: site, ...(cache ? { cache } : {}) }),
  );

  if (preset !== null) {
    const engine = await engineReady;
    const ids = preset.split(',').slice(0, SLOT_COUNT);
    const slots = await Promise.all(
      ids.map(async (id): Promise<SlotObject | null> => {
        if (!id) return null;
        const hit = (await engine.suggest(id, 3)).find((x) => x.id === id);
        return hit ? { id, kind: hit.kind, name: hit.name[i18n.lang] } : null;
      }),
    );
    state = normalizeState({ ...state, slots });
  }

  const tracked = (): TrackedObject[] =>
    state.slots.flatMap((o, i) => (o ? [{ id: o.id, color: TRACK_COLORS[i] ?? '#ffffff' }] : []));

  // --- 3D view ---------------------------------------------------------------------------------------------
  const frameSrc = new URL(site);
  frameSrc.searchParams.set('embed', '1');
  frameSrc.searchParams.set('view', 'solar');
  frameSrc.searchParams.set('bare', '1');
  frameSrc.searchParams.set('lang', i18n.lang);
  const trk = tracked()
    .map((o) => `${o.id}!${o.color.slice(1)}`)
    .join(',');
  if (trk) frameSrc.searchParams.set('trk', trk);
  const frame = el('iframe', {
    class: 'view-frame',
    src: frameSrc.href,
    allow: 'fullscreen',
    title: 'Perigee',
  });
  const embed = new EmbedClient(frame, site);
  let followedId: string | undefined;
  let fitted = false;
  embed.onEvent((event, st) => {
    followedId = st.following && st.sel ? engineIdOf(st.view as 'earth', st.sel) : undefined;
    renderFollow();
    // The first time the view is ready: frame the tracked objects.
    if (event === 'ready' && !fitted && tracked().length) {
      fitted = true;
      void globalView();
    }
  });

  const globalBtn = el('button', { type: 'button', class: 'btn global' });
  globalBtn.addEventListener('click', () => void globalView());
  const langBtn = el('button', { type: 'button', class: 'btn lang' });
  langBtn.addEventListener('click', () => void setLang(i18n.lang === 'en' ? 'fr' : 'en'));
  const title = el('h1', { class: 'title' });
  const brand = el('a', { class: 'brand', href: SITE, target: '_blank', rel: 'noopener' }, ['Perigee']);

  // --- Slots -----------------------------------------------------------------------------------------------
  const slotsBox = el('section', { class: 'slots' });
  const slots: SlotUi[] = Array.from({ length: SLOT_COUNT }, (_, index) => ({
    index,
    root: el('article', { class: 'slot' }),
    live: liveFormats(i18n),
    searching: false,
    suggestions: [],
    active: -1,
    timer: 0,
    query: '',
  }));
  for (const slot of slots) {
    slot.root.style.setProperty('--slot-color', TRACK_COLORS[slot.index] ?? '#ffffff');
    slotsBox.append(slot.root);
  }

  const footer = el('footer', { class: 'foot' });
  const app = el('main', { class: 'panel' }, [
    el('header', { class: 'top' }, [brand, title, langBtn]),
    el('div', { class: 'view' }, [frame]),
    el('div', { class: 'view-actions' }, [globalBtn]),
    slotsBox,
    footer,
  ]);
  document.body.append(app);

  function renderStatic(): void {
    const t = s();
    document.documentElement.lang = i18n.lang;
    title.textContent = t.title;
    brand.textContent = i18n.lang === 'fr' ? 'Périgée' : 'Perigee';
    globalBtn.textContent = t.globalView;
    globalBtn.title = t.globalViewHint;
    langBtn.textContent = t.language;
    langBtn.title = t.languageHint;
    langBtn.setAttribute('lang', i18n.lang === 'en' ? 'fr' : 'en');
    const privacy = el(
      'a',
      {
        href: new URL(i18n.lang === 'fr' ? 'confidentialite.html' : 'privacy.html', SITE).href,
        target: '_blank',
        rel: 'noopener',
      },
      [t.privacy],
    );
    footer.replaceChildren(
      el('p', {}, [t.sources]),
      el('p', { class: 'disclaimer' }, [i18n.t('about.disclaimer')]),
      el('p', { class: 'links' }, [privacy]),
    );
    for (const slot of slots) renderSlot(slot);
  }

  async function update(next: PanelState, refit: boolean): Promise<void> {
    state = next;
    await saveState(state);
    await embed
      .set({ track: tracked(), ...(refit && !followedId ? { fit: 'tracked' } : {}) })
      .catch((e: unknown) => console.warn(e));
  }

  async function setLang(lang: Lang): Promise<void> {
    i18n.setLang(lang);
    const engine = await engineReady;
    // Names in the new language.
    const slotsNamed = await Promise.all(
      state.slots.map(async (o) => {
        if (!o) return null;
        const d = await engine.describe(o.id, lang).catch(() => undefined);
        return { ...o, name: typeof d?.['name'] === 'string' ? d['name'] : o.name };
      }),
    );
    state = { slots: slotsNamed, lang };
    await saveState(state);
    renderStatic();
    void embed.set({ lang }).catch(() => undefined);
  }

  // --- One slot --------------------------------------------------------------------------------------------
  function renderSlot(slot: SlotUi): void {
    const t = s();
    const o = state.slots[slot.index] ?? null;
    const dot = el('span', { class: 'dot', 'aria-hidden': 'true' });
    if (!o || slot.searching) {
      const listId = `suggest-${slot.index}`;
      const input = el('input', {
        type: 'search',
        class: 'search',
        role: 'combobox',
        'aria-expanded': 'false',
        'aria-controls': listId,
        'aria-autocomplete': 'list',
        'aria-label': `${fill(t.slot, { n: slot.index + 1 })}: ${t.searchLabel}`,
        placeholder: t.searchPlaceholder,
        autocomplete: 'off',
        spellcheck: 'false',
      });
      input.value = slot.query;
      const list = el('ul', { class: 'suggestions', id: listId, role: 'listbox', hidden: true });
      const renderList = (): void => {
        list.replaceChildren(
          ...slot.suggestions.map((sug, i) => {
            const li = el(
              'li',
              {
                role: 'option',
                id: `${listId}-${i}`,
                'aria-selected': String(i === slot.active),
              },
              [
                el('span', { class: 'sug-name' }, [sug.name[i18n.lang]]),
                el('span', { class: 'sug-meta' }, [
                  [t.kind[sug.kind as keyof typeof t.kind] ?? sug.kind, sug.detail]
                    .filter(Boolean)
                    .join(' · '),
                ]),
              ],
            );
            li.addEventListener('mousedown', (e) => {
              e.preventDefault();
              void pick(slot, sug);
            });
            return li;
          }),
        );
        if (!slot.suggestions.length && slot.query.trim())
          list.replaceChildren(
            el('li', { class: 'none', role: 'option', 'aria-disabled': 'true' }, [t.noMatch]),
          );
        const open = slot.query.trim() !== '';
        list.hidden = !open;
        input.setAttribute('aria-expanded', String(open));
        if (slot.active >= 0) input.setAttribute('aria-activedescendant', `${listId}-${slot.active}`);
        else input.removeAttribute('aria-activedescendant');
      };
      input.addEventListener('input', () => {
        slot.query = input.value;
        window.clearTimeout(slot.timer);
        slot.timer = window.setTimeout(() => {
          const q = slot.query;
          void engineReady
            .then((e) => e.suggest(q, 8))
            .then((list) => {
              if (q !== slot.query) return;
              slot.suggestions = list;
              slot.active = list.length ? 0 : -1;
              renderList();
            });
        }, 80);
      });
      input.addEventListener('keydown', (e) => {
        const n = slot.suggestions.length;
        if (e.key === 'ArrowDown' && n) {
          slot.active = (slot.active + 1) % n;
          renderList();
          e.preventDefault();
        } else if (e.key === 'ArrowUp' && n) {
          slot.active = (slot.active - 1 + n) % n;
          renderList();
          e.preventDefault();
        } else if (e.key === 'Enter') {
          const sug = slot.suggestions[slot.active];
          if (sug) void pick(slot, sug);
          e.preventDefault();
        } else if (e.key === 'Escape') {
          if (o) {
            slot.searching = false;
            slot.query = '';
            renderSlot(slot);
          } else {
            slot.query = '';
            input.value = '';
            slot.suggestions = [];
            renderList();
          }
        }
      });
      slot.root.classList.toggle('empty', !o);
      slot.root.replaceChildren(
        el('div', { class: 'slot-head' }, [
          dot,
          el('span', { class: 'slot-n' }, [fill(t.slot, { n: slot.index + 1 })]),
        ]),
        el('div', { class: 'combo' }, [input, list]),
      );
      renderList();
      if (slot.searching) input.focus();
      return;
    }
    slot.root.classList.remove('empty');
    const followBtn = el('button', { type: 'button', class: 'btn follow', title: t.followHint }, [t.follow]);
    followBtn.addEventListener('click', () => void follow(o));
    const openLink = el('a', { class: 'btn open', target: '_blank', rel: 'noopener', title: t.openHint }, [
      `${t.open} ↗`,
    ]);
    void engineReady.then((e) => {
      try {
        openLink.href = e.viewUrl(o.id, { lang: i18n.lang, follow: true });
      } catch {
        openLink.href = SITE;
      }
    });
    const change = el(
      'button',
      { type: 'button', class: 'icon-btn', title: t.change, 'aria-label': t.change },
      ['✎'],
    );
    change.addEventListener('click', () => {
      slot.searching = true;
      slot.query = '';
      slot.suggestions = [];
      renderSlot(slot);
    });
    const remove = el(
      'button',
      { type: 'button', class: 'icon-btn', title: t.remove, 'aria-label': t.remove },
      ['✕'],
    );
    remove.addEventListener('click', () => {
      const next = [...state.slots];
      next[slot.index] = null;
      renderSlot(slot);
      void update({ ...state, slots: next }, true).then(() => renderSlot(slot));
    });
    slot.root.replaceChildren(
      el('div', { class: 'slot-head' }, [
        dot,
        el('div', { class: 'slot-title' }, [
          el('span', { class: 'name' }, [o.name]),
          el('span', { class: 'kind' }, [t.kind[o.kind as keyof typeof t.kind] ?? o.kind]),
        ]),
        change,
        remove,
      ]),
      el('p', { class: 'badge', hidden: true }),
      el('dl', { class: 'readings' }, [el('div', { class: 'reading loading' }, [el('dd', {}, [t.loading])])]),
      el('div', { class: 'slot-actions' }, [followBtn, openLink]),
    );
    renderFollow();
  }

  async function pick(slot: SlotUi, sug: Suggestion): Promise<void> {
    const next = [...state.slots];
    // The same object twice: it moves to this slot.
    for (let i = 0; i < next.length; i++) if (next[i]?.id === sug.id) next[i] = null;
    next[slot.index] = { id: sug.id, kind: sug.kind, name: sug.name[i18n.lang] };
    slot.searching = false;
    slot.query = '';
    slot.suggestions = [];
    state = { ...state, slots: next };
    for (const other of slots) renderSlot(other);
    void tick();
    await update(state, true);
  }

  /**
   * The smallest view holding every tracked object: their common view when they share one (three Earth
   * satellites: the Earth view), else the solar system with the Sun and the planets only.
   */
  async function globalView(): Promise<void> {
    const engine = await engineReady;
    const views = new Set(
      tracked().map((o) => {
        try {
          return engine.viewOf(o.id).view;
        } catch {
          return 'solar';
        }
      }),
    );
    const [only] = views;
    const view = views.size === 1 && only ? only : 'solar';
    await embed
      .set({ view, sel: null, fit: 'tracked', ...(view === 'solar' ? { bare: true } : {}) })
      .catch((e: unknown) => console.warn(e));
  }

  async function follow(o: SlotObject): Promise<void> {
    const engine = await engineReady;
    let target: { view: string; sel: string };
    try {
      target = engine.viewOf(o.id);
    } catch {
      return;
    }
    await embed
      .set({ view: target.view, sel: target.sel, follow: true })
      .catch((e: unknown) => console.warn(e));
  }

  function renderFollow(): void {
    const t = s();
    for (const slot of slots) {
      const o = state.slots[slot.index];
      const btn = slot.root.querySelector<HTMLButtonElement>('.follow');
      if (!btn || !o) continue;
      const on = o.id === followedId;
      btn.textContent = on ? t.following : t.follow;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', String(on));
    }
  }

  // --- Live readings ---------------------------------------------------------------------------------------
  const centreNames = new Map<string, string>();
  let busy = false;
  function badgeOf(prov: readonly Provenance[], lastKnown: Date | undefined): string | undefined {
    const t = s();
    if (lastKnown) return `${t.lastKnown} · ${i18n.dateTime(lastKnown)}`;
    const states = new Set(prov.map((p) => p.state));
    if (states.has('hidden') || states.has('none')) return t.unavailable;
    if (states.has('extrapolated')) return t.extrapolated;
    if (states.has('stale')) return t.stale;
    return undefined;
  }
  async function tick(): Promise<void> {
    if (busy) return;
    busy = true;
    try {
      const engine = await engineReady;
      const now = new Date();
      await Promise.all(
        slots.map(async (slot) => {
          const o = state.slots[slot.index];
          if (!o || slot.searching) return;
          const box = slot.root.querySelector('.readings');
          const badge = slot.root.querySelector<HTMLElement>('.badge');
          if (!box || !badge) return;
          try {
            const r = await readingsFor(engine, o.id, o.kind, now, i18n, slot.live, centreNames);
            if (state.slots[slot.index]?.id !== o.id) return;
            box.replaceChildren(
              ...r.readings.map((x) =>
                el('div', { class: 'reading' }, [
                  el('dt', {}, [x.label]),
                  el('dd', {}, [x.value]),
                  ...(x.sub ? [el('dd', { class: 'sub' }, [x.sub])] : []),
                ]),
              ),
            );
            const b = badgeOf(r.provenance, r.lastKnown);
            badge.hidden = !b;
            badge.textContent = b ?? '';
          } catch (err) {
            badge.hidden = false;
            badge.textContent = s().unavailable;
            box.replaceChildren();
            console.warn(o.id, err);
          }
        }),
      );
    } finally {
      busy = false;
    }
  }

  renderStatic();
  window.setInterval(() => void tick(), 1000);
  void tick();
  void saveState(state);
}

void main();
