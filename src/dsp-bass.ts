import { sine } from "./nature.ts";

export type BassId = "warm" | "sub" | "pluck" | "evolve";

export const bassFamilies: Record<BassId, string> = {
  warm: "warm",
  sub: "sub",
  pluck: "pluck",
  evolve: "electronic",
};

// Seconds until the bass envelope is below roughly -66 dB.
export function bassTail(id: BassId): number {
  const d =
    id === "warm" ? 1.5 : id === "sub" ? 0.8 : id === "pluck" ? 2.8 : 0.75;
  return Math.min(16, Math.log(2000) / d);
}

const H: Record<string, number[]> = {
  warm: [1, 0.35, 0.16, 0.07],
  pluck: [0.62, 0.28, 0.17, 0.11, 0.075, 0.05],
  evolve: [0.42, 0.32, 0.28, 0.16, 0.14, 0.08],
};

function attack(t: number, tau: number): number {
  const a = t >= tau ? 1 : t / tau;
  return a * a * (3 - 2 * a);
}

export function bass(
  id: BassId,
  p: number,
  t: number,
  brightness: number,
  cap = 16,
): number {
  if (!Number.isFinite(p) || !Number.isFinite(t)) return 0;
  if (!Number.isFinite(brightness) || t <= 0 || t > 1e6) return 0;
  const limit = Number.isFinite(cap) ? cap : 16;
  if (limit < 1) return 0;
  const b = brightness < 0 ? 0 : brightness > 2 ? 2 : brightness;
  const ph = p - Math.floor(p);
  if (id === "sub") {
    const e = Math.exp(-0.8 * t);
    let x = sine(ph) * e;
    if (limit >= 2) x += sine(2 * ph) * 0.08 * (0.5 + 0.5 * b) * e * e;
    return x * attack(t, 0.06);
  }
  const h = H[id];
  if (!h) return 0;
  const evo = id === "evolve";
  const e = Math.exp(-(id === "warm" ? 1.5 : id === "pluck" ? 2.8 : 0.75) * t);
  const e2 = e * e;
  const g = evo
    ? 0.5 + 0.5 * b
    : id === "warm"
      ? 0.45 + 0.55 * b
      : 0.55 + 0.45 * b;
  const open = evo ? 0.12 + 1.3 * (0.5 + 0.5 * sine(t * 1.6)) : 1;
  let x = 0,
    decay = e,
    gain = 1;
  for (let k = 1; k <= h.length && k <= limit; k++) {
    const d = evo ? (k <= 3 ? e : k <= 6 ? e2 : e2 * e) : decay;
    x += h[k - 1] * (k === 1 || !evo ? gain : gain * open) * d * sine(k * ph);
    decay *= e;
    gain *= g;
  }
  if (id === "pluck") {
    const e16 = e2 ** 8;
    if (t < 0.05)
      x +=
        (sine(t * 2380 + 0.37) +
          0.62 * sine(t * 3910 + 0.11) +
          0.45 * sine(t * 5730 + 0.73)) *
        e16 *
        (0.15 + 0.12 * b);
    return x * attack(t, 0.005);
  }
  if (evo) {
    if (limit >= 1.004) x += 0.22 * sine((p % (1 / 1.004)) * 1.004) * e;
    return x * attack(t, 0.02);
  }
  x *= attack(t, 0.03);
  return Math.tanh(1.1 * x + 0.12) - 0.119427;
}
