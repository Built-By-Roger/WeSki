# Obertauern (obertauern)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**258 runs (29 named, 71.4 km), 28 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 5 shown runs rated by guess  
  (no name), Grünwaldkopf Osthang, Schaidberg, Seekareck, Sonnenlift 1
- info: 5 joins made automatically (look at the longest ones on the map)  
  Monte Flu bottom walk 88 m; None top ski 62 m; None bottom ski 51 m; None bottom ski 126 m; Sonnenlift 1 ski 5 m
- info: 6 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1356042187, 764 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (473001229, 534 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1356042188, 402 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31170347, 353 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31015618, 195 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (200023906, 65 m): OpenStreetMap: backcountry, no name (not 
- info: audit: no rating: 8, overlap: 1, steep green: 1, stub: 12
- info: the resort's outline relation/3165847 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.5234, 47.2366, 13.5858, 47.2736] to [13.5107, 47.2292, 13.5927, 47.2805]
- pass: reachable from the base: 264 of 264 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (obertauern: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs obertauern
