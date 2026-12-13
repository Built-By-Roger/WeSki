# Engelberg - Ristis-Brunni (engelberg-ristis-brunni)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**14 runs (7 named, 7.0 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Ristis-Fellenrüti (Talabfahrt)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 69 m
- info: audit: no rating: 1
- info: the resort's outline relation/14362067 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.4034, 46.8161, 8.4213, 46.8465] to [8.3842, 46.8116, 8.4279, 46.8514]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Engelberg-Ristis, Luftseilbahn Kilchbühl-Bord, Sessellift Ristis-Brunnihütte, Skilift Brunnihütte-Schonegg
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs engelberg-ristis-brunni
