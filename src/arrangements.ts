export type Voice =
  | "glass"
  | "reed"
  | "felt"
  | "pluck"
  | "tines"
  | "mallet"
  | "choir"
  | "bowl"
  | "bass";
function plan(
  world: string,
  intent: string,
  voice: Voice,
  bed: number,
  bpm: number,
  pattern: string,
  intervals: number[],
  pulse = 0,
) {
  return { world, intent, voice, bed, bpm, pattern, intervals, pulse };
}
const triad = [0, 2, 4],
  open = [0, 4, 7],
  suspended = [0, 3, 4],
  seventh = [0, 2, 6],
  ninth = [0, 4, 8];
// Digits index voices. A dot leaves a breath within a motif.
export const plans: Record<string, ReturnType<typeof plan>> = {
  Calm: plan("Horizon", "Relax", "reed", 0.88, 0, "0121", triad),
  "Deep Sleep": plan("Abyss", "Sleep", "bass", 0.74, 0, "0", open),
  Dream: plan("Aurora", "Dream", "glass", 0.42, 0, "202.12", ninth),
  Focus: plan("Horizon", "Focus", "tines", 0.44, 64, "01.10.1.", suspended),
  Meditation: plan("Bloom", "Meditate", "bowl", 0.14, 0, "0.2", open),
  Cozy: plan("Ember", "Relax", "pluck", 0.21, 68, "01.21.0.", triad),
  Cosmic: plan("Cosmos", "Dream", "choir", 0.84, 0, "1202", seventh),
  Melancholy: plan("Monsoon", "Reflect", "felt", 0.18, 0, "210.1020", seventh),
  Energize: plan("Bloom", "Move", "mallet", 0.13, 108, "0121.202", triad, 0.8),
  Reading: plan("Horizon", "Read", "felt", 0.54, 0, "10.0", suspended),
  Nostalgic: plan("Ember", "Reflect", "tines", 0.31, 73, "20.102.1", seventh),
  Hopeful: plan("Aurora", "Create", "felt", 0.23, 86, "0012.121", ninth, 0.22),
  Curious: plan(
    "Bloom",
    "Create",
    "pluck",
    0.05,
    98,
    "02.1102",
    suspended,
    0.4,
  ),
  Determined: plan("Cosmos", "Focus", "bass", 0.24, 92, "0.012010", open, 0.64),
  Weightless: plan("Abyss", "Dream", "reed", 0.68, 0, "21.201", ninth),
  Rainy: plan("Monsoon", "Read", "tines", 0.16, 0, "12.00", triad),
  Oceanic: plan("Tide", "Relax", "choir", 0.58, 0, "10.12", open),
  Nocturnal: plan("Abyss", "Sleep", "bowl", 0.43, 0, "0..1", suspended),
  Sunlit: plan("Tide", "Move", "pluck", 0.12, 114, "012.2101", seventh, 0.52),
  Mysterious: plan("Cosmos", "Reflect", "glass", 0.36, 0, "1.0102", suspended),
  Majestic: plan("Aurora", "Create", "choir", 0.99, 54, "0..21..2", open, 0.35),
  Playful: plan(
    "Bloom",
    "Move",
    "mallet",
    0.06,
    122,
    "20.120112.",
    ninth,
    0.65,
  ),
  Grounded: plan("Ember", "Meditate", "bass", 0.51, 0, "01.1", triad),
  Solitary: plan("Monsoon", "Reflect", "felt", 0.04, 0, "2.1..0", open),
};
