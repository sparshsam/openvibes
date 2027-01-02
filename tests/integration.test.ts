import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Engine } from "../src/engine.ts";
import { moods, Score } from "../src/score.ts";
import { paletteAt, paletteFor } from "../src/dsp-arrangements.ts";
import { identityFor, searchText } from "../src/identity.ts";
import { journeys, journeyPosition, journeyTimeline } from "../src/journeys.ts";
import { defaults, decode, factory } from "../src/data.ts";

const root = new URL("../", import.meta.url);
const file = (path: string) => readFileSync(new URL(path, root), "utf8");
const SUBDUED = [
  "deep-sleep",
  "dream",
  "calm",
  "meditation",
  "melancholy",
  "cozy",
  "reading",
  "weightless",
  "rainy",
  "oceanic",
  "nocturnal",
  "grounded",
  "solitary",
];
const RHYTHMIC = moods.filter((m) => m.pulse > 0).map((m) => m.id);

function render(
  mood: number,
  seconds = 3,
  rate = 16000,
  mutate: (m: ReturnType<typeof factory>) => void = () => {},
) {
  const current = factory(mood);
  mutate(current);
  const engine = new Engine(rate, 3);
  engine.state = { ...defaults, current };
  const warm = Math.floor(rate * 0.5);
  const length = warm + Math.floor(rate * seconds);
  const out = new Float32Array(length - warm);
  let peak = 0,
    dc = 0,
    step = 0,
    sq = 0,
    prev = 0,
    finite = true;
  for (let i = 0; i < length; i++) {
    engine.sample();
    if (!Number.isFinite(engine.left) || !Number.isFinite(engine.right))
      finite = false;
    if (i >= warm) {
      const l = engine.left;
      out[i - warm] = l;
      peak = Math.max(peak, Math.abs(l), Math.abs(engine.right));
      dc += l;
      step = Math.max(step, Math.abs(l - prev));
      sq += l * l;
      prev = l;
    }
  }
  const n = out.length;
  return { out, finite, peak, dc: dc / n, step, rms: Math.sqrt(sq / n) };
}

function relativeDifference(a: Float32Array, b: Float32Array) {
  let signal = 0,
    difference = 0;
  for (let i = 0; i < a.length; i++) {
    signal += a[i] * a[i];
    difference += (a[i] - b[i]) ** 2;
  }
  return 10 * Math.log10((difference + 1e-20) / (signal + 1e-20));
}

test("merged composition, palette and engine render every mood within bounds", () => {
  for (let i = 0; i < moods.length; i++) {
    const m = moods[i];
    const { finite, peak, dc, step, rms } = render(i, 2);
    assert.ok(finite, m.id);
    assert.ok(rms > 1e-5, `${m.id} audible`);
    assert.ok(peak <= 0.76, `${m.id} peak ${peak}`);
    assert.ok(Math.abs(dc) < 0.002, `${m.id} DC ${dc}`);
    assert.ok(step < 0.23, `${m.id} step ${step}`);
    const palette = paletteAt(i);
    assert.ok(palette?.color && palette.pad, `${m.id} palette`);
    if (m.pulse > 0) {
      assert.ok(palette.perc, `${m.id} rhythmic mood carries percussion`);
      assert.ok(palette.bass, `${m.id} rhythmic mood carries bass`);
    } else {
      assert.equal(palette.perc, undefined, `${m.id} non-rhythmic percussion`);
      if (m.id !== "grounded") assert.equal(palette.bass, undefined);
    }
    if (SUBDUED.includes(m.id))
      assert.equal(palette.perc, undefined, `${m.id} subdued percussion`);
  }
  assert.deepEqual(RHYTHMIC, [
    "energize",
    "hopeful",
    "curious",
    "determined",
    "sunlit",
    "majestic",
    "playful",
  ]);
});

test("subdued moods keep distinct identities and varied long-form traces", () => {
  const digests = new Set<number>();
  const identities = new Set<string>();
  for (const id of SUBDUED) {
    const index = moods.findIndex((m) => m.id === id);
    assert.ok(index >= 0, id);
    const identity = identityFor(id);
    assert.ok(identity, id);
    assert.ok(identity.personality.length >= 3, id);
    assert.ok(identity.tags.length > 0, id);
    assert.ok(identity.related.length > 0, id);
    assert.ok(identity.direction.rhythm.includes("no percussion"), id);
    identities.add(identity.personality.join(" "));
    // Ten-minute production-cadence score trace: deterministic and distinct.
    const trace = (seed: number) => {
      const score = new Score(seed);
      let digest = 0;
      for (let frame = 0; frame < 600 * 48000; frame += 512) {
        const t = frame / 48000;
        const n = score.tick(t, moods[index], 0.7);
        digest = Math.imul(
          digest ^ Math.round(t * 1000) ^ score.notes[0] ^ (n << 4),
          16777619,
        );
      }
      return digest;
    };
    const a = trace(203);
    assert.equal(a, trace(203), `${id} deterministic`);
    assert.notEqual(a, trace(207), `${id} seed variation`);
    digests.add(a);
    const rendered = render(index, 3);
    assert.ok(rendered.rms > 1e-5 && rendered.peak <= 0.76, id);
    assert.ok(searchText(id).length > 40, id);
  }
  assert.equal(digests.size, SUBDUED.length);
  assert.equal(identities.size, SUBDUED.length);
});

test("bass, percussion, Space reverb and Energy remain audible and mapped", () => {
  // Energize carries a warm bass and a five-voice percussion kit.
  const energize = moods.findIndex((m) => m.id === "energize");
  const palette = paletteFor("energize");
  assert.equal(palette?.bass, "warm");
  assert.ok((palette?.perc?.kit.length ?? 0) >= 4);
  const base = render(energize, 3);
  const lowEnergy = render(energize, 3, 16000, (c) => (c.energy = 0));
  const highEnergy = render(energize, 3, 16000, (c) => (c.energy = 1));
  assert.ok(relativeDifference(lowEnergy.out, highEnergy.out) > -20);
  // Temporarily disabling the palette bass/percussion measurably changes output.
  const plan = moods[energize] as (typeof moods)[number] & {
    percussion?: unknown;
    bass?: unknown;
  };
  try {
    plan.percussion = false;
    plan.bass = false;
    const bare = render(energize, 3);
    assert.ok(relativeDifference(base.out, bare.out) > -20);
  } finally {
    delete plan.percussion;
    delete plan.bass;
  }
  // Every rhythmic mood's palette bass and percussion measurably shape the mix
  // (integration gain staging: all seven are above -25 dB and clearly audible).
  for (const id of RHYTHMIC) {
    const index = moods.findIndex((m) => m.id === id);
    const plan = moods[index] as (typeof moods)[number] & {
      bass?: unknown;
      percussion?: unknown;
    };
    const base = render(index, 12);
    try {
      plan.bass = false;
      const noBass = render(index, 12);
      assert.ok(
        relativeDifference(base.out, noBass.out) > -25,
        `${id} bass audible`,
      );
      delete plan.bass;
      plan.percussion = false;
      const noPerc = render(index, 12);
      assert.ok(
        relativeDifference(base.out, noPerc.out) > -25,
        `${id} percussion audible`,
      );
    } finally {
      delete plan.bass;
      delete plan.percussion;
    }
  }
  // Space adds the reverb return as well as echo: audible on a music-only mix.
  const space = (value: number) =>
    render(0, 3, 16000, (c) => {
      c.enabled = c.enabled.map((_, i) => i === 0);
      c.levels = c.levels.map((_, i) => (i === 0 ? 0.7 : 0));
      c.shape[5] = value;
    });
  assert.ok(relativeDifference(space(0).out, space(1).out) > -20);
  // Submerged moods have no percussion but remain audible with their palette.
  for (const id of ["deep-sleep", "meditation", "solitary"]) {
    const r = render(
      moods.findIndex((m) => m.id === id),
      3,
    );
    assert.ok(r.rms > 1e-5 && r.peak <= 0.76, id);
  }
});

test("journeys, identity, mixer hints and shell wiring integrate with frozen data", () => {
  for (const journey of journeys) {
    for (const segment of journey.segments) {
      const index = moods.findIndex((m) => m.id === segment.mood);
      assert.ok(index >= 0, segment.mood);
      assert.equal(factory(index).id, segment.mood);
    }
    const timeline = journeyTimeline(journey);
    assert.equal(timeline[0].startMinute, 0);
    assert.ok(journeyPosition(journey, 1_000).finished);
  }
  const main = file("src/main.tsx");
  for (const fragment of [
    'from "./identity"',
    'from "./journeys"',
    "startJourney",
    "journeyPosition",
    "elapsedDelta",
    "End journey",
    "Related to",
  ])
    assert.ok(main.includes(fragment), `main.tsx lacks ${fragment}`);
  assert.ok(main.includes("paletteFor"));
  const mainText = main.replace(/\s+/g, " ");
  assert.ok(mainText.includes("adds echo and reverb"));
  assert.ok(mainText.includes("pad or percussion weight"));
  const customize = file("src/Customization.tsx").replace(/\s+/g, " ");
  assert.ok(customize.includes("pad, bass and percussion weight"));
  assert.ok(
    main.includes("audioSession") || main.includes("recoverAudioSession"),
  );
  assert.ok(main.includes("pageshow") && main.includes("visibilitychange"));
  // No new storage key is introduced by v0.3.0 wiring: both uses go through
  // the existing SnapshotStore on the single "openvibes" key (src/session.ts).
  assert.equal((main.match(/localStorage/g) ?? []).length, 2);
  assert.equal(
    (
      main +
      file("src/experience.ts") +
      file("src/identity.ts") +
      file("src/journeys.ts")
    ).includes("sessionStorage"),
    false,
  );
  // The Playwright/browser tooling ban is respected: no test dependencies.
  assert.equal(file("package.json").includes("playwright"), false);
  assert.deepEqual(decode(JSON.stringify(defaults)), defaults);
});
