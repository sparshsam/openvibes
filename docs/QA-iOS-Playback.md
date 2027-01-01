# Owner iPhone playback acceptance checklist — P1

All items below are **pending owner verification on a physical iPhone**. Automated tests cover the adapter, Media Session registration, state sync, output routing, interruption messages and timer reconciliation, but cannot prove iOS system behaviour. Record iOS version, browser (Safari/Chrome/etc.), Safari tab vs installed home-screen app, connection (speaker/AirPods/Bluetooth), and result for each row.

Use the latest Vercel preview URL from PR #1 (SSO-protected: sign in to Vercel as the owner when prompted) in Safari. For the installed configuration use Settings → Install App, then repeat the same rows in the installed app.

## Expected platform limits (read first)

- On iOS, WebKit suspends Web Audio when Safari/tab is backgrounded or the screen locks. The app will show “Paused”/an interruption notice and require Play after returning; it does not auto-resume.
- Control Centre/lock-screen registration depends on WebKit promoting playback. If nothing appears on iOS even while foregrounded, record it as expected WebKit limitation pending the native path (docs/Native-iOS.md).
- With Safari 16.4+ the Audio Session API requests the playback category, so audio should keep playing with the Ring/Silent switch on while the app is foregrounded — verify.
- Installing the home-screen app does **not** currently promise background audio (WebKit #198277); record both configurations separately.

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

- If IOS-01/IOS-02 pass and IOS-06–IOS-12 are acceptable in Safari, background limitation remains documented; owner decides whether Safari-only foreground use is acceptable for v0.2.0.
- If reliable background playback is required, authorize the Phase 1 native iOS work in docs/Native-iOS.md. The P1 is not resolved until the owner confirms the required iPhone behaviour.
