# Meiringen - Hasliberg (meiringen-hasliberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**62 runs (6 named, 51.1 km), 16 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1, run climbs: 1
- info: the resort's outline relation/3578623 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.1882, 46.7257, 8.2667, 46.7661] to [8.1638, 46.7212, 8.2734, 46.7739]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Meiringen-Reuti (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (meiringen-hasliberg: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs meiringen-hasliberg
