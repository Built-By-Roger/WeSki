# Thirteen US maps that were moved the wrong way

2026-12-27, queue row 1872, part of #837. Thirteen maps in the USA carry (or carried) a `shift_m` of 9 to 18 m, set in November and December
with `align_trails.py --shift`. That test only compares light with dark ground on the photo, and it had already been wrong at Ski Juwel. No
new photo was asked for. Two other tests were made, which depend neither on a photo nor on each other:

1. **Trees** (`tools/tree_offset.py`): our own stored tree cover along runs and lifts. Lines on their lanes have the least.
2. **Laser ground**: USGS 3DEP, 1 m, from the open store the pipeline uses (`prd-tnm.s3.amazonaws.com`, one request at a time). Where a run goes
   across the slope, a graded run is a bench: flatter across than the hill around it. The number is how much flatter, in per cent of slope,
   for every move of the lines up to 30 m.

Both say the same on all thirteen: OpenStreetMap was right, and our move put the lines beside their runs. The best place in the laser ground
is within 3 m of the map without the shift, everywhere.

| Map | Shift | Trees along runs: now, undone | Bench: now, undone | Best place in the laser ground (east, north) | Undone is at |
| --- | --- | --- | --- | --- | --- |
| Loon | 15, 0 | 0.45, 0.17 | 0.5, -12.0 | -15, 0 | -15, 0 |
| Bretton Woods | 15, -3 | 0.44, 0.19 | -0.2, -7.0 | -15, 0 | -15, 3 |
| Attitash | 15, 0 | 0.36, 0.12 | -0.7, -13.8 | -15, 0 | -15, 0 |
| Ragged | -15, 0 | 0.33, 0.15 | 1.1, -8.9 | 15, 0 | 15, 0 |
| Bolton Valley | -12, 3 | 0.34, 0.15 | 2.0, -7.1 | 12, 0 | 12, -3 |
| Butternut | -12, 3 | 0.63, 0.24 | -0.7, -5.4 | 12, -6 | 12, -3 |
| Cannon | 0, 9 | 0.29, 0.21 | -0.5, -13.3 | 0, -9 | 0, -9 |
| Hunter | -6, 9 | 0.49, 0.28 | 3.3, -17.0 | 3, -12 | 6, -9 |
| Mohawk | -18, 3 | 0.54, 0.29 | 2.8, -9.7 | 18, -6 | 18, -3 |
| Pats Peak | -15, 3 | 0.28, 0.17 | 0.6, -5.0 | 18, -6 | 15, -3 |
| Ski Sundown | -12, -3 | 0.61, 0.35 | -4.0, -10.7 | 12, 3 | 12, 3 |
| Whitecap | -12, 3 | 0.43, 0.29 | 0.7, -7.4 | 12, -3 | 12, -3 |
| Wildcat | 9, -3 | 0.19, 0.13 | -7.3, -13.4 | -9, 0 | -9, 3 |
| *Waterville Valley, never moved* | - | 0.05 | -11.3 | 0, -3 | - |
| *Mount Snow, never moved* | - | 0.12 | -8.4 | 0, 0 | - |

All thirteen were also looked at on a picture of the laser ground. Without the shift the lines run along the graded tracks and end at the
station pads; Ragged is the least clear by eye. Weak: the laser ground under lift lines says nothing, and the few station pads scatter.

## How a copy is made

From the live map, not from new OpenStreetMap data. Runs, areas, lifts and towers, buildings, places, parks, zones and paths go back by the
shift; ground, trees and the distant view stay; heights are read again from the map's own ground. A one-way join that now climbs more than a
rebuild allows (3 m) becomes a short walk, as in a rebuild. Lines drawn by hand in longitude and latitude were never moved by the shift: they stay
and are joined again by the rules of a rebuild, **unless they were placed beside the moved lines**; those go back with the map, and their points in the
config are corrected. No level, colour, guess mark or hidden run changed.

A third sign that this is right: along all runs of a mountain, the metres our lines climb on the way down fall by a quarter to two fifths.

## The first four

| | Loon | Bretton Woods | Attitash | Ragged |
| --- | --- | --- | --- | --- |
| Base (live) | 6701b6cd9c1b | 345b847ffa57 | 8e6ffa13c156 | fd60befed371 |
| Copy, `preview/saved/<id>-chk/` | 7a38d6fb3537 | 754a518b173d | 4f2acd64cbe7 | 2dce80680f1c |
| Moved back by (east, north) | -15, 0 | -15, 3 | -15, 0 | 15, 0 |
| Climbing along all runs | 68 to 41 m | 76 to 54 m | 55 to 32 m | 22 to 16 m |
| Joins that became a short walk | 3 | 3 | 6 | 1 |
| Trips compared, lost | 1,104, 0 | 612, 0 | 480, 0 | 180, 0 |
| Less ground above the level, trips | 0 | 0 | 6 (312 m each) | 0 |
| More ground one level above, trips (largest, middle) | 0 | 33 (85 m, 42 m) | 39 (102 m, 38 m) | 0 |
| More ground two levels above | 0 | 0 | 0 | 0 |
| Over 5 minutes longer | 0 | 0 | 1 | 0 |
| Lost runs (`check_lost_runs.mjs`) | 0 of 91 | 0 of 118 | 0 of 94 | 0 of 68 |
| Top moves, base moves | 15 m, 14 m | 15 m, 15 m | 20 m, 116 m | 29 m, 15 m |

Trip numbers are the same with today's directions and with v.1.3.0.

- **Attitash:** the one longer trip has 312 m less blue: bottom of the Flying Yankee to the top of the Abenaki Quad for a green skier, 32.1
  instead of 27.1 minutes, 802 instead of 391 m on foot or across open ground. More blue for green skiers is on the runs they were on already:
  Lower Snow Dancer 700 instead of 598 m (a shortcut the app had made up itself falls away), Morning Star, Far Out and Pinball Alley; from the
  Kachina Triple also 41 m of Lower Mythmaker, 38 m more in all. The base point moves 116 m because another lift is now the lowest, by one metre.
- **Bretton Woods:** all 33 trips are green ones along Two Miles Home, the only way there and blue before: 85 m or 42 m more of the same run.
- **Ragged:** the top on the card is 673 instead of 675 m and moves 29 m, so the pull request goes in before the map.

Steepest 30 m of a run, only where it passes a limit: Attitash's blue Morning Star reads 25.4 instead of 24.7 degrees (its colour is the
resort's). No green run passes 18 degrees that did not before; nine green or blue runs of the four now read below their limit. Loon's green Lincoln Woods
reads 22.7 instead of 19.3 degrees (the resort's own level). No level that is a guess depends on it.

### Lines drawn by hand

| Map | Stays | Goes back with the map, and why |
| --- | --- | --- |
| Loon | none drawn | - |
| Bretton Woods | Stinger, Black Fly, Old Man (their lower ends now meet Outer Bounds exactly, 15 m off before), Think Pink | Mom Said No (placed on 2026-11-23 between the gondola and Upper Swoop, after the shift), Peppersass (would lie on Avalon) |
| Attitash | none | Bumper (drawn from Lower Snow Dancer to the junction at Cub's Cut; staying would leave gaps of 13 and 10 m), Snowbelt (drawn 12 m beside its carpet) |
| Ragged | Double Take, Triple Take | Home Run (its place came from the same photo test, and the laser ground is smoother under the moved line; staying it would lie on Showoff), Rags to Riches (a 40 m piece between two OpenStreetMap runs, only in the config; it meets both within 0.1 m) |

## The second group

| | Cannon | Wildcat | Bolton Valley | Pats Peak |
| --- | --- | --- | --- | --- |
| Base (live) | 1033b13c8426 | 90d6f414f6f2 | 16bef4faa4fc | 52da9b192fcd |
| Copy, `preview/saved/<id>-chk/` | 1834778f16cf | 2958fed74ab7 | a020465ba140 | b773aafe38af |
| Moved back by (east, north) | 0, -9 | -9, 3 | 12, -3 | 15, -3 |
| Climbing along all runs | 39 to 36 m | 41 to 29 m | 25 to 24 m | 4 to 1 m |
| Joins that became a short walk | 2 | 0 | 1 | 6 |
| Trips compared, lost | 612, 0 | 112, 0 | 264, 0 | 924, 0 |
| Less ground above the level, trips (each) | 16 (9 of 46 m, 7 of 2 m) | 4 (69 m; v.1.3.0: 0) | 0 | 0 |
| More ground one level above, trips (each) | 0 | 0 | 0 | 0 |
| More ground two levels above | 0 | 0 | 0 | 0 |
| Over 5 minutes longer | 0 | 0 | 0 | 0 |
| Lost runs (`check_lost_runs.mjs`) | 0 of 114 | 0 of 55 | 0 of 83 | 0 of 45 |
| Top moves, base moves | 9 m, 9 m | 10 m, 9 m | 12 m, 12 m | 16 m, 16 m |

Steepest 30 m of a run, only where it passes a limit: Cannon's blue Banshee Lift Line 25.6 instead of 24.5 degrees, Wildcat's green Upper Polecat 18.0 instead of 17.9. None is a guess and none was changed.

| Map | Stays | Goes back with the map, and why |
| --- | --- | --- |
| Cannon | The Saddle (`way_pts`, laid on the ground), Lil' Bertha | - |
| Wildcat | Cat & Mouse (on the open slope, where the laser ground is smooth) | three Cat-Walk pieces (OpenStreetMap's own points, moved with the shift on purpose; now in the middle of the graded track again), Copy Cat (drawn as the lift line moved 38 m aside) |
| Bolton Valley, Pats Peak | none drawn | - |

## The last five

| | Hunter | Butternut | Mohawk | Ski Sundown | Whitecap |
| --- | --- | --- | --- | --- | --- |
| Base (live) | 90bac20d9fde | 79d2b32c4f3b | 9158fc039ac4 | no build mark (file ca714e7a5e6e) | 58db0f506884 |
| Copy, `preview/saved/<id>-chk/` | 1a97a7abbd90 | f112597fb636 | f1f33e807d85 | dc3e79dd5fac | affc943195c0 |
| Moved back by (east, north) | 6, -9 | 12, -3 | 18, -3 | 12, 3 | 12, -3 |
| Climbing along all runs | 40 to 24 m | 8 to 7 m | 2 to 2 m | 5 to 3 m | 51 to 24 m |
| Joins that became a short walk | 3 | 1 | 1 | 0 | 2 |
| Trips compared, lost | 924, 0 | 612, 0 | 364, 0 | 180, 0 | 264, 0 |
| Less ground above the level, trips (each) | 34 (51 m) | 0 | 0 | 0 | 0 |
| More ground one level above, trips (each) | 27 (46 m) and 11 blue ones (28 to 39 m) | 0 | 0 | 10 (8 m; v.1.3.0: 8 to 18 m) | 0 |
| More ground two levels above | **11** (93 m; v.1.3.0: 171 m) | 0 | 0 | 0 | 0 |
| Over 5 minutes longer | 0 | 0 | 0 | 0 | 0 |
| Lost runs (`check_lost_runs.mjs`) | 0 of 78 | 0 of 20 | 0 of 29 | 0 of 17 | 0 of 53 |
| Top moves, base moves | 12 m, 11 m | see below | 4 m, 19 m | 13 m, 13 m | 15 m, 650 m |

- **Hunter, two levels above, accepted as a written exception for this map only:** 11 trips of a green skier from the top of the HP Poma lift. No
  green way leaves that top, in either map. They have 59 m less on foot or across open ground (802 to 743 m; v.1.3.0: 802 to 665 m). The app counts
  211 instead of 118 m of black (v.1.3.0: 289), but really only 28 m more black run (118 to 146 m): the other 65 m (v.1.3.0: also 78 m) are joins that
  were "across" before and now count as run, because a run comes before them. The way changes because the old crossing from Upper Highlands to the
  foot of Upper Hemlocks (66 m) is just over the app's limit of 25 degrees across the slope in its true place (25.04, before 24.4; 26.1 to 26.6 by
  the 1 m ground). The new one from the lift top to Upper Hemlocks (39 m) reads 24.3 degrees, before 26.9; 26.7 to 29.7 by the 1 m ground. Queue row 1546.
- **Hunter, one level above:** 34 green trips have 51 m less blue, for up to 311 m more across open ground beside Times Square and at most 3.6
  minutes. The 46 m more are on Belt Parkway, on which those 27 trips were already (and 2 of the 11 above).
- **Ski Sundown:** the 10 green trips have 69 m less on foot or across open ground. They come down Canyon Run and Exhibition as before, now 337 instead of
  295 m of the first and 34 m less of the second (v.1.3.0: 24 or 34 m less).
- **Whitecap:** the base point on the card moves 650 m, because the foot of the Main lift is now the lowest by one metre; the height stays 442 m. The forecast
  already used that point. No trip is more than 3.8 minutes longer.
- **Butternut:** the card and the forecast already had the true place, so their rows do not change.

Steepest 30 m of a run, only where it passes a limit: Hunter's blue Rip's Return 26.4 instead of 24.6 degrees. It is not a guess and was not changed.

| Map | Stays | Goes back with the map, and why |
| --- | --- | --- |
| Hunter | Park Avenue, Park Avenue West, Bucky's Run, Gramercy Park, KMC Drive, Milky Way, Belt Parkway Bypass, Woodstock Glades (Milky Way, Gramercy Park and Belt Parkway Bypass now end within 2 to 4 m of their neighbours, 11 to 13 m before) | HP Poma Lift (its top was set 1 m from the moved Upper Highlands), Macombs (staying, it would lie on Rip Van Winkle) |
| Mohawk | Back Bowl (drawn on 2026-11-18, two days before the map was moved), Ridge Run (drawn the same day, later moved 6 m on a photo). Indian Crossing is only in the config | - |
| Ski Sundown | Loop (drawn on 2026-11-18, before the map was moved; it now lies closer to Little Joe, Little Easy and Breezeway, and 8 m further from Gunbarrel) | - |
| Butternut, Whitecap | none drawn | - |

The laser ground does not settle these three short lines (50 to 116 m): it is a little smoother under the moved line at Loop and Ridge Run, and under the
line that stays at Back Bowl. The day they were drawn decides.

## State

All thirteen `shift_m` are out of the configs. The live maps are drawn without them.
Since 2027-01-01 the US aerial photos may be used again. Attitash, Bretton Woods, Cannon and Loon were looked at: without the shift every run lies in its cut (`aerial-check-us-1.md`). The other nine follow there.
