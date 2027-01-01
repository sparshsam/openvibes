import { test } from "node:test";
import assert from "node:assert/strict";
import { Player } from "../src/player.ts";
import { decode, defaults, factory } from "../src/data.ts";
test("reusable transport, stale events, interruptions and failure recovery", async () => {
  let contexts = 0,
    nodes = 0,
    disconnected = 0,
    fail = false;
  class Context {
    constructor() {
      contexts++;
    }
    state = "running";
    audioWorklet = {
      addModule: async () => {
        if (fail) throw Error();
      },
    };
    async resume() {
      this.state = "running";
    }
    async suspend() {
      this.state = "suspended";
    }
    async close() {
      this.state = "closed";
    }
  }
  class Output {
    constructor() {
      nodes++;
    }
    connect() {}
    disconnect() {
      disconnected++;
    }
    port = { postMessage() {}, close() {} };
  }
  Object.assign(globalThis, {
    AudioContext: Context,
    AudioWorkletNode: Output,
  });
  const p = new Player("local");
  await Promise.all([p.play(), p.play()]);
  assert.equal(nodes, 1);
  p.pause();
  const old = p.serial;
  await p.play();
  const reply = (serial: number) =>
    p.node?.port.onmessage?.call(
      p.node.port,
      new MessageEvent("message", { data: { paused: true, serial } }),
    );
  reply(old);
  assert.ok(p.active);
  p.pause(true);
  reply(p.serial);
  assert.equal(disconnected, 1);
  await p.play();
  assert.equal(contexts, 1);
  await p.context!.suspend();
  p.context!.onstatechange?.call(p.context!, new Event("statechange"));
  assert.ok(!p.active && !p.node);
  fail = true;
  await p.play();
  assert.equal(p.context, undefined);
  fail = false;
  await p.play();
  assert.ok(p.active);
  p.reset();
});
test("custom backups preserve edits and reject unsafe parameters", () => {
  const custom = factory(9);
  custom.name = "Library";
  custom.enabled.fill(true);
  custom.levels.fill(0.3);
  const state = { ...defaults, saved: [custom] };
  assert.deepEqual(decode(JSON.stringify(state)), state);
  for (const corrupt of [
    { shape: Array(6).fill(1.1) },
    { name: " " },
    { version: 3 },
    { enabled: Array(14).fill("yes") },
    { mood: 10 },
  ]) {
    assert.throws(() =>
      decode(
        JSON.stringify({ ...defaults, saved: [{ ...custom, ...corrupt }] }),
      ),
    );
  }
  assert.throws(() => decode(" ".repeat(250001)));
});
