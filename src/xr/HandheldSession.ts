/**
 * Mixed reality on a phone or tablet (WebXR `immersive-ar` with a full-screen DOM overlay): the objects float in the
 * room seen by the device's camera, and the page keeps its normal interface over them. No controllers, no canvas
 * panels: those belong to headsets (src/xr/XrSession.ts), which never get this session.
 *
 * - The browser draws the page's `#app` (and nothing else) over the camera image. The view's own canvas stays in
 *   place, transparent (`body.xr-handheld`, src/styles.css), so the orbit controls keep reading the fingers.
 * - The model is anchored in the room as in a headset (src/xr/rig.ts); the device moves around it. Drags turn it as
 *   seen from where the device is (`controls.setGestureFrame`), taps pick with the device camera's projection.
 */
import type { Quat } from '../astro/quat';
import type { Vec3 } from '../astro/vec3';
import type { View } from '../app/View';
import type { QuaternionOrbitControls } from '../camera/QuaternionOrbitControls';
import { suppressEffects } from '../render/effects';
import { setXrLabelSink } from '../render/Labels';
import type { Renderer } from '../render/Renderer';
import { setProjectionOverride } from '../render/viewInset';
import { setOverlayDialogs } from '../ui/dialogs';
import {
  DEFAULT_ANCHOR,
  gestureFrame,
  handheldAnchor,
  rigPose,
  trackingToSceneKm,
  type XrAnchor,
} from './rig';
import { HELD_EFFECTS } from './support';
import { XrLabels } from './XrLabels';

/** What the session needs from the application shell (src/app/main.ts). */
export interface HandheldShell {
  readonly renderer: Renderer;
  readonly controls: QuaternionOrbitControls;
  view(): View | undefined;
  setBackdrop(visible: boolean): void;
  ended(): void;
}

export class HandheldSession {
  readonly handheld = true;
  private labels: XrLabels | undefined;
  private anchor: XrAnchor = DEFAULT_ANCHOR;
  private needAnchor = true;
  private running = true;

  constructor(
    private readonly shell: HandheldShell,
    private readonly session: XRSession,
  ) {}

  async begin(): Promise<void> {
    const { renderer } = this.shell;
    const xr = renderer.renderer.xr;
    xr.enabled = true;
    xr.setReferenceSpaceType('local-floor');
    xr.setFramebufferScaleFactor(1);
    await xr.setSession(this.session);
    // After three.js's own listener, which must have left the session when `finish` resizes the canvas.
    this.session.addEventListener('end', () => this.finish(), { once: true });
    suppressEffects(HELD_EFFECTS);
    renderer.setXrPresenting(true);
    this.shell.setBackdrop(false);
    renderer.renderer.setClearAlpha(0);
    this.labels = new XrLabels(
      renderer.scene,
      () => renderer.camera.getWorldQuaternion(renderer.camera.quaternion.clone()),
      () => renderer.rig.scale.x,
      // The size the page would give them: the label layers lay them out in the screen's CSS pixels.
      () => (2 * Math.tan((renderer.camera.fov * Math.PI) / 360)) / Math.max(1, renderer.canvas.clientHeight),
    );
    setXrLabelSink(this.labels);
    // Dialogs of the browser's top layer are not drawn over the camera image.
    setOverlayDialogs(true);
    document.body.classList.add('xr-handheld');
  }

  /** Leaves mixed reality (the page comes back as it was). */
  end(): void {
    void this.session.end().catch(() => this.finish());
  }

  private finish(): void {
    if (!this.running) return;
    this.running = false;
    const { renderer, controls } = this.shell;
    document.body.classList.remove('xr-handheld');
    setOverlayDialogs(false);
    controls.setGestureFrame(undefined);
    setXrLabelSink(undefined);
    this.labels?.dispose();
    renderer.renderer.xr.enabled = false;
    suppressEffects([]);
    renderer.renderer.setClearAlpha(1);
    this.shell.setBackdrop(true);
    renderer.setXrPresenting(false);
    this.shell.ended();
  }

  /** Brings the model back in front of the device. */
  faceHere(): void {
    this.needAnchor = true;
  }

  /** Before the orbit controls update: nothing to read, the fingers drive them through the page. */
  input(): void {}

  /** Places the tracking space for this frame; returns the floating origin (the device, km). */
  place(_dtS: number, surfaceGapKm: number): Vec3 {
    const { renderer, controls } = this.shell;
    const cam = renderer.camera;
    const deviceM: Vec3 = [cam.position.x, cam.position.y, cam.position.z];
    const q = cam.quaternion;
    const device: Quat = { x: q.x, y: q.y, z: q.z, w: q.w };
    if (this.needAnchor && this.tracked()) {
      this.anchor = handheldAnchor(deviceM, device);
      this.needAnchor = false;
    }
    controls.setGestureFrame(gestureFrame(this.anchor, device));
    renderer.matchXrPixelRatio();
    const pose = rigPose(controls.state, controls.cameraPositionKm, this.anchor, surfaceGapKm);
    const originKm = trackingToSceneKm(pose, deviceM);
    const rig = renderer.rig;
    rig.position.set(
      pose.originKm[0] - originKm[0],
      pose.originKm[1] - originKm[1],
      pose.originKm[2] - originKm[2],
    );
    const o = pose.orientation;
    rig.quaternion.set(o.x, o.y, o.z, o.w);
    rig.scale.setScalar(pose.kmPerM);
    rig.updateMatrixWorld(true);
    return originKm;
  }

  /** Frames since the device's pose is known: the camera holds the previous frame's, so the second one counts. */
  private trackedFrames = 0;

  /** The device takes a moment to find its place in the room: no anchor before. */
  private tracked(): boolean {
    const xr = this.shell.renderer.renderer.xr;
    const space = xr.getReferenceSpace();
    const known = space !== null && Boolean(xr.getFrame()?.getViewerPose(space));
    this.trackedFrames = known ? this.trackedFrames + 1 : 0;
    return this.trackedFrames > 2;
  }

  /** A tap on the scene (CSS px): the view picks from the camera as last drawn, with the device's projection. */
  click(xCss: number, yCss: number, double: boolean): void {
    const view = this.shell.view();
    const { renderer } = this.shell;
    const cam = renderer.camera;
    if (!view || this.needAnchor) return;
    const { near, far } = cam;
    const clip = renderer.clipKm;
    cam.near = clip.nearKm;
    cam.far = clip.farKm;
    setProjectionOverride(cam, cam.projectionMatrix);
    try {
      view.click(xCss, yCss, double);
    } finally {
      setProjectionOverride(cam, undefined);
      cam.near = near;
      cam.far = far;
    }
  }

  /** The page's own panels show: nothing to mirror. */
  uiTick(): void {}

  frameUi(): void {
    this.labels?.endFrame();
  }
}
