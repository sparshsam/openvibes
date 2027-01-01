import type { Mix } from "./data.ts";
import { moods } from "./score.ts";
export const worlds = [
  "Horizon",
  "Aurora",
  "Cosmos",
  "Tide",
  "Ember",
  "Monsoon",
  "Abyss",
  "Bloom",
];
export const intentions = [
  "Relax",
  "Sleep",
  "Focus",
  "Meditate",
  "Read",
  "Reflect",
  "Move",
  "Create",
  "Dream",
];
export const tempos = [
  "Still",
  "Slow",
  "Moderate",
  "Fast",
  "Adaptive",
  "Custom",
];
export const periods = [
  "Off",
  "Local clock",
  "Overnight",
  "Dawn",
  "Morning",
  "Afternoon",
  "Evening",
  "Late night",
];
export const displays = ["Living", "Static", "Audio only"];
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function daylight(mode: string, hour: number) {
  if (mode === "Off") return 0;
  const i = periods.indexOf(mode);
  return i === 1
    ? Math.cos(((hour - 13) * Math.PI) / 12)
    : ([-1, -0.25, 0.7, 1, -0.32, -0.84][i - 2] ?? 0);
}
export function resolve(c: Mix, hour: number, elapsed: number) {
  const m = moods[c.mood],
    steady = ["Sleep", "Focus"].includes(c.intent);
  const light = daylight(c.day, hour) * c.influence * (steady ? 0.35 : 1);
  const energy = clamp(
    c.energy +
      light * 0.19 +
      ([0, -0.33, -0.11, -0.19, -0.16, -0.08, 0.26, 0.15, -0.1][
        intentions.indexOf(c.intent)
      ] ?? 0),
  );
  const rate =
    c.tempo === "Custom"
      ? c.speed / (m.bpm || 100)
      : c.tempo === "Adaptive"
        ? (0.63 + 0.74 * energy) *
          (1 + (steady ? 0 : 0.09) * Math.sin(elapsed * 0.024))
        : c.tempo === "Still"
          ? 0.38
          : c.tempo === "Slow"
            ? 0.7
            : c.tempo === "Fast"
              ? 1.38
              : 1;
  const [intensity, complexity, , warmth, motion, depth] = c.shape;
  const w = worlds.indexOf(c.world);
  return {
    energy,
    light,
    rate,
    warmth: clamp(
      warmth - light * 0.11 + (w === 4 ? 0.13 : w === 6 ? -0.09 : 0),
    ),
    depth: clamp(
      depth + ([0, 0.1, 0.16, 0.07, -0.08, 0.04, 0.12, -0.04][w] ?? 0),
    ),
    intensity,
    complexity: clamp(complexity + energy * 0.52 - 0.26),
    motion: clamp(motion * (0.6 + 0.8 * energy)),
    presence: c.presence,
  };
}
export type Targets = ReturnType<typeof resolve>;
export function approach(a: Targets, b: Targets, k: number) {
  for (const field of Object.keys(a) as (keyof Targets)[])
    a[field] += (b[field] - a[field]) * k;
}
