# Uludağ Kayak Merkezi (uludag-kayak-merkezi)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (22 named, 21.2 km), 26 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Beden Terbiyesi (bottom) ski 138 m; Kartanesi (bottom) ski 142 m
- info: audit: no rating: 4
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bursa Teferrüç-Kurbağakaya Uludağ Teleferiği, Teferrüç-Oteller Bölgesi Telefrik Hattı
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs uludag-kayak-merkezi
