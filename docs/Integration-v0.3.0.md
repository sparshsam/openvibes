# OpenVibes v0.3.0 — Integration Coordination

**Status:** Released — v0.3.0 official release (2027-01-02). The owner accepted the integrated candidate and authorized the official release; the candidate was merged into `main` via the protected PR workflow, tagged `v0.3.0`, deployed to production and archived in the v0.3.0 recovery package. Coordination baseline published earlier the same day.
**Integration and release lead:** Agent 6. Only Agent 6 reviews, merges, integrates, pushes the candidate and coordinates a release.
**Integration branch:** `integration/v0.3.0`.
**Coordination baseline commit:** the commit that adds this document and [Contracts-v0.3.0.md](Contracts-v0.3.0.md); its parent is `75171aaee39a1dbf31c81825e1b4182f7bb972cd` (`origin/main` at publication).
**Normative contracts:** [Contracts-v0.3.0.md](Contracts-v0.3.0.md).

## 1. How to use this document

Read in this order before editing anything:

1. `AGENTS.md` and `CLAUDE.md` (byte-identical; project handover and QA rules).
2. This coordination document.
3. [Contracts-v0.3.0.md](Contracts-v0.3.0.md) — the interfaces and invariants every agent must preserve.
4. Your own brief in section 6.

Rules for Agents 1–5:

- Work only in your assigned worktree and branch. Never edit `/home/spars/repos/openvibes` (Agent 6) or another agent's worktree.
- Open a pull request against `integration/v0.3.0`. Never merge your own pull request. Never push to `main`. Never move, recreate or delete the `v0.2.0` tag or release. Never touch production, Vercel project settings, DNS, branch protection or the `kovina` repository.
- Do not edit this document or `Contracts-v0.3.0.md`. If you need an interface or frozen-file change, leave a **Contract change requests** section in your PR description and continue against the existing contract; Agent 6 decides at integration.
- Stay inside the file ownership matrix in section 5. If you believe you must touch a file you do not own, stop and record it as a contract change request.
- Never use bare `git stash` / `git stash pop` in the shared repository; make a WIP commit instead.
- No new npm dependencies, no new environment variables, no server functions, no network calls, no telemetry, no accounts, no remote audio or samples. Everything stays local-first and offline-capable.
- No Playwright, Puppeteer, Selenium, Chrome DevTools, computer-use tools, screenshots, manual browser interaction or subjective listening claims. Automated non-browser tests, numerical DSP/music analysis, builds and HTTP-level CLI checks are permitted. The product owner performs all browser, device and listening acceptance.

## 2. Verified baseline (2027-01-02)

Verified before any v0.3.0 work:

- **Repository:** `sparshsam/openvibes` (public). Local main checkout `/home/spars/repos/openvibes`. `origin/main` = `75171aaee39a1dbf31c81825e1b4182f7bb972cd`.
- **Immutable v0.2.0 release:** annotated tag `v0.2.0` object `34bdc0133a680c91debf31475a3f35cbdb77183e` points to commit `28df926725988354d7c0e1e70bb01ab167119bcd` on `main`. GitHub release `v0.2.0` and its five assets (source, dist, Windows package, bundle, checksums) are intact. The tag, release and assets are preserved untouched.
- **Concurrent Kovina-wide work already merged and reconciled into the baseline:** PR #4 `chore/licensing-standardization` (GPL-3.0-only; LICENSE, NOTICE, TRADEMARKS, package metadata, README and terms references) and PR #5 `chore/readme-footer-standardization` (Kovina Open Collection footer). Both are included in `75171aa`; do not revert, overwrite or duplicate them.
- **Open pull requests:** #2 (Dependabot `actions/checkout` 4.2.2 → 7.0.1) and #3 (Dependabot `actions/setup-node` 4.4.0 → 7.2.0). Out of scope for v0.3.0; leave open.
- **Production:** `https://vibes.kovina.org/` returns HTTP 200 with the documented CSP, `no-referrer`, permissions policy, `nosniff`, no-cache root/SW and immutable `/assets/*` headers. Vercel Git auto-deploy built production from `main@75171aa` after PR #5, so production currently serves v0.2.0 **plus** the merged licensing and README-footer commits (service worker `openvibes-v0.2.0-3224237d07ac5471`, entry `assets/index-ZbWQxMkN.js`), not the exact `v0.2.0` tag build. This drift is recorded here for the owner; production is not changed by v0.3.0 work. Rollback target remains `dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE`.
- **Branch protection on `main`** (verified): required status check `verify` (strict, GitHub Actions app), `enforce_admins` enabled, force pushes and deletions blocked, no required review count (solo maintainer). Preserve; do not modify.
- **Verification baseline on the baseline commit:** `npm run check` exited 0 — Prettier, Oxlint with warnings denied, **53/53 Node tests**, strict TypeScript, Vite production build, AudioWorklet and service-worker harness verification. Bundle: core shell **172,555 / 180,000** gzip bytes (excluding `sw.js` and `social-preview.png`); optional world pack **1,977 / 30,000**.
- **Toolchain:** local Node v26.3.0 and npm 11.19.0; CI and Vercel use Node 24 (docs state verified on 24 and 26).
- **Kovina standards (updated at integration):** **v1.3.0 was published on 2027-01-02** in the canonical `sparshsam/kovina` repository (`standards/VERSION.md`, `standards/manifest.json`), superseding v1.2.0. The design and experience content originated on branch `standards/design-experience-1.3` at `1a97d2324915f81f65cb7aee73284e054cbbebf8` and was released in the integrated v1.3.0 set (see section 9). The baseline note that v1.3.0 was unpublished was accurate at coordination time and is superseded by this publication.
- **Known stale baseline text:** `CHANGELOG.md` v0.2.0 still ends a bullet with "MIT license retained" although PR #4 switched the repository to GPL-3.0-only. Fix during the v0.3.0 documentation pass; do not rewrite v0.2.0 history otherwise.

## 3. Branches, worktrees and merge order

| Agent | Responsibility                  | Branch                     | Worktree                                          |
| ----- | ------------------------------- | -------------------------- | ------------------------------------------------- |
| 1     | Design and repository standards | `feature/v0.3-design`      | `/home/spars/repos/openvibes-wt/v0.3-design`      |
| 2     | Musical composition             | `feature/v0.3-composition` | `/home/spars/repos/openvibes-wt/v0.3-composition` |
| 3     | Instruments and DSP             | `feature/v0.3-instruments` | `/home/spars/repos/openvibes-wt/v0.3-instruments` |
| 4     | Mood identity and journeys      | `feature/v0.3-moods`       | `/home/spars/repos/openvibes-wt/v0.3-moods`       |
| 5     | PWA and playback experience     | `feature/v0.3-experience`  | `/home/spars/repos/openvibes-wt/v0.3-experience`  |
| 6     | Integration and release lead    | `integration/v0.3.0`       | `/home/spars/repos/openvibes`                     |

All five feature branches start at the coordination baseline commit (section 2) and are checked out in the listed worktrees. Each worktree has `node_modules` pre-installed by Agent 6.

Branch rules:

- Push with `git push -u origin feature/v0.3-<name>` (the upstream is not set until you push). Open a PR whose base is `integration/v0.3.0`, never `main`.
- If Agent 6 lands contract updates on `integration/v0.3.0` that you need, merge them into your branch (`git merge integration/v0.3.0`); never force-push.
- Commit messages follow conventional commits (`feat(composition):`, `fix(dsp):`, `test(moods):`, `docs(design):`, `feat(experience):`) and end with `Co-Authored-By: Claude Code <noreply@anthropic.com>`.

Dependency order and merge order:

1. Agent 2 (composition).
2. Agent 3 (instruments/DSP).
3. Agent 4 (mood identity/journeys).
4. Agent 1 (design and repository standards).
5. Agent 5 (experience: PWA/playback, then UI wiring of journeys and identity).

Dependencies:

- Agent 2 and Agent 3 share the frozen composition/DSP contract in [Contracts-v0.3.0.md](Contracts-v0.3.0.md) and can work in parallel.
- Agent 4's modules are pure new files and can be built in parallel with Agent 2/3.
- Agent 5's journey and identity UI wiring depends on Agent 4's modules and on Agent 1's CSS classes/tokens. Agent 5 can build and push all independent PWA/playback work first. If Agent 4's branch is not yet merged into `integration/v0.3.0` when Agent 5 is ready, Agent 5 either merges `integration/v0.3.0` after Agent 4 lands and adds the wiring commit, or Agent 6 completes the wiring at integration (stated in the PR).
- Agent 1's repository docs update depends on nothing; Agent 6 performs the final accuracy pass over all docs after merging.

## 4. v0.3.0 scope

Theme: deepen the musical system and its identity, align the experience with the Kovina v1.3.0 design and experience standards (published 2027-01-02; an unpublished draft at coordination time) where that does not conflict with owner-accepted v0.2.0 behavior, and preserve local-first operation, offline PWA behavior and iPhone background playback. v0.3.0 is an integration candidate until the owner approves a separate release.

In scope:

- Musical composition depth and long-form variation for the 24 arrangements (Agent 2).
- Instrument, nature-layer, engine and worklet DSP refinement and numerical stability (Agent 3).
- Mood identity layer, curated journeys and arrangement comparison audit (Agent 4).
- Design tokens, motion/accessibility refinement and repository/standards documentation (Agent 1).
- PWA/offline/playback preservation and refinement, plus journey/identity UI wiring (Agent 5).

Explicitly out of scope for v0.3.0 (raise as a contract change or future roadmap item instead):

- New npm dependencies, new environment variables, accounts, telemetry, cloud sync, remote audio, samples or paid services.
- New persisted schema versions or new `localStorage` keys; changes to `Mix`/`State` schema, mood order/IDs, layer/control order, or world/intention/tempo/period/display lists.
- New moods beyond the 24 existing (indices 0–23 and IDs are frozen) and new visual worlds/scenes. Visual work is limited to CSS/design tokens; the optional scene pack and its 30,000-byte budget are unchanged.
- Native iOS work or the deferred iOS previous/next and lock-screen-reopen limitations.
- Raising bundle budgets, editing the `kovina` repository, merging Dependabot PRs, touching production, DNS, Vercel project settings or branch protection.

## 5. File ownership

Primary ownership during feature work. A file has exactly one owner unless marked append-only.

| Owner                                | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agent 1                              | `src/style.css`, optional new `src/tokens.css`, new `tests/design.test.ts`, new `docs/Design.md`, `README.md`, `AGENTS.md`, `CLAUDE.md` (must stay byte-identical), `CONTRIBUTING.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Agent 2                              | `src/score.ts`, `src/arrangements.ts`, optional new `src/composition*.ts` / `src/music*.ts`, new `tests/composition.test.ts`, new `docs/Composition.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Agent 3                              | `src/instruments.ts`, `src/nature.ts`, `src/engine.ts`, `src/worklet.ts`, optional new `src/dsp*.ts` / `src/effects*.ts`, `tests/audio.test.ts`, `tests/domains.test.ts`, new `tests/dsp.test.ts`, `docs/Audio.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Agent 4                              | new `src/identity.ts`, new `src/journeys.ts`, optional new `src/compare.ts`, new `tests/moods.test.ts`, new `docs/Moods.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Agent 5                              | `src/main.tsx`, `src/Customization.tsx`, `src/World.tsx`, `src/Landscape.tsx`, `src/scenes.ts`, `src/playback.ts`, `src/player.ts`, optional new `src/experience.css`, `index.html`, `public/manifest.webmanifest`, `public/_headers`, `public/404.html`, `public/privacy.html`, `public/terms.html`, `scripts/sw.js`, `scripts/shell.mjs`, `scripts/verify.mjs`, `vercel.json`, `tests/playback.test.ts`, `tests/player.test.ts`, new `tests/experience.test.ts`, new `tests/pwa.test.ts`, `docs/Architecture.md`, `docs/Procedural-Visuals.md`, `docs/QA-iOS-Playback.md`, `docs/QA-Evidence.md` (append-only automated evidence)                                                                |
| Agent 6 (frozen during feature work) | `src/data.ts`, `src/environment.ts`, `src/random.ts`, `src/session.ts`, `scripts/build.sh`, `scripts/test.sh`, `scripts/lint.sh`, `scripts/licenses.mjs`, `scripts/generate-icons.js`, `package.json`, `package-lock.json`, `tsconfig.json`, `.github/**`, `.prettierrc.json`, `.prettierignore`, `.gitignore`, `LICENSE`, `NOTICE`, `TRADEMARKS.md`, `SECURITY.md`, `SUPPORT.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `docs/Roadmap.md`, `docs/Release.md`, `docs/Deployment.md`, `docs/QA.md`, `docs/DATA.md`, `docs/Environment-Architecture.md`, `docs/Development.md`, `docs/Vision.md`, `docs/Native-iOS.md`, `docs/Research.md`, `docs/Integration-v0.3.0.md`, `docs/Contracts-v0.3.0.md` |
| Shared baseline gates (Agent 6)      | `tests/mixer.test.ts`, `tests/milestone.test.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

Rules for shared or frozen files:

- Existing tests are compatibility gates. Do not delete, skip or weaken assertions. If an intended product change makes a frozen test fail, stop and record a contract change request; Agent 6 reconciles at integration.
- `AGENTS.md` and `CLAUDE.md` are edited only by Agent 1 (and finalized by Agent 6); they must remain byte-identical (`diff AGENTS.md CLAUDE.md`).
- New test files belong to the agent named above. New source modules must use the allowed prefixes so ownership remains unambiguous.
- Do not change the in-app version string (`v0.2.0` in `src/main.tsx`) or `package.json` version during feature work; Agent 6 updates versions at integration/release preparation.

## 6. Agent briefs

> Note: these briefs were published at coordination time, when Kovina v1.3.0 was an unpublished draft. Agent 1 delivered against the draft; at integration the candidate was reconciled to the published v1.3.0 (section 9 and the integration record).

### Agent 1 — design and repository standards (`feature/v0.3-design`)

Mission: align OpenVibes design and repository documentation with published Kovina Standards v1.2.0 and, where compatible, the unpublished v1.3.0 design and experience draft; implement measurable, low-risk design-token, motion and accessibility refinements in CSS; keep the repository standards documents accurate for v0.3.0.

Deliverables:

- `src/style.css` and optional `src/tokens.css` (imported from `style.css`): design tokens for color, typography, spacing, radius, focus and motion; the existing variables `--bg`, `--ink`, `--muted`, `--line`, `--mint`, `--accent` and every existing class name used by `src/main.tsx`, `src/Customization.tsx`, `src/World.tsx`, `src/Landscape.tsx` and static pages must be preserved. Motion tokens follow the unpublished motion hierarchy (micro, standard, spatial, expressive) with ambient procedural motion treated separately; `prefers-reduced-motion` and the existing `.still`/`.hidden` mechanisms disable transitions and animation. Preserve or improve contrast (body text ≥ 4.5:1, large text ≥ 3:1), visible `:focus-visible`, 44 px targets, ≥ 12 px readable text, no bare `outline: none`, no external fonts or requests, no decorative gradients/glassmorphism/backdrop filters.
- `docs/Design.md` (new): application personality, mapping of the eight disciplines (Form, Motion, Material, Touch, Sound, Presence, Access, Performance), design tokens and values, accessibility rules, measurable checks, and an accurate **Unpublished Kovina design brief** section (see section 9: state that v1.3.0 is an unpublished draft on the named branch/commit, not merged into kovina `main`, not published; record the adoption level and exceptions; never claim released v1.3.0 compliance).
- `tests/design.test.ts` (new): automated checks that run in Node without a browser — required tokens and selectors present, reduced-motion rules present, no bare `outline: none`, 44 px target rules present, no new external URLs/fonts in CSS, token contrast ratios computed and asserted, existing class names still present, `AGENTS.md` byte-identical to `CLAUDE.md`, `docs/Design.md` accurately labels the brief as unpublished, and documentation links resolve.
- `README.md`, `AGENTS.md`/`CLAUDE.md`, `CONTRIBUTING.md`: update for v0.3.0 candidate status, design/standards changes, design brief record, commands and documentation index. Do not state a final release or production deployment before owner approval. Do not edit `CHANGELOG.md` (Agent 6-owned); mention the stale "MIT license retained" line in your PR for Agent 6 to fix.

Definition of done: `npm run check` and `npm audit` pass in the worktree; bundle core size measured and reported (no increase beyond ~2,000 gzip bytes without approval); PR includes a standards alignment table (published v1.2.0 and draft v1.3.0), deviations/exceptions and contract change requests (for example, changes needed in `index.html` meta theming, owned by Agent 5).

Do not: edit `.tsx`/`.ts` application code, `public/`, `scripts/`, configs, the kovina repository, or claim design/browser acceptance.

### Agent 2 — musical composition (`feature/v0.3-composition`)

Mission: raise musical quality, long-form variety and arrangement differentiation for the existing 24 moods within the frozen composition/engine contract: stronger harmonic motion, phrase and motif development, cadential behavior, smoother mood transitions in the score, seed-dependent variation and resolution of "confusing pairs", while preserving determinism, bounds, scale membership and backward-compatible data.

Deliverables:

- Improved `src/score.ts`, `src/arrangements.ts` and optional new composition modules (`src/composition*.ts` / `src/music*.ts`).
- `tests/composition.test.ts` (new): long-duration and variation tests — per-mood multi-hour score traces (for example ≥ 2 hours at the 48 kHz / 512-frame production tick cadence, deterministic replay, bounded note ranges and scale membership, no violated timing bounds), seed variation across several seeds for all melodic moods, no exact long-period repetition beyond the documented phrase structure, phrase/motif development metrics, bounded voice-leading movement, cadence/rest behavior, pairwise arrangement distinctness with explicit before/after numerical signatures for the confusing pairs addressed, and unchanged `layers`/`controls` arrays and mood order/IDs/defaults.
- `docs/Composition.md` (new): the grammar and algorithms, variation and cadence design, measured comparison results, how to reproduce the tests, and limitations (subjective musical quality remains owner listening QA).

Definition of done: `npm run check` passes including frozen `tests/mixer.test.ts` and `tests/milestone.test.ts`; deterministic replay holds; bundle impact reported (target ≤ ~2,000 gzip bytes); PR summarizes measured musical improvements, confusing pairs resolved, remaining limitations and contract change requests.

Do not: edit instruments/nature/engine/worklet/data/environment/random/UI/PWA files; add dependencies; change the 24 mood indices, IDs, names, default world/intent/voice; change `layers`/`controls`; break the `Score` API; claim subjective quality.

### Agent 3 — instruments and DSP (`feature/v0.3-instruments`)

Mission: improve timbral quality, voice distinctness, transition smoothness and numerical DSP stability of the nine voices, 14 layers, engine mix/master chain and worklet; reduce measurable harshness/fatigue; preserve the full public contract, audio safety and performance.

Deliverables:

- Improved `src/instruments.ts`, `src/nature.ts`, `src/engine.ts`, `src/worklet.ts` and optional DSP modules (`src/dsp*.ts` / `src/effects*.ts`).
- `tests/dsp.test.ts` (new) and extensions to `tests/audio.test.ts` / `tests/domains.test.ts`: long-duration numerical stability (for example ≥ 10 simulated minutes at 44.1 kHz and 48 kHz across representative moods and all nine voices with layer extremes, tempo ramps and mood transitions), bounds on peak (≤ 0.76), sample step/click, DC offset, NaN/non-finite, delay and filter state; timbre distinctness of all nine voices (spectral/energy metrics); layer spectral properties (white > pink > brown tilt preserved; each layer audible and bounded); smooth mood/seed transitions and fade/timer/eco behavior; a documented render-speed sanity bound for CI; preserved worklet message protocol.
- `docs/Audio.md` updated for instruments, nature, output chain, transitions and verification limits.

Definition of done: `npm run check` passes including frozen `tests/mixer.test.ts` and `tests/milestone.test.ts`; `tests/audio.test.ts` and `tests/domains.test.ts` remain green with their existing assertions intact; bundle impact reported; PR includes before/after numerical evidence, performance evidence, limitations and contract change requests.

Do not: edit score/arrangements/data/environment/random/UI/PWA files or frozen tests; change public APIs, message protocol, control mappings or layer indices; add per-sample allocations or unbounded work; add dependencies; claim listening acceptance.

### Agent 4 — mood identity and journeys (`feature/v0.3-moods`)

Mission: give each of the 24 moods a distinct, validated identity layer for discovery and pairing; add curated multi-mood journeys with deterministic timing helpers; produce a numerical arrangement-comparison audit that identifies and documents resolved confusing pairs.

Deliverables:

- `src/identity.ts` (new): identity metadata for all 24 mood IDs per Contracts §5 (`identities`, `identityFor`, `searchText`), additive only.
- `src/journeys.ts` (new): 4–6 curated journeys, each 3–6 segments, 20–120 minutes total, per Contracts §5 (`journeys`, `journeyById`, `journeyDuration`, `journeyTimeline`); session-only, no persistence changes; timing advances on rendered audio elapsed time.
- Optional `src/compare.ts`: numerical arrangement signature and pairwise distance derived from existing mood data.
- `tests/moods.test.ts` (new): coverage and validity of identities and journeys, unknown/duplicate ID rejection, search text contents, timeline contiguity, duration bounds, determinism, identity uniqueness, arrangement distinctness and confusing-pair documentation, non-ASCII/health-claim string checks, Node-importable pure modules.
- `docs/Moods.md` (new): identity model, journeys table, comparison methodology and numerical results, UI integration contract for Agent 5/6, limitations.

Definition of done: `npm run check` and `npm audit` pass; no edits outside owned files; PR lists journeys, identity summary, confusing pairs and contract change requests for UI needs.

Do not: edit score/arrangements/data/environment/main/UI files; change mood order/IDs/defaults; add persistence or storage keys; add dependencies; claim listening or browser acceptance.

### Agent 5 — experience: PWA and playback (`feature/v0.3-experience`)

Mission: preserve and harden owner-confirmed iPhone background playback and local-first offline PWA behavior; refine install/update/offline experience non-disruptively; wire mood identity and journeys into the UI; keep accessibility, performance and bundle budgets.

Deliverables:

- **Playback preservation and refinement:** keep the public API and behavior tested by `tests/playback.test.ts` and `tests/player.test.ts` (Media Session metadata/handlers/state and WebKit re-registration, Audio Session `playback` category with `pageshow` re-assert, single output connection, interruption handling, explicit Play after interruption, sleep-timer wall-clock reconciliation, no autoplay). Any refinement must keep these invariants and be covered by owned tests or new `tests/experience.test.ts`.
- **PWA/offline:** `scripts/sw.js`, `scripts/shell.mjs`, `scripts/verify.mjs`, `index.html`, manifest, headers, static pages. Preserve cache naming `openvibes-v<version>-<hash>`, core/optional split (`scenes-*` optional), waiting update with explicit "Apply update and reload" (do not auto-`skipWaiting`), offline `/privacy` and `/terms` aliases, cache cleanup, strict CSP/headers and zero third-party origins. Add offline/PWA automated checks in `tests/pwa.test.ts` (or extend the verify harness via owned scripts). Install guidance stays contextual and non-disruptive (Settings install control; no first-visit pop-up gate; no new persisted keys).
- **UI wiring:** in `src/main.tsx` / `src/Customization.tsx`, integrate Agent 4's `identity.ts` and `journeys.ts` once available on `integration/v0.3.0` (identity tags/keywords in Explore search, related moods, journey list/start/stop/progress with rendered-time auto-advance, graceful end); preserve every existing control and behavior, accessible names, keyboard operation, 44 px targets, reduced motion, audio-only/static modes. New CSS goes in a new `src/experience.css` imported from `main.tsx`, using existing design tokens/classes from Agent 1's `style.css` (do not edit `style.css`). Leave the hardcoded "v0.2.0" version string for Agent 6.
- **Tests:** `tests/playback.test.ts`, `tests/player.test.ts`, new `tests/experience.test.ts` (pure logic for journey advancement, install/update decisions), new `tests/pwa.test.ts`; frozen `tests/milestone.test.ts` stays green.
- **Docs:** `docs/Architecture.md`, `docs/Procedural-Visuals.md` if touched, `docs/QA-iOS-Playback.md`, and append automated evidence to `docs/QA-Evidence.md`.

Definition of done: `npm run check` and `npm audit` pass; bundle core ≤ 180,000 gzip (baseline 172,555 — report delta), optional pack ≤ 30,000; PR covers features, explicit iPhone preservation statement (physical verification is owner-only and pending), offline/PWA check results, limitations and contract change requests.

Do not: edit `src/style.css`, frozen modules, frozen tests, README/AGENTS/CLAUDE/CHANGELOG, configs/dependencies, Vercel project settings or DNS; add browser automation; claim physical-device verification.

## 7. Verification pipeline and gates

Per-agent gate before opening a PR (run in your worktree, report actual results):

```sh
npm run check   # Prettier, Oxlint --deny-warnings, Node tests, strict TS, Vite build, verify.mjs
npm audit
```

Agent 6 integration gate, in dependency order:

1. Review each PR against the ownership matrix and contracts; verify conventional commits and no unrelated or frozen edits.
2. Merge into `integration/v0.3.0` in the order in section 3; resolve conflicts preserving the contracts and the concurrent Kovina licensing/README work.
3. Run the full pipeline: `npm run check`, `npm audit`, `git diff --check`, `diff AGENTS.md CLAUDE.md`, docs/link check, version consistency.
4. Confirm required coverage exists and passes: long-duration numerical audio tests, musical variation tests, DSP stability, backward compatibility (v1/v2 decode and existing frozen tests), offline/PWA checks, security (no new origins/dependencies, CSP/headers) and performance budgets (bundle print).
5. Push `integration/v0.3.0`; Vercel creates an SSO-protected preview from the branch. Verify the preview with authenticated HTTP-level checks (root, worklet, entry script, styles, manifest, `sw.js`, optional scenes, headers, CSP). No browser testing.
6. Prepare the owner acceptance package: preview URL, integrated commits, test results, measured musical improvements, standards alignment, remaining limitations and the owner checklist (section 11).

Candidate release (after separate owner approval only) follows the procedure in section 10.

## 7A. Integration record (2027-01-02)

- **Branches and PRs integrated in dependency order (no git conflicts — branches were file-disjoint):**
  1. PR #9 `feature/v0.3-composition` (`28d9eda`) → merge commit `a522bea`
  2. PR #10 `feature/v0.3-instruments` (`8b23039`) → merge commit `230f3e6`
  3. PR #8 `feature/v0.3-moods` (`eea1e88`) → merge commit `b25fc65`
  4. PR #6 `feature/v0.3-design` (`af879ce`) → merge commit `3ae64f0`
  5. PR #7 `feature/v0.3-experience` (`87c2d03`) → merge commit `91e45ba`
- **Integration work by Agent 6 (post-merge commits on `integration/v0.3.0`):**
  - Wired mood identity and journeys into the UI (`src/main.tsx`): Explore identity search/related moods/personality, five journeys with start/restart, Listen journey progress with End journey, rendered-time advancement via `elapsedDelta`/`journeyPosition`, cancellation on manual mood selection/import/erase, session-only state; new journey/related styles in `src/experience.css` using existing tokens; removed duplicated safe-area rules that Agent 1's `style.css` now owns (updated `tests/pwa.test.ts` accordingly).
  - Grounded `src/identity.ts` rhythm text in the live v0.3.0 palette (`paletteAt`), replacing the pre-merge "no percussion" claim for the seven rhythmic moods; updated `tests/moods.test.ts` and regenerated the 24 Rhythm lines in `docs/Moods.md`; refreshed the comparison audit numbers for live data (min 0.197 `energize / playful`, `melancholy / solitary` 0.226).
  - Updated Mixer/Customize hints for the merged DSP mapping (Space echo+reverb; Energy pad/bass/percussion weight; Complexity weighting) and added the live palette summary.
  - **Bundle budget decision:** the combined branches reached 182,036 gzip bytes before identity/journeys wiring and ~186,768 with wiring, over the 180,000 ceiling. Rather than weaken features or raise the limit, `/licenses.txt` (46 KB GPL/third-party notices, 14.7 KB gzip) was reclassified as an on-demand optional cache asset alongside the procedural world pack: cached when first opened (text/plain), not precached at install and not prewarmed by keep-scenes (which covers the world pack only). Shell budget now measures application code; measured release build core **172,629 / 180,000**, optional world pack **1,974 / 30,000**, legal notices cached on demand, worklet 13,437 gzip bytes. Recorded in README, CHANGELOG, AGENTS/CLAUDE, docs/Design.md, docs/DATA.md, docs/Architecture.md, docs/Development.md and tests (`scripts/verify.mjs`, `tests/pwa.test.ts`).
  - **Standards reconciliation:** Kovina v1.3.0 published during the work; added `.kovina/experience.json`, updated Design/AGENTS/CLAUDE/README/CONTRIBUTING/tokens.css/tests to the published standard (section 9).
  - Candidate version `0.3.0` in `package.json`, lockfile and Settings ("v0.3.0 candidate"); added `tests/integration.test.ts` (4 cross-module tests) and `scripts/audit-v0.3.0.ts` (musical/DSP audit, PASS; results in `docs/QA-Evidence.md`).
  - Documentation pass: CHANGELOG candidate entry and stale v0.2.0 "MIT license retained" correction, README, AGENTS/CLAUDE, Architecture, Audio/Composition/Moods/Design, DATA, Development, Deployment, QA, QA-Evidence, Roadmap, Release and this record.
- **Independent reviews (2026-01-02 session, recorded 2027-01-02):** security/privacy audit (no blockers/majors; SW optional-cache MIME check tightened to anchored `text/plain|javascript` media types, `res.redirected` and basic/default response types; privacy copy refreshed), design/standards/PWA review (filled QA-Evidence, reconciled bundle figures, added canonical `docs/experience/direction.md`, clarified multi-tab update wording, skip-link 44 px safe-area target, 12 px coarse-pointer spacing, pressed brightness feedback, recorded EXP-MD5 omission), regression/code review (journey auto-advance clears saved-mix edit index, active-journey accessible name matches visible text, `searchText` omits absence clauses so "bass"/"percussion" match only moods that use them, `keep-scenes` prewarms the world pack only so legal notices stay strictly on-demand, docs corrections), musical/DSP verification (PASS on all 24 moods and 13 subdued moods; raised palette bass/percussion gain staging after old levels fell below the effective-change threshold on soft rhythmic moods — now bass −10.9 to −21.4 dB and percussion −9.9 to −23.7 dB on the seven rhythmic moods, with default peaks ≤ 0.23 and extreme peaks ≤ 0.49).
- **Conflicts resolved:** no textual merge conflicts; semantic reconciliations were identity palette grounding, duplicated safe-area CSS, mixer hint accuracy, Moods audit numbers, palette bass/percussion gain staging, and docs test counts/bundle figures.
- **Candidate preview and final verification:** see section 11 and the delivery report; production, `main`, tag `v0.2.0` and branch protection remained unchanged.

## 8. Blockers, risks and constraints

- **Bundle budget (resolved at integration):** core shell 172,629 / 180,000 gzip bytes after `/licenses.txt` was moved to on-demand optional caching; optional world pack 1,974 / 30,000. No new dependencies; no agent changed budgets.
- **Node version:** local Node 26.3.0; CI and Vercel use Node 24. Report any version-sensitive behavior.
- **Production drift:** production serves `main@75171aa` (v0.2.0 plus merged licensing/README maintenance commits), not the exact tag build. Recorded; not changed by v0.3.0 work.
- **Stale CHANGELOG line:** "MIT license retained" corrected in the v0.3.0 documentation pass without rewriting the rest of history.
- **Kovina v1.3.0:** published 2027-01-02 during the work; candidate reconciled at L0 — Recorded with level null and criteria unavailable pending tier 2–4 owner evidence (section 9).
- **Owner-accepted iOS limitations from v0.2.0** remain accepted. Agent 5's candidate refinements (synchronous Media Session refresh, absolute artwork URLs, foreground sleep-timer notice, launch_handler, iOS investigation notes) preserve the owner-confirmed audio-session/background path; physical re-verification is owner-only and pending.
- **No browser automation, screenshots, computer-use or subjective listening** by agents. All owner acceptance rows stay pending unless the owner records actual results.
- **Out-of-scope open PRs:** Dependabot #2/#3 remain untouched.

## 9. Kovina design brief — now published as Standards v1.3.0 (2027-01-02)

Coordination baseline fact (superseded): at coordination time the design and experience revision was an unpublished draft on `/home/spars/repos/kovina-standards-work` (branch `standards/design-experience-1.3`, commit `1a97d2324915f81f65cb7aee73284e054cbbebf8`).

**Integration fact (2027-01-02):** Kovina Standards **v1.3.0 were published on 2027-01-02** in the canonical `sparshsam/kovina` repository (`standards/VERSION.md` — "v1.3.0 — released 2027-01-02"; `standards/manifest.json` manifest/version `1.3.0`), superseding v1.2.0. The release integrated the design and experience standards and the Living Collection standards; `main` includes the publication commit `4c34575` merged via `7c495e3`.

Published content: `foundational/EXPERIENCE_STANDARD.md` (eight design disciplines Form, Motion, Material, Touch, Sound, Presence, Access, Performance with `EXP-D*` identifiers; application personality; generic-design prohibitions `EXP-X1`–`EXP-X24`; acceptance criteria `EXP-A1`–`EXP-A22`; `EXP-A-NO-OFFSET`; prohibited experience patterns); `shared/MOTION_INTERACTION_STANDARD.md` (motion hierarchy, canonical token defaults `EXP-MT1`–`EXP-MT6`, ambient procedural motion `EXP-MT7`–`EXP-MT9`, interaction defaults `EXP-MD1`–`EXP-MD10`, principles, sound, mathematics, technology hierarchy); `process/EXPERIENCE_GOVERNANCE.md` (L0 Recorded / L1 Accepted / L2 Exemplary adoption, `.kovina/experience.json` application record, exceptions, traceability, change control); `process/EXPERIENCE_REGRESSION_TESTING.md` (`EXP-T` methods and verification tiers); `protocols/KOVINA_DESIGN_LAB.md` (specification only, deferred, not built); `templates/EXPERIENCE_ACCEPTANCE.template.md`; reworked `platforms/PWA_STANDARD.md` §6 (contextual install guidance), §8 (safe-boundary updates), §13 (installed application experience `EXP-W1`–`EXP-W22`); updates to `DESIGN_PLAYBOOK.md` §12, `KOVINA_MANIFESTO.md`, `ACCESSIBILITY_STANDARD.md` §8, `PERFORMANCE_STANDARD.md` §4, `NAVIGATION_STANDARD.md`, `TESTING_STANDARD.md`; the collection standard; `scripts/check_standards.py`.

**OpenVibes reconciliation (Agent 6, 2027-01-02):** the candidate is documented against the published v1.3.0:

- Application record committed at `.kovina/experience.json`: `schema: kovina.experience/1`, `archetype: installed-pwa`, `standards_version: 1.3.0`, `level: null` (founder grants levels; L0 Recorded, L1/L2 not claimed), `direction` reference into `docs/Design.md`, `motion: { tokens: declared, set: canonical }`, `sound: off-by-default` (the instrument is user-initiated; never autoplay), all `EXP-A1`–`EXP-A22` criteria recorded `unavailable` with procedures and minimum tiers, `inspected: null`, `exceptions: []`, prohibited-pattern scan recorded (no prohibited pattern found in reviewed CSS/UI; tier-1 evidence in `tests/design.test.ts`).
- `docs/Design.md`, `AGENTS.md`/`CLAUDE.md`, `README.md`, `CONTRIBUTING.md`, `src/tokens.css` and `tests/design.test.ts` updated from the draft wording to the published v1.3.0 provenance, adoption level L0, compatible refinements, exceptions/non-applicable items and pending evidence.
- Applicable notes: ambient procedural visual worlds are opt-in, pause when hidden and become static under reduced motion; sound is the instrument itself (user-initiated, never autoplay; no UI sound effects); PWA install guidance is contextual and hidden when installed; the explicit apply-update flow is kept to protect playback (recorded exception against safe-boundary auto-update); offline/data expectations documented in `docs/DATA.md` and `docs/Design.md`.
- L1/L2 remain unclaimed until the owner completes the tier 2–4 evidence and the founder grants the level per `EXP-G1`/`EXP-G2`.

## 10. Release procedure (only after separate explicit owner approval)

Not to be performed during this phase. After the owner explicitly approves releasing v0.3.0:

1. Finalize docs (`CHANGELOG.md`, `docs/Release.md`, `docs/Roadmap.md`, `docs/QA.md`, `README.md`, `AGENTS.md`/`CLAUDE.md`), versions (`package.json`, in-app version) and release notes on the integration branch; rerun the full pipeline.
2. Open PR `integration/v0.3.0` → `main`; required `verify` check must pass; preserve branch protection (no relaxation should be needed: required check only, no review count). Merging to `main` deploys production from the release commit.
3. Create annotated tag `v0.3.0` from the release commit and publish the GitHub release with verified assets (source, dist, bundle, checksums) and a recovery package; never move or alter `v0.2.0`.
4. Verify production at `https://vibes.kovina.org/` (HTTP/headers, manifest, worklet, SW version, immutable assets, offline aliases) and reconfirm branch protection (`verify` strict, `enforce_admins`, no force push/deletion, no required review count).
5. Clean up merged feature branches/worktrees after integration; retain baseline and release history. Record owner acceptance in `docs/QA.md`/`docs/Release.md` only for tests actually performed by the owner.

## 11. Owner acceptance record and checklist

**Owner response (2027-01-02):** the owner **accepted the integrated v0.3.0 candidate and authorized its official release**. The individual checklist rows below were not individually recorded as signed off and are not marked passed; the two accepted v0.2.0 iOS limitations remain and Kovina experience adoption stays L0 — Recorded (level null).

**Candidate preview record (2027-01-02):** stable branch alias <https://openvibes-git-integration-v030-sparsh-sams-projects.vercel.app> (SSO-protected), serving the latest `integration/v0.3.0` commit; the integrated candidate was `e01f310` plus its documentation follow-up. `main`, tag `v0.2.0`, production and branch protection were untouched during candidate preparation; the release was then merged through the protected PR workflow and deployed from `main`.

Checklist used for acceptance:

- [ ] Preview loads (Vercel Authentication as owner); no console errors; app starts silent on Calm at 32% volume; Settings shows "v0.3.0 candidate".
- [ ] Listen: existing 24 moods play; pause/stop/timer/volume unchanged; **iPhone background playback and lock-screen play/pause still work**; Media Session metadata and artwork correct; foreground sleep-timer expiry shows "Sleep timer finished."
- [ ] Musical quality: representative moods and formerly confusing pairs sound distinct and coherent; long sessions (30+ minutes) show variation without fatigue or harshness; mood transitions are smooth with no clicks or pops; the 13 subdued moods remain clearly different from one another.
- [ ] Palette and bass/drums: the seven rhythmic moods (Energize, Hopeful, Curious, Determined, Sunlit, Majestic, Playful) show a subtle bass and percussion kit in the Mixer summary and in listening; quiet/restorative moods stay percussion-free; Grounded has a quiet sub-bass; the compact reverb adds space without mud; increasing Energy deepens bass/percussion/pad weight.
- [ ] Mixer: six character controls, 14 layers, world, tempo, time of day and display behave as documented; Space adds audible echo and reverb; hints match the heard result.
- [ ] Mood identity and journeys: Explore search finds moods by identity keywords/tags and "bass"/"percussion" only match moods that use them; related moods work; journey cards show name/duration/sequence; starting a journey loads the first mood without autoplay; journey progress/End journey works on Listen; segments auto-advance in rendered listening time (not wall-clock while paused); saving/editing a mix during a journey is not overwritten by auto-advance; manual mood changes end the journey.
- [ ] Design and accessibility: dark/light/system, dim, static, audio-only, reduced motion, keyboard-only navigation, visible focus, dialog Escape, screen-reader names/values, 44 px targets, contrast; layouts readable at phone, tablet and desktop widths.
- [ ] PWA and offline: install flow, offline launch after first load, offline `/privacy` and `/terms`, update notice + explicit apply preserves playback, clear offline cache, no third-party requests.
- [ ] Data: existing v0.2.0 saved mixes and backups load; v1 migration; export/import; erase local data; invalid backup rejection; no unexpected storage keys.
- [ ] Security/privacy: no accounts, telemetry or remote requests; CSP/security headers intact; no new permissions.
- [ ] Performance: bundle budgets hold; visuals smooth; memory/battery acceptable on device.
- [ ] Known limitations reviewed (v0.2.0 iOS limitations remain; any new documented limitations).
- [ ] Separate explicit approval given to release v0.3.0 (distinct from accepting the candidate preview).
