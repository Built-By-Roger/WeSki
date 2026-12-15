# Estació d'esquí i muntanya Vallter 2000 (estacio-d-esqui-i-muntanya-vallter-2000)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**37 runs (20 named, 14.2 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Canal de la regalèssia 18 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  El Xalet bottom ski 44 m
- info: audit: run climbs: 2, stub: 1
- info: the resort's outline relation/7811657 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [2.241, 42.4213, 2.269, 42.4358] to [2.2339, 42.4116, 2.2767, 42.4403]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs estacio-d-esqui-i-muntanya-vallter-2000
