import { moods } from "./score.ts";
import { clamp } from "./environment.ts";

// Curated, session-only listening journeys. Nothing here persists state: the
// UI feeds rendered audio minutes from Player observations into
// journeyPosition() so pauses never advance a segment.

export type JourneySegment = { mood: string; minutes: number };

export type Journey = {
  id: string;
  name: string;
  description: string;
  segments: JourneySegment[];
};

export type JourneyPosition = {
  index: number;
  mood: string;
  moodIndex: number;
  startMinute: number;
  endMinute: number;
  elapsedMinute: number;
  remainingMinutes: number;
  progress: number;
  segmentProgress: number;
  finished: boolean;
};

export const journeys: Journey[] = [
  {
    id: "first-light",
    name: "First Light",
    description:
      "Brisk 36-minute arc from sunlit plucks to tumbling mallet play; four bright segments share a tight half-beat gap and short harmonic spans.",
    segments: [
      { mood: "sunlit", minutes: 10 },
      { mood: "energize", minutes: 9 },
      { mood: "curious", minutes: 8 },
      { mood: "playful", minutes: 9 },
    ],
  },
  {
    id: "night-descent",
    name: "Night Descent",
    description:
      "Long 86-minute descent from firelit plucks to dark drones; Ember, Horizon and Tide give way to Abyss as rain and fan open into ocean, brown noise and drone.",
    segments: [
      { mood: "cozy", minutes: 12 },
      { mood: "reading", minutes: 12 },
      { mood: "calm", minutes: 12 },
      { mood: "oceanic", minutes: 14 },
      { mood: "nocturnal", minutes: 18 },
      { mood: "deep-sleep", minutes: 18 },
    ],
  },
  {
    id: "rain-to-ember",
    name: "Rain to Ember",
    description:
      "54-minute arc where Monsoon rain and thunder give way to firelit Ember; three free-meter minor rain moods thin into tines and warm bass.",
    segments: [
      { mood: "rainy", minutes: 10 },
      { mood: "melancholy", minutes: 12 },
      { mood: "solitary", minutes: 12 },
      { mood: "nostalgic", minutes: 10 },
      { mood: "grounded", minutes: 10 },
    ],
  },
  {
    id: "steady-hours",
    name: "Steady Hours",
    description:
      "Measured 49-minute work arc pairing quiet focus and reading with a firmer bass pulse before an open close across Horizon, Cosmos and Aurora.",
    segments: [
      { mood: "focus", minutes: 15 },
      { mood: "reading", minutes: 12 },
      { mood: "determined", minutes: 12 },
      { mood: "hopeful", minutes: 10 },
    ],
  },
  {
    id: "wide-sky",
    name: "Wide Sky",
    description:
      "Six slow 74-minute textures drift from shadowed phrygian glass to a quiet major close through Cosmos, Aurora, Abyss and Bloom.",
    segments: [
      { mood: "mysterious", minutes: 12 },
      { mood: "cosmic", minutes: 14 },
      { mood: "majestic", minutes: 12 },
      { mood: "dream", minutes: 12 },
      { mood: "weightless", minutes: 12 },
      { mood: "meditation", minutes: 12 },
    ],
  },
];

const moodIndex = new Map(moods.map((mood, index) => [mood.id, index]));

export function journeyById(id: string): Journey | undefined {
  return journeys.find((journey) => journey.id === id);
}

export function journeyDuration(journey: Journey): number {
  return journey.segments.reduce(
    (total, segment) => total + segment.minutes,
    0,
  );
}

export function journeyTimeline(journey: Journey) {
  let minute = 0;
  return journey.segments.map((segment) => {
    const startMinute = minute;
    minute += segment.minutes;
    return {
      mood: segment.mood,
      startMinute,
      endMinute: minute,
      moodIndex: moodIndex.get(segment.mood) ?? -1,
    };
  });
}

// Pure rendered-time position helper. `elapsedMinutes` is the rendered audio
// elapsed minutes (for example Player observation seconds / 60). Negative or
// non-finite values map to the start; values past the end clamp to finished.
export function journeyPosition(
  journey: Journey,
  elapsedMinutes: number,
): JourneyPosition {
  const timeline = journeyTimeline(journey);
  const total = journeyDuration(journey);
  if (!timeline.length) {
    return {
      index: 0,
      mood: "",
      moodIndex: -1,
      startMinute: 0,
      endMinute: 0,
      elapsedMinute: 0,
      remainingMinutes: 0,
      progress: 1,
      segmentProgress: 1,
      finished: true,
    };
  }
  const elapsed = Number.isFinite(elapsedMinutes)
    ? Math.max(0, Math.min(total, elapsedMinutes))
    : 0;
  let index = timeline.length - 1;
  for (let i = 0; i < timeline.length; i++)
    if (elapsed < timeline[i].endMinute) {
      index = i;
      break;
    }
  const segment = timeline[index];
  const finished = elapsed >= total;
  const span = segment.endMinute - segment.startMinute;
  const segmentProgress = finished
    ? 1
    : span > 0
      ? clamp((elapsed - segment.startMinute) / span)
      : 1;
  return {
    index,
    mood: segment.mood,
    moodIndex: segment.moodIndex,
    startMinute: segment.startMinute,
    endMinute: segment.endMinute,
    elapsedMinute: elapsed,
    remainingMinutes: total - elapsed,
    progress: total > 0 ? elapsed / total : 1,
    segmentProgress,
    finished,
  };
}
