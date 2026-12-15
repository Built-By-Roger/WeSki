# Brandnertal – Brand/​Bürserberg (brandnertal-brand-burserberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**86 runs (8 named, 50.0 km), 12 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 85 of 86 run pieces  
  not reachable: ['Schedlerhoflift Berg - Schedlerhoflift Tal']
- **LOOK**: 1 runs climb more than 12 m  
  Loischbahn Berg - Tal 15 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#49 ski 63 m; unnamed#8 ski 290 m
- info: audit: no rating: 1, run climbs: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Schedlerhoflift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (brandnertal-brand-burserberg: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs brandnertal-brand-burserberg
