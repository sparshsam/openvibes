# Deployment and hosting

OpenVibes is a static Vite build served from Vercel. No server functions, databases, secrets or environment variables are required.

## Permanent infrastructure

| Item                  | Value                                                                                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GitHub repository     | https://github.com/sparshsam/openvibes (public)                                                                                                                                                                                            |
| Default branch        | `main` (v0.3.0 release commit; PR #1 v0.2.0 merged 2027-01-01, maintenance PRs #4/#5, v0.3.0 release PR merged 2027-01-02)                                                                                                                 |
| Baseline branch       | `baseline/v0.1.0-implementation` (`62307dd`) — historical recovery reference retained                                                                                                                                                      |
| Vercel project        | `openvibes` — `prj_vQANa8zYouqKVuPX0ySc51p1v6ZM`                                                                                                                                                                                           |
| Vercel team           | Sparsh Sam's projects — `team_yo1pKJ2giOUXt73HlPnKbkjb` (Hobby)                                                                                                                                                                            |
| Dashboard             | https://vercel.com/sparsh-sams-projects/openvibes                                                                                                                                                                                          |
| Git link              | `github/sparshsam/openvibes`, production branch `main`                                                                                                                                                                                     |
| Framework / output    | Vite, `npm run build`, `dist`                                                                                                                                                                                                              |
| Node runtime          | Vercel project set to 24.x (matches CI and repository docs; verified locally on 24/26)                                                                                                                                                     |
| Environment variables | None                                                                                                                                                                                                                                       |
| Deployment protection | Vercel Authentication (SSO), `all_except_custom_domains` — preview and deployment URLs redirect to login; production aliases and the custom domain are public                                                                              |
| Domain                | **`https://vibes.kovina.org` — ACTIVE**, serving the official **v0.3.0** release (attached and verified 2027-01-01; Let's Encrypt cert valid to 2027-04-01)                                                                                |
| Official release      | Tag `v0.3.0` on `main` (2027-01-02); v0.2.0 tag/release preserved unchanged. Production deployment built from the release commit; deployment ID/URL and verified assets recorded in the GitHub release notes and v0.3.0 recovery manifest. |

## Production deployments

- **Current production:** the v0.3.0 release deployment built from the tagged release commit on `main`, at `https://vibes.kovina.org/` and production Vercel aliases (service worker `openvibes-v0.3.0-66b743f987d0ce92`). Exact deployment ID/URL and verified production assets are recorded in the GitHub release notes and the v0.3.0 recovery manifest. The previous production deployment (v0.2.0 line, `openvibes-v0.2.0-3224237d07ac5471`) remains available for instant rollback; its ID is recorded in the same release notes and manifest.
- **Previous production (rollback target):** `dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE` — READY, production, https://openvibes-fur4rc1u7-sparsh-sams-projects.vercel.app/ (aliases `openvibes-cyan.vercel.app`, `openvibes-sparsh-sams-projects.vercel.app`). This was the initial direct upload automatically classified as production; it remains available for instant rollback.
- **Older previews:** `dpl_DS4hA1oSiZ6Rt8wLfp3RbVoHtpj2` and the branch previews `dpl_DW4jadZbruHzvWvKjtJKRvZms2KD`, `dpl_A24wBFppS4C2psccBYWSr1h548kd`, `dpl_G7KDsFufK2ga7CpdGU6oY7cwwWJR`, `dpl_HRUwYnzobhLqF4KLtD5rCJEcLvKd`, `dpl_FF5EjAsAnib53SJkTNY5gWARu6oC` (historical, preview target).

## Automatic production deployment (normal workflow)

Branch pushes and pull requests create preview deployments (SSO-protected). Merging a pull request into `main` deploys production automatically; the v0.3.0 release was deployed through this normal workflow after explicit owner approval. The temporary `git.deploymentEnabled.main = false` guard used while v0.2.0 awaited owner approval was removed in the authorized release commit; `vercel.json` now contains only framework output, security/caching headers and privacy/terms rewrites.

During v0.2.0 development the project-level `deploymentPolicy` was unavailable on Hobby (API returns 403 Pro/Enterprise only), which is why the repository-level guard was used. If a future release needs a freeze again, set `git.deploymentEnabled.main` to `false` in a guarded PR and remove it only in the authorized release PR.

## Release workflow

1. Branch from `main` using `{type}/{description}` (`feat/`, `fix/`, `docs/`, `chore/`).
2. Open a pull request. GitHub Actions `Verify` runs Prettier, Oxlint, 111 Node tests, strict TypeScript, Vite build, worklet/offline checks and `npm audit` with read-only permissions.
3. Vercel creates a preview deployment for the PR/branch (SSO-protected). Inspect build logs and headers.
4. Owner reviews and approves. Merge to `main` with the required `verify` check passing; Vercel deploys production from the merge commit.
5. Create the annotated tag (`vMAJOR.MINOR.PATCH`) and GitHub release from that commit, with verified assets.
6. Verify production: `https://vibes.kovina.org/` serves the release build, HTTPS/cert, HTTP→HTTPS redirect, headers, manifest, service worker version, worklet and immutable assets.

## Accessing previews on an iPhone

Branch and pull-request previews are protected by Vercel Authentication. On an iPhone, open the preview URL in Safari and sign in with the owner's Vercel account when redirected. Production (`https://vibes.kovina.org/`) is public and does not require sign-in.

## Rollback

- Point production back to the previous known-good production deployment without rebuilding:
  `vercel promote dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE --yes` (production-targeted deployments only), or
  `vercel rollback dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE`; or select a deployment in the Vercel dashboard → Deployments → Instant Rollback.
- The release artifact can be reconstructed from tag `v0.2.0` with `npm ci && npm run check`; release assets (source, production dist, Windows listening package, git bundle) are attached to the GitHub release and stored in the Windows recovery handover folder with SHA-256 checksums.
- After a rollback, `vibes.kovina.org` and the production aliases follow the promoted deployment; verify headers and `sw.js` version again.

## Domain — vibes.kovina.org (active)

The owner configured Cloudflare DNS (CNAME `vibes` → `cname.vercel-dns.com`, DNS only, TTL Auto). On 2027-01-01 the domain was attached to the existing `openvibes` project and verified true by Vercel. After the official release deployment it serves the v0.2.0 release.

| Check         | Result                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Public DNS    | `vibes.kovina.org` → `cname.vercel-dns.com` → Vercel IPs (66.33.60.67, 76.76.21.98)                                             |
| Vercel domain | `vibes.kovina.org` on project `prj_vQANa8zYouqKVuPX0ySc51p1v6ZM`, verified true, no redirect                                    |
| HTTP          | `http://vibes.kovina.org/` → 308 Permanent Redirect to HTTPS                                                                    |
| HTTPS         | `/` 200, HTTP/2, valid certificate (Let's Encrypt, CN vibes.kovina.org, valid 2027-01-01 → 2027-04-01), TLS 1.3, HSTS present   |
| Serving       | Official v0.2.0 release build from tag `v0.2.0` (verified after deployment; assets hashed/immutable)                            |
| Headers       | CSP, Referrer-Policy, Permissions-Policy, X-Content-Type-Options, Cache-Control no-cache on root/sw.js, immutable hashed assets |

Do not modify unrelated domains or projects. The domain is exempt from Vercel Authentication (`all_except_custom_domains`) and is public.
