# Changelog

All notable changes to OpenVibes are recorded here. The format follows the Kovina Documentation Standard.

## [0.2.0] — 2027-01-01

First official release. Approved by the product owner and published at https://vibes.kovina.org/.

### Added

- **24 arrangements** with distinct instruments, harmonic paths, motifs, articulation and rhythm across nine articulated families (glass, reed, felt, pluck, tines, mallet, choir, bowl, bass), harmonic beds, drone, soft pulse and 14 environmental layers.
- **Eight procedural visual worlds** — Horizon (built into the core shell) plus Aurora, Cosmos, Tide, Ember, Monsoon, Abyss and Bloom in an optional on-demand scene pack.
- **Nine listening intentions**, six tempo modes (Still, Slow, Moderate, Fast, Adaptive, Custom), Custom BPM/evolution speed, optional local clock or manual time-of-day adaptation, deterministic seeded variations and seeded blend discovery.
- **Mixer** with six character controls (Intensity, Complexity, Environment, Warmth, Motion, Space), Energy, Instrument presence, Time influence, 14 layer toggles/levels, world, presentation and intention controls, plus contextual hints explaining each mapped effect.
- **Listen experience** with immersive dialog/fullscreen, audio-only and static presentation, dim view, sleep timer with fade, master volume and reduced-motion support.
- **My Mixes** library (up to 100 mixes) with edit, rename, duplicate and delete; JSON backup export/import; version 2 schema with version 1 migration on read.
- **Playback adapter** (`src/playback.ts`): platform capability detection, single-connection output routing, Media Session metadata (mood title, OpenVibes artist, world album, local artwork), handlers for play/pause/stop/previous/next mood without seek controls, authoritative playback-state sync, Safari Audio Session `playback` category with pageshow re-assertion, and platform interruption messages.
- **Background playback and system media integration:** owner-confirmed background audio playback and system media play/pause on iPhone; Media Session/Audio Session behavior documented for desktop and Android.
- **Sleep-timer wall-clock reconciliation** so expiry during suspension ends the session with a notice and never silently resumes.
- **Installable PWA:** manifest with scope/orientation/categories/maskable icon, service-worker offline shell and cache versioned as `openvibes-v<version>-<hash>`, optional world caching, explicit “Apply update and reload” (`skip-waiting`), “Clear offline cache” and “Install App” in Settings, offline aliases for `/privacy` and `/terms`.
- **Web presence:** metadata/OG/Twitter tags, canonical, social preview, robots, sitemap, privacy and terms pages, custom 404, full browser/Apple/Windows icon set generated from a canonical 1024×1024 icon source.
- **Accessibility:** skip link, rem typography with ≥12 px readable sizes, visible focus without bare `outline: none`, 44 px touch targets, assertive error region, reduced-motion/static modes, keyboard-operable controls.
- **Repository and governance:** Kovina Standards v1.2.0 alignment — issue/PR templates, Dependabot, private vulnerability reporting, CONTRIBUTING, SECURITY, SUPPORT, PascalCase docs with DATA/Deployment/Development/QA-Evidence/Native-iOS guides, MIT license retained.
- **Official domain** `https://vibes.kovina.org/` attached to the Vercel project with verified DNS and HTTPS certificate.

### Changed

- Version 2 sound generation separates random domains (score, instrument, nature, interaction, visual) and introduces instrument-specific motifs; deeper contrast between arrangements. Existing v1 backups migrate on read; legacy audio is not reproduced sample-for-sample.
- Media Session metadata now uses artist “OpenVibes”, album = current world, and 192/512 local artwork; system next/previous map to adjacent moods; unsupported actions degrade silently.
- Final canonical icons regenerated from the vector mark via `scripts/generate-icons.js`.

### Fixed

- Sleep timer no longer leaves an expired session eligible to resume after long suspension or screen lock (reconciled on visibility return, pageshow and Play).
- System previous/next mood commands: free WebKit transport slots by nulling seek actions and re-registering metadata/handlers/state after playback starts/restarts, on mood/world change, visibility return and pageshow (owner-accepted as unreliable on iOS for v0.2.0; see known limitations).
- Spurious “Update available” notice during the first service-worker install.
- Offline `/privacy` and `/terms` navigation served from cached HTML.

### Known limitations accepted for v0.2.0

- iOS previous/next mood controls through system media controls do not work reliably.
- Tapping the active media player on the iOS lock screen does not reopen OpenVibes.

## [0.1.0] — 2026-12-30

Initial implementation baseline preserved on `baseline/v0.1.0-implementation` (`62307dd`); not separately released. Seeded modal synthesis, environmental layers, local mix library, portable backups, offline installation and accessible native controls.
