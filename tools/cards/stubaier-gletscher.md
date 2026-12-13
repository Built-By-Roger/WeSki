# Stubaier Gletscher (stubaier-gletscher)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**123 runs (46 named, 58.0 km), 25 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Gaiskarferner bottom ski 50 m; Daunferner top ski 76 m; Skiweg Mutterberg bottom ski 157 m
- info: audit: flat black: 1, run climbs: 1, stub: 4
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 123 of 123 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs stubaier-gletscher
