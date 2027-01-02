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
assert.equal(manifest.scope, "/");
assert.equal(manifest.start_url, "/");
assert.equal(manifest.id, "/");
assert.equal(manifest.display, "standalone");
assert.equal(manifest.lang, "en");
assert.equal(manifest.launch_handler?.client_mode, "focus-existing");
assert.equal(manifest.orientation, "any");
assert.ok(Array.isArray(manifest.categories) && manifest.categories.length);
assert.ok(
  manifest.icons.some(
    (i) => i.sizes === "512x512" && i.purpose === "any maskable",
  ),
);
const html = read("dist/index.html");
assert.ok(html.includes("viewport-fit=cover"));
assert.ok(html.includes('name="color-scheme"'));
assert.ok(html.includes('name="theme-color"'));
assert.ok(!/<script[^>]+src=["']https?:/i.test(html));
assert.ok(!/<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:/i.test(html));
const headers = read("dist/_headers");
for (const [name, value] of [
  ["Content-Security-Policy", "default-src 'self'"],
  ["Referrer-Policy", "no-referrer"],
  ["Permissions-Policy", "microphone=()"],
  ["X-Content-Type-Options", "nosniff"],
  ["Service-Worker-Allowed", "/"],
])
  assert.ok(headers.includes(name + ": " + value));
const vercel = JSON.parse(read("vercel.json"));
assert.ok(JSON.stringify(vercel).includes("default-src 'self'"));
assert.deepEqual(vercel.rewrites.map((r) => r.source).sort(), [
  "/privacy",
  "/terms",
]);
const sw = read("dist/sw.js", "utf8");
assert.ok(sw.includes('version="openvibes-v'));
assert.ok(sw.includes("skip-waiting") && sw.includes("skipWaiting"));
for (const f of [
  "/index.html",
  "/assets/" + worker,
  "/favicon.ico",
  "/favicon-16x16.png",
  "/favicon-32x32.png",
  "/apple-touch-icon.png",
  "/apple-touch-icon-152x152.png",
  "/mstile-150x150.png",
  ...manifest.icons.map((i) => i.src),
]) {
  assert.ok(read("dist" + f).length);
  assert.ok(sw.includes(JSON.stringify(f)));
}
console.log("Built worklet lifecycle and offline inventory passed");
const listeners = {};
let core,
  claimed = false,
  skipped = false;
const storage = new Map();
const cache = {
  addAll: async (paths) => {
    core = paths;
  },
  match: async (path) => storage.get(path),
  put: async (path, response) => storage.set(path, response),
};
const removed = [];
runInNewContext(sw, {
  URL,
  fetch: async (path) =>
    new Response(path === "/licenses.txt" ? "GPL notices" : "export {}", {
      headers: {
        "Content-Type":
          path === "/licenses.txt"
            ? "text/plain; charset=utf-8"
            : "application/javascript",
      },
    }),
  caches: {
    open: async () => cache,
    keys: async () => ["other", "openvibes-old"],
    delete: async (k) => removed.push(k),
  },
  self: {
    location: { origin: "https://example.org" },
    clients: {
      claim: async () => {
        claimed = true;
      },
    },
    addEventListener: (name, callback) => (listeners[name] = callback),
    skipWaiting: async () => {
      skipped = true;
    },
  },
});
let task;
const event = {
  waitUntil: (p) => {
    task = p;
  },
};
listeners.install(event);
await task;
assert.ok(
  !claimed &&
    core.includes("/assets/" + worker) &&
    !core.some((f) => f.includes("scenes-")) &&
    !core.includes("/licenses.txt"),
);
listeners.activate(event);
await task;
assert.ok(claimed);
assert.deepEqual(removed, ["openvibes-old"]);
listeners.message({ ...event, data: "keep-scenes" });
await task;
assert.equal(storage.size, 1);
assert.equal(storage.has("/licenses.txt"), false);
listeners.message({ data: "skip-waiting" });
assert.ok(skipped);
assert.ok([...storage.keys()].some((k) => k.startsWith("/assets/scenes-")));
// Offline legal-page aliases are served from the cached HTML files.
storage.clear();
storage.set("/privacy.html", new Response("privacy"));
storage.set("/terms.html", new Response("terms"));
let responded;
listeners.fetch({
  request: { url: "https://example.org/privacy", method: "GET" },
  respondWith: (promise) => (responded = promise),
});
assert.equal(await (await responded).text(), "privacy");
responded = undefined;
listeners.fetch({
  request: { url: "https://example.org/terms", method: "GET" },
  respondWith: (promise) => (responded = promise),
});
assert.equal(await (await responded).text(), "terms");
// Legal notices are cached on demand (text/plain) rather than precached.
storage.clear();
listeners.fetch({
  request: { url: "https://example.org/licenses.txt", method: "GET" },
  respondWith: (promise) => (responded = promise),
});
assert.equal(await (await responded).text(), "GPL notices");
assert.ok(storage.has("/licenses.txt"));
console.log(
  "Offline installation, delayed activation and optional cache passed",
);
