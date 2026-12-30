# 0.1.0 release readiness

**Local candidate only. Owner acceptance pending.** No remote release, tag or deployment. See qa.md for gates and operations.md for build and rollback. Record approval against a specific commit after retesting fixes.

Reviewed sparshsam/kovina standards index, foundational, project, shared, website, PWA and process guidance. Selected the permitted MIT license, local Inter and a dedicated instrument layout. Release-specific deviations include no screenshots or browser audits, opt-in installation where supported, and delayed worker activation. English only. Full ecosystem compliance and WCAG conformance remain unverified.

Node checks cover 17 tests, 10 simulated score hours per profile, short signal renders, a minute of combined gain stress, backup boundaries and fake context recovery. A separate compiled processor harness verifies blocks and cache inventory. Shell budget 180,000 gzip bytes excluding sw.js keeps the complete local tool small enough for repeat installs. Baseline about 143 KB. Vite reports two Lucide client directive warnings. This is a client-only app. No server-component behavior depends on them.

npm audit returned zero known vulnerabilities. Shipped React, React DOM and Scheduler use MIT, Lucide includes ISC and MIT notices and Inter uses OFL. Build tooling includes permissive and MPL packages and is excluded from dist. Generated licenses.txt retains shipped notices. Audit results do not predict future vulnerabilities.

## Remaining risks and roadmap

- Static accessibility review covered native ranges, labels, focus, semantic buttons, dialogs and motion controls. Owner must verify actual rendering, contrast, touch, keyboard order and assistive technology.
- Requires secure context, modern JavaScript, Canvas, ResizeObserver and AudioWorklet. No legacy synthesis fallback. WebKit on iOS may suspend audio when locked. Mobile power management can freeze timers and tabs. OS routing, Bluetooth fallback, media metadata and installation differ by platform. No background playback guarantee. Paused sessions retain a silent processor for resume. Stop releases it.
- Validate battery use, latency, sustained CPU, deployment headers, cache updates, interruption handling and storage failures on hardware. No device benchmarks yet. Mix backups replace the library after confirmation. No multi-tab synchronization.
- Next, prioritize owner listening notes and device regressions, then translation resources and more environment models. For native ports, freeze event fixtures and JSON contracts. Port the bounded block renderer behind a stereo buffer interface and compare timing and spectrum against Node fixtures. Use AVAudioEngine and AVAudioSession on iOS, Oboe and audio focus on Android, WASAPI on Windows, Core Audio on macOS and PipeWire on Linux. Implement native lifecycle, accessibility, persistence and media controls per platform. Verify signed packages and device energy use separately.
