import { sine } from "./nature.ts";
import type { Voice } from "./arrangements.ts";
// Nine frozen articulated voices. Each has its own partial ratios, envelope
// and brightness response; upper-partial damping uses powers of the base
// envelope exponential so only one Math.exp runs per sample.
export function strike(voice: Voice, p: number, t: number, brightness: number) {
  if (!(t > 0)) return 0;
  let y: number;
  switch (voice) {
    case "glass": {
      const e = Math.exp(-0.62 * t);
      y =
        Math.min(1, t / 0.014) *
        e *
        (sine(p) +
          0.2 * sine(1.003 * p) +
          brightness * (0.44 * sine(2.007 * p) + 0.23 * sine(3.91 * p) * e));
      break;
    }
    case "reed": {
      const e = Math.exp(-0.62 * t),
        v = sine(t * 4.6);
      y =
        Math.min(1, t / 0.4) *
        e *
        (sine(p + 0.0035 * v) +
          brightness *
            (0.26 * sine(3 * p + 0.04 * v) * (0.45 + 0.55 * e) +
              0.12 * sine(2 * p) * e));
      break;
    }
    case "felt": {
      const e = Math.exp(-0.88 * t);
      y =
        Math.min(1, t / 0.012) *
        e *
        (sine(p) +
          0.08 * sine(0.5 * p) +
          brightness * (0.33 * sine(2.002 * p) + 0.18 * sine(3.009 * p) * e));
      break;
    }
    case "pluck": {
      const e = Math.exp(-2.2 * t);
      y =
        Math.min(1, t / 0.005) *
        e *
        (sine(p) +
          brightness *
            (0.5 * sine(2 * p) +
              e * (0.27 * sine(3 * p) + e * 0.17 * sine(4 * p) * e)));
      break;
    }
    case "tines": {
      const e = Math.exp(-1.2 * t),
        idx = 0.18 * brightness * (0.3 + 0.7 * e) * sine(2 * p);
      y =
        Math.min(1, t / 0.01) *
        e *
        (sine(p + idx) +
          brightness *
            (0.14 * sine(4 * p + idx) + 0.1 * sine(0.5 * p)) *
            (0.35 + 0.65 * e));
      break;
    }
    case "mallet": {
      const e = Math.exp(-3.6 * t);
      y =
        Math.min(1, t / 0.006) *
        e *
        (sine(p) +
          brightness * (0.42 * sine(3.98 * p) + 0.16 * sine(9.7 * p) * e));
      break;
    }
    case "choir": {
      const e = Math.exp(-0.39 * t);
      y =
        Math.min(1, t / 1.1) *
        e *
        (0.5 * sine(p) +
          0.5 * sine(0.997 * p) +
          brightness * 0.27 * sine(2.003 * p));
      break;
    }
    case "bowl": {
      const e = Math.exp(-0.28 * t);
      y =
        Math.min(1, t / 0.17) *
        e *
        (0.62 * sine(p) +
          0.38 * sine(1.003 * p) +
          brightness * 0.23 * sine(2.72 * p));
      break;
    }
    case "bass": {
      const e = Math.exp(-1.9 * t);
      y =
        Math.min(1, t / 0.04) *
        e *
        (sine(p) +
          0.12 * sine(0.5 * p) +
          brightness * (0.22 * sine(2 * p) + 0.1 * sine(3 * p) * e));
      break;
    }
    default:
      y = 0;
  }
  return y === y && Number.isFinite(y) ? y : 0;
}
const decays: Record<Voice, number> = {
  glass: 0.62,
  reed: 0.62,
  felt: 0.88,
  pluck: 2.2,
  tines: 1.2,
  mallet: 3.6,
  choir: 0.39,
  bowl: 0.28,
  bass: 1.9,
};
// Seconds until the legacy voice envelope is below roughly -70 dB.
export function voiceTail(voice: Voice): number {
  return Math.min(16, Math.log(3000) / decays[voice]);
}
