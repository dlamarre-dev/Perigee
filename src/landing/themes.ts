/**
 * The guides' sections (CLAUDE.md §7, landing pages): one page per section (`/<lang>/<slug>/`) besides the hub. Kept
 * apart from topics.ts so the app's Guides window (src/ui/GuidesDialog.ts) can list them without bundling every
 * topic's texts.
 */
import type { Lang } from '../i18n';

export type ThemeId = 'earth' | 'deep' | 'moon' | 'mars' | 'solar' | 'moons' | 'small' | 'sky';

export interface Theme {
  readonly id: ThemeId;
  readonly name: Readonly<Record<Lang, string>>;
  /** Meta description of the section's page. */
  readonly description: Readonly<Record<Lang, string>>;
  readonly slug: Readonly<Record<Lang, string>>;
  /** The topic whose thumbnail (public/landing/thumbs/<id>.webp) stands for the section. */
  readonly thumb: string;
}

export const THEMES: readonly Theme[] = [
  {
    id: 'earth',
    name: { en: 'Around the Earth', fr: 'Autour de la Terre' },
    description: {
      en: 'Live guides to what orbits the Earth: the ISS, Tiangong, Hubble, Starlink, GPS, Galileo, BeiDou and the geostationary belt.',
      fr: 'Guides en direct sur ce qui tourne autour de la Terre : l’ISS, Tiangong, Hubble, Starlink, le GPS, Galileo, BeiDou et l’orbite géostationnaire.',
    },
    slug: { en: 'around-the-earth', fr: 'autour-de-la-terre' },
    thumb: 'satellites',
  },
  {
    id: 'deep',
    name: { en: 'Telescopes and space probes', fr: 'Télescopes et sondes spatiales' },
    description: {
      en: 'Live guides to the space telescopes and probes beyond Earth orbit, active or retired: James Webb, Voyager, Parker, SOHO, Gaia, Kepler, Pioneer and more.',
      fr: 'Guides en direct sur les télescopes et sondes au-delà de l’orbite terrestre, actifs ou retirés : James Webb, Voyager, Parker, SOHO, Gaia, Kepler, Pioneer…',
    },
    slug: { en: 'telescopes-and-space-probes', fr: 'telescopes-et-sondes-spatiales' },
    thumb: 'jwst',
  },
  {
    id: 'moon',
    name: { en: 'The Moon', fr: 'La Lune' },
    description: {
      en: 'Live guides to the Moon: its phase, its distance, each spacecraft orbiting it (LRO, Danuri, Chandrayaan-2, ARTEMIS…) and the Apollo landing sites.',
      fr: 'Guides en direct sur la Lune : sa phase, sa distance, chaque sonde en orbite (LRO, Danuri, Chandrayaan-2, ARTEMIS…) et les sites d’alunissage Apollo.',
    },
    slug: { en: 'the-moon', fr: 'la-lune' },
    thumb: 'moon-orbiters',
  },
  {
    id: 'mars',
    name: { en: 'Mars', fr: 'Mars' },
    description: {
      en: 'Live guides to Mars: each spacecraft orbiting it (MRO, Mars Express, Odyssey, TGO, Hope…), the Perseverance and Curiosity rovers, and its distance.',
      fr: 'Guides en direct sur Mars : chaque sonde en orbite (MRO, Mars Express, Odyssey, TGO, Hope…), les rovers Perseverance et Curiosity, et sa distance.',
    },
    slug: { en: 'mars', fr: 'mars' },
    thumb: 'mars-orbiters',
  },
  {
    id: 'solar',
    name: { en: 'The solar system', fr: 'Le système solaire' },
    description: {
      en: 'Live guides to the solar system: each planet, the dwarf planets and their candidates, Pluto and today’s sunspots.',
      fr: 'Guides en direct sur le système solaire : chaque planète, les planètes naines et leurs candidates, Pluton et les taches solaires du jour.',
    },
    slug: { en: 'solar-system', fr: 'systeme-solaire' },
    thumb: 'sun',
  },
  {
    id: 'moons',
    name: { en: 'Moons of the planets', fr: 'Les lunes des planètes' },
    description: {
      en: 'Live guides to the moons of Mars, Jupiter, Saturn, Uranus, Neptune and Pluto: Io, Europa, Titan, Enceladus, Triton, Charon and more.',
      fr: 'Guides en direct sur les lunes de Mars, Jupiter, Saturne, Uranus, Neptune et Pluton : Io, Europe, Titan, Encelade, Triton, Charon…',
    },
    slug: { en: 'moons-of-the-planets', fr: 'lunes-des-planetes' },
    thumb: 'titan',
  },
  {
    id: 'small',
    name: { en: 'Comets and asteroids', fr: 'Comètes et astéroïdes' },
    description: {
      en: 'Live guides to comets and notable asteroids: Halley, Hale-Bopp, Churyumov–Gerasimenko, Vesta, Bennu, Ryugu, Didymos and more.',
      fr: 'Guides en direct sur les comètes et les astéroïdes remarquables : Halley, Hale-Bopp, Tchourioumov-Guérassimenko, Vesta, Bennu, Ryugu, Didymos…',
    },
    slug: { en: 'comets-and-asteroids', fr: 'cometes-et-asteroides' },
    thumb: 'comets',
  },
  {
    id: 'sky',
    name: { en: 'The sky tonight', fr: 'Le ciel ce soir' },
    description: {
      en: 'Live guides to the sky from where you are: what to see tonight, the visible planets, the next eclipse and the next full Moon.',
      fr: 'Guides en direct sur le ciel de chez vous : que voir ce soir, les planètes visibles, la prochaine éclipse et la prochaine pleine Lune.',
    },
    slug: { en: 'sky-tonight', fr: 'ciel-ce-soir' },
    thumb: 'eclipse',
  },
];

/** A section's page, relative to the site base. */
export const themePath = (theme: Theme, lang: Lang): string => `${lang}/${theme.slug[lang]}/`;
