import { sine } from "./nature.ts";

export type InstrumentFamily =
  "piano" | "mallet" | "bell" | "pluck" | "pad" | "bowed" | "organ" | "synth";

export type InstrumentId =
  | "grand"
  | "electric"
  | "marimba"
  | "vibraphone"
  | "tubular"
  | "celesta"
  | "nylon"
  | "harp"
  | "warm-pad"
  | "glass-pad"
  | "cello"
  | "strings"
  | "drawbar"
  | "pipe"
  | "analog"
  | "fm";

export const instrumentFamilies: Record<InstrumentId, InstrumentFamily> = {
  grand: "piano",
  electric: "piano",
  marimba: "mallet",
  vibraphone: "mallet",
  tubular: "bell",
  celesta: "bell",
  nylon: "pluck",
  harp: "pluck",
  "warm-pad": "pad",
  "glass-pad": "pad",
  cello: "bowed",
  strings: "bowed",
  drawbar: "organ",
  pipe: "organ",
  analog: "synth",
  fm: "synth",
};

// [level, attack, decay, sustain, partials, noise, trem, vib, fm]
// partials: [ratio, amp, decayPower, brightnessSensitivity]
// noise: [amp, decayPerSecond (0 follows the envelope), sens, seed]
// trem/vib: [depth (or cycles), hz]; fm: [ratio, index, decay, gain]
type Partial = readonly [number, number, number, number];
type Spec = readonly [
  number,
  number,
  number,
  number,
  readonly Partial[],
  readonly [number, number, number, number] | 0,
  readonly [number, number] | 0,
  readonly [number, number] | 0,
  readonly [number, number, number, number] | 0,
];

const specs: Record<InstrumentId, Spec> = {
  grand: [
    0.62,
    0.004,
    1,
    0,
    [
      [1, 1, 1, 0.15],
      [2.003, 0.6, 2, 0.5],
      [3.01, 0.42, 4, 0.75],
    ],
    [0.22, 55, 0.4, 1],
    0,
    0,
    0,
  ],
  electric: [
    0.85,
    0.008,
    1.2,
    0,
    [
      [1, 1, 1, 0.15],
      [2, 0.25, 4, 0.5],
      [4, 0.12, 4, 0.9],
    ],
    [0.05, 80, 0.2, 3],
    [0.12, 4.8],
    0,
    [2, 0.9, 2.5, 0.55],
  ],
  marimba: [
    0.95,
    0.004,
    2.8,
    0,
    [
      [1, 1, 1, 0.15],
      [3.98, 0.36, 4, 0.8],
      [9.8, 0.14, 4, 1.1],
    ],
    [0.18, 60, 0.3, 4],
    0,
    0,
    0,
  ],
  vibraphone: [
    1.2,
    0.005,
    0.45,
    0,
    [
      [1, 1, 1, 0.15],
      [4, 0.45, 4, 0.7],
      [9.9, 0.18, 4, 1],
    ],
    [0.04, 70, 0.2, 5],
    [0.5, 5.2],
    0,
    0,
  ],
  tubular: [
    0.6,
    0.008,
    0.55,
    0,
    [
      [1, 1, 1, 0.15],
      [1.002, 0.5, 1, 0.2],
      [2.76, 0.55, 2, 0.6],
      [5.4, 0.34, 2, 0.8],
    ],
    [0.1, 50, 0.3, 8],
    0,
    0,
    0,
  ],
  celesta: [
    1.1,
    0.006,
    1.8,
    0,
    [
      [1, 1, 1, 0.15],
      [2, 0.35, 2, 0.5],
      [4, 0.12, 4, 0.75],
    ],
    [0.06, 60, 0.2, 9],
    0,
    0,
    0,
  ],
  nylon: [
    0.7,
    0.003,
    1.5,
    0,
    [
      [0.5, 0.16, 1, 0.05],
      [1, 1, 1, 0.15],
      [2, 0.52, 2, 0.55],
      [3, 0.36, 2, 0.7],
    ],
    [0.18, 65, 0.35, 11],
    0,
    0,
    0,
  ],
  harp: [
    0.95,
    0.005,
    0.55,
    0,
    [
      [1, 1, 1, 0.1],
      [2, 0.38, 2, 0.45],
      [3, 0.18, 4, 0.65],
    ],
    [0.1, 40, 0.25, 12],
    0,
    0,
    0,
  ],
  "warm-pad": [
    0.8,
    0.9,
    0.22,
    0.82,
    [
      [1, 1, 1, 0.1],
      [1.004, 0.7, 1, 0.15],
      [2, 0.45, 2, 0.45],
    ],
    0,
    [0.1, 1.1],
    0,
    0,
  ],
  "glass-pad": [
    0.95,
    0.7,
    0.18,
    0.8,
    [
      [1, 1, 1, 0.1],
      [2.01, 0.42, 2, 0.5],
      [3.02, 0.2, 4, 0.7],
    ],
    0,
    [0.15, 0.4],
    0,
    0,
  ],
  cello: [
    0.68,
    0.35,
    0.3,
    0.78,
    [
      [1, 1, 1, 0.1],
      [2, 0.55, 2, 0.45],
      [3, 0.38, 2, 0.6],
      [4, 0.25, 2, 0.75],
    ],
    [0.07, 0, 0.2, 17],
    0,
    [0.005, 5.2],
    0,
  ],
  strings: [
    0.68,
    0.5,
    0.25,
    0.82,
    [
      [1, 0.8, 1, 0.1],
      [1.006, 0.7, 1, 0.15],
      [2, 0.45, 2, 0.45],
      [2.012, 0.38, 2, 0.5],
    ],
    [0.04, 0, 0.15, 18],
    0,
    [0.0035, 4.4],
    0,
  ],
  drawbar: [
    0.62,
    0.02,
    0.06,
    0.92,
    [
      [0.5, 0.45, 1, 0.1],
      [1, 1, 1, 0.1],
      [2, 0.55, 1, 0.45],
      [3, 0.32, 1, 0.6],
    ],
    [0.14, 85, 0.3, 20],
    0,
    0,
    0,
  ],
  pipe: [
    1,
    0.12,
    0.06,
    0.9,
    [
      [1, 1, 1, 0.1],
      [2, 0.22, 2, 0.45],
      [3, 0.12, 4, 0.6],
    ],
    [0.16, 0, 0.25, 21],
    0,
    0,
    0,
  ],
  analog: [
    0.52,
    0.01,
    0.5,
    0.35,
    [
      [1, 1, 1, 0.15],
      [1.007, 0.6, 1, 0.2],
      [2, 0.55, 1, 0.5],
      [3, 0.4, 2, 0.65],
    ],
    0,
    0,
    0,
    0,
  ],
  fm: [1.3, 0.004, 0.7, 0, [[1, 0.3, 2, 0.2]], 0, 0, 0, [1.5, 2.2, 3, 0.7]],
};

const hash = (i: number, seed: number) => {
  let h = Math.imul(i ^ seed, 0x9e3779b1);
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca77);
  h ^= h >>> 13;
  return (h >>> 0) / 2147483648 - 1;
};

export function instrumentTail(id: InstrumentId): number {
  const sp = specs[id];
  if (!sp) return 0;
  return sp[3] > 0 ? 16 : Math.min(16, Math.log(4000) / sp[2]);
}

export function instrument(
  id: InstrumentId,
  p: number,
  t: number,
  brightness: number,
  cap = 16,
): number {
  if (!(t > 0) || !Number.isFinite(t) || !Number.isFinite(p)) return 0;
  const sp = specs[id];
  if (!sp) return 0;
  const b = Number.isFinite(brightness)
    ? Math.min(2, Math.max(0, brightness))
    : 1;
  const limit = Number.isFinite(cap) ? Math.max(1, cap) : 16;
  const tt = t > 1e9 ? 1e9 : t;
  let ph = Math.abs(p) >= 1e9 ? p % 1e9 : p;
  const e = Math.exp(-sp[2] * tt),
    e2 = e * e,
    e4 = e2 * e2;
  const s = sp[3],
    floor = 1 - s,
    vib = sp[7];
  if (vib) ph += vib[0] * sine(vib[1] * tt);
  let sum = 0;
  const parts = sp[4];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i],
      r = part[0];
    if (r > limit) continue;
    const ep = part[2] === 1 ? e : part[2] === 2 ? e2 : e4;
    const g = 1 + part[3] * (b - 1);
    if (g > 0) sum += part[1] * g * (floor * ep + s) * sine(ph * r);
  }
  const fm = sp[8];
  if (fm) {
    const idx =
      fm[1] * (0.5 + 0.5 * b) * Math.exp(-fm[2] * tt) * sine(ph * fm[0]);
    sum += fm[3] * (floor * e + s) * sine(ph + idx);
  }
  const n = sp[5];
  if (n) {
    const ng = 1 + n[2] * (b - 1);
    if (ng > 0 && (n[1] === 0 || tt < 0.25)) {
      const nEnv = n[1] > 0 ? Math.exp(-n[1] * tt) : floor * e + s;
      const ix = Math.floor(tt * 48000) | 0;
      sum +=
        n[0] *
        ng *
        nEnv *
        (0.6 * hash(ix, n[3] * 97) + 0.4 * hash(ix, n[3] * 131 + 7));
    }
  }
  const trem = sp[6];
  if (trem) sum *= 1 - trem[0] * 0.5 * (1 - sine(trem[1] * tt));
  return sum * sp[0] * (t < sp[1] ? t / sp[1] : 1);
}
