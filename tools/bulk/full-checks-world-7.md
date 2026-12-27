# Full hand checks, rest of the world: seventh group (#837)

Numbers 73 to 84 of `rest-of-world-to-check.md`. Nine mountains were compared with the resort's own current map or list: names, levels, lines, lifts and hidden runs. Two have no page we may or can read. Minowa (75) was done with Europe's last group (`full-checks-zzb.md`).
A second AI reader read the seven course maps without seeing our names, levels or conclusions; on every map two named lifts were compared first, so that no map was read the wrong way round. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Arai (`arai-snow`) | - | not possible: www.lottehotel.com refuses us (403) | everything |
| Solnechnaya Dolina (`solnechnaya-dolina-sunny-valley`) | - | not possible: dolina.su and www.dolina.su close the connection | everything; one more try later |
| Pine Beak (`sugadairakogen-pine-beak`) | the green run beside Family course had its name; eight runs had none | nine names; every level agrees or is harder on ours | row 1516 |
| Las Araucarias (`las-araucarias-formerly-llaima`) | six run names that the resort does not use or that stood on another run; no lift had a name | the resort's names on five runs and four lifts, a wrong name off one run; guess marks on Corniza and Ñirre, which we keep harder than the map | row 1514 |
| Vivaldi Park (`vivaldi-park-skiworld`) | "Ballards"; seven lifts without name and seats | Ballad; names and seats of the gondola and six chairs; every level agrees or is harder on ours | row 1515 |
| Miyagi Zao Shiroishi (`miyagi-zao-shiroishi`) | a red run was called Cコース, which is a course of 35 degrees; two runs were called "*" | エプロン (3 lines) and Pコース; seats of three chairs; all levels agree | - |
| Jundushan (`resort-beijing-050860`) | two chairs were drawn as gondolas | chairs; the levels agree with the resort's list. No course map found | row 1517 |
| Mount Dobson (`mount-dobson-field`) | Half Pipe, FIS Course, West Trail and East Trail are not names of the resort | Shirley Chute, Wagon Trail, Tekapo Trail, Kimbell Crossing, and Wagon Flat; every level agrees | row 1518 |
| Hakuba Iwatake (`hakuba-iwatake`) | **the common start of the two double-diamond runs DANGAN and Sonezawa was red**; seven runs had no name | black; seven names; the gondola is no longer called "Noah"; rescue number | row 1519 |
| Sugadaira Taro (`sugadaira-taro`) | four lifts had their old names; seven runs had none | the present lift names with seats; nine run names; every level agrees or is harder on ours | row 1516 |
| Kurumayama (`skypark-kurumayama-kogen-skypark`) | a black line of 374 m that neither the map nor the list shows | hidden; names right, every level agrees or is harder on ours | row 1520 |

## Levels changed

Harder:

- Hakuba Iwatake: 454682840 (347 m from the summit, no name), red to black. The inset of the summit on the resort's course map (https://iwatake-mountain-resort.com/wp-content/uploads/2026/02/2025_JAP_A4_ol_t_s.pdf, read 2026-12-27) draws DANGAN and Sonezawa with two black diamonds from there; it leads only to those two.

Easier: none.

Kept harder than the resort: at Las Araucarias, Corniza (366140814, black; blue on the map), Ñirre (366140809, black; green on the map) and 366140818 (blue; green on the map), all matched by place alone. The first two carry the guess mark. 366140818 does not: with the mark, two trips for a blue skier take 7 minutes longer.

## Hidden

- Kurumayama: 454326561 (black, 374 m). Not on the resort's course map 2026-27, not in its list with lengths, not found by the second reader. It ended without joining a run, and no run is lost without it.

Not hidden: 1561348617 at Kurumayama (green, 405 m), a link that is not on the map either. It is the way from スポーツマン to パノラマ. It has no guess mark: with one, green skiers would get 41 m more red and 51 m more on foot.

## Rescue numbers

- Hakuba Iwatake, read 2026-12-27, about 02:52 UTC, https://iwatake-mountain-resort.com/wp-content/uploads/2026/02/2025_JAP_A4_ol_t_s.pdf: "パトロール TEL:0261-72-6706".

Sugadaira: the map prints telephone numbers beside its patrol centres, but it is older than the present lift names, and the resort's own page gives one of the numbers to a rental shop. No number is used. None was found on the pages of the others; the map of Kurumayama marks the patrol with a cross only.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0, the same with both unless said; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`.

| Mountain | Copy | Trips lost | Trips | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Pine Beak | `preview/saved/sugadairakogen-pine-beak-chk/` | 0 | 264 | none | none | none |
| Las Araucarias | `preview/saved/las-araucarias-formerly-llaima-chk/` | 0 | 112 | none | none | none; for a black skier 4 trips have up to 42 m more on foot |
| Vivaldi Park | `preview/saved/vivaldi-park-skiworld-chk/` | 0 | 480 | none | none | none |
| Miyagi Zao Shiroishi | `preview/saved/miyagi-zao-shiroishi-chk/` | 0 | 112 | none | none | none |
| Jundushan | `preview/saved/resort-beijing-050860-chk/` | 0 | 924 | none | none | none |
| Mount Dobson | `preview/saved/mount-dobson-field-chk/` | 0 | 112 | none | none | none |
| Hakuba Iwatake | `preview/saved/hakuba-iwatake-chk/` | 0 | 612 | none | none | none; for a red skier up to 64 m more on foot (23 trips), with v1.3.0 up to 141 m (22 trips): round the start that is now black |
| Sugadaira Taro | `preview/saved/sugadaira-taro-chk/` | 0 | 364 | none | none | none |
| Kurumayama | `preview/saved/skypark-kurumayama-kogen-skypark-chk/` | 0 | 180 | none | none | none |

Two things were tried and left out because they made trips worse: the chairs of Vivaldi going up only (row 1515), and the right riding time of Jundushan's chairs (row 1517).
