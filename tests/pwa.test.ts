import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync as read } from "node:fs";
import { runInNewContext } from "node:vm";

const file = (path: string) =>
  read(new URL("../" + path, import.meta.url), "utf8");
const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";

test("manifest describes a standalone, self-contained installable app", () => {
  const manifest = JSON.parse(file("public/manifest.webmanifest"));
  assert.equal(manifest.name, "OpenVibes by Kovina");
  assert.equal(manifest.short_name, "OpenVibes");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.scope, "/");
  assert.equal(manifest.id, "/");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.orientation, "any");
  assert.equal(manifest.lang, "en");
  assert.equal(manifest.dir, "ltr");
  assert.deepEqual(manifest.launch_handler, { client_mode: "focus-existing" });
  assert.ok(manifest.categories.length);
  assert.ok(manifest.description.length);
  const icons = manifest.icons;
  assert.ok(
    icons.some((i: any) => i.sizes === "192x192" && i.purpose === "any"),
  );
  assert.ok(
    icons.some(
      (i: any) => i.sizes === "512x512" && i.purpose === "any maskable",
    ),
  );
  for (const icon of icons) {
    assert.ok(icon.src.startsWith("/"));
    assert.ok(icon.type === "image/png");
  }
  for (const path of [
    "public/192.png",
    "public/512.png",
    "public/apple-touch-icon.png",
    "public/favicon.ico",
  ])
    assert.ok(existsSync(new URL("../" + path, import.meta.url)), path);
});

test("index.html keeps third-party origins out and covers standalone viewports", () => {
  const html = file("index.html");
  assert.ok(html.includes('lang="en"'));
  assert.ok(html.includes("viewport-fit=cover"));
  assert.ok(html.includes("interactive-widget=resizes-content"));
  assert.ok(html.includes('name="color-scheme" content="dark light"'));
  assert.ok(html.includes('name="theme-color" content="#000000"'));
  assert.ok(html.includes('name="apple-mobile-web-app-capable" content="yes"'));
  assert.ok(html.includes('name="mobile-web-app-capable" content="yes"'));
  assert.ok(html.includes('rel="manifest" href="/manifest.webmanifest"'));
  assert.ok(html.includes('rel="canonical" href="https://vibes.kovina.org/"'));
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]);
  for (const tag of links) {
    const href = /href="([^"]+)"/.exec(tag)?.[1] ?? "";
    assert.ok(href.length > 0, tag);
    if (href.startsWith("https://")) assert.ok(tag.includes('rel="canonical"'));
    else assert.ok(href.startsWith("/"), tag);
  }
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.ok(scripts[0][0].includes('type="module" src="/src/main.tsx"'));
  assert.equal(scripts[0][1].trim(), "");
  assert.equal(/<(?:img|iframe|audio|video)\b/i.test(html), false);
  assert.equal(/@import|url\(["']?https?:/i.test(html), false);
});

test("security headers stay strict and consistent between hosting configs", () => {
  const raw = file("public/_headers");
  const blocks = new Map<string, Map<string, string>>();
  let current = "";
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    if (!line.startsWith(" ")) {
      current = line.trim();
      blocks.set(current, new Map());
    } else {
      const index = line.indexOf(":");
      blocks
        .get(current)!
        .set(line.slice(0, index).trim(), line.slice(index + 1).trim());
    }
  }
  const base = blocks.get("/*")!;
  assert.equal(base.get("Content-Security-Policy"), CSP);
  assert.equal(base.get("Referrer-Policy"), "no-referrer");
  assert.equal(
    base.get("Permissions-Policy"),
    "microphone=(), camera=(), geolocation=()",
  );
  assert.equal(base.get("X-Content-Type-Options"), "nosniff");
  assert.equal(base.get("Cache-Control"), "no-cache");
  assert.equal(
    blocks.get("/assets/*")!.get("Cache-Control"),
    "public, max-age=31536000, immutable",
  );
  const swHeaders = blocks.get("/sw.js")!;
  assert.equal(swHeaders.get("Cache-Control"), "no-cache");
  assert.equal(swHeaders.get("Service-Worker-Allowed"), "/");

  const vercel = JSON.parse(file("vercel.json"));
  const vercelHeaders = new Map<string, Map<string, string>>();
  for (const rule of vercel.headers) {
    const map = new Map<string, string>();
    for (const header of rule.headers) map.set(header.key, header.value);
    vercelHeaders.set(rule.source, map);
  }
  const all = vercelHeaders.get("/(.*)")!;
  assert.equal(all.get("Content-Security-Policy"), CSP);
  assert.equal(all.get("Referrer-Policy"), "no-referrer");
  assert.equal(
    all.get("Permissions-Policy"),
    "microphone=(), camera=(), geolocation=()",
  );
  assert.equal(all.get("X-Content-Type-Options"), "nosniff");
  assert.equal(
    vercelHeaders.get("/assets/(.*)")!.get("Cache-Control"),
    "public,max-age=31536000,immutable",
  );
  assert.equal(vercelHeaders.get("/sw.js")!.get("Service-Worker-Allowed"), "/");
  assert.equal(vercelHeaders.get("/sw.js")!.get("Cache-Control"), "no-cache");
  assert.equal(vercelHeaders.get("/")!.get("Cache-Control"), "no-cache");
  assert.deepEqual(
    vercel.rewrites
      .map((r: any) => [r.source, r.destination])
      .sort((a: any, b: any) => a[0].localeCompare(b[0])),
    [
      ["/privacy", "/privacy.html"],
      ["/terms", "/terms.html"],
    ],
  );
  assert.ok(!JSON.stringify(vercel).includes("unsafe-eval"));
});

test("service worker installs core, keeps optional worlds and updates explicitly", async () => {
  const source = file("scripts/sw.js");
  const installBlock = source.slice(
    source.indexOf('addEventListener("install"'),
    source.indexOf('addEventListener("activate"'),
  );
  assert.ok(installBlock.includes("cache.addAll"));
  assert.ok(!installBlock.includes("skipWaiting"));
  assert.ok(source.includes('e.data === "skip-waiting"'));
  assert.ok(source.includes("self.skipWaiting()"));
  assert.ok(source.includes('e.data === "keep-scenes"'));
  assert.ok(source.includes('"/privacy": "/privacy.html"'));
  assert.ok(source.includes('"/terms": "/terms.html"'));

  const core = [
    "/index.html",
    "/assets/index-abc.js",
    "/privacy.html",
    "/terms.html",
  ];
  const optional = ["/assets/scenes-abc.js", "/licenses.txt"];
  const script =
    'const version="openvibes-v0.2.0-test",files=' +
    JSON.stringify(core) +
    ",optional=" +
    JSON.stringify(optional) +
    ";\n" +
    source;
  const listeners: Record<string, (event: any) => void> = {};
  const storage = new Map<string, any>();
  let coreInstalled: string[] | undefined;
  let claimed = false,
    skipped = false;
  let failPut: string | null = null;
  const removed: string[] = [];
  const cache = {
    addAll: async (paths: string[]) => {
      coreInstalled = paths;
    },
    match: async (path: string) => {
      const hit = storage.get(path);
      return hit
        ? typeof hit.clone === "function"
          ? hit.clone()
          : hit
        : undefined;
    },
    put: async (path: string, response: any) => {
      if (failPut === path) throw new Error("quota");
      storage.set(path, response);
    },
  };
  let fetchCalls = 0;
  let rejectFetch = false;
  let nextResponse: () => any = () =>
    new Response("export {}", {
      headers: { "Content-Type": "application/javascript" },
    });
  runInNewContext(script, {
    URL,
    fetch: async (path: string) => {
      fetchCalls++;
      if (rejectFetch) throw new Error("offline");
      return path === "/licenses.txt"
        ? new Response("GPL notices", {
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        : nextResponse();
    },
    Response,
    Headers,
    caches: {
      open: async () => cache,
      keys: async () => ["other", "openvibes-old", "openvibes-v0.2.0-old"],
      delete: async (key: string) => {
        removed.push(key);
      },
    },
    self: {
      location: { origin: "https://example.org" },
      clients: {
        claim: async () => {
          claimed = true;
        },
      },
      addEventListener: (name: string, callback: (event: any) => void) => {
        listeners[name] = callback;
      },
      skipWaiting: async () => {
        skipped = true;
      },
    },
  });
  let task: Promise<unknown> | undefined;
  const event = {
    waitUntil: (promise: Promise<unknown>) => {
      task = promise;
    },
  };
  const dispatchFetch = (path: string, method = "GET") => {
    let responded: Promise<any> | undefined;
    listeners.fetch({
      request: { url: "https://example.org" + path, method },
      respondWith: (promise: Promise<any>) => {
        responded = promise;
      },
    });
    return responded;
  };

  // Install precaches core only, issues no network fetches beyond addAll and
  // never activates early.
  listeners.install(event);
  await task;
  assert.deepEqual([...(coreInstalled ?? [])], core);
  assert.equal(skipped, false);
  assert.equal(fetchCalls, 0);
  assert.equal(claimed, false);

  // Activate claims clients and removes only older OpenVibes caches.
  listeners.activate(event);
  await task;
  assert.equal(claimed, true);
  assert.deepEqual(removed, ["openvibes-old", "openvibes-v0.2.0-old"]);

  storage.set("/index.html", new Response("index-core"));
  storage.set("/assets/index-abc.js", new Response("core-js"));
  storage.set("/privacy.html", new Response("privacy"));
  storage.set("/terms.html", new Response("terms"));

  // Non-GET, cross-origin and unknown paths are left to the network.
  assert.equal(dispatchFetch("/index.html", "POST"), undefined);
  let responded: Promise<any> | undefined;
  listeners.fetch({
    request: { url: "https://other.example/index.html", method: "GET" },
    respondWith: (promise: Promise<any>) => {
      responded = promise;
    },
  });
  assert.equal(responded, undefined);
  assert.equal(dispatchFetch("/unknown"), undefined);

  // Cached core, root mapping and offline aliases resolve without network.
  const before = fetchCalls;
  assert.equal(await (await dispatchFetch("/")).text(), "index-core");
  assert.equal(await (await dispatchFetch("/?ref=pwa")).text(), "index-core");
  assert.equal(await (await dispatchFetch("/privacy")).text(), "privacy");
  assert.equal(await (await dispatchFetch("/terms")).text(), "terms");
  assert.equal(fetchCalls, before);

  // Optional scene pack is fetched once and cached only when JavaScript.
  const scene = "/assets/scenes-abc.js";
  const fresh = dispatchFetch(scene);
  assert.ok(fresh);
  assert.equal(await (await fresh).text(), "export {}");
  assert.ok(storage.has(scene));
  assert.equal(await (await dispatchFetch(scene)).text(), "export {}");
  assert.equal(fetchCalls, before + 1);
  storage.delete(scene);
  nextResponse = () =>
    new Response("<!doctype html>", {
      headers: { "Content-Type": "text/html" },
    });
  assert.equal(await (await dispatchFetch(scene)).text(), "<!doctype html>");
  assert.equal(storage.has(scene), false);

  // A failed cache write under storage pressure does not break the response.
  nextResponse = () =>
    new Response("export const x = 1;", {
      headers: { "Content-Type": "application/javascript" },
    });
  failPut = scene;
  assert.equal(
    await (await dispatchFetch(scene)).text(),
    "export const x = 1;",
  );
  assert.equal(storage.has(scene), false);
  failPut = null;

  // Legal notices are on-demand optional assets: cached when opened online.
  const notices = dispatchFetch("/licenses.txt");
  assert.ok(notices);
  assert.equal(await (await notices).text(), "GPL notices");
  assert.ok(storage.has("/licenses.txt"));

  // keep-scenes prewarms optional worlds only (legal notices stay strictly
  // on-demand) and tolerates failed fetches.
  storage.clear();
  listeners.message({ data: "keep-scenes", waitUntil: event.waitUntil });
  await task;
  assert.ok(storage.has(scene));
  assert.equal(storage.has("/licenses.txt"), false);
  storage.delete(scene);
  rejectFetch = true;
  const failed = dispatchFetch(scene);
  assert.ok(failed);
  await assert.rejects(failed);
  rejectFetch = false;

  // Explicit activation message is the only path that triggers skipWaiting.
  assert.equal(skipped, false);
  listeners.message({ data: "skip-waiting" });
  assert.equal(skipped, true);
});

test("service worker harness keeps cache naming, budgets and optional split", () => {
  const shell = file("scripts/shell.mjs");
  for (const fragment of [
    'startsWith("/assets/scenes-")',
    "social-preview.png",
    "_headers",
    "gzipSync",
    "openvibes-v",
    'hash.digest("hex").slice(0, 16)',
    "30000",
    "180000",
    "files=",
    "optional=",
    "worklet",
    'as="font"',
  ])
    assert.ok(shell.includes(fragment), fragment);
  assert.ok(shell.includes("all.filter((f) => !optional.includes(f))"));
  const verify = file("scripts/verify.mjs");
  for (const fragment of [
    "default-src 'self'",
    "viewport-fit=cover",
    "launch_handler",
    "keep-scenes",
    "skip-waiting",
    "openvibes-old",
    '"/privacy"',
    '"/terms"',
    "scenes-",
    "worklet",
  ])
    assert.ok(verify.includes(fragment), fragment);
});

test("offline static pages exist and are self-contained", () => {
  for (const name of ["privacy.html", "terms.html", "404.html"]) {
    const path = "public/" + name;
    assert.ok(existsSync(new URL("../" + path, import.meta.url)), path);
    const html = file(path);
    assert.ok(html.includes('lang="en"'));
    assert.ok(html.includes('name="viewport"'));
    assert.equal(/<script\b/i.test(html), false);
    assert.equal(/<(?:link|img|iframe|audio|video)\b/i.test(html), false);
    assert.equal(/@import/.test(html), false);
    assert.ok(html.includes('href="/"'));
  }
  const privacy = file("public/privacy.html");
  assert.ok(privacy.includes("/"));
  const notFound = file("public/404.html");
  assert.ok(notFound.includes('name="robots" content="noindex"'));
});

test("experience CSS uses safe areas and existing tokens without third-party assets", () => {
  const shell = file("src/style.css") + file("src/experience.css");
  assert.ok(shell.includes("env(safe-area-inset-top)"));
  assert.ok(shell.includes("env(safe-area-inset-bottom)"));
  assert.ok(shell.includes("env(safe-area-inset-left)"));
  assert.ok(shell.includes("env(safe-area-inset-right)"));
  const css = file("src/experience.css");
  assert.equal(/@import|https?:\/\//.test(css), false);
  assert.equal(/--(?:bg|ink|muted|line|mint|accent)\s*:/.test(css), false);
  assert.equal(/outline\s*:\s*none/.test(css), false);
  // Immersive controls wrap on narrow phones instead of overflowing.
  assert.match(css, /\.immersive \.row\s*\{[^}]*flex-wrap:\s*wrap/);
  const main = file("src/main.tsx");
  const style = main.indexOf('import "./style.css"');
  const experience = main.indexOf('import "./experience.css"');
  assert.ok(style >= 0 && experience > style);
});
