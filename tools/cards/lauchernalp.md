# Lauchernalp (lauchernalp)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**21 runs (15 named, 20.4 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Hockenhorn 14 m
- info: audit: run climbs: 1
- info: the resort's outline relation/15310723 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.744, 46.3991, 7.7817, 46.4325] to [7.7372, 46.3947, 7.8036, 46.4382]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs lauchernalp
