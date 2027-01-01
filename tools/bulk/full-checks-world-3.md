# Full hand checks, rest of the world: third group (#837)

Numbers 25 to 36 of `rest-of-world-to-check.md`. Nine were compared with the resort's own current map and list: names, levels, lifts and hidden runs. The other three have no page we may read and stay as they are.
A second AI reader read the maps of Los Puquios, Biwako Valley, Asarigawa and Sumikawa without seeing our names, levels or conclusions. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Elysian Gangchon (`elysian-gangchon`) | - | not possible: www.elysian.co.kr gives a web page instead of robots.txt | everything |
| Los Puquios (`los-puquios`) | **three lifts and eight runs that are not on the resort's map** | hidden; Juanete has the resort's name; no level disagrees | row 1812 |
| Cuiyunshan (`resort-hebei-aad9d1`) | - | not possible: no map or list of its own known; only two levels, from an article | everything |
| Takahata (`aizu-kogen-takahata`) | - | all ten levels agree. No copy | row 1813 |
| Biwako Valley (`biwako-valley`) | **two chairs that are not there**, one beside each quad; the long way of the Champion course was called Dynamic | hidden; the resort's name; rescue number; every level agrees | - |
| Karuizawa Prince (`prince-hotels-and-resorts-karuizawa`) | - | not possible: princehotels.co.jp is closed | everything |
| Blanche Takayama (`blanche-takayama`) | an old run name | フェアリーコース; all nine levels agree | - |
| Kawaba (`kawaba-kawaba-suki-ba`) | one run carried half of its name, two chairs no number of seats | corrected; rescue number; all levels agree | row 1817 |
| Sumikawa (`miyagi-zao-sumikawasu-snow-park`) | **a green line under the 3rd lift that the resort does not have**; runs called "*" | hidden; the straight branch of あとみB has its name; all eight levels agree | row 1816 |
| Asarigawa (`asarigawa-onsen`) | Purple was black, the beginner course Green B red over its whole length; Blue had no name | two easier levels (below); Blue | row 1815 |
| Minakami Kogen (`minakami-kogen`) | the lower part of the beginner course かもしか was black; two misspelt names | green (below); names of the resort | row 1814 |
| Hirugano (`hirugano-kogen`) | three chairs without a number of seats | 4, 2 and 2; all levels agree | - |

## Levels changed

All three easier, from the resort's own current map and its own course list; none harder:

- Asarigawa, Purple (506717450), black to red: red on the map (slope_map.pdf, made 2026-11-16), intermediate on https://asari-ski.com/slopes/. Both readings sure. Steepest 30 m: 24 degrees.
- Asarigawa, Green B below its first 190 m (20506717452, 642 m), red to green: green alone on the map, beginner on the list. Both readings sure. Steepest 30 m: 18 degrees. The first 190 m stay red: the map draws green and red side by side there.
- Minakami, かもしかコース below 952 m (20503238153, 450 m), black to green, two steps: green on the map (https://www.minakami-ski.jp/gerande/skimap.pdf), beginner (初級) on https://www.minakami-ski.jp/gerande/. Two readings of 2026-12-23, one of them blind, and today's agree. Steepest 30 m: 14 degrees. The pieces above stay black with the guess mark.

Kept although the resort's is easier in part: ホーライ北 at Biwako Valley (red above on the map), Blue In and Blue Center at Takahata (red below), El Cañadon and Stadium Slalom at Los Puquios.
Champion at Biwako Valley: the list has one level for the whole course (中上級); the map splits it, black beside the 1st Champion lift and red on the long way round. Ours follows the map.

## Hidden

None of these is on the resort's own current map or its list; the second reader did not find them:

- Los Puquios: the lifts 688978004, 688978007 and 688978008 and the runs 688978011, 688978013, 688978016, 688978018 and 688978020, a separate group 500 m to the east; the runs Rodeo (294522606) and Snow Park (688971105, 1418668950). The list is the numbered one printed on the map of 2025; its other page names no runs. The reader was "fairly sure" about the eastern group: by the angle of the lifts alone it could also be the map's; the runs and the name TK Rudy fit only the western one.
- Biwako Valley: the chairs 452284900 (beside the Horai quad) and 452284903 (beside the Giant quad). The map draws one lift at each place.
- Sumikawa: the run 482033664 (462 m, green).

## Rescue numbers

- Kawaba, read 2026-12-27, about 02:06 UTC, https://www.kawaba.co.jp/emergency-contact/: "ゲレンデ内での事故・ケガ等による緊急連絡はこちらまで TEL: 0278-52-3348 ※接続可能時間8:00~16:30まで".
- Biwako Valley, read 2026-12-27, about 02:06 UTC, printed on the 2026-27 map (https://www.biwako-valley.com/wordpress/wp-content/uploads/2026/11/アートボード-1-100.gif): "緊急の連絡先（スキー場事務所） Emergency Contact Number (Biwako Valley Office) 077-592-1155".

None found on the pages read of the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0, the same numbers with both unless a row says otherwise; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`.

| Mountain | Copy | Trips lost | Trips | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Los Puquios | `preview/saved/los-puquios-eu/` | 132, every one from or to a hidden lift; none between the others | 264 | none | none | none |
| Biwako Valley | `preview/saved/biwako-valley-eu/` | 0 | 480 | none | 14 trips (16 with v.1.3.0) for a green skier to the Champion lifts: 39 m more of red, no black. Cause: the long way of the course now has the name Champion like its short branch, and the directions pick their crossings by run name; 102 m less of crossing between runs | none |
| Blanche Takayama | `preview/saved/blanche-takayama-eu/` | 0 | 264 | none | none | none |
| Kawaba | `preview/saved/kawaba-kawaba-suki-ba-eu/` | 0 | 264 | none | none | none |
| Sumikawa | `preview/saved/miyagi-zao-sumikawasu-snow-park-eu/` | 0 | 60 | none | none | none |
| Asarigawa | `preview/saved/asarigawa-onsen-eu/` | 0 | 112 | 8 trips | none | none |
| Minakami Kogen | `preview/saved/minakami-kogen-eu/` | 0 | 112 | 19 trips | none | 4 for a green skier, 8 minutes longer: green all the way instead of red, but 7 minutes on foot (before: half a minute). 487 m less red each; 198 m on foot, 81 m of it up the lower かもしか (20 m of climb) |
| Hirugano | `preview/saved/hirugano-kogen-eu/` | 0 | 60 | none | none | none |
