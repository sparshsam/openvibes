# Release record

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
