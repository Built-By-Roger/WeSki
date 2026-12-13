# Martinské hole (martinske-hole-zilina-520704)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**13 runs (7 named, 7.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Ratračka ski 276 m
- info: audit: lift missing: 1, run missing: 2
- info: the resort's outline relation/14923359 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [18.8185, 49.0904, 18.8457, 49.1013] to [18.8044, 49.0827, 18.853, 49.1058]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Céčko, Javorina
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs martinske-hole-zilina-520704
