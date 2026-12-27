# Full hand checks, rest of the world: first group (#837)

The first twelve mountains of `rest-of-world-to-check.md`. Names, levels, lifts and hidden runs of eight of them were compared with the resort's own current map and list; the other four have no site we may read, so they stay as they are.
A second AI reader read three of the maps (Numajiri, Sapporo Bankei, Sobolinaya) without seeing our names, levels or conclusions; at Antillanca the earlier blind reading (24 and 26 December) was used. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Aomori Spring (`aomori-spring`) | - | not possible: robots.txt of aomorispring.com is no robots.txt, princehotels.co.jp is closed | levels rest on a copy of the resort's 2026 map at skimap.org |
| Gubaha (`gubaha`) | - | not possible: www.gubaha.com gives no robots.txt, go-gu.ru refuses (403) | levels read 2026-12-22 |
| Sobolinaya (`sobolinaya`) | **the snow park was black, the resort marks it as a route for off-piste descents**; Западная was red; two names and two lift names wrong | snow park is a route, Западная blue, a branch of 10 Пологая blue instead of green; Президентская, Сноупарк, ППКД, Склон обучения | row 1801 |
| Dynaland (`dynaland`) | **directions let people ride four lifts down**, which the resort does not allow; ラピッドコース | lifts only go up; ラビットコース; α lift has 4 seats | row 1802 |
| Kandatsu (`kandatsu-kogen-kandatsu-kogen-suki-ba`) | A lift without a number of seats | 2 seats; all 16 levels agree | - |
| Sapporo Bankei (`sapporo-bankei`) | **two lifts that are not in use** (Green Pair, West Single); Green A is the resort's Green B | both lifts hidden; Green B | row 1803 |
| Antillanca (`estacion-esqui-antillanca`) | five names on the wrong runs; Pony was two levels too hard | Pony (easiest), Huiña, Araucano, Bosque, Flecha. Rescue number added | row 1804 |
| Honokidaira (`honokidaira`) | four lifts with a wrong or no number of seats | seats; every level agrees | row 1805 |
| Hodaigi (`hodaigi`) | - | not possible today: robots.txt of www.hodaigi.jp sends on to another address, so our tool says stop | levels read on its site 2026-12-23 |
| Myoko Suginohara (`myoko-suginohara`) | - | not possible: princehotels.co.jp is closed | levels rest on a copy of the resort's map at skimap.org |
| Numajiri (`numajiri`) | **four lifts and seven runs that are not on the resort's map any more**; the summit was 171 m too high; old names | they are hidden; summit 1,045 m; 第3ペアリフト, 一本松クワッドリフト, 一本松林間コース | row 1806 |
| Aizu Kogen Daikura (`aizu-kogen-daikura`) | one lift without a number of seats | 春木沢 has 3 seats; every level is the same or harder | row 1807 |

Harder:

- Sobolinaya: 14 Сноупарк (449058988), black to route: the dot on the resort's 2026 map is "маршрут для внетрассовых спусков". 146493426, green to blue: a branch of 10 Пологая, blue on the map, "Средняя" in the list (the same level in directions).

Easier:

- Sobolinaya: 3 Западная (1471091060), red to blue. Blue on the 2026 map, "Средняя" in the list, blue for the second reader. Steepest 30 m: 14 degrees.
- Antillanca: Pony (1412277230), two levels easier. Green on the 2026 map and "Pony Verde" in the piste report: two sources of the resort. Steepest 30 m: 12 degrees. The earlier blind reader put Pony on this line too.

Hidden:

- Sapporo Bankei: Green Pair (264880750) and West Single (264880747). Not on the current map, not in the safety report 2025-26, which lists every lift; the second reader found neither.
- Numajiri: lifts 第1, 第2, 第5 and 第6. Not on the 2026-27 map or list, not in the safety report 2025-26; the second reader found none of them. The runs 女坂, 男坂, チビッコ, カモシカ and 白糸: the second reader found none of them. カラマツ, an unnamed piece (254093674) and アカマツ above the quad's top: no graded run is drawn there. The second reader was unsure whether some of these lines belong to area 11, リスの森, a park for snow vehicles and snowshoe walks. No lift in use leads to them, so they are hidden too. Also hidden: the 50 m of しらかば above the quad's top.

Not hidden: アカマツ below the quad's top (297 m) at Numajiri, which leads to courses 1 to 4 (the map draws the park line 8 there).

Kept although the resort's green is easier: 一本松 254093636 at Numajiri (red on ours; course 5, green, follows it only in part) and Center A, B and C at Sapporo Bankei (a green and a pink half in the resort's table).
Kept without a source: Green Forest at Sapporo Bankei (1080146818, green, steepest 30 m 27 degrees). It could not be placed on the resort's map. A guess mark or a red would send a green skier from the top of East Pair over 201 m of red and 5 m more of black, so it has no mark.

## Rescue numbers

- Antillanca, read 2026-12-27, about 01:36 UTC, https://antillanca.cl/reporte-de-pistas/: "Patrulla y emergencias (64) 261 2070" and "Patrulla y enfermería (64) 261 2070 Operativa".
- Sobolinaya: the map prints only the general dispatcher of the town, "Единая дежурно-диспетчерская служба 8 (39544) 5-30-74, 5-10-01". It is not a ski patrol, so it is not in the app.

No new number found for the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`.

| Mountain | Copy | Trips lost | Trips (today / v.1.3.0) | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Sobolinaya | `preview/saved/sobolinaya-eu/` | 0 | 364 / 364 | 19 trips | none | none |
| Dynaland | `preview/saved/dynaland-eu/` | 0 | 180 / 180 | none | 5 trips for a green skier from the top of the γ lift: 0 to 154 m or 142 to 297 m of red, because the lift may not be ridden down | none |
| Kandatsu | `preview/saved/kandatsu-kogen-kandatsu-kogen-suki-ba-eu/` | 0 | 264 / 264 | none | none | none |
| Sapporo Bankei | `preview/saved/sapporo-bankei-eu/` | 0 | 264 / 264 | none | only to the top of the hidden Green Pair, today's directions: 9 trips (green up to 27 m of black, blue up to 25 m) | none |
| Antillanca | `preview/saved/estacion-esqui-antillanca-eu/` | 0 | 180 / 180 | 26 trips | none | none |
| Honokidaira | `preview/saved/honokidaira-eu/` | 0 | 112 / 112 | none | none | none |
| Numajiri | `preview/saved/numajiri-eu/` | 44, all from the top of the hidden 第6 lift | 264 / 264 | none | 1 trip, from the hidden 第1 lift (37 m of red) | 88, all from or to a hidden lift |
| Aizu Kogen Daikura | `preview/saved/aizu-kogen-daikura-eu/` | 0 | 264 / 264 | none | none | none |

Numajiri's summit moves from 1,216 to 1,045 m: the mountain list, the forecast catalog and its measuring stations are corrected here, so its map must wait for the merge.
