# Full hand checks, rest of the world: sixth group (#837)

Numbers 61 to 72 of `rest-of-world-to-check.md`. Ten were compared with the resort's own current map and list; two could not be read and stay as they are.
Second AI readers read the maps of Greenpia, Royal Hill, ONZE, Cheeseman, Oguna, Roundhill and Takasu without seeing our levels or conclusions (four pictures showed a few lift names). OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Nomugitoge (`shinshu-matsumoto-nomugitoge`) | - | not read: its robots.txt does not answer | everything |
| Royal Hill (`shirakabako-royal-hill`) | the easy end of 雷鳥 was red; no names; four pieces that the map does not draw had no guess mark | green; names; guess marks | row 1837 |
| Greenpia Onuma (`greenpia-onuma`) | no names; the way off the top was red; no seats | names; blue; 2 each | row 1835: the rest of パノラマ stays black |
| Snowcruse ONZE (`snowcruse-onze`) | the easy ファミリー and the middle of パノラマ were red; no names; no seats | green; blue; names; seats | row 1836 |
| Mount Cheeseman (`mount-cheeseman`) | the lower Shamus' Way was black | blue below the line past Lunch Rock | row 1838 |
| Manganui (`manganui`) | Tow Line was called Tow Lane | name; all levels agree | - |
| Gorny Vozdukh (`gorny-vozdukh-mountain-air`) | - | not read: its robots.txt does not answer | everything |
| Mount Racey (`mount-racey`) | - | all levels agree. No copy | row 1111 |
| Oguna Hotaka (`oguna-hotaka`) | 第1ゲレンデ red (a guess) instead of green, スラローム black instead of red; two names; no seats | levels (below); 初級者迂回コース; 2 each | row 1839 |
| Okushiga (`shiga-kogen-okushiga-kogen`) | English names of our own; the gondola only went up | the resort's names; the gondola also down; all levels agree | row 1840 |
| Roundhill (`roundhill-field`) | two names spelled differently | Who's Your Daddy, Learners' Area; all levels agree | row 1841 |
| Takasu (`takasu-snow-park`) | チャレンジコース without a name; one lift no number of seats | both; all levels agree but one | row 1842 |

## Levels changed

Harder: none.

Easier, both readings sure:

- Royal Hill (map and table for 2027, https://royalhill.co.jp/): the last 393 m of 雷鳥 (454293300), below the crossing with アルペン, red to green: ファミリーコース, 初級, 400 m. Steepest 30 m: 13 degrees.
- Greenpia (https://www.gp-onuma.com/wp/wp-content/themes/gp-onuma_ver2/img/ski/map_26.pdf): 506240691, 215 m, red to blue: パノラマコース, 初・中級. Steepest 30 m: 16 degrees.
- ONZE (https://onze.jp/course/): the 344 m of 506722285 below the foot of ツインズ, red to green: ファミリーコース. Steepest 30 m: 14 degrees. The 162 m above stay red, as drawn. And the 241 m of 506722283 above the join just below the top of the pair lift, red to blue: パノラマコース, 初・中級 in the list, green on the map. Steepest 30 m: 12 degrees.
- Cheeseman (https://www.mtcheeseman.co.nz/trail-map/): Shamus' Way 491843949 below its first 22 m, 309 m, black to blue. Steepest 30 m: 19 degrees. The second reader: the change is "sure to within" the 36 m between this join and the next one, and "the drawing favours" this one.
- Oguna (list and map, https://k-hotaka.jp/ogna/slope-guide/): 第1ゲレンデ (503122382), red with the guess mark to green: 初級. Steepest 30 m: 27 degrees on our terrain. スラロームコース (503122375), black to red: 中級. Steepest 30 m: 28 degrees.

Kept although a source is easier:

- Greenpia, 506240693 (245 m, black with the guess mark): パノラマ, 初・中級, by both readings (steepest 30 m 24 degrees; the map prints 22 for the course). Two steps easier needs a second source of the resort, and there is one drawing only.
- ONZE, 506722277 (black, now with the guess mark): probably ⑦ Owl, red and 中級; the second reader was only fairly sure of the place.
- Takasu, lower ダイナミック (452698898, red): green on the map, both readings sure; the course list calls the course 中上級. The sources disagree.

## Hidden

Nothing.

## Rescue numbers

None found. Cheeseman prints two numbers without saying that they are for the patrol; they were not taken.

## Rides down

Okushiga, gondola: the price rows "ゴンドラ片道 1,800" and "ゴンドラ往復 2,500" (one way, return) on https://okushigakogenresort.com/winter/ski/, read 2026-12-27. Royal Hill says that nobody may ride its lifts down ("各リフト、エスカレータでの下り乗車はできません"): ours do not.

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0, the same numbers with both unless a row says otherwise; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`. No trip is lost and none is over 5 minutes longer.

| Mountain | Copy | Trips | Less ground above the level | More ground above the level |
| --- | --- | --- | --- | --- |
| Royal Hill | `preview/saved/shirakabako-royal-hill-eu/` | 60 | 8 trips | 5 trips for a green skier (at most 392 m, no black): only the new guess marks. The same runs were skied before and counted as sure |
| Greenpia | `preview/saved/greenpia-onuma-eu/` | 24 | 2 trips | none |
| ONZE | `preview/saved/snowcruse-onze-eu/` | 24 | 2 trips | none |
| Cheeseman | `preview/saved/mount-cheeseman-eu/` | 60 | none | none |
| Manganui | `preview/saved/manganui-eu/` | 112 | none | none |
| Oguna | `preview/saved/oguna-hotaka-eu/` | 264 | none | with today's directions 2 trips for a blue skier: 33 m of 第1ゲレンデ are steep for a green run. With v.1.3.0 none |
| Okushiga | `preview/saved/shiga-kogen-okushiga-kogen-eu/` | 180 | 5 trips | none |
| Roundhill | `preview/saved/roundhill-field-eu/` | 112 | none | none |
| Takasu | `preview/saved/takasu-snow-park-eu/` | 112 | none | none |
