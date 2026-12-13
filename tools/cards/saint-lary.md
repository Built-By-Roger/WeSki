# Saint-Lary (saint-lary)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**132 runs (63 named, 70.7 km), 27 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  L'Oule 12 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Peyramède bottom ski 40 m
- info: audit: no rating: 6, overlap: 1, run climbs: 1, steep green: 1
- info: the resort's outline relation/2926613 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Pic Lumière
- pass: reachable from the base: 132 of 132 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (saint-lary: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs saint-lary
