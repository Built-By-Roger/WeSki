# Mürren/Schilthorn (murren-schilthorn)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**62 runs (26 named, 41.5 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Variante Inferno 35 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 114 m; Mürrenbahn (bottom) ski 114 m
- info: audit: flat black: 2, run climbs: 2
- info: the resort's outline relation/3412585 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.8315, 46.5444, 7.9057, 46.5842] to [7.8249, 46.5399, 7.9177, 46.6102]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Stechelberg - Mürren (rides both ways), Stechelberg – Gimmelwald (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Mürrenbahn
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs murren-schilthorn
