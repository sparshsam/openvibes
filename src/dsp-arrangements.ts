import { moods } from "./score.ts";
import type { InstrumentId } from "./dsp-instruments.ts";
import type { BassId } from "./dsp-bass.ts";
import type { PercussionId } from "./dsp-percussion.ts";

// Additive instrument selection for the 24 frozen moods (indexed by mood
// index). Quiet and restorative moods carry no bass or percussion; rhythmic
// moods get a small, low-level kit. `color` voices are struck instruments,
// `pad` voices sustain the chord bed. A mood may override these in future
// composition plans (see docs/Audio.md).
export type PercussionKit = {
  kit: PercussionId[];
  // Eighth-note grid; digits index kit, dots are rests (same grammar as motifs).
  pattern: string;
};

export type Palette = {
  color: InstrumentId;
  pad?: InstrumentId;
  bass?: BassId;
  perc?: PercussionKit;
};

const colors: InstrumentId[] = [
  "harp",
  "celesta",
  "vibraphone",
  "marimba",
  "celesta",
  "nylon",
  "tubular",
  "nylon",
  "marimba",
  "grand",
  "vibraphone",
  "celesta",
  "harp",
  "fm",
  "harp",
  "electric",
  "harp",
  "tubular",
  "harp",
  "fm",
  "tubular",
  "marimba",
  "grand",
  "grand",
];

const pads: InstrumentId[] = [
  "pipe",
  "glass-pad",
  "glass-pad",
  "analog",
  "strings",
  "warm-pad",
  "glass-pad",
  "cello",
  "warm-pad",
  "warm-pad",
  "warm-pad",
  "warm-pad",
  "glass-pad",
  "analog",
  "pipe",
  "glass-pad",
  "glass-pad",
  "glass-pad",
  "glass-pad",
  "glass-pad",
  "drawbar",
  "warm-pad",
  "warm-pad",
  "cello",
];

const bassAt: Record<number, BassId> = {
  8: "warm",
  11: "warm",
  12: "pluck",
  13: "evolve",
  18: "pluck",
  20: "warm",
  21: "pluck",
  22: "sub",
};

const kitAt: Record<number, PercussionKit> = {
  8: {
    kit: ["kick", "brush", "shaker", "hat-closed", "hat-open"],
    pattern: "0.2.1.3.0.2.4.1.",
  },
  11: { kit: ["shaker", "brush"], pattern: "0.1.0.0.0.1.0.0." },
  12: { kit: ["shaker", "conga"], pattern: "0.1.0.0.0.1.0.1." },
  13: { kit: ["kick", "hat-closed", "boom"], pattern: "0.1.0.1.0.1.2.1." },
  18: { kit: ["kick", "shaker", "conga"], pattern: "0.1.2.1.0.1.0.2." },
  20: { kit: ["kick", "tom-low", "gong"], pattern: "0.1.1....2......" },
  21: {
    kit: ["kick", "conga", "snare", "shaker"],
    pattern: "0.3.1.2.1.3.2.1.",
  },
};

export function paletteAt(i: number): Palette | undefined {
  const color = colors[i];
  if (!color) return undefined;
  return { color, pad: pads[i], bass: bassAt[i], perc: kitAt[i] };
}

export function paletteFor(id: string): Palette | undefined {
  const i = moods.findIndex((m) => m.id === id);
  return i < 0 ? undefined : paletteAt(i);
}
