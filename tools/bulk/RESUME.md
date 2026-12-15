# Resume note (single coordinator session, from 2026-12-14)

Owner's way of working (updated 2026-12-14 evening): this session is the CONTROLLER. It plans, then hands each task to its own fresh worker session (create_session, model chosen to fit the task, own claude/... branch, standalone prompt, no usage cap: owner 2026-12-14), which works to completion and reports once at the end. The controller stays quiet in between (every turn re-reads this long chat). Keep this note current.
Order: 1 preview keeps features, 2 squares off the preview, 3 rating/fix branches into main, 4 Alta+Snowbird,
5 names by language, 6 Park City, 7 gate holds, 8 ratings. Drift check: tools/bulk/drift.py (this branch).

## State (2026-12-14, evening)
- Merged: #463 test site keeps features (first Deploy with it passed), #464 names, #465 NA ratings + Park City,
  #466 fourteen held mountains, #467 Alta – Snowbird.
- Live R2 pushes: 23 NA maps + park-city, 14 fixed mountains, alta-snowbird (twice: with its last runs),
  arapahoe-basin (rebuilt: hike-backs).
- Also merged: #470 maps out of git (only Jay Peak stays), #473 Alta last runs, #474 Forecast list one row per line,
  #476 no install card in the apps, #471 Arapahoe Basin (after a re-run of a flaky route-speed timing test).
- Merged later: #478 costumes + Customize round, #480 slope tilt, #482 store text 1,300+ and iPhone version 1.2.0.
- Ratings applied to 166 maps (#484, tools/bulk/ratings-apply-2026-12-14.md): pushed live; held whistler-blackcomb
  (named expert lines would be hidden) and banff-sunshine-village (Delirium Dive needs a walk link).
- Owner + Zach approve everything (2026-12-14): merge tested work in ONE combined merge, push checked maps live,
  then the owner publishes v1.2.0 themselves.
- Costumes: no batch 3 planned; both briefs are in docs/costumes/. Offer one only if the owner asks.
- Lesson: push a map to R2 only after (or with) the PR that updates its test fixture, or main goes red.

## Next
- v1.2.0 ready on main; the OWNER publishes it (not us).
- Ratings batches on branch claude/ratings-r1 (not merged yet; maps already live): 402 checked. Method and queue in
  tools/bulk/ratings-R1.md there. USAGE: owner asked to stop burning the limit: fresh short session, one reader
  agent per batch of 4, one shell call per batch, at most 2 batches per 5-hour window. Merge claude/ratings-r1
  (index + official files) into main after a few batches.
- Held: whistler-blackcomb, banff-sunshine-village, wolf-creek (see the notes).
- Item 7: Gulmarg (claude/fix-gulmarg; needs hand links, skimap 1117), Shahdag, Nassfeld/Bad Kleinkirchheim/Planai.
- Item 8: lookout-pass ratings (skimap 482, map 37853), then Serfaus-Fiss-Ladis, Serre-Chevalier, Les Sybelles,
  Le Grand Massif, Sierra Nevada; then the quality list.

## Apple Watch: waiting on the owner (2026-12-15)
Owner will say when to start. Plan: PR #313 (docs/WATCH_PLAN.md). Account-holder steps first (Apple Developer, individual
membership, so only the owner can): 1. App IDs app.builtbyroger.skiwithme.watchkitapp and ...watchkitapp.widget;
2. app group group.app.builtbyroger.skiwithme on both; 3. App Store profiles for each (same certificate), saved as
secrets IOS_WATCH_PROFILE_BASE64 and IOS_WATCH_WIDGET_PROFILE_BASE64; 4. variable WATCH_IN_TESTFLIGHT=true.
Then a worker does phase 0 (watch app builds and reaches TestFlight).

## Accuracy push (2026-12-15, owner: run until told to stop or the first usage limit after 5:01 a.m. Pacific, 13:01 UTC)

- Ratings: every unchecked mountain is on exactly one shard in `tools/bulk/ratings-shards.md` (branch
  `claude/ratings-shards`), plus the numbered-runs and held-maps sessions. Austria-1/2 went to the Switzerland-1/2
  sessions, Central-1/2 to Nordic-1/2, Americas-Oceania-1/2 to France-1/2 (the account runs about 20 sessions at once).
- Hand check: `tools/bulk/hand-check-priority.md` on `claude/hand-check`. #1-40 belong to the hand-check session.
  Blocks from #41 go to sessions that finish their ratings list, and only mountains whose ratings are already checked.
  Blocks handed out:
  (none yet)
- An hourly controller check (scheduled task "Controller: keep the accuracy sessions busy") reassigns work. Disable it
  at the stop time.
