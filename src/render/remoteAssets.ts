/**
 * Heavy static files of public/ served from the asset host (Cloudflare R2 behind https://assets.perigee.info/) by
 * the production build instead of GitHub Pages: the terrain tiles, the 8k maps and the full-quality models. Other
 * builds (local, CI, tests) serve them from public/ like any file. Shared by the client (src/render/assetUrl.ts),
 * the build (vite.config.ts) and the upload tool (tools/assets/push.ts).
 */
const REMOTE_ASSET_PATTERNS: readonly RegExp[] = [
  /^terrain\//,
  /^textures\/.+-8k\.ktx2$/,
  /^models\/.+-high\.glb$/,
];

/** Whether a path of public/ (e.g. "textures/mars/color-8k.ktx2") is served from the asset host. */
export const isRemoteAsset = (path: string): boolean => REMOTE_ASSET_PATTERNS.some((r) => r.test(path));
