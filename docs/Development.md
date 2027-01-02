# Development, verification and deployment

Use Node 24 and npm 11. From the repository root run:

```sh
npm ci
npm run dev -- --host 127.0.0.1 --strictPort
```

Visit http://127.0.0.1:5173/. For owner testing use the production build in a separate origin:

```sh
npm run check
npm audit
npm run preview -- --host 127.0.0.1 --strictPort
```

Visit http://127.0.0.1:4173/. Production enables offline registration. Preview does not emulate Cloudflare response headers. For phone tests use an owner-controlled HTTPS origin. Stop either server with Ctrl+C.

npm test runs the Node test suite (111 tests on the v0.3.0 candidate; the long-duration composition and DSP suites make a full run take roughly 3–4 minutes). npm run check checks Prettier, Oxlint, tests, strict TypeScript, Vite, generated offline inventory, budget and built processor lifecycle. npx prettier --write . formats sources. Review git diff --check and git status. CI runs the same checks with read-only access. No browsers in automation.

For the v0.3.0 candidate, run the non-browser musical/DSP audit with:

```sh
node --experimental-strip-types scripts/audit-v0.3.0.ts
```

It analyses all 24 moods (15-minute production-cadence traces, 6 s renders at 24 kHz, sustained 45 s/120 s runs at 16 kHz) and prints a per-mood table; results are recorded in docs/QA-Evidence.md.

## Development preview

GitHub is the normal source of deployments: branches and pull requests create preview deployments in the linked Vercel project, and a merge to `main` deploys production automatically after CI/PR checks (see docs/Deployment.md). Official v0.2.0 was released from tag `v0.2.0` on 2027-01-01. v0.3.0 is an unreleased integration candidate on `integration/v0.3.0` (2027-01-02) awaiting owner acceptance; pushing `integration/v0.3.0` creates an SSO-protected preview from the existing project without touching `main` or production. Verification commands: `npm ci`, `npm run check`, `npm audit`; CI runs the same on Node 24.

Use the owner’s openvibes project on the Vercel Hobby team. Build with Node 24 using vercel.json and publish only dist. No secrets, server functions or databases. Prefer feature branch previews, never promote or change DNS. Push feature branches/PRs for previews; only merged `main` commits deploy production (v0.2.0 release flow). Verify authenticated GET responses for root, worklet, entry script, styles, manifest, sw.js and optional scenes. Inspect CSP, no-cache worker and immutable hashed assets. Recheck permissions and remove temporary access when acceptance ends.

The core cache excludes `scenes-*.js` and `/licenses.txt`: optional worlds are cached on first successful JavaScript fetch (and `keep-scenes` retention prewarms the world pack) while `/licenses.txt` is cached on first open (text/plain response). Offline use depends on prior successful caching and available browser storage. A new build may require reloading optional assets online. No forced activation during playback. The compact notice can be deferred and applying while playing or in a dialog asks for confirmation.

## Official deployment after separate approval only

Record manual results and commit ID. Review standards, domain, license, vulnerability channel, host logs and notices. Build cleanly with npm ci and npm run check. Archive dist and the previous known-good build. Publish dist atomically to a dedicated static root, for example a separate Cloudflare Pages project for vibes.kovina.org. Configure HTTPS, correct JS, webmanifest and font types, and verify public/_headers rules with curl -I. Serve index and sw.js with revalidation. Never rewrite missing assets to HTML. Do not deploy to the Kovina site project.

The service worker precaches same-origin files at install. The content hash changes with shell or worker source. Failed installs leave the previous version available. Without user action, waiting updates do not activate until controlled tabs close; the explicit "Apply update and reload" action activates the new worker after confirmation when playing or in a dialog (other tabs load the new build on next reload). This preserves playback over the standard immediate-activation recommendation. Activation removes old OpenVibes caches. Check offline relaunch and update from the previous version. Roll back by restoring the whole previous artifact and revalidating sw.js and HTML. Preserve compatible backups before downgrading. Pushes, tagging, release posts, hosting and DNS each remain subject to owner authorization.

## Historical 0.1.0 recovery

These commands refer only to the earlier archive. Copy the entire handover ZIP out of the temporary workspace using the file link and Save as on supported clients. Keep a second copy on durable storage. The original files remain unchanged. The review bundle contains both the original commit and later documentation, with a local baseline branch. A source ZIP omits history, ignored dependencies and build output. The production ZIP contains the ready-to-serve dist directory. No remote repository is required.

From a fresh directory with the handover ZIP, use a POSIX shell and Python 3. On macOS substitute shasum -a 256 -c SHA256SUMS for sha256sum.

```sh
python3 -m zipfile -e openvibes-handover.zip handover
cd handover
sha256sum -c SHA256SUMS
git clone -b main ./openvibes-review.bundle openvibes
cd openvibes
git remote remove origin
git fsck --full
git status --short --branch
git branch baseline/v0.1.0-implementation 62307dde4183cabacc469df43ca02ca6119ad051
git diff --name-only 62307dd HEAD
```

Only Markdown should differ. The local clone temporarily names the bundle origin. Removing that local reference changes no server. Use the Node instructions above for development or the production preview. For a separate exact baseline checkout from this clone:

```sh
git worktree add --detach ../openvibes-baseline 62307dde4183cabacc469df43ca02ca6119ad051
```

Alternatively, from handover use these independent restoration options in fresh directories:

```sh
git clone ./openvibes-0.1.0.bundle original
git -C original fsck --full
python3 -m zipfile -e openvibes-source.zip original-source
python3 -m zipfile -e openvibes-review-source.zip reviewed-source
python3 -m zipfile -e openvibes-dist.zip candidate
python3 -m http.server 4173 --bind 127.0.0.1 --directory candidate/dist
```

Open http://127.0.0.1:4173/ for the archived candidate. This local static server requires no npm install and does not apply hosting headers. Use a clean browser profile or origin when comparing builds to avoid an older service worker. Rebuilding from source needs npm registry access or an already populated dependency cache. No personal mixes are part of these archives.
