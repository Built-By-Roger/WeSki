# Wildcat Mountain (wildcat-mountain)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**55 runs (50 named, 26.5 km), 4 lifts. 1 things to look at.**

- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  Tree Skiing: photo-cut score 0.12 -> 0.12 does not rise by 0.05
- info: 1 named runs are hidden on one plain-text source  
  Thompson Brook Trail
- info: 1 joins made automatically (look at the longest ones on the map)  
  Cat-Walk ski 152 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  Thompson Brook Trail (1504242101, 1659 m): hidden by hand: backcountry hiking path (OpenStreetMap highway=path, piste:grooming=backcountry), not on the resort's trail map; Thompson Brook Trail (1504242100, 698 m): hidden by hand: backcountry hiking path (OpenStreetMap highway=path, piste:grooming=backcountry), not on the resort's trail map
- info: audit: no rating: 2
- info: change from the previous build: runs 53 -> 55, named 47 -> 50, km 25.7 -> 26.5
- pass: ratings checked against the resort's own list  
  48 on the list, 73 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 5 of 5 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: whole map moved 9 m east, 3 m south against the live map (shift_m)  
  photo-cut score over 48 runs, weighted by length: 0.252 -> 0.327
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 57 of 57 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
