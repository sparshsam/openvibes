# Audio generation 3

The worklet renders the same TypeScript Engine used in Node. At 512-frame intervals the score evaluates scalar deadlines against a continuously integrated musical clock. Fixed state holds three harmonic voices, nine rotating articulated voices, a two-note drone, one soft pulse, two pad voices, two bass voices, eight percussion voices and one generator per environment. Reused attack slots taper the previous output over about 8 ms. Stop releases the node. Pause retains the processor for resume. No sampled instruments, prerecorded audio or remote synthesis are used anywhere.

`src/instruments.ts` owns the nine frozen voices (`Voice` union unchanged): `strike(voice, p, t, brightness)` is pure, deterministic and finite, starts at exactly zero, stays bounded below 3, and returns zero for non-finite inputs. Each voice has distinct partial ratios, envelope and brightness response (glass: inharmonic beating bell pair; reed: warm odd-harmonic reed organ with slow vibrato; felt: soft piano with sub-octave body; pluck: bright decaying string stack; tines: phase-modulated electric piano; mallet: 1:4:10 wooden bar; choir: detuned formant pad; bowl: slow beating singing bowl; bass: warm bass with sub and octave). Upper-partial damping uses powers of the one base envelope exponential per call. `voiceTail(voice)` reports the audible tail cutoff seconds.

## Expanded procedural instrument catalog

`src/dsp-instruments.ts` adds a table-driven, allocation-free catalog of **16 new instruments across 8 families**. `instrument(id, p, t, brightness, cap)` renders additive partials (ratio, amplitude, decay power, brightness sensitivity), optional FM, tremolo, vibrato, deterministic hash attack/breath noise, and a sustain floor for held sounds. One `Math.exp` drives the base decay; faster partials use powers of it. `cap` (default 16, engine passes `0.42 * rate / frequency`) skips partials above the band limit so high notes stay alias-free. `instrumentTail(id)` reports the slot tail (16 s for sustained instruments, decay-based for struck ones). `instrumentFamilies` (the 16 instrument IDs are its keys) is metadata for selection tools and tests; UI bundles should not import DSP modules just for names.

| Family | Instruments             | Identity                                                                 |
| ------ | ----------------------- | ------------------------------------------------------------------------ |
| piano  | `grand`, `electric`     | stretched partials + hammer noise; FM tine electric piano with tremolo   |
| mallet | `marimba`, `vibraphone` | wooden 1:3.98:9.8 bar modes; metallic 1:4:9.9 modes with 5.2 Hz tremolo  |
| bell   | `tubular`, `celesta`    | long inharmonic 1.002/2.76/5.4 ring; soft bell with 1:2:4 partials       |
| pluck  | `nylon`, `harp`         | guitar-like body subharmonic + bright pluck stack; long mellow harp      |
| pad    | `warm-pad`, `glass-pad` | slow-attack detuned warm pad; shimmering glass partials                  |
| bowed  | `cello`, `strings`      | formant bowed string with vibrato and bow noise; detuned string ensemble |
| organ  | `drawbar`, `pipe`       | half-foot drawbars with key-click; breathy flute pipe                    |
| synth  | `analog`, `fm`          | detuned band-limited saw stack with filter-like decay; FM bell synth     |

## Bass and percussion

`src/dsp-bass.ts` provides four band-limited additive bass voices: `warm` (rounded harmonics with gentle tanh warmth), `sub` (near-pure fundamental, weak second harmonic, slow attack), `pluck` (six decaying harmonics with a short 3-partial pick click) and `evolve` (detuned, time-varying upper-harmonic filter LFO for an evolving electronic bass). `bass(id, p, t, brightness, cap)` starts at zero, is bounded below 3, and `bassTail(id)` gives its tail.

`src/dsp-percussion.ts` provides ten procedural percussion voices across all eight families: `kick`; `snare`; brushed `brush`; `hat-closed` and `hat-open` (scaled metallic partial cluster + high-passed noise); `shaker`; `tom-low`; hand `conga`; atmospheric `gong` and `boom`. Noise is deterministic integer-hash sample-and-hold, coloured by adjacent-sample low-pass, band-pass and high-pass combinations; pitch-swept sines are analytic; sine partial sets are scaled below `0.45 * rate`; velocity scales linearly and is clamped at 1.5; every voice returns zero before onset, after its lifetime (`Max 5.9 s`) and at zero velocity. `percussion(id, t, velocity, seed, rate)` is pure and bounded.

`src/dsp-effects.ts` contains allocation-free DSP primitives: `softClip`, `Biquad` (RBJ low-pass, high-pass, band-pass), `Chorus` (modulated delay line) and `Reverb` (two damped comb delays summed into decorrelated stereo returns). The Engine uses `Reverb` for the spatial tail; `Biquad`, `Chorus` and `softClip` remain available and are covered by tests, but are tree-shaken from the worklet.

## Palette and mood-appropriate instrumentation

`src/dsp-arrangements.ts` selects voices for the 24 frozen moods by mood index (`paletteAt(i)`, `paletteFor(id)`). It changes no arrangement field, mood ID, `Voice` value or persisted data. New instrumentation lives inside the Music layer (index 0) so the 14-layer contract is unchanged.

- `color`: a struck catalog instrument added to the articulated note on every third melodic event (same rotating slot, band-limited cap). It gives each mood a second identifiable timbre without adding polyphony.
- `pad`: a sustained catalog instrument following two chord tones (`notes[0]` and `notes[2]`) with gentle frequency glide; it starts when the mood starts and glides across chord changes without clicks.
- `bass` and `perc`: present only where the mood already requests rhythmic motion (`pulse > 0` and `bpm > 0`), plus a quiet chord-change sub bass for Grounded. Bass roots are `notes[0] - 12`; percussion runs on an eighth-note grid whose pattern digits index the kit and dots are rests (same grammar as motifs).
- Quiet and restorative moods (Calm, Deep Sleep, Dream, Meditation, Melancholy, Reading, Weightless, Rainy, Oceanic, Nocturnal, Mysterious, Solitary, Grounded) have no percussion. Every other non-rhythmic mood has no bass or percussion. Bass and percussion are therefore optional, mood-appropriate additions, never universal.

| Mood       | Color      | Pad       | Bass / percussion                               |
| ---------- | ---------- | --------- | ----------------------------------------------- |
| Calm       | harp       | pipe      | —                                               |
| Deep Sleep | celesta    | glass-pad | —                                               |
| Dream      | vibraphone | glass-pad | —                                               |
| Focus      | marimba    | analog    | —                                               |
| Meditation | celesta    | strings   | —                                               |
| Cozy       | nylon      | warm-pad  | —                                               |
| Cosmic     | tubular    | glass-pad | —                                               |
| Melancholy | nylon      | cello     | —                                               |
| Energize   | marimba    | warm-pad  | warm; kick, brush, shaker, hat-closed, hat-open |
| Reading    | grand      | warm-pad  | —                                               |
| Nostalgic  | vibraphone | warm-pad  | —                                               |
| Hopeful    | celesta    | warm-pad  | warm; shaker, brush                             |
| Curious    | harp       | glass-pad | pluck; shaker, conga                            |
| Determined | fm         | analog    | evolve; kick, hat-closed, boom                  |
| Weightless | harp       | pipe      | —                                               |
| Rainy      | electric   | glass-pad | —                                               |
| Oceanic    | harp       | glass-pad | —                                               |
| Nocturnal  | tubular    | glass-pad | —                                               |
| Sunlit     | harp       | glass-pad | pluck; kick, shaker, conga                      |
| Mysterious | fm         | glass-pad | —                                               |
| Majestic   | tubular    | drawbar   | warm; kick, tom-low, gong                       |
| Playful    | marimba    | warm-pad  | pluck; kick, conga, snare, shaker               |
| Grounded   | grand      | warm-pad  | sub (chord changes only)                        |
| Solitary   | grand      | cello     | —                                               |

### Optional additive plan fields (coordination contract)

Engine reads optional additive fields from a mood object if a composition plan supplies them; existing fields keep their exact meaning and `Voice` stays the nine-value union:

```ts
instrument?: InstrumentId; // replaces the legacy strike timbre for melody events
accent?: InstrumentId | false; // secondary struck color; false disables the palette color
pad?: InstrumentId | false; // sustained pad; false disables the palette pad
bass?: BassId | false; // bass accompaniment; false disables the palette bass
percussion?: { kit: PercussionId[]; pattern: string } | false;
```

If a field is absent the palette default applies; `false` disables that layer; an explicit value overrides it. Fields are read when the engine enters a mood, so they do not require new persisted data or schema changes. Composition and mood-identity agents can reference the catalog names and palettes in documentation without importing DSP code into the UI bundle.

## Nature and output

Gentle rain excites pitched drops, heavy rain combines transients and turbulent noise, ocean adds foam at crests and stream sweeps bubble pitch. Wind mixes gusts and fluting, forest adds chirps, fire uses crackles, thunder uses long rolling bursts and fan combines rotor tones and air. White, pink and brown use flat, multi-band and leaky low-pass approximations. Their contract, layer indices and spectral ordering are unchanged.

Engine gain staging remains bounded: smooth enabled gains independently and skip near-silent layers; normalize by at least the Euclidean gain norm when above unity. New layer gains are deliberately small: color `0.22 * (0.6 + 0.4 * energy)` inside the existing strike envelope, pad `bed * 0.075 * (0.55 + 0.45 * energy) * (0.55 + 0.45 * complexity)` per voice, bass `0.09` (sub) or `0.18` (others) scaled by energy, and percussion `0.5 * (0.5 + 0.5 * pulse)` scaled by pulse-independent energy and complexity (integration adjustment 2027-01-02: the original `0.05`/`0.095` bass and `0.09 * pulse` double-pulse-scaled percussion fell below the −20 dB effective-change threshold on soft rhythmic moods; independent mix measurements now show bass −10.9 to −21.4 dB and percussion −9.9 to −23.7 dB on the seven rhythmic moods, default peaks ≤ 0.23 and extreme-mix peaks ≤ 0.49). They feed the existing harmony normalization, so no new normalization branch or clipping risk is introduced.

The master chain applies the warmth low-pass filter, DC subtraction, the 337 ms delay with 0.35 feedback and asymmetric stereo returns, a stereo feedback reverb fed with `dry + 0.25 * space * echo` and returned at `0.22 * space`, bounded stereo movement, transport, master and timer envelopes, and the final `0.76 * tanh(...)` soft-saturation ceiling. Non-finite stereo output is silenced. Hardware loudness remains outside this limit; start with low device volume. Measured render levels at default volume 0.32 across all 24 factory moods over 4 s at 24 kHz: peak max **0.156**, RMS **0.0088–0.0537**, |DC| max **0.00003**, maximum adjacent step **0.053**. With all layers at 1, volume 1, energy/presence 1 and extreme shape values at 44.1/48 kHz: measured peak ≤ 0.41, adjacent step ≤ 0.15 and |DC| < 0.002 (test bound).

### Mixer mapping (unchanged)

Intensity = output level; Complexity = phrase density, harmonic weight, pad/percussion weight; Environment = balances environmental layers only; Warmth = low-pass brightness; Motion = drift, stereo panning and modulation; Space = echo plus reverb return; Energy = strike strength/velocity, pad/bass/percussion weight and Adaptive tempo; Presence = articulated phrase weight (inert on phrase-less Deep Sleep); Time influence = daylight effects; worlds contribute depth/warmth offsets via `resolve()`. Music-only mixes remain independent of Environment and Deep Sleep remains independent of Presence.

## Playback lifecycle and platform output

The AudioWorklet renders continuously while its `AudioContext` runs and does not depend on visual frames. On desktop, Android and the owner-tested iPhone build, Web Audio and the worklet keep running when the app is backgrounded or the screen locked; Media Session metadata/commands are registered for system controls. The owner confirmed background audio and system play/pause work on iPhone (2027-01-01) with the Audio Session `playback` category active. If the OS or another app interrupts audio, the player resets with a platform-specific message and waits for explicit Play. WebKit clears Media Session registrations on playback start/restart and reserves two transport slots beside play/pause; the adapter clears seek actions and re-registers handlers so previous/next mood commands work where iOS supports track skipping. The MediaStream-to-`<audio>` bridge was evaluated and rejected as unreliable and unnecessary. See docs/Native-iOS.md for contingency notes. Worklet message protocol, pause ramp, timer end, dispose and first-block silence are unchanged and verified by the built-worker harness.

The sleep timer is enforced twice: the worklet fades and ends playback in rendered time, and `Player` reconciles wall-clock active time (excluding explicit pauses) on visibility return, `pageshow` and Play, ending an expired session instead of resuming it.

## Polyphony, performance and verification

Polyphony is fixed and bounded: 9 articulated slots, 2 pad voices, 2 bass voices and 8 percussion slots, plus 3 harmonic voices, 2 drone voices and the optional pulse. Older slots stop being computed at their instrument/voice tail (`instrumentTail`, `voiceTail`, `bassTail`, percussion lifetime) and new events reuse slots in round-robin order with the existing 8 ms taper. No new RNG streams are drawn from `random`/`derive`; percussion and attack noise use deterministic integer hashes, so existing `audio.score`, `instrument/<id>`, `nature/<layerName>` and visual streams keep their draw order (covered by the domains test).

Measured on the development host (Node 26.3.0, WSL Linux): full 14-layer extreme mix at 48 kHz renders at **~9.4x real time**; music-only 48 kHz at **~12.5x real time**. The performance test asserts a full-layer render stays above 1x real time on the test host. The 10-minute stability test (44.1 kHz and 48 kHz, all nine voices cycling through extreme controls with Music, Drone and a rotating environment layer enabled at level 1, volume 1, extreme shape/energy/presence values, tempo ramp, eco, 10 one-minute segments) takes about **60 s on an idle host** (1–2.5 minutes under concurrent load; the full gate takes 3–4 minutes locally); it checks peak ≤ 0.76, adjacent step < 0.23, |DC| < 0.002, drive < 1.6, bounded polyphony, and finite delay/reverb/filter/field state.

Aliasing: additive partials are band-limited by `cap` (engine cap `0.42 * rate / frequency`), percussion partial clusters scale below `0.45 * rate`, and FM modulation indices are small and decaying. The DSP test renders every catalog instrument, legacy voice and bass at the top melody note (MIDI 88, 1318 Hz) at 44.1 and 48 kHz, windowing after the 0.4 s attack transient, and asserts energy above 0.45 * sampleRate is below 0.2% of total (measured worst case 0.09% for the breathy `pipe` noise bed; tonal voices are below −60 dB). Stochastic noise is broadband by design and is not a tonal alias product.

Gain staging, DC and click bounds are exercised at low rates (16–24 kHz) in audio tests, at 44.1/48 kHz in the extreme-mix and transition tests (mood, seed, tempo, layer, pause and eco changes all satisfy the same step/DC bounds), and in the 10-minute sustained renders. Existing mixer thresholds (every control changes audio by more than −20 dB relative difference; layer audibility; inert contexts), milestone regressions and the built worklet lifecycle remain green.

`tests/dsp.test.ts` covers catalog completeness/families/bounds/determinism, band-limiting `cap`, pairwise timbre distinctness (normalized spectral/attack/decay/modulation features; minimum pairwise distance measured **0.47** for the nine legacy voices, **0.36** for the 16 catalog instruments, **0.60** for the ten percussion voices, and well above the 0.3 threshold for the four basses), brightness responsiveness, alias-free high-frequency energy, effects primitives, palette coverage and quiet-mood silence-of-rhythm, optional override fields, extreme mixes, transitions and sustained rendering. `tests/audio.test.ts` extends rate-safety coverage to 16–44.1 kHz; `tests/domains.test.ts` verifies that the expanded palette consumes no existing deterministic RNG streams.

## Verification limits

Tests compare one-hour score traces at 48 kHz with 512-frame steps and ten-hour coarse schedules. Short per-mood renders, 10-minute multi-rate sustained renders and 40-second all-layer renders exercise different failure modes. Bounds on drive, adjacent changes, peaks, delay/filter/reverb state and DC are regression checks. The compiled worklet harness tests simulated 128-frame blocks. None proves overnight resource stability, realism, musical quality or perceptual differences; subjective listening, browser behaviour and physical-device checks remain owner QA tasks in [QA](QA.md) and [QA-iOS-Playback.md](QA-iOS-Playback.md). The v0.3.0 branch adds **+4,195 gzip bytes** to the core shell (176,750 of 180,000; worklet 11,200 vs 7,005 baseline); this is within the repository ceiling on its own, but other v0.3.0 branches also add bundle weight, so integration budget coordination is required by Agent 6. **Integration note (2027-01-02):** combined candidate core shell is **172,637 gzip bytes** (worklet 13,363 gzip) after `/licenses.txt` moved to on-demand optional caching; palette/percussion/bass and reverb are included in the merged candidate and documented in `docs/Integration-v0.3.0.md` §7A.
