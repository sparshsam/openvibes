import {
  worlds,
  intentions,
  tempos,
  periods,
  displays,
} from "./environment.ts";
import { moods, layers, controls } from "./score.ts";
export function factory(mood = 0) {
  const m = moods[mood];
  return {
    version: 2,
    id: m.id,
    algorithm: 2,
    world: m.world,
    intent: m.intent,
    tempo: "Moderate",
    speed: m.bpm || 100,
    seed: 42,
    energy: 0.5,
    presence: 0.55,
    day: "Off",
    influence: 1,
    name: m.name,
    mood,
    levels: [...m.levels],
    shape: [...m.shape],
    enabled: m.levels.map(Boolean),
  };
}
export type Mix = ReturnType<typeof factory>;
export const defaults = {
  version: 2,
  current: factory(),
  saved: [] as Mix[],
  volume: 0.32,
  minutes: 0,
  fade: 60,
  theme: "Dark",
  motion: "System",
  eco: false,
  display: "Living",
};
export type State = typeof defaults;
export const valid = (v: unknown, max = 1): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;
function requireValid(ok: unknown) {
  if (!ok) throw Error("Invalid OpenVibes data");
}
export function mix(v: Mix): Mix {
  const { version, name, mood, levels, shape, enabled } = v;
  requireValid(
    (version === 1 || version === 2) &&
      typeof name === "string" &&
      name.trim() &&
      name.length <= 60 &&
      Number.isInteger(mood) &&
      valid(mood, version === 1 ? 9 : moods.length - 1),
  );
  for (const [a, n] of [
    [levels, layers.length],
    [shape, controls.length],
  ] as const)
    requireValid(
      Array.isArray(a) && a.length === n && a.every((x) => valid(x)),
    );
  requireValid(
    Array.isArray(enabled) &&
      enabled.length === layers.length &&
      enabled.every((x) => typeof x === "boolean"),
  );
  const base = { ...factory(mood), name, levels, shape, enabled };
  if (version === 1) return { ...base, world: "Horizon" };
  const {
    algorithm,
    id,
    world,
    intent,
    tempo,
    speed,
    seed,
    energy,
    presence,
    day,
    influence,
  } = v;
  requireValid(
    algorithm === 2 &&
      id === base.id &&
      worlds.includes(world) &&
      intentions.includes(intent) &&
      tempos.includes(tempo) &&
      periods.includes(day) &&
      valid(speed, 180) &&
      speed >= 30 &&
      valid(seed, 4294967295) &&
      Number.isInteger(seed) &&
      valid(energy) &&
      valid(presence) &&
      valid(influence),
  );
  return {
    ...base,
    world,
    intent,
    tempo,
    speed,
    seed,
    energy,
    presence,
    day,
    influence,
  };
}
export function decode(raw: string): State {
  requireValid(raw.length <= 250000);
  const v = JSON.parse(raw);
  if (v.version === 0) return { ...defaults, current: mix(v.current) };
  const { version, current, saved, volume, minutes, fade, theme, motion, eco } =
    v;
  requireValid(
    (version === 1 || (version === 2 && displays.includes(v.display))) &&
      Array.isArray(saved) &&
      saved.length <= 100 &&
      valid(volume) &&
      valid(minutes, 1440) &&
      Number.isInteger(minutes) &&
      valid(fade, 3600) &&
      fade >= 1 &&
      ["Dark", "Light", "System"].includes(theme) &&
      ["System", "Static"].includes(motion) &&
      typeof eco === "boolean",
  );
  return {
    version: 2,
    display: version === 1 ? "Living" : v.display,
    current: mix(current),
    saved: saved.map(mix),
    volume,
    minutes,
    fade,
    theme,
    motion,
    eco,
  };
}
