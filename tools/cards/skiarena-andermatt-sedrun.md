# Skiarena Andermatt-Sedrun (skiarena-andermatt-sedrun)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**133 runs (51 named, 48.6 km), 18 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  Passstrasse 19 m; Grind 12 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Glatt Blätz bottom ski 79 m
- info: audit: flat black: 1, overlap: 1, run climbs: 3, stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 133 of 133 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiarena-andermatt-sedrun
