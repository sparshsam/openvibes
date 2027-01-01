# OpenVibes roadmap

**v0.2.0 was officially released on 2027-01-01** (tag `v0.2.0`, https://vibes.kovina.org/) after owner final acceptance. Feature development is **frozen** during stable maintenance; items below are post-0.2.0 proposals that require explicit owner authorization and a lifted freeze before implementation.

1. Compare all 24 arrangements without visuals. Address confusing pairs, fatigue, transition defects and severe accessibility or lifecycle problems before expanding the library. Evaluate more voices and a larger collection toward 48 only after these comparisons.
2. Provisional 0.3.0 work includes measured visual refinement, more world-specific instrumentation and possible Forest, Dunes, Solstice and Stillness scenes. Profile Canvas first.
3. Consider richer gestures with keyboard equivalents and portable standalone definitions for 0.4.0.
4. iOS follow-ups deferred from v0.2.0 (feature freeze; future investigation only): previous/next mood controls through system media controls are unreliable, and tapping the active media player on the iOS lock screen does not reopen OpenVibes. Owner-confirmed working for v0.2.0: background playback and system play/pause. The native iOS contingency in [Native-IOS.md](Native-iOS.md) is deferred and not authorized. For 0.5.0, evaluate native background audio with common DSP fixtures before selecting AVAudioEngine, Oboe, WASAPI, Core Audio or PipeWire adapters.
5. For 0.6.0, investigate community configurations and an editor under explicit provenance rules. Keep imports declarative.
6. A 1.0 decision requires durable migration, device and accessibility evidence, owner approval and a maintenance policy.
