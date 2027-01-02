import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Score,
  moods,
  layers,
  controls,
  chord,
  hz,
  random,
  phraseBars,
  scoreStreams,
  type Mood,
} from "../src/score.ts";
import { factory } from "../src/data.ts";
import { resolve } from "../src/environment.ts";

const RATE = 48000;
const TICK = 512;
const DT = TICK / RATE;
type Event = { t: number; n: number; a: number };

const mean = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);

function stats(values: number[]) {
  const mu = mean(values);
  const variance = mean(values.map((value) => (value - mu) ** 2));
  return { mean: mu, std: Math.sqrt(Math.max(0, variance)) };
}

// Deterministic two-hash rolling window detector for exact melodic repetition.
// Tokens combine pitch, accent bin (1/20) and inter-onset interval bin (1/50 s).
function windowRepeats(events: Event[], width: number) {
  if (events.length < width) return { repeats: 0, max: 1 };
  const tokens = events.map((event, i) => {
    const ioi = i
      ? Math.min(5999, Math.round((event.t - events[i - 1].t) * 50))
      : 0;
    return ((event.n * 21 + Math.round(event.a * 20)) * 6000 + ioi) >>> 0;
  });
  const B1 = 1000003,
    B2 = 1000033;
  let p1 = 1,
    p2 = 1;
  for (let i = 0; i < width; i++) {
    p1 = Math.imul(p1, B1) >>> 0;
    p2 = Math.imul(p2, B2) >>> 0;
  }
  let h1 = 0,
    h2 = 0,
    repeats = 0,
    max = 1;
  const seen = new Map<number, number>();
  for (let i = 0; i < tokens.length; i++) {
    h1 = (Math.imul(h1, B1) + tokens[i]) >>> 0;
    h2 = (Math.imul(h2, B2) + tokens[i]) >>> 0;
    if (i >= width) {
      h1 = (h1 - Math.imul(tokens[i - width], p1)) >>> 0;
      h2 = (h2 - Math.imul(tokens[i - width], p2)) >>> 0;
    }
    if (i >= width - 1) {
      const key = h1 * 1048576 + (h2 >>> 12);
      const count = (seen.get(key) ?? 0) + 1;
      seen.set(key, count);
      if (count > 1) repeats++;
      if (count > max) max = count;
    }
  }
  return { repeats, max };
}

test("contract: frozen mood metadata, additive plan fields and grammar helpers", () => {
  assert.deepEqual(layers, [
    "Music",
    "Drone",
    "Gentle rain",
    "Heavy rain",
    "Ocean",
    "Stream",
    "Wind",
    "Forest",
    "Fireplace",
    "Thunder",
    "Fan",
    "White noise",
    "Pink noise",
    "Brown noise",
  ]);
  assert.deepEqual(controls, [
    "Intensity",
    "Complexity",
    "Environment",
    "Warmth",
    "Motion",
    "Space",
  ]);
  // Frozen: 24 mood indices, IDs, names and default world/intent/voice.
  const frozen: [string, string, string, string, string][] = [
    ["calm", "Calm", "Horizon", "Relax", "reed"],
    ["deep-sleep", "Deep Sleep", "Abyss", "Sleep", "bass"],
    ["dream", "Dream", "Aurora", "Dream", "glass"],
    ["focus", "Focus", "Horizon", "Focus", "tines"],
    ["meditation", "Meditation", "Bloom", "Meditate", "bowl"],
    ["cozy", "Cozy", "Ember", "Relax", "pluck"],
    ["cosmic", "Cosmic", "Cosmos", "Dream", "choir"],
    ["melancholy", "Melancholy", "Monsoon", "Reflect", "felt"],
    ["energize", "Energize", "Bloom", "Move", "mallet"],
    ["reading", "Reading", "Horizon", "Read", "felt"],
    ["nostalgic", "Nostalgic", "Ember", "Reflect", "tines"],
    ["hopeful", "Hopeful", "Aurora", "Create", "felt"],
    ["curious", "Curious", "Bloom", "Create", "pluck"],
    ["determined", "Determined", "Cosmos", "Focus", "bass"],
    ["weightless", "Weightless", "Abyss", "Dream", "reed"],
    ["rainy", "Rainy", "Monsoon", "Read", "tines"],
    ["oceanic", "Oceanic", "Tide", "Relax", "choir"],
    ["nocturnal", "Nocturnal", "Abyss", "Sleep", "bowl"],
    ["sunlit", "Sunlit", "Tide", "Move", "pluck"],
    ["mysterious", "Mysterious", "Cosmos", "Reflect", "glass"],
    ["majestic", "Majestic", "Aurora", "Create", "choir"],
    ["playful", "Playful", "Bloom", "Move", "mallet"],
    ["grounded", "Grounded", "Ember", "Meditate", "bass"],
    ["solitary", "Solitary", "Monsoon", "Reflect", "felt"],
  ];
  assert.equal(moods.length, 24);
  const grammars = new Set<number>();
  for (const [index, m] of moods.entries()) {
    assert.deepEqual([m.id, m.name, m.world, m.intent, m.voice], frozen[index]);
    assert.equal(m.version, 2);
    assert.ok(Number.isInteger(m.key) && m.key >= 41 && m.key <= 59);
    assert.ok(
      m.scale.length >= 5 &&
        m.scale.every((s) => Number.isInteger(s) && s >= 0 && s < 12) &&
        m.scale[0] === 0 &&
        m.scale.every((s, i) => i === 0 || s > m.scale[i - 1]),
    );
    assert.ok(
      Array.isArray(m.route) &&
        m.route.length >= 4 &&
        m.route.every((r) => Number.isInteger(r) && r >= 0 && r < 7),
    );
    assert.ok(m.pattern.length >= 1 && /^[0-2.]+$/.test(m.pattern));
    assert.equal(m.intervals.length, 3);
    assert.ok(m.intervals.every((v, i) => i === 0 || v > m.intervals[i - 1]));
    assert.ok(m.bpm === 0 || (m.bpm > 0 && m.bpm <= 180));
    assert.ok(m.span > 0 && m.gap >= 0);
    assert.ok(m.bed >= 0 && m.bed <= 1);
    assert.ok(m.pulse >= 0 && m.pulse <= 1);
    assert.equal(m.levels.length, 14);
    assert.ok(m.levels.every((v) => v >= 0 && v <= 1));
    assert.equal(m.shape.length, 6);
    assert.ok(m.shape.every((v) => v >= 0 && v <= 1));
    // Additive v0.3 composition fields.
    assert.ok((m.grammar ?? -1) >= 0 && (m.grammar ?? 0) <= 4);
    assert.ok((m.swing ?? 0) >= 0 && (m.swing ?? 0) <= 0.3);
    assert.ok(m.poly === 1 || m.poly === 3 || m.poly === 5);
    assert.ok((m.arc ?? 0) > 0);
    assert.ok((m.tone ?? 0) >= 0 && (m.tone ?? 0) <= 1);
    assert.ok((m.breath ?? 0) >= 0 && (m.breath ?? 0) <= 1);
    assert.ok(Number.isInteger(phraseBars(m)) && phraseBars(m) >= 1);
    grammars.add(m.grammar ?? 0);
  }
  assert.equal(grammars.size, 5);
  assert.equal(moods.filter((m) => (m.poly ?? 1) > 1).length, 8);
  assert.equal(moods.filter((m) => (m.swing ?? 0) > 0).length, 10);
  assert.equal(moods[1].id, "deep-sleep");
  assert.equal(moods[1].gap, 0);
  assert.deepEqual(chord(moods[0], 0), [50, 54, 57]);
  assert.equal(hz(69), 440);
  assert.equal(random(2)(), random(2)());
  assert.deepEqual(scoreStreams, [
    "audio.score",
    "audio.harmony",
    "audio.motif",
    "audio.rhythm",
    "audio.section",
    "audio.humanize",
  ]);
  const draws = scoreStreams.map((label) =>
    Array.from({ length: 8 }, random(11, label)).join(","),
  );
  assert.equal(new Set(draws).size, scoreStreams.length);
  assert.equal(phraseBars(moods[0]), 1);
  assert.equal(phraseBars(moods.find((m) => m.name === "Focus")!), 2);
  assert.equal(phraseBars(moods.find((m) => m.name === "Energize")!), 12);
});

test("two-hour production traces: bounds, determinism, cadence, tension, repetition detection and seed 203", () => {
  const digests = new Set<string>();
  for (const m of moods) {
    const g = m.grammar ?? 0;
    const pb = phraseBars(m);
    const L = m.pattern.length;
    const s = new Score(203);
    const replay = new Score(203);
    let bad = 0;
    let notesEmitted = 0,
      chords = 0,
      downbeats = 0;
    let slots = 0,
      rests = 0,
      phraseEndRests = 0;
    let lastNoteT = -1,
      minInterval = Infinity,
      maxNext = 0,
      maxMelody = 0;
    let lastStep = -2,
      lastSorted = [48, 55, 62],
      vlSum = 0,
      vlCount = 0,
      vlMax = 0;
    let anticipations = 0;
    let lastBar = 0,
      lastPhrase = -1,
      lastMotive = "",
      run = 1,
      maxRun = 1;
    const motives = new Set<string>();
    const transforms = new Map<number, number>();
    const sections = new Set<number>();
    const events: Event[] = [];
    const chordRecords: { t: number; step: number; notes: number[] }[] = [];
    const tensions: number[] = [];
    let h1 = 0x811c9dc5,
      h2 = 0x1234567;
    const mix = (value: number) => {
      h1 = Math.imul(h1 ^ value, 16777619) >>> 0;
      h2 = Math.imul(h2 ^ (value + 0x9e37), 2246822519) >>> 0;
    };
    for (let frame = 0; frame < 7200 * RATE; frame += TICK) {
      const t = frame / RATE;
      const beatBefore = s.beat;
      const stepBefore = s.step;
      const n0 = s.notes[0],
        n1 = s.notes[1],
        n2 = s.notes[2];
      const n = s.tick(t, m, 0.7);
      if (frame < 600 * RATE) {
        const replayNote = replay.tick(t, m, 0.7);
        if (replayNote !== n) bad++;
        if (
          frame % 4096 === 0 &&
          (replay.notes[0] !== s.notes[0] ||
            replay.notes[1] !== s.notes[1] ||
            replay.notes[2] !== s.notes[2] ||
            replay.step !== s.step ||
            replay.motive !== s.motive ||
            replay.next !== s.next ||
            replay.accent !== s.accent ||
            replay.melody !== s.melody ||
            replay.tension !== s.tension)
        )
          bad++;
      }
      if (s.beat !== beatBefore) {
        slots++;
        const slotIndex = (s.beat - 1) % L;
        const barIndex = Math.floor((s.beat - 1) / L);
        const phraseEnd = slotIndex === L - 1 && barIndex % pb === pb - 1;
        if (!n) {
          rests++;
          if (phraseEnd) phraseEndRests++;
        }
      }
      if (s.step !== lastStep) {
        const sorted = s.notes.slice().sort((a, b) => a - b);
        if (lastStep !== -2) {
          const move = sorted.reduce(
            (sum, value, j) => sum + Math.abs(value - lastSorted[j]),
            0,
          );
          vlSum += move;
          vlCount++;
          vlMax = Math.max(vlMax, move);
        }
        chordRecords.push({ t, step: s.step, notes: sorted });
        lastSorted = sorted;
        lastStep = s.step;
        chords++;
        mix(1000 + s.step);
        mix(sorted[0] * 4 + sorted[1] * 16 + sorted[2] * 64);
        if (
          !sorted.every(
            (k) =>
              k >= 41 &&
              k <= 76 &&
              k >= m.key &&
              m.scale.includes((k - m.key) % 12),
          )
        )
          bad++;
      } else if (
        stepBefore >= 0 &&
        (s.notes[0] !== n0 || s.notes[1] !== n1 || s.notes[2] !== n2)
      ) {
        anticipations++;
      }
      if (s.bar !== lastBar) {
        lastBar = s.bar;
        const phrase = Math.floor((s.bar - 1) / pb);
        if (phrase !== lastPhrase) {
          if (lastMotive) {
            run = s.motive === lastMotive ? run + 1 : 1;
            maxRun = Math.max(maxRun, run);
          }
          if (s.motive) {
            motives.add(s.motive);
            transforms.set(s.transform, (transforms.get(s.transform) ?? 0) + 1);
          }
          lastMotive = s.motive;
          lastPhrase = phrase;
        }
        sections.add(s.section);
      }
      if (n) {
        notesEmitted++;
        events.push({ t, n, a: s.accent });
        if (!(s.accent > 0 && s.accent <= 1)) bad++;
        if (s.accent === 1) downbeats++;
        if (n > 88 || !s.notes.includes(n - 12)) bad++;
        if (lastNoteT >= 0) {
          const interval = t - lastNoteT;
          if (interval <= 0.14) bad++;
          minInterval = Math.min(minInterval, interval);
        }
        lastNoteT = t;
        mix(n * 32 + Math.round(s.accent * 31));
      }
      if (!(s.next > t && s.next - t <= 100)) bad++;
      maxNext = Math.max(maxNext, s.next - t);
      if (m.gap) {
        if (!(s.melody > t && s.melody - t <= 100)) bad++;
        maxMelody = Math.max(maxMelody, s.melody - t);
      }
      if (frame % 4096 === 0) {
        if (
          s.notes.length !== 3 ||
          !s.notes.every(
            (k) =>
              Number.isInteger(k) &&
              k >= 41 &&
              k <= 76 &&
              k >= m.key &&
              m.scale.includes((k - m.key) % 12),
          )
        )
          bad++;
      }
      if (frame % 1024 === 0) tensions.push(s.tension);
    }
    const restRatio = rests / Math.max(1, slots);
    const tensionStats = stats(tensions);
    const tensionRange =
      tensions.reduce((hi, value) => Math.max(hi, value), -Infinity) -
      tensions.reduce((lo, value) => Math.min(lo, value), Infinity);
    const durationOf = (i: number) =>
      i + 1 < chordRecords.length
        ? chordRecords[i + 1].t - chordRecords[i].t
        : 0;
    const cadenceDurations = chordRecords
      .map((c, i) => (c.step === 0 ? durationOf(i) : 0))
      .filter((d) => d > 0);
    const otherDurations = chordRecords
      .map((c, i) => (c.step !== 0 ? durationOf(i) : 0))
      .filter((d) => d > 0);
    const w12 = windowRepeats(events, 12);
    const w24 = windowRepeats(events, 24);
    const label = m.name;
    assert.equal(bad, 0, `${label}: bounded, deterministic, in-scale state`);
    assert.ok(chords >= 80, `${label}: harmony advances (${chords})`);
    assert.ok(
      vlSum / Math.max(1, vlCount) <= 10,
      `${label}: mean voice leading`,
    );
    assert.ok(vlMax <= 36, `${label}: max voice leading ${vlMax}`);
    assert.ok(tensionRange >= 0.4, `${label}: tension range ${tensionRange}`);
    assert.ok(tensionStats.std >= 0.08, `${label}: tension std`);
    assert.ok(
      cadenceDurations.length >= 5 &&
        mean(cadenceDurations) >= 1.08 * mean(otherDurations),
      `${label}: cadence hold`,
    );
    assert.equal(w12.repeats, 0, `${label}: exact 12-event repetition`);
    assert.equal(w24.repeats, 0, `${label}: exact 24-event repetition`);
    if (!m.gap) {
      assert.equal(notesEmitted, 0, `${label}: phrase-less by design`);
      assert.equal(anticipations, 0);
      assert.equal(slots, 0);
      assert.equal(motives.size, 0);
    } else {
      assert.ok(notesEmitted >= 100, `${label}: active ${notesEmitted}`);
      assert.ok(minInterval > 0.14, `${label}: note interval`);
      assert.ok(maxNext <= 100 && maxMelody > 0 && maxMelody <= 100);
      assert.ok(
        restRatio > 0.1 && restRatio < 0.8,
        `${label}: rests ${restRatio}`,
      );
      assert.ok(phraseEndRests > 0, `${label}: breath rests at phrase ends`);
      assert.ok(downbeats > 0, `${label}: downbeat accents`);
      assert.ok(
        anticipations >= 1 && anticipations <= chords,
        `${label}: anticipation ${anticipations}`,
      );
      assert.ok(motives.size >= 10, `${label}: motive development`);
      assert.ok(transforms.size >= 4, `${label}: transform variety`);
      const transformTotal = [...transforms.values()].reduce(
        (a, b) => a + b,
        0,
      );
      const identity = (transforms.get(0) ?? 0) / transformTotal;
      if (g === 1 || g === 3) assert.ok(identity <= 0.1);
      else if (g === 2) assert.ok(identity >= 0.25 && identity <= 0.5);
      else assert.ok(identity >= 0.1 && identity <= 0.25);
      if (g === 2) assert.ok(maxRun >= 2 && maxRun <= 3);
      else if (g === 1 || g === 3) assert.equal(maxRun, 1);
      else assert.ok(maxRun <= 2);
      assert.ok(sections.size >= 10, `${label}: long-form sections`);
    }
    digests.add(`${h1}:${h2}:${notesEmitted}:${chords}`);
  }
  assert.equal(digests.size, 24, "unique two-hour traces");
});

test("seed variation and independent random streams", () => {
  const seeds = [1, 42, 203, 777, 12345];
  for (const m of moods) {
    const sequences = seeds.map((seed) => {
      const s = new Score(seed);
      const pitches: number[] = [];
      for (let frame = 0; frame < 600 * RATE; frame += TICK) {
        const n = s.tick(frame / RATE, m, 0.7);
        if (n) pitches.push(n);
      }
      return pitches;
    });
    if (!m.gap) {
      assert.ok(sequences.every((seq) => seq.length === 0));
      continue;
    }
    assert.equal(
      new Set(sequences.map((seq) => seq.join(","))).size,
      seeds.length,
      `${m.name}: distinct note sequences across seeds`,
    );
    const windows = sequences.map((seq) => {
      const set = new Set<string>();
      for (let i = 0; i + 12 <= seq.length; i += 4)
        set.add(seq.slice(i, i + 12).join(","));
      return set;
    });
    let maxOverlap = 0;
    for (let a = 0; a < windows.length; a++)
      for (let b = a + 1; b < windows.length; b++) {
        let shared = 0;
        for (const key of windows[a]) if (windows[b].has(key)) shared++;
        maxOverlap = Math.max(
          maxOverlap,
          shared / Math.max(1, Math.min(windows[a].size, windows[b].size)),
        );
      }
    assert.ok(maxOverlap < 0.35, `${m.name}: seed overlap ${maxOverlap}`);
  }
  // `audio.score` stays the public rng and is not consumed at construction.
  assert.equal(new Score(7).rng(), random(7, "audio.score")());
  assert.equal(new Score(7).rng(), new Score(7).rng());
  // The public rng is `audio.score`; at a pulsed downbeat no performance draw
  // is consumed, so the first draw matches the standalone stream, and
  // pre-drawing it leaves chord notes, harmony step and motif unchanged.
  const focus = moods.find((m) => m.name === "Focus")!;
  const first = new Score(7);
  first.tick(0, focus, 0.7);
  assert.equal(first.rng(), random(7, "audio.score")());
  for (const m of moods) {
    const a = new Score(31);
    const b = new Score(31);
    for (let i = 0; i < 7; i++) a.rng();
    const noteA = a.tick(0, m, 0.7);
    const noteB = b.tick(0, m, 0.7);
    assert.equal(noteA, noteB, `${m.name}: first note independent of rng`);
    assert.equal(a.step, b.step, `${m.name}: harmony step`);
    assert.deepEqual(a.notes, b.notes, `${m.name}: chord notes`);
    assert.equal(a.motive, b.motive, `${m.name}: motive`);
    assert.equal(a.transform, b.transform, `${m.name}: transform`);
    if (m.bpm) {
      assert.equal(a.next, b.next, `${m.name}: pulsed deadline`);
      assert.equal(a.melody, b.melody, `${m.name}: pulsed melody deadline`);
    }
  }
});

// Fixed-range arrangement signature: 40 structural dimensions + 38 behavioural
// dimensions measured over a 20-minute production-cadence trace (seed 203).
function dataSignature(m: Mood) {
  const voices = [
    "glass",
    "reed",
    "felt",
    "pluck",
    "tines",
    "mallet",
    "choir",
    "bowl",
    "bass",
  ];
  const scaleSet = Array.from({ length: 12 }, () => 0);
  for (const step of m.scale) scaleSet[step] = 1;
  const digits = [...m.pattern].filter((c) => c !== ".");
  const histogram = [0, 1, 2].map(
    (voice) =>
      digits.filter((c) => Number(c) === voice).length /
      Math.max(1, digits.length),
  );
  const route = m.route;
  const routeSteps = route
    .slice(1)
    .map((value, i) => Math.abs(value - route[i]));
  const intervals = [0, 1, 2].map((i) => (m.intervals[i] ?? 0) / 10);
  return [
    voices.indexOf(m.voice) / 8,
    (m.key % 12) / 11,
    ...scaleSet,
    m.bpm ? 1 : 0,
    (m.bpm || 0) / 130,
    Math.min(m.gap, 20) / 20,
    m.span / 72,
    m.pulse,
    m.bed,
    m.color / 3,
    m.pattern.length / 10,
    1 - digits.length / Math.max(1, m.pattern.length),
    ...histogram,
    route.length / 8,
    route.reduce((sum, v) => sum + v, 0) / Math.max(1, route.length) / 6,
    new Set(route).size / route.length,
    mean(routeSteps) / 4,
    route[route.length - 1] / 6,
    ...intervals,
    (m.grammar ?? 0) / 4,
    (m.swing ?? 0) / 0.3,
    ((m.poly ?? 1) - 1) / 4,
    (m.arc ?? 0) / 600,
    m.tone ?? 0,
    m.breath ?? 0,
  ];
}

function traceSignature(m: Mood) {
  const seconds = 1200;
  const s = new Score(203);
  const events: Event[] = [];
  const chords: { t: number; notes: number[] }[] = [];
  let slots = 0,
    rests = 0,
    anticipations = 0,
    lastStep = -2;
  for (let frame = 0; frame < seconds * RATE; frame += TICK) {
    const t = frame / RATE;
    const beatBefore = s.beat;
    const stepBefore = s.step;
    const notesBefore = s.notes.join(",");
    const n = s.tick(t, m, 0.7);
    if (s.beat !== beatBefore) {
      slots++;
      if (!n) rests++;
    }
    if (s.step !== lastStep) {
      if (lastStep !== -2)
        chords.push({
          t,
          notes: s.notes.slice().sort((a, b) => a - b),
        });
      lastStep = s.step;
    } else if (
      s.step >= 0 &&
      s.notes.join(",") !== notesBefore &&
      stepBefore >= 0
    )
      anticipations++;
    if (n) events.push({ t, n, a: s.accent });
  }
  const count = Math.max(1, events.length);
  const iois: number[] = [],
    leaps: number[] = [],
    directions: number[] = [];
  let previous: Event | null = null;
  for (const event of events) {
    if (previous) {
      iois.push(event.t - previous.t);
      const delta = event.n - previous.n;
      leaps.push(Math.abs(delta));
      directions.push(Math.sign(delta));
    }
    previous = event;
  }
  const mi = mean(iois);
  const ioiStd = Math.sqrt(mean(iois.map((value) => (value - mi) ** 2)));
  const sorted = [...iois].sort((a, b) => a - b);
  let directionChanges = 0;
  for (let i = 1; i < directions.length; i++)
    if (
      directions[i] !== directions[i - 1] &&
      directions[i] &&
      directions[i - 1]
    )
      directionChanges++;
  let lag1 = 0;
  const ioiVariance = ioiStd * ioiStd;
  if (iois.length > 3 && ioiVariance > 0) {
    let sum = 0;
    for (let i = 1; i < iois.length; i++)
      sum += (iois[i - 1] - mi) * (iois[i] - mi);
    lag1 = sum / ((iois.length - 1) * ioiVariance);
  }
  const chroma = Array.from({ length: 12 }, () => 0);
  let accentSum = 0,
    accentSq = 0,
    highAccent = 0,
    lowAccent = 0;
  const registers: number[] = [];
  for (const event of events) {
    chroma[((event.n % 12) + 12) % 12] += 1 / count;
    accentSum += event.a;
    accentSq += event.a * event.a;
    if (event.a >= 0.8) highAccent++;
    if (event.a < 0.68) lowAccent++;
    registers.push(event.n);
  }
  let entropy = 0;
  for (const weight of chroma)
    if (weight > 0) entropy -= weight * Math.log2(weight);
  const chordDurations: number[] = [];
  for (let i = 1; i < chords.length; i++)
    chordDurations.push(chords[i].t - chords[i - 1].t);
  let moveSum = 0,
    moveCount = 0,
    moveMax = 0;
  for (let i = 1; i < chords.length; i++) {
    const move = chords[i].notes.reduce(
      (sum, value, j) => sum + Math.abs(value - chords[i - 1].notes[j]),
      0,
    );
    moveSum += move;
    moveCount++;
    moveMax = Math.max(moveMax, move);
  }
  const normalize = (value: number, range: number) => (value || 0) / range;
  return [
    normalize(count / (seconds / 60), 120),
    normalize(mi, 20),
    normalize(ioiStd / (mi || 1), 1),
    normalize(sorted[Math.floor(sorted.length / 2)] ?? 0, 20),
    normalize(sorted[Math.floor(sorted.length * 0.9)] ?? 0, 40),
    normalize(mean(leaps), 8),
    normalize(leaps.filter((value) => value >= 5).length / count, 1),
    normalize(leaps.filter((value) => value === 0).length / count, 1),
    normalize(directionChanges / Math.max(1, directions.length), 1),
    normalize(mean(registers), 12),
    normalize(
      registers.length ? Math.max(...registers) - Math.min(...registers) : 0,
      16,
    ),
    normalize(new Set(events.map((e) => e.n % 12)).size, 12),
    normalize(entropy, Math.log2(12)),
    ...chroma.map((weight) => weight * 2),
    normalize(chords.length / (seconds / 60), 4),
    normalize(mean(chordDurations), 30),
    normalize(accentSum / count, 1),
    normalize(
      Math.sqrt(Math.max(0, accentSq / count - (accentSum / count) ** 2)),
      1,
    ),
    normalize(highAccent / count, 1),
    normalize(lowAccent / count, 1),
    normalize(rests / Math.max(1, slots), 1),
    normalize(anticipations / Math.max(1, chords.length + 1), 1),
    normalize(moveCount ? moveSum / moveCount : 0, 8),
    normalize(moveMax, 24),
    normalize(
      iois.filter((value) => value < 0.5).length / Math.max(1, iois.length),
      1,
    ),
    normalize(
      iois.filter((value) => value > 4).length / Math.max(1, iois.length),
      1,
    ),
    normalize(lag1, 1),
  ];
}

function distance(a: number[], b: number[]) {
  return Math.sqrt(
    a.reduce((sum, value, i) => sum + (value - b[i]) ** 2, 0) / a.length,
  );
}

test("arrangement signatures are pairwise distinct and confusing pairs improved", () => {
  const rows = moods.map((m) => ({
    name: m.name,
    voice: m.voice,
    data: dataSignature(m),
    trace: traceSignature(m),
  }));
  const pairs: {
    a: string;
    b: string;
    data: number;
    trace: number;
    combined: number;
    sameVoice: boolean;
  }[] = [];
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i],
        b = rows[j];
      pairs.push({
        a: a.name,
        b: b.name,
        data: distance(a.data, b.data),
        trace: distance(a.trace, b.trace),
        combined: distance([...a.data, ...a.trace], [...b.data, ...b.trace]),
        sameVoice: a.voice === b.voice,
      });
    }
  const byName = (a: string, b: string) =>
    pairs.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a))!;
  const min = (key: "data" | "trace" | "combined", subset = pairs) =>
    Math.min(...subset.map((p) => p[key]));
  assert.ok(min("data") >= 0.1, `data minimum ${min("data")}`);
  assert.ok(min("trace") >= 0.12, `trace minimum ${min("trace")}`);
  assert.ok(min("combined") >= 0.16, `combined minimum ${min("combined")}`);
  assert.ok(
    min(
      "combined",
      pairs.filter((p) => p.sameVoice),
    ) >= 0.15,
    "same-voice pairs stay distinct",
  );
  // Explicit baseline (v0.2.0 / integration baseline) -> v0.3 combined
  // signature distances for the confusing pairs addressed.
  const addressed: [string, string, number, number][] = [
    ["Curious", "Sunlit", 0.13, 0.18],
    ["Melancholy", "Rainy", 0.159, 0.184],
    ["Cosmic", "Weightless", 0.172, 0.182],
    ["Determined", "Nostalgic", 0.177, 0.208],
    ["Rainy", "Solitary", 0.185, 0.26],
    ["Melancholy", "Solitary", 0.208, 0.265],
    ["Focus", "Nostalgic", 0.265, 0.295],
    ["Cosmic", "Oceanic", 0.29, 0.304],
    ["Meditation", "Nocturnal", 0.416, 0.453],
    ["Energize", "Curious", 0.223, 0.244],
    ["Energize", "Playful", 0.234, 0.261],
    ["Calm", "Rainy", 0.316, 0.345],
    ["Playful", "Sunlit", 0.218, 0.237],
    ["Hopeful", "Nostalgic", 0.327, 0.335],
    ["Energize", "Sunlit", 0.215, 0.246],
    ["Dream", "Rainy", 0.367, 0.37],
    ["Calm", "Cosmic", 0.264, 0.28],
    ["Cozy", "Rainy", 0.358, 0.394],
    ["Cozy", "Nostalgic", 0.297, 0.31],
    ["Calm", "Weightless", 0.274, 0.296],
  ];
  for (const [a, b, before, after] of addressed) {
    const pair = byName(a, b);
    assert.ok(
      pair.combined > before,
      `${a}/${b} combined ${pair.combined.toFixed(3)} must beat ${before}`,
    );
    assert.ok(
      pair.combined >= after - 0.005,
      `${a}/${b} combined ${pair.combined.toFixed(3)} below ${after}`,
    );
  }
});

test("smooth adaptation to density, tempo and time-of-day", () => {
  // Density: a smooth 0.2 -> 0.9 complexity ramp increases musical activity.
  for (const name of ["Calm", "Weightless", "Focus", "Nostalgic"]) {
    const m = moods.find((entry) => entry.name === name)!;
    const s = new Score(203);
    let firstHalf = 0,
      secondHalf = 0,
      bad = 0,
      lastNote = -99;
    for (let frame = 0; frame < 1800 * RATE; frame += TICK) {
      const t = frame / RATE;
      const density = 0.2 + 0.7 * Math.min(1, t / 1800);
      const n = s.tick(t, m, density);
      if (n) {
        if (t < 900) firstHalf++;
        else secondHalf++;
        if (t - lastNote <= 0.14) bad++;
        lastNote = t;
      }
      if (!(s.next > t && s.next - t <= 100)) bad++;
    }
    assert.equal(bad, 0, `${name}: density ramp bounds`);
    const ratio = secondHalf / Math.max(1, firstHalf);
    if (m.bpm) assert.ok(ratio >= 1.05, `${name}: density ratio ${ratio}`);
    else assert.ok(ratio >= 1.25, `${name}: density ratio ${ratio}`);
  }
  // Tempo: clock rate ramps 0.6 -> 1.4, so real-time chord durations shorten
  // smoothly while musical-time deadlines stay bounded.
  for (const name of ["Calm", "Nostalgic", "Oceanic", "Playful"]) {
    const m = moods.find((entry) => entry.name === name)!;
    const s = new Score(203);
    let clock = 0,
      bad = 0,
      lastStep = -2;
    const changes: { t: number; step: number }[] = [];
    for (let frame = 0; frame < 1200 * RATE; frame += TICK) {
      const t = frame / RATE;
      clock += DT * (0.6 + 0.8 * Math.min(1, t / 1200));
      s.tick(clock, m, 0.7);
      if (s.step !== lastStep) {
        if (lastStep !== -2) changes.push({ t, step: s.step });
        lastStep = s.step;
      }
      if (!(s.next > clock && s.next - clock <= 100)) bad++;
    }
    assert.equal(bad, 0, `${name}: tempo ramp bounds`);
    const spacing = (from: number, to: number) => {
      const times = changes
        .filter((change) => change.t >= from && change.t <= to)
        .map((change) => change.t);
      return mean(times.slice(1).map((value, i) => value - times[i]));
    };
    const ratio = spacing(0, 240) / spacing(960, 1200);
    assert.ok(ratio >= 1.35, `${name}: tempo duration ratio ${ratio}`);
  }
  // Time-of-day: resolved complexity rises from night to afternoon and the
  // score responds smoothly to that density change.
  const mix = factory(0);
  mix.day = "Local clock";
  const night = resolve(mix, 4, 0).complexity;
  const afternoon = resolve(mix, 15, 0).complexity;
  assert.ok(afternoon > night);
  const activity = (density: number) => {
    const s = new Score(203);
    let notes = 0;
    for (let frame = 0; frame < 1200 * RATE; frame += TICK)
      if (s.tick(frame / RATE, moods[0], density)) notes++;
    return notes;
  };
  const nightNotes = activity(night);
  const afternoonNotes = activity(afternoon);
  assert.ok(
    afternoonNotes > nightNotes * 1.08,
    `time-of-day activity ${nightNotes} -> ${afternoonNotes}`,
  );
});

test("coarse and irregular tick sequences keep deadlines and notes valid", () => {
  const times = [0, 0.25, 1, 4.5, 12, 60, 600, 3600, 3601.5, 7200];
  for (const m of moods) {
    const s = new Score(19);
    for (const t of times) {
      const n = s.tick(t, m, 0.7);
      assert.ok(s.next > t && s.next - t <= 100, m.name);
      assert.equal(s.notes.length, 3);
      for (const k of s.notes)
        assert.ok(
          k >= 41 &&
            k <= 76 &&
            k >= m.key &&
            m.scale.includes((k - m.key) % 12),
          `${m.name} chord note ${k}`,
        );
      if (n) {
        assert.ok(n <= 88 && s.notes.includes(n - 12), m.name);
        assert.ok(s.accent > 0 && s.accent <= 1);
      }
      if (m.gap) assert.ok(s.melody > t && s.melody - t <= 100, m.name);
    }
  }
});
