# Maple Ski Ridge (maple-ridge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_FEMAR2_Central_2018_D19 (gaps filled from Schoharie_Creek_Watershed_Expansion_QL2_LiDAR, NY_Hudson_D22, 10 m national elevation model (1/3 arc-second)).

**11 runs (11 named, 2.8 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs maple-ridge
