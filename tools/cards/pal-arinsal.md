# Pal-Arinsal (pal-arinsal)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**65 runs (42 named, 38.7 km), 31 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Pedres Blanques II (top) ski 129 m; Pedres Blanques I (top) ski 132 m
- info: audit: no rating: 2
- info: the resort's outline relation/4638280 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): La Massana gondola (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Arinsal, Arinsal-Pal, Port Negre, el Cortal, els Orriols, els Planels, l'Escola I, l'Escola II, la Capa, la Tossa, les Fonts
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (pal-arinsal: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pal-arinsal
