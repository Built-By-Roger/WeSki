# Launch videos (December 2026)

ChatGPT is the creative director; Claude records the real app and cuts the videos; the owner approves and posts.

- `brief-for-chatgpt.md`: the brief given to ChatGPT (shot menu, rules, music, formats).
- `chatgpt-round1.md`: ChatGPT's first reply. It worked from the launch fact sheet, not the brief, so it uses no shot
  codes and no named music. Read it with the corrections below.
- Round 2 (ChatGPT's shot lists in the brief's template) will be added as `chatgpt-round2.md`.

## Corrections to round 1 (these win over it)

- Lift waits: do not show them (0:58 of the 80 s film, shot D06). They are empty until skiers report.
- Music: only the owner's tracks in `design/promo/music/`. The 80 s film uses `flyover-80s`; the cut points follow
  that track, not round 1's guessed timing.
- Small text font is Montserrat, not Inter.
- 30 fps is fine where 60 fps is not possible; 1080p is the top size (no 4K landscape needed unless easy).
- Supporting lines such as "Pass required" must match the app: joining a group, meeting points, today's stats, SOS,
  weather and the 3D map are free; directions to a meeting point or friend are free for members while the group's
  creator has a pass.
- The safety line ("SkiWithMe is a guide. Always follow the resort's signs, closures and ski patrol.") also goes on
  the meeting-point videos (02, 08 and the film), not only directions.
- Invitation codes on screen are made-up demo codes. Demo friends are never presented as real users.
- The App Store and Google Play preview videos (only app footage, no prices, no people) are still to be planned.

## Round 2 (15 December 2026): the shot lists to build from

`chatgpt-round2.md` replaces round 1 for everything it covers. Corrections to it (these win):

- `CREW.meet`: only the filmed phone's (Alex's) route draws; the friends' dots ski to the pin. Titles such as "routes
  converge" mean that. Never draw friends' routes.
- V03 `COUNTER`: "Over 1,300 mountains", not "1,343" (the live list is 1,331 today).
- V03 needs Niseko and Jackson Hole maps: check both look good; if not, swap for Zermatt or another checked mountain
  and say so.
- V09 and V10 (store previews): held. Apple and Google want footage of the installed app. Decide with the owner
  (screen recordings on the owner's phones following the shot list, or our capture of the same code) before making
  them.
- Order: V02, V08 and V08S, V03, V04, V05, V06, V07, V01S, then V01 (internal).

## Work log (Claude, recording and cutting)

- 2026-12-15: capability check sent to the overseer. Main merged in (the branch only had 211 mountains). The store
  recorders (`tools/store/video.mjs`, `shots.mjs`) now answer the app's year-of-birth question before groups.
- New tools in `tools/store/promo/`: `crewlib.mjs` (the demo crew at any mountain; friends move along the app's own
  routes over real runs and lifts) and `crewcam.mjs` (the real app filmed frame by frame: `appear`, `meet`, `lift`,
  `globe`, `globe --fill`); `launch.py` cuts the launch videos on the music's bars; `montage.py` takes `PROMO_CRF`.
- How the app shapes the crew shots: Alex (the filmed phone) always stands still, because the app covers its screen
  while its owner skis fast ("Eyes on the snow"), and the videos never show a phone used while skiing. A meeting
  point draws only your own route on your phone: the friends are shown skiing to it, not with their routes drawn.
  Friends' movement in `meet` is sped up 6.5 times (their positions are simulated; the app shows them as they come).
- 02 Where Are You? (15 s, store-30s, Stowe) and 03 Explore the Mountain (15 s, store-30s; Zermatt, Stowe, the globe)
  cut: `design/promo/launch/`. Not tried on a real phone.
- 2026-12-15 (later): round 2 cut: V02 (v02), V03, V04, V05, V06, V07, V08, V08S, V01S, V01. Files under 15 MB are
  in `design/promo/launch/`; V03 (21 MB), V08 (26 MB), V01S (37 MB) and V01 (47 MB) stay out of git, in
  `design/store/.promo-launch/out/` of the session that made them (rebuild: record with `crewcam.mjs` and `fly.mjs`, then
  `launch.py <video>`). Every cut gets a second loudness pass to -14 LUFS (`launch.py level <files>`).
- More `crewcam.mjs` shots: `group`, `friend`, `crewscreen`, `orbit`, `follow`, `level` (Route preferences, then
  Directions at a blue limit; `--warn` for the spot with no route within blue), `day` (the live Stats tab while a demo
  day is tracked, then its replay from History), `look` (Customize rider, Costumes), `screen` (any screen:
  `--do`, `--taps`, `--scroll`, `--hscroll`, `--watch` for the Forecast list). Spots per mountain in `SPOTS`: Stowe,
  Park City, Killington, Jay Peak.
- Never filmed: the saved day's page in History (it lists lift lines, a wait figure). Wording changed to match the
  app: "Replay past days with a pass." (today's day and its replay are free), "Find the best window." (four days out
  the forecast gives time blocks, not three hours). The Group screen's title shows the group code: always a made-up
  code from the local test server. Forecast, weather and radar are the live data of 15 December 2026: recheck before
  posting.
- The music: store-30s cut on its bar grid from the drop (11.62 s); find-your-friends measured at about 2.25 s a bar
  with its drop at 10.0 s; flyover-80s has no steady beat to measure, so V01 and V01S follow the list's times
  (V01S fits the track to 60 s with its own ending, `fitmusic.py`). Not tried on a real phone.
- 2026-12-15 (night): recuts stopped on the owner's word (the style looked AI-made). Lifts "running backwards": the
  app is right (`tools/store/promo/liftcheck.mjs`: carriers climb from the bottom station at Stowe, Jay Peak and 38 of
  42 Park City lifts; the other four are flat or sag in the sample); the close lift shot's camera moved about 18 times
  faster than the chairs, so they slid downhill on screen. Fixed: it now moves at half the chairs' speed. Speeded-up
  shots also move a rider's own chair faster than its neighbours: keep riders on lifts at real speed in ads.
- Clean ad capture: `crewcam.mjs ... --clean` (no group code anywhere, no status pills, toasts, elevation chip, or
  Block / Remove / Report on a friend's card), `--bare` (also no map buttons, info bar, tab bar), `--fps 60`.
- `phone3d.mjs`: a modelled 3D phone (titanium body, glass with reflections and a moving sheen, camera island, side
  buttons, soft shadow) playing an app recording on its screen, turning slowly over a blurred flyover. Test clip:
  `design/promo/launch/tests/SWM_TEST_Phone3D_6s_9x16_60fps_v01.mp4` (Jay Peak meeting point, clean, 60 fps).
- 2026-12-16: start over (cinematic, two campaigns, `campaigns.md`). New: `chat.mjs` (a neutral group-chat screen,
  messages in, a reply typed and deleted), `crewcam.mjs pairs` (two pairs on neighbouring runs to a lift, real speed;
  `--cam drift` low beside them then rising, `--cam watch` the app on the phone with a tap on Maya), `--light
  morning|golden`, Ben as a fifth demo friend, `phone3d.mjs` with the body's corners following the screen's (an
  extruded rounded rectangle; the rounded box had squashed them), even bezel, screen pieces one after another and a
  closing move-in, `card.mjs --badge-h --guide`, `text.mjs --style quiet`, `montage.py` soft-focus edges.

