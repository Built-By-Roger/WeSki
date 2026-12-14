# Resume note (single coordinator session, from 2026-12-14)

Owner's way of working (2026-12-14): one session only, one task at a time, push after each, keep this note current.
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
- After #484: tell the owner 1.2.0 is ready to publish (owner publishes). Then: priority list for the full hand check
  (checklist table = done; rest by size/use), Whistler and Sunshine fixes, then ratings for unchecked mountains.
- Item 7: Gulmarg (claude/fix-gulmarg; needs hand links, skimap 1117), Shahdag, Nassfeld/Bad Kleinkirchheim/Planai.
- Item 8: lookout-pass ratings (skimap 482, map 37853), then Serfaus-Fiss-Ladis, Serre-Chevalier, Les Sybelles,
  Le Grand Massif, Sierra Nevada; then the quality list.
