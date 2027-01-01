# Project Standards

This project follows the Kovina ecosystem standards at:
https://github.com/sparshsam/kovina/tree/main/standards

Required reading before every session:

- KOVINA_MANIFESTO.md
- BRAND_GUIDELINES.md
- DESIGN_PLAYBOOK.md
- PRODUCT_ARCHITECTURE_PLAYBOOK.md

# OpenVibes by Kovina · engineering handover

**Mathematically generated sound. Mathematically generated worlds.** Build an original, accessible listening instrument that remains useful offline and with all graphics disabled. No accounts, analytics, advertising, remote synthesis, samples, health claims or paid infrastructure. Keep the MIT license (Kovina standards allow MIT). Read the latest Kovina standards (v1.2.0 as of 2027-01-01) before work. Verify privacy, security, accessibility, brand, PWA, repository and release requirements independently. Document any deviation. Keep this file byte-identical to AGENTS.md.

## Resume safely

- Start with `git status`, docs/Release.md and docs/QA.md. The 0.2.0 candidate at c7297dd (plus handover commit fc3bf6e and Kovina compliance commits) addresses the owner's v1 feedback about similar moods with 24 arrangements and eight procedural worlds. Preserve `feature/v0.2.0-generative-environments`, reviewed main cd02c1b, and baseline `baseline/v0.1.0-implementation` 62307dd. No stable approval, merge, release tag, public release, production promotion, DNS change or Kovina site edit without explicit owner authorization.
- **GitHub:** https://github.com/sparshsam/openvibes (public). Default branch `main`; development branch `feature/v0.2.0-generative-environments`; pull request #1 (draft → ready for review, unmerged). `main` carries a guard commit `chore: guard main from automatic production deployment…` adding `vercel.json` `git.deploymentEnabled.main = false` so Git pushes to main do NOT deploy production until a release is authorized. Remove/set true only in an authorized release PR. CI (`Verify`, read-only permissions) runs Prettier, Oxlint, 40 Node tests, strict TypeScript, Vite build, worklet/offline verification and `npm audit`.
- **Vercel:** reuse project `openvibes` (`prj_vQANa8zYouqKVuPX0ySc51p1v6ZM`) in team `team_yo1pKJ2giOUXt73HlPnKbkjb` (Hobby). Git is linked (`github/sparshsam/openvibes`, production branch `main`). Node runtime set to 24.x to match CI and docs. No environment variables, functions or databases. Existing deployments: production `dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE` (legacy direct upload; auto-assigned public alias `openvibes-cyan.vercel.app`) and preview `dpl_DS4hA1oSiZ6Rt8wLfp3RbVoHtpj2`. Deployment protection: Vercel Authentication `all_except_custom_domains` (preview/deployment URLs require login; the legacy production alias is public). Do not create a duplicate project. See docs/Deployment.md for rollback and domain (`vibes.kovina.org`) preparation.
- **Domain:** `vibes.kovina.org` is prepared but NOT attached and no DNS record exists. CNAME `vibes` → `cname.vercel-dns.com` (DNS-only) or A `76.76.21.21`, to be added only on owner authorization; the current Kovina Cloudflare token lacks DNS edit permission.

## Code and checks

- Use Node 24 and npm 11 (`npm ci`, `npm run check`, `npm audit`). `npm test` runs Node tests. `npm run dev` serves 5173. `npm run build` + `npm run preview` serves 4173. scripts/build.sh, test.sh, lint.sh wrap the same commands (`--help` supported). See docs/Development.md and .github/workflows/ci.yml.
- src/score.ts and arrangements.ts define harmonic paths, voicings, motifs and articulation. instruments.ts and nature.ts feed engine.ts. Keep the DSP kernel free of browser and React dependencies. worklet.ts owns sample processing and player.ts owns lifecycle. Audio timing must survive visual suspension.
- environment.ts resolves shared targets. random.ts algorithm 2 derives separate score, instrument, nature, interaction and visual streams. Preserve stable domain names and mix indices. data.ts validates and migrates backups. session.ts owns discovery and stale-tab checks. main.tsx and Customization.tsx handle interaction.
- World.tsx loads scenes.ts on demand. Landscape.tsx keeps Horizon in core. Preserve reduced motion, audio only, clean teardown, skip link, assertive error region and visible keyboard controls. scripts builds notices, cache inventories and processor checks; `scripts/generate-icons.js` derives all icons from the inline vector mark (canonical raster `assets/app-icon/icon-source.png`). Documented budgets: core ≤ 180,000 gzip bytes excluding sw.js and the crawler-only social-preview.png; optional pack ≤ 30,000 bytes.
- The service worker names caches `openvibes-v<version>-<hash>`, waits for tab closure by default, and offers an explicit "Apply update and reload" action (`skip-waiting` message) plus "Clear offline cache" in Settings. The `install` event intentionally does not call `skipWaiting()` automatically to protect active playback.
- The owner assigned independent graphical QA to Claude Code after recovery. Keep browser automation out of CI. Record browser findings in docs/QA-Evidence.md separately from the owner's subjective listening and physical-device acceptance.
- Prioritize blind mood comparisons, transitions, offline updates, stale tabs, accessibility and prolonged device tests before more content. Background audio can suspend, simultaneous writes can race, storage can be evicted and optional graphics require a prior download. Do not promise cross-device sample identity. Consult docs/Vision.md, Architecture.md, Environment-Architecture.md, Audio.md, Procedural-Visuals.md, Research.md, Roadmap.md, DATA.md and Deployment.md.

## Kovina Standards v1.2.0 compliance and documented deviations

Applied: MIT license retained; public repo with issue/PR templates, dependabot, SECURITY contact (private vulnerability reporting), CONTRIBUTING, SUPPORT, CHANGELOG format, README showroom; PascalCase docs plus Development/Deployment/DATA; tests under `tests/`; canonical icon + generator + favicon set; manifest scope/orientation/categories/`any maskable`; meta/OG/Twitter tags, robots, sitemap, `/privacy`, `/terms`, 404 page; accessibility fixes (skip link, rem type, ≥12px text, no bare `outline:none`, 44px targets, assertive errors, ≥3:1 line contrast); SW skip-waiting action, versioned cache names, clear-cache control; `.env` ignores, `.prettierrc`, script wrappers; CI npm cache; Vercel Node 24 + Git link + production guard.

Documented deviations (each with a remediation path in docs/DATA.md or below):

1. **PWA immediate activation:** `install` does not call `skipWaiting()` automatically; user-triggered "Apply update and reload" is provided and old tabs are protected by default. Revisit with owner if immediate activation is preferred.
2. **Localization:** English-only UI; no locale files or RTL logical-property conversion yet (LOCALIZATION_STANDARD). Remediation: extract strings to locale files in a dedicated release.
3. **Routing/deep links & in-app footer compliance:** the five primary surfaces remain state-based views (`useState`) with no URL routes/history; privacy/terms/404 are static pages. No persistent footer wordmark/legal strip inside the app. Remediation: route/deep-link refactor proposal before 0.3.0.
4. **Data storage:** import replaces rather than merges by default; hard delete without 30-day window; no usage meter or audit log (see docs/DATA.md). Remediation: optional merge mode and recovery bin.
5. **CI browser/performance gates:** no Lighthouse/Web Vitals job in CI (browser work intentionally kept out of CI; manual QA in docs/QA-Evidence.md). Bundle budgets remain enforced. Remediation: optional Lighthouse CI job once stable and public.
6. **Coverage:** 40 Node tests cover DSP scheduling, domains, bounds, migration, storage conflicts, worker simulation and world math; no coverage percentage threshold or React component test harness yet.
7. **Baseline branch name** `baseline/v0.1.0-implementation` predates the standard branch-type list and is preserved for history.
