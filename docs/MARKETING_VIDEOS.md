# Marketing videos for TikTok, Instagram Reels and Stories

Short vertical videos made from the real app, so the owners can post every day without filming (issue #603). The
maker is `tools/marketing/social.mjs`; the videos never go in git.

## The videos

All are 1080 x 1920, 30 fps, H.264 (high profile, about 15 Mb/s) with AAC sound, the format TikTok, Reels and Stories
take as they are.

| Video | Length | What it shows |
| --- | --- | --- |
| `weather-<id>.mp4` | 15 s | A slow 3D flyover past the mountain's face (12 s), its name, and a weather card: summit and base high and low (°F, °C small), wind and gusts, new snow in the last 24 hours, snow expected over the next 3 days. Then the end card (3 s). |
| `guess-<id>.mp4` | 15 s | The same kind of flyover with no name anywhere: "Guess the mountain", "Is it… A / B", "Comment your answer below. The reveal is on our story." Then the end card (3 s). The order of A and B is random. |
| `guess-<id>-story.mp4` | 8 s | The story reveal: "The answer" and the mountain's name over a flyover from the other side (5 s), then the end card (3 s). |
| `flyover-<id>.mp4` | 48 s | A slow 80° flight round the whole mountain (45 s): its name, then a card with summit, vertical, runs and lifts and the runs by rating (20 s), then a push-in with a small legend of the run colours. Then the end card (3 s). `--flyover <ids>`. |
| `feature-<id>.mp4` | 28 s | `tools/marketing/feature.mjs`: the real app on screen: the 3D map turning (8.5 s), the weather sheet with a scroll to the radar, the Forecast tab, the end card (3 s). Live weather, so it dates. No GPS position or friends: those would need made-up positions. |

The end card: the SkiWithMe icon and name, "Your mountain. Your crew.", "Free on the App Store and Google Play" with the
stores' official badges (`design/store/badges/`, unaltered), and a "Link in bio" button. Its small print credits
OpenStreetMap, names the trademarks and says SkiWithMe is not affiliated with the resorts shown.

`captions.txt` in the same folder has a caption to paste with each video, and the answer of each guess.

**What the weather card shows.** It comes from the app's own weather (`/api/weather` and `/api/history/<id>` of the live
site), fetched when the video is made. The day shown is today at the mountain, or tomorrow once it is 3 pm there (the
heading says "Today" or "Tomorrow" and the date). Temperatures are that day's high and low at the summit and the base
heights; wind is the day's strongest at the summit. New snow is the summit's last 24 recorded hours (measured where a
station has it); snow to come is the summit's next 72 forecast hours. No ski-day score for now (owner, 2026-12-19).

**Credits on screen** (as `public/legal/credits.html` and the licences ask): the weather sources of that mountain by name
(for example "US National Weather Service · MET Norway (CC BY 4.0) · USDA NRCS SNOTEL · NWS stations, adjusted to summit
and base heights"), and "Map © OpenStreetMap contributors · terrain USGS 3DEP". A mountain outside the USA gets its own
sources' credits (MeteoSwiss, GeoSphere Austria and so on); check one frame of a new country by eye.

**Nothing gives the guess away:** the app's whole screen is hidden (top bar with the name, buttons, tabs, the label layer
with run, lift and lodge names); only the 3D picture is left. The region is not shown either.

**Where things sit on screen:** the text stays out of the top 140 px and the bottom 340 px, which TikTok and Instagram
cover with their own bar, caption and buttons. Their like and comment buttons on the right can touch the right edge of
the weather card; keep the post's own caption short so it stays below the card.

## Making them

```sh
node tools/maps_r2.mjs pull stowe killington catamount     # the maps (read only; never push from here)
npx vite --port 5311 --strictPort                          # the app, in a second terminal (no group server needed)
PW_CHROMIUM=/opt/pw-browsers/chromium node tools/marketing/social.mjs \
  --weather stowe,killington,catamount --guess stowe:jay-peak --out marketing-videos
```

- `--weather <ids>`: one weather video per mountain (ids as in `public/data/index.json`).
- `--flyover <ids>`: one mountain flyover per mountain. Its numbers are the map as the app draws it: each named run that
  is not hidden counted once, at the rating of most of its length (so Killington shows 152 runs, where the app's mountain
  card, which counts hidden runs too, says 161).
- `--guess <real>:<other>[:a|:b]`: (`:a` or `:b` puts the answer first or second; random without it) a guess video and its story reveal; `<real>` is the mountain flown over and the answer.
  Leave out `:<other>` and a believable other answer is picked: a mountain of similar size nearby in the same country.
  Several: `--guess stowe:jay-peak,okemo`.
- `--out <folder>`: where the videos go (default `marketing-videos/`, which git ignores).
- `--music <file>`: the sound (default the owner's track `design/store/music.m4a`, faded out at the end); `--no-music`
  gives a silent track, for adding a trending sound in the TikTok or Instagram app instead.
- `--stills`: five pictures of each video (PNG, in `<out>/.frames/`) instead of the video, to check a layout in a minute.
- `SHOTS_ORIGIN` (default `http://localhost:5311`) and `SHOTS_LIVE` (where the weather comes from) as in the store tools.

Each video takes about 4 minutes on a cloud session (software 3D drawing).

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
- The camera: aimed at the middle of the mountain's runs and lifts, from the app's own opening direction (which faces the
  runs), far enough that every run fits between the title and the card at every point of a 26° arc, with a slow,
  steady glide and a slight push-in.
- Encoded with x264 `-preset slow -crf 15` (about 15 Mb/s): TikTok and Instagram compress again, and a clean source
  keeps their copy sharp.

## Not built yet

- Higher-production videos (people skiing, app features in close-up, the "snow finally arrives" comedy ad): these need
  filmed or generated footage; see the marketing plan.
- A ski-day score on the weather card (left out on purpose for now).
- Posting automatically to TikTok or Instagram (their posting APIs need an approved business app).
