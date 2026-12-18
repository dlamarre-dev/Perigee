/**
 * Off-screen passes (cloud baking, GPU picking) during a WebXR session: three.js would swap their camera for the
 * headset's stereo camera whenever a session is presenting. They render with XR switched off for the call; the
 * render target in place (the session's own) is restored by the caller as usual.
 */
import type { Camera, Object3D, WebGLRenderer } from 'three';

export function renderOffscreen(renderer: WebGLRenderer, scene: Object3D, camera: Camera): void {
  const xr = renderer.xr;
  const wasEnabled = xr.enabled;
  xr.enabled = false;
  try {
    renderer.render(scene, camera);
  } finally {
    xr.enabled = wasEnabled;
  }
}
