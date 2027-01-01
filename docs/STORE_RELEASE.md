# Getting SkiWithMe into the App Store and Google Play

Started 2026-12-01 (issue #265). This is the owner's step-by-step list for both stores, with the text and answers to
paste. Payments set-up is in `docs/PAYMENTS_SETUP.md`; how the apps are built is in `docs/DEVELOPMENT_PROCESS.md`.

The answers for the privacy forms are Claude's reading of `docs/PRIVACY_DATA.md` and `public/legal/privacy.html`, not
legal advice. If the app starts collecting something new, both forms must be updated.

**Golden rule:** never paste a key, password, token or sign-in code into a chat or an issue. They go into GitHub or
Cloudflare secrets, and into the stores' own review-notes boxes.

## What is built, and what is not

| | iPhone | Android |
| --- | --- | --- |
| App builds on every published release | yes, to TestFlight | yes, a test file; the Play Store file once the upload key exists |
| Version of a build | the release tag's number: `v1.4.0` gives 1.4.0 | the same |
| Buying passes | Apple in-app purchases (not yet tried on a real iPhone) | Google Play billing, built 2026-12-01 (not yet tried on a real phone; needs step 7 below) |
| Restore purchases, manage subscription | yes | yes |
| Delete my account in the app | yes | yes (same screen) |
| Sign-in for store reviewers | yes (below) | yes (same server) |
| Tried on a real phone | no | no |

## Version numbers

Both apps take their version from the release tag (#1029): the release `v1.4.0` builds version 1.4.0 of each. There is no
number to edit, except on an urgent fix branched from `v.1.3.0` (below). The build numbers go up by themselves.

- **A hand run on `main`** (or on another branch) has no tag of its own and uses the highest version among the tags. The older tag
  `v.1.3.0` counts as 1.3.0.
- **Apple closes a version once it is approved.** After that not even a new build number gets another upload of it into
  TestFlight ([the v1.2.3 run](https://github.com/Built-By-Roger/WeSki/actions/runs/50413490323) failed that way: it still
  packaged 1.2.2). So once Apple has approved the newest release's version, a hand run of **iPhone beta** on `main` builds but its
  upload is refused: publish the next release, with a higher number, to get a new build to testers. Rerunning a failed
  job keeps the same version.
- **A mistyped tag** stops both builds before they start ("Version numbers" in `docs/DEVELOPMENT_PROCESS.md`).
- The apps of release `v.1.3.0` were built as 1.2.3, before this rule. The first release after it must be higher than 1.3.0.
- **An urgent fix branched from `v.1.3.0`** still uses the old rules. Bring the change of #1029 into that branch first, or its
  apps are built as 1.2.3 and a mistyped tag is not refused.

## The Mac that builds the iPhone app

A release builds on GitHub's `xcode-27` Mac, which has the iOS 27 SDK (Apple's building kit for that iOS version). When none is
free, a second run starts by itself on a spare, `macos-26-intel` (#1076; what you see then is under "Publishing a release" in
`docs/DEVELOPMENT_PROCESS.md`). A run by hand can also choose `macos-26` or `macos-26-intel` from the start (#1048).

**Why an Intel Mac:** `xcode-27` and `macos-26` both have Apple's own chip, and GitHub runs short of those together: on 2026-12-30
one run got no `xcode-27` and the next no `macos-26`. The Intel Macs are a separate stock, also free for us. The app that comes out is the same kind of iPhone app.
There is a report of `macos-26-intel` freezing in about 1 to 2 of 100 jobs
([runner-images #15596](https://github.com/actions/runner-images/issues/15596)). A frozen build fails and is not tried again. It can hold up
the next build for up to an hour before GitHub stops it: cancel the run by hand when nothing moves for a long time.

On `macos-26-intel` the test launch on the iPhone Simulator is skipped, because it is too slow there (still running after 18
minutes, against 8 to 14 on `xcode-27`). So the first install from TestFlight is the first time that build is opened.

**From April 2027 Apple only accepts uploads built with the iOS 27 SDK (#453).** Before then, either GitHub has put that SDK on
`macos-26-intel` (the step "Build for iPhone" prints the Xcode version), or the spare must go: it would build the app
and Apple would refuse it. Expect the second: GitHub has Xcode 27 only on Macs with Apple's chip (2026-12-30), and
[has said](https://github.blog/changelog/2025-09-19-github-actions-macos-13-runner-image-is-closing-down/) that its Intel Macs end
in autumn 2027. The same limit holds for `macos-26` in a run by hand. The spare is set in `tools/ios_mac.mjs` (`SPARE`), which the job "check-mac" in
`.github/workflows/ios-beta.yml` runs; the choice for a run by hand is in that file too. The larger Macs (`-large`, `-xlarge`) cost money
and are not used.

## What's New text (both stores)

**Rule (owner, 2026-12-18):** "What's New" (Apple) and the release notes (Google) list everything new since the version
the stores last showed to the public, not since the last tag. The first store version was 1.0, Apple build 781
(iPhone beta run 78, commit 516f882, 2026-12-11); 1.2.2 is the first update after it, so its notes cover 516f882 to
v1.2.2. After each store release, write here which build went out, and start the next notes from it. Apple allows 4,000
characters; Google allows 500 per language, so Google gets a shorter list.

### Version 1.4.0 (draft of 2027-01-01, for the owners to read)

Everything new since release `v.1.3.0` (whose apps are numbered 1.2.3). **Check first which version each store shows to the
public.** If it is older than 1.2.3, add what `v.1.3.0` brought: "Sign in with Apple or Google" and "Parents can add a child under 13
to their own family group". No prices here: the stores show their own.

Apple:

```
FREE FOR EVERYONE NOW
• Directions on the screen, anywhere on the mountain
• Create a group (you only need an account)
• Open all your saved ski days, with stats and replays
• 6-day ski forecast for any mountain, one at a time

SNOW AND WEATHER
• Map layers: new snow, snow or rain, freezing level, temperature and wind, coloured on the 3D mountain. Today is free
• With a pass: the days ahead, steepness, and sun and shade
• With a pass: 15 days of forecast, the later ones estimated
• With a pass: powder alerts. Pick your mountains and an amount for each, and see when fresh snow is coming as you open the app

YOUR SKI DAYS
• 28 badges, worked out on your phone. None for speed
• A picture of your day to share
• A short video of your day on the 3D mountain
• Bring in ski days from other apps and watches (GPX), and export yours

WITH FRIENDS
• Invite your crew with a link
• 18 or over? Compare vertical, runs and ski days in your group, if you choose to show yours
• The Crew Season Pass now covers 6 people
• Costumes now need your own pass, in a group too

ON THE MOUNTAIN
• With a pass: spoken directions
• Lift and run status at about 285 mountains, where the resort reports it
• Tap a run to see its steepest part, the direction it faces and its hours in the sun
• A more natural winter landscape on the 3D map
• Directions warn about steep walks, and take you down on skis where there is a way at your level
• Ratings checked at more than 900 mountains, more ski patrol numbers, and many map corrections
```

Google (500 characters at most; this is 474):

```
• Free now: directions, groups, all saved ski days, 6-day forecast
• Weather layers on the 3D map
• With a pass: spoken directions, 15-day forecast (later days estimated), powder alerts
• Badges and a picture of your day
• Import and export ski days (GPX)
• Invite friends with a link; compare totals (18+)
• Crew Season Pass covers 6 people
• Lift and run status at about 285 mountains, where reported
• Clearer directions, ratings checked at 900+ mountains, many map fixes
```

Where the numbers come from (2027-01-01): 285 = 270 mountains in `worker/liftradar-ids.json` and 16 on the resort feed (#1035; on
that day 21 of the 274 had no report); more than 900 = 925 entries with `checked` in `public/data/index.json`; 28 = `BADGES` in
`src/badges.js`. Count again before pasting.

### Version 1.2.2

Apple, version 1.2.2:

```
Everything new since the first App Store version:

MORE MOUNTAINS
• More than 1,300 ski resorts, up from about 200: North America, Europe, Japan and beyond
• Trail ratings checked against the resort's own trail map at more than 750 resorts
• Alta and Snowbird together on one map
• Mountain names in your app's language
• Emergency numbers for more countries

SKI WITH YOUR CREW
• Dress your rider: 68 costumes, hats, eyes and back items your friends see on the map
• Riders on the map lean with the slope
• Your settings and rider look follow your account to your other devices
• An account can have up to three groups
• After reopening the app, your group waits for a tap before sharing your location again
• Leaving a group without signal now goes through once you are back online

FORECAST AND SNOW
• Fairer ski-day scores that count the recent snowfall at every mountain
• New notes for a thin base and for snowmaking weather
• Snow depths from Norwegian weather stations; snow-depth history fixed in France
• The second weather models and the snow estimate stay visible after opening the map

TRACKING
• Compass, motion sensors and battery saver on from the start for more accurate tracking (each can be turned off in More)

FIXES
• The SOS button can always be tapped on small screens
• Many map fixes: runs and lifts that were missing, misplaced or joined in the wrong place
```

Google, version 1.2.2 (478 characters):

```
Everything new since our first release:
• 1,300+ ski resorts (up from about 200), ratings checked against the resort's trail map at 750+
• Dress your rider: 68 costumes, hats and more
• Settings and rider look follow your account
• Up to three groups per account
• Fairer ski-day scores, thin-base and snowmaking notes, Norwegian snow stations
• More accurate tracking: compass and motion sensors on from the start
• SOS button always tappable, and many map fixes
```

## The reviewers' sign-in (both stores)

Sign-in is by a code sent by email, which a store reviewer cannot receive. One account, named in two Cloudflare secrets,
signs in with a fixed code instead. It has every paid feature (its pass screen says "App review access") while the
plans stay on sale, so reviewers can
both use everything and try buying; Google's App access box "full access ... including premium or paid content" can be ticked.

1. Pick an address that is not used for anything else, for example `review@builtbyroger.app` (it does not need a
   mailbox: no email is sent to it).
2. Pick six digits. Not 123456, and not a code used anywhere else.
3. Cloudflare dashboard → Workers & Pages → `skiwithme` → Settings → Variables and secrets → add two **secrets**:
   `REVIEW_EMAIL` (the address) and `REVIEW_CODE` (the six digits).
4. Try it on the website: Sign in → type the address → Email me a code → type the six digits.
5. Give the address and the code to Apple and Google only in their review-notes boxes (below).

To close the door after a review, delete the two secrets. It never works for an owner account.

## Listing text (both stores)

- **Name:** SkiWithMe
- **Apple subtitle (30 characters at most):** `3D ski maps, friends, routes`
- **Google short description (80 at most):** `3D maps of 1,300+ ski resorts, live friend locations and run-by-run directions.`
- **Apple keywords (100 at most):** `snowboard,trail map,resort,piste,lift,gps,tracker,group,snow,forecast,radar,directions,slope,skiing`
  (Apple already searches the name and subtitle, so "ski" and "friends" are left out here to make room.)
- **Apple promotional text (170 at most):** `Find your friends on the mountain, get directions that match your level, and see the snow coming on the radar. More than 1,300 ski resorts in 3D.`
- **Category:** Apple: Sports, second category Navigation. Google: Sports.
- **Support address:** `https://skiwithme.builtbyroger.app/about` · **Privacy policy:** `https://skiwithme.builtbyroger.app/legal/privacy`
- **Contact email:** hello@builtbyroger.app · **Copyright (Apple):** `2026 Built By Roger LLC`

**Description (both stores):**

```
SkiWithMe puts the whole mountain in your pocket: a 3D map of the resort built from real terrain, your friends live on the map, and directions that know which runs you want to ski.

THE MOUNTAIN IN 3D
• More than 1,300 ski resorts around the world
• Every run and lift, rated green to black: checked against the resort's own trail map at hundreds of resorts, and marked where not yet checked
• See where you are, which run you are on, and what is around you
• Works on the mountain: download a resort for use without signal

SKI WITH YOUR CREW
• Create a group and share a short code
• See everyone live on the map
• Set a meeting point and get directions to it, or to a friend
• Dress your rider: costumes, hats, goggles and colours your friends see on the map

DIRECTIONS THAT FIT YOU
• Run-by-run and lift-by-lift routes to any run, lift, lodge or friend
• Choose the hardest rating you want to ski
• Lift waits from other skiers, where enough have reported them

YOUR SKI DAY
• Runs, vertical, top speed and time on snow
• Your days saved on your phone

WEATHER AND SNOW
• Summit and base forecast for every resort
• Radar where a radar sees the resort: live with a 12-hour outlook in the US and Canada (15 hours in Japan), live only in Alaska. In the Alps, a 60-hour outlook everywhere and live radar in Austria and eastern Switzerland
• Ski-day scores to pick the best day and the best mountain

SAFETY
• Emergency button with the resort's ski patrol number and your position
• SkiWithMe is a guide. Always follow the resort's signs, closures and ski patrol.

FREE AND PASS
The map, your position, groups, all your saved ski days with replays, a 6-day ski forecast for any mountain, the weather, directions anywhere on the mountain and the emergency button are free. A SkiWithMe Pass adds spoken directions, costumes, the full forecast and offline downloads: Day, Week, Season or Crew Season (six people). Season and Crew Season renew every year until cancelled.

Terms: https://skiwithme.builtbyroger.app/legal/terms
Privacy: https://skiwithme.builtbyroger.app/legal/privacy
```

Check the feature list against the app before pasting; change the mountain count when it changes.

**Pictures** (last rendered 2026-12-02 by the "Store pictures and video" GitHub workflow, which runs
`tools/store/shots.mjs` and `tools/store/feature.mjs`; in `design/store/`). Every set has the same eight scenes, numbered
in the order to upload them: `1-crew`, `2-meet`, `3-friend`, `4-mountains`, `5-stats`, `6-map`, `7-weather`,
`8-forecast`.

- `design/store/iphone/`: the eight iPhone screenshots, 1320 × 2868. App Store Connect → iPhone tab: the REQUIRED slot
  is "iPhone with Dynamic Island (medium display)" (6.1"/6.3"), which takes 1206 × 2622 or 1179 × 2556, so upload these
  resized to 1206 × 2622 there; the 1320 × 2868 originals go in the optional "iPhone with Dynamic Island (large
  display)" slot. Leave every other iPhone slot empty (Apple scales). The App Store preview video (886 × 1920, 15-30 s)
  goes in both Dynamic Island slots.
- `design/store/ipad/`: 2064 × 2752 for the iPad tab's "iPad 13-inch display" slot (required: the app installs on iPads).
- `design/store/google/`: the same eight at 1242 × 2208 for Play's phone screenshots (`1-crew.jpg` to `8-forecast.jpg`),
  the 7-inch tablet set at 1200 × 1920 (`tablet7-1-crew.jpg` to `tablet7-8-forecast.jpg`), the 10-inch tablet set at
  1600 × 2560 (`tablet10-1-crew.jpg` to `tablet10-8-forecast.jpg`), `feature-graphic.png` (1024 × 500) and
  `icon-512.png`. Play Console → Store listing has one slot for each: phone, 7-inch tablet, 10-inch tablet.
- `design/store/overview-iphone.jpg`, `overview-google-phone.jpg` and `overview-google-tablet.jpg`: one sheet per set
  showing all eight side by side, for looking them over. They are not uploaded.

They are the app's own screens at Stowe with a caption above each. The skiers in the group picture (Alex, Maya, Sam,
Jo) are made up; the weather and forecast are the real ones from the day the pictures were taken. They were taken from
the app running in a desktop browser at phone size, not on a phone. Retake them when the look of the app changes (the
commands are at the top of `tools/store/shots.mjs`).

Rules learned from the owner's review (2026-12-13):
- Always retake every picture on the current `main` (with the newest index), never re-frame old raw screens: the
  globe in `4-mountains` showed fewer mountains than the app had. Raise the caption's mountain count with the app.
- `4-mountains` shows the list with "Near me" on (Stowe, Smugglers' Notch, Bolton), not the default order, which can
  start with foreign-script names.
- `6-map` ("Know every run before you drop in") must show the whole mountain face with its green, blue and black runs,
  from an appealing angle, never a close-up, and with the trails in the middle of the picture, not the empty valley
  between Mansfield and Spruce Peak (owner, 2026-12-13; repeated 2026-12-17 after a retake came out zoomed in: check
  it on every retake, before anything is handed over). The default `MAPVIEW` in `shots.mjs` (looking west up
  Mansfield from the east, summit ridge at the top, the base lodges below) does this.
- Look at every picture before handing them over; a pack built from older copies once carried a stale close-up.

**Video** (made 2026-12-02 by `tools/store/video.mjs` and `tools/store/video_compose.mjs`; the files are not in git,
make them again with the commands at the top of `video.mjs`):

- `design/store/video/app-preview.mp4`: 886 × 1920, 29.8 s, 30 fps, H.264 with AAC 256 kb/s stereo. App Store Connect →
  the 6.9" iPhone slot → App Previews. Apple's rules: 15 to 30 s, only the app's own screens (captions laid over them
  are allowed, no device frames, no hands). The app fills the screen; the captions sit over it.
- `design/store/video/youtube.mp4`: 1920 × 1080, the same scenes beside the caption. Upload it to YouTube (public or
  unlisted, not age-restricted, ads off) and paste the link in Play Console → Store listing → Video. Google's rules: no
  prices, "free", "best" or "download now" in the video; it has none.

Script (owner approved 2026-12-02, revised after their reviews on 2026-12-02 and 12-03), about 30 s with each caption
held long enough to read: the app's start screen; Stowe is picked, the globe turns to it, Ski Here, and the dive rests on
the whole mountain for a moment (no caption, about 7.8 s);
"Start a group in seconds": a group is created, its code appears and Maya, Sam and Jo join; a hard cut on the music's
drop to "See your whole crew, live", the crew on the 3D map (4 s); "Find them in seconds": tapping Maya, then
"Directions at your level" while skiing the blue route to her; "Your ski day, tracked": skiing down from the gondola
at real speed (pushing off to about 27 mph) while the Stats panel counts speed, vertical and distance live, with a
smoothed follow camera (the panel is shown at the app's shorter panel height so the run shows above it); the end card on the
music's last bar: the logo, SkiWithMe and "Your mountain. Your crew." (no store names, prices or "download now", as both
stores ask). Every frame is the real app, taken one frame at a time on a fake clock so movement is smooth; the skiers are
made up. The music is the owner's own track, `design/store/music.m4a` (supplied 2026-12-04, exactly 29.8 s, made for this cut);
earlier generated tracks are in git history (`tools/store/video_music.py`). The compose step sets one fixed volume for it rather than ffmpeg's moving loudness correction. `MUSIC_ONLY=1` puts new music on the pictures
already made, without making them again. Scene lengths are whole bars of the music.
It was made in a desktop browser at phone size, not on a phone.

To record here: who made the track, with what tool or service, and the licence that allows use in the App Store preview and on YouTube.

## Apple Watch (from release 1.4.0)

Release 1.4.0 is the first whose iPhone app carries the watch app. It has no listing or review of its own: it is part of the
iPhone app. Nobody has recorded a try on a real Apple Watch yet, so try the TestFlight build on one before sending it in. To leave the watch out of a
release, see "The watch in TestFlight and in releases" in `docs/WATCH_PLAN.md`.

**Pictures.** App Store Connect requires watch screenshots for an app with a watch app. Ours are **416 × 496**, the size of Apple Watch
Series 10, 11 and 12 ([Apple's list](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/),
checked 2027-01-01). Use the same size in every language of the listing.

1. GitHub → Actions → **Apple Watch build** → the newest green run on the version being released (or Run workflow) → download
   "SkiWithMe-watch-app-store" and unzip it.
2. Upload these to the Apple Watch slot, in this order: `1-map`, `4-find-friend`, `11-map-with-directions`, `8-on-a-lift`, `12-today`.
   Leave out `14-emergency`: its patrol number is made up.

They are the watch app's own screens on the real map of Jay Peak, taken on a simulated watch. The friends (Anna, Ben, Cleo, Dan) and
the day's numbers are made up. Look at every picture before uploading it.

**Listing text.** Add to the description, after "YOUR SKI DAY":

```
ON YOUR APPLE WATCH
• The mountain, your friends and your next turn on your wrist, sent from your iPhone
• See today's numbers and reach the emergency numbers without taking out your phone
```

Say nothing about battery life, or about skiing without the phone: the first was never measured, the second is not built. Starting
the ski day from the watch is left out too: a mountain has to be open on the phone, and it is not known whether Start works with the
phone put away. It may come back after the try on a real watch (#1066).

**Review note.** Add to the notes under "Apple: steps", step 5:

```
Apple Watch: the watch app is a companion to the iPhone app and needs it. It shows a small map of the mountain, friends in the group, the day's numbers, directions and emergency numbers, all sent from the iPhone. It has no sign-in or purchases of its own, and the watch app itself asks for no permissions.
Notifications: when directions start and a paired watch has SkiWithMe, the iPhone asks once to send notifications. They are for a tap on the wrist before each turn while the iPhone is locked. If the skier says no, directions work without them.
To see it without being at a ski resort: install SkiWithMe on the iPhone and its paired watch, open any mountain on the iPhone, for example Stowe, and keep it open. Then open SkiWithMe on the watch: it shows that mountain's map. Swipe up on the bar at the bottom, or tap the mountain's name in it, for the menu with Friends, Today, Directions and Emergency. Your own position appears on the map only at the resort.
```

## What both stores ask about data

The same facts, in each store's words. Checked against the code of iPhone build 721 on 2026-12-11 (issue #329); the
settings kept with the account were added on 2026-12-15 (#488): tick "Other Data" in App Store Connect and "Other actions"
in the Play Console when that change is released. Apple counts data as "linked" unless identifiers are stripped before it is collected, and treats anything that is personal data
under privacy laws as linked. Apple asks one answer per data type, so a type is "linked" when any part of it is.

**Apple App Store Connect → App Privacy** ("Do you or your third-party partners collect data from this app?" Yes):

| Data type | Linked | Purposes | Tracking | What it is |
| --- | --- | --- | --- | --- |
| Name | Yes | App Functionality | No | the optional group display name, held in the group's room with the member number, and with a signed-in account (#488) |
| Email Address | Yes | App Functionality | No | the account (including the address Apple or Google confirms at sign-in, #625); crew members' emails |
| Precise Location | Yes | App Functionality, Analytics | No | group positions and meeting points (linked: held with the display name); map-mistake report spots; map help and lift waits (anonymous counts) |
| Other User Content | Yes | App Functionality, Analytics | No | meeting-point names (held with the setter's display name), map-mistake notes, "How was it?" answers, the rider look and colour kept with a signed-in account (#488) |
| Other Data Types | Yes | App Functionality | No | the settings that follow a signed-in account (#488): language, units, display and route choices, the map-help and lift-wait switches; the "battery low" flag shown to the group (#552, held with the position; on by default, switchable off) |
| User ID | Yes | App Functionality | No | account id, App Store account token, the group member number, the Apple or Google account number from Sign in with Apple or Google (#625) |
| Device ID | No | App Functionality | No | the random install id sent with map-mistake reports, hashed per mountain |
| Purchase History | Yes | App Functionality | No | passes, dates, Apple and Google ids |
| Fitness | Yes | App Functionality | No | **new with 1.4.0 (#1015):** the ski totals a member chooses to show to their group (vertical, runs, ski days), held in the group's room with the display name; off by default |
| Crash Data | No | App Functionality | No | app error notes (#317): the error text and top stack lines, screen, app version and mountain, scrubbed, kept as counts for 30 days |

Not collected (leave unticked): everything else, including Health, Photos or Videos (the picture of a day is made on the phone and goes
only where the skier shares it), Search History (search
stays on the phone), Coarse Location, Contacts, Product Interaction, Performance Data, Other Diagnostic Data
and Advertising Data. The barometer and motion activity readings of #552, saved ski days, their tracks, badges and imported or
exported files still stay on the phone; "Fitness" is ticked for the totals alone. Powder alert notifications on the
website change nothing here; the answers change only once they are switched on in the apps (`docs/POWDER_ALERTS.md`). The app has no analytics, crash, advertising or push SDK: the error notes are sent by the app's
own code to our own server. `ios-beta/PrivacyInfo.xcprivacy` (the
app's privacy manifest) says the same: change both together.

**Strava (#1056), only once it is switched on** (`docs/STRAVA_AND_HEALTH.md`): Apple, tick Fitness (linked, App Functionality, no
tracking) and add it to `ios-beta/PrivacyInfo.xcprivacy` and its test; Google, Health and fitness → Physical activity, collected, processed
ephemerally, optional; sending it on to Strava is a transfer the user starts. **Apple Health** changes no answer: it stays on the phone.

Phone backups (`docs/PRIVACY_DATA.md`, "Phone backups") are the skier's own iCloud or Google backup and are not data we collect: no answer changes for them.

**Google Play Data safety** uses the same facts: collected are Location → Precise location (App functionality, Analytics),
Personal info → Name, Email address and User IDs, Financial info → Purchase history, App activity → Other user-generated
content (also the rider look kept with an account), App activity → Other actions (the settings that follow a signed-in
account, #488: language, units, display and route choices, data-sharing switches; App functionality, optional: only
when signed in), Device or other IDs, App info and performance → Crash logs (App functionality; the app error notes), and
App info and performance → Diagnostics (#552: the "battery low" flag shown to the group; App functionality, optional:
on by default since 2026-12-17, but the skier can turn off "Warn my group when my battery is low", and it is sent only
while sharing with a group). **New with 1.4.0 (#1015):** Health and fitness → Fitness info (the ski totals a member chooses to show to
their group; App functionality, optional: off until switched on). Motion activity and the barometer are no reason to tick it: they
stay on the phone, and Google counts only data that leaves it. Not collected: Health info, Photos and videos.
Shared with third parties: none (a position shown to the group the skier chose to join
is a transfer the user starts and expects, which Google does not count as sharing). Optional for the user: Name, Location
(only with a group, a report or map help) and Other user-generated content. Crash logs are not optional (there is no
switch for the error notes).

**When notifications are switched on** (#1057, `docs/POWDER_ALERTS.md`; not before): Apple: Device ID becomes **Linked: Yes** (the
notification address is kept with the signed-in device), still App Functionality, no tracking; Other Data Types also covers the picked mountains and the
amount of snow. Change `NSPrivacyCollectedDataTypeLinked` of DeviceID in `ios-beta/PrivacyInfo.xcprivacy` to true in the same
release. Google: Device or other IDs and Other actions also cover it (optional); Apple and Google deliver as our service providers,
so "shared" stays none. "No push SDK" above then no longer holds for Android (Firebase Cloud Messaging, without Analytics).

- **Tracking (Apple) / data shared with third parties for advertising (Google):** No. No ads, nothing sold.
- **Encrypted in transit:** Yes. **Can people ask for deletion:** Yes: in the app (More → account → Delete my account)
  and by email to hello@builtbyroger.app.
- Google also asks for a **web address where people can ask for their account to be deleted**: give the privacy policy
  address until a dedicated page exists.
- Location is used in the background only during a ski session the skier started (recording runs, updating the group
  with the screen locked).

**Permissions the apps ask for (#552, from the release after it is merged).** iPhone: Motion & Fitness
(`NSMotionUsageDescription` in `ios-beta/configure.py`: the barometer and motion activity), asked by the app the first
time it tracks the skier on the map (motion sensors are on by default since 2026-12-17; a no there leaves them off).
Android: Physical activity (`ACTIVITY_RECOGNITION`, `ios-beta/configure_android.py`), asked the same way. Neither store needs a permission form for these (Google's sensitive-permission forms cover background location,
SMS and the like, not physical activity), but the App Privacy and Data safety answers above must say the readings stay
on the phone. Compass and battery need no permission in the apps.

New with 1.4.0, iPhone only: adding a picture to Photos (`NSPhotoLibraryAddUsageDescription` in `ios-beta/configure.py`), asked when the
skier picks "Save Image" in the share sheet. It only adds; the app cannot read photos.

Google asks every app on Play for its [Health apps declaration](https://support.google.com/googleplay/android-developer/answer/14738291)
(Policy → App content), also apps without health features. Its category "Activity and Fitness" covers apps that track physical
activities. Whether it has been filled in, and with what, is not recorded here: an owner checks it together with "Fitness info".

## Age rating and content

Apple (App Information → Age Rating): Age Assurance **Yes** and Shared Location **Yes**; Parental Controls,
User-Generated Content, Messaging and Chat, Social Media, Unrestricted Web Access, Advertising **No**; every content
question **None**; no override. Result 4+ (A16 in Brazil, set by Apple). Google Play: target audience 13-15, 16-17 and
18+; IARC: users interact and share location, digital purchases, no chat. Not directed at children: accounts, groups and
anything sent to us need 13+, checked by a year-of-birth question (terms section 1, privacy policy "Children").
Not offered in the EU, EEA, UK, Switzerland, China mainland, South Korea or Russia (owner, 2026-12-11).
Full reasoning and the exact steps: `docs/APP_STORE_COMPLIANCE.md`.

## Apple: steps

1. Finish `docs/PAYMENTS_SETUP.md` Part C (company account, Paid Apps Agreement active, Small Business Program) and
   Part D (the four products, the notifications address, a sandbox tester).
2. Try the newest TestFlight build on a real iPhone: open a mountain, start tracking, lock the screen, join a group from
   a second phone, buy a Day Pass with the sandbox tester, Restore purchases, delete the test account.
3. App Store Connect → the app → fill in the listing text and pictures above, App Privacy (the table above), age rating.
   App Information → License Agreement → Edit → apply a custom licence agreement and paste `docs/APP_STORE_EULA.txt` (made
   from the terms by `python3 tools/eula_text.py`; it carries Apple's required route-guidance notice). Paste it again after
   every change to the terms.
4. Version page → pick the build → attach the four in-app purchases to the version (the first time they must be sent
   with a version).
5. **App Review Information:** sign-in required: yes; user name = the `REVIEW_EMAIL` address; password = the six
   digits. Notes to paste:

```
Sign in: tap Sign in, enter the email above, tap "Email me a code", then type the 6-digit password above as the code. No email is needed.

SkiWithMe shows a 3D map of a ski resort, the skier's position, friends in a group, and directions on the mountain. Away from a resort the map, search, weather, forecast and directions between two places on the map all work: open any mountain from the list, tap a run or lift, then Directions.

Location in the background: when the skier taps Start tracking, the app keeps recording runs and updating their group while the phone is locked in a pocket. It stops when they stop tracking.

Motion & Fitness: the phone asks once, the first time the map tracks the skier. The barometer and motion activity make the ski stats more accurate; the readings stay on the phone. If the skier says no, the app works without them.

Purchases: the SkiWithMe Pass (Day, Week, Season, Crew Season) is sold with In-App Purchase. Tap a button marked "Pass" to see the plans. Restore purchases and Manage subscription are on the same screen. Accounts can be deleted in the app: account screen → Delete my account.
```

6. Submit for Review. Release: choose "Manually release" for the first version so the day is yours to pick.

## Google: steps

1. **Create app:** name SkiWithMe; English (United States); App; Free (passes are in-app purchases; a free app cannot be
   made paid later, which is fine); tick both declarations.
2. **Upload key (once):** add a GitHub token that may write the `production` environment's secrets to that environment as
   `SECRETS_ADMIN_TOKEN` (GitHub → Settings → Developer settings → Fine-grained tokens: this repository only,
   "Environments: Read and write"), then Actions → "Android upload key (one time)" → Run workflow. Afterwards the token can be deleted.
3. **Get the Play Store file:** Actions → "Android beta" → Run workflow → when it finishes, download "SkiWithMe-android"
   and unzip it: `SkiWithMe-play.aab` is the file for Google.
   The file is shrunk by R8 (#1090): Google Play asks for it from February 15, 2027 of apps with more than 10 MB of code
   (ours had 11.4 MB, about 2.6 MB shrunk). `ios-beta/check_dex.py` stops a build with less than Google's 25% optimized, shrunk
   and obfuscated. The emulated phone starts the shrunk app too, signed with the test key, and `ios-beta/plugin_test.mjs`
   compares every native plugin's answers with the unshrunk one's: add a new plugin to its list. Buying, signing in and
   the share sheet need a person, so try those from Internal testing. `SkiWithMe-mapping.txt` in the same download turns the names
   in a crash report back; Google gets it inside the `.aab`.
4. **Internal testing:** Play Console → Testing → Internal testing → Create new release → let Google manage the app
   signing key (the default) → upload the `.aab` → add testers' Google emails → share the opt-in link and install from
   the Play Store on an Android phone. Internal testing needs no review.
5. **App content** (Policy → App content): privacy policy address, App access (the reviewers' sign-in above), Ads: no,
   content rating, target audience 13-15, 16-17 and 18 and over (not children; see "Age rating and content"), Data safety (the table above), and the location declaration:
   the app uses location in a foreground service during a ski session; Google asks for a short video showing it.
6. **Store listing:** the text and pictures above.
7. **Passes.** Google only lets products be created after a file with billing in it has been uploaded (step 4), and
   after a payments profile exists (Play Console → Setup → Payments profile).
   1. **Two one-time products** (Monetize → Products → One-time products). Product ids exactly `day_pass` and
      `week_pass`; names "Day Pass" and "Week Pass"; prices $1.99 and $3.99; activate each.
   2. **Two subscriptions** (Monetize → Products → Subscriptions). Product ids exactly `season_pass` and
      `crew_season_pass`; names "Season Pass" and "Crew Season Pass". In each, add one base plan with the id exactly
      `yearly`: auto-renewing, billing period 1 year, price $15.99 and $29.99; activate it.
   3. **Let the server ask Google about purchases.** In Google Cloud (console.cloud.google.com): create a project,
      enable the "Google Play Android Developer API", create a service account (IAM & Admin → Service accounts), and
      under its Keys tab add a JSON key: a file downloads. In the Play Console → Users and permissions → Invite new
      users: paste the service account's email address, and give it "View financial data" and "Manage orders and
      subscriptions" for SkiWithMe.
   4. **Give the key to the server.** Cloudflare dashboard → Workers & Pages → `skiwithme` → Settings → Variables and
      secrets → add a **secret** named `GOOGLE_PLAY_KEY` and paste the whole contents of the JSON file. Then delete the
      file. Never paste it in a chat. Buy buttons appear in the Android app once this secret exists.
   5. **Testers who pay nothing:** Play Console → Setup → Licence testing → add the testers' Google emails. Their
      purchases are free and the pass lasts one hour (a test, not a real pass).
   6. Try it from the internal-testing install: buy a Day Pass, check the pass shows, Restore purchases, buy a Season
      Pass, Manage subscription, cancel it. Google can take a few hours before a new service account is accepted; a
      purchase that our server could not check is refunded by Google by itself.
8. **Automatic uploads (optional, after the first file is in Internal testing by hand).** Reuse the service account from
   step 7.3 and also give it "Release apps to testing tracks" for SkiWithMe in the Play Console. In the same Google Cloud
   page add a second JSON key; in GitHub → Settings → Environments → `production` add an environment **secret** named
   `PLAY_SERVICE_ACCOUNT_JSON` with the whole contents of that file, then delete the file. From then on every
   published release (not pull requests, not hand runs) whose build also starts on the emulated phone sends the file to Internal
   testing by itself, as a draft release you press Roll out on. While the app is still a draft on Play, Google only
   accepts drafts. After Google's first review, add a repository variable (Settings → Secrets and variables → Actions →
   Variables) `PLAY_RELEASE_STATUS` = `completed` so releases go out without the extra tap. Remove the secret to stop.
9. **Production:** create the release from the tested file and send it for review. A new account's first review usually
   takes several days.

## Invite links that open the apps (#1089)

An invite link (`https://skiwithme.builtbyroger.app/join#<CODE>`) opens the installed app on the "Join a group" box with the
code filled in; without the app it opens the website. Built 2026-12-31. **Not tried on a real phone.**

**Still to do by the owner, for the iPhone:** Apple Developer → Certificates, Identifiers & Profiles → Identifiers →
`app.builtbyroger.skiwithme` → tick **Associated Domains** → Save. Then Profiles → the app's App Store profile → Edit → Save →
download it, and put it, as base64, in the secret `IOS_PROFILE_BASE64` in the GitHub environment `production`. Until then the iPhone
build prints a warning, leaves this out, and the link opens the website as before. Android needs nothing more.

**What is built:**
- **The site's two files**, in `public/.well-known/`: `apple-app-site-association` (Apple Team ID `7AL3D49RJ5`, only the path
  `/join`; its name has no ending, so `public/_headers` gives its type) and `assetlinks.json` (the SHA-256 fingerprint of the
  **app signing key** in Play Console, not the upload key's). Neither value is a secret. They are live from the next release.
  Apple and Google read them when the app is installed or updated: publish the release first, then hand out the apps.
- **iPhone:** Associated Domains in `ios-beta/configure.py`. **Android:** a verified (`autoVerify`) link filter for `/join` only in
  `ios-beta/configure_android.py`. An app signed with another key (a build put on a phone by hand) is not verified, and
  the link opens the website there.
- **The app** reads the link that started it and links tapped while it is open (`@capacitor/app`, `phoneLinks` in
  `ios-beta/native.js`). What the box does: "The invite link" in `docs/APP_SCREENS.md`. That plugin would also take over
  Android's Back button; `disableBackButtonHandler` in `ios-beta/capacitor.config.json` keeps Back as it was.

**After the release, check:** `https://skiwithme.builtbyroger.app/.well-known/apple-app-site-association` answers with
`application/json`, not the app's page. Then try a link from Messages and from a chat app on a real iPhone and a real Android
phone, with the app closed and with it open. Some chat apps open links in their own browser; the website opens there.

## Not done yet (2026-12-01)

- Google Play purchases are built but have never run against the real Google Play or on a phone. Not built: Season to
  Crew upgrade inside the Android app.
- Automatic upload to Google Play is built (step 8) but has never run against the real Google Play; the first file must be uploaded by hand anyway.
- iPad screenshots (only needed if the iPhone app is also offered for iPad).
- A way for reviewers to see their position and tracking away from a ski resort: the simulated-location switch exists
  only on the preview, never in the store apps. To decide: switch it on for the reviewers' account only.
- Any check on a real iPhone or Android phone.
