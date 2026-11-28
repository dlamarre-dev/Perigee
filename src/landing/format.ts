/**
 * Number formats of the landing pages: distances (km, million, billion), light travel times, speeds and ages, in
 * the page's language.
 */
import type { I18n } from '../i18n';

const AU_KM = 149_597_870.7;

/** "418 km", "1.59 million km", "25.76 billion km". */
export function distance(i18n: I18n, km: number): string {
  if (km < 1e6) return i18n.format('landing.unit.km', { n: Math.round(km) });
  // French agrees "million" and "milliard" in the plural from 2 on (1,59 million de km).
  if (km < 1e9)
    return i18n.format(km < 2e6 ? 'landing.unit.millionKmOne' : 'landing.unit.millionKm', {
      n: i18n.number(km / 1e6, km < 1e7 ? 2 : 1),
    });
  return i18n.format(km < 2e9 ? 'landing.unit.billionKmOne' : 'landing.unit.billionKm', {
    n: i18n.number(km / 1e9, 2),
  });
}

/** "172.21 au" (only for distances beyond a tenth of an au). */
export function au(i18n: I18n, km: number): string | undefined {
  const v = km / AU_KM;
  return v >= 0.1 ? i18n.format('landing.unit.au', { n: i18n.number(v, v < 10 ? 3 : 2) }) : undefined;
}

/** "5.3 s", "3 min 12 s", "23 h 52 min", "1 d 2 h". */
export function lightTime(i18n: I18n, seconds: number): string {
  if (seconds < 60) return i18n.format('landing.unit.s', { s: i18n.number(seconds, seconds < 10 ? 2 : 1) });
  const s = Math.round(seconds);
  if (s < 3600) return i18n.format('landing.unit.minS', { m: Math.floor(s / 60), s: s % 60 });
  if (s < 86_400)
    return i18n.format('landing.unit.hMin', { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60) });
  return i18n.format('landing.unit.dH', { d: Math.floor(s / 86_400), h: Math.floor((s % 86_400) / 3600) });
}

/** A speed in km/s as "27,580 km/h" (rounded to 10 km/h). */
export function kmh(i18n: I18n, kmS: number): string {
  return i18n.format('landing.unit.kmh', { n: Math.round((kmS * 3600) / 10) * 10 });
}

export function kms(i18n: I18n, kmS: number): string {
  return i18n.format('landing.unit.kms', { n: i18n.number(kmS, kmS < 10 ? 2 : 1) });
}

/** How long ago or how long until: "12 min", "5 h", "3 days". */
export function span(i18n: I18n, ms: number): string {
  const min = Math.abs(ms) / 60_000;
  if (min < 90) return i18n.format('landing.unit.minutes', { n: Math.max(1, Math.round(min)) });
  const h = min / 60;
  if (h < 48) return i18n.format('landing.unit.hours', { n: Math.round(h) });
  return i18n.format('landing.unit.days', { n: Math.round(h / 24) });
}

/** A countdown "2 h 05 min", "4 min 10 s". */
export function countdown(i18n: I18n, ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 3600)
    return i18n.format('landing.unit.minS', { m: Math.floor(s / 60), s: String(s % 60).padStart(2, '0') });
  if (s < 86_400)
    return i18n.format('landing.unit.hMin', {
      h: Math.floor(s / 3600),
      m: String(Math.floor((s % 3600) / 60)).padStart(2, '0'),
    });
  return i18n.format('landing.unit.dH', { d: Math.floor(s / 86_400), h: Math.floor((s % 86_400) / 3600) });
}

/** A number with exactly `decimals` fraction digits (a live reading keeps its width). */
function fixed(i18n: I18n, v: number, decimals: number): string {
  return v.toLocaleString(i18n.locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/**
 * Live readings of the cards: each shows as many decimals as make its last digit move about once a second, from
 * the rate measured between ticks (smoothed, capped per unit), so a distance changing by 17 km/s reads in whole
 * kilometres and the Moon's in metres. The answer sentence keeps the rounded forms above.
 */
export class LivePrecision {
  private readonly readings = new Map<string, { v: number; tMs: number; rate?: number; decimals: number }>();

  /** Decimals for this reading (`min` until a rate is known or while the value stands still). */
  decimals(key: string, value: number, tMs: number, max: number, min = 0): number {
    const r = this.readings.get(key);
    if (!r) {
      this.readings.set(key, { v: value, tMs, decimals: min });
      return min;
    }
    const dtS = (tMs - r.tMs) / 1000;
    if (dtS > 0.2) {
      const rate = Math.abs(value - r.v) / dtS;
      r.rate = r.rate === undefined ? rate : r.rate * 0.6 + rate * 0.4;
      r.v = value;
      r.tMs = tMs;
      const needed = r.rate > 0 ? Math.ceil(-Math.log10(r.rate)) : min;
      r.decimals = Math.min(max, Math.max(min, needed));
    }
    return r.decimals;
  }
}

/** "418.27 km", "25,763,412,345 km". */
export function kmLive(i18n: I18n, km: number, decimals: number): string {
  return i18n.format('landing.unit.km', { n: fixed(i18n, km, decimals) });
}

/** "172.2123457 au" (beyond a tenth of an au). */
export function auLive(i18n: I18n, km: number, decimals: number): string | undefined {
  const v = km / AU_KM;
  return v >= 0.1 ? i18n.format('landing.unit.au', { n: fixed(i18n, v, decimals) }) : undefined;
}

/** Light time with its seconds to `decimals`: "1.2834 s", "23 h 52 min 12.3456 s". */
export function lightTimeLive(i18n: I18n, seconds: number, decimals: number): string {
  const m = Math.floor(seconds / 60);
  const s = fixed(i18n, seconds - m * 60, decimals);
  if (m === 0) return i18n.format('landing.unit.s', { s });
  if (m < 60) return i18n.format('landing.unit.minS', { m, s });
  const h = Math.floor(m / 60);
  if (h < 24) return i18n.format('landing.unit.hMinS', { h, m: m % 60, s });
  return i18n.format('landing.unit.dHMinS', { d: Math.floor(h / 24), h: h % 24, m: m % 60, s });
}

/** A speed in km/s as km/h with `decimals`. */
export function kmhLive(i18n: I18n, kmS: number, decimals: number): string {
  return i18n.format('landing.unit.kmh', { n: fixed(i18n, kmS * 3600, decimals) });
}

export function kmsLive(i18n: I18n, kmS: number, decimals: number): string {
  return i18n.format('landing.unit.kms', { n: fixed(i18n, kmS, decimals) });
}
