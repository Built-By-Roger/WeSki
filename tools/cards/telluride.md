# Telluride (telluride)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**189 runs (139 named, 115.6 km), 19 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Grouse Glade, Heritage Trail, Nastar (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs climb more than 12 m  
  Wildcat 19 m
- info: 31 joins made automatically (look at the longest ones on the map)  
  La Rosa top ski 67 m; Genevieve top ski 90 m; Westlake top walk 111 m; Pee-Wee's Big Adventure top ski 59 m; Mountain Quail top ski 144 m; Review top ski 62 m; Nice Chute top walk 95 m; Palmyra Basin top ski 42 m; Senior's top walk 101 m; Tram Shot top walk 74 m; Sunrise top ski 97 m; Gold Hill 7 top ski 50 m; Gold Hill 8 top ski 50 m; Sweet Martha top ski 59 m; Zipper Rock top walk 66 m; Snowslide Cabin top ski 94 m; Gold Hill 6 top walk 199 m; Jackpot top walk 110 m; Prospect Creek bottom ski 76 m; Lower Galloping Goose top ski 52 m; Buzz's Glade top ski 57 m; Gold Hill 10 walk 29 m; Gold Hill 2 walk 13 m; Electric Shock ski 98 m; Mountain Quail ski 275 m; Pee-Wee's Big Adventure ski 139 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1137400863, 1206 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (775384455, 531 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1137400864, 228 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 2, flat black: 1, no rating: 1, run climbs: 2, run missing: 4, stub: 1
- info: change from the previous build: km 115.5 -> 115.6
- pass: ratings checked against the resort's own list  
  107 on the list, 165 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 15 of 15 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 runs have a moved line against the live map; 0 must go back
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 192 of 192 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
