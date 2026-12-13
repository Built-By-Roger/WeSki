# Val d'Allos - Le Seignus (val-d-allos-le-seignus)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**39 runs (19 named, 26.0 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 116 m; L'Adret bottom walk 211 m
- info: the resort's outline relation/19437918 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.5908, 44.2137, 6.6198, 44.244] to [6.5795, 44.209, 6.6313, 44.2493]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 39 of 39 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs val-d-allos-le-seignus
