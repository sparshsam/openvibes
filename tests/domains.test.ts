import test from "node:test";
import assert from "node:assert/strict";
import { random } from "../src/random.ts";
import { Engine } from "../src/engine.ts";
import { moods } from "../src/score.ts";
import { defaults, factory } from "../src/data.ts";
test("domain separation and old one-draw correlation regression", () => {
  const a = new Engine(48000, 123),
    music = random(42, "audio.score"),
    copy = random(42, "audio.score"),
    visual = random(42, "visual");
  a.fields[11].rng();
  let cross = 0;
  for (let i = 0; i < 10000; i++) {
    visual();
    assert.equal(music(), copy());
    cross += (a.fields[11].rng() - 0.5) * (a.fields[12].rng() - 0.5);
  }
  assert.ok(Math.abs(cross / 10000) < 0.005);
});

test("expanded palette keeps deterministic score and nature streams untouched", () => {
  const N = 24000;
  const full = new Engine(24000, 99);
  full.state = { ...defaults, current: factory(8) };
  const fullSamples = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    full.sample();
    fullSamples[i] = full.left;
  }
  const mood = moods[8] as (typeof moods)[number] & {
    pad?: false;
    accent?: false;
    bass?: false;
    percussion?: false;
  };
  const saved = { ...mood };
  let difference = 0;
  try {
    mood.pad = false;
    mood.accent = false;
    mood.bass = false;
    mood.percussion = false;
    const plain = new Engine(24000, 99);
    plain.state = { ...defaults, current: factory(8) };
    for (let i = 0; i < N; i++) {
      plain.sample();
      difference += Math.abs(fullSamples[i] - plain.left);
      assert.ok(Number.isFinite(fullSamples[i]) && Number.isFinite(plain.left));
    }
    assert.deepEqual(full.score.notes, plain.score.notes);
    assert.equal(full.score.step, plain.score.step);
    assert.equal(full.score.rng(), plain.score.rng());
    assert.equal(full.variation(), plain.variation());
    for (let i = 0; i < full.fields.length; i++)
      assert.equal(full.fields[i].rng(), plain.fields[i].rng(), `nature ${i}`);
    assert.ok(difference > 1e-3, `palette should change audio (${difference})`);
  } finally {
    for (const key of Object.keys(mood))
      delete (mood as Record<string, unknown>)[key];
    Object.assign(mood, saved);
  }
  const a = new Engine(24000, 99),
    b = new Engine(24000, 99);
  a.state = { ...defaults, current: factory(8) };
  b.state = { ...defaults, current: factory(8) };
  for (let i = 0; i < 5000; i++) {
    a.sample();
    b.sample();
    assert.equal(a.left, b.left);
    assert.equal(a.right, b.right);
  }
});
