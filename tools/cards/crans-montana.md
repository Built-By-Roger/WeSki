# Crans-Montana (crans-montana)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**127 runs (53 named, 68.0 km), 24 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  25 Ploumachit superieure bottom walk 119 m; None top ski 40 m; None bottom walk 132 m; unnamed#122 ski 130 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (910616548, 164 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, lift missing: 1, stub: 3
- info: the resort's outline relation/3162703 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.4571, 46.2974, 7.5238, 46.3729] to [7.4497, 46.2929, 7.5526, 46.3785]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 128 of 128 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs crans-montana
