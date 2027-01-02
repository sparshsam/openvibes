import { test } from "node:test";
import assert from "node:assert/strict";
import { Player } from "../src/player.ts";
import { defaults } from "../src/data.ts";
import {
  PlaybackAdapter,
  detectCapabilities,
  type AdapterEnv,
  type MediaInfo,
  type MediaSessionLike,
} from "../src/playback.ts";

function mockEnv(options: { throwOnStop?: boolean } = {}) {
  const handlers = new Map<string, (() => void) | null>();
  const audioTypes: string[] = [];
  const audioSession: { type: string } = {
    get type() {
      return audioTypes.at(-1) ?? "auto";
    },
    set type(value: string) {
      audioTypes.push(value);
    },
  };
  const ms: MediaSessionLike = {
    metadata: null,
    playbackState: "none",
    setActionHandler(action, handler) {
      if (options.throwOnStop && action === "stop")
        throw new Error("unsupported");
      handlers.set(action, handler);
    },
  };
  class Metadata {
    init: MediaInfo;
    constructor(init: MediaInfo) {
      this.init = init;
    }
  }
  const env: AdapterEnv = {
    mediaSession: ms,
    audioSession,
    mediaMetadata: Metadata,
  };
  const caps = {
    ios: false,
    standalone: false,
    mediaSession: true,
    mediaMetadata: true,
    audioSession: true,
    backgroundAudio: "likely" as const,
  };
  return { env, ms, audioSession, audioTypes, handlers, caps };
}

test("platform capability detection distinguishes iOS, standalone and APIs", () => {
  const iphone = detectCapabilities({
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
    platform: "iPhone",
    maxTouchPoints: 5,
    mediaSession: {},
    audioSession: {},
  });
  assert.equal(iphone.ios, true);
  assert.equal(iphone.backgroundAudio, "unsupported");
  assert.equal(iphone.mediaSession, true);
  assert.equal(iphone.audioSession, true);

  const ipadDesktop = detectCapabilities(
    {
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15",
      platform: "MacIntel",
      maxTouchPoints: 5,
    },
    { matchMedia: (q: string) => ({ matches: q.includes("standalone") }) },
  );
  assert.equal(ipadDesktop.ios, true);
  assert.equal(ipadDesktop.standalone, true);
  assert.equal(ipadDesktop.mediaSession, false);

  const android = detectCapabilities({
    userAgent: "Mozilla/5.0 (Linux; Android 15) Chrome/143.0 Mobile",
    platform: "Linux armv81",
    maxTouchPoints: 5,
  });
  assert.equal(android.ios, false);
  assert.equal(android.backgroundAudio, "likely");
  assert.equal(
    detectCapabilities(undefined, undefined).backgroundAudio,
    "unknown",
  );
});

test("media session metadata, handlers, state and audio session lifecycle", () => {
  const { env, ms, audioSession, audioTypes, handlers, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  const info: MediaInfo = {
    title: "Deep Sleep",
    artist: "OpenVibes",
    album: "Abyss",
    artwork: [
      { src: "/192.png", sizes: "192x192", type: "image/png" },
      { src: "/512.png", sizes: "512x512", type: "image/png" },
    ],
  };
  adapter.setMetadata(info);
  assert.equal(adapter.hasMetadata(), true);
  const meta = ms.metadata as { init: MediaInfo };
  assert.deepEqual(meta.init, info);
  assert.equal(meta.init.artist, "OpenVibes");
  assert.equal(meta.init.album, "Abyss");

  const calls: string[] = [];
  adapter.attachHandlers({
    play: () => calls.push("play"),
    pause: () => calls.push("pause"),
    stop: () => calls.push("stop"),
    previous: () => calls.push("previous"),
    next: () => calls.push("next"),
  });
  assert.deepEqual([...handlers.keys()].sort(), [
    "nexttrack",
    "pause",
    "play",
    "previoustrack",
    "seekbackward",
    "seekforward",
    "seekto",
    "stop",
  ]);
  for (const action of ["play", "pause", "stop", "previoustrack", "nexttrack"])
    handlers.get(action)!();
  assert.deepEqual(calls, ["play", "pause", "stop", "previous", "next"]);
  for (const blocked of ["seekto", "seekbackward", "seekforward"])
    assert.equal(handlers.get(blocked), null);
  assert.equal(handlers.has("skipad"), false);

  adapter.setPlaying(false, 0);
  assert.equal(ms.playbackState, "none");
  adapter.setPlaying(true);
  assert.equal(ms.playbackState, "playing");
  adapter.setPlaying(false, 42);
  assert.equal(ms.playbackState, "paused");
  adapter.setPlaying(false, 0);
  assert.equal(ms.playbackState, "none");

  adapter.beginSession();
  assert.equal(audioSession.type, "playback");
  adapter.setSessionActive(false);
  assert.equal(audioSession.type, "auto");
  adapter.setSessionActive(true);
  adapter.recoverAudioSession(true);
  assert.deepEqual(audioTypes.slice(-2), ["ambient", "playback"]);
  adapter.recoverAudioSession(false);
  assert.equal(audioTypes.at(-1), "playback");

  adapter.release();
  for (const action of [
    "play",
    "pause",
    "stop",
    "previoustrack",
    "nexttrack",
    "seekbackward",
    "seekforward",
    "seekto",
  ])
    assert.equal(handlers.get(action), null);
  assert.equal(ms.playbackState, "none");
  assert.equal(audioSession.type, "auto");
});

test("refresh re-registers metadata, handlers and state after WebKit clears them", () => {
  const { env, ms, handlers, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  const info: MediaInfo = {
    title: "Energize",
    artist: "OpenVibes",
    album: "Bloom",
    artwork: [{ src: "/512.png", sizes: "512x512", type: "image/png" }],
  };
  const calls: string[] = [];
  adapter.setMetadata(info);
  adapter.attachHandlers({
    play: () => calls.push("play"),
    pause: () => {},
    stop: () => {},
    previous: () => calls.push("prev"),
    next: () => calls.push("next"),
  });
  adapter.setPlaying(true);
  assert.equal(ms.playbackState, "playing");

  // Simulate WebKit clearing Media Session when playback starts/restarts.
  ms.metadata = null;
  ms.playbackState = "none";
  handlers.clear();
  adapter.refresh();
  const meta = ms.metadata as { init: MediaInfo } | null;
  assert.ok(meta);
  assert.equal(meta.init.title, "Energize");
  assert.equal(ms.playbackState, "playing");
  for (const action of ["play", "pause", "stop", "previoustrack", "nexttrack"])
    assert.equal(typeof handlers.get(action), "function");
  for (const blocked of ["seekbackward", "seekforward", "seekto"])
    assert.equal(handlers.get(blocked), null);
  handlers.get("previoustrack")!();
  handlers.get("nexttrack")!();
  assert.deepEqual(calls, ["prev", "next"]);

  // A later metadata change is re-applied by refresh too.
  adapter.setMetadata({ ...info, title: "Calm", album: "Horizon" });
  ms.metadata = null;
  adapter.refresh();
  assert.equal((ms.metadata as { init: MediaInfo }).init.title, "Calm");

  adapter.release();
  handlers.clear();
  adapter.refresh();
  assert.equal(handlers.size, 0);
  assert.equal(ms.metadata, null);
});

test("unsupported APIs degrade without throwing and report platform messages", () => {
  const { env, caps, handlers } = mockEnv({ throwOnStop: true });
  const adapter = new PlaybackAdapter(caps, env);
  assert.doesNotThrow(() =>
    adapter.attachHandlers({
      play: () => {},
      pause: () => {},
      stop: () => {},
    }),
  );
  assert.equal(handlers.has("stop"), false);
  assert.equal(handlers.has("play"), true);

  const bare = new PlaybackAdapter(
    { ...caps, ios: true, mediaSession: false, audioSession: false },
    {},
  );
  assert.doesNotThrow(() =>
    bare.setMetadata({ title: "x", artist: "a", album: "b", artwork: [] }),
  );
  assert.doesNotThrow(() =>
    bare.attachHandlers({ play: () => {}, pause: () => {}, stop: () => {} }),
  );
  assert.doesNotThrow(() => bare.setPlaying(true));
  assert.doesNotThrow(() => bare.beginSession());
  assert.doesNotThrow(() => bare.recoverAudioSession(true));
  assert.doesNotThrow(() => bare.release());
  assert.equal(bare.hasMetadata(), false);
  assert.match(bare.interruptMessage(), /backgrounded/);
  assert.match(adapter.interruptMessage(), /interrupted/);
});

test("output routing connects once and prevents duplicate graphs", () => {
  const destination = { id: "dest" };
  let connects = 0;
  let disconnects = 0;
  const node = {
    connect(dest: unknown) {
      connects++;
      assert.equal(dest, destination);
    },
    disconnect() {
      disconnects++;
    },
  };
  const adapter = new PlaybackAdapter();
  const cleanup = adapter.connectOutput(
    { destination: destination as unknown as AudioDestinationNode },
    node as unknown as AudioNode,
  );
  const again = adapter.connectOutput(
    { destination: destination as unknown as AudioDestinationNode },
    node as unknown as AudioNode,
  );
  assert.equal(connects, 1);
  assert.equal(again, cleanup);
  cleanup();
  cleanup();
  assert.equal(disconnects, 1);
  const cleanup2 = adapter.connectOutput(
    { destination: destination as unknown as AudioDestinationNode },
    node as unknown as AudioNode,
  );
  assert.equal(connects, 2);
  cleanup2();
  assert.equal(disconnects, 2);
});

function mockAudio() {
  let contexts = 0;
  let nodes = 0;
  let connects = 0;
  let disconnects = 0;
  const nodesCreated: {
    port: { postMessage: (m: any) => void; close: () => void };
  }[] = [];
  class Context {
    state = "running";
    destination = { id: "dest" };
    audioWorklet = { addModule: async () => {} };
    constructor() {
      contexts++;
    }
    async resume() {
      this.state = "running";
    }
    async suspend() {
      this.state = "suspended";
    }
    async close() {
      this.state = "closed";
    }
    onstatechange?: () => void;
  }
  class Output {
    port = { postMessage: () => {}, close: () => {} };
    constructor() {
      nodes++;
      nodesCreated.push(this);
    }
    connect() {
      connects++;
    }
    disconnect() {
      disconnects++;
    }
  }
  Object.assign(globalThis, {
    AudioContext: Context,
    AudioWorkletNode: Output,
  });
  return {
    get contexts() {
      return contexts;
    },
    get nodes() {
      return nodes;
    },
    get connects() {
      return connects;
    },
    get disconnects() {
      return disconnects;
    },
    nodesCreated,
  };
}

test("player routes through the adapter, syncs media state and uses interruption message", async () => {
  const audio = mockAudio();
  const { env, ms, audioSession, caps } = mockEnv();
  const adapter = new PlaybackAdapter({ ...caps, ios: true }, env);
  const player = new Player("local", adapter);
  const updates: unknown[][] = [];
  player.update = (...args) => updates.push(args);

  await Promise.all([player.play(), player.play()]);
  assert.equal(audio.nodes, 1);
  assert.equal(audio.connects, 1);
  assert.equal(ms.playbackState, "playing");
  assert.equal(audioSession.type, "playback");

  // Worklet reports progress; pausing preserves a paused system state.
  player.node!.port.onmessage?.call(
    player.node!.port,
    new MessageEvent("message", {
      data: { elapsed: 18, serial: player.serial },
    }),
  );
  player.pause();
  assert.equal(ms.playbackState, "paused");
  assert.equal(audioSession.type, "auto");
  await player.play();
  assert.equal(audio.nodes, 1);
  assert.equal(audio.connects, 1);
  assert.equal(ms.playbackState, "playing");

  // Platform suspension resets with the iOS-specific interruption message.
  await player.context!.suspend();
  player.context!.onstatechange?.call(
    player.context!,
    new Event("statechange"),
  );
  assert.equal(player.active, false);
  assert.equal(audio.disconnects, 1);
  assert.equal(ms.playbackState, "none");
  assert.equal(updates.at(-1)?.[2], adapter.interruptMessage());

  // Starting again creates one new graph and one connection.
  await player.play();
  assert.equal(audio.nodes, 2);
  assert.equal(audio.connects, 2);
  player.reset();
  assert.equal(audio.disconnects, 2);
});

test("sleep timer reconciles against wall-clock time across suspension and pauses", async () => {
  mockAudio();
  const { env, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  let nowSeconds = 0;
  const player = new Player("local", adapter, () => nowSeconds * 1000);
  player.state = { ...defaults, minutes: 1, fade: 5 };
  const updates: unknown[][] = [];
  player.update = (...args) => updates.push(args);

  await player.play();
  assert.equal(player.active, true);
  nowSeconds = 20;
  player.pause();
  assert.equal(player.active, false);
  // A long pause does not count toward the timer.
  nowSeconds = 5000;
  assert.equal(player.reconcileTimer(), false);
  assert.equal(player.active, false);

  await player.play();
  nowSeconds = 5030;
  assert.equal(player.reconcileTimer(), false);
  nowSeconds = 5040;
  assert.equal(player.reconcileTimer(), true);
  assert.equal(player.active, false);
  assert.equal(player.node, undefined);
  assert.equal(updates.at(-1)?.[3], "Sleep timer finished.");
  assert.equal(updates.at(-1)?.[0], false);

  // After expiry the next explicit Play starts a fresh session and timer.
  nowSeconds = 6000;
  await player.play();
  assert.equal(player.active, true);
  nowSeconds = 6010;
  assert.equal(player.reconcileTimer(), false);
  player.reset();
});

test("play refuses to resume a session whose timer expired while suspended", async () => {
  mockAudio();
  const { env, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  let nowSeconds = 0;
  const player = new Player("local", adapter, () => nowSeconds * 1000);
  player.state = { ...defaults, minutes: 1, fade: 5 };
  const updates: unknown[][] = [];
  player.update = (...args) => updates.push(args);
  await player.play();
  // Simulate the platform clearing active without pausing wall time.
  player.active = false;
  nowSeconds = 120;
  const nodesBefore = (player as unknown as { serial: number }).serial;
  await player.play();
  assert.equal(player.active, false);
  assert.equal(player.node, undefined);
  assert.equal(updates.at(-1)?.[3], "Sleep timer finished.");
  assert.ok((player as unknown as { serial: number }).serial > nodesBefore);
});

test("reconciliation is inert without a configured timer or session", async () => {
  mockAudio();
  const { env, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  let nowSeconds = 0;
  const player = new Player("local", adapter, () => nowSeconds * 1000);
  assert.equal(player.reconcileTimer(), false);
  player.state = { ...defaults, minutes: 30 };
  assert.equal(player.reconcileTimer(), false);
  await player.play();
  nowSeconds = 100;
  assert.equal(player.reconcileTimer(), false);
  player.reset();
});

test("worklet-ended sleep timer reports the finished notice and resets cleanly", async () => {
  mockAudio();
  const { env, ms, audioSession, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  const player = new Player("local", adapter);
  player.state = { ...defaults, minutes: 1, fade: 5 };
  const updates: unknown[][] = [];
  player.update = (...args) => updates.push(args);
  await player.play();
  assert.equal(player.active, true);
  assert.equal(ms.playbackState, "playing");
  player.node!.port.onmessage?.call(
    player.node!.port,
    new MessageEvent("message", {
      data: { paused: true, ended: true, serial: player.serial, elapsed: 60 },
    }),
  );
  assert.equal(player.active, false);
  assert.equal(player.node, undefined);
  assert.deepEqual(updates.at(-1), [
    false,
    0,
    undefined,
    "Sleep timer finished.",
  ]);
  assert.equal(ms.playbackState, "none");
  assert.equal(audioSession.type, "auto");
});

test("explicit stop suppresses the finished notice if ended arrives", async () => {
  mockAudio();
  const { env, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  const player = new Player("local", adapter);
  const updates: unknown[][] = [];
  player.update = (...args) => updates.push(args);
  await player.play();
  player.pause(true);
  const node = player.node!;
  node.port.onmessage?.call(
    node.port,
    new MessageEvent("message", {
      data: { paused: true, ended: true, serial: player.serial, elapsed: 60 },
    }),
  );
  assert.equal(player.active, false);
  assert.equal(player.node, undefined);
  assert.equal(updates.at(-1)?.[3], undefined);
});

test("play start immediately re-registers cleared media session state", async () => {
  mockAudio();
  const { env, ms, handlers, caps } = mockEnv();
  const adapter = new PlaybackAdapter(caps, env);
  adapter.setMetadata({
    title: "Calm",
    artist: "OpenVibes",
    album: "Horizon",
    artwork: [{ src: "/192.png", sizes: "192x192", type: "image/png" }],
  });
  adapter.attachHandlers({
    play: () => {},
    pause: () => {},
    stop: () => {},
    previous: () => {},
    next: () => {},
  });
  // WebKit clears registrations as a playback session starts.
  ms.metadata = null;
  ms.playbackState = "none";
  handlers.clear();
  const player = new Player("local", adapter);
  await player.play();
  assert.equal(adapter.hasMetadata(), true);
  assert.equal((ms.metadata as { init: MediaInfo }).init.title, "Calm");
  assert.equal(ms.playbackState, "playing");
  for (const action of ["play", "pause", "stop", "previoustrack", "nexttrack"])
    assert.equal(typeof handlers.get(action), "function");
  for (const blocked of ["seekbackward", "seekforward", "seekto"])
    assert.equal(handlers.get(blocked), null);
  player.reset();
});
