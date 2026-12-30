# Audio engine and contracts

## Scheduling

Player owns a lazily resumed context and one stereo worklet. A serial number rejects stale acknowledgments. Worklet blocks render one frame at a time and report seconds and pause completion. Pause ramps down over about 167 ms then freezes frame progress. Stop disposes the processor and suspends the context. Timer minutes measure rendered session time including the pause ramp. Changing the total below elapsed time ends playback. An interruption reported by the context discards the session. Timer expiry is independent of UI intervals.

## Musical model

score.ts maps MIDI pitch through equal temperament around A4 at 440 Hz. Each factory profile declares a MIDI tonic, seven scale offsets, scale-degree path, chord and motif intervals in seconds, articulation, mix and hue. Articulations 0 through 3 select soft, bell, plucked and enhanced harmonic voices. Evaluate every 512 frames. Occasionally skip a path step, vary the chord duration, minimize summed movement over valid triad inversions, then walk chord tones with a forward bias one octave higher. A zero interval disables melodic attacks. Complexity changes spacing and upper voice gain. Three sustained voices glide between targets, with three rotating finite attacks and a two-note drone. Fixed slots bound work even over long sessions.

A linear congruential generator drives decisions. Each field has its own stream. Sessions pick a fresh seed. Identical seeds, control histories, sample rates and tick sequences support repeatable events. Floating-point math and clock differences preclude cross-device sample identity.

## Rendering

Engine combines sines, detuned pairs, phase-modulated overtones, attack ramps and exponential decays. Motion drives independent pitch LFOs, shared stereo movement and gust depth. Low power fades out detuned partners. Nature uses uniform noise and parallel one-pole bands. Pink approximates a spectral slope with weighted bands, brown uses a leaky low pass. Gentle rain excites isolated pitched drops, heavy rain layers dense transients on gusts. Ocean swells emphasize foam at crests. Stream bubbles sweep pitch. Wind couples turbulence with a drifting whistle. Forest adds intermittent chirps, fire adds short broadband pops, thunder uses long decays and rolling low bands, and fan combines rotor harmonics with modulated air. These are stylizations awaiting listening approval.

Layer gains approach targets exponentially. Near-zero layers skip synthesis. Environment scales the nature bus. Normalize by the greater of one and the Euclidean norm of gains. Warmth lowers the low-pass cutoff. Subtract a slow DC estimate and feed a fixed 337 ms delay at feedback 0.35. Space controls asymmetric returns. Intensity controls drive. Master volume starts at 32%. A slew-limited timer, transport gain and 0.76-scaled tanh bound output. Nonfinite output mutes both channels. Digital ceilings cannot predict physical loudness.

## Backup v1

One localStorage key, openvibes, stores small synchronous JSON snapshots capped at 100 saved mixes. No audio blobs or playback history. State includes version 1, current, saved, volume in [0,1], integer minutes 0–1440, fade 1–3600 seconds, theme Dark/Light/System, motion System/Static and boolean eco. A Mix has version 1, name of 1–60 characters, zero-based mood index, 14 normalized levels, 14 boolean enabled flags and six normalized shape values. The arrays in score.ts define immutable v1 order. Increment schema and migrate before reordering. Version 0 accepts current only and restores remaining defaults. Unknown versions fail closed. Invalid startup data raises a warning and defaults apply. Subsequent edits replace the damaged snapshot.

To extend, add profiles in score.ts, test harmonic limits and score density, update the owner matrix and check levels. New layers also require DSP routing, a schema migration and signal analysis.
