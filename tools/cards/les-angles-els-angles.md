# Les Angles, Els Angles (les-angles-els-angles)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**70 runs (39 named, 38.2 km), 21 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 61 m; None bottom ski 76 m; unnamed#49 ski 9 m
- info: the resort's outline relation/2946722 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [2.0283, 42.5614, 2.0752, 42.5852] to [2.0222, 42.5513, 2.0813, 42.5916]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 70 of 70 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs les-angles-els-angles
