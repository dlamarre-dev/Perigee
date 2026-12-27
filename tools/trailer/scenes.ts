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
  /** At this fraction of the scene, 2.5 s pass off camera: a site's model waits that long on its new terrain. */
  readonly holdAt?: number;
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
/** Slow start, leaving fast. */
export const rushIn = (u: number, k = 3): number => clamp01(u) ** k;

const FILTERS = '.toolbar button[aria-controls="side-panel"]';

export const SCENES: readonly Scene[] = [
  {
    // The ISS in full sunlight over the Earth, drifting closer: the site's name.
    id: 'iss',
    durationS: 3,
    query: 'view=earth&sel=25544&follow=1',
    time: '2026-12-26T16:52:00Z',
    noLines: true,
    pose: ({ u, tall }) => ({
      frame: 'local',
      az: lerp(200, 222, u),
      el: lerp(20, 27, u),
      distKm: lerp(0.24, 0.17, u) * (tall ? 1.7 : 1),
    }),
  },
  {
    // From the ISS back to every active satellite, in one move.
    id: 'swarm',
    durationS: 3,
    query: 'view=earth&sel=25544&follow=1',
    time: '2026-12-26T16:52:03Z',
    rate: 60,
    noLines: true,
    pose: ({ u, tall }) => ({
      frame: 'local',
      az: lerp(222, 262, smooth(u)),
      el: lerp(27, 62, smooth(u * 1.1)),
      distKm: glerp(0.17, 27000, smooth(u * 1.1 + 0.03)) * (tall ? 1.7 : 1),
    }),
    rehearse: [0, 0.3, 0.6, 1],
  },
  {
    // The interface: time from x1 to x10,000.
    id: 'speed',
    durationS: 3,
    query: 'view=earth',
    time: '2026-12-26T16:52:00Z',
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
    // Down to Apollo 17's landing site and the path of its rover, in the morning light.
    id: 'apollo',
    durationS: 3,
    query: 'view=moon&sel=site:apollo-17&follow=1&rate=0',
    time: '2026-11-23T21:15:00Z',
    settle: 3,
    pose: ({ u, tall }) => ({
      frame: 'local',
      az: lerp(150, 245, smooth(u)),
      el: lerp(82, 17, smooth(u * 1.1)),
      distKm: glerp(6500, 7, settleOut(u, 2.4)) * (tall ? 1.25 : 1),
    }),
    rehearse: [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1],
  },
  {
    // Mars, then Curiosity on its terrain in Gale crater.
    id: 'rover',
    durationS: 3,
    query: 'view=mars&sel=site:curiosity-current&follow=1&rate=0',
    holdAt: 0.45,
    time: '2026-10-17T16:30:00Z',
    settle: 3,
    pose: ({ u, tall }) => ({
      frame: 'local',
      az: lerp(60, 158, smooth(u)),
      el: lerp(82, 9, settleOut(u, 1.7)),
      distKm: glerp(6000, 0.0072, settleOut(u, 2)) * (tall ? 1.5 : 1),
    }),
    rehearse: [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1],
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
    // Voyager 1 with its panel, then the way back to the planets.
    id: 'voyager',
    durationS: 3.75,
    query: 'view=solar&sel=voyager-1&follow=1',
    time: '2026-12-26T17:00:00Z',
    ui: true,
    prepare: [FILTERS],
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: lerp(38, 168, smooth(clamp01((u - 0.1) / 0.85))),
      el: lerp(10, 24, u),
      distKm:
        glerp(lerp(0.024, 0.019, clamp01(u / 0.4)), 1.9e10, rushIn(clamp01((u - 0.38) / 0.62), 1.6)) *
        (tall ? 1.5 : 1),
    }),
    rehearse: [0, 0.3, 0.6, 0.8, 1],
  },
  {
    id: 'comet',
    durationS: 2.25,
    query: 'view=solar&comets=1&sel=comet:encke&follow=1',
    time: '2027-02-08T00:00:00Z',
    rate: 10000,
    noLines: true,
    noMarkers: true,
    noWarp: true,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: tall ? lerp(158, 170, u) : lerp(128, 146, u),
      el: lerp(20, 26, u),
      distKm: glerp(3.2e7, 1.7e7, u) * (tall ? 1.3 : 1),
    }),
  },
  {
    id: 'asteroid',
    durationS: 1.5,
    query: 'view=solar&asteroids=1&sel=asteroid:101955-bennu&follow=1',
    time: '2026-12-26T17:00:00Z',
    rate: 1000,
    noLines: true,
    noMarkers: true,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: lerp(70, 50, u),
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
    css: 'dialog.star-map p, dialog.star-map a { visibility: hidden; } dialog.star-map canvas { filter: brightness(3.2); }',
    wheel: -700,
    drag: { from: [0.4, 0.5], to: [0.53, 0.52] },
  },
  {
    // The browser extension: three objects followed beside any page.
    id: 'extension',
    durationS: 3,
    query: '25544,voyager-1,mro',
    time: '2026-12-26T16:52:00Z',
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
    // Virtual reality: the Earth on the table, the menus and the controllers.
    id: 'vr',
    durationS: 3,
    query: 'view=earth',
    time: '2026-12-26T16:52:00Z',
    rate: 100,
    ui: true,
    pose: ({ u }) => ({ frame: 'geo', az: lerp(-85, -55, u), el: 18, distKm: 14000 }),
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
    // Mixed reality on a phone: Saturn in the room.
    id: 'mixed',
    durationS: 3,
    query: 'view=solar&sel=saturn&follow=1',
    time: '2026-10-17T20:30:00Z',
    ui: true,
    stage: 'phone',
    noLines: true,
    noMarkers: true,
    css: 'html, body, #app { background: transparent !important; } .side-panel { display: none !important; }',
    pose: ({ u }) => ({ frame: 'sun', az: lerp(64, 50, u), el: 2, distKm: 420000 }),
    xr: ({ u }) => ({
      head: {
        p: [lerp(0.3, 0.1, smooth(u)), 1.6, 0.25],
        yaw: lerp(0.44, 0.04, smooth(u * 1.15)),
        pitch: lerp(-0.06, -0.02, u),
      },
    }),
  },
  {
    // The end card's background: the Earth's night side, dawn at the limb.
    id: 'end',
    durationS: 6,
    query: 'view=earth',
    time: '2026-12-26T16:52:00Z',
    rate: 60,
    pose: ({ u, tall }) => ({
      frame: 'sun',
      az: lerp(150, 158, u),
      el: lerp(12, 15, u),
      distKm: lerp(19000, 21500, u) * (tall ? 1.75 : 1),
    }),
  },
];
