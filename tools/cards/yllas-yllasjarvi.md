# Ylläs Ski Resort, Ylläsjärvi (yllas-yllasjarvi)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**177 runs (60 named, 52.5 km), 26 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Jokerin Niestajotos ski 97 m; Hupirinne ski 114 m
- info: audit: lift missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 177 of 177 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs yllas-yllasjarvi
