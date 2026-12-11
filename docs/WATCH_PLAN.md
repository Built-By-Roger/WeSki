# Apple Watch edition: the plan

Started 2026-12-11 (issue #312, Connor). Status: **plan only, nothing built yet.** This page says what the watch app
does, how it works, how it talks to the iPhone app, and how each step is tested. It is meant to change as we learn:
edit it in the same pull request as the work it describes.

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
| **Simple map** | A flat drawing of the runs near you with your dot and friends' dots (no 3D) | 3, maybe |

Left out on purpose: the 3D map (far too heavy for a watch), the Forecast, the start-screen globe, map reports, account
and pass screens (all stay on the phone).

**Eyes on the snow.** The watch follows the phone's motion lock rules (`src/motionlock.js`): while skiing fast it shows
only speed and a large "next turn" hint, and talks to you through taps on the wrist, never asking you to read or touch.

**Paid features.** The watch adds no new purchase. It shows what the phone's pass allows (`src/passrules.js`): directions
need a pass, except to friends and meeting points; the rest of the watch is free. The pass is never bought on the watch.

## How it works

### The watch app is native code, not the web app

Our iPhone app is the web app inside a Capacitor wrapper. watchOS has no web view, so none of `src/` can run on the watch.
The watch app is written in Swift and SwiftUI and is deliberately small: it draws screens and sends button presses. All
the hard work (routing, run detection, stats, group, waits) stays in our JavaScript on the iPhone, so it is written and
tested once.

### How the watch talks to the iPhone

Apple's WatchConnectivity framework, reached from our JavaScript through a Capacitor plugin. The candidate is
`@capgo/capacitor-watch` (two-way messages, "application context" that always holds the latest state, queued
transfers, request and reply). Its major version follows Capacitor's, the same vendor as our purchases plugin
(`@capgo/native-purchases`), and its watch side is a small Swift library. Capacitor's own `@capacitor/watch` is marked
experimental and unsupported, so it is the fallback, not the plan. **To check in phase 0:** that the plugin works with
our Capacitor version (8 today, 9 in #309) and with Xcode on the `macos-26` runner.

What crosses the link, kept small on purpose (the watch never gets the map):

| Phone to watch | When | Size |
| --- | --- | --- |
| `state`: resort name, tracking on/off, current run or lift (name, rating), speed, today's stats, pass flags | Every few seconds while tracking, as "application context" (only the newest one is kept) | under 1 KB |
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

### A quick win before the watch app: the Smart Stack

Recent watchOS versions show an iPhone app's Live Activity in the watch's Smart Stack with no watch app at all. A Live
Activity "Skiing at Stowe · 4,210 ft vertical · Next: Gondola" would put something on the wrist in phase 1 with very
little watch code, and the same Live Activity also shows on the iPhone lock screen. **To check:** whether a Capacitor
app can run a Live Activity from our CI build (it needs a small widget extension, like the watch app).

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
- Our Xcode project is made fresh by `npx cap add ios` on every CI run (`.github/workflows/ios-beta.yml`), so the watch
  target has to be added by script too. Plan: the watch Swift files live in `ios-beta/watch/`, and a small script adds
  the target with the `xcodeproj` Ruby library that macOS runners already have (alternative: XcodeGen). **Phase 0
  proves this** before any feature work.
- Signing: the watch app needs its own bundle id, `app.builtbyroger.skiwithme.watchkitapp`, registered in the Apple
  developer account, and a profile for it. Connor creates these in the Apple developer website (Claude cannot), and the
  CI keys may need one more profile secret.
- The CI simulator run (`ios-beta.yml`) also builds the watch app for the watch simulator and takes a screenshot.
- App Store: the listing needs watch screenshots once the watch app is in a release build; the iPhone-only listing is
  untouched until then.
- Wear OS (Android watches) is out of scope here. The phone-side message file (`src/watchlink.js`) is written so a
  Wear OS app could reuse it later.

## Phases

Each phase is its own pull request into `main`, with its own TestFlight build tried on a real iPhone and Apple Watch.

### Phase 0: the empty watch app ships

- Watch target added by script, a "SkiWithMe" screen with the logo and "Connected to iPhone" or "iPhone not reachable".
- `@capgo/capacitor-watch` added; the phone sends one test `state`; the watch shows the resort name.
- **Done when:** the TestFlight build installs the watch app on a real watch, and the watch shows the resort the phone
  has open. CI builds both targets and keeps a watch simulator screenshot.

### Phase 1: on the hill

- Now, Today, Start/Stop, Emergency, Smart Stack widget (or the Live Activity, whichever phase 0 shows is simpler).
- **Done when:** one real ski session (or a walk with Simulated location) shows the right run, speed and stats on the
  watch, start/stop from the watch works with the phone locked, and the SOS screen dials from the watch.

### Phase 2: together

- Friends, Directions with wrist taps, Meet up, Lift wait.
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

## Open questions for Connor and Zach

1. Which watch features matter most to you for the first release? The table's order is Claude's guess.
2. Phase 1 on the wrist: a full watch app, or start with only the iPhone Live Activity in the Smart Stack?
3. Which Apple Watches do we support? Recent watchOS only keeps the code simplest; it drops older watches.
4. Is recording on the watch alone (phase 3) worth the battery and Apple Health privacy work, or is the watch always a
   companion to the phone?
5. Should the watch app be in the first App Store release after the current review, or wait until phases 1 and 2 are done?

## Sources

- Capgo watch plugin: https://capgo.app/blog/capacitor-apple-watch-app/ and https://capgo.app/plugins/capacitor-watch/
  (vendor pages: they say watchOS has no web view, the watch side is SwiftUI, and simulators do not support
  WatchConnectivity).
- Capacitor's experimental watch plugin: https://capacitorjs.com/docs/apis/watch
- Apple, running workout sessions: https://developer.apple.com/documentation/healthkit/running-workout-sessions
- Apple's snow sports APIs (watchOS 4.2, 2018): https://9to5mac.com/2018/02/28/apple-watch-series-3-users-can-now-track-skiing-and-snowboarding-activity/
