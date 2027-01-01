import { Engine } from "./engine.ts";
import type { State } from "./data.ts";
declare const sampleRate: number;
declare class AudioWorkletProcessor {
  port: MessagePort;
}
declare function registerProcessor(
  name: string,
  p: typeof AudioWorkletProcessor,
): void;
class Instrument extends AudioWorkletProcessor {
  engine?: Engine;
  serial = 0;
  disposed = false;
  constructor() {
    super();
    this.port.onmessage = ({
      data,
    }: {
      data: { action: string; hour: number; state: State; serial: number };
    }) => {
      const { action, state, serial } = data;
      this.serial = serial;
      if (action === "settings") this.port.postMessage({ serial, ack: true });
      if (action === "dispose") {
        this.disposed = true;
        this.engine = undefined;
        return;
      }
      if (action === "pause" && !this.engine?.gain) {
        if (this.engine) this.engine.playing = false;
        this.port.postMessage({
          serial,
          elapsed: (this.engine?.frame ?? 0) / sampleRate,
          paused: true,
        });
        return;
      }
      if (action === "play") {
        this.engine ??= new Engine(sampleRate, 0);
        this.engine.playing = true;
      }
      if (this.engine) {
        this.engine.state = state;
        this.engine.hour = data.hour ?? 12;
        if (action === "pause") this.engine.playing = false;
      }
    };
  }
  process(_: unknown, [[l, r]]: Float32Array[][]) {
    if (this.disposed) return false;
    const e = this.engine;
    if (!e || (!e.playing && !e.gain)) return true;
    const before = e.frame;
    for (let i = 0; i < l.length; i++) {
      e.sample();
      l[i] = e.left;
      r[i] = e.right;
    }
    const elapsed = e.frame / sampleRate;
    if (!e.gain || Math.floor(before / sampleRate) !== Math.floor(elapsed)) {
      const ended = !!e.state.minutes && elapsed >= 60 * e.state.minutes;
      this.port.postMessage({
        elapsed,
        time: e.motionTime,
        harmony: e.score.step,
        paused: !e.gain,
        ended,
        serial: this.serial,
      });
      if (ended && !e.gain) this.engine = undefined;
    }
    return true;
  }
}
registerProcessor("instrument", Instrument);
