# Savognin (savognin)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**73 runs (21 named, 47.3 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  3 Parsonz-Riom bottom ski 40 m; Laritg ski 20 m; Surface lift (top) ski 119 m
- info: audit: stub: 1
- info: the resort's outline relation/6720604 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.5101, 46.5577, 9.5751, 46.5971] to [9.5035, 46.5493, 9.6027, 46.6165]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kleinskilift Tigignas
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 73 of 73 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs savognin
