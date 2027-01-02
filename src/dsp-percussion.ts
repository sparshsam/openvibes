import { sine } from "./nature.ts";

export type PercussionFamily =
  | "kick"
  | "snare"
  | "brush"
  | "hat"
  | "shaker"
  | "tom"
  | "hand"
  | "atmospheric";

export type PercussionId =
  | "kick"
  | "snare"
  | "brush"
  | "hat-closed"
  | "hat-open"
  | "shaker"
  | "tom-low"
  | "conga"
  | "gong"
  | "boom";

export const percussionFamilies: Record<PercussionId, PercussionFamily> = {
  kick: "kick",
  snare: "snare",
  brush: "brush",
  "hat-closed": "hat",
  "hat-open": "hat",
  shaker: "shaker",
  "tom-low": "tom",
  conga: "hand",
  gong: "atmospheric",
  boom: "atmospheric",
};

const lifetimes: Record<PercussionId, number> = {
  kick: 1.2,
  snare: 1,
  brush: 1.8,
  "hat-closed": 0.18,
  "hat-open": 1.5,
  shaker: 0.5,
  "tom-low": 1.6,
  conga: 0.9,
  gong: 5.9,
  boom: 2.6,
};

const hash = (i: number, seed: number) => {
  let h = Math.imul(i ^ seed, 0x9e3779b1);
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca77);
  h ^= h >>> 13;
  return (h >>> 0) / 2147483648 - 1;
};

// Low-pass, band-pass and high-pass colours from adjacent hashed samples.
const lp = (i: number, s: number) =>
  (hash(i, s) + 3 * hash(i - 1, s) + 3 * hash(i - 2, s) + hash(i - 3, s)) / 8;
const bp = (i: number, s: number) =>
  0.5 * (hash(i, s) + hash(i - 1, s) - hash(i - 2, s) - hash(i - 3, s));
const hp = (i: number, s: number) => 0.5 * (hash(i, s) - hash(i - 1, s));

// Scale a partial set so its highest frequency stays below 0.45 * rate.
const partialScale = (rate: number, top: number) =>
  Math.min(1, (0.45 * rate) / top);

// Cycles of a sine sweeping from base + sweep down to base.
const sweepPhase = (t: number, base: number, sweep: number, fall: number) =>
  base * t + (sweep / fall) * (1 - Math.exp(-fall * t));

const hatCluster = (t: number, sc: number) =>
  0.3 * sine(4130 * sc * t) +
  0.26 * sine(4870 * sc * t) +
  0.24 * sine(5560 * sc * t) +
  0.22 * sine(6290 * sc * t) +
  0.18 * sine(7070 * sc * t);

const voice = (
  id: PercussionId,
  t: number,
  i: number,
  s: number,
  sr: number,
): number => {
  switch (id) {
    case "kick": {
      const a = Math.min(1, t / 0.0015);
      const env = a * Math.exp(-9 * t);
      const body = sine(sweepPhase(t, 48, 120, 28));
      const click = 0.14 * Math.exp(-520 * t) * hash(i, s ^ 0x51a7);
      return Math.tanh(1.9 * env * body + 0.35 * a * click);
    }
    case "snare": {
      const a = Math.min(1, t / 0.0012);
      const tone =
        0.55 * sine(sweepPhase(t, 185, 35, 35)) +
        0.22 * sine(sweepPhase(t, 330, 55, 40));
      const noise = bp(i, s ^ 0x6b43) + 0.4 * hp(i, s ^ 0x1d9e);
      return Math.tanh(
        1.35 * a * Math.exp(-25 * t) * tone +
          0.95 * a * Math.exp(-18 * t) * noise,
      );
    }
    case "brush": {
      const a = Math.min(1, t / 0.012);
      return Math.tanh(
        2.6 *
          a *
          Math.exp(-7 * t) *
          (0.85 * lp(i, s ^ 0x4a1f) + 0.22 * bp(i, s ^ 0x4a1f)),
      );
    }
    case "hat-closed": {
      const sc = partialScale(sr, 7070);
      const a = Math.min(1, t / 0.0006);
      const n = hp(i, s ^ 0x2b91) + 0.3 * bp(i, s ^ 0x2b91);
      return Math.tanh(
        2 * a * Math.exp(-70 * t) * (hatCluster(t, sc) + 0.7 * n),
      );
    }
    case "hat-open": {
      const sc = partialScale(sr, 7070);
      const a = Math.min(1, t / 0.0008);
      const n = hp(i, s ^ 0x2b91) + 0.3 * bp(i, s ^ 0x2b91);
      const shimmer = 0.84 + 0.16 * sine(5.3 * t);
      return Math.tanh(
        2 * a * Math.exp(-9 * t) * shimmer * (hatCluster(t, sc) + 0.7 * n),
      );
    }
    case "shaker": {
      const a = Math.min(1, t / 0.004);
      const grain =
        bp(i, s ^ 0x5e11) +
        0.35 * 0.5 * (hash(i, s ^ 0x5e11) + hash(i - 1, s ^ 0x5e11));
      return Math.tanh(2 * a * Math.exp(-22 * t) * grain);
    }
    case "tom-low": {
      const a = Math.min(1, t / 0.002);
      const env = a * Math.exp(-6.5 * t);
      const phase = sweepPhase(t, 55, 30, 16);
      const body = sine(phase) + 0.17 * sine(1.58 * phase);
      const skin = a * Math.exp(-34 * t) * lp(i, s ^ 0x7a3d);
      return Math.tanh(1.75 * env * body + 0.35 * skin);
    }
    case "conga": {
      const a = Math.min(1, t / 0.003);
      const phase = sweepPhase(t, 220, 30, 30);
      const body = sine(phase) + 0.22 * Math.exp(-16 * t) * sine(1.5 * phase);
      const skin =
        a *
        Math.exp(-45 * t) *
        (0.65 * lp(i, s ^ 0x31c5) + 0.35 * bp(i, s ^ 0x31c5));
      return Math.tanh(1.75 * a * Math.exp(-14 * t) * body + 0.5 * skin);
    }
    case "gong": {
      const sc = partialScale(sr, 1420);
      const env =
        Math.min(1, t / 0.05) *
        (1 - 0.55 * Math.exp(-t / 0.18)) *
        Math.exp(-1.3 * t);
      const fade = Math.exp(-0.75 * t);
      const shimmer = 0.9 + 0.1 * sine(0.9 * t);
      const low =
        0.55 * sine(68 * sc * t) +
        0.42 * sine(104 * sc * t) +
        0.36 * sine(149 * sc * t) +
        0.3 * sine(203 * sc * t) +
        0.26 * sine(267 * sc * t);
      const high =
        0.15 * sine(563 * sc * t) +
        0.11 * sine(902 * sc * t) +
        0.08 * sine(1420 * sc * t);
      return Math.tanh(0.85 * env * shimmer * (low + fade * high));
    }
    default: {
      const a = Math.min(1, t / 0.005);
      const env = a * Math.exp(-3.4 * t);
      const phase = sweepPhase(t, 30, 25, 7);
      const sub = sine(phase) + 0.22 * sine(2 * phase);
      const dark =
        lp(i, s ^ 0x1b4f) +
        0.35 * 0.5 * (hash(i, s ^ 0x1b4f) + hash(i - 1, s ^ 0x1b4f));
      return Math.tanh(1.9 * env * sub + 0.85 * a * Math.exp(-2.8 * t) * dark);
    }
  }
};

export function percussion(
  id: PercussionId,
  t: number,
  velocity: number,
  seed: number,
  rate = 48000,
): number {
  if (!(t > 0) || t > 6) return 0;
  if (!(velocity > 0)) return 0;
  const max = lifetimes[id];
  if (max === undefined || t > max) return 0;
  const v = velocity > 1.5 ? 1.5 : velocity;
  const sr = rate > 0 ? rate : 48000;
  return v * voice(id, t, Math.floor(t * sr), seed | 0, sr);
}
