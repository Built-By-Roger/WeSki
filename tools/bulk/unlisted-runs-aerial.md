# Runs shown green or blue that no resort list covers: this branch's mountains

2026-12-23. Method and script: `tools/bulk/unlisted-runs.md` and `unlisted_runs.py` on claude/hand-check-ne1. No downloads:
only maps already on disk. The script listed 134 mountains, 106 of them with such runs (863 in all). Looked at first: runs
that continue or run beside a harder one, then the long and steep ones on the mountains whose map was on disk. This is not a
line-by-line check of all 863.

## Too easy: changed

Read by two readers. The second got the resort's map and a plan with lettered lines, without our ratings, and agreed on all.

| Mountain | Line | Ours | Resort's map |
| --- | --- | --- | --- |
| Sugar Bowl | Disney Return, 879926751 (777 m) | green | "Disney Traverse", blue square |
| Mount Washington Alpine | Lower Retirement, 1357138167 (256 m) | blue | black line; the list had only "Retirement" (blue), and the loose name match passed that on |
| Mount Washington Alpine | East Spring Road, 1448121209 and 1464886523 | green | blue line without a name |
| Pajarito | unnamed, 983732418 (192 m, 39 %) | blue | left branch of "Three Fingers", black |
| Banff Sunshine | unnamed, 842310497 (466 m, 35 %) | green | "To Goat's Eye", blue line; the ratings file is on claude/hand-check-ne2, which takes it |

## A second kind of mistake: a level taken over from a shorter name

`official_ratings.py` drops words such as Upper and Lower, so a run missing from the list can take the level of a run with a
similar name. The script does not show these, because they count as covered. All green and blue runs with a name that is not on
their list word for word (163 on the 134 mountains) were compared with the lists and the files' notes, not each one on its
map: only Lower Retirement was found wrong. Mammoth's Lower Dry Creek
and Lagazuoi - Col Gallina looked wrong and are right (the first has its own entry, the second is blue on the map).

**Second check, same day, all levels** (`tools/bulk/part_names.py`, every live map with a ratings file): the match itself never
gave one part the level of another part; it refuses Upper against Lower. Two other causes were found: a part that is missing from
the list takes the level of the plain name (Lower Retirement), and one line of ours can hold two runs of the list. The script
marks 25 runs as easier than another listed part.

| Run | Result |
| --- | --- |
| Sleepy Hollow, Alta (564199044) | wrong: the first 460 m are Upper Sleepy Hollow, black (Alta's own map, two readers); whole line black in the copy. The entry goes into the file on claude/hand-check-ne2 |
| Devil's Draw, Kirkwood (249120428) | wrong: holds Upper Devil's Draw, black on the resort's list; 34 to 55 % near the top; in the copy the line is cut at the junction with Happiness is: black above, blue below (row 454 of the rebuild queue) |
| Deadspike, Purgatory (52174208) | right: the line bends to Hermosa Parkway like the resort's blue run. Black Lower Deadspike is not on our map |
| Alpine Bowl, Palisades (909851433 and its two branches) | right: the blue run starts at the chair, Top Alpine Bowl is above it |
| Lower Road Runner, Mammoth; Log Chute, Snow Summit | right: the list or the file's note covers each half |
| Os, Grandvalira (four ways); Catwalk - Lower, Killington; Lower Spillway, Sugarloaf; Middle O'Henry, Mount Washington; Latigo-Upper, Beaver Creek; Lower Black Beauty, Black Mountain; Upper Parkway, Winter Park; Broadway, Hunter; Cirque Trail, Alta; East Bowl, Rotarun | runs of their own on our map, beside or below the harder part. Compared by name, place and slope only, not on the resort's map |
| White Lightning, Arizona Snowbowl; Moonshine, Apache; Spielboden, Saas-Fee | sent to the sessions that have these mountains |

Parts rated by a plain name: 140 runs on all mountains, 45 of them on this branch's 134. The 24 green and blue ones were in the comparison above; the other 21 (red, black, double black) were measured on our terrain: none is out of line with the one rating the resort's list gives the whole run (steepest: Jackson Hole's Upper Kemmerer, 50 % on average, black). They were not read on the resorts' maps again. The rest belongs to the other sessions.

## Looked at, right

- Beaver Mountain 317588784; Golm 554715801, 98515388 and the blue 1; Fernie's branches of Meadow; Jay Peak 236340584
  (between blue runs); Mount Washington's Sunvitation (lower part of Invitation, blue).
- Tignes - Val d'Isère: Glacier at Solaise (blue; the red Glacier is the one on the Grande Motte), the lower part of La Verte.
- Werfenweng, lower IKARUS Talabfahrt: the map turns from red to blue on the way down, as ours does; whether at exactly the
  same height cannot be seen.

## Looked at, not settled: nothing changed

- Not drawn, or drawn without a sign, on the resort's map: Lost Trail (Lynx, Ice Tea, Bill's Run, Speedway, Elk Point Trail);
  Sugar Bowl (LP Fingers, Chase Ridge, Cat Walk); Mammoth (East Bowl, Powder Bowl); Mount Washington's two flat ways in the
  Outback (1376658296, 1376658295); Beaver Mountain 1030460245; Bromont 355190675; Pajarito 1122186316; Grand Targhee's
  links; the side lines of Palisades' Snow King.
- Short links of 110 to 280 m on the French maps (Courchevel, Tignes): a painted map does not show them.
- No map on disk: Deer Valley (Daly Runout, Home Run), Lake Louise, Lautrenoe at Snowbird, Val Thorens, Alpe d'Huez,
  Oberwiesenthal, Arena Platos, La Clusaz and others. Not looked at.
- Terrain parks carry no rating and were left out.
