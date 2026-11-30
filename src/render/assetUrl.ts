import { isRemoteAsset } from './remoteAssets';

/**
 * URLs of the static files shipped in public/ (textures, models, shapes) carry `?v=<content hash>`, computed at
 * build time (vite.config.ts): a re-encoded file reaches visitors on their next load, and the service worker
 * caches these URLs as immutable, one version per file. The heavy ones (./remoteAssets.ts) come from the asset
 * host when the build names one (`PERIGEE_ASSET_BASE`, production only).
 */
export function assetUrl(baseUrl: string, path: string): string {
  const root = __PERIGEE_ASSET_BASE__ && isRemoteAsset(path) ? __PERIGEE_ASSET_BASE__ : baseUrl;
  const version = __PERIGEE_ASSETS__[path];
  return version ? `${root}${path}?v=${version}` : `${root}${path}`;
}
