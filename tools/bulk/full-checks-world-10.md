# Full hand checks, rest of the world: numbers 109 to 120 (#837)

All twelve were compared with the resort's own current map and list. A second AI reader read seven maps (Shimokura, Iizuna, Megahira, Minenohara, Nayoro, Valdelén, Kyowa) without seeing our levels or conclusions; none is mirrored. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Nango (`aizukogen-nango`) | no run names; the 1st pair lift only went up; "No. 5 Paid Lift" | names, two for the long green run; also down; Pair | rows 203, 1855 |
| Fu's (`fu-s-snow`) | no names, no seats | both; all levels agree | row 1848 |
| Shimokura (`hachimantai-shimokura`) | the green link from the 2nd pair lift was red with a guess mark; no names | green; names | row 1849 |
| Iizuna (`iizuna-higashi-kogen`) | the forest course and the end of the beginner course were red; no names, no seats | blue; green; both | row 1855 |
| Koide (`koide`) | no names | names; all levels agree | 627198690 stays a guess |
| Megahira (`megahiraonsen-megahira`) | 48 m of the downhill course were red; no names; three runs in one line each | black; names; cut where the name changes; 4 seats | rows 823, 842 |
| Minenohara (`minenohara-kogen`) | スカイ began 200 m too high, at a lift that is gone; no names | hidden above the start; names | row 1850 |
| Nayoro (`nayoro-piyashiri`) | no names, no seats | both; no level changed | row 1851; row 835 done, see below |
| New Greenpia (`new-greenpia-tsunan`) | no names | names; all levels and the closures of this winter agree | rows 857, 1852 |
| Valdelén (`valdelen`) | - | nothing changed: all levels agree, the map gives no names | row 1853: a lift to ask the resort about |
| Fukui Izumi (`fukui-izumi`) | no names; the quad was called Lift; no seats | all three; all levels agree | row 145 |
| Kyowa (`kyowa-snow-park`) | no names, no seats; a guess mark on the beginners' run | both; the mark is gone | rows 1854, 1855 |

## Levels changed

Harder:

- Megahira (https://www.megahira.co.jp/ski/map/), ダウンヒルコース: the first 48 m of 451787830 below the join with 451787829, red to black. The black line of the map runs on that far past the join; both readings.

Easier, both readings sure:

- Shimokura (https://www.hachimantai.co.jp/winter/shimokura/course/): 871517220, the 157 m link from the top of the 2nd pair lift to シルキー, red to green. Steepest 30 m: 20 degrees.
- Iizuna (https://iizunaresort.com/gerende/): 6 フォレストコース (455564550, 953 m), red to blue: green on the map, 初・中級 in the list, which is blue by our rule. Steepest 30 m: 16 degrees. The second reader was sure of the course, but not whether course 3 (red) goes on over the first 95 m; the map starts course 6 at the same height as the beginner course 7, so the whole line is blue.
- Iizuna: the last 176 m of 455564542, below the join with 455564538, red to green: 7 初心者コース. Course 4 ends at that join on the map. Steepest 30 m: 15 degrees.

Kept although a source is easier: Nayoro 513101459 (row 1851), Shimokura 871517222 (row 1849), Kyowa 505838217 (red on the map, black in the list).
Noted: the first quarter of リンクス at Minenohara (502981073, green) is drawn as グライド (advanced) on the map; it is the beginners' only way to their course and at most 8 degrees steep, so it stays green, as decided on 24 December.

## Hidden

- Minenohara (https://minenoharakogen.com/gelande/): the upper 201 m of 502981072. Not on the map, not in the course list, and the second reader starts スカイ lower. They only led down from the lift that is hidden already; the safety report for 令和8年度 calls it "イエローリフト（停止中）".

- Palcall (number 97, https://palcallresort.com/course-guide/): the lift 92183478 (第5カルテット), 502983736 (748 m) and the last 451 m of 502983737, below the foot of B-3. Not on the map of October 2026, not in the lift status list, not in the safety report 令和7年度, and the second reader did not find them. B-3 and B-4 now end in a walk to the gondola: 384 m with 4 m of climb from the foot of B-4, and from the foot of B-3 first 111 m back up to it (14 m of climb). The map draws one open, skiable area inside the boundary from there past the hotel to the gondola. Trips: of 180, the 36 that begin or end at the foot of the hidden lift are gone, and 4 of a green skier to its top now lead over 1,204 m of red; no other trip changes for the worse. `check_lost_runs`: 0 lost, 0 with no way off.

## Rides down

- Nango, 1st pair lift: "第1ペアリフト（B線） 下りも利用可（無料）" and "第1ペアリフトは下りが無料でご乗車可能なのでどうぞご利用ください。" on https://www.nango-ski.com/gelande/, read 2026-12-27, about 03:24 UTC.

## Rescue numbers

None found: no page or map of these resorts read here prints a number for accidents, apart from Shimokura's (`full-checks-world-9.md`).

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0, the same numbers with both; the copies are made from the live maps of 2026-12-27. No trip is lost and none is over 5 minutes longer. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`.

| Mountain | Copy | Trips | Ground above the level |
| --- | --- | --- | --- |
| aizukogen-nango | `preview/saved/aizukogen-nango-eu/` | 60 | same |
| fu-s-snow | `preview/saved/fu-s-snow-eu/` | 60 | same |
| hachimantai-shimokura | `preview/saved/hachimantai-shimokura-eu/` | 60 | same |
| iizuna-higashi-kogen | `preview/saved/iizuna-higashi-kogen-eu/` | 60 | 8 trips with less; 2 with more: a blue skier from the top of the 4th pair lift to the foot of the other two has 570 m of black instead of 534 m. Before, directions left course 1 half way and crossed 158 m of snow without a run; now they follow course 2 all the way and are quicker (5.4 instead of 5.7 minutes) |
| koide | `preview/saved/koide-eu/` | 60 | same |
| megahiraonsen-megahira | `preview/saved/megahiraonsen-megahira-eu/` | 60 | same |
| minenohara-kogen | `preview/saved/minenohara-kogen-eu/` | 24 | same |
| nayoro-piyashiri | `preview/saved/nayoro-piyashiri-eu/` | 60 | same |
| new-greenpia-tsunan | `preview/saved/new-greenpia-tsunan-eu/` | 24 | same |
| fukui-izumi | `preview/saved/fukui-izumi-eu/` | 24 | same |
| kyowa-snow-park | `preview/saved/kyowa-snow-park-eu/` | 24 | 2 trips with less |

The number of runs on the cards of these mountains and of numbers 61 to 72 and 97 to 108 is counted again (`tools/shown_counts.py`): runs count by name, and most had none.

## Nayoro, second change (2026-12-27): the summit run goes round the bank

樹氷コース 513101460 (green) was drawn straight over a bank of 47 degrees inside the closed area. Its first 282 m are replaced by 593 m that loop round the bank to the north: steepest 30 m 15.9 degrees, 1.8 m of climb. The resort gives 700 m and 15 degrees for the course, and draws it there. The walk to the peak 九度山 now starts at the top of the 3rd pair lift (140 m). Everything else is as on the live map (build 96fdbd8cbfca); the copy is build a9c261d5be74.

Both directions (today's and v.1.3.0): 60 trips, none lost, none harder, none over 5 minutes longer; no run lost. Hiding the piece, or showing it black, would each have sent a green skier down 357 m of black from the summit.

Not sure: the photo shows open grass, not a marked course. Where the line can be 20 to 30 m off is in the config (`way_pts_note`).
