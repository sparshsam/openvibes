# Release record

## v0.3.0 — Official release (2027-01-02)

**Status: Released and accepted.** OpenVibes v0.3.0 is the second official release, published at **[https://vibes.kovina.org/](https://vibes.kovina.org/)**, tagged **`v0.3.0`** (annotated) on `main` from the PR merge commit of `integration/v0.3.0`, with GitHub release notes and verified release assets (source, dist, Windows listening package, git bundle, checksums). `v0.2.0` and its release assets remain unchanged as immutable history. Feature development is **frozen**; the project is in stable maintenance.

### Owner acceptance (2027-01-02)

On 2027-01-02 the product owner **accepted the integrated v0.3.0 candidate and authorized its official release**. This acceptance is of the integrated candidate and release as a whole. Individual rows in [QA.md](QA.md), [QA-iOS-Playback.md](QA-iOS-Playback.md) and [Integration-v0.3.0.md](Integration-v0.3.0.md) §11 were not individually signed off and are not marked passed; no agent performed browser automation, screenshots, computer-use, physical-device or subjective listening tests.

- **Kovina experience record:** adoption remains **L0 — Recorded** at `.kovina/experience.json` with `level: null`; release approval does not grant L1 (Accepted) or L2 (Exemplary). All `EXP-A1`–`EXP-A22` criteria remain recorded `unavailable` with procedures because the required tier 2–4 evidence was not individually performed.
- **Owner-accepted iOS limitations retained:** (1) previous/next mood controls through iOS system media controls are unreliable; (2) tapping the active media player on the iOS lock screen does not reopen OpenVibes. Owner-confirmed iPhone background playback and system play/pause are preserved in code and tests; physical re-verification of the release remains owner QA.

### Contents

- Long-form composition engine (`src/composition.ts`): five melodic grammars, motif development and repetition detection, phrase/section arcs, tension, anticipation, cadence, breath, swing, polyrhythm and six deterministic audio streams.
- Instrument palette expansion: 16 catalog instruments, four basses, ten percussion voices, per-mood palettes, compact stereo reverb; rhythmic moods carry bass and percussion, quiet/restorative moods stay percussion-free; Grounded gains a quiet sub-bass; integration gain staging raised bass and percussion so they remain measurably effective on every rhythmic mood.
- Mood identity layer, five curated journeys, Explore identity search/related moods, Listen journey progress, Mixer palette summary, and the 276-pair arrangement comparison audit (`docs/Moods.md`).
- Design tokens and motion/accessibility/safe-area/bottom-navigation refinements (`docs/Design.md`), canonical direction record `docs/experience/direction.md`, and published Kovina Standards v1.3.0 alignment at L0 — Recorded (`.kovina/experience.json`).
- PWA/playback refinements (contextual install guidance, update confirmation while playing, foreground sleep-timer notice, synchronous Media Session refresh, absolute artwork URLs, manifest/headers/viewport updates), preserving the owner-confirmed iPhone background playback and system play/pause path.
- Strictly on-demand `/licenses.txt` caching; release bundle core **172,629 / 180,000** gzip bytes, optional world pack **1,974 / 30,000**, `/licenses.txt` 14,718 gzip bytes cached on demand, worklet 13,437 gzip bytes.
- Saved mixes and backups: `State`/`Mix` schema v2 unchanged, v1/v0 migration unchanged, no new storage keys; journeys are session-only.

### Automated verification at release

- `npm run check`: Prettier, Oxlint (warnings denied), **111/111 Node tests**, strict TypeScript, Vite production build, AudioWorklet lifecycle, offline inventory, service-worker simulation and header/manifest checks.
- `npm audit`: **0 known vulnerabilities**. No new dependencies (only version 0.2.0 → 0.3.0).
- `node --experimental-strip-types scripts/audit-v0.3.0.ts`: PASS — 24 moods audited for 15-minute production-cadence traces (all unique, seed-varied, no repeated 24-event windows), rendered spectra/levels (all finite, peak ≤ 0.76, DC/step within bounds), sustained 45 s/120 s stability for every mood including extended runs for all 13 subdued moods, and palette/percussion/bass mapping. Details in [QA-Evidence.md](QA-Evidence.md).
- Independent non-browser reviews at integration: security/privacy (no blockers/majors), design/standards/PWA, regression/code, and musical/DSP (PASS; gain-staging concern fixed).
- No browser automation, screenshots, computer-use, physical-device testing or subjective listening were performed by agents.

### Production and domain (verified after deployment)

- Vercel project `openvibes` (`prj_vQANa8zYouqKVuPX0ySc51p1v6ZM`), team `team_yo1pKJ2giOUXt73HlPnKbkjb`, Node 24.x, framework Vite, build `npm run build`, output `dist`.
- Production deployment built by Vercel from the tagged `v0.3.0` release commit on `main`; deployment ID/URL, build assets and service-worker version are recorded in the GitHub release notes and the v0.3.0 recovery manifest.
- `https://vibes.kovina.org/` — verified DNS CNAME, valid Let's Encrypt HTTPS, HTTP→HTTPS redirect, 200, CSP/security headers, manifest, worklet, service worker with new cache version (`openvibes-v0.3.0-<hash>`), on-demand optional assets and immutable hashed assets.
- Service-worker update lifecycle: `sw.js` and root are served `no-cache`; the cache version includes the app version and content hash; existing v0.2.0 clients detect the new worker, show "Update available", apply explicitly (with confirmation while playing or in a dialog) and clean old caches on activation. Rollback target (the previous production deployment) is recorded in the release notes and recovery manifest.

### Known limitations

- iOS system previous/next mood controls are unreliable (accepted for v0.2.0, retained in v0.3.0).
- Tapping the active media player on the iOS lock screen does not reopen OpenVibes (accepted for v0.2.0, retained in v0.3.0).
- Kovina v1.3.0 experience criteria remain `unavailable`; adoption level is L0 — Recorded with `level: null` (L1/L2 not claimed).
- Catalog instruments are layered as color/pad; the nine legacy voices remain the primary melody articulation; the reverb is compact; Majestic and Hopeful percussion are intentionally sparse/soft; Playful uses a documented clamped voicing fallback on two scale degrees.
- Firefox lacks Media Session API support; installed-PWA background behaviour shares the host browser engine; English-only interface; no cloud sync/accounts; no URL routing; deterministic sound varies with clock, edits and device.
- `/licenses.txt` is cached on first open rather than precached at install; the service worker has no cross-tab busy handshake for explicit updates.

### Release gates for future releases

All tests, lint, format, type checks and audit must pass; bundle budgets must hold; CHANGELOG updated; README/assets current; links tested; breaking changes documented with migration paths; Git tag and GitHub release created from the production commit; production served and verified at `vibes.kovina.org`; branch protection and security settings verified; recovery package written and checksum-verified. Tags are immutable — ship a patch release rather than retagging.

## v0.2.0 — Official release (2027-01-01)

**Status: Released and accepted.** OpenVibes v0.2.0 is the first official release, published at **[https://vibes.kovina.org/](https://vibes.kovina.org/)**, tagged **`v0.2.0`** on `main` (the merge commit of pull request #1 and the commit deployed to production), with GitHub release notes and verified release assets. Feature development is **frozen**; the project has moved from active development into maintenance.

### Owner acceptance (2027-01-01)

The product owner completed final acceptance testing and approved v0.2.0 for official release:

- Overall application experience, procedural audio, moods, visual environments, mixer, background playback and general functionality are **approved**.
- **Two non-blocking iOS limitations accepted for v0.2.0** (deferred for future investigation, no further implementation during this release):
  1. Previous/next mood controls through system media controls on iOS do not work reliably.
  2. Tapping the active media player on the iOS lock screen does not reopen OpenVibes.
- Earlier owner confirmation recorded: audio quality, moods, visuals and overall experience excellent; background audio playback works perfectly on iPhone; system media play/pause works.

Individual rows in [QA.md](QA.md) and [QA-iOS-Playback.md](QA-iOS-Playback.md) were not separately signed off and remain verification references; owner final acceptance and the two documented limitations govern the release.

### Contents

24 arrangements, nine intentions, six tempo modes, eight worlds, 14 layers, seeded discovery, immersive/audio-only modes, mix library with v2 backups and v1 migration, playback adapter with Media Session/Audio Session integration, offline PWA with apply-update/cache controls, privacy/terms/404 pages, accessibility fixes and Kovina Standards v1.2.0 repository governance. See [CHANGELOG.md](../CHANGELOG.md).

### Automated verification at release

- `npm run check`: Prettier, Oxlint (warnings denied), **53/53 tests**, strict TypeScript, Vite production build, AudioWorklet lifecycle, service-worker install/activate/skip-waiting/offline legal aliases.
- Bundle: core shell **160,985** / 180,000 gzip bytes (excluding `sw.js` and crawler-only `social-preview.png`); optional world pack **1,976** / 30,000.
- `npm audit`: **0 known vulnerabilities**. No runtime backend, secrets or environment variables.
- No browser automation, screenshots, computer-use or subjective listening testing was performed by Claude during release preparation.

### Production and domain (verified after deployment)

- Vercel project `openvibes` (`prj_vQANa8zYouqKVuPX0ySc51p1v6ZM`), team `team_yo1pKJ2giOUXt73HlPnKbkjb`, Node 24.x, framework Vite, build `npm run build`, output `dist`.
- Production deployment built from the tagged release commit on `main`; deployment ID and asset hashes are recorded in the GitHub release notes and recovery handover manifest. The previous production deployment `dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE` remains available for instant rollback.
- `https://vibes.kovina.org/` — verified DNS CNAME, valid Let's Encrypt HTTPS, HTTP→HTTPS redirect, 200, CSP/security headers, manifest, worklet, service worker with new cache version and immutable hashed assets.
- Service-worker update lifecycle: `sw.js` and root are served `no-cache`; the cache version includes the app version and content hash; existing clients detect the new worker, show “Update available”, apply on user action and clean old caches on activation.

### Known limitations

- iOS system previous/next mood controls are unreliable (accepted for v0.2.0).
- Tapping the active media player on the iOS lock screen does not reopen OpenVibes (accepted for v0.2.0).
- Firefox lacks Media Session API support (no system media controls there).
- Installed-PWA background behavior shares the host browser engine and was not separately certified on every platform.
- English-only interface; no localization yet.
- No cloud sync/accounts; deterministic sound varies with clock, edits and device.
- Platform notes and the deferred native iOS contingency are in [Native-iOS.md](Native-iOS.md).

### Release gates for future releases

All tests, lint, format, type checks and audit must pass; bundle budgets must hold; CHANGELOG updated; README/assets current; links tested; breaking changes documented with migration paths; Git tag and GitHub release created from the production commit; production served and verified at `vibes.kovina.org`.
