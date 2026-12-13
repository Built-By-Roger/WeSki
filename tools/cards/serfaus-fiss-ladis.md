# Serfaus Fiss Ladis (serfaus-fiss-ladis)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**314 runs (124 named, 177.4 km), 48 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 307 of 315 run pieces  
  not reachable: ['Brunnenschlucht (Variante)', 'Hinterer Brunnenkopf Nord (Variante)', 'Hinterer Brunnenkopf Nord Extrem (Variante)', 'Kesselrunde (Variante)', 'Pezidsattel Ost (Variante)', 'Riefenkopfgrad (Variante)', 'Riefenkopfrinne (Variante)', 'Sprung (Variante)']
- **LOOK**: 3 runs climb more than 12 m  
  Lawenskessel (Variante) 22 m; Furglersee (Variante) 57 m; Urgtal (Variante) 19 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  Mittelabfahrt top ski 52 m; Südabfahrt bottom walk 82 m; Moosbach (Variante) ski 159 m; Wonneabfahrt ski 4 m; Förderband zum Talstation (bottom) ski 138 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (661604627, 809 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 3, flat black: 2, run climbs: 3, run missing: 2, stub: 6
- info: the resort's outline relation/5644297 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.4692, 47.01, 10.6495, 47.093] to [10.4596, 47.0017, 10.6562, 47.0975]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (serfaus-fiss-ladis: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs serfaus-fiss-ladis
