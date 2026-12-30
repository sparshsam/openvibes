import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { readFileSync as read, readdirSync } from "node:fs";
import { defaults } from "../src/data.ts";
const worker = readdirSync("dist/assets").find((f) => f.startsWith("worklet"));
let Instrument;
const replies = [];
runInNewContext(read("dist/assets/" + worker, "utf8"), {
  sampleRate: 48000,
  AudioWorkletProcessor: class {
    port = { postMessage: (m) => replies.push(m) };
  },
  registerProcessor(name, type) {
    assert.equal(name, "instrument");
    Instrument = type;
  },
});
const instance = new Instrument();
const send = (action) =>
  instance.port.onmessage({ data: { action, state: defaults, serial: 1 } });
const block = () => {
  const stereo = [new Float32Array(128), new Float32Array(128)];
  assert.equal(instance.process([], [stereo]), true);
  return stereo[0];
};
assert.ok(block().every((n) => n === 0));
send("play");
for (let i = 0; i < 375; i++) block();
assert.equal(replies.at(-1).elapsed, 1);
assert.ok(block().some((n) => n !== 0));
send("pause");
for (let i = 0; i < 70; i++) block();
assert.equal(replies.at(-1).paused, true);
assert.ok(block().every((n) => n === 0));
send("play");
assert.ok(block().some((n) => n !== 0));
send("dispose");
assert.equal(
  instance.process([], [[new Float32Array(128), new Float32Array(128)]]),
  false,
);
const manifest = JSON.parse(read("dist/manifest.webmanifest"));
const sw = read("dist/sw.js", "utf8");
for (const f of [
  "/index.html",
  "/assets/" + worker,
  ...manifest.icons.map((i) => i.src),
]) {
  assert.ok(read("dist" + f).length);
  assert.ok(sw.includes(JSON.stringify(f)));
}
console.log("Built worklet lifecycle and offline inventory passed");
