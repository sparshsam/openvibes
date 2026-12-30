# Aurora design proposal

Provisional 0.2.0 specification. See [contracts](environment-architecture.md) for timing. No renderer has been implemented for Aurora.

## Choice of renderer

Preserve Landscape as the lightweight legacy scene and fallback. Its static terrain generation is useful, but repainting six ridges and a scanline reflection on every frame would duplicate work. Reuse its design vocabulary and isolate cached background drawing from an animated foreground. Keep the fallback independent of optional modules. A missing 2D context should leave a plain readable surface.

| Option               | Engineering assessment                                                                                                                                                                              | Decision gate                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Canvas 2D            | Already required, broad browser availability, no library payload. Cached paths and gradients fit two-dimensional ribbons. Large repaints, blur and overdraw can cost both CPU and GPU.              | First choice. Profile bounded layers at reduced resolution before changing technology.                    |
| WebGL 2 with GLSL ES | Direct programmable shading without a framework dependency. Well established but drivers and policies may disable it. Fill rate, shader maintenance and context recovery become our responsibility. | Consider only if measured Canvas cost or art direction requires per-pixel flow. Keep 2D fallback.         |
| Three.js             | Useful scene, material and camera management for real 3D. Adds code, upgrades, GPU allocations and disposal obligations.                                                                            | Defer until multiple scenes demonstrably need that machinery. Measure compressed imports before adoption. |
| WebGPU with WGSL     | Explicit pipelines and compute support could help dense simulations. Adapter availability varies and a second shader language increases test scope.                                                 | Defer until supported-device evidence and measured requirements justify a separate path.                  |
| Native adapters      | Metal, Vulkan or Direct3D could consume the same semantic targets. Separate lifecycles, shader toolchains and device testing are costly.                                                            | Evaluate with native audio needs. Share mathematical intent and fixtures across platforms.                |

These are trade-offs, not measured speed or battery rankings.

## One place across listening intentions

A low, still ridge anchors a dark horizon. A narrow curtain rises behind it, folds through muted green and blue and gradually recedes. A faint broken reflection echoes only the lowest edge. Reserve a quiet, stable area behind controls. No beat flashes, automatic camera travel or required pointer interaction.

- Build one seeded terrain silhouette from normalized coordinates, a field of distant points and subtle atmospheric gradients. Cache on resize. Construct two or three ribbons from sampled curves, layered translucent paths and bounded stops. Use smooth gradient noise such as Perlin with up to three octaves of fractal Brownian motion. Apply a small low-frequency domain warp to lateral displacement. Parametric animation evaluates at session time rather than integrating per frame.
- Start with a sustained fifth, slow modal triads using existing voice leading and occasional upper partials. Let a 45–120 second arc widen the voicing slightly as the curtain opens. Return to the common tone as it contracts. Allow long quiet intervals. Independent microvariation prevents literal note-to-light translation. Focus reduces attack density. Dream allows more register movement. Keep the unmodified factory instrument available.
- Warmth changes spectral tilt and green-to-blue balance. Motion changes drift and slow modulation. Intensity changes harmonic presence and curtain opacity within safe contrast bounds. Scene controls never force a muted layer on. Reduced motion renders a single composed still. Audio-only releases the canvas. Optional fullscreen requires explicit user action, an accessible exit and ordinary inline operation when unavailable.
- Defer simplex noise until directional artifacts justify another field. Signed distance functions suit soft volumetric boundaries, particles and vector fields suit drifting dust, and curl noise suits circulating flow. None is required for a quiet curtain. Extend procedural geometry and mathematical terrain into meshes only for parallax. Defer wave equations for Tide, atmospheric scattering, dynamic lighting and procedural materials until depth matters. Camera interpolation would require deliberate opt-in and a stationary alternative.

## Proposed budgets and failure behavior

Keep the current **180,000 gzip byte** shell ceiling excluding sw.js. Measured core shell is 143,206 bytes, leaving 36,794 bytes for all core growth. The first optional visual module should target at most 30,000 gzip bytes including unique dependencies. This target keeps an initial core plus one small world near the existing envelope. Report both totals and shared dependencies without double counting. No budget increase is authorized.

Today scripts/shell.mjs discovers every built file. A dynamic import alone would still precache the module. Build an explicit core dependency inventory and separate versioned optional manifests. Load visuals after audio can start, cache only successfully selected complete modules, bound the optional cache initially to one world and preserve the previous valid set until replacement completes. Missing or evicted assets must degrade to the local fallback. Keep the audio projection in the core.

Initial engineering targets for owner validation, not device results:

- Cap backing pixels at 1.5 million per surface and two primary RGBA surfaces, about 12 MB raw before browser buffers. Reuse paths. Start at 24 fps, reduce to 12 fps and half linear resolution after sustained frame misses, then use a still. Recover one tier only after sustained headroom. Avoid adaptive oscillation. No continuous redraw on pause, hidden, static or audio-only.
- Start with zero animated particles, at most three bands and three noise octaves. If shaders later become necessary, begin with one bounded pass, fixed loop limits and no unbounded ray marching. Profile fill rate before adding effects.
- Dispose observers, pending callbacks, buffers and textures on detach. On future WebGL loss stop drawing, retain the latest semantic snapshot and show the fallback. Rebuild resources once on restoration or remain static. No audio graph reset.
- Prefer dark, low-luminance areas on OLED, optional dimming and minimal persistent bright details. Compare audio-only, still and animated sessions with equal brightness and route. Record temperature, battery delta, CPU, memory, missed deadlines and OS throttling across matched runs. Do not infer energy savings from palette alone.

## Acceptance rubric for a later authorized milestone

| Gate                      | Required evidence                                                                                                                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Art direction             | Owner reviews narrow, landscape and wide compositions, still and moving. Horizon and controls stay legible. No visible seams, distracting cycles or flashes over 20 minutes.                             |
| Musical identity          | Owner compares two intentions and three seeds with visuals hidden using the existing listening rubric. Recognizable common identity, appropriate density and no fatigue or transition artifacts.         |
| Audiovisual coherence     | Owner observes opening, settling, mid-transition edits and re-entry. The same broad arc is perceptible without lockstep note flashes. Identical scripted audio traces survive different visual clocks.   |
| Resource behavior         | Both size budgets pass. No hidden draws or growing resource counts over repeated attach/detach. Owner records matched device runs, confirms no audible dropouts and approves thermal and battery impact. |
| Accessibility and failure | Keyboard and assistive technology can reach every control and exit fullscreen. Static, reduced motion, audio-only, failed loading and unavailable graphics preserve playback and readable state.         |

All five gates require evidence. Aurora remains a proposal until separately authorized.
