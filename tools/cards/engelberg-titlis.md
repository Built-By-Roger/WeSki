# Engelberg Titlis (engelberg-titlis)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**95 runs (25 named, 41.6 km), 22 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  1a Ice Flyer 13 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  None bottom ski 47 m; 1 Gletscher bottom ski 41 m; None bottom walk 51 m; Ziehweg ski 174 m; unnamed#94 ski 241 m
- info: audit: no rating: 7, run climbs: 1, stub: 1
- info: the resort's outline relation/9202820 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.3675, 46.768, 8.4374, 46.8189] to [8.3568, 46.7635, 8.444, 46.8236]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Gerschnialp-Trübsee (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kinderskilift "Snowtubing", Titlis Connect
- pass: reachable from the base: 95 of 95 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs engelberg-titlis
