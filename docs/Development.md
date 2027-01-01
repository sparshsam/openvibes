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

npm test runs Node tests. npm run check checks Prettier, Oxlint, tests, strict TypeScript, Vite, generated offline inventory, budget and built processor lifecycle. npx prettier --write . formats sources. Review git diff --check and git status. CI runs the same checks with read-only access. No browsers in automation.

## Development preview

GitHub is the normal source of deployments: pushes to `feature/v0.2.0-generative-environments` and pull requests create preview deployments in the linked Vercel project; `main` is guarded from automatic production deployment until a release is authorized (see docs/Deployment.md). Verification commands: `npm ci`, `npm run check`, `npm audit`; CI runs the same on Node 24.

Use the owner’s openvibes project on the Vercel Hobby team. Build with Node 24 using vercel.json and publish only dist. No secrets, server functions or databases. Prefer feature branch previews, never promote or change DNS. If Git access is missing a source-file upload can build the same candidate. Check the reported target because Vercel may treat the first deployment as production. Verify authenticated GET responses for root, worklet, entry script, styles, manifest, sw.js and optional scenes. Inspect CSP, no-cache worker and immutable hashed assets. Recheck permissions and remove temporary access when acceptance ends.

The core cache excludes scenes-*.js. First successful use requests retention of that version's world pack. Offline use depends on prior successful caching and available browser storage. A new build may require reloading optional scenes online. No forced activation during playback. The compact notice can be deferred.

## Official deployment after separate approval only

Record manual results and commit ID. Review standards, domain, license, vulnerability channel, host logs and notices. Build cleanly with npm ci and npm run check. Archive dist and the previous known-good build. Publish dist atomically to a dedicated static root, for example a separate Cloudflare Pages project for vibes.kovina.org. Configure HTTPS, correct JS, webmanifest and font types, and verify public/_headers rules with curl -I. Serve index and sw.js with revalidation. Never rewrite missing assets to HTML. Do not deploy to the Kovina site project.

The service worker precaches same-origin files at install. The content hash changes with shell or worker source. Failed installs leave the previous version available. Updates wait for all controlled tabs to close, overriding the standard immediate activation recommendation to protect playback. Activation removes old OpenVibes caches. Check offline relaunch and update from the previous version. Roll back by restoring the whole previous artifact and revalidating sw.js and HTML. Preserve compatible backups before downgrading. Pushes, tagging, release posts, hosting and DNS each remain subject to owner authorization.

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
