# OpenVibes roadmap

**v0.2.0 was officially released on 2027-01-01** (tag `v0.2.0`, https://vibes.kovina.org/) and remains the released line. **v0.3.0 is an unreleased integration candidate on `integration/v0.3.0` (2027-01-02) awaiting owner acceptance**; `main`, production and the `v0.2.0` tag are untouched until separate explicit owner approval to release.

## v0.3.0 candidate — awaiting owner acceptance

Delivered on the candidate branch and pending owner browser, device and listening acceptance (see [Integration-v0.3.0.md](Integration-v0.3.0.md) §11):

1. **Arrangement comparison and distinctness:** all 24 arrangements audited numerically (276 pairs) and musically refined (long-form composition engine, motif development, tension arcs, cadence and breath, swing/polyrhythm) so the previously confusing pairs are separated. Evaluation of more voices or a larger collection toward 48 remains post-acceptance.
2. **Instrument palette:** 16 catalog color/pad instruments, four basses and ten percussion voices layered into the nine legacy voices; rhythmic moods carry bass and percussion while quiet/restorative moods remain percussion-free; compact stereo reverb; one 360 ms validation shake and design tokens. **Not** included: new visual worlds (Forest, Dunes, Solstice, Stillness remain candidates for a later milestone after Canvas profiling and owner acceptance).
3. **Mood identity and journeys:** grounded identity metadata for all 24 moods, reciprocal related moods, Explore identity search, and five session-only rendered-time journeys.
4. **Design, PWA and playback:** published Kovina Standards v1.3.0 alignment at adoption level L0 — Recorded (`.kovina/experience.json`, level null); safe-area and coarse-pointer bottom navigation; contextual install guidance; explicit update confirmation while playing; preserve owner-confirmed iPhone background playback and system play/pause.

After owner acceptance and separate release approval: merge `integration/v0.3.0` to `main`, tag `v0.3.0`, publish release assets, verify production, and restore/verify branch protection (procedure in Integration-v0.3.0.md §10).

## Post-0.3.0 candidates

1. **Visual refinement and worlds:** measured visual refinement and possible Forest, Dunes, Solstice and Stillness scenes; profile Canvas first and keep the optional world-pack budget.
2. **iOS follow-ups (deferred from v0.2.0; future investigation only):** previous/next mood controls through system media controls are unreliable, and tapping the active media player on the iOS lock screen does not reopen OpenVibes. Owner-confirmed working for v0.2.0 and preserved: background playback and system play/pause. The native iOS contingency in [Native-iOS.md](Native-iOS.md) is deferred and not authorized. Evaluate native background audio with common DSP fixtures before selecting AVAudioEngine, Oboe, WASAPI, Core Audio or PipeWire adapters.
3. **Kovina v1.3.0 acceptance:** complete tier 2–4 verification (browser, physical device, screen reader, battery, real-device owner acceptance) and let the founder grant L1/L2 in `.kovina/experience.json`.
4. **Gestures and portability (0.4.0 candidate):** richer gestures with keyboard equivalents and portable standalone definitions.
5. **Community configurations and editor (0.6.0 candidate):** investigate under explicit provenance rules; keep imports declarative.
6. **1.0 decision:** requires durable migration, device and accessibility evidence, owner approval and a maintenance policy.
