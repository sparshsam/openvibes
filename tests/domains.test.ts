import test from "node:test";
import assert from "node:assert/strict";
import { random } from "../src/random.ts";
import { Engine } from "../src/engine.ts";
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
