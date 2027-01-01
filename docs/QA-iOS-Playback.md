# Owner iPhone playback acceptance checklist — P1

All items below are **pending owner verification on the final candidate** (rows remain unchecked for final acceptance). Automated tests cover the adapter, Media Session registration/re-registration, state sync, output routing, interruption messages and timer reconciliation, but cannot prove iOS system behaviour. Record iOS version, browser (Safari/Chrome/etc.), Safari tab vs installed home-screen app, connection (speaker/AirPods/Bluetooth), and result for each row.

## Owner-confirmed observations (2027-01-01 feedback on the v0.2.0 preview)

- Audio quality, moods, visuals and overall experience: **excellent**.
- **Background audio playback works perfectly on iPhone.**
- **System media play/pause works.**
- **Previous/next mood controls through system media controls did not work** in that run. Fix in this candidate: clear `seekbackward`/`seekforward`/`seekto` transport slots and re-register Media Session metadata/handlers/state when playback starts or restarts (plus settle retry), on mood/world change, on visibility return and `pageshow`. Owner re-test requested (IOS-11).
- Effectiveness of some mixer controls was uncertain. This candidate adds a numerical control/layer audit (see docs/QA-Evidence.md) and visible Mixer hints; subjective listening remains owner-verified.

Use the latest Vercel preview URL from PR #1 (SSO-protected: sign in to Vercel as the owner when prompted) in Safari. For the installed configuration use Settings → Install App, then repeat the same rows in the installed app.

## Expected behaviour (read first)

- Owner-confirmed on iPhone: background audio playback works, and system media play/pause works. The Audio Session `playback` category is declared while playing; keep verifying after any playback changes.
- System previous/next mood controls depend on iOS exposing track-skip buttons; this candidate frees the transport slots and refreshes registrations. Verify and record whether lock-screen/Control Centre buttons change mood.
- With Safari 16.4+ the playback audio category should also ignore the Ring/Silent switch in foreground — verify.
- Record Safari tab and installed home-screen app behaviour separately; do not assume they are identical.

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

- Background playback and system play/pause are owner-confirmed working on iPhone; P1 is resolved for those. Remaining acceptance for this candidate: owner confirms previous/next system controls (IOS-11), mixer listening impressions, and any installed-PWA differences.
- If a future requirement needs behaviour beyond the confirmed web capabilities, the native contingency in docs/Native-iOS.md remains available but is not required for v0.2.0.
