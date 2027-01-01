# Lake Louise (lake-louise)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**185 runs (166 named, 104.2 km), 13 lifts. 4 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Lake Lindsey Way, Pikaboo (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 5 runs have a moved line against the live map; 3 must go back  
  #298970973: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Alley; #465327285: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 77 m at most, more than 70 m (it may be the next run); joins changed: run:Meadowlark, run:Pine Cone Way; Redoubt: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; adds uphill: climbs 0 m -> 3 m; joins changed: run:Merlin (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Free Spirit 18 m
- info: 37 joins made automatically (look at the longest ones on the map)  
  Lower 5 top ski 40 m; None top ski 44 m; None bottom ski 75 m; Kiddies' Corner top walk 50 m; Split Rock top ski 77 m; Flight Chutes Cat Track bottom ski 58 m; C Gully bottom ski 68 m; B Gully bottom ski 68 m; A Gully bottom walk 74 m; D Gully bottom ski 68 m; Wounded Knee bottom ski 54 m; E Gully bottom ski 42 m; F Gully bottom ski 42 m; I Gully top ski 56 m; Upper Boomerang top walk 97 m; Brown Cow 1st top ski 67 m; Brown Cow 1st bottom ski 56 m; Brown Cow Main top ski 74 m; Brown Cow Main bottom ski 56 m; UNC top walk 79 m; Wild Gully bottom ski 48 m; Ghostly Gully bottom walk 57 m; Lake Pitch bottom walk 119 m; Boundary Bowl top ski 78 m; East Bowl Trees bottom ski 73 m; Lily Pad top ski
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  Ladies' Downhill (261630227, 866 m): hidden by hand: not on the resort's 2025-26 trail maps nor its 2025 maps; OpenStreetMap draws a black run from Juniper to the base; the map's only line there is the dotted World Cup course; Prunepickers (1588421929, 582 m): hidden by hand: not on the resort's 2025-26 trail maps nor its 2025 maps; a green run beside OpenStreetMap's Prunepicker platter from the Larch side to the Richardson's Ridge base; neither map shows the platter or the run; Upper 5 (6565908
- info: audit: lift missing: 1, no rating: 4, run climbs: 1
- info: change from the previous build: runs 178 -> 185, named 161 -> 166, km 104.1 -> 104.2
- pass: ratings checked against the resort's own list  
  168 on the list, 284 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 11 of 11 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 188 of 188 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
