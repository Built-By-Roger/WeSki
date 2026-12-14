# Alta – Snowbird (alta-snowbird)

Built 2026-12-14 by tools/pipeline.py. Terrain: USGS NV_USFSR4_D23 (gaps filled from UT_FEMAHQ_2018_D18, UT_StatewideNCentral_2020_A20, UT Central QL1 B1 2018, 10 m national elevation model (1/3 arc-second)).

**369 runs (307 named, 179.5 km), 25 lifts. 4 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  Baldy Shoulder, High Race Course, High Sunspot, Roger's Run, West Rustler, Y'ser Gully (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 9 shown runs rated by guess  
  (no name)
- **LOOK**: 1 new lifts to review (no listed run at the top, or no listed terrain at the bottom)  
  Alta Lodge Tow (257809595, surface, 151 m): no run on the resort's list starts at its top
- **LOOK**: 2 runs climb more than 12 m  
  Baldy Chutes 77 m; High Greeley 27 m
- info: 37 joins made automatically (look at the longest ones on the map)  
  Temptation Chutes top walk 280 m; Boundary Bowl top walk 263 m; Chamonix Chutes top walk 73 m; Main Chute top ski 57 m; Pipeline Couloir top walk 215 m; Little Chute top walk 57 m; Wilbere Cutoff bottom ski 38 m; Who Dunnit top ski 50 m; Miner's Road bottom ski 59 m; East Castle top walk 432 m; Castle Apron top walk 296 m; Castle Apron bottom ski 234 m; Devil's Castle top walk 300 m; Cecret Chutes top ski 128 m; Eddie's High Nowhere top walk 45 m; High Nowhere top ski 46 m; North Rustler top walk 46 m; Crooked Mile bottom walk 100 m; Fred's Slot top ski 68 m; Old Same Place top walk 45 m; Old Same Place bottom ski 64 m; Old Hollywood bottom ski 57 m; Creek Road top ski 107 m; Chickadee Chute
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1038897159, 118 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1335849267, 58 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: dead end: 3, flat black: 12, no rating: 13, run climbs: 6, stub: 1
- pass: ratings checked against the resort's own list  
  278 on the list, 488 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 23 of 23 on the map
- pass: reachable from the base: 371 of 371 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (alta-snowbird: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs alta-snowbird
