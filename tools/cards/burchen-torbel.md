# Bürchen - Törbel (burchen-torbel)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**40 runs (31 named, 18.8 km), 7 lifts. Ready.**

- info: change from the previous build: runs 41 -> 40, km 18.9 -> 18.8
- info: the resort's outline relation/9142701 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  30 on the list, 50 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
