import { plans } from "./arrangements.ts";
import { random } from "./random.ts";
export { random } from "./random.ts";
export const layers = [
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
export const controls = [
  "Intensity",
  "Complexity",
  "Environment",
  "Warmth",
  "Motion",
  "Space",
];
const mixolydian = [0, 2, 4, 5, 7, 9, 10],
  phrygian = [0, 1, 3, 5, 7, 8, 10],
  pentatonic = [0, 2, 4, 7, 9];
const major = [0, 2, 4, 5, 7, 9, 11],
  minor = [0, 2, 3, 5, 7, 8, 10],
  dorian = [0, 2, 3, 5, 7, 9, 10],
  lydian = [0, 2, 4, 6, 7, 9, 11];
function profile(
  name: string,
  description: string,
  key: number,
  scale: number[],
  route: number[],
  span: number,
  gap: number,
  color: number,
  levels: Record<number, number>,
  shape: number[],
  hue: number,
) {
  return {
    version: 2 as const,
    id: name.toLowerCase().replaceAll(" ", "-"),
    ...plans[name],
    name,
    description,
    key,
    scale,
    route,
    span,
    gap,
    color,
    levels: layers.map((_, i) => levels[i] ?? 0),
    shape,
    hue,
  };
}
export const moods = [
  profile(
    "Calm",
    "Soft, unfolding chords over a gentle tide.",
    50,
    major,
    [0, 3, 5, 4],
    26,
    8,
    0,
    { 0: 0.66, 4: 0.34 },
    [0.55, 0.45, 0.5, 0.6, 0.4, 0.6],
    0,
  ),
  profile(
    "Deep Sleep",
    "Low drones drift through velvet brown noise.",
    41,
    minor,
    [0, 3, 0, 5],
    72,
    0,
    0,
    { 0: 0.22, 1: 0.45, 13: 0.56 },
    [0.35, 0.12, 0.6, 0.94, 0.12, 0.28],
    55,
  ),
  profile(
    "Dream",
    "Floating bells and distant currents of air.",
    53,
    lydian,
    [0, 1, 4, 5],
    32,
    7,
    1,
    { 0: 0.65, 6: 0.25 },
    [0.5, 0.66, 0.45, 0.34, 0.56, 0.94],
    107,
  ),
  profile(
    "Focus",
    "A steady tonal center wrapped in pink noise.",
    48,
    dorian,
    [0, 0, 3, 0, 4],
    48,
    2,
    0,
    { 0: 0.45, 1: 0.26, 12: 0.4 },
    [0.45, 0.35, 0.55, 0.54, 0.15, 0.22],
    -28,
  ),
  profile(
    "Meditation",
    "A sustained fifth with occasional bell tones.",
    45,
    major,
    [0, 4, 0],
    58,
    21,
    1,
    { 0: 0.32, 1: 0.6, 5: 0.2 },
    [0.42, 0.2, 0.42, 0.5, 0.18, 0.84],
    -110,
  ),
  profile(
    "Cozy",
    "Warm plucks by the fire as rain falls outside.",
    48,
    major,
    [0, 5, 3, 4],
    19,
    1.5,
    2,
    { 0: 0.6, 2: 0.3, 8: 0.44 },
    [0.55, 0.55, 0.5, 0.75, 0.36, 0.38],
    -148,
  ),
  profile(
    "Cosmic",
    "Wide, shifting overtones in a distant sky.",
    43,
    lydian,
    [0, 4, 1, 5, 2],
    43,
    12,
    3,
    { 0: 0.65, 1: 0.44, 6: 0.24 },
    [0.55, 0.72, 0.38, 0.42, 0.82, 1],
    88,
  ),
  profile(
    "Melancholy",
    "Quiet minor phrases against falling rain.",
    50,
    minor,
    [0, 5, 2, 6, 3],
    18,
    6,
    2,
    { 0: 0.64, 2: 0.43 },
    [0.46, 0.53, 0.52, 0.64, 0.36, 0.72],
    35,
  ),
  profile(
    "Energize",
    "Bright rising figures and a light forest pulse.",
    55,
    major,
    [0, 3, 4, 5, 3, 4],
    11,
    0.5,
    2,
    { 0: 0.7, 7: 0.37 },
    [0.65, 0.84, 0.44, 0.28, 0.77, 0.46],
    -80,
  ),
  profile(
    "Reading",
    "Understated harmonies with a soft breeze.",
    46,
    major,
    [0, 3, 0, 5],
    37,
    15,
    0,
    { 0: 0.47, 10: 0.28 },
    [0.44, 0.26, 0.43, 0.76, 0.22, 0.35],
    -55,
  ),

  profile(
    "Nostalgic",
    "Electric tines circle a descending seventh.",
    46,
    dorian,
    [0, 6, 3, 5],
    14,
    1,
    0,
    { 0: 0.73, 8: 0.21 },
    [0.5, 0.62, 0.4, 0.7, 0.28, 0.48],
    -125,
  ),
  profile(
    "Hopeful",
    "Open piano figures climb through northern light.",
    51,
    lydian,
    [0, 4, 5, 1, 3],
    12,
    1,
    2,
    { 0: 0.78, 6: 0.2 },
    [0.56, 0.6, 0.36, 0.44, 0.52, 0.66],
    -10,
  ),
  profile(
    "Curious",
    "Seven-step plucks slip around the downbeat.",
    53,
    mixolydian,
    [0, 6, 4, 3],
    9,
    0.5,
    2,
    { 0: 0.8, 5: 0.24 },
    [0.54, 0.72, 0.36, 0.29, 0.61, 0.29],
    106,
  ),
  profile(
    "Determined",
    "Measured bass pulses beneath open fifths.",
    43,
    dorian,
    [0, 3, 6, 0, 4],
    16,
    1,
    0,
    { 0: 0.8, 10: 0.21 },
    [0.67, 0.44, 0.28, 0.44, 0.31, 0.18],
    68,
  ),
  profile(
    "Weightless",
    "Breath tones drift above slowly suspended ninths.",
    47,
    lydian,
    [0, 2, 1, 4],
    39,
    9,
    3,
    { 0: 0.66, 4: 0.24 },
    [0.51, 0.58, 0.47, 0.43, 0.7, 0.98],
    32,
  ),
  profile(
    "Rainy",
    "Faint electric keys among drops and distant thunder.",
    52,
    minor,
    [0, 3, 6, 2],
    21,
    4,
    0,
    { 0: 0.71, 3: 0.31, 9: 0.38 },
    [0.5, 0.47, 0.51, 0.68, 0.31, 0.54],
    48,
  ),
  profile(
    "Oceanic",
    "A choir swells and recedes with the sea.",
    45,
    mixolydian,
    [0, 6, 3, 0],
    31,
    11,
    3,
    { 0: 0.62, 4: 0.63 },
    [0.55, 0.5, 0.56, 0.53, 0.63, 0.78],
    19,
  ),
  profile(
    "Nocturnal",
    "Low bowls surface in dark suspended chords.",
    42,
    phrygian,
    [0, 1, 0, 3],
    62,
    17,
    1,
    { 0: 0.5, 13: 0.39 },
    [0.4, 0.24, 0.46, 0.82, 0.16, 0.7],
    86,
  ),
  profile(
    "Sunlit",
    "Skipping strings trace bright syncopations.",
    54,
    mixolydian,
    [0, 3, 6, 4],
    8,
    0.5,
    2,
    { 0: 0.78, 4: 0.2 },
    [0.63, 0.71, 0.33, 0.34, 0.52, 0.37],
    -114,
  ),
  profile(
    "Mysterious",
    "Glass echoes and half-step shadows.",
    44,
    phrygian,
    [0, 1, 5, 3, 1],
    24,
    7,
    1,
    { 0: 0.64, 6: 0.32 },
    [0.52, 0.54, 0.42, 0.54, 0.58, 0.9],
    97,
  ),
  profile(
    "Majestic",
    "Long choral arches over a ceremonial pulse.",
    48,
    major,
    [0, 4, 3, 5, 0],
    23,
    2,
    3,
    { 0: 0.68, 1: 0.28 },
    [0.62, 0.64, 0.43, 0.52, 0.63, 0.82],
    -81,
  ),
  profile(
    "Playful",
    "Pentatonic wooden keys tumble in groups of five.",
    50,
    pentatonic,
    [0, 2, 3, 1],
    7,
    0.5,
    2,
    { 0: 0.8, 7: 0.22 },
    [0.61, 0.81, 0.34, 0.28, 0.65, 0.24],
    127,
  ),
  profile(
    "Grounded",
    "Bass harmonics settle into a bed of crackles.",
    41,
    dorian,
    [0, 4, 3, 2],
    34,
    8,
    0,
    { 0: 0.71, 8: 0.4 },
    [0.55, 0.4, 0.46, 0.75, 0.23, 0.26],
    -150,
  ),
  profile(
    "Solitary",
    "Exposed piano notes leave room for the storm.",
    47,
    minor,
    [0, 5, 3, 6, 0],
    29,
    6,
    2,
    { 0: 0.81, 2: 0.23, 9: 0.33 },
    [0.52, 0.32, 0.38, 0.49, 0.27, 0.74],
    54,
  ),
];
export type Mood = (typeof moods)[number];
export const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
export function chord(m: Mood, d: number) {
  const length = m.scale.length;
  return m.intervals.map(
    (i) =>
      m.key + m.scale[(i + d) % length] + 12 * Math.floor((i + d) / length),
  );
}
export class Score {
  beat = 0;
  accent = 1;
  bar = 0;
  next = 0;
  melody = 0;
  step = -1;
  phrase = 0;
  notes = [48, 55, 62];
  rng;
  constructor(seed: number) {
    this.rng = random(seed, "audio.score");
  }
  tick(t: number, m: Mood, density: number) {
    if (t >= this.next) {
      this.step =
        (this.step + (this.step >= 0 && this.rng() < 0.16 ? 2 : 1)) %
        m.route.length;
      const triad = chord(m, m.route[this.step]);
      // Select the inversion with least total register movement.
      let cost = Infinity;
      const previous = this.notes;
      for (let i = 0; i < 3; i++) {
        const movement = triad.reduce(
          (s, n, j) => s + Math.abs(n - previous[j]),
          0,
        );
        if (movement < cost && triad[2] <= 76) {
          cost = movement;
          this.notes = triad.slice();
        }
        const bottom = triad.shift()!;
        triad.push(bottom + 12);
        triad.sort((a, b) => a - b);
      }
      this.next =
        t +
        (m.bpm
          ? (Math.max(4, Math.round((m.span * m.bpm) / 240) * 4) * 60) / m.bpm
          : m.span * (0.75 + 0.55 * this.rng()));
      this.phrase = this.rng() < 0.5 ? 0 : 2;
    }
    if (m.gap && t >= this.melody) {
      const grid = m.bpm ? 60 / m.bpm : 1;
      this.melody =
        (m.bpm ? this.melody : t) +
        m.gap * grid * (m.bpm ? 1 : (0.75 + this.rng()) / (0.42 + density));
      if (this.melody <= t) this.melody = t + m.gap * grid;
      const i = this.beat++ % m.pattern.length;
      if (i === 0) this.bar++;
      const digit =
        m.pattern[this.bar % 4 === 0 ? m.pattern.length - 1 - i : i];
      this.accent = i === 0 ? 1 : 0.63 + 0.29 * this.rng();
      if (digit === "." || (i && this.rng() > 0.55 + 0.45 * density)) return 0;
      this.phrase = i && this.rng() < 0.14 ? this.phrase : Number(digit);
      return this.notes[this.phrase] + 12;
    }
    return 0;
  }
}
