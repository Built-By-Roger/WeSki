# Valfréjus (valfrejus)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**84 runs (28 named, 36.3 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Jeu top ski 51 m; Jeu bottom ski 51 m; Jeu ski 49 m
- info: audit: run missing: 1, stub: 4
- info: the resort's outline relation/4664752 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.6485, 45.1378, 6.6747, 45.1782] to [6.6227, 45.1293, 6.6869, 45.1827]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 84 of 84 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs valfrejus
