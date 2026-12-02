/** The side panel's own strings (the live readings' labels and units come from src/i18n, as on the guide pages). */
import type { Lang } from '../../src/i18n';

const en = {
  title: 'Live tracker',
  globalView: 'Global view',
  globalViewHint: 'Frame the tracked objects together, in the smallest view holding them all',
  slot: 'Object {n}',
  searchPlaceholder: 'Name, NORAD, COSPAR or JPL id',
  searchLabel: 'Track an object',
  noMatch: 'No object found',
  follow: 'Follow',
  following: 'Following',
  followHint: 'Follow it in its own view',
  open: 'View in Perigee',
  openHint: 'Open the full Perigee app on this object (new tab)',
  remove: 'Remove',
  change: 'Change',
  loading: 'Loading…',
  unavailable: 'No position available now',
  lastKnown: 'Public trajectory ended',
  extrapolated: 'Extrapolated',
  stale: 'Old elements',
  dataAge: 'Data fetched {age} ago',
  sources: 'Positions computed in your browser from CelesTrak, JPL Horizons and astronomy-engine.',
  privacy: 'Privacy',
  language: 'Français',
  languageHint: 'Afficher en français',
  kind: {
    sun: 'Star',
    planet: 'Planet',
    moon: 'Moon',
    mission: 'Spacecraft',
    satellite: 'Earth satellite',
    site: 'Landing site',
    launch: 'Launch site',
    star: 'Star',
    comet: 'Comet',
    asteroid: 'Asteroid',
  },
};

type Strings = typeof en;

const fr: Strings = {
  title: 'Suivi en direct',
  globalView: 'Vue globale',
  globalViewHint: 'Cadrer ensemble les objets suivis, dans la plus petite vue qui les contient',
  slot: 'Objet {n}',
  searchPlaceholder: 'Nom, NORAD, COSPAR ou id JPL',
  searchLabel: 'Suivre un objet',
  noMatch: 'Aucun objet trouvé',
  follow: 'Suivre',
  following: 'Suivi',
  followHint: 'Le suivre dans sa propre vue',
  open: 'Voir dans Périgée',
  openHint: 'Ouvrir l’application Périgée sur cet objet (nouvel onglet)',
  remove: 'Retirer',
  change: 'Changer',
  loading: 'Chargement…',
  unavailable: 'Aucune position disponible',
  lastKnown: 'Trajectoire publique terminée',
  extrapolated: 'Extrapolé',
  stale: 'Éléments anciens',
  dataAge: 'Données récupérées il y a {age}',
  sources:
    'Positions calculées dans votre navigateur à partir de CelesTrak, JPL Horizons et astronomy-engine.',
  privacy: 'Confidentialité',
  language: 'English',
  languageHint: 'Show in English',
  kind: {
    sun: 'Étoile',
    planet: 'Planète',
    moon: 'Lune',
    mission: 'Engin spatial',
    satellite: 'Satellite terrestre',
    site: 'Site d’atterrissage',
    launch: 'Site de lancement',
    star: 'Étoile',
    comet: 'Comète',
    asteroid: 'Astéroïde',
  },
};

export const STRINGS: Record<Lang, Strings> = { en, fr };

export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => String(vars[k] ?? m));
