# The app's screens: how they work and why

The pass, sign-in and locked features are in `docs/PAID_TIER.md`; weather and radar in `docs/RADAR.md`; the Forecast in
`docs/FORECAST.md`; how the 3D map is drawn in `docs/VISUALS_PLAN.md`.

## Look and screens (owner's mock-ups, 2026-11-17)

The owner sent 15 phone mock-ups and the screens were restyled to match: header with the logo and resort name, a
mountain button top right (hidden while a status pill shows), a resort-and-weather bar above the tabs (opens weather),
dark navy panels with low-poly peaks in each title (the SVG is in `index.html`), outlined cards, teal for the main
button and selected choices. Styles are the "2026-11 look" block at the end of `src/styles.css`. Screens in
`src/main.js`: Group (mock-up 3: profile, then Create and Join cards; mock-up 2 had Join/Create tabs instead), Stats
"Your ski day", History "Your ski days" (the welcome screen with its own Start tracking button shows only when there is
no saved day at that mountain: the owner's rule), More (menu) with two sub-screens, Route preferences and Appearance &
advanced (the test mode is now "Simulated location" there, with an orange Simulation badge in the header), Map legend,
Mountain weather (Summit/Base and Today/7 days switches, "More conditions" folds).

## Ski days in and out as files (#1024)

A card at the end of History imports GPX files (several at once) and exports all days; a saved day has "Export this day"
(and, once switched on, "Send to Strava" and "Save to Apple Health": `docs/STRAVA_AND_HEALTH.md`).
Reading, writing and the rules are in `src/dayfiles.js`, the screens in `src/dayfilesui.js`, the browser test in
`tests/smoke/dayfiles.mjs`. What is kept and sent: `docs/PRIVACY_DATA.md`.
- Runs, lifts and totals of another app's file come from our own tracker (`src/tracker.js`) with the mountain's own ground
  and lifts, so they can differ from what the other app showed. The mountain is found from the positions. A pause over 6
  hours starts another day; points 10 to 30 seconds apart get points in between, or the tracker could not tell a lift from
  a run; points further apart than that are not counted as travel, as on a live day.
- Our own export carries the tracker's marks (run, lift) in GPX's place for extras, so it gives the same totals on another
  phone. Saved directions and the group are not in the file. Exports are cut into files of 40 MB at most.
- A day is not added again when its id is saved already, or when saved days together cover at least half of its
  time. A longer file of a day already saved from a shorter one is refused with a message: an import never writes over a
  saved day.
- A day recorded on an earlier map of its mountain is exported from where it was skied (`src/frames.js`, "Saved days on a
  rebuilt map" in `docs/MAPS.md`).
- The file picker names the types it accepts, so an iPhone does not offer the camera or photos.
- A day away from every map is saved with `origin` (where its metres are counted from) and listed in the History of every
  mountain, without a replay. Its heights are the file's own and it knows no lifts, so its totals are rougher.
- A file is saved through the phone's share sheet, on a computer as a download, in the Android app through our own small
  plugin (`ios-beta/ShareFilePlugin.java`). Not tried on a real phone.

## Start screen and globe

Start screen (owner's mock-up, 2026-11-17; title and pull-up from 2026-11-23, #83): no logo picture, "SkiWithMe" in
Bowlby One (self-hosted in `public/fonts`, licence on the credits page; the owner chose it over Lilita One and Kanit)
with the slogan "Your mountain. Your crew." in spaced capitals, over a low-poly mountain backdrop (`.start-sky` in
`index.html`, drawn in front of the globe and kept while zoomed to a resort; it fades when the dive into the mountain
starts). The globe's sizes are in `Globe.resize`.

The "Find your mountain" panel has three positions (full screen, normal, shrunk) dragged by its bar or tapped
(`startState`, `dragStops` in `src/drag.js`); full screen hides the globe, title and backdrop and pauses the globe.
Tapping the search jumps the panel to full screen at once (no glide, so iOS measures the field at the top before
scrolling for the keyboard), keeps the page unscrolled, and while the keyboard is up pins the panel to `visualViewport`
(`fitStartToKeyboard`, `.kb`; #100). Picking a mountain downloads it during the globe's turn but builds its 3D map only
once the globe arrives, Ski Here is tapped or 4 s pass (`holdMapBuild` in `src/main.js`; the build froze the turn).
`tests/smoke/start.mjs` (part of `npm run smoke`) checks both with an imitated keyboard.

The panel has the search, Use my location (sorts by distance) and a Favorites filter (favourites are kept on the phone as
`favorites`). Each mountain shows its mountain card picture, or a painted `thumbSvg` when it has none, and opens a preview
card with a Favorite star, Ski Here and Join Group.

Globe (2026-11-18): the first tap on the globe slides the mountain list down to its bar (as dragging the bar down does)
so the globe fills the space (`globe.onTap` in `openStart`); after that, tapping zooms in on that spot (`zoomAt` in `src/globe.js`, four steps down to about 220 km
up); a tap on a resort dot opens its card (`onPick`, only when no other dot is close enough to be the one meant, so tap
to zoom first in crowded areas); two fingers pinch-zoom; a wheel zooms on a computer; the round button top right
(`#globe-out`) or a tap off the globe zooms back out. Closing a card picked while zoomed in returns to that zoom.
The viewer's own position shows on the globe as a blue dot with a pulsing halo (`globe.setMe`, `showMeOnGlobe` in
`src/main.js`) when location is already allowed for the site, or once "Use my location" is used; it never asks by itself.
"Use my location" sorts purely by distance; the "Last visited" mountain keeps its tag but is only put first otherwise.
The list is A to Z by the name it shows by default, the first time too (owner, 2026-12-16, #544; `sortPlaces` in
`src/filters.js`, compared with the app language's `Intl.Collator`, so accents and capitals sort as people read them);
the last mountain visited still comes first under A to Z and Suggested. The Filters choices (show only, region, ski
pass, minimum vertical, sort) and the Favorites chip are kept on the phone as `startFilters` and come back at the next
start (`restoreStartFilters` in `src/main.js`); the search text and "Use my location" are not kept. A saved pass or
region that no longer exists is dropped (`cleanStartFilters`). Signed in, they follow the account with the other light
settings (`src/settingsync.js`; a region list over 500 bytes stays on the phone). "Clear filters" goes back to A to Z
with nothing chosen.
Join Group from the start screen asks for the code, looks up the group's mountain (`GET /api/groups/<code>`, served by
`roomInfo` in `worker/room.js`) and flies straight there, then joins. A group records its mountain from the first
member's hello (the creator); a group without one says it "has not picked a mountain yet" (#223). Joining from inside a mountain when
the group is elsewhere offers to go there.

## Directions that leave the trails (2026-11-18)

Directions can now start or end off the trail network: to a building, a dropped pin or a friend standing off a run.
`src/routing.js` `_walkOff` adds a straight walk of up to `WALK_MAX` (1000 m) between the place and the nearest trail
or lift point. Those parts are drawn orange and dashed (`COLORS.walk` in `src/map.js`) and listed in the map legend.
Not yet tried on a phone.

**Steep ground on that walk:** the straight line counts as steep when 20 m or more of it lie on ground of 30° or more (slope over 24 m,
`_steep` in `src/routing.js`). Directions then look for another place to join or leave the runs with a gentle line, at most 300 m longer
(`_gentler`). It is taken only when it uses no closed run and no harder run above the limit, stays within the climb the uphill setting
allows, and makes the whole way at most 10 minutes longer (`_worthIt`). Someone who is off the runs at both ends (already half way
over, say) and closer to the place than by way of the runs is led straight on when that is no steeper; nobody on a run or a lift is.
If there is no gentle way, the route stays as it is and says before the
start, in the list of steps and aloud that this part is off the runs over steep ground, how long it is, and that the app knows no safe
way (`steepWalkWarning` in `src/routesteps.js`). The terrain of many maps is 30 m data on a grid of 14 m or more: a small cliff does not
show, so no warning does not mean safe.

## Languages (2026-11-18)

Ten languages (en, es, fr, de, it, pt, nl, ja, ko, zh), chosen under More → Language (defaults to the phone's language).
Every English phrase has a number in `src/i18n/en.js`; each language file uses the same numbers. Code calls
`t('English text', ...)`; text put on the page is translated automatically by a watcher in `src/i18n.js` (exact phrase,
then `{0}` patterns, then " · " pieces and sentences). Mark names with `translate="no"`. Adding text: see "New text on
screen" in `CLAUDE.md`; `tests/i18n.test.js` checks slots and gaps.
Place names: `src/placenames.js` translates common words only (hut, top station, lake…) and shows the meaning in
brackets under the real name on the map, in search and in the place card; proper names are left alone. Translations
were written by Claude, not checked by native speakers.
Mountain names (owner, 2026-12-14): in English the English or Latin-letter name comes first and the mountain's own
name underneath (白樺2in1スキー場 under Shirakaba 2 in 1); in another language the name in that language (OpenStreetMap's
`name:<lang>`) comes first, else the English one, with the mountain's own name underneath when different. The names are
in `public/data/index.json` (`name`, `local`, `names`), made by `tools/place_names.py` from the resort's OpenStreetMap
outline (`tools/fetch_names.py` → `tools/names_i18n.json`; run it again after adding mountains) and
`tools/english_names.json` for mountains OpenStreetMap names only in their own script; the app picks them in
`src/mountainnames.js`. Search finds a mountain by any of its names.
Help words (ski patrol, first aid, mountain rescue, fire station) are translated only as whole phrases that mean such a
post ("poste de secours"); a help word left over in a name ("Notre-Dame du Bon Secours") switches the translation off (`PLAIN`).
"Bergwacht" counts only as the first word with more after it (in Austria it can be a nature warden), "service des pistes"
and "sécurité des pistes" only as the whole name.

## Emergency button (2026-11-23, issue #92)

A red SOS button at the bottom of the map's right-hand column (and "Emergency" at the top of More) opens a sheet with the
mountain's ski patrol number (tel: link), the country's general numbers (US 911; France 112; Switzerland 144, Rega 1414,
112; Austria 140, 144, 112; Japan 119), the rule "if unsure, call the general number", the skier's coordinates, the run
and lift they are on or near, and the source and check date. Free, never behind the paywall, bundled into the app
(`src/emergency.json`, `src/emergency.js`), so it works offline.
Adding a mountain's number: "Emergency number" in `docs/ADDING_MOUNTAINS.md`.
Calling has not been tried on a real phone or in the TestFlight app.
**Folding map buttons** (Connor, 2026-12-30): SOS always shows. The small arrow above it unfolds the other
buttons upward (2D, location, pocket mode, report, legend) and folds them again; the app starts folded, the phone remembers
the choice (`fabsOpen`), and picking a map layer folds them. On screens up to 660 px high they stand in two rows (#443).

## Speed colours in the replay (Connor, 2026-12-30)

The line of a replayed day or run is coloured by speed: green, yellow, orange, red at 10, 20, 30 and 40 mph (15, 30, 45 and
60 km/h), blending in between, with the scale under the slider and a dot beside the current speed. `STOPS` in
`src/speedcolour.js` holds the points. Each point takes the mean over 4 s on either side, so uneven GPS makes no stripes.
Lift rides stay grey and stops pink. It is drawn on the phone from the saved day; the picture and the video of a day show no speed.

## Lift waits, group seats, ski pass filter (2026-11-29, #185, #187)

- **Lift waits** (`src/waits.js`, read "Lift waits" in `docs/PRIVACY_DATA.md` first): the phone measures the line before
  each lift ride; with "Include lift waits" on (part of map help, its own consent: people who had map help on before are
  asked once, `askLiftWaits`) the day-after summary carries [lift, minutes, hour of day]. The server keeps counts per lift
  and hour and publishes a usual wait only from 5 ski days (`/api/waits/<id>`); directions use it (`opts.waits`) in place
  of the fixed 2.5 minutes and the lift step shows it. **Live waits** (owner, 2026-11-29: live first, usual as the
  fallback): with the same switch, the phone posts each wait as the skier boards (`POST /api/waits/now`), kept one hour;
  a lift's live wait shows from 2 phones in the last 30 minutes (`now` in the same answer; the app refetches every 3
  minutes). The test site passes only GET calls to the live server, so live reports cannot be tried there before release.
  Until skiers have sent reports, every mountain is empty and directions behave as before.
  Quality rules (owner, 2026-11-29): a wait is dropped when the skier stood on one spot 3 minutes away from the
  loading point, or spent a minute inside a mapped building; a lift's own station buildings are exempt (`offLimits`:
  Stowe's gondola barn). Live: every phone counts once; 3+ phones in 15 minutes win over older reports; a report over
  three times the middle is left out. Details in `docs/PRIVACY_DATA.md`.
- **Group tab "Prefer lifts that fit the whole group"** (`prefs fitGroup`, on by default): `opts.group` = member count;
  a lift with fewer seats costs the search 5 extra minutes (`SPLIT_COST`) and its step says the group would split.
  About a third of lifts have no seat count in OpenStreetMap (`seats: 0`) and are treated as fitting.
- **Ski pass filter** (start screen Filters, "Ski pass"): `src/passes.json` lists the app's mountains with days on Epic,
  Ikon, Indy and Mountain Collective for the season named there, with the source of each list. Redo it each spring and
  autumn (passes change partners): Indy and Mountain Collective from their own sites, Ikon from its site map, Epic from
  Wikipedia plus news (epicpass.com refuses automated clients). Add new mountains' ids when a batch is built.

## Motion lock (2026-12-07, issue #307)

While someone skis or rides fast, a screen covers the app ("Eyes on the snow", live speed), like a car pausing its
screen while driving. Rules in `src/motionlock.js` (tested in `tests/motionlock.test.js`, `tests/smoke/motionlock.mjs`):
locks after 3 s at 3 m/s (about 7 mph) or more inside the map with GPS good to 30 m (6 s near a lift line, so a two-way
gondola ride down is recognised first); never on a lift (lift detector, or 20 s of steady climbing, or a rise of 3 m+
in the last 5 s); short rises during a run keep it locked; unlocks by itself after 3 s below 1 m/s, on leaving the map,
or 20 s without a position. The SOS button on it opens the emergency panel above it. A passenger ticks "I'm a
passenger" and drags the slider all the way across: off for 10 minutes. Always on, no setting (owner, 2026-12-07);
the terms say so. Pocket mode (website only) stays on top of it. Not tried on a real phone.

## Invite your crew (2026-12-19, issue #606)

The group screen's main button is "Invite your crew" (`share-code` in `src/main.js`, `src/invite.js`). Right after
someone creates a group there, the screen also says "Your group is ready. Invite your crew…" until they share it. The
message is "Ski with me on SkiWithMe — join my group with code <CODE>: <site>/join#<CODE>" (the live address in the phone apps,
set by `ios-beta/prepare.mjs`). It opens the share sheet where the browser has one (`navigator.share`: iPhone Safari and,
we expect, the iPhone app's web view); else it is copied with the toast "Invite copied."; else the code is shown. The
Android app's web view has no share sheet, so there it is copied (a native share plugin would add one). Nothing is
sent to our server. Not tried on a real phone.

### The invite link (#1027)

`<site>/join#<CODE>` (`src/joinlink.js`) opens the site on the "Join a group" box with the code filled in. It never joins
by itself: a first visit goes through the terms, then the box, and the year-of-birth question comes when "Join Group" is
tapped, as with a typed code.
- **Why "#":** the code gives access to live locations. A browser never sends what follows "#", so the link puts it in no
  server log, link preview or referrer. It is taken out of the address bar and the history at once, and kept in the tab's
  own storage only until the box is shown.
- **Already in a group:** the box says so and asks; the old group is left only after the new one is found and has room.
- **A child in a parent's family group:** the link is refused in the browser where the child joined. Another browser, or the
  website when the child joined in the app (a link that did not open the app), cannot tell: the year-of-birth question guards there, as with a typed code. A family group's own code works as when typed: the
  person waits until the parent lets them in. The child code (`?child=`) is a different code and is not accepted here.
- **Ended group, wrong or incomplete code:** the box says so. Tries count towards the same hourly limit as typed codes.
- **Phone apps (#1089):** where the app is installed the link opens it on the same box, also while it is already open; there it
  waits until no other box is open and no mountain is loading. On a child's phone in a parent's group the app refuses the
  link, as the browser does. The code is never written to a log. Without the app, or where the phone or a chat app keeps the
  link in a browser, the website opens and its box says how to get the app and to enter the code there. Set-up, and what the
  iPhone still needs: "Invite links that open the apps" in `docs/STORE_RELEASE.md`. Not tried on a real phone.

## Video of the day (2026-12-29, issue #1026)

`src/dayvideo.js`, "Make a video" under the button of the picture of the day (next section): 720 × 1280, 30 frames a
second, 15 to 20 seconds, about 13 MB, no sound. The day's runs and lift rides one after another on the 3D map, with
vertical, runs and distance counting up, the mountain, the date, our name and address, and the map's credits in full. The
track comes from the same `trackParts` as the picture, and friends, pins, routes, a replay's track and map layers are left out (a running replay ends when a video is started). So
are the first and last 200 m of the day, and the skier in the opening and closing seconds: the order of a replay would show
where someone set off and stopped. The numbers still count the whole day.

- It is not a screen recording: each frame is drawn, encoded with the browser's own H.264 encoder (WebCodecs) and packed
  into an MP4 by us. So a slow phone takes longer but the video stays smooth, and the file has a fixed frame rate, its
  length and its index at the front. The browsers' own recorder (MediaRecorder) leaves the length out.
- The button shows only where the browser says it can make H.264 at this size. From documentation: iPhone and Mac Safari
  from 16.4, Chrome and Android's web view from 94 (H.264 depends on the device), Firefox on computers from 130, not Firefox
  on Android.
- The map is borrowed while it is made (`film`): held, drawn from a camera of its own, and given back as it was, also after
  Cancel or an error. GPS and tracking go on, and the screen stays on. For people who ask their phone
  for less motion the map behind the panel is hidden meanwhile. Leaving the panel stops it and frees the memory. While the app is off the
  screen it waits.
- Shared like the picture; the Android app's plugin takes the file in pieces. Not tried on a real phone.

## Badges, comparing with friends, picture of the day (2026-12-28, issue #1015)

All free. None of it shows or uses a top speed. Not tried on a real phone.

**Badges** (`src/badges.js` the rules, `src/badgesui.js` the screen): 28 badges for ski days, vertical, runs, distance,
mountains, countries, early lifts, full days, days in a row and seasons. They are worked out from the saved days each time,
so nothing is stored for them, and deleting a day can take a badge away. Simulated days and days without a run never count. Imported
days count (Zach, 2026-12-29), but one from a mountain without a map here counts for no mountain or country.
There is no badge for speed, hard runs, closed terrain, skiing in the dark, skiing alone, or a record in one day: a badge
must not push a tired skier on. An early lift counts from 7:00 to 9:00 and a full day is 5 hours between 7:00 and 17:00, in
the mountain's own time. They open from the top of History. A new badge shows one short note after the day is saved, never
while recording, moving or under the motion lock.
Every badge has a tier by how hard it is to get (owner, 2026-12-31): bronze, silver, gold, platinum, diamond, each its own
colour and always with the tier's name beside it. An earned one is a medal with a ribbon, one still to earn an outline.

**Compare with friends** (`src/compare.js`, card on the Group screen): a table of vertical, runs and ski days, today and
this season, for the members who switched on "Show my totals to this group". Off at first in every group. A season starts on
1 August (1 January south of the equator). What is sent and kept: "Groups" in `docs/PRIVACY_DATA.md`.

**Picture of the day** (`src/daypic.js`, button on a saved day): a 1080 × 1920 picture drawn on the phone, with mountain,
date, vertical, runs, distance and time over the app's own 3D map, without its runs, lifts, labels, people, zones and
map layers: only what was ridden is drawn (owner, 2027-01-01, issue #1094, `src/daymap.js`), by difficulty or, with the
switch under the picture, all in one color. Where the GPS track follows a run or a lift, the map's own line is drawn as far as it was ridden;
a run that was only crossed is left out, and ground away from every run keeps the track itself, in grey. The map's sources
are credited in full. Where the 3D view is not to be had, the older drawing on white ground is made instead. Only finished runs and lifts close to the resort's own lines are drawn, so the way from a car or a house never is. It
covers one recording. It opens the share sheet where there is one, else it is saved as a file; the Android app uses its own
small plugin (`ios-beta/SharePicturePlugin.java`), since its web view has no share sheet.

## Powder alerts (2026-12-29, issue #1020)

Forecast → "Powder alerts" (pass holders). A switch that starts off, an amount of snow in the app's units, a tick per
mountain on the Forecast list (none ticked), and, where the server has its key and the browser can do it, a second switch
for the evening notification. Without the notification a line at the top of the start screen says it when the app is opened
(`#powder-bar`): one tap opens the Forecast, ✕ closes it. It is part of the start screen, so it
never covers the map. In the phone apps the second switch appears only when the app was built with notifications and the server has
that app's key (#1057); a tapped notification opens that mountain's day. Rules, storage and the owner's steps:
`docs/POWDER_ALERTS.md`.

## Avalanche level and webcams (2026-12-30, issue #1055)

Both are on the weather sheet and on the Forecast tab's day view, free for everyone, on a locked day and without a forecast too.

**Avalanche danger** (`src/avalanche.js`, `worker/avalanche.js`). Where a service's licence allows it: the official level 1
to 5 with its word, the area, the heights, how long it is valid, the credit and a link to the full bulletin. Elsewhere only
a link to the official site, or no card where we know no site. We never work a level out. A bulletin that is over, missing or unreadable
says "not available"; nothing is kept on the phone. Every warning region that a lift or run touches is shown by name, and a
part in a region whose level we may not show is named first, with its own bulletin. A short linked source line stays on the card
(SLF asks for it); the licence is in "Credits and information". The day view shows a bulletin on the days it holds, today or later.
Which services, and why not the others: "Avalanche bulletins" in `docs/FORECAST_SOURCES.md`.

**Webcams** (`src/webcams.js`, `src/webcams.json`): a link to the resort's own webcam page, opened outside the app. No
picture is embedded or copied. To add one: the page must be on the resort's (or its lift company's) own site, answer our
`weski-build` client with 200, and be allowed by the site's robots.txt. A site that refuses automated clients is left out
(the Epic resorts, for example). The first 50 were checked on 2026-12-30.

## Store rating pop-up (2026-12-15, issue #537)

The iPhone and Android apps ask for a store rating with Apple's and Google's own pop-ups (StoreKit's review request,
Google Play In-App Review), through the plugin `@capawesome/capacitor-app-review` (MIT) in `ios-beta/native.js`. There
is no screen of our own in front of it, no reward and no "rate us 5 stars" text, so no new words on screen. The web app
never asks (no store): `window.SkiWithMeReview` exists only in the phone apps.

When (`src/rateprompt.js`, tests in `tests/rateprompt.test.js`):

- Only about 4 seconds after a ski day is saved: "End tracking" in the Track tab, or the day saved when leaving a
  mountain. The day must be finished and real (not the simulated location): a group day from its first run, a solo day
  from 3 runs.
- Never on the first app start (app starts are counted), never while a day is recording or directions are running,
  never over the pass screen (checkout, sign-in), the emergency sheet, a dialog or the terms screen. A day that could not
  be saved asks nothing.
- At most once per app version (the build's commit, which every release changes) and at most 3 times in 365 days. The
  record is stored on the phone under `weski:ratePrompt`; it is written before the pop-up shows, so it never repeats.
- The store then decides whether the pop-up actually appears (Apple at most 3 times a year, Google its own quota).
  Apple shows nothing in a TestFlight build (its rule): on iPhone it appears only in the App Store version. Google
  shows it for an app installed from Google Play, a test track included, within its quota. Not tried on a real phone.

## Phone sensors and battery (2026-12-17, issue #552)

More → Appearance & advanced has a "Phone sensors" card (compass, motion sensors, battery saver, the battery warning);
the Group screen has the battery warning too. **Every switch is on by default** (owner, 2026-12-17) and stays
switchable off; a never-touched switch counts as on, an "off" the skier chose is kept (`sensorOn`, `motionState` in
`src/sensors.js`; the rule in "Phone sensors and the battery flag" in `docs/PRIVACY_DATA.md`, with the privacy notes).
The first-start terms screen has a line saying so. GPS height has no switch: it is part of every position. Not tried on
a real phone.

- **Compass** (`src/compass.js`, switch `prefs compass`): while the skier stands, the "You" figure turns the way the phone
  faces; while moving it follows the direction of travel as before. Runs only while the map is open and on screen
  (`syncSensors` in `src/main.js`). Website: DeviceOrientation (`deviceorientationabsolute` in Chrome, the iPhone's
  `webkitCompassHeading`). Where the browser has a permission step (`DeviceOrientationEvent.requestPermission`: iPhone
  Safari, and newer Chrome, which answers without a question) the browser asks only from a tap: the "Ski Here" tap that
  opens a mountain, or the first tap on the map once it is open (a mountain that opens by itself at start); a later
  visit asks again the same way. A no turns the switch off. Headless Chrome was checked with made-up orientation events: the standing
  figure turned to face east. Phone apps: the phone's own heading
  (true north on the iPhone when location is allowed; Android adds the magnetic declination for the mountain). Readings
  less accurate than 45° are dropped; turns under 4° are not drawn.
- **Motion sensors** (phone apps only, `prefs motion`, on by default): the phone's own Motion & Fitness or Physical
  activity question comes by itself the first time the map tracks the skier, once the first position arrived
  (`askMotionSensors`, called from `syncSensors`; no question of the app's own). A no there turns the switch off and the
  app works without them; the switch in More turns them off or, turned on again, asks again.
  - Barometer: `src/height.js` combines the map's ground height, the GPS height (its offset from the ground, such as
    Android's ellipsoid heights, is learned on the snow) and the barometer's height changes (their offset follows the
    other two over about 40 s, so weather drift does not build up; glitches are ignored). Steadier vertical metres, the
    chair's real height on a lift, and with barometer heights the tracker decides lift, run and stop over 8 s and 3 s
    instead of 14 s and 6 s (`src/tracker.js`). Without a barometer, and on the website, the height is the ground height on
    the map as before (the GPS height counts by its accuracy), and the smoothed GPS height off it.
  - Motion activity (`src/activity.js`): standing still stands the rider (unless the phone's speed is 2 m/s or more) and
    is idle in the stats below 1.5 m/s; walking below 3 m/s is not skiing; "in a car" counts only off the map or more
    than 80 m from every run and lift (a chairlift or a fast run often looks like a car to the phone). Never on a lift.
- **Save battery when it is low** (`prefs saver`, on by default; `src/battery.js`): at 20% or less (back above 25% or
  when charging), or in Low Power Mode / Battery Saver, the map takes its lightest quality step and at most 30 frames a
  second (`setSaver` in `src/map.js`), and in the phone apps the tracking plugin sends a position every 8 m instead of
  2 m. A web page cannot ask for fewer GPS updates, so on the website only the map gets lighter, and only where the
  browser tells the level (Chrome; Safari does not). A toast says so once each time it starts.
- **Warn my group when my battery is low** (Group screen and More, `prefs batWarn`, on by default, shown once the phone
  has told a battery reading): the shared position carries `lowBat` at 20% or less, not charging; friends' cards add
  "battery low". Sent again at once when it changes.
- Native side: our own plugin `PhoneSensors` (`ios-beta/PhoneSensorsPlugin.swift`, `.java`), added to the Xcode project
  by `ios-beta/configure.py` and to the Android app by `ios-beta/configure_android.py` (with Google Play services
  location for Activity Recognition, the library the tracking plugin already uses). `ios-beta/test_configure.py` checks
  the Xcode step against Capacitor's templates.

## Lift & run status (2026-12-23, issue #656)

- More → **Lift & run status**: open counts, the feed's time ("local time at the mountain"), every lift and run the
  resort lists with its state in words (never colour alone) and "Groomed", and two switches: show the resort's closures
  on the map (`prefs liveMap`, on) and plan directions around them (`prefs liveRoute`, off). Mountains without a feed
  say "No live status for this mountain" and nothing changes on the map.
- A tapped run, and a tapped lift base or top, add "Resort reports: Open" (or the state) to their card.
- Loaded when a mountain opens and again when the app comes back to the front, at most every 5 minutes; a failed
  reload keeps what is shown. Source, matching and states: "Live lift and run status" in `docs/FORECAST_SOURCES.md`.
- European mountains get the same screen from LiftRadar (274 on 2026-12-29): the time is the report's in the
  mountain's time zone, or "Read by LiftRadar at …" when the list gives none (string 3380), each lift and run names its LiftRadar resort, and the note under the list says it is read a few
  times a day and links LiftRadar and the resort's source (string 2747).

## Credits and information

Credits, sources and how a number was made are folded away at the very bottom of a panel (Connor, 2026-12-30), closed, never
between two pieces of information. Mark such a line with `data-info="<what it is about>"`; `foldInfo` (`src/infofold.js`)
moves it down after each drawing. Warnings about safety stay where they are, and the credit on a map picture stays on the
picture, because OpenStreetMap asks for that.
