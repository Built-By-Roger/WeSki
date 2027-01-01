# Marmot Basin (marmot-basin)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**142 runs (91 named, 44.0 km), 6 lifts. 3 things to look at.**

- **LOOK**: 11 runs on the resort's list are not on the map  
  Diamond Glades, Grizzly Glades, Headwall, High Trail, Little Chicago, Marmot Run, Power Line, South Glades, T-Bar Ridge, The Dell, Triple Access (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 ratings changed against the live map  
  Sleepy Hollow: rating 0 -> 2 with no source and date in the official json "changes"; S-Turns: rating 0 -> 1 with no source and date in the official json "changes"
- **LOOK**: reachable from the base: 141 of 142 run pieces  
  not reachable: ["Surfer's"]
- info: 41 joins made automatically (look at the longest ones on the map)  
  Upper Basin top ski 79 m; Peak Run top ski 56 m; Suzie's top ski 56 m; Marmot 1 Left top ski 143 m; Saddle Right top ski 104 m; Saddle Left top ski 104 m; Marmot 2 Right top ski 99 m; Marmot 2 Centre top ski 101 m; Marmot 2 Left top ski 131 m; Kelttl top walk 185 m; Thunder Bowl bottom walk 81 m; Cornice top walk 125 m; Cornice bottom ski 49 m; Charlie's Bowl top ski 54 m; Marmot 3 top ski 187 m; Marmot 3 bottom walk 123 m; Old Road bottom ski 61 m; Birthday Bowl top ski 65 m; Sugar Bowl top walk 71 m; El Diablo top ski 41 m; No Fear top ski 68 m; Tres Hombres top walk 81 m; Holy Guacamole top walk 168 m; Drop Zone top ski 54 m; Easter Alley top ski 49 m; Poacher's bottom ski 66 m; Terminato
- info: audit: flat black: 1, no rating: 4, run climbs: 1, stub: 3
- info: change from the previous build: runs 140 -> 142
- pass: ratings checked against the resort's own list  
  92 on the list, 141 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 7 on the map  
   Small lifts not on the map: Magic Carpet
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
