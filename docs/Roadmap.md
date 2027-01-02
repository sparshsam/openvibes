# OpenVibes roadmap

**v0.3.0 was officially released on 2027-01-02** (tag `v0.3.0`, https://vibes.kovina.org/) after the owner accepted the integrated candidate and authorized the release. **v0.2.0 was officially released on 2027-01-01** (tag `v0.2.0`) and remains immutable history. Feature development is **frozen** under stable maintenance; items below are post-0.3.0 proposals that require explicit owner authorization and a lifted freeze before implementation.

## Delivered in v0.3.0

1. **Arrangement comparison and distinctness:** all 24 arrangements audited numerically (276 pairs) and musically refined (long-form composition engine, motif development, tension arcs, cadence and breath, swing/polyrhythm) so the previously confusing pairs are separated. Evaluation of more voices or a larger collection toward 48 remains post-0.3.0.
2. **Instrument palette:** 16 catalog color/pad instruments, four basses and ten percussion voices layered into the nine legacy voices; rhythmic moods carry bass and percussion while quiet/restorative moods remain percussion-free; compact stereo reverb; raised integration gain staging so bass and percussion remain measurably effective. **Not** included: new visual worlds (Forest, Dunes, Solstice, Stillness remain candidates after Canvas profiling and owner authorization).
3. **Mood identity and journeys:** grounded identity metadata for all 24 moods, reciprocal related moods, Explore identity search, and five session-only rendered-time journeys.
4. **Design, PWA and playback:** published Kovina Standards v1.3.0 alignment at adoption level L0 — Recorded (`.kovina/experience.json`, level null); safe-area and coarse-pointer bottom navigation; contextual install guidance; explicit update confirmation while playing; owner-confirmed iPhone background playback and system play/pause path preserved.

## Post-0.3.0 candidates

1. **Visual refinement and worlds:** measured visual refinement and possible Forest, Dunes, Solstice and Stillness scenes; profile Canvas first and keep the optional world-pack budget.
2. **iOS follow-ups (deferred from v0.2.0; future investigation only):** previous/next mood controls through system media controls are unreliable, and tapping the active media player on the iOS lock screen does not reopen OpenVibes. Owner-confirmed working and preserved: background playback and system play/pause. The native iOS contingency in [Native-iOS.md](Native-iOS.md) is deferred and not authorized. Evaluate native background audio with common DSP fixtures before selecting AVAudioEngine, Oboe, WASAPI, Core Audio or PipeWire adapters.
3. **Kovina v1.3.0 experience acceptance:** complete tier 2–4 verification (browser, physical device, screen reader, battery, real-device owner acceptance) and let the founder grant L1/L2 in `.kovina/experience.json`. Release approval in v0.3.0 did not raise the level.
4. **Gestures and portability (future minor candidate):** richer gestures with keyboard equivalents and portable standalone definitions.
5. **Community configurations and editor (later candidate):** investigate under explicit provenance rules; keep imports declarative.
6. **1.0 decision:** requires durable migration, device and accessibility evidence, owner approval and a maintenance policy.
