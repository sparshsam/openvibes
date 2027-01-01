import { test } from "node:test";
import assert from "node:assert/strict";
import { Engine } from "../src/engine.ts";
import { moods, Score } from "../src/score.ts";
import { defaults, factory, decode, mix } from "../src/data.ts";
import {
  intentions,
  tempos,
  worlds,
  resolve,
  daylight,
} from "../src/environment.ts";
import { strike } from "../src/instruments.ts";
import { terrain } from "../src/scenes.ts";
import { discover, SnapshotStore } from "../src/session.ts";
import { Player } from "../src/player.ts";
test("production tick intervals, bounded event state and distinct hour-long traces", () => {
  const traces = new Set(),
    plans = new Set();
  for (const m of moods) {
    const a = new Score(203),
      b = new Score(203);
    let digest = 0,
      previous = -10;
    for (let frame = 0; frame < 3600 * 48000; frame += 512) {
      const t = frame / 48000,
        n = a.tick(t, m, 0.7);
      assert.equal(n, b.tick(t, m, 0.7));
      if (n) {
        assert.ok(t - previous > 0.14);
        previous = t;
        digest = Math.imul(digest ^ frame ^ n, 16777619);
      }
      if (frame % 65536 === 0) {
        assert.deepEqual(a.notes, b.notes);
        assert.equal(a.notes.length, 3);
        assert.ok(a.next > t && a.next - t <= 100);
      }
    }
    traces.add(digest);
    plans.add(
      JSON.stringify([m.voice, m.route, m.pattern, m.intervals, m.bpm]),
    );
  }
  assert.equal(plans.size, moods.length);
  assert.equal(traces.size, moods.length);
});
test("every instrument remains finite, bounded and starts at zero", () => {
  for (const m of moods) {
    assert.equal(Math.abs(strike(m.voice, 1, 0, 1.5)), 0);
    for (let i = 0; i < 10000; i++)
      assert.ok(Math.abs(strike(m.voice, i * 0.18, i / 1000, 1.5)) < 3);
  }
});
test("world, tempo and intention targets stay bounded and time is optional", () => {
  for (const world of worlds)
    for (const intent of intentions)
      for (const tempo of tempos)
        for (const [i] of moods.entries()) {
          const c = { ...factory(i), world, intent, tempo };
          const env = resolve(c, 12, 100);
          assert.equal(env.light, 0);
          assert.ok(env.rate > 0 && env.rate <= 4);
          for (const v of [
            env.motion,
            env.warmth,
            env.depth,
            env.energy,
            env.complexity,
          ])
            assert.ok(v >= 0 && v <= 1);
        }
  assert.ok(
    Math.abs(daylight("Local clock", 23.999) - daylight("Local clock", 0)) <
      0.001,
  );
  const c = { ...factory(8), tempo: "Custom", speed: 90, day: "Local clock" };
  assert.equal(resolve(c, 1, 0).rate, 90 / 108);
  assert.equal(resolve(c, 13, 0).rate, 90 / 108);
  assert.ok(resolve(c, 1, 0).energy < resolve(c, 13, 0).energy);
});
test("seeded discovery, backup migration and invalid parameters", () => {
  const saved = discover(12345);
  assert.deepEqual(saved, discover(12345));
  const legacy = {
    version: 1,
    name: "Desk",
    mood: 3,
    levels: factory(3).levels,
    enabled: factory(3).enabled,
    shape: factory(3).shape,
  };
  const s = decode(
    JSON.stringify({
      ...defaults,
      version: 1,
      current: legacy,
      saved: [legacy],
    }),
  );
  assert.equal(s.saved[0].world, "Horizon");
  assert.equal(s.current.id, "focus");
  assert.deepEqual(s.current.levels, legacy.levels);
  assert.deepEqual(decode(JSON.stringify(s)), s);
  for (const change of [
    { id: "fake" },
    { world: "<script>" },
    { seed: Infinity },
    { presence: NaN },
    { speed: -1 },
    { day: "Remote" },
    { algorithm: 1 },
    { energy: 1.01 },
  ])
    assert.throws(() => mix({ ...saved, ...change }));
});
test("stale tab refuses to overwrite external edits or deletion", () => {
  const data = new Map();
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
  } as unknown as Storage;
  const a = new SnapshotStore(),
    b = new SnapshotStore();
  assert.ok(a.save(storage, "one"));
  assert.equal(b.save(storage, "two"), false);
  assert.equal(b.read(storage), "one");
  assert.ok(a.save(storage, null));
  assert.equal(b.save(storage, "three"), false);
});
test("backpressure retains only the latest pending settings", () => {
  const p = new Player("local");
  let sent = 0;
  p.node = {
    port: { postMessage: () => sent++ },
  } as unknown as AudioWorkletNode;
  for (let i = 0; i < 50000; i++) p.send();
  assert.equal(sent, 1);
  assert.ok(p.dirty);
  p.send("pause");
  assert.equal(sent, 2);
});
test("rendering math and absent visual ticks leave music unchanged", () => {
  const x = new Engine(44100, 3),
    y = new Engine(44100, 3);
  for (let i = 0; i < 88200; i++) {
    x.sample();
    if (!(i % 11)) assert.ok(Math.abs(terrain(i * 0.001, i * 0.03, 48)) <= 1);
    y.sample();
    assert.equal(x.left, y.left);
    assert.equal(x.right, y.right);
  }
});
test("multi-rate sustained render, tempo ramp, transition and delay stability", () => {
  for (const rate of [44100, 48000]) {
    const current = factory(8),
      e = new Engine(rate, 77);
    current.enabled.fill(true);
    current.levels.fill(1);
    e.state = { ...defaults, current, volume: 1 };
    let peak = 0,
      maxStep = 0,
      maxDrive = 0,
      prior = 1;
    for (let i = 0; i < rate * 40; i++) {
      if (i === rate * 2) {
        current.tempo = "Custom";
        current.speed = 180;
      }
      if (i === rate * 10)
        assert.ok(Math.abs(e.params.rate - 180 / 108) < 0.01);
      if (i === rate * 18) {
        current.mood = 7;
        current.seed = 77;
      }
      const l = e.left,
        r = e.right;
      e.sample();
      peak = Math.max(peak, Math.abs(e.left), Math.abs(e.right));
      maxStep = Math.max(maxStep, Math.abs(e.left - l), Math.abs(e.right - r));
      maxDrive = Math.max(maxDrive, Math.abs(e.drive));
      if (i % 512 === 0) {
        assert.ok(Math.abs(prior - e.params.rate) < 0.025);
        prior = e.params.rate;
      }
    }
    assert.ok(peak > 0 && peak <= 0.76 && maxStep < 0.23 && maxDrive < 1.6);
    assert.ok(e.delay.every(Number.isFinite));
    assert.ok(e.fields.every((f) => Number.isFinite(f.low + f.mid + f.deep)));
  }
});
