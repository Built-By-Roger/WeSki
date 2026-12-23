# What a skier cannot reach (2026-12-23)

Which runs does no lift lead to, from which runs does no lift follow, and which lifts lead nowhere? All 1,188 live maps with runs were searched by script, offline, with the app's own directions at the expert limit, so that levels play no part. No map was changed.

"Reach" means on ski, or with at most 300 m of walking and 25 m of climbing in all. Made-up joins count by the rule on `main`. The search can be repeated for a downloaded map: `node tools/bulk/reach.mjs <id>`.

## Result

| | Found | Left out: ski routes and freeride (by field or name) | Left out: in the join reviews | Left out: in the queue | **Left** |
| --- | --- | --- | --- | --- | --- |
| Runs that cannot be reached, or have no way out | 1,237 | 591 | 178 | 6 | **462** (245 km, on 135 mountains) |
| Runs that hang on a made-up join over 110 m | 559 | 183 | - | 9 | **367** (218 km, on 123 mountains) |
| Lifts | 147 | - | 6 | - | **141** |

- Of the 462 runs, 306 cannot be reached, 149 have no way out, 7 both.
- **About half are plainly true.** The biggest group by far (177) starts above the lifts and is reached on foot, and 47 end in a village or at a car park. For these the map is right.
- **Nine mountains have a clear fault**, with 27 runs and 2 lifts. They are in the rebuild queue (rows 404 to 412), each with a check.
- **Directions still answer in most cases.** When nothing better exists, the app offers the way with the least climbing, so the skier sees a long walk rather than "no way". At Park City it proposes a walk of 2,986 m to runs that a gondola station serves.
- **The 367 runs on long joins** are counted only (list: `reach-long-joins.txt`). They look reachable today and stop being so if ne1's change (#657) stops those joins from counting. They stay out of the queue.
- **Lifts:** 99 are beginner carpets or tubing lifts under 300 m (fine), 37 are lifts without a run on our map, 5 have a run near them that is not joined.

## The nine clear faults

| Row | Mountain | What is wrong | What it needs |
| --- | --- | --- | --- |
| 404 | Park City | The Quicksilver Gondola has no middle station on the ridge, so 7 runs there have no lift | build change: getting off partway |
| 405 | Mount Buller | Dam Run and Chalet Creek end at the Northside Express a quarter of the way up; 5 runs have no way out | written (`lift_boarding`) |
| 406 | Sorochany | Runs 9 and 10 end at the chair's middle station; no way out | written (`lift_boarding`) |
| 407 | Marmot Basin | McCready's Choice (7 pieces) starts 10 m from the top of the Knob Quad, but no join was made | written (`links`) |
| 408 | Narvikfjellet | The T-bar Nordlysheisen is 14 m from the foot of Holstkleiva, but no join was made | written (`links`) |
| 409 | Brévent-Flégère (Chamonix) | The Brévent cable car's top is taken 40 m too low (a cliff), so the walk to the black Charles Bozon climbs more than directions allow | a config link, or a build change for a station's height |
| 410 | Werfenweng | The gondola's middle station is on our map as a place, but nobody can get off there; the Talabfahrt starts at it | build change: getting off partway |
| 411 | Mount Washington Alpine | The Boomerang chair crosses the ridge where Dingo and Boom Glades start; nobody can get off there | build change, after the merge (ne1) |
| 412 | Sölden | Nothing leads into the Skitunnel between the two glaciers: its mouth is read 9 m too high, so the 15 m join to it is left out | a config link, after the merge (ne2) |

**One small build change settles three of them:** `lift_boarding` lets skiers get on partway; the same is needed for getting off. That skiers may get off at Boomerang and get on at the Northside Express is read from our map (runs and buildings at the line), not from the resorts. Confirm it before the rebuild.

## The worst twenty

By how much is affected and how likely it is a fault of the map. True hikes are not listed.

| | Mountain | Affected | Likely cause |
| --- | --- | --- | --- |
| 1 | Park City | 7 runs, 4.8 km | missing middle station (row 404) |
| 2 | Taos | about 14 runs on the west of the front side (Powderhorn, Porcupine, Lower Inferno, Edelweiss) | the run back to the base is missing; the only way out is a walk of 885 to 1,080 m |
| 3 | Schweitzer | 10 runs | all hang on the foot of Little Blue Ridge Run: 26 m of climb against a limit of 25, then a 218 m walk. The height is right (1 m laser terrain). A link down to the lower Cedar Park (328737050, 293 m, 33 m lower), which ends at the Stella lift, frees 9 of them on a copy of the map; to be confirmed on the resort's map |
| 4 | Mount Buller | 5 runs, 2.8 km | boarding partway (row 405) |
| 5 | Brévent-Flégère | 2 runs, 2.2 km, and the cable car | wrong station height (row 409) |
| 6 | Mount Timothy | 6 runs, 3.1 km | start 94 m or more from the lift tops and 31 to 47 m higher on our terrain: cannot be told |
| 7 | Mammoth | Rusty's, Glades, Baby Gravy, The Wall; Dragon's Pass, Dragons Tail, Wazoo | long joins needed: 117 to 175 m from Broadway Express, about 460 m for the Dragon's group |
| 8 | Palisades Tahoe | Broken Arrow and others | long join needed, about 170 m |
| 9 | Kirkwood | 5 runs, 4.1 km | long join, or cannot be told |
| 10 | Heavenly | 6 runs, 2.4 km (the Outer Limits group) | long join, or cannot be told |
| 11 | Marmot Basin | McCready's Choice, 7 pieces, 0.8 km | missing join (row 407) |
| 12 | Mount Washington Alpine | Dingo, Boom Glades, 1 km | missing middle station (row 411) |
| 13 | Aspen Snowmass | Normandy, Lower Corkscrew, Norway, Schuss Gully | lead to the old Lift 1A side; that lift is not on our map nor on the resort's stored lift list; 619 m on foot into town |
| 14 | Mt Baker | Austin and The Chute | end at a stream, the way on is missing |
| 15 | Sorochany | runs 9 and 10, 0.8 km | boarding partway (row 406) |
| 16 | Werfenweng | Rosnerköpfl Talabfahrt, 0.4 km | missing middle station (row 410) |
| 17 | Sölden | Skitunnel, the link between the glaciers | the join into it is missing (row 412) |
| 18 | Togakushi | シルバーコース, 0.5 km | ends beside the top of 第2リフト; the slope under that lift is missing |
| 19 | Narvikfjellet | T-bar Nordlysheisen | missing join (row 408) |
| 20 | Schweitzer | Caboose, Trial Run, Skid Row | end on a road, 329 m from the lift: cannot be told |

Powder Mountain has more metres than any of them (19 runs, 14.8 km), but its south side hangs on the members' lifts that the owner decided to hide on 2026-11-24. That is as intended.

## Causes

The script's causes for the 462 runs (a run with two sides counts twice):

| Cause | Sides |
| --- | --- |
| starts above the lifts, on foot (true) | 177 |
| the last piece is missing, 45 to 110 m | 59 |
| cannot be told | 59 |
| ends in a village or at a car park (fine) | 47 |
| just over the limit for walking or climbing | 41 |
| a long made-up join would be needed | 35 |
| perhaps a middle station | 16 |
| reached only over a run marked as not on the resort's map | 13 |
| the last piece is missing, up to 45 m | 11 |
| depends on a hidden lift | 7 |
| wrong drawing direction | 4 |

**Read "missing piece" and "wrong drawing direction" with care.** Looked at by eye, the missing piece was mostly a true hike or a run that joins elsewhere, and none of the four was drawn backwards.

## How far the script can be trusted

- **That a run cannot be reached:** right in all 30 places of the random sample (places 41 and below).
- **Why:** right in 22 to 24 of the 30, partly wrong in 4, wrong in 2 (Keystone, Crystal Mountain), two of them unclear. Every "missing piece" in the sample was wrong; "on foot", "village", "beginner lift" and "long join" were all right.
- So all 57 other places with a doubtful cause (missing piece, direction, middle station, hidden lift, run near, just over the limit) were looked at too.

## The upper ends (part 3)

Of the 879 upper ends that start in the open or short of a run, **30 belong to a run that cannot be reached**. One is in the queue already (DT's Trees, Deer Valley). None of the others is a clear fault. They are runs above the lifts, for example at Wolf Creek, Alyeska, Brundage and Eaglecrest, or cannot be told. The other 849 make nothing unreachable and are left as they are.

## Not looked at

- **158 places** outside the 40 busiest mountains rest on the script alone, with the causes that proved right in the sample (all places, by mountain and run: `reach-places.txt`).
- The 367 runs on long joins were not looked at one by one outside the 40 busiest mountains.
- No resort map, photo or OpenStreetMap was opened, so "cannot be told" may be easy to settle with one of them.
- Runs marked as not on the resort's map, hidden runs, ski routes and freeride lines were left out.
- Not tried on a phone.
