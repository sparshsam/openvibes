# Security and privacy

## Reporting a vulnerability

Report security issues privately using GitHub private vulnerability reporting:
https://github.com/sparshsam/openvibes/security/advisories/new

Do not open a public issue for vulnerabilities. Include the version, platform/browser, a minimal synthetic reproduction and the impact. Keep personal backups and mix names out of public reports.

## Supported versions

| Version                          | Supported                                        |
| -------------------------------- | ------------------------------------------------ |
| 0.2.0 (current official release) | ✅ Supported — security fixes via patch releases |
| 0.1.0                            | No                                               |

OpenVibes v0.2.0 was released on 2027-01-01.

## Trust boundaries and data handling

OpenVibes processes untrusted JSON only through `src/data.ts`. Names render as text. Files over 500,000 bytes and strings over 250,000 code units are refused. Use HTTPS and enforce the headers in `public/_headers` and `vercel.json`. Only inline styles are permitted for dynamic visual parameters. No microphone, auth, remote scripts, telemetry or external API. The host receives ordinary requests for static assets including IP addresses. Its log retention requires operator review.

The origin owns plaintext localStorage (`openvibes`) and the service-worker shell cache. Anyone with access to that browser profile or same-origin script can read it. Avoid sensitive mix names. Backups are unencrypted. "Erase local data" removes preferences and mixes; "Clear offline cache" in Settings removes cached offline files. Exported files must be deleted separately. Multiple tabs can overwrite each other's changes. Browser cleanup or quota eviction can remove data. See docs/DATA.md.

Review lockfile changes and run `npm audit` before every release. Check license text for each new shipped package and update `scripts/licenses.mjs`. Keep release credentials outside source control; `.env*` files other than `.env.example` are ignored.
