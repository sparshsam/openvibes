# Architecture of the 0.2.0 candidate

Read the [vision](Vision.md), [environment contract](environment-Architecture.md), [audio design](Audio.md) and [rendering design](Procedural-Visuals.md). The historical architecture review is preserved at cd02c1b. The unchanged original candidate is at 62307dd.

| Boundary    | Source and responsibilities                                                                                                                                                                                                                         |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audio       | score.ts and arrangements.ts choose notes and timing. instruments.ts and nature.ts generate samples. engine.ts smooths, mixes and limits. worklet.ts processes stereo frames. player.ts owns one reusable context and serializes transport changes. |
| Environment | data.ts validates external input. random.ts derives deterministic domains. environment.ts resolves semantic targets from a mix and local time. No UI dependencies.                                                                                  |
| Visual      | World.tsx attaches a scene to a bounded canvas and consumes player observations. Landscape.tsx owns Horizon. scenes.ts supplies the optional renderer factory.                                                                                      |
| Interaction | main.tsx owns views, dialogs, saved mix selection and platform hooks. Customization.tsx handles advanced controls. session.ts supplies discovery, local hour and snapshot comparisons. playback.ts adapts platform media behaviour.                 |

The primary view retains familiar playback, volume, timer, mood and mixer controls. Explore filters mood, intent, instrument, description and world. Immerse uses a native modal with an optional fullscreen request. Exit remains visible and Escape is supported by the browser. All playback controls remain available from Listen without a canvas.

## Playback adapter and platform integration

`src/playback.ts` isolates platform media behaviour from the DSP and UI. It detects capabilities (iOS/iPadOS, installed standalone web app, Media Session, Media Metadata, Safari Audio Session API, expected background-audio support), owns the single output connection from the worklet node to `ctx.destination` (reconnects are idempotent; teardown disconnects exactly once), registers Media Session metadata and handlers, and keeps system playback state aligned with `Player`. Media metadata uses title = current mood, artist = OpenVibes, album = current world and locally bundled 192/512 artwork. Handlers cover play, pause, stop, previous mood and next mood only — no seek or position state because playback is endless and generated. Unsupported actions are skipped without error.

On Safari 16.4+ the adapter sets `navigator.audioSession.type = "playback"` while playing (returning to `"auto"` when idle) and cycles `"ambient"` → `"playback"` on `pageshow`/visibility return to work around WebKit's cached GPU-process category after relaunch. On iOS, WebKit suspends `AudioContext` when the page is hidden or locked; the player then resets with a platform-specific interruption message and requires an explicit Play — it never auto-resumes. `World.tsx` already stops animation frames while `document.hidden`, skips resize work and restarts on `visibilitychange`; CSS canvas animation is paused via `.hidden`; audio scheduling never depends on visuals. See docs/Native-iOS.md for the evaluated MediaStream bridge (not adopted) and the native contingency.

## Session and persistence

UI updates replace arrays. Audio-affecting snapshots go to Player. At most one normal settings message awaits acknowledgment with one dirty flag for the newest state. Play, pause and dispose bypass this queue. Serial numbers discard stale acknowledgments. Worklet clocks advance only with rendered samples. The pause ramp consumes a short interval before freezing. Context interruption resets the session with an adapter-provided message. No autoplay on reload. The sleep timer also reconciles in wall-clock active time (pauses excluded): if it expires while audio or execution is suspended, Player ends the session with a "Sleep timer finished." notice and refuses to resume the expired session; the next explicit Play starts a fresh session.

A small synchronous JSON snapshot under openvibes avoids an audio database. SnapshotStore compares the last observed raw value before writing. Stale tabs retain in-memory edits, give a warning and permit export. This reduces ordinary overwrite risk but cannot make simultaneous compare-and-write operations atomic. Browser eviction and quota failures remain possible. Use Settings to back up before testing. Imports validate data, ask for confirmation and stop the session before replacement. See [security](../SECURITY.md).

## Remaining coupling

The UI root still handles OS and library actions. The worklet receives application state without saved mixes. Positional DSP arrays are a compatibility constraint. A new schema needs an explicit mapping before any reorder. UI code and the renderer never drive note scheduling. Browser support, visual quality, energy and interruption behavior need owner testing.
