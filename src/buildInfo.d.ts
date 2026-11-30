/** Injected by vite.config.ts at build time. */
declare const __PERIGEE_BUILD__: {
  readonly version: string;
  readonly commit: string;
  readonly date: string;
};
/** Content hash of each versioned file in public/ (textures/, models/, shapes/), keyed by its path. */
declare const __PERIGEE_ASSETS__: Readonly<Record<string, string>>;
/**
 * Origin and path of the asset host serving the heavy files of public/ (src/render/remoteAssets.ts), e.g.
 * "https://assets.perigee.info/"; empty when they are served with the site (every build but production).
 */
declare const __PERIGEE_ASSET_BASE__: string;
