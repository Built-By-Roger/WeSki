# Gletscher-Skigebiet Zugspitze, Ski resort Zugspitze (gletscher-zugspitze-zugspitze)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (14 named, 15.6 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 0 of 24 run pieces  
  not reachable: ['Aspen Run', 'Brunntal', 'Oberes weißes Tal', 'Panoramaabfahrt', 'Riffelabfahrt', 'Sonnenkar', 'Super-G', 'Weisses Tal', 'Weißes Tal', 'Weißes Tal Süd', 'Wetterwandeck', 'Wetterwandeck Ost', 'Wetterwandeck West', 'Zufahrt Sonnalpin', 'unnamed#12', 'unnamed#13', 'unnamed#17', 'unnamed#19', 'unnamed#20', 'unnamed#21', 'unnamed#22', 'unnamed#23', 'unnamed#4']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 135 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1468684798, 1554 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1, run climbs: 2
- info: the resort's outline relation/12276184 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.9389, 47.3978, 11.1022, 47.4925] to [10.9322, 47.3892, 11.1022, 47.4925]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Forschungsbahn, Seilbahn Zugspitze, Tiroler Zugspitzbahn, Zugspitz-Gletscherbahn
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (gletscher-zugspitze-zugspitze: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs gletscher-zugspitze-zugspitze
