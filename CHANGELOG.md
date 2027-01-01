# Changelog

All notable changes to OpenVibes are recorded here. The format follows the Kovina Documentation Standard.

## [Unreleased]

### Added

- Domain `vibes.kovina.org` attached to the existing Vercel project (CNAME verified, Let's Encrypt HTTPS active) serving the unchanged production deployment.
- Mixer clarity hints describing each Character control, Energy, Instrument presence and when Environment/Presence have no active target.
- Offline service-worker aliases for `/privacy` and `/terms`; Apple standalone meta tags.
- Mixer audit regression tests (`tests/mixer.test.ts`) verifying every character control, extended control and all 14 layers produce their mapped audio effect.
- Playback adapter (`src/playback.ts`): platform capability detection, single-connection output routing, Media Session metadata (mood title, artist OpenVibes, album world, local artwork), handlers for play/pause/stop/previous/next mood (no seek), authoritative playback-state sync, Safari Audio Session playback category with pageshow re-assertion, and platform-specific interruption messages.
- Sleep-timer wall-clock reconciliation: expiry while suspended/locked ends the session with a notice and never silently resumes an expired session.
- Discreet iOS guidance in Settings, `docs/Native-iOS.md` native contingency proposal and `docs/QA-iOS-Playback.md` owner checklist.
- 8 new automated tests covering adapter behaviour, output routing, interruption messages and timer reconciliation (48 total).

### Changed

- Repository governance, Kovina Standards v1.2.0 compliance, GitHub publication and Vercel Git integration (development candidate; no release authorized).
- Media Session metadata now uses artist “OpenVibes”, album = current world, and 192/512 local artwork; system Next/Previous map to adjacent moods; unsupported actions degrade silently.

### Fixed

- System previous/next mood commands on iOS: free the two WebKit transport slots by nulling seek actions and re-register Media Session metadata/handlers/state after playback starts or restarts, on mood/world change, visibility return and `pageshow`.
- Updated iOS playback guidance to match owner-confirmed background audio and system play/pause behaviour.
- A spurious “Update available” notice during the first service-worker install.
- Sleep timer no longer leaves an expired session eligible to resume after long suspension or screen lock (reconciled on visibility return, pageshow and Play).

## [0.2.0] — 2027-01-01

Development candidate for owner acceptance. Not released; no tag.

### Added

- 24 arrangements, eight procedural worlds, nine listening intentions, seeded blend discovery, tempo and local time controls.
- Immersive and audio-only presentation, on-demand world caching and stale-tab checks.

### Changed

- Version 2 sound generation separates random domains and introduces instrument-specific motifs. Existing v1 backups migrate on read.

## [0.1.0] — 2026-12-30

Original implementation baseline; not released.

### Added

- Ten modal soundscapes, procedural environments, stereo mixer and session fades.
- Local mix library, portable backups, offline installation and accessible native controls.
