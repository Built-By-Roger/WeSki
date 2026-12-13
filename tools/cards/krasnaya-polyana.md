# Курорт Красная Поляна, Krasnaya Polyana (krasnaya-polyana)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**66 runs (27 named, 26.0 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 65 of 66 run pieces  
  not reachable: ['К18']
- info: audit: lift missing: 1, overlap: 1, run climbs: 1, steep green: 2, stub: 2
- info: the resort's outline relation/6929819 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [40.2449, 43.6366, 40.2719, 43.6859] to [40.2335, 43.6291, 40.2848, 43.6904]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Krasnaya Polyana (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Freeride, K14, Ost forest, Start of champion, Waterfall of Polikar
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs krasnaya-polyana
