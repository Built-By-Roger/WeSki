# Paths through a low point, drawn as two pieces that both run down to it (2026-12-23)

Found first at Gerlitzen, Monte Pora and Passo Stelvio (`reach-ne2.md`). The build turns every line whose far end is more than 3 m higher than its
start (`tools/build_data.py`, where `trails` are made). A path that dips and climbs out again, mapped in two pieces, so becomes two runs
that meet at the bottom, and no run leads out.

## The search

All 1,251 live maps with runs or lifts apart from Jay Peak, by script, on the maps' own terrain. A piece counts when it is up to 1.5 km long, its ends differ by at most 35 m, skiing it
the other way climbs at most 35 m, another run ends within 80 m of the same point at the same height, no run goes on and no lift starts there, and at its upper end a
run goes on or a lift is near. That gives 142 places on 90 maps; nearly all are ordinary (two runs that end at a village, a lift, a road).
Kept were those where the directions find no way out for the run that ends there: 6. A second, looser pass (ends within 100 m, no condition on the upper
end) gave 37 pieces on 21 maps. All of these were looked at on a plan with height lines.

## Clear

| Mountain | Runs | What the plan shows | What the rebuild should do |
| --- | --- | --- | --- |
| gerlitzen-alpe | 1587206563 Skiweg, 69132082 Skiweg | way back from Skiroute 31 to the Neugarten runs, 663 m, 28 m of climb after the low point (already reported) | turn 69132082 round |
| monte-pora | 847819034, 885984537 Raccordo Pozza | one path, 18 m of climb (already reported) | turn 847819034 round |
| passo-stelvio-stilfserjoch | 1416718194 | last piece to the Trincerone lift, 23 m of climb (already reported) | turn 1416718194 round |
| **marmolada** | 1418125082 and 1418965356 Serrai di Sottoguda | the gorge road down to Sottoguda, one line in eleven pieces from west to east; in the narrow gorge the 30 m terrain is too coarse and shows a hill of 25 m that a road there cannot have, so the 206 m piece was turned the wrong way | turn 1418965356 round (west to east, like the others); close the gap of 38 m between 255459635 and 1531722954 |
| **silver-star-mountain** | 874477388 and 1027262809 Criss Cross | one run; the last 228 m climb 9 m to the houses beside Attridge Run Out | turn 1027262809 round |

## Not clear

| Mountain | Runs | What the plan shows |
| --- | --- | --- |
| beaver-creek-arrowhead-mountain | 779439393 Tall Timber (down 58 m), 779439394 Home Fire (down 29 m) | both start at the ridge runs and meet at a point 2,498 m high below the houses, where nothing goes on. Either Home Fire is a way back up (33 m of climb in 364 m) or a last piece is missing: needs the resort's map |
| 4-vallees-verbier-la-tzoumaz-nendaz-veys | 1594517690 La Meina, 1594517692 Les Chottes | both run down to the same place at 2,125 m; a link between two runs (36 m of climb) or a missing piece below: needs the resort's map |
| kronplatz-plan-de-corones-kronplatz-plan | 1580241667, 150413423, 1580241670 (run 0) | three pieces of run 0 end at 1,480 m in the middle of the slope: no dip, the run's lower part is missing |

## Looked at and fine

Two runs or paths that end at houses, a road or a car park, or a run that goes on in small steps: morin-heights, corvatsch-furtschellas (Hahnensee), val-thorens,
montgenevre, killington (Sunrise Trail), vallter-2000, kitzski (Pengelstein Süd), scopello (Rientro Capricorno), alta-snowbird, verbier (L'Eteygeon), belvedere (Rodella 3).
Already in `reach-ne2.md`: hochwang, les-karellis, saint-luc-chandolin.

## Could the build settle this by itself?

Proposal only, nothing was changed.

1. **Keep the mapper's direction in this one case.** Mappers draw a run in the direction it is skied, and the build has that direction before it turns the line. It could leave a line as
   drawn when all of these hold: the far end is 3 to 35 m higher; its start is a point where another run ends; no other run goes on and no lift starts there; at its far end a run goes on or
   a lift starts. Not tested: the mapped direction is not in the finished maps, and OpenStreetMap downloads are paused. It should first be tried on the five clear places.
2. **Do not do it from the shape alone.** By shape there are 142 places and only 5 are clear, so a rule without the mapped direction would turn runs that are right.
3. **Until then a warning in the gate** for a place that meets the conditions and where directions find no way out (6 places today), plus a setting for the resort config such as
   `keep_direction: [way]` (new, does not exist yet), so that a person decides once and rebuilds keep it.
4. A two-way path is the better answer where skiers really use it both ways. Nothing on our maps says so for any of the five.

How bad it is today: directions may climb back up a run by up to 25 m in all (normal setting) where it is not steeper than 15 %, so some of these are passable already. The three that were
found first came up because the check for ways out counts skiing and short walks only.
