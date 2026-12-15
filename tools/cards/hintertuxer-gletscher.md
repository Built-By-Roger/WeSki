# Hintertuxer Gletscher (hintertuxer-gletscher)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**104 runs (24 named, 55.7 km), 23 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Gletscherzunge 13 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom ski 41 m; Schwarze Pfanne bottom ski 118 m; Olperer ski 19 m; Kaserereck ski 28 m
- info: audit: run climbs: 1, run missing: 1, stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 104 of 104 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hintertuxer-gletscher
