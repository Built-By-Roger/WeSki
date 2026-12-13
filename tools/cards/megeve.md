# Megève (megeve)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**245 runs (99 named, 159.6 km), 60 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Coccinelle top ski 75 m; Calvaire bottom ski 217 m; None bottom ski 38 m; Saint-Gervais bottom walk 64 m
- info: audit: dead end: 2, flat black: 1, no rating: 3, run missing: 2, steep green: 1, stub: 4
- info: the resort's outline relation/5993424 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.6046, 45.801, 6.7273, 45.9087] to [6.5813, 45.7955, 6.7337, 45.9132]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Alpette, Caboche, Cabochon, Chamois, Côte 2000, Grands Champs, Jardin, Lanchettes, Moutely, Petit Rochebrune, Petite Fontaine, Plaine Joux, Radaz, Rocharbois, Rochebrune, Rochefort, Schuss, Tour, Village
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 245 of 245 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (megeve: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs megeve
