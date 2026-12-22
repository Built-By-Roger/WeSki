# Perisher (perisher)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**198 runs (107 named, 82.9 km), 45 lifts. 3 things to look at.**

- **LOOK**: 24 runs on the resort's list are not on the map  
  Blanchy's, Early Starter, Gulch, Happy Valley Left, Homie Terrain Park, J-bar Land, Kurt's Weg, Lower Goats, Mt Piper Toboggan Slope, Never Never Land, New Territories, Nth Perisher, Piper, Podium, Racecourse, Racecourse 1, Racecourse 2, Show Boat, Side Hill, Snowys, Tom Thumb, Valley Run, Yabby Flats, Zoe's Conveyor (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: reachable from the base: 212 of 213 run pieces  
  not reachable: ['unnamed#54']
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom walk 60 m; None bottom ski 40 m; The Cornice ski 129 m
- info: 15 run pieces hidden (not on the resort's list and not a link)  
  (no name) (704467686, 649 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (704467699, 532 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (709206472, 423 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (705711269, 374 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (179251332, 295 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (705413600, 239 m): OpenStreetMap: backcountry, no name (not
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, lift missing: 1, no rating: 4, run missing: 1, stub: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  126 on the list, 176 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
