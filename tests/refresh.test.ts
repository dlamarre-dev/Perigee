import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { missingEphemerides, SLOW_BODY_REFRESH_DAYS, slowBodyDue } from '../pipeline/refresh';
import { MissionsCatalogSchema, type Manifest } from '../src/data/schemas';
import { utcToTdbJd } from '../src/astro/time';

describe('slow body refresh (asteroids, dwarf planets)', () => {
  const now = new Date('2026-10-28T06:30:00Z');
  const daysAgo = (d: number): string => new Date(now.getTime() - d * 86_400_000).toISOString();
  const farEnd = utcToTdbJd(now) + 365;

  it('fetches a new body, then once a week', () => {
    expect(SLOW_BODY_REFRESH_DAYS).toBe(7);
    expect(slowBodyDue(undefined, now)).toBe(true);
    expect(slowBodyDue({ fetchedAt: daysAgo(1), endTdbJd: farEnd }, now)).toBe(false);
    expect(slowBodyDue({ fetchedAt: daysAgo(6.9), endTdbJd: farEnd }, now)).toBe(false);
    expect(slowBodyDue({ fetchedAt: daysAgo(7), endTdbJd: farEnd }, now)).toBe(true);
  });

  it('fetches a body whose fetch time is unreadable', () => {
    expect(slowBodyDue({ fetchedAt: 'not a date', endTdbJd: farEnd }, now)).toBe(true);
  });

  it('fetches again early when the window ends within 300 days', () => {
    expect(slowBodyDue({ fetchedAt: daysAgo(1), endTdbJd: utcToTdbJd(now) + 299 }, now)).toBe(true);
  });
});

describe('bodies without published vectors', () => {
  const none = { ephemerides: {}, orbiters: {}, moons: {}, comets: {}, asteroids: {} };
  const catalogs = {
    missions: [],
    moons: [],
    asteroids: [],
    comets: [{ id: 'new', horizonsId: 'DES=C/2026 W1;CAP;NOFRAG' }],
  };
  const published = (horizonsId: string): Parameters<typeof missingEphemerides>[0] => ({
    ...none,
    comets: { new: { horizonsId } } as unknown as Manifest['comets'],
  });

  it('names a body just added or whose Horizons record changed, not the others', () => {
    expect([...missingEphemerides(none, catalogs)]).toEqual(['comets:new']);
    expect([...missingEphemerides(published('DES=C/2026 X9;CAP;NOFRAG'), catalogs)]).toEqual(['comets:new']);
    expect([...missingEphemerides(published('DES=C/2026 W1;CAP;NOFRAG'), catalogs)]).toEqual([]);
  });

  it('asks for the vectors around Mercury too, and never for missions without a public ephemeris', () => {
    const { missions } = MissionsCatalogSchema.parse(
      JSON.parse(readFileSync('catalog/missions.json', 'utf8')),
    );
    const missing = missingEphemerides(none, { ...catalogs, missions });
    expect(missing.has('ephemerides:bepicolombo')).toBe(true);
    expect(missing.has('orbiters:bepicolombo')).toBe(true);
    for (const m of missions)
      if (m.ephemeris !== 'horizons') expect(missing.has(`ephemerides:${m.id}`), m.id).toBe(false);
  });
});
