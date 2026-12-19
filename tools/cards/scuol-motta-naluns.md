# Scuol Motta Naluns (scuol-motta-naluns)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**65 runs (29 named, 42.4 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Via Champatsch 25 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Siert ski 3 m; Rachögna ski 49 m; Tapet magic Sent (bottom) ski 132 m
- info: audit: lift missing: 1, run climbs: 1, stub: 1
- info: the resort's outline relation/3498298 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.2419, 46.7923, 10.3384, 46.8462] to [10.2299, 46.7878, 10.3489, 46.8515]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tapet magic Sent
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (scuol-motta-naluns: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs scuol-motta-naluns
