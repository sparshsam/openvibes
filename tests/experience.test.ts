import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync as read } from "node:fs";
import {
  DARK_BG,
  LIGHT_BG,
  elapsedDelta,
  installGuidance,
  journeyStatus,
  matches,
  themeColor,
  updateNeedsConfirm,
  type TimedSegment,
} from "../src/experience.ts";

const file = (path: string) =>
  read(new URL("../" + path, import.meta.url), "utf8");

const timeline: TimedSegment[] = [
  { mood: "calm", startMinute: 0, endMinute: 5 },
  { mood: "focus", startMinute: 5, endMinute: 15 },
  { mood: "deep-sleep", startMinute: 15, endMinute: 30 },
];

test("theme colour follows the selected appearance and system preference", () => {
  assert.equal(themeColor("Dark", false), DARK_BG);
  assert.equal(themeColor("Dark", true), DARK_BG);
  assert.equal(themeColor("Light", false), LIGHT_BG);
  assert.equal(themeColor("Light", true), LIGHT_BG);
  assert.equal(themeColor("System", true), LIGHT_BG);
  assert.equal(themeColor("System", false), DARK_BG);
  assert.equal(themeColor("anything", false), DARK_BG);
});

test("install guidance is contextual and never assumes a native prompt", () => {
  assert.equal(
    installGuidance({
      standalone: true,
      promptAvailable: true,
      ios: true,
    }),
    "installed",
  );
  assert.equal(
    installGuidance({
      standalone: false,
      installed: true,
      promptAvailable: false,
      ios: false,
    }),
    "installed",
  );
  assert.equal(
    installGuidance({
      standalone: false,
      promptAvailable: true,
      ios: false,
    }),
    "prompt",
  );
  assert.equal(
    installGuidance({
      standalone: false,
      promptAvailable: false,
      ios: true,
    }),
    "ios",
  );
  assert.equal(
    installGuidance({
      standalone: false,
      promptAvailable: false,
      ios: false,
    }),
    "browser",
  );
});

test("applying an update asks for confirmation while playing or in a dialog", () => {
  assert.equal(
    updateNeedsConfirm({ playing: false, dialogOpen: false }),
    false,
  );
  assert.equal(updateNeedsConfirm({ playing: true, dialogOpen: false }), true);
  assert.equal(updateNeedsConfirm({ playing: false, dialogOpen: true }), true);
  assert.equal(updateNeedsConfirm({ playing: true, dialogOpen: true }), true);
});

test("journey timeline advances at rendered-time boundaries and ends gracefully", () => {
  const start = journeyStatus(timeline, 0);
  assert.equal(start.index, 0);
  assert.equal(start.mood, "calm");
  assert.equal(start.segmentFraction, 0);
  assert.equal(start.totalFraction, 0);
  assert.equal(start.remainingSeconds, 1800);
  assert.equal(start.ended, false);

  const halfway = journeyStatus(timeline, 150);
  assert.equal(halfway.index, 0);
  assert.equal(halfway.segmentFraction, 0.5);
  assert.ok(Math.abs(halfway.totalFraction - 150 / 1800) < 1e-12);
  assert.equal(halfway.remainingSeconds, 1650);

  // Exactly on a boundary the next segment begins.
  const boundary = journeyStatus(timeline, 300);
  assert.equal(boundary.index, 1);
  assert.equal(boundary.mood, "focus");
  assert.equal(boundary.segmentFraction, 0);
  assert.ok(Math.abs(boundary.totalFraction - 300 / 1800) < 1e-12);
  assert.equal(boundary.ended, false);

  const second = journeyStatus(timeline, 899);
  assert.equal(second.index, 1);
  assert.ok(second.segmentFraction > 0.99 && second.segmentFraction < 1);

  const last = journeyStatus(timeline, 1799);
  assert.equal(last.index, 2);
  assert.equal(last.mood, "deep-sleep");
  assert.equal(last.remainingSeconds, 1);
  assert.equal(last.ended, false);

  const end = journeyStatus(timeline, 1800);
  assert.equal(end.index, 2);
  assert.equal(end.segmentFraction, 1);
  assert.equal(end.totalFraction, 1);
  assert.equal(end.remainingSeconds, 0);
  assert.equal(end.ended, true);

  // Overshooting and invalid input stay clamped on the last segment.
  assert.deepEqual(journeyStatus(timeline, 9999), end);
  assert.equal(journeyStatus(timeline, -40).index, 0);
  assert.equal(journeyStatus(timeline, Number.NaN).index, 0);
  assert.equal(journeyStatus([], 50).ended, true);
  assert.equal(journeyStatus([], 50).index, -1);
});

test("journey progress counts only rendered audio deltas across pauses and resets", () => {
  // Simulate observations: play 120 s, pause (no observations), resume 90 s,
  // stop/reset (elapsed returns to 0), then play 120 s more (crosses 300 s).
  const observations = [120, 120, 121, 150, 210, 0, 0.5, 120];
  let last = 0,
    seconds = 0;
  const reached = new Set<number>();
  for (const elapsed of observations) {
    const step = elapsedDelta(last, elapsed);
    seconds += step.delta;
    last = step.last;
    reached.add(journeyStatus(timeline, seconds).index);
  }
  assert.equal(seconds, 120 + 90 + 120);
  assert.deepEqual([...reached].sort(), [0, 1]);
  assert.equal(journeyStatus(timeline, seconds).index, 1);
  assert.equal(elapsedDelta(10, 10).delta, 0);
  assert.equal(elapsedDelta(10, 18).delta, 8);
  assert.deepEqual(elapsedDelta(18, 0), { delta: 0, last: 0 });
  assert.deepEqual(elapsedDelta(0, Number.NaN), { delta: 0, last: 0 });
});

test("mood search matches case-insensitively across all provided fields", () => {
  const fields = ["Calm", "Relax", "Soft chords", "Horizon", "reed"];
  assert.equal(matches("", fields), true);
  assert.equal(matches("   ", fields), true);
  assert.equal(matches("CALM", fields), true);
  assert.equal(matches("  horizon ", fields), true);
  assert.equal(matches("soft chord", fields), true);
  assert.equal(matches("ocean", fields), false);
});

test("main shell preserves playback recovery, explicit update and storage keys", () => {
  const main = file("src/main.tsx");
  // iOS recovery hooks remain wired on pageshow and visibility return.
  assert.ok(main.includes('window.addEventListener("pageshow"'));
  assert.ok(main.includes('document.addEventListener("visibilitychange"'));
  assert.ok(main.includes('window.addEventListener("pagehide"'));
  assert.ok(main.includes("recoverAudioSession(player.active)"));
  assert.ok(main.includes("player.adapter.refresh()"));
  assert.ok(main.includes("setTimeout(() => player.adapter.refresh(), 450)"));
  // System handlers cover play/pause/stop and mood changes only.
  assert.ok(main.includes("play: () => void player.play()"));
  assert.ok(main.includes("pause: () => player.pause()"));
  assert.ok(main.includes("stop: () => player.pause(true)"));
  assert.ok(main.includes("previous: () => transport.current.previous()"));
  assert.ok(main.includes("next: () => transport.current.next()"));
  // Local artwork is resolved to same-origin absolute URLs for system media.
  assert.ok(main.includes('location.origin + "/192.png"'));
  assert.ok(main.includes('location.origin + "/512.png"'));
  // Updates activate only through the explicit apply message, never by
  // calling skipWaiting directly from the shell.
  assert.ok(main.includes('waiting.postMessage("skip-waiting")'));
  assert.equal(/\.skipWaiting\s*\(/.test(main), false);
  assert.ok(main.includes("updateNeedsConfirm"));
  // OS-level wake events reconcile the sleep timer.
  assert.ok(main.includes('window.addEventListener("focus", wake)'));
  // No persisted keys beyond the existing snapshot store: only main.tsx hands
  // browser storage to SnapshotStore, and session.ts reads/writes one literal.
  const src = new URL("../src/", import.meta.url);
  for (const name of readdirSync(src)) {
    if (!/\.(ts|tsx)$/.test(name) || name === "main.tsx") continue;
    assert.equal(
      /localStorage|sessionStorage/.test(read(new URL(name, src), "utf8")),
      false,
      name,
    );
  }
  assert.equal((main.match(/localStorage/g) ?? []).length, 2);
  assert.equal(/(?:localStorage|sessionStorage)\s*[.[]/.test(main), false);
  assert.ok(main.includes("store.read(localStorage)"));
  assert.ok(main.includes("store.save(localStorage"));
  const session = file("src/session.ts");
  const keys = [
    ...new Set(
      [
        ...session.matchAll(
          /storage\.(?:getItem|setItem|removeItem)\(\s*["']([^"']+)["']/g,
        ),
      ].map((m) => m[1]),
    ),
  ];
  assert.deepEqual(keys, ["openvibes"]);
  assert.equal(/storage\[/.test(session), false);
  // Audio-only omits the canvas mount entirely.
  assert.ok(main.includes('s.display !== "Audio only" &&'));
  // Theme switches suppress transitions for one paint; install controls hide
  // once installed.
  assert.ok(main.includes('switching ? "theme-switching" : ""'));
  assert.ok(main.includes('guidance !== "installed"'));
});
