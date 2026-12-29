# Marketing videos for TikTok, Instagram Reels and Stories

Short vertical videos made from the real app, so the owners can post every day without filming (issue #603). The
maker is `tools/marketing/social.mjs`; the videos never go in git.

## The videos

All are 1080 x 1920, 30 fps, H.264 (high profile, about 15 Mb/s) with AAC sound, the format TikTok, Reels and Stories
take as they are.

| Video | Length | What it shows |
| --- | --- | --- |
| `weather-<id>-<date>.mp4` | 18.4 s | A flyover of the mountain moving the whole time behind two see-through panels, under its name and the date. Panel 1, "Today" (or "Tomorrow"), 6 s: summit and base temperature, summit wind, new snow in the last 3 days, snow in the next 3 days. A swipe to panel 2, "Next 5 days", also 6 s (owner, 2026-12-19: both panels the same time): each day's summit high and low, snow, and the app's own ski-day score chip in the Forecast tab colours, the best day highlighted, and "Full 7-day forecast with a SkiWithMe Pass" underneath. Then a soft 1 s fade into the end card (4 s). |
| `guess-<id>.mp4` | 16 s | A flyover with no name anywhere: "Guess the mountain", "Is it… A / B", "Comment your guess 👇 Answer on our story" (12 s; never "tomorrow" or a clock time). Then the end card (4 s). The order of A and B is random unless `:a` or `:b` is given. |
| `guess-<id>-story.mp4` | 11 s | The story reveal: "The answer" and the mountain's name over a flyover from the other side, held 7 s, then the end card (4 s). |
| `flyover-<id>.mp4` | 10.5 s | Cut like the owner's Killington reference video: "Every run. Every lift. In 3D.", the name and the state at the top, a Runs / Lifts / Vertical card at the bottom, over a 6.5 s flight across the mountain (facing the mountain's front the way its lifts go up, looking down about 24°, the runs filling the space between the title and the card) that drifts evenly about 24° round the runs (so a mountain with two peaks, like Sugarbush, shows both and not the empty middle). Then the soft 1 s fade into the end card (4 s). `--flyover <ids>`. |
| `feature-<id>.mp4` | 28 s | `tools/marketing/feature.mjs`: the real app on screen: the 3D map turning (8.5 s), the weather sheet with a scroll to the radar, the Forecast tab, the older end card (3 s). On hold until its content is agreed. Live weather, so it dates. No GPS position or friends: those would need made-up positions. |
| `feature-<name>.mp4` | 13.5 to 20.2 s | `tools/marketing/features.mjs`, the six feature videos (supervisor's brief, 2026-12-20), each a 1.5 s hook, the feature used in the real app at Killington, then the soft fade into the end card (4 s), cut to its track from `design/promo/music/` on `claude/promo-videos`: `forecast` "Where should we ski this weekend?" (find-anything, 13.5 s), `runs` "Which run am I on?" (which-run-am-i-on, 15.5 s), `offline` "No signal on the mountain?" (works-without-signal, 16.4 s), `crew` "Lost your crew?" (find-your-friends, 17.6 s), `meet` "Meet up here" (meet-up-here, 20.2 s), `friend` "Get me to my friend" (the Flyover track, 14 s). |

## Standing rules (owner, 2026-12-19)

- **Every video ends on the 4 s end card:** the SkiWithMe icon, the name, "YOUR MOUNTAIN. YOUR CREW.", then "Download
  free on" and the stores' official badges. No web address. Guess posts and reveals add a small "Link in bio".
- **No source lines on screen**, in any video: the scenes show only the numbers.
- **Credits go at the end of every caption** in `captions.txt` (see below).

## Standing rules (owner, 2026-12-20)

- **The flyover camera** faces the mountain's front, the way its lifts go up (as on the Killington flyover), looking
  down about 24°. It is framed so the runs fill the space between the title and the stats card, and drifts evenly about
  24° round them over the flight, at a steady height with no jumps. The weather video keeps its own higher view. (`FLY_PITCH`, `FLY_NEAR` and
  `FLY_SWEEP` try other values.)
- **The flyover keeps moving behind the end card** (owner, 2026-12-24): the camera drifts to the video's last frame,
  as on the weather report, and never freezes when the end card fades in. Its cover is the middle of the whole video.
- **Every video ends with the same translucent end card** that fades in softly over the last second (as after the
  weather video): SkiWithMe, "Download free on" and the two store badges, held 4 s. No solid card, no hard cut, no
  mountain-range graphic.
- **Going into the end card the picture only darkens**, smoothly, to the end card's own see-through look and then holds;
  nothing flashes, goes solid or snaps back (owner, 2026-12-24).

- **One example of each kind first:** before a new series, one example of each kind (flyover, weather, guess with its
  story, each feature) goes to the owner labelled "EXAMPLE – <kind>", and their corrections are added here before the
  rest is made.
- **Captions** are in the brand's voice (SkiWithMe, by Built By Roger LLC), short and friendly, with a question or a
  call to comment where it fits, then the hashtags, then the credits last.
- **A weather caption leads with the day's snow** (owner, 2026-12-22): the day's snowfall as the app's 7-day view shows
  it (that day's `snowfall_sum`), then the summit's high, then the next 3 days ("over the next 3 days"), then the ski
  score with its word, for example "Tomorrow at Whistler Blackcomb: 9" of snow expected, 15°F up top and 21" over the
  next 3 days. Ski score 91, Epic ❄️". With no snow that day it says "dry" and leads with the temperature. The last 3
  days come only after the score.
- **Never say a mountain or a lift is open** on Dec 24 and 25 (and in general) unless the resort's own site says so.
  The tools never claim it; a caption written by hand must not either.
- **No live lift or run status** (controller, 2026-12-23): no video or caption shows or mentions whether a lift or run is
  open or closed, because that feature is not released.
- **No directions at Mammoth** (controller, 2026-12-23) until the controller says so: the friend and meet feature videos
  show directions, so they stay on Killington unless another map is cleared.
- **Every caption sells the whole app** (owner, 2026-12-21), not only the video's subject, so nobody thinks SkiWithMe is
  only a map: one added sentence naming its main uses (live tracking of you and your friends in 3D, ski stats, groups,
  directions, weather), plus the free / pass line. Weather: "Plan your day with the mountain weather and tomorrow's ski
  score, then track your runs, your ski stats and your friends live on the 3D map, all in SkiWithMe. The map, tracking,
  stats and weather are free; the full week's forecast, directions and creating a group come with a SkiWithMe Pass."
  Flyover: "Explore every run in 3D, then ski it with SkiWithMe: …". Guess: "Every mountain in 3D, plus live tracking of
  you, your crew and your ski stats, free in SkiWithMe." Feature videos keep their own sentence and pass note and add
  "Plus …, all in one app." with two or three other uses. Free and pass as in `docs/PAID_TIER.md`: free are the map,
  tracking, today's stats, joining a group, the weather sheet and today's and tomorrow's score; the pass brings
  directions, creating a group, all saved days and the full Forecast.
- **Credits only where a licence asks:** "Map data © OpenStreetMap contributors" on every video (they all show the
  map); outside the US the terrain's credit (for example "Terrain: IGN RGE ALTI (Licence Ouverte)"); the weather only for
  services whose licence asks for it ("Weather: MET Norway", MeteoSwiss, GeoSphere Austria, Météo-France, Environment
  and Climate Change Canada, WSL SLF, Japan Meteorological Agency). Nothing for the US National Weather Service,
  SNOTEL, NOAA or USGS (public domain). No other credit lines.
- **A guess never gives the answer away:** not in its caption, its cover, or its small print (with a mountain outside
  the US, the end card credits the terrain of both options). The answer is only in the story reveal.
- **Pass features say so:** an ad never suggests the free app does something it does not. The 7-day forecast, offline
  downloads and directions are pass features: their captions (and the screen, where a line fits) say "with a SkiWithMe
  Pass". Directions to a group's meeting point or to a friend are free for every member while the group's creator has
  a pass. Creating a group needs a pass; joining a friend's group is free.
- **Only what is released:** a feature merged but not yet in a published release (such as "Invite your crew", #607) is
  left out until a release includes it. Render from a checkout of the live release's tag when `main` is ahead of it
  (`SHOTS_ORIGIN` points the tools at that checkout's server).
- **Every word stays inside the safe zone** (owner, 2026-12-20; measured on the owner's iPhone, 2026-12-21): every
  word, card, badge and logo inside x 200..880, y 260..1500 of the 1080 x 1920 picture (100..440, 130..750 in the
  tools' 540 x 960 page), clear of TikTok's and Instagram's buttons, caption and progress bar, with the same margin left
  and right. On the owner's iPhone TikTok crops about 45 px off each side, its right-hand buttons start at about x 905,
  its search bar ends at about y 250 and the location tag starts at about y 1520. The picture itself still fills
  the frame. A title that would spill out gets smaller in the page until it fits (`fitTitles` in `social.mjs`), and the lines
  above titles and on the end card stay on one line.
  `--safe` draws the zone as a red dashed box on the picture (use it with `--stills`), and both tools warn
  ("outside the safe zone") about any word that leaves it while a video is made, checked every half second.
  `tests/smoke/marketing-safe.mjs` (in `npm run smoke`) lays out every kind of video with the longest names and
  largest numbers there are, and every mountain's name as a title, and fails when a box leaves the zone. Only a panel sliding between two weather pages
  crosses the edge, for about half a second, while it fades. Covers keep their own rule below.
- **Every video has a cover**, `<video>-cover.jpg` next to it (`flyover-jay-peak.mp4` → `flyover-jay-peak-cover.jpg`),
  1080 x 1920, every word inside the middle 1080 x 1440 so the profile grid's 3:4 crop keeps it whole. The frame is
  picked by a fixed rule: the middle of the flight, where the camera's arc is level and the mountain centred (feature
  videos: the frame named in their entry, the feature's own screen). A flyover cover shows the name and the Runs / Lifts
  / Vertical card; a weather cover "Tomorrow at" (or "Today at"), the name, the day and one headline number (snow on the
  way if 1 in or more, else new snow of the last 3 days if 1 in or more, else the day's ski score); a guess cover
  "Guess the mountain" and "A or B", no name or place; a feature cover its hook line. Story reveals have none.
- **Music:** the owner's Flyover track (`design/promo/music/flyover-80s.m4a` on the `claude/promo-videos` branch; not
  copied anywhere else in git), given with `--music`. Flyovers play it at -4 dB and fade it out over the last 1.4 s.
- **Weather videos are made on the day they are posted:** the forecast dates, so the date is in the file name.
- **Run counts** come from `trails` in `public/data/index.json`, the same number as the app's mountain card.

The end card: the logo pops in, then the name, the slogan, "Download free on" and, a moment later, the badges side by
side at the same height (`design/store/badges/`, unaltered; Google's clear space trimmed as in `add_store_badges.py`).
After every video the words fade out and the card fades in softly over 1 s over the blurred picture. `feature.mjs` still has the older 3 s card. Its small print names the trademarks and says SkiWithMe is
not affiliated with the resorts shown.

`captions.txt` in the same folder has a caption to paste with each video, and each video also gets its own
`<video>.txt` (`flyover-jay-peak.txt`). `social.mjs` and `features.mjs` can share one folder: each adds its videos and
keeps the others' (a video made again replaces its old caption). `captions.json` has the same for the posting tool, one
entry per video: `{file, kind, id, caption, cover, sources}`, where `sources` holds the weather's raw
source ids (`{"forecast": "nws", "fill": null, "measured": ["snotel"]}`; empty for the other kinds). Forecast ids:
`nws`, `met`, `meteoswiss`, `geosphere`; measured ids: `nws-obs`, `snotel`, `ghcn`, `swob`, `amedas`, `tawes`, `inca`,
`snowgrid`, `smn`, `imis`, `meteofrance`, `frost`.

**What the weather panels show.** They come from the app's own weather (`/api/weather`, `/api/history/<id>` and
`/api/resort-status/<id>` of the live site), fetched when the video is made. The day shown is today at the mountain, or
tomorrow once it is 3 pm there (the panel says "Today" or "Tomorrow"). Temperatures are that day's high and low at the
summit and the base heights; wind is the day's strongest at the summit. New snow is the summit's last 72 recorded hours
(measured where a station has it); snow to come is the summit's next 72 forecast hours. The five days' scores come from
the app's own engine (`loadForecast` and `bandOf` in `src/forecast/data.js`), so they match the Forecast tab. The app
itself shows more than today's and tomorrow's score only with a pass, hence the line under panel 2.

**Credits in the post's text, not on screen.** Each caption ends with the lines the licences ask for (rules above;
`captionCredits` in `social.mjs`). The end card's small print keeps "Map data © OpenStreetMap contributors", and outside
the US the terrain's credit (`screenCredit`). Check one frame of a new country by eye.

**Nothing gives the guess away:** the app's whole screen is hidden (top bar with the name, buttons, tabs, the label layer
with run, lift and lodge names); only the 3D picture is left. The region is not shown either.

**Where things sit on screen:** the text stays out of the top 140 px and the bottom 340 px, which TikTok and Instagram
cover with their own bar, caption and buttons. Their like and comment buttons on the right can touch the right edge of
the weather card; keep the post's own caption short so it stays below the card.

## When to post (owner, 2026-12-22)

The same video goes to TikTok and to an Instagram Reel, at New York times. More posts every day: two in the day, never
two of a kind, and the weather in the evening.

| Day | About 3 pm | About 5 pm | Evening weather, about tomorrow |
| --- | --- | --- | --- |
| Mon | Guess the Mountain | Feature video | 2 |
| Tue | Flyover | Guess the Mountain | 2 |
| Wed | Feature video | Flyover | 2 |
| Thu | Guess the Mountain | Flyover | 3 |
| Fri | Flyover of a big weekend mountain | Feature video | 3 |
| Sat | Flyover | Guess the Mountain | 3 |
| Sun | Feature video | Guess the Mountain | 2 |

- **The daily package holds that day's posts only** (owner, 2026-12-28): the day's two posts, the guess's story answer and
  that evening's weather videos. Never the next day's posts, and no weather that is out of date. It arrives about 2 pm,
  so the first post is at about 3 pm.
- **Evening weather:** "Tomorrow at <mountain>", the evening before, when people decide where to ski. 3 mountains on
  Thursday, Friday and Saturday and every evening from Dec 26 to Jan 2, otherwise 2, about 45 minutes apart from
  7:30 pm (7:30, 8:15, 9:00). Made in the afternoon with `--tomorrow`, so a western mountain can be made before 3 pm
  its time; checked by the owner before it goes out.
- **Every guess gets its answer at once:** the story reveal (`guess-<id>-story.mp4`) goes on the story at the same
  time as the guess post (owner, 2026-12-24).
- **Flyovers, guesses and feature videos** have no live data, so they can be made ahead, but the
  owner gets each one on its own day.
- **Scheduling is by hand for now** (free): Meta Business Suite for Instagram, TikTok Studio on the web for TikTok
  (about 10 days ahead). Posting to Instagram automatically is a later issue (it needs the video at a public address
  and a token refreshed every 60 days); TikTok's API keeps posts private until TikTok audits the app.

### Picking the weather mountains

`node tools/marketing/pick.mjs [--date YYYY-MM-DD] [--n 2|3] [--all] [--json]` scores the mountains for an evening
and prints each pick with its score and reasons. `--date` is the posting evening (default today, New York time) and
`--n` defaults to the calendar above.

- **The weather story**, from the app's own `/api/weather` and `/api/history` for tomorrow, read through `weatherCard`
  as the video shows it: snow on the way and new snow in the last 3 days, sun after a storm, deep cold, strong wind or
  rain.
- **What people know:** `data/marketing/audience.json`, the mountains with a tier (1 best known, 2 well known, 3
  known). Each entry has a `source`: published skier visits with a link where one can be cited, "hand-made" otherwise
  (all of them so far).
- **What commenters asked for:** `data/marketing/requests.json` (`{date, id, note}`), counted for 14 days.
- **What went out:** `data/marketing/posted.json` (`{date, kind, id, slot}`, for example `"slot": "19:30"`; a feature video
  adds `feature`, its name, with `id` the mountain on screen). Add each
  post when it goes out.
- **How posts did:** `data/marketing/results.json` (`{date, kind, id, views, …}`) from the owner's numbers: a mountain
  whose weather posts did better than average gets a small lift.
- **The rules:**
  - Only rating-checked mountains (`checked` in `public/data/index.json`).
  - Not the same mountain within 7 days, unless it has the biggest snow story of the evening.
  - Never two from one state or province on one evening.
  - The first is a Northeast favourite, the second the best snow anywhere, the third a random well-known mountain.
- **Map safety:** the controller clears every mountain a day ahead of its post, and keeps a do-not-use list,
  `data/marketing/do-not-use.json` (`{id, reason, date}`). The picker never picks a mountain on it.
- **The pool:** by default only the audience list and the requests, about 90 mountains, two requests to the app each.
  `--all` scores every rating-checked mountain, which is slow and loads the app's server: use it rarely.

## Making them

```sh
node tools/maps_r2.mjs pull stowe killington catamount     # the maps (read only; never push from here)
npx vite --port 5311 --strictPort                          # the app, in a second terminal (no group server needed)
PW_CHROMIUM=/opt/pw-browsers/chromium node tools/marketing/social.mjs \
  --weather stowe,killington,catamount --guess stowe:jay-peak --out marketing-videos
```

- `--weather <ids>`: one weather video per mountain (ids as in `public/data/index.json`).
- `--flyover <ids>`: one mountain flyover per mountain. Its run count matches the app's mountain card (`trails` in
  `index.json`): each named run counted once, hidden ones included (Sunday River 137, Sugarbush 132).
- `--guess <real>:<other>[:a|:b]`: (`:a` or `:b` puts the answer first or second; random without it) a guess video and its story reveal; `<real>` is the mountain flown over and the answer.
  Leave out `:<other>` and a believable other answer is picked: a mountain of similar size nearby in the same country.
  Several: `--guess stowe:jay-peak,okemo`.
- `--out <folder>`: where the videos go (default `marketing-videos/`, which git ignores).
- `--music <file>`: the sound (default the owner's track `design/store/music.m4a`, faded out at the end); `--no-music`
  gives a silent track, for adding a trending sound in the TikTok or Instagram app instead.
- `--stills`: five pictures of each video (PNG, in `<out>/.frames/`) instead of the video, to check a layout in a minute.
- `--tomorrow`: the weather card shows tomorrow whatever the time at the mountain (otherwise from 3 pm there), so
  a western mountain can be made in the Eastern afternoon.
- `--safe`: draws the safe zone on the picture (standing rules above); for checking stills, not for posting.
- `SHOTS_ORIGIN` (default `http://localhost:5311`) and `SHOTS_LIVE` (where the weather comes from) as in the store tools.

Each video takes about 4 minutes on a cloud session (software 3D drawing).

**The feature videos:** `PW_CHROMIUM=/opt/pw-browsers/chromium node tools/marketing/features.mjs <names> --music <track>
[--out folder] [--stills] [--safe]`, the names as in the table; the tracks come with `git show
origin/claude/promo-videos:design/promo/music/<track>.m4a > <file>` (never committed elsewhere). Captions with the
credits are added to `<out>/captions.txt` and `captions.json`, next to any made by `social.mjs`. What to know:

- The app runs locally with every `/api` call refused except the weather ones (from the live site), so it shows what a
  pass holder sees (the 7-day forecast, directions). The one test-only wording in the More tab is swapped for the
  released app's.
- `crew`, `meet` and `friend` show simulated friends (owner, 2026-12-20): Jake, Emma and Sam, first names only, the app's
  own characters and colours. `tools/marketing/crew.mjs` stands in for the group's connection inside the page and runs
  the group server's own logic (`worker/room.js`), so every screen is the app's real one; nothing reaches the preview or
  live group servers. The friends ride real lifts and ski real runs at lift (5 to 6 m/s) and ski (6 to 10 m/s) speeds and
  send a position every 4 seconds, as a phone does; the viewer ("Alex") stands at the Peak Lodge with sharing on. Nothing
  unreleased (no "Invite your crew") is on screen.
- Every tap is a real touch on the app, shown with a white ring.

**Every day, without a computer:** the "Marketing videos" GitHub workflow makes the weather videos for the mountains in
`tools/marketing/daily.json` every morning (10:17 UTC, early morning in North America, so the card shows that day) and
keeps them as a download for 7 days: Actions → Marketing videos → the latest run → Artifacts → `SkiWithMe-marketing-videos`.
"Run workflow" makes them at once, and can take other mountains or a guess pair. It deploys nothing and uses only the
read-only map token.

**The store video re-cut:** `tools/store/video_social.mjs design/store/music.m4a <folder>` after `video.mjs` and
`video_compose.mjs`: the store video's scenes with this end card, in 9:16 (1080 x 1920, the sides filled with the picture
blurred) and 16:9. Not for the App Store itself: Apple allows no other platform (Google Play) in an app preview, so the
store keeps `app-preview.mp4` and its own logo card. The store video used to flash the app's motion lock ("Eyes on the
slope") under its logo in the last frames; `video_compose.mjs` now holds one frame earlier.

## How it stays smooth and sharp

The app does several things on purpose for phones that spoil a recording; the tool turns them off for the recording
only (no app change). Found while making the first samples (2026-12-19):

- The page runs on a fake clock: for every frame the camera is put in place, the clock moves on exactly 1/30 s and the
  picture is taken, so the machine's speed does not matter.
- The app draws only every 48 ms when nobody touches the map (battery), which can leave a video frame showing the
  camera's previous place. The tool counts each frame as a touch, so every frame is drawn.
- On every drawing the app pulls the orbit target a fifth of the way towards the ground. A frame that happened to get
  three drawings instead of two then sat lower than its neighbours: a jolt every eighth frame. The tool puts the target
  on the ground, where the pull does nothing.
  (`tools/store/video.mjs` moves its camera the same way; worth checking its frames for the same jolt.)
- The app softens the 3D picture while the camera moves and lowers its quality step when frames are slow. The tool
  keeps the best quality step and full sharpness throughout.
- The haze starts 7 km out in the app; the tool moves it beyond the mountain, so the whole face is crisp.
- The camera, for guess posts: aimed at the middle of the mountain's runs and lifts, from the app's own opening
  direction (which faces the runs), far enough that every run fits between the title and the card at every point of a
  26° arc, with a slow, steady glide and a slight push-in.
- The camera, for flyovers and the weather background: it finds the mountain's long axis from where its runs and lifts
  are (a principal-axis fit). It looks at a point that glides along that axis at one fixed height (the runs' middle
  height), never following the ground, and swings round it on a smooth arc from one end of the mountain to the other,
  looking down at 40° to 36°. The app keeps its orbit target on the ground, so the tool puts that target where the line of
  sight meets the ground: the view is exactly the smooth one and nothing bumps (owner, 2026-12-19: it was too flat and
  bumpy when the target followed the terrain).
- Encoded with x264 `-preset slow -crf 15` (about 15 Mb/s): TikTok and Instagram compress again, and a clean source
  keeps their copy sharp.

## Not built yet

- Higher-production videos (people skiing, app features in close-up, the "snow finally arrives" comedy ad): these need
  filmed or generated footage; see the marketing plan.
- Posting automatically to TikTok or Instagram (their posting APIs need an approved business app).
