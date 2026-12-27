# Aerial photo check, Japan, group 3: ten mountains (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. The comparison with each resort's own map was not repeated. **Six run lines were moved onto their own clear cut, on five mountains**; at one of them, Okushiga Kogen, two chairs also got their real speed. Those five maps are corrected copies and are not live until pushed. Pippu counts as "edges only", because its photo is older than many of its runs. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal).

How: as in group 1 (`aerial-check-japan-1.md`). Every shown run and every lift end was looked at on the photo, with the line and without it, on squares of 1.5 km; runs the program flagged, and most of those it could not measure, were enlarged and looked at one by one.

**The "Enlarged" numbers were corrected later on 2026-12-27.** The first version counted enlarged pictures that had been made, not those that had been opened. The missing ones were opened the same day and the numbers now count only runs that somebody looked at enlarged. No line had to be moved.

| Mountain | Live build | Photo of | Runs shown | Compared by the program | Enlarged | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pine Beak (`sugadairakogen-pine-beak`) | 3c1c607dcdc8 | 2024 | 28 | 24 | 20 | 1 | 6 |
| Sapporo Bankei (`sapporo-bankei`) | a76425ce0297 | 2021 | 28 | 20 | all 28 | 1 | 4 |
| Yokoteyama (`shiga-kogen-yokoteyama`) | 5ba60ded7b81 | 2022, the south edge older | 23 | 16 | 13 | 0 | 7 |
| Okushiga Kogen (`shiga-kogen-okushiga-kogen`) | f77dd336e27e | 2022 | 29 | 22 | 15 | 1 | 5 |
| Karuizawa Prince (`prince-hotels-and-resorts-karuizawa`) | df73c83a80fe | 2019, one corner 2018 | 20 | 19 | 19 | 0 | 8 |
| Sugadaira Davos (`sugadaira-kogen-davos-hill`) | 5fe0742d3ef4 | 2024 | 26 | 22 | 15 | 0 | 6 |
| Sugadaira Taro (`sugadaira-taro`) | 64c1991121cb | 2024 | 21 | 19 | 14 | 2 | 7 |
| Kandatsu (`kandatsu-kogen-kandatsu-kogen-suki-ba`) | 061b91ed339d | 2022, the east side 2019 | 24 | 20 | 16 | 0 | 6 |
| Pippu (`pippu-slopes-pippu-sukijo`), **edges only** | d7c7d73c4be3 | **west half 2013, east half older than 2007** | 28 | 16 | 25 | 0 | 4, one of them not on the photo yet |
| Yuzawa Kogen (`yuzawa-kogen`) | 904dd50ffcb8 | 2022 | 21 | 16 | 17 | 1 | 6 |

**Pippu is not counted as done.** On the photo of its east half the line and the top station of the 6th lift do not exist yet, and that lift's runs (Dynamic, Family, Strawberry A and B, lower Strawberry) cross young forest without a cut. The photo is older than the runs, so it says nothing about them.

No whole map was shifted: the lifts lie on their stations at every one of the ten.

## Moved

Ends and joins stay where they were; only the line between them follows the cut. The score says how well a line sits in its cut (1 is best). The same lines are in each mountain's config (`way_pts`), so a rebuild keeps them.

| Mountain | Run | Level | Moved, mean / most | Score | Length | Climb |
| --- | --- | --- | --- | --- | --- | --- |
| Pine Beak | ポールバーン (1257259818) | red | 9 / 17 m | 0.34 to 0.63 | 407 to 423 m | 0 to 0.5 m |
| Sapporo Bankei | Orange (1080149143) | red | 8 / 27 m | 0.38 to 0.61 | 840 to 833 m | 2.7 to 2.6 m |
| Okushiga Kogen | ダウンヒルコース山麓コース, the 中級 part (456113017) | red | 7 / 9 m | 0.05 to 0.45 | 192 to 196 m | 0 |
| Sugadaira Taro | 裏太郎チャレンジコース (1476844121) | black | 12 / 28 m | 0.09 to 0.18 | 332 to 340 m | 0 |
| Sugadaira Taro | Taro course (1476917823) | black | 5 / 10 m | 0.18 to 0.46 | 218 to 219 m | 0.2 to 0.4 m |
| Yuzawa Kogen | unnamed run (504419760), upper bend | black | 4 / 22 m | 0.61 to 0.72 | 589 to 576 m | 0 |

Trips between all lift tops and bottoms, both ways, all four levels, with today's app and with v1.3.0 (264 at Pine Beak, 112 at Bankei, 180 at Okushiga, 364 at Taro, 264 at Yuzawa Kogen): none lost, none with more ground above the skier's level, none more than 5 minutes longer. No level was changed.

## Two fast chairs at Okushiga Kogen

The resort's own site calls its 2nd and 3rd pair lifts 高速 (high-speed): its map prints "第2高速ペアリフト" and "第3高速ペアリフト" (okushigakogenresort.com, read 2026-12-27 07:32 UTC). The name is the only sign; no ride time or rope speed is printed. They now count 5 m/s: the 2nd (92190498) and the 3rd (92190503) take 300 and 103 seconds instead of 624 and 214.

## Left uncertain

- **Pine Beak:** アルプスコース (1257259816) lies up to about 12 m beside its lane, in the row of trees. A line in the lane was tried and refused by the check (score 0.09 to 0.09). Queue row 1099. Two forest links (1257259823, 1257259826) cannot be seen, and ドッグレッグ (1257259837) crosses about 100 m of trees between two clearings.
- **Sapporo Bankei:** the forest paths are under trees or in long shadow. An open strip about 60 m west of West forest has no line of ours: probably the missing West A (queue row 1803). At Green Forest (1080146818) only trees are seen, no cut (queue row 1808), and a green piece (1080146820, 144 m) crosses a wood with no cut to be seen.
- **Yokoteyama:** the 2nd Gelande (164014344) runs along the southern edge of its own wide cut, up to 25 m from the middle. A line in the middle was refused by the check (score 0.73 to 0.76 only); the old line is still in the cut. The middle of the Kumanoyu link (937404337) is hidden under trees.
- **Okushiga Kogen:** 林間コース (456113026) follows its road, partly under trees.
- **Karuizawa:** bare earth and snow strips, where the program sees little, so every run it measured was looked at by eye. One (503437715) crosses about 60 m of thin wood between two snow strips.
- **Sugadaira Davos:** mostly open fields. One run (1476917839) crosses about 150 m of wood; only the south end of its lane is seen.
- **Sugadaira Taro:** a link (1476917825) lies up to 8 m south of its gap; the better line was refused (score 0.23 to 0.23). Rabbit (1476135888) goes about 250 m through trees. The lowest 100 m of 日の出林間 (1476917826) lie in trees beside the run.
- **Kandatsu:** Super Antares (226376156, black) is under trees with no lane to be seen; the upper Milky Way (226378768, black) lies in deep shadow.
- **Yuzawa Kogen:** the green road 226377113 lies up to 25 m beside the road that is clearly seen on the photo. A line on the road was refused by the check (score 0.00 to 0.00), although the climb would fall from 8.8 to 0.7 m. Queue row 1098. One black run (504419759) crosses wood where only a zigzag path is seen; another (226378896) lies 8 to 10 m beside its narrow path in the trees.

A missing cut hides nothing here: every run and lift above stays on the map.
