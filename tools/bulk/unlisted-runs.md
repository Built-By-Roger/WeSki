# Runs we show in an easy colour that are not on the resort's list

A run the resort's list does not cover keeps OpenStreetMap's rating, which nobody has compared with the resort. This
check lists the ones shown green or blue, named and unnamed, and compares each by place with the resort's own map.

## How to do it

1. `git fetch origin claude/hand-check-ne1 claude/hand-check-ne2 claude/hand-check-ny claude/hand-check-aerial`, then
   `python3 tools/bulk/unlisted_runs.py <id> ...` (maps pulled with `node tools/maps_r2.mjs pull <id>`, or
   `--maps=<folder>`). It lists the runs steepest first and leaves out hidden runs, runs under 100 m, runs under 15 %
   over their steepest 50 m, and every run that a ratings file on any of the four branches already settles.
2. Take only mountains whose resort map is already on your disk: current season first, then the mountains with the most
   runs. No new downloads.
3. Draw our lines with their numbers, open the resort's map, and find which name and colour is printed where our line
   lies. Match by lifts, neighbouring runs and junctions. **A steep run is only a hint; the map decides.** Look at the
   lines beside a suspect too.
4. The map does not draw the line, or not clearly: change nothing and write it down as not settled.

The script misses a run that takes the level of a similar name ("Lower Retirement" from "Retirement"): it counts as
covered. Compare by hand the green and blue names that are not on the list word for word.

Two limits:
- **A blind second reader for every change.** Give the reader the resort's map and a plan with the lines marked by
  letters, without our levels and without your own reading. Where the two readings differ, nothing changes.
- **Harder only.** Copies are made with `tools/correct_live.py`, compared with the live map on all fields before they go
  on the preview, and tested with `tests/connections*.test.js`. A run that should be easier waits for a rebuild.

Write the rating into `way_ratings` of `tools/official/<id>.json`, with the reason in `way_ratings_note` and an entry in
`changes`. A run that changes colour part way is cut at an existing junction: `split_ways` in `tools/resorts/<id>.json`,
and the same cut in the live copy, where the lower part gets the number 20000000000 + the way (Smugglers' Notch below).

Results go into one file per session, `tools/bulk/unlisted-runs-<session>.md`, so that nothing clashes. This page holds
the method and the first 20 mountains.

## The first 20 mountains

Read 2026-12-23. Every change was read twice, the second time by a reader who did not know the first
reading. Nothing was made easier.

**Wrong on 4 of 20.** Two were named runs the search listed; two were unnamed lines seen next to a suspect, which is why
the script now lists unnamed runs too.

| Mountain | Run | Ours | Resort's map | State |
| --- | --- | --- | --- | --- |
| Sun Peaks | 7 Mile Road (372682766, 3.6 km) | blue | orange ski-out line, no symbol; printed notice "for advanced skiers or riders" | black, live |
| Smugglers' Notch | Midway below Curley's Cutback (432 m of 84505600) | green | blue | run cut in two, lower part blue, live |
| Nax - Mont Noble | four unnamed pieces (828192274, 918328527, 918328529, 971378929) | blue | red | red, live |
| Zillertal Arena | four unnamed pieces (30292339, 130857907, 846964840, 239913981), 2.1 km and more | blue | dashed, printed "Skiroute" | ski route, live |

Right, or no level printed: Silver Mountain, Le Massif, Mount Ashland, Red Mountain, Mürren - Schilthorn, Adelboden -
Lenk, Powder Mountain, Sandia Peak, Arosa Lenzerheide, Monte Bondone, Whitefish, Sunrise Park, Pebble Creek, Zao Onsen,
Grandvalira, Nub's Nob.

Not settled, left as they are:
- Sun Peaks: the last 410 m of 7 Mile Road below the Burfield chair (1178206874) are not drawn on the map.
- Smugglers' Notch: the last 126 m to the Madonna lifts (904498968) are not clearly drawn, and the green Meadowlark
  ends on them too.
- Nax: Baby Dzorniva (918328530): settled later the same day, red (`unlisted-runs-ne1.md`).
- Mount Ashland (Boundary Line), Powder Mountain (Buckshot), Pebble Creek (Side Track), Nub's Nob (Jane O. Trail) and
  Red Mountain (Eureka!, Molly's): the name is not printed on the resort's map.
- Zao Onsen: three pieces carry the name "*" (488305000, 488305005, 488305033); drop it at the next rebuild.
