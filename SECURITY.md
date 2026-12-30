# Security and privacy

Report security issues privately to the maintainer via GitHub private vulnerability reporting when enabled. Before publication, notify the owner directly. Include version, platform, minimal synthetic reproduction and impact. Keep personal backups and vulnerabilities out of public issues.

The candidate processes untrusted JSON only through data.ts. Names render as text. Files over 500,000 bytes and strings over 250,000 code units are refused. Use HTTPS and enforce public/_headers. Only inline styles are permitted for dynamic visual parameters. No microphone, auth, remote scripts, telemetry or external API. The host receives ordinary requests for static assets including IP addresses. Its log retention requires operator review.

The origin owns plaintext localStorage and shell cache. Anyone with access to that browser profile or same-origin script can read it. Avoid sensitive mix names. Backups are unencrypted. Settings erases preferences and mixes. Clear site data to remove the offline cache too. Exported files must be deleted separately. Multiple tabs can overwrite each other's changes. Browser cleanup or quota eviction can remove data.

Review lockfile changes and run npm audit before every release. Check license text for each new shipped package and update scripts/licenses.mjs. Keep release credentials outside source control.
