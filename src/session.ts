import { random } from "./random.ts";
import { factory, type Mix } from "./data.ts";
import { moods } from "./score.ts";
import { worlds } from "./environment.ts";

export function discover(seed: number): Mix {
  const pick = random(seed, "interaction.discovery");
  const c = factory(Math.floor(pick() * moods.length));
  const kin = [
    "Aurora",
    "Cosmos",
    "Aurora",
    "Horizon",
    "Monsoon",
    "Ember",
    "Tide",
    "Horizon",
  ];
  if (pick() < 0.46) c.world = kin[worlds.indexOf(c.world)];
  c.tempo =
    pick() < 0.5
      ? "Moderate"
      : ["Sleep", "Read", "Meditate", "Reflect"].includes(c.intent)
        ? "Slow"
        : "Adaptive";
  c.seed = seed;
  c.energy = 0.3 + pick() * 0.4;
  c.presence = 0.4 + pick() * 0.3;
  return c;
}
export function localHour() {
  const date = new Date();
  return date.getHours() + date.getMinutes() / 60;
}
export class SnapshotStore {
  previous: string | null = null;
  read(storage: Storage) {
    this.previous = storage.getItem("openvibes");
    return this.previous;
  }
  save(storage: Storage, value: string | null) {
    if (storage.getItem("openvibes") !== this.previous) return false;
    if (value === null) storage.removeItem("openvibes");
    else storage.setItem("openvibes", value);
    this.previous = value;
    return true;
  }
}
