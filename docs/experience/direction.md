# OpenVibes — experience direction

**Status:** v0.3.0 release (2027-01-02). This is the application-specific experience direction required by the published Kovina Standards v1.3.0 (`EXP-G10`). It references the standards and does not restate them; the wider design system record is [../Design.md](../Design.md) and the application record is [`.kovina/experience.json`](../../.kovina/experience.json).

## Metaphor

A living instrument and a window onto a generated place — sound and light produced locally, never streamed. OpenVibes is not a music player, a library browser or a dashboard; it is an instrument you inhabit, where every note and pixel is computed by your device and the environment is a place to rest, read, work or sleep in.

## Audience and use

Listeners resting, reading, working or sleeping; phone-first, one-handed, often offline; desktop is an expansion of the same instrument. Five peer destinations (Listen, Explore, Mixer, My Mixes, Settings), one primary transport, explicit Play, everything reachable by touch or keyboard. Sessions can last minutes or hours, so the interface stays quiet, legible in dim light and free of engagement mechanics.

## Personality

Atmospheric, calm, quiet, tactile; never dashboard-like, never promotional. Dark-first true black with an independently designed warm-paper light palette and a dim listening palette; one mint accent; flat surfaces with hairline borders; procedural Canvas 2D worlds as content rather than decoration. The mood identity and journey layers extend this voice with concise, grounded descriptions rather than marketing copy.

## Typeface and why

Inter Variable, self-hosted via `@fontsource-variable/inter`. Wide weight range supports editorial headings, crisp control labels and tabular numerals for live values; self-hosting keeps the app offline-first and avoids third-party requests. Body copy is 15 px (0.9375 rem) on a 1.5 line height for ambient reading density, with a hard 12 px minimum everywhere.

## Accent and material

Mint `#b6f6dc` (dark), `#155a46` (light) and `#8ab6a5` (dim) for primary ink, links and focus; green `#099019` / `#066a12` ring for pressed toggles. Colour roles live with the theme selectors so each palette is designed on its own surface, with `prefers-contrast: more` and `prefers-reduced-transparency: reduce` variants. Gradients appear only where they carry value or content (range fill, canvas blend, mood orb).

## Motion stance

Tactile acknowledgement and clear state change from the canonical Kovina Motion & Interaction tokens declared once in `src/tokens.css` (published Standards v1.3.0, `EXP-MT2`): press scale on contact, scale/opacity entrances, one 360 ms validation shake (`EXP-MD3`), and theme-switch suppression. Ambient canvas worlds are separate procedural motion (`EXP-MT7`–`EXP-MT9`): opt-out, paused when hidden, static under reduced motion, Static and Low power, and never blocking input. All motion collapses under `prefers-reduced-motion` and the `.still`/`.hidden` states.

## Sound stance

The procedurally generated music **is** the instrument. Sound is user-initiated (no autoplay, no UI sound effects, no launch audio), synthesized locally by the AudioWorklet from seeded mathematics — no samples, recordings, remote models or streams. Master volume, mute, sleep timer with fade and Low-power mode give explicit control; playback state is always mirrored in text. Copy carries no health claims.

## Presence

Installable standalone PWA (`display: standalone`, scope `/`, `any maskable` icons, `launch_handler: focus-existing`) with its own five-destination navigation, safe-area handling, offline shell with on-demand optional worlds and legal notices, contextual install guidance hidden once installed, and an explicit apply-update flow that never reloads automatically during listening or editing.

## Deliberately not done

No accounts, telemetry, analytics, advertising, remote synthesis, samples or third-party requests. No landing-page hero, onboarding tour or marketing splash inside the app. No glassmorphism, backdrop blur or decorative gradients. No simulated iPhone haptics, background alerts or system widgets. No animation library, no continuous CSS loops besides the ambient canvas world, and no automatic playback on launch or restore.

## Recorded limitations and evidence

Adoption level is **L0 — Recorded** in [`.kovina/experience.json`](../../.kovina/experience.json) with `level: null`; L1 (Accepted) and L2 (Exemplary) are not claimed until the founder grants them after the required tier 2–4 evidence. The founder accepted the v0.3.0 release on 2027-01-02; release approval does not raise this level. Compatible refinements, recorded exceptions, non-applicable requirements and pending owner checks are tabulated in [../Design.md](../Design.md#published-kovina-v130-alignment-design-and-experience-standards) and the candidate checklist in [../Integration-v0.3.0.md](../Integration-v0.3.0.md).
