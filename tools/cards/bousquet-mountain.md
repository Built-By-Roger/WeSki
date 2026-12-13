# Bousquet Mountain (bousquet-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MA_Western_B24 (gaps filled from NY_Hudson_D22, NY_ColumbiaRensselaer_2016_C18, MA ME MA QL2 UTM18 L1 2015, 10 m national elevation model (1/3 arc-second)).

**19 runs (19 named, 5.1 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 6 joins made automatically (look at the longest ones on the map)  
  Nikki's Run bottom ski 43 m; Dino's Chute bottom ski 41 m; North Slope top ski 46 m; North Slope bottom ski 39 m; Harris Slope bottom ski 66 m; Harris Slope ski 67 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tube Town Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bousquet-mountain
