# Mount Hotham (mount-hotham)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**120 runs (105 named, 44.7 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  Golden Point 31 m; To Spargo's And One Tree Hill 13 m
- info: 7 joins made automatically (look at the longest ones on the map)  
  Sun Run bottom ski 45 m; CSIR Trail top walk 63 m; McColls top ski 56 m; Frosty Drop top walk 93 m; Frosty Drop ski 380 m; Davenport Access ski 277 m; Roadrunner to Loch ski 155 m
- info: audit: flat black: 2, run climbs: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 120 of 120 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-hotham
