# Wintersport Arena Holzelfingen (wintersport-arena-holzelfingen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (4 named, 5.8 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 13 of 18 run pieces  
  not reachable: ['Familienabfahrt', 'Steilhang', 'unnamed#0']
- info: the resort's outline relation/4586566 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Skilift Traifelberg
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs wintersport-arena-holzelfingen
