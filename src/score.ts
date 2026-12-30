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
    version: 1 as const,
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
    0,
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
    5,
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
    2,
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
];
export type Mood = (typeof moods)[number];
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
export function chord(m: Mood, d: number) {
  return [0, 2, 4].map(
    (i) => m.key + m.scale[(i + d) % 7] + (i + d >= 7 ? 12 : 0),
  );
}
export class Score {
  next = 0;
  melody = 0;
  step = -1;
  phrase = 0;
  notes = [48, 55, 62];
  rng;
  constructor(seed: number) {
    this.rng = random(seed);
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
        triad.push(triad.shift()! + 12);
      }
      this.next = t + m.span * (0.75 + 0.55 * this.rng());
      this.phrase = this.rng() < 0.5 ? 0 : 2;
    }
    if (m.gap && t >= this.melody) {
      this.melody = t + (m.gap * (0.75 + this.rng())) / (0.42 + density);
      this.phrase = (this.phrase + (this.rng() < 0.75 ? 1 : 2)) % 3;
      return this.notes[this.phrase] + 12;
    }
    return 0;
  }
}
