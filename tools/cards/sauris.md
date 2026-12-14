# Sauris (sauris)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**7 runs (5 named, 2.9 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 5 of 7 run pieces  
  not reachable: ['Campo Scuola Sauris di Sotto', 'Sauris di Sotto']
- info: the resort's outline relation/9458658 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Sciovia Sauris di Sotto, Tappeto Sauris di Sotto
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sauris
