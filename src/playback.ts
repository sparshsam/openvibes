/**
 * Playback adapter: platform capability detection, output routing, Media
 * Session registration and the Safari/iOS Audio Session API. The procedural
 * engine and AudioWorklet stay free of platform media concerns; Player and
 * main.tsx call this adapter.
 */

export type AudioSessionLike = { type?: string };
export type MediaSessionLike = {
  metadata: unknown;
  playbackState: string;
  setActionHandler: (action: string, handler: (() => void) | null) => void;
};
export type MediaArtwork = { src: string; sizes: string; type: string };
export type MediaInfo = {
  title: string;
  artist: string;
  album: string;
  artwork: MediaArtwork[];
};
export type MediaHandlers = {
  play: () => void;
  pause: () => void;
  stop: () => void;
  previous?: () => void;
  next?: () => void;
};
export type Capabilities = {
  ios: boolean;
  standalone: boolean;
  mediaSession: boolean;
  mediaMetadata: boolean;
  audioSession: boolean;
  /** What supported Web APIs can be expected to do while hidden/locked. */
  backgroundAudio: "likely" | "unsupported" | "unknown";
};
export type AdapterEnv = {
  mediaSession?: MediaSessionLike;
  audioSession?: AudioSessionLike;
  mediaMetadata?: new (init: MediaInfo) => unknown;
};
export type OutputTarget = { destination: AudioDestinationNode };
export type OutputSource = Pick<AudioNode, "connect" | "disconnect">;

type NavLike = {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  standalone?: boolean;
  mediaSession?: MediaSessionLike;
  audioSession?: AudioSessionLike;
};

const ACTIONS = [
  "play",
  "pause",
  "stop",
  "previoustrack",
  "nexttrack",
] as const;

export function detectCapabilities(nav?: unknown, win?: unknown): Capabilities {
  const n = (nav ??
    (typeof navigator !== "undefined" ? navigator : undefined)) as
    NavLike | undefined;
  const w = (win ?? (typeof window !== "undefined" ? window : undefined)) as
    { matchMedia?: (q: string) => { matches: boolean } } | undefined;
  const ua = n?.userAgent ?? "";
  const platform = n?.platform ?? "";
  const touches = n?.maxTouchPoints ?? 0;
  const ios =
    /iPad|iPhone|iPod/.test(ua) || (platform === "MacIntel" && touches > 1);
  const standalone =
    n?.standalone === true ||
    w?.matchMedia?.("(display-mode: standalone)")?.matches === true;
  const mediaSession = !!n?.mediaSession;
  const mediaMetadata = typeof MediaMetadata !== "undefined";
  const audioSession = !!n?.audioSession;
  const inBrowser =
    !!n &&
    (!!w ||
      nav !== undefined ||
      win !== undefined ||
      typeof window !== "undefined");
  return {
    ios,
    standalone,
    mediaSession,
    mediaMetadata,
    audioSession,
    backgroundAudio: !inBrowser ? "unknown" : ios ? "unsupported" : "likely",
  };
}

function defaultEnv(): AdapterEnv {
  if (typeof navigator === "undefined") return {};
  const n = navigator as unknown as NavLike;
  return {
    mediaSession: n.mediaSession,
    audioSession: n.audioSession,
    mediaMetadata:
      typeof MediaMetadata !== "undefined" ? MediaMetadata : undefined,
  };
}

export class PlaybackAdapter {
  caps: Capabilities;
  private env: AdapterEnv;
  private registered = new Set<string>();
  private metadataApplied = false;
  private elapsed = 0;
  private playing = false;
  private outputNode?: OutputSource;
  private outputCleanup?: () => void;

  constructor(caps = detectCapabilities(), env: AdapterEnv = defaultEnv()) {
    this.caps = caps;
    this.env = env;
  }

  /** Register supported system media commands. Unsupported ones are skipped. */
  attachHandlers(handlers: MediaHandlers): void {
    const ms = this.env.mediaSession;
    if (!ms) return;
    const map: Record<(typeof ACTIONS)[number], (() => void) | undefined> = {
      play: handlers.play,
      pause: handlers.pause,
      stop: handlers.stop,
      previoustrack: handlers.previous,
      nexttrack: handlers.next,
    };
    for (const action of ACTIONS) {
      const handler = map[action];
      if (!handler) continue;
      try {
        ms.setActionHandler(action, handler);
        this.registered.add(action);
      } catch {
        /* Action unsupported by this browser */
      }
    }
  }

  /** Update lock-screen/Control Centre metadata. Never sets seek controls. */
  setMetadata(info: MediaInfo): void {
    const ms = this.env.mediaSession;
    if (!ms) return;
    try {
      ms.metadata = this.env.mediaMetadata
        ? new this.env.mediaMetadata(info)
        : info;
      this.metadataApplied = true;
    } catch {
      /* Metadata unsupported */
    }
  }

  /** Keep system playback state aligned with the authoritative player state. */
  setPlaying(active: boolean, elapsed?: number): void {
    this.playing = active;
    if (elapsed !== undefined) this.elapsed = elapsed;
    const ms = this.env.mediaSession;
    if (!ms) return;
    const state = active ? "playing" : this.elapsed > 0 ? "paused" : "none";
    try {
      if (ms.playbackState !== state) ms.playbackState = state;
    } catch {
      /* Playback state unsupported */
    }
  }

  /** Safari 16.4+: declare playback audio so the route is a media session. */
  beginSession(): void {
    const audio = this.env.audioSession;
    if (!audio) return;
    try {
      audio.type = "playback";
    } catch {
      /* Audio Session API unsupported */
    }
  }

  setSessionActive(active: boolean): void {
    const audio = this.env.audioSession;
    if (!audio) return;
    try {
      audio.type = active ? "playback" : "auto";
    } catch {
      /* Audio Session API unsupported */
    }
  }

  /**
   * WebKit can lose the route after the GPU process relaunches while the
   * AudioContext still reports "running". Re-asserting the same category is
   * deduplicated; cycling ambient -> playback re-applies it on pageshow.
   */
  recoverAudioSession(active = this.playing): void {
    const audio = this.env.audioSession;
    if (!audio || !active) return;
    try {
      audio.type = "ambient";
      audio.type = "playback";
    } catch {
      /* Ignore unsupported transitions */
    }
  }

  /** Connect the worklet to exactly one output, preventing duplicate graphs. */
  connectOutput(context: OutputTarget, node: OutputSource): () => void {
    if (this.outputNode === node && this.outputCleanup)
      return this.outputCleanup;
    this.outputCleanup?.();
    node.connect(context.destination);
    let closed = false;
    const cleanup = () => {
      if (closed) return;
      closed = true;
      if (this.outputCleanup === cleanup) {
        this.outputNode = undefined;
        this.outputCleanup = undefined;
      }
      try {
        node.disconnect();
      } catch {
        /* Already disconnected */
      }
    };
    this.outputNode = node;
    this.outputCleanup = cleanup;
    return cleanup;
  }

  interruptMessage(): string {
    return this.caps.ios
      ? "Audio paused by this browser while backgrounded. Press play to resume."
      : "Audio interrupted. Press play to start again.";
  }

  hasMetadata(): boolean {
    return this.metadataApplied;
  }

  /** Remove system handlers and release audio session/output on teardown. */
  release(): void {
    this.outputCleanup?.();
    const ms = this.env.mediaSession;
    if (ms) {
      for (const action of this.registered) {
        try {
          ms.setActionHandler(action, null);
        } catch {
          /* Ignore unsupported actions */
        }
      }
      try {
        ms.playbackState = "none";
      } catch {
        /* Ignore */
      }
      try {
        ms.metadata = null;
      } catch {
        /* Ignore */
      }
    }
    this.registered.clear();
    this.setSessionActive(false);
    this.playing = false;
    this.elapsed = 0;
  }
}
