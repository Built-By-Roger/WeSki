# Ratings shard Japan-3 (from 2026-12-15, issue #500)

**Live check, 2026-12-19.** 27 of 45 maps in Japan-3 have a published ratings source matching the
resort file in `tools/official`. The other 18 remain unchecked. Earlier upload notes below are historical.

Instructions: "Instructions for every shard" in `tools/bulk/ratings-shards.md`. Japanese scheme: beginner green (0),
intermediate red (2), advanced black (3). Sources: the resort's own course list on its website where it has one (typed
names and levels), otherwise its trail map.

| Mountain | Source | Result |
| --- | --- | --- |
| tomamu | resort course list (snowtomamu.jp, 29 courses) | live: no change in ratings (all 29 already matched); 1 unnamed segment hidden |
| kamui-links | resort course list (kamui-skilinks.com/courses/, 26 courses) | live: no change; the six expert-only courses (Deep Powder, Fresh Powder, Treerun, Bumps, Todomatsu, Royal Powder) keep the map's double black, which the colour scheme cannot express; 1 unnamed segment hidden |
| sahoro | resort course list (sahoro-resort.com/winter/ski/course-info, 21 courses) | live: no change in ratings; names Centrar Avenue and Centrar Bowl Way corrected to Central Avenue and Center Bowl Way; 2 unnamed segments hidden |
| ishiuchi-maruyama | resort course table (ishiuchi.or.jp/winter/ski/lift-course/, colour per course) | live: 1 harder (山頂ゲレンデ red piece to black); connecting courses (orange) left unrated |
| hakuba-cortina | trail map 2022-26 (skimap.org 23385), read by hand | live: 4 harder (Warabidaira Slope green to black: black upper part; Ipponmatsu, Mt Hieda Forest, Snake green to red: dotted green beginner/intermediate taken as red); Giant Course keeps double black (expert on the map); Warabidaira Course not on the map, left unrated; 1 unnamed segment hidden |
| sapporo-bankei | trail map 2025 (skimap.org 41264): course table row colours (no run legend; colours agree with the slope angles) | live: 3 harder (Center A, B, C green to red: two-coloured rows, harder taken); 1 unnamed segment hidden |
| osorakan-snow-park | skimap 46731/46733 (2026 map) | HELD: courses drawn in green, orange and teal with no legend, so the scheme cannot be read |
| numajiri | gelande map 2026-27 (skimap 46478) with legend (light blue beginner, red intermediate, dark blue advanced) | 4 harder (しらかば green to black, しゃくなげ, チャレンジ, ポプラ green to red); names of the 2026 renumbering (一本松林間) differ from our map and were left out |
| 2in1-shirakaba-2-in-1 | trail map 2025 (skimap 32434): green/red/black lines, numbered courses | no change in ratings |
| muikamachi-hakkaisan | trail map 2025 (skimap 41202): printed course list with levels | 1 harder (Separate B Trail red to black) |
| shiga-kogen-kumanoyu | skimap 49585 (all-Shiga-Kogen area map) | HELD: courses are only numbered on a very small area map and our names (第1Aコース ...) are not printed |
| kashimayari-snow | field map 2025 (skimap 41141): legend markers | no change in ratings |
| aizu-kogen-takahata | trail map 2024 (skimap 32272): legend colours | 7 harder (レッド, ブルーアウト, オレンジイン/アウト green to red; スーパーブラック, ブルーイン, ブルーセンター to black: drawn black above and red below, harder taken) |
| sugadairakogen-pine-beak | trail map 2024 (skimap 32448): Pine Beak area only, legend colours | 2 harder (富士見 green to red; Champion black); White Peak courses and the other areas not read |
| kawaba-kawaba-suki-ba | skimap 46483/46482 (2026: grey base maps with no courses) and 41298 (2021: numbers only) | HELD: no map with course names and levels |
| prince-hotels-and-resorts-karuizawa | trail map 2025-26 (skimap 39926): printed course list with levels | no change in ratings |
| hirugano-kogen | skimap 36762 (kids-friendly map: teal, orange, red lines, no legend), 46658 overview | HELD: no legend for the orange and red lines |
| fujimi-panorama | trail map 2026-27 (skimap 49575): typed level on each course | no change in ratings |
| norn-minakami | course map 2026 (skimap 46492): legend colours | 1 harder (Aコース red to black) |
| snow-park-oze-tokura | map 2021-26 (skimap 22312): typed level on each numbered course | 2 harder (富士見コース green to red; ダイナミックコース red to black) |
| yamaboku-wild-snow-park | no area on skimap.org | HELD: no trail map found |
| edelweiss | map 2023 (skimap 30287): legend line markers | no change in ratings; Challenge (our double black) and Scramble A left unrated (the resort's black cannot say double black / marker unclear) |
| miyagi-zao-shichikashuku | map 2020 (skimap 22438): legend colours | 6 harder (中央 and 東チャレンジバーン to black; 杉の森, 松の森, 侭の台 green to red) |
| hida-nagareha | skimap 47657 | HELD: the three long courses are labelled only "中・上級" (intermediate to advanced), the others have no level |
| minami-furano | the resort's own hand-painted course board (skimap 14862, about 2017): printed level per course | 1 harder (Downhill green to black); 2 unnamed segments hidden |
| katashina-kogen | map 2025 (skimap 41299): level printed after each course name | no change in ratings |
| shiga-kogen-terakoya | Shiga Kogen Central Area map 2026-27 (skimap 49586): legend line colours | 1 harder (LIPS Course green to red); 2 unnamed segments hidden |
| ani-mt-moriyoshi | trail map 2024 (skimap 32260): legend colours | no change in ratings |
| shirakaba-kogen-kokusai | skimap 41164 (2025) | HELD: the map's named courses (メイン, ラビット, サラブレット ...) are not on our map, which has only 夢の平線 |
| 191-yawata-highland-191, amihari-onsen, fu-s-snow, greenpia-onuma, hakusan-senjo-onsen-seymour, itoigawa-seaside-valley, jeunesse-kurikoma, kyowa-snow-park, mizuho-highland, nayoro-piyashiri, osa, sam-hakusan-ichirino, snowcruse-onze, tateyama-sanroku, winghills-shiratori, yuzawa-park-yuzawa-paku-suki-ba | skimap areas found | HELD: no run on our map has a name, so a list cannot be matched by name (position matching was not attempted); needs the owner's decision or a name-from-position step |

Tests: `npx vitest run tests/resorts tests/connections tests/cards` passed (4 files, 57 tests) with the maps worked on pulled and rated.

Ready to upload (rated and applied, local copies in public/data, not pushed to R2): numajiri, 2in1-shirakaba-2-in-1, muikamachi-hakkaisan, kashimayari-snow, aizu-kogen-takahata, sugadairakogen-pine-beak, prince-hotels-and-resorts-karuizawa, fujimi-panorama, norn-minakami, snow-park-oze-tokura, miyagi-zao-shichikashuku, edelweiss, minami-furano, katashina-kogen, shiga-kogen-terakoya, ani-mt-moriyoshi.

## Second pass from the resorts' own websites (2026-12-17, branch `claude/ratings-japan-finish`)

The held mountains with named runs were tried again from each resort's own website (typed course lists).

| Mountain | Source | Result |
| --- | --- | --- |
| osorakan-snow-park | resort course page (osorakan.co.jp/winter/course/, level per course under each lift) | 2 harder (ブナ坂第1コース, ヒエ畑第1コース green to red: listed for beginners and intermediates, harder taken); 12 others agree; 連絡道 not on the list |
| shiga-kogen-kumanoyu | Shiga Kogen lift association course data (the navigator on shigakogen-ski.or.jp: 16 courses with level, and the association's own drawn course lines) | 2 harder (the red piece of 第2Aコース to black, by name; 第2馬の背コース red to black: it follows the association's line of the black 熊の湯馬の背コース, median 24 m apart); 第3林間コース not paired, stays red |
| kawaba-kawaba-suki-ba | resort course table (kawaba.co.jp/snow/gelande/, 12 courses A to L) | no change in ratings; our Latin names paired by hand with the Japanese ones (高手 Takate, 白鳥 Shiratori, 無名峰 Mumeihou, 西峰 Nishimine) |
| hirugano-kogen | resort course table (hiruganokogen.com/about/, 7 courses) | no change in ratings; バンク・ウェーブ has no level; 1 unnamed segment hidden |
| hida-nagareha | resort course page (hida-nagareha.com/ski-area/) | 2 harder (ジャイアントコース red to black: listed intermediate to advanced, up to 35 degrees; 第1ゲレンデ green to red: listed beginner to intermediate; harder taken both times); 山頂ゲレンデ (listed beginner to advanced for the whole area) keeps the map's ratings |

Still held after this pass:
- yamaboku-wild-snow-park: the resort's course page (yamaboku.co.jp/course/) gives a level for only 3 of its 19 courses, and its course map draws four line colours with no legend.
- shirakaba-kogen-kokusai: our map still has none of the resort's named courses.
- The 16 mountains with no named run on our map: unchanged.

Waiting for the owner's approval to go live (on the preview, R2 `preview/data/<id>/`, not pushed live): osorakan-snow-park, shiga-kogen-kumanoyu, kawaba-kawaba-suki-ba, hirugano-kogen, hida-nagareha.

Tests: `npx vitest run tests/resorts.test.js tests/connections.test.js tests/cards.test.js` passed with these maps on disk.
