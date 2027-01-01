# Owner iPhone playback acceptance record

## Final release acceptance (2027-01-01)

The owner completed final acceptance testing and approved OpenVibes v0.2.0 for official release. Approved areas include the overall application experience, procedural audio, moods, visual environments, mixer, background playback and general functionality.

**Accepted non-blocking limitations for v0.2.0** (documented for future investigation; no further implementation during this release):

1. Previous/next mood controls through iOS system media controls do not work reliably.
2. Tapping the active media player on the iOS lock screen does not reopen OpenVibes.

Earlier owner-confirmed observations on the v0.2.0 preview: audio quality, moods, visuals and overall experience excellent; background audio playback works perfectly on iPhone; system media play/pause works. The seek-slot clearing and Media Session re-registration changes were retained; owner acceptance treats iOS previous/next as a known limitation rather than a release blocker. Native iOS development is deferred (docs/Native-iOS.md).

The detailed matrix below remains a regression checklist for future revisions and was **not** individually signed off row by row; do not mark individual rows as passed without actual physical-device testing. No browser automation, screenshots, computer-use or subjective listening tests were performed by Claude.

## Regression checklist

Use the production release at https://vibes.kovina.org/ in Safari on iPhone (and the installed home-screen app separately). Record iOS version, browser, connection (speaker/AirPods/Bluetooth) and result for each row when performing future regression testing.

## A. Safari tab

| #      | Scenario                    | Steps                                                                                           | Expected                                                                                                                 | Status                     |
| ------ | --------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| IOS-01 | Foreground playback         | Open preview in Safari, choose Deep Sleep, press Play                                           | Audio starts after tap; elapsed advances; visuals animate                                                                | Pending owner verification |
| IOS-02 | Silent switch               | With Ring/Silent switch on silent, press Play in foreground                                     | Audio plays (Audio Session playback category, Safari 16.4+)                                                              | Pending owner verification |
| IOS-03 | Minimize browser            | Play, swipe home to minimize Safari                                                             | Observe whether audio continues; record actual behaviour and any notice on return                                        | Pending owner verification |
| IOS-04 | Switch to another app       | Play, open another app                                                                          | Record whether audio continues and whether system media controls appear                                                  | Pending owner verification |
| IOS-05 | Lock screen                 | Play, press side button to lock                                                                 | Record whether audio continues; on unlock check state and notice                                                         | Pending owner verification |
| IOS-06 | Control Centre registration | Play in foreground, open Control Centre                                                         | Record whether a media tile appears with OpenVibes title/mood/album                                                      | Pending owner verification |
| IOS-07 | Lock-screen metadata        | Lock screen while playing                                                                       | Record title = current mood, artist = OpenVibes, album = current world, OpenVibes artwork                                | Pending owner verification |
| IOS-08 | Metadata sync               | Change mood/world during playback, check lock screen/Control Centre                             | Metadata updates to new mood/world without duplicate entries                                                             | Pending owner verification |
| IOS-09 | System play/pause           | Use lock-screen/Control Centre play and pause                                                   | Matches in-app transport state; single audio graph; no doubled audio                                                     | Pending owner verification |
| IOS-10 | System stop                 | Trigger stop from system controls where available                                               | Session stops, UI returns to Ready/00:00                                                                                 | Pending owner verification |
| IOS-11 | System previous/next        | Use system next/previous track controls                                                         | Moves to next/previous mood in app                                                                                       | Pending owner verification |
| IOS-12 | No seek controls            | Inspect system controls                                                                         | No seek bar or finite duration is shown                                                                                  | Pending owner verification |
| IOS-13 | AirPods play/pause          | Play with AirPods; press stem play/pause                                                        | Toggles playback; state stays consistent                                                                                 | Pending owner verification |
| IOS-14 | Bluetooth disconnect        | While playing on Bluetooth, turn headphones off / disconnect                                    | Record pause or route behaviour; no runaway audio or errors                                                              | Pending owner verification |
| IOS-15 | Incoming call               | Receive/place a call while playing                                                              | Audio interrupted; after call ends record whether silence or resume prompt; app requires explicit Play                   | Pending owner verification |
| IOS-16 | Audio focus change          | Play an audio/video in another app                                                              | Record interruption and return behaviour; no unexpected auto-resume                                                      | Pending owner verification |
| IOS-17 | Return to OpenVibes         | After background/lock interruption, switch back to Safari                                       | Shows accurate paused/ready state and interruption message; tapping Play resumes cleanly without doubled audio           | Pending owner verification |
| IOS-18 | Sleep timer in background   | Set 1–2 minute timer with short fade, play, background/lock the phone, wait past expiry, return | Session is ended (“Sleep timer finished.”), never silently resumes an expired session; fade noted where platform permits | Pending owner verification |
| IOS-19 | Extended background attempt | Attempt 30 minutes backgrounded/locked from foreground start                                    | Record exact duration audio survives (or confirmation it stops at background/lock)                                       | Pending owner verification |
| IOS-20 | Visual suspension & return  | While hidden/locked, then return; also test Audio only mode                                     | Canvas does not animate while hidden; on return visuals resume smoothly; audio never depends on canvas                   | Pending owner verification |
| IOS-21 | Battery / device warmth     | 20–30 minute foreground session with visuals, then Audio only                                   | Record battery use and warmth; note Eco/Low power behaviour                                                              | Pending owner verification |

## B. Installed home-screen app (PWA)

Repeat IOS-01–IOS-21 after Settings → Install App (or Share → Add to Home Screen), recording separate results. Additional rows:

| #      | Scenario                                | Expected / observation                                                                             | Status                     |
| ------ | --------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------- |
| IOS-22 | Standalone launch and icon              | Launches standalone with OpenVibes icon/title and plays in foreground                              | Pending owner verification |
| IOS-23 | Background/lock behaviour in standalone | Record actual behaviour (WebKit standalone reports differ from Safari tab; see docs/Native-iOS.md) | Pending owner verification |
| IOS-24 | iOS guidance visibility                 | Settings shows the discreet “iPhone and iPad playback” section on iOS                              | Pending owner verification |
| IOS-25 | Data persistence                        | Saved mixes survive standalone relaunch; backup export/import still works                          | Pending owner verification |

## Decision gate

- v0.2.0 accepted and released with iOS previous/next system controls and lock-screen media-player reopen documented as known limitations.
- Any future work on those two items, or on native iOS integration (docs/Native-iOS.md), requires a new owner-scoped task after the v0.2.0 feature freeze is lifted for that work.
