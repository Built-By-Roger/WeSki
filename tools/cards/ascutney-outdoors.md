# Ascutney Outdoors (ascutney-outdoors)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS VT_Statewide_A23 (gaps filled from VT Connecticut River 2016, 10 m national elevation model (1/3 arc-second)).

**48 runs (21 named, 10.3 km), 3 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 45 of 58 run pieces  
  not reachable: ['Broadway', "Ely's Alley", 'Fifth Avenue', 'Fleet', 'Nine Lives', 'Old Ox', 'Sitzmark', 'Skateway', 'The Bowl', 'Thunder', 'unnamed#40', 'unnamed#53']
- info: 13 joins made automatically (look at the longest ones on the map)  
  Nine Lives top ski 52 m; The Face top ski 51 m; The Face top ski 50 m; Skateway top walk 129 m; Fleet bottom ski 52 m; None top ski 58 m; None top ski 69 m; Fifth Avenue top walk 139 m; Fifth Avenue bottom ski 158 m; unnamed#46 walk 225 m; Sunset ski 204 m; The Face ski 96 m; Tubing Lift (bottom) ski 142 m
- info: 10 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1482763981, 265 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1482763977, 177 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1482763975, 129 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1482763965, 128 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1482763963, 89 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1482763974, 89 m): OpenStreetMap: backcountry, no name 
- info: audit: no rating: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-72.4726, 43.457, -72.4546, 43.4683] to [-72.4785, 43.4459, -72.4437, 43.4721]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Lift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ascutney-outdoors
