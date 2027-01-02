/**
 * Pure application-experience helpers: install and update decisions, theme
 * colour resolution, rendered-time journey advancement and search matching.
 * No DOM, React or timers so the module runs under Node for tests.
 */

export const DARK_BG = "#000000";
export const LIGHT_BG = "#f8faf7";

/** Status-bar / theme-color value for the selected appearance setting. */
export function themeColor(theme: string, prefersLight: boolean): string {
  if (theme === "Light") return LIGHT_BG;
  if (theme === "System") return prefersLight ? LIGHT_BG : DARK_BG;
  return DARK_BG;
}

export type InstallGuidance = "installed" | "prompt" | "ios" | "browser";

/**
 * Contextual install guidance for Settings. Never prompts on first visit:
 * the stable Settings control reflects what the browser currently offers.
 */
export function installGuidance(input: {
  standalone: boolean;
  installed?: boolean;
  promptAvailable: boolean;
  ios: boolean;
}): InstallGuidance {
  if (input.standalone || input.installed) return "installed";
  if (input.promptAvailable) return "prompt";
  return input.ios ? "ios" : "browser";
}

/**
 * Applying an update reloads the page and stops audio. Require an explicit
 * confirmation while playing or while a dialog may hold unsubmitted input.
 */
export function updateNeedsConfirm(context: {
  playing: boolean;
  dialogOpen: boolean;
}): boolean {
  return context.playing || context.dialogOpen;
}

export type TimedSegment = {
  mood: string;
  startMinute: number;
  endMinute: number;
};

export type JourneyStatus = {
  index: number;
  mood: string;
  segmentFraction: number;
  totalFraction: number;
  remainingSeconds: number;
  ended: boolean;
};

/**
 * Position along a contiguous journey timeline from rendered audio seconds.
 * Boundaries advance immediately; after the final segment the journey reports
 * `ended` and stays on the last mood.
 */
export function journeyStatus(
  timeline: TimedSegment[],
  seconds: number,
): JourneyStatus {
  const last = timeline.at(-1);
  if (!last)
    return {
      index: -1,
      mood: "",
      segmentFraction: 1,
      totalFraction: 1,
      remainingSeconds: 0,
      ended: true,
    };
  const total = Math.max(1, last.endMinute) * 60;
  const t = Math.min(
    total,
    Math.max(0, Number.isFinite(seconds) ? seconds : 0),
  );
  for (let i = 0; i < timeline.length; i++) {
    const segment = timeline[i],
      start = segment.startMinute * 60,
      end = segment.endMinute * 60;
    if (t < end || i === timeline.length - 1) {
      const span = Math.max(1, end - start);
      return {
        index: i,
        mood: segment.mood,
        segmentFraction:
          t >= end ? 1 : Math.min(1, Math.max(0, (t - start) / span)),
        totalFraction: t / total,
        remainingSeconds: Math.max(0, total - t),
        ended: t >= total,
      };
    }
  }
  return {
    index: timeline.length - 1,
    mood: last.mood,
    segmentFraction: 1,
    totalFraction: 1,
    remainingSeconds: 0,
    ended: true,
  };
}

/**
 * Convert successive player `elapsed` observations into rendered-time deltas.
 * Pauses freeze elapsed, so they add nothing; a reset (elapsed back to zero)
 * starts a fresh delta without rewinding accumulated journey time.
 */
export function elapsedDelta(
  last: number,
  elapsed: number,
): { delta: number; last: number } {
  const safeElapsed = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const safeLast = Number.isFinite(last) ? Math.max(0, last) : 0;
  return safeElapsed >= safeLast
    ? { delta: safeElapsed - safeLast, last: safeElapsed }
    : { delta: 0, last: safeElapsed };
}

/** Case-insensitive, whitespace-trimmed match across mood search fields. */
export function matches(query: string, fields: string[]): boolean {
  const q = query.trim().toLowerCase();
  return !q || fields.join(" ").toLowerCase().includes(q);
}
