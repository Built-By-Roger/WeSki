# Full hand checks, rest of the world: fourth group (#837)

Numbers 37 to 48 of `rest-of-world-to-check.md`. Nine were compared with the resort's own current map and list; three could not be read and stay as they are.
A second AI reader read the maps of Adatara, Ojiro, Sanosaka and Norn without seeing our names, levels or conclusions, and another the typed lists of Sanlaiva and Adatara. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Sanlaiva (`sanlaiva`) | two 中・初級 courses were red; no number of seats | blue (below); 2 each | lift 2 and courses 1 and 2 do not run now, but the resort does not say for the season: not hidden (`docs/CLOSED_THIS_WINTER.md`) |
| Fujimi Panorama (`fujimi-panorama`) | - | not read: our tool stops at the redirect of its robots.txt | everything |
| Oze Tokura (`snow-park-oze-tokura`) | the A course had no name, six chairs no number of seats | corrected; all levels agree but one: ロマンスコース is 中級 in the course list and 初級 in the legend of the map, so it is red (corrected 2026-12-27, `aerial-check-japan-9.md`) | rows 1818, 1911 |
| Kuzuryu (`kuzuryu`) | - | all levels agree. No copy | - |
| Norn Minakami (`norn-minakami`) | - | nothing changed, no copy: B and upper E stay black with the guess mark, because map and list disagree | row 1819 |
| Nechkino (`resort-udmurt`) | - | not possible: robots.txt answers 502 | everything |
| Edelweiss (`edelweiss`) | five runs without a name | ダイナミック, センター, ファミリーゲレンデ; all levels agree | row 1820 |
| Komaruyama (`kitashiga-komaruyama-kitashiga-komaruyam`) | - | all levels agree. No copy | row 1821 |
| Sanosaka (`hakuba-sanosaka-snow`) | **the two easy ways down were red**; four runs without a name; the 2nd quad only went up | green (below); names; people without skis ride the 2nd quad both ways | row 1824 |
| Shichikashuku (`miyagi-zao-shichikashuku`) | - | not possible: no site of its own found | everything |
| Ojiro (`ojiro`) | **中央ゲレンデ was green, the resort says 中級**; two chairs no number of seats | red; 谷山第2 blue; 2 each | row 1822 |
| Adatara (`adatara-kogen`) | **ベガ, an advanced course, was red below a green start**; upper アルタイル red instead of black; two pieces of ジェミニ green instead of red | harder (below); the resort's names | row 1823 |

## Levels changed

Harder, from the resort's own current map or list:

- Adatara (map https://www.adatara-resort.com/images/ski/gerende.jpg, table https://www.adatara-resort.com/ski/guide/): ベガ 319806471 red to black, and the first 292 m of 319806459 green to black (the rest is ペガサス, green); upper アルタイル 319806470 red to black; 319806444 and 319806445 green to red.
- Ojiro: 中央ゲレンデ 1568239000 green to red: 中級 on https://www.ojiro.or.jp/gelande/ and https://www.ojiro.or.jp/condition/, 初中級 on the map. 谷山第2 1568238999 green to blue, the same level in directions.

Easier, both readings sure:

- Adatara, lower アルタイル (319806447, 297 m), black to green, two steps: green on the map; the table says of the course 初-上級 and "上部はコブゾーン、下部は林間の緩斜面。" (moguls above, a gentle slope through the trees below). Steepest 30 m: 14 degrees.
- Sanosaka, パラダイスアクセス (1562542523, 264 m), red to green: green (Easiest) on the map of https://sanosaka.jp/course/. Steepest 30 m: 20 degrees.
- Sanosaka, レイクダウンアクセス below the 5th pair (20454565247, 264 m), red to green, same map. Steepest 30 m: 21 degrees. The 147 m above stay red, with the guess mark: the second reader was only fairly sure there.
- Sanlaiva, チャンピオン (506287018) and ファミリー (506287022), red to blue: 中・初級コース on https://sanlaiva.com/gerende, blue by our rule for a Japanese range. The map there has no legend. Steepest 30 m: 25 and 18 degrees.

Kept although a source is easier, because the second reader was not sure: 谷山第1 at Ojiro (452154521, red with the guess mark), the last 219 m of B at Norn (black with the guess mark).

## Hidden

Nothing.

## Rescue numbers

None found on the pages read.

## Rides down

Sanosaka, 2nd quad: "第２クワッドリフトは滑らない方でも上下線をご利用いただけます" on the course map, and a price for "第2リフト往復券" (¥1,200) on https://sanosaka.jp/lift/, both read 2026-12-27.

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0, the same numbers with both unless a row says otherwise; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`. No trip is lost and none is over 5 minutes longer.

| Mountain | Copy | Trips | Less ground above the level | More ground above the level |
| --- | --- | --- | --- | --- |
| Sanlaiva | `preview/saved/sanlaiva-eu/` | 60 | 11 trips | none |
| Oze Tokura | `preview/saved/snow-park-oze-tokura-eu/` | 264 | none | none |
| Edelweiss | `preview/saved/edelweiss-eu/` | 180 | none | none |
| Sanosaka | `preview/saved/hakuba-sanosaka-snow-eu/` | 112 | 18 trips | none |
| Ojiro | `preview/saved/ojiro-eu/` | 112 | none | 17 trips (16 with v.1.3.0) for a green skier: at most 298 m more of red, no more black. That is 中央ゲレンデ itself: the same ground was skied before and called green. There is no green way down from the 2nd pair on our map while 谷山第1 stays red |
| Adatara | `preview/saved/adatara-kogen-eu/` | 60 | 6 trips | none |
