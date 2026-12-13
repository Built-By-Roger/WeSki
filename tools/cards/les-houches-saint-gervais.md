# Les Houches - Saint-Gervais (les-houches-saint-gervais)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**68 runs (36 named, 35.9 km), 15 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Chamois bottom ski 49 m; Stade top ski 97 m; Kandahar Inférieur Schuss Battendier bottom walk 162 m; Stade ski 129 m
- info: audit: lift missing: 1, run missing: 1, stub: 1
- info: the resort's outline relation/5993393 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 68 of 68 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (les-houches-saint-gervais: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs les-houches-saint-gervais
