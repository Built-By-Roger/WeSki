# Aerial photo check, Japan, group 1: ten mountains (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. This week's comparison with each resort's own map was not repeated. **Five run lines were moved onto their own clear cut, on three mountains**; those three maps are corrected copies and are not live until pushed. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal).

How: every run and every lift end was looked at on the photo, with the line and without it, on squares of 1.5 km. The program also compared each run with the strip of open ground; the runs it flagged and most of those it could not measure were enlarged and looked at one by one ("Enlarged"). The year of a photo was found by comparing it with the yearly photo layers.

**The "Enlarged" numbers were corrected later on 2026-12-27.** The first version counted enlarged pictures that had been made, not those that had been opened. The missing ones were opened the same day and the numbers now count only runs that somebody looked at enlarged. At the first mountains of this group the runs to enlarge had also been picked by hand, fewer than the program flags: 99 flagged runs at Happo One, Ishiuchi, Furano, Kiroro, Tomamu and Teine had been seen on the squares only. They are enlarged and looked at now; no line had to be moved.

| Mountain | Live build | Photo of | Runs shown | Compared by the program | Enlarged | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hakuba Happo One (`hakuba-happo-one`) | 6155d373197e | 2021, one corner 2019 | 50 | 49 | 33 | 1 run, 1 link | 22 |
| Ishiuchi Maruyama (`ishiuchi-maruyama`) | 4b030a39b00f | 2022 | 46 | 34 | 32 | 0 | 14 |
| Furano (`furano`) | 7a45a8b56521 | 2009/2010, lower part 2018 | 64 | 48 | 43 | 0 | 10 |
| Madarao (`madarao-kogen-mountain`) | c6534161f30b | before 2007 in the middle, 2022 at the edges | 54 | 36 | 3 areas | 0 | 9 |
| Kiroro (`kiroro`) | 616b94f1f538 | 2025 | 41 | 30 | 27 | 1 run | 9 |
| Tomamu (`tomamu`) | d9886dd5e641 | 2017 | 37 | 34 | 13 | 0 | 7 |
| Sapporo Teine (`sapporo-teine`) | 29a3de695bb1 | 2016, lowest part 2025 | 21 | 19 | 9 | 0 | 12 |
| White World Oze Iwakura (`white-world-oze-iwakura`) | 41d9b5199e35 | 2019 | 17 | 16 | 6 | 3 runs | 11 |
| Sahoro (`sahoro`) | c0f8cec73473 | 2017 | 42 | 31 | 17 | 0 | 9 |
| Gransnow Okuibuki (`gransnow-okuibuki`) | 3adb2d0eb116 | 2022 | 18 | 15 | 10 | 0 | 11 |

No whole map was shifted. The best offset is 7 m or less on eight of them. At Happo One and Oze Iwakura it is 12 m to the north, but at Oze Iwakura the lifts lie exactly on their stations, and at Happo One the gain is small (0.522 to 0.545).

## Moved

Ends and joins stay where they were; only the line between them follows the cut. The score says how well a line sits in its cut (1 is best). The same lines are in each mountain's config (`way_pts`), so a rebuild keeps them.

| Mountain | Run | Level | Moved, mean / most | Score | Length | Climb |
| --- | --- | --- | --- | --- | --- | --- |
| Happo One | HAPPO PARKS (454576773) | red | 17 / 28 m | 0.35 to 0.53 | 487 to 486 m | 0.8 to 0.0 m |
| Happo One | the unnamed run that joins it (454576771): only its end was lengthened to reach the new line | red | | | 233 to 259 m | |
| Kiroro | Nagamine Course 2-C (327059672): its upper part crossed the forest beside its own cut | red | 17 / 59 m | 0.46 to 0.68 | 977 to 1018 m | 4.6 to 0.0 m |
| Oze Iwakura | リーゼンコース (503130219) | black | 12 / 17 m | 0.26 to 0.87 | 609 to 614 m | 0 |
| Oze Iwakura | チャンピオンBコース (503130225) | red | 9 / 15 m | 0.19 to 0.63 | 581 to 584 m | 0 |
| Oze Iwakura | ミルキーウェイ (503130223) | red | 8 / 20 m | 0.67 to 0.95 | 2935 to 2929 m | 0.6 to 0.3 m |

Trips between all lift tops and bottoms, both ways, all four levels, with today's app and with v1.3.0: none lost and none more than 5 minutes longer. No level was changed. (Corrected with group 2: the levels are given in the colours of the Japanese signs, green, blue, red, black; the first version of this page named them one step too easy.)

- **Happo One:** no trip has more ground above the skier's level.
- **Kiroro:** nine trips of an easy-run skier from the top of Nagamine No2 Express count more red ground (895 to 978 m on most, 3020 to 3103 m on one). It is the same red run: the old line lay in the wrong place, so the directions took a 97 m shortcut across the ground between two runs that is not counted. Accepted for that reason (2026-12-27): the true length of ground that was skied before counts now, and nothing lies two levels above the skier.
- **Oze Iwakura:** eleven trips of an easy-run skier to the bottom of ミルキーウェイロマンスリフト count 1 m more red ground, because the line is measured a little differently.

## Left uncertain

- **Happo One:** Omusubi (822608906, expert) crosses a bowl of scrub with no cut. セントラルコース (454576786, black) leaves its wide cut for about 250 m and swings through the wood under the lift, where no clear lane is seen; another run of ours follows the cut itself. An unnamed blue link (454576781) crosses about 250 m of wood between two openings, and Olympic DH women (1560753380, red) about 100 m, both with no cut to be seen. The lower bends of the winding road (454576793) can only partly be seen in the forest.
- **Ishiuchi Maruyama:** メルヘンコース (226377952, 504529039) lies up to about 20 m beside its mountain road. 林間コース (9000000002) follows a forest path that is only partly seen. Devil Down (504529063) follows the wooded edge of its slope, 10 to 20 m from the middle.
- **Furano:** the last 350 m or so of Challenge (507273134) are in forest with no clear cut. Furikozawa (667069893) lies in a long tree shadow at the edge of its strip.
- **Madarao:** the photo of the middle is older than many of the runs there, so **the middle could not be checked**. World Cup (1558725754, 270 m) runs through trees; Sky Love and Adventure Aisle have no cut of their own.
- **Kiroro:** Asari Panorama (327028789) lies up to 34 m beside a clearly visible road in its lower bends. A line on the road was tried and not kept: the program's check refused it (score only 0.01 to 0.04, climb 1 to 4 m). Queue row 1096. Gateway Course (1495962108, green, 966 m) runs mostly through trees with no visible cut. Powder Ride (1364659217) is open scrub.
- **Tomamu:** in 2017 the hotel village was still being built, so Hotalu Street (912882840) and the lower end of Fairy Woods (912882835) show no cut. Forest Maze (921870263) and Bird Watcher (922436139, 922436140) are tree runs.
- **Sahoro:** an unnamed green link (327565021, 264 m) goes through forest with no cut in 2017.
- **Okuibuki:** アルペンコース (452328487) lies up to 16 m beside its road for about 150 m. Too little to be sure of on a narrow road, so it was left.
- **Teine and Oze Iwakura:** nothing.

A missing cut hides nothing here: every run and lift above stays on the map.
