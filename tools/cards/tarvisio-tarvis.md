# Tarvisio, Tarvis (tarvisio-tarvis)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**125 runs (28 named, 26.4 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Foresta 14 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#0 ski 144 m; unnamed#6 ski 128 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Campo Scuola Evoland (1471916711, 65 m): OpenStreetMap: private
- info: audit: run climbs: 1, stub: 10
- info: the resort's outline relation/4602473 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.5169, 46.4744, 13.5747, 46.5092] to [13.5101, 46.4687, 13.5899, 46.5138]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 126 of 126 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (tarvisio-tarvis: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs tarvisio-tarvis
