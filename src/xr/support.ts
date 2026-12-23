/**
 * Which headset sessions the browser offers (WebXR). Checked once at startup; light enough to stay out of the XR
 * chunk, which loads only when a session starts. Automated browsers (`?e2e`, webdriver) get none unless a test
 * supplies `navigator.xr` itself.
 */

import type { EffectName } from '../render/effects';

export type XrMode = 'vr' | 'ar';

export interface XrModes {
  readonly vr: boolean;
  readonly ar: boolean;
}

const NONE: XrModes = { vr: false, ar: false };

/** Session type of each mode. */
export const SESSION_TYPES: Readonly<Record<XrMode, XRSessionMode>> = {
  vr: 'immersive-vr',
  ar: 'immersive-ar',
};

/**
 * Effects held off in a session: their passes copy the frame drawn so far (impossible from a session's
 * framebuffer, and costly), and the warp would read the head's motion, scaled to km, as a speed.
 * The glare and light adaptation are placed for each eye and stay.
 */
export const HELD_EFFECTS = ['glass', 'warp'] as const satisfies readonly EffectName[];

/**
 * A phone or tablet, by its user agent: its mixed reality is asked for with the page as an overlay
 * (src/xr/HandheldSession.ts). Headsets run Android too and must not match: their request stays as it was.
 */
export function likelyHandheld(userAgent: string): boolean {
  return (
    /Android|iPhone|iPad/i.test(userAgent) && !/Quest|Oculus|Pico|Wolvic|Vive|\bVR\b|\bXR\b/i.test(userAgent)
  );
}

/** Whether the session granted draws the page full screen over the camera image (a headset's would float). */
export function isHandheldSession(session: Pick<XRSession, 'domOverlayState'>): boolean {
  return session.domOverlayState?.type === 'screen';
}

export async function detectXrModes(xr: XRSystem | undefined = navigator.xr): Promise<XrModes> {
  if (!xr || !window.isSecureContext) return NONE;
  const supported = async (mode: XRSessionMode): Promise<boolean> => {
    try {
      return await xr.isSessionSupported(mode);
    } catch {
      return false;
    }
  };
  const [vr, ar] = await Promise.all([supported('immersive-vr'), supported('immersive-ar')]);
  return { vr, ar };
}

const RESUME_KEY = 'perigee-xr-resume';

/** The page reloads from a session (sessionStorage: this tab only). */
export function markXrResume(): void {
  try {
    sessionStorage.setItem(RESUME_KEY, '1');
  } catch {
    // Not kept: the top bar's button still enters the headset.
  }
}

/** Whether the page was reloaded from a session (asked once). */
export function takeXrResume(): boolean {
  try {
    const v = sessionStorage.getItem(RESUME_KEY) === '1';
    sessionStorage.removeItem(RESUME_KEY);
    return v;
  } catch {
    return false;
  }
}
