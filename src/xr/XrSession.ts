/**
 * A WebXR session (Meta Quest and other headsets; CLAUDE.md §7, "Headsets"): loaded on demand when the visitor
 * enters virtual or mixed reality.
 *
 * - The orbit camera stays the source of truth: the headset's tracking space hangs from the renderer's rig, placed
 *   by src/xr/rig.ts (the pivot floats a model's distance in front of the head, the world scaled in km per metre,
 *   down to life size), and the views get the head as their floating origin.
 * - Controllers or hands: a ray each. Trigger or pinch selects (twice follows), sticks turn and zoom, grips grab
 *   the model (one hand turns it, two hands zoom and roll it), A/X shows or hides the menus, B/Y faces the scene
 *   towards where the visitor looks.
 * - Menus are panels in the tracking space (src/xr/ui/): a dock (views, time, actions) and mirrors of the page's
 *   side panel and info panel, following the head lazily.
 * - Full-screen effects that read the canvas are held off; picking runs through the views' own `click`, from a
 *   camera aimed along the ray.
 */
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  Raycaster,
  SphereGeometry,
  Vector3,
  type Object3D,
  type XRTargetRaySpace,
} from 'three';
import type { Vec3 } from '../astro/vec3';
import type { SimClock } from '../astro/time';
import type { QuaternionOrbitControls } from '../camera/QuaternionOrbitControls';
import type { View } from '../app/View';
import { VIEW_IDS, type FrameMode, type ViewId } from '../app/urlState';
import { LANGS, type I18n, type Lang } from '../i18n';
import type { Renderer } from '../render/Renderer';
import {
  EFFECT_NAMES,
  effectAvailable,
  effectPrefs,
  setEffectEnabled,
  suppressEffects,
  type EffectName,
} from '../render/effects';
import { QUALITY_CHOICES, type QualityChoice, type QualityTier } from '../render/quality';
import { setXrLabelSink } from '../render/Labels';
import { applyViewInset } from '../render/viewInset';
import { VIEW_LABELS } from '../ui/Toolbar';
import { RATES } from '../ui/TimeControl';
import {
  DEFAULT_ANCHOR,
  MODEL_DISTANCE_M,
  rigPose,
  trackingDirectionToScene,
  trackingToSceneKm,
  yawOf,
  type RigPose,
  type XrAnchor,
} from './rig';
import { HandheldSession } from './HandheldSession';
import { HELD_EFFECTS, isHandheldSession, likelyHandheld, SESSION_TYPES, type XrMode } from './support';
import { XrLabels } from './XrLabels';
import { XrHologram } from './XrHologram';
import { previewSubjectOf } from '../ui/ModelPreview';
import { XrPanel, XR_THEME, XR_UI_RENDER_ORDER, type XrPainter } from './ui/XrPanel';
import { activate, blocksKey, readPanel, type MirrorBlock } from './ui/domMirror';

/** What the session needs from the application shell (src/app/main.ts). */
export interface XrShell {
  readonly renderer: Renderer;
  readonly controls: QuaternionOrbitControls;
  readonly clock: SimClock;
  readonly i18n: I18n;
  /** The page, where the side panels live. */
  readonly app: HTMLElement;
  view(): View | undefined;
  viewId(): ViewId;
  switchView(id: ViewId): void;
  frame(): FrameMode;
  changeFrame(mode: FrameMode): void;
  setLang(lang: Lang): void;
  /** Back to the view's home, following stopped. */
  recenter(): void;
  /** The clock changed: time bar and URL. */
  timeChanged(): void;
  maxRate(): number;
  /** Sky and stars (hidden in passthrough). */
  setBackdrop(visible: boolean): void;
  /** The session ended (any way): the shell drops it. */
  ended(): void;
  /** The soundtrack (src/ui/MusicPanel.ts). */
  readonly music: { playing(): boolean; setPlaying(on: boolean): void };
  /** The quality tier: the visitor's choice, the tier in effect, the one detected; a change reloads the page. */
  readonly quality: {
    choice(): QualityChoice;
    tier(): QualityTier;
    detected(): QualityTier;
    set(choice: QualityChoice): void;
  };
}

/** Stick speeds: turn (rad/s at full tilt), zoom (e-folds per second). */
const STICK_TURN_RAD_S = 1.6;
const STICK_ZOOM_PER_S = 2.2;
const STICK_DEAD = 0.15;
/** Panel scrolling with a stick (canvas px per second). */
const STICK_SCROLL_PX_S = 1400;
/** One-hand grab: radians per metre of hand travel. */
const GRAB_RAD_PER_M = 2.5;
/** Two selects closer than this follow the object. */
const DOUBLE_SELECT_MS = 450;
/** Default ray length in the tracking space (m). */
const RAY_M = 4;

interface Hand {
  readonly ray: XRTargetRaySpace;
  readonly line: Line;
  readonly cursor: Mesh;
  source: XRInputSource | undefined;
  /** Widget under the ray (panel and widget id), refreshed every frame. */
  hover: { panel: XrPanel; id: string | undefined } | undefined;
  squeezing: boolean;
  /** Tracking-space position at the last frame of a grab. */
  grabFromM: Vec3 | undefined;
  /** Buttons held at the last frame (A/X, B/Y). */
  held: boolean[];
}

/** Starts a session: a headset's, or on a phone in mixed reality the page over the camera (HandheldSession). */
export async function startXrSession(shell: XrShell, mode: XrMode): Promise<XrSession | HandheldSession> {
  const xr = navigator.xr;
  if (!xr) throw new Error('WebXR unavailable');
  const overlay = mode === 'ar' && likelyHandheld(navigator.userAgent);
  const session = await xr.requestSession(SESSION_TYPES[mode], {
    requiredFeatures: ['local-floor'],
    optionalFeatures: [overlay ? 'dom-overlay' : 'hand-tracking'],
    ...(overlay ? { domOverlay: { root: shell.app } } : {}),
  });
  if (overlay && isHandheldSession(session)) {
    const handheld = new HandheldSession(shell, session);
    await handheld.begin();
    return handheld;
  }
  const s = new XrSession(shell, mode, session);
  await s.begin();
  return s;
}

export class XrSession {
  readonly handheld = false;
  private readonly hands: Hand[] = [];
  private readonly uiRoot = new Group();
  private readonly dock: XrPanel;
  /** The date and the clock's state, a strip of its own above the dock: it changes every second, and repainting
   *  (and uploading) the whole dock that often made the Quest miss frames. */
  private readonly clockStrip: XrPanel;
  private dockKey = '';
  /** The dock's page: the main controls, or the graphics (quality tier and effects). */
  private dockPage: 'main' | 'graphics' = 'main';
  private clockKey = '';
  private readonly side: MirrorPanel;
  private readonly info: MirrorPanel;
  private readonly raycaster = new Raycaster();
  private labels: XrLabels | undefined;
  private hologram: XrHologram | undefined;
  private frameDtS = 0;
  /** Whether `input` ran this frame. */
  private inputSeen = false;
  private readonly cameraQuat = new Quaternion();
  private anchor: XrAnchor = DEFAULT_ANCHOR;
  private needAnchor = true;
  private framesSeen = 0;
  private pose: RigPose | undefined;
  private originKm: Vec3 = [0, 0, 0];
  private lastSelect = { atMs: 0 };
  private resumeRate = 1;
  private uiShown = true;
  private uiYaw = 0;
  private uiPlaced = false;
  private running = true;
  private readonly unsubscribe: () => void;

  constructor(
    private readonly shell: XrShell,
    private readonly mode: XrMode,
    private readonly session: XRSession,
  ) {
    this.dock = new XrPanel(0.66, 0.5, {
      header: (p) => this.paintDockHeader(p),
      body: (p) => this.paintDock(p),
    });
    this.clockStrip = new XrPanel(0.66, 0.06, { body: (p) => this.paintClock(p) });
    this.side = new MirrorPanel(0.52, 0.72, () =>
      shell.app.querySelector<HTMLElement>('.side-panel:not(.info)'),
    );
    this.info = new MirrorPanel(0.52, 0.72, () => this.infoRoot(), true);
    this.layoutPanels();
    this.unsubscribe = shell.i18n.onChange(() => {
      this.dock.invalidate();
      this.clockStrip.invalidate();
      this.side.panel.invalidate();
      this.info.panel.invalidate();
    });
  }

  async begin(): Promise<void> {
    const { renderer } = this.shell;
    const xr = renderer.renderer.xr;
    xr.enabled = true;
    xr.setReferenceSpaceType('local-floor');
    xr.setFramebufferScaleFactor(1);
    await xr.setSession(this.session);
    // No fixed foveated rendering: its low-resolution tiles at the edges of each eye (they move with the head)
    // dim or drop the one-pixel satellite points and orbit lines, which make most of this scene.
    xr.setFoveation(0);
    suppressEffects(HELD_EFFECTS);
    renderer.setXrPresenting(true);
    if (this.mode === 'ar') {
      this.shell.setBackdrop(false);
      renderer.renderer.setClearAlpha(0);
    }
    renderer.rig.add(this.uiRoot);
    this.labels = new XrLabels(
      renderer.scene,
      () => renderer.camera.getWorldQuaternion(this.cameraQuat),
      () => renderer.rig.scale.x,
    );
    setXrLabelSink(this.labels);
    this.hologram = new XrHologram(renderer, import.meta.env.BASE_URL);
    for (let i = 0; i < 2; i++) this.hands.push(this.makeHand(i));
    this.session.addEventListener('end', () => this.finish(), { once: true });
  }

  /** The page's info panel showing (the selected object's details). */
  private infoRoot(): HTMLElement | undefined {
    return [...this.shell.app.querySelectorAll<HTMLElement>('.side-panel.info')].find((el) => !el.hidden);
  }

  get active(): boolean {
    return this.running;
  }

  /** Leaves the headset (the page comes back as it was, the camera where the session left it). */
  end(): void {
    void this.session.end().catch(() => this.finish());
  }

  private finish(): void {
    if (!this.running) return;
    this.running = false;
    const { renderer } = this.shell;
    this.unsubscribe();
    for (const hand of this.hands) {
      renderer.rig.remove(hand.ray);
      hand.line.geometry.dispose();
      (hand.line.material as LineBasicMaterial).dispose();
      hand.cursor.geometry.dispose();
      (hand.cursor.material as MeshBasicMaterial).dispose();
    }
    renderer.rig.remove(this.uiRoot);
    setXrLabelSink(undefined);
    this.labels?.dispose();
    this.hologram?.dispose();
    this.dock.dispose();
    this.clockStrip.dispose();
    this.side.panel.dispose();
    this.info.panel.dispose();
    renderer.renderer.xr.enabled = false;
    suppressEffects([]);
    renderer.renderer.setClearAlpha(1);
    this.shell.setBackdrop(true);
    renderer.setXrPresenting(false);
    this.shell.ended();
  }

  // ── Controllers ──────────────────────────────────────────────────────────────

  private makeHand(index: number): Hand {
    const xr = this.shell.renderer.renderer.xr;
    const ray = xr.getController(index);
    const lineGeometry = new BufferGeometry();
    lineGeometry.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 0, -1], 3));
    const line = new Line(
      lineGeometry,
      new LineBasicMaterial({ color: XR_THEME.accent, transparent: true, opacity: 0.8, depthTest: false }),
    );
    line.renderOrder = XR_UI_RENDER_ORDER + 1;
    line.frustumCulled = false;
    line.scale.z = RAY_M;
    const cursor = new Mesh(
      new SphereGeometry(0.006, 12, 8),
      new MeshBasicMaterial({ color: XR_THEME.accentStrong, depthTest: false, transparent: true }),
    );
    cursor.renderOrder = XR_UI_RENDER_ORDER + 2;
    cursor.frustumCulled = false;
    cursor.visible = false;
    ray.add(line, cursor);
    this.shell.renderer.rig.add(ray);
    const hand: Hand = {
      ray,
      line,
      cursor,
      source: undefined,
      hover: undefined,
      squeezing: false,
      grabFromM: undefined,
      held: [],
    };
    ray.addEventListener('connected', (e) => {
      hand.source = e.data;
    });
    ray.addEventListener('disconnected', () => {
      hand.source = undefined;
      hand.squeezing = false;
    });
    ray.addEventListener('select', () => this.onSelect(hand));
    ray.addEventListener('squeezestart', () => {
      hand.squeezing = true;
      hand.grabFromM = undefined;
    });
    ray.addEventListener('squeezeend', () => {
      hand.squeezing = false;
      hand.grabFromM = undefined;
    });
    return hand;
  }

  private onSelect(hand: Hand): void {
    const hover = hand.hover;
    if (hover) {
      if (hover.id) hover.panel.widgetById(hover.id)?.run();
      return;
    }
    const now = performance.now();
    const double = now - this.lastSelect.atMs < DOUBLE_SELECT_MS;
    this.lastSelect.atMs = double ? 0 : now;
    this.pickAlong(hand.ray, double);
  }

  /**
   * Picks through the view's own `click`: the camera, for a moment, sits at the controller and looks along its
   * ray with the screen's projection, and the click lands in the middle of the canvas.
   */
  private pickAlong(ray: Object3D, double: boolean): void {
    const view = this.shell.view();
    const pose = this.pose;
    if (!view || !pose) return;
    const { renderer } = this.shell;
    const cam = renderer.camera;
    const rig = renderer.rig;
    const originKm = trackingToSceneKm(pose, [ray.position.x, ray.position.y, ray.position.z]);
    const f = new Vector3(0, 0, -1).applyQuaternion(ray.quaternion);
    const dir = trackingDirectionToScene(pose, [f.x, f.y, f.z]);

    const saved = {
      rigPos: rig.position.clone(),
      rigQuat: rig.quaternion.clone(),
      rigScale: rig.scale.clone(),
      camPos: cam.position.clone(),
      camQuat: cam.quaternion.clone(),
      near: cam.near,
      far: cam.far,
      projection: cam.projectionMatrix.clone(),
      projectionInverse: cam.projectionMatrixInverse.clone(),
    };
    const width = renderer.canvas.clientWidth || 1280;
    const height = renderer.canvas.clientHeight || 720;
    try {
      rig.position.set(0, 0, 0);
      rig.scale.set(1, 1, 1);
      rig.quaternion.setFromUnitVectors(new Vector3(0, 0, -1), new Vector3(dir[0], dir[1], dir[2]));
      cam.position.set(0, 0, 0);
      cam.quaternion.identity();
      const clip = renderer.clipKm;
      cam.near = clip.nearKm;
      cam.far = clip.farKm;
      applyViewInset(cam, width, height);
      rig.updateMatrixWorld(true);
      view.placeOrigin(originKm);
      view.click(width / 2, height / 2, double);
    } finally {
      rig.position.copy(saved.rigPos);
      rig.quaternion.copy(saved.rigQuat);
      rig.scale.copy(saved.rigScale);
      cam.position.copy(saved.camPos);
      cam.quaternion.copy(saved.camQuat);
      cam.near = saved.near;
      cam.far = saved.far;
      cam.projectionMatrix.copy(saved.projection);
      cam.projectionMatrixInverse.copy(saved.projectionInverse);
      rig.updateMatrixWorld(true);
      view.placeOrigin(this.originKm);
    }
  }

  /** Controllers' rays on the menus, sticks, buttons and grabs; before the orbit controls update. */
  input(dtS: number): void {
    if (!this.running) return;
    this.inputSeen = true;
    const meshes = this.panelMeshes();
    for (const hand of this.hands) this.hoverPanels(hand, meshes);

    const { controls } = this.shell;
    const squeezing = this.hands.filter((h) => h.squeezing && h.source);
    for (const hand of this.hands) {
      const gamepad = hand.source?.gamepad;
      if (!gamepad) continue;
      const ax = dead(gamepad.axes[2] ?? 0);
      const ay = dead(gamepad.axes[3] ?? 0);
      if (hand.hover && (ax !== 0 || ay !== 0)) {
        hand.hover.panel.scrollBy(ay * STICK_SCROLL_PX_S * dtS);
      } else if (hand.source?.handedness === 'left') {
        controls.turnXr(ax * STICK_TURN_RAD_S * dtS, ay * STICK_TURN_RAD_S * dtS);
      } else {
        controls.turnXr(ax * STICK_TURN_RAD_S * dtS, 0);
        controls.zoomXr(ay * STICK_ZOOM_PER_S * dtS);
      }
      // A/X: menus; B/Y: face the scene towards the head's heading.
      const pressedNow = [gamepad.buttons[4]?.pressed ?? false, gamepad.buttons[5]?.pressed ?? false];
      if (pressedNow[0] && !hand.held[0]) this.toggleUi();
      if (pressedNow[1] && !hand.held[1]) this.faceHere();
      hand.held = pressedNow;
    }

    // Grabs, in the frame of the anchor's heading (right, up, towards the visitor).
    const local = (p: Vector3): Vec3 => {
      const c = Math.cos(this.anchor.yawRad);
      const s = Math.sin(this.anchor.yawRad);
      return [c * p.x - s * p.z, p.y, s * p.x + c * p.z];
    };
    const [first, second] = squeezing;
    if (first && second) {
      const a = local(first.ray.position);
      const b = local(second.ray.position);
      const fromA = first.grabFromM;
      const fromB = second.grabFromM;
      if (fromA && fromB) {
        const before = Math.hypot(fromB[0] - fromA[0], fromB[1] - fromA[1], fromB[2] - fromA[2]);
        const after = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        if (before > 0.02 && after > 0.02) controls.zoomXr(Math.log(before / after));
        const rollBefore = Math.atan2(fromB[1] - fromA[1], fromB[0] - fromA[0]);
        const rollAfter = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const yawBefore = Math.atan2(fromB[2] - fromA[2], fromB[0] - fromA[0]);
        const yawAfter = Math.atan2(b[2] - a[2], b[0] - a[0]);
        controls.turnXr(wrap(yawAfter - yawBefore), 0, wrap(rollAfter - rollBefore));
      }
      first.grabFromM = a;
      second.grabFromM = b;
    } else if (first) {
      const p = local(first.ray.position);
      const from = first.grabFromM;
      if (from) controls.turnXr((p[0] - from[0]) * GRAB_RAD_PER_M, -(p[1] - from[1]) * GRAB_RAD_PER_M);
      first.grabFromM = p;
    }
  }

  private panelMeshes(): Object3D[] {
    return [this.dock, this.side.panel, this.info.panel]
      .filter((p) => p.visible && this.uiShown)
      .map((p) => p.mesh);
  }

  private hoverPanels(hand: Hand, meshes: Object3D[]): void {
    let hover: Hand['hover'];
    let lengthM = RAY_M;
    if (hand.source && meshes.length) {
      this.raycaster.setFromXRController(hand.ray);
      const hit = this.raycaster.intersectObjects(meshes, false)[0];
      if (hit?.uv) {
        const panel = hit.object.userData['xrPanel'] as XrPanel;
        hover = { panel, id: panel.widgetAt(hit.uv)?.id };
        lengthM = hit.distance / this.shell.renderer.rig.scale.x;
      }
    }
    for (const p of [this.dock, this.side.panel, this.info.panel]) {
      const mine = hover?.panel === p ? hover.id : undefined;
      const other = this.hands.find((h) => h !== hand && h.hover?.panel === p)?.hover?.id;
      p.setHover(mine ?? other);
    }
    hand.hover = hover;
    hand.line.visible = hand.source !== undefined;
    hand.line.scale.z = lengthM;
    hand.cursor.visible = hover !== undefined;
    hand.cursor.position.set(0, 0, -lengthM);
  }

  /**
   * Places the tracking space for this frame; returns the floating origin (the head, km). `surfaceGapKm`: the orbit
   * camera's height above the nearest surface.
   */
  place(dtS: number, surfaceGapKm: number): Vec3 {
    const { renderer, controls } = this.shell;
    this.frameDtS = dtS;
    const cam = renderer.camera;
    const headM: Vec3 = [cam.position.x, cam.position.y, cam.position.z];
    const headYaw = yawOf(cam.quaternion);
    this.framesSeen++;
    // The head's pose arrives with the first frames: the anchor is taken once it has.
    if (this.needAnchor && this.framesSeen > 2) {
      this.anchor = { positionM: headM, yawRad: headYaw };
      this.needAnchor = false;
      this.uiPlaced = false;
    }
    const pose = rigPose(controls.state, controls.cameraPositionKm, this.anchor, surfaceGapKm);
    this.pose = pose;
    const headKm = trackingToSceneKm(pose, headM);
    this.originKm = headKm;
    const rig = renderer.rig;
    rig.position.set(
      pose.originKm[0] - headKm[0],
      pose.originKm[1] - headKm[1],
      pose.originKm[2] - headKm[2],
    );
    const q = pose.orientation;
    rig.quaternion.set(q.x, q.y, q.z, q.w);
    rig.scale.setScalar(pose.kmPerM);
    rig.updateMatrixWorld(true);
    this.placeUi(headM, headYaw);
    return headKm;
  }

  /**
   * The menus stay where they were opened (world-locked, like a Quest's windows): placed in front of the head at
   * the start, when shown again and on "Face me", never following it on their own.
   */
  private placeUi(headM: Vec3, headYaw: number): void {
    if (this.uiPlaced) return;
    this.uiYaw = headYaw;
    this.uiRoot.position.set(headM[0], headM[1], headM[2]);
    this.uiRoot.quaternion.setFromAxisAngle(Y_AXIS, this.uiYaw);
    this.uiPlaced = true;
  }

  private layoutPanels(): void {
    // The dock low in front, tilted up; the lists to the left, the details to the right: the model's pivot,
    // MODEL_DISTANCE_M ahead at eye level, stays clear.
    const place = (
      panel: XrPanel,
      yawRad: number,
      distanceM: number,
      heightM: number,
      tiltRad: number,
    ): void => {
      const m = panel.mesh;
      m.position.set(-Math.sin(yawRad) * distanceM, heightM, -Math.cos(yawRad) * distanceM);
      m.quaternion.setFromEuler(m.rotation.set(tiltRad, yawRad, 0, 'YXZ'));
      this.uiRoot.add(m);
    };
    place(this.dock, 0, MODEL_DISTANCE_M * 0.62, -0.5, (-35 * Math.PI) / 180);
    // The clock strip sits on the dock's top edge, in its plane.
    this.clockStrip.mesh.position.set(0, this.dock.heightM / 2 + this.clockStrip.heightM / 2 + 0.005, 0);
    this.dock.mesh.add(this.clockStrip.mesh);
    place(this.side.panel, (42 * Math.PI) / 180, 0.95, -0.12, 0);
    place(this.info.panel, (-42 * Math.PI) / 180, 0.95, -0.12, 0);
  }

  private toggleUi(): void {
    this.uiShown = !this.uiShown;
    this.uiRoot.visible = this.uiShown;
    if (this.uiShown) this.uiPlaced = false;
  }

  private faceHere(): void {
    this.needAnchor = true;
    this.framesSeen = 3;
  }

  /** A few times per second: mirrors the page's panels, repaints what changed. */
  uiTick(): void {
    if (!this.running) return;
    this.side.update(this.shell.view() !== undefined);
    this.info.update(true);
    const infoRoot = this.infoRoot();
    const figure = infoRoot?.querySelector('figure.model-preview');
    this.hologram?.show(figure ? previewSubjectOf(figure) : undefined);
    // Repainted only when what they show changes (hover repaints on its own).
    const { clock, i18n } = this.shell;
    const dockKey = [
      this.shell.viewId(),
      clock.isLive(),
      clock.paused,
      clock.rate,
      this.shell.frame(),
      i18n.lang,
      this.shell.maxRate(),
      this.dockPage,
      this.shell.music.playing(),
      this.shell.quality.choice(),
      EFFECT_NAMES.map((n) => effectPrefs()[n]).join(''),
    ].join('|');
    if (dockKey !== this.dockKey) {
      this.dockKey = dockKey;
      this.dock.invalidate();
    }
    const clockKey = this.clockText().text;
    if (clockKey !== this.clockKey) {
      this.clockKey = clockKey;
      this.clockStrip.invalidate();
    }
    this.dock.refresh();
    this.clockStrip.refresh();
  }

  /** Every frame: hover changes and scrolling repaint at once. */
  frameUi(): void {
    // The shell skips `input` while a view loads (a view tab picked): the rays still leave the menus.
    if (!this.inputSeen && this.running) {
      const meshes = this.panelMeshes();
      for (const hand of this.hands) this.hoverPanels(hand, meshes);
    }
    this.inputSeen = false;
    this.labels?.endFrame();
    if (this.hologram) {
      this.uiRoot.updateMatrixWorld(true);
      this.hologram.update(
        this.frameDtS,
        this.info.panel.mesh.matrixWorld,
        this.uiShown && this.info.panel.visible,
      );
    }
    this.dock.refresh();
    this.clockStrip.refresh();
    this.side.panel.refresh();
    this.info.panel.refresh();
  }

  // ── Dock: views, time, actions ───────────────────────────────────────────────

  private paintDockHeader(p: XrPainter): void {
    const { i18n } = this.shell;
    p.buttons(
      VIEW_IDS.map((id) => ({
        id: `view:${id}`,
        label: i18n.t(VIEW_LABELS[id]),
        active: this.shell.viewId() === id,
        run: () => {
          if (this.shell.viewId() !== id) this.shell.switchView(id);
        },
      })),
      58,
    );
  }

  private showDockPage(page: 'main' | 'graphics'): void {
    this.dockPage = page;
    this.dock.scrollToTop();
    this.dock.invalidate();
  }

  /** The quality tier (a change reloads the page) and the effects it allows (switched live). */
  private paintGraphics(p: XrPainter): void {
    const { i18n, quality } = this.shell;
    const t = i18n.t.bind(i18n);
    p.buttons([{ id: 'back', label: t('xr.back'), run: () => this.showDockPage('main') }]);
    p.heading(t('toolbar.quality'));
    p.buttons(
      QUALITY_CHOICES.map((choice) => ({
        id: `quality:${choice}`,
        label: t(`quality.${choice}`),
        active: quality.choice() === choice,
        run: () => {
          if (quality.choice() !== choice) quality.set(choice);
        },
      })),
    );
    p.text(i18n.format('xr.quality.note', { tier: t(`quality.${quality.detected()}`) }), {
      muted: true,
      size: 20,
    });
    p.heading(t('xr.effects'));
    const prefs = effectPrefs();
    for (const name of EFFECT_NAMES) {
      if ((HELD_EFFECTS as readonly EffectName[]).includes(name)) continue;
      const available = effectAvailable(name);
      p.check(
        `effect:${name}`,
        available ? t(`effects.${name}`) : `${t(`effects.${name}`)} ✕`,
        available && prefs[name],
        () => {
          if (!available) return;
          setEffectEnabled(name, !effectPrefs()[name]);
          this.dock.invalidate();
        },
      );
    }
    p.text(t('effects.highOnly'), { muted: true, size: 20 });
    p.text(t('xr.effects.held'), { muted: true, size: 20 });
  }

  private clockText(): { text: string; color: string } {
    const { i18n, clock } = this.shell;
    const live = clock.isLive();
    const state = live
      ? i18n.t('xr.live')
      : clock.paused
        ? i18n.t('xr.pause')
        : rateText(clock.rate, i18n.lang);
    return {
      text: `${i18n.dateTime(clock.nowUtc(), true)}   ${state}`,
      color: live ? XR_THEME.live : clock.paused ? XR_THEME.paused : XR_THEME.accentStrong,
    };
  }

  private paintClock(p: XrPainter): void {
    const { text, color } = this.clockText();
    p.text(text, { size: 30, color });
  }

  private paintDock(p: XrPainter): void {
    if (this.dockPage === 'graphics') {
      this.paintGraphics(p);
      return;
    }
    const { i18n, clock } = this.shell;
    const t = i18n.t.bind(i18n);
    const changed = (): void => {
      this.shell.timeChanged();
      this.dock.invalidate();
    };
    const jump = (ms: number) => (): void => {
      clock.jumpTo(new Date(clock.nowMs() + ms));
      changed();
    };
    const H = 3_600_000;
    p.buttons([
      {
        id: 'live',
        label: t('xr.live'),
        tone: 'live',
        active: clock.isLive(),
        run: () => (clock.goLive(), changed()),
      },
      { id: 'd-', label: t('xr.day.back'), run: jump(-24 * H) },
      { id: 'h-', label: t('xr.hour.back'), run: jump(-H) },
      {
        id: 'pause',
        label: clock.paused ? t('xr.play') : t('xr.pause'),
        tone: 'paused',
        active: clock.paused,
        run: () => {
          if (clock.paused) clock.setRate(this.resumeRate);
          else {
            this.resumeRate = clock.rate;
            clock.setRate(0);
          }
          changed();
        },
      },
      { id: 'h+', label: t('xr.hour.ahead'), run: jump(H) },
      { id: 'd+', label: t('xr.day.ahead'), run: jump(24 * H) },
    ]);
    const maxRate = this.shell.maxRate();
    p.buttons(
      RATES.map((r) => ({
        id: `rate:${r}`,
        label: rateText(r, i18n.lang),
        active: !clock.paused && clock.rate === r,
        disabled: r > maxRate,
        run: () => {
          clock.setRate(r);
          changed();
        },
      })),
    );
    const frame = this.shell.frame();
    p.buttons([
      { id: 'recenter', label: t('xr.recenter'), run: () => this.shell.recenter() },
      { id: 'face', label: t('xr.recenterSelf'), run: () => this.faceHere() },
      {
        id: 'frame',
        label: t(frame === 'fixed' ? 'toolbar.frame.inertial' : 'toolbar.frame.fixed'),
        run: () => this.shell.changeFrame(frame === 'fixed' ? 'inertial' : 'fixed'),
      },
      ...LANGS.map((lang) => ({
        id: `lang:${lang}`,
        label: lang.toUpperCase(),
        weight: 0.55,
        active: i18n.lang === lang,
        run: () => this.shell.setLang(lang),
      })),
    ]);
    p.buttons([
      {
        id: 'music',
        label: t('xr.music'),
        active: this.shell.music.playing(),
        run: () => {
          this.shell.music.setPlaying(!this.shell.music.playing());
          this.dock.invalidate();
        },
      },
      { id: 'graphics', label: `${t('xr.graphics')} ▸`, run: () => this.showDockPage('graphics') },
      { id: 'hide', label: t('xr.hideUi'), weight: 1.35, run: () => this.toggleUi() },
      { id: 'exit', label: t('xr.exit'), tone: 'danger', weight: 0.8, run: () => this.end() },
    ]);
    p.text(t('xr.hint'), { muted: true, size: 20 });
  }
}

const Y_AXIS = new Vector3(0, 1, 0);

/** A side panel of the page, mirrored (src/xr/ui/domMirror.ts). */
class MirrorPanel {
  readonly panel: XrPanel;
  private blocks: MirrorBlock[] = [];
  private key = '';
  private title = '';
  /** Follow (or unfollow) and Close, pinned under the title so they never scroll away. */
  private pinned: { label: string; pressed: boolean; el: HTMLElement }[] = [];

  constructor(
    widthM: number,
    heightM: number,
    private readonly source: () => HTMLElement | null | undefined,
    /** The info panel: its Follow and Close buttons go to the top, Follow on the left. */
    private readonly pinActions = false,
  ) {
    this.panel = new XrPanel(widthM, heightM, {
      header: (p) => {
        if (this.title) p.title(this.title);
        if (this.pinned.length) {
          p.buttons(
            this.pinned.map((b, j) => ({
              id: `pin:${j}`,
              label: b.label,
              active: b.pressed,
              run: () => activate(b.el),
            })),
          );
        }
      },
      body: (p) => paintBlocks(p, this.blocks),
    });
    this.panel.visible = false;
  }

  update(allowed: boolean): void {
    const root = allowed ? this.source() : undefined;
    if (!root) {
      this.panel.visible = false;
      this.key = '';
      return;
    }
    let blocks = readPanel(root);
    let pinnedKey = '';
    if (this.pinActions) {
      const follow = root.querySelector<HTMLElement>('button.follow-button');
      const close = root.querySelector<HTMLElement>('.panel-actions button:not(.panel-minimize)');
      const els = [follow, close].filter((el): el is HTMLElement => el !== null);
      const shownButtons = new Map<HTMLElement, { label: string; pressed: boolean; el: HTMLElement }>();
      blocks = blocks
        .map((b) => {
          if (b.kind !== 'buttons') return b;
          const kept = b.buttons.filter((x) => {
            if (!els.includes(x.el)) return true;
            shownButtons.set(x.el, x);
            return false;
          });
          return kept.length === b.buttons.length ? b : { ...b, buttons: kept };
        })
        .filter((b) => b.kind !== 'buttons' || b.buttons.length > 0);
      // Only those the page shows (a site has no Follow).
      this.pinned = els.flatMap((el) => shownButtons.get(el) ?? []);
      pinnedKey = this.pinned.map((b) => `${b.label}${b.pressed ? '*' : ''}`).join(',');
    }
    const first = blocks[0];
    const title = first?.kind === 'title' ? first.text : '';
    const rest = first?.kind === 'title' ? blocks.slice(1) : blocks;
    const key = `${title}\n${pinnedKey}\n${blocksKey(rest)}`;
    this.panel.visible = rest.length > 0 || title !== '';
    if (key === this.key) return;
    if (title !== this.title) this.panel.scrollToTop();
    this.key = key;
    this.title = title;
    this.blocks = rest;
    this.panel.invalidate();
    this.panel.refresh();
  }
}

function paintBlocks(p: XrPainter, blocks: readonly MirrorBlock[]): void {
  blocks.forEach((b, i) => {
    switch (b.kind) {
      case 'title':
        p.heading(b.text);
        break;
      case 'heading':
        p.heading(b.text);
        break;
      case 'text':
        p.text(b.text, { muted: b.muted, size: b.muted ? 21 : 24 });
        break;
      case 'rows':
        p.rows(b.rows);
        break;
      case 'item':
        p.item({
          id: `item:${i}`,
          name: b.name,
          detail: b.detail,
          current: b.current,
          indent: b.depth,
          run: () => activate(b.el),
          ...(b.check
            ? { check: { checked: b.check.checked, run: () => b.check && activate(b.check) } }
            : {}),
        });
        break;
      case 'buttons':
        p.buttons(
          b.buttons.map((x, j) => ({
            id: `btn:${i}:${j}`,
            label: x.label,
            active: x.pressed,
            run: () => activate(x.el),
          })),
        );
        break;
      case 'check':
        p.check(`check:${i}`, b.label, b.checked, () => activate(b.el));
        break;
      case 'select':
        p.buttons([{ id: `select:${i}`, label: `${b.label} ▸`, run: () => activate(b.el) }]);
        break;
      case 'picture':
        p.picture(b.source, b.width, b.height);
        break;
    }
  });
}

function rateText(rate: number, lang: string): string {
  return `×${rate.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA')}`;
}

function dead(v: number): number {
  return Math.abs(v) < STICK_DEAD ? 0 : (v - Math.sign(v) * STICK_DEAD) / (1 - STICK_DEAD);
}

function wrap(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
