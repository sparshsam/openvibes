import test from "node:test";
import assert from "node:assert/strict";
import { strike, voiceTail } from "../src/instruments.ts";
import {
  instrument,
  instrumentFamilies,
  instrumentTail,
} from "../src/dsp-instruments.ts";
import type { InstrumentId } from "../src/dsp-instruments.ts";
import { bass, bassFamilies, bassTail } from "../src/dsp-bass.ts";
import type { BassId } from "../src/dsp-bass.ts";
import { percussion, percussionFamilies } from "../src/dsp-percussion.ts";
import type { PercussionFamily, PercussionId } from "../src/dsp-percussion.ts";
import {
  Biquad,
  BANDPASS,
  Chorus,
  HIGHPASS,
  LOWPASS,
  Reverb,
  softClip,
} from "../src/dsp-effects.ts";
import { paletteAt, paletteFor } from "../src/dsp-arrangements.ts";
import { Engine } from "../src/engine.ts";
import { moods } from "../src/score.ts";
import { defaults, factory } from "../src/data.ts";
import type { Mix } from "../src/data.ts";

const RATE = 48000;
const VOICES = [
  "glass",
  "reed",
  "felt",
  "pluck",
  "tines",
  "mallet",
  "choir",
  "bowl",
  "bass",
] as const;
const INSTRUMENT_IDS = Object.keys(instrumentFamilies) as InstrumentId[];
const BASS_IDS = Object.keys(bassFamilies) as BassId[];
const PERCUSSION_IDS = Object.keys(percussionFamilies) as PercussionId[];
const SUSTAINED: InstrumentId[] = [
  "warm-pad",
  "glass-pad",
  "cello",
  "strings",
  "drawbar",
  "pipe",
  "analog",
];
const PERCUSSION_LIFE: Record<PercussionId, number> = {
  kick: 1.2,
  snare: 1,
  brush: 1.8,
  "hat-closed": 0.18,
  "hat-open": 1.5,
  shaker: 0.5,
  "tom-low": 1.6,
  conga: 0.9,
  gong: 5.9,
  boom: 2.6,
};

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len,
      wr = Math.cos(ang),
      wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1,
        ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const ur = re[i + j],
          ui = im[i + j],
          vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci,
          vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
        re[i + j] = ur + vr;
        im[i + j] = ui + vi;
        re[i + j + len / 2] = ur - vr;
        im[i + j + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = ncr;
      }
    }
  }
}

function renderSignal(
  fn: (i: number) => number,
  rate: number,
  seconds: number,
) {
  const out = new Float64Array(Math.floor(rate * seconds));
  for (let i = 0; i < out.length; i++) out[i] = fn(i);
  return out;
}

type Features = {
  rms: number;
  peak: number;
  attack: number;
  decay: number;
  centroid: number;
  flat: number;
  tail: number;
  prof: number[];
};

function features(s: Float64Array, rate: number): Features {
  let peak = 0,
    peakIdx = 0,
    energy = 0;
  for (let i = 0; i < s.length; i++) {
    const a = Math.abs(s[i]);
    if (a > peak) {
      peak = a;
      peakIdx = i;
    }
    energy += s[i] * s[i];
  }
  let attack = peakIdx / rate;
  for (let i = 0; i < s.length; i++)
    if (Math.abs(s[i]) >= 0.5 * peak) {
      attack = i / rate;
      break;
    }
  const win = Math.floor(rate * 0.01);
  let decay = (s.length - peakIdx) / rate;
  for (let i = peakIdx; i + win <= s.length; i += win) {
    let e = 0;
    for (let j = i; j < i + win; j++) e += s[j] * s[j];
    if (Math.sqrt(e / win) < 0.1 * peak) {
      decay = (i - peakIdx) / rate;
      break;
    }
  }
  const N = 8192,
    off = Math.min(peakIdx, Math.max(0, s.length - N));
  const re = new Float64Array(N),
    im = new Float64Array(N);
  for (let i = 0; i < N && off + i < s.length; i++)
    re[i] = s[off + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
  fft(re, im);
  let msum = 0,
    csum = 0,
    flatNum = 0;
  const bands = new Float64Array(8);
  for (let k = 1; k < N / 2; k++) {
    const m = re[k] * re[k] + im[k] * im[k];
    const f = (k * rate) / N;
    msum += m;
    csum += m * f;
    flatNum += Math.sqrt(m);
    bands[
      Math.min(7, Math.max(0, Math.floor(Math.log2(Math.max(1, f / 55)))))
    ] += m;
  }
  const head = Math.min(s.length, Math.floor(rate * 0.2));
  let hE = 0,
    tE = 0,
    tN = 0;
  for (let i = 0; i < head; i++) hE += s[i] * s[i];
  for (let i = Math.floor(rate * 1.5); i < s.length; i++) {
    tE += s[i] * s[i];
    tN++;
  }
  const tail = Math.log(
    (Math.sqrt(tE / Math.max(1, tN)) + 1e-5) /
      (Math.sqrt(hE / Math.max(1, head)) + 1e-5),
  );
  return {
    rms: Math.sqrt(energy / s.length),
    peak,
    attack,
    decay,
    centroid: csum / (msum || 1),
    flat: (flatNum * flatNum) / ((N / 2 - 1) * (msum || 1)),
    tail,
    prof: Array.from(bands, (v) => v / (msum || 1)),
  };
}

function vector(ft: Features) {
  return [
    Math.log(ft.rms + 1e-4),
    Math.log(ft.attack + 0.005),
    Math.log(ft.decay + 0.01),
    Math.log(ft.centroid + 10),
    ft.flat,
    ft.tail,
    ...ft.prof,
  ];
}

function distance(a: number[], b: number[]) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}

function minPairDistance(entries: { id: string; v: number[] }[]) {
  let min = Infinity,
    pair = "";
  for (let i = 0; i < entries.length; i++)
    for (let j = i + 1; j < entries.length; j++) {
      const d = distance(entries[i].v, entries[j].v);
      if (d < min) {
        min = d;
        pair = entries[i].id + "/" + entries[j].id;
      }
    }
  return { min, pair };
}

function fftCentroid(s: Float64Array, rate: number) {
  const N = 8192,
    re = new Float64Array(N),
    im = new Float64Array(N);
  for (let i = 0; i < N && i < s.length; i++)
    re[i] = s[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
  fft(re, im);
  let msum = 0,
    csum = 0;
  for (let k = 1; k < N / 2; k++) {
    const m = re[k] * re[k] + im[k] * im[k];
    msum += m;
    csum += (m * k * rate) / N;
  }
  return csum / (msum || 1);
}

function highFrequencyRatio(
  s: Float64Array,
  rate: number,
  offsetSeconds: number,
) {
  const N = 8192,
    off = Math.floor(rate * offsetSeconds),
    re = new Float64Array(N),
    im = new Float64Array(N);
  for (let i = 0; i < N && off + i < s.length; i++)
    re[i] = s[off + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
  fft(re, im);
  let hi = 0,
    total = 0;
  for (let k = 1; k < N / 2; k++) {
    const m = re[k] * re[k] + im[k] * im[k];
    total += m;
    if ((k * rate) / N > 0.45 * rate) hi += m;
  }
  return hi / (total || 1);
}

function runEngine(
  mood: number,
  seconds: number,
  rate: number,
  mutate: (mix: Mix) => void = () => {},
  seed = 3,
) {
  const current = factory(mood);
  mutate(current);
  const e = new Engine(rate, seed);
  e.state = { ...defaults, current, volume: 1 };
  let peak = 0,
    step = 0,
    prev = 0,
    dc = 0,
    energy = 0,
    finite = true;
  const n = Math.floor(rate * seconds);
  for (let i = 0; i < n; i++) {
    e.sample();
    const l = e.left,
      r = e.right;
    if (!Number.isFinite(l + r)) finite = false;
    peak = Math.max(peak, Math.abs(l), Math.abs(r));
    step = Math.max(step, Math.abs(l - prev));
    prev = l;
    dc += l;
    energy += l * l;
  }
  return {
    engine: e,
    peak,
    step,
    dc: Math.abs(dc / n),
    rms: Math.sqrt(energy / n),
    finite,
  };
}

function renderBuffer(
  mood: number,
  seconds: number,
  rate: number,
  mutate: (mix: Mix) => void = () => {},
  seed = 3,
) {
  const current = factory(mood);
  mutate(current);
  const e = new Engine(rate, seed);
  e.state = { ...defaults, current, volume: 1 };
  const n = Math.floor(rate * seconds);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    e.sample();
    out[i] = e.left;
  }
  return { engine: e, samples: out };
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

test("instrument catalog covers families and respects bounds and band limiting", () => {
  const ids = INSTRUMENT_IDS;
  assert.equal(ids.length, 16);
  assert.equal(new Set(ids).size, ids.length);
  const families = new Set(Object.values(instrumentFamilies));
  assert.equal(families.size, 8);
  for (const family of families) {
    const count = ids.filter((id) => instrumentFamilies[id] === family).length;
    assert.ok(count >= 2, `${family} should have at least two instruments`);
  }
  for (const id of ids) {
    assert.equal(instrument(id, 1, 0, 1.5), 0, id);
    assert.equal(instrument(id, 1, -1, 1.5), 0, id);
    assert.ok(Number.isFinite(instrument(id, NaN, 0.1, 1)), id);
    assert.ok(Number.isFinite(instrument(id, 1, 0.1, NaN)), id);
    let max = 0;
    for (let i = 0; i < 4000; i++) {
      const x = instrument(id, i * 0.18, i / 1000, 1.5);
      assert.ok(Number.isFinite(x), id);
      max = Math.max(max, Math.abs(x));
    }
    assert.ok(max < 3, `${id} peak ${max}`);
    const a = instrument(id, 37.2, 0.12, 1);
    assert.equal(a, instrument(id, 37.2, 0.12, 1), id);
    assert.notEqual(a, instrument(id, 37.2, 0.12, 0.5), id);
    const atk = [0.01, 0.03, 0.08].some(
      (t) => Math.abs(instrument(id, 37.2, t, 1)) > 0,
    );
    assert.ok(atk, id);
    // cap skips upper partials for additive instruments (fm sidebands are
    // bounded by the small modulation index and checked by the alias test).
    if (id !== "fm") {
      let diff = 0;
      for (let i = 0; i < 120; i++) {
        const t = 0.05 + i * 0.003;
        diff = Math.max(
          diff,
          Math.abs(
            instrument(id, 37.2, t, 1, 16) - instrument(id, 37.2, t, 1, 1),
          ),
        );
      }
      assert.ok(diff > 1e-3, `${id} cap diff ${diff}`);
    }
    const tail = instrumentTail(id);
    assert.ok(tail > 0 && tail <= 16, id);
    if (SUSTAINED.includes(id)) {
      assert.ok(
        Math.abs(instrument(id, 21.7, 8, 1)) > 1e-3,
        `${id} should sustain`,
      );
    } else {
      assert.ok(
        Math.abs(instrument(id, 21.7, 24, 1)) < 1e-3,
        `${id} should decay`,
      );
    }
  }
});

test("instrument timbres are numerically distinct and brightness-responsive", () => {
  const entries = INSTRUMENT_IDS.map((id) => ({
    id,
    v: vector(
      features(
        renderSignal(
          (i) => instrument(id, (220 * i) / RATE, i / RATE, 1),
          RATE,
          2,
        ),
        RATE,
      ),
    ),
  }));
  const { min, pair } = minPairDistance(entries);
  assert.ok(
    min > 0.25,
    `closest instruments ${pair} distance ${min.toFixed(2)}`,
  );
  for (const id of [
    "grand",
    "harp",
    "nylon",
    "marimba",
    "tubular",
    "cello",
    "strings",
    "analog",
  ] as InstrumentId[]) {
    const lo = fftCentroid(
      renderSignal(
        (i) => instrument(id, (220 * i) / RATE, i / RATE, 0.5),
        RATE,
        0.25,
      ),
      RATE,
    );
    const hi = fftCentroid(
      renderSignal(
        (i) => instrument(id, (220 * i) / RATE, i / RATE, 1.5),
        RATE,
        0.25,
      ),
      RATE,
    );
    assert.ok(
      hi > lo * 1.04,
      `${id} brightness ${lo.toFixed(0)} -> ${hi.toFixed(0)}`,
    );
  }
});

test("legacy nine voices remain distinct, bounded and naturally decaying", () => {
  const entries = VOICES.map((v) => ({
    id: v,
    v: vector(
      features(
        renderSignal((i) => strike(v, (220 * i) / RATE, i / RATE, 1), RATE, 2),
        RATE,
      ),
    ),
  }));
  const { min, pair } = minPairDistance(entries);
  assert.ok(min > 0.3, `closest voices ${pair} distance ${min.toFixed(2)}`);
  for (const v of VOICES) {
    assert.equal(strike(v, 1, 0, 1.5), 0);
    assert.ok(Math.abs(strike(v, 11.3, voiceTail(v) + 0.5, 1)) < 0.05, v);
  }
});

test("bass instruments are distinct, low-focused, bounded and band-limited", () => {
  assert.equal(BASS_IDS.length, 4);
  assert.deepEqual(
    new Set(BASS_IDS),
    new Set(["warm", "sub", "pluck", "evolve"]),
  );
  for (const id of BASS_IDS) {
    assert.equal(bass(id, 1, 0, 1.5), 0, id);
    assert.equal(bass(id, 1, -0.1, 1.5), 0, id);
    assert.ok(Number.isFinite(bass(id, NaN, 0.1, 1)), id);
    let max = 0;
    for (let i = 0; i < 4000; i++) {
      const x = bass(id, i * 0.18, i / 1000, 1.5);
      assert.ok(Number.isFinite(x), id);
      max = Math.max(max, Math.abs(x));
    }
    assert.ok(max < 3, `${id} peak ${max}`);
    assert.notEqual(bass(id, 37.2, 0.1, 1), bass(id, 37.2, 0.1, 0.5), id);
    assert.ok(
      Math.abs(bass(id, 37.2, 0.1, 1, 1) - bass(id, 37.2, 0.1, 1, 16)) > 1e-3,
      `${id} cap`,
    );
    const tail = bassTail(id);
    assert.ok(tail > 0 && tail <= 16, id);
  }
  const entries = BASS_IDS.map((id) => ({
    id,
    v: vector(
      features(
        renderSignal((i) => bass(id, (110 * i) / RATE, i / RATE, 1), RATE, 2),
        RATE,
      ),
    ),
  }));
  const { min, pair } = minPairDistance(entries);
  assert.ok(min > 0.3, `closest basses ${pair} distance ${min.toFixed(2)}`);
  const centroids = Object.fromEntries(
    BASS_IDS.map((id) => [
      id,
      features(
        renderSignal((i) => bass(id, (110 * i) / RATE, i / RATE, 1), RATE, 2),
        RATE,
      ).centroid,
    ]),
  );
  assert.ok(centroids.sub < centroids.warm, "sub should be darkest");
  assert.ok(
    centroids.warm < centroids.pluck,
    "pluck should be brighter than warm",
  );
  // Evolving bass changes its upper spectrum over time.
  const early = fftCentroid(
    renderSignal(
      (i) => bass("evolve", (110 * i) / RATE, i / RATE, 1),
      RATE,
      0.2,
    ),
    RATE,
  );
  const late = fftCentroid(
    renderSignal(
      (i) => {
        const t = 1.7 + i / RATE;
        return bass("evolve", 110 * t, t, 1);
      },
      RATE,
      0.2,
    ),
    RATE,
  );
  assert.ok(
    Math.abs(early - late) / Math.max(early, late) > 0.1,
    `evolve ${early.toFixed(0)} -> ${late.toFixed(0)}`,
  );
});

test("percussion covers all families, stays bounded and decays", () => {
  assert.equal(PERCUSSION_IDS.length, 10);
  const families = new Set(Object.values(percussionFamilies));
  assert.equal(families.size, 8);
  for (const id of PERCUSSION_IDS) {
    assert.ok(percussionFamilies[id], id);
    assert.equal(percussion(id, 0, 1, 7, RATE), 0, id);
    assert.equal(percussion(id, 0.1, 0, 7, RATE), 0, id);
    assert.equal(percussion(id, 6.1, 1, 7, RATE), 0, id);
    for (const rate of [16000, 24000, 44100, 48000]) {
      let max = 0;
      const n = Math.floor(rate * 1.5);
      for (let i = 0; i < n; i++) {
        const x = percussion(id, i / rate, 1.5, 7, rate);
        assert.ok(Number.isFinite(x), `${id} @ ${rate}`);
        max = Math.max(max, Math.abs(x));
      }
      assert.ok(max < 3, `${id} peak ${max}`);
    }
    const a = percussion(id, 0.1, 1, 7, RATE);
    assert.equal(a, percussion(id, 0.1, 1, 7, RATE), id);
    assert.ok(Math.abs(percussion(id, 0.1, 0.5, 7, RATE) - 0.5 * a) < 1e-9, id);
    const life = PERCUSSION_LIFE[id];
    let early = 0,
      late = 0;
    for (let i = 0; i < Math.floor(RATE * 0.05); i++) {
      early = Math.max(early, Math.abs(percussion(id, i / RATE, 1, 7, RATE)));
      late = Math.max(
        late,
        Math.abs(percussion(id, life - 0.05 + i / RATE, 1, 7, RATE)),
      );
    }
    assert.ok(
      early > 0.1 && late < early * 0.2,
      `${id} decay ${early} -> ${late}`,
    );
  }
  assert.notEqual(
    percussion("snare", 0.05, 1, 7, RATE),
    percussion("snare", 0.05, 1, 8, RATE),
  );
  const entries = PERCUSSION_IDS.map((id) => ({
    id,
    v: vector(
      features(
        renderSignal((i) => percussion(id, i / RATE, 1, 7, RATE), RATE, 2),
        RATE,
      ),
    ),
  }));
  const { min, pair } = minPairDistance(entries);
  assert.ok(
    min > 0.35,
    `closest percussion ${pair} distance ${min.toFixed(2)}`,
  );
  const centroids = Object.fromEntries(
    PERCUSSION_IDS.map((id) => [
      id,
      features(
        renderSignal((i) => percussion(id, i / RATE, 1, 7, RATE), RATE, 2),
        RATE,
      ).centroid,
    ]),
  );
  assert.ok(centroids.kick < 500 && centroids["tom-low"] < 500);
  for (const id of [
    "snare",
    "brush",
    "hat-closed",
    "hat-open",
    "shaker",
  ] as PercussionId[])
    assert.ok(centroids[id] > 1500, `${id} centroid ${centroids[id]}`);
  assert.ok(centroids.conga > 100 && centroids.conga < 1000);
  const decay = (id: PercussionId) =>
    features(
      renderSignal((i) => percussion(id, i / RATE, 1, 7, RATE), RATE, 2),
      RATE,
    ).decay;
  assert.ok(decay("gong") > 0.8);
  assert.ok(decay("hat-closed") < 0.1);
  assert.ok(decay("snare") < decay("brush"));
  const familiesSeen = new Set<PercussionFamily>(
    PERCUSSION_IDS.map((id) => percussionFamilies[id]),
  );
  assert.deepEqual(
    familiesSeen,
    new Set([
      "kick",
      "snare",
      "brush",
      "hat",
      "shaker",
      "tom",
      "hand",
      "atmospheric",
    ]),
  );
});

test("additive instruments and legacy voices are free of measurable aliasing", () => {
  const F = 1318; // MIDI 88, top of the engine melody range
  for (const rate of [44100, 48000]) {
    const cap = (0.42 * rate) / F;
    for (const id of INSTRUMENT_IDS) {
      const s = renderSignal(
        (i) => instrument(id, (F * i) / rate, i / rate, 1, cap),
        rate,
        0.6,
      );
      const ratio = highFrequencyRatio(s, rate, 0.4);
      assert.ok(
        ratio < 0.002,
        `${id} @ ${rate} HF ratio ${ratio.toExponential(2)}`,
      );
    }
    for (const v of VOICES) {
      const s = renderSignal(
        (i) => strike(v, (F * i) / rate, i / rate, 1),
        rate,
        0.6,
      );
      const ratio = highFrequencyRatio(s, rate, 0.4);
      assert.ok(
        ratio < 0.002,
        `${v} @ ${rate} HF ratio ${ratio.toExponential(2)}`,
      );
    }
  }
  for (const id of BASS_IDS) {
    const s = renderSignal(
      (i) => bass(id, (440 * i) / RATE, i / RATE, 1, 8),
      RATE,
      0.6,
    );
    assert.ok(highFrequencyRatio(s, RATE, 0.3) < 0.002, id);
  }
});

test("effects primitives are stable, bounded and deterministic", () => {
  assert.equal(softClip(0), 0);
  for (const x of [-1e6, -1, 0.5, 4, 1e6])
    assert.ok(Math.abs(softClip(x)) <= 1 && Number.isFinite(softClip(x)));
  assert.equal(softClip(3, 0), softClip(3, 1));
  assert.equal(softClip(3, NaN), softClip(3, 1));

  const rms = (s: Float64Array, from: number) => {
    let e = 0;
    for (let i = from; i < s.length; i++) e += s[i] * s[i];
    return Math.sqrt(e / Math.max(1, s.length - from));
  };
  const lpLow = new Biquad(RATE);
  lpLow.set(LOWPASS, 200, Math.SQRT1_2);
  const lpHigh = new Biquad(RATE);
  lpHigh.set(LOWPASS, 200, Math.SQRT1_2);
  const hpLow = new Biquad(RATE);
  hpLow.set(HIGHPASS, 1000, Math.SQRT1_2);
  const hpHigh = new Biquad(RATE);
  hpHigh.set(HIGHPASS, 1000, Math.SQRT1_2);
  const bpCenter = new Biquad(RATE);
  bpCenter.set(BANDPASS, 1000, 2);
  const bpSide = new Biquad(RATE);
  bpSide.set(BANDPASS, 1000, 2);
  let lpLowMax = 0,
    lpHighMax = 0;
  const hpLowOut = new Float64Array(RATE),
    hpHighOut = new Float64Array(RATE),
    bpCenterOut = new Float64Array(RATE),
    bpSideOut = new Float64Array(RATE);
  for (let i = 0; i < RATE; i++) {
    const t = (2 * Math.PI * i) / RATE;
    const a = lpLow.process(Math.sin(220 * t));
    const b = lpHigh.process(Math.sin(6000 * t));
    if (i > RATE / 2) {
      lpLowMax = Math.max(lpLowMax, Math.abs(a));
      lpHighMax = Math.max(lpHighMax, Math.abs(b));
    }
    hpLowOut[i] = hpLow.process(Math.sin(100 * t));
    hpHighOut[i] = hpHigh.process(Math.sin(3000 * t));
    bpCenterOut[i] = bpCenter.process(Math.sin(1000 * t));
    bpSideOut[i] = bpSide.process(Math.sin(9000 * t));
  }
  assert.ok(lpLowMax > 0.5 && lpHighMax < 0.05, `${lpLowMax} ${lpHighMax}`);
  assert.ok(rms(hpLowOut, 12000) < 0.1 * rms(hpHighOut, 12000));
  assert.ok(rms(bpCenterOut, 12000) > 5 * rms(bpSideOut, 12000));
  const resetFilter = new Biquad(RATE);
  resetFilter.set(LOWPASS, 500, 1.5);
  for (let i = 0; i < 1000; i++) resetFilter.process(Math.sin(i));
  resetFilter.reset();
  assert.equal(resetFilter.process(0), 0);
  const sustainedFilter = new Biquad(RATE);
  sustainedFilter.set(LOWPASS, 500, 6);
  for (let i = 0; i < RATE * 5; i++) {
    const y = sustainedFilter.process(Math.sin((2 * Math.PI * 500 * i) / RATE));
    assert.ok(Number.isFinite(y) && Math.abs(y) < 50);
  }

  const chorus = new Chorus(RATE);
  chorus.mix = 0;
  assert.equal(chorus.process(0.25, 0.3), 0.25);
  chorus.mix = 0.5;
  const c0 = chorus.process(0.25, 0.301);
  chorus.reset();
  assert.equal(chorus.process(0.25, 0.301), c0);
  for (let i = 0; i < RATE; i++) {
    const y = chorus.process(Math.sin(i * 0.01), i / RATE);
    assert.ok(Number.isFinite(y) && Math.abs(y) <= 1.01);
  }

  const reverb = new Reverb(RATE);
  const impulse = new Float64Array(RATE * 2);
  impulse[0] = reverb.left;
  for (let i = 0; i < impulse.length; i++) {
    reverb.process(i === 0 ? 1 : 0, 0.35);
    impulse[i] = reverb.left;
  }
  const earlyE = impulse.slice(0, 6000).reduce((a, b) => a + b * b, 0);
  const lateE = impulse
    .slice(RATE * 1.5, RATE * 1.5 + 6000)
    .reduce((a, b) => a + b * b, 0);
  assert.ok(earlyE > 1e-6 && lateE < earlyE * 1e-4, `${earlyE} ${lateE}`);
  const r2 = new Reverb(RATE);
  let diff = 0,
    max = 0;
  for (let i = 0; i < RATE * 10; i++) {
    r2.process(Math.sin((2 * Math.PI * 110 * i) / RATE), 0.35);
    max = Math.max(max, Math.abs(r2.left), Math.abs(r2.right));
    diff += Math.abs(r2.left - r2.right);
  }
  assert.ok(max > 0 && max < 5 && diff > 0.1);
  r2.reset();
  assert.equal(r2.left + r2.right, 0);
});

test("mood palettes cover every instrument voice and keep quiet moods free of rhythm", () => {
  assert.equal(moods.length, 24);
  for (let i = 0; i < moods.length; i++) {
    const palette = paletteAt(i);
    assert.ok(palette, moods[i].id);
    assert.equal(paletteFor(moods[i].id)?.color, palette?.color);
    assert.ok(INSTRUMENT_IDS.includes(palette!.color));
    if (palette!.pad) assert.ok(INSTRUMENT_IDS.includes(palette!.pad));
    if (palette!.bass) assert.ok(BASS_IDS.includes(palette!.bass));
    if (palette!.perc) {
      assert.ok(moods[i].pulse > 0 && moods[i].bpm > 0, moods[i].id);
      for (const id of palette!.perc.kit)
        assert.ok(PERCUSSION_IDS.includes(id), id);
      for (const ch of palette!.perc.pattern) {
        if (ch === ".") continue;
        const idx = ch.charCodeAt(0) - 48;
        assert.ok(idx >= 0 && idx < palette!.perc.kit.length, moods[i].id);
      }
    }
    if (moods[i].pulse === 0)
      assert.equal(palette!.perc, undefined, moods[i].id);
    if (moods[i].pulse === 0 && moods[i].id !== "grounded")
      assert.equal(palette!.bass, undefined, moods[i].id);
  }
  assert.equal(paletteFor("missing"), undefined);
  const colors = new Set<string>();
  const pads = new Set<string>();
  const basses = new Set<string>();
  const perc = new Set<string>();
  for (let i = 0; i < moods.length; i++) {
    const p = paletteAt(i)!;
    colors.add(p.color);
    if (p.pad) pads.add(p.pad);
    if (p.bass) basses.add(p.bass);
    if (p.perc) for (const id of p.perc.kit) perc.add(id);
  }
  for (const id of INSTRUMENT_IDS)
    assert.ok(colors.has(id) || pads.has(id), `${id} unused in palettes`);
  for (const id of BASS_IDS) assert.ok(basses.has(id), `${id} unused`);
  for (const id of PERCUSSION_IDS) assert.ok(perc.has(id), `${id} unused`);

  const quietMoods = moods
    .map((m, i) => ({ m, i }))
    .filter(
      ({ m }) =>
        m.pulse === 0 &&
        [
          "calm",
          "deep-sleep",
          "dream",
          "meditation",
          "melancholy",
          "reading",
          "weightless",
          "rainy",
          "oceanic",
          "nocturnal",
          "mysterious",
          "solitary",
          "grounded",
        ].includes(m.id),
    );
  assert.equal(quietMoods.length, 13);
  for (const { m, i } of quietMoods) {
    const e = new Engine(24000, 5);
    e.state = { ...defaults, current: factory(i), volume: 0.5 };
    let peak = 0,
      energy = 0;
    for (let n = 0; n < 36000; n++) {
      e.sample();
      peak = Math.max(peak, Math.abs(e.left), Math.abs(e.right));
      energy += e.left * e.left;
    }
    assert.equal(e.kit, undefined, m.id);
    if (m.id !== "grounded") assert.ok(!e.bassId, m.id);
    assert.ok(
      e.percAge.every((a) => a >= 99),
      m.id,
    );
    if (m.id !== "grounded")
      assert.ok(
        e.bassAge.every((a) => a >= 20),
        m.id,
      );
    assert.ok(peak > 0 && peak <= 0.76, m.id);
    assert.ok(energy / 36000 > 1e-9, m.id);
  }
  const rhythmic = new Engine(24000, 5);
  rhythmic.state = { ...defaults, current: factory(8), volume: 0.5 };
  let hit = false,
    bassHit = false;
  for (let n = 0; n < 72000; n++) {
    rhythmic.sample();
    if (rhythmic.percAge.some((a) => a < 1)) hit = true;
    if (rhythmic.bassAge.some((a) => a < 1)) bassHit = true;
  }
  assert.ok(hit && bassHit, "energize should trigger kit and bass");
  assert.ok(rhythmic.padId);
});

test("optional mood instrumentation fields override palette defaults", () => {
  type Extra = {
    instrument?: InstrumentId;
    accent?: InstrumentId | false;
    pad?: InstrumentId | false;
    bass?: BassId | false;
    percussion?: { kit: PercussionId[]; pattern: string } | false;
  };
  const musicOnly = (mix: Mix) => {
    mix.enabled = mix.enabled.map((_, i) => i === 0);
    mix.levels = mix.levels.map((_, i) => (i === 0 ? 0.8 : 0));
  };
  const base = renderBuffer(8, 3, 24000, musicOnly, 11);
  const mood = moods[8] as (typeof moods)[number] & Extra;
  const saved = { ...mood };
  try {
    for (const field of ["pad", "bass", "accent", "percussion"] as const) {
      (mood as Extra)[field] = false as never;
      const out = renderBuffer(8, 3, 24000, musicOnly, 11);
      assert.ok(
        relativeDifference(base.samples, out.samples) > -45,
        `${field} disabled`,
      );
      if (field === "pad") assert.equal(out.engine.padId, false);
      if (field === "bass") {
        assert.equal(out.engine.bassId, false);
        assert.ok(out.engine.bassAge.every((a) => a >= 20));
      }
      if (field === "accent") assert.equal(out.engine.colorId, false);
      if (field === "percussion") {
        assert.equal(out.engine.kit, undefined);
        assert.ok(out.engine.percAge.every((a) => a >= 99));
      }
      delete (mood as Extra)[field];
    }
    mood.instrument = "fm";
    const overridden = renderBuffer(8, 3, 24000, musicOnly, 11);
    assert.equal(overridden.engine.lead, "fm");
    assert.ok(
      relativeDifference(base.samples, overridden.samples) > -45,
      "instrument override",
    );
  } finally {
    for (const key of Object.keys(mood))
      delete (mood as Record<string, unknown>)[key];
    Object.assign(mood, saved);
  }
});

test("extreme mixes stay within gain, clipping, DC and click limits", () => {
  for (const rate of [44100, 48000]) {
    for (const mood of [0, 1, 2, 3, 8, 13, 20, 21, 22, 23]) {
      const out = runEngine(
        mood,
        2,
        rate,
        (c) => {
          c.enabled.fill(true);
          c.levels.fill(1);
          c.energy = 1;
          c.presence = 1;
          c.shape = [1, 1, 1, 0, 1, 1];
        },
        7,
      );
      assert.ok(out.finite, `mood ${mood} finite`);
      assert.ok(out.peak > 0 && out.peak <= 0.76, `peak ${out.peak}`);
      assert.ok(out.step < 0.2, `step ${out.step}`);
      assert.ok(out.dc < 0.002, `dc ${out.dc}`);
    }
  }
});

test("mood changes, seed changes, tempo ramps, layer toggles, pause and eco stay smooth", () => {
  const rate = 44100;
  const current = factory(8);
  const e = new Engine(rate, 21);
  e.state = { ...defaults, current, volume: 0.8 };
  let peak = 0,
    step = 0,
    prev = 0,
    dc = 0,
    n = 0;
  const total = rate * 12;
  for (let i = 0; i < total; i++) {
    if (i === rate * 1.5) current.mood = 7;
    if (i === rate * 3) current.seed = 77;
    if (i === rate * 4) {
      current.tempo = "Custom";
      current.speed = 180;
    }
    if (i === rate * 5) current.tempo = "Adaptive";
    if (i === rate * 6)
      current.enabled = current.enabled.map((x, j) => j === 0 || !x);
    if (i === rate * 7) current.enabled.fill(true);
    if (i === rate * 8) e.state = { ...e.state, eco: true };
    if (i === rate * 9) e.playing = false;
    if (i === rate * 9.6) e.playing = true;
    e.sample();
    assert.ok(Number.isFinite(e.left + e.right));
    peak = Math.max(peak, Math.abs(e.left), Math.abs(e.right));
    step = Math.max(step, Math.abs(e.left - prev));
    prev = e.left;
    dc += e.left;
    n++;
  }
  assert.ok(peak > 0 && peak <= 0.76);
  assert.ok(step < 0.2, `step ${step}`);
  assert.ok(Math.abs(dc / n) < 0.002);
  assert.ok(e.detune < 0.05, "eco should suppress detuned partners");
  assert.ok(e.fields.every((f) => Number.isFinite(f.low + f.mid + f.deep)));
  // Pause ramp reaches exact silence without a discontinuity.
  e.playing = false;
  let last = e.left;
  for (let i = 0; i < rate * 0.4; i++) {
    e.sample();
    assert.ok(Math.abs(e.left - last) < 0.05);
    assert.ok(Number.isFinite(e.left));
    last = e.left;
  }
  assert.equal(e.left, 0);
  e.playing = true;
  for (let i = 0; i < 200; i++) e.sample();
  assert.ok(e.left !== 0 && Number.isFinite(e.left));
});

test("sustained ten-minute renders at 44.1 and 48 kHz across all nine voices stay bounded", () => {
  const voiceMoods = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (const rate of [44100, 48000]) {
    const current = factory(0);
    const e = new Engine(rate, 77);
    e.state = { ...defaults, current, volume: 1 };
    e.hour = 12;
    let peak = 0,
      step = 0,
      prev = 0,
      dc = 0,
      maxDrive = 0,
      maxMelodic = 0,
      maxBass = 0,
      maxPerc = 0;
    const seen = new Set<string>();
    const segment = rate * 60;
    const total = segment * 10;
    for (let i = 0; i < total; i++) {
      if (i % segment === 0) {
        const seg = (i / segment) | 0;
        const mood = voiceMoods[seg % voiceMoods.length];
        current.mood = mood;
        current.seed = 42 + seg;
        current.enabled = current.enabled.map(
          (_, j) => j === 0 || j === 1 || j === 2 + (seg % 12),
        );
        current.levels = current.levels.map((_, j) =>
          current.enabled[j] ? 1 : 0,
        );
        const odd = seg % 2;
        current.shape = [odd, 1 - odd, odd, 1 - odd, odd, 1 - odd];
        current.energy = odd ? 1 : 0;
        current.presence = odd ? 1 : 0;
        seen.add(moods[mood].voice);
      }
      if (i === Math.floor(rate * 540)) {
        current.tempo = "Custom";
        current.speed = 180;
      }
      if (i === Math.floor(rate * 570)) e.state = { ...e.state, eco: true };
      e.sample();
      const l = e.left,
        r = e.right;
      assert.ok(Number.isFinite(l + r), `non-finite at ${i}`);
      peak = Math.max(peak, Math.abs(l), Math.abs(r));
      step = Math.max(step, Math.abs(l - prev));
      prev = l;
      dc += l;
      maxDrive = Math.max(maxDrive, Math.abs(e.drive));
      if (!(i % 1024)) {
        let m = 0;
        for (let j = 0; j < e.ages.length; j++) if (e.ages[j] < e.slotTail) m++;
        maxMelodic = Math.max(maxMelodic, m);
        let b = 0;
        for (let j = 0; j < e.bassAge.length; j++)
          if (e.bassAge[j] < e.bassTailValue) b++;
        maxBass = Math.max(maxBass, b);
        let p = 0;
        for (let j = 0; j < e.percAge.length; j++)
          if (e.percId[j] && e.percAge[j] < 6) p++;
        maxPerc = Math.max(maxPerc, p);
      }
    }
    assert.equal(seen.size, 9, "all nine legacy voices exercised");
    assert.ok(peak > 0 && peak <= 0.76, `${rate} peak ${peak}`);
    assert.ok(step < 0.23, `${rate} step ${step}`);
    assert.ok(Math.abs(dc / total) < 0.002, `${rate} dc ${dc / total}`);
    assert.ok(maxDrive < 1.6, `${rate} drive ${maxDrive}`);
    assert.ok(maxMelodic > 0 && maxMelodic <= 9);
    assert.ok(maxBass > 0 && maxBass <= 2);
    assert.ok(maxPerc > 0 && maxPerc <= 8);
    assert.equal(e.delay.length, Math.floor(rate * 0.337));
    assert.ok(e.delay.every((v) => Number.isFinite(v) && Math.abs(v) < 10));
    const rv = e.reverb as unknown as { b0: Float32Array; b1: Float32Array };
    assert.ok(rv.b0.every(Number.isFinite) && rv.b1.every(Number.isFinite));
    assert.ok(e.fields.every((f) => Number.isFinite(f.low + f.mid + f.deep)));
    assert.ok(e.ages.every((a) => Number.isFinite(a) && a < 1e3));
  }
});

test("full-layer render speed stays above real time on the test host", () => {
  const current = factory(8);
  current.enabled.fill(true);
  current.levels.fill(1);
  const e = new Engine(48000, 3);
  e.state = { ...defaults, current, volume: 1 };
  for (let i = 0; i < 24000; i++) e.sample();
  const seconds = 3;
  const t0 = performance.now();
  const n = 48000 * seconds;
  for (let i = 0; i < n; i++) e.sample();
  const elapsed = performance.now() - t0;
  const realtime = (seconds * 1000) / elapsed;
  assert.ok(
    realtime > 1,
    `render speed ${realtime.toFixed(2)}x realtime (${elapsed.toFixed(0)} ms)`,
  );
});
