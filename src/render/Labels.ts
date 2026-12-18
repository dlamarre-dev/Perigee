/**
 * DOM labels for a handful of objects (missions, sites), placed each frame by projecting scene-frame positions,
 * with collision avoidance:
 * - labels are laid out by priority (selected > objects in orbit > ground sites); each tries four positions
 *   around its anchor and is hidden when none is free;
 * - low-priority labels also avoid obstacles (e.g. the markers of orbiting objects);
 * - hysteresis prevents flicker: a label keeps its position while it fits, and a hidden label only comes back
 *   after staying free for several consecutive frames.
 * Labels behind the camera, off-screen or occluded by the central body (ray–sphere test) are hidden.
 * A label with a leader (stars on the sky) sits further from its anchor, joined to it by a thin line, without a
 * marker of its own.
 */
import { Vector3, type PerspectiveCamera } from 'three';
import { dot, sub, type Vec3 } from '../astro/vec3';

export interface LabelItem {
  readonly id: string;
  readonly text: string;
  readonly className?: string;
  /** Leader length (CSS px): the label stands off its anchor diagonally, with a line pointing at it. */
  readonly leaderPx?: number;
  /** Colour of the label and its leader (CSS `--label-color`), for labels coloured per object (tracked ones). */
  readonly color?: string;
}

/**
 * A headset session (src/xr/) draws the labels itself: DOM labels are not seen in a headset. Each label shown by a
 * layout is handed over with its anchor (relative to the camera, km), its offset from the anchor and its size (CSS
 * px), and the label element (text, class and colour).
 */
export interface XrLabelSink {
  add(
    key: string,
    el: HTMLElement,
    renderKm: Vec3,
    offsetPx: { x: number; y: number },
    sizePx: { w: number; h: number },
  ): void;
}

let xrSink: XrLabelSink | undefined;
let layerCount = 0;

export function setXrLabelSink(sink: XrLabelSink | undefined): void {
  xrSink = sink;
}

/** Priorities used by the views. */
export const LabelPriority = { Star: 5, Site: 10, Orbiting: 50, Selected: 100, Tracked: 120 } as const;

/** True if the segment camera → point crosses a sphere centred at the scene origin. */
export function occludedBySphere(cameraKm: Vec3, pointKm: Vec3, radiusKm: number): boolean {
  const d = sub(pointKm, cameraKm);
  const len2 = dot(d, d);
  if (len2 === 0) return false;
  // Closest approach of the segment to the origin.
  const t = Math.max(0, Math.min(1, -dot(cameraKm, d) / len2));
  const c: Vec3 = [cameraKm[0] + d[0] * t, cameraKm[1] + d[1] * t, cameraKm[2] + d[2] * t];
  return dot(c, c) < radiusKm * radiusKm * 0.998 && t < 0.999;
}

/** Same as `occludedBySphere` for a sphere centred at `centreKm` (all positions in one frame). */
export function occludedBySphereAt(cameraKm: Vec3, pointKm: Vec3, centreKm: Vec3, radiusKm: number): boolean {
  return occludedBySphere(sub(cameraKm, centreKm), sub(pointKm, centreKm), radiusKm);
}

/**
 * Something in the scene frame hiding what lies behind it: a sphere, or (a selected object's 3D model) an exact
 * test `hides` in its place.
 */
export interface OccluderSphere {
  readonly centreKm: Vec3;
  readonly radiusKm: number;
  /** `key`: the marker's or label's id, for a hold after it was hidden (see SceneModel.hides). */
  readonly hides?: (cameraKm: Vec3, pointKm: Vec3, key?: string) => boolean;
}

/** True if one of `occluders` hides `pointKm` from the camera (a point inside a sphere is not hidden by it). */
export function occludedByAny(
  cameraKm: Vec3,
  pointKm: Vec3,
  occluders: readonly OccluderSphere[],
  key?: string,
): boolean {
  return occluders.some((o) =>
    o.hides ? o.hides(cameraKm, pointKm, key) : occludedBySphereAt(cameraKm, pointKm, o.centreKm, o.radiusKm),
  );
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export function rectsOverlap(a: Rect, b: Rect, margin = 2): boolean {
  return (
    a.x < b.x + b.w + margin &&
    b.x < a.x + a.w + margin &&
    a.y < b.y + b.h + margin &&
    b.y < a.y + a.h + margin
  );
}

/** Offsets of the label's top-left corner relative to its anchor: right-below, right-above, left-below, left-above. */
export function candidateRects(ax: number, ay: number, w: number, h: number, gap = 9): Rect[] {
  return [
    { x: ax + gap, y: ay + gap * 0.4, w, h },
    { x: ax + gap, y: ay - h - gap * 0.4, w, h },
    { x: ax - w - gap, y: ay + gap * 0.4, w, h },
    { x: ax - w - gap, y: ay - h - gap * 0.4, w, h },
  ];
}

/** Diagonal placements at the end of a leader of `leaderPx`: right-above first, then right-below, left-above, left-below. */
export function leaderRects(ax: number, ay: number, w: number, h: number, leaderPx: number): Rect[] {
  const d = leaderPx * Math.SQRT1_2;
  return [
    { x: ax + d, y: ay - d - h, w, h },
    { x: ax + d, y: ay + d, w, h },
    { x: ax - d - w, y: ay - d - h, w, h },
    { x: ax - d - w, y: ay + d, w, h },
  ];
}

/** The leader runs from just off the anchor to the label's nearest corner (CSS px). */
export function leaderSegment(
  ax: number,
  ay: number,
  rect: Rect,
  gapPx = 3,
): { x: number; y: number; lengthPx: number; angleRad: number } {
  const cx = ax <= rect.x ? rect.x : rect.x + rect.w;
  const cy = ay <= rect.y ? rect.y : rect.y + rect.h;
  const angleRad = Math.atan2(cy - ay, cx - ax);
  const lengthPx = Math.max(0, Math.hypot(cx - ax, cy - ay) - gapPx);
  return { x: ax + Math.cos(angleRad) * gapPx, y: ay + Math.sin(angleRad) * gapPx, lengthPx, angleRad };
}

interface LabelState {
  offset: number;
  shown: boolean;
  freeFrames: number;
}

interface Candidate {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly priority: number;
  readonly order: number;
  /** The anchor relative to the camera (km), for a headset's labels. */
  readonly renderKm: Vec3;
}

/** Frames a hidden label must stay unobstructed before it reappears. */
const SHOW_AFTER_FREE_FRAMES = 10;

export interface LayoutInput {
  readonly id: string;
  readonly anchorX: number;
  readonly anchorY: number;
  readonly w: number;
  readonly h: number;
  readonly priority: number;
  /** Leader length: diagonal placements (see `leaderRects`) instead of the four close ones. */
  readonly leaderPx?: number;
}

export interface LayoutResult {
  readonly id: string;
  readonly rect: Rect | undefined;
}

/**
 * Pure layout step (exported for tests): greedy placement by priority with hysteresis.
 * `states` is mutated to carry offsets and visibility across frames.
 */
export function layoutLabels(
  inputs: readonly LayoutInput[],
  obstacles: readonly (Rect & { readonly priority: number })[],
  states: Map<string, LabelState>,
  widthCss: number,
  heightCss: number,
): LayoutResult[] {
  const sorted = inputs
    .map((input, order) => ({ input, order }))
    .sort((a, b) => b.input.priority - a.input.priority || a.order - b.order);
  const placed: Rect[] = [];
  const results: LayoutResult[] = [];
  for (const { input } of sorted) {
    let state = states.get(input.id);
    if (!state) {
      state = { offset: 0, shown: false, freeFrames: SHOW_AFTER_FREE_FRAMES };
      states.set(input.id, state);
    }
    const rects =
      input.leaderPx !== undefined
        ? leaderRects(input.anchorX, input.anchorY, input.w, input.h, input.leaderPx)
        : candidateRects(input.anchorX, input.anchorY, input.w, input.h);
    const order = [state.offset, ...[0, 1, 2, 3].filter((i) => i !== state.offset)];
    const blockers = obstacles.filter((o) => o.priority > input.priority);
    let chosen: number | undefined;
    for (const i of order) {
      const r = rects[i];
      if (!r) continue;
      const onScreen = r.x >= 0 && r.y >= 0 && r.x + r.w <= widthCss && r.y + r.h <= heightCss;
      if (!onScreen) continue;
      if (placed.some((p) => rectsOverlap(p, r)) || blockers.some((b) => rectsOverlap(b, r, 0))) continue;
      chosen = i;
      break;
    }
    if (chosen === undefined) {
      state.shown = false;
      state.freeFrames = 0;
      results.push({ id: input.id, rect: undefined });
      continue;
    }
    if (!state.shown) {
      state.freeFrames++;
      if (state.freeFrames < SHOW_AFTER_FREE_FRAMES) {
        results.push({ id: input.id, rect: undefined });
        continue;
      }
      state.shown = true;
    }
    state.offset = chosen;
    const rect = rects[chosen];
    if (rect) placed.push(rect);
    results.push({ id: input.id, rect });
  }
  return results;
}

export class LabelLayer {
  readonly element: HTMLElement;
  private readonly labels = new Map<string, HTMLElement>();
  private readonly leaders = new Map<string, { readonly el: HTMLElement; readonly lengthPx: number }>();
  /** Rectangles of the labels shown by the last layout (CSS px), for clicks on a label. */
  private shownRects = new Map<string, Rect>();
  private readonly sizes = new Map<string, { w: number; h: number }>();
  private readonly states = new Map<string, LabelState>();
  private candidates: Candidate[] = [];
  private obstacles: (Rect & { priority: number })[] = [];
  private readonly v = new Vector3();
  /** Distinguishes the labels of several layers for a headset. */
  private readonly uid = ++layerCount;
  /** Besides the central body, spheres hiding the labels behind them (scene frame), set by the view each frame. */
  occluders: readonly OccluderSphere[] = [];

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'label-layer';
    this.element.setAttribute('aria-hidden', 'true');
    // Web fonts change label sizes once loaded.
    void document.fonts?.ready.then(() => this.sizes.clear());
  }

  setItems(items: readonly LabelItem[]): void {
    const keep = new Set(items.map((i) => i.id));
    for (const [id, el] of this.labels) {
      if (!keep.has(id)) {
        el.remove();
        this.leaders.get(id)?.el.remove();
        this.leaders.delete(id);
        this.labels.delete(id);
        this.sizes.delete(id);
        this.states.delete(id);
      }
    }
    for (const item of items) {
      let el = this.labels.get(item.id);
      if (!el) {
        el = document.createElement('span');
        el.dataset['shown'] = 'false';
        this.labels.set(item.id, el);
        this.element.append(el);
      }
      const className = `label ${item.className ?? ''}`;
      if (el.className !== className || el.textContent !== item.text) {
        el.className = className;
        el.textContent = item.text;
        this.sizes.delete(item.id);
      }
      if (item.color) el.style.setProperty('--label-color', item.color);
      else el.style.removeProperty('--label-color');
      const leader = this.leaders.get(item.id);
      if (item.leaderPx === undefined) {
        leader?.el.remove();
        this.leaders.delete(item.id);
      } else if (!leader || leader.lengthPx !== item.leaderPx) {
        const line = leader?.el ?? document.createElement('span');
        line.className = `label-leader ${item.className ?? ''}`;
        line.dataset['shown'] = 'false';
        if (!leader) this.element.prepend(line);
        this.leaders.set(item.id, { el: line, lengthPx: item.leaderPx });
      } else {
        leader.el.className = `label-leader ${item.className ?? ''}`;
      }
      const line = this.leaders.get(item.id)?.el;
      if (line && item.color) line.style.setProperty('--label-color', item.color);
    }
  }

  /** The label shown under a point (CSS px), if any. */
  hit(xCss: number, yCss: number): string | undefined {
    for (const [id, r] of this.shownRects) {
      if (xCss >= r.x && xCss <= r.x + r.w && yCss >= r.y && yCss <= r.y + r.h) return id;
    }
    return undefined;
  }

  /** Starts a frame: forget last frame's candidates and obstacles. */
  begin(): void {
    this.candidates = [];
    this.obstacles = [];
  }

  /** Screen-space obstacle (CSS px) that labels of lower priority must not cover. */
  obstacle(xCss: number, yCss: number, radiusPx: number, priority: number): void {
    this.obstacles.push({
      x: xCss - radiusPx,
      y: yCss - radiusPx,
      w: 2 * radiusPx,
      h: 2 * radiusPx,
      priority,
    });
  }

  /** Projects a scene point to CSS pixels, or undefined when hidden (behind, off-screen, occluded). */
  project(
    renderKm: Vec3,
    sceneKm: Vec3,
    camera: PerspectiveCamera,
    cameraKm: Vec3,
    bodyRadiusKm: number,
    widthCss: number,
    heightCss: number,
    /** The label's id, for the hold after an occluder hid it. */
    key?: string,
  ): { x: number; y: number } | undefined {
    if (occludedBySphere(cameraKm, sceneKm, bodyRadiusKm)) return undefined;
    if (occludedByAny(cameraKm, sceneKm, this.occluders, key)) return undefined;
    this.v.set(renderKm[0], renderKm[1], renderKm[2]).project(camera);
    if (this.v.z > 1 || Math.abs(this.v.x) > 1.05 || Math.abs(this.v.y) > 1.05) return undefined;
    return { x: ((this.v.x + 1) / 2) * widthCss, y: ((1 - this.v.y) / 2) * heightCss };
  }

  /**
   * Registers a label anchor for this frame. `renderKm` is the point relative to the camera, `sceneKm` the
   * point in the scene frame, `cameraKm` the camera in the scene frame; the body is at the scene origin.
   * Undefined positions hide the label.
   */
  place(
    id: string,
    renderKm: Vec3 | undefined,
    sceneKm: Vec3 | undefined,
    camera: PerspectiveCamera,
    cameraKm: Vec3,
    bodyRadiusKm: number,
    widthCss: number,
    heightCss: number,
    priority: number = LabelPriority.Site,
  ): void {
    if (!renderKm || !sceneKm) return;
    const p = this.project(
      renderKm,
      sceneKm,
      camera,
      cameraKm,
      bodyRadiusKm,
      widthCss,
      heightCss,
      `label:${id}`,
    );
    if (p) this.candidates.push({ id, x: p.x, y: p.y, priority, order: this.candidates.length, renderKm });
  }

  /** Resolves collisions and writes positions. Call once per frame after all `place` calls. */
  layout(widthCss: number, heightCss: number): void {
    const inputs: LayoutInput[] = [];
    for (const c of this.candidates) {
      const size = this.measure(c.id);
      const leaderPx = this.leaders.get(c.id)?.lengthPx;
      if (size)
        inputs.push({
          id: c.id,
          anchorX: c.x,
          anchorY: c.y,
          w: size.w,
          h: size.h,
          priority: c.priority,
          ...(leaderPx !== undefined ? { leaderPx } : {}),
        });
    }
    const anchors = new Map(this.candidates.map((c) => [c.id, c]));
    this.shownRects = new Map();
    const results = new Map(
      layoutLabels(inputs, this.obstacles, this.states, widthCss, heightCss).map((r) => [r.id, r.rect]),
    );
    for (const [id, el] of this.labels) {
      const rect = results.get(id);
      const leader = this.leaders.get(id)?.el;
      if (!rect) {
        el.dataset['shown'] = 'false';
        if (leader) leader.dataset['shown'] = 'false';
        // Not a candidate this frame (occluded, off-screen): must earn its way back.
        if (!results.has(id)) {
          const s = this.states.get(id);
          if (s) {
            s.shown = false;
            s.freeFrames = 0;
          }
        }
        continue;
      }
      el.dataset['shown'] = 'true';
      el.style.transform = `translate(${rect.x.toFixed(1)}px, ${rect.y.toFixed(1)}px)`;
      this.shownRects.set(id, rect);
      const anchor = anchors.get(id);
      if (xrSink && anchor) {
        xrSink.add(
          `${this.uid}:${id}`,
          el,
          anchor.renderKm,
          { x: rect.x + rect.w / 2 - anchor.x, y: rect.y + rect.h / 2 - anchor.y },
          { w: rect.w, h: rect.h },
        );
      }
      if (leader && anchor) {
        const seg = leaderSegment(anchor.x, anchor.y, rect);
        leader.dataset['shown'] = 'true';
        leader.style.width = `${seg.lengthPx.toFixed(1)}px`;
        leader.style.transform = `translate(${seg.x.toFixed(1)}px, ${seg.y.toFixed(1)}px) rotate(${seg.angleRad.toFixed(4)}rad)`;
      }
    }
  }

  dispose(): void {
    this.element.remove();
    this.labels.clear();
    this.leaders.clear();
  }

  private measure(id: string): { w: number; h: number } | undefined {
    const cached = this.sizes.get(id);
    if (cached) return cached;
    const el = this.labels.get(id);
    if (!el) return undefined;
    // Labels are always laid out (visibility, not display, hides them), so their size is measurable.
    const size = { w: el.offsetWidth, h: el.offsetHeight };
    if (size.w === 0) return undefined;
    this.sizes.set(id, size);
    return size;
  }
}
