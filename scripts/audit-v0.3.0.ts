/**
 * OpenVibes v0.3.0 musical and DSP audit (Agent 6 integration verification).
 * Non-browser, deterministic numerical analysis of every one of the 24 moods:
 * identity coverage, score variation and harmony, rhythm diversity, palette
 * (instruments/bass/percussion), rendered audio levels and spectral identity,
 * and sustained numerical stability (with extended runs for subdued moods).
 *
 * Run: node --experimental-strip-types scripts/audit-v0.3.0.ts
 */
import { moods } from "../src/score.ts";
import { Score } from "../src/score.ts";
import { Engine } from "../src/engine.ts";
import { paletteAt } from "../src/dsp-arrangements.ts";
import { identityFor } from "../src/identity.ts";
import { journeys } from "../src/journeys.ts";
import { defaults, factory } from "../src/data.ts";

const RATE = 24000;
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

type RenderStats = {
  rms: number;
  peak: number;
  dc: number;
  step: number;
  zcr: number;
  centroid: number;
  bands: [number, number, number, number];
  finite: boolean;
};

function render(
  moodIndex: number,
  seconds: number,
  rate = RATE,
  mutate: (m: ReturnType<typeof factory>) => void = () => {},
  seed = 42,
  warmSeconds = 1.5,
): RenderStats {
  const current = factory(moodIndex);
  mutate(current);
  const engine = new Engine(rate, 3);
  engine.state = { ...defaults, current, seed };
  const warm = Math.floor(rate * warmSeconds);
  const length = warm + Math.floor(rate * seconds);
  let sq = 0,
    peak = 0,
    dc = 0,
    step = 0,
    zc = 0,
    prev = 0,
    prevLeft = 0,
    finite = true;
  // 1024-point Hann-windowed DFT for centroid/bands on the last block.
  const N = 1024;
  const block = new Float64Array(N);
  let blockFill = 0;
  for (let i = 0; i < length; i++) {
    engine.sample();
    const l = engine.left,
      r = engine.right;
    if (!Number.isFinite(l) || !Number.isFinite(r)) finite = false;
    const mono = (l + r) / 2;
    if (i >= warm) {
      sq += mono * mono;
      const a = Math.abs(l);
      if (a > peak) peak = a;
      dc += mono;
      const d = Math.abs(l - prevLeft);
      if (d > step) step = d;
      if (mono >= 0 !== prev >= 0) zc++;
      prev = mono;
      if (blockFill < N) block[blockFill++] = mono;
    }
    prevLeft = l;
  }
  const n = length - warm;
  const rms = Math.sqrt(sq / n);
  // DFT energies in four bands.
  const bandEdges = [0, 120, 500, 2000, rate / 2];
  const bands: [number, number, number, number] = [0, 0, 0, 0];
  let total = 0,
    weighted = 0;
  if (blockFill === N) {
    for (let k = 1; k < N / 2; k++) {
      let re = 0,
        im = 0;
      for (let i = 0; i < N; i++) {
        const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
        const x = block[i] * w;
        const ang = (2 * Math.PI * k * i) / N;
        re += x * Math.cos(ang);
        im -= x * Math.sin(ang);
      }
      const mag = re * re + im * im;
      const f = (k * rate) / N;
      total += mag;
      weighted += f * mag;
      for (let b = 0; b < 4; b++)
        if (f >= bandEdges[b] && f < bandEdges[b + 1]) bands[b] += mag;
    }
  }
  const norm = total || 1;
  return {
    rms,
    peak,
    dc: dc / n,
    step,
    zcr: zc / seconds,
    centroid: weighted / norm,
    bands: bands.map((x) => x / norm) as RenderStats["bands"],
    finite,
  };
}

type TraceStats = {
  notes: number;
  chords: number;
  uniqueIntervals: number;
  uniquePitchClasses: number;
  uniqueIoI: number;
  restSlots: number;
  meanVoiceLeading: number;
  maxVoiceLeading: number;
  digest: number;
  seedAltDigest: number;
  repeats24: number;
};

function trace(moodIndex: number, seconds: number, seed: number): TraceStats {
  const m = moods[moodIndex];
  const score = new Score(seed);
  let notes = 0,
    chords = 0,
    restSlots = 0,
    vMove = 0,
    vCount = 0,
    vMax = 0,
    prev = [48, 55, 62],
    digest = 0,
    lastStep = -1;
  const intervals = new Map<number, number>(),
    pcs = new Map<number, number>(),
    iois = new Map<number, number>();
  const events: string[] = [];
  let prevTime = 0;
  for (let f = 0; f < seconds * 48000; f += 512) {
    const t = f / 48000;
    const n = score.tick(t, m, 0.7);
    digest = Math.imul(digest ^ Math.round(t * 1000) ^ n, 16777619);
    if (score.step !== lastStep) {
      chords++;
      lastStep = score.step;
      if (notes > 0) {
        const move = score.notes.reduce(
          (s, x, j) => s + Math.abs(x - prev[j]),
          0,
        );
        vMove += move;
        vCount++;
        if (move > vMax) vMax = move;
      }
      prev = score.notes.slice();
      digest = Math.imul(
        digest ^ score.notes[0] ^ (score.notes[1] << 8),
        16777619,
      );
    }
    if (n) {
      notes++;
      const iv = Math.round((t - prevTime) * 50) / 50; // 20 ms bins
      iois.set(iv, (iois.get(iv) ?? 0) + 1);
      const pc = ((n % 12) + 12) % 12;
      pcs.set(pc, (pcs.get(pc) ?? 0) + 1);
      intervals.set(n, (intervals.get(n) ?? 0) + 1);
      events.push(`${n}:${Math.round((t - prevTime) * 1000)}`);
      prevTime = t;
      digest = Math.imul(digest ^ Math.round(t * 1000) ^ (n * 131), 16777619);
    } else restSlots++;
  }
  // Exact 24-event repeats across the trace.
  const seen = new Set<string>();
  let repeats24 = 0;
  for (let i = 0; i + 24 <= events.length; i++) {
    const key = events.slice(i, i + 24).join(",");
    if (seen.has(key)) repeats24++;
    seen.add(key);
  }
  const alt = new Score(seed + 2);
  let altDigest = 0;
  for (let f = 0; f < seconds * 48000; f += 512) {
    const t = f / 48000;
    const n = alt.tick(t, m, 0.7);
    altDigest = Math.imul(altDigest ^ Math.round(t * 1000) ^ n, 16777619);
    if (n) altDigest = Math.imul(altDigest ^ (n * 131), 16777619);
  }
  return {
    notes,
    chords,
    uniqueIntervals: intervals.size,
    uniquePitchClasses: pcs.size,
    uniqueIoI: iois.size,
    restSlots,
    meanVoiceLeading: vCount ? vMove / vCount : 0,
    maxVoiceLeading: vMax,
    digest,
    seedAltDigest: altDigest,
    repeats24,
  };
}

type Row = {
  index: number;
  id: string;
  name: string;
  voice: string;
  world: string;
  subdued: boolean;
  palette: string;
  identity: boolean;
  trace: TraceStats;
  render: RenderStats;
  sustained: RenderStats;
};

const rows: Row[] = [];
for (let i = 0; i < moods.length; i++) {
  const m = moods[i];
  const palette = paletteAt(i);
  const t = trace(i, 900, 203); // 15-minute production-cadence trace
  const r = render(i, 6);
  // Sustained stability: 45 s at 16 kHz; subdued moods get 120 s.
  const sustainedSeconds = SUBDUED.includes(m.id) ? 120 : 45;
  const sustained = render(i, sustainedSeconds, 16000);
  rows.push({
    index: i,
    id: m.id,
    name: m.name,
    voice: m.voice,
    world: m.world,
    subdued: SUBDUED.includes(m.id),
    palette: palette
      ? `${palette.color}|${palette.pad ?? "-"}|${palette.bass ?? "-"}|${palette.perc ? palette.perc.kit.join("/") : "no-perc"}`
      : "none",
    identity: !!identityFor(m.id),
    trace: t,
    render: r,
    sustained,
  });
}

// ---- assertions and report ----
const failures: string[] = [];
const check = (ok: boolean, message: string) => {
  if (!ok) failures.push(message);
};
const ids = new Set(rows.map((r) => r.id));
const traceDigests = new Set(rows.map((r) => r.trace.digest));
check(rows.length === 24, "24 moods");
check(ids.size === 24, "unique mood ids");
check(traceDigests.size === 24, "24 unique 15-minute trace digests");
check(
  rows.every((r) => r.identity),
  "identity covers every mood",
);
check(
  rows.every((r) => r.render.finite && r.sustained.finite),
  "finite audio",
);
check(
  rows.every((r) => r.render.rms > 1e-5),
  "audible default render",
);
check(
  rows.every((r) => r.render.peak <= 0.76 && r.sustained.peak <= 0.76),
  "peak ceiling 0.76",
);
check(
  rows.every(
    (r) => Math.abs(r.render.dc) < 0.002 && Math.abs(r.sustained.dc) < 0.002,
  ),
  "DC bound",
);
check(
  rows.every((r) => r.render.step < 0.23 && r.sustained.step < 0.23),
  "step bound",
);
check(
  rows.every((r) => r.trace.chords > 0),
  "harmonic movement",
);
for (const r of rows) {
  if (r.subdued) {
    check(
      r.palette.endsWith("|no-perc"),
      `subdued mood ${r.id} should be percussion-free (${r.palette})`,
    );
    check(r.trace.meanVoiceLeading <= 12, `${r.id} subdued voice leading`);
  }
  if (!r.subdued && !r.palette.includes("no-perc")) {
    check(r.palette.split("|").length === 4, `${r.id} palette shape`);
  }
}
const muted = rows.filter((r) => r.subdued);
check(
  new Set(muted.map((r) => r.trace.digest)).size === muted.length,
  "subdued trace distinctness",
);
check(
  muted.every((r) => r.trace.seedAltDigest !== r.trace.digest),
  "subdued seed variation",
);
check(
  rows.every((r) => r.trace.repeats24 === 0),
  "no exact repeated 24-event windows",
);

const fmt = (n: number, d = 3) => n.toFixed(d).padStart(7);
const sections = [
  "## Per-mood audit (15-minute trace at 48 kHz/512 cadence; 6 s render at 24 kHz; sustained 45 s/120 s at 16 kHz)",
  "",
  "| Mood | Sub | Voice | World | Palette (color|pad|bass|perc) | Notes | Chords | Uniq int | Pitch cls | IOI | Rest% | VL mean/max | Seed var | Repeats | RMS | Peak | DC | Step | Centroid | ZCR | Sustained RMS/Peak/Finite |",
  "| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
  ...rows.map(
    (r) =>
      `| ${r.name} | ${r.subdued ? "yes" : ""} | ${r.voice} | ${r.world} | ${r.palette} | ${r.trace.notes} | ${r.trace.chords} | ${r.trace.uniqueIntervals} | ${r.trace.uniquePitchClasses}/12 | ${r.trace.uniqueIoI} | ${((r.trace.restSlots / (r.trace.restSlots + r.trace.notes + r.trace.chords)) * 100).toFixed(0)} | ${r.trace.meanVoiceLeading.toFixed(2)}/${r.trace.maxVoiceLeading} | ${r.trace.seedAltDigest !== r.trace.digest ? "yes" : "no"} | ${r.trace.repeats24} | ${fmt(r.render.rms, 4)} | ${fmt(r.render.peak, 3)} | ${fmt(r.render.dc, 5)} | ${fmt(r.render.step, 3)} | ${fmt(r.render.centroid, 0)} | ${fmt(r.render.zcr, 1)} | ${fmt(r.sustained.rms, 4)} / ${fmt(r.sustained.peak, 3)} / ${r.sustained.finite} |`,
  ),
  "",
  "## Subdued mood summary",
  "",
  ...muted.map(
    (r) =>
      `- **${r.name}** (${r.id}): palette \`${r.palette}\`; centroid ${r.render.centroid.toFixed(0)} Hz, RMS ${r.render.rms.toFixed(4)}, ZCR ${r.render.zcr.toFixed(1)}/s; ${r.trace.notes} notes, ${r.trace.uniqueIoI} IOI bins, ${r.trace.uniquePitchClasses} pitch classes, ${r.trace.chords} chord changes; seed variation ${r.trace.seedAltDigest !== r.trace.digest ? "yes" : "no"}; sustained ${r.sustained.finite ? "stable" : "UNSTABLE"}.`,
  ),
  "",
  "## Journeys",
  "",
  ...journeys.map(
    (j) =>
      `- ${j.name} (${j.id}): ${j.segments.map((s) => `${moods.find((m) => m.id === s.mood)?.name ?? s.mood} ${s.minutes}m`).join(" -> ")}`,
  ),
  "",
  `Result: ${failures.length ? "FAIL: " + failures.join("; ") : "PASS"}`,
];
console.log(sections.join("\n"));
if (failures.length) process.exit(1);
