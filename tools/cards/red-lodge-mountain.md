# Red Lodge Mountain (red-lodge-mountain)

Built 2026-12-14 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**65 runs (57 named, 38.4 km), 7 lifts. 2 things to look at.**

- **LOOK**: 13 runs on the resort's list are not on the map  
  Big Bear Gulch, Big Freds, Black Powder, Chase's, Chicken Trail, East Side Mine, Easy Street, Latigo Traverse, Lower Miami Beach, Misfit Toys, Palisades Park Glade Area, Show Off Alley, West Side Mine (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 7 of 8 on the map  
  MISSING: Sunkid. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- info: audit: lift missing: 1, run climbs: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  64 on the list, 80 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
