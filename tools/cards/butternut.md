# Ski Butternut (butternut)

Built 2026-12-20 by tools/pipeline.py. Terrain: USGS MA_Western_B24 (gaps filled from NY_ColumbiaRensselaer_2016_C18, MA ME MA QL2 UTM18 L1 2015, MA ME MA QL2 UTM18 L2 2015, 10 m national elevation model (1/3 arc-second)).

**20 runs (20 named, 12.1 km), 10 lifts. 1 things to look at.**

- **LOOK**: 20 runs have a moved line against the live map; 19 must go back  
  Whip: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Pied Piper: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Crosstown: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Downspout: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Freewheeler: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Chute: tree run (no visible cut): not moved on photo evidence; no order list says it is wrong: keep the old line; Fiddler: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Up (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Pied Piper bottom ski 40 m; Paddy's ski 6 m; Learning Carpet #4 (bottom) ski 125 m
- info: same counts as the previous build
- info: the map reaches past the old build: terrain downloaded again for the larger extent
- pass: ratings checked against the resort's own list  
  20 on the list, 29 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
