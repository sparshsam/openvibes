# OpenVibes by Kovina

0.1.0 is a local implementation awaiting owner QA. Resume by reading git status, docs/release.md and docs/qa.md. Consult the latest https://github.com/sparshsam/kovina/tree/main/standards before changing conventions. Keep CLAUDE.md identical.

- Node 24. Run npm ci, npm run check and npm audit. npm test runs Node only. npm run dev serves on 5173. npm run build and npm run preview serve the production candidate on 4173. See docs/operations.md.
- Strict TypeScript, Prettier, Oxlint. Keep score.ts, nature.ts, engine.ts and data.ts under src independent of React and browser APIs. Bound DSP costs and validate external data. worklet.ts processes frames, player.ts owns context lifetime. main.tsx connects controls and storage. Landscape.tsx and style.css own visual presentation. scripts builds the offline inventory from dist and verifies compiled output. public holds icons, headers and manifest.
- Preserve offline ownership, simple listening controls, local typography, dark and light themes, keyboard support and optional motion. See docs/architecture.md and docs/audio.md for contracts. No telemetry, remote assets or audio services.
- Only the product owner may run graphical, interactive, browser, screenshot, visual or listening tests. No browser automation. Use offline numerical tests and static analysis. Device routing, lock screen, background continuity, battery and perceived quality are outstanding. Start with owner findings and add regression tests. No push, publication, tag, DNS or deployment without explicit authorization.

## Review handover

The immutable implementation reference is 62307dde4183cabacc469df43ca02ca6119ad051. The local baseline/v0.1.0-implementation branch points there. Later review commits change Markdown only. See docs/operations.md for portable restoration.

Read docs/vision.md for product direction, docs/architecture.md and docs/audio.md for actual behavior and test gaps, docs/environment-architecture.md and docs/procedural-visuals.md for proposals, docs/research.md for evidence and licensing, and docs/roadmap.md for sequence. No 0.2.0 work is authorized. Preserve v1 array order, the 180,000-byte gzip ceiling and the separation of audio scheduling from graphics. Prioritize owner acceptance. Document defects and obtain a separate implementation mandate before fixing them.
