# Design — OpenVibes by Kovina

**Status:** v0.3.0 release (2027-01-02). This document records the design system,
the eight Kovina design disciplines, measured accessibility and quality checks,
and the published Kovina v1.3.0 design and experience standards. It is not a
release record; see [Release.md](Release.md) and [CHANGELOG.md](../CHANGELOG.md).
v0.2.0 remains available as immutable history.

OpenVibes applies the **published Kovina Standards v1.3.0** (released
2027-01-02, superseding v1.2.0). The application-specific direction is
[docs/experience/direction.md](experience/direction.md) (`EXP-G10`); the
application record is committed at
[`.kovina/experience.json`](../.kovina/experience.json) at adoption level **L0 —
Recorded** (level null pending founder inspection); see
[Published Kovina v1.3.0 alignment](#published-kovina-v130-alignment-design-and-experience-standards).
L1 (Accepted) and L2 (Exemplary) are not claimed.

## Experience direction (application personality)

| Dimension         | Direction                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core metaphor     | A living instrument and a window onto a generated place — sound and light produced locally, never streamed                                           |
| Audience          | Listeners resting, reading, working or sleeping; phone-first, one-handed, often offline; desktop as an expansion of the same instrument              |
| Interaction model | Five peer destinations (Listen, Explore, Mixer, My Mixes, Settings); one primary transport; explicit Play; everything reachable by touch or keyboard |
| Emotional tone    | Atmospheric, calm, quiet, tactile; never dashboard-like, never promotional                                                                           |
| Typeface          | Inter Variable, self-hosted via `@fontsource-variable/inter`; wide weight range for editorial headings and crisp controls; no external font request  |
| Accent            | Mint `#b6f6dc` (dark), `#155a46` (light), `#8ab6a5` (dim) for primary ink, links and focus; green `#099019` / `#066a12` ring for pressed toggles     |
| Motion stance     | Tactile acknowledgement and clear state change from the canonical motion tokens; ambient canvas worlds are separate, opt-out and paused when hidden  |
| Sound stance      | The procedurally generated music **is** the instrument. No UI sound effects, no autoplay, no health claims; playback is always user-initiated        |
| Presence          | Installable standalone PWA with its own five-destination navigation, safe-area handling, offline shell and explicit update flow                      |

**Deliberately not done.** No accounts, telemetry, ads, remote synthesis, samples
or third-party requests. No landing-page hero, onboarding tour or marketing splash
inside the app. No glassmorphism, backdrop blur or decorative gradients. No
simulated iPhone haptics, background alerts or system widgets. No animation
library and no continuous CSS loops besides the ambient canvas world.

## The eight Kovina design disciplines

The eight disciplines of the published Experience Standard (v1.3.0) are applied;
identifiers are cited for traceability.

| Discipline                 | How OpenVibes implements it                                                                                                                                                                                                                                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Form** (`EXP-D1`)        | Content-first single column; hero mood name with large display type; five destinations; 4 px spacing grid tokens; one hierarchy expression per level; tabular numerals for volume, timer and elapsed clock (`EXP-D1.3`); self-hosted Inter (`EXP-D1.2`); body copy 15 px (0.9375 rem) for ambient density |
| **Motion** (`EXP-D2`)      | Canonical motion tokens declared once in `src/tokens.css`; press scale on contact; 0.97 scale + opacity entrances for dialogs and update banner; one 360 ms validation shake on the assertive error region; worlds enter at the expressive token; ambient canvas motion separated and paused when hidden  |
| **Material** (`EXP-D3`)    | Dark-first true black canvas with an independently designed warm-paper light palette and a dim listening palette; one mint accent; flat surfaces, hairline `--line` borders; procedural Canvas 2D worlds as content; gradients only where they express a value or the world itself                        |
| **Touch** (`EXP-D4`)       | Every target ≥ 44 px (`--target-min`); press feedback begins on `:active`; `touch-action: manipulation`; hover styles only under `@media (hover: hover)`; no custom gesture ownership conflicts; honest haptics (none claimed or simulated on iPhone)                                                     |
| **Sound** (`EXP-D5`)       | Procedural Web Audio synthesis is the product; user-initiated Play only; no launch or navigation audio; persistent master volume and mute; sleep-timer fade; every audible state has a visible/text counterpart                                                                                           |
| **Presence** (`EXP-D6`)    | Standalone PWA (`display: standalone`), five-destination navigation with no browser chrome assumptions, safe-area insets, immediate launch to the Listen view, offline `/privacy`/`/terms` aliases, explicit apply-update flow, restored local library                                                    |
| **Access** (`EXP-D7`)      | Contrast-verified palettes (including increased-contrast), visible `:focus-visible` rings, keyboard parity, skip link, assertive error region, 12 px minimum text, reduced-motion / reduced-transparency support, no colour-only state, natural zoom (never disabled)                                     |
| **Performance** (`EXP-D8`) | CSS-only design changes; no animation library; compositor properties (`scale`, `opacity`, `transform`); ambient frames pause when hidden and in Static/Low power; strict gzip budgets (core ≤ 180,000; optional worlds ≤ 30,000)                                                                          |

## Design tokens

Tokens are declared once in [`src/tokens.css`](../src/tokens.css), imported at the
top of [`src/style.css`](../src/style.css). Colour roles live with their theme
selectors in `style.css` so each palette is designed on its own surface. The
experience stylesheet (`src/experience.css`) uses these tokens and classes and
never redefines them.

### Colour palettes

| Token      | Dark (`#root > div`) | Light (`#root > .Light`, System light) | Dim (`#root > .dim`) | High-contrast dark / light / dim (prefers-contrast: more) |
| ---------- | -------------------- | -------------------------------------- | -------------------- | --------------------------------------------------------- |
| `--bg`     | `#000`               | `#f8faf7`                              | `black`              | inherited / inherited / inherited                         |
| `--ink`    | `#f6faf9`            | `#10261f`                              | `#bcc9c4`            | `#fff` / `#000` / `#e8efec`                               |
| `--muted`  | `#abb4b4`            | `#455e55`                              | `#92a49e`            | `#d7e0de` / `#24382f` / `#c9d5d1`                         |
| `--line`   | `#5f6a68`            | `#7d9389`                              | `#5f6a68`            | `#9badab` / `#4c6159` / `#8fa19e`                         |
| `--mint`   | `#b6f6dc`            | `#155a46`                              | `#8ab6a5`            | `#d2ffec` / `#0d3d30` / `#c7f0df`                         |
| `--accent` | `#099019`            | `#066a12`                              | `#099019`            | `#2bbf40` / `#066a12` / `#2bbf40`                         |

Light accent was strengthened from `#099019` to `#066a12` in v0.3.0 so the pressed
toggle ring clears non-text contrast on the light surface. Dim keeps the dark
mint discipline. The intentionally chosen dark background stays true black
(DESIGN_PLAYBOOK default); light is an independent palette and dim is a separate
listening surface, not an opacity filter over the app.

### Contrast (computed WCAG 2.2 ratios)

Asserted by [`tests/design.test.ts`](../tests/design.test.ts). Body text ≥ 4.5:1,
large text and non-text UI (borders, rings, focus) ≥ 3:1.

| Palette             | `--ink` / `--bg` | `--muted` / `--bg` | `--mint` / `--bg` | `--bg` / `--mint` | `--line` / `--bg` | `--accent` / `--bg` |
| ------------------- | ---------------- | ------------------ | ----------------- | ----------------- | ----------------- | ------------------- |
| Dark                | 19.96            | 9.92               | 17.20             | 17.20             | 3.75              | 5.01                |
| Light               | 15.17            | 6.70               | 7.75              | 7.75              | 3.12              | 6.50                |
| Dim                 | 12.29            | 8.03               | 9.32              | 9.32              | 3.75              | 5.01                |
| High-contrast dark  | 21.00            | 15.61              | 19.26             | 19.26             | 8.96              | 8.63                |
| High-contrast light | 20.01            | 11.90              | 11.58             | 11.58             | 6.33              | 6.50                |
| High-contrast dim   | 17.99            | 13.92              | 16.96             | 16.96             | 7.76              | 8.63                |

### Typography, spacing, shape, targets and focus

| Group       | Tokens                                                                                                                                                                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type        | `--font-ui` (Inter first, system fallbacks); `--text-caption` 0.75 rem · `--text-small` 0.8125 rem · `--text-control` 0.875 rem · `--text-body` 0.9375 rem · `--text-title` 1.0625 rem · `--text-section` 1.25 rem · `--text-brand` 1.3125 rem · `--text-panel` 2.625 rem |
| Spacing     | 4 px Kovina grid: `--space-1` 4 · `--space-2` 8 · `--space-3` 12 · `--space-4` 16 · `--space-5` 24 · `--space-6` 32                                                                                                                                                       |
| Shape       | `--radius-input` 12 px · `--radius-item` 14 px · `--radius-banner` 16 px · `--radius-dialog` 24 px · `--radius-pill` 28 px                                                                                                                                                |
| Touch/focus | `--target-min` 44 px · `--focus-width` 3 px · `--focus-offset` 3 px                                                                                                                                                                                                       |

Minimum text size is 12 px (`0.75rem`). Headline type scales with `clamp()` so
phone and desktop share one composition (desktop is an expansion of mobile, not a
compressed website). Values that change in place — volume, timer, elapsed time,
sleep-timer countdown — use `font-variant-numeric: tabular-nums`.

### Motion tokens

Canonical Kovina Motion & Interaction defaults (`EXP-MT1`, `EXP-MT2`), declared
once in `src/tokens.css` and referenced by name; `style.css` contains no literal
transition duration or easing curve. The only literal time value is the ambient
canvas `breathe` cycle (see below).

| Token                    | Value                           | Category           | Use in OpenVibes                                                  |
| ------------------------ | ------------------------------- | ------------------ | ----------------------------------------------------------------- |
| `--motion-instant`       | 50 ms                           | Instant            | Button colour/background state, reduced-motion collapsed duration |
| `--motion-press`         | 150 ms                          | Micro              | Press scale (`0.97`), skip-link reveal                            |
| `--motion-fast`          | 180 ms                          | Standard           | Declared canonical default; no distinct use yet                   |
| `--motion-standard`      | 240 ms                          | Standard           | Dialog and update-banner entrance                                 |
| `--motion-spatial`       | 320 ms                          | Spatial            | Declared canonical default; no distinct use yet                   |
| `--motion-expressive`    | 500 ms                          | Expressive         | Procedural world arrival fade                                     |
| `--motion-error`         | 360 ms                          | Expressive (fixed) | Validation shake duration fixed by `EXP-MD3` (recorded addition)  |
| `--motion-scale-press`   | 0.97                            | —                  | Press compression on interactive controls                         |
| `--motion-scale-enter`   | 0.97                            | —                  | Dialog and update-banner entrance scale                           |
| `--motion-ease-enter`    | `cubic-bezier(0.16, 1, 0.3, 1)` | —                  | Arriving elements                                                 |
| `--motion-ease-exit`     | `cubic-bezier(0.4, 0, 1, 1)`    | —                  | Departing elements (declared)                                     |
| `--motion-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)`    | —                  | Validation shake steps, colour state                              |
| `--motion-ease-press`    | `ease-out`                      | —                  | Tactile press and release                                         |

**Ambient procedural motion** (`EXP-MT7`–`EXP-MT9`) is not a transition and holds
no duration token: the Canvas 2D worlds and the subtle `breathe` scale on the
landscape canvas (28 s alternate, CSS only) are continuous environment motion.
They are opt-in by the product's subject (generated worlds and sound), pause when
the document is hidden (`.hidden` pauses canvas and `.world` animations; the
renderer stops its `requestAnimationFrame` loop), reduce to a static frame under
`prefers-reduced-motion`, and stop in Static motion, Static display, Audio-only,
Low power and while playback is stopped (`.still`). The preference persists in
the local state. Ambient motion never encodes state that is not also available
as text/static UI.

## Navigation and layout

OpenVibes keeps its five primary destinations — Listen, Explore, Mixer, My Mixes,
Settings — each with an icon and a short label (within the 3–5 bottom-navigation
range of NAVIGATION_STANDARD §4.1).

- **Desktop / wide window (> 940 px, fine pointer):** the destination set sits
  centred in the header as pill-style buttons. The header is not sticky, so the
  world canvas keeps the full first viewport.
- **Phone and coarse-pointer tablet (≤ 940 px, or `pointer: coarse` ≤ 1080 px):**
  the same destinations become a fixed bottom navigation bar with icon over
  label, `font-size: 12px`, evenly spaced, safe-area padded. It never scrolls or
  hides. The transport footer (when a secondary page is open) stacks directly
  above the bottom bar, offset by the bar height plus `env(safe-area-inset-bottom)`.
- **Active state:** `aria-current="page"` sets the ink surface, mint stroked and
  filled icon, and emphasised weight — shape, weight and colour together, never
  colour alone. `aria-pressed` carries the toggle ring and `aria-current` also
  drives current-mood checks.
- **Safe areas (`EXP-W4`):** header top/side insets, bottom navigation and footer
  bottom insets, status/alert strips, skip link, update notice and the immersive
  control bar all consume `env(safe-area-inset-*)`. Insets fall back to zero in a
  desktop tab; in standalone they respect notch, status bar, home indicator and
  rounded corners once the shell declares `viewport-fit=cover` (declared in
  `index.html`).
- **Standalone presentation (`EXP-W1`):** no browser chrome or back chrome is
  assumed; the five destinations are the navigation; the app launches directly
  to Listen; install guidance is contextual and hidden when already installed.
- **Layering:** header `z-index: 4` in the mobile layout, bottom nav `5`, update
  notice `6`, skip link `20`; status and error asides stick at the top of the
  flow. Dialogs use native `<dialog>` with focus trap, Escape and backdrop.

**Routing deviation (published standards):** the five primary surfaces remain
state-based views without URL routes or history entries (documented deviation 3
in `AGENTS.md`); `/privacy`, `/terms` and `/404` are static pages. No URL change
was introduced in v0.3.0.

### OpenCalc reference and adaptation

OpenCalc's current main (`58a4b1b`, v0.1.2) was inspected as the reference for
platform-aware behaviour. OpenCalc is a single-surface instrument with sheets and
does not currently ship a bottom tab bar; what OpenVibes adapted is the
platform-aware approach it implements:

- honest capability boundaries in CSS/platform terms — `display-mode: standalone`,
  `pointer: coarse`, `hover: hover`, safe-area insets on the shell and fixed
  controls;
- tactile press feedback beginning on `:active` with `scale: 0.97` over 150 ms
  `ease-out`, `touch-action: manipulation`, and hover styles only where hover
  exists;
- the canonical motion token set declared once and referenced by name, with
  reduced-motion collapse and static/entrance/validation behaviours;
- standalone presentation: no browser chrome, no splash/tour, safe areas,
  explicit update flow, install control hidden when already installed.

OpenVibes' own bottom navigation keeps its atmospheric voice (mint active icon,
flat surface, hairline top border) and adds safe-area padding, active-icon fill,
weight emphasis and coarse-pointer reachability on tablets.

## Motion behaviour

| Event                                | Behaviour                                                                                                                                             | Reduced motion / Static                                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Button press (`EXP-MD2`)             | `scale: 0.97` on `:active:not(:disabled)` with `--motion-press` `--motion-ease-press`; pressed background (14% ink) begins on contact                 | Scale removed; pressed background and focus ring remain immediately                                              |
| Dialog / update entrance (`EXP-MD1`) | From opacity 0 and scale 0.97 to full size/opacity with `--motion-standard` `--motion-ease-enter`; never delays content or blocks input               | Instant appearance                                                                                               |
| Validation error (`EXP-MD3`)         | `aside[role="alert"]` plays one 360 ms horizontal shake (0 → −10 → 10 → −6 → 6 → −3 → 0 px); message and assertive announcement remain without motion | Animation removed; text and colour remain                                                                        |
| World arrival                        | `.world` fades in over `--motion-expressive` (500 ms) with the enter easing; replaces the v0.2.0 1.6 s fade (above the expressive band, `EXP-MT3`)    | Static frame, no entrance                                                                                        |
| Theme switch (`EXP-MD7`)             | `.theme-switching` class suppresses all transitions for one paint; provided for the shell to apply at the palette boundary                            | n/a; no transitions across themes are defined                                                                    |
| Ambient canvas                       | `breathe` 28 s alternate plus `requestAnimationFrame` world renderer (capped 24/12 fps, pixel cap)                                                    | Stopped under reduced motion, Static motion/display, Low power, Audio-only, stopped playback; paused when hidden |
| Skip link                            | Reveal on focus with `--motion-press`                                                                                                                 | Instant                                                                                                          |

**Not implemented (deliberately):** `EXP-MD4` directional multi-step transitions —
the five destinations are peer views, not a sequential flow, and no slide
direction is added; `EXP-MD5` accordion intrinsic-size interpolation — the
Mixer's disclosure is a native `<details>` element with native semantics and
instant open; `EXP-MD8` custom tooltip system — native labels and accessible
names only, no hover-only information; `EXP-MD9`/`EXP-MD10` flicks, drags and
carousels — sliders are native range inputs and no custom gesture exists. All
are recorded in the exceptions table below.

**Reduced motion (`EXP-MT4`):** under `prefers-reduced-motion: reduce` every
motion duration token collapses to `--motion-instant` (50 ms), the scale tokens
become `1`, and animations/transitions are removed. Content never depends on
motion. Under `.still` (Static motion, Static display, Low power, stopped
playback) transitions and animations are likewise removed with pressed colour
states preserved; `.hidden` pauses animation play state.

## Material

- **Surfaces:** flat colour on the canvas; hairline borders (`1px solid
var(--line)`) for inputs, panels, sticky strips and the bottom navigation.
  No cards, no glassmorphism, no `backdrop-filter`, no blur panels.
- **Gradients remain only where they carry content or value** (`EXP-D3.2`): the
  range-track fill expresses the control's value; the canvas `mask-image` blends
  the world into the page; the mood orb is a radial material representing each
  mood's hue; procedural Canvas 2D worlds are the content itself.
- **Dim listening view:** the canvas drops to 23% opacity and stops its ambient
  animation; the palette dims to a calmer mint/grey ink and the back-drop stays
  black. The preference is in-memory for the session (existing v0.2.0
  behaviour).
- **Procedural texture** (`EXP-D3.4`): the worlds are generated at runtime from
  seeded mathematics; no image textures or shader libraries are shipped.
- **Accent discipline:** one mint accent for primary actions, links and focus;
  the green `--accent` ring marks pressed toggles; a single accent hue family is
  used throughout.

## Touch

- Minimum target 44 × 44 px (`--target-min`) on buttons, range inputs, selects,
  text inputs, summaries and immersive controls. Inline text links are the
  standard exception.
- `touch-action: manipulation` removes the 300 ms tap delay on buttons; the
  in-app chrome never intercepts OS navigation gestures.
- Press feedback starts on pointer/touch down (`:active`), not release; rapid
  input is synchronous and never queued behind animation.
- Hover feedback exists only under `@media (hover: hover)` so touch taps do not
  leave sticky hover states; `aria-current` and `aria-pressed` carry active
  state.
- **No haptic claim:** iPhone Safari and installed iOS PWAs expose no vibration
  API. OpenVibes does not use the Vibration API or simulate haptics; visual
  press feedback and the audio instrument carry all feedback (`EXP-D4.4`,
  `EXP-D4.5`, `EXP-W21`).
- Controls are native `<button>`, `<input>`, `<select>` and `<details>`
  elements; sliders are native range inputs with a 44 px track height.

## Sound

The application's subject is audio, so the generated music is always available
and user-initiated; there are no separate UI sound effects.

- **No autoplay:** the app starts silent; Play is an explicit gesture; reload,
  launch and navigation never start audio (`EXP-S3`).
- **Synthesis:** the nine legacy voices, 16 color/pad instruments, four bass
  voices, ten percussion voices, drones, pulses and 14 environmental layers are
  produced by the local AudioWorklet DSP engine; no samples, recordings or
  remote models (`EXP-S1`). Rhythmic moods carry bass and percussion; quiet and
  restorative moods remain percussion-free (`docs/Audio.md`).
- **Control:** persistent master volume and mute with a remembered previous
  level; sleep timer with fade; Low power mode; playback state is always
  mirrored in text and transport controls (`EXP-S5`).
- **Levels:** soft limiting at the 0.76 digital ceiling; listening safety copy
  in Settings; no health claims (`EXP-S6`).
- **Media Session** (where supported) mirrors title = mood, artist = OpenVibes,
  album = world; no UI sound or feedback tone is added in v0.3.0.

## Presence

- Installable standalone PWA (`manifest.webmanifest`, `display: standalone`,
  scope `/`, `any maskable` icons, offline `/privacy` and `/terms` aliases).
- Launch opens directly to the Listen view with the restored library; no tour,
  splash marketing or landing page (`EXP-W3`).
- Local library and preferences persist in `localStorage` (`openvibes`, schema
  v2 with v1 migration); offline after first successful load. `/licenses.txt`
  (the GPL and third-party notices) is cached on demand when first opened, not precached with the core shell.
- Updates wait for the explicit **Apply update and reload** action or tab
  closure; playback is never interrupted by an automatic reload (`EXP-W14`,
  `EXP-X24`). The v1.3.0 PWA §8 safe-boundary auto-update is not adopted while
  playback is an active task; the explicit flow is kept as the owner-accepted
  v0.2.0 behaviour.
- Install guidance is contextual and non-disruptive (Settings install control,
  native prompt when offered); no first-visit pop-up, no gating, no new storage
  keys. The control is hidden when running standalone or installed.
- **Honest limitations** (accepted for v0.2.0, unchanged): system previous/next
  mood controls are unreliable on iOS; tapping the active lock-screen media
  player does not reopen OpenVibes; Firefox has no Media Session; iPhone PWA
  haptics and background execution are unavailable; background behaviour follows
  the host browser engine. See [Native-iOS.md](Native-iOS.md) and
  [QA-iOS-Playback.md](QA-iOS-Playback.md).

## Access

- **Visible focus:** `:focus-visible { outline: 3px solid var(--mint);
outline-offset: 3px; }` on every interactive element; no rule removes outlines
  (`outline: none` appears nowhere in the stylesheets). The skip link is a
  44 px target with horizontal safe-area inset and reveals on focus.
- **Keyboard:** all destinations, transport, sliders, dialogs and details are
  native controls in logical order; dialogs are native `<dialog>` with focus
  trap, Escape and focus restoration; the skip link reaches `#main` and is a
  44 px target with horizontal safe-area inset.
- **Screen readers:** meaningful `aria-label`s on icon-only controls, roles
  `status` (polite) and `alert` (assertive), `aria-current="page"` on the active
  destination, `aria-pressed` on toggles, visible labels paired with controls.
- **Colour independence:** active states combine tint, icon fill, weight and
  `aria-current`; errors use text plus role, not colour alone; pressed toggles
  combine fill and ring.
- **Text:** minimum 12 px; contrast table above meets 4.5:1 body and 3:1
  non-text; zoom is never disabled (`text-size-adjust: 100%`; the shell must
  keep the viewport meta free of `user-scalable=no`/`maximum-scale`).
- **Preferences:** `prefers-reduced-motion` (durations collapsed, scale and
  animations removed), `prefers-contrast: more` (stronger palettes verified in
  the contrast table), `prefers-reduced-transparency: reduce` (opaque dialog
  backdrop and immersive bar).
- **Static and audio-only:** `.still` (Static motion, Static display, Low power,
  stopped) removes motion while pressed colour/brightness feedback remains
  (`filter: brightness(0.88)` on primary and solid buttons); Audio-only omits
  the world canvas entirely; the interface and audio remain fully usable without
  graphics. Interactive rows and mood cards keep ≥ 12 px spacing on coarse
  pointers.

## Performance

- Design changes are CSS-only: no new dependency, no runtime network request,
  no external font, no animation library, no new timer.
- Motion uses `scale`, `opacity` and `transform` on interactive surfaces;
  `top` is used only for the skip link reveal. `will-change` is not used.
- Ambient work is bounded: canvas pixel caps and 24/12 fps limits in
  `World.tsx`, paused on hidden, stopped in static/reduced-motion/low-power.
- Budgets (`scripts/shell.mjs`): core shell ≤ 180,000 gzip bytes excluding
  `sw.js`, `social-preview.png` and on-demand optional assets (`/assets/scenes-*`
  world pack and `/licenses.txt`); optional world pack ≤ 30,000. Measured on
  the v0.3.0 release: core **172,629** bytes, optional world pack **1,974**
  bytes, `/licenses.txt` 14,718 gzip bytes cached on demand. The
  design contribution is the token sheet, safe-area/platform rules, motion
  rules and accessibility palettes.

## Measurable checks

Automated, Node-only verification (`npm run check`) runs
[`tests/design.test.ts`](../tests/design.test.ts) (verification tier 1):

- token sheet imported by `style.css`, canonical motion token values, no literal
  durations/easings in `style.css` outside the documented ambient canvas cycle;
- every preserved theme selector, colour token and application class name still
  present; no bare `outline: none`; 44 px target rules; minimum 12 px text;
- reduced-motion, `.still`, `.hidden`, `prefers-contrast: more` and
  `prefers-reduced-transparency` rules present; no decorative gradients,
  glassmorphism or `backdrop-filter`; no external URLs or font requests;
- computed WCAG contrast ratios for all six palettes (dark, light, dim,
  high-contrast dark, high-contrast light, high-contrast dim);
- `AGENTS.md` byte-identical to `CLAUDE.md`;
- `docs/Design.md` records the published v1.3.0 provenance, adoption level and
  exceptions, stays consistent with `.kovina/experience.json`, and makes no
  L1/L2 compliance claim; every token named here is defined in CSS;
- relative documentation links and heading anchors resolve across README,
  AGENTS/CLAUDE, CONTRIBUTING and this document.

Reproduce with `npm run check` and `npm audit` on the branch. No browser
automation, screenshots, device testing or subjective listening was performed by
this agent. Browser, physical-device and owner acceptance checks remain in
[QA.md](QA.md), [QA-iOS-Playback.md](QA-iOS-Playback.md) and the v0.3.0 owner
checklist in [Integration-v0.3.0.md](Integration-v0.3.0.md) §11; individual rows
were not individually signed off (the owner accepted the candidate and release
as a whole on 2027-01-02).

## Published Kovina v1.3.0 alignment (design and experience standards)

**Provenance.** Kovina Standards **v1.3.0** were published on **2027-01-02**
(`standards/VERSION.md`, `standards/manifest.json` in the canonical
`sparshsam/kovina` repository; release integrated on `main`), superseding
v1.2.0. The design and experience content was developed on
`standards/design-experience-1.3`
(`1a97d2324915f81f65cb7aee73284e054cbbebf8`) and released in the integrated
v1.3.0 set. The published standards add
`foundational/EXPERIENCE_STANDARD.md` (eight disciplines `EXP-D1`–`EXP-D8`,
personality, prohibitions `EXP-X1`–`EXP-X24`, acceptance criteria
`EXP-A1`–`EXP-A22`, `EXP-A-NO-OFFSET`), `shared/MOTION_INTERACTION_STANDARD.md`
(motion hierarchy, canonical tokens `EXP-MT1`–`EXP-MT6`, ambient procedural
motion `EXP-MT7`–`EXP-MT9`, interaction defaults `EXP-MD1`–`EXP-MD10`,
principles, sound, mathematics, technology hierarchy),
`process/EXPERIENCE_GOVERNANCE.md` (L0–L2 adoption, `.kovina/experience.json`,
exceptions), `process/EXPERIENCE_REGRESSION_TESTING.md`, the Design Lab
specification (deferred, not built), the acceptance template and the collection
standard; it revises `DESIGN_PLAYBOOK.md` §12, `PWA_STANDARD.md` §6/§8/§13,
`ACCESSIBILITY_STANDARD.md` §8, `PERFORMANCE_STANDARD.md` §4,
`NAVIGATION_STANDARD.md` and `TESTING_STANDARD.md`.

**Adoption level: L0 — Recorded.** The application record is committed at
[`.kovina/experience.json`](../.kovina/experience.json) (`archetype:
installed-pwa`, `standards_version: 1.3.0`, `level: null`, direction reference
[`docs/experience/direction.md`](experience/direction.md),
motion token stance, sound stance, criteria recorded `unavailable` with
procedures, no approved exceptions). The founder grants L1/L2 after inspection
(`EXP-G1`, `EXP-G2`); no level is raised by an agent. The founder accepted the
v0.3.0 release on 2027-01-02; release approval does not grant L1/L2 and the
record level remains null because tier 2–4 evidence was not individually
recorded. The prohibited-pattern
review (`EXP-X1`–`EXP-X24`) found none of the prohibited generic-design or
experience patterns in the reviewed CSS and UI; automated tier-1 evidence is in
`tests/design.test.ts`, and the remaining items are listed in the table below.

**Compatible refinements applied in v0.3.0:** canonical motion tokens and
category map; press-scale interaction default (`EXP-MD2`) with colour/brightness
press feedback preserved when scale is suppressed; scale/opacity
entrances for dialogs and update banner (`EXP-MD1`); the standard's 360 ms
validation shake (`EXP-MD3`, `--motion-error`); theme-switch suppression
(`EXP-MD7`); reduced-motion collapse (`EXP-MT4`); ambient motion separated,
paused when hidden and switchable off (`EXP-MT7`–`EXP-MT9`);
`prefers-contrast: more` and `prefers-reduced-transparency: reduce`; safe-area
handling with `viewport-fit=cover` (`EXP-W4`/`W6`/`W7`); platform-aware
navigation and coarse-pointer bottom navigation; honest haptics (`EXP-W21`);
contextual install guidance hidden when installed (`EXP-W22`); explicit update
flow preserved to protect playback; tabular numerals (`EXP-D1.3`); explicit
`:active` press feedback on contact; no decorative gradients or glass.

**Recorded exceptions, non-applicable requirements and pending evidence**
(pending founder review; no exception is claimed as approved):

| Item                                                                                            | Requirement(s)                   | Status / reason                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Multi-step directional transitions                                                              | `EXP-MD4`                        | Not applicable: five peer destinations, no sequential flow; view switch stays instant                                                                                                                                                                                                      |
| Accordion intrinsic-size interpolation                                                          | `EXP-MD5`                        | Deliberate omission: the Mixer disclosure is a native `<details>` element that opens instantly with native semantics; no measured-height interpolation is added (reduced-motion safe)                                                                                                      |
| Custom tooltip system                                                                           | `EXP-MD8`                        | Not applicable: native labels and accessible names; nothing hover-only                                                                                                                                                                                                                     |
| Flicks, drags and carousel boundaries                                                           | `EXP-MD9`, `EXP-MD10`            | Not applicable: native range inputs; no custom drag or carousel                                                                                                                                                                                                                            |
| Safe-boundary automatic update with draft restoration                                           | PWA §8                           | Not adopted: the owner-accepted v0.2.0 explicit "Apply update and reload" flow is preserved so playback is never interrupted; applying while playing or in a dialog asks for confirmation (`EXP-X24`); there is no cross-tab busy handshake — other tabs load the new build on next reload |
| Optical body size 15 px (0.9375 rem)                                                            | DESIGN_PLAYBOOK guidance (16 px) | Deliberate ambient-density choice from v0.2.0; 12 px accessible minimum holds everywhere                                                                                                                                                                                                   |
| Skip-link reveal animates `top` (240 ms)                                                        | `EXP-D2` compositor preference   | Disclosed as the single layout-property motion (Performance section); removed under reduced motion and `.still`; focus state stays visible without motion                                                                                                                                  |
| Screen-reader, physical-device, battery, safe-area, 200–400% zoom and real-browser verification | `EXP-A1`–`EXP-A22` (tiers 2–4)   | Pending owner testing; recorded `unavailable` with procedures in `.kovina/experience.json`, `docs/QA.md`, `docs/QA-iOS-Playback.md` and `docs/Integration-v0.3.0.md` §11                                                                                                                   |
| L1/L2 adoption level                                                                            | Experience Governance §4         | Not claimed; record level is null until the founder grants it after inspection                                                                                                                                                                                                             |

## Published standards compliance and documented deviations

The published **Kovina Standards v1.3.0** are the formal baseline (v1.2.0
superseded). Repository, PWA and accessibility deviations inherited from v0.2.0
are listed in `AGENTS.md` (`CLAUDE.md`): user-applied service-worker activation;
English-only localization; state-based views without URL routes and no in-app
footer legal strip; replace-on-import data policy; no browser automation in CI;
Node-coverage only; preserved baseline branch name; and the two accepted v0.2.0
iOS limitations. This document adds no new deviation beyond the recorded
exceptions above. Offline `/licenses.txt` is cached on demand when first opened rather than
precached (the legal text remains available online and offline after first
view).

## Integration notes

The design handoff items were implemented in v0.3.0:
`index.html` declares `viewport-fit=cover`, `interactive-widget=resizes-content`
and `color-scheme: dark light`; the shell
applies `.theme-switching` for one paint at palette changes and hides install
controls when standalone or installed; `src/experience.css` consumes the tokens
and classes from `src/tokens.css`/`src/style.css` without redefining them.
Browser, safe-area, screen-reader, zoom and appearance checks remain owner QA
(`docs/Integration-v0.3.0.md` §11).
