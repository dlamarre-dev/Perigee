/**
 * Live readings of one object, by kind, without DOM (the browser extension's slots; the guide pages' cards in
 * ./live.ts follow the same choices): altitude, speed, sunlight and ground point for an Earth satellite; altitude
 * and speed around the Moon or Mars for their orbiters; distance from the Earth, light time, distance from the Sun
 * and speed around it for probes, planets and small bodies; distance from its planet for a moon. A spacecraft whose
 * public trajectory has ended gives its last published position, dated.
 */
import type { Engine, Provenance } from '../engine';
import type { I18n } from '../i18n';
import { LivePrecision, auLive, distance, kmLive, kmhLive, kmsLive, lightTimeLive } from './format';

export interface Reading {
  readonly key: string;
  readonly label: string;
  /** The live value (its last digit moves about once a second). */
  readonly value: string;
  /** A rounded reading or another unit, under it. */
  readonly sub?: string;
}

export interface Readings {
  readonly readings: readonly Reading[];
  readonly provenance: readonly Provenance[];
  /** The last published position's date, when the public trajectory has ended. */
  readonly lastKnown?: Date;
}

export interface LiveFormats {
  km(key: string, km: number, now: Date): string;
  au(key: string, km: number, now: Date): string | undefined;
  light(key: string, s: number, now: Date): string;
  kmh(key: string, kmS: number, now: Date): string;
  kms(key: string, kmS: number, now: Date): string;
}

/** Live values (./format.ts `LivePrecision`): the last digit moves about once a second. One per object. */
export function liveFormats(i18n: I18n): LiveFormats {
  const p = new LivePrecision();
  const t = (now: Date): number => now.getTime();
  return {
    km: (key, km, now) => kmLive(i18n, km, p.decimals(key, km, t(now), 3)),
    au: (key, km, now) => auLive(i18n, km, p.decimals(`${key}.au`, km / 149_597_870.7, t(now), 9, 3)),
    light: (key, s, now) => lightTimeLive(i18n, s, p.decimals(key, s, t(now), 6)),
    kmh: (key, kmS, now) => kmhLive(i18n, kmS, p.decimals(key, kmS * 3600, t(now), 3)),
    kms: (key, kmS, now) => kmsLive(i18n, kmS, p.decimals(`${key}.s`, kmS, t(now), 6, 2)),
  };
}

/** The name of an orbiter's centre in a sentence ("the Moon", "Mars"); undefined around the Sun or the Earth. */
export function centreName(i18n: I18n, centre: string): string | undefined {
  if (centre === 'moon:moon') return i18n.lang === 'fr' ? 'la Lune' : 'the Moon';
  if (centre === 'mars') return 'Mars';
  return undefined;
}

const sunlight = (i18n: I18n, fraction: number): string =>
  i18n.t(fraction >= 0.99 ? 'landing.lit' : fraction <= 0.01 ? 'landing.dark' : 'landing.penumbra');

/**
 * Readings of `id` at `now`. `kind`: the engine's kind of the object (`FoundObject.kind`). `names`: names of
 * centre bodies already looked up (a moon's planet), filled as needed.
 */
export async function readingsFor(
  engine: Engine,
  id: string,
  kind: string,
  now: Date,
  i18n: I18n,
  live: LiveFormats,
  names: Map<string, string> = new Map(),
): Promise<Readings> {
  const out: Reading[] = [];
  const add = (key: string, label: string, value: string, sub?: string): void => {
    out.push({ key, label, value, ...(sub ? { sub } : {}) });
  };

  if (kind === 'satellite') {
    const s = await engine.state(id, now);
    if (s.altitudeKm !== undefined)
      add('alt', i18n.t('landing.card.altitude'), live.km('alt', s.altitudeKm, now));
    if (s.speedKmS !== undefined)
      add(
        'speed',
        i18n.t('landing.card.speed'),
        live.kmh('speed', s.speedKmS, now),
        live.kms('speed', s.speedKmS, now),
      );
    const g = s.groundPoint;
    if (g)
      add(
        'over',
        i18n.t('landing.card.over'),
        g.over?.name[i18n.lang] ?? '—',
        i18n.latLon(g.latDeg, g.lonDeg),
      );
    if (s.sunlitFraction !== undefined)
      add('light', i18n.t('landing.card.light'), sunlight(i18n, s.sunlitFraction));
    return { readings: out, provenance: s.provenance };
  }

  if (kind === 'site' || kind === 'launch') {
    const s = await engine.state(id, now);
    const g = s.groundPoint;
    if (g) add('pos', i18n.t('landing.card.position'), i18n.latLon(g.latDeg, g.lonDeg));
    return { readings: out, provenance: s.provenance };
  }

  if (kind === 'star') return { readings: out, provenance: [] };

  // Everything else moves around the Sun, a planet, the Moon or Mars.
  let [fromEarth, state] = await Promise.all([engine.distance('earth', id, now), engine.state(id, now)]);
  let lastKnown: Date | undefined;
  if (fromEarth.distanceKm === undefined) {
    const end = state.provenance.find((p) => p.state === 'hidden')?.validTo;
    if (end !== undefined) {
      lastKnown = new Date(end);
      [fromEarth, state] = await Promise.all([
        engine.distance('earth', id, lastKnown),
        engine.state(id, lastKnown),
      ]);
    }
  }
  const provenance = [
    ...state.provenance,
    ...fromEarth.provenance.filter((p) => !state.provenance.some((q) => q.model === p.model)),
  ];
  const at = lastKnown ?? now;
  if (lastKnown) add('last', i18n.t('landing.card.lastKnown'), i18n.dateTime(lastKnown));

  if (kind === 'moon' && id !== 'moon:moon' && state.distanceKm !== undefined) {
    let body = names.get(state.centre);
    if (!body) {
      const d = await engine.describe(state.centre, i18n.lang);
      body = typeof d['name'] === 'string' ? d['name'] : state.centre;
      names.set(state.centre, body);
    }
    add(
      'centre',
      i18n.format('landing.card.distanceCentre', { body }),
      live.km('centre', state.distanceKm, at),
      distance(i18n, state.distanceKm),
    );
  }
  const body = centreName(i18n, state.centre);
  if (body !== undefined && state.altitudeKm !== undefined) {
    add('alt', i18n.format('landing.card.altitudeAbove', { body }), live.km('alt', state.altitudeKm, at));
    if (state.speedKmS !== undefined)
      add(
        'speedBody',
        i18n.format('landing.card.speedCentre', { body }),
        live.kmh('speedBody', state.speedKmS, at),
        live.kms('speedBody', state.speedKmS, at),
      );
  }
  if (fromEarth.distanceKm !== undefined && id !== 'earth') {
    add(
      'earth',
      i18n.t('landing.card.distanceEarth'),
      live.km('earth', fromEarth.distanceKm, at),
      [distance(i18n, fromEarth.distanceKm), live.au('earth', fromEarth.distanceKm, at)]
        .filter(Boolean)
        .join(' · '),
    );
    if (fromEarth.lightTimeS !== undefined)
      add('light', i18n.t('landing.card.lightTime'), live.light('light', fromEarth.lightTimeS, at));
  }
  if (state.centre === 'sun' && state.distanceKm !== undefined) {
    add(
      'sun',
      i18n.t('landing.card.distanceSun'),
      live.km('sun', state.distanceKm, at),
      [distance(i18n, state.distanceKm), live.au('sun', state.distanceKm, at)].filter(Boolean).join(' · '),
    );
    if (state.speedKmS !== undefined)
      add(
        'speed',
        i18n.t('landing.card.speedSun'),
        live.kmh('speed', state.speedKmS, at),
        live.kms('speed', state.speedKmS, at),
      );
  }
  return { readings: out, provenance, ...(lastKnown ? { lastKnown } : {}) };
}
