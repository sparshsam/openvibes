import { random } from "./random.ts";
export const sine = (cycles: number) => Math.sin(2 * Math.PI * cycles);
export class Nature {
  rng;
  low = 0;
  deep = 0;
  mid = 0;
  burst = 0;
  pitch = 0;
  phase = 0;
  drift = 0;
  target = 0;
  due = 0;
  rate;
  constructor(seed: number, rate: number) {
    this.rng = random(seed);
    this.rate = rate;
  }
  trigger(frequency: number, decay: number) {
    const dt = 1 / this.rate;
    this.burst *= 1 - decay * dt;
    if (this.rng() < frequency * dt) {
      this.pitch = this.rng();
      this.burst = 0.3 + 0.7 * this.rng();
    }
    return this.burst;
  }
  sample(i: number, t: number, motion: number) {
    const w = this.rng() * 2 - 1,
      dt = 1 / this.rate;
    this.mid += Math.min(0.85, 8200 * dt) * (w - this.mid);
    this.low += 930 * dt * (w - this.low);
    this.deep += 100 * dt * (w - this.deep);
    if (t >= this.due) {
      this.target = this.rng();
      this.due = t + 1 + 5 * this.rng();
    }
    this.drift += (this.target - this.drift) * dt;
    const gust = 0.4 + motion * this.drift;
    switch (i) {
      case 2:
        return (
          0.24 * this.mid +
          this.trigger(19, 66) *
            0.11 *
            sine((this.phase += dt * (780 + this.pitch * 900)))
        );
      case 3:
        return (
          (0.55 + gust * 0.4) * (this.mid * 0.4 + this.low) +
          this.trigger(65, 32) * w * 0.14
        );
      case 4: {
        const wave =
          0.5 +
          0.5 * sine(0.087 * t + 0.22 * this.drift + 0.13 * sine(t * 0.029));
        return (0.4 + wave) * this.low + wave ** 3 * 0.35 * this.mid;
      }
      case 5:
        return (
          this.mid * 0.24 +
          this.low * 0.65 +
          this.trigger(11, 21) *
            0.14 *
            sine(
              (this.phase += dt * (360 + this.pitch * 510 + 160 * this.burst)),
            )
        );
      case 6:
        return (
          gust *
          (this.low +
            this.deep * 2 +
            0.022 * sine((this.phase += dt * (175 + gust * 45))))
        );
      case 7:
        return (
          gust * this.mid * 0.24 +
          this.trigger(0.32, 4) *
            0.085 *
            sine(
              (this.phase +=
                dt * (1200 + 420 * this.pitch + 250 * sine(t * 7))),
            )
        );
      case 8:
        return (
          this.deep * 2 +
          0.3 * this.low +
          this.trigger(6, 120) * (0.42 * w + 0.16 * sine(t * 490))
        );
      case 9:
        return (
          this.trigger(0.055, 0.38) *
          (this.deep * 6 + this.low * 0.35) *
          (0.7 + 0.3 * sine(t * 2.3))
        );
      case 10:
        return (
          this.low * 0.85 +
          0.056 * sine(t * 87) +
          (0.06 + 0.012 * sine(t * 0.37)) * this.mid +
          0.022 * sine(t * 174)
        );
      case 11:
        return w * 0.22;
      case 12:
        return 0.1 * w + 0.24 * this.mid + 0.58 * this.low + 1.6 * this.deep;
      default:
        return 4 * this.deep;
    }
  }
}
