# Data and storage

OpenVibes is local-first. It has no backend, accounts, sync or third-party data services. All user data stays in the browser origin.

## Data classification

| Data                                             | Where                                            | Contains personal data                                   | Notes                                                                                                                                                                                                                                                       |
| ------------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preferences and saved mixes                      | `localStorage["openvibes"]` (JSON, `version: 2`) | Possibly — mix names can contain anything the user types | Plaintext. Max 100 mixes, mix names ≤ 60 characters.                                                                                                                                                                                                        |
| Exported backup                                  | User-chosen JSON file (`openvibes.json`)         | Same as stored data                                      | Unencrypted; the user controls where it goes.                                                                                                                                                                                                               |
| Offline shell, optional worlds and legal notices | Cache API (`openvibes-v<version>-<hash>` caches) | No                                                       | Static application files only. Optional worlds are cached on first successful use (or by keep-scenes retention) and `/licenses.txt` on first open; neither is cached at install. Cleared by "Clear offline cache" in Settings or browser site-data removal. |
| Service-worker registration                      | Browser-managed                                  | No                                                       | Removed by clearing site data.                                                                                                                                                                                                                              |

No telemetry, analytics, health data, geolocation, audio recordings or device identifiers are collected. Time-of-day adaptation uses the local clock only. v0.3.0 adds no new storage keys: journeys are session-only, and identity/palette/journey modules are read-only derived data.

## Schema and migration

- Current schema: `version: 2` (see `src/data.ts`). Fields: `current` mix, `saved` mix list, appearance (`Dark`/`Light`/`System`), motion (`System`/`Static`), `eco`, `volume`, `fade`, `minutes`, and default listening settings.
- Version 1 snapshots migrate on read: names, ordered controls, enable flags and levels are retained with world `Horizon` and seed 42. Version 0 recovers the current mix. Legacy audio is not guaranteed to match v2 samples.
- Validation bounds: backup file ≤ 500,000 bytes; strings ≤ 250,000 code units; unknown/unsafe values are rejected or clamped. Invalid backups show an error and leave existing data untouched.
- Corrupt or unavailable localStorage falls back to defaults with a visible warning; the app still starts.

## Export and import

- Export: Settings → "Export backup" downloads the current state as `openvibes.json`.
- Import: Settings → "Import backup" validates the JSON, asks for confirmation, then **replaces** all preferences and mixes.
- Known deviation: DATA_STORAGE_STANDARD §8 asks for merge-by-default with a replace option. OpenVibes import is replace-only by design to avoid silently mixing libraries from different devices. Remediation: add a merge mode with conflict reporting in a future release. Back up before importing.

## Retention and deletion

- Saved mixes are kept until the user deletes them, or browser storage is cleared/evicted.
- "Erase local data" resets preferences and mixes immediately (hard delete after confirmation). There is no 30-day soft-delete window or local audit log; both are documented deviations from DATA_STORAGE_STANDARD §14/§20, proportionate to a single-purpose local instrument with at most 100 mixes. Remediation if needed: recycle-bin list in localStorage with expiry.
- "Clear offline cache" removes OpenVibes caches and requires a reload/online visit to re-cache.
- Exported files are outside the application's control and must be deleted separately.

## Storage limits and failure handling

- Saving failures (quota, private mode, storage disabled) show an error and advise exporting a backup.
- Concurrent tab writes are guarded by a snapshot comparison; a stale tab refuses to overwrite external edits and asks the user to reload.
- There is no storage-usage meter; the UI enforces the 100-mix limit and reports save failure. DATA_STORAGE_STANDARD §19 (80% usage warning) is a documented gap.

## Offline cache

The service worker precaches the same-origin shell after install; optional world graphics are cached after first successful JavaScript fetch (the keep-scenes retention action prewarms the world pack), and `/licenses.txt` (GPL and third-party notices) is cached after first successful open with a text/plain response. Without user action, update activation waits for old tabs to close to protect active playback; choosing "Apply update and reload" activates the new worker immediately for the origin after confirmation when playing or in a dialog, and other open tabs load the new build on their next reload. See docs/Architecture.md, docs/Development.md and docs/Deployment.md.
