# Ratschings-Jaufen (ratschings-jaufen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**36 runs (20 named, 24.9 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Verbindung Wasserfalleralm-Enzian - Collegamento Malga Cascata-Enzian ski 94 m; Aberhamwiese ski 6 m; Magic carpet (bottom) ski 112 m
- info: the resort's outline relation/9469878 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.2805, 46.8377, 11.3261, 46.8671] to [11.2723, 46.8331, 11.337, 46.8716]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ratschings-jaufen
