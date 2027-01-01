import { localHour } from "./session.ts";
import { defaults } from "./data.ts";
export class Player {
  moduleUrl: string;
  constructor(url: string) {
    this.moduleUrl = url;
  }
  state = defaults;
  context?: AudioContext;
  node?: AudioWorkletNode;
  serial = 0;
  active = false;
  busy = false;
  stopping = false;
  update = (playing: boolean, elapsed?: number, error?: string) => {
    void [playing, elapsed, error];
  };
  summary = { time: 0, harmony: 0 };
  pending = false;
  dirty = false;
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
  report(seconds?: number, error?: string) {
    this.update(this.active, seconds, error);
    if ("mediaSession" in navigator)
      navigator.mediaSession.playbackState = this.active ? "playing" : "paused";
  }
  reset(error?: string) {
    this.summary.time = this.summary.harmony = 0;
    this.serial++;
    this.active = this.stopping = false;
    this.send("dispose");
    this.node?.disconnect();
    this.node?.port.close();
    this.node = undefined;
    this.report(0, error);
    if (this.context?.state === "running")
      void this.context.suspend().catch(() => {});
  }
  async play() {
    if (this.active || this.busy || this.stopping) return;
    this.busy = true;
    const id = ++this.serial;
    try {
      const ctx = (this.context ??= new AudioContext());
      if (!ctx.audioWorklet) throw Error();
      ctx.onstatechange = () => {
        if (this.context === ctx && ctx.state !== "running" && this.node)
          this.reset("Audio interrupted. Press play to start again.");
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
            if (this.stopping || data.ended) return this.reset();
            this.active = false;
          }
          this.report(data.elapsed);
        };
        node.connect(ctx.destination);
      }
      if (id !== this.serial) return;
      if (ctx.state !== "running") throw Error();
      this.active = true;
      this.send("play");
      this.report();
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
    this.send("pause");
    this.report();
  }
}
