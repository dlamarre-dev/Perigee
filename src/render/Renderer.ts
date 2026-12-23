import { Group, Matrix4, PerspectiveCamera, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { AdaptiveResolution } from './adaptiveResolution';
import { DisplayInterval, shouldDrawFrame } from './frameCap';
import { PIXEL_RATIO_UNIFORM } from './pixelRatio';
import { applyViewInset, bottomInsetPx, setBottomInset } from './viewInset';

export interface RendererOptions {
  /** Depth precision from metres to the Sun (all views, CLAUDE.md §5.4). */
  readonly logarithmicDepthBuffer?: boolean;
  /** Multisampling (quality tier). */
  readonly antialias?: boolean;
  /** Pixel ratio cap, floor of the adaptive resolution, and the level to start from (remembered). */
  readonly maxPixelRatio?: number;
  readonly minPixelRatio?: number;
  readonly startPixelRatio?: number | undefined;
  /** Frame-rate cap (undefined: the display's rate), and the rate while `isIdle()` holds. */
  readonly maxFps?: number | undefined;
  readonly idleFps?: number | undefined;
  readonly isIdle?: () => boolean;
  /** Called when the adaptive resolution changes the pixel ratio (to remember it). */
  readonly onPixelRatio?: (ratio: number) => void;
}

export class WebGLUnavailableError extends Error {
  constructor() {
    super('WebGL 2 is not available');
  }
}

/**
 * Screen-sized points (CSS px) in a headset: scale from CSS px to the eye buffer's pixels. A Quest 3 eye spans
 * ~20 px per degree, about what a desktop screen gives at a 45° field of view, so a little more than 1 keeps
 * markers as easy to see as on a monitor.
 */
const XR_PIXEL_RATIO = 1.5;
/** Near plane in a headset (m): in front of the closest menu. */
const XR_NEAR_M = 0.02;

/** Owns the WebGL renderer, the scene, the camera and the animation loop. */
export class Renderer {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(45, 1, 1, 1e6);
  /**
   * The camera's parent. Identity on a screen. In a WebXR session (src/xr/) it carries the headset's tracking
   * space into the scene: placed at the orbit camera, turned by its orientation and scaled in km per metre, so
   * three.js composes each eye's pose with it and the views keep working in km around a floating origin.
   */
  readonly rig = new Group();
  /**
   * Drawn over the scene in a headset, after its depth is cleared, with its own lights (src/xr/XrHologram.ts: the
   * info panel's 3D preview floats there, never hidden by a planet and never lighting the scene's models).
   */
  readonly overlay = new Scene();
  /** Clip planes asked for, in km (in a session the camera's own are in metres of the tracking space). */
  private nearKm = 1;
  private farKm = 1e6;
  private readonly resizeObserver: ResizeObserver;
  private frameCallback: ((dtS: number) => void) | undefined;
  private lastTimeMs: number | undefined;
  private readonly adaptive: AdaptiveResolution;
  private readonly display = new DisplayInterval();
  /** Container size, kept by the resize observer (reading it every frame could force a layout). */
  private widthPx = 0;
  private heightPx = 0;

  constructor(
    private readonly container: HTMLElement,
    private readonly options: RendererOptions = {},
  ) {
    const canvas = document.createElement('canvas');
    if (!canvas.getContext('webgl2')) throw new WebGLUnavailableError();
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: options.antialias ?? true,
      logarithmicDepthBuffer: options.logarithmicDepthBuffer ?? false,
    });
    const max = Math.min(window.devicePixelRatio, options.maxPixelRatio ?? 2);
    const min = Math.min(max, options.minPixelRatio ?? max);
    this.adaptive = new AdaptiveResolution(options.startPixelRatio ?? max, min, max);
    this.applyPixelRatio(this.adaptive.pixelRatio);
    this.camera.matrixAutoUpdate = true;
    this.rig.name = 'xr-rig';
    this.rig.add(this.camera);
    this.scene.add(this.rig);
    canvas.tabIndex = 0;
    // Focus ring only when the canvas was reached with Tab: Chrome would otherwise switch it on at the first
    // key press (Q/E, arrows) after a click on the view.
    canvas.addEventListener('pointerdown', () => canvas.classList.add('pointer-focus'));
    canvas.addEventListener('blur', () => canvas.classList.remove('pointer-focus'));
    // The 3D scene is an image for assistive technologies; the side panels carry the same content as text.
    canvas.setAttribute('role', 'img');
    container.appendChild(canvas);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  get maxTextureSize(): number {
    return this.renderer.capabilities.maxTextureSize;
  }

  /** Clip planes last asked for (km), whatever the camera's own units. */
  get clipKm(): { readonly nearKm: number; readonly farKm: number } {
    return { nearKm: this.nearKm, farKm: this.farKm };
  }

  /** Whether a WebXR session is presenting (the headset draws the frames). */
  get presenting(): boolean {
    return this.renderer.xr.isPresenting;
  }

  /** Sets near/far planes (km) around the visible content to keep depth precision. */
  setClipPlanes(nearKm: number, farKm: number): void {
    if (this.presenting) {
      // The eyes' view space is the tracking space, in metres: three.js hands these to the session.
      // Near: the headset's menus float within arm's reach (the logarithmic depth buffer's precision depends on
      // the far plane only). Far rounded to a power of two so the session's render state changes now and then.
      this.nearKm = nearKm;
      this.farKm = farKm;
      this.camera.near = XR_NEAR_M;
      this.camera.far = 2 ** Math.ceil(Math.log2(Math.max(1, farKm / this.rig.scale.x)));
      return;
    }
    if (this.nearKm === nearKm && this.farKm === farKm && this.camera.near === nearKm) return;
    this.nearKm = nearKm;
    this.farKm = farKm;
    this.camera.near = nearKm;
    this.camera.far = farKm;
    applyViewInset(this.camera, this.widthPx, this.heightPx);
  }

  /** Enters or leaves the headset's pixel scale for screen-sized points; back on the screen, its own. */
  setXrPresenting(presenting: boolean): void {
    // The headset camera is updated here (updateXrCamera), not by three.js at render time.
    this.renderer.xr.cameraAutoUpdate = !presenting;
    if (presenting) {
      PIXEL_RATIO_UNIFORM.value = XR_PIXEL_RATIO;
      return;
    }
    this.rig.position.set(0, 0, 0);
    this.rig.quaternion.identity();
    this.rig.scale.set(1, 1, 1);
    this.rig.updateMatrixWorld(true);
    this.camera.position.set(0, 0, 0);
    this.camera.scale.set(1, 1, 1);
    this.applyPixelRatio(this.adaptive.pixelRatio);
    this.camera.near = this.nearKm;
    this.camera.far = this.farKm;
    this.resize();
  }

  /** Mixed reality on a phone: screen-sized points keep the size the page gives them, in the session's pixels. */
  matchXrPixelRatio(): void {
    const widthPx = this.renderer.xr.getCamera().cameras[0]?.viewport?.z ?? 0;
    const widthCss = this.canvas.clientWidth;
    if (widthPx > 0 && widthCss > 0) PIXEL_RATIO_UNIFORM.value = widthPx / widthCss;
  }

  get pixelRatio(): number {
    return this.adaptive.pixelRatio;
  }

  start(onFrame: (dtS: number) => void): void {
    this.frameCallback = onFrame;
    const { maxFps, idleFps, isIdle } = this.options;
    this.renderer.setAnimationLoop((timeMs: number) => {
      const idle = idleFps !== undefined && (isIdle?.() ?? false);
      const fps = idle ? idleFps : maxFps;
      const xr = this.presenting;
      this.display.record(timeMs);
      // A headset frame skipped would submit nothing: no cap there, and the session sets the resolution.
      if (
        !xr &&
        this.lastTimeMs !== undefined &&
        !shouldDrawFrame(timeMs - this.lastTimeMs, fps, this.display.ms)
      )
        return;
      const intervalMs = this.lastTimeMs === undefined ? 0 : timeMs - this.lastTimeMs;
      this.lastTimeMs = timeMs;
      // Idle frames are slow on purpose: they say nothing about what the device can sustain.
      if (!idle && !xr) {
        const ratio = this.adaptive.record(intervalMs);
        if (ratio !== undefined) {
          this.applyPixelRatio(ratio);
          this.resize();
          this.options.onPixelRatio?.(ratio);
        }
      }
      this.frameCallback?.(Math.min(0.1, intervalMs / 1000));
      if (xr) this.updateXrCamera();
      this.renderer.render(this.scene, this.camera);
      if (xr && this.overlay.children.some((o) => o.visible)) {
        const r = this.renderer;
        r.autoClear = false;
        r.clearDepth();
        r.render(this.overlay, this.camera);
        r.autoClear = true;
      }
    });
  }

  /**
   * The headset's cameras for this frame. three.js derives the culling camera of the two eyes from their
   * distance in world units, which the rig's scale (km per metre) turns into hundreds of km, and from their far
   * plane, which some runtimes leave infinite: every mesh was culled. Here the culling camera sits between the
   * eyes with the union of their fields of view and the far plane asked for; the main camera gets the same, as
   * three.js would give it (the views project and size things with it).
   */
  private updateXrCamera(): void {
    const xr = this.renderer.xr;
    xr.updateCamera(this.camera);
    const cameraXR = xr.getCamera();
    const [left, right] = cameraXR.cameras;
    if (!left) return;
    const eyeR = right ?? left;
    xrCentre.setFromMatrixPosition(left.matrixWorld).add(xrScratch.setFromMatrixPosition(eyeR.matrixWorld));
    xrCentre.multiplyScalar(0.5);
    left.matrixWorld.decompose(xrScratch, xrQuat, xrScale);
    cameraXR.matrixWorld.compose(xrCentre, xrQuat, xrScale);
    cameraXR.matrixWorldInverse.copy(cameraXR.matrixWorld).invert();
    unionProjection(left, eyeR, this.camera.near, this.camera.far, cameraXR.projectionMatrix);
    cameraXR.projectionMatrixInverse.copy(cameraXR.projectionMatrix).invert();
    const cam = this.camera;
    cam.matrix.copy(this.rig.matrixWorld).invert().multiply(cameraXR.matrixWorld);
    cam.matrix.decompose(cam.position, cam.quaternion, cam.scale);
    cam.updateMatrixWorld(true);
    // three.js leaves the scale out of a camera's view matrix: the main camera's view space is in km (the
    // eyes' and the culling camera's, set from their world matrices, stay in metres).
    const kmPerM = this.rig.scale.x;
    unionProjection(left, eyeR, this.camera.near * kmPerM, this.camera.far * kmPerM, cam.projectionMatrix);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.fov = (2 * Math.atan(1 / (cam.projectionMatrix.elements[5] ?? 1)) * 180) / Math.PI;
  }

  /** Draws the scene now (photo mode reads the canvas right after, before the browser clears it). */
  renderNow(): void {
    this.renderer.render(this.scene, this.camera);
  }

  private applyPixelRatio(ratio: number): void {
    this.renderer.setPixelRatio(ratio);
    PIXEL_RATIO_UNIFORM.value = ratio;
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    this.renderer.dispose();
  }

  private resize(): void {
    // three.js refuses size changes while a headset presents; the session ends with a resize.
    if (this.presenting) return;
    const { clientWidth: w, clientHeight: h } = this.container;
    if (w === 0 || h === 0) return;
    this.widthPx = w;
    this.heightPx = h;
    this.renderer.setSize(w, h, false);
    applyViewInset(this.camera, w, h);
  }

  /** Height (CSS px) covered by a bottom sheet: the projection centre moves to the visible part. */
  setBottomInset(insetPx: number): void {
    if (Math.round(insetPx) === bottomInsetPx(this.camera)) return;
    setBottomInset(this.camera, insetPx);
    this.resize();
  }
}

const xrCentre = new Vector3();
const xrScratch = new Vector3();
const xrScale = new Vector3();
const xrQuat = new Quaternion();

/**
 * Projection covering two eyes' fields of view from the point between them (tangents of the outer edges), with
 * the given near and far planes. Misses only a sliver within half an eye distance of the eyes, beside them.
 */
export function unionProjection(
  left: PerspectiveCamera,
  right: PerspectiveCamera,
  near: number,
  far: number,
  out: Matrix4,
): void {
  const tangents = (e: ArrayLike<number>): [number, number, number, number] => {
    const e0 = e[0] ?? 1;
    const e5 = e[5] ?? 1;
    const e8 = e[8] ?? 0;
    const e9 = e[9] ?? 0;
    return [(e8 - 1) / e0, (e8 + 1) / e0, (e9 - 1) / e5, (e9 + 1) / e5];
  };
  const l = tangents(left.projectionMatrix.elements);
  const r = tangents(right.projectionMatrix.elements);
  out.makePerspective(
    Math.min(l[0], r[0]) * near,
    Math.max(l[1], r[1]) * near,
    Math.max(l[3], r[3]) * near,
    Math.min(l[2], r[2]) * near,
    near,
    far,
  );
}
