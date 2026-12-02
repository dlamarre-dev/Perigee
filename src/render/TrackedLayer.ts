/**
 * Tracked objects (src/app/tracked.ts): up to three objects of any kind, each drawn in the current view with its
 * own colour, as a marker and a label above the others. Owned by the shell, so the list survives view switches.
 *
 * Positions: the view's own when it draws the object (`View.trackedScenePosition`: a probe in the solar view, an
 * orbiter or a site in the Moon and Mars views); otherwise the headless engine's (src/engine `state`, relative to
 * the view's central body, EQJ), sampled every 30 s to 1 day of simulated time depending on the time rate and the
 * distance, and interpolated (cubic Hermite on position and velocity), then turned into the scene frame by the view
 * (`View.sceneFromEqj`). An Earth satellite in the solar view sits on the Earth; its label stands off on a leader.
 */
import type { Object3D, PerspectiveCamera } from 'three';
import { hermite } from '../astro/hermite';
import { length, sub, type Vec3 } from '../astro/vec3';
import { shortLabel, type TrackedObject } from '../app/tracked';
import type { CameraObstacle } from '../camera/orbitMath';
import type { Engine } from '../engine';
import { LabelLayer, LabelPriority, occludedBySphereAt } from './Labels';
import { MarkerPoints } from './MarkerPoints';

/** What the current view provides to place tracked objects. */
export interface TrackedViewAdapter {
  /** Engine id of the view's central body ("earth", "moon:moon", "mars", "sun"). */
  readonly centre: string;
  /** Scene position of an object the view draws itself, by engine id. */
  native(id: string): Vec3 | undefined;
  /** EQJ position relative to the central body (km) → scene frame. */
  fromEqj(eqjKm: Vec3): Vec3;
  /** Spheres hiding the markers and labels behind them (scene frame). */
  readonly obstacles: readonly CameraObstacle[];
}

interface Sample {
  readonly posKm: Vec3;
  readonly velKmS: Vec3;
}

interface Track {
  readonly obj: TrackedObject;
  name: string;
  centre: string;
  /** Samples by simulated time (ms). */
  readonly samples: Map<number, Sample>;
  readonly pending: Set<number>;
  /** Not an object the engine knows: never asked again. */
  unknown: boolean;
  retryAtMs: number;
  /** Distance from the centre at the last sample (km), for the sampling step. */
  rangeKm: number;
  scene: Vec3 | undefined;
}

const MARKER_PX = 13;
/** Apparent radius (CSS px) below which a body hides nothing tracked behind it. */
const MIN_OCCLUDER_PX = 3;
/** Leader of a tracked label (CSS px): it stands off its anchor, where the planet's own label is. */
const LEADER_PX = 18;
const MS_PER_DAY = 86_400_000;
/** Objects within this distance of the central body are sampled more often (low orbits). */
const NEAR_KM = 60_000;

/** Sampling step (ms of simulated time) for a time rate and a distance from the central body. */
export function sampleStepMs(rate: number, rangeKm: number): number {
  const wanted = Math.max(30_000, Math.abs(rate) * 1000);
  return Math.min(wanted, rangeKm < NEAR_KM ? 600_000 : MS_PER_DAY);
}

export class TrackedLayer {
  readonly labels = new LabelLayer();
  private readonly markers = new MarkerPoints(3, MARKER_PX, { depthTest: false });
  private tracks: Track[] = [];
  private generation = 0;

  constructor(
    scene: Object3D,
    private readonly engine: () => Promise<Engine>,
    private readonly lang: () => 'en' | 'fr',
  ) {
    scene.add(this.markers.points);
    for (let i = 0; i < 3; i++) this.markers.hide(i);
    this.markers.commit();
  }

  /** Replaces the list, keeping what is known of the objects still in it. */
  set(list: readonly TrackedObject[]): void {
    const old = new Map(this.tracks.map((t) => [t.obj.id, t]));
    this.tracks = list.slice(0, 3).map((obj) => {
      const kept = old.get(obj.id);
      return kept
        ? { ...kept, obj }
        : {
            obj,
            name: obj.id,
            centre: '',
            samples: new Map(),
            pending: new Set(),
            unknown: false,
            retryAtMs: 0,
            rangeKm: 0,
            scene: undefined,
          };
    });
    this.generation++;
    this.setLabels();
    void this.loadNames();
  }

  get list(): readonly TrackedObject[] {
    return this.tracks.map((t) => t.obj);
  }

  /** Names in the current language (after a language change). */
  async loadNames(): Promise<void> {
    const generation = this.generation;
    const engine = await this.engine().catch(() => undefined);
    if (!engine) return;
    await Promise.all(
      this.tracks.map(async (t) => {
        const d = await engine.describe(t.obj.id, this.lang()).catch(() => undefined);
        if (typeof d?.['name'] === 'string') t.name = d['name'];
      }),
    );
    if (generation === this.generation) this.setLabels();
  }

  private setLabels(): void {
    this.labels.setItems(
      this.tracks.map((t) => ({
        id: t.obj.id,
        text: shortLabel(t.name),
        className: 'label-tracked',
        leaderPx: LEADER_PX,
        color: t.obj.color,
      })),
    );
  }

  /** Scene positions of the objects placed this frame (for "fit all"). */
  positions(): Vec3[] {
    return this.tracks.flatMap((t) => (t.scene ? [t.scene] : []));
  }

  /** Per frame, before the camera moves (the camera may frame these positions). */
  update(nowMs: number, rate: number, view: TrackedViewAdapter | undefined): void {
    for (const t of this.tracks) {
      t.scene = undefined;
      if (!view) continue;
      const native = view.native(t.obj.id);
      if (native) {
        t.scene = native;
        continue;
      }
      if (t.unknown) continue;
      if (t.centre !== view.centre) {
        t.centre = view.centre;
        t.samples.clear();
        t.pending.clear();
      }
      const stepMs = sampleStepMs(rate, t.rangeKm);
      const k = Math.floor(nowMs / stepMs) * stepMs;
      for (const tMs of [k, k + stepMs, k + 2 * stepMs]) this.request(t, tMs, nowMs);
      const eqj = this.interpolate(t, nowMs, k, stepMs);
      if (eqj) t.scene = view.fromEqj(eqj);
      // Old samples (another step, past times) go.
      if (t.samples.size > 12) {
        for (const key of t.samples.keys()) if (Math.abs(key - nowMs) > 4 * stepMs) t.samples.delete(key);
      }
    }
  }

  private request(t: Track, tMs: number, nowMs: number): void {
    if (t.samples.has(tMs) || t.pending.has(tMs) || Date.now() < t.retryAtMs) return;
    t.pending.add(tMs);
    const centre = t.centre;
    void this.engine()
      .then((e) => e.state(t.obj.id, new Date(tMs), centre))
      .then((s) => {
        if (t.centre !== centre) return;
        if (s.positionKm && s.velocityKmS) {
          t.samples.set(tMs, { posKm: s.positionKm, velKmS: s.velocityKmS });
          t.rangeKm = length(s.positionKm);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'UnknownObjectError') t.unknown = true;
        // A network failure: ask again in 30 s, not every frame.
        else t.retryAtMs = Date.now() + 30_000;
        if (Math.abs(tMs - nowMs) < MS_PER_DAY) console.warn(`Tracked ${t.obj.id}:`, err);
      })
      .finally(() => t.pending.delete(tMs));
  }

  private interpolate(t: Track, nowMs: number, k: number, stepMs: number): Vec3 | undefined {
    const a = t.samples.get(k);
    const b = t.samples.get(k + stepMs);
    if (a && b)
      return hermite(k / MS_PER_DAY, a, (k + stepMs) / MS_PER_DAY, b, nowMs / MS_PER_DAY).posKm as Vec3;
    // While the bracketing samples load: the nearest one, moved along its velocity.
    let best: [number, Sample] | undefined;
    for (const entry of t.samples) {
      if (!best || Math.abs(entry[0] - nowMs) < Math.abs(best[0] - nowMs)) best = entry;
    }
    if (!best || Math.abs(best[0] - nowMs) > 2 * stepMs) return undefined;
    const dtS = (nowMs - best[0]) / 1000;
    const s = best[1];
    return [s.posKm[0] + s.velKmS[0] * dtS, s.posKm[1] + s.velKmS[1] * dtS, s.posKm[2] + s.velKmS[2] * dtS];
  }

  /**
   * After the camera moved: markers relative to the camera (floating origin) and labels. `selectedId`: the view's
   * selection (engine id), which has its own marker, label and 3D model: its tracked marker and label give way.
   */
  place(
    originKm: Vec3,
    camera: PerspectiveCamera,
    widthCss: number,
    heightCss: number,
    obstacles: readonly CameraObstacle[],
    selectedId: string | undefined,
  ): void {
    this.labels.begin();
    const focalPx = heightCss / (2 * Math.tan((camera.fov * Math.PI) / 360));
    // A body hides a tracked object only when it is drawn large enough to see (an orbiter of the Moon, seen from
    // across the solar system, stays in sight) and does not hold it (in the solar view an orbiter of the Earth or
    // Mars may fall inside its body, drawn far larger than to scale).
    const hides = (o: CameraObstacle, p: Vec3): boolean =>
      (o.radiusKm / Math.max(1e-9, length(sub(o.centreKm, originKm)))) * focalPx >= MIN_OCCLUDER_PX &&
      length(sub(p, o.centreKm)) > o.radiusKm &&
      occludedBySphereAt(originKm, p, o.centreKm, o.radiusKm);
    for (let i = 0; i < 3; i++) {
      const t = this.tracks[i];
      const p = t?.scene;
      const hidden = !t || !p || t.obj.id === selectedId || obstacles.some((o) => hides(o, p));
      if (!t || !p || hidden) {
        this.markers.hide(i);
        continue;
      }
      const rel = sub(p, originKm);
      this.markers.setPosition(i, rel[0], rel[1], rel[2]);
      this.markers.setColor(i, t.obj.color);
      this.labels.place(t.obj.id, rel, p, camera, originKm, 0, widthCss, heightCss, LabelPriority.Tracked);
    }
    this.markers.commit();
    this.labels.layout(widthCss, heightCss);
  }

  dispose(): void {
    this.markers.points.removeFromParent();
    this.markers.points.geometry.dispose();
    this.markers.points.material.dispose();
    this.labels.dispose();
  }
}
