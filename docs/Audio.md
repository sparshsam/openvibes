# Audio generation 2

The worklet renders the same TypeScript Engine used in Node. At 512-frame intervals the score evaluates scalar deadlines against a continuously integrated musical clock. Fixed state holds three harmonic voices, nine rotating articulated voices, a two-note drone, one soft pulse and one generator per environment. Reused attack slots taper the previous output over about 8 ms. Stop releases the node. Pause retains the processor for resume.

## Arrangement grammar

A profile defines tonic, mode, harmonic path, harmonic span, event gap, color, layer and character settings. arrangements.ts defines world, intention, strike family, harmonic bed strength, native BPM, motif, scale-degree voicing and pulse strength. Motif digits select chord voices, dots create rests, every fourth phrase reverses and controlled substitutions and omissions vary delivery. Seeded route skips vary harmony. Voice leading minimizes register movement among bounded inversions. Choices include open fifths, suspended fourths, sevenths and ninths. Deep Sleep intentionally omits melodic strikes. Pitch uses equal temperament with A4 at 440 Hz.

The nine synthesized articulations are glass (inharmonic upper pair), reed (slow third harmonic), felt (rapid overtone damping), pluck (decaying harmonic stack), tines (phase modulation), mallet (short near-fourth partial), choir (beating pairs), bowl (slow inharmonic ring) and bass (low register with octave). Pads combine sine pairs, phase modulation and detune. Low power suppresses detuned partners. The optional downbeat is a decaying swept sinusoid. There are no sampled instruments.

| Mood       | Default world | Strike family | Time base |
| ---------- | ------------- | ------------- | --------- |
| Calm       | Horizon       | reed          | Free      |
| Deep Sleep | Abyss         | Drone only    | Free      |
| Dream      | Aurora        | glass         | Free      |
| Focus      | Horizon       | tines         | 64 BPM    |
| Meditation | Bloom         | bowl          | Free      |
| Cozy       | Ember         | pluck         | 68 BPM    |
| Cosmic     | Cosmos        | choir         | Free      |
| Melancholy | Monsoon       | felt          | Free      |
| Energize   | Bloom         | mallet        | 108 BPM   |
| Reading    | Horizon       | felt          | Free      |
| Nostalgic  | Ember         | tines         | 73 BPM    |
| Hopeful    | Aurora        | felt          | 86 BPM    |
| Curious    | Bloom         | pluck         | 98 BPM    |
| Determined | Cosmos        | bass          | 92 BPM    |
| Weightless | Abyss         | reed          | Free      |
| Rainy      | Monsoon       | tines         | Free      |
| Oceanic    | Tide          | choir         | Free      |
| Nocturnal  | Abyss         | bowl          | Free      |
| Sunlit     | Tide          | pluck         | 114 BPM   |
| Mysterious | Cosmos        | glass         | Free      |
| Majestic   | Aurora        | choir         | 54 BPM    |
| Playful    | Bloom         | mallet        | 122 BPM   |
| Grounded   | Ember         | bass          | Free      |
| Solitary   | Monsoon       | felt          | Free      |

## Nature and output

Gentle rain excites pitched drops, heavy rain combines transients and turbulent noise, ocean adds foam at crests and stream sweeps bubble pitch. Wind mixes gusts and fluting, forest adds chirps, fire uses crackles, thunder uses long rolling bursts and fan combines rotor tones and air. White, pink and brown use flat, multi-band and leaky low-pass approximations.

Smooth enabled gains independently and skip near-silent layers. Normalize by at least the Euclidean gain norm when above unity. Apply warmth filtering, DC subtraction, a 337 ms delay with 0.35 feedback, asymmetric stereo returns, bounded movement, transport, master and timer envelopes. The final tanh has a 0.76 digital ceiling. Nonfinite stereo output is silenced. Hardware loudness remains outside this limit. Start with low device volume.

## Playback lifecycle and platform output

The AudioWorklet renders continuously while its `AudioContext` runs and does not depend on visual frames. On desktop, Android and the owner-tested iPhone build, Web Audio and the worklet keep running when the app is backgrounded or the screen locked; Media Session metadata/commands are registered for system controls. The owner confirmed background audio and system play/pause work on iPhone (2027-01-01) with the Audio Session `playback` category active. If the OS or another app interrupts audio, the player resets with a platform-specific message and waits for explicit Play. WebKit clears Media Session registrations on playback start/restart and reserves two transport slots beside play/pause; the adapter clears seek actions and re-registers handlers so previous/next mood commands work where iOS supports track skipping. The MediaStream-to-`<audio>` bridge was evaluated and rejected as unreliable and unnecessary. See docs/Native-iOS.md for contingency notes.

The sleep timer is enforced twice: the worklet fades and ends playback in rendered time, and `Player` reconciles wall-clock active time (excluding explicit pauses) on visibility return, `pageshow` and Play, ending an expired session instead of resuming it.

## Verification limits

Tests compare one-hour score traces at 48 kHz with 512-frame steps and ten-hour coarse schedules. Short per-mood renders and 40-second all-layer renders at 44.1 and 48 kHz exercise different failure modes. Bounds on drive, adjacent changes, peaks, delay and filter state are regression checks. The compiled worklet harness tests simulated 128-frame blocks. None proves overnight resource stability, realism, musical quality or perceptual differences. Long device sessions remain in [QA](QA.md).
