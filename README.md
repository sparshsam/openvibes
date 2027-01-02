<p align="center"><img src="assets/app-icon/icon-source.png" width="80" alt="OpenVibes"></p>

<h1 align="center" style="font-size: 2.75rem; font-weight: 700; letter-spacing: -0.02em; margin: 0.5rem 0 0.25rem;">
  OpenVibes
</h1>

<p align="center" style="font-size: 1.2rem; color: #666; margin: 0 0 0.5rem;">
  Mathematically generated sound. Mathematically generated worlds.
</p>

<p align="center" style="font-size: 0.95rem; color: #888;">
  An offline, local-first procedural audiovisual instrument — no accounts, samples, streams, telemetry or ads.
</p>

<br>

<p align="center">
  <img src="assets/hero/hero-dark.png" alt="OpenVibes Listen view with the Horizon world in dark mode" width="880" style="border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.15);">
</p>

<p align="center" style="font-size: 0.95rem; color: #888; margin: 0.75rem 0 1.5rem;">
  Built for the browser &amp; PWA · Background playback on iPhone · 100% On-Device Synthesis · Open Source
</p>

<br>

<p align="center">
  <strong style="font-size: 1.15rem;">⭐ Listen to OpenVibes</strong>
</p>

<p align="center">
  <a href="https://vibes.kovina.org/"><img alt="Open OpenVibes" src="https://img.shields.io/badge/Open%20OpenVibes-0b7a4b?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  &nbsp;
  <a href="https://github.com/sparshsam/openvibes/releases/latest"><img alt="Latest Release" src="https://img.shields.io/badge/Latest%20Release-1a1b26?style=for-the-badge&logo=github&logoColor=white"></a>
  &nbsp;
  <a href="https://github.com/sparshsam/openvibes"><img alt="Source Code" src="https://img.shields.io/badge/Source%20Code-ffffff?style=for-the-badge&logo=github&logoColor=black"></a>
</p>

<p align="center">
  <a href="https://github.com/sparshsam/openvibes/actions/workflows/ci.yml"><img alt="Verify CI" src="https://img.shields.io/github/actions/workflow/status/sparshsam/openvibes/ci.yml?branch=main&style=for-the-badge&label=Verify"></a>
  &nbsp;
  <a href="https://github.com/sparshsam/openvibes/releases/latest"><img alt="Release version" src="https://img.shields.io/github/v/release/sparshsam/openvibes?style=for-the-badge&label=Release"></a>
  &nbsp;
  <a href="LICENSE"><img alt="GPL-3.0-only License" src="https://img.shields.io/badge/License-GPLv3-b6f6dc?style=for-the-badge"></a>
  &nbsp;
  <a href="#progressive-web-app"><img alt="PWA Offline Ready" src="https://img.shields.io/badge/PWA-Offline%20Ready-0b7a4b?style=for-the-badge"></a>
</p>

---

## Gallery

| Dark — Horizon (Calm)                                              | Eight procedural worlds                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| ![Listen view, dark](assets/hero/hero-dark.png)                    | ![All eight worlds](assets/screenshots/dark/worlds-montage.png)          |
| **Light — Listen**                                                 | **Mobile — Bloom (Playful)**                                             |
| ![Listen view, light](assets/screenshots/light/listen-desktop.png) | ![Mobile listen view](assets/screenshots/dark/mobile-listen.png)         |
| **Mixer**                                                          | **Immersive world**                                                      |
| ![Mixer controls](assets/screenshots/dark/mixer-desktop.png)       | ![Immersive presentation](assets/screenshots/dark/immersive-desktop.png) |

More screenshots — Explore, My Mixes, Settings, every world, audio-only mode and tablet layouts — live in [`assets/screenshots/`](assets/screenshots/).

---

## Why OpenVibes

|                                         |                                                                                                                                                          |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Never the same session twice**        | 24 moods with distinct instruments, harmony, rhythm and texture — each rendered live by your device, never from recordings.                              |
| **Worlds, not wallpaper**               | Eight mathematical Canvas 2D environments (Horizon, Aurora, Cosmos, Tide, Ember, Monsoon, Abyss, Bloom) with their own visual identity and mood pairing. |
| **Private by construction**             | Every note and pixel is generated locally. No accounts, analytics, advertising, remote synthesis or third-party requests.                                |
| **Works offline**                       | Installable PWA with a cached shell, on-demand procedural worlds and on-demand legal notices. Saved mixes stay in your browser.                          |
| **Made for resting and long listening** | Sleep timer with fade, immersive and audio-only presentation, reduced-motion support, system media controls and iPhone background playback.              |

---

## Features

|                                                                                                                                                                                                                         |                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Listen** — Mood, play/pause, volume, dim view, sleep timer with fade, immersive fullscreen presentation, journey progress and audio-only mode.                                                                        | **Explore** — Search 24 moods by mood, intention, world, instrument or feeling (identity tags); related moods; curated journeys; discover seeded blends. |
| **Mixer** — Six character controls (Intensity, Complexity, Environment, Warmth, Motion, Space), 14 sound layers, palette summary (color, pad, bass, percussion), world, presentation, intention, tempo and time of day. | **My Mixes** — Save, edit, rename, duplicate and delete up to 100 mixes; export and import backups; migrate v1 libraries on read.                        |
| **Journeys** — Five curated listening arcs (First Light, Night Descent, Rain to Ember, Steady Hours, Wide Sky) that advance moods in rendered audio time; pause-safe, session-only and never saved.                     | **Mood identity** — personality, discovery tags, listening contexts, time affinity, related moods and grounded musical direction for every mood.         |
| **Tempo & rhythm** — Still, Slow, Moderate, Fast, Adaptive and Custom (BPM for pulse-based moods, evolution speed for free arrangements).                                                                               | **Time of day** — Optional local clock or manual Overnight, Dawn, Morning, Afternoon, Evening and Late night modes. No geolocation.                      |
| **System media (where supported)** — Metadata (mood, OpenVibes, world, artwork), play/pause/stop and next/previous mood commands via the Media Session API.                                                             | **Offline & PWA** — Installable standalone app, versioned cache, explicit “Apply update and reload”, manual cache clearing in Settings.                  |
| **Accessibility** — Keyboard operable, skip link, visible focus, reduced-motion and static modes, increased-contrast palettes, assertive error announcements, 44 px targets and safe-area-aware bottom navigation.      | **Backup & portability** — Export/import JSON backups; local-only v2 schema with v1 migration; no cloud or account required.                             |

### Procedural audio engine

OpenVibes synthesises stereo audio in an `AudioWorklet` from a pure TypeScript DSP engine — no samples, recordings or remote models.

- **24 arrangements** built on nine legacy articulated voices (glass, reed, felt, pluck, tines, mallet, choir, bowl and bass), 16 color/pad instruments (pianos, mallets, bells, plucked strings, pads, bowed strings, organs and synths), four bass voices and ten procedural percussion voices, plus detuned harmonic beds, a two-note drone, soft pulses and 14 environmental layers (rain, ocean, stream, wind, forest, fireplace, thunder, fan, white/pink/brown noise and more). Rhythmic moods carry a low-level bass and percussion kit; quiet and restorative moods stay percussion-free.
- **Long-form musical grammar** — five melodic grammars (flow, develop, ostinato, leap, drift), motif development transforms with repetition detection, phrase and section structure, aperiodic tension arcs, harmonic anticipation, cadence holds, phrase-end breath rests, swing, polyrhythmic subdivisions and controlled humanisation, driven by six independent deterministic audio streams. Deterministic seeded variations and seeded blend discovery remain.
- **Mixer mapping** — Intensity scales level; Complexity shapes phrase density, harmonics and pad/percussion weight; Warmth filters brightness; Motion deepens drift and stereo movement; Space adds echo and reverb; Environment balances enabled rain, ocean and noise layers. Instrument presence weights articulated phrases; Energy shapes density, movement, strike strength, pad/bass/percussion weight and Adaptive tempo; Time influence scales daylight effects. Every control is numerically verified by automated tests.
- **Safe output** — bounded polyphony, DC removal, compact stereo reverb, soft limiting and a 0.76 digital ceiling; start with device volume low and take listening breaks.

### Procedural visual worlds

Eight Canvas 2D scenes generated from seeded mathematics: **Horizon** (lunar ridges and reflected scanlines), **Aurora** (northern curtains), **Cosmos** (distant nebulae), **Tide** (sea and sun), **Ember** (warm glow), **Monsoon** (falling rain), **Abyss** (deep beams) and **Bloom** (drifting petals). The seven non-Horizon scenes load on demand as an optional cached pack; Horizon ships in the core shell. Rendering pauses while the app is hidden, in Static mode, under reduced motion, in Audio-only mode or Low power.

---

## Progressive Web App

OpenVibes is a fully installable PWA at **[vibes.kovina.org](https://vibes.kovina.org/)**.

- **Install:** on desktop Chrome/Edge use the address-bar install icon or Settings → **Install App**; on Android Chrome use the install prompt or menu → _Add to Home screen_; on iPhone/iPad Safari use Share → _Add to Home Screen_ (or Settings → **Install App** when offered). Guidance is contextual in Settings and hidden once installed; there is no first-visit pop-up.
- **Offline:** the service worker caches the application shell on first successful load; optional worlds are cached on demand when first used (the keep-scenes retention action prewarms the world pack), and the legal notices (`/licenses.txt`) are cached on demand when first opened. Updates wait until you choose **Apply update and reload** (or close all OpenVibes tabs), protecting active listening; applying while playing or in a dialog asks for confirmation. Cache names include the app version and activate-time cleanup removes old caches.
- **Storage:** preferences, saved mixes and offline files are local to the browser origin. Use Settings to export a backup before clearing site data or changing devices. **Erase local data** removes preferences and mixes; **Clear offline cache** removes cached files.

---

## Background playback & platform compatibility

| Platform                         | Background / lock-screen audio                                                                            | System media controls                                                                                                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop Chrome / Edge            | Browser background-tab audio (subject to browser policy)                                                  | Play, pause, stop, previous/next mood, metadata                                                                                                                                 |
| Android Chrome                   | Background playback                                                                                       | Play, pause, stop, previous/next mood, metadata                                                                                                                                 |
| iPhone / iPad Safari (iOS 16.4+) | **Owner-confirmed working:** playback continues when Safari is backgrounded or the screen is locked       | **Play/pause works** via lock screen and Control Centre; metadata appears. Previous/next mood does not work reliably; tapping the active media player does not reopen OpenVibes |
| Installed PWA                    | Shares the same manifest, offline shell and playback adapter; browser-engine behaviour varies by platform | Same as host browser                                                                                                                                                            |

The Audio Session API (`playback` category) is declared while playing, and Media Session metadata/handlers are re-applied when playback starts/restarts and on visibility return. Sleep-timer expiry reconciles against wall-clock active time so an expired session never silently resumes after suspension.

### Known limitations (v0.3.0 candidate; v0.2.0 accepted iOS limitations unchanged)

- **v0.3.0 is an unreleased candidate awaiting owner acceptance.** Browser, physical-device, safe-area, screen-reader and subjective listening acceptance remain owner QA; the Kovina v1.3.0 experience criteria are recorded `unavailable` until performed at the required tiers (adoption level L0 — Recorded, level null).
- **iOS previous/next mood controls** through system media controls do not work reliably (accepted for v0.2.0; investigation deferred — see [docs/Native-iOS.md](docs/Native-iOS.md) and [docs/QA-iOS-Playback.md](docs/QA-iOS-Playback.md)).
- **Tapping the active media player on the iOS lock screen does not reopen OpenVibes** (accepted for v0.2.0; documented for future investigation).
- The new catalog instruments and bass/percussion voices are layered into the existing nine legacy voices; the compact two-comb reverb is intentionally small to respect bundle budgets.
- Firefox does not implement the Media Session API, so system media controls are limited there; playback still works in-tab.
- Installing the iOS home-screen app does not change underlying WebKit behaviour; physical-device behaviour should be verified per platform.
- No accounts, cloud sync or cross-device sample identity; generated audio is deterministic per seed but can vary with clock, edits and device.
- Background playback depends on browser/OS policy and audio interruptions; OpenVibes never auto-resumes audible playback after an interruption.
- Single-language interface (English); no localization yet.

---

## Privacy & local-first

- **No accounts, telemetry, analytics, advertising or remote music/graphics services.** Every request stays same-origin.
- **Audio, visuals and time adaptation are computed locally** by your browser; no microphone, camera, location or sensor permission is requested.
- **Data stays on your device:** preferences and saved mixes live in `localStorage` key `openvibes`; offline files live in versioned service-worker caches. Journeys are session-only and add no storage keys. Exported backups are unencrypted files you control.
- **Security:** strict Content-Security-Policy, `no-referrer`, denied permissions policy, `nosniff`, immutable hashed assets and no-cache shell/worker headers. Report vulnerabilities privately via [SECURITY.md](SECURITY.md); details of trust boundaries and data handling are in [docs/DATA.md](docs/DATA.md).

---

## Built With

React 19 · TypeScript 7 (strict) · Vite 8 · Web Audio API & AudioWorklet · Canvas 2D · Inter (self-hosted) · Lucide · Vercel (static hosting)

No runtime backend, database, API keys or environment variables. Build and verification use Node.js 24 and npm 11.

---

## Design & standards

- **Design system** — [docs/Design.md](docs/Design.md) records the experience direction, the eight Kovina design disciplines (Form, Motion, Material, Touch, Sound, Presence, Access, Performance), the design tokens in [src/tokens.css](src/tokens.css) and [src/style.css](src/style.css), measured contrast and automated checks.
- **Navigation** — five destinations with icons and labels: centred top navigation on wide windows and a safe-area-aware fixed bottom navigation on phones and coarse-pointer tablets, with 44 px targets, visible focus, reduced-motion support and increased-contrast palettes. The platform-aware approach references OpenCalc (main `58a4b1b`, v0.1.2; OpenCalc has no bottom tab bar); OpenVibes adapts those capabilities to its own five-destination navigation.
- **Standards basis** — published **Kovina Standards v1.3.0** (released 2027-01-02, superseding v1.2.0) are applied. OpenVibes records adoption level **L0 — Recorded** in [`.kovina/experience.json`](.kovina/experience.json) and [docs/Design.md](docs/Design.md): `installed-pwa`, standards version 1.3.0, level null pending founder inspection, all `EXP-A1`–`EXP-A22` criteria marked `unavailable` with procedures, recorded exceptions and the prohibited-pattern review. L1 (Accepted) and L2 (Exemplary) are not claimed.

---

## Documentation

| Document                                                                                                     | Purpose                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| [Design](docs/Design.md)                                                                                     | Experience direction, design disciplines, tokens, accessibility checks, published v1.3.0 alignment and application record |
| [Architecture](docs/Architecture.md)                                                                         | System boundaries, playback adapter, session, persistence, journeys and integration                                       |
| [Audio](docs/Audio.md)                                                                                       | Composition grammar, instrument catalog, bass, percussion, reverb, nature layers and playback lifecycle                   |
| [Composition](docs/Composition.md) · [Moods](docs/Moods.md)                                                  | Long-form generative composition engine; mood identity, journeys and arrangement audit                                    |
| [Integration v0.3.0](docs/Integration-v0.3.0.md) · [Contracts v0.3.0](docs/Contracts-v0.3.0.md)              | Integration record, coordinator/agent briefs and interface contracts                                                      |
| [Environment Architecture](docs/Environment-Architecture.md)                                                 | Mix state, stable identity, migration, timing/adaptation and determinism                                                  |
| [Procedural Visuals](docs/Procedural-Visuals.md)                                                             | Canvas environments and rendering constraints                                                                             |
| [DATA](docs/DATA.md)                                                                                         | Local storage schema, export/import, retention, deletion and offline cache                                                |
| [Development](docs/Development.md)                                                                           | Local setup, verification commands and testing previews                                                                   |
| [Deployment](docs/Deployment.md)                                                                             | GitHub/Vercel integration, domain, rollback and release workflow                                                          |
| [Release](docs/Release.md)                                                                                   | Release record, acceptance, gates and known limitations                                                                   |
| [QA](docs/QA.md) · [QA Evidence](docs/QA-Evidence.md) · [iPhone Playback Checklist](docs/QA-iOS-Playback.md) | Owner acceptance cases, automated evidence and iOS physical checklist                                                     |
| [Roadmap](docs/Roadmap.md) · [Vision](docs/Vision.md) · [Research](docs/Research.md)                         | Product direction, future plans and research notes                                                                        |
| [Native iOS contingency](docs/Native-iOS.md)                                                                 | Platform research and contingency architecture (not required for v0.2.0)                                                  |
| [CHANGELOG](CHANGELOG.md)                                                                                    | Release history and changes                                                                                               |
| [AGENTS](AGENTS.md) · [CLAUDE](CLAUDE.md)                                                                    | Engineering handover, standards compliance and agent instructions                                                         |

---

## Development & contributing

Requirements: **Node.js 24** and **npm 11** (no environment variables required; see [.env.example](.env.example)).

```sh
npm ci
npm run dev -- --host 127.0.0.1 --strictPort   # http://127.0.0.1:5173/
npm run check                                   # format, lint, 111 tests, strict TS, build, worklet & SW verification
node --experimental-strip-types scripts/audit-v0.3.0.ts  # non-browser musical/DSP audit of all 24 moods
npm audit
npm run preview -- --host 127.0.0.1 --strictPort # production build at http://127.0.0.1:4173/
```

`scripts/build.sh`, `scripts/test.sh` and `scripts/lint.sh` wrap the same checks (`--help` supported). `scripts/generate-icons.js` regenerates every icon from the inline vector mark.

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Branch from `main` (or from `integration/v0.3.0` for v0.3.0 candidate work) using `{type}/{description}` (`feat/`, `fix/`, `docs/`, `chore/`), run `npm run check`, and open a pull request using the template. Keep changes local-first: no accounts, telemetry, remote synthesis or unnecessary dependencies. v0.2.0 is the latest official release; **v0.3.0 is an integration candidate awaiting owner acceptance** and not released, so candidate work stays on its integration branch until separate owner approval.

- **Issues:** https://github.com/sparshsam/openvibes/issues (bug report and feature request templates)
- **Releases:** https://github.com/sparshsam/openvibes/releases
- **Security:** [SECURITY.md](SECURITY.md) — private vulnerability reporting
- **Support:** [SUPPORT.md](SUPPORT.md)

---

## Version Journey

| Release                            | Date     | Milestone                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **v0.3.0** (candidate, unreleased) | Jan 2027 | **Awaiting owner acceptance** — long-form composition engine, expanded instrument/bass/percussion palette and reverb, mood identity layer, five curated journeys, design tokens and safe-area/navigation refinements, PWA/playback hardening, Kovina v1.3.0 L0 record; not tagged or deployed to production                                                              |
| **v0.2.0**                         | Jan 2027 | **First official release** — 24 arrangements, eight procedural worlds, nine intentions, six tempo modes, 14 layers, seeded discovery, immersive/audio-only modes, v2 backups with v1 migration, playback adapter with Media Session/Audio Session integration, owner-confirmed iPhone background playback and system play/pause, PWA offline shell and apply-update flow |
| v0.1.0                             | Dec 2026 | Initial implementation baseline — seeded modal synthesis, environmental layers, local mix library, offline shell (not separately released)                                                                                                                                                                                                                               |

[Full changelog →](CHANGELOG.md)

**v0.3.0 is an integration candidate awaiting owner acceptance** on `integration/v0.3.0` — not released, not tagged and not deployed to production. Production remains the v0.2.0 release line until the owner approves a separate release.

---

## License

This project is licensed under the [GNU General Public License v3.0 only](https://www.gnu.org/licenses/gpl-3.0.html) (GPL-3.0-only). See [LICENSE](LICENSE), [NOTICE](NOTICE), and [TRADEMARKS.md](TRADEMARKS.md).

Copyright © 2026–2027 Sparsh Sam.

Kovina, the Kovina wordmark, application icons, and official visual identities are trademarks and brand assets of Sparsh Sam, All Rights Reserved, and are not licensed under GPL-3.0-only. See [TRADEMARKS.md](TRADEMARKS.md).

Third-party notices are served at `/licenses.txt` (generated by `scripts/licenses.mjs`, cached on demand for offline use).

<p align="center">
  <a href="https://vibes.kovina.org/"><img alt="Open OpenVibes" src="https://img.shields.io/badge/Open%20OpenVibes-0b7a4b?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  &nbsp;
  <a href="https://github.com/sparshsam/openvibes/releases/latest"><img alt="Latest Release" src="https://img.shields.io/badge/Latest%20Release-1a1b26?style=for-the-badge&logo=github&logoColor=white"></a>
</p>

---

<p align="center">
  <strong>Part of the Kovina Open Collection</strong><br>
  <em>Personal software. Forged to last.</em><br>
  <a href="https://github.com/sparshsam/openreader">OpenReader</a> · <a href="https://github.com/sparshsam/opensnap">OpenSnap</a> · <a href="https://github.com/sparshsam/opencalc">OpenCalc</a> · <a href="https://github.com/sparshsam/OpenConvert">OpenConvert</a> · <a href="https://github.com/sparshsam/opentime">OpenTime</a> · <a href="https://github.com/sparshsam/openresume">OpenResume</a><br>
  <a href="https://github.com/sparshsam/opendoodle">OpenDoodle</a> · <a href="https://github.com/sparshsam/openpalette">OpenPalette</a> · <a href="https://github.com/sparshsam/OpenTone">OpenTone</a> · <a href="https://github.com/sparshsam/openvibes">OpenVibes</a> · <a href="https://github.com/sparshsam/openjournal">OpenJournal</a> · <a href="https://github.com/sparshsam/openledger">OpenLedger</a><br>
  <a href="https://github.com/sparshsam/opensprout">OpenSprout</a> · <a href="https://github.com/sparshsam/opensend">OpenSend</a> · <a href="https://github.com/sparshsam/openmessage">OpenMessage</a> · <a href="https://github.com/sparshsam/openproof">OpenProof</a> · <a href="https://github.com/sparshsam/openscrabble">OpenScrabble</a> · <a href="https://github.com/sparshsam/openstudio">OpenStudio</a><br>
  <a href="https://kovina.org">Website</a> · <a href="https://github.com/sparshsam/kovina">Open Collection</a> · <a href="https://github.com/sparshsam/kovina/tree/main/standards">Standards</a><br>
  <em>Free. Open source. Built to last.</em>
</p>
