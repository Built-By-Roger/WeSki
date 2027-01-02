# Skier data: what is collected, how it is stored, how it improves the maps

Written 2026-11-20. The public version is `public/legal/privacy.html`; keep both in step.

## Principles

1. Location stays on the phone unless the skier chooses otherwise (group sharing, map help).
2. Collect the least that answers the question. The maps need "do skiers go here?", not "where did this person go?".
3. No identity on map data: no account, device id, IP address or time travels with a map-help summary. (Map-mistake
   reports carry a random install id, hashed per mountain on the server, only to count separate phones; see below.)
4. Counts only, and only counts reached by at least K = 5 separate ski days are used or published.
5. Short retention for anything that could link records.

## Map help (opt-in, "Help improve the maps")

On the phone (`flushContrib` in `src/main.js`, `daySummary` and `contribBody` in `src/contrib.js`):
- Asked once, the first time location is turned on (`askMapHelp`; since 2026-11-29 the text also names lift waits, see
  "Lift waits" below): two buttons, "Yes, help improve the maps" (the
  main button) and "No thanks". Not pre-ticked: a pre-ticked box is not valid consent in the EU and UK, and several US
  state laws (Colorado, Connecticut and others) require an active opt-in for precise location. Also in More.
- Switching on stores the time (`prefs contrib`); only days started after it are ever sent.
- Sent the day after a ski day (never the same day), once per mountain and day, for the mountain that is open.
- Only points that look like skiing are used: tracker state "skiing" (not lift, not idle), speed 2.5 to 40 m/s, inside
  the map's terrain, not within 70 m of a lodge, car park, restaurant or service point nor within 30 m of any building.
  That removes home, car, lodging and lift lines wherever they fall in the day (a fixed 300 m trim at each end did not:
  a day can start on the summit or end mid-run).
- Each kept point becomes the run it is on (`trailAt`, run id on that map build), or, if it is off the shown runs and
  going downhill, a 20 m square in the map's local grid.
- Squares skied on the shown runs (going downhill, same rules) are counted too, and only the count is sent (`on`, added
  2026-11-24 for #112): which squares they were never leaves the phone. It lets the server say what share of the skiing
  was on the drawn runs.
- Body: `{resort, key (random 128 bits, new each upload), day, build, runs: [ids], cells: [[i, j]], on: number}`. No
  times or order. `build` is the stamp of the map the phone holds (the same for everyone with that map; it says nothing
  about the skier): run ids change when a mountain is rebuilt, so the server adds run counts only when the stamp is
  the live map's (it keeps the live build's counts and the previous build's) and never reads one build's count for
  another build's run (#326). A map-mistake report about a run carries the same stamp.

On the server (`ResortLog` Durable Object, one per resort, `worker/stores.js`; rules in `worker/evidence.js`):
- `seen`: upload keys, deleted after 3 days (drops a retried duplicate).
- `pending`: the cleaned summary waits briefly, then an alarm merges it into `buckets` and deletes it.
  (Writing every summary straight into counts would cost many row writes; the free plan allows about 100,000 a day.)
- `buckets`: counts per run and per 20 m square, grouped in 1 km bands, plus one row `daily`: per date, the number of
  ski days that sent an on-run count and the sums of on-run and off-run squares (three numbers a day, newest 400 days).
  This is all that is kept.
- `GET /api/heat/<id>` publishes only counts of at least 5. The on-map share (`onMap`: date, ski days, percent) is
  published only for dates with at least 5 ski days; other dates are left out entirely ("not enough ski days yet").
- Rate limit: 4 summaries a day per network and mountain (`MAP_HELP_PER_NETWORK_PER_DAY`), keyed by a daily-salted hash of the IP that is never stored as an address.
- Limits against made-up uploads (#224, 2026-11-30): squares outside the map (its size in metres is `ext` in
  `public/data/index.json`) are dropped before storing; one network adds at most 15,000 squares a day to a mountain
  (beyond that its uploads still count runs and the day, not squares); a mountain keeps at most 250,000 different
  squares and 40,000 in one 1 km band (one stored row), after which new squares are no longer added while existing
  ones keep counting. `GET /api/heat/<id>` is shared through Cloudflare's cache for 5 minutes.
- Known gap: the "5 ski days" rule counts uploads, not people. Someone sending several made-up days from different
  networks could still push a square over 5 and learn whether a real skier reached it. A human check on uploads (such
  as Turnstile, which needs an account) and holding counts back before publishing are not built.

Size: a busy day is a few hundred squares, about 5 kB. 10,000 ski days at one mountain fit in well under a megabyte of
counts, since repeat visits add to the same squares.

## Lift waits (opt-in inside map help, "Include lift waits", 2026-11-29)

- **Consent.** The first-time question (`askMapHelp`) now names lift waits and the hour of day, so a Yes covers both
  (`prefs contribW` holds the switch-on time; only days started after it send waits). People who had map help on before
  were promised "never times", so they are asked once, separately (`askLiftWaits`: "Yes, include lift waits" / "No,
  keep it as it is") and nothing is assumed. More → Privacy & map help has an "Include lift waits" switch under the
  map-help switch; switching map help on there leaves lift waits off until that second switch is used.
- **On the phone** (`src/waits.js` `liftWaits`): for each lift ride the tracker found, the wait is the time spent within
  80 m of the lift's loading end before boarding. It counts only when the whole wait was seen: the skier skied up to the
  line (so the first ride from the car park or lodge is left out), no GPS gap, and no more than 30 minutes (longer is a
  break). The saved-day screen shows "Lift lines" from this; that part never leaves the phone.
- **Quality rules (2026-11-29, owner's request), all on the phone before anything is sent** (`looksLikeLine`,
  `offLimits`): a wait is dropped when the skier stayed on one spot (within 6 m) for 3 minutes while still more than
  20 m from the loading point (waiting for a friend; standing at the front of a stopped lift still counts), or spent a
  minute or more inside a mapped building. A lift's own station is never such a building: any building holding an end
  of the lift line or within 35 m of it is exempt (Stowe's gondola barn; checked on all 3,354 lifts: none has its
  loading point inside an excluded building). Not caught: singles or ski-school lanes, and someone who drifts forward
  with the line while not really queueing.
- **Sent** with the day-after summary as `waits`: rows of `[lift, whole minutes, hour of day 0-23 on the mountain's clock]`, at most 80. The
  lift is its OpenStreetMap id (or its name where it has none). No clock time finer than the hour, no order, no place.
- **On the server** (`cleanSummary`, `addSummary` in `worker/evidence.js`; `addWaits`, `publicWaits` in `src/waits.js`;
  the `waits` bucket of `ResortLog`): a ski day counts once per lift and once per lift-and-hour (weekday and weekend
  apart), with its middle wait there, into seven bands of minutes. The rows as sent are not kept after the totals are
  updated (they sit in `pending` for up to five minutes, like the rest of the summary).
- **Published** at `GET /api/waits/<id>`: per lift the usual wait (the middle band) over all hours and per hour, each
  only where at least `K_ANON` (5) different ski days reached it. The app loads it when a mountain opens and directions
  use it in place of the general 2.5-minute allowance (`opts.waits` in `src/routing.js`).
- **Live waits (same switch, same day).** When `LiftSense` says the skier is on a lift and a ski day is being tracked,
  `sendLiveWait` (`src/main.js`) measures the line just finished (`waitJustNow`) and posts
  `{resort, lift, min, key}` to `POST /api/waits/now`. `key` is 128 random bits made on the phone, new every day, so
  one phone counts once; it is not tied to an account, the install id or the day-after summary's key. Not sent in
  simulated-location mode. The server (`ResortLog.addLive`, table `live`) keeps a report one hour with the day's network
  key (the same hash as the rate limits), drops a phone's
  repeat for the same lift within 4 minutes, allows 120 a day per network, and answers `now` in `GET /api/waits/<id>`:
  per lift the middle wait, only when at least 2 different keys from 2 different networks reported it in the last 30 minutes (`liveNow`,
  `LIVE_MIN`, `LIVE_WINDOW_S`). Every phone in the window counts once, with its newest report; with 3 or more phones in
  the last 15 minutes only those are used, and with 3 or more reports one above three times the middle (and more than
  5 minutes above it) is left out. With exactly two, the lower is shown. The owner chose live data with the usual wait as fallback (2026-11-29); the bar of two
  phones was Claude's recommendation, not yet confirmed by the owner. What a live figure reveals: that two or more
  unnamed opted-in skiers boarded that lift in the last half hour. The request's IP address is used only for the daily
  rate limit, as a salted hash that changes daily, like the other map-help uploads.
- **Why the hour is acceptable:** it is one of 24 values attached to a lift, never to a person, key or position, and it
  is only ever published as part of a count of five or more ski days. It is still more than the old promise ("no
  times"), which is why the wording changed to "no exact times" and existing users are asked again.
- The terms and safety agreement (`TERMS_V`) was not bumped: the change is to an opt-in with its own question, and the
  privacy policy's date and table were updated (2026-11-29). A lawyer's read of the policy is still recommended.

## How the counts improve the maps

Only the published counts (5+ ski days) are used, by `worker/mapgaps.js` and `worker/mapfixes.js` in the daily email
and by the weekly `tools/map_fixes.mjs` (see `docs/MAP_REPORTS.md`); `tools/evidence.py` also reads them:
- a run with many ski days: confirmed real and used (supports `unof` runs being real);
- a band of squares off the mapped runs that many days cross: a missing run or a line in the wrong place, checked
  against aerial photos and the trail map before anything is drawn;
- an unlisted connecting piece nobody skis over a whole season: hidden by a weekly pull request, after review;
- the share of skied squares on the drawn runs per day: how well the map matches where people ski.
Nothing changes on the live map automatically: a config change needs a rebuild, the preview and the owner's approval.

## Ski days as files (#1024)

"Import ski days" and "Export all my days" in History, and "Export this day" on a saved day (`src/dayfilesui.js`,
`src/dayfiles.js`). Everything happens on the phone: **no file, track or total is sent to our server.** The one request is for
the map of the mountain the day was skied on, the same files as opening that mountain.
- An imported day is kept like any other saved day (IndexedDB, in the phone's own backup), marked `imported`. It never counts
  for map help or lift waits (`flushContrib` leaves it out) and never asks "How was it?".
- A file is untrusted: at most 60 MB, 400,000 points and 400 days, read by a small scanner that runs and loads nothing; a file with a
  DOCTYPE or entities is refused; the file's name and the track's name are shown as plain text only. Nothing else in it
  (heart rate, notes, the device) is read or kept.
- An exported file holds the exact track, heights and times, so the screen says it can show where
  someone started and ended, such as home or a hotel, and to share it only with people you trust. It
  has no group code, no names of people and no account. It goes only where the skier sends it. In the Android app a copy
  waits in the app's cache folder until the next export with the same name or until the phone clears the cache.

## The card on the lock screen (#1083, 2026-12-31)

While a day is recorded the phone apps show it on the phone's own lock screen: mountain, run or lift, runs, vertical, distance,
and in a group the closest friends' names, what they do and their distance (`docs/LOCK_SCREEN.md`). Nothing new is stored
or sent, to us or to Apple or Google: the app hands it to the phone. Whoever sees the phone can read it, so there is a switch for
friends and one for the whole card. Children in a family group are never on it. No store answer changes.

## Turn notifications for the Apple Watch (#1115, 2027-01-01)

During directions, on an iPhone with a paired Apple Watch that has SkiWithMe, the next turn can show as a notification: the run
or lift to take, or the place or friend reached. The app makes it on the phone and hands it to the phone, which may show it
on the watch. It goes nowhere else: no server of ours and no push service. Only the latest one is kept, for two minutes at
most while the app runs, and it goes when directions end. Whoever sees the lock screen can read it, as the phone's own settings
allow. It needs the phone's permission for notifications. No store answer changes.

## What the phone sends to the Apple Watch (#312, 2027-01-01)

Only when a paired watch has SkiWithMe installed (`src/watchlink.js`, `ios-beta/watch/phone/SkiWithMeWatchPlugin.swift`). It goes over
Apple's own link between the two devices, **never through our server**, and the watch app itself contacts no server.

- **Every few seconds, one small text,** where each replaces the one before: the mountain, language and units; whether a day is
  recorded; the run or lift; the skier's position, direction and speed; the day's numbers with a small height profile; lift
  waits; the directions with their line; the emergency numbers, and for that screen the coordinates and the nearest run and lift.
- **In a group, in the same text:** the group's code, whether the skier shares, the meeting point, and up to 20 members: member
  number, name, jacket colour, which rider they have, position, distance, how old the position is and what they do. These are the members the phone
  itself shows, so a parent's watch also shows their child of a family group.
- **At a turn:** a request to tap the wrist, with the turn's number and kind (section above); the watch answers whether it did.
- **Once each, as files:** the mountain's small map and a picture of each friend's rider.
- **Back to the phone:** only which button was pressed (start, stop, go to a friend or the meeting point, end directions, send
  again), for a friend with the member number.
- **Never:** a sign-in, the account, the email address, the pass, or saved days and tracks.

**Kept:** the watch keeps the last text until the next one replaces it, for its screens and the watch-face widget, and the
map and up to about 80 pictures in a cache the system may clear. The phone deletes its copy of a file once it was handed over. Removing
the app from the watch removes what it kept.

The lock screen card (above) also appears on a paired watch and in CarPlay: the iPhone does that itself, and the card's switches hold there too.

**No store answer changes:** Apple and Google ask about data that leaves the skier's devices for us or a partner, and none of this
does. The privacy manifest stays as it is.

## One ski day to Strava or Apple Health (#1056, 2026-12-30)

**Applies once switched on** (`docs/STRAVA_AND_HEALTH.md`); until then no button shows and nothing is sent.
- **Strava:** after a tap on one saved day, its positions, heights, times, sport and the mountain's name go through our
  server to Strava. Our server does not store or log the day. With the account it keeps only Strava's key (`strava` table:
  access and refresh token, when the key runs out, when it was last used). Strava also sends the skier's name and picture address when connecting: not kept.
  The permission (`activity:write`) cannot read the skier's activities. To refuse a double tap, a one-way code of the day's number is
  kept in `limits` for two minutes.
- **Deleted:** on "Disconnect Strava" and with the account (both also end it at Strava), when Strava refuses the key, and after 29 days
  without use. An "under 13" answer disconnects too, before the account is signed out. The app says the key is deleted when the
  skier disconnects, not after a refusal or 29 unused days. A day already sent is deleted by the skier in Strava.
- **Apple Health** (iPhone app): a workout with start, end, downhill distance and route is written on the phone. Nothing comes
  to us, and no health data is read, used for advertising or shared.
- On the phone the saved day remembers when it was sent.

## Ski-day feedback ("How was it?", added for #9)

Optional, never pre-filled, and not tied to the map-help switch: each answer is the person's own choice.
- Phone (`src/feedback.js`, `feedbackCard` in `src/main.js`): a card at the top of a saved day. Rating 1 to 5, optional tags
  (icy, powder, slushy, windy/lifts on hold, crowded, visibility), Send or Skip. Asked once per mountain and local date:
  Send and Skip both write `feedbackAsked` (`resort:day`), so it is never asked again for that day. Answers wait in
  `feedbackQueue` while offline and go out at the next map open (`flushFeedback`).
- Body: `{resort, day, rating, tags}`. No key, account, device id, location, track or time of day.
- Server (`worker/calibration.js`, table `feedback` in the `ResortLog` Durable Object): `POST /api/feedback` checks the
  mountain is on the server-side resort list (`worker/catalog.js`), the date is a real date within 120 days, the rating is
  1 to 5 and every tag is on the list. It adds to one row per date: five rating counts and a count per tag. Nothing from the
  request is kept. Rate limit: 20 answers a day per network. The key is a 16-character hash of the network (IPv4 address, or the first 64 bits of an IPv6 address) plus the date plus the Worker secret `IP_SALT` (when unset, a random value each server instance makes for itself and never stores; set it with `npx wrangler secret put IP_SALT -c wrangler.assets.jsonc` so the hashes cannot be guessed from the public date). Limiter rows (`limits` table, `ResortLog` and `Accounts`) are deleted whenever `allow()` runs after their time has passed, so the keys do not pile up; an unused resort keeps its few rows until its next request. The same daily network key is kept for up to an hour (`limits` table of the `_public` `ResortLog`) when a weather, radar or elevation request needs a fresh answer from the outside source, for the hourly limits in `NET_PER_HOUR`.
- Counts are not public. They are read only through the admin export below, to compare scores with how days skied.
- Because an answer has no identity it cannot be found or deleted later; the privacy policy says so.
- Because no key is kept, a person can send twice for one day by reinstalling or clearing data. The rate limit bounds it and
  the calibration reads counts per day, so a few repeats do not move it.

## Calibration export (admin only)

`GET /api/forecast-archive/<id>?since=<ms>&limit=<n>` returns the archived forecasts (`docs/FORECAST_HISTORY.md`), the stored
72 hours and the feedback counts of one listed resort, for `tools/forecast_calibrate.mjs`. It needs the header `x-admin-key`
to equal the Worker secret `ARCHIVE_ADMIN_SECRET`; with no secret set the route answers 404, with a wrong key 401. The owner
sets the secret with `npx wrangler secret put ARCHIVE_ADMIN_SECRET -c wrangler.assets.jsonc`. The export holds no personal data.

## Map-mistake reports

Public notes: mountain, place (map grid metres, and its lat/lon since 2026-11-24), run or lift at that place (its
OpenStreetMap id or `lift:<id or name>`, and its name), kind, for a wrong rating the rating it should be (`should`,
`scale`, since 2026-11-24), text (contact details stripped), time. No account or address is stored with them. 10 a day per network. Listed at
`GET /api/reports/<id>`, with the place rounded to about 20 m (map metres to 20 m, lat/lon to 0.0002 degrees) and the time
to the day (UTC), since 2026-11-30 (#228): with no pin dropped the place is the reporter's own position, so the exact
place and second are no longer public. The problem list (`/problems`) is rounded the same way (its place and `latest`).
The owner's daily email keeps the exact values. To review: the daily email and `tools/reports.py` (see `docs/MAP_REPORTS.md`), check each
against the trail map and photos, fix, then mark it done (status column).

Added 2026-11-24 for the confidence scores (#112), kept on the server and never in the public list:
- **Install id.** The phone makes a random 128-bit id the first time it sends a report (`installId` in local storage,
  `extrasContext` in `src/main.js`) and sends it with each report. It is not tied to an account, a sign-in, the map-help
  summaries or anything else, and it is gone when the app is removed or its data cleared. The server stores only the
  first 16 characters of SHA-256(mountain id + ":" + id), so the same phone cannot be followed from one mountain to
  another, and the id itself is never stored. It is used only to count separate phones per problem.
- **Distance to the spot.** How far the phone's own GPS fix (under 10 minutes old) was from the reported spot, rounded
  to 10 m. Only the distance is sent, never the phone's position. When no pin is dropped the spot is where the person
  stands, as before (distance 0). Not sent while "Simulated location" is on.
- **Run number** on that map build, to compare with the map-help counts.
- Reports older than 60 days no longer count; the scores (`GET /api/reports/<id>/problems`) show counts and reasons only:
  report ids, number of phones, number sent from near the spot, map-help counts of 5 or more.
- The hashed id and the distance stay with the report row (not published). The distance also appears in the owner's
  daily email (worker/digest.js), which goes only to the owner's inbox. Reports are accepted only for mountains in
  the app's index.

Added 2026-11-24 for the phone side of #112 (step 5); nothing new about the person is sent:
- **Replies** "This spot is fine" and "It's been fixed, thanks" (kinds `fine`, `fixed`) are reports like the others,
  with one more field, `about` (the kind of problem they answer), and with *less* than a report: no note and no run
  number. They carry the install id (required: each phone counts once), the distance to the spot (not while
  "Simulated location" is on), the place and the run or lift at it. They are listed in `GET /api/reports/<id>` like
  any report.
- The problem list now also says, per problem, how many skiers reported it (`people`: phones plus older reports
  without an id), what it is about (`keys`: the OSM ids and names already public in the report list), the radius of
  a problem about a spot, and how many phones replied. Still nothing that identifies a phone.
- **On the phone only, never sent:** `myReports` and `myReplies` in local storage, the last 40 reports and replies this
  phone sent at that mountain (kind, place, run or lift, time; 60 days), so the phone does not count itself as
  "another skier" and does not ask the same person twice.
- Map help is unchanged. Issue #112 also proposed sending short simplified lines of the off-run squares; that was
  **not** built: the off-run squares already sent are enough.

## App error notes (#317, 2026-12-10)

When something breaks on a phone, the app sends the owners a short note (`src/errornotes.js`, wired in `src/main.js`):
uncaught errors (`window` `error`), unhandled promise rejections, the map failing to load or build (`bootFailed`, not
when the phone is offline) and lost WebGL drawing on the map or globe (`webglcontextlost`).
- **Sent:** `{kind, msg, stack, screen, v, resort, app}`: the kind (error, rejection, map, webgl), the error text (300
  characters at most), the top 5 stack lines (160 characters each) with every web address cut down to its file name
  (no host, path, query or hash), the screen (`start`, `tab:map`, `sheet:more`...), the app version (the commit the
  build was made from, `VITE_APP_BUILD` in `vite.config.js`), the mountain open at the time, and `web`, `ios` or
  `android`.
- **Never sent:** position, email, account, sign-in, group code, member id, install id or any device identifier.
  `scrub()` removes from the text and stack anything that looks like an email (but not a Safari stack line such as
  `draw@index-Ab12.js:3:4`), a pair of coordinates or a number with 3 or more decimals (degrees, map metres), a phone
  number, a group code (any 6 characters of the code alphabet in `worker/room.js`), a sign-in token (JWT, long base64)
  or a long random id; web addresses (`http`, `ws` and app-local ones) are cut to the file name and relative addresses
  lose their query and hash. The server runs the same `scrub()` again (`worker/clienterrors.js`). A rejection with a
  value that is not an error or text sends only its type (`Object`), never its contents. Lost WebGL drawing is not
  sent while the page is hidden (iOS drops it in the background) or within 30 seconds of a map build failure.
- **How many:** at most 5 notes per app session, each message once. Nothing is sent from `npm run dev` unless local
  storage `weski:errorNotes` is `1`, and nothing from builds with the test tools (`VITE_TEST_TOOLS`, the preview).
  Error notes are not part of map help: they are about the app, not the skier, and carry nothing about the person.
- **Server:** `POST /api/client-error` (4,000 bytes at most, refused by its declared length before it is read) checks every field, keeps only mountains in the app's
  index, and adds the note to a count in the `ResortLog` object named `_errors`, table `client_errors`: one row per
  (UTC day, error hash, version, app) with the count, the scrubbed text and stack, and the latest screen and mountain.
  The error hash is the first 16 characters of SHA-256(kind | text | first stack line). At most 500 different errors a
  day, and at most 20 new ones a day from one network (more are dropped; known ones still count). Rows older than 30
  days are deleted with the next note and by the daily email's read, so they go within a day. Rate limit: 30 notes a
  day per network, with the same daily-changing network key as the other limits, kept in the `limits`
  table only (never with the notes) and deleted within a day.
- **Daily email:** `worker/digest.js` adds "App errors yesterday": the 10 most frequent errors of the previous UTC
  day with counts, versions and apps, where each was last seen, and the first stack lines. The email now also goes
  out on a day that has only app errors.
- `public/legal/privacy.html` ("App error notes" row, "Abuse protection", and the exception under "Children") says
  the same. `TERMS_V` was not bumped: the terms did not change.
- Store answers: Apple "Crash Data" (not linked, App Functionality, no tracking) and Google Play "Crash logs", in
  `docs/STORE_RELEASE.md` and `ios-beta/PrivacyInfo.xcprivacy`. There is no switch and no age question for error
  notes: they are sent from every phone, including one that never signed in or joined a group.

## Offline maps and saved days (on the phone only, 2026-11-23)

Three small lists in the phone's settings, never sent: `openedMaps` {mountain id: local date it was opened today},
`recentMaps` {mountain id: time it was last opened} and `offlineMaps` {mountain id: {at, bytes}} for downloads. With a
pass, the downloads and the five mountains opened last stay on the phone and other saved maps are deleted at start-up
(#319). Without a pass, map files of mountains opened on an earlier day
are deleted from the phone's `weski-map` cache at the next start-up with a server answer. Saved ski days are never
deleted for lack of a pass, and since 2026-12-29 every one opens without a pass.
`public/legal/privacy.html` ("What stays only on your phone") says the same.

## Phone sensors and the battery flag (#552, 2026-12-17)

**All on by default** (owner, 2026-12-17: skiers get the accuracy without hunting for a setting), each switchable off in
More → Appearance & advanced ("Phone sensors" card), the battery warning also on the Group screen. The terms screen
shown at first start says so in one line ("Phone sensors (motion, compass, barometer and battery) are on from the
start…", `showConsent` in `src/main.js`), and so do the privacy policy and the terms (`public/legal/`). This default is
for the sensors only: map help and lift waits stay opt-in, never pre-ticked (above).

What a stored switch means (`sensorOn` and `motionState` in `src/sensors.js`, keys `prefs compass`, `motion`, `saver`,
`batWarn`): nothing stored is a switch never touched, so on; `false` is a switch the skier turned off, or a no to the
phone's or browser's question, and stays off; `true` or a time is on. Skiers who had the version where compass (on a
browser that asks), motion and the battery warning started off: that version never stored an "off" by itself, only when
the skier turned a switch off, said "No thanks" to the old motion question or refused the phone's question, so their
never-touched switches are now on and every "off" they chose is kept (tests in `tests/phonesensors.test.js`).

What the phone reads, all used on the phone only (`src/sensors.js`, `ios-beta/native.js`, `ios-beta/PhoneSensorsPlugin.*`):
- **Barometer and motion activity** (phone apps only): the air-pressure height change (iPhone `CMAltimeter`, Android
  pressure sensor) and the phone's own guess "standing still / walking / in a car" (iPhone Core Motion activity, Android
  Activity Recognition). On by default: the first time the map tracks the skier (a ski day, the trail or a shared
  position, once the first position arrived so it never meets the location question), the app asks the phone by itself,
  with no question of its own (`askMotionSensors` in `src/main.js`): iOS's Motion & Fitness question
  (`NSMotionUsageDescription`) or Android's Physical activity question (`ACTIVITY_RECOGNITION`). A no there stores
  `false` (the switch shows off and the app works as before, without them); turning the switch on again asks again. The
  switch in More → Appearance & advanced (`prefs motion`) turns them off. On Android the barometer needs no permission,
  so it still works when Physical activity is refused. They change only the heights and states of the ski day on the phone (`src/height.js`, `src/activity.js`,
  `src/tracker.js`) and the rider's pose; nothing about them is stored or sent.
- **GPS height** and its accuracy: already part of every position, now used in the same height (`src/height.js`).
- **Compass** (on by default; phone apps: the phone's heading, no permission; website: DeviceOrientation, and where the
  browser has a permission step, iPhone Safari and newer Chrome, it is asked from the "Ski Here" tap that opens a
  mountain or the first tap on an open map, as a browser asks only from a tap; a no turns the switch off): only while
  the map is open. It turns the rider figure while
  standing, so the heading already sent to the group with a shared position (`hdg`) can now be the compass direction.
- **Battery** (phone apps; on the website only browsers with `navigator.getBattery`, Chrome): level, charging and Low
  Power Mode / Battery Saver, for the battery saver (`src/battery.js`: a lighter map, and in the phone apps a position
  only every 8 m instead of 2 m). Not stored, not sent.

What is sent: **only the "battery low" flag**, and only while "Warn my group when my battery is low" is on (on by
default; switch on the Group screen and in More → Appearance & advanced, `prefs batWarn`, kept on the phone and not with
the account) and the skier shares their position with a group they joined. Then each shared position carries
`lowBat: true` while the battery is at 20% or less and not charging (`shareLowBattery`), and the room keeps it with the
position (`worker/room.js` accepts only `true`) and shows it to the group; it goes with the position (12 hours after the
group's last activity at most). Never the level, and no history: a later position without the flag replaces it.
The new switches are not among the settings that follow an account (`src/settingsync.js`): a phone permission belongs to
that phone.

## Phone backups (#323, owner 2026-12-15)

In the iPhone and Android apps the phone's own backup and a move to a new phone keep the app's data, so saved ski days,
the rider look, settings and kept maps come back; the sign-in does not. We never see these backups: they are the
skier's own (iCloud; their Google account), so the store answers do not count them as data we collect.
- **Backed up:** everything the app keeps in its web view (saved days and their tracks in IndexedDB, settings in
  localStorage, downloaded maps). That includes `weski:me`, the last answer about the account (email and pass), shown
  only until the server answers again: without the sign-in it then says "signed out".
- **Not backed up, not moved:** the sign-in, a cookie. Android: the WebView's cookie files
  (`app_webview/Default/Cookies`, older WebViews `app_webview/Cookies`) are excluded from cloud backup and from
  device-to-device transfer (`dataExtractionRules`, and `fullBackupContent` for Android 11 and older). iPhone: the app
  marks its `Library/Cookies` folder "not backed up" at every start (`ios-beta/configure.py`). Not tried on a real phone:
  in particular, whether the iPhone's direct phone-to-phone transfer (Quick Start) honours the mark as iCloud does.
- Android cloud backup holds 25 MB per app: with large downloaded maps the phone may skip the cloud backup of the app
  altogether (Android's rule); a device-to-device transfer has no such limit.
- After a restore: sign in again with the email code; the pass is the account's. The old phone's sign-in stays valid
  until it signs out or "Sign out everywhere".

## Security policy reports (#323)

Browsers report what the app's Content-Security-Policy blocked to `POST /api/csp-report` (`worker/cspreports.js`). Kept:
the directive and the blocked address cut to its scheme and host (or `inline`, `eval`, `data`, `blob`), as a count per
day, 30 days. Thrown away: the page and its address, the referrer, script samples, and anything about the sender. The
daily network key only feeds the rate limit (the `limits` table, a day). Listed in the daily email.

## Marketing source links (#604, 2026-12-19)

`/get/<source>` (`worker/links.js`, `docs/MARKETING_LINKS.md`) keeps only a number per source per day (`get:<source>`
in the `usage` table, 60 days). No address, cookie, id, browser name or time is stored; the browser name is read once
to choose the App Store, Google Play or the about page. Nothing about a person is collected, so the privacy policy and
the store privacy labels need no change. The stores' own campaign figures (App Store Connect, Play Console) are
Apple's and Google's, under their policies.

## Accounts and payments

See `docs/PAID_TIER.md`. Email, hashed session keys, first 80 characters of the browser name per signed-in phone,
purchases (plan, dates, Paddle, Apple or Google ids; for a Google Play subscription also its purchase token, needed to
ask Google about renewals; a Google Play purchase Google has not yet accepted as delivered keeps its token, plan and
deadline, with no account, until confirmed or for at most three days, #316), which renewal date got a reminder email, crew emails. Deleted with the account. Paddle, Apple and Google hold card data, not us.
Free day (#227): nothing about the network is kept (the limit per network was removed on 2026-12-18). The account also stores the normalised address its free day counted against (`trial_key`);
deleted with the account. When an account that used its free day is deleted (#599), only a one-way code of that
normalised address (HMAC-SHA256 with `IP_SALT`; never the address) and the day are kept in `trial_gone`, so the same
address cannot start a second free day. Deleted after 2 years (`TRIAL_GONE_DAYS`: the season it was used in and the
next), checked whenever a free day starts. Accounts that never used the free day leave nothing. Changing `IP_SALT`
makes the kept codes stop matching (a second free day becomes possible again for those addresses, nothing else).
Groups (#328): the codes of the groups an account created and when (`made_groups` in `Accounts`), so it can have at most
3 going and a group's spoken directions follow its creator's pass. A code is removed when its group ends (if that message
fails, the group's room sends it again every hour) and with the account. The group's room does not store the account, only a
time up to which the pass is known to run (`passUntil`). While a group runs, its code in `Accounts` does connect the
account to that group's room, and so to who is in it. Counts of groups created, per email address (a one-way code of it) and per network (the
daily-changing network key), are kept in the `limits` tables and expire after a day and an hour.
`public/legal/privacy.html` ("Location shared with a group", "Account", "Abuse protection") says the same.
Sign in with Apple and Google (#625, 2026-12-20): per way, the `identities` table in `Accounts` keeps the provider, its
account number for SkiWithMe (`sub`), the email it confirmed, the date added and, for Apple only, the refresh token and
the client it was issued to, used only to revoke the connection with Apple when the way is removed or the account deleted
(App Review 5.1.1(v)). No name, photo or password is asked or kept (Apple's scope is email only; Google's is openid and
email). Sessions record the way used (`way`) and a parent's consent record names it (`method`). Single-use nonces and
hand-off codes are kept hashed for at most 10 and 5 minutes. A Hide My Email address is kept like any address. Deleted
with the account. Processors: Apple and Google (only when the skier picks them), Resend and, when Resend refuses, Brevo
(`worker/mail.js`). The store answers already declared email and user id as linked; the new account number is a user
id. `public/legal/privacy.html` ("Account", "Who else receives data") says the same.
Settings with the account (#488, owner 2026-12-15): one record per account (`settings` table in `Accounts`: account id,
time of the last change, and the values), so a signed-in skier's settings follow them to another phone or browser. Only
the keys in `SETTINGS` in `src/settingsync.js`: the rider look (avatar string) and colour, the display name, language,
units, theme, hardest trail, uphill tolerance, spoken directions, unofficial trails, fit the group, the track notice,
the frame-rate and smoothing switches, and the data-sharing choices (map help and lift waits, with the time each was
switched on, and whether the map-help question was answered). The server keeps only those keys with valid values, at most
1500 bytes (`cleanRecord`); never the member number, email, tokens, saved ski days, tracks, positions, favourites, the
breadcrumb switch or the group. Sent only while signed in, a moment after a change and when the app is hidden; read at
sign-in and at start-up. Newest wins, by the time of the change (the server caps a time ahead of its own clock). A phone
that has not passed the age check takes only "off" for map help and lift waits from the account, so an opt-in is never
switched on there by another device; nothing is pre-ticked. Signed out, nothing is sent. Deleted with the account; signing
out leaves the phone's own settings as they are. Store answers: "Other Data" (Apple) and "Other actions" (Google), linked,
App functionality; Name and Other User Content cover the display name and the look (`docs/STORE_RELEASE.md`,
`ios-beta/PrivacyInfo.xcprivacy`). `public/legal/privacy.html` ("Account") says the same.
The terms (dated 2026-12-13, `TERMS_V`) say that directions in a group follow its creator's pass (since 2026-12-31 only their voice does). For groups, store answers and `ios-beta/PrivacyInfo.xcprivacy` stayed
as they were: email, name, location, user ID and other user content were already declared as linked.

## Powder alerts (#1020, 2026-12-29; phone apps #1057)

For the website, the texts due before the release with #1020 were written on 2026-12-30 (#1012): `public/legal/privacy.html` ("Powder
alerts", "Notification services", "What leaves your phone only if you choose it", the choices list), the terms (sections 3, 5 and 7) and
`docs/DATA_PROTECTION_ASSESSMENT.md` ("Added in version 2").

Opt-in, for pass holders, never pre-ticked. The choices (mountains, amount of snow, what was already told) stay on the
phone, and so does the check when the app is opened. Only while the second switch, "Notification the evening before", is on
does the server keep one record per signed-in device (`powder`, `powder_follow` in `Accounts`): the browser's push address
and its two public keys, the amount (and that of a mountain given its own), the mountain ids, and per mountain the last morning that reached the amount. No
position, language or time zone, and no log of messages. Deleted when it is switched off, with the sign-in, with the
account, when the address stops working, and when the pass has ended (at the next start of the app or by a daily job).
Switched off without signal, the phone asks again until the server has answered. The browser maker's push service
(Google, Apple, Mozilla or Microsoft) delivers the message: it sees the address, time and size, not the encrypted content.

**In the phone apps (#1057, 2026-12-30): applies once an owner has switched it on** (`docs/POWDER_ALERTS.md`, "The phone apps");
until then the apps send none of this. The same record, with Apple's or Google's device token as the address, plus the text
the message is made from: title and sentence in the app's language, language, units and the picked mountains' names. Same
switch, same deletion; the token also goes when Apple or Google says it is dead. Apple (APNs) or Google (Firebase Cloud
Messaging) delivers the message and can read it: mountain, snow, day. No position. On Android, Google's messaging library is in
the app only then; it makes its address when the skier switches the notification on, not before. Google Analytics is not in it.

The privacy policy lists all of this, website and apps, as applying from the day it is switched on. The store answers change on
that day: `docs/STORE_RELEASE.md`, "When notifications are switched on".

## Groups

Positions relay through the group's Durable Object while sharing is on; the room is wiped when the group
ends or 12 hours after its last activity.

A group cannot live on its phones' pings alone (#328): they count as activity for 24 hours after the last thing
someone did (a position while sharing, joining, a meeting point, closures, switching sharing, leaving, removing, blocking,
reporting, or a phone coming back after 3 hours away; `PINGS_KEEP_MS` in `worker/room.js`), and the room is wiped 12 hours
after that. The room stores the time of that last thing (`active`) and of the last message (`heard`).

Since 2026-12-11 (#318) the room keeps positions in memory and writes them to storage at most once a minute (joining,
leaving, the meeting point, closures and every other change are still written at once), and sends phones the group at
most once a second. Between two writes the newest position of each phone is kept with that phone's own connection
(Cloudflare's WebSocket attachment), so it survives the room's sleep; it is dropped there at the next write, and when the
person leaves, pauses or removes their location. If Cloudflare restarts the room and the connections break, positions
under a minute old are lost until the phones send again. The 12 hours are still counted from the last activity: the room's alarm checks its time, stored or not. A member whose phone has sent nothing for 3 hours (`AWAY_MS` in `worker/room.js`) is no longer
shown or counted (group size, the 20-person limit) until their phone reconnects; their last position stays in the room
until the room is wiped, as before, or a newcomer takes their place: when the room already holds 20 members, a new
member joining deletes one away member (never the group's creator) with their position and details. Shared closures carry the stamp of the map build they were marked on, and a phone
holding another build of the map ignores them (run numbers differ between builds).

Since 2026-11-25 (owner's request) sharing switches on when a skier creates or joins a group: the Group screen says
so above the Create and Join cards (moved there on 2026-12-11), and the start screen's Join a group box says it too, so
pressing them is the informed choice. The location explanation shown before iOS asks names group sharing as well. The switch on the group screen
pauses it, and leaving the group stops it. Opening the app again while the group is still there rejoins it with sharing
off; if sharing was on, the map offers "Resume sharing", and location is not asked for before that is tapped (#323,
`src/resume.js`). Only tapping Reload inside the app carries on as it was.

Group safety (2026-12-11, App Review 1.2): display names and meeting-point names with an offensive word (`rude` in
`worker/room.js`) are replaced by "Skier N" / "Meeting point"; map-report notes have such words replaced by
"[removed]". The creator can remove a member (`remove`): their entry and position are deleted at once and their member
number goes on the room's `removed` list (at most 100, wiped with the room) so that this membership cannot be used again. When the
server gave the phone another number than it asked for, the member's entry keeps the asked one too (`from`, never sent to phones);
it goes on the list as well, unless a member with that number was active meanwhile or has left. "Report this
person" on a member's card is an in-app form that the server emails to us ("Group member reports" at the end of this page).

The group code is the only key to a group (#223, 2026-11-30):
- Looking a code up (`GET /api/groups/<code>`) tells only the group's mountain and how many are in it. It no longer
  gives out the newest shared position for older groups with no mountain recorded; those now say "has not picked a
  mountain yet" until a member opens the group on a mountain.
- Lookups and connections that find no group are counted per network (the daily-changing network key, never the
  address): after 30 in an hour, that network gets "too many group codes tried" for the rest of the hour, for every
  code. Members of a real group reconnecting are never counted. A network shared by many phones (a resort's wifi, a
  mobile carrier) shares the count.
- The invite link (#1027, `/join#<code>`, `src/joinlink.js`) keeps the code after "#", which a browser never sends: opening
  the link tells our server, a link preview or another site nothing about the group. The code leaves the address bar at
  once and stays in the tab's own storage (`weski:joinlink`) only until the join box is shown. Nothing is looked up, joined
  or shared before "Join Group" is tapped; from there on it is the same as a typed code. It is not counted anywhere.
  In the phone apps (#1089) the phone hands the link to the app directly, and the same rules hold.
- One connection can be only one member, and one connection may send at most 20 messages in 10 seconds (the app sends
  a position at most every 4 seconds); more are dropped.
- Member keys (2026-12-11): on joining, the server gives each member a random key, kept in the group's room (wiped with
  it) and on the phone (`weski:groupkeys` in the browser's storage). The phone drops it when the group
  ends or it is removed, and a week after it last used it. When a member leaves, or gives up their place in a full
  room, their position and details are deleted and the room keeps only their number and key (`left`, the last 100,
  wiped with the room): the right key comes back as the same member, any other phone gets a number of its own. The phone sends it back when it
  reconnects; a phone without the right key joins as a new member, and its old entry stays, offline, until it counts as
  away (3 hours). The creator's role stays with the creator's key: a creator whose phone lost it comes back as an
  ordinary member, nobody else gets the role, and the group ends by itself as usual. A creator who leaves passes the role
  to another member and has it again on coming back with their key: the room keeps the creator's member number for that
  (`creator`, since 2026-12-13, #451; never sent to phones, wiped with the room), and their number and key stay in `left`
  however many leave after them. A connection sees the group only after joining, one that does not join
  within 10 seconds is closed, and a group holds at most 40 connections (when full, the oldest connection that has not
  joined is closed). Coming back as a member always takes its key: an app that sends no key can join a group,
  but is told to update when it reconnects. After updating it comes back as a new member, with a key.
- Leaving without signal (2026-12-13, #450): beside the key, the phone keeps the time its member joined, and after leaving
  the time it left until the group has confirmed it. Until then the app tells the group again every 15 seconds while it is
  open (a message with the member number, key and time joined; it does not join). The time left is deleted once the group
  has confirmed it, when the person comes back to the group, or after 3 hours; all of it goes when the group no longer exists.
- Member reports: each member can report up to 20 people in a group. A group emails at most 20 reports a day one by
  one; later reports that day are kept in the group's room (the same content as the email, at most 200, then only a
  count) and emailed together at the next midnight UTC or when the group ends, whichever is first. They are deleted
  once that email has gone; if it fails, they are kept (also after the group ends) and the email is tried again every
  hour. The room also keeps a count of today's reports, and who reported whom for at most 40 people.
- Comparing totals (#1015): off until a member switches on "Show my totals to this group" (Group screen, never
  pre-ticked, and off again in every new group). While it is on, the phone sends the group vertical, runs and ski days,
  today and this season, at most once a minute and only when they changed. No speed, place, mountain or track. The room
  keeps only the newest numbers and when they came (`totals` in `worker/room.js`, checked and capped by `cleanTotals`), and
  sends them only to members who show theirs too. Switching off or leaving deletes them; a member who only goes offline
  keeps them there, unseen after 3 hours, until the room is wiped. The phone remembers the choice as the group's code
  (`compare` in its settings). Members of a family group who are children cannot send any.
  Only for 18 and over (Connor, 2026-12-30): the phone knows it from the store's age range, or from the year-of-birth question,
  asked when comparing is switched on and nothing is known (`minor` in its settings: under 18 or not, and when; never the
  year; asked again a year after "under 18"). Totals are sent only while the phone knows an adult: with no answer, or one
  that has run out, nothing is sent, totals already in the room are taken back and the switch shows off. For someone under
  18 the card is not shown, and the stored choice (`compare`) is cleared when that answer is stored. An answer under 13
  also leaves the group (not a parent's family group), switches map help off and signs out on this phone.
- Badges and the picture of the day (#1015) are worked out on the phone from the saved days and send us nothing. The
  picture goes only where the skier shares it.
- The video of the day (#1026) is made on the phone too and sends us nothing. Like the picture it shows no speed, no names
  and only the runs and lifts ridden, and it goes only where the skier shares it. Because a replay shows the order of the
  day, the first and last 200 m of the track are left out and the skier is not shown at either end, so it does not point at
  where someone set off or stays. The picture has no order and no start or end mark.
- Not done: codes are still 6 characters.

## Family groups: a child under 13 (2026-12-15, #534)

Plan, law and lawyer questions: `docs/FAMILY_SHARING_PLAN.md`; store forms: `docs/FAMILY_STORE_STEPS.md`. What is stored:

| What | Where | Kept |
| --- | --- | --- |
| The parent's consent: account, time (`at`), notice version (`v`, `FAMILY_NOTICE_V` in `src/familynotice.js`), the site used, when the confirmation email is due and when it went, retries, the sha256 of the withdraw link, the time withdrawn | Accounts store, table `family_consents` | Until the account is deleted (deleted with it) |
| The family room's parent key (`room.family.pk`, a random 24 characters made by `createGroup`) and the child codes (6 characters, 10 minutes, one use, at most 3) | The group room | Until the group ends |
| A child's nickname, newest position, member number, key and `kid` flag | The group room | Until the group ends (closed, the parent leaves, 12 h without activity, consent withdrawn), or at once when the parent removes the child |
| People waiting for the parent's yes (`wait`): the same as any member, but no position is accepted | The group room | Until let in, refused (then on `removed`) or the group ends |

- The server sends a child's entry only to the parent's phone and to the child's own (`publicState`); the group's info
  and member count leave children and waiting people out. Nothing about a child goes into a report, an email or the logs.
- The child's phone keeps on the phone only what any member's phone keeps (the group code and its key), plus a `kid`
  flag in `weski:group` so the store age check does not take it out of the group.
- The confirmation email goes to the parent's account email 24 hours after consent (5 minutes on the test site, and only
  to the testers' addresses there). It is sent as the sign-in codes are: through Resend, or Brevo when Resend cannot send.
- Backups: Cloudflare's point-in-time recovery keeps about 30 days of each SQLite store, so a deleted row can exist in
  that copy for that time. Nobody reads it unless we restore a store. The privacy policy ("Security") and the family notice say so.

## App Store labels, privacy manifest and licence text (2026-12-11, #329)

An audit of iPhone build 721 checked every data flow against Apple's definitions. The answers are in
`docs/STORE_RELEASE.md` ("What both stores ask about data") and in the app's privacy manifest
`ios-beta/PrivacyInfo.xcprivacy` (added to the Xcode project by `ios-beta/configure.py`). What decided them:
- **Linked:** Name, Precise Location and Other User Content count as linked, because a group's room keeps positions and
  meeting points with the display name and the member number (`S.profile.id`, made once on the phone and reused in every
  group). Map help, lift waits, feedback and reports stay anonymous, but Apple takes one answer per data type.
- **Not collected:** tracks and ski stats (except the totals below), searches, favourites and the forecast watchlist stay on the phone, and so do
  the barometer, motion-activity, compass and battery readings (#552). The "battery low" flag shared with a group (on by default, switchable off)
  is collected (held in the group's room with the position): "Other Data Types", linked, App Functionality. No push,
  crash, analytics or advertising SDK; no IDFA or IDFV.
- **Fitness, linked (#1015, from 1.4.0):** the totals shown to a group are ski stats that leave the phone, by choice, for people 18 and
  over. The privacy policy, the terms (sections 7 and 8), the store answers (Apple: Fitness; Google:
  Fitness info, not Physical activity) and the manifest say so since 2026-12-30.
- **Crash Data, not linked:** the app error notes (#317, above) are sent by the app's own code and carry no identifier.
- **Third parties seen by the phone directly:** the Forecast pin map loads MapLibre from cdnjs.cloudflare.com and map data
  from tiles.openfreemap.org (they see the phone's IP address). Workers Logs (`observability` in the wrangler configs) keep
  request URLs, including a forecast pin's position, for a few days.
- **To do before Strava is switched on (#1056):** the store answers (`docs/STORE_RELEASE.md`, "Strava").
- Any new data the app sends must update the privacy policy, this file, the store answers and the manifest together.
- **Short-lived rows (#1168):** live lift waits go an hour after they came, the one-time key of a ski day after 3 days, and the abuse
  codes about a day after they were made, each on the store's own alarm (`sweep` in `ResortLog`, `worker/stores.js`). The accounts
  store clears its codes at the next count or in the daily job.
- The terms carry Apple's required route-guidance notice (Developer Program License Agreement 3.3.3) and Apple's minimum
  licence terms (section 15a). `docs/APP_STORE_EULA.txt` is the same text for App Store Connect's custom licence box;
  `python3 tools/eula_text.py` rewrites it and `tests/legal.test.js` fails when it falls behind the terms.

## Legal points to keep true

- EU/UK: consent for map help (opt-in switch) and sharing (creating or joining a group, with the notice beside the buttons), withdrawal at any time, access/delete requests
  answered within 30 days, children under 16 only with a parent.
- US states that treat precise geolocation as sensitive (for example California, Colorado, Connecticut, Virginia,
  Oregon, Texas): we collect it only with the user's choice, for the stated purpose, never sell or share it for
  advertising. Revisit if any feature ever sends raw tracks to the server.
- Under 13: the map only, with a parent; the year-of-birth check (`ageOk` in `src/main.js`) keeps accounts, groups and
  anything sent to us closed (COPPA). The one exception is a family group (#534, above): a signed-in parent agrees to the
  notice, the consent is recorded and confirmed by email a day later ("email plus"), and the child's location goes to
  that parent only. Email plus is allowed only because nothing about the child is disclosed to anyone else: never send a
  child's data to other members, a report, an email or a third party without a stronger consent method first. Any change
  to what a child's phone sends needs a new `FAMILY_NOTICE_V`, the privacy policy's "Children" and terms section 1.
- Group member reports (`report` in `worker/room.js`, `takeReport` in `worker/index.js`): kept in the group's room, emailed to hello@ at
  once and let go of when the email went out; after 20 in a day from one group the rest go together at the next midnight UTC or when the
  group ends, and a failed email is tried again every hour. The phone is told "thank you" only when a report was sent or is kept. It holds both members' display names and
  member numbers, reason, note and group code; afterwards the room keeps only who reported whom (wiped with the room).
- Store age signals (Texas SB 2420, `src/agesignal.js`, `ios-beta/native.js`): read only where the store says the law
  requires it; only "ok" or "under" is kept on the phone, nothing is sent to the server.
