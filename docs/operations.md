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

## After explicit approval only

Record manual results and commit ID. Review standards, domain, license, vulnerability channel, host logs and notices. Build cleanly with npm ci and npm run check. Archive dist and the previous known-good build. Publish dist atomically to a dedicated static root, for example a separate Cloudflare Pages project for vibes.kovina.org. Configure HTTPS, correct JS, webmanifest and font types, and verify public/_headers rules with curl -I. Serve index and sw.js with revalidation. Never rewrite missing assets to HTML. Do not deploy to the Kovina site project.

The service worker precaches same-origin files at install. The content hash changes with shell or worker source. Failed installs leave the previous version available. Updates wait for all controlled tabs to close, overriding the standard immediate activation recommendation to protect playback. Activation removes old OpenVibes caches. Check offline relaunch and update from the previous version. Roll back by restoring the whole previous artifact and revalidating sw.js and HTML. Preserve compatible backups before downgrading. Pushes, tagging, release posts, hosting and DNS each remain subject to owner authorization.
