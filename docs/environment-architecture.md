# Environment and interaction contract v2

A saved experience combines mood, intention, world, tempo and atmosphere. The 24 × 9 × 8 × 6 selection space contains 10,368 nominal combinations before seeds and overrides. Discover a blend samples a curated subset. A seeded interaction stream chooses a factory mix, related world, restrained tempo and energy and presence offsets. New variation changes only the seed. Save in Mixer. Reset loads that mood's defaults. Reproduce by restoring the saved mix and starting a fresh session.

## Stable identity and migration

Version 2 state stores current, up to 100 saved mixes, volume, timer minutes, fade seconds, theme, motion, eco and display. Mix version 2 contains a stable mood slug plus matching index, algorithm 2, name, world, intent, tempo, speed, seed, energy, presence, day, influence, levels, enabled and shape. Levels and six character controls are normalized. Day influence, energy and presence are 0–1. Seeds are unsigned 32-bit integers. Speed is 30–180. Names are 1–60 characters. Enum and range checks reject unknown values before playback.

Preserve score.ts array order. Version 1 indices 0–9 migrate to the same mood with old levels, enable flags, shape and name, Horizon and seed 42. Version 0 recovers current with other defaults. The next save writes v2. Keep an original backup for downgrade. Sound changes with the new algorithm. No legacy seed equivalence is asserted.

## Timing and adaptation

Still, Slow, Moderate and Fast use positive rate multipliers 0.38, 0.7, 1 and 1.38. Still is sparse, not silence. Custom sets BPM relative to the native pulse, or percentage evolution for free arrangements. Adaptive follows energy with gentle drift outside Sleep and Focus. Rate changes are smoothed. Oscillator pitch and elapsed session time stay independent. Timbre, register, pattern and space remain mood-specific.

Local clock is opt-in. Local hours feed a continuous cosine with daytime peak near 13:00. Fixed Overnight, Dawn, Morning, Afternoon, Evening and Late night are manual alternatives. The UI refreshes clock data each minute during active automatic sessions, subject to OS throttling. Influence scales brightness, warmth, energy, density and movement. Sleep and Focus apply 35% of that influence. A non-Adaptive tempo stays selected. No location or sensors.

## Determinism and observations

random.ts mixes a version prefix, root seed and stable domain label before advancing an avalanche-mixed counter. Score uses mood ID and audio.score. Instrument dynamics use instrument plus mood ID. Nature uses layer names. Scenes use visual plus world ID. Discovery uses interaction.discovery. This replaces shifted raw streams in v1. Factory starts use seed 42. Restore a saved configuration from stop for replay. Rate, timing, previous tails, clock mode, floating point and edits can change output. No claim of cross-platform bit identity.

The audio adapter reports rendered time, motion time and harmonic step about once a second. Visuals interpolate locally toward those anchors. Shared parameters include warmth, depth, intensity, complexity, motion, energy and presence. Mappings differ by scene. Presence weights articulated sound. Visual-only changes never consume score randomness. The session timer counts audio frames even if a graphical callback is absent.
