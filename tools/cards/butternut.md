# Ski Butternut (butternut)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MA_Western_B24 (gaps filled from NY_ColumbiaRensselaer_2016_C18, MA ME MA QL2 UTM18 L1 2015, MA ME MA QL2 UTM18 L2 2015, 10 m national elevation model (1/3 arc-second)).

**20 runs (20 named, 12.1 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Pied Piper bottom ski 40 m; Paddy's ski 6 m; Carpet #4 (bottom) ski 125 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (butternut: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs butternut
