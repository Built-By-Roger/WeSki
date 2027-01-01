# Crystal Mountain (crystal-mountain)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**140 runs (135 named, 57.7 km), 11 lifts. 4 things to look at.**

- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  Snow Garden: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Queens; Easy Street: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Snow Garden (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: reachable from the base: 144 of 145 run pieces  
  not reachable: ['pickhandle ridge']
- **LOOK**: 2 runs climb more than 12 m  
  Northway 17 m; I-405 30 m
- **LOOK**: change from the previous build: runs 144 -> 140, named 139 -> 135, km 59.5 -> 57.7  
  fewer lifts or named runs than before: compare before pushing
- info: 111 joins made automatically (look at the longest ones on the map)  
  Double Ought's Right top walk 182 m; Double Ought's Right bottom ski 120 m; Hamburger top walk 192 m; Hamburger bottom ski 49 m; Summit Chute bottom ski 65 m; Narnia top walk 162 m; Silver Basin bottom walk 306 m; Three Way Exit Chute bottom ski 186 m; Powder 8s top walk 99 m; Hourglass top ski 66 m; Appliance Store top walk 45 m; Appliance Store bottom ski 40 m; Watch Out for Livestock bottom walk 50 m; SE Right bottom ski 54 m; Boxcar bottom ski 150 m; Damn Fine Forest top ski 66 m; Damn Fine Forest bottom walk 211 m; Brain Damage top ski 48 m; Brain Damage bottom walk 57 m; Rolling Knolls bottom ski 39 m; Chappelle's bottom ski 40 m; Stump Farm top ski 43 m; Upper Ferk's Run bottom ski 39
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  pickhandle ridge (1358229905, 1372 m): hidden by hand: not on the resort feed and not on the 2026-27 trail map; OpenStreetMap gives it no rating and it reaches no lift; Greg's Gulch (147773441, 215 m): hidden by hand: not on the resort feed and not on the 2026-27 trail map (checked label by label, 2026-12-20); (no name) (992447124, 186 m): unnamed piece, not on the resort's list, leads nowhere on it; Ms. Magoo (1370119185, 132 m): hidden by hand: not on the resort feed and not on the 2026-27 tra
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 2, no rating: 1, run climbs: 2, run missing: 1
- pass: ratings checked against the resort's own list  
  109 on the list, 183 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 11 of 11 on the map
- pass: resort areas mostly missing from the map: 0
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
