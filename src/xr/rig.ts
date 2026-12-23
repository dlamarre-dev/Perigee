/**
 * Where the headset's tracking space sits in the scene (pure, Float64, no three.js).
 *
 * The orbit camera's state stays the source of truth in a WebXR session: the tracking space is turned by its
 * orientation, scaled in km per metre and placed so that the anchor (the head as it stood at the last recentring)
 * coincides with the orbit camera. The pivot then always floats MODEL_DISTANCE_M in front of the anchor, and
 * zooming scales the world: far away the body is a model in the room, close to a followed spacecraft the scale
 * reaches 1 m = 1 m (the "hybrid" scale: no mode switch).
 */
import { quatFromAxisAngle, quatMultiply, quatRotate, type Quat } from '../astro/quat';
import { add, scale, sub, type Vec3 } from '../astro/vec3';
import type { OrbitState } from '../camera/orbitMath';

/** How far in front of the head the pivot floats (m): within arm's reach, like a model on a table. */
export const MODEL_DISTANCE_M = 1.2;
/** Smallest scale (km per metre): life size. */
export const LIFE_SIZE_KM_PER_M = 0.001;
/**
 * Closest a surface may come to the head (m). Eyes cannot fuse what is much nearer (double vision), and the menus
 * float 0.7 to 1 m away: a globe drawn closer would sit in front of them while they are drawn over it.
 */
export const SURFACE_MIN_M = 1;

/** The head pose kept as the reference: tracking-space position (m) and heading about the vertical (rad). */
export interface XrAnchor {
  readonly positionM: Vec3;
  readonly yawRad: number;
}

export const DEFAULT_ANCHOR: XrAnchor = { positionM: [0, 1.6, 0], yawRad: 0 };

/** The tracking space in the scene: its origin (km), orientation and scale. */
export interface RigPose {
  readonly originKm: Vec3;
  readonly orientation: Quat;
  readonly kmPerM: number;
}

/**
 * Scale of the world for an orbit distance: the pivot at MODEL_DISTANCE_M, unless the nearest surface (`surfaceGapKm`
 * from the camera) would then come closer than SURFACE_MIN_M: near the ground the pivot recedes instead and the
 * surface stays at that distance. Never below life size.
 */
export function rigKmPerM(
  distanceKm: number,
  surfaceGapKm = Infinity,
  minKmPerM = LIFE_SIZE_KM_PER_M,
): number {
  return Math.max(Math.min(distanceKm / MODEL_DISTANCE_M, surfaceGapKm / SURFACE_MIN_M), minKmPerM);
}

/**
 * The rig for an orbit state: the anchor's heading looks along the camera's view axis (−z) and the anchor sits
 * at the camera position. `surfaceGapKm`: height of the camera above the nearest surface (see rigKmPerM).
 */
export function rigPose(
  state: OrbitState,
  cameraKm: Vec3,
  anchor: XrAnchor,
  surfaceGapKm?: number,
  minKmPerM?: number,
): RigPose {
  const kmPerM = rigKmPerM(state.distanceKm, surfaceGapKm, minKmPerM);
  const orientation = quatMultiply(state.orientation, quatFromAxisAngle([0, 1, 0], -anchor.yawRad));
  const originKm = sub(cameraKm, quatRotate(orientation, scale(anchor.positionM, kmPerM)));
  return { originKm, orientation, kmPerM };
}

/** Scene position (km) of a point of the tracking space (m). */
export function trackingToSceneKm(pose: RigPose, pointM: Vec3): Vec3 {
  return add(pose.originKm, quatRotate(pose.orientation, scale(pointM, pose.kmPerM)));
}

/** Scene direction (unit) of a tracking-space direction. */
export function trackingDirectionToScene(pose: RigPose, dir: Vec3): Vec3 {
  return quatRotate(pose.orientation, dir);
}

/** Steepest look, up or down, taken into account when a phone places the model (rad). */
const HANDHELD_MAX_PITCH_RAD = (60 * Math.PI) / 180;

/**
 * Anchor of a phone or tablet: the pivot is placed MODEL_DISTANCE_M along the way it looks, wherever that is (a phone
 * is mostly held tilted down, and its field of view is narrow), so the anchor stands level with that point.
 */
export function handheldAnchor(positionM: Vec3, q: Quat): XrAnchor {
  const f = quatRotate(q, [0, 0, -1]);
  // Looking almost straight down or up, the heading is that of the top edge (or its opposite).
  const up = quatRotate(q, [0, 1, 0]);
  const s = f[1] < 0 ? 1 : -1;
  const yawRad = Math.abs(f[1]) > 0.9 ? Math.atan2(-s * up[0], -s * up[2]) : yawOf(q);
  const pitchRad = Math.max(
    -HANDHELD_MAX_PITCH_RAD,
    Math.min(HANDHELD_MAX_PITCH_RAD, Math.asin(Math.max(-1, Math.min(1, f[1])))),
  );
  const backM = MODEL_DISTANCE_M * (1 - Math.cos(pitchRad));
  return {
    // The heading looks along (−sin yaw, 0, −cos yaw).
    positionM: [
      positionM[0] + Math.sin(yawRad) * backM,
      positionM[1] + MODEL_DISTANCE_M * Math.sin(pitchRad),
      positionM[2] + Math.cos(yawRad) * backM,
    ],
    yawRad,
  };
}

/** The device's orientation in the orbit camera's frame: gestures made on its screen are turned by it. */
export function gestureFrame(anchor: XrAnchor, device: Quat): Quat {
  return quatMultiply(quatFromAxisAngle([0, 1, 0], -anchor.yawRad), device);
}

/** Heading of a tracking-space orientation about the vertical (rad, 0 looking along −z). */
export function yawOf(q: Quat): number {
  const f = quatRotate(q, [0, 0, -1]);
  return Math.atan2(-f[0], -f[2]);
}
