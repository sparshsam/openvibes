# Mood Identity, Journeys and Arrangement Audit (v0.3.0)

**Status:** v0.3.0 release documentation for the Agent 4 deliverables (released 2027-01-02). The product owner performs all browser, device and listening acceptance; individual rows are not individually signed off.
**Modules:** `src/identity.ts`, `src/journeys.ts`, `src/compare.ts` (all new, pure and Node-testable).
**Tests:** `tests/moods.test.ts`.
**Measurement baseline:** mood/plan data at the coordination baseline commit `3ddfbd8` (parent `75171aa`), Node `v26.3.0`. Comparison numbers are recomputed from live data by `src/compare.ts`; no numbers are hard-coded into runtime code.

## 1. Scope and boundaries

The v0.3.0 identity work is additive. It preserves every frozen contract item: the 24 mood indices, IDs, names, default world/intent/voice, `layers` (14, same order), `controls` (6, same order), `worlds`, `intentions`, `tempos`, `periods`, `displays`, the `Voice` union, saved-mix schema v2, `localStorage` key and backup format. Agent 4's branch adds only `src/identity.ts`, `src/journeys.ts`, `src/compare.ts`, `tests/moods.test.ts` and this document; on other branches, composition (`src/composition.ts`, `src/score.ts`, `src/arrangements.ts`), instruments/DSP (`src/instruments.ts`, `src/dsp-*.ts`, `src/nature.ts`, `src/engine.ts`), UI/PWA and design files changed under their own contracts, and the integrated candidate preserves the frozen items listed above (see `docs/Integration-v0.3.0.md`).

Agent 4 does not duplicate composition or DSP logic:

- **Composition (Agent 2):** `identity.ts` reads the existing frozen fields of `moods` (`voice`, `bed`, `key`, `scale`, `route`, `intervals`, `span`, `gap`, `bpm`, `pattern`, `pulse`, `levels`, `shape`, `world`, `hue`, `intent`) and formats them; `compare.ts` copies those fields into numerical signatures. Neither schedules notes, evaluates `Score.tick`, or owns harmonic/phrase logic. New optional plan fields added by Agent 2 are ignored safely.
- **Instruments/DSP (Agent 3):** no audio node, engine or worklet code is imported by the UI through this module. At integration `identity.ts` imports the pure data selector `paletteAt` from `src/dsp-arrangements.ts` so the rhythm direction text states the live bass and percussion palette (`docs/Audio.md`); audio rendering and safety remain owned by the DSP modules.
- **Long-form evolution:** the identity `arc` field combines a curated listening label with live motif and route facts; long-form phrase/section development, tension arcs and cadence/breath behaviour were delivered by Agent 2 in `src/composition.ts` (`docs/Composition.md`). `identity.ts`, `journeys.ts` and `compare.ts` add no score state, timers or DSP logic. Curated journeys supply multi-mood arcs through rendered-time sequencing in the UI, wired into `src/main.tsx` at integration (`docs/Integration-v0.3.0.md` §7A).
- **Local-first:** no network, storage, new dependencies, environment variables, accounts, telemetry or browser globals. Session-only journey progress is derived by the UI from rendered audio elapsed time and is never persisted.

## 2. Identity model (`src/identity.ts`)

Exports:

| Export                  | Meaning                                                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type TimeAffinity`     | `"morning" \| "afternoon" \| "evening" \| "night" \| "any"`                                                                                                                                                                               |
| `type MusicalDirection` | the eight musical-direction axes below                                                                                                                                                                                                    |
| `type MoodIdentity`     | `id`, `personality`, `tags`, `contexts`, `timeAffinity`, `related`, `direction`                                                                                                                                                           |
| `identities`            | `Record<string, MoodIdentity>` covering exactly the 24 mood IDs in `moods` order                                                                                                                                                          |
| `identityFor(moodId)`   | exact-match lookup; `undefined` for unknown or prototype keys (`__proto__`, `constructor`, `toString`)                                                                                                                                    |
| `searchText(moodId)`    | lowercase, space-separated identity text for Explore search; negative absence clauses (`no bass`, `no percussion`, `no pulse`, `no drone`, `no nature layer`) are omitted so queries match only moods that use them; `""` for unknown IDs |

Field rules enforced by `tests/moods.test.ts`:

- `id` is the existing mood ID (lowercase kebab-case) and matches its `moods` entry; the `identities` key order equals `moods` order; exactly 24 entries, no duplicates.
- `personality`: 3–5 unique single lowercase ASCII words (all moods use 4).
- `tags`: non-empty unique lowercase ASCII phrases (up to 40 characters), 5 per mood, weighted toward discovery keywords not already in the mood name/description.
- `contexts`: non-empty unique lowercase ASCII listening contexts, 2–3 per mood.
- `timeAffinity`: 1–3 unique values from the allowed set; `"any"` is exclusive when present (calm, reading, oceanic, grounded).
- `related`: 0–3 existing mood IDs, never self, unique, reciprocal (every edge is listed at both ends). The graph has 66 directed entries (33 edges) and every mood has at least two related moods. Related moods are linked for discovery and never change the current mix.
- `direction`: exactly the eight axes below, each non-empty lowercase ASCII, 20–260 characters, globally unique per axis across all 24 moods.

### 2.1 Musical direction axes

| Axis       | Brief dimension                                 | Generated from live mood data                                                                                                                                                          | Curated part    |
| ---------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `ensemble` | Instrument ensemble and sound palette           | `voice`, `bed`, drone layer level or "no drone"                                                                                                                                        | none            |
| `harmony`  | Harmonic language and melodic character         | key name, mode name from scale, chord name from intervals, route length and route degrees                                                                                              | none            |
| `rhythm`   | Bass and percussion style                       | pulse strength or "no pulse", live palette bass voice or "no bass", live palette percussion kit/pattern or "no percussion", motif pattern and gap; phrase-less wording when `gap` is 0 | none            |
| `tempo`    | Tempo range and rhythmic density                | `bpm` or "free", harmonic span, phrase gap                                                                                                                                             | none            |
| `dynamics` | Dynamic contour and emotional progression       | six character controls: intensity, complexity, environment, warmth, motion, space                                                                                                      | none            |
| `texture`  | Environmental textures and spatial character    | active nature layers with levels (or "no nature layer"), `space` and pad `bed`                                                                                                         | none            |
| `arc`      | Long-form musical journey and gradual evolution | motif pattern, route length, seeded skips/holds/fourth-bar reversal; phrase-less wording when `gap` is 0                                                                               | short arc label |
| `visual`   | Relationship with the procedural visual world   | world renderer summary; Horizon `hue-rotate` angle, or non-Horizon motion/complexity/warmth tint parameters                                                                            | none            |

Generated text is deterministic and pure, runs at module import, and updates automatically when composition fields or the instrument palette change; the tests check each generated token against the live data. The `arc` label is the only hand-written part of `direction`. `identity.ts` imports `moods` and `layers` from `src/score.ts` and `paletteAt` from `src/dsp-arrangements.ts` (pure palette data); it does not import `compare.ts` or any browser/UI/audio node module.

### 2.2 Grounded audit findings (thin spots)

The mood-family audit (subdued and active families) found these baseline facts; the identity text is constrained to them:

- **Bass and percussion are palette-driven (v0.3.0).** The synthesis now combines the nine legacy articulated voices with 16 color/pad instruments, four bass voices and ten percussion voices (`docs/Audio.md`). Rhythmic moods (`pulse > 0`) carry bass and a percussion kit; quiet and restorative moods carry neither, and Grounded has a quiet sub-bass without percussion. Every `rhythm` string is generated from the live `paletteAt()` selection, so it states the real bass and percussion or "no bass" / "no percussion".
- **`color` only changes the engine for value 3** (cosmic, majestic, weightless, oceanic use a richer pad partner); values 0/1/2 have no engine distinction. Identity text does not claim timbre from color.
- **`hue` is applied only to Horizon** (via CSS `hue-rotate` in `Landscape.tsx`); canvas worlds in `scenes.ts` use fixed palettes tinted by `warmth`. `visual` mentions `hue-rotate` only for Horizon and never claims hue tinting for other worlds.
- **Long-form arc is now composed and rendered.** `docs/Composition.md` documents phrase/section structure and tension arcs in `src/composition.ts`; `dynamics` still states the six control values, and the engine's accents, attacks, echo, reverb and motion shape contour from them.
- **Legacy descriptions use instrument nicknames** ("piano", "strings", "electric keys"). Identity direction uses the real synthesis voice names (felt, pluck, tines) and never implies sampled recordings.
- **Shared worlds and layers** (three Abyss/Sleep-adjacent moods, three Monsoon moods, Ocean/Fireplace/rain shared across moods) mean identity must lean on voice, chord quality, motif, bed level and layer mix; the generated direction exposes exactly those differentiators.
- **Deterministic phrases and motifs** (routes of 3–6 chords, motifs of 1–10 steps) recur through bounded development transforms and seeded variation; the `arc` field combines the curated label with live motif, route and development phrasing.

### 2.3 Validation rules

- All identity, journey and comparison output is ASCII English; no non-ASCII characters.
- Copy contains no health claims (a conservative regex rejects terms such as cure/heal/treat/therapy/medical/diagnosis/insomnia/anxiety/depression/relief/remedy/clinical/disorder/symptom/sleep aid/pain/prescription/dosage/wellness).
- Unknown lookups never throw: `identityFor`, `signatureFor` and `journeyById` return `undefined`; `searchText` returns `""`; `compareArrangements` throws `RangeError("Unknown mood id")` for unknown IDs. Lookups are prototype-safe (`Object.hasOwn` / strict `find`).
- Duplicate IDs are rejected by configuration validation: identities, journeys, segments within a journey, related entries and search texts are all unique.

## 3. Mood identity cards

Each card shows the curated discovery metadata followed by the eight direction axes generated from the live mood data. `World`, `voice` and `intent` are the frozen defaults.

### calm - Calm

**Profile:** Horizon world / reed voice / Relax intent. **Personality:** spacious, steady, gentle, open. **Time affinity:** any. **Related:** reading, oceanic, weightless.

**Tags:** unhurried, ocean air, warm pad, major key, horizon. **Contexts:** unwinding, reading, evening wind-down.

- **Ensemble:** reed lead; pad bed 0.88; no drone
- **Harmony:** d3 major triad; 4-chord route [0,3,5,4]
- **Rhythm:** no pulse, no bass, no percussion; motif 0121, gap 8 s
- **Tempo:** free; span 26 s, gap 8 s
- **Dynamics:** intensity 0.55, complexity 0.45, environment 0.5, warmth 0.6, motion 0.4, space 0.6
- **Texture:** ocean 0.34; space 0.6; bed 0.88
- **Arc:** steady unfolding; 0121 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** horizon lunar ridges and lake reflection with static css drift; hue-rotate 0 deg

### deep-sleep - Deep Sleep

**Profile:** Abyss world / bass voice / Sleep intent. **Personality:** drowsy, low, velvet, still. **Time affinity:** night. **Related:** nocturnal, meditation.

**Tags:** deep rest, brown noise, drone, low bass, night. **Contexts:** sleep, overnight listening.

- **Ensemble:** bass lead; pad bed 0.74; drone 0.45
- **Harmony:** f2 minor open fifths; 4-chord route [0,3,0,5]
- **Rhythm:** no pulse, no bass, no percussion; phrase-less, pattern 0 silent
- **Tempo:** free; span 72 s, gap 0 s
- **Dynamics:** intensity 0.35, complexity 0.12, environment 0.6, warmth 0.94, motion 0.12, space 0.28
- **Texture:** brown noise 0.56; space 0.28; bed 0.74
- **Arc:** slow chord drift; 4-chord route with seeded skips and phrase-less pattern 0
- **Visual:** abyss light shafts, surface glow and suspended flecks; motion 0.12, complexity 0.12, warmth 0.94

### dream - Dream

**Profile:** Aurora world / glass voice / Dream intent. **Personality:** floating, lucent, airy, drifting. **Time affinity:** morning, night. **Related:** mysterious, weightless, hopeful.

**Tags:** floating bells, glass, wind, lydian, aurora. **Contexts:** night listening, creative drift, wind-down.

- **Ensemble:** glass lead; pad bed 0.42; no drone
- **Harmony:** f3 lydian ninth; 4-chord route [0,1,4,5]
- **Rhythm:** no pulse, no bass, no percussion; motif 202.12, gap 5 s
- **Tempo:** free; span 32 s, gap 7 s
- **Dynamics:** intensity 0.5, complexity 0.66, environment 0.45, warmth 0.34, motion 0.56, space 0.94
- **Texture:** wind 0.25; space 0.94; bed 0.42
- **Arc:** floating suspended shimmer; 202.12 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** aurora warped curtains over seeded terrain and stars; motion 0.56, complexity 0.66, warmth 0.34

### focus - Focus

**Profile:** Horizon world / tines voice / Focus intent. **Personality:** steady, measured, clear, uncluttered. **Time affinity:** morning, afternoon. **Related:** reading, determined, nostalgic.

**Tags:** work, concentration, pink noise, dorian, desk. **Contexts:** deep work, study, coding.

- **Ensemble:** tines lead; pad bed 0.44; drone 0.26
- **Harmony:** c3 dorian suspended; 5-chord route [0,0,3,0,4]
- **Rhythm:** no pulse, no bass, no percussion; motif 01.10.1., gap 3 s
- **Tempo:** 64 bpm; span 48 s, gap 2 s
- **Dynamics:** intensity 0.45, complexity 0.35, environment 0.55, warmth 0.54, motion 0.15, space 0.22
- **Texture:** pink noise 0.4; space 0.22; bed 0.44
- **Arc:** steady desk focus; 01.10.1. motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** horizon lunar ridges and lake reflection with static css drift; hue-rotate -28 deg

### meditation - Meditation

**Profile:** Bloom world / bowl voice / Meditate intent. **Personality:** quiet, spacious, centered, sparse. **Time affinity:** morning, evening. **Related:** deep-sleep, nocturnal, grounded.

**Tags:** bells, drone, stream, major, long silence. **Contexts:** meditation, quiet pause, stillness.

- **Ensemble:** bowl lead; pad bed 0.14; drone 0.6
- **Harmony:** a2 major open fifths; 3-chord route [0,4,0]
- **Rhythm:** no pulse, no bass, no percussion; motif 0.2, gap 21 s
- **Tempo:** free; span 58 s, gap 21 s
- **Dynamics:** intensity 0.42, complexity 0.2, environment 0.42, warmth 0.5, motion 0.18, space 0.84
- **Texture:** stream 0.2; space 0.84; bed 0.14
- **Arc:** centered sparse bells; 0.2 motif on 3-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** bloom golden-angle petals with rotating ellipses; motion 0.18, complexity 0.2, warmth 0.5

### cozy - Cozy

**Profile:** Ember world / pluck voice / Relax intent. **Personality:** warm, intimate, hearthside, unhurried. **Time affinity:** afternoon, evening, night. **Related:** nostalgic, grounded.

**Tags:** fireside, rain outside, pluck, metred pulse grid, comfort. **Contexts:** evening at home, reading, tea and rain.

- **Ensemble:** pluck lead; pad bed 0.21; no drone
- **Harmony:** c3 major triad; 4-chord route [0,5,3,4]
- **Rhythm:** no pulse, no bass, no percussion; motif 01.21.0., gap 1.5 s
- **Tempo:** 68 bpm; span 19 s, gap 1.5 s
- **Dynamics:** intensity 0.55, complexity 0.55, environment 0.5, warmth 0.75, motion 0.36, space 0.38
- **Texture:** gentle rain 0.3, fireplace 0.44; space 0.38; bed 0.21
- **Arc:** hearthside loop; 01.21.0. motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** ember rising glows, narrowing convection and warm sparks; motion 0.36, complexity 0.55, warmth 0.75

### cosmic - Cosmic

**Profile:** Cosmos world / choir voice / Dream intent. **Personality:** vast, luminous, orbital, expansive. **Time affinity:** evening, night. **Related:** weightless, majestic, oceanic.

**Tags:** choir, spiral, lydian, deep space, drone. **Contexts:** night sky, stargazing, creative drift.

- **Ensemble:** choir lead; pad bed 0.84; drone 0.44
- **Harmony:** g2 lydian seventh; 5-chord route [0,4,1,5,2]
- **Rhythm:** no pulse, no bass, no percussion; motif 1202, gap 12 s
- **Tempo:** free; span 43 s, gap 12 s
- **Dynamics:** intensity 0.55, complexity 0.72, environment 0.38, warmth 0.42, motion 0.82, space 1
- **Texture:** wind 0.24; space 1; bed 0.84
- **Arc:** slow widening drift; 1202 motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** cosmos spiral arms and central glow in a tilted field; motion 0.82, complexity 0.72, warmth 0.42

### melancholy - Melancholy

**Profile:** Monsoon world / felt voice / Reflect intent. **Personality:** wistful, muted, introspective, falling. **Time affinity:** afternoon, evening. **Related:** solitary, rainy, nostalgic.

**Tags:** gentle rain, felt, minor, descending phrase, monsoon. **Contexts:** reflection, rainy window, journaling.

- **Ensemble:** felt lead; pad bed 0.18; no drone
- **Harmony:** d3 minor seventh; 5-chord route [0,5,2,6,3]
- **Rhythm:** no pulse, no bass, no percussion; motif 210.1020, gap 6 s
- **Tempo:** free; span 18 s, gap 6 s
- **Dynamics:** intensity 0.46, complexity 0.53, environment 0.52, warmth 0.64, motion 0.36, space 0.72
- **Texture:** gentle rain 0.43; space 0.72; bed 0.18
- **Arc:** raining ebb and return; 210.1020 motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** monsoon cloud haze, slanted seeded drops and ripple rings; motion 0.36, complexity 0.53, warmth 0.64

### energize - Energize

**Profile:** Bloom world / mallet voice / Move intent. **Personality:** bright, brisk, upward, lively. **Time affinity:** morning, afternoon. **Related:** playful, sunlit, curious.

**Tags:** rising figures, mallet, forest, 108 bpm, morning energy. **Contexts:** movement, morning start, active listening.

- **Ensemble:** mallet lead; pad bed 0.13; no drone
- **Harmony:** g3 major triad; 6-chord route [0,3,4,5,3,4]
- **Rhythm:** soft pulse 0.8, bass warm, percussion kick/brush/shaker/hat-closed/hat-open pattern 0.2.1.3.0.2.4.1.; motif 0121.202, gap 0.5 s
- **Tempo:** 108 bpm; span 11 s, gap 0.5 s
- **Dynamics:** intensity 0.65, complexity 0.84, environment 0.44, warmth 0.28, motion 0.77, space 0.46
- **Texture:** forest 0.37; space 0.46; bed 0.13
- **Arc:** quick rising lift; 0121.202 motif on 6-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** bloom golden-angle petals with rotating ellipses; motion 0.77, complexity 0.84, warmth 0.28

### reading - Reading

**Profile:** Horizon world / felt voice / Read intent. **Personality:** understated, quiet, bookish, steady. **Time affinity:** any. **Related:** calm, focus, rainy.

**Tags:** fan hush, felt, suspended, low complexity, horizon. **Contexts:** reading, study, quiet background.

- **Ensemble:** felt lead; pad bed 0.54; no drone
- **Harmony:** bb2 major suspended; 4-chord route [0,3,0,5]
- **Rhythm:** no pulse, no bass, no percussion; motif 10.0, gap 15 s
- **Tempo:** free; span 37 s, gap 15 s
- **Dynamics:** intensity 0.44, complexity 0.26, environment 0.43, warmth 0.76, motion 0.22, space 0.35
- **Texture:** fan 0.28; space 0.35; bed 0.54
- **Arc:** quiet steady background; 10.0 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** horizon lunar ridges and lake reflection with static css drift; hue-rotate -55 deg

### nostalgic - Nostalgic

**Profile:** Ember world / tines voice / Reflect intent. **Personality:** remembered, mellow, warm, reflective. **Time affinity:** afternoon, evening. **Related:** focus, cozy, melancholy.

**Tags:** tines, dorian, fireside, 73 bpm, memory. **Contexts:** reflection, photo album, quiet nostalgia.

- **Ensemble:** tines lead; pad bed 0.31; no drone
- **Harmony:** bb2 dorian seventh; 4-chord route [0,6,3,5]
- **Rhythm:** no pulse, no bass, no percussion; motif 20.102.1, gap 1 s
- **Tempo:** 73 bpm; span 14 s, gap 1 s
- **Dynamics:** intensity 0.5, complexity 0.62, environment 0.4, warmth 0.7, motion 0.28, space 0.48
- **Texture:** fireplace 0.21; space 0.48; bed 0.31
- **Arc:** reflective cycle; 20.102.1 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** ember rising glows, narrowing convection and warm sparks; motion 0.28, complexity 0.62, warmth 0.7

### hopeful - Hopeful

**Profile:** Aurora world / felt voice / Create intent. **Personality:** rising, open, brightening, earnest. **Time affinity:** morning, afternoon. **Related:** dream, majestic.

**Tags:** northern light, felt, lydian, 86 bpm, dawn. **Contexts:** creative work, morning, walking.

- **Ensemble:** felt lead; pad bed 0.23; no drone
- **Harmony:** eb3 lydian ninth; 5-chord route [0,4,5,1,3]
- **Rhythm:** soft pulse 0.22, bass warm, percussion shaker/brush pattern 0.1.0.0.0.1.0.0.; motif 0012.121, gap 1 s
- **Tempo:** 86 bpm; span 12 s, gap 1 s
- **Dynamics:** intensity 0.56, complexity 0.6, environment 0.36, warmth 0.44, motion 0.52, space 0.66
- **Texture:** wind 0.2; space 0.66; bed 0.23
- **Arc:** rising open lift; 0012.121 motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** aurora warped curtains over seeded terrain and stars; motion 0.52, complexity 0.6, warmth 0.44

### curious - Curious

**Profile:** Bloom world / pluck voice / Create intent. **Personality:** inquisitive, nimble, playful, offbeat. **Time affinity:** morning, afternoon. **Related:** energize, playful, sunlit.

**Tags:** pluck, mixolydian, 98 bpm, stream, syncopation. **Contexts:** creative play, experimenting, light background.

- **Ensemble:** pluck lead; pad bed 0.05; no drone
- **Harmony:** f3 mixolydian suspended; 4-chord route [0,6,4,3]
- **Rhythm:** soft pulse 0.4, bass pluck, percussion shaker/conga pattern 0.1.0.0.0.1.0.1.; motif 02.1102, gap 0.5 s
- **Tempo:** 98 bpm; span 9 s, gap 0.5 s
- **Dynamics:** intensity 0.54, complexity 0.72, environment 0.36, warmth 0.29, motion 0.61, space 0.29
- **Texture:** stream 0.24; space 0.29; bed 0.05
- **Arc:** lively inquiry; 02.1102 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** bloom golden-angle petals with rotating ellipses; motion 0.61, complexity 0.72, warmth 0.29

### determined - Determined

**Profile:** Cosmos world / bass voice / Focus intent. **Personality:** resolute, grounded, purposeful, steady. **Time affinity:** morning, afternoon. **Related:** focus, grounded.

**Tags:** bass pulse, open fifths, dorian, 92 bpm, momentum. **Contexts:** focused work, exercise, morning.

- **Ensemble:** bass lead; pad bed 0.24; no drone
- **Harmony:** g2 dorian open fifths; 5-chord route [0,3,6,0,4]
- **Rhythm:** soft pulse 0.64, bass evolve, percussion kick/hat-closed/boom pattern 0.1.0.1.0.1.2.1.; motif 0.012010, gap 1 s
- **Tempo:** 92 bpm; span 16 s, gap 1 s
- **Dynamics:** intensity 0.67, complexity 0.44, environment 0.28, warmth 0.44, motion 0.31, space 0.18
- **Texture:** fan 0.21; space 0.18; bed 0.24
- **Arc:** firm steady momentum; 0.012010 motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** cosmos spiral arms and central glow in a tilted field; motion 0.31, complexity 0.44, warmth 0.44

### weightless - Weightless

**Profile:** Abyss world / reed voice / Dream intent. **Personality:** suspended, drifting, open, airy. **Time affinity:** evening, night. **Related:** calm, dream, cosmic.

**Tags:** reed, lydian, ninth, deep water, floating. **Contexts:** floating, night listening, unwinding.

- **Ensemble:** reed lead; pad bed 0.68; no drone
- **Harmony:** b2 lydian ninth; 4-chord route [0,2,1,4]
- **Rhythm:** no pulse, no bass, no percussion; motif 21.201, gap 7 s
- **Tempo:** free; span 39 s, gap 9 s
- **Dynamics:** intensity 0.51, complexity 0.58, environment 0.47, warmth 0.43, motion 0.7, space 0.98
- **Texture:** ocean 0.24; space 0.98; bed 0.68
- **Arc:** slow floating drift; 21.201 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** abyss light shafts, surface glow and suspended flecks; motion 0.7, complexity 0.58, warmth 0.43

### rainy - Rainy

**Profile:** Monsoon world / tines voice / Read intent. **Personality:** overcast, pattering, close, weathered. **Time affinity:** afternoon, evening. **Related:** melancholy, reading, solitary.

**Tags:** heavy rain, thunder, tines, minor, storm window. **Contexts:** rainy day, reading, window watching.

- **Ensemble:** tines lead; pad bed 0.16; no drone
- **Harmony:** e3 minor triad; 4-chord route [0,3,6,2]
- **Rhythm:** no pulse, no bass, no percussion; motif 12.00, gap 4 s
- **Tempo:** free; span 21 s, gap 4 s
- **Dynamics:** intensity 0.5, complexity 0.47, environment 0.51, warmth 0.68, motion 0.31, space 0.54
- **Texture:** heavy rain 0.31, thunder 0.38; space 0.54; bed 0.16
- **Arc:** showering returns; 12.00 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** monsoon cloud haze, slanted seeded drops and ripple rings; motion 0.31, complexity 0.47, warmth 0.68

### oceanic - Oceanic

**Profile:** Tide world / choir voice / Relax intent. **Personality:** tidal, broad, swelling, open. **Time affinity:** any. **Related:** calm, cosmic, majestic.

**Tags:** choir, ocean swell, mixolydian, tide, warm surf. **Contexts:** unwinding, beach walk, afternoon.

- **Ensemble:** choir lead; pad bed 0.58; no drone
- **Harmony:** a2 mixolydian open fifths; 4-chord route [0,6,3,0]
- **Rhythm:** no pulse, no bass, no percussion; motif 10.12, gap 14 s
- **Tempo:** free; span 31 s, gap 11 s
- **Dynamics:** intensity 0.55, complexity 0.5, environment 0.56, warmth 0.53, motion 0.63, space 0.78
- **Texture:** ocean 0.63; space 0.78; bed 0.58
- **Arc:** long tidal swell; 10.12 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** tide wave contours, sun disc and broken reflections; motion 0.63, complexity 0.5, warmth 0.53

### nocturnal - Nocturnal

**Profile:** Abyss world / bowl voice / Sleep intent. **Personality:** dark, suspended, hushed, low-lit. **Time affinity:** night. **Related:** deep-sleep, meditation, mysterious.

**Tags:** bowl, phrygian, brown noise, night, sparse bells. **Contexts:** night listening, sleep wind-down, dark room.

- **Ensemble:** bowl lead; pad bed 0.43; no drone
- **Harmony:** f#2 phrygian suspended; 4-chord route [0,1,0,3]
- **Rhythm:** no pulse, no bass, no percussion; motif 0..1, gap 17 s
- **Tempo:** free; span 62 s, gap 17 s
- **Dynamics:** intensity 0.4, complexity 0.24, environment 0.46, warmth 0.82, motion 0.16, space 0.7
- **Texture:** brown noise 0.39; space 0.7; bed 0.43
- **Arc:** dark sparse surfacing; 0..1 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** abyss light shafts, surface glow and suspended flecks; motion 0.16, complexity 0.24, warmth 0.82

### sunlit - Sunlit

**Profile:** Tide world / pluck voice / Move intent. **Personality:** bright, skipping, sparkling, buoyant. **Time affinity:** morning, afternoon. **Related:** energize, curious, playful.

**Tags:** pluck, mixolydian, 114 bpm, syncopation, sun on water. **Contexts:** morning, movement, sunny walk.

- **Ensemble:** pluck lead; pad bed 0.12; no drone
- **Harmony:** f#3 mixolydian seventh; 4-chord route [0,3,6,4]
- **Rhythm:** soft pulse 0.52, bass pluck, percussion kick/shaker/conga pattern 0.1.2.1.0.1.0.2.; motif 012.2101, gap 1 s
- **Tempo:** 114 bpm; span 8 s, gap 0.5 s
- **Dynamics:** intensity 0.63, complexity 0.71, environment 0.33, warmth 0.34, motion 0.52, space 0.37
- **Texture:** ocean 0.2; space 0.37; bed 0.12
- **Arc:** bright surface sparkle; 012.2101 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** tide wave contours, sun disc and broken reflections; motion 0.52, complexity 0.71, warmth 0.34

### mysterious - Mysterious

**Profile:** Cosmos world / glass voice / Reflect intent. **Personality:** enigmatic, shadowed, glassy, drifting. **Time affinity:** evening, night. **Related:** dream, nocturnal.

**Tags:** glass echoes, phrygian, half step, wind, night sky. **Contexts:** night reflection, stargazing, creative drift.

- **Ensemble:** glass lead; pad bed 0.36; no drone
- **Harmony:** ab2 phrygian suspended; 5-chord route [0,1,5,3,1]
- **Rhythm:** no pulse, no bass, no percussion; motif 1.0102, gap 9 s
- **Tempo:** free; span 24 s, gap 7 s
- **Dynamics:** intensity 0.52, complexity 0.54, environment 0.42, warmth 0.54, motion 0.58, space 0.9
- **Texture:** wind 0.32; space 0.9; bed 0.36
- **Arc:** shadowed open question; 1.0102 motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** cosmos spiral arms and central glow in a tilted field; motion 0.58, complexity 0.54, warmth 0.54

### majestic - Majestic

**Profile:** Aurora world / choir voice / Create intent. **Personality:** ceremonial, arching, grand, patient. **Time affinity:** morning, evening. **Related:** cosmic, hopeful, oceanic.

**Tags:** choir, open fifths, 54 bpm, drone, aurora. **Contexts:** ceremony, creative work, evening.

- **Ensemble:** choir lead; pad bed 0.99; drone 0.28
- **Harmony:** c3 major open fifths; 5-chord route [0,4,3,5,0]
- **Rhythm:** soft pulse 0.35, bass warm, percussion kick/tom-low/gong pattern 0.1.1....2......; motif 0..21..2, gap 2 s
- **Tempo:** 54 bpm; span 23 s, gap 2 s
- **Dynamics:** intensity 0.62, complexity 0.64, environment 0.43, warmth 0.52, motion 0.63, space 0.82
- **Texture:** no nature layer; space 0.82; bed 0.99
- **Arc:** slow ceremonial arch; 0..21..2 motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** aurora warped curtains over seeded terrain and stars; motion 0.63, complexity 0.64, warmth 0.52

### playful - Playful

**Profile:** Bloom world / mallet voice / Move intent. **Personality:** tumbling, bouncy, light, quizzical. **Time affinity:** morning, afternoon. **Related:** energize, sunlit, curious.

**Tags:** mallet, pentatonic, 122 bpm, forest, play. **Contexts:** playful break, movement, family listening.

- **Ensemble:** mallet lead; pad bed 0.06; no drone
- **Harmony:** d3 pentatonic ninth; 4-chord route [0,2,3,1]
- **Rhythm:** soft pulse 0.65, bass pluck, percussion kick/conga/snare/shaker pattern 0.3.1.2.1.3.2.1.; motif 20.120112., gap 0.5 s
- **Tempo:** 122 bpm; span 7 s, gap 0.5 s
- **Dynamics:** intensity 0.61, complexity 0.81, environment 0.34, warmth 0.28, motion 0.65, space 0.24
- **Texture:** forest 0.22; space 0.24; bed 0.06
- **Arc:** bouncy tumbling romp; 20.120112. motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** bloom golden-angle petals with rotating ellipses; motion 0.65, complexity 0.81, warmth 0.28

### grounded - Grounded

**Profile:** Ember world / bass voice / Meditate intent. **Personality:** earthy, settled, warm, low-key. **Time affinity:** any. **Related:** meditation, cozy, determined.

**Tags:** bass harmonics, fireplace, dorian, free time, grounding. **Contexts:** evening reset, quiet home, fireside.

- **Ensemble:** bass lead; pad bed 0.51; no drone
- **Harmony:** f2 dorian triad; 4-chord route [0,4,3,2]
- **Rhythm:** no pulse, bass sub, no percussion; motif 01.1, gap 8 s
- **Tempo:** free; span 34 s, gap 8 s
- **Dynamics:** intensity 0.55, complexity 0.4, environment 0.46, warmth 0.75, motion 0.23, space 0.26
- **Texture:** fireplace 0.4; space 0.26; bed 0.51
- **Arc:** settled low loop; 01.1 motif on 4-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** ember rising glows, narrowing convection and warm sparks; motion 0.23, complexity 0.4, warmth 0.75

### solitary - Solitary

**Profile:** Monsoon world / felt voice / Reflect intent. **Personality:** exposed, spare, resolute, weathered. **Time affinity:** evening, night. **Related:** melancholy, rainy.

**Tags:** sparse felt, minor, storm, thunder, silence. **Contexts:** solitude, storm watching, reflection.

- **Ensemble:** felt lead; pad bed 0.04; no drone
- **Harmony:** b2 minor open fifths; 5-chord route [0,5,3,6,0]
- **Rhythm:** no pulse, no bass, no percussion; motif 2.1..0, gap 6 s
- **Tempo:** free; span 29 s, gap 6 s
- **Dynamics:** intensity 0.52, complexity 0.32, environment 0.38, warmth 0.49, motion 0.27, space 0.74
- **Texture:** gentle rain 0.23, thunder 0.33; space 0.74; bed 0.04
- **Arc:** rest-heavy exposed phrases; 2.1..0 motif on 5-chord route; seeded skips, holds and fourth-bar reversal
- **Visual:** monsoon cloud haze, slanted seeded drops and ripple rings; motion 0.27, complexity 0.32, warmth 0.49

## 4. Subdued-mood audit

The subdued / low-arousal family (`calm`, `deep-sleep`, `dream`, `meditation`, `cozy`, `melancholy`, `reading`, `weightless`, `rainy`, `oceanic`, `nocturnal`, `grounded`, `solitary`) was audited first because it risks sounding like slower/quieter versions of one mood. Measured separation (Section 6) shows every subdued pair has distance > 0.1; the 13 × 12 / 2 = 78 subdued pairs are asserted separately in `tests/moods.test.ts`.

| Mood       | Voice / world   | Mode and chord         | Tempo / motif               | Environment                               | Distinguishing identity                                                                 |
| ---------- | --------------- | ---------------------- | --------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------- |
| calm       | reed / Horizon  | major triad            | free; `0121`, no rests      | ocean 0.34; pad bed 0.88                  | strongest subdued pad, reed lead, full four-note motif and ocean wash; Horizon hue 0    |
| deep-sleep | bass / Abyss    | minor open fifths      | free; phrase-less (`gap` 0) | drone 0.45 + brown noise 0.56             | only phrase-less mood, only bass + dedicated drone, warm 0.94, lowest complexity/motion |
| dream      | glass / Aurora  | lydian ninth           | free; `202.12`, one rest    | wind 0.25; space 0.94                     | glass bells, lydian ninth, Aurora curtains and high spatial depth                       |
| meditation | bowl / Bloom    | major open fifths      | free; `0.2`                 | drone 0.6 + stream 0.2                    | sparsest phrase gap (21 s), strongest drone, bowl bells, Bloom petals                   |
| cozy       | pluck / Ember   | major triad            | 68 bpm; `01.21.0.`          | fireplace 0.44 + gentle rain 0.3          | only metered BPM subdued mood, pluck lead, hearth and rain                              |
| melancholy | felt / Monsoon  | minor seventh          | free; `210.1020`            | gentle rain 0.43 only                     | felt minor seventh, dense descending motif, rain without thunder                        |
| reading    | felt / Horizon  | major suspended        | free; `10.0`                | fan 0.28; pad bed 0.54                    | only Fan layer, suspended chords, understated felt, Horizon hue -55                     |
| weightless | reed / Abyss    | lydian ninth           | free; `21.201`              | ocean 0.24; space 0.98                    | near-widest space, reed lead, Abyss shafts, bed 0.68                                    |
| rainy      | tines / Monsoon | minor triad            | free; `12.00`               | heavy rain 0.31 + thunder 0.38            | only heavy rain + thunder + tines, quick 4 s gap                                        |
| oceanic    | choir / Tide    | mixolydian open fifths | free; `10.12`, no rests     | ocean 0.63 > music 0.62                   | ocean-dominant mix, choir, Tide surf, mixolydian                                        |
| nocturnal  | bowl / Abyss    | phrygian suspended     | free; `0..1`                | brown noise 0.39                          | bowl half-step half-rest motif over brown noise, no drone/stream                        |
| grounded   | bass / Ember    | dorian triad           | free; `01.1`                | fireplace 0.4                             | bass harmonics + dry fireplace, narrow space 0.26, no rain/drone                        |
| solitary   | felt / Monsoon  | minor open fifths      | free; `2.1..0` (half rests) | gentle rain 0.23 + thunder 0.33; bed 0.04 | exposed felt with minimal pad, half-rest motif, thunder, bed 0.04                       |

Key separations in the subdued family:

- **deep-sleep vs nocturnal vs meditation:** bass + drone + phrase-less brown noise vs bowl phrygian suspended sparse motif over brown noise vs bowl major open fifths with drone + stream and the widest 21 s bell gap.
- **calm vs weightless vs oceanic:** Horizon major triad reed with bed 0.88 vs Abyss lydian ninth reed with space 0.98 vs Tide mixolydian open-fifths choir with ocean louder than music.
- **dream vs melancholy vs rainy:** Aurora glass lydian ninth with wind vs Monsoon felt minor seventh with gentle rain only vs Monsoon tines minor triad with heavy rain + thunder.
- **cozy vs grounded vs reading:** metered 68 bpm pluck with fireplace + gentle rain vs free bass with fireplace and narrow space vs free felt suspended with fan hush and Horizon hue shift.
- **melancholy vs solitary:** the tightest static pair (distance 0.179) shares world, voice, intent, mode and gap. They remain distinct through seventh vs open-fifth harmony, motif density (`210.1020` vs half-rest `2.1..0`), environment (gentle rain only vs gentle rain + thunder) and bed strength (0.18 vs 0.04); their identity metadata uses different personality, tags, contexts, arc labels and related sets. Widening the composition-level distance further is Agent 2's contract, not an Agent 4 edit.
- **dream vs weightless:** both lydian ninth and free, separated by glass/Aurora/wind vs reed/Abyss/ocean and bed 0.42 vs 0.68.

Active-family close pairs (energize/playful, curious/sunlit, focus/nostalgic, cosmic/majestic, hopeful/majestic, determined/grounded) are listed with measured distances and identity distinctions in Section 6.

## 5. Curated journeys (`src/journeys.ts`)

Five session-only journeys cover all 24 moods, start on five different intents and satisfy the contract bounds (3–6 segments, integer 1–180 minutes each, no repeated mood within a journey, 20–120 minutes total):

| ID              | Name          | Minutes | Segments (minutes)                                                                 | Arc                                                                                                                                                       |
| --------------- | ------------- | ------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `first-light`   | First Light   | 36      | sunlit 10 → energize 9 → curious 8 → playful 9                                     | Tide pluck opens into three Bloom pluck/mallet segments; keys 54, 55, 53, 50; tempos 114, 108, 98, 122 bpm; all share a 0.5 s gap and short spans 8–11 s. |
| `night-descent` | Night Descent | 86      | cozy 12 → reading 12 → calm 12 → oceanic 14 → nocturnal 18 → deep-sleep 18         | Ember → Horizon → Tide → Abyss; keys 48, 46, 50, 45, 42, 41; spans widen 19 → 72 s; voices pluck, felt, reed, choir, bowl, bass.                          |
| `rain-to-ember` | Rain to Ember | 54      | rainy 10 → melancholy 12 → solitary 12 → nostalgic 10 → grounded 10                | Three free-meter minor Monsoon moods thin through felt and tines into fireplace Ember; keys descend 52 → 41; free time until nostalgic's 73 bpm.          |
| `steady-hours`  | Steady Hours  | 49      | focus 15 → reading 12 → determined 12 → hopeful 10                                 | Horizon/Horizon → Cosmos → Aurora; tines, felt, bass, felt; 64 bpm, free, 92 bpm, 86 bpm; pulse rises 0 → 0.64 then lightens to 0.22.                     |
| `wide-sky`      | Wide Sky      | 74      | mysterious 12 → cosmic 14 → majestic 12 → dream 12 → weightless 12 → meditation 12 | Cosmos → Aurora → Abyss → Bloom; glass, choir, choir, glass, reed, bowl; only majestic is metered (54 bpm); phrase gaps widen to 21 s.                    |

Exports: `journeys`, `journeyById(id)`, `journeyDuration(j)`, `journeyTimeline(j)` and the additive helper `journeyPosition(j, elapsedMinutes)`.

- `journeyDuration(j)` is the exact sum of segment minutes.
- `journeyTimeline(j)` returns `{ mood, startMinute, endMinute, moodIndex }[]` where minutes are contiguous half-open intervals `[startMinute, endMinute)`, the first starts at 0 and the last ends at the total; `moodIndex` is the index into `moods`.
- `journeyPosition(j, elapsedMinutes)` is pure and deterministic. It accepts rendered audio elapsed minutes (including fractional minutes), clamps to `[0, total]`, maps negative or non-finite input to the start, advances to the next segment at the exact boundary (`elapsed === endMinute`), reports `segmentProgress`, overall `progress`, `remainingMinutes`, `mood`, `moodIndex`, `startMinute`, `endMinute`, `index` and `finished` (true at and beyond the total). It never reads a clock, randomness, storage or DOM.
- **Rendered-time rule:** Agent 5's UI advances journeys only from `Player` rendered-audio observations (for example elapsed seconds / 60), never wall-clock time while paused. Pausing leaves `elapsedMinutes` unchanged, so the position cannot advance; resuming continues from rendered time. Starting a journey loads the first mood without autoplay (the owner presses Play); the journey is not persisted and leaving it leaves the current mix unchanged.

## 6. Arrangement comparison audit (`src/compare.ts`)

`src/compare.ts` computes an objective numerical signature for every mood from the existing mood/plan data and a weighted distance between every pair. It is test/documentation tooling and is not imported by the audio engine or worklet.

### 6.1 Signature and distance method

`signatures` copies each mood's `voice`, `world`, `intent`, `key`, `scale` (mode), `intervals` (chords), route length, `span`, `gap`, `bpm`, `pulse`, `pattern` and pattern density, `bed`, 14 `levels`, 6 `shape` values, `hue` and `color`. Arrays are copied so tests cannot mutate mood data. `signatureFor(id)` is prototype-safe; `compareArrangements(a, b)` returns `{ a, b, distance, axes }`; `compareSignatures(a, b)` compares signature objects; `signatureDistance(a, b)` returns the distance; `compareAll()` returns all 276 unordered pairs sorted ascending by distance (ties by ID) deterministically. Unknown IDs throw `RangeError("Unknown mood id")`.

Each axis is normalised to `[0, 1]`, then combined as a weighted mean (total weight 7.7):

| Axis       | Weight | Normalised components                                                                                                                                                                                                                                                                      |
| ---------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `voice`    | 1.2    | 0 if the same lead voice, 1 otherwise                                                                                                                                                                                                                                                      |
| `harmony`  | 1.5    | 0.35 mode Jaccard distance over 12 pitch-class bits + 0.30 chord Jaccard over interval bits + 0.20 circular key distance / 6 semitones + 0.15 route-length difference / 4                                                                                                                  |
| `rhythm`   | 1.6    | 0.15 relative BPM difference (1 when free vs metered) + 0.15 pulse difference + 0.20 motif step-profile mismatch (padded with rests) + 0.10 pattern-density difference + 0.08 pattern-length difference / 8 + 0.07 digit-mix L1 / 2 + 0.13 gap difference / 21 + 0.12 span difference / 72 |
| `dynamics` | 0.9    | RMS difference across the six shape controls                                                                                                                                                                                                                                               |
| `texture`  | 1.3    | 0.75 × min(1, L1 distance of 14 layer levels / 2) + 0.25 × bed difference                                                                                                                                                                                                                  |
| `visual`   | 0.7    | 0.5 world mismatch + 0.35 circular hue distance / 180 + 0.15 color mismatch                                                                                                                                                                                                                |
| `context`  | 0.5    | 0 if the same default intent, 1 otherwise                                                                                                                                                                                                                                                  |

All axes and the final distance are clamped or bounded to `[0, 1]`. The distance is symmetric, diagonal is 0, and no audio rendering or note scheduling is involved. This is a static-arrangement similarity metric, not a perceptual or listening test.

### 6.2 Measured results (integrated v0.3.0 candidate data, Node 26.3.0)

- **276 pairs.** Minimum **0.197** (`energize / playful`), median **0.556**, mean **0.538**, maximum **0.738** (`deep-sleep / playful`). The baseline Agent 4 measurement before composition integration was min 0.179 (`melancholy / solitary`), median 0.552, mean 0.535, max 0.740 (`deep-sleep / energize`); composition's non-frozen mode/key/route/voicing refinements widened the tightest pairs while keeping all 276 distinct.
- Every pair has **at least 3 axes ≥ 0.15** and a maximum single-axis score ≥ 0.34 on the live data.
- Test thresholds (robust to reasonable composition updates by Agent 2): all distinct signatures; every pair distance > 0.1; every pair separated on at least 2 axes by ≥ 0.1 with a strongest axis ≥ 0.2; mean > 0.35; median > 0.4; every subdued pair > 0.1; every documented confusing pair > 0.1 with distinct identity cards on all eight axes.
- Closest pairs outside the documented set: `calm / oceanic` 0.342, `nostalgic / rainy` 0.354, `energize / sunlit` 0.359, `cozy / sunlit` 0.367, `melancholy / hopeful` 0.373.

### 6.3 Documented confusing pairs

Each pair below is checked by `tests/moods.test.ts`: numerical distance > 0.1, at least two separating axes ≥ 0.1, different identity text on every direction axis, different `searchText`, personality, tags and contexts, and coverage in this document. Distances and axis scores are from the baseline measurement; `compareArrangements(a, b)` returns the current live vector.

| Pair                    | Distance | Strong axes (≥ 0.15)                                       | Identity distinction                                                                                                        |
| ----------------------- | -------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| melancholy / solitary   | 0.226    | harmony, texture, rhythm                                   | minor seventh + dense felt motif + gentle rain only vs minor open fifths + half-rest motif + thunder and bed 0.04           |
| energize / playful      | 0.197    | harmony, visual, rhythm                                    | major triad mallet at 108 bpm pulse 0.8 vs pentatonic ninth at 122 bpm pulse 0.65; rising figures vs tumbling groups        |
| curious / sunlit        | 0.260    | context, visual, harmony, rhythm, texture                  | Bloom suspended pluck 98 bpm with stream vs Tide seventh pluck 114 bpm with ocean; Create vs Move                           |
| calm / weightless       | 0.293    | context, visual, harmony, rhythm, dynamics                 | Horizon major triad reed bed 0.88 vs Abyss lydian ninth reed space 0.98; tide wash vs deep-water drift                      |
| dream / mysterious      | 0.291    | context, harmony, visual, rhythm                           | Aurora glass lydian ninth vs Cosmos glass phrygian suspended; span 32 vs 24; open sky vs half-step shadow                   |
| focus / nostalgic       | 0.336    | context, visual, texture, harmony, rhythm, dynamics        | Horizon tines dorian suspended 64 bpm with pink noise and drone vs Ember tines dorian seventh 73 bpm with fireplace         |
| dream / weightless      | 0.361    | voice, visual, texture, rhythm, harmony                    | glass Aurora with wind vs reed Abyss with ocean; same lydian ninth family, different voice, world and bed                   |
| determined / grounded   | 0.397    | context, visual, rhythm, texture, harmony, dynamics        | bass at 92 bpm pulse 0.64 dorian open fifths with fan and Cosmos vs free bass pulse 0 dorian triad with fireplace and Ember |
| deep-sleep / nocturnal  | 0.388    | voice, texture, rhythm, harmony, visual, dynamics          | phrase-less bass, drone and brown noise vs sparse bowl phrygian suspended motif over brown noise                            |
| cosmic / oceanic        | 0.379    | context, visual, texture, harmony, rhythm, dynamics        | Cosmos choir lydian seventh with drone and wind, bed 0.84 vs Tide choir mixolydian open fifths, ocean 0.63                  |
| hopeful / majestic      | 0.397    | voice, texture, harmony, rhythm, visual                    | felt lydian ninth at 86 bpm with wind vs choir major open fifths at 54 bpm with drone; shared Create intent                 |
| cosmic / majestic       | 0.402    | context, visual, rhythm, harmony, texture                  | free lydian seventh Cosmos choir with wind vs 54 bpm major open fifths Aurora choir with drone, pulse 0.35 and bed 0.99     |
| meditation / nocturnal  | 0.405    | context, visual, texture, harmony, rhythm                  | Bloom major open fifths bowl with drone and stream, gap 21 vs Abyss phrygian suspended bowl over brown noise, gap 17        |
| reading / solitary      | 0.420    | context, visual, texture, harmony, rhythm, dynamics        | Horizon felt major suspended with fan, bed 0.54 vs Monsoon felt minor open fifths with gentle rain and thunder, bed 0.04    |
| nostalgic / cozy        | 0.418    | voice, context, harmony, texture, rhythm, visual           | tines dorian seventh at 73 bpm vs pluck major triad at 68 bpm; shared Ember fireplace, cozy adds gentle rain                |
| cozy / grounded         | 0.485    | voice, context, rhythm, harmony, texture, visual           | 68 bpm pluck major triad with fireplace and gentle rain vs free bass dorian triad with fireplace only                       |
| melancholy / rainy      | 0.452    | voice, context, texture, rhythm, harmony, visual           | felt minor seventh with gentle rain only vs tines minor triad with heavy rain and thunder; Reflect vs Read                  |
| rainy / solitary        | 0.424    | voice, context, harmony, texture, rhythm, visual           | tines triad with heavy rain and thunder, Read vs felt open fifths with gentle rain and thunder, Reflect; bed 0.16 vs 0.04   |
| focus / reading         | 0.454    | voice, context, rhythm, texture, harmony                   | metered tines at 64 bpm with pink noise and drone vs free felt suspended with fan hush; shared Horizon                      |
| dream / melancholy      | 0.525    | voice, context, visual, harmony, texture, rhythm, dynamics | glass lydian ninth with wind in Aurora vs felt minor seventh with gentle rain in Monsoon                                    |
| deep-sleep / meditation | 0.572    | voice, context, visual, texture, harmony, rhythm, dynamics | phrase-less bass with drone and brown noise vs sparse bowl bells with drone and stream in Bloom                             |
| calm / meditation       | 0.577    | voice, context, visual, texture, harmony, rhythm, dynamics | reed major triad in Horizon with ocean vs bowl major open fifths in Bloom with drone and stream, gap 8 vs 21                |

**Resolution status.** All 22 pairs have distinct identity cards on every direction axis, distinct discovery metadata and reciprocal related edges, and distinct rendered direction strings grounded in live mood and palette data. After composition integration the closest pair is `energize / playful` (0.197) and `melancholy / solitary` widened to 0.226; composition's own distinctness suite (`docs/Composition.md`) resolves the previously confusing pairs on combined data and trace signatures, while identity separates every pair at the metadata/discovery layer. `compare.ts` itself is unchanged and remains independent of the audio engine.

## 7. UI integration contract (Agent 5 / Agent 6)

Integrated on `integration/v0.3.0`: `src/main.tsx` statically imports these modules for Explore search, personality lines, related moods, the journey list and Listen journey progress (wired by Agent 6 at integration; the contract below records the implemented behaviour):

```ts
import { identityFor, searchText } from "./identity";
import { journeys, journeyDuration, journeyPosition } from "./journeys";
import { elapsedDelta } from "./experience";
```

- **Explore search:** combine existing name/description/world/voice matching with `searchText(moodId)` (lowercase; includes personality, tags, contexts, time affinity and direction text). `identityFor(id).tags` / `personality` / `contexts` may be rendered as chips or filter facets. Unknown IDs return `undefined`/`""`; no case folding is built in (UI may lowercase query input).
- **Related moods:** `identityFor(id).related` lists 0–3 reciprocal existing mood IDs. Map IDs to `moods` indices for selection; selecting a related mood follows the existing mood-change path. No new persisted field is needed.
- **Journeys:** render `journeys` as a session-only list (name, description, total minutes from `journeyDuration`, segments). Start loads the first segment's mood using factory defaults for that mood (or the user's saved-mix choice — UI decision) without autoplay; the owner starts playback explicitly. Stop returns control and leaves the current mix unchanged. Leaving a journey does not persist progress.
- **Progress and auto-advance:** feed rendered audio elapsed minutes from `Player` observations (for example `summary.time` / 60 or rendered seconds / 60) into `journeyPosition(journey, elapsedMinutes)`. Use `mood` / `moodIndex` at segment boundaries to change mood (at `elapsed === endMinute` the position already points at the next segment), `progress` for overall progress, `segmentProgress` for the current segment, `remainingMinutes`, and `finished` for the graceful end state. Pauses do not change rendered elapsed time, so segments never advance while paused; wall-clock `Date` is neither needed nor permitted.
- **Accessibility and modes:** all new controls keep accessible names, keyboard operation, 44 px targets, reduced-motion safety, audio-only/static modes and existing hints. No new timers run when idle; journey updates piggyback on existing player observations.
- **Persistence/PWA:** no `State`/`Mix` changes, no new `localStorage` keys, no service-worker or headers changes. The modules are pure, offline-cacheable core assets. If bundle headroom is tight at integration, Agent 5/6 may dynamically import the journeys view helpers; `identity.ts` is needed for Explore search and related moods. `compare.ts` is test/docs tooling and should not be imported by the UI.
- **Bundle note:** measured on the branch with esbuild minification (imports external): `identity.ts` ≈ 3.4 KB gzip, `journeys.ts` ≈ 1.3 KB gzip when wired; `compare.ts` is not bundled. No new dependencies. At integration both modules were wired statically; `/licenses.txt` was moved to on-demand optional caching so the core shell remains within its 180,000 gzip budget (v0.3.0 release core 172,629 bytes; see `docs/Integration-v0.3.0.md` §7A).

## 8. Verification and reproduction

Run in the Agent 4 worktree:

```sh
npm test
npm run check
npm audit
```

`tests/moods.test.ts` covers:

- frozen mood IDs/names/default world/intent/voice, layers, controls, worlds and v2 saved-mix round-trip (all 24 mixes in `saved`); identity/journey/comparison helpers do not mutate mood data;
- identity coverage, unknown/prototype lookup safety, field schema, lowercase/ASCII copy, health-claim rejection, reciprocal related graph, uniqueness of personality/tags/contexts/direction per axis and `searchText`, and grounding of every generated direction token in live mood data;
- journey IDs, names, descriptions, segment bounds, integer minutes, no repeated moods, 20–120 minute totals, coverage of all 24 moods, distinct start intents, contiguous timeline, `moodIndex` mapping and lookups;
- deterministic `journeyPosition` at start, every segment boundary (including just-before), mid-segment fractions, end, beyond-end, negative/NaN/infinite input, monotonic sweeps and rendered-seconds boundary example (`599/60` stays, `600/60` advances);
- signature completeness/immutability/uniqueness, axis weights, symmetry, diagonal, unknown-ID `RangeError`, 276 sorted deterministic pairs, distinctness thresholds, subdued-pair threshold and overlapping axis separation;
- every documented confusing pair: distance, separating axes, all eight direction axes distinct, discovery metadata distinct, and presence in this document; every journey ID/name and axis name present in this document;
- pure-module source checks: no `Math.random`, `Date`, storage, DOM/window/navigator/fetch/React/AudioContext/timers/performance, only relative `.ts` imports, and direct Node import of all three modules.

Limits: this is automated, non-browser evidence. No subjective listening, visual, device or browser acceptance is claimed; those remain owner QA rows in `docs/QA.md`, `docs/QA-iOS-Playback.md` and the v0.3.0 candidate checklist.

## 9. Dependencies, limitations and contract change requests

- **Dependencies:** none added. Uses the frozen composition/arrangement data contract from `docs/Contracts-v0.3.0.md` (Agent 2) and the live palette from `src/dsp-arrangements.ts` (Agent 3), without duplicating their logic. UI wiring was completed by Agent 6 at integration; Agent 6 owns integration and release.
- **Non-frozen data:** generated direction fields follow live `score.ts` data; curated arc labels and discovery metadata should be reviewed during integration if composition changes substantially. Comparison numbers will change when composition data changes; tests assert structural thresholds rather than fixed decimals.
- **No compositional long-form changes in this module:** `arc` labels and journeys describe intended progression; multi-hour phrase/chapter development in the score is Agent 2's deliverable under the shared contract (delivered in `src/composition.ts`, see `docs/Composition.md`). Agent 4 adds no score timers, DSP, persistence or new mood IDs.
- **Not perceptual:** the arrangement signature is a static-data metric; it does not emulate timbre rendering, random seeds or listener perception. Subjective distinction of subdued moods (Deep Sleep, Dream, Calm, Meditation, Melancholy, Cozy and others) and journey pacing requires the owner's listening QA.
- **Contract change requests:** none. All required exports match `docs/Contracts-v0.3.0.md` §4; the extra `journeyPosition` and `compare.ts` exports are additive and optional.
