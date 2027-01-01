# Taos Ski Valley (taos-valley)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**158 runs (107 named, 58.6 km), 14 lifts. 4 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Winston (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 7 shown runs rated by guess  
  (no name)
- **LOOK**: 2 runs climb more than 12 m  
  Highline Ridge 34 m; West Basin Ridge 17 m
- **LOOK**: change from the previous build: runs 170 -> 158, named 111 -> 107, km 59.9 -> 58.6  
  fewer lifts or named runs than before: compare before pushing
- info: 17 joins made automatically (look at the longest ones on the map)  
  Hidalgo top ski 45 m; Juarez top ski 94 m; North Face top walk 62 m; Psycho Path top ski 79 m; Edelweiss bottom ski 55 m; None bottom walk 137 m; Powderhorn Gully bottom ski 50 m; None bottom walk 50 m; Lower Inferno bottom ski 84 m; Raspberry Hill top ski 57 m; Bambi Glade top ski 44 m; Bambi Glade bottom ski 44 m; Lower Inferno bottom walk 75 m; unnamed#76 ski 90 m; Lower Inferno ski 259 m; unnamed#74 ski 254 m; Tell Trees ski 50 m
- info: 21 run pieces hidden (not on the resort's list and not a link)  
  Hunziker (1316315772, 629 m): hidden by hand: not on the resort's 2026-27 trail map nor its 2026 map; OpenStreetMap runs it from the Kachina top to Hunziker Bowl, but the map's only run there is Main Street and Hunziker Bowl starts from Easy Trip; Free Tacos (1151055584, 370 m): hidden by hand: not on the resort's 2026-27 trail map nor its 2026 map; the map shades this as the beginner area by Pioneers, with no named run; Rueggli Beginner's Hill (1151055585, 340 m): hidden by hand: not on the res
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 12, run climbs: 3
- pass: ratings checked against the resort's own list  
  110 on the list, 171 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 12 of 12 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 runs have a moved line against the live map; 0 must go back  
   (no photo-cut scores: run align_trails.py <id> <src> --review)
- pass: reachable from the base: 179 of 179 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
