# Maps with North American signs where the resort draws green, blue, red and black

Written 2026-12-26 from our own files (`tools/official/`), no web. **Do not switch these maps to today's piste colours**
(`"scheme": "eu"`): it makes runs easier in directions. Whether the app gets a sign set of its own for them is the owner's
decision, open since 2026-12-26 (row 1095 in `rebuild-queue.md`).

466 live maps carry North American signs: 333 in the USA, 97 in Canada, 36 elsewhere. The notes of the 36 were read. The
ratings files of the USA and Canada were searched for "red": none records a red grade. A file that says nothing about its
legend would not show up.

## A. The resort draws green, blue, red and black

Stored as levels: green 0, blue 1, red 2 (the app shows a black diamond), black 3 (a double black diamond).

| Mountain | Country | Source | Read |
| --- | --- | --- | --- |
| La Parva (`la-parva`) | Chile | own run list and own 2026 map | 2026-12-22 |
| Corralco (`corralco`) | Chile | own 2026 map | 2026-12-22, 2026-12-26 |
| Portillo (`portillo`) | Chile | own map of September 2024, no words beside the colours; typed lists | 2026-12-22, 2026-12-26 |
| Antillanca (`estacion-esqui-antillanca`) | Chile | own 2026 map page and piste report | 2026-12-22 |
| Las Araucarias (`las-araucarias-formerly-llaima`) | Chile | own map, June 2026 | 2026-12-23 |
| Cerro Castor (`cerro-castor`) | Argentina | own run list and 2025 map | 2026-12-22 |
| Las Leñas (`las-lenas`) | Argentina | own piste list and 2024 map | 2026-12-26 |
| Cerro Bayo (`cerro-bayo`) | Argentina | own piste list and map | 2026-12-26 |
| Chapelco (`chapelco`) | Argentina | own 2026 map | 2026-12-26 |
| Valdelén (`valdelen`) | Argentina | own 2024 map | 2026-12-22 |
| Cerro Catedral (`cerro-catedral`) | Argentina | 2026 map, read from a skimap.org copy | 2026-12-22 |
| Snow Ruyi (`resort-hebei-504760`) | China | own map and table, shown by the Chongli ski travel centre | 2026-12-22 |

Weaker: Los Puquios (`los-puquios`, Argentina), 2025 map from skimap.org: green, blue and red without words, no black.

## B. New Zealand: a red grade, but not the same case

Mount Hutt, The Remarkables and Coronet Peak (red Advanced; Mount Hutt's legend then has one and two black diamonds): row
1070. Cardrona (`cardrona-alpine`): its own 2026 map draws red but has no legend.

## C. Right as they are

Muju (its own signs are North American) and Beidahu (green, blue, black).

## D. Not known

No resort source read: Divisadero, Porters. No levels found: Mount Lyford. No ratings file: Tiffindell. The notes of the
other maps mention no red grade.

## What today's piste colours would do

They follow the European meaning, where blue is the easiest level (`docs/TRAIL_RATINGS.md`): blue would go from 1 to 0, red
from 2 to 1, black from 3 to 2. The saved "Hardest trail" is a number, so a skier who chose Blue would find it reading Red.

Trips from lift to lift with more ground above the skier's level, by the resort's own grading, same setting before and after
(today's directions, worked out in memory on 2026-12-26; black itineraries were lowered with the rest):

| Mountain | Trips | Green setting | Blue setting |
| --- | --- | --- | --- |
| La Parva | 435 | 346 | 312 |
| Cerro Catedral | 2145 | 1792 | 1297 |
| Chapelco | 496 | 367 | 287 |
| Portillo | 378 | 311 | 178 |
| Las Leñas | 325 | 253 | 114 |
| Cerro Bayo | 325 | 211 | 119 |
| Cerro Castor | 231 | 98 | 104 |
| Corralco | 120 | 84 | 45 |
| Snow Ruyi | 91 | 60 | 27 |
| Antillanca | 45 | 41 | 26 |
| Las Araucarias | 28 | 7 | 8 |
| Los Puquios | 66 | 12 | 16 |
| Valdelén | 11 | 2 | 4 |

Corralco was kept on 2026-12-22 because blue must count harder than green. The same reason holds for every map in A.

## Why the signs still mislead

A black sign on these mountains is our double black, while the app writes "Black" for the resort's red. Someone who is fine
on "Black" in the app may trust a black sign that is one level harder.

## The proposal, not decided

A third sign set: piste colours with the levels 0 green, 1 blue, 2 red, 3 black. No level changes. Recolouring only, tried in
memory on the maps in A and B and Los Puquios at the green, blue and red settings, changed no trip's length or time. In this order:

1. An issue, then `src/rating.js`, `tools/build_zones.py`, `tools/switch_signs.py`, and the test in `tests/resort-maps.js` that
   forbids a blue run at level 1 on a map in colours.
2. **A release first.** Older apps take any unknown sign set for the European one: runs would look right, but the words for
   "Hardest trail" would be one step off.
3. Then the 12 maps in A, each with the checks Muju had (every run compared, a look in the app, the tests). Los Puquios and Cerro
   Catedral only after a reading at the resort's own site. The New Zealand four stay out.
