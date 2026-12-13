# Magic Mountain (magic-mountain-idaho)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID_SouthernID_2018_D19 (gaps filled from NV_NorthWestElko_2020_D20, 10 m national elevation model (1/3 arc-second)).

**44 runs (26 named, 12.9 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 40 of 45 run pieces  
  not reachable: ['Hocus', 'Open Sesame', 'Pocus', 'unnamed#43']
- info: 3 joins made automatically (look at the longest ones on the map)  
  unnamed#38 walk 184 m; Open Sesame ski 242 m; Tubing (bottom) ski 132 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1365443232, 292 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (magic-mountain-idaho: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs magic-mountain-idaho
