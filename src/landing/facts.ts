/**
 * The "About" section of a guide page: the catalogue facts the app's info panel shows for the object (the rows that
 * do not depend on the date; the live values are the page's cards), its goals, notes, official site, sources and
 * verification date. Strings only, written at build time (./render.ts).
 */
import { PLANETS } from '../astro/planets';
import type { ObjectRef } from '../engine/objects';
import type { I18n } from '../i18n';
import { countryName } from '../ui/countries';

export interface Facts {
  readonly rows: readonly (readonly [string, string])[];
  readonly goals?: string | undefined;
  readonly notes?: string | undefined;
  readonly website?: string | undefined;
  readonly sources: readonly string[];
  readonly verified?: string;
}

/** Equatorial and polar radius, or the three semi-axes of an irregular body. */
function shapeRow(
  i18n: I18n,
  radiiKm: readonly [number, number, number] | undefined,
): [string, string] | undefined {
  if (!radiiKm) return undefined;
  const [a, b, c] = radiiKm.map((r) => i18n.number(r, r < 1000 ? 1 : 0));
  return a === b
    ? [i18n.t('info.radiiEqPolar'), `${a} / ${c} km`]
    : [i18n.t('info.semiAxes'), `${a} × ${b} × ${c} km`];
}

function period(i18n: I18n, days: number): string {
  if (days < 2) return `${i18n.number(days * 24, 1)} h`;
  if (days < 365.25) return `${i18n.number(days, days < 100 ? 2 : 1)} ${i18n.t('unit.days')}`;
  return `${i18n.number(days / 365.25, 2)} ${i18n.t('unit.years')}`;
}

const discovery = (date: string, who: string | undefined): string => (who ? `${date} (${who})` : date);

/** The facts of an object, or undefined when the catalogues hold nothing to say about it. */
export function factsOf(ref: ObjectRef | undefined, i18n: I18n): Facts | undefined {
  if (!ref) return undefined;
  const lang = i18n.lang;
  const t = i18n.t.bind(i18n);
  const num = (v: number, d = 0): string => i18n.number(v, d);
  const rows: [string, string][] = [];
  const push = (row: [string, string] | undefined): void => {
    if (row) rows.push(row);
  };
  switch (ref.kind) {
    case 'mission': {
      const m = ref.mission;
      if (m.agency) rows.push([t('info.agency'), m.agency]);
      if (m.country) rows.push([t('info.country'), countryName(i18n, m.country)]);
      if (m.launchDate) rows.push([t('landing.facts.launched'), m.launchDate]);
      if (m.objectType === 'natural') {
        // A moon or a dwarf planet has no mission status ("active" would mean nothing).
        if (m.dwarfStatus) rows.push([t('dwarf.status'), t(`dwarf.status.${m.dwarfStatus}`)]);
        if (m.diameterRangeKm && m.radiusKm) {
          const [lo, hi] = m.diameterRangeKm;
          rows.push([t('asteroid.diameter'), `≈ ${num(2 * m.radiusKm)} km (${num(lo)}–${num(hi)} km)`]);
        } else if (m.radiusKm)
          rows.push([t('info.radius'), `${num(m.radiusKm, m.radiusKm < 100 ? 1 : 0)} km`]);
        if (m.sizeMethod) rows.push([t('dwarf.sizeMethod'), t(`dwarf.sizeMethod.${m.sizeMethod}`)]);
        push(shapeRow(i18n, m.radiiKm));
        if (m.discovered) rows.push([t('comet.discovered'), discovery(m.discovered, m.discoverer)]);
        if (m.moons?.length) rows.push([t('asteroid.moons'), m.moons.map((x) => x[lang]).join(', ')]);
      } else {
        rows.push([t('info.status'), i18n.maybe(`mission.status.${m.status}`) ?? m.status]);
      }
      if (m.orbit) rows.push([t('info.orbit'), m.orbit[lang]]);
      if (m.phase) rows.push([t('info.phase'), m.phase[lang]]);
      if (m.nextEvent)
        rows.push([
          t('info.next'),
          `${m.nextEvent[lang]}${m.nextEvent.date ? ` (${m.nextEvent.date})` : ''}`,
        ]);
      if (m.horizonsId) rows.push([t('info.horizons'), m.horizonsId.replace(/^DES=/, '').replace(/;$/, '')]);
      if (m.norad) rows.push([t('info.norad'), String(m.norad)]);
      return {
        rows,
        goals: m.goals?.[lang],
        notes: m.notes?.[lang],
        website: m.website?.url,
        sources: m.sources,
        verified: m.verified,
      };
    }
    case 'satellite': {
      const s = ref.curated;
      if (!s) return undefined;
      rows.push([t('info.agency'), s.agency]);
      rows.push([t('info.country'), countryName(i18n, s.country)]);
      if (s.launchDate) rows.push([t('landing.facts.launched'), s.launchDate]);
      rows.push([t('info.status'), i18n.maybe(`mission.status.${s.status}`) ?? s.status]);
      rows.push([t('info.norad'), String(s.norad)]);
      return {
        rows,
        goals: s.goals?.[lang] ?? s.purpose[lang],
        notes: s.notes?.[lang],
        website: s.website?.url,
        sources: s.sources,
        verified: s.verified,
      };
    }
    case 'site': {
      const s = ref.site;
      rows.push([t('landing.table.kind'), i18n.maybe(`site.${s.type}`) ?? s.type]);
      rows.push([t('info.agency'), s.agency]);
      if (s.country) rows.push([t('info.country'), countryName(i18n, s.country)]);
      rows.push([t('landing.table.date'), s.date]);
      rows.push([t('landing.table.coords'), i18n.latLon(s.latDeg, s.lonDeg)]);
      return { rows, notes: s.note?.[lang], sources: s.sources };
    }
    case 'comet': {
      const c = ref.comet;
      rows.push([t('comet.designation'), c.designation]);
      rows.push([t('comet.kind'), t(c.kind === 'periodic' ? 'comet.periodic' : 'comet.longPeriod')]);
      if (c.discovered) rows.push([t('comet.discovered'), c.discovered]);
      if (c.nucleusKm) rows.push([t('comet.nucleus'), `${num(c.nucleusKm, c.nucleusKm < 10 ? 1 : 0)} km`]);
      return { rows, notes: c.notes[lang], sources: c.sources, verified: c.verified };
    }
    case 'asteroid': {
      const a = ref.asteroid;
      rows.push([t('asteroid.designation'), a.designation]);
      rows.push([t('asteroid.group'), t(`asteroid.group.${a.group}`)]);
      if (a.spectralType) rows.push([t('asteroid.spectralType'), a.spectralType]);
      rows.push([t('asteroid.diameter'), `${num(a.diameterKm, a.diameterKm < 10 ? 2 : 0)} km`]);
      if (a.dimensionsKm)
        rows.push([
          t('asteroid.dimensions'),
          `${a.dimensionsKm.map((v) => num(v, v < 10 ? 2 : 0)).join(' × ')} km`,
        ]);
      if (a.rotationHours) rows.push([t('asteroid.rotation'), `${num(a.rotationHours, 2)} h`]);
      if (a.discovered) rows.push([t('comet.discovered'), discovery(a.discovered, a.discoverer)]);
      if (a.moons?.length) rows.push([t('asteroid.moons'), a.moons.map((m) => m[lang]).join(', ')]);
      if (a.visits?.length)
        rows.push([
          t('asteroid.visits'),
          a.visits.map((v) => `${v.mission[lang]} (${v.kind[lang]}, ${v.year})`).join(' · '),
        ]);
      return { rows, notes: a.notes[lang], sources: a.sources, verified: a.verified };
    }
    case 'moon': {
      const m = ref.moon;
      const planet = PLANETS.find((p) => p.id === m.planet);
      rows.push([t('info.parent'), planet?.name[lang] ?? m.planet]);
      rows.push([t('info.radius'), `${num(m.radiusKm, m.radiusKm < 100 ? 1 : 0)} km`]);
      push(shapeRow(i18n, m.radiiKm));
      if (m.shape === 'grid') rows.push([t('info.shape'), t('shape.pds')]);
      const el = m.elements;
      if (el) {
        rows.push([t('info.semiMajorAxis'), `${num(el.aKm)} km`]);
        rows.push([t('info.orbitalPeriod'), period(i18n, el.periodDays)]);
        rows.push([t('info.eccentricity'), num(el.e, 4)]);
        rows.push([
          t('info.inclination'),
          `${num(el.iDeg, 2)}° (${t(el.referencePlane === 'ecliptic' ? 'moon.plane.ecliptic' : el.referencePlane === 'laplace' ? 'moon.plane.laplace' : 'moon.plane.equator')})`,
        ]);
      }
      return { rows, notes: m.notes?.[lang], sources: m.sources, verified: m.verified };
    }
    case 'planet': {
      const p = ref.planet;
      rows.push([t('info.radius'), `${num(p.radiusKm)} km`]);
      push(shapeRow(i18n, p.radiiKm));
      rows.push([t('info.orbitalPeriod'), period(i18n, p.periodDays)]);
      return { rows, sources: ['https://nssdc.gsfc.nasa.gov/planetary/factsheet/'] };
    }
    default:
      return undefined;
  }
}
