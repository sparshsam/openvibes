# 0.2.0 development review

Owner acceptance pending. No official release or tag. Preserve the 0.1.0 recovery branch at 62307dd and reviewed main at cd02c1b. The initial owner evaluation of 0.1.0 favored the experience and identified mood similarity as the primary issue. It does not certify this revision.

The candidate has 24 arrangements, including all ten original identities, nine intentions, six pace modes, eight worlds and v2 backups. The smaller library prioritizes deliberate instrumentation and phrasing. A single optional module supplies seven scenes. Future additions depend on listening and device evidence.

## Infrastructure and compliance (2027-01-01)

The repository is published at https://github.com/sparshsam/openvibes (public) with CI, templates, branch protection on `main` (`verify` required) and a Vercel Git link to the existing `openvibes` project. Kovina Standards v1.2.0 compliance, documented deviations and rollback/domain procedures are in CLAUDE.md, docs/DATA.md and docs/Deployment.md. Independent browser QA is in docs/QA-Evidence.md; it does not replace the owner cases below.

## Automated evidence

Node 24 verification includes 40 tests, strict compilation, formatting, lint, the compiled worklet and simulated worker cache lifecycle. Core gzip size is 152,179 bytes excluding sw.js against 180,000. The optional pack is 1,979 bytes against 30,000. Two Lucide client directive warnings remain in this client-only build. npm audit reported zero known vulnerabilities during development. No new runtime dependencies. MIT retained. See SECURITY.md for plaintext data and trust boundaries.

## P1 iOS playback status (2027-01-01)

The owner evaluated the deployed candidate on iPhone and reported that audio stops when the browser is backgrounded/locked and OpenVibes does not appear in system media controls. This is a WebKit platform limitation for live Web Audio. Implemented here: playback adapter (`src/playback.ts`), improved Media Session metadata/handlers/state, Safari Audio Session `playback` category with pageshow re-assertion, platform interruption messaging, wall-clock sleep-timer reconciliation, iOS Settings guidance, and 8 new automated tests (48 total). Not resolved on iOS: background playback and system media registration; see docs/Native-iOS.md (native contingency, not authorized) and docs/QA-iOS-Playback.md (owner physical checklist). The issue is not declared resolved until the owner confirms required iPhone behaviour.

## Owner iPhone acceptance and final polish (2027-01-01)

The owner tested the v0.2.0 preview on a physical iPhone: audio quality, moods, visuals and overall experience were rated excellent; **background audio playback works perfectly on iPhone**; **system media play/pause works**. Previous/next mood via system media controls did not work in that run — fixed by nulling native seek slots and re-registering Media Session metadata/handlers after playback starts/restarts (pending owner re-test). Mixer-control effectiveness was uncertain — all 14 layers, six character controls, presence, energy, tempo, world, intention and day influence were numerically audited (53 automated tests now include control-effect and layer assertions) and Mixer hints clarify each control and when a control has no active target. Domain `vibes.kovina.org` is attached and live on the unchanged production deployment. The P1 is considered resolved for background audio and system play/pause; final acceptance still awaits owner verification of the updated preview (previous/next system controls, iPhone/PWA polish) before merge or release.

## Release gates

All 69 [owner cases](QA.md) remain pending for this candidate. No subjective evaluation, physical device measurements or browser conformance conclusions follow from the numerical tests. Block on indistinguishable arrangements, objectionable sound, playback interruptions under normal foreground operation, inaccessible essential actions, unrecoverable data loss or unexpected autoplay.

Test OS locking, Bluetooth routing, thermal behavior, native fullscreen, cache eviction, keyboard and assistive technology before acceptance. Use HTTPS or localhost with modern AudioWorklet support. Timer progress follows rendered frames and pauses during suspension. Clock updates may be throttled. Snapshot comparisons reduce conflicts but simultaneous writes remain possible. Optional worlds require a prior successful fetch. The archive at cd02c1b documents the original review.
