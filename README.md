<p align="center"><img src="assets/app-icon/icon-source.png" width="96" alt="OpenVibes icon"></p>

# OpenVibes by Kovina

**Mathematically generated sound. Mathematically generated worlds.**

An offline, local-first instrument for ambient music and nature sounds — generated live in your browser with no accounts, samples, streams, telemetry or ads.

[Source code](https://github.com/sparshsam/openvibes) · [Development guide](docs/Development.md) · [Owner checklist](docs/QA.md) · [Release status](docs/Release.md) · [MIT License](LICENSE)

> **Status:** v0.2.0 **development candidate** (Experimental `0.2.0`) — published for review in [pull request #1](https://github.com/sparshsam/openvibes/pull/1), not merged or released. The permanent domain [vibes.kovina.org](https://vibes.kovina.org/) is active and currently serves the unchanged pre-acceptance production build until final owner approval.

<p align="center"><img src="assets/hero/hero-dark.png" alt="OpenVibes Listen view with the Horizon world in dark mode" width="900"></p>

## Gallery

| Dark — Horizon (Calm)                                              | Eight procedural worlds                                          |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| ![Listen view, dark](assets/screenshots/dark/listen-desktop.png)   | ![All eight worlds](assets/screenshots/dark/worlds-montage.png)  |
| **Light — Aurora (Dream area)**                                    | **Mobile — Bloom (Playful)**                                     |
| ![Listen view, light](assets/screenshots/light/listen-desktop.png) | ![Mobile listen view](assets/screenshots/dark/mobile-listen.png) |

More screenshots live in [`assets/screenshots/`](assets/screenshots/).

## Why OpenVibes

- **Sounds different every session.** 24 moods with distinct instruments, harmony, rhythm and texture — from Deep Sleep's sparse bass drones to Energize's bright mallets and Melancholy's quiet felt phrases.
- **Worlds, not wallpaper.** Eight mathematical Canvas 2D worlds (Horizon, Aurora, Cosmos, Tide, Ember, Monsoon, Abyss, Bloom) mapped to moods, each with its own identity.
- **Private by construction.** Everything runs locally in your browser. No accounts, analytics, advertising or remote synthesis. Saved mixes stay on your device.
- **Works offline.** Install as a PWA; the app shell and optional worlds are cached for offline listening.
- **Accessible controls.** Keyboard operable, visible focus, skip link, reduced-motion support, static and audio-only presentation modes.
- **Background playback & system media controls.** Audio continues when the app is backgrounded or the screen is locked (owner-confirmed on iPhone), with Media Session metadata and play/pause/stop/next/previous mood commands on browsers that promote them (desktop, Android, iOS where track skipping is offered). See [docs/Native-iOS.md](docs/Native-iOS.md) for platform notes.

## Features

| Experience   | What you control                                                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Listen**   | Mood, play/pause, volume, dim view, sleep timer with fade, immersive presentation                                                                                                          |
| **Explore**  | Search moods, discover a seeded blend, jump to listening intentions                                                                                                                        |
| **Mixer**    | Six tonal and spatial controls, 14 environmental layers, world, presentation, intention, tempo (Still · Slow · Moderate · Fast · Adaptive · Custom), optional local time-of-day adaptation |
| **My Mixes** | Save, edit, rename, duplicate and delete mixes (up to 100)                                                                                                                                 |
| **Settings** | Appearance, motion, audio quality, playback defaults, backup export/import, erase local data, clear offline cache, install app                                                             |

## Built With

React 19 · TypeScript 7 (strict) · Vite 8 · Web Audio & AudioWorklet · Canvas 2D · Inter (self-hosted) · Lucide

## Version Journey

| Version               | Date       | Highlights                                                                                                                                                                                              |
| --------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0.2.0** (candidate) | 2027-01-01 | 24 arrangements, eight procedural worlds, nine intentions, six tempo modes, seeded discovery, immersive/audio-only modes, v2 backups with v1 migration, versioned offline cache and apply-update action |
| **0.1.0** (baseline)  | 2026-12-30 | Ten modal soundscapes, procedural environments, stereo mixer, local mix library, portable backups, offline PWA shell                                                                                    |

See [CHANGELOG.md](CHANGELOG.md) for details.

## Standards & governance

OpenVibes follows the [Kovina ecosystem standards](https://github.com/sparshsam/kovina/tree/main/standards) (v1.2.0). Compliance status, documented deviations and remediation plans are listed in [CLAUDE.md](CLAUDE.md) (identical to [AGENTS.md](AGENTS.md)). Architecture and contracts are in [`docs/`](docs/) — start with [Architecture](docs/Architecture.md), [Audio](docs/Audio.md), [Data](docs/DATA.md) and [Deployment](docs/Deployment.md).

## License

[MIT](LICENSE) © 2026 Kovina. Third-party license notices are bundled in the app at `/licenses.txt`.
