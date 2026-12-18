/**
 * Which headset sessions the browser offers (WebXR). Checked once at startup; light enough to stay out of the XR
 * chunk, which loads only when a session starts. Automated browsers (`?e2e`, webdriver) get none unless a test
 * supplies `navigator.xr` itself.
 */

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
