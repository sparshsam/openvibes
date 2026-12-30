# 0.1.0 release readiness

**Local candidate only. Owner acceptance pending.** No remote release, tag or deployment. See qa.md for gates and operations.md for build and rollback. Record approval against a specific commit after retesting fixes.

Reviewed sparshsam/kovina standards index, foundational, project, shared, website, PWA and process guidance. Selected the permitted MIT license, local Inter and a dedicated instrument layout. Release-specific deviations include no screenshots or browser audits, opt-in installation where supported, and delayed worker activation. English only. Full ecosystem compliance and WCAG conformance remain unverified.

Node checks cover 17 tests, 10 simulated score hours per profile, short signal renders, a minute of combined gain stress, backup boundaries and fake context recovery. A separate compiled processor harness verifies blocks and cache inventory. Shell budget 180,000 gzip bytes excluding sw.js keeps the complete local tool small enough for repeat installs. Baseline about 143 KB. Vite reports two Lucide client directive warnings. This is a client-only app. No server-component behavior depends on them.

The original npm audit returned zero known vulnerabilities. Shipped React, React DOM and Scheduler use MIT, Lucide includes ISC and MIT notices and Inter uses OFL. Build tooling includes permissive and MPL packages and is excluded from dist. Generated licenses.txt retains shipped notices. Audit results do not predict future vulnerabilities.

## Remaining risks and platform options

- Static accessibility review covered native ranges, labels, focus, semantic buttons, dialogs and motion controls. Owner must verify actual rendering, contrast, touch, keyboard order and assistive technology.
- Requires secure context, modern JavaScript, Canvas, ResizeObserver and AudioWorklet. No legacy synthesis fallback. WebKit on iOS may suspend audio when locked. Mobile power management can freeze timers and tabs. OS routing, Bluetooth fallback, media metadata and installation differ by platform. No background playback guarantee. Paused sessions retain a silent processor for resume. Stop releases it.
- Validate battery use, latency, sustained CPU, deployment headers, cache updates, interruption handling and storage failures on hardware. No device benchmarks yet. Mix backups replace the library after confirmation. No multi-tab synchronization.
- For native ports, freeze event fixtures and JSON contracts. Port the bounded block renderer behind a stereo buffer interface and compare timing and spectrum against Node fixtures. Use AVAudioEngine and AVAudioSession on iOS, Oboe and audio focus on Android, WASAPI on Windows, Core Audio on macOS and PipeWire on Linux. Implement native lifecycle, accessibility, persistence and media controls per platform. Verify signed packages and device energy use separately.

## Owner disposition required

The review found no mismatch in baseline counts or artifacts and no demonstrated critical failure in the exercised paths. Coverage limits are detailed in [audio](audio.md). An absence of failures in Node cannot clear the following gates.

| Class                                       | Examples and decision                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Potential release blockers                  | Musical fatigue, unacceptable natural realism, clicks or overload, unrequested restart, failed offline launch after successful caching, lost edits during ordinary use or inaccessible essential controls. Listening, accessibility, long-session thermal and battery behavior still need owner evidence. Block on P0 failures. |
| Acceptable with disclosure and owner review | Single-writer storage, backup replacement, English-only UI and a modern secure-context AudioWorklet requirement. Offer backup before destructive tests. Multiple tabs can silently overwrite changes.                                                                                                                           |
| Future improvements                         | Revision conflict warnings, recovery on eviction, stream decorrelation under a new algorithm version, canvas limits and stronger integration tests. Escalate any demonstrated data loss, energy regression or audible degradation before release.                                                                               |
| Platform-controlled limits                  | Browser quota eviction, suspension or process termination, device routing, Media Session availability and differing PWA install flows. Document actual behavior per device. The application remains responsible for clear failures and safe recovery.                                                                           |

The [roadmap](roadmap.md) is provisional. No implementation change, approval, remote operation or publication is implied by this review.
