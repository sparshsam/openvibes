import { sine } from "./nature.ts";
import type { Voice } from "./arrangements.ts";
export function strike(voice: Voice, p: number, t: number, brightness: number) {
  const fundamental = sine(p);
  let attack = 0.018,
    decay = 1.1,
    x = fundamental;
  switch (voice) {
    case "glass":
      x +=
        brightness *
        (0.44 * sine(p * 2.007) + 0.23 * sine(p * 3.91) * Math.exp(-2 * t));
      decay = 0.62;
      break;
    case "felt":
      x +=
        brightness *
        (0.33 * sine(p * 2.002) + 0.18 * sine(p * 3.009)) *
        Math.exp(-2.4 * t);
      attack = 0.012;
      decay = 0.88;
      break;
    case "pluck":
      x +=
        brightness *
        (0.5 * sine(p * 2) + 0.27 * sine(p * 3) + 0.17 * sine(p * 4)) *
        Math.exp(-6 * t);
      attack = 0.007;
      decay = 2.4;
      break;
    case "tines":
      x = sine(p + 0.18 * brightness * sine(p * 2) * Math.exp(-3 * t));
      decay = 1.3;
      break;
    case "mallet":
      x += brightness * 0.42 * sine(p * 3.98) * Math.exp(-10 * t);
      decay = 4.4;
      attack = 0.006;
      break;
    case "reed":
      x += brightness * 0.24 * sine(3 * p + 0.04 * sine(t * 4));
      attack = 0.58;
      decay = 0.68;
      break;
    case "bowl":
      x =
        0.62 * fundamental +
        0.38 * sine(p * 1.003) +
        brightness * 0.23 * sine(2.72 * p);
      attack = 0.17;
      decay = 0.28;
      break;
    case "choir":
      x =
        0.5 * fundamental +
        0.5 * sine(p * 0.997) +
        0.27 * brightness * sine(p * 2.003);
      attack = 1.4;
      decay = 0.39;
      break;
    case "bass":
      x += 0.22 * brightness * sine(p * 2);
      attack = 0.04;
      decay = 1.9;
  }
  return Math.min(1, t / attack) * Math.exp(-t * decay) * x;
}
