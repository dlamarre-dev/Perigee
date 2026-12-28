/* eslint-disable @typescript-eslint/no-non-null-assertion -- sample buffers, indexed inside their bounds */
/**
 * The trailer's music, composed for it and synthesised here sample by sample: no recording, sample or existing tune,
 * so nothing to license. Cinematic and hopeful, in the spirit of the NASA soundtrack the site plays (felt piano, warm
 * pads, a pulse that builds), without borrowing from it. D minor turning to D major on the end card; 80 BPM, so a
 * beat is 0.75 s and every cut of the film falls on one.
 */
import { writeFileSync } from 'node:fs';
import { SCENES } from './scenes';

const SR = 48_000;
const BEAT = 0.75;
const BAR = 3;

/** Deterministic noise, so two renders are identical. */
let seed = 20261226;
const rnd = (): number => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
};
const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

interface Bus {
  readonly l: Float32Array;
  readonly r: Float32Array;
}
const bus = (n: number): Bus => ({ l: new Float32Array(n), r: new Float32Array(n) });

/** Two-pole state-variable low-pass (Chamberlin form, stable up to about SR/6). */
function lowpass(): (x: number, cutoff: number, q?: number) => number {
  let low = 0;
  let band = 0;
  return (x, cutoff, q = 0.8) => {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoff, 7500)) / SR);
    low += f * band;
    band += f * (x - low - q * band);
    return low;
  };
}

export function compose(): Bus {
  const total = SCENES.reduce((t, s) => t + s.durationS, 0);
  const N = Math.ceil(total * SR);
  const dry = bus(N);
  const wet = bus(N);
  /** Ducked by the kick. */
  const pump = bus(N);
  const kicks: number[] = [];

  const add = (b: Bus, i: number, x: number, pan: number, send = 0): void => {
    if (i < 0 || i >= N) return;
    const gl = Math.cos(((pan + 1) * Math.PI) / 4);
    const gr = Math.sin(((pan + 1) * Math.PI) / 4);
    b.l[i]! += x * gl;
    b.r[i]! += x * gr;
    if (send) {
      wet.l[i]! += x * gl * send;
      wet.r[i]! += x * gr * send;
    }
  };

  /** Felt piano: inharmonic partials, high ones dying first, a soft hammer. */
  const piano = (t: number, midi: number, vel: number, pan = 0, len = 4): void => {
    const f = hz(midi);
    const n = Math.floor(len * SR);
    const s0 = Math.floor(t * SR);
    const phase = Array.from({ length: 9 }, () => Math.PI * rnd());
    for (let i = 0; i < n; i++) {
      const s = i / SR;
      let x = 0;
      for (let k = 1; k <= 9; k++) {
        const fk = f * k * Math.sqrt(1 + 0.0004 * k * k);
        if (fk > 9000) break;
        x +=
          (Math.sin(2 * Math.PI * fk * s + phase[k - 1]!) *
            Math.exp(-s * (0.7 + 0.55 * k) * (f / 260) ** 0.35)) /
          k ** 1.75;
      }
      const attack = 1 - Math.exp(-s * 260);
      add(dry, s0 + i, x * attack * vel * 0.3 * Math.min(1, (len - s) * 4), pan, 0.55);
    }
  };

  /** Detuned saws through a slow filter: pads and strings. */
  const strings = (
    t: number,
    len: number,
    midi: number,
    vel: number,
    o: { attack?: number; release?: number; bright?: number; pan?: number; to?: Bus } = {},
  ): void => {
    const { attack = 0.6, release = 0.9, bright = 1200, pan = 0, to = pump } = o;
    const s0 = Math.floor(t * SR);
    const n = Math.floor((len + release) * SR);
    for (const [j, cents] of [-9, -4, 0, 5, 10].entries()) {
      const f = hz(midi) * 2 ** (cents / 1200);
      const lp = lowpass();
      let ph = (rnd() + 1) / 2;
      const p = pan + (j - 2) * 0.32;
      for (let i = 0; i < n; i++) {
        const s = i / SR;
        const vib = 1 + 0.0022 * Math.sin(2 * Math.PI * 5.1 * s + j) * Math.min(1, s);
        ph += (f * vib) / SR;
        ph -= Math.floor(ph);
        const env = Math.min(1, s / attack) * (s > len ? Math.max(0, 1 - (s - len) / release) : 1);
        const x = lp(2 * ph - 1, bright * (0.55 + 0.45 * env) + f, 1.1);
        add(to, s0 + i, x * env * env * vel * 0.075, Math.max(-1, Math.min(1, p)), 0.4);
      }
    }
  };

  /** Short bright note of the sequencer. */
  const pluck = (t: number, midi: number, vel: number, pan: number, cutoff: number): void => {
    const f = hz(midi);
    const s0 = Math.floor(t * SR);
    const lp = lowpass();
    let ph = 0;
    for (let i = 0; i < SR * 0.42; i++) {
      const s = i / SR;
      ph += f / SR;
      ph -= Math.floor(ph);
      const env = Math.min(1, s * 500) * Math.exp(-s * 11);
      const x = lp((ph < 0.5 ? 1 : -1) * 0.6 + (2 * ph - 1) * 0.4, f + cutoff * Math.exp(-s * 16), 0.7);
      add(pump, s0 + i, x * env * vel * 0.13, pan, 0.35);
      // A dotted-eighth echo on the other side.
      add(pump, s0 + i + Math.floor(BEAT * 0.75 * SR), x * env * vel * 0.045, -pan, 0.3);
    }
  };

  const bass = (t: number, len: number, midi: number, vel: number): void => {
    const f = hz(midi);
    const s0 = Math.floor(t * SR);
    const lp = lowpass();
    let ph = 0;
    for (let i = 0; i < len * SR; i++) {
      const s = i / SR;
      ph += f / SR;
      ph -= Math.floor(ph);
      const env = Math.min(1, s * 120) * Math.min(1, (len - s) * 30) * (0.55 + 0.45 * Math.exp(-s * 7));
      const x = Math.sin(2 * Math.PI * ph) * 0.8 + lp(2 * ph - 1, 180 + 520 * Math.exp(-s * 9), 0.9) * 0.55;
      add(pump, s0 + i, x * env * vel * 0.26, 0);
    }
  };

  const kick = (t: number, vel: number): void => {
    kicks.push(t);
    const s0 = Math.floor(t * SR);
    let ph = 0;
    for (let i = 0; i < SR * 0.4; i++) {
      const s = i / SR;
      ph += (44 + 95 * Math.exp(-s * 32)) / SR;
      const x =
        Math.tanh(1.7 * Math.sin(2 * Math.PI * ph)) * Math.exp(-s * 8) + rnd() * 0.12 * Math.exp(-s * 220);
      add(dry, s0 + i, x * vel * 0.5, 0, 0.03);
    }
  };

  /** Large drum. */
  const tom = (t: number, vel: number, f0 = 72, pan = 0): void => {
    const s0 = Math.floor(t * SR);
    const lp = lowpass();
    let ph = 0;
    for (let i = 0; i < SR * 0.9; i++) {
      const s = i / SR;
      ph += (f0 * (1 + 0.6 * Math.exp(-s * 24))) / SR;
      const x = Math.sin(2 * Math.PI * ph) * Math.exp(-s * 5.5) + lp(rnd(), 900) * 0.9 * Math.exp(-s * 26);
      add(dry, s0 + i, x * vel * 0.42, pan, 0.5);
    }
  };

  const hat = (t: number, vel: number, pan: number, decay = 65): void => {
    const s0 = Math.floor(t * SR);
    let last = 0;
    let last2 = 0;
    for (let i = 0; i < SR * 0.16; i++) {
      const w = rnd();
      const x = w - 2 * last + last2;
      last2 = last;
      last = w;
      add(dry, s0 + i, x * Math.exp((-i / SR) * decay) * vel * 0.028, pan, 0.15);
    }
  };

  /** Air rising to a cut: filtered noise and a climbing tone. */
  const riser = (from: number, to: number, vel: number): void => {
    const lpL = lowpass();
    const lpR = lowpass();
    const n = Math.floor((to - from) * SR);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const e = u ** 2.4 * vel;
      const c = 250 + 6500 * u ** 2;
      const k = Math.floor(from * SR) + i;
      ph += (hz(50) * 2 ** (u * 2)) / SR;
      const tone = Math.sin(2 * Math.PI * ph) * 0.05 * e;
      add(dry, k, lpL(rnd(), c, 0.5) * 0.17 * e + tone, -0.7, 0.4);
      add(dry, k, lpR(rnd(), c, 0.5) * 0.17 * e + tone, 0.7, 0.4);
    }
  };

  /** Impact: a falling sub, a burst of air. */
  const boom = (t: number, vel: number): void => {
    const s0 = Math.floor(t * SR);
    const lp = lowpass();
    const lp2 = lowpass();
    let ph = 0;
    for (let i = 0; i < SR * 2.8; i++) {
      const s = i / SR;
      ph += (31 + 46 * Math.exp(-s * 5)) / SR;
      const sub = Math.tanh(1.5 * Math.sin(2 * Math.PI * ph)) * Math.exp(-s * 1.7) * 0.5;
      const c = 3800 * Math.exp(-s * 3) + 120;
      const e = Math.exp(-s * 3.2);
      add(dry, s0 + i, (sub + lp(rnd(), c) * e * 0.4) * vel, -0.25, 0.4);
      add(dry, s0 + i, (sub + lp2(rnd(), c) * e * 0.4) * vel, 0.25, 0.4);
    }
  };

  /** A soft interface blip, for the clicks on the time bar. */
  const blip = (t: number, midi: number): void => {
    const s0 = Math.floor(t * SR);
    for (let i = 0; i < SR * 0.25; i++) {
      const s = i / SR;
      add(
        dry,
        s0 + i,
        Math.sin(2 * Math.PI * hz(midi) * s) * Math.min(1, s * 900) * Math.exp(-s * 22) * 0.11,
        0.2,
        0.6,
      );
    }
  };

  // Harmony, one chord a bar: root for the bass, then the voicing.
  const chords: readonly (readonly [number, readonly number[]])[] = [
    [38, [50, 57, 62, 64, 65]], // Dm9
    [34, [53, 58, 62, 65, 69]], // Bbmaj7
    [41, [53, 57, 60, 65, 67]], // F(add9)
    [31, [50, 55, 58, 62, 65]], // Gm7
    [33, [52, 57, 60, 64, 67]], // Am7
    [36, [52, 55, 60, 64, 67]], // C
    [34, [53, 58, 62, 65, 72]], // Bb(add9)
    [38, [53, 57, 62, 65, 69]], // Dm, the theme
    [34, [53, 58, 62, 65, 70]], // Bb
    [41, [53, 57, 60, 65, 69]], // F
    [36, [55, 60, 64, 67, 72]], // C
    [31, [50, 55, 58, 62, 69]], // Gm9
    [34, [53, 58, 62, 65, 69]], // Bbmaj7
    [41, [53, 57, 60, 65, 67]], // F(add9)
    [36, [52, 55, 60, 62, 67]], // C(add9)
    [34, [53, 58, 62, 65, 69]], // Bbmaj7
    [31, [50, 55, 58, 62, 69]], // Gm9
    [36, [52, 55, 60, 64, 67]], // C
    [38, [50, 57, 62, 66, 69]], // D major, home
    [38, [50, 57, 62, 66, 76]], // D(add9)
  ];

  for (const [bar, [root, notes]] of chords.entries()) {
    const t = bar * BAR;
    const theme = bar >= 7 && bar < 12;
    const light = bar >= 12 && bar < 18;
    const home = bar >= 18;
    for (const [i, n] of notes.entries())
      strings(t, BAR, n, theme ? 0.95 : home ? 1 : 0.62 + Math.min(bar, 11) * 0.05, {
        attack: bar === 0 ? 1.8 : home ? 0.25 : 0.4,
        release: bar === 19 ? 0.1 : 0.9,
        bright: bar === 0 ? 500 : theme || home ? 2100 : 850 + Math.min(bar, 11) * 170,
        pan: (i - 2) * 0.25,
      });
    // Sequencer: eighths first, then sixteenths.
    if (bar >= 1 && bar < 18) {
      const step = bar < 2 ? BEAT / 2 : BEAT / 4;
      const pattern = [0, 2, 3, 1, 4, 2, 3, 1];
      for (let k = 0; k * step < BAR - 1e-6; k++) {
        const n = notes[pattern[k % 8]!]! + 12;
        pluck(
          t + k * step,
          n,
          (k % 4 === 0 ? 1 : 0.66) * (bar < 7 ? 0.62 + bar * 0.07 : light ? 0.72 : 0.9),
          k % 2 ? 0.55 : -0.55,
          theme ? 4200 : 1100 + Math.min(bar, 11) * 480,
        );
      }
    }
    // Bass: held, then pulsing eighths.
    if (bar === 0 || home) bass(t, BAR, root, bar === 0 ? 0.55 : 1);
    else
      for (let k = 0; k < 8; k++)
        bass(
          t + (k * BEAT) / 2,
          BEAT / 2 - 0.02,
          k === 7 && theme ? root + 7 : root,
          (k % 2 ? 0.7 : 1) * (light ? 0.75 : 0.95),
        );
    // Drums.
    if (bar >= 2 && bar < 18)
      for (let b = 0; b < 4; b++)
        if (!light || b % 2 === 0) kick(t + b * BEAT, theme ? 1 : 0.72 + Math.min(bar, 11) * 0.05);
    if (bar >= 3 && bar < 18)
      for (let k = 0; k < 16; k++)
        hat(t + (k * BEAT) / 4, k % 4 === 2 ? 1 : 0.42, k % 2 ? 0.4 : -0.4, k % 4 === 2 ? 32 : 75);
    if (theme) for (const b of [1, 3]) tom(t + b * BEAT, 0.6, 92, b === 1 ? -0.3 : 0.3);
  }
  // A drum roll into the theme and into the end card.
  for (const [end, n] of [
    [21, 6],
    [54, 6],
  ] as const)
    for (let k = 0; k < n; k++)
      tom(end - ((n - k) * BEAT) / 4, 0.35 + 0.09 * k, 80 + 6 * k, (k % 2 ? 1 : -1) * 0.4);

  // Piano: the motif (A, F, E, D… answered a fifth higher), alone at the start and on the end card.
  const motif: readonly (readonly [number, number, number])[] = [
    [0.375, 69, 0.75],
    [1.125, 65, 0.6],
    [1.5, 64, 0.6],
    [2.25, 62, 0.7],
    [3, 74, 0.9],
    [4.5, 69, 0.6],
    [5.25, 70, 0.6],
    [6, 72, 0.7],
    [7.5, 69, 0.5],
    [9, 67, 0.7],
    [10.5, 64, 0.5],
    [12, 64, 0.7],
    [13.5, 69, 0.5],
    [15, 64, 0.6],
    [16.5, 67, 0.7],
    [18, 65, 0.7],
    [19.5, 70, 0.7],
    [20.25, 72, 0.8],
  ];
  for (const [t, n, v] of motif) piano(t, n, v, n > 68 ? 0.2 : -0.15);
  // The theme, on high strings doubled by the piano.
  const theme: readonly (readonly [number, number, number])[] = [
    [21, 1.5, 81],
    [22.5, 0.75, 77],
    [23.25, 0.75, 76],
    [24, 1.5, 74],
    [25.5, 1.5, 77],
    [27, 1.5, 81],
    [28.5, 0.75, 84],
    [29.25, 0.75, 81],
    [30, 1.5, 79],
    [31.5, 1.5, 76],
    [33, 1.5, 77],
    [34.5, 1.5, 74],
  ];
  for (const [t, len, n] of theme) {
    strings(t, len * 0.95, n, 1.35, { attack: 0.09, release: 0.35, bright: 3600 });
    strings(t, len * 0.95, n - 12, 0.9, { attack: 0.09, release: 0.35, bright: 2400 });
    piano(t, n, 0.55, 0.1, 2.5);
  }
  for (const [t, n] of [
    [36, 77],
    [37.5, 74],
    [39, 72],
    [40.5, 69],
    [42, 74],
    [43.5, 76],
    [45, 77],
    [46.5, 81],
    [48, 77],
    [49.5, 74],
    [51, 79],
    [52.5, 76],
  ] as const)
    piano(t, n, 0.6, 0.15);
  for (const [t, n, v] of [
    [54, 74, 1],
    [54, 62, 0.8],
    [54.75, 78, 0.7],
    [55.5, 76, 0.65],
    [56.25, 74, 0.6],
    [57, 81, 0.75],
    [57.75, 78, 0.5],
    [58.5, 86, 0.45],
  ] as const)
    piano(t, n, v, n > 76 ? 0.25 : -0.1, total - t);
  strings(54, 5.2, 74, 1.1, { attack: 0.3, release: 0.7, bright: 2600 });
  strings(54, 5.2, 78, 0.8, { attack: 1.2, release: 0.7, bright: 2400 });

  // Cuts of the film.
  riser(2.4, 4.5, 0.9);
  boom(4.5, 0.7);
  riser(8, 9, 0.7);
  boom(9, 0.5);
  riser(12.6, 13.5, 0.6);
  boom(13.5, 0.5);
  // Curiosity, then the turn around it.
  boom(18, 0.35);
  riser(18.6, 21, 1.15);
  boom(21, 1);
  // Voyager 1 left behind at warp speed (scenes.ts).
  riser(30.5, 34.5, 1.15);
  boom(34.5, 0.9);
  boom(37.5, 0.45);
  riser(51.6, 54, 1.2);
  boom(54, 1);
  let at = 0;
  for (const s of SCENES) {
    if (at > 21 && at < 36) tom(at, 0.75, 64);
    for (const [i, r] of (s.rates ?? []).entries()) blip(at + r.at, 86 + i * 5);
    at += s.durationS;
  }

  // Side-chain: pads, sequencer and bass breathe with the kick.
  const duck = new Float32Array(N).fill(1);
  for (const t of kicks) {
    const s0 = Math.floor(t * SR);
    for (let i = 0; i < SR * 0.32 && s0 + i < N; i++)
      duck[s0 + i] = Math.min(duck[s0 + i]!, 0.5 + 0.5 * (i / (SR * 0.32)) ** 0.7);
  }
  const tail = reverb(wet, N);
  const out = bus(N);
  for (let i = 0; i < N; i++) {
    const fade = Math.min(1, (N - i) / (SR * 0.9)) ** 1.5;
    out.l[i] = Math.tanh((dry.l[i]! + pump.l[i]! * duck[i]! + tail.l[i]! * 0.42) * 0.55) * fade;
    out.r[i] = Math.tanh((dry.r[i]! + pump.r[i]! * duck[i]! + tail.r[i]! * 0.42) * 0.55) * fade;
  }
  return out;
}

/** Large hall: eight damped delay lines feeding each other through a Householder matrix. */
function reverb(input: Bus, n: number): Bus {
  const out = bus(n);
  const size = [1931, 2213, 2617, 2903, 3251, 3581, 3907, 4201].map((x) => Math.round(x * 1.35));
  const lines = size.map((s) => new Float32Array(s));
  const heads = size.map(() => 0);
  const damp = size.map(() => 0);
  const gain = size.map((s) => 10 ** ((-3 * s) / SR / 3.4));
  const pre = Math.floor(0.028 * SR);
  const v = new Float32Array(8);
  let dcL = 0;
  let dcR = 0;
  for (let i = 0; i < n; i++) {
    // Low frequencies stay out of the hall.
    const xl = i >= pre ? input.l[i - pre]! : 0;
    const xr = i >= pre ? input.r[i - pre]! : 0;
    dcL += 0.018 * (xl - dcL);
    dcR += 0.018 * (xr - dcR);
    let sum = 0;
    for (let k = 0; k < 8; k++) {
      const y = lines[k]![heads[k]!]!;
      damp[k]! += 0.42 * (y - damp[k]!);
      v[k] = damp[k]! * gain[k]!;
      sum += v[k]!;
    }
    let l = 0;
    let r = 0;
    for (let k = 0; k < 8; k++) {
      lines[k]![heads[k]!] = v[k]! - sum / 4 + (k % 2 ? xr - dcR : xl - dcL) * 0.5;
      heads[k] = (heads[k]! + 1) % size[k]!;
      if (k % 2) r += v[k]! * (k % 4 === 1 ? 1 : -1);
      else l += v[k]! * (k % 4 === 0 ? 1 : -1);
    }
    out.l[i] = l;
    out.r[i] = r;
  }
  return out;
}

/** 32-bit float stereo WAV. */
export function writeWav(path: string, b: Bus): void {
  const n = b.l.length;
  const data = Buffer.alloc(44 + n * 8);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + n * 8, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(3, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(SR, 24);
  data.writeUInt32LE(SR * 8, 28);
  data.writeUInt16LE(8, 32);
  data.writeUInt16LE(32, 34);
  data.write('data', 36);
  data.writeUInt32LE(n * 8, 40);
  for (let i = 0; i < n; i++) {
    data.writeFloatLE(b.l[i]!, 44 + i * 8);
    data.writeFloatLE(b.r[i]!, 48 + i * 8);
  }
  writeFileSync(path, data);
}

const out = process.argv.find((a) => a.startsWith('--wav='))?.slice(6);
if (out) writeWav(out, compose());
