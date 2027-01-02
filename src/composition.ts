// oxlint-disable typescript/no-this-alias -- compact bundle; alias is local to pure methods
import { random } from "./random.ts";
import type { Mood } from "./score.ts";

const TAU = Math.PI * 2;
// Stable, independent streams derived from the per-mood score seed.
export const scoreStreams = [
  "audio.score",
  "audio.harmony",
  "audio.motif",
  "audio.rhythm",
  "audio.section",
  "audio.humanize",
];
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const max = Math.max,
  min = Math.min,
  abs = Math.abs,
  round = Math.round;
const near = (x: number, rng: () => number) =>
  clamp(x + (rng() < 0.5 ? 1 : -1), 0, 2);
const wave = (x: number) => 0.5 + 0.5 * Math.sin(x);
const REG = [0, 2, -4, 5, 0],
  RUN = [2, 1, 3, 1, 2],
  MEM = [4, 6, 2, 6, 4];

function stack(m: Mood, d: number, iv: number[]) {
  const length = m.scale.length;
  return iv.map(
    (i) => m.key + m.scale[(i + d) % length] + 12 * (((i + d) / length) | 0),
  );
}

const polyFactor = (m: Mood) =>
  m.poly === 3 ? 2 / 3 : m.poly === 5 ? 4 / 5 : 1;

export function phraseBars(m: Mood) {
  const step = m.gap * (m.bpm ? (60 / m.bpm) * polyFactor(m) : 1 / 1.12);
  return clamp(
    round((m.bpm ? 28 : 38) / max(0.1, m.pattern.length * step)),
    m.bpm ? 2 : 1,
    m.bpm ? 12 : 3,
  );
}

const encode = (c: number[]) => c.map((x) => (x < 0 ? "." : "" + x)).join("");

function transform(c: number[], code: number, rng: () => number, shift = 1) {
  const out = c.slice();
  if (code === 1 || code === 2) {
    for (let i = 0; i < out.length; i++)
      if (out[i] >= 0) out[i] = code === 1 ? (out[i] + shift) % 3 : 2 - out[i];
  } else if (code === 3) out.reverse();
  else if (code === 4) out.push(out.shift()!);
  else if (code === 5) {
    const i = (rng() * out.length) | 0;
    out[i] =
      out[i] < 0 ? (rng() * 3) | 0 : (out[i] + (rng() < 0.5 ? 1 : 2)) % 3;
  } else if (code === 6) {
    let left = out.filter((x) => x >= 0).length;
    for (let i = out.length - 1, cut = 0; i >= 0 && cut < 2 && left > 1; i--)
      if (out[i] >= 0) {
        out[i] = -1;
        left--;
        cut++;
      }
  }
  return out.some((x) => x >= 0) ? out : c.slice();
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
  section = 0;
  tension = 0;
  transform = 0;
  motive = "";

  private q!: (() => number)[];
  private ph1!: number;
  private ph2!: number;
  private bs!: number[];
  private pt!: number[];
  private pl!: number;
  private pn!: number;
  private pb!: number;
  private br!: boolean;
  private lv!: number;
  private hs: string[] = [];
  private lf = "";
  private rr = 0;
  private cd!: number;
  private ps = -1;
  private cad!: boolean;
  private sw!: number;
  private ss!: number;
  private ok = false;

  constructor(seed: number) {
    this.rng = random(seed, scoreStreams[0]);
    this.q = scoreStreams.slice(1).map((label) => random(seed, label));
    this.ph1 = this.q[3]() * TAU;
    this.ph2 = this.q[3]() * TAU;
  }

  private init(m: Mood) {
    const me = this;
    me.ok = true;
    me.bs = [...m.pattern].map((c) => (c === "." ? -1 : Number(c)));
    me.pl = me.bs.length;
    me.pb = phraseBars(m);
    const first = me.bs.find((c) => c >= 0) ?? 0;
    me.lv = me.phrase = first;
    me.plan(m, 0);
    me.tension = me.tAt(0, m);
  }

  private tAt(t: number, m: Mood) {
    const me = this;
    const arc = m.arc;
    const slow =
      0.62 * wave((t * TAU) / arc + me.ph1) +
      0.38 * wave((t * TAU) / (arc * 1.618) + me.ph2);
    const total = me.pl * me.pb;
    const u = (me.beat % total) / total;
    const pa = u < 0.8 ? smooth(u / 0.8) : 1 - smooth((u - 0.8) / 0.2);
    return clamp(0.58 * slow + 0.42 * pa, 0, 1);
  }

  private plan(m: Mood, phraseNo: number) {
    const me = this;
    const g = m.grammar;
    const mr = me.q[1];
    const rr = me.q[2];
    const baseSwing = m.swing;
    me.sw = baseSwing ? clamp(baseSwing * (0.75 + 0.5 * rr()), 0, 0.3) : 0;
    const pick = (list: number[]) => list[(mr() * list.length) | 0];
    let code = 0;
    if (g === 0) code = [0, 5, 0, 1, 0, 2, 0, 6][phraseNo % 8];
    else if (g === 1) {
      const role = ((phraseNo / 4) | 0) % 4;
      code = pick(
        role === 0
          ? [0, 1, 5]
          : role === 1
            ? [1, 2, 3, 4]
            : role === 2
              ? [3, 4, 6, 5]
              : [0, 1, 2, 5],
      );
    } else if (g === 2) {
      code =
        phraseNo % 8 === 7
          ? 5
          : phraseNo % 4 === 3
            ? mr() < 0.5
              ? 5
              : 6
            : phraseNo % 8 === 5
              ? 4
              : 0;
    } else if (g === 3) {
      code = [4, 2, 3, 5, 1, 4, 2, 5][phraseNo % 8];
      if (mr() < 0.25) code = pick([1, 2, 3, 4, 5]);
    } else {
      code = [0, 6, 0, 5, 1, 0, 4, 0][phraseNo % 8];
      if (mr() < 0.15) code = pick([0, 1, 5, 6]);
    }
    let cells = transform(me.bs, code, mr, me.ss);
    if (((g === 1 || g === 3) && rr() < 0.35) || (g === 2 && rr() < 0.2)) {
      cells = transform(cells, 4, mr, me.ss);
      if (code === 0) code = 4;
    }
    const breath = m.breath;
    me.br = breath > 0 && mr() < breath;
    let fp = encode(cells);
    const maxRun = RUN[g];
    let run = fp === me.lf ? me.rr + 1 : 1;
    const recent = me.hs.slice(-MEM[g]);
    for (let tries = 0; tries < 6; tries++) {
      if (run <= maxRun && !(recent.includes(fp) && !(g === 2 && fp === me.lf)))
        break;
      const fallback = [1, 4, 2, 5][(phraseNo + tries) % 4];
      cells = transform(cells, fallback, mr, me.ss);
      code = code === fallback ? 1 : fallback;
      fp = encode(cells);
      run = fp === me.lf ? me.rr + 1 : 1;
    }
    me.pt = cells;
    me.pn = cells.filter((x) => x >= 0).length;
    me.transform = code;
    me.motive = fp;
    me.lf = fp;
    me.rr = run;
    me.hs.push(fp);
    if (me.hs.length > 8) me.hs.shift();
  }

  private voice(m: Mood, d: number, iv: number[], T: number, cad: boolean) {
    const me = this;
    const triad = stack(m, d, iv);
    const g = m.grammar;
    const target = 60 + 10 * T + REG[g] - (cad ? 6 : 0);
    let best: number[] | null = null;
    let bestCost = Infinity;
    for (let k = 0; k < 3; k++) {
      if (triad[2] <= 76 && triad[0] >= max(41, m.key)) {
        const move =
          abs(triad[0] - me.notes[0]) +
          abs(triad[1] - me.notes[1]) +
          abs(triad[2] - me.notes[2]);
        const cost = move + 0.3 * abs(triad[2] - target);
        if (cost < bestCost) {
          bestCost = cost;
          best = triad.slice();
        }
      }
      const bottom = triad.shift()!;
      triad.push(bottom + 12);
      triad.sort((a, b) => a - b);
    }
    if (best) return best;
    const fb = stack(m, d, m.intervals).sort((a, b) => a - b);
    while (fb[2] > 76) fb[2] -= 12;
    return fb.sort((a, b) => a - b);
  }

  private adv(t: number, m: Mood) {
    const me = this;
    const h = me.q[0];
    const len = m.route.length;
    let step: number;
    let carried = false;
    if (me.ps >= 0) {
      step = me.ps % len;
      me.ps = -1;
      carried = true;
    } else if (me.step < 0) step = 0;
    else {
      const adv = len >= 5 && me.step < len - 3 && h() < 0.12 ? 2 : 1;
      step = (me.step + adv) % len;
    }
    const wrapped = step === 0 && me.step >= 0;
    const T = me.tAt(t, m);
    me.tension = T;
    let notes = me.notes;
    if (!carried) {
      const tone = m.tone;
      let iv = m.intervals;
      if (!wrapped && tone * (T - 0.35) > h() * 0.65)
        iv = [
          ...m.intervals.slice(0, -1),
          m.intervals[m.intervals.length - 1] + 1,
        ];
      notes = me.voice(m, m.route[step], iv, T, wrapped);
    }
    let dur = m.bpm
      ? (max(4, round((m.span * m.bpm) / 240) * 4) * 60) / m.bpm
      : m.span * (0.75 + 0.55 * me.rng());
    if (wrapped) dur *= 1.12 + 0.16 * h();
    dur = max(0.5, min(96, dur));
    me.step = step;
    me.notes = notes;
    me.cad = wrapped;
    me.cd = dur;
    me.next = t + dur;
  }

  private nextD(
    t: number,
    m: Mood,
    density: number,
    T: number,
    nextSlot: number,
  ) {
    const me = this;
    const prev = me.melody;
    if (m.bpm) {
      const unit = m.gap * (60 / m.bpm) * polyFactor(m);
      let interval = unit * (1 + (nextSlot % 2 === 1 ? me.sw : -me.sw));
      interval += (me.q[4]() * 2 - 1) * min(0.008, unit * 0.02);
      interval = max(0.16, interval);
      const base = prev > 0 && t - prev < unit ? prev : t;
      const d = base + interval;
      return d <= t ? t + interval : d;
    }
    const d = clamp(density, 0, 1);
    let interval = m.gap * ((0.75 + me.rng()) / (0.42 + d)) * (1.05 - 0.25 * T);
    interval += (me.q[4]() * 2 - 1) * min(0.05, m.gap * 0.004);
    return t + max(0.2, interval);
  }

  private mel(t: number, m: Mood, density: number) {
    const me = this;
    const L = me.pl;
    const slot = me.beat;
    const i = slot % L;
    const barIndex = (slot / L) | 0;
    if (i === 0) {
      me.bar++;
      if (slot > 0 && barIndex % me.pb === 0) {
        const pn = barIndex / me.pb;
        if (pn % 4 === 0) {
          me.section = pn / 4;
          me.ss = me.q[3]() < 0.5 ? 1 : 2;
        }
        me.plan(m, pn);
      }
    }
    me.beat++;
    const T = me.tAt(t, m);
    me.tension = T;
    const total = L * me.pb;
    const release = (slot % total) / total >= 0.8;
    const poly = m.poly;
    let accent: number;
    if (i === 0) accent = 1;
    else {
      accent = 0.63 + 0.29 * me.rng();
      accent *= 0.95 + 0.05 * me.q[4]();
      if (poly > 1 && slot % poly === 0) accent += 0.06;
      accent += 0.08 * (T - 0.5);
      if (release) accent -= 0.07;
      if (me.cad) accent -= 0.05;
      accent = clamp(accent, 0.45, 0.98);
    }
    me.accent = accent;
    me.melody = me.nextD(t, m, density, T, slot + 1);
    const cell = me.pt[i];
    if (cell < 0) return 0;
    if (me.br && i === L - 1 && barIndex % me.pb === me.pb - 1 && me.pn > 1)
      return 0;
    if (i !== 0) {
      const fire = clamp(0.55 + 0.45 * density + 0.12 * (T - 0.5), 0.25, 1);
      if (me.rng() > fire) return 0;
    }
    const mr = me.q[1];
    const g = m.grammar;
    const prev = me.lv;
    let v = cell;
    if (g === 0) {
      if (v - prev > 1 && mr() < 0.75) v = prev + 1;
      else if (prev - v > 1 && mr() < 0.75) v = prev - 1;
      else if (v === prev && mr() < 0.3)
        v = clamp(prev + (T > 0.5 ? 1 : -1), 0, 2);
    } else if (g === 1 || g === 2) {
      if (mr() < (g === 1 ? 0.18 + 0.1 * T : 0.05 + 0.06 * T)) v = near(v, mr);
    } else if (g === 3) {
      if (v === prev && mr() < 0.55)
        v = prev === 0 ? 2 : prev === 2 || mr() < 0.5 ? 0 : 2;
      else if (mr() < 0.15) v = 2 - v;
    } else {
      if (abs(v - prev) > 1 && mr() < 0.6) v = prev + (v > prev ? 1 : -1);
      else if (mr() < 0.35) v = near(prev, mr);
    }
    if (release) {
      if (mr() < 0.45) v = v > 1 ? 1 : v;
      if (T < 0.6 && mr() < 0.2) v = 0;
    } else if (T > 0.72 && g !== 2 && mr() < 0.25) v = 2;
    else if (T < 0.25 && g !== 3 && mr() < 0.2) v = v > 0 ? v - 1 : 0;
    me.phrase = v;
    me.lv = v;
    if (
      me.ps < 0 &&
      me.step >= 0 &&
      me.next > t &&
      me.next - t <= max(2.5, me.cd * 0.32)
    ) {
      const tone = m.tone;
      if (me.q[0]() < 0.55 * tone * (0.35 + T)) {
        const ns = (me.step + 1) % m.route.length;
        me.notes = me.voice(m, m.route[ns], m.intervals, T, false);
        me.ps = ns;
      }
    }
    return me.notes[v] + 12;
  }

  tick(t: number, m: Mood, density: number) {
    if (!this.ok) this.init(m);
    if (t >= this.next) this.adv(t, m);
    if (m.gap && t >= this.melody) return this.mel(t, m, density);
    return 0;
  }
}
