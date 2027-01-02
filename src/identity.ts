import { moods, layers, type Mood } from "./score.ts";
import { paletteAt } from "./dsp-arrangements.ts";

// Additive, pure mood identity layer for discovery, related-mood pairing and
// UI copy. Curated metadata (personality, tags, contexts, time affinity,
// related moods and arc label) is combined with live mood fields from score.ts
// so the eight musical-direction axes stay grounded in the real arrangement
// data and never duplicate composition or DSP logic.

export type TimeAffinity =
  "morning" | "afternoon" | "evening" | "night" | "any";

export type MusicalDirection = {
  // Instrument ensemble and sound palette.
  ensemble: string;
  // Harmonic language and melodic character.
  harmony: string;
  // Bass and percussion style.
  rhythm: string;
  // Tempo range and rhythmic density.
  tempo: string;
  // Dynamic contour and emotional progression.
  dynamics: string;
  // Environmental textures and spatial character.
  texture: string;
  // Long-form musical journey and gradual evolution.
  arc: string;
  // Relationship with the procedural visual world.
  visual: string;
};

export type MoodIdentity = {
  id: string;
  personality: string[];
  tags: string[];
  contexts: string[];
  timeAffinity: TimeAffinity[];
  related: string[];
  direction: MusicalDirection;
};

type Curation = {
  id: string;
  personality: string[];
  tags: string[];
  contexts: string[];
  timeAffinity: TimeAffinity[];
  related: string[];
  arc: string;
};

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
const WORLD_DESCRIPTIONS: Record<string, string> = {
  Horizon: "horizon lunar ridges and lake reflection with static css drift",
  Aurora: "aurora warped curtains over seeded terrain and stars",
  Cosmos: "cosmos spiral arms and central glow in a tilted field",
  Tide: "tide wave contours, sun disc and broken reflections",
  Ember: "ember rising glows, narrowing convection and warm sparks",
  Monsoon: "monsoon cloud haze, slanted seeded drops and ripple rings",
  Abyss: "abyss light shafts, surface glow and suspended flecks",
  Bloom: "bloom golden-angle petals with rotating ellipses",
};

function entry(
  id: string,
  personality: string[],
  tags: string[],
  contexts: string[],
  timeAffinity: TimeAffinity[],
  related: string[],
  arc: string,
): Curation {
  return { id, personality, tags, contexts, timeAffinity, related, arc };
}

const curated: Curation[] = [
  entry(
    "calm",
    ["spacious", "steady", "gentle", "open"],
    ["unhurried", "ocean air", "warm pad", "major key", "horizon"],
    ["unwinding", "reading", "evening wind-down"],
    ["any"],
    ["reading", "oceanic", "weightless"],
    "steady unfolding",
  ),
  entry(
    "deep-sleep",
    ["drowsy", "low", "velvet", "still"],
    ["deep rest", "brown noise", "drone", "low bass", "night"],
    ["sleep", "overnight listening"],
    ["night"],
    ["nocturnal", "meditation"],
    "slow chord drift",
  ),
  entry(
    "dream",
    ["floating", "lucent", "airy", "drifting"],
    ["floating bells", "glass", "wind", "lydian", "aurora"],
    ["night listening", "creative drift", "wind-down"],
    ["morning", "night"],
    ["mysterious", "weightless", "hopeful"],
    "floating suspended shimmer",
  ),
  entry(
    "focus",
    ["steady", "measured", "clear", "uncluttered"],
    ["work", "concentration", "pink noise", "dorian", "desk"],
    ["deep work", "study", "coding"],
    ["morning", "afternoon"],
    ["reading", "determined", "nostalgic"],
    "steady desk focus",
  ),
  entry(
    "meditation",
    ["quiet", "spacious", "centered", "sparse"],
    ["bells", "drone", "stream", "major", "long silence"],
    ["meditation", "quiet pause", "stillness"],
    ["morning", "evening"],
    ["deep-sleep", "nocturnal", "grounded"],
    "centered sparse bells",
  ),
  entry(
    "cozy",
    ["warm", "intimate", "hearthside", "unhurried"],
    ["fireside", "rain outside", "pluck", "metred pulse grid", "comfort"],
    ["evening at home", "reading", "tea and rain"],
    ["afternoon", "evening", "night"],
    ["nostalgic", "grounded"],
    "hearthside loop",
  ),
  entry(
    "cosmic",
    ["vast", "luminous", "orbital", "expansive"],
    ["choir", "spiral", "lydian", "deep space", "drone"],
    ["night sky", "stargazing", "creative drift"],
    ["evening", "night"],
    ["weightless", "majestic", "oceanic"],
    "slow widening drift",
  ),
  entry(
    "melancholy",
    ["wistful", "muted", "introspective", "falling"],
    ["gentle rain", "felt", "minor", "descending phrase", "monsoon"],
    ["reflection", "rainy window", "journaling"],
    ["afternoon", "evening"],
    ["solitary", "rainy", "nostalgic"],
    "raining ebb and return",
  ),
  entry(
    "energize",
    ["bright", "brisk", "upward", "lively"],
    ["rising figures", "mallet", "forest", "108 bpm", "morning energy"],
    ["movement", "morning start", "active listening"],
    ["morning", "afternoon"],
    ["playful", "sunlit", "curious"],
    "quick rising lift",
  ),
  entry(
    "reading",
    ["understated", "quiet", "bookish", "steady"],
    ["fan hush", "felt", "suspended", "low complexity", "horizon"],
    ["reading", "study", "quiet background"],
    ["any"],
    ["calm", "focus", "rainy"],
    "quiet steady background",
  ),
  entry(
    "nostalgic",
    ["remembered", "mellow", "warm", "reflective"],
    ["tines", "dorian", "fireside", "73 bpm", "memory"],
    ["reflection", "photo album", "quiet nostalgia"],
    ["afternoon", "evening"],
    ["focus", "cozy", "melancholy"],
    "reflective cycle",
  ),
  entry(
    "hopeful",
    ["rising", "open", "brightening", "earnest"],
    ["northern light", "felt", "lydian", "86 bpm", "dawn"],
    ["creative work", "morning", "walking"],
    ["morning", "afternoon"],
    ["dream", "majestic"],
    "rising open lift",
  ),
  entry(
    "curious",
    ["inquisitive", "nimble", "playful", "offbeat"],
    ["pluck", "mixolydian", "98 bpm", "stream", "syncopation"],
    ["creative play", "experimenting", "light background"],
    ["morning", "afternoon"],
    ["energize", "playful", "sunlit"],
    "lively inquiry",
  ),
  entry(
    "determined",
    ["resolute", "grounded", "purposeful", "steady"],
    ["bass pulse", "open fifths", "dorian", "92 bpm", "momentum"],
    ["focused work", "exercise", "morning"],
    ["morning", "afternoon"],
    ["focus", "grounded"],
    "firm steady momentum",
  ),
  entry(
    "weightless",
    ["suspended", "drifting", "open", "airy"],
    ["reed", "lydian", "ninth", "deep water", "floating"],
    ["floating", "night listening", "unwinding"],
    ["evening", "night"],
    ["calm", "dream", "cosmic"],
    "slow floating drift",
  ),
  entry(
    "rainy",
    ["overcast", "pattering", "close", "weathered"],
    ["heavy rain", "thunder", "tines", "minor", "storm window"],
    ["rainy day", "reading", "window watching"],
    ["afternoon", "evening"],
    ["melancholy", "reading", "solitary"],
    "showering returns",
  ),
  entry(
    "oceanic",
    ["tidal", "broad", "swelling", "open"],
    ["choir", "ocean swell", "mixolydian", "tide", "warm surf"],
    ["unwinding", "beach walk", "afternoon"],
    ["any"],
    ["calm", "cosmic", "majestic"],
    "long tidal swell",
  ),
  entry(
    "nocturnal",
    ["dark", "suspended", "hushed", "low-lit"],
    ["bowl", "phrygian", "brown noise", "night", "sparse bells"],
    ["night listening", "sleep wind-down", "dark room"],
    ["night"],
    ["deep-sleep", "meditation", "mysterious"],
    "dark sparse surfacing",
  ),
  entry(
    "sunlit",
    ["bright", "skipping", "sparkling", "buoyant"],
    ["pluck", "mixolydian", "114 bpm", "syncopation", "sun on water"],
    ["morning", "movement", "sunny walk"],
    ["morning", "afternoon"],
    ["energize", "curious", "playful"],
    "bright surface sparkle",
  ),
  entry(
    "mysterious",
    ["enigmatic", "shadowed", "glassy", "drifting"],
    ["glass echoes", "phrygian", "half step", "wind", "night sky"],
    ["night reflection", "stargazing", "creative drift"],
    ["evening", "night"],
    ["dream", "nocturnal"],
    "shadowed open question",
  ),
  entry(
    "majestic",
    ["ceremonial", "arching", "grand", "patient"],
    ["choir", "open fifths", "54 bpm", "drone", "aurora"],
    ["ceremony", "creative work", "evening"],
    ["morning", "evening"],
    ["cosmic", "hopeful", "oceanic"],
    "slow ceremonial arch",
  ),
  entry(
    "playful",
    ["tumbling", "bouncy", "light", "quizzical"],
    ["mallet", "pentatonic", "122 bpm", "forest", "play"],
    ["playful break", "movement", "family listening"],
    ["morning", "afternoon"],
    ["energize", "sunlit", "curious"],
    "bouncy tumbling romp",
  ),
  entry(
    "grounded",
    ["earthy", "settled", "warm", "low-key"],
    ["bass harmonics", "fireplace", "dorian", "free time", "grounding"],
    ["evening reset", "quiet home", "fireside"],
    ["any"],
    ["meditation", "cozy", "determined"],
    "settled low loop",
  ),
  entry(
    "solitary",
    ["exposed", "spare", "resolute", "weathered"],
    ["sparse felt", "minor", "storm", "thunder", "silence"],
    ["solitude", "storm watching", "reflection"],
    ["evening", "night"],
    ["melancholy", "rainy"],
    "rest-heavy exposed phrases",
  ),
];

const curatedById = new Map(curated.map((item) => [item.id, item]));

function build(mood: Mood, curated: Curation, index: number): MoodIdentity {
  const active = mood.levels
    .map((level, i) =>
      i >= 2 && level > 0 ? `${layers[i].toLowerCase()} ${level}` : "",
    )
    .filter(Boolean)
    .join(", ");
  const drone = mood.levels[1] > 0 ? `drone ${mood.levels[1]}` : "no drone";
  const [intensity, complexity, environment, warmth, motion, space] =
    mood.shape;
  const mode = mood.scale.join("");
  const chords = mood.intervals.join(",");
  const modeName = MODE_NAMES[mode] ?? `scale ${mode}`;
  const chordName = CHORD_NAMES[chords] ?? `intervals ${chords}`;
  const worldName = mood.world.toLowerCase();
  const world = WORLD_DESCRIPTIONS[mood.world] ?? `${worldName} world`;
  // Grounded in the live v0.3.0 instrument palette: rhythmic moods carry a
  // bass and percussion kit; quiet and restorative moods carry neither.
  const palette = paletteAt(index);
  const pulse = mood.pulse > 0 ? `soft pulse ${mood.pulse}` : "no pulse";
  const low = palette?.bass ? `bass ${palette.bass}` : "no bass";
  const drums = palette?.perc
    ? `percussion ${palette.perc.kit.join("/")} pattern ${palette.perc.pattern}`
    : "no percussion";
  const rhythm = mood.gap
    ? `${pulse}, ${low}, ${drums}; motif ${mood.pattern}, gap ${mood.gap} s`
    : `${pulse}, ${low}, ${drums}; phrase-less, pattern ${mood.pattern} silent`;
  const arc = mood.gap
    ? `${curated.arc}; ${mood.pattern} motif on ${mood.route.length}-chord route; seeded skips, holds and fourth-bar reversal`
    : `${curated.arc}; ${mood.route.length}-chord route with seeded skips and phrase-less pattern ${mood.pattern}`;
  const visual =
    mood.world === "Horizon"
      ? `${world}; hue-rotate ${mood.hue} deg`
      : `${world}; motion ${motion}, complexity ${complexity}, warmth ${warmth}`;
  return {
    id: curated.id,
    personality: curated.personality,
    tags: curated.tags,
    contexts: curated.contexts,
    timeAffinity: curated.timeAffinity,
    related: curated.related,
    direction: {
      ensemble: `${mood.voice} lead; pad bed ${mood.bed}; ${drone}`,
      harmony: `${KEY_NAMES[mood.key % 12]}${Math.floor(mood.key / 12) - 1} ${modeName} ${chordName}; ${mood.route.length}-chord route [${mood.route.join(",")}]`,
      rhythm,
      tempo: `${mood.bpm ? mood.bpm + " bpm" : "free"}; span ${mood.span} s, gap ${mood.gap} s`,
      dynamics: `intensity ${intensity}, complexity ${complexity}, environment ${environment}, warmth ${warmth}, motion ${motion}, space ${space}`,
      texture: `${active || "no nature layer"}; space ${space}; bed ${mood.bed}`,
      arc,
      visual,
    },
  };
}

export const identities: Record<string, MoodIdentity> = Object.fromEntries(
  moods.map((mood, index) => {
    const item = curatedById.get(mood.id);
    if (!item) throw new Error("Missing mood identity: " + mood.id);
    return [mood.id, build(mood, item, index)];
  }),
);

export function identityFor(moodId: string): MoodIdentity | undefined {
  return Object.hasOwn(identities, moodId) ? identities[moodId] : undefined;
}

// Negative absence clauses ("no bass", "no percussion", "no pulse",
// "no drone", "no nature layer") are omitted from search text so queries such
// as "bass" or "percussion" match only the moods that actually use them.
const ABSENCE = /\bno (?:bass|percussion|pulse|drone|nature layer)\b/g;
function searchable(value: string) {
  return value
    .replace(ABSENCE, "")
    .replace(/(?:,\s*)+/g, ", ")
    .replace(/\s*,\s*;/g, ";")
    .replace(/^[\s,;]+|[\s,;]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchText(moodId: string): string {
  const identity = identityFor(moodId);
  if (!identity) return "";
  const { direction } = identity;
  return [
    identity.id,
    ...identity.personality,
    ...identity.tags,
    ...identity.contexts,
    ...identity.timeAffinity,
    searchable(direction.ensemble),
    searchable(direction.harmony),
    searchable(direction.rhythm),
    searchable(direction.tempo),
    searchable(direction.dynamics),
    searchable(direction.texture),
    searchable(direction.arc),
    searchable(direction.visual),
  ]
    .join(" ")
    .toLowerCase();
}
