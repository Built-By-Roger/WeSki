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

## Still to do

Hunter (being looked at once more), Butternut, Mohawk, Ski Sundown and Whitecap. Their configs keep the shift until their copies are made. No aerial photo has been compared: that waits for
the photo service.
