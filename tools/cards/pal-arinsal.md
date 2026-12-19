# Pal-Arinsal (pal-arinsal)

Built 2026-12-13 by tools/pipeline.py. Terrain: reused from the work folder.

**65 runs (42 named, 38.7 km), 31 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Pedres Blanques II (top) ski 129 m; Pedres Blanques I (top) ski 132 m
- info: audit: no rating: 2
- info: same counts as the previous build
- info: the resort's outline relation/4638280 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): els Orriols (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
