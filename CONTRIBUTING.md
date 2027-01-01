# Contributing to OpenVibes

Thank you for your interest in contributing. Read AGENTS.md (identical to CLAUDE.md) and docs/Development.md before starting.

## Code of Conduct

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold its standards.

## How to Contribute

1. **Fork** the repository, or branch from `main` if you have write access.
2. **Create a branch** using the Kovina convention: `{type}/{description}` in lowercase with hyphens — types `feat`, `fix`, `refactor`, `chore`, `docs`, `release` (for example `feat/world-sunrise`).
3. **Make focused changes** — keep pull requests to one feature or fix; preserve architectural boundaries and the local-first, privacy-first constraints.
4. **Verify** — run `npm ci`, `npm run check` and `npm audit`; add regression tests for behavior changes and note data-compatibility impact.
5. **Submit a pull request** using the PR template with user impact and verification output.

## Development Setup

Use Node 24 and npm 11. See docs/Development.md for commands (`npm run dev` on port 5173, `npm run check`, `npm run preview` on port 4173). No environment variables are needed; `.env.example` documents this.

## Coding Standards

- Strict TypeScript, Prettier and Oxlint (all enforced by `npm run check`).
- Keep DSP kernels free of React and browser dependencies; validate all untrusted input through `src/data.ts`.
- Bundle budgets: core ≤ 180,000 gzip bytes excluding `sw.js`; optional world pack ≤ 30,000 gzip bytes.
- Update documentation (README, docs/) and CHANGELOG.md under `[Unreleased]` for user-visible changes.

## Commit Messages

```
{type}: {short description}

{optional body explaining motivation and reasoning}
```

Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`.

## Owner approval

- Merging into `main` follows branch protection (required `Verify` check) and owner approval. v0.2.0 feature development is frozen; keep changes focused on fixes, maintenance and documentation.
- No publication, tag, release, domain change or production promotion without explicit owner authorization.
- Do not commit secrets, personal mixes, build output or recovery archives.

## Questions?

Open a GitHub issue (bug report or feature request template). Security matters go through SECURITY.md.
