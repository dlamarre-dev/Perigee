import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { quatFromAxisAngle, quatMultiply, quatRotate, QUAT_IDENTITY } from '../src/astro/quat';
import { length, sub, type Vec3 } from '../src/astro/vec3';
import { cameraPositionKm, orbitStateLookingFrom, type OrbitState } from '../src/camera/orbitMath';
import { applyViewInset, setProjectionOverride } from '../src/render/viewInset';
import {
  gestureFrame,
  handheldAnchor,
  LIFE_SIZE_KM_PER_M,
  MODEL_DISTANCE_M,
  rigKmPerM,
  rigPose,
  SURFACE_MIN_M,
  trackingDirectionToScene,
  trackingToSceneKm,
  yawOf,
} from '../src/xr/rig';
import { isHandheldSession, likelyHandheld } from '../src/xr/support';

const close = (a: Vec3, b: Vec3, tol: number): void => expect(length(sub(a, b))).toBeLessThan(tol);

describe('WebXR rig', () => {
  const state: OrbitState = orbitStateLookingFrom([0, 0, 0], [1, 0, 0], [0, 0, 1], 25_000);
  const cam = cameraPositionKm(state);

  it('scales the world so the pivot floats a model distance away, down to life size', () => {
    expect(rigKmPerM(MODEL_DISTANCE_M * 1000)).toBeCloseTo(1000);
    expect(rigKmPerM(0.0001)).toBe(LIFE_SIZE_KM_PER_M);
  });

  it('keeps the nearest surface at least SURFACE_MIN_M from the head, the pivot receding instead', () => {
    const radiusKm = 6371;
    // Far out the pivot stays at MODEL_DISTANCE_M.
    expect(rigKmPerM(10 * radiusKm, 9 * radiusKm)).toBeCloseTo((10 * radiusKm) / MODEL_DISTANCE_M);
    for (const distanceKm of [1.02 * radiusKm, 1.5 * radiusKm, 3 * radiusKm]) {
      const gapKm = distanceKm - radiusKm;
      const s = rigKmPerM(distanceKm, gapKm);
      expect(gapKm / s).toBeGreaterThanOrEqual(SURFACE_MIN_M - 1e-9);
      expect(distanceKm / s).toBeGreaterThanOrEqual(MODEL_DISTANCE_M - 1e-9);
    }
    // Never below life size, even on the ground.
    expect(rigKmPerM(0.01, 0.0001)).toBe(LIFE_SIZE_KM_PER_M);
  });

  it('puts the anchor at the orbit camera, its heading along the view axis', () => {
    for (const yawRad of [0, 0.7, -2.5]) {
      const anchor = { positionM: [0.3, 1.55, -0.2] as Vec3, yawRad };
      const pose = rigPose(state, cam, anchor);
      close(trackingToSceneKm(pose, anchor.positionM), cam, 1e-6);
      // Looking along the anchor's heading reaches the pivot at MODEL_DISTANCE_M.
      const heading: Vec3 = [-Math.sin(yawRad), 0, -Math.cos(yawRad)];
      const ahead = trackingToSceneKm(pose, [
        anchor.positionM[0] + heading[0] * MODEL_DISTANCE_M,
        anchor.positionM[1],
        anchor.positionM[2] + heading[2] * MODEL_DISTANCE_M,
      ]);
      close(ahead, state.targetKm, 1e-6);
      close(trackingDirectionToScene(pose, heading), quatRotate(state.orientation, [0, 0, -1]), 1e-12);
    }
  });

  it('maps a metre of head motion to the scale', () => {
    const anchor = { positionM: [0, 1.6, 0] as Vec3, yawRad: 0 };
    const pose = rigPose(state, cam, anchor);
    const moved = trackingToSceneKm(pose, [1, 1.6, 0]);
    expect(length(sub(moved, cam))).toBeCloseTo(pose.kmPerM, 6);
  });

  it('reads the heading of a head orientation', () => {
    expect(yawOf(QUAT_IDENTITY)).toBeCloseTo(0);
    expect(yawOf(quatFromAxisAngle([0, 1, 0], 1.2))).toBeCloseTo(1.2);
    // Looking down does not change the heading.
    const q = quatFromAxisAngle([0, 1, 0], -0.8);
    const down = quatFromAxisAngle([1, 0, 0], -0.6);
    expect(yawOf(quatMultiply(q, down))).toBeCloseTo(-0.8);
  });
});

describe('mixed reality on a phone', () => {
  const state: OrbitState = orbitStateLookingFrom([0, 0, 0], [1, 0, 0], [0, 0, 1], 25_000);
  const cam = cameraPositionKm(state);
  const position: Vec3 = [0.4, 1.3, -0.2];

  it('places the model along the way the phone looks', () => {
    for (const pitch of [0, -0.7, 0.4]) {
      const q = quatMultiply(quatFromAxisAngle([0, 1, 0], 0.9), quatFromAxisAngle([1, 0, 0], pitch));
      const anchor = handheldAnchor(position, q);
      expect(anchor.yawRad).toBeCloseTo(0.9);
      const pose = rigPose(state, cam, anchor);
      const f = quatRotate(q, [0, 0, -MODEL_DISTANCE_M]);
      const ahead: Vec3 = [position[0] + f[0], position[1] + f[1], position[2] + f[2]];
      close(trackingToSceneKm(pose, ahead), [0, 0, 0], 1e-6 * 25_000);
    }
  });

  it('keeps the heading of the top edge when the phone lies flat', () => {
    const q = quatMultiply(quatFromAxisAngle([0, 1, 0], -1.1), quatFromAxisAngle([1, 0, 0], -Math.PI / 2));
    expect(handheldAnchor(position, q).yawRad).toBeCloseTo(-1.1);
  });

  it('turns gestures by where the phone stands around the model', () => {
    const anchor = { positionM: position, yawRad: 0.5 };
    const same = quatFromAxisAngle([0, 1, 0], 0.5);
    close(quatRotate(gestureFrame(anchor, same), [1, 0, 0]), [1, 0, 0], 1e-9);
    // From the other side, the screen's right is the orbit camera's left; up stays up.
    const opposite = quatFromAxisAngle([0, 1, 0], 0.5 + Math.PI);
    close(quatRotate(gestureFrame(anchor, opposite), [1, 0, 0]), [-1, 0, 0], 1e-9);
    close(quatRotate(gestureFrame(anchor, opposite), [0, 1, 0]), [0, 1, 0], 1e-9);
  });

  it('asks phones only for the page overlay', () => {
    expect(likelyHandheld('Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile Safari/537.36')).toBe(
      true,
    );
    for (const ua of [
      'Mozilla/5.0 (X11; Linux x86_64; Quest 3) OculusBrowser/40.0 Chrome/138.0 VR Safari/537.36',
      'Mozilla/5.0 (Linux; Android 14; Quest 3S) OculusBrowser/40.0 Chrome/138.0 Mobile VR Safari/537.36',
      'Mozilla/5.0 (Linux; Android 12; Pico 4) PicoBrowser/3.3 Chrome/105.0 VR Safari/537.36 OculusBrowser/7.0',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0 Safari/537.36',
    ])
      expect(likelyHandheld(ua)).toBe(false);
    expect(isHandheldSession({ domOverlayState: { type: 'screen' } })).toBe(true);
    expect(isHandheldSession({ domOverlayState: { type: 'floating' } })).toBe(false);
    expect(isHandheldSession({})).toBe(false);
  });

  it("picks through the device's own projection", () => {
    const camera = new PerspectiveCamera(45, 1, 1, 1000);
    const device = new Matrix4().makePerspective(-0.4, 0.5, 0.9, -0.7, 1, 1000);
    setProjectionOverride(camera, device);
    const point = new Vector3(1.2, -2, -10);
    const ndc = point.clone().applyMatrix4(device);
    const [w, h] = [400, 800];
    const x = ((ndc.x + 1) / 2) * w;
    const y = ((1 - ndc.y) / 2) * h;
    applyViewInset(camera, w, h, { x: x - 5, y: y - 5, width: 10, height: 10 });
    const centred = point.clone().applyMatrix4(camera.projectionMatrix);
    expect(centred.x).toBeCloseTo(0, 6);
    expect(centred.y).toBeCloseTo(0, 6);
    applyViewInset(camera, w, h);
    expect(point.clone().applyMatrix4(camera.projectionMatrix).x).toBeCloseTo(ndc.x, 9);
  });
});
