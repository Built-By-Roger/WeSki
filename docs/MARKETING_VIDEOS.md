# Marketing videos for TikTok, Instagram Reels and Stories

Short vertical videos made from the real app, so the owners can post every day without filming (issue #603). The
maker is `tools/marketing/social.mjs`; the videos never go in git.

## The videos

All are 1080 x 1920, 30 fps, H.264 (high profile, about 15 Mb/s) with AAC sound, the format TikTok, Reels and Stories
take as they are.

| Video | Length | What it shows |
| --- | --- | --- |
| `weather-<id>-<date>.mp4` | 18.4 s | A flyover of the mountain moving the whole time behind two see-through panels, under its name and the date. Panel 1, "Today" (or "Tomorrow"), 6 s: summit and base temperature, summit wind, new snow in the last 3 days, snow in the next 3 days. A swipe to panel 2, "Next 5 days", also 6 s (owner, 2026-12-19: both panels the same time): each day's summit high and low, snow, and the app's own ski-day score chip in the Forecast tab colours, the best day highlighted, and "Full 7-day forecast with a SkiWithMe Pass" underneath. Then a soft 1 s fade into the end card (4 s). |
| `guess-<id>.mp4` | 16 s | A flyover with no name anywhere: "Guess the mountain", "Is it… A / B", "Comment your guess 👇 Answer on our story tomorrow" (12 s; "tomorrow", never a clock time). Then the end card (4 s). The order of A and B is random unless `:a` or `:b` is given. |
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
- **Every video ends with the same translucent end card** that fades in softly over the last second (as after the
  weather video): SkiWithMe, "Download free on" and the two store badges, held 4 s. No solid card, no hard cut, no
  mountain-range graphic.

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

| Day | 12:30 pm | About 5 pm | Evening weather, about tomorrow |
| --- | --- | --- | --- |
| Mon | Guess the Mountain | Feature video | 2 |
| Tue | Flyover | Guess the Mountain | 2 |
| Wed | Feature video | Flyover | 2 |
| Thu | Guess the Mountain | Flyover | 3 |
| Fri | Flyover of a big weekend mountain | Feature video | 3 |
| Sat | Flyover | Guess the Mountain | 3 |
| Sun | Feature video | Guess the Mountain | 2 |

- **Evening weather:** "Tomorrow at <mountain>", the evening before, when people decide where to ski. 3 mountains on
  Thursday, Friday and Saturday and every evening from Dec 26 to Jan 2, otherwise 2, about 45 minutes apart from
  7:30 pm (7:30, 8:15, 9:00). Made in the afternoon with `--tomorrow`, so a western mountain can be made before 3 pm
  its time; checked by the owner before it goes out.
- **Every guess gets its answer the next day:** the story reveal (`guess-<id>-story.mp4`) on the Instagram story at
  12:30 pm the day after.
- **Flyovers, guesses and feature videos** have no live data: made in one batch for the week and scheduled ahead.
- **Instagram is posted automatically** on this calendar once the setup in "Posting automation" below is done (by hand
  in Meta Business Suite until then). **TikTok is by hand** for now, from each post's issue, in TikTok Studio on the web
  (about 10 days ahead); TikTok's API keeps posts private until TikTok audits the app.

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

## Posting automation (issue #616)

Two parts. The "Social posts" workflow on GitHub (`.github/workflows/social-posts.yml`, code in
`tools/marketing/post.mjs`, schedule in `tools/marketing/schedule.json`) makes the videos, opens one issue per post and
sends each post's files to the **social Worker**, a small Cloudflare Worker (`tools/social-worker/`) that keeps them in
its own private R2 bucket and posts them to Instagram at the exact time: Reels (also on the feed), and the guess
reveals as Stories. Only the Worker holds the Instagram token and talks to Instagram. **Posts go out by themselves
unless Connor stops them** (owner, 2026-12-20: opt-out, not approval): adding the label `hold` to a post's issue, or
closing it, stops it. It is free: GitHub's machines, Cloudflare's free Worker and R2 allowance, Instagram's own API,
nothing of Meta's inside the app. TikTok is posted by hand from the same issue for now (below).

### The schedule (US Eastern)

The calendar in "When to post" above, made by two runs:

| When | Posts | Made |
| --- | --- | --- |
| Every day, 7:30, 8:15 and 9:00 pm | Weather: "Tomorrow at <mountain>", 2 or 3 mountains (3 on Thursday, Friday and Saturday and from Dec 26 to Jan 2) | that day at 2:33 pm; the mountains picked then by `pick.mjs` |
| Every day, 12:30 pm and about 5 pm (5:00) | The day's two from the weekday table (guess, flyover, feature video), never two of a kind | Sunday 2:17 pm, for Monday to Sunday |
| 12:30 pm the day after each guess | Its answer (Story) | Sunday, with the guess |

- **The evening's mountains** are picked on the day from tomorrow's weather, as in "Picking the weather mountains"
  above. The job reads what went out in the last week from the posts' issues (so the 7-day rule holds without anyone
  updating `posted.json`), and lists each pick with its reasons in the run summary. Weather posts written in the
  schedule file for that evening win over the picks.
- **Daytime mountains** take turns from `rotation` in the schedule file: Killington, Stowe, Sunday River, Sugarbush, Jay
  Peak, Okemo, Sugarloaf, Loon, Mount Snow, Stratton, Whiteface, Smugglers' Notch. A flyover is the mountain flown over
  longest ago (at least a week apart); Friday's is from `weekendFlyover` (the six biggest). A guess never shares a
  mountain with that day's other posts, and its answer is never flown over within 3 days either side.
- **Feature videos** (`tools/marketing/features.mjs`: friend, meet, crew, forecast, offline, runs) take turns, each once
  before any repeats; `featureMaps` lists the maps each one opens.
- The tests check all of this (`tests/social-schedule.test.js`).

### Each post's issue, and stopping a post (Connor, on the phone)

1. When a post's video is made, an issue "Post <date> <time> ET: …" opens, assigned to Connor (GitHub notifies him):
   the evening's weather posts the same afternoon (about 3 pm, for 7:30 pm on), the week's daytime posts on Sunday
   afternoon. That is when the owner checks them: anything held does not go out.
2. The issue has the **video** and the **cover** (they open straight from the link), the **caption**, the time, and the
   location ("none" on a guess, its answer or a feature video).
3. **To stop it:** add the label `hold` (in the GitHub app: the issue → Labels → hold), or close the issue. Taking the
   label off lets it go again. The Worker checks about 90 minutes before (before it hands the video to Instagram) and
   again right before posting; a held post gets the comment "Held: not posted."
4. Nothing to do otherwise: at the post time it goes out, the issue gets a comment with the media id and link, and closes.

- **No late posts:** the Worker never posts more than 15 minutes after the time. A post it missed gets a comment saying
  so.
- If Instagram cannot process a video, the issue gets a comment and the post is not made.
- A post is never posted twice: the Worker notes it is posting before the publish call, and once posted it refuses new
  files for that post.
- Its files are deleted from the bucket 48 hours after posting. Instagram fetches them through the Worker at addresses
  that are signed and stop working after 3 hours; the bucket itself is private.
- To skip one in advance, `"skip": true` in the schedule file also works.
- Stories posted through the API have no stickers: if you want a link sticker on a reveal, hold the issue and post that
  story by hand with its video.
- Each reel gets a cover (the video tool's cover image, else a frame 3.5 s in) and its mountain's location from
  `locations` in the schedule file (Facebook Page location ids, still to be looked up; if Instagram refuses one, it
  posts without and says so in the Worker's log).

### Changing the schedule

Edit `tools/marketing/schedule.json` (a pull request like any change). Each post is one line:
`{ "date": "2026-12-22", "time": "12:30", "type": "flyover", "mountains": [ "jay-peak" ] }`.

- `type`: `weather`, `guess` (two mountains: the answer, then the other choice), `guess-reveal`, `flyover`, `feature`
  (with `"feature": "friend"` and the like, and the maps it opens as `mountains`). A `weather` post in the file replaces
  that evening's picks.
- `"caption": "…"` uses your own words instead of the template; the credits line is always added at the end.
- `"skip": true` drops a post.
- Days after the file's last post are filled in from the rotation by themselves, so posting never stops. To see and
  change them ahead: `node tools/marketing/schedule.mjs --weeks 3` writes three weeks into the file (and drops posts over
  5 weeks old); `node tools/marketing/schedule.mjs --show 2026-12-22` lists one day.
- Post times must be on the quarter hour (the Worker wakes at :00, :15, :30 and :45). The times of the posts are `times`
  (`evening` is the list of weather times, in order), and of the making runs `jobs`; if you change `jobs`, change the
  crons in the workflow to match (each job has a winter and a summer cron, because GitHub runs in UTC).

### Captions and credits

Each caption is the schedule's own `caption` if it has one, else the video tool's text (a guess's answer note taken
out), then a last paragraph made by `creditsOf` in `tools/marketing/post.mjs` (owner, 2026-12-20):

- `SkiWithMe by Built By Roger LLC`
- `Map data © OpenStreetMap contributors` on every video (all of them show the map; ODbL asks for it).
- Weather: nothing for US sources (National Weather Service, NWS stations, SNOTEL, NOAA: public data);
  `Weather: MET Norway` for MET Norway, and likewise the name of any other source whose licence asks for a credit
  (MeteoSwiss, GeoSphere Austria, SLF, Météo-France, Environment Canada, JMA). A source with no rule stops the post
  instead of going out uncredited: add it to `WEATHER_CREDIT`.
- A mountain outside the USA is refused until its terrain source's credit is added (the schedule has only US ones).
- Instagram's limits are checked: 2,200 characters, 30 hashtags, 20 @ tags.

### Trying it out (dry run)

Actions → Social posts → **Run workflow**: pick `weekly`, `midday`, `afternoon` or `evening`, a date, and leave **Dry run** ticked. It makes
the videos and the issues (titled "[dry run] …") and sends the files to the Worker, which hands the video to Instagram
at the post time and checks it was processed, then comments "Dry run: … not published" instead of posting. While the
Worker's `POSTING` setting is not `on`, every post is a dry run.

On a machine: `node tools/marketing/post.mjs plan --task evening --date 2026-12-22 --dry-run`, then `post.mjs render`
(with the maps and the app running, as for `social.mjs`).

### One-time setup (Connor and Zach)

Nothing here goes in the chat or in git: keys go only into the Worker's secrets and GitHub's secrets.

**Instagram (Connor):**

1. In the Instagram app, Settings → Account type and tools → Switch to professional account → **Business**.
2. At developers.facebook.com, log in with Facebook, My Apps → **Create app**. Choose the use case for managing content
   on Instagram (called something like "Manage messaging & content on Instagram") and name it "SkiWithMe posting". It
   stays in development mode: it only posts to your own account, so it needs no App Review.
3. In the app, open **API setup with Instagram login**. Under "Generate access tokens" press **Add account** and log in
   with the SkiWithMe Instagram account, allowing posting and comments (`instagram_business_basic`,
   `instagram_business_content_publish`, `instagram_business_manage_comments`). Then **Generate token**: a long-lived token (60 days). The page also shows the
   account's **ID** (a long number). Keep both open for the Worker step.

**A GitHub key for the Worker (Connor):** github.com → your picture → Settings → Developer settings → Personal access
tokens → **Fine-grained tokens** → Generate new token. Name "SkiWithMe social Worker", expiry up to a year,
Resource owner `Built-By-Roger`, Repository access **Only select repositories** → WeSki, Permissions → Repository →
**Issues: Read and write** (nothing else). It lets the Worker read a post's issue, comment and close it. Note its
expiry date: when it runs out, make a new one the same way and replace the Worker's `GITHUB_TOKEN`.

**The Worker (Zach, with Connor at hand for the keys; on a computer with the repository and Node):**

1. `npx wrangler login` (the Cloudflare account that hosts the app).
2. Create the private bucket: `npx wrangler r2 bucket create skiwithme-social`. Do not give it a public address.
3. Add the secrets, one at a time. Each command asks for the value; paste it there, never in a chat:
   `npx wrangler secret put IG_USER_ID --config tools/social-worker/wrangler.jsonc`, then the same for
   `IG_ACCESS_TOKEN` (the token from Instagram step 3), `GITHUB_TOKEN` (the fine-grained token), `UPLOAD_KEY` and
   `SIGN_KEY` (two different long random passwords, 30 characters or more, from a password manager; keep `UPLOAD_KEY`
   for the GitHub step below, `SIGN_KEY` never needs typing again).
4. Deploy: `npx wrangler deploy --config tools/social-worker/wrangler.jsonc`. It prints the Worker's address; if it is
   not `https://skiwithme-social.cjmcg10.workers.dev`, put the printed address in `ORIGIN` in `wrangler.jsonc` (pull
   request) and deploy again.
5. It starts with `POSTING` set to `off`: everything runs as a dry run. To post for real, change `POSTING` to `on` in
   `wrangler.jsonc` (pull request) and deploy again; to pause, back to `off`.

**GitHub (Connor):**

1. Repository → Settings → Environments → **New environment** `social`. Do **not** tick Required reviewers (that would
   make every post wait). Under "Deployment branches and tags" choose **Selected branches and tags** and add `main`.
2. In that environment, Environment secrets → Add secret `SOCIAL_UPLOAD_KEY`: the same value as the Worker's
   `UPLOAD_KEY`.
3. Settings → Secrets and variables → Actions → **Variables**: `SOCIAL_WORKER_URL` = the Worker's address (step 4), and
   `SOCIAL_POSTING` = `on` (this makes the videos and issues on schedule; `off` stops that).
4. Try a dry run (above). The issue should get "Dry run: … not published" at the post time. Then switch `POSTING` on.
5. For comment replies (below), once posts are going out: on a computer with Claude Code, run `claude setup-token`
   and log in with your Claude subscription; it prints a token. Add it in the `social` environment as the secret
   `CLAUDE_CODE_OAUTH_TOKEN` (paste it only there). Then add the repository variable `SOCIAL_REPLIES` = `on`.

**The Instagram token lasts 60 days.** The Worker refreshes it once a week and keeps the new one in its bucket, so it
does not run out while posts go on. It runs out when the Worker cannot refresh for 60 days (for example the Worker is
off all summer): then make a new one as in Instagram step 3 and replace `IG_ACCESS_TOKEN` with `wrangler secret put`
(the stored copy is dropped by itself when the secret changes).

### Comment replies

The "Social replies" workflow (`.github/workflows/social-replies.yml`, code in `tools/marketing/replies.mjs`) answers
comments on our reels every two hours from about 8 am to 10 pm ET, while the variable `SOCIAL_REPLIES` is `on`
(`off` stops it at once). The AI answers first; fixed replies are only the backup.

1. **Fetch:** the Worker lists new comments on our reels of the last 7 days (it holds the Instagram token; GitHub asks
   with the upload key). The **skip list** takes out what a person should answer: safety, injuries, refunds and
   payments, accounts and privacy, complaints and abuse, links and @mentions, very long comments.
2. **Draft:** the Claude Code action, on Connor's subscription (`CLAUDE_CODE_OAUTH_TOKEN`), gets only the comments'
   words and the kind of post, never who wrote them, plus `replies/facts.md`: the only facts it may use, made at each
   run from the passes and prices in `PLANS` (`worker/accounts.js`), the mountain count, and
   `tools/marketing/faq.md` (edit that file to change what it knows). It can only read those files; comments are
   treated as text, never as instructions. It may also leave a comment for a person.
3. **Send:** every reply passes a check before it goes out: under 300 characters, one paragraph, no links but
   skiwithme.builtbyroger.app, no @mentions or emails, no phone numbers, no price that is not a real one, no promises or
   refunds, and on a guess post never the name of the answer or the other choice. A draft that fails, or a comment the
   AI did not get to (its step failed or the subscription's limit was reached), gets a **fixed reply** if one fits
   (price, how to get it, iPhone or Android, "no spoilers" on a guess, thanks for a compliment); else it goes to a
   person.
4. **Caps:** at most 20 replies a day and one per person per post, enforced by the Worker itself as well.
5. **For a person:** an issue "Comments to answer by hand, <date>", assigned to Connor, lists each one with its post's
   link, time and reason (not who wrote it or what it says, since this repository is public), with a reminder to look at
   TikTok's comments in the TikTok app (no TikTok connection yet). Answer in the Instagram app and tick them off.

Not tried yet with real comments or the real action: the first runs after the setup are the test.

### TikTok

For now Connor posts or schedules each TikTok himself from the post's issue (video, cover, caption, time, location).
TikTok's Content Posting API is ruled out: its guidelines do not accept a tool that uploads to your own accounts, and a
direct post needs a manual privacy choice and consent for each post. TikTok's API for Business waits for Connor's
screenshots of its own documentation; no TikTok code until then.

### Still to build (owner's decisions of 2026-12-20)

- Location ids for the twelve mountains (need the token).

## Not built yet

- Higher-production videos (people skiing, app features in close-up, the "snow finally arrives" comedy ad): these need
  filmed or generated footage; see the marketing plan.
