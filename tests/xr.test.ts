import { describe, expect, it } from 'vitest';
import { quatFromAxisAngle, quatMultiply, quatRotate, QUAT_IDENTITY } from '../src/astro/quat';
import { length, sub, type Vec3 } from '../src/astro/vec3';
import { cameraPositionKm, orbitStateLookingFrom, type OrbitState } from '../src/camera/orbitMath';
import {
  LIFE_SIZE_KM_PER_M,
  MODEL_DISTANCE_M,
  rigKmPerM,
  rigPose,
  SURFACE_MIN_M,
  trackingDirectionToScene,
  trackingToSceneKm,
  yawOf,
} from '../src/xr/rig';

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
