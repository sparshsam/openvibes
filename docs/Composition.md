# Composition engine (v0.3.0)

The composition engine turns each of the 24 mood configurations into long-form generative music. It is pure TypeScript with no browser, React or DOM dependencies, deterministic for a given seed and call sequence, and runs unchanged inside the AudioWorklet, in the Node tests and in the offline build. The v0.3.0 work keeps the frozen `Score` and plan contract in [Contracts-v0.3.0.md](Contracts-v0.3.0.md) while replacing the single fixed-loop motif generator with a hierarchical, mode-specific system: note → slot → bar → phrase → section → long-form tension arc.

- `src/arrangements.ts` — plan data: world, intent, voice, bed, BPM, motif pattern, voicing template, pulse and the additive v0.3 grammar fields.
- `src/score.ts` — mood profiles (mode, key, harmonic route, span, gap, levels, shape, hue), `hz`, `chord`, re-exports of `Score`, `phraseBars`, `scoreStreams` and `random`.
- `src/composition.ts` — the pure generative engine (`Score`), stream handling, motif transformations, voice leading, anticipation and repetition detection.
- `tests/composition.test.ts` — numerical, long-duration, seed-variation, distinctness and adaptation tests.

No instrument, nature, DSP, UI, persistence or build file is edited by the composition work. `Engine` needs no change: it still calls `score.tick(clock, m, density)` every 512 frames and reads `notes`, `step`, `accent`, `next` and `step` for harmony observations.

## Contract and additive surface

Preserved exactly:

- `layers` (14 entries, order), `controls` (6 entries, order), `moods` (24 entries, order, IDs, names, default `world`/`intent`/`voice`), `Mood`, `hz`, `chord`, `random`.
- Per-mood fields `version: 2`, `id`, `name`, `description`, `key`, `scale`, `route`, `span`, `gap`, `color`, `levels`, `shape`, `hue`, and plan fields `world`, `intent`, `voice`, `bed`, `bpm`, `pattern`, `intervals`, `pulse` with the existing types and ranges.
- `Score(seed)` with public `beat`, `accent`, `bar`, `next`, `melody`, `step`, `phrase`, `notes` (three integers in `[41, 76]`, each in the mood scale relative to `key`, all `>= key`), `rng`, and `tick(t, m, density)`. A non-zero return is always `notes[k] + 12` (`<= 88`), so `notes.includes(n - 12)` holds. `next` is always in `(t, t + 100]`; when `gap > 0`, `melody` is always in `(t, t + 100]`. Successive note onsets at the 48 kHz / 512-frame cadence are always `> 0.14 s` (scheduled minimum 0.16 s minus at most one 10.67 ms tick of quantisation). Deep Sleep keeps `gap: 0` and remains phrase-less.

Additive (documented, no removals or renames):

- Plan fields `grammar`, `arc`, `tone`, `breath`, `swing`, `poly` — numeric, present on all 24 plans (defaults `0`, `360`, `0.35`, `0.25`, `0`, `1`). See the table below.
- New scales `pentatonic minor` and voicing templates `sixth` (`[0, 2, 5]`) and `quartal` (`[0, 3, 6]`), used by Solitary, Rainy and Grounded.
- `Score` public read-only state `section`, `tension`, `transform` (0–6), `motive` (current phrase pattern string, `.` = rest, `0`–`2` = chord voice), plus exported `phraseBars(m)` and `scoreStreams`. Agent 3 may consume `tension`/`section`/`transform` later without a contract change; Agent 4 may include the additive plan fields in its comparison. No contract change is required for v0.3.0.

## Mood configuration

Modes, keys, harmonic routes and voicing templates are mood specific. Every route is a real progression ending on a pre-tonic chord (scale degree 4 in most moods) so that the wrap to degree 0 is a cadence. `chord(m, d)` is unchanged and still builds the three-note stack from the mood's interval indices; voice leading may choose any of the three rotations (inversions) as before.

| Mood       | Key | Mode             | Route           | Voicing | Grammar  | Pulse/BPM | Gap | Span | Arc | Tone | Breath | Swing | Poly |
| ---------- | --- | ---------------- | --------------- | ------- | -------- | --------- | --- | ---- | --- | ---- | ------ | ----- | ---- |
| Calm       | 50  | ionian (major)   | 0-3-5-4-0-2-3-4 | triad   | flow     | free      | 8   | 26   | 420 | 0.35 | 0.30   | 0     | 1    |
| Deep Sleep | 41  | aeolian (minor)  | 0-5-3-4-0-2-5-4 | open    | drift    | free      | 0   | 72   | 600 | 0.20 | 0.25   | 0     | 1    |
| Dream      | 53  | lydian           | 0-1-4-5-3-2-4   | ninth   | develop  | free      | 5   | 32   | 360 | 0.55 | 0.35   | 0     | 1    |
| Focus      | 48  | mixolydian       | 0-3-0-6-2-3-4   | triad   | ostinato | 64        | 3   | 48   | 240 | 0.30 | 0.15   | 0.08  | 3    |
| Meditation | 45  | ionian (major)   | 0-4-0-3-0-5-4   | open    | ostinato | free      | 21  | 58   | 540 | 0.25 | 0.50   | 0     | 1    |
| Cozy       | 48  | ionian (major)   | 0-3-4-0-5-3-1-4 | triad   | ostinato | 68        | 1.5 | 19   | 300 | 0.35 | 0.20   | 0.15  | 3    |
| Cosmic     | 43  | lydian           | 0-4-1-5-2-6-4   | seventh | leap     | free      | 12  | 43   | 480 | 0.50 | 0.40   | 0     | 1    |
| Melancholy | 50  | aeolian (minor)  | 0-5-2-6-3-5-4   | seventh | develop  | free      | 6   | 18   | 330 | 0.40 | 0.30   | 0     | 1    |
| Energize   | 55  | ionian (major)   | 0-4-5-3-0-2-4   | triad   | ostinato | 108       | 0.5 | 11   | 240 | 0.45 | 0.12   | 0.08  | 1    |
| Reading    | 46  | ionian (major)   | 0-3-0-5-4-1-4   | sus4    | flow     | free      | 15  | 37   | 450 | 0.30 | 0.40   | 0     | 1    |
| Nostalgic  | 46  | dorian           | 0-6-4-2-5-3-4   | seventh | develop  | 73        | 1   | 14   | 360 | 0.50 | 0.25   | 0.12  | 1    |
| Hopeful    | 51  | lydian           | 0-4-1-5-3-2-4   | ninth   | develop  | 86        | 1   | 12   | 300 | 0.45 | 0.20   | 0.12  | 3    |
| Curious    | 53  | mixolydian       | 0-6-4-3-1-5-6-4 | sus4    | leap     | 98        | 0.5 | 9    | 240 | 0.55 | 0.15   | 0.10  | 5    |
| Determined | 43  | dorian           | 0-6-3-0-2-4-6-4 | open    | ostinato | 92        | 1   | 16   | 300 | 0.30 | 0.15   | 0.05  | 3    |
| Weightless | 47  | lydian           | 0-2-1-4-3-5-4   | ninth   | drift    | free      | 7   | 39   | 540 | 0.50 | 0.45   | 0     | 1    |
| Rainy      | 56  | aeolian (minor)  | 0-3-6-2-5-4     | sixth   | flow     | free      | 4   | 21   | 360 | 0.35 | 0.35   | 0     | 1    |
| Oceanic    | 51  | mixolydian       | 0-6-3-0-4-5-6-4 | triad   | flow     | free      | 14  | 36   | 480 | 0.35 | 0.55   | 0     | 1    |
| Nocturnal  | 41  | phrygian         | 0-1-0-3-5-4     | sus4    | drift    | free      | 17  | 62   | 600 | 0.45 | 0.50   | 0     | 1    |
| Sunlit     | 54  | mixolydian       | 0-3-6-4-0-5-3-4 | open    | ostinato | 114       | 1   | 8    | 330 | 0.45 | 0.25   | 0.14  | 3    |
| Mysterious | 44  | phrygian         | 0-1-5-3-1-4     | sus4    | drift    | free      | 9   | 24   | 400 | 0.60 | 0.40   | 0     | 1    |
| Majestic   | 48  | ionian (major)   | 0-3-5-4-0-3-1-4 | open    | develop  | 54        | 2   | 23   | 420 | 0.40 | 0.25   | 0.10  | 5    |
| Playful    | 50  | pentatonic major | 0-4-2-1-3-4     | ninth   | leap     | 122       | 0.5 | 7    | 210 | 0.50 | 0.15   | 0.10  | 5    |
| Grounded   | 41  | dorian           | 0-4-3-2-6-4     | quartal | flow     | free      | 8   | 34   | 420 | 0.30 | 0.30   | 0     | 1    |
| Solitary   | 44  | pentatonic minor | 0-3-2-4-1-4     | open    | flow     | free      | 6   | 29   | 450 | 0.35 | 0.45   | 0     | 1    |

Refinements to non-frozen mood values that resolve confusing pairs: Focus moved from dorian to mixolydian with a wider gap (3) and a 3-against-4 subdivision; Oceanic moved from open voicing to triad, to key 51, span 36 and gap 14; Rainy moved to key 56 (A# minor/Ab minor pitch set, high register), the `sixth` voicing and the flow grammar; Solitary uses pentatonic minor in key 44 with `open`; Nocturnal moved to key 41; Mysterious gap 9; Dream gap 5; Meditation uses the ostinato grammar to keep its sustained-fifth bell motif; Cosmic uses the leap grammar with the seventh voicing; Sunlit uses the ostinato grammar with `open` voicing, gap 1 and poly 3; Majestic uses poly 5. World, intent, voice, levels, shape, hue and IDs/names/order are untouched.

## Hierarchy and generative algorithms

### Note, slot, bar, phrase, section

- A **slot** is one motif step (`beat` increments for every step, including rests). The motif pattern is one **bar** (`bar` increments at every pattern wrap). The public `phrase` field remains the current melodic chord-voice index (`0`–`2`) as in v0.2.0.
- A **phrase** spans `phraseBars(m)` bars, targeting roughly 28 s for pulsed moods and 38 s for free moods:

  `step = gap * (bpm ? (60 / bpm) * polyFactor : 1 / 1.12)`, `phraseBars = clamp(round(target / max(0.1, pattern.length * step)), bpm ? 2 : 1, bpm ? 12 : 3)`.

  `polyFactor` is `2/3` for `poly: 3`, `4/5` for `poly: 5`, otherwise `1`. At each phrase boundary the engine plans a new `motive` and `transform` (see Motif development).

- A **section** is 4 phrases (`section = floor(phrase / 4)`). At a section start the section stream is drawn once to pick the transposition direction. Sections are the slow layer of long-form change; they do not restart harmony, so phrase, harmony and tension evolve independently instead of forming one short loop.
- **Long-form tension** is continuous and aperiodic:

  `slow(t) = 0.62 * wave(t / arc) + 0.38 * wave(t / (arc * 1.618))`, with `wave(x) = 0.5 + 0.5 * sin(2πx + phase)` and seeded phases from the section stream.

  `phraseArc` rises with a smoothstep over the first 80% of a phrase and releases over the remaining 20%. `tension = clamp(0.58 * slow + 0.42 * phraseArc, 0, 1)`. The golden-ratio period ratio plus seeded phases means tension does not settle into a short cycle over hours; the phrase arc guarantees **anticipation** (build) and **release** (cadence) at every phrase.

### Harmony, voicing, colour, anticipation and cadence

- `step` follows `route` in order. In routes of 5+ chords, a 12% chance skips one intermediate chord (`advance = 2`), never within the last three route positions, so the cadence arrival is preserved; a pre-voiced anticipation fixes the next chord instead of skipping.
- **Voicing** enumerates the three inversions of the chord stack. A candidate is valid when its lowest note is `>= max(41, key)` and its top is `<= 76` (guaranteeing all notes in `[41, 76]`, in key and in scale, with `key` notes `>= key`). Cost = total semitone movement of the three voices from the previous chord + `0.3 * |top - target|`, where `target = 60 + 10 * tension + grammarRegister - (cadence ? 6 : 0)` and `grammarRegister` is `{ flow: 0, develop: 2, ostinato: -4, leap: 5, drift: 0 }`. The three rotations are always tested and the base chord is kept as a clamped fallback, so a voicing is always valid.
- **Colour tone (tension → harmony):** on a non-cadence chord, when `tone * (tension - 0.35) > harmonyStream() * 0.65`, the top interval index is raised by one scale degree (triad → sixth, open → ninth, seventh → octave-open, etc.), adding harmonic colour at high tension and never at cadence release.
- **Anticipation:** while a melody event fires within the last `min(0.32 * chordDuration, ...)` of a chord (window `max(2.5 s, 0.32 * chordDuration)`), if no anticipation is pending and `harmonyStream() < 0.55 * tone * (0.35 + tension)`, the next route chord is voice-led from the current notes and installed early; the melody uses those notes and the pending step is consumed at the chord deadline. This anticipates the harmony without breaking `step`/`notes`/scale invariants.
- **Cadence:** arriving on route step 0 marks a cadence: the voicing target drops by 6 semitones, accent is slightly softened, and the chord duration is held by `1.12 + 0.16 * harmonyStream()`, clamped to `[0.5, 96]` s (`next - t <= 96` always). The progression then restarts at step 0 after the hold.
- Durations: pulsed `max(4, round(span * bpm / 240) * 4) * 60 / bpm`; free `span * (0.75 + 0.55 * scoreStream())`, both with the cadence hold and clamp.

### Melodic grammars

Each event picks one of the three chord voices (the pattern digit) and returns `notes[voice] + 12`. Voice selection is grammar-specific; all random draws are short-circuit-ordered so the streams stay deterministic.

| Grammar  | Code | Behaviour                                                                                                                                                                                 | Assigned moods                                        |
| -------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| flow     | 0    | Smooth voice leading: if the motif digit is more than one voice away, step one voice toward it (75%); repeated digits drift to a neighbour (30%); release zone pulls toward lower voices. | Calm, Reading, Rainy, Oceanic, Grounded, Solitary     |
| develop  | 1    | Honours the motif and adds neighbour ornament (18% + 10% tension); systematic phrase transformations by section role; deliberate recapitulations.                                         | Dream, Melancholy, Nostalgic, Hopeful, Majestic       |
| ostinato | 2    | Strict motif fidelity (only 5% + 6% tension ghost neighbour); strong intentional repetition with slower transform cadence.                                                                | Focus, Meditation, Cozy, Energize, Determined, Sunlit |
| leap     | 3    | Angular: repeated target voices jump to the opposite outer voice (55%); contour inversion (15%); high register.                                                                           | Cosmic, Curious, Playful                              |
| drift    | 4    | Slow wandering: distant targets are approached one voice at a time (60%), small neighbour moves otherwise; sparse, wide spread.                                                           | Deep Sleep, Weightless, Nocturnal, Mysterious         |

Shared shaping: the last 20% of a phrase is the release zone (45% chance to cap the voice at `1`, 20% chance to settle to voice `0` when tension is low); outside release, high tension (`> 0.72`, non-ostinato) favours the top voice (25%) and low tension (`< 0.25`, non-leap) lowers by one (20%). Deep Sleep (`gap: 0`) produces no melody events at all.

### Rhythm, groove, polyrhythm and humanisation

- **Free moods** schedule the next event at `t + gap * (0.75 + scoreStream()) / (0.42 + density) * (1.05 - 0.25 * tension)` plus a small humanisation jitter `±min(0.05, gap * 0.004)` (minimum 0.2 s). Higher `density` and higher tension increase activity smoothly; the release zone and high `breath` restore space.
- **Pulsed moods** use `unit = gap * (60 / bpm) * polyFactor`. Offbeat slots are delayed by the per-phrase swing `swing * (0.75 + 0.5 * rhythmStream())` (clamped to `[0, 0.3]`): odd slots take `unit * (1 + swing)`, even slots `unit * (1 - swing)`. Timing humanisation adds `±min(0.008, unit * 0.02)`. Intervals are clamped to `>= 0.16 s`, and the nominal grid is anchored to the previous deadline when the tick overshoot is below one unit, so there is no timing drift.
- **Polyrhythm:** `poly: 3` or `5` scales the pulse by `2/3` or `4/5` (triplets/quintuplets against the 4-beat chord grid) and adds a `+0.06` accent every `poly` slots independently of motif length `pattern.length`. Combined with pattern lengths 5–10 this creates cross-rhythms (for example Curious 6-slot motif with a 5-slot accent cycle, Focus 8-slot motif with a 3-slot cycle).
- **Accent:** downbeats (`i === 0`) are exactly `1`, preserving the Engine pulse reset. Other events start at `0.63 + 0.29 * scoreStream()`, are humanised by `0.95 + 0.05 * humanizeStream()`, gain `+0.06` on poly accents, `+0.08 * (tension - 0.5)`, and lose `0.07` in the release zone and `0.05` on cadence chords; clamped to `[0.45, 0.98]`.
- **Rests and silence:** motif dots are rests. Non-downbeat events are additionally omitted with probability derived from `fire = clamp(0.55 + 0.45 * density + 0.12 * (tension - 0.5), 0.25, 1)` (the 0.55 baseline matches the old motor threshold at typical densities). Each phrase rolls `breath`: when it succeeds and the phrase's final slot is not the only note in the pattern, that slot is a forced rest. Cadence holds and free spacing add further breathing room. Deep Sleep has no phrases.

### Motif development, transforms and repetition detection

The motif is the mood's `pattern` string interpreted as chord-voice cells (`0`–`2`, `.` rest). At every phrase boundary `planPhrase` chooses a transform code:

| Code | Transform  | Description                                                                               |
| ---- | ---------- | ----------------------------------------------------------------------------------------- |
| 0    | identity   | State the motif as written (intentional repetition).                                      |
| 1    | transpose  | Shift motif voices by the section direction (`+1` or `+2` mod 3).                         |
| 2    | invert     | Mirror contour around voice 1 (`2 - v`).                                                  |
| 3    | retrograde | Reverse the cell order.                                                                   |
| 4    | rotate     | Move the first cell to the end (rhythmic displacement / syncopation).                     |
| 5    | ornament   | Add or alter one cell using the motif stream (a rest becomes a voice; a voice shifts).    |
| 6    | thin       | Replace up to two trailing non-rest cells with rests, keeping at least one note (breath). |

Grammar schedules: flow cycles `[0, 5, 0, 1, 0, 2, 0, 6]`; develop picks from section-role lists (state `[0,1,5]`, develop `[1,2,3,4]`, contrast `[3,4,6,5]`, recapitulate `[0,1,2,5]`) and rotates 35% of the time; ostinato is identity on most phrases with ornament/thin on every 4th/8th phrase and a rotate on phrase 5 with 20% extra rotation; leap cycles `[4,2,3,5,1,4,2,5]` with 25% random choice and 35% rotation; drift cycles `[0,6,0,5,1,0,4,0]` with 15% random choice.

**Repetition detection:** after the candidate cells are computed, the engine encodes them (`.`, `0`, `1`, `2`) and checks a bounded history of the last 8 phrase fingerprints (`this.history`, O(1) in memory). A repeat is rejected when it exceeds the grammar's allowed consecutive run or appears in the recent memory window. The allowed consecutive runs are `3` for ostinato (intentional hypnotic repetition), `2` for flow/drift (call-back repetition) and `1` for develop/leap (every phrase must vary); the memory windows are `2` phrases for ostinato, `4` for flow/drift and `6` for develop/leap. Rejected candidates are transformed deterministically by the fallback sequence `[1, 4, 2, 5]` until accepted or six attempts pass. The current fingerprint is exposed as `motive`, the final dominant code as `transform`.

### Seeded stochastic variation and independent streams

`Score(seed)` derives six independent streams through `random(seed, label)` (`src/random.ts`, algorithm 2). The public `rng` remains the `audio.score` stream and is not consumed at construction (ticking a pulsed downbeat leaves its first draw equal to `random(seed, "audio.score")()`).

| Label            | Public / role           | Used for                                                                                  |
| ---------------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| `audio.score`    | `Score.rng` (preserved) | Free-rhythm spacing, free chord span, non-downbeat accent variation, omission rolls.      |
| `audio.harmony`  | internal                | Route skips, colour-tone rolls, anticipation rolls, cadence hold.                         |
| `audio.motif`    | internal                | Transform choice, ornament, breath rolls, repetition fallback, melodic voice selection.   |
| `audio.rhythm`   | internal                | Per-phrase swing variation and rhythmic rotation decisions.                               |
| `audio.section`  | internal                | Long-form tension phases (two draws at construction) and section transposition direction. |
| `audio.humanize` | internal                | Micro-timing jitter and accent humanisation.                                              |

No existing stream (`instrument/*`, `nature/*`, `visual/*`, `interaction.*`) is touched; no `Math.random`, `Date` or crypto randomness is used in the engine. All 24 moods produce different results across seeds (see tests), and pre-drawing `audio.score` does not alter the first chord, harmony step, motive or transform.

### Tempo, intensity and time-of-day adaptation

- **Tempo:** the Engine integrates `clock += dt * env.rate`, so tempo changes only move the musical clock faster or slower. All deadlines are expressed in that clock; there are no fixed wall-clock timers or discontinuities. Smooth rate ramps therefore stretch or compress chord and event spacing smoothly.
- **Intensity / Complexity:** `density` (resolved by `environment.resolve`) enters only continuous expressions — omission fire probability, free spacing denominator, breath spans, accent bias, tension coupling. There are no hard switches on density; changing density smoothly changes activity smoothly.
- **Time of day:** day light reaches the engine as `resolve()`'s continuously smoothed `complexity`/`energy`. Night density is lower and afternoon density higher; the score responds proportionally without any abrupt change.
- **Mood transitions:** a new mood/seed constructs a fresh `Score` while the Engine cross-fades its existing output bus; the score itself has no I/O or shared state.

## Verification and measured results

Run the full gate from the repository root:

```sh
npm run check                 # Prettier, Oxlint, Node tests, strict tsc, Vite build, verify.mjs
npm test                      # Node tests, including tests/composition.test.ts
node --experimental-strip-types --test --test-isolation=none tests/composition.test.ts
npm audit
```

`tests/composition.test.ts` (6 tests) covers:

1. **Contract:** frozen metadata/order/IDs/names/default world/intent/voice, plan field ranges, additive grammar fields, all five grammars, 8 polyrhythmic moods, 10 swung moods, `chord(moods[0], 0)`, stream labels independence, `phraseBars`.
2. **Two-hour production-cadence traces (48 kHz, 512-frame ticks, density 0.7, seed 203) for all 24 moods:** determinism replay over the first 10 minutes, note/chord bounds, scale membership, `next`/`melody` deadline bounds, `> 0.14 s` onsets, accent range and downbeat presence, voice-leading bounds, cadence hold, tension range/std, rest and phrase-end breath rests, anticipation counts, motive/transform statistics and repetition-detector run bounds, zero exact repeated 12- and 24-event windows (pitch + accent + IOI), unique 2-hour digests. Measured (per-mood ranges over 2 h): min onset interval `0.160–13.035 s`; max `next - t` `10.1–96 s`; max `melody - t` `0.2–33.1 s`; mean voice-leading movement `2.65–8.96` semitones (sum of three voices; baseline mean-of-means 5.61, v0.3 6.24), maximum movement `31` semitones (bound `<= 36`); cadence chord hold ratio `1.14–1.29`; tension range `0.56–1.00`, std `>= 0.14` (minimum 0.146); rests `19–66%` of slots for melodic moods; anticipations `5–784` per two-hour trace (`> 0` for every melodic mood, `0` for Deep Sleep); motives observed per 2 h `17–83` distinct of `100–351` phrases; transform variety `5–7` codes; identity fractions flow/drift `0.17–0.19`, develop/leap `0.00–0.06`, ostinato `0.35–0.36`; max consecutive identical motives 1 for develop/leap, 1 for flow/drift, 3 for ostinato; exact repeated 12/24-event windows: `0` for every mood; unique 2-hour digests 24/24.
3. **Seed variation and stream independence:** 5 seeds × 10-minute traces for every melodic mood (Deep Sleep stays empty): all five full note sequences distinct and maximum 12-event pitch-window overlap `< 0.35` (measured max `0.082`); `Score.rng` equals `random(seed, "audio.score")()` at the first pulsed downbeat; pre-drawing `audio.score` leaves first notes, harmony step, chord notes, motive, transform and pulsed deadlines unchanged.
4. **Arrangement signatures are pairwise distinct and confusing pairs improved:** 40 structural dimensions (voice, key, mode bitmask, tempo class, gap/span, pulse/bed/colour, pattern shape, route statistics, voicing intervals, grammar fields) plus 38 behavioural dimensions from a 20-minute production trace (density, IOI statistics, leap/contour, chroma and entropy, register/range, chord rate/duration, accent statistics, rest ratio, anticipation rate, voice-leading, short/long interval fractions, swing lag-1). Fixed ranges, no corpus normalisation. Current minima: data `0.119`, trace `0.140`, combined `0.180` (baseline `0.062`, `0.132`, `0.130`); means: data `0.406`, trace `0.459`, combined `0.446` (baseline `0.392`, `0.430`, `0.423`); all same-voice pairs combined `>= 0.15` (current minimum `0.180`).
5. **Smooth adaptation:** density ramp 0.2 → 0.9 over 30 min raises activity (`Calm` 1.39×, `Weightless` 1.48× free; `Focus` 1.10×, `Nostalgic` 1.14× pulsed) with zero deadline/interval violations; clock-rate ramp 0.6 → 1.4 over 20 min shortens mean real-time chord durations by `1.51–1.93×` with zero violations; time-of-day via `resolve()` (Calm, Local clock) gives density `0.380` at 04:00 and `0.536` at 15:00 and activity `82 → 98` notes per 20 min (`> 1.08×`).
6. **Coarse/irregular ticks:** all 24 moods stay valid when ticked at `[0, 0.25, 1, 4.5, 12, 60, 600, 3600, 3601.5, 7200]` s.

### Before/after arrangement-distinctness signatures

Baseline was measured by the same extractor against the integration baseline `3ddfbd8` (`75171aa` parent, v0.2.0 `src/score.ts`) with seed 203 and density 0.7; v0.3 numbers are from the current engine. Distances are RMS fixed-range distances for the data, trace and combined (78-dimension) signatures.

| Pair                   | Data before → after | Trace before → after | Combined before → after |
| ---------------------- | ------------------- | -------------------- | ----------------------- |
| Curious / Sunlit       | 0.062 → 0.119       | 0.175 → 0.227        | 0.130 → 0.180           |
| Melancholy / Rainy     | 0.137 → 0.161       | 0.179 → 0.206        | 0.159 → 0.184           |
| Cosmic / Weightless    | 0.161 → 0.162       | 0.183 → 0.201        | 0.172 → 0.182           |
| Determined / Nostalgic | 0.161 → 0.189       | 0.193 → 0.227        | 0.177 → 0.208           |
| Rainy / Solitary       | 0.188 → 0.268       | 0.181 → 0.251        | 0.185 → 0.260           |
| Melancholy / Solitary  | 0.177 → 0.264       | 0.236 → 0.265        | 0.208 → 0.265           |
| Focus / Nostalgic      | 0.208 → 0.308       | 0.314 → 0.280        | 0.265 → 0.295           |
| Cosmic / Oceanic       | 0.338 → 0.358       | 0.229 → 0.235        | 0.290 → 0.304           |
| Meditation / Nocturnal | 0.486 → 0.486       | 0.327 → 0.416        | 0.416 → 0.453           |
| Energize / Curious     | 0.256 → 0.293       | 0.181 → 0.178        | 0.223 → 0.244           |
| Energize / Playful     | 0.274 → 0.301       | 0.181 → 0.212        | 0.234 → 0.261           |
| Calm / Rainy           | 0.422 → 0.432       | 0.132 → 0.218        | 0.316 → 0.345           |
| Playful / Sunlit       | 0.262 → 0.266       | 0.158 → 0.202        | 0.218 → 0.237           |
| Hopeful / Nostalgic    | 0.427 → 0.429       | 0.167 → 0.192        | 0.327 → 0.335           |
| Energize / Sunlit      | 0.249 → 0.260       | 0.172 → 0.231        | 0.215 → 0.246           |
| Dream / Rainy          | 0.483 → 0.477       | 0.174 → 0.202        | 0.367 → 0.370           |
| Calm / Cosmic          | 0.322 → 0.341       | 0.185 → 0.195        | 0.264 → 0.280           |
| Cozy / Rainy           | 0.452 → 0.486       | 0.219 → 0.264        | 0.358 → 0.394           |
| Cozy / Nostalgic       | 0.370 → 0.382       | 0.191 → 0.209        | 0.297 → 0.310           |
| Calm / Weightless      | 0.320 → 0.361       | 0.215 → 0.206        | 0.274 → 0.296           |
| Dream / Mysterious     | 0.525 → 0.528       | 0.294 → 0.288        | 0.428 → 0.428           |
| Weightless / Oceanic   | 0.363 → 0.404       | 0.265 → 0.197        | 0.319 → 0.320           |
| Dream / Solitary       | 0.499 → 0.469       | 0.243 → 0.248        | 0.395 → 0.378           |
| Cozy / Majestic        | 0.212 → 0.204       | 0.218 → 0.182        | 0.215 → 0.194           |
| Dream / Weightless     | 0.156 → 0.199       | 0.245 → 0.207        | 0.204 → 0.203           |

Interpretation: the closest baseline pairs were resolved by different means: voicing/mode/grammar changes (Curious/Sunlit, Melancholy/Solitary, Focus/Nostalgic, Cosmic/Oceanic, Meditation/Nocturnal, Energize/Curious, Energize/Playful), scale/key/chroma separation (Melancholy/Rainy, Rainy/Solitary, Calm/Rainy, Dream/Rainy, Cosmic/Weightless), and phrase/breath/rhythm changes (Calm/Cosmic, Cozy/Rainy, Cozy/Nostalgic). A few pairs improve mainly on one signature or hold approximately steady: `Dream / Mysterious` (combined `0.428 → 0.428`), `Weightless / Oceanic` (`0.319 → 0.320`), `Dream / Weightless` (`0.204 → 0.203`), while `Dream / Solitary`, `Cozy / Majestic`, `Calm / Reading` and `Cozy / Energize` are slightly lower on combined distance than baseline but remain well separated (`>= 0.19`). The overall minimum and mean of all 276 pairwise combined distances increased (`0.130 → 0.180`, `0.423 → 0.446`). All 24 full signatures are distinct; the closest current combined pair is Curious/Sunlit at `0.180`.

### Bundle impact

Measured by `npm run build` (`scripts/shell.mjs`): core shell **175,081 gzip bytes** vs baseline **172,555** — delta **+2,526 gzip bytes** (worklet chunk `20,087` raw / `9,246` gzip vs `15,549` / `7,005`; entry `265,704` / `85,272` vs `265,074` / `84,985`; optional world pack `1,974` / limit 30,000). The shell limit (180,000) still holds with 4,919 bytes headroom. The delta is above the composition brief's soft target of about 2,000 bytes because the new engine adds hierarchical phrase/section state, five melodic grammars, seven motif transforms, repetition detection, anticipation, tension arcs and five new streams; the code was compacted (private members shortened, plan extras positional, live helpers inlined) without behaviour change. Agent 6 should note the remaining headroom (4,919 bytes) for integration with the other agents; no budget or config file was edited. **Integration note (2027-01-02):** after all five branches and identity/journey wiring merged, the combined candidate core shell is **172,637 gzip bytes** (worklet 13,363 gzip) once generated `/licenses.txt` was classified as an on-demand optional cache asset; see `docs/Integration-v0.3.0.md` §7A.

## Limitations and follow-ups

- Subjective musical quality, long-session listening fatigue and perceptual distinctness are owner listening QA, not claimed here. The numerical signatures and bounds are regression guards, not listening tests.
- Repetition detection operates at phrase-motif level; later phrases may reuse an earlier motif after the bounded memory window, and ostinato moods intentionally repeat their motif up to three phrases in a row. Pitch-only windows can recur in fast pulsed moods (for example repeated ostinato patterns); exact pitch + rhythm + accent windows do not repeat in the two-hour traces. Full-state repetition is not proven absent beyond the measured conditions (seed 203, density 0.7, 48 kHz/512-frame cadence).
- The tension arc, anticipation and colour-tone choices are deterministic but their musical balance was tuned via numeric signatures; the owner may want to adjust `tone`, `breath`, `arc`, `swing`, `poly` or individual routes/patterns after listening.
- Voice-leading bound is documented as mean `<= 10` and maximum `<= 36` semitones summed across the three chord voices; measured maxima are `31`, usually at anticipation or colour-tone changes.
- The engine takes `density` as the only intensity/time-of-day input; `t` (the Engine's musical clock) provides tempo scaling and long-form time. Hour is not passed to `Score`; time-of-day reaches it through `resolve()`'s smoothed complexity/energy as in v0.2.0.
- No new dependencies, network calls, storage keys, permissions or persisted fields were added; `State`/`Mix` schemas are unchanged and no `src/` file outside the composition ownership set was edited.
