# Kungsberget (kungsberget)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**28 runs (22 named, 14.8 km), 13 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Busan, Fikasvängen (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #1128081965: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Surface lift, run:Prinsbacken (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: audit: no rating: 1
- info: same counts as the previous build
- info: --offline: lifts on the resort's list not found nearby (Prinsknappen); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  24 on the list, 30 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 15 of 15 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 28 of 28 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
