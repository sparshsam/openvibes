import { strike, voiceTail } from "./instruments.ts";
import { instrument, instrumentTail } from "./dsp-instruments.ts";
import type { InstrumentId } from "./dsp-instruments.ts";
import { bass as bassSound, bassTail } from "./dsp-bass.ts";
import type { BassId } from "./dsp-bass.ts";
import { percussion } from "./dsp-percussion.ts";
import type { PercussionId } from "./dsp-percussion.ts";
import { paletteAt } from "./dsp-arrangements.ts";
import type { PercussionKit } from "./dsp-arrangements.ts";
import { Reverb } from "./dsp-effects.ts";
import { random } from "./random.ts";
import { resolve, approach } from "./environment.ts";
import { Score, hz, moods, layers } from "./score.ts";
import type { Mood } from "./score.ts";
import { derive } from "./random.ts";
import { Nature, sine } from "./nature.ts";
import { defaults } from "./data.ts";
export function envelope(seconds: number, minutes: number, fade: number) {
  return minutes
    ? Math.min(1, Math.max(0, (minutes * 60 - seconds) / fade))
    : 1;
}
type ExpandedMood = Mood & {
  instrument?: InstrumentId;
  accent?: InstrumentId | false;
  pad?: InstrumentId | false;
  bass?: BassId | false;
  percussion?: PercussionKit | false;
};
const pitches = Array.from({ length: 128 }, (_, n) => hz(n));
export class Engine {
  rate;
  hour = 12;
  clock = 0;
  motionTime = 0;
  beatAge = 10;
  strength = new Float64Array(9);
  attackPhase = new Float64Array(9);
  tails = new Float64Array(9);
  previousTone = new Float64Array(9);
  lastSeed = -1;
  params = resolve(defaults.current, 12, 0);
  variation = random(0);
  drive = 0;

  seed;
  score;
  fields;
  state = defaults;
  frame = 0;
  playing = true;
  gain = 0;
  volume = 0;
  detune = 1;
  timer = 1;
  shape = [...defaults.current.shape];
  levels = defaults.current.levels.map(() => 0);
  phase = new Float64Array(12);
  freq = new Float64Array(3);
  bells = new Float64Array(9);
  ages = new Float64Array(9).fill(20);
  slot = 0;
  left = 0;
  right = 0;
  dc = 0;
  filter = 0;
  delay;
  index = 0;
  mood = -1;
  blend = 0;
  caps = new Float64Array(9);
  tints = new Uint8Array(9);
  slotTail = 16;
  colorTail = 0;
  bassTailValue = 0;
  lead: InstrumentId | undefined = undefined;
  colorId: InstrumentId | false | undefined = undefined;
  padId: InstrumentId | false | undefined = undefined;
  bassId: BassId | false | undefined = undefined;
  kit: PercussionId[] | undefined = undefined;
  pattern = "";
  padPhase = new Float64Array(3);
  padFreq = new Float64Array(3);
  padAge = 0;
  bassPhase = new Float64Array(2);
  bassFreq = new Float64Array(2);
  bassAge = new Float64Array(2).fill(20);
  bassVel = new Float64Array(2);
  bassCap = new Float64Array(2).fill(16);
  bassSlot = 0;
  bassBeat = -1;
  lastChord = -1;
  percId: (PercussionId | "")[] = ["", "", "", "", "", "", "", ""];
  percAge = new Float64Array(8).fill(99);
  percVel = new Float64Array(8);
  percSeed = new Int32Array(8);
  percSlot = 0;
  percStep = -1;
  reverb;
  constructor(rate: number, seed: number) {
    this.rate = rate;
    this.seed = seed;
    this.score = new Score(seed);

    this.fields = this.levels.map(
      (_, i) => new Nature(derive(seed, "nature/" + layers[i]), rate),
    );
    this.delay = new Float32Array(Math.floor(rate * 0.337));
    this.reverb = new Reverb(rate);
  }
  tone(i: number, f: number) {
    return sine((this.phase[i] += f / this.rate));
  }
  hitBass(f: number, v: number) {
    this.bassSlot = (this.bassSlot + 1) % 2;
    const s = this.bassSlot;
    this.bassPhase[s] = 0;
    this.bassFreq[s] = f;
    this.bassAge[s] = 0;
    this.bassVel[s] = v;
    this.bassCap[s] = Math.max(1, (0.42 * this.rate) / f);
  }
  sample() {
    const { current: c, eco, volume, minutes, fade } = this.state,
      dt = 1 / this.rate,
      t = this.frame * dt;
    if (minutes && t >= minutes * 60) this.playing = false;
    this.gain = Math.max(
      0,
      Math.min(1, this.gain + (this.playing ? 3 : -6) * dt),
    );
    if (!this.gain) {
      this.left = this.right = 0;
      return;
    }
    this.frame++;
    this.detune += ((eco ? 0 : 1) - this.detune) * 15 * dt;
    this.timer += Math.max(
      -30 * dt,
      Math.min(30 * dt, envelope(t, minutes, fade) - this.timer),
    );
    this.volume += (volume - this.volume) * 35 * dt;
    const change = this.mood !== c.mood || this.lastSeed !== c.seed;
    this.blend = Math.max(0, Math.min(1, this.blend + (change ? -3 : 2) * dt));
    if (change && !this.blend) {
      this.mood = c.mood;
      this.lastSeed = c.seed;
      const root = (this.seed ^ c.seed) >>> 0;
      this.score = new Score(derive(root, c.id));
      this.variation = random(root, "instrument/" + c.id);
      this.clock = 0;
      this.motionTime = 0;
      this.beatAge = 10;
      if (this.frame === 1) this.params = resolve(c, this.hour, t);
      this.fields.forEach((field, i) => {
        field.rng = random(root, "nature/" + layers[i]);
      });

      this.ages.fill(20);
      this.tails.fill(0);
      this.previousTone.fill(0);
      this.freq.fill(0);
      const plan = moods[Math.max(0, c.mood)] as ExpandedMood,
        palette = paletteAt(c.mood),
        perc = plan.percussion !== undefined ? plan.percussion : palette?.perc;
      this.lead = plan.instrument;
      this.colorId = plan.accent !== undefined ? plan.accent : palette?.color;
      this.padId = plan.pad !== undefined ? plan.pad : palette?.pad;
      this.bassId = plan.bass !== undefined ? plan.bass : palette?.bass;
      this.kit = perc ? perc.kit : undefined;
      this.pattern = perc ? perc.pattern : "";
      this.slotTail = this.lead
        ? instrumentTail(this.lead)
        : voiceTail(plan.voice);
      this.colorTail = this.colorId ? instrumentTail(this.colorId) : 0;
      this.bassTailValue = this.bassId ? bassTail(this.bassId) : 0;
      this.tints.fill(0);
      this.padAge = 0;
      this.padPhase.fill(0);
      for (let j = 0; j < 3; j++)
        this.padFreq[j] = pitches[this.score.notes[j]];
      this.bassAge.fill(20);
      this.bassPhase.fill(0);
      this.bassFreq.fill(0);
      this.bassVel.fill(0);
      this.bassSlot = 0;
      this.bassBeat = -1;
      this.percAge.fill(99);
      this.percId.fill("");
      this.percStep = -1;
      this.lastChord = -1;
    }
    const m = moods[Math.max(0, this.mood)];
    for (let i = 0; i < 6; i++)
      this.shape[i] += (c.shape[i] - this.shape[i]) * 8 * dt;
    const env = this.params;
    const power = this.shape[0],
      density = env.complexity,
      environment = this.shape[2],
      warmth = env.warmth,
      motion = env.motion,
      space = env.depth;
    this.clock += dt * env.rate;
    this.motionTime += dt * (0.25 + motion * 1.5) * env.rate;
    const drift = this.motionTime;
    this.beatAge += dt;
    if (!(this.frame % 512) || !this.score.next) {
      const target = resolve(c, this.hour, t);
      approach(env, target, Math.min(1, 512 * 1.2 * dt));
      const n = this.score.tick(this.clock, m, density);
      if (n) {
        this.slot = (this.slot + 1) % 9;
        this.tails[this.slot] = this.previousTone[this.slot];
        this.attackPhase[this.slot] = 0;
        this.strength[this.slot] =
          this.score.accent * (0.83 + 0.17 * this.variation());
        if (this.score.accent === 1) this.beatAge = 0;
        this.bells[this.slot] =
          hz(n) /
          (m.voice === "bass"
            ? 4
            : ["felt", "tines", "bowl", "choir"].includes(m.voice)
              ? 2
              : 1);
        this.caps[this.slot] = Math.max(
          1,
          (0.42 * this.rate) / this.bells[this.slot],
        );
        this.ages[this.slot] = 0;
        this.tints[this.slot] = this.score.beat % 3 === 0 ? 1 : 0;
      }
      // Gain staging: bass and percussion must remain audible against the
      // layered pad/lead mix (integration review 2027-01-02 raised the old
      // 0.095 bass / double-pulse-scaled 0.09 percussion levels, which fell
      // below the effective-change threshold on soft rhythmic moods).
      const bassId = this.bassId,
        bassLevel = (bassId === "sub" ? 0.09 : 0.18) * (0.5 + 0.5 * env.energy);
      if (bassId && this.score.step !== this.lastChord)
        this.hitBass(
          pitches[this.score.notes[0] - 12],
          bassLevel * (0.78 + 0.22 * density),
        );
      this.lastChord = this.score.step;
      if (bassId && bassId !== "sub" && m.bpm && m.pulse > 0) {
        const beat = Math.floor((this.clock * m.bpm) / 60);
        if (beat !== this.bassBeat) {
          this.bassBeat = beat;
          if (!(beat % 2))
            this.hitBass(
              pitches[this.score.notes[0] - 12],
              bassLevel * (0.55 + 0.45 * m.pulse),
            );
        }
      }
      const kit = this.kit;
      if (kit && m.bpm && m.pulse > 0 && this.pattern) {
        const step = Math.floor((this.clock * m.bpm * 2) / 60);
        if (step !== this.percStep) {
          this.percStep = step;
          const len = this.pattern.length;
          const ch = this.pattern[step % len];
          if (ch !== ".") {
            const id = kit[ch.charCodeAt(0) - 48];
            if (id) {
              this.percSlot = (this.percSlot + 1) % 8;
              const sl = this.percSlot;
              this.percId[sl] = id;
              this.percAge[sl] = 0;
              this.percVel[sl] =
                (step % 8 === 0 ? 1 : 0.72) *
                (0.5 + 0.5 * m.pulse) *
                (0.7 + 0.3 * env.energy) *
                (0.55 + 0.45 * env.energy) *
                (0.65 + 0.35 * density) *
                0.5;
              this.percSeed[sl] =
                (Math.imul(step + 1, 2654435761) ^ (this.seed + c.seed)) | 0;
            }
          }
        }
      }
    }
    let sum = 0,
      weight = 0;
    for (let i = 0; i < this.levels.length; i++) {
      const level = (this.levels[i] +=
        ((c.enabled[i] ? c.levels[i] : 0) - this.levels[i]) * 12 * dt);
      if (level < 0.00001) continue;
      let x = 0;
      if (!i) {
        for (let j = 0; j < 3; j++) {
          const f = pitches[this.score.notes[j]];
          if (!this.freq[j]) this.freq[j] = f;
          this.freq[j] += (f - this.freq[j]) * dt * 0.66;
          const a =
            this.freq[j] *
            (1 + 0.001 * motion * sine(drift * (0.032 + j * 0.013)));
          const wave = this.tone(j, a);
          x +=
            m.bed *
            (j === 2 && m.voice === "bass" ? 0.26 : 1) *
            (wave +
              (this.detune < 0.0001
                ? 0
                : this.detune * 0.31 * this.tone(j + 3, a * 1.002)) +
              (m.color === 3 ? 0.3 : 0.1) *
                sine(this.phase[j] * 2 + motion * wave)) *
            (j ? 0.09 + 0.12 * density : 0.23);
        }
        const bright = 0.5 + env.energy,
          lead = this.lead,
          colorId = this.colorId,
          colorGain = 0.22 * (0.6 + 0.4 * env.energy);
        for (let j = 0; j < 9; j++) {
          const age = (this.ages[j] += dt);
          if (age < this.slotTail) {
            this.attackPhase[j] += dt * this.bells[j];
            let tone = lead
              ? instrument(lead, this.attackPhase[j], age, bright, this.caps[j])
              : strike(m.voice, this.attackPhase[j], age, bright);
            if (!lead && colorId && this.tints[j] && age < this.colorTail)
              tone +=
                colorGain *
                instrument(
                  colorId,
                  this.attackPhase[j],
                  age,
                  bright,
                  this.caps[j],
                );
            this.previousTone[j] =
              this.tails[j] * Math.max(0, 1 - age * 120) +
              this.strength[j] *
                0.46 *
                (0.32 + env.presence) *
                (0.72 + 0.56 * env.energy) *
                tone *
                Math.min(1, (16 - age) * 10);
          } else this.previousTone[j] = 0;
          x += this.previousTone[j];
        }
        const padId = this.padId;
        if (padId) {
          const padGain =
            m.bed *
            0.075 *
            (0.55 + 0.45 * env.energy) *
            (0.55 + 0.45 * density);
          for (let j = 0; j < 3; j += 2) {
            const f = pitches[this.score.notes[j]];
            this.padFreq[j] += (f - this.padFreq[j]) * dt * 0.35;
            this.padPhase[j] += this.padFreq[j] * dt;
            x +=
              padGain *
              instrument(
                padId,
                this.padPhase[j],
                this.padAge,
                bright,
                Math.max(1, (0.42 * this.rate) / this.padFreq[j]),
              );
          }
          this.padAge += dt;
        }
        const bassId = this.bassId;
        if (bassId) {
          for (let j = 0; j < 2; j++) {
            const age = (this.bassAge[j] += dt);
            if (age < this.bassTailValue) {
              this.bassPhase[j] += this.bassFreq[j] * dt;
              x +=
                this.bassVel[j] *
                bassSound(
                  bassId,
                  this.bassPhase[j],
                  age,
                  0.5 + 0.5 * env.energy,
                  this.bassCap[j],
                );
            }
          }
        }
        if (this.kit) {
          for (let j = 0; j < 8; j++) {
            const age = (this.percAge[j] += dt),
              id = this.percId[j];
            if (id && age < 6)
              x += percussion(
                id,
                age,
                this.percVel[j],
                this.percSeed[j],
                this.rate,
              );
          }
        }
        if (m.pulse && this.beatAge < 1) {
          const u = this.beatAge;
          x +=
            m.pulse *
            0.22 *
            sine(57 * u + 1.2 * (1 - Math.exp(-38 * u))) *
            Math.min(1, u * 180) *
            Math.exp(-13 * u);
        }
        x *=
          this.blend *
          (0.86 + 0.13 * motion * sine(drift * (m.bpm ? m.bpm / 240 : 0.058)));
      } else if (i === 1)
        x =
          this.blend *
          (0.32 * this.tone(9, pitches[m.key - 12]) +
            0.16 * this.tone(10, pitches[m.key - 5]));
      else x = this.fields[i].sample(i, t, motion);
      const g = level * (i >= 2 ? 0.25 + 1.5 * environment : 1);
      sum += x * g;
      weight += g * g;
    }
    sum /= Math.sqrt(Math.max(1, weight));
    this.filter +=
      (sum - this.filter) *
      Math.min(0.94, (2400 + 23000 * (1 - warmth) ** 2) * dt);
    this.dc += (this.filter - this.dc) * 65 * dt;
    const dry = this.filter - this.dc,
      echo = this.delay[this.index];
    this.delay[this.index] = dry + 0.35 * echo;
    this.index = (this.index + 1) % this.delay.length;
    const amp = this.volume * this.gain * this.timer * (0.3 + power);
    const pan = 0.12 * motion * sine(drift * 0.041);
    this.drive = amp * dry;
    this.reverb.process(dry + 0.25 * space * echo, 0.35);
    const rev = 0.22 * space;
    this.left =
      0.76 *
      Math.tanh(
        amp * (dry * (1 - pan) + space * 0.33 * echo + rev * this.reverb.left),
      );
    this.right =
      0.76 *
      Math.tanh(
        amp * (dry * (1 + pan) - space * 0.18 * echo + rev * this.reverb.right),
      );
    if (!Number.isFinite(this.left + this.right)) this.left = this.right = 0;
  }
}
