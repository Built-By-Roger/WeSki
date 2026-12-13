# Domaine Alpin du Col d'Ornon (domaine-alpin-du-col-d-ornon)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**22 runs (2 named, 6.1 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: audit: no rating: 3
- info: the resort's outline relation/11958914 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bois-Barlet, Clos de la Mure
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs domaine-alpin-du-col-d-ornon
