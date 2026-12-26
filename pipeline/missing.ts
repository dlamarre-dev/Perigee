/**
 * Prints the catalogue bodies without published Horizons vectors (`<manifest list>:<id>`, comma-separated, empty when
 * none), for data-horizons-new.yml: `tsx pipeline/missing.ts <manifest.json>`. No network.
 */
import { readFile } from 'node:fs/promises';
import {
  AsteroidsCatalogSchema,
  CometsCatalogSchema,
  ManifestSchema,
  MissionsCatalogSchema,
  MoonsCatalogSchema,
} from '../src/data/schemas';
import { missingEphemerides } from './refresh';

const manifestPath = process.argv[2];
if (!manifestPath) throw new Error('Usage: tsx pipeline/missing.ts <manifest.json>');
const json = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, 'utf8')) as unknown;

const missing = missingEphemerides(ManifestSchema.parse(await json(manifestPath)), {
  missions: MissionsCatalogSchema.parse(await json('catalog/missions.json')).missions,
  moons: MoonsCatalogSchema.parse(await json('catalog/moons.json')).moons,
  comets: CometsCatalogSchema.parse(await json('catalog/comets.json')).comets,
  asteroids: AsteroidsCatalogSchema.parse(await json('catalog/asteroids.json')).asteroids,
});
console.log([...missing].join(','));
