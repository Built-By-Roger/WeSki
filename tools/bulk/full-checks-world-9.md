# Full hand checks, rest of the world: numbers 97 to 108 (#837)

Ten were compared with the resort's own current map and list; two could not be read and stay as they are.
A second AI reader read the maps of Palcall, Itoigawa, Hachimantai Panorama and Ichirino and the rescue box of Takamine without seeing our levels or conclusions (the plans showed a few lift names). OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Palcall (`palcall-tsumagoi-hotel`) | D-4 was red; no names; two lifts no seats; the gondola only went up | green; the map's letters; 2 each; also down | row 1843: a lift that is probably gone |
| Yabuhara Kogen (`yabuhara-kogen`) | - | not read: its robots.txt sends on to another address | everything |
| Yuzawa Park (`yuzawa-park-yuzawa-paku-suki-ba`) | no names, no seats | both; all levels agree | row 1844 |
| Koumi (`chateraise-valley-koumi`) | no names; two runs in one line | names; cut at the top of the 4th lift; all levels agree | - |
| Itoigawa (`itoigawa-seaside-valley`) | the 6th forest course and the ridge link were red; the link was drawn uphill, so directions skied up 55 m; the steep top of 大会コース was red; no names, no seats | blue; green and downhill; black; names; 2 each | row 1845 |
| Mt. T (`mt-t`) | two names and one number of seats missing | both; all levels agree | row 843 |
| Hachimantai Panorama (`hachimantai-panorama-are`) | パノラマA was red all the way; no names, no seats | green below the start of パノラマB; names; 2 each; a guess mark on the run in the mountain-cart zone; rescue number | row 1846 |
| Seymour (`hakusan-senjo-onsen-seymour`) | no names; the 1st quad was called Lift and only went up | names; seats; also down; all levels agree | rows 824, 841 |
| Jeunesse Kurikoma (`jeunesse-kurikoma`) | no names | names; all levels agree | - |
| Ichirino (`sam-hakusan-ichirino`) | two easy lower parts were red; no names, no seats | green; names; 2 each | rows 822, 1847 |
| Takamine (`takamine-mountain-park`) | no names, no seats | both; all levels agree; rescue number | row 874 |
| Winghills (`winghills-shiratori`) | - | not read: its robots.txt answers with an error | everything |

## Levels changed

Harder:

- Itoigawa (https://seasidevalley.com/gelande/), the first 98 m of 455172552 (大会コース), red to black. The map draws the line red, but these metres lie in the 2nd slope, which the list calls 上級 with 38 degrees, and are 35 degrees steep on our terrain.

Easier, both readings sure:

- Palcall (https://palcallresort.com/course-guide/): D-4 (502983729, 295 m), red to green. Steepest 30 m: 20 degrees.
- Itoigawa: the 6th forest course (第6林間コース: 455172547, 240 m, and 1,073 m of 455172548), red to blue: green on the map, 初・中級 in the list, which is blue by our rule. Steepest 30 m: 12 and 17 degrees. The ridge link to the 3rd slope (449 m of 455172548), red to green, as drawn; 17 degrees.
- Hachimantai Panorama (https://www.hachimantai.co.jp/winter/panorama/course/): the 1,481 m of 871518225 below the start of パノラマB, red to green. Steepest 30 m: 14 degrees. The 168 m above stay red.
- Ichirino (https://www.sam-hakusan.com/ichirino/course/): らくらくコース（馬の背コース）, the 721 m of 452826534 below its second crossing under the gondola, red to green: 初級. Mean 6 degrees; steepest 30 m 30 degrees, only at the very end by the lift. あいあ～るゲレンデ下部, the last 110 m of 452826532, red to green: 初級. Steepest 30 m: 21 degrees.

Kept although a source is easier:

- Palcall, A-1 (502983739, red): red above, green below, but no junction where it changes. Row 1843.
- Takamine, the lower part of PANORAMA (503432036, black): row 874.

No guess mark although the map gives no level: the freestyle park at Seymour (452859420, red; the mark sent beginners over 203 m of black) and the two connecting courses at Takamine (503432041, 503432043, green; the mark sent beginners over about 300 m more of red).

## Hidden

Nothing. At Palcall the lift 92183478 and the ground below B-3 and B-4 are on none of the resort's pages, but hiding them would leave the two runs without a way off: row 1843.

## Rescue numbers

- Hachimantai Panorama and Hachimantai Shimokura: "緊急の連絡先（スキー場事務所） パノラマスキー場 0195-78-2577" and "下倉スキー場 0195-78-3456", printed on https://www.hachimantai.co.jp/winter/cmscontrol/wp-content/uploads/2026/12/gerenndemapu.jpg, read 2026-12-27, about 03:07 UTC.
- Takamine: "緊急連絡先 センターハウス TEL.0267-23-1714 / パトロール直通 TEL.080-5894-6398", printed on https://asama2000.com/wp-content/themes/asama/assets/img/slope/map_winter.jpg, read 2026-12-27, about 03:08 UTC. The app shows the direct line of the patrol.

## Rides down

- Palcall, gondola: "【ゴンドラ】・上り 8:15〜14:00 ・下り 15:15", "下り最終：15:15" and the price row "ゴンドラ券（片道）2,000円" on https://palcallresort.com/lifttickets/, read 2026-12-27.
- Seymour, 1st quad: "※第１リフトで下山可能。" at the beginners' ticket on https://www.sam-hakusan.com/seymour/lift/, read 2026-12-27.
- Not taken: the one-way winter ticket of the Ichirino gondola and the ropeway of Mt. T do not say down.

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0, the same numbers with both; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`. No trip is lost and none has more ground above the level.

| Mountain | Copy | Trips | Less ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- |
| Palcall | `preview/saved/palcall-tsumagoi-hotel-eu/` | 180 | 21 trips | 11 for a green skier, 6 to 33 minutes: they ride the gondola down or go round instead of skiing 574 to 1,325 m of red |
| Yuzawa Park | `preview/saved/yuzawa-park-yuzawa-paku-suki-ba-eu/` | 264 | none | none |
| Koumi | `preview/saved/chateraise-valley-koumi-eu/` | 180 | none | none |
| Itoigawa | `preview/saved/itoigawa-seaside-valley-eu/` | 180 | 20 trips | 6, by 10 to 11 minutes: from the top of the 2nd lift to the foot of the 5th and 6th. Before, they skied the ridge link uphill, 55 m of climb |
| Mt. T | `preview/saved/mt-t-eu/` | 180 | none | none |
| Hachimantai Panorama | `preview/saved/hachimantai-panorama-are-eu/` | 112 | 8 trips | none |
| Seymour | `preview/saved/hakusan-senjo-onsen-seymour-eu/` | 112 | 3 trips | none |
| Jeunesse | `preview/saved/jeunesse-kurikoma-eu/` | 60 | none | none |
| Ichirino | `preview/saved/sam-hakusan-ichirino-eu/` | 112 | 12 trips | none |
| Takamine | `preview/saved/takamine-mountain-park-eu/` | 112 | none | none |
