# Pian delle Betulle (pian-delle-betulle)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**5 runs (4 named, 3.3 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 0 of 5 run pieces  
  not reachable: ['Baby', 'Bosco', 'Muro', 'Presepe']
- info: audit: lift missing: 1
- info: the resort's outline relation/3996813 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.3793, 46.0257, 9.4153, 46.0341] to [9.3728, 46.0189, 9.4224, 46.0423]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Funivia Margno-Pian delle Betulle
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pian-delle-betulle
