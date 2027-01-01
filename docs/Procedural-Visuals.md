# Canvas environments

Horizon keeps the lunar ridges and reflected scanlines drawn on resize. Its slow CSS movement is independent of the score. Seeded details and a pixel cap preserve the existing lightweight path.

The optional scenes.ts pack exports a factory returning a drawing function of context, time, resolved targets and harmonic observation. No graphical framework, downloaded textures or GPU shader dependency is required.

| World   | Generation                                                                      |
| ------- | ------------------------------------------------------------------------------- |
| Aurora  | Three warped curtains built from gradient strips above seeded terrain and stars |
| Cosmos  | Two luminous spiral arms in a tilted projected field                            |
| Tide    | Moving multi-octave wave contours and broken reflections around a solar disc    |
| Ember   | Rising additive glows, narrowing convection and warm sparks                     |
| Monsoon | Cloud haze, slanted seeded drops and expanding elliptical ripples               |
| Abyss   | Submerged light shafts, surface glow and slow suspended flecks                  |
| Bloom   | Golden-angle petals, evolving ellipse axes and parametric rotation              |

The common field uses smooth interpolation, three scales and domain warping. Each renderer interprets selected semantic properties. For instance motion controls drift, warmth shifts hue, intensity affects glow and complexity controls point density. Aurora subtly changes curtain height with harmonic position. No sample-by-sample amplitude flashing.

World.tsx manages lifecycle. Living uses a 24 fps cap, falls to 12 fps after repeated expensive frames and limits the surface to 1.5 million pixels or 550,000 at low quality. Quality resets on reattachment. Low power starts at the lower tier. Static and reduced motion avoid continuous callbacks. Hidden views suspend animation. Detaching cancels callbacks and observers. Audio only omits the canvas. Reattachment uses current audio observations. Scene changes use entry fades where motion permits. Canvas restoration requests a redraw. Failure can fall back to Horizon. The graphics pack requires one successful online load per build before offline use.

Frame targets are engineering limits, not device measurements. Check actual color, transitions, low-end GPU load, motion comfort, context restoration and native fullscreen availability manually. Only consider WebGL or native adapters after those findings.
