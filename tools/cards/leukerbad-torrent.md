# Leukerbad (Torrent) (leukerbad-torrent)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**47 runs (21 named, 27.4 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name), Feuillerette, Snowpark
- **LOOK**: 1 runs climb more than 12 m  
  Feuillerette 22 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 146 m; Feuillerette bottom ski 148 m; Feuillerette bottom ski 99 m
- info: audit: flat black: 1, no rating: 3, run climbs: 1, stub: 1
- pass: reachable from the base: 47 of 47 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs leukerbad-torrent
