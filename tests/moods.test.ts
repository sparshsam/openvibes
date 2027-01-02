import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { moods, layers, controls } from "../src/score.ts";
import { worlds } from "../src/environment.ts";
import { defaults, decode, factory, mix } from "../src/data.ts";
import { identities, identityFor, searchText } from "../src/identity.ts";
import { paletteFor } from "../src/dsp-arrangements.ts";
import {
  journeys,
  journeyById,
  journeyDuration,
  journeyPosition,
  journeyTimeline,
} from "../src/journeys.ts";
import {
  axisNames,
  axisWeights,
  compareAll,
  compareArrangements,
  compareSignatures,
  signatureFor,
  signatures,
} from "../src/compare.ts";

const MOOD_IDS = [
  "calm",
  "deep-sleep",
  "dream",
  "focus",
  "meditation",
  "cozy",
  "cosmic",
  "melancholy",
  "energize",
  "reading",
  "nostalgic",
  "hopeful",
  "curious",
  "determined",
  "weightless",
  "rainy",
  "oceanic",
  "nocturnal",
  "sunlit",
  "mysterious",
  "majestic",
  "playful",
  "grounded",
  "solitary",
];
const MOOD_NAMES = [
  "Calm",
  "Deep Sleep",
  "Dream",
  "Focus",
  "Meditation",
  "Cozy",
  "Cosmic",
  "Melancholy",
  "Energize",
  "Reading",
  "Nostalgic",
  "Hopeful",
  "Curious",
  "Determined",
  "Weightless",
  "Rainy",
  "Oceanic",
  "Nocturnal",
  "Sunlit",
  "Mysterious",
  "Majestic",
  "Playful",
  "Grounded",
  "Solitary",
];
// Frozen v0.3.0 contract fields (id, default world, default intent, default voice).
const FROZEN_PROFILES = [
  ["calm", "Horizon", "Relax", "reed"],
  ["deep-sleep", "Abyss", "Sleep", "bass"],
  ["dream", "Aurora", "Dream", "glass"],
  ["focus", "Horizon", "Focus", "tines"],
  ["meditation", "Bloom", "Meditate", "bowl"],
  ["cozy", "Ember", "Relax", "pluck"],
  ["cosmic", "Cosmos", "Dream", "choir"],
  ["melancholy", "Monsoon", "Reflect", "felt"],
  ["energize", "Bloom", "Move", "mallet"],
  ["reading", "Horizon", "Read", "felt"],
  ["nostalgic", "Ember", "Reflect", "tines"],
  ["hopeful", "Aurora", "Create", "felt"],
  ["curious", "Bloom", "Create", "pluck"],
  ["determined", "Cosmos", "Focus", "bass"],
  ["weightless", "Abyss", "Dream", "reed"],
  ["rainy", "Monsoon", "Read", "tines"],
  ["oceanic", "Tide", "Relax", "choir"],
  ["nocturnal", "Abyss", "Sleep", "bowl"],
  ["sunlit", "Tide", "Move", "pluck"],
  ["mysterious", "Cosmos", "Reflect", "glass"],
  ["majestic", "Aurora", "Create", "choir"],
  ["playful", "Bloom", "Move", "mallet"],
  ["grounded", "Ember", "Meditate", "bass"],
  ["solitary", "Monsoon", "Reflect", "felt"],
];
const FROZEN_LAYERS = [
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
];
const FROZEN_CONTROLS = [
  "Intensity",
  "Complexity",
  "Environment",
  "Warmth",
  "Motion",
  "Space",
];
const FROZEN_WORLDS = [
  "Horizon",
  "Aurora",
  "Cosmos",
  "Tide",
  "Ember",
  "Monsoon",
  "Abyss",
  "Bloom",
];
const AXES = [
  "ensemble",
  "harmony",
  "rhythm",
  "tempo",
  "dynamics",
  "texture",
  "arc",
  "visual",
] as const;
const TIME_AFFINITY = ["morning", "afternoon", "evening", "night", "any"];
const SUBDUED_IDS = [
  "calm",
  "deep-sleep",
  "dream",
  "meditation",
  "melancholy",
  "cozy",
  "reading",
  "weightless",
  "nocturnal",
  "solitary",
  "rainy",
  "grounded",
  "oceanic",
];
const CONFUSING_PAIRS: [string, string][] = [
  ["melancholy", "solitary"],
  ["energize", "playful"],
  ["curious", "sunlit"],
  ["calm", "weightless"],
  ["dream", "mysterious"],
  ["dream", "weightless"],
  ["deep-sleep", "nocturnal"],
  ["focus", "nostalgic"],
  ["cosmic", "oceanic"],
  ["cosmic", "majestic"],
  ["hopeful", "majestic"],
  ["determined", "grounded"],
  ["meditation", "nocturnal"],
  ["melancholy", "rainy"],
  ["rainy", "solitary"],
  ["focus", "reading"],
  ["nostalgic", "cozy"],
  ["deep-sleep", "meditation"],
  ["calm", "meditation"],
  ["dream", "melancholy"],
  ["reading", "solitary"],
  ["cozy", "grounded"],
];
const HEALTH_CLAIM =
  /\b(cures?|curing|heals?|healing|treats?|treatment|therap(y|eutic)|medic(al|ine)|diagnos\w*|insomnia|anxiety|depress\w*|relief|remedy|remedies|clinical|disorder|symptom|sleep aid|aid sleep|helps? (you )?sleep|pain|prescription|dosage|wellness)\b/i;
const ASCII = /^[\x20-\x7e]*$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KEY_NAMES = [
  "c",
  "c#",
  "d",
  "eb",
  "e",
  "f",
  "f#",
  "g",
  "ab",
  "a",
  "bb",
  "b",
];
const MODE_NAMES: Record<string, string> = {
  "02457911": "major",
  "02357810": "minor",
  "02357910": "dorian",
  "01357810": "phrygian",
  "02467911": "lydian",
  "02457910": "mixolydian",
  "02479": "pentatonic",
};
const CHORD_NAMES: Record<string, string> = {
  "0,2,4": "triad",
  "0,4,7": "open fifths",
  "0,3,4": "suspended",
  "0,2,6": "seventh",
  "0,4,8": "ninth",
};

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

test("frozen moods, layers, controls and saved mixes remain backward compatible", () => {
  assert.deepEqual(
    moods.map((m) => [m.id, m.world, m.intent, m.voice]),
    FROZEN_PROFILES,
  );
  assert.deepEqual(
    moods.map((m) => m.name),
    MOOD_NAMES,
  );
  assert.deepEqual(layers, FROZEN_LAYERS);
  assert.deepEqual(controls, FROZEN_CONTROLS);
  assert.deepEqual(worlds, FROZEN_WORLDS);
  assert.equal(moods.length, 24);

  for (let i = 0; i < moods.length; i++) {
    const base = factory(i);
    assert.equal(base.id, moods[i].id);
    assert.equal(base.version, 2);
    assert.deepEqual(mix(base), base);
  }
  const state = {
    ...defaults,
    saved: moods.map((_, i) => factory(i)),
  };
  assert.deepEqual(decode(JSON.stringify(state)), state);

  // Identity and journey helpers are additive: they never mutate mood data.
  const before = JSON.stringify(moods);
  for (const id of MOOD_IDS) {
    identityFor(id);
    searchText(id);
  }
  for (const journey of journeys) {
    journeyDuration(journey);
    journeyTimeline(journey);
    journeyPosition(journey, 7.5);
  }
  for (const pair of CONFUSING_PAIRS) compareArrangements(pair[0], pair[1]);
  assert.equal(JSON.stringify(moods), before);
});

test("identity coverage and lookups reject unknown and duplicate ids", () => {
  assert.deepEqual(Object.keys(identities), MOOD_IDS);
  assert.equal(Object.keys(identities).length, 24);
  assert.equal(new Set(Object.keys(identities)).size, 24);
  for (const id of MOOD_IDS) {
    const identity = identityFor(id);
    assert.ok(identity);
    assert.equal(identity.id, id);
    assert.equal(identity, identities[id]);
  }
  for (const missing of [
    "",
    "unknown",
    "Calm",
    "__proto__",
    "constructor",
    "toString",
    "hasOwnProperty",
  ]) {
    assert.equal(identityFor(missing), undefined);
    assert.equal(searchText(missing), "");
  }
});

test("identity metadata validates schema, copy rules and reciprocal related graph", () => {
  const seenPersonality = new Set<string>();
  const seenTags = new Set<string>();
  const seenContexts = new Set<string>();
  const seenSearch = new Set<string>();
  const seenDirection = Object.fromEntries(
    AXES.map((axis) => [axis, new Set<string>()]),
  );

  for (const id of MOOD_IDS) {
    const identity = identities[id];
    assert.match(identity.id, SLUG);
    assert.ok(identity.personality.length >= 3);
    assert.ok(identity.personality.length <= 5);
    assert.equal(
      new Set(identity.personality).size,
      identity.personality.length,
    );
    for (const word of identity.personality) {
      assert.match(word, /^[a-z]+(?:-[a-z]+)*$/);
      assert.ok(ASCII.test(word));
    }
    assert.ok(identity.tags.length > 0);
    assert.equal(new Set(identity.tags).size, identity.tags.length);
    for (const tag of identity.tags) {
      assert.match(tag, /^[a-z0-9]+(?:[- ][a-z0-9]+)*$/);
      assert.ok(tag.length <= 40);
    }
    assert.ok(identity.contexts.length > 0);
    assert.equal(new Set(identity.contexts).size, identity.contexts.length);
    for (const context of identity.contexts) {
      assert.match(context, /^[a-z0-9]+(?:[- ][a-z0-9]+)*$/);
      assert.ok(context.length <= 40);
    }
    assert.ok(identity.timeAffinity.length > 0);
    assert.ok(identity.timeAffinity.length <= 3);
    assert.equal(
      new Set(identity.timeAffinity).size,
      identity.timeAffinity.length,
    );
    for (const affinity of identity.timeAffinity)
      assert.ok(TIME_AFFINITY.includes(affinity));
    if (identity.timeAffinity.includes("any"))
      assert.deepEqual(identity.timeAffinity, ["any"]);
    assert.ok(identity.related.length <= 3);
    assert.equal(new Set(identity.related).size, identity.related.length);
    for (const related of identity.related) {
      assert.notEqual(related, id);
      assert.ok(MOOD_IDS.includes(related));
      assert.ok(
        identities[related].related.includes(id),
        "related is reciprocal",
      );
    }

    const keys = Object.keys(identity.direction).sort();
    assert.deepEqual(keys, [...AXES].sort());
    const text = [
      id,
      ...identity.personality,
      ...identity.tags,
      ...identity.contexts,
      ...identity.timeAffinity,
      ...AXES.map((axis) => identity.direction[axis]),
    ];
    for (const value of text) {
      assert.ok(ASCII.test(value), `non-ASCII text in ${id}: ${value}`);
      assert.doesNotMatch(
        value,
        HEALTH_CLAIM,
        `health claim in ${id}: ${value}`,
      );
    }
    for (const axis of AXES) {
      const value = identity.direction[axis];
      assert.ok(value.length >= 20 && value.length <= 260);
      assert.equal(value, value.toLowerCase());
      assert.equal(value.trim(), value);
      assert.ok(seenDirection[axis].has(value) === false, `${axis} duplicate`);
      seenDirection[axis].add(value);
    }
    // Direction text is grounded in the live mood/arrangement data.
    const mood = moods.find((m) => m.id === id)!;
    const dir = identity.direction;
    const [intensity, complexity, environment, warmth, motion, space] =
      mood.shape;
    assert.match(dir.ensemble, new RegExp("\\b" + mood.voice + "\\b"));
    assert.ok(dir.ensemble.includes("pad bed " + mood.bed));
    assert.ok(
      dir.ensemble.includes(
        mood.levels[1] > 0 ? "drone " + mood.levels[1] : "no drone",
      ),
    );
    const mode = mood.scale.join("");
    const chords = mood.intervals.join(",");
    const keyName = KEY_NAMES[mood.key % 12] + (Math.floor(mood.key / 12) - 1);
    const modeName = MODE_NAMES[mode] ?? `scale ${mode}`;
    const chordName = CHORD_NAMES[chords] ?? `intervals ${chords}`;
    assert.ok(dir.harmony.startsWith(`${keyName} ${modeName} ${chordName};`));
    assert.ok(
      dir.harmony.includes(
        `${mood.route.length}-chord route [${mood.route.join(",")}]`,
      ),
    );
    // Rhythm text reflects the live v0.3.0 palette: bass and percussion only
    // on rhythmic moods; quiet and restorative moods remain percussion-free.
    const palette = paletteFor(id);
    if (palette?.perc) {
      assert.ok(
        dir.rhythm.includes(`percussion ${palette.perc.kit.join("/")}`),
      );
      assert.equal(dir.rhythm.includes("no percussion"), false);
    } else {
      assert.ok(dir.rhythm.includes("no percussion"));
    }
    assert.ok(
      dir.rhythm.includes(palette?.bass ? `bass ${palette.bass}` : "no bass"),
    );
    if (mood.pulse > 0) assert.ok(dir.rhythm.includes("pulse " + mood.pulse));
    else assert.ok(dir.rhythm.includes("no pulse"));
    if (mood.gap > 0) {
      assert.ok(
        dir.rhythm.includes(`motif ${mood.pattern}, gap ${mood.gap} s`),
      );
      assert.ok(dir.arc.includes(`${mood.pattern} motif on`));
      assert.ok(dir.arc.includes("seeded skips"));
    } else {
      assert.ok(dir.rhythm.includes(`phrase-less, pattern ${mood.pattern}`));
      assert.ok(dir.arc.includes(`phrase-less pattern ${mood.pattern}`));
    }
    assert.equal(
      dir.tempo,
      `${mood.bpm ? mood.bpm + " bpm" : "free"}; span ${mood.span} s, gap ${mood.gap} s`,
    );
    assert.equal(
      dir.dynamics,
      `intensity ${intensity}, complexity ${complexity}, environment ${environment}, warmth ${warmth}, motion ${motion}, space ${space}`,
    );
    const active = mood.levels
      .map((level, i) =>
        i >= 2 && level > 0 ? `${FROZEN_LAYERS[i].toLowerCase()} ${level}` : "",
      )
      .filter(Boolean)
      .join(", ");
    assert.equal(
      dir.texture,
      `${active || "no nature layer"}; space ${space}; bed ${mood.bed}`,
    );
    assert.ok(dir.arc.includes(`${mood.route.length}-chord route`));
    assert.ok(dir.visual.includes(mood.world.toLowerCase()));
    if (mood.world === "Horizon") {
      assert.ok(dir.visual.includes(`hue-rotate ${mood.hue} deg`));
    } else {
      assert.equal(dir.visual.includes("hue-rotate"), false);
      assert.ok(dir.visual.includes(`motion ${motion}`));
      assert.ok(dir.visual.includes(`complexity ${complexity}`));
      assert.ok(dir.visual.includes(`warmth ${warmth}`));
    }

    assert.equal(
      seenPersonality.has(JSON.stringify(identity.personality)),
      false,
    );
    seenPersonality.add(JSON.stringify(identity.personality));
    assert.equal(seenTags.has(JSON.stringify(identity.tags)), false);
    seenTags.add(JSON.stringify(identity.tags));
    assert.equal(seenContexts.has(JSON.stringify(identity.contexts)), false);
    seenContexts.add(JSON.stringify(identity.contexts));

    const search = searchText(id);
    assert.equal(search, search.toLowerCase());
    assert.ok(ASCII.test(search));
    assert.doesNotMatch(search, HEALTH_CLAIM);
    for (const value of [
      id,
      ...identity.personality,
      ...identity.tags,
      ...identity.contexts,
      ...identity.timeAffinity,
    ])
      assert.ok(search.includes(value.toLowerCase()));
    for (const axis of AXES) {
      const positive = identity.direction[axis]
        .replace(/\bno (?:bass|percussion|pulse|drone|nature layer)\b/g, "")
        .replace(/(?:,\s*)+/g, ", ")
        .replace(/\s*,\s*;/g, ";")
        .replace(/^[\s,;]+|[\s,;]+$/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      if (positive)
        assert.ok(search.includes(positive), `${id} ${axis} search text`);
    }
    // Absence clauses are omitted so queries match only moods that use them.
    assert.doesNotMatch(
      search,
      /\bno (?:bass|percussion|pulse|drone|nature layer)\b/,
    );
    assert.equal(seenSearch.has(search), false);
    seenSearch.add(search);
  }
  assert.equal(seenSearch.size, 24);
  assert.equal(seenDirection.visual.size, 24);
  for (const word of ["bass", "percussion", "drone", "pulse"])
    assert.equal(
      new RegExp("\\b" + word + "\\b").test(searchText("calm")),
      false,
      `calm search should not match ${word}`,
    );
  for (const word of ["bass", "percussion", "pulse"])
    assert.ok(searchText("energize").includes(word), word);
  assert.ok(searchText("grounded").includes("bass"));
});

test("curated journeys validate structure, bounds, coverage and lookups", () => {
  assert.ok(journeys.length >= 4 && journeys.length <= 6);
  assert.equal(new Set(journeys.map((j) => j.id)).size, journeys.length);
  const covered = new Set<string>();
  const startIntents: string[] = [];
  for (const journey of journeys) {
    assert.match(journey.id, SLUG);
    assert.ok(ASCII.test(journey.name));
    assert.equal(journey.name.trim(), journey.name);
    assert.ok(journey.name.length >= 1 && journey.name.length <= 60);
    assert.ok(ASCII.test(journey.description));
    assert.ok(journey.description.length > 0);
    assert.doesNotMatch(journey.description, HEALTH_CLAIM);
    assert.ok(journey.segments.length >= 3 && journey.segments.length <= 6);
    const moodsUsed = new Set<string>();
    for (let i = 0; i < journey.segments.length; i++) {
      const segment = journey.segments[i];
      assert.ok(
        MOOD_IDS.includes(segment.mood),
        `unknown mood ${segment.mood}`,
      );
      assert.ok(Number.isInteger(segment.minutes));
      assert.ok(segment.minutes >= 1 && segment.minutes <= 180);
      if (i > 0) assert.notEqual(segment.mood, journey.segments[i - 1].mood);
      assert.equal(moodsUsed.has(segment.mood), false, "mood repeats once");
      moodsUsed.add(segment.mood);
      covered.add(segment.mood);
    }
    const total = journey.segments.reduce((sum, s) => sum + s.minutes, 0);
    assert.equal(journeyDuration(journey), total);
    assert.ok(total >= 20 && total <= 120);

    const timeline = journeyTimeline(journey);
    assert.equal(timeline.length, journey.segments.length);
    assert.equal(timeline[0].startMinute, 0);
    for (let i = 0; i < timeline.length; i++) {
      const item = timeline[i];
      assert.equal(item.mood, journey.segments[i].mood);
      assert.equal(
        item.endMinute - item.startMinute,
        journey.segments[i].minutes,
      );
      if (i > 0) assert.equal(item.startMinute, timeline[i - 1].endMinute);
      assert.equal(
        item.moodIndex,
        moods.findIndex((m) => m.id === item.mood),
      );
      assert.ok(item.moodIndex >= 0 && item.moodIndex < moods.length);
    }
    assert.equal(timeline[timeline.length - 1].endMinute, total);
    assert.deepEqual(journeyTimeline(journey), timeline);
    assert.equal(journeyById(journey.id), journey);
    startIntents.push(
      moods.find((m) => m.id === journey.segments[0].mood)!.intent,
    );
  }
  assert.equal(covered.size, MOOD_IDS.length);
  assert.equal(new Set(startIntents).size, journeys.length);
  for (const missing of ["", "unknown", "__proto__", "constructor", "toString"])
    assert.equal(journeyById(missing), undefined);
});

test("journeyPosition advances deterministically on rendered elapsed time", () => {
  for (const journey of journeys) {
    const timeline = journeyTimeline(journey);
    const total = journeyDuration(journey);
    const snapshot = JSON.stringify(journey);

    const start = journeyPosition(journey, 0);
    assert.equal(start.index, 0);
    assert.equal(start.mood, timeline[0].mood);
    assert.equal(start.moodIndex, timeline[0].moodIndex);
    assert.equal(start.startMinute, 0);
    assert.equal(start.elapsedMinute, 0);
    assert.equal(start.remainingMinutes, total);
    assert.equal(start.progress, 0);
    assert.equal(start.segmentProgress, 0);
    assert.equal(start.finished, false);

    for (let i = 1; i < timeline.length; i++) {
      const boundary = timeline[i].startMinute;
      const at = journeyPosition(journey, boundary);
      assert.equal(at.index, i, `${journey.id} boundary ${boundary}`);
      assert.equal(at.mood, timeline[i].mood);
      assert.equal(at.moodIndex, timeline[i].moodIndex);
      assert.equal(at.startMinute, boundary);
      assert.equal(at.endMinute, timeline[i].endMinute);
      assert.equal(at.elapsedMinute, boundary);
      assert.equal(at.remainingMinutes, total - boundary);
      assert.equal(at.segmentProgress, 0);
      assert.equal(at.progress, boundary / total);
      assert.equal(at.finished, false);

      const before = journeyPosition(journey, boundary - 0.001);
      assert.equal(before.index, i - 1);
      assert.ok(before.segmentProgress > 0.999);
      assert.equal(before.finished, false);
    }

    for (let i = 0; i < timeline.length; i++) {
      const segment = timeline[i];
      const mid = journeyPosition(
        journey,
        segment.startMinute + (segment.endMinute - segment.startMinute) / 2,
      );
      assert.equal(mid.index, i);
      assert.ok(Math.abs(mid.segmentProgress - 0.5) < 1e-9);
      assert.ok(Math.abs(mid.progress - mid.elapsedMinute / total) < 1e-9);
    }

    const end = journeyPosition(journey, total);
    assert.equal(end.index, timeline.length - 1);
    assert.equal(end.mood, timeline[timeline.length - 1].mood);
    assert.equal(end.elapsedMinute, total);
    assert.equal(end.remainingMinutes, 0);
    assert.equal(end.progress, 1);
    assert.equal(end.segmentProgress, 1);
    assert.equal(end.finished, true);

    const beyond = journeyPosition(journey, total + 120);
    assert.deepEqual(beyond, end);

    for (const bad of [-5, NaN, Infinity, -Infinity]) {
      const clamped = journeyPosition(journey, bad);
      assert.equal(clamped.elapsedMinute, 0);
      assert.equal(clamped.index, 0);
      assert.equal(clamped.progress, 0);
      assert.equal(clamped.finished, false);
    }

    let previousIndex = 0;
    let previousProgress = 0;
    for (let step = 0; step <= 240; step++) {
      const elapsed = (total * step) / 240;
      const position = journeyPosition(journey, elapsed);
      assert.ok(position.index >= previousIndex);
      assert.ok(position.progress >= previousProgress);
      assert.ok(position.progress >= 0 && position.progress <= 1);
      assert.ok(position.segmentProgress >= 0 && position.segmentProgress <= 1);
      assert.equal(position.mood, timeline[position.index].mood);
      assert.equal(position.moodIndex, timeline[position.index].moodIndex);
      assert.equal(position.finished, elapsed >= total);
      assert.deepEqual(position, journeyPosition(journey, elapsed));
      previousIndex = position.index;
      previousProgress = position.progress;
    }
    assert.equal(JSON.stringify(journey), snapshot);
  }

  // Player observations report rendered seconds; 600 s is exactly the 10-minute
  // boundary of first-light, so the half-open timeline moves on while 599 s stays.
  const firstLight = journeyById("first-light")!;
  assert.equal(journeyPosition(firstLight, 599 / 60).index, 0);
  assert.equal(journeyPosition(firstLight, 600 / 60).index, 1);
  assert.equal(journeyPosition(firstLight, 600 / 60).mood, "energize");
});

test("arrangement signatures are complete, unique and deterministic", () => {
  assert.deepEqual(Object.keys(signatures), MOOD_IDS);
  assert.equal(
    new Set(Object.values(signatures).map((s) => JSON.stringify(s))).size,
    24,
  );
  assert.deepEqual(axisNames, Object.keys(axisWeights));
  assert.equal(axisNames.length, 7);
  for (const axis of axisNames) {
    assert.ok(Number.isFinite(axisWeights[axis]));
    assert.ok(axisWeights[axis] > 0);
  }

  for (let i = 0; i < moods.length; i++) {
    const mood = moods[i];
    const signature = signatureFor(mood.id);
    assert.equal(signature, signatures[mood.id]);
    assert.ok(signature);
    assert.equal(signature.id, mood.id);
    assert.equal(signature.voice, mood.voice);
    assert.equal(signature.world, mood.world);
    assert.equal(signature.intent, mood.intent);
    assert.equal(signature.key, mood.key);
    assert.deepEqual(signature.mode, mood.scale);
    assert.deepEqual(signature.chords, mood.intervals);
    assert.equal(signature.routeLength, mood.route.length);
    assert.equal(signature.span, mood.span);
    assert.equal(signature.gap, mood.gap);
    assert.equal(signature.bpm, mood.bpm);
    assert.equal(signature.pulse, mood.pulse);
    assert.equal(signature.pattern, mood.pattern);
    assert.equal(
      signature.patternDensity,
      mood.pattern.replaceAll(".", "").length / mood.pattern.length,
    );
    assert.equal(signature.bed, mood.bed);
    assert.deepEqual(signature.levels, mood.levels);
    assert.deepEqual(signature.shape, mood.shape);
    assert.equal(signature.hue, mood.hue);
    assert.equal(signature.color, mood.color);
    assert.notEqual(signature.levels, mood.levels);
    assert.notEqual(signature.mode, mood.scale);
  }
  for (const missing of ["", "unknown", "__proto__", "constructor", "toString"])
    assert.equal(signatureFor(missing), undefined);

  for (const id of MOOD_IDS) {
    const self = compareArrangements(id, id);
    assert.equal(self.distance, 0);
    for (const axis of axisNames) assert.equal(self.axes[axis], 0);
  }
  for (const [a, b] of CONFUSING_PAIRS) {
    const forward = compareArrangements(a, b);
    const backward = compareArrangements(b, a);
    assert.equal(forward.distance, backward.distance);
    assert.deepEqual(
      compareSignatures(signatureFor(a)!, signatureFor(b)!),
      forward,
    );
    assert.deepEqual(Object.keys(forward.axes).sort(), [...axisNames].sort());
    assert.ok(Number.isFinite(forward.distance));
    assert.ok(forward.distance > 0 && forward.distance <= 1);
    for (const axis of axisNames) {
      assert.ok(Number.isFinite(forward.axes[axis]));
      assert.ok(forward.axes[axis] >= 0 && forward.axes[axis] <= 1);
    }
  }
  for (const bad of [
    ["unknown", "calm"],
    ["calm", "unknown"],
    ["__proto__", "calm"],
  ])
    assert.throws(() => compareArrangements(bad[0], bad[1]), RangeError);

  const all = compareAll();
  assert.equal(all.length, (24 * 23) / 2);
  assert.deepEqual(compareAll(), all);
  assert.equal(
    new Set(all.map((pair) => [pair.a, pair.b].sort().join("|"))).size,
    all.length,
  );
  for (let i = 1; i < all.length; i++)
    assert.ok(all[i - 1].distance <= all[i].distance);
  const distances = all.map((pair) => pair.distance);
  assert.ok(Math.min(...distances) > 0.1);
  assert.ok(Math.max(...distances) <= 1);
  assert.ok(distances.reduce((sum, d) => sum + d, 0) / distances.length > 0.35);
  assert.ok(median(distances) > 0.4);
  for (const pair of all) {
    assert.deepEqual(pair, compareArrangements(pair.a, pair.b));
    const strong = axisNames.filter((axis) => pair.axes[axis] >= 0.1);
    assert.ok(strong.length >= 2, `${pair.a}/${pair.b} needs separating axes`);
    assert.ok(Math.max(...axisNames.map((axis) => pair.axes[axis])) >= 0.2);
  }
  // Every subdued pair is numerically distinct from every other subdued pair.
  const subduedPairs = all.filter(
    (pair) => SUBDUED_IDS.includes(pair.a) && SUBDUED_IDS.includes(pair.b),
  );
  assert.equal(subduedPairs.length, (SUBDUED_IDS.length * 12) / 2);
  for (const pair of subduedPairs) assert.ok(pair.distance > 0.1);
});

test("confusing pairs are separated in data, identity and docs", () => {
  const docs = readFileSync(
    new URL("../docs/Moods.md", import.meta.url),
    "utf8",
  );
  assert.equal(
    new Set(CONFUSING_PAIRS.map((p) => p.join("|"))).size,
    CONFUSING_PAIRS.length,
  );
  for (const [a, b] of CONFUSING_PAIRS) {
    assert.ok(MOOD_IDS.includes(a) && MOOD_IDS.includes(b));
    assert.notEqual(a, b);
    const comparison = compareArrangements(a, b);
    assert.ok(comparison.distance > 0.1);
    const strong = axisNames.filter((axis) => comparison.axes[axis] >= 0.1);
    assert.ok(strong.length >= 2);
    const first = identities[a];
    const second = identities[b];
    for (const axis of AXES)
      assert.notEqual(first.direction[axis], second.direction[axis]);
    assert.notEqual(searchText(a), searchText(b));
    assert.notEqual(
      JSON.stringify(first.personality),
      JSON.stringify(second.personality),
    );
    assert.notEqual(JSON.stringify(first.tags), JSON.stringify(second.tags));
    assert.notEqual(
      JSON.stringify(first.contexts),
      JSON.stringify(second.contexts),
    );
    assert.ok(docs.includes(`${a} / ${b}`), `docs must list ${a} / ${b}`);
  }
  for (const journey of journeys) {
    assert.ok(docs.includes(journey.id), `docs must list ${journey.id}`);
    assert.ok(docs.includes(journey.name), `docs must list ${journey.name}`);
  }
  for (const axis of AXES)
    assert.ok(docs.includes(axis), `docs missing ${axis}`);
});

test("identity, journey and compare modules stay pure and Node-importable", () => {
  const files = [
    new URL("../src/identity.ts", import.meta.url),
    new URL("../src/journeys.ts", import.meta.url),
    new URL("../src/compare.ts", import.meta.url),
  ];
  const forbidden = [
    /\bMath\.random\b/,
    /\bDate\b/,
    /\blocalStorage\b/,
    /\bsessionStorage\b/,
    /\bindexedDB\b/,
    /\bdocument\b/,
    /\bwindow\b/,
    /\bfetch\s*\(/,
    /\bXMLHttpRequest\b/,
    /\bnavigator\b/,
    /\bReact\b/,
    /\bAudioContext\b/,
    /\bsetTimeout\b/,
    /\bsetInterval\b/,
    /\bperformance\b/,
  ];
  for (const file of files) {
    const raw = readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    const code = raw.replace(
      /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g,
      '""',
    );
    for (const pattern of forbidden)
      assert.doesNotMatch(code, pattern, `${file.pathname} must stay pure`);
    const imports = [...raw.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    for (const specifier of imports)
      assert.match(specifier, /^\.\/[a-z-]+\.ts$/, `${file.pathname} import`);
  }
  // Data helpers are usable directly in Node without a browser environment.
  assert.equal(typeof identityFor("calm"), "object");
  assert.equal(typeof journeyById("wide-sky"), "object");
  assert.equal(typeof compareArrangements("calm", "dream"), "object");
});
