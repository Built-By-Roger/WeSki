# Apple Watch edition: the plan

Started 2026-12-11 (issue #312, Connor). Status: **built (phases 0 to 2), and inside the iPhone app on TestFlight since
2027-01-01 (build 1611). Nobody has recorded a try on a real Apple Watch yet.** The next release build carries it too. This
page says what the watch app does, how it works, how it talks to the iPhone app, and how each step is tested. It changes as
we learn: edit it in the same pull request as the work it describes.

## The map screen (Connor's design, built 2027-01-01)

The watch opens on a flat map of the mountain. The phone makes it once per mountain (`watchMap` in `src/watchmap.js`,
about 40 KB for Jay Peak) and sends it as a file; after that only positions cross the link.

- **Which way is up:** downhill along the run you are on (its overall direction over about 230 m, not each bend); on a
  lift, the way it is going; beside a run, straight down the slope; on the flat, the last direction. The phone works it
  out (`WayUp`), so it is tested with the real terrain. There is no compass.
- **Crown:** starts close with you in the middle. Zooming out keeps you there until an edge of the map reaches the edge
  of the screen; that edge then stays put. It stops when the whole mountain fits, and the bar then shows only the
  mountain's name, until you zoom in again.
- **Finger:** slides the map. The recenter button goes back to you at the first zoom.
- **Friends:** their own rider (a still picture the phone makes once per look and sends. `src/softface.js` works it out
  without the graphics chip, which iPhones block in the background, so it also works with the phone in a pocket; for the
  moment until it arrives, the lock screen card's plain rider) in a bubble as large as the circle around you. Out of view: at the edge with an arrow. Those who
  would cover each other share one bubble with their initials; tapping it lists them over the see-through map, above
  the bar, scrolled with the crown.
- **Find a friend:** tap one. Their ring turns orange; in view, a dotted line leads to them. "Take me there" starts
  directions on the phone.
- **Directions:** the map stays. The phone's route line is drawn on it in the same blue (`routeLine`), with a dot where the
  next turn is. You stand lower on the screen, so more of the way ahead shows. The bar changes from the day's numbers to the next turn: arrow, distance, run.
- **Skiing fast** (the phone's motion lock): the map follows but cannot be moved. SOS always works.
- **The bar:** run and day's numbers, or the lift and the minutes left, or the next turn. Tap it or swipe it up for
  Friends, Today, Directions and Emergency.

Swift: `MountainMap.swift` (the file and the arithmetic), `MapCanvas.swift` (drawing, bubbles), `MapScreen.swift`,
`Screens.swift` (the rest). CI photographs every screen with what `tools/dev/watch_demo.mjs` makes from the phone's own
code. **Not tried on a real Apple Watch:** the crown's feel, touch, how fast the files arrive, and battery.

## Wrist taps before a turn (#1115, 2027-01-01)

A watch app can play a tap only while it is active, or during a workout session, which we do not use. So the tap comes from
one of two places, never both on purpose:

1. **The watch app**, when it is open and lit. At each cue (`TurnCues`) the phone asks it with a message; it plays the tap
   and answers whether it really did. It plays nothing that took more than a second to arrive.
2. **A notification made on the phone**, when the answer is no or none comes within 1.5 seconds. With the iPhone locked or its
   screen off, the system shows it on a watch that is on the wrist and unlocked, with a tap. Otherwise it shows on the iPhone.

- None while SkiWithMe is open in front on the iPhone, and none for a new route or a reroute (the watch app alone taps those).
- The words are those of the spoken directions (`cueLine` in `src/voice.js`), with voice off too.
- One notification at a time: each replaces the one before. It goes after two minutes, when the watch app taps the next one,
  and when directions end.
- Permission is asked once, when a route is found with the phone in hand and a paired watch has the app. It is the phone's
  one permission for all of SkiWithMe's notifications, powder alerts too. Refused, directions work as before and only the watch
  app taps.

**Limits.** The iPhone has to be locked: put away with SkiWithMe still open and the screen on, it makes no notification (the
app says so once when directions start, and in More). Locked, directions go on, as background location stays on.
Silent or Focus settings, or notifications switched off for SkiWithMe in the iPhone's Watch app, can stop the tap.
With the iPhone in use in another app, or the watch off the wrist, the turn shows on the iPhone. If the watch app plays the
tap but its answer is lost, the notification still comes; the watch app silences it while it is in front. A watch app older
than the phone app may tap twice while it is open. **Not tried on a real iPhone or Apple Watch:** whether the tap is felt,
how late it comes, and whether a replaced notification taps again every time (#1066).

## What is built (2026-12-10; the screens were replaced by the section above)

| Part | Where | Checked how |
| --- | --- | --- |
| Message shapes: snapshot (resort, run or lift with its rating colour, speed, today's stats, friends with distance, compass bearing and what they are doing, meeting point, directions' next step, emergency numbers and position), size cap, checked watch commands, `WatchBridge` (sends only to a paired watch with the app, at most every 2 s, skips repeats, heartbeat every 30 s) | `src/watchlink.js` | `tests/watchlink.test.js` (18 tests, incl. real emergency numbers for Stowe and Zermatt) |
| The app builds the snapshot and obeys watch buttons (start, end and save, go to a friend, go to the meeting point, end directions) | `src/main.js`, "Apple Watch" block before `tick()`; `ios-beta/native.js` sets `window.SkiWithMeWatch` (iPhone app only) | `npm test`, lint, ios-prepare simulated; the website and Android never set `window.SkiWithMeWatch`, so nothing runs there |
| iPhone plugin: WatchConnectivity, application context plus an instant message when the watch screen is open, presses kept until JavaScript listens, the newest snapshot kept until the session is ready | `ios-beta/watch/phone/SkiWithMeWatchPlugin.swift` (also `MainViewController`, which registers it) | builds only on the Mac runner (workflow below) |
| Watch app: Now (resort, run with rating chip, speed, vertical, Start tracking or End & save with a confirmation, SOS button, directions card with End), Today, Friends (meeting point first, then friends nearest first, arrow north-up, tap for "Go to …"), Emergency (patrol and general numbers that dial from the watch, position, a fallback 911/112 screen before any snapshot); one big screen only while the phone's motion lock is on; wrist taps when directions start, change step and arrive | `ios-beta/watch/app/` | type-checked against the Mac SDK with stand-ins; built and screenshotted in CI |
| Watch-face widget (circular, rectangular, inline, corner): today's vertical while tracking, live friends in a group, else the app's name | `ios-beta/watch/widget/`, `ios-beta/watch/shared/WidgetText.swift` | built in CI |
| Adding both targets to the generated Xcode project (embed steps, same version and build number as the iPhone app, icon from the logo) | `ios-beta/watch/add_watch.py`, called by `configure.py` when `SKIWITHME_WATCH=1` | `ios-beta/test_add_watch.py` against a saved copy of Capacitor 9's project (`watch/testdata/`): every reference resolves, files go to the right targets |
| CI | `.github/workflows/watch-build.yml` (pull requests touching `ios-beta/` or `src/watchlink.js`): device and simulator builds, checks the watch app and widget are embedded, screenshots of each watch screen with made-up data on one simulated watch (the last in the runner's list; its name is in the log), then of the iPhone app starting, and last the same screens on a 46 mm watch, in a size the App Store takes; `ios-beta.yml` adds the watch only when `vars.WATCH_IN_TESTFLIGHT == 'true'` | artifacts "SkiWithMe-watch" and "SkiWithMe-watch-app-store" on the run |

Added on 2026-12-10 and 2026-12-11: a wrist tap before each turn and the distance to it (`TurnCues` in
`src/watchlink.js`, same timing as the spoken directions), lift waits (`watchLift`), and the watch's own labels in the
app's ten languages (`ios-beta/watch/strings.py`, made into `shared/L10n.swift` by `make_l10n.py`).

The iPhone's lock screen card (#1083) also appears in the watch's Smart Stack, with a small layout of its own (#1116): "On
the Apple Watch" in `docs/LOCK_SCREEN.md`.

Not built yet: recording without the phone and Apple Health from the watch (phase 3), and a watch-side unit test target.

### The watch in TestFlight and in releases

Switched on since 2027-01-01. The watch app and its widget each have an App ID and an App Store profile (Apple's developer
website), saved as base64 text in a secret of the GitHub environment `production`:

| App ID | Secret with its profile |
| --- | --- |
| `app.builtbyroger.skiwithme.watchkitapp` | `IOS_WATCH_PROFILE_BASE64` |
| `app.builtbyroger.skiwithme.watchkitapp.widget` | `IOS_WATCH_WIDGET_PROFILE_BASE64` |

Both App IDs have App Groups switched on with `group.app.builtbyroger.skiwithme`: the widget reads the watch app's last snapshot
through it. The iPhone app's own App ID does not need it. **A profile runs out after a year:** make a new one for the same App ID
with the same distribution certificate as the app's profile, and replace the secret. Never put a profile into a chat.

**To take the watch out again,** set the repository variable `WATCH_IN_TESTFLIGHT` to anything but `true` (GitHub → Settings →
Secrets and variables → Actions → Variables). The next build is then the iPhone app alone.

## The idea in one paragraph

The watch is for the moments when taking out a phone is a pain: on a chair with gloves on, in a lift line, skiing to
meet a friend. It shows a few things at a glance (where am I, where are my friends, which way next, how was my day),
taps your wrist at turns, and has the emergency screen one press away. The iPhone stays the brain: it holds the 3D map,
the routing, the group connection and the pass. The watch is a small, fast remote and display for it. Later, the watch
can also record a ski day on its own when the phone is left in the car.

## What the watch has

Ordered by how much it helps on the hill. Phase numbers are in the next section.

| Feature | What the skier sees | Phase |
| --- | --- | --- |
| **Now** screen | Resort, the run or lift you are on with its rating colour, speed, today's vertical | 1 |
| **Start / stop tracking** | One big button; the iPhone starts or stops its ski session | 1 |
| **Today** | Runs, vertical, distance, top speed, lifts ridden (the phone's "Your ski day" numbers) | 1 |
| **Emergency (SOS)** | Patrol number and local numbers, your coordinates and nearest run. Calls through the watch | 1 |
| **Smart Stack widget / complication** | Today's vertical or "3 friends on the mountain" on the watch face | 1 |
| **Friends** | Each group member: name, distance and an arrow toward them, the run or lift they are on, how old the position is | 2 |
| **Directions on the wrist** | Next step in large text ("Take Gondola, then Upper Lord"), a tap on the wrist before each turn, the walk parts shown as walks | 2 |
| **Meet up** | "Go to Anna" and "Go to the meeting point" start directions on the phone; directions to friends stay free as on the phone | 2 |
| **Lift wait** | The live or usual wait for the lift you are heading to | 2 |
| **Record without the phone** | The watch records the day with its own GPS and sends it to the phone later | 3 |
| **Apple Health** | Optional: save each ski day as a "Downhill skiing" workout with heart rate | 3 |
| **Map** | A flat drawing of the runs with you and your friends (no 3D); the main screen | built |

Left out on purpose: the 3D map (far too heavy for a watch), the Forecast, the start-screen globe, map reports, account
and pass screens (all stay on the phone).

**Eyes on the snow.** The watch follows the phone's motion lock rules (`src/motionlock.js`): while skiing fast the map
only follows (or the next turn shows large), and it talks to you through taps on the wrist, never asking you to read or touch.

**Paid features.** The watch adds no new purchase. It shows what the phone's pass allows (`src/passrules.js`): the
watch is free, and so are directions shown on screen (spoken ones need the pass). The pass is never bought on the watch.

## How it works

### The watch app is native code, not the web app

Our iPhone app is the web app inside a Capacitor wrapper. watchOS has no web view, so none of `src/` can run on the watch.
The watch app is written in Swift and SwiftUI and is deliberately small: it draws screens and sends button presses. All
the hard work (routing, run detection, stats, group, waits) stays in our JavaScript on the iPhone, so it is written and
tested once.

### How the watch talks to the iPhone

Through our own small plugin (`ios-beta/watch/phone/SkiWithMeWatchPlugin.swift`), which uses Apple's WatchConnectivity. Both
sides of the link are ours, with no new dependency.

What crosses the link every few seconds, kept small on purpose (the map and the riders' pictures go once, as files):

| Phone to watch | When | Size |
| --- | --- | --- |
| `state`: resort name, tracking on/off, current run or lift (name, rating), speed, today's stats | Every few seconds while tracking, as "application context" (only the newest one is kept) | under 1 KB |
| `friends`: name, distance, bearing, run or lift, age of position, for each member | When the group updates, at most every 5 s | under 2 KB |
| `route`: the next two steps, distance to the next turn, the turn direction | When directions are on and the step changes | under 1 KB |
| `sos`: patrol and local numbers, coordinates, nearest run and lift | When a resort opens, and on request | under 1 KB |

| Watch to phone | What the phone does |
| --- | --- |
| `start` / `stop` | Starts or stops tracking, as the phone's own button does |
| `goto` friend or meeting point | Starts directions there |
| `refresh` | Sends a fresh `state` (when the watch screen wakes) |

The message shapes go in one file, `src/watchlink.js`, which builds them from the app's own data (pure functions, with
vitest tests like the rest of `src/`), and `ios-beta/native.js` sends them through the plugin. If no watch is paired, the
plugin is never asked and the iPhone app behaves exactly as now.

**When the phone is locked or the app is in the background.** The iPhone app already keeps running while tracking
(background location, `UIBackgroundModes: location`), which is when the watch matters, so messages keep flowing. When
the phone app is closed, the watch shows the last state with its age and a "Open SkiWithMe on your iPhone" line.

### Phase 3: the watch on its own

For skiers who leave the phone in a locker. The watch starts a workout session (activity type downhill skiing), which
keeps GPS and the app running with the screen down, records positions, and sends the whole day to the phone when they
are next together. The phone runs it through the same `Tracker` and stats as its own recordings, so the day appears in
History. Runs and lifts are worked out on the phone, so the watch does not need the map. Directions and live friends
need the network: on a cellular watch the watch could talk to our server directly (`/api/groups/<code>/ws`); that is a
separate decision once phase 2 is in use. Saving the day to Apple Health needs HealthKit permission, a new line in the
privacy policy and the App Store privacy form (`docs/PRIVACY_DATA.md`, `docs/STORE_RELEASE.md`).

## How it is built and shipped

- The watch app is a second target inside the iPhone app's Xcode project, so it ships in the same App Store listing and
  the same TestFlight build. No separate app record, no separate review.
- Our Xcode project is made fresh by `npx cap add ios` on every CI run, so `ios-beta/watch/add_watch.py` adds the watch app
  and its widget to it each time.
- App Store: a build with the watch app needs watch screenshots in the listing ("Apple Watch" in `docs/STORE_RELEASE.md`).
- Wear OS (Android watches) is out of scope here. The phone-side message file (`src/watchlink.js`) is written so a
  Wear OS app could reuse it later.

## Phases

Each phase is its own pull request into `main`, with its own TestFlight build tried on a real iPhone and Apple Watch.

### Phase 0: the empty watch app ships

- Built: the watch target is added by script, and the phone sends the watch its state.
- **Done when:** the TestFlight build installs the watch app on a real watch, and the watch shows the resort the phone
  has open. CI builds both targets and keeps a watch simulator screenshot.

### Phase 1: on the hill

- Now, Today, Start/Stop, Emergency, Smart Stack widget, and the lock screen card in the Smart Stack. Built.
- **Done when:** one real ski session (or a walk with Simulated location) shows the right run, speed and stats on the
  watch, start/stop from the watch works with the phone locked, and the SOS screen dials from the watch.

### Phase 2: together

- Friends, Directions with wrist taps, Meet up, Lift wait. Built.
- **Done when:** two people in one group each see the other on their watch with a correct arrow and distance, and one
  route at a resort gives a tap before every turn and none after the end.

### Phase 3: on its own

- Recording without the phone, sync to History, optional Apple Health.
- **Done when:** a day recorded on the watch alone appears in the phone's History with the same runs the phone would
  have found, and the watch battery lasts a full ski day (to be measured).

## Testing

- **Every pull request:** vitest tests for `src/watchlink.js` (message shapes, sizes, what is left out without a pass);
  the existing `npm test`, lint and smoke run; the CI watch simulator build and screenshot.
- **Real devices:** WatchConnectivity does not work between simulators, so every phase needs a real iPhone and a real
  Apple Watch. Nothing in this project has been tried on a real phone yet, so phase 0 is also the first real-device
  test of the iPhone app. A short tester checklist per phase goes in the pull request.
- **Battery:** measure the iPhone's battery over a tracked day with and without the watch, and in phase 3 the watch's.

## Lessons from Zach's earlier watch app (from #312), and where they stand

Applied: a companion app that may also run alone (`WKRunsIndependentlyOfCompanionApp`), never watch-only; bundle ids
registered by hand ("The watch in TestFlight and in releases" above); nothing secret in application context (only the snapshot's plain text); no usage
strings needed yet (the watch asks for no location or health data in this cut; when phase 3 does, they go in the
watch's own Info.plist); presses queued until the link is ready; the widget reads the watch's own shared store;
simulators picked by id in CI; one big number per screen, two taps at most, no paging while moving. Still to watch for:
WebSockets on a real watch (TN3135) and `MAX_SESSIONS = 2` if the watch ever talks to the server itself (phase 3), and
exactly one workout session (phase 3).

## Open questions for Connor and Zach

1. Which Apple Watches do we support? Recent watchOS only keeps the code simplest; it drops older watches.
2. Is recording on the watch alone (phase 3) worth the battery and Apple Health privacy work, or is the watch always a
   companion to the phone?

## Sources

- Apple, running workout sessions: https://developer.apple.com/documentation/healthkit/running-workout-sessions
- Apple's snow sports APIs (watchOS 4.2, 2018): https://9to5mac.com/2018/02/28/apple-watch-series-3-users-can-now-track-skiing-and-snowboarding-activity/
