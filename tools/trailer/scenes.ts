/**
 * The trailer's scenes: what each one opens, how the camera moves and when the interface shows. 80 BPM: a beat is
 * 0.75 s, a bar 3 s; scenes start on the beat (src: music.ts uses the same table).
 */
import type { Pose } from './director';

export type Lang = 'en' | 'fr';
export type Format = 'landscape' | 'portrait';
export interface Take {
  readonly lang: Lang;
  readonly format: Format;
  /** Progress of the scene, 0–1, and seconds since its start. */
  readonly u: number;
  readonly s: number;
  readonly tall: boolean;
}
/** The clock's rate picked in the time bar at `at` seconds. */
export interface RateChange {
  readonly at: number;
  readonly rate: number;
}
export interface Held {
  readonly p: readonly [number, number, number];
  readonly yaw: number;
  readonly pitch: number;
  /** Vertical field of view (rad), for the head. */
  readonly fovy?: number;
}
export interface Scene {
  readonly id: string;
  readonly durationS: number;
  readonly query: string;
  /** Simulation time at the first frame, and rate (× real time) as a function of the seconds elapsed. */
  readonly time: string;
  readonly rate?: number;
  /** Shows the app's interface (then one take per language). */
  readonly ui?: boolean;
  /** Extra CSS while shooting. */
  readonly css?: string;
  /** Clicks done before the recording. */
  readonly prepare?: readonly string[];
  readonly rates?: readonly RateChange[];
  /** Orbits and trajectories left out of the picture. */
  readonly noLines?: boolean;
  /** The markers too (with `noLines`). */
  readonly noMarkers?: boolean;
  /** Every frame a cut for the app: no warp streaks although the camera moves faster than light. */
  readonly noWarp?: boolean;
  /** Mouse drag inside the page, in fractions of the window. */
  readonly drag?: { readonly from: readonly [number, number]; readonly to: readonly [number, number] };
  /** Wheel turned over the middle of the window before the recording. */
  readonly wheel?: number;
  /** A page around the site (stage.ts): a browser window with the extension, or a phone in a room. */
  readonly stage?: 'window' | 'phone';
  /** Button of the extension's panel pressed before the recording. */
  readonly stageClick?: string;
  /** A WebXR session: position (m) and heading (rad) of the head, then of the controllers. */
  readonly xr?: (t: Take) => { readonly head: Held; readonly left?: Held; readonly right?: Held };
  readonly pose?: (t: Take) => Pose;
  /** Extra redraws per frame at the same instant, for terrain tiles and textures to refine. */
  readonly settle?: number;
  /** The app's labels stay although its interface does not show (one take per language too). */
  readonly labels?: boolean;
  /** Leaves out Pluto, far behind but named beside the subject. */
  readonly noPluto?: boolean;
  /** Recording waits for the model's full-quality variant (the ISS). */
  readonly highModel?: boolean;
  /** Poses (progress) visited before the recording, so everything they need is loaded. */
  readonly rehearse?: readonly number[];
}

export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;
/** Geometric interpolation, for distances. */
export const glerp = (a: number, b: number, u: number): number => a * (b / a) ** u;
export const clamp01 = (u: number): number => Math.min(1, Math.max(0, u));
export const smooth = (u: number): number => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
/** Fast at first, settling long. */
export const settleOut = (u: number, k = 3): number => 1 - (1 - clamp01(u)) ** k;
/** Leaves gently, rushes, settles long: a dive from orbit. */
export const dive = (u: number): number => 1 - (1 - clamp01(u) ** 1.7) ** 2.6;
/** Quickly out to where the warp sets in, then on at a pace that keeps it streaming to the last frame. */
export const warpOut = (u: number): number => 0.6 * dive(u * 2.3) + 0.4 * clamp01(u) ** 1.2;

const FILTERS = '.toolbar button[aria-controls="side-panel"]';

export const SCENES: readonly Scene[] = [
  {
    // The ISS over Colombia, the Caribbean ahead, then back to every active satellite in one move.
    id: 'iss',
    durationS: 6,
    query: 'view=earth&sel=25544&follow=1&ls=0',
    time: '2026-12-27T14:30:55Z',
    noLines: true,
    highModel: true,
    pose: ({ s, tall }) => {
      const out = smooth((s - 2.1) / 3.9);
      return {
        frame: 'local',
        az: lerp(168, 186, s / 6) + 14 * out,
        el: lerp(24, 29, s / 6) + 33 * out,
        distKm: glerp(lerp(0.22, 0.17, clamp01(s / 3)), 21000, out) * (tall ? 1.7 : 1),
      };
    },
    rehearse: [0, 0.4, 0.55, 0.7, 1, 0],
  },
  {
    // The interface: time from x1 to x10,000.
    id: 'speed',
    durationS: 3,
    query: 'view=earth&ls=0',
    time: '2026-12-27T15:10:00Z',
    ui: true,
    prepare: [FILTERS],
    rates: [
      { at: 0.35, rate: 100 },
      { at: 1.1, rate: 1000 },
      { at: 1.85, rate: 10000 },
    ],
    pose: ({ u, tall }) => ({
      frame: 'geo',
      az: lerp(-78, -58, u),
      el: 24,
      distKm: lerp(25000, 22500, u) * (tall ? 1.75 : 1),
    }),
  },
  {
    // The whole Moon, then down to Apollo 17's landing site and the path of its rover, in the morning light.
    id: 'apollo',
    durationS: 4.5,
    query: 'view=moon&sel=site:apollo-17&follow=1&rate=0',
    time: '2026-12-16T18:00:00Z',
    settle: 4,
    pose: ({ s, tall }) => {
      const u = dive((s - 1) / 3.5);
      return {
        frame: 'local',
        az: lerp(150, 245, smooth((s - 0.8) / 3.7)),
        el: lerp(82, 17, smooth((s - 0.9) / 3.3)),
        distKm: glerp(4100 - 100 * s, 7, u) * (tall ? lerp(1.6, 1.25, u) : 1),
      };
    },
    rehearse: [0, 0.3, 0.4, 0.5, 0.6, 0.7, 0.85, 1],
  },
  {
    // The whole of Mars, then Curiosity on its terrain in Gale crater, and a turn around it.
    id: 'rover',
    durationS: 7.5,
    query: 'view=mars&sel=site:curiosity-current&follow=1&rate=0',
    time: '2026-12-26T14:00:00Z',
    settle: 4,
    pose: ({ s, tall }) => {
      const u = dive((s - 1) / 3.9);
      // The turn, to the left, sets in as the dive settles.
      const t = Math.max(0, s - 4.3);
      const turn = 30 * (t < 1 ? t * t * 0.5 : t - 0.5);
      return {
        frame: 'local',
        az: lerp(60, 158, smooth((s - 0.8) / 3.9)) + turn,
        el: lerp(82, 9, settleOut((s - 0.9) / 3.9, 1.7)),
        distKm: glerp(7400 - 150 * Math.min(s, 5), 0.0072, u) * (tall ? lerp(1.7, 1.5, u) : 1),
      };
    },
    rehearse: [0, 0.18, 0.24, 0.3, 0.36, 0.42, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  },
  {
    id: 'saturn',
    durationS: 2.25,
    query: 'view=solar&sel=saturn&follow=1',
    time: '2026-10-17T20:30:00Z',
    noLines: true,
    noMarkers: true,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: lerp(84, 62, u),
      el: lerp(-4, 2, u),
      distKm: lerp(265000, 310000, u) * (tall ? 2.1 : 1),
    }),
  },
  {
    // Io in front of Jupiter.
    id: 'jupiter',
    durationS: 2.25,
    query: 'view=solar&sel=moon:io&follow=1&hide=juno',
    time: '2026-10-18T00:45:00Z',
    rate: 100,
    noLines: true,
    noMarkers: true,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: tall ? lerp(-10, -1, u) : lerp(-23, -14, u),
      el: lerp(6, 4, u),
      distKm: lerp(11500, 8800, u) * (tall ? 2.1 : 1),
    }),
  },
  {
    // BepiColombo's two orbiters around Mercury, hours in seconds.
    id: 'mercury',
    durationS: 3,
    query: 'view=solar&sel=mercury&follow=1&hide=voyager-2',
    noPluto: true,
    time: '2026-12-26T18:00:00Z',
    rate: 10000,
    labels: true,
    noWarp: true,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: lerp(62, 40, u),
      el: lerp(30, 22, u),
      distKm: lerp(27000, 22000, u) * (tall ? 2.25 : 1),
    }),
  },
  {
    // Voyager 1 with its panel, then the way back to the planets, streaked by the warp.
    id: 'voyager',
    durationS: 6,
    query: 'view=solar&sel=voyager-1&follow=1',
    time: '2026-12-26T17:00:00Z',
    ui: true,
    prepare: [FILTERS],
    // Portrait: a lower sheet, the probe in sight above it.
    css: '@media (max-width: 640px) { .side-panel.info { max-height: 27dvh !important; } .side-panel.info .model-canvas { height: 104px !important; } }',
    pose: ({ s, tall }) => ({
      frame: 'sun',
      az: lerp(38, 168, smooth((s - 0.4) / 5.4)),
      el: lerp(10, 24, s / 6),
      distKm:
        glerp(lerp(0.024, 0.019, clamp01(s / 1.5)), 1.9e10, warpOut((s - 1.25) / 4.75)) * (tall ? 1.5 : 1),
    }),
    rehearse: [0, 0.3, 0.6, 0.8, 1],
  },
  {
    // Comet Encke among the planets, a day before its perihelion.
    id: 'comet',
    durationS: 3,
    query: 'view=solar&comets=1&sel=comet:encke&follow=1',
    time: '2027-02-08T00:00:00Z',
    rate: 10000,
    labels: true,
    noWarp: true,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: tall ? lerp(150, 170, u) : lerp(118, 146, u),
      el: lerp(48, 27, smooth(u)),
      distKm: glerp(4.6e8, 2.6e7, smooth(u * 0.95)) * (tall ? 1.4 : 1),
    }),
  },
  {
    id: 'asteroid',
    durationS: 3,
    query: 'view=solar&asteroids=1&sel=asteroid:101955-bennu&follow=1',
    time: '2026-12-26T17:00:00Z',
    rate: 1000,
    noLines: true,
    noMarkers: true,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: lerp(70, 34, u),
      el: 12,
      distKm: lerp(1.2, 0.95, u) * (tall ? 1.7 : 1),
    }),
  },
  {
    // The 3D map of the nearby and bright stars.
    id: 'stars',
    durationS: 3,
    query: 'view=solar&sel=star:sirius&map=1&pick=star:vega&embed=1',
    time: '2026-12-26T17:00:00Z',
    ui: true,
    // The map alone, edge to edge: no title, frame, gizmo or text.
    css: 'dialog.star-map { border: 0 !important; clip-path: none !important; box-shadow: none !important; } dialog.star-map::before, dialog.star-map::after { display: none !important; } .star-map .star-map-stage { position: fixed; inset: 0; height: auto !important; border: 0; z-index: 9; } .star-map .view-gizmo { display: none; } dialog.star-map canvas { filter: brightness(3.2); }',
    wheel: -700,
    drag: { from: [0.4, 0.5], to: [0.53, 0.52] },
  },
  {
    // The browser extension: three objects followed beside any page.
    id: 'extension',
    durationS: 3,
    query: '25544,voyager-1,mro',
    time: '2026-12-27T14:30:55Z',
    highModel: true,
    ui: true,
    /** The first slot followed: the ISS in the panel's own view. */
    stageClick: '.slot .follow',
    pose: ({ u }) => ({
      frame: 'local',
      az: lerp(195, 240, u),
      el: lerp(18, 26, u),
      distKm: lerp(0.26, 0.2, u),
    }),
    stage: 'window',
  },
  {
    // Virtual reality: Juno within reach, Jupiter behind it, near its closest approach.
    id: 'vr',
    durationS: 3.75,
    query: 'view=solar&sel=juno&follow=1',
    time: '2027-06-30T06:51:00Z',
    ui: true,
    prepare: [FILTERS],
    noLines: true,
    noMarkers: true,
    pose: ({ u }) => ({ frame: 'jupiter', az: lerp(16, -4, u), el: 7, distKm: 0.034 }),
    xr: ({ u, s, tall }) => ({
      head: {
        p: [lerp(-0.12, 0.12, u), 1.6, 0.25],
        yaw: lerp(-0.12, 0.1, smooth(u)),
        pitch: 0.02,
        fovy: tall ? 1.35 : 1.12,
      },
      left: { p: [-0.3, 1.27 + 0.01 * Math.sin(s * 2), -0.32], yaw: -0.25, pitch: 0.35 },
      right: {
        p: [0.3, 1.27 + 0.01 * Math.sin(s * 2.3 + 1), -0.32],
        yaw: lerp(0.1, 0.35, smooth(u)),
        pitch: 0.4,
      },
    }),
  },
  {
    // Mixed reality on a phone: Neptune in the living room.
    id: 'mixed',
    durationS: 3.75,
    query: 'view=solar&sel=neptune&follow=1',
    time: '2026-12-26T17:00:00Z',
    ui: true,
    stage: 'phone',
    noLines: true,
    noMarkers: true,
    // The page keeps clear of the screen's round corners, as a phone's safe area does.
    css: 'html, body, #app { background: transparent !important; } .side-panel { display: none !important; } .toolbar { margin-top: 18px !important; } .time-control { margin-bottom: 18px !important; } .panel { backdrop-filter: none !important; }',
    pose: ({ u }) => ({ frame: 'sun', az: lerp(52, 38, u), el: 4, distKm: 125000 }),
    xr: ({ u }) => ({
      head: {
        p: [lerp(0.3, 0.1, smooth(u)), 1.6, 0.25],
        yaw: lerp(0.27, 0.0, smooth(u * 1.15)),
        pitch: lerp(-0.06, -0.02, u),
      },
    }),
  },
  {
    // The end card's background: the Earth's night side, dawn at the limb.
    id: 'end',
    durationS: 6,
    query: 'view=earth&ls=0',
    time: '2026-12-27T16:52:00Z',
    rate: 60,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: lerp(150, 158, u),
      el: lerp(12, 15, u),
      distKm: lerp(19000, 21500, u) * (tall ? 1.75 : 1),
    }),
  },
];

/** Scenes with words on screen are filmed once per language. */
export const perLang = (scene: Scene): boolean => scene.ui === true || scene.labels === true;
