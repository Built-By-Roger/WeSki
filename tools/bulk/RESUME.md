# Resume note (single coordinator session, from 2026-12-14)

Owner's way of working (2026-12-14): one session only, one task at a time, push after each, keep this note current.
Order: 1 preview keeps features, 2 squares off the preview, 3 rating/fix branches into main, 4 Alta+Snowbird,
5 names by language, 6 Park City, 7 gate holds, 8 ratings. Drift check: tools/bulk/drift.py (this branch).

## State (2026-12-14, evening)
- Merged: #463 test site keeps features (first Deploy with it passed), #464 names, #465 NA ratings + Park City,
  #466 fourteen held mountains, #467 Alta – Snowbird.
- Live R2 pushes: 23 NA maps + park-city, 14 fixed mountains, alta-snowbird (twice: with its last runs),
  arapahoe-basin (rebuilt: hike-backs).
- Open, merging as checks pass: #473 Alta last runs (fixes main's alta connection test, red since #467),
  #470 maps out of git (only Jay Peak stays), #471 Arapahoe Basin (#360), #474 Forecast list one row per line (#468).
- Lesson: push a map to R2 only after (or with) the PR that updates its test fixture, or main goes red.

## Next
- Item 7: Gulmarg (claude/fix-gulmarg; needs hand links, skimap 1117), Shahdag, Nassfeld/Bad Kleinkirchheim/Planai.
- Item 8: lookout-pass ratings (skimap 482, map 37853), then Serfaus-Fiss-Ladis, Serre-Chevalier, Les Sybelles,
  Le Grand Massif, Sierra Nevada; then the quality list.
