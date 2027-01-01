# Deployment and hosting

OpenVibes is a static Vite build served from Vercel. No server functions, databases, secrets or environment variables are required.

## Permanent infrastructure

| Item                  | Value                                                                                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GitHub repository     | https://github.com/sparshsam/openvibes (public)                                                                                                                                                                                            |
| Default branch        | `main`                                                                                                                                                                                                                                     |
| Development branch    | `feature/v0.2.0-generative-environments` (pull request #1, unmerged)                                                                                                                                                                       |
| Baseline branch       | `baseline/v0.1.0-implementation` (`62307dd`)                                                                                                                                                                                               |
| Vercel project        | `openvibes` — `prj_vQANa8zYouqKVuPX0ySc51p1v6ZM`                                                                                                                                                                                           |
| Vercel team           | Sparsh Sam's projects — `team_yo1pKJ2giOUXt73HlPnKbkjb` (Hobby)                                                                                                                                                                            |
| Dashboard             | https://vercel.com/sparsh-sams-projects/openvibes                                                                                                                                                                                          |
| Git link              | `github/sparshsam/openvibes`, production branch `main`                                                                                                                                                                                     |
| Framework / output    | Vite, `npm run build`, `dist`                                                                                                                                                                                                              |
| Node runtime          | Vercel project set to 24.x (matches CI and repository docs; verified locally on 24/26)                                                                                                                                                     |
| Environment variables | None                                                                                                                                                                                                                                       |
| Deployment protection | Vercel Authentication (SSO), `all_except_custom_domains` — preview and deployment URLs redirect to login; the auto-assigned production alias `openvibes-cyan.vercel.app` is publicly reachable as inherited from the initial direct upload |
| Domain                | **`https://vibes.kovina.org` — ACTIVE** (attached 2027-01-01, verified; see below)                                                                                                                                                         |

## Existing deployments (inherited from Codex direct uploads, 2027-01-01)

| Deployment ID                      | Target     | State | URL                                                                                                                                             |
| ---------------------------------- | ---------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE` | production | READY | https://openvibes-fur4rc1u7-sparsh-sams-projects.vercel.app/ (aliases `openvibes-cyan.vercel.app`, `openvibes-sparsh-sams-projects.vercel.app`) |
| `dpl_DS4hA1oSiZ6Rt8wLfp3RbVoHtpj2` | preview    | READY | https://openvibes-1gaq9rkrh-sparsh-sams-projects.vercel.app/                                                                                    |

The first direct upload was automatically classified as production even though no stable release was authorized. It is preserved as the current production deployment. Connecting GitHub did not create any deployment or change production.

## No automatic production promotion

`main` carries `vercel.json` with `git.deploymentEnabled.main = false`. Pushes to `main` therefore do **not** deploy production while no release is approved. Pushes to other branches and pull requests produce preview deployments normally. Project-level deployment policies and `deploymentPolicy` are Pro-only (Hobby returns 403), so the repository config is the guard.

**On release authorization:** in the release pull request, set `git.deploymentEnabled.main` to `true` (or remove the `git` block), merge to `main`, verify the production deployment build, then promote/validate. Do not remove the guard before authorization.

## Accessing previews on an iPhone

Branch and pull-request previews are protected by Vercel Authentication. On an iPhone, open the preview URL from PR #1 (or the latest `feature/v0.2.0-generative-environments` deployment) in Safari and sign in with the owner’s Vercel account when redirected; the preview then loads normally. Production (`openvibes-cyan.vercel.app`) remains the inherited direct upload and does **not** include new branch changes. Never remove the `main` deployment guard or promote the preview to test it.

## Workflow

1. Branch from `main` using `{type}/{description}` (`feat/`, `fix/`, `docs/`, `chore/`).
2. Open a pull request. GitHub Actions `Verify` runs Prettier, Oxlint, 40 Node tests, strict TypeScript, Vite build, worklet/offline checks and `npm audit` with read-only permissions.
3. Vercel creates a preview deployment for the PR/branch (SSO-protected). Inspect build logs and headers.
4. Owner reviews and approves. Merging to `main` is blocked from auto-deploying production by the guard above.

## Rollback

- Point production back to the known-good deployment without rebuilding:
  `vercel promote dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE --yes` (production-targeted deployments only), or
  `vercel rollback dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE`.
- Alternatively use the Vercel dashboard → Deployments → Instant Rollback.
- The static artifact can be rebuilt deterministically from the tagged commit after `npm ci && npm run check`.

## Domain — vibes.kovina.org (active)

The owner configured Cloudflare DNS (CNAME `vibes` → `cname.vercel-dns.com`, DNS only, TTL Auto). On 2027-01-01 the domain was attached to the existing `openvibes` project and verified true by Vercel.

| Check         | Result                                                                                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public DNS    | `vibes.kovina.org` → `cname.vercel-dns.com` → Vercel IPs (66.33.60.67, 76.76.21.98)                                                                                                            |
| Vercel domain | `vibes.kovina.org` on project `prj_vQANa8zYouqKVuPX0ySc51p1v6ZM`, verified true, no redirect                                                                                                   |
| HTTP          | `http://vibes.kovina.org/` → 308 Permanent Redirect to HTTPS                                                                                                                                   |
| HTTPS         | `/` 200, HTTP/2, valid certificate (Let's Encrypt, CN vibes.kovina.org, valid 2027-01-01 → 2027-04-01), TLS 1.3, HSTS present                                                                  |
| Serving       | Existing **production deployment `dpl_BdpGPYfJ9cnZQhxTmqkDJwcT8XtE`** (asset `index-BHkODQGP.js`, unchanged); preview/PR changes are NOT on the domain until an authorized release is promoted |
| Headers       | CSP, Referrer-Policy, Permissions-Policy, X-Content-Type-Options, Cache-Control no-cache on root                                                                                               |

Do not modify unrelated domains or projects. The domain is exempt from Vercel Authentication (`all_except_custom_domains`), so it is public and currently shows the pre-acceptance production build until owner approval and promotion of the refined candidate.
