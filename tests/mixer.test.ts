import { test } from "node:test";
import assert from "node:assert/strict";
import { Engine } from "../src/engine.ts";
import { moods, controls, layers } from "../src/score.ts";
import { factory, defaults } from "../src/data.ts";
import { resolve, worlds } from "../src/environment.ts";

const rate = 16000;
function render(
  mood: number,
  mutate: (mix: ReturnType<typeof factory>) => void = () => {},
  hour = 12,
  seconds = 5,
  sampleRate = rate,
) {
  const current = factory(mood);
  mutate(current);
  const engine = new Engine(sampleRate, 3);
  engine.state = { ...defaults, current };
  engine.hour = hour;
  const warm = Math.floor(sampleRate * 1.5);
  const length = warm + Math.floor(sampleRate * seconds);
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    engine.sample();
    out[i] = engine.left;
  }
  return out.subarray(warm);
}
function relativeDifference(a: Float32Array, b: Float32Array) {
  let signal = 0,
    difference = 0;
  for (let i = 0; i < a.length; i++) {
    signal += a[i] * a[i];
    difference += (a[i] - b[i]) ** 2;
  }
  return 10 * Math.log10((difference + 1e-20) / (signal + 1e-20));
}
function rms(x: Float32Array) {
  let sum = 0;
  for (const v of x) sum += v * v;
  return Math.sqrt(sum / x.length);
}
// A change counts as audible/numerically effective when the waveform energy
// difference is at least 1% of the reference signal energy (-20 dB).
const EFFECTIVE = -20;

test("every character control changes rendered audio on a representative mix", () => {
  const base = render(0);
  assert.ok(rms(base) > 0.001);
  for (let i = 0; i < controls.length; i++) {
    const low = render(0, (c) => (c.shape[i] = 0));
    const high = render(0, (c) => (c.shape[i] = 1));
    const change = relativeDifference(low, high);
    assert.ok(
      change > EFFECTIVE,
      `${controls[i]} should audibly change output (${change.toFixed(1)} dB)`,
    );
  }
});

test("extended mixer controls affect their mapped targets", () => {
  const musicOnly = (c: ReturnType<typeof factory>) => {
    c.enabled = c.enabled.map((_, i) => i === 0);
    c.levels = c.levels.map((_, i) => (i === 0 ? 0.7 : 0));
  };
  const presenceLow = render(0, (c) => {
    musicOnly(c);
    c.presence = 0;
  });
  const presenceHigh = render(0, (c) => {
    musicOnly(c);
    c.presence = 1;
  });
  assert.ok(relativeDifference(presenceLow, presenceHigh) > EFFECTIVE);

  const energyLow = render(0, (c) => (c.energy = 0));
  const energyHigh = render(0, (c) => (c.energy = 1));
  assert.ok(relativeDifference(energyLow, energyHigh) > EFFECTIVE);

  const noInfluence = render(
    0,
    (c) => {
      c.day = "Morning";
      c.influence = 0;
    },
    12,
  );
  const fullInfluence = render(
    0,
    (c) => {
      c.day = "Morning";
      c.influence = 1;
    },
    12,
  );
  assert.ok(relativeDifference(noInfluence, fullInfluence) > EFFECTIVE);

  const still = render(0, (c) => (c.tempo = "Still"));
  const fast = render(0, (c) => (c.tempo = "Fast"));
  assert.ok(relativeDifference(still, fast) > EFFECTIVE);

  // Worlds carry distinct audible depth/warmth offsets in resolve().
  const horizon = resolve(factory(0), 12, 0);
  for (const world of worlds.slice(1)) {
    const target = resolve({ ...factory(0), world }, 12, 0);
    assert.ok(
      target.depth !== horizon.depth || target.warmth !== horizon.warmth,
      world,
    );
  }
  // World offsets are subtle mix adjustments, so assert a nonzero audio change.
  const aurora = render(0, (c) => (c.world = "Aurora"));
  assert.ok(relativeDifference(render(0), aurora) > -60);
});

test("every layer produces audio and disabling all layers is silent", () => {
  for (let i = 0; i < layers.length; i++) {
    const only = render(
      0,
      (c) => {
        c.enabled = c.enabled.map((_, j) => j === i);
        c.levels = c.levels.map((_, j) => (j === i ? 0.4 : 0));
      },
      12,
      10,
      24000,
    );
    assert.ok(rms(only) > 1e-4, layers[i]);
  }
  const silent = render(0, (c) => {
    c.enabled = c.enabled.map(() => false);
    c.levels = c.levels.map(() => 0);
  });
  assert.ok(rms(silent) < 1e-9);
});

test("documented inert contexts match hints: no nature layer or no phrases", () => {
  const musicOnly = (c: ReturnType<typeof factory>) => {
    c.enabled = c.enabled.map((_, i) => i === 0);
    c.levels = c.levels.map((_, i) => (i === 0 ? 0.7 : 0));
  };
  const envLow = render(0, (c) => {
    musicOnly(c);
    c.shape[2] = 0;
  });
  const envHigh = render(0, (c) => {
    musicOnly(c);
    c.shape[2] = 1;
  });
  assert.ok(relativeDifference(envLow, envHigh) < -100);
  const withNature = render(0, (c) => (c.shape[2] = 0));
  const withNatureHigh = render(0, (c) => (c.shape[2] = 1));
  assert.ok(relativeDifference(withNature, withNatureHigh) > EFFECTIVE);

  // Deep Sleep omits articulated phrases (gap 0); presence must be inert.
  const deep = moods.findIndex((m) => m.name === "Deep Sleep");
  assert.equal(moods[deep].gap, 0);
  const p0 = render(deep, (c) => {
    musicOnly(c);
    c.presence = 0;
  });
  const p1 = render(deep, (c) => {
    musicOnly(c);
    c.presence = 1;
  });
  assert.ok(relativeDifference(p0, p1) < -100);
});
