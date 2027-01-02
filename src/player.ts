import { localHour } from "./session.ts";
import { defaults } from "./data.ts";
import { PlaybackAdapter } from "./playback.ts";
export type PlayerUpdate = (
  playing: boolean,
  elapsed?: number,
  error?: string,
  notice?: string,
) => void;
export class Player {
  moduleUrl: string;
  adapter: PlaybackAdapter;
  now: () => number;
  constructor(url: string, adapter = new PlaybackAdapter(), now = Date.now) {
    this.moduleUrl = url;
    this.adapter = adapter;
    this.now = now;
  }
  state = defaults;
  context?: AudioContext;
  node?: AudioWorkletNode;
  output?: () => void;
  serial = 0;
  active = false;
  busy = false;
  stopping = false;
  update: PlayerUpdate = () => {};
  summary = { time: 0, harmony: 0 };
  pending = false;
  dirty = false;
  elapsed = 0;
  wallAccum = 0;
  wallRunning?: number;
  send(action = "settings") {
    if (!this.node) return;
    if (action === "settings") {
      if (this.pending) {
        this.dirty = true;
        return;
      }
      this.pending = true;
    } else this.pending = false;
    this.dirty = false;
    this.node?.port.postMessage({
      action,
      hour: localHour(),
      state: { ...this.state, saved: [] },
      serial: this.serial,
    });
  }
  report(seconds?: number, error?: string, notice?: string) {
    if (seconds !== undefined) this.elapsed = seconds;
    this.update(this.active, seconds, error, notice);
    this.adapter.setPlaying(this.active, this.elapsed);
    this.adapter.setSessionActive(this.active);
  }
  private startWall() {
    if (this.wallRunning === undefined) this.wallRunning = this.now();
  }
  private stopWall() {
    if (this.wallRunning !== undefined) {
      this.wallAccum += (this.now() - this.wallRunning) / 1000;
      this.wallRunning = undefined;
    }
  }
  private wallSeconds() {
    return (
      this.wallAccum +
      (this.wallRunning !== undefined
        ? (this.now() - this.wallRunning) / 1000
        : 0)
    );
  }
  /**
   * Reconcile the sleep timer against wall-clock active time. If the timer
   * expired while execution or audio was suspended, end the session instead
   * of resuming an expired one.
   */
  reconcileTimer(): boolean {
    const minutes = this.state.minutes;
    if (!minutes) return false;
    if (this.wallAccum === 0 && this.wallRunning === undefined) return false;
    if (this.wallSeconds() < minutes * 60) return false;
    this.reset();
    this.report(0, undefined, "Sleep timer finished.");
    return true;
  }
  reset(error?: string) {
    this.summary.time = this.summary.harmony = 0;
    this.serial++;
    this.active = this.stopping = false;
    this.send("dispose");
    const output = this.output;
    this.output = undefined;
    if (output) output();
    else this.node?.disconnect();
    this.node?.port.close();
    this.node = undefined;
    this.elapsed = 0;
    this.wallAccum = 0;
    this.wallRunning = undefined;
    this.report(0, error);
    if (this.context?.state === "running")
      void this.context.suspend().catch(() => {});
  }
  async play() {
    if (this.active || this.busy || this.stopping) return;
    if (this.reconcileTimer()) return;
    this.busy = true;
    const id = ++this.serial;
    try {
      this.adapter.beginSession();
      const ctx = (this.context ??= new AudioContext());
      if (!ctx.audioWorklet) throw Error();
      ctx.onstatechange = () => {
        if (this.context === ctx && ctx.state !== "running" && this.node)
          this.reset(this.adapter.interruptMessage());
      };
      let timeout: ReturnType<typeof setTimeout>;
      const ready = Promise.race([
        Promise.all([
          ctx.resume(),
          this.node
            ? Promise.resolve()
            : ctx.audioWorklet.addModule(this.moduleUrl),
        ]),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(Error()), 8000);
        }),
      ]).finally(() => clearTimeout(timeout));
      await ready;
      if (!this.node) {
        if (id !== this.serial) return;
        const node = (this.node = new AudioWorkletNode(ctx, "instrument", {
          numberOfInputs: 0,
          outputChannelCount: [2],
        }));
        node.onprocessorerror = () => {
          if (this.node === node)
            this.reset("Audio stopped. Try playing again.");
        };
        node.port.onmessage = ({ data }) => {
          if (data.serial !== this.serial) return;
          if (data.ack) {
            this.pending = false;
            if (this.dirty) this.send();
            return;
          }
          this.summary.time = data.time ?? 0;
          this.summary.harmony = data.harmony ?? 0;
          if (data.paused) {
            if (this.stopping) return this.reset();
            if (data.ended) {
              // The worklet ended an expired sleep-timer session; surface the
              // same notice as the wall-clock reconciliation path.
              this.reset();
              this.report(0, undefined, "Sleep timer finished.");
              return;
            }
            this.active = false;
          }
          this.report(data.elapsed);
        };
        this.output = this.adapter.connectOutput(ctx, node);
      }
      if (id !== this.serial) return;
      if (ctx.state !== "running") throw Error();
      this.active = true;
      this.startWall();
      this.send("play");
      this.report();
      // Re-register system media handlers synchronously as playback starts,
      // before WebKit clears Media Session registrations for the new session;
      // main.tsx repeats this after the state settles.
      this.adapter.refresh();
    } catch {
      this.reset(
        "Cannot start audio. Allow sound and use a recent browser on HTTPS or localhost.",
      );
      void this.context?.close().catch(() => {});
      this.context = undefined;
    } finally {
      this.busy = false;
    }
  }
  pause(stop = false) {
    if (this.busy || (!this.active && stop)) {
      this.reset();
      return;
    }
    if (!this.active) return;
    this.serial++;
    this.active = false;
    this.stopping = stop;
    this.stopWall();
    this.send("pause");
    this.report();
  }
}
