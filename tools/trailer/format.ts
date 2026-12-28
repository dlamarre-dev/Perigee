import type { Format } from './scenes';

/** `--draft`: a quick proof (CSS resolution, 15 frames a second) before the long render. */
export const DRAFT = process.argv.includes('--draft');
export const CLIPS = DRAFT ? 'clips-draft' : 'clips';
export const FPS = DRAFT ? 15 : 60;
/** CSS size × scale = 3840 × 2160 and 2160 × 3840; the interface stays readable once the video is scaled down. */
export const SIZES: Record<Format, { width: number; height: number; scale: number }> = {
  landscape: { width: 1536, height: 864, scale: DRAFT ? 1 : 2.5 },
  portrait: { width: 432, height: 768, scale: DRAFT ? 1 : 5 },
};

/**
 * For `Emulation.setDeviceMetricsOverride`, sent before the page loads. Without it, the first capture resets the
 * page's pixel ratio to 1, and whatever listens to resizing (headset, star map, previews) drops to low resolution.
 */
export const metrics = (format: Format, scale: number) => ({
  width: SIZES[format].width,
  height: SIZES[format].height,
  deviceScaleFactor: scale,
  // Else 800 × 600, too small a screen for the site to load its full-quality ISS and 8k sky.
  screenWidth: SIZES[format].width,
  screenHeight: SIZES[format].height,
  mobile: false,
});
