import { moods, type Mood } from "./score.ts";
import { clamp } from "./environment.ts";

// Numerical arrangement audit derived only from the frozen mood/plan data in
// score.ts and arrangements.ts. It never schedules notes or renders audio, so
// it cannot drift from the composition or DSP contracts owned by Agents 2/3.

export type SignatureAxis =
  | "voice"
  | "harmony"
  | "rhythm"
  | "dynamics"
  | "texture"
  | "visual"
  | "context";

export type MoodSignature = {
  id: string;
  voice: string;
  world: string;
  intent: string;
  key: number;
  mode: number[];
  chords: number[];
  routeLength: number;
  span: number;
  gap: number;
  bpm: number;
  pulse: number;
  pattern: string;
  patternDensity: number;
  bed: number;
  levels: number[];
  shape: number[];
  hue: number;
  color: number;
};

export type MoodComparison = {
  a: string;
  b: string;
  distance: number;
  axes: Record<SignatureAxis, number>;
};

// Relative importance of each axis in the weighted distance. Every axis is
// first normalised to [0, 1]; the final distance is the weighted mean.
export const axisWeights: Record<SignatureAxis, number> = {
  voice: 1.2,
  harmony: 1.5,
  rhythm: 1.6,
  dynamics: 0.9,
  texture: 1.3,
  visual: 0.7,
  context: 0.5,
};

export const axisNames = Object.keys(axisWeights) as SignatureAxis[];
const totalWeight = axisNames.reduce((sum, axis) => sum + axisWeights[axis], 0);

function density(pattern: string) {
  return pattern.length
    ? pattern.replaceAll(".", "").length / pattern.length
    : 0;
}

function build(m: Mood): MoodSignature {
  return {
    id: m.id,
    voice: m.voice,
    world: m.world,
    intent: m.intent,
    key: m.key,
    mode: [...m.scale],
    chords: [...m.intervals],
    routeLength: m.route.length,
    span: m.span,
    gap: m.gap,
    bpm: m.bpm,
    pulse: m.pulse,
    pattern: m.pattern,
    patternDensity: density(m.pattern),
    bed: m.bed,
    levels: [...m.levels],
    shape: [...m.shape],
    hue: m.hue,
    color: m.color,
  };
}

export const signatures: Record<string, MoodSignature> = Object.fromEntries(
  moods.map((m) => [m.id, build(m)]),
);

export function signatureFor(moodId: string): MoodSignature | undefined {
  return Object.hasOwn(signatures, moodId) ? signatures[moodId] : undefined;
}

function pitchMask(values: number[]) {
  const mask = Array<number>(12).fill(0);
  for (const value of values) mask[((value % 12) + 12) % 12] = 1;
  return mask;
}

function jaccard(a: number[], b: number[]) {
  let intersection = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] && b[i]) intersection++;
    if (a[i] || b[i]) union++;
  }
  return union ? 1 - intersection / union : 0;
}

function patternProfile(a: string, b: string) {
  const length = Math.max(a.length, b.length);
  if (!length) return 0;
  let changed = 0;
  for (let i = 0; i < length; i++)
    if ((a[i] ?? ".") !== (b[i] ?? ".")) changed++;
  return changed / length;
}

function digitMix(pattern: string) {
  const counts = [0, 0, 0];
  for (const char of pattern)
    if (char >= "0" && char <= "2") counts[Number(char)]++;
  return pattern.length ? counts.map((n) => n / pattern.length) : counts;
}

function rms(a: number[], b: number[]) {
  const sum = a.reduce((total, value, i) => total + (value - b[i]) ** 2, 0);
  return Math.sqrt(sum / a.length);
}

export function axisDistances(
  a: MoodSignature,
  b: MoodSignature,
): Record<SignatureAxis, number> {
  const voice = a.voice === b.voice ? 0 : 1;

  const mode = jaccard(pitchMask(a.mode), pitchMask(b.mode));
  const chord = jaccard(pitchMask(a.chords), pitchMask(b.chords));
  const rawKey = Math.abs(a.key - b.key) % 12;
  const key = Math.min(rawKey, 12 - rawKey) / 6;
  const route = clamp(Math.abs(a.routeLength - b.routeLength) / 4);
  const harmony = clamp(0.35 * mode + 0.3 * chord + 0.2 * key + 0.15 * route);

  const bpm =
    a.bpm && b.bpm
      ? Math.abs(a.bpm - b.bpm) / Math.max(a.bpm, b.bpm)
      : a.bpm || b.bpm
        ? 1
        : 0;
  const pulse = Math.abs(a.pulse - b.pulse);
  const profile = patternProfile(a.pattern, b.pattern);
  const densityDelta = Math.abs(a.patternDensity - b.patternDensity);
  const patternLength = clamp(
    Math.abs(a.pattern.length - b.pattern.length) / 8,
  );
  const mixA = digitMix(a.pattern);
  const mixB = digitMix(b.pattern);
  const digits =
    mixA.reduce((sum, value, i) => sum + Math.abs(value - mixB[i]), 0) / 2;
  const gap = clamp(Math.abs(a.gap - b.gap) / 21);
  const span = clamp(Math.abs(a.span - b.span) / 72);
  const rhythm = clamp(
    0.15 * bpm +
      0.15 * pulse +
      0.2 * profile +
      0.1 * densityDelta +
      0.08 * patternLength +
      0.07 * digits +
      0.13 * gap +
      0.12 * span,
  );

  const dynamics = clamp(rms(a.shape, b.shape));

  const levelDelta = a.levels.reduce(
    (sum, value, i) => sum + Math.abs(value - b.levels[i]),
    0,
  );
  const texture = clamp(
    0.75 * clamp(levelDelta / 2) + 0.25 * Math.abs(a.bed - b.bed),
  );

  const world = a.world === b.world ? 0 : 1;
  const hueDelta = Math.abs(a.hue - b.hue) % 360;
  const hue = Math.min(hueDelta, 360 - hueDelta) / 180;
  const color = a.color === b.color ? 0 : 1;
  const visual = clamp(0.5 * world + 0.35 * hue + 0.15 * color);

  const context = a.intent === b.intent ? 0 : 1;

  return {
    voice,
    harmony,
    rhythm,
    dynamics,
    texture,
    visual,
    context,
  };
}

export function compareSignatures(
  a: MoodSignature,
  b: MoodSignature,
): MoodComparison {
  const axes = axisDistances(a, b);
  const distance =
    axisNames.reduce((sum, axis) => sum + axisWeights[axis] * axes[axis], 0) /
    totalWeight;
  return { a: a.id, b: b.id, distance, axes };
}

export function compareArrangements(a: string, b: string): MoodComparison {
  const first = signatureFor(a);
  const second = signatureFor(b);
  if (!first || !second) throw new RangeError("Unknown mood id");
  return compareSignatures(first, second);
}

export function signatureDistance(a: string, b: string) {
  return compareArrangements(a, b).distance;
}

// All 276 unordered mood pairs, closest first (ties broken by mood id) so the
// audit output is deterministic.
export function compareAll(): MoodComparison[] {
  const pairs: MoodComparison[] = [];
  for (let i = 0; i < moods.length; i++)
    for (let j = i + 1; j < moods.length; j++)
      pairs.push(compareArrangements(moods[i].id, moods[j].id));
  const order = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return pairs.sort(
    (x, y) => x.distance - y.distance || order(x.a, y.a) || order(x.b, y.b),
  );
}
