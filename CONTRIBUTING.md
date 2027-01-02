# Contributing to OpenVibes

Thank you for your interest in contributing. Read AGENTS.md (identical to CLAUDE.md) and docs/Development.md before starting.

## Code of Conduct

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold its standards.

## How to Contribute

1. **Fork** the repository, or branch from `main` (or from `integration/v0.3.0` for v0.3.0 candidate work) if you have write access.
2. **Create a branch** using the Kovina convention: `{type}/{description}` in lowercase with hyphens — types `feat`, `fix`, `refactor`, `chore`, `docs`, `release` (for example `feat/world-sunrise`).
3. **Make focused changes** — keep pull requests to one feature or fix; preserve architectural boundaries and the local-first, privacy-first constraints.
4. **Verify** — run `npm ci`, `npm run check` and `npm audit`; add regression tests for behavior changes and note data-compatibility impact.
5. **Submit a pull request** using the PR template with user impact and verification output.

## Development Setup

Use Node 24 and npm 11. See docs/Development.md for commands (`npm run dev` on port 5173, `npm run check`, `npm run preview` on port 4173). No environment variables are needed; `.env.example` documents this.

## Coding Standards

- Strict TypeScript, Prettier and Oxlint (all enforced by `npm run check`).
- Keep DSP kernels free of React and browser dependencies; validate all untrusted input through `src/data.ts`.
- Bundle budgets: core ≤ 180,000 gzip bytes excluding `sw.js`, `social-preview.png` and on-demand optional assets (`/assets/scenes-*`, `/licenses.txt`); optional world pack ≤ 30,000 gzip bytes.
- Update documentation (README, docs/) and CHANGELOG.md under `[Unreleased]` for user-visible changes (candidate branch work is summarized by the integration lead).

## Design Standards

- The design system is recorded in [docs/Design.md](docs/Design.md); tokens are declared once in `src/tokens.css` and imported by `src/style.css`. Components reference tokens by name and never introduce literal motion durations or easing curves (the continuous ambient canvas cycle is the documented exception).
- Keep existing colour roles (`--bg`, `--ink`, `--muted`, `--line`, `--mint`, `--accent`) and class names working; new styles belong in the owning stylesheet (`src/style.css` for core surfaces, `src/experience.css` for shell additions) and never redefine tokens or add external fonts/requests.
- Every motion has a category and a reduced-motion path; interactive targets are at least 44 px, focus is always visible, text is at least 12 px, and no rule removes outlines. Avoid decorative gradients, glassmorphism, backdrop filters and permanent `will-change`.
- Run `npm run check` (which includes `tests/design.test.ts`: tokens, motion defaults, contrast, accessibility rules, documentation links and AGENTS/CLAUDE parity). Owner browser, device and listening acceptance is never claimed from automation.
- Standards basis: published Kovina Standards v1.3.0 (released 2027-01-02), recorded at adoption level L0 — Recorded in `.kovina/experience.json` and docs/Design.md; L1/L2 are not claimed until the founder grants them after inspection.

## Commit Messages

```
{type}: {short description}

{optional body explaining motivation and reasoning}
```

Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`.

## Owner approval

- Merging into `main` follows branch protection (required `Verify` check) and owner approval. v0.2.0 is the latest official release; v0.3.0 is an **integration candidate awaiting owner acceptance** on `integration/v0.3.0` and is not released — branch v0.3.0 follow-up work from `integration/v0.3.0` and open pull requests against it.
- No publication, tag, release, domain change or production promotion without explicit owner authorization.
- Do not commit secrets, personal mixes, build output or recovery archives.

## Questions?

Open a GitHub issue (bug report or feature request template). Security matters go through SECURITY.md.
