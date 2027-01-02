import test from "node:test";
import assert from "node:assert/strict";
import { Score, moods, hz, chord, random, layers } from "../src/score.ts";
import { Engine, envelope } from "../src/engine.ts";
import { Nature, sine } from "../src/nature.ts";
import { factory, defaults, decode } from "../src/data.ts";
test("pitch, phases and clock", () => {
  assert.equal(hz(69), 440);
  assert.equal(hz(81), 880);
  assert.equal(sine(0.25), 1);
  assert.deepEqual(chord(moods[0], 0), [50, 54, 57]);
  assert.deepEqual(
    [0, 50, 55, 60, 65].map((t) => envelope(t, 1, 10)),
    [1, 1, 0.5, 0, 0],
  );
  assert.equal(random(2)(), random(2)());
});
for (const [i, m] of moods.entries())
  test(m.name, () => {
    const a = new Score(23),
      b = new Score(23);
    let last = -2;
    for (let t = 0; t < 36000; t++) {
      const n = a.tick(t, m, 0.7);
      assert.equal(n, b.tick(t, m, 0.7));
      assert.ok(a.next > t && a.notes.length === 3);
      for (const k of a.notes)
        assert.ok(k >= 41 && k <= 76 && m.scale.includes((k - m.key) % 12));
      if (n) {
        assert.ok(t > last && n <= 88 && a.notes.includes(n - 12));
        last = t;
      }
    }
    const e = new Engine(24000, 3);
    e.state = { ...defaults, current: factory(i) };
    let dc = 0,
      rms = 0,
      peak = 0,
      step = 0;
    for (let j = 0; j < 96000; j++) {
      const prev = e.left;
      e.sample();
      dc += e.left;
      rms += e.left ** 2;
      peak = Math.max(peak, Math.abs(e.left), Math.abs(e.right));
      step = Math.max(step, Math.abs(e.left - prev));
    }
    assert.ok(
      peak < 0.76 &&
        Math.abs(dc / 96000) < 0.002 &&
        rms / 96000 > 1e-7 &&
        step < 0.2,
    );
  });
test("environment stability and spectral tilt", () => {
  const tilt = [];
  for (let i = 2; i < layers.length; i++) {
    const f = new Nature(4, 48000);
    let total = 0,
      diff = 0,
      last = 0;
    for (let j = 0; j < (i === 9 ? 4800000 : 240000); j++) {
      const x = f.sample(i, j / 48000, 0.6);
      total += x * x;
      diff += (x - last) ** 2;
      last = x;
    }
    assert.ok(total > 0 && total < 240000);
    tilt.push(diff / total);
  }
  assert.ok(tilt[9] > tilt[10] && tilt[10] > tilt[11]);
});
test("session fades and overload", () => {
  const e = new Engine(16000, 3),
    current = factory();
  current.enabled.fill(true);
  current.levels.fill(1);
  e.state = { ...defaults, current, volume: 1, minutes: 1 };
  for (let i = 0; i < 961000; i++) {
    if (i === 20000) current.mood = 3;
    e.sample();
    assert.ok(Math.abs(e.left) <= 0.76 && Math.abs(e.right) <= 0.76);
  }
  assert.equal(e.left, 0);
  assert.equal(e.playing, false);
});
test("storage boundary", () => {
  assert.deepEqual(decode(JSON.stringify(defaults)), defaults);
  assert.deepEqual(
    decode(JSON.stringify({ version: 0, current: factory() })),
    defaults,
  );
  for (const v of [
    "{",
    "null",
    JSON.stringify({ ...defaults, volume: 3 }),
    JSON.stringify({ ...defaults, current: { ...factory(), levels: [null] } }),
    JSON.stringify({ ...defaults, saved: [{}] }),
  ])
    assert.throws(() => decode(v));
});
test("silence, drone spectrum and smooth layer switching", () => {
  const e = new Engine(48000, 44),
    current = factory();
  current.enabled.fill(false);
  e.state = { ...defaults, current };
  for (let i = 0; i < 48000; i++) {
    e.sample();
    assert.equal(e.left, 0);
  }
  current.enabled[1] = true;
  current.levels[1] = 1;
  let root = 0,
    high = 0;
  for (let i = 0; i < 96000; i++) {
    const prev = e.left;
    e.sample();
    assert.ok(Math.abs(e.left - prev) < 0.01);
    if (i >= 48000) {
      root += e.left * sine((i * hz(moods[0].key - 12)) / 48000);
      high += e.left * sine((i * 4200) / 48000);
    }
  }
  assert.ok(Math.abs(root) > 100 * Math.abs(high));
});
test("expanded palette renders safely across sample rates", () => {
  for (const rate of [16000, 22050, 24000, 44100]) {
    for (const mood of [1, 8, 13, 21]) {
      const current = factory(mood);
      current.enabled.fill(true);
      current.levels.fill(1);
      current.shape = [0.8, 0.9, 0.6, 0.2, 0.7, 0.8];
      const e = new Engine(rate, 5);
      e.state = { ...defaults, current, volume: 0.8 };
      let peak = 0,
        step = 0,
        prev = 0,
        dc = 0;
      const n = Math.floor(rate * 1.5);
      for (let i = 0; i < n; i++) {
        e.sample();
        assert.ok(Number.isFinite(e.left + e.right));
        peak = Math.max(peak, Math.abs(e.left), Math.abs(e.right));
        step = Math.max(step, Math.abs(e.left - prev));
        prev = e.left;
        dc += e.left;
      }
      assert.ok(peak > 0 && peak <= 0.76, `${mood}@${rate} peak ${peak}`);
      assert.ok(step < 0.3, `${mood}@${rate} step ${step}`);
      assert.ok(Math.abs(dc / n) < 0.002, `${mood}@${rate} dc ${dc / n}`);
    }
  }
});
