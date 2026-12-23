/**
 * Light adaptation (immersive effect `lightAdaptation`): the camera's sensitivity follows the light, like an eye
 * or an auto-exposing camera. In a body's shadow (the Sun's disc hidden by the bodies, a terrain's relief or the
 * selected model: the visible share `SunGlare` measures) it brightens over ADAPT_S, so the night side, the ground
 * and the models show by starlight and the stars shine a quarter brighter; back in the Sun it is dazzled, a white
 * veil fading as it readjusts over the same time.
 *
 * One level (0 adapted to sunlight, 1 to the dark) moves towards its target at a constant pace, so a transition
 * can turn back at any point and resumes from where it stands. The shaders read the shared uniforms below (the
 * body and terrain shaders' starlight, the sky's star gain, the veil of `createDazzleVeil`, added once by the
 * shell and drawn after everything); 3D models get the starlight through `starlightAmbient`.
 */
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial } from 'three';
import { effectUniform } from './effects';

/** Duration of a full transition (s). */
export const ADAPT_S = 0.5;
/** Extra brightness of the stars when adapted to the dark. */
export const STAR_GAIN = 0.25;
/** Strength of the dazzle veil at its peak (1: a white screen; halved after a review, 2026-11-24). */
export const DAZZLE = 0.5;
/** Below this share of the Sun's disc in sight the camera adapts to the dark, fully at none. */
const DARK_BELOW = 0.15;

/** Starlight on the dark side (0–1, scaled by each shader). */
export const STARLIGHT_UNIFORM = { value: 0 };
/** Multiplier of the stars' brightness (1 in daylight, 1 + STAR_GAIN adapted to the dark). */
export const STAR_GAIN_UNIFORM = { value: 1 };
/** White veil of a camera adapted to the dark that meets the Sun again (0–1). */
export const DAZZLE_UNIFORM = { value: 0 };

/**
 * 1 in mixed reality, where the visitor's room is the background: no dazzle veil nor full-view glare, which made the
 * room flash each time the Sun came out from behind an object. The starlight on the dark sides stays.
 */
export const PASSTHROUGH_UNIFORM = { value: 0 };

export function setPassthrough(on: boolean): void {
  PASSTHROUGH_UNIFORM.value = on ? 1 : 0;
}

/** The level the camera tends to for this share of the Sun's disc in sight (1: dark). */
export function adaptationTarget(sunVisible: number): number {
  const t = Math.min(1, Math.max(0, sunVisible / DARK_BELOW));
  return 1 - t * t * (3 - 2 * t);
}

/** One step of the level towards its target, at a full transition per ADAPT_S. */
export function stepAdaptation(level: number, sunVisible: number, dtS: number): number {
  const target = adaptationTarget(sunVisible);
  const step = Math.max(0, dtS) / ADAPT_S;
  return level < target ? Math.min(target, level + step) : Math.max(target, level - step);
}

/** What the shaders draw for a level: starlight, star gain and the dazzle veil (only while the Sun is in sight). */
export function adaptationOutputs(
  level: number,
  sunVisible: number,
  strength: number,
  passthrough = 0,
): { starlight: number; starGain: number; dazzle: number } {
  const e = level * level * (3 - 2 * level) * strength;
  return {
    starlight: e,
    starGain: 1 + STAR_GAIN * e,
    dazzle: DAZZLE * e * Math.min(1, sunVisible) * (1 - passthrough),
  };
}

const veils: Mesh[] = [];
let level = 0;
let first = true;
let lastMs: number | undefined;
const strength = effectUniform('lightAdaptation');

/** Called once per frame by the view's glare pass with the share of the Sun's disc in sight. */
export function updateLightAdaptation(sunVisible: number, nowMs = performance.now()): void {
  const dtS = lastMs === undefined ? 0 : Math.min(0.1, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  // The page opens adapted to what it shows, without a transition.
  level = first ? adaptationTarget(sunVisible) : stepAdaptation(level, sunVisible, dtS);
  first = false;
  const out = adaptationOutputs(level, sunVisible, strength.value, PASSTHROUGH_UNIFORM.value);
  STARLIGHT_UNIFORM.value = out.starlight;
  STAR_GAIN_UNIFORM.value = out.starGain;
  DAZZLE_UNIFORM.value = out.dazzle;
  for (const veil of veils) veil.visible = out.dazzle > 0;
}

/** Share of the surface's daylight colour the dark side gets by starlight, fully adapted. */
export const STARLIGHT_SHARE = 0.12;

/** Ambient light added to a 3D model by starlight (three.js intensity). */
export function starlightAmbient(): number {
  return 0.35 * STARLIGHT_UNIFORM.value;
}

/** The dazzle veil: one full-screen additive pass drawn after everything else (the shell adds it to the scene). */
export function createDazzleVeil(): Mesh<BufferGeometry, ShaderMaterial> {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mesh = new Mesh(
    geometry,
    new ShaderMaterial({
      uniforms: { uDazzle: DAZZLE_UNIFORM },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = position.xy * 0.5 + 0.5;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uDazzle;
        varying vec2 vUv;
        void main() {
          // Washed-out white, a little stronger in the middle of the view.
          vec2 c = vUv - 0.5;
          float w = 0.8 + 0.2 * exp(-dot(c, c) * 4.0);
          gl_FragColor = vec4(vec3(1.0, 0.97, 0.92) * uDazzle * w, 1.0);
        }
      `,
      blending: AdditiveBlending,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  mesh.name = 'dazzle-veil';
  mesh.frustumCulled = false;
  mesh.renderOrder = 1e9 + 3;
  // Drawn only while dazzled (an idle full-screen pass costs on phones).
  mesh.visible = DAZZLE_UNIFORM.value > 0;
  veils.push(mesh);
  return mesh;
}
