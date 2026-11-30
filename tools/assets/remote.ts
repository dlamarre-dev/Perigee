/**
 * The files of public/ served from the asset host (src/render/remoteAssets.ts) and their digests, shared by the
 * upload tool (./push.ts) and the production build (vite.config.ts), which refuses to deploy a file the host does
 * not have yet.
 *
 * `assets.json` (repository root, written by `npm run assets:push` after a complete upload) records one SHA-256
 * per unit: a terrain directory (its files' paths and hashes together) or a single file.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { isRemoteAsset } from '../../src/render/remoteAssets.ts';

/** The production asset host (Cloudflare R2 bucket perigee-assets behind its custom domain). */
export const ASSET_HOST = 'https://assets.perigee.info/';
export const MANIFEST_FILE = 'assets.json';

export interface AssetManifest {
  readonly host: string;
  /** SHA-256 per unit: "terrain/<id>/" or the file's path. */
  readonly units: Readonly<Record<string, string>>;
}

/** Published paths (relative to public/, forward slashes) of every file served from the asset host, sorted. */
export function remoteFiles(publicDir = 'public'): string[] {
  const out: string[] = [];
  for (const dir of ['terrain', 'textures', 'models']) {
    const root = join(publicDir, dir);
    if (!existsSync(root)) continue;
    for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const path = relative(publicDir, join(entry.parentPath, entry.name)).replaceAll('\\', '/');
      if (isRemoteAsset(path)) out.push(path);
    }
  }
  return out.sort();
}

/** The unit a path belongs to: its terrain directory, else itself. */
export function unitOf(path: string): string {
  const m = /^terrain\/[^/]+\//.exec(path);
  return m ? m[0] : path;
}

const sha256 = (data: Buffer | string): string => createHash('sha256').update(data).digest('hex');

/** SHA-256 of each unit from the files in public/ (a unit's: its sorted "path sha256" lines). */
export function unitDigests(publicDir = 'public', files = remoteFiles(publicDir)): Record<string, string> {
  const lines = new Map<string, string[]>();
  for (const path of files) {
    const unit = unitOf(path);
    const list = lines.get(unit) ?? [];
    list.push(`${path} ${sha256(readFileSync(join(publicDir, path)))}`);
    lines.set(unit, list);
  }
  return Object.fromEntries([...lines].map(([unit, list]) => [unit, sha256(`${list.join('\n')}\n`)]));
}

export function readManifest(file = MANIFEST_FILE): AssetManifest | undefined {
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as AssetManifest) : undefined;
}

/** Units whose local files differ from what the manifest says the host has (missing ones included). */
export function unpushedUnits(local: Record<string, string>, manifest: AssetManifest | undefined): string[] {
  return Object.entries(local)
    .filter(([unit, digest]) => manifest?.units[unit] !== digest)
    .map(([unit]) => unit);
}
