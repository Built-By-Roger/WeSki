# Innerkrems (innerkrems)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (10 named, 19.2 km), 9 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Schlepplift Mattehanshöhe (Innerkrems) (base): no way back; Schlepplift Mattehanshöhe (Innerkrems) (top): no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 2 runs climb more than 12 m  
  2 Sauereggabfahrt 15 m; 3 Grünleitenscharte-Abfahrt 27 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  6 Kesselgrubenabfahrt bottom ski 116 m; 6 Kesselgrubenabfahrt bottom ski 129 m; None top ski 49 m; Surface lift (bottom) ski 118 m
- info: audit: run climbs: 2, run missing: 1
- info: the resort's outline relation/14032435 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.7177, 46.956, 13.7621, 46.9965] to [13.7111, 46.9492, 13.7779, 47.001]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Schlepplift Mattehanshöhe, Snowtubing Almresort Fruhauf
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs innerkrems
