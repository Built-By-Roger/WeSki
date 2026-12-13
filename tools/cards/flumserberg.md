# Flumserberg (flumserberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**138 runs (44 named, 60.5 km), 24 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: 4 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  SeeJet Sektion 2 (Oberterzen - Tannenboden) (base): no way back; SeeJet Sektion 2 (Oberterzen - Tannenboden) (top): no way back; SeeJet Sektion 1 (Unterterzen - Oberterzen) (base): no way back; SeeJet Sektion 1 (Unterterzen - Oberterzen) (top): no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 1 runs climb more than 12 m  
  Terzaabfahrt 26 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Terzaabfahrt bottom ski 154 m
- info: audit: dead end: 1, flat black: 1, no rating: 2, run climbs: 3, stub: 1
- info: the resort's outline relation/9053173 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.2292, 47.0574, 9.3074, 47.116] to [9.2176, 47.0516, 9.315, 47.1205]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): SeeJet Sektion 1, SeeJet Sektion 2
- pass: reachable from the base: 138 of 138 run pieces
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs flumserberg
