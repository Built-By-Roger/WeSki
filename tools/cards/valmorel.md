# Valmorel (valmorel)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**270 runs (111 named, 130.2 km), 56 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Free ride du Riondet 18 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  Woualand Cross top ski 59 m; la Route du Tour top ski 41 m; Côte Soleil top ski 60 m; None bottom ski 88 m; unnamed#267 ski 76 m; Tapis 2 (bottom) ski 148 m
- info: audit: no rating: 20, run climbs: 1, run missing: 3, stub: 3
- info: the resort's outline relation/20046699 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.3914, 45.4262, 6.4611, 45.5016] to [6.3369, 45.396, 6.4675, 45.5063]
- pass: reachable from the base: 270 of 270 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (valmorel: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs valmorel
