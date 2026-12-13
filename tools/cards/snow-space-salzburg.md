# Snow Space Salzburg (snow-space-salzburg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**223 runs (76 named, 89.9 km), 49 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 203 of 224 run pieces  
  not reachable: ['Familienabfahrt', 'Großunterbergabfahrt', 'Hahnbaum', 'unnamed#221', 'unnamed#72', 'unnamed#74', 'unnamed#75', 'unnamed#81', 'Übungshang Hahnbaum']
- info: 15 joins made automatically (look at the longest ones on the map)  
  None top ski 182 m; Hirschkogel - blaue Abfahrt bottom ski 46 m; None top ski 77 m; Skiweg Buchau bottom walk 234 m; Skiweg Buchau top ski 73 m; None bottom ski 50 m; Familienabfahrt top ski 117 m; Familienabfahrt bottom ski 131 m; starjet 2 bottom ski 62 m; 11 "Rote 8er" Talabfahrt ski 49 m; unnamed#8 ski 232 m; Familienabfahrt ski 399 m; Familienabfahrt ski 28 m; unnamed#75 ski 299 m; Rodelbahn Jet (bottom) ski 118 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (547408692, 73 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run missing: 3, stub: 7
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hahnbaumlift, Tellerlift Hetzenbichl, speedyjet
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs snow-space-salzburg
