# OpenVibes v0.3.0 — Integration Coordination

**Status:** Active — coordination baseline published 2027-01-02.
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
- **Kovina standards:** published **v1.2.0** in `/home/spars/repos/kovina/standards`. The design and experience revision **v1.3.0 is unpublished** and exists only on branch `standards/design-experience-1.3` at `1a97d2324915f81f65cb7aee73284e054cbbebf8` in worktree `/home/spars/repos/kovina-standards-work` (see section 9).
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

Theme: deepen the musical system and its identity, align the experience with the unpublished Kovina design and experience draft where that does not conflict with owner-accepted v0.2.0 behavior, and preserve local-first operation, offline PWA behavior and iPhone background playback. v0.3.0 is an integration candidate until the owner approves a separate release.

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

## 8. Blockers, risks and constraints

- **Bundle headroom:** the baseline core shell is 172,555 of 180,000 gzip bytes, leaving 7,445 bytes. New code must be lean; no new dependencies; report measured deltas. If the budget cannot hold, stop and raise it with Agent 6 — do not change budgets or `scripts/shell.mjs` limits unilaterally.
- **Node version:** local Node is 26.3.0; CI and Vercel use 24. Report any version-sensitive behavior.
- **Production drift:** production currently serves `main@75171aa` (v0.2.0 plus merged licensing/README commits), not the exact tag build. Recorded; not changed by v0.3.0 work.
- **Stale CHANGELOG line:** "MIT license retained" in the v0.2.0 bullet remains from before PR #4; Agent 6/Agent 1 fix in the v0.3.0 pass without rewriting history.
- **Unpublished design brief:** v1.3.0 is a draft on a feature branch, not published; all documentation must say so (section 9).
- **Owner-accepted iOS limitations from v0.2.0** (system previous/next unreliable; lock-screen media-player tap does not reopen OpenVibes) remain accepted. Agents must not regress owner-confirmed iPhone background playback and system play/pause; physical verification is owner-only.
- **No browser automation, screenshots, computer-use or subjective listening** by agents. All owner acceptance rows stay pending unless the owner records actual results.
- **Shared repository hazards:** isolated worktrees, shared stash stack (avoid stash), never commit secrets, never touch `main`/tag/production/DNS/branch protection.
- **Out-of-scope open PRs:** Dependabot #2/#3 remain untouched.

## 9. Unpublished Kovina design brief (v1.3.0 draft)

Verified facts for accurate documentation:

- Source: `/home/spars/repos/kovina-standards-work` (worktree of `/home/spars/repos/kovina`), branch `standards/design-experience-1.3`, final commit `1a97d2324915f81f65cb7aee73284e054cbbebf8`; not merged into kovina `main`, not published, no release or tag.
- Proposed standards **v1.3.0** content: new `foundational/EXPERIENCE_STANDARD.md` (eight design disciplines — Form, Motion, Material, Touch, Sound, Presence, Access, Performance — with `EXP-D*` identifiers, application personality, generic-design prohibitions, five-star acceptance criteria `EXP-A1`–`EXP-A22`, the `EXP-A-NO-OFFSET` rule, prohibited experience patterns); new `shared/MOTION_INTERACTION_STANDARD.md` (motion hierarchy and approved canonical motion token defaults `EXP-MT1`–`EXP-MT6`, ambient procedural motion `EXP-MT7`–`EXP-MT9`, interaction defaults `EXP-MD1`–`EXP-MD10`, interaction engineering principles, sound, mathematics as design foundation, technology hierarchy); new `process/EXPERIENCE_GOVERNANCE.md` (three adoption levels L0 Recorded / L1 Accepted / L2 Exemplary, next-touch rule, `.kovina/experience.json` record, exceptions, traceability); new `process/EXPERIENCE_REGRESSION_TESTING.md` (`EXP-T1`–`EXP-T11` methods, verification tiers); new `protocols/KOVINA_DESIGN_LAB.md` (specification only, not built); new `templates/EXPERIENCE_ACCEPTANCE.template.md`; reworked `platforms/PWA_STANDARD.md` §6 (contextual install guidance, no three-session obligation), §8 (safe-boundary updates preserving work), §13 (installed application experience `EXP-W1`–`EXP-W22`); updates to `DESIGN_PLAYBOOK.md` §12, `KOVINA_MANIFESTO.md`, `ACCESSIBILITY_STANDARD.md` §8, `PERFORMANCE_STANDARD.md` §4, `NAVIGATION_STANDARD.md`, `TESTING_STANDARD.md`; documentation checker `scripts/check_standards.py`. The handoff report records deferred items (Design Lab, OpenAudit experience category, OpenForge seeding) and that no application was rated.
- OpenVibes relationship: the repository baseline is documented against **published v1.2.0**. The v1.3.0 draft is a reference/aspirational standard for v0.3.0 alignment; Agent 1 records the adoption level, compatible refinements and exceptions in `docs/Design.md` and `AGENTS.md`/`CLAUDE.md`. Applicable notes: ambient procedural visual worlds are opt-in, pause when hidden and become static under reduced motion; sound is the instrument itself (user-initiated, never autoplay; no UI sound effects); PWA install guidance stays non-disruptive and updates keep the explicit apply flow to protect playback; offline/data expectations are documented in `docs/DATA.md`. Never describe v1.3.0 as published or claim compliance with an unreleased standard.

## 10. Release procedure (only after separate explicit owner approval)

Not to be performed during this phase. After the owner explicitly approves releasing v0.3.0:

1. Finalize docs (`CHANGELOG.md`, `docs/Release.md`, `docs/Roadmap.md`, `docs/QA.md`, `README.md`, `AGENTS.md`/`CLAUDE.md`), versions (`package.json`, in-app version) and release notes on the integration branch; rerun the full pipeline.
2. Open PR `integration/v0.3.0` → `main`; required `verify` check must pass; preserve branch protection (no relaxation should be needed: required check only, no review count). Merging to `main` deploys production from the release commit.
3. Create annotated tag `v0.3.0` from the release commit and publish the GitHub release with verified assets (source, dist, bundle, checksums) and a recovery package; never move or alter `v0.2.0`.
4. Verify production at `https://vibes.kovina.org/` (HTTP/headers, manifest, worklet, SW version, immutable assets, offline aliases) and reconfirm branch protection (`verify` strict, `enforce_admins`, no force push/deletion, no required review count).
5. Clean up merged feature branches/worktrees after integration; retain baseline and release history. Record owner acceptance in `docs/QA.md`/`docs/Release.md` only for tests actually performed by the owner.

## 11. Owner acceptance checklist (candidate preview)

The preview URL is supplied by Agent 6 in the checkpoint report. Owner, please verify in your browser/devices:

- [ ] Preview loads (Vercel Authentication as owner); no console errors; app starts silent.
- [ ] Listen: existing 24 moods play; pause/stop/timer/volume unchanged; **iPhone background playback and lock-screen play/pause still work**; Media Session metadata correct.
- [ ] Musical quality: representative moods and formerly confusing pairs sound distinct and coherent; long sessions (30+ minutes) show variation without fatigue or harshness; mood transitions are smooth with no clicks or pops.
- [ ] Mixer: six character controls, 14 layers, world, tempo, time of day and display behave as documented; hints remain accurate.
- [ ] Mood identity and journeys: Explore search finds moods by identity keywords/tags; related moods work; journeys start/pause/stop and auto-advance at segment boundaries with accurate timeline/progress.
- [ ] Design and accessibility: dark/light/system, dim, static, audio-only, reduced motion, keyboard-only navigation, visible focus, dialog Escape, screen-reader names/values, 44 px targets, contrast; layouts readable at phone, tablet and desktop widths.
- [ ] PWA and offline: install flow, offline launch after first load, offline `/privacy` and `/terms`, update notice + explicit apply preserves playback, clear offline cache, no third-party requests.
- [ ] Data: existing v0.2.0 saved mixes and backups load; v1 migration; export/import; erase local data; invalid backup rejection; no unexpected storage keys.
- [ ] Security/privacy: no accounts, telemetry or remote requests; CSP/security headers intact; no new permissions.
- [ ] Performance: bundle budgets hold; visuals smooth; memory/battery acceptable on device.
- [ ] Known limitations reviewed (v0.2.0 iOS limitations remain; any new documented limitations).
- [ ] Separate explicit approval given to release v0.3.0 (distinct from accepting the candidate preview).
