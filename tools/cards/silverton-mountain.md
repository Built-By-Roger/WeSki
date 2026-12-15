# Silverton Mountain (silverton-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS UT_COUTAML_D24 (gaps filled from CO_SanLuisJuanMiguel_2020_D20, CO SanJuan NF 2017, 10 m national elevation model (1/3 arc-second)).

**48 runs (46 named, 29.5 km), 1 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  The Lake, The Maze
- **LOOK**: reachable from the base: 32 of 55 run pieces  
  not reachable: ['Billboard #1', 'Billboard #3', 'Billboard #4', 'Billboard #5', 'Corn Factory', 'Fat Guy', 'Gnar Couloir', 'Hanging Valley', 'Hidden Valley', 'Pope Face', 'Ramp', 'Rope Dee Dope #1', 'Rope Dee Dope #2', 'Sunset', 'The Lake', 'The Maze', 'The grande', 'Tiger Claw', 'Zone 6', 'unnamed#10', 'unnamed#39', 'unnamed#41', 'unnamed#9']
- **LOOK**: 2 runs climb more than 12 m  
  Colorado 16 m; Cabin 13 m
- info: 43 joins made automatically (look at the longest ones on the map)  
  Concussion top walk 121 m; Corn Factory top ski 45 m; Corn Factory bottom ski 41 m; The Maze bottom ski 40 m; Billboard #1 top ski 118 m; Zone 6 top ski 42 m; Dolores bottom ski 39 m; Bowling Alley bottom walk 66 m; Tiger #1 top walk 105 m; Tiger #3 top ski 72 m; Gene Simmons top walk 95 m; 1/2 Track top walk 151 m; 1/2 Track top ski 53 m; None top walk 86 m; RMYF top ski 45 m; The grande bottom ski 199 m; Hidden Valley top walk 187 m; Hidden Valley bottom walk 110 m; Hell's Gate top ski 65 m; Rope Dee Dope #1 top ski 41 m; Rope Dee Dope #2 top ski 44 m; Hanging Valley top walk 195 m; Hanging Valley bottom ski 168 m; None top ski 117 m; The Lake top walk 324 m; Tiger #2 top ski 69 m; Cabin t
- info: 7 run pieces hidden (not on the resort's list and not a link)  
  (no name) (391115648, 1150 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (391115647, 918 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (391115641, 742 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (391115644, 605 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (391115642, 484 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (391115649, 291 m): OpenStreetMap: backcountry, no name (no
- info: audit: dead end: 2, no rating: 3, run climbs: 3
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs silverton-mountain
