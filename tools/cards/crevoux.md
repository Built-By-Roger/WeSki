# Crévoux (crevoux)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**22 runs (17 named, 18.6 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom walk 201 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1328864270, 1685 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 1, stub: 1
- info: the resort's outline relation/3584930 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.5991, 44.5164, 6.6273, 44.5483] to [6.5919, 44.5119, 6.639, 44.5528]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (crevoux: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs crevoux
