# Promo videos and pictures: the plan

The owner asked (2026-12-12) for a steady stream of social-media promotion: TikTok, Instagram Reels and Stories, posts,
and store use. Original ideas, made to look professionally produced (not AI-made), in five areas: mountain flyovers,
feature spotlights, the whole app, the launch ("now on the App Store and Google Play") and the offer ("first 100
sign-ups get a free week pass"). Every video ends on the SkiWithMe card with the App Store and Google Play badges. No
website address any more. Work goes on until the owner says stop: an hourly scheduled check-in in the owner's session
picks the work up again after a usage limit. Work happens on branch `claude/promo-videos` (no pull request, nothing
here deploys) in the worktree `/home/user/wt-promo`.

**Before posting the offer videos:** the app has no "first 100 sign-ups get a week pass" offer yet (today: one free
day per account, `PLANS` in `worker/accounts.js`). It has to be live before those videos go out.

## House style (what keeps it looking made by a studio)

- 1080 x 1920, 30 fps, H.264, AAC 48 kHz, loudness -14 LUFS (what TikTok and Instagram expect). Feed posts 1080 x 1350.
- Only the owner's own music (`design/promo/music/`: `store-30s.m4a`, 124.75 beats a minute, a bar is 1.924 s, the drop
  at 11.62 s; `flyover-9s.m4a`; six feature tracks of 12 to 20 s). Cut on bar lines. Longer videos join tracks with
  equal-power cross-fades on a bar (see `sound/stitch.py` in the earlier work) or loop the store track's body.
- Real footage from the app's own 3D map, never stock or generated pictures. Smooth eased camera moves, no shake.
- One font family: Bowlby One for headlines, Montserrat for small lines; teal #3ee6c4 for the words that matter.
  Titles enter fast and leave clean; nothing stays on screen shorter than it takes to read twice.
- The first second must hook (motion and a short line); the badges end every video.

## Tools (`tools/store/promo/`)

- `fly.mjs <id> --shot orbit|push|reveal|arc|rise|drift --light day|golden|dusk [--no-text]` renders a flyover from the
  app (frames). Picks a view direction that fills the tall frame.
- `card.mjs` the end card (badges) and title cards. `text.mjs` moving titles on a see-through layer.
- `phone.mjs` a real app screen (design/promo/screens) on a phone, on a see-through layer. `poster.mjs` still
  pictures (post, story, square). `reel.py` a 30 s regional reel from a list of mountains.
- `compose.py` joins a flyover and the end card with music. `montage.py recipe.json` builds longer edits: clips, titles,
  music. `recut.py` swaps the old "coming soon / website" ending of the owner's earlier videos for the store card.
- Maps for the flyovers: `node tools/maps_r2.mjs pull <ids>` (read only; never push).

## Concepts (tick when sent to the owner)

### A. Mountain flyovers
- [x] A1 "X in 3D" singles, every shot and light in turn (Jackson Hole, Zermatt, Whistler, Vail, Telluride, Big Sky,
  Palisades, Mammoth, Stowe, Killington, Jay Peak; then more mountains each round)
- [x] A2 "Guess the mountain": 5 s flyover with no name, "Comment your guess", then the name lands (engagement)
- [x] A3 Regional reels, 30-45 s: New England, Colorado, Utah, Tahoe and California, the Alps, Japan
- [ ] A4 "Golden hour" calm reel: three mountains at dusk, slow moves, no text until the end
- [x] A5 Head to head: two mountains, their numbers side by side ("Which one are you skiing?")
- [x] A6 Records from our data: most runs, most vertical, most lifts among the 211 mountains
- [x] A7 Long tour 60-90 s: "A tour of the Rockies in 3D"

### B. Feature spotlights (phone screens over flyovers, short hooks)
- [x] B1 "Stop texting 'where are you?'": friends live on the map
- [x] B2 "Meet here": drop a pin, everyone gets directions
- [x] B3 "Never end up on a black by accident": directions at your level
- [x] B4 "Which run am I on?"
- [ ] B5 "No signal at the top? Still works": offline maps
- [x] B6 SOS: patrol number and your exact spot, free for everyone
- [x] B7 Ski score forecast: "Know the best day before you go"
- [x] B8 Future radar
- [x] B9 Your ski day: speed, vertical, runs
- [ ] B10 Live lift waits
- [ ] B11 "Lifts that fit the whole crew"

### C. The whole app
- [x] C1 "Everything SkiWithMe does in 30 seconds"
- [x] C2 "A day on the mountain" story, 60 s: morning forecast, meet the crew, ski, find a friend, après stats
- [x] C3 Long walkthrough 75-90 s for YouTube Shorts and Reels

### D. Launch
- [x] D1 "We're live": fast cut of mountains, "Now on the App Store and Google Play"
- [x] D2 "211 mountains on day one" counter
- [x] D3 "3, 2, 1": countdown to the badges
- [x] D4 Owner-voice text story: "We built the app we wanted on the mountain" (no claims we cannot back)
- [x] D5 Re-cuts of the owner's 16 earlier videos with the store ending (done 2026-12-12)

### E. Offer (only once it is live in the app)
- [x] E1 "First 100 sign-ups get a free week pass" stamp over flyovers, 10-15 s
- [x] E2 "100 spots" counter version
- [x] E3 "Tag who you're taking": crew angle
- [x] E4 Story frame (static) and feed post

### F. Pictures
- [x] F1 Launch post and story (1080 x 1350, 1080 x 1920)
- [x] F2 Offer post and story
- [x] F3 Carousel "5 things SkiWithMe does" (1080 x 1350, 6 slides)
- [x] F4 Mountain posters: a 3D still of each mountain with its numbers (a series)
- [x] F5 Highlight covers for Instagram

## Log

- 2026-12-12: tools built; 16 re-cuts of the owner's videos with the store ending; 11 flyovers (Jackson Hole, Zermatt,
  Whistler, Vail, Telluride, Big Sky, Palisades, Mammoth, Stowe, Killington, Jay Peak); features B1, B2, B7, B9; launch D1;
  offer E1 and offer post/story; launch post/story; 7-slide carousel; reels New England, the Alps, Colorado (A3 still
  needs Utah, Tahoe and California, Canada: clips queued in clipsF/clipsG). Raw clips: scratchpad promo/clip (lost
  with the container; fly.mjs remakes them). `reel.py` builds a regional reel from a list of ids.
- 2026-12-12 (later): reels Utah, Tahoe & Mammoth, Canada (A3 done); C1 whole-app video; D2 "211 mountains in 3D" (15 s);
  A2 "Guess the mountain" for Jackson Hole, Whistler, Zermatt, Telluride (`guess.py`; run counts only for mountains
  checked against the resort's list, otherwise summit height). `montage.py` now rounds each clip to whole frames before
  cross-fading (a cut once ended the video early). Note for the owner: Whistler's map (from OpenStreetMap, not yet
  checked) carries an offensive run name; never show its run names in promos.
- 2026-12-12 (later): D3 "3, 2, 1" (12 s); F4 ten mountain posters; A6 "Records from 211 mountains" (25 s, figures from
  resort.json, run counts only for checked mountains, every record labelled "on our maps").
- 2026-12-12 (later): E2 "only 100 free week passes" (16 s); F5 eight highlight covers (`covers.mjs`); C3 "the full tour"
  (80 s, the owner's tracks joined: `montage.py` now takes a list of music pieces); A5 head to head (`vs.py`): Stowe vs
  Killington, Park City vs Deer Valley, Vail vs Whistler, Zermatt vs St. Anton (same units for both halves; runs only when
  both are checked).
- 2026-12-12 (later): D4 owner-voice story (42 s, new `line` title style, `dim` clip option); A7 "A tour of the Rockies in
  3D" (74 s, 12 mountains, four of the owner's tracks joined). Next: A4 golden-hour reel, C2 day story, B3-B6, B8, B10,
  B11 (need new screen captures with `tools/store/shots.mjs`), more Guess and Head to head episodes, an Alps tour.
- 2026-12-12 (later): new promo screens from the real app (`shots.mjs iphone sos,run,radar,prefs --raw`: promo-only
  scenes, never in the store sets), saved to `design/promo/screens/`; `feature.py` makes a feature video from a track,
  a hook and screens: B6 SOS, B4 which run, B8 radar, B3 "Only want blues?" (the hook avoids "never ends up on a black":
  the app warns when harder terrain cannot be avoided).
- 2026-12-12 (later): C2 "A day at Stowe" (66 s, every screen from the one simulated Stowe day, light from morning to
  dusk); E3 "Tag the friend who always gets lost" (16 s, offer). Left: A4 (needs a calm track: the owner's are upbeat),
  B5 offline, B10 lift waits (empty until skiers send reports: do not show made-up waits), B11 lifts that fit the crew
  (needs a Group-tab screen with a group). Round 2 ideas: more Guess the mountain and Head to head episodes, an Alps
  tour and a New England tour (A7 style), "POV: you lost your crew" skit-style text video, a before/after (paper trail
  map vs 3D), weekly "mountain of the week" posters.
- 2026-12-12 (later): `tour.py` makes any 12-stop tour from a small recipe (stops, names, kicker, finale): Alps tour
  (Zermatt to Alta Badia) and Northeast tour (Stowe to Whiteface), 74 s each; "POV: you stopped to fix your boot" skit
  (20 s). Then the West Coast tour (Mt. Baker to June) and Canada tour (Whistler to Le Massif), and four more Guess the mountain
  episodes (Big Sky, Mammoth, Killington, Vail). Then "A tour of powder country" (Utah and Idaho, 74 s);
  Head to head Snowbird vs Alta, Breckenridge vs Keystone, Courchevel–Méribel vs Val Thorens, Mammoth vs Palisades
  (`vs.py --short <id> <name>` keeps a long name on one line); carousel "Lost your crew? Here's the fix." (6 slides).
  Then POV "meet you at the lodge" (Stowe has three) and four "Mountain of the week" posts (Jackson Hole, Zermatt,
  Whistler, Stowe; run counts only where checked). Next: Japan and Europe-wide flyover reels, a weekly "conditions
  Friday" forecast post, more POV skits.
- 2026-12-12 (later): `pov.py` makes a POV skit from two lines, three clips and two screens: "halfway down, totally
  lost" (Stowe, which run) and "the group chat at 3:59 pm" (crew map, meeting point).
- 2026-12-12 (later): "Around the world in 3D" (74 s, Japan, North America, the Alps; `tour.py` takes a `punch` line).
- 2026-12-12 (later): 30 s regional reels "Lake Tahoe in 3D" and "The French Alps in 3D" (`reel.py --names` for short
  names; give `--clips` a folder of exact links, since an id such as `alta` also matches `alta-badia`).
- 2026-12-12 (later): 30 s regional reels Colorado, Pacific Northwest, Austria, Quebec, the Midwest, Pennsylvania to the
  Carolinas (`reel.py` now skips clips too short for their slot: one had shifted every cut by 1.4 s). Then Utah and
  Vermont reels and the carousel "Plan the perfect ski day" (forecast, weather, radar, stats). Next: a 15 s teaser per
  region for Stories, more Guess and Head to head episodes.
- 2026-12-12 (evening): four more Guess the mountain episodes (Aspen Snowmass, Revelstoke, Niseko United, Jay Peak).
  Revelstoke's and Jay Peak's vertical from our map differ from the resorts' own figures: told the owner.
- 2026-12-12 (night): 15 s Story teasers for the ten regions (`reel.py --teaser`: the title shot, then four mountains
  on the drop, then the store card). Next: more Head to head episodes, POV skits and carousels.
- 2026-12-12 (night, later): six more Head to head episodes (Jackson Hole vs Big Sky, Sugarloaf vs Sunday River, Aspen vs
  Telluride, Steamboat vs Winter Park, Okemo vs Mount Snow, Loon vs Cannon; 12 s drifts). Use `--short` for names over
  about 13 letters. Next: POV skits and carousels.
- 2026-12-12 (late): four POV skits (the only beginner, 6 am and no mountain picked, "just one more run", the ski patrol
  number), all over Stowe flyovers since every app screen is Stowe. Kicker titles over about 20 letters wrap: keep them
  short. Next: carousels (stats, safety), more Guess episodes.
- 2026-12-12 (late, 2): Guess the mountain: Breckenridge, Sugarloaf, Stowe, Park City. Val Thorens (drift shows mostly
  empty slope) and Palisades Tahoe (golden light, tan ground) were left out. Next: carousels (stats, safety).
- 2026-12-12 (afternoon): carousels "Ski safer this season" and "One app instead of five" (7 slides each; script
  `car4.sh` in the scratch folder). Next: more Story teasers per feature, a whole-app long video refresh.
- 2026-12-12 (afternoon, 2): eight still Stories, one per feature, with both badges (`story.sh` in the scratch folder).
  Next: European Head to head pairs (Tignes vs Les Arcs, Saalbach vs SkiWelt), Story teasers per feature.
- 2026-12-12 (afternoon, 3): European Head to head: Tignes vs La Plagne, Les Arcs vs Alpe d'Huez, Kitzbühel vs SkiWelt
  (day light; golden light shows Alpine ground tan). Next: Story teasers per feature (15 s).
- 2026-12-12 (afternoon, 4): six 15 s feature Stories (`feat15.py`: a hook line over a flyover, the screen on the drop,
  the store card): 3D map, friends, meeting point, forecast, radar, day stats. Next: a refreshed long whole-app video.
- 2026-12-12 (evening): "Everything SkiWithMe does" (63 s, `everything.py`): eleven numbered features over a blurred
  flyover on four of the owner's tracks, then the store drop and card. Next: more regional tours, more Guess episodes.
