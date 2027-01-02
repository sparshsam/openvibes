/**
 * Pure, allocation-free DSP effects for the OpenVibes procedural engine.
 * No browser globals; deterministic; numerically stable for bounded input.
 */

export const LOWPASS = 0;
export const HIGHPASS = 1;
export const BANDPASS = 2;

const TWO_PI = 2 * Math.PI;
const DEFAULT_RATE = 48000;

function validRate(rate: number): number {
  return Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_RATE;
}

/**
 * Smooth saturation into [-1, 1]. Non-positive or non-finite drive is
 * treated as 1.
 */
export function softClip(x: number, drive: number = 1): number {
  const d = Number.isFinite(drive) && drive > 0 ? drive : 1;
  return Math.tanh(x * d);
}

/**
 * RBJ cookbook biquad in Direct Form II transposed.
 */
export class Biquad {
  private rate: number;
  private b0 = 1;
  private b1 = 0;
  private b2 = 0;
  private a1 = 0;
  private a2 = 0;
  private s1 = 0;
  private s2 = 0;

  constructor(rate: number = DEFAULT_RATE) {
    this.rate = validRate(rate);
    this.set(LOWPASS, 1000, Math.SQRT1_2);
  }

  set(kind: number, freq: number, q: number): void {
    const maxFreq = Math.max(10, 0.45 * this.rate);
    const f = Math.min(
      maxFreq,
      Math.max(10, Number.isFinite(freq) ? freq : 1000),
    );
    const qq = Math.min(
      8,
      Math.max(0.1, Number.isFinite(q) ? q : 0.7071067811865476),
    );

    const w0 = (TWO_PI * f) / this.rate;
    const cosw0 = Math.cos(w0);
    const sinw0 = Math.sin(w0);
    const alpha = sinw0 / (2 * qq);

    let b0: number;
    let b1: number;
    let b2: number;
    if (kind === HIGHPASS) {
      b0 = (1 + cosw0) / 2;
      b1 = -(1 + cosw0);
      b2 = (1 + cosw0) / 2;
    } else if (kind === BANDPASS) {
      // Constant 0 dB peak gain.
      b0 = alpha;
      b1 = 0;
      b2 = -alpha;
    } else {
      b0 = (1 - cosw0) / 2;
      b1 = 1 - cosw0;
      b2 = (1 - cosw0) / 2;
    }

    const a0 = 1 + alpha;
    this.b0 = b0 / a0;
    this.b1 = b1 / a0;
    this.b2 = b2 / a0;
    this.a1 = (-2 * cosw0) / a0;
    this.a2 = (1 - alpha) / a0;
  }

  process(x: number): number {
    const y = this.b0 * x + this.s1;
    this.s1 = this.b1 * x - this.a1 * y + this.s2;
    this.s2 = this.b2 * x - this.a2 * y;
    if (
      !Number.isFinite(y) ||
      !Number.isFinite(this.s1) ||
      !Number.isFinite(this.s2)
    ) {
      this.reset();
      return 0;
    }
    return y;
  }

  reset(): void {
    this.s1 = 0;
    this.s2 = 0;
  }
}

/**
 * Modulated delay chorus with a preallocated ~50 ms delay line.
 */
export class Chorus {
  private rate: number;
  private readonly buf: Float32Array;
  private write = 0;

  mix = 0.5;
  depthMs = 2.5;
  delayMs = 11;

  constructor(rate: number) {
    this.rate = validRate(rate);
    const len = Math.max(4, Math.ceil(this.rate * 0.05) + 2);
    this.buf = new Float32Array(len);
  }

  process(x: number, phase: number): number {
    const n = this.buf.length;
    const w = this.write;
    this.buf[w] = Number.isFinite(x) ? x : 0;
    const next = w + 1 === n ? 0 : w + 1;
    this.write = next;

    const mix = this.mix;
    if (!(mix > 0)) return x;

    const base = Number.isFinite(this.delayMs) ? this.delayMs : 11;
    const depth = Number.isFinite(this.depthMs) ? this.depthMs : 0;
    let delay = ((base + depth * Math.sin(TWO_PI * phase)) * this.rate) / 1000;
    if (!(delay >= 1)) delay = 1;
    else if (delay > n - 2) delay = n - 2;

    const i0 = Math.floor(delay);
    const frac = delay - i0;
    let idx0 = w - i0;
    if (idx0 < 0) idx0 += n;
    let idx1 = idx0 - 1;
    if (idx1 < 0) idx1 += n;
    const delayed = this.buf[idx0] * (1 - frac) + this.buf[idx1] * frac;

    const m = mix > 1 ? 1 : mix;
    return x * (1 - m) + delayed * m;
  }

  reset(): void {
    this.buf.fill(0);
    this.write = 0;
  }
}

/**
 * Compact stereo feedback reverb: two damped comb delays of different length
 * give a decorrelated left/right tail.
 */
export class Reverb {
  left = 0;
  right = 0;
  private b0: Float32Array;
  private b1: Float32Array;
  private i0 = 0;
  private i1 = 0;
  private s0 = 0;
  private s1 = 0;

  constructor(rate: number) {
    const r = validRate(rate);
    this.b0 = new Float32Array(Math.max(1, Math.round(0.0297 * r)));
    this.b1 = new Float32Array(Math.max(1, Math.round(0.0371 * r)));
  }

  process(x: number, damp: number = 0.35): void {
    const d = Number.isFinite(damp) ? Math.min(1, Math.max(0, damp)) : 0.35;
    const xin = Number.isFinite(x) ? x * 0.06 : 0;
    const o0 = this.b0[this.i0];
    const o1 = this.b1[this.i1];
    this.s0 = o0 * (1 - d) + this.s0 * d;
    this.s1 = o1 * (1 - d) + this.s1 * d;
    this.b0[this.i0] = xin + this.s0 * 0.82;
    this.b1[this.i1] = xin + this.s1 * 0.82;
    if (++this.i0 === this.b0.length) this.i0 = 0;
    if (++this.i1 === this.b1.length) this.i1 = 0;
    this.left = o0 * 0.85 + o1 * 0.15;
    this.right = o1 * 0.85 + o0 * 0.15;
  }

  reset(): void {
    this.b0.fill(0);
    this.b1.fill(0);
    this.i0 = this.i1 = this.s0 = this.s1 = 0;
    this.left = this.right = 0;
  }
}
