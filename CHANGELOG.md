# Changelog

All notable changes to OpenVibes are recorded here. The format follows the Kovina Documentation Standard.

## [0.3.0] — 2027-01-02

Second official release. Approved by the product owner on 2027-01-02 after accepting the integrated candidate and authorizing the official release; published at https://vibes.kovina.org/ (annotated tag `v0.3.0` on `main`, GitHub release notes and verified assets attached). v0.2.0 remains unchanged as immutable history.

### Added

- **Long-form composition engine** (`src/composition.ts`, re-exported `Score`): five melodic grammars (flow, develop, ostinato, leap, drift), seven motif transforms (identity, transpose, invert, retrograde, rotate, ornament, thin) with repetition detection and bounded intentional repetition, phrase and section structure, aperiodic long-form tension arcs, harmonic anticipation, colour tones, cadence holds/releases, phrase-end breath rests, swing, polyrhythmic subdivisions (3 and 5), controlled humanisation and six independent deterministic `audio.*` streams (`audio.harmony`, `audio.motif`, `audio.rhythm`, `audio.section`, `audio.humanize` added; public `audio.score` preserved). Non-frozen mood modes, keys, routes, spans, gaps and voicings refined with measured before/after distinctness. See `docs/Composition.md` and `tests/composition.test.ts`.
- **Expanded procedural sound palette:** 16 catalog instruments across piano, mallet, bell, plucked-string, pad, bowed-string, organ and synth families (`src/dsp-instruments.ts`), four basses (`warm`, `sub`, `pluck`, `evolve`), ten percussion voices (`kick`, `snare`, `brush`, `hat-closed`, `hat-open`, `shaker`, `tom-low`, `conga`, `gong`, `boom`), per-mood palettes (`src/dsp-arrangements.ts`), a compact stereo reverb and DSP primitives (`src/dsp-effects.ts`), band-limited synthesis, and enriched legacy voices with tail cut-offs. Rhythmic moods (Energize, Hopeful, Curious, Determined, Sunlit, Majestic, Playful) carry a low-level bass and percussion kit; quiet/restorative moods stay percussion-free; Grounded gains a quiet sub-bass. See `docs/Audio.md` and `tests/dsp.test.ts`.
- **Mood identity layer** (`src/identity.ts`): 24 identities grounded in live mood and palette data — personality, discovery tags, listening contexts, time affinity, reciprocal related moods and eight direction axes (ensemble, harmony, rhythm, tempo, dynamics, texture, arc, visual). Explore searches mood names, descriptions, worlds, voices and identity text, shows personality and related moods, and Mixer shows the live palette summary. See `docs/Moods.md` and `tests/moods.test.ts`.
- **Curated listening journeys** (`src/journeys.ts`): First Light (36 min), Night Descent (86 min), Rain to Ember (54 min), Steady Hours (49 min) and Wide Sky (74 min), covering all 24 moods. Explore lists, starts and restarts journeys; Listen shows segment progress and an End journey control. Advancement uses rendered audio time (pauses never advance; resets preserve progress), journeys never autoplay and are session-only with no new storage keys.
- **Arrangement comparison audit** (`src/compare.ts`): deterministic numerical signatures and all 276 pair distances; confusing-pair resolutions documented in `docs/Moods.md` §6 (live minimum 0.197 `energize / playful`; `melancholy / solitary` widened to 0.226).
- **Design system:** `src/tokens.css` declares type, 4 px spacing, shape, 44 px target/focus and canonical Kovina v1.3.0 motion tokens once; `src/style.css` adds press-scale feedback, dialog/update entrances, one 360 ms validation shake, theme-switch suppression, reduced-motion collapse, increased-contrast palettes, reduced-transparency fallbacks, safe-area insets, coarse-pointer bottom navigation and active-state emphasis. New `docs/Design.md` (eight disciplines, token tables, computed contrast, measurable checks, published v1.3.0 alignment) and `tests/design.test.ts`.
- **Kovina Standards v1.3.0 alignment:** `v1.3.0` was published on 2027-01-02 (superseding v1.2.0). OpenVibes commits the application record at `.kovina/experience.json` (`installed-pwa`, `standards_version: 1.3.0`, `level: null`, direction reference, motion/sound stance, all `EXP-A1`–`EXP-A22` criteria recorded `unavailable` with procedures, prohibited-pattern review recorded) at adoption level **L0 — Recorded**; L1/L2 are not claimed.
- **PWA, playback and experience refinements:** contextual install guidance in Settings (native prompt, iOS Share instructions or browser hint) hidden when installed, `appinstalled` notice, offline status/saved-mix count, "Check for updates", confirmation before applying an update while playing or in a dialog, manifest `id`/`lang`/`dir`/`launch_handler: focus-existing`, `viewport-fit=cover` + `interactive-widget=resizes-content` + `color-scheme`, dynamic theme-color/body background, `public/_headers` `/sw.js` parity, audio-only mode no longer mounts the canvas, immersive previous/next controls, My Mixes detail lines, slider `aria-valuetext`, backup export/import/erase feedback. See `docs/Architecture.md`, `docs/QA-iOS-Playback.md`, `tests/experience.test.ts`, `tests/pwa.test.ts`, `tests/playback.test.ts`.
- **Integration verification:** `tests/integration.test.ts` (merged composition/palette/engine bounds, subdued-mood identity and long-form traces, bass/percussion/reverb/Energy checks, journey/identity/shell wiring) and `scripts/audit-v0.3.0.ts` (per-mood 15-minute trace and rendered/sustained numerical audit; results in `docs/QA-Evidence.md`).

### Changed

- Mixer mapping: Space now adds echo and reverb; Energy also scales pad, bass and percussion weight; Complexity also weights pad and percussion; Mixer and Customize hints updated to match the merged engine, and the palette summary lists the active color, pad, bass and percussion voices.
- `/licenses.txt` (46 KB of GPL and third-party notices) moved from the precached core shell to on-demand optional caching — cached when first opened (not prewarmed by keep-scenes) — so the core shell budget measures application code. Core shell 172,629 / 180,000 gzip bytes; optional world pack 1,974 / 30,000; `/licenses.txt` 14,718 gzip bytes cached on demand.
- Version `0.3.0` in `package.json`, lockfile and Settings; Node test suite grew from 53 to 111 tests.
- README, CONTRIBUTING, AGENTS/CLAUDE, Architecture, Audio, Composition, Moods, Design, Development, Deployment, QA, QA-Evidence, Roadmap and Release documentation updated for the release.

### Fixed

- Palette bass and percussion gain staging raised after independent mix analysis found the original levels below the effective-change threshold on soft rhythmic moods: bass is now `0.09` (sub) / `0.18` (others) scaled by energy and percussion is `0.5 × (0.5 + 0.5 × pulse)` scaled by energy and complexity (duplicate pulse factor removed). Measured contribution on the seven rhythmic moods is now bass −10.9 to −21.4 dB and percussion −9.9 to −23.7 dB; default mix peaks ≤ 0.23 and extreme-mix peaks ≤ 0.49 remain far below the 0.76 ceiling.
- Identity search text omits negative absence clauses ("no bass", "no percussion", "no pulse", "no drone", "no nature layer") so queries such as "bass" or "percussion" match only moods that actually use them.
- Journey auto-advance clears the saved-mix edit index, and the active journey's accessible button name matches its visible "Restart journey" text.
- Sleep-timer expiry during foreground playback now reports "Sleep timer finished." through the worklet-ended path as well as the wall-clock reconciliation path; explicit Stop still suppresses the notice.
- Media Session metadata, handlers and playback state are re-applied synchronously when playback starts (in addition to the post-render effect and 450 ms settle retry), and artwork URLs are same-origin absolute URLs.
- Applying an update while playing or with a dialog open asks for confirmation before reloading.
- Stale "MIT license retained" wording in the v0.2.0 changelog bullet corrected.

### Known limitations

- The two accepted v0.2.0 iOS limitations remain: system previous/next mood controls are unreliable and tapping the active lock-screen media player does not reopen OpenVibes. Owner-confirmed iPhone background playback and system play/pause are preserved in code and tests; physical re-verification of the release remains owner QA.
- Individual owner QA rows in `docs/QA.md`, `docs/QA-iOS-Playback.md` and `docs/Integration-v0.3.0.md` §11 were not individually signed off; Kovina v1.3.0 experience criteria remain `unavailable` and the record level is null (L0 — Recorded).
- The new catalog instruments and bass/percussion voices are layered into the nine legacy voices; the reverb is deliberately compact; sustained tests cover 45 s–2 h simulated runs, not overnight device sessions.
- English-only UI, no cloud sync/accounts, no URL routing; deterministic audio varies with clock, edits and device.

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
- **Repository and governance:** Kovina Standards v1.2.0 alignment — issue/PR templates, Dependabot, private vulnerability reporting, CONTRIBUTING, SECURITY, SUPPORT, PascalCase docs with DATA/Deployment/Development/QA-Evidence/Native-iOS guides (the license was later standardized to GPL-3.0-only under the Kovina Licensing Policy, PR #4).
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
