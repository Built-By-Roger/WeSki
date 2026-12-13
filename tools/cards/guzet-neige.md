# Guzet-Neige (guzet-neige)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**50 runs (27 named, 27.7 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 5 joins made automatically (look at the longest ones on the map)  
  None bottom ski 170 m; None top walk 92 m; Arrech Rouge top walk 68 m; Picou top walk 90 m; Liaison Guzet ski 260 m
- info: audit: lift missing: 2, no rating: 3, stub: 4
- info: the resort's outline relation/2924760 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [1.2903, 42.7552, 1.3176, 42.7982] to [1.2841, 42.7418, 1.3272, 42.8027]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baby Prat 1, Baby Prat 2, Col de la Trappe, Souleillous 1, Souleillous 2, Vallon Blanc, Écureuil
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (guzet-neige: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs guzet-neige
