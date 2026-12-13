# Les Deux Alpes (les-deux-alpes)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**379 runs (84 named, 112.3 km), 43 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Whoops de Bellecombe
- **LOOK**: 1 runs climb more than 12 m  
  Signal 14 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Gours top ski 46 m; unnamed#162 ski 68 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1421709561, 14 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1, no rating: 3, run climbs: 1, run missing: 4, steep green: 2, stub: 13
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Côte Brune, Lauze
- pass: reachable from the base: 380 of 380 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (les-deux-alpes: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs les-deux-alpes
