/**
 * Daytime sky seen from low over a body with an atmosphere (Mars): a sphere at infinity drawn right after the
 * starfield, without depth test or write, so the ground, the bodies and the Sun still draw over it. Its opacity
 * grows as the camera comes down through the atmosphere (scale height) and with the Sun's elevation, so the
 * stars fade out by day and come back at night or from orbit.
 *
 * Mars's sky is butterscotch by day (fine dust absorbing blue), paler and brighter towards the horizon, with a
 * blue-white halo around the Sun (the dust scatters blue forward), most visible at sunrise and sunset.
 * Illustrative colours, close to the Mastcam and Navcam views.
 */
import {
  BackSide,
  CustomBlending,
  Mesh,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  SphereGeometry,
  SrcAlphaFactor,
  Vector3,
} from 'three';
import { dot, type Vec3 } from '../astro/vec3';

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    // Direction only: pinned to the far plane like the starfield.
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = clip.xyww;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uUp;
  uniform vec3 uSun;
  uniform float uDensity;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uHalo;
  varying vec3 vDir;
  void main() {
    vec3 dir = normalize(vDir);
    float sunAlt = dot(uUp, uSun);
    float viewAlt = dot(uUp, dir);
    // Long dusty twilight: the sky stays lit until the Sun is well below the horizon.
    float day = smoothstep(-0.25, 0.12, sunAlt);
    float h = clamp(viewAlt, 0.0, 1.0);
    vec3 sky = mix(uHorizon, uZenith, pow(h, 0.6));
    // Brighter and redder away from the Sun at low Sun; blue-white halo towards it.
    float toward = max(dot(dir, uSun), 0.0);
    float low = 1.0 - smoothstep(0.0, 0.5, sunAlt);
    sky += uHalo * (pow(toward, 12.0) * (0.25 + 0.75 * low) + pow(toward, 200.0) * 0.6);
    sky *= mix(0.25, 1.0, day);
    gl_FragColor = vec4(sky, uDensity * day);
    #include <colorspace_fragment>
  }
`;

export interface AtmosphereSkyColours {
  /** Linear RGB. */
  readonly zenith: readonly [number, number, number];
  readonly horizon: readonly [number, number, number];
  readonly halo: readonly [number, number, number];
}

/** Mars by day (linear RGB). */
export const MARS_SKY: AtmosphereSkyColours = {
  zenith: [0.28, 0.14, 0.07],
  horizon: [0.62, 0.36, 0.2],
  halo: [0.35, 0.45, 0.6],
};

export class AtmosphereSky {
  readonly mesh: Mesh<SphereGeometry, ShaderMaterial>;
  private densityValue = 0;

  constructor(colours: AtmosphereSkyColours) {
    const material = new ShaderMaterial({
      uniforms: {
        uUp: { value: new Vector3(0, 0, 1) },
        uSun: { value: new Vector3(1, 0, 0) },
        uDensity: { value: 0 },
        uZenith: { value: new Vector3(...colours.zenith) },
        uHorizon: { value: new Vector3(...colours.horizon) },
        uHalo: { value: new Vector3(...colours.halo) },
      },
      vertexShader,
      fragmentShader,
      side: BackSide,
      depthTest: false,
      depthWrite: false,
      // Opaque pass (drawn right after the stars, before the bodies), blended over the stars.
      blending: CustomBlending,
      blendSrc: SrcAlphaFactor,
      blendDst: OneMinusSrcAlphaFactor,
    });
    this.mesh = new Mesh(new SphereGeometry(1, 48, 24), material);
    this.mesh.name = 'atmosphere-sky';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1;
    this.mesh.visible = false;
  }

  /** How thick the sky is (0 from orbit or at night, 1 on the ground by day): also dims the Sun's glare. */
  get density(): number {
    return this.densityValue;
  }

  /**
   * `upScene`: local vertical at the camera; `sunScene`: direction of the Sun (scene frame, unit);
   * `density`: 0–1 from the camera's altitude in the atmosphere.
   */
  update(upScene: Vec3, sunScene: Vec3, density: number): void {
    const u = this.mesh.material.uniforms;
    (u['uUp']?.value as Vector3).set(...upScene);
    (u['uSun']?.value as Vector3).set(...sunScene);
    const day = smoothstep(-0.25, 0.12, dot(upScene, sunScene));
    (u['uDensity'] as { value: number }).value = density;
    this.densityValue = density * day;
    this.mesh.visible = this.densityValue > 0.002;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

/** Sky opacity at an altitude (km) for a scale height: full below one scale height, gone by about six. */
export function skyDensity(altitudeKm: number, scaleHeightKm: number): number {
  const opticalDepth = 2.5 * Math.exp(-Math.max(0, altitudeKm) / scaleHeightKm);
  return Math.min(1, opticalDepth) * smoothstep(0, 1, opticalDepth / 0.1);
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
