# Architecture of the 0.2.0 candidate

Read the [vision](vision.md), [environment contract](environment-architecture.md), [audio design](audio.md) and [rendering design](procedural-visuals.md). The historical architecture review is preserved at cd02c1b. The unchanged original candidate is at 62307dd.

| Boundary    | Source and responsibilities                                                                                                                                                                                                                         |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audio       | score.ts and arrangements.ts choose notes and timing. instruments.ts and nature.ts generate samples. engine.ts smooths, mixes and limits. worklet.ts processes stereo frames. player.ts owns one reusable context and serializes transport changes. |
| Environment | data.ts validates external input. random.ts derives deterministic domains. environment.ts resolves semantic targets from a mix and local time. No UI dependencies.                                                                                  |
| Visual      | World.tsx attaches a scene to a bounded canvas and consumes player observations. Landscape.tsx owns Horizon. scenes.ts supplies the optional renderer factory.                                                                                      |
| Interaction | main.tsx owns routes, dialogs, saved mix selection and platform hooks. Customization.tsx handles advanced controls. session.ts supplies discovery, local hour and snapshot comparisons.                                                             |

The primary view retains familiar playback, volume, timer, mood and mixer controls. Explore filters mood, intent, instrument, description and world. Immerse uses a native modal with an optional fullscreen request. Exit remains visible and Escape is supported by the browser. All playback controls remain available from Listen without a canvas.

## Session and persistence

UI updates replace arrays. Audio-affecting snapshots go to Player. At most one normal settings message awaits acknowledgment with one dirty flag for the newest state. Play, pause and dispose bypass this queue. Serial numbers discard stale acknowledgments. Worklet clocks advance only with rendered samples. The pause ramp consumes a short interval before freezing. Context interruption resets the session. No autoplay on reload.

A small synchronous JSON snapshot under openvibes avoids an audio database. SnapshotStore compares the last observed raw value before writing. Stale tabs retain in-memory edits, give a warning and permit export. This reduces ordinary overwrite risk but cannot make simultaneous compare-and-write operations atomic. Browser eviction and quota failures remain possible. Use Settings to back up before testing. Imports validate data, ask for confirmation and stop the session before replacement. See [security](../SECURITY.md).

## Remaining coupling

The UI root still handles OS and library actions. The worklet receives application state without saved mixes. Positional DSP arrays are a compatibility constraint. A new schema needs an explicit mapping before any reorder. UI code and the renderer never drive note scheduling. Browser support, visual quality, energy and interruption behavior need owner testing.
