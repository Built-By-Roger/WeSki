# Ratings shard Japan-2 (2026-12-15)

**Live check, 2026-12-19.** 27 of 45 maps in Japan-2 have a published ratings source matching the
resort file in `tools/official`. The other 18 remain unchecked. Earlier upload notes below are historical.

Instructions: "Instructions for every shard" in `tools/bulk/ratings-shards.md`. Issue #501, branch `claude/ratings-japan-2`.

Method notes:
- Japanese PDF maps need the `poppler-data` package (`apt-get install -y poppler-data`), or pdftoppm leaves every
  Japanese label blank. `build_zones.py` needs shapely (`pip install shapely`).
- Fixed in `tools/official_ratings.py`: run names were compared by Latin letters only, so every Japanese name
  became empty and matched every other one (all runs took the hardest rating on the list). Kana, kanji, Hangul,
  Greek and Cyrillic now count; full-width letters are folded. Checked against every existing list: only Togakushi
  changed.
- Legend tiers: 初心者/初級 green, 初中級 blue, 中級 red, 中上級/上級/超上級 black.
- Mountains whose built map has no named runs cannot be matched by name (the official list goes by name or number).

| Mountain | Map | Result |
| --- | --- | --- |
| togakushi | skimap 32324 (2022-26) | live: 18 runs checked, no change; 中社中央バーン (base area, no colour) left unrated |
| zao-onsen | skimap 41344 (2025-26) | live: 4 harder, green to red (大森ジャイアント, ザンゲ坂・樹氷原, 黒姫スーパージャイアント, ハーネンカムC: upper parts red); 高鳥コース read green, kept red; チューブスライダー (sled run), 竜山ゲレンデ (two colours) unrated; one unnamed piece kept with the new `keep_ways` (hiding it cut lifts off) |
| meiho | skimap 41102 (2025) | live: 12 runs checked (α green, β red, γ black), no change |
| gransnow-okuibuki | skimap 46713 (2026, English edition; the Japanese 49611 is a base-area inset) | live: 2 harder (スカイビュー green to red, 天狗岩 red to black: upper part black); Heavenly46° left unrated (map black, OpenStreetMap expert, kept expert) |
| grandeco-snow | skimap 22394 (2021-22 brochure, printed course list with levels; the 2026 map renamed runs in English with no legend, the 2024 map is a bare painting) | live: 7 runs harder (メリッサ, ミントA, ラベンダーA, センター33 black; ミントB, ミントC, バジル, センター red); アカデコC, モーグルC, 迂回路C not on the list, unrated and still shown. The list is five seasons old: recheck when a newer map with levels appears |
| pippu-slopes-pippu-sukijo | skimap 41271 (2024, course table) | live: 1 harder (Diamond green to red); Strawberry A/B rated red (red band after a green link); 2 short unnamed spurs hidden |
| hachikogen | skimap 41283, 46719 (2025, 2026) | live: no change; 高丸中間コース read green, kept black |
| blanche-takayama | skimap 39360 (2025) | live: no change; ファミリーコース not on the map (a green フェアリーコース may be it), left unrated |
| takasu-snow-park | skimap 31010, 36639 (2024, 2025; the newer 46658 and 41105 are guide maps without levels) | live: 1 harder (ダイナミック green to red: red at the top); バンブー (unclear), パノラマパーク (park) unrated |
| madarao-kogen-mountain | skimap 41155 (2025, numbered table with badge colours) | 3 harder (Giant, Champion, World Cup); 11 runs read easier or equal (mostly black tree runs: SAWA 1-3, Powder Wave 2, ...), kept at the map's rating; Bear/Kamoshika/Rabbit family trails, Path to No.5 Lift unrated. Reader did not open the zoomed tiles |
| hakuba-happo-one | skimap 49577 (2026-27) | 1 harder (セントラルコース blue to red); only 8 of 28 names carry a colour on the map (the rest are areas, parks, lifts or unlabelled); リーゼンスラローム read red, moderately sure |
| aomori-spring | skimap 50021 (2026) | no change; 14 runs checked; 4 connectors, Kids Slope, Panorama Course (two colours) unrated. Reader used the whole map, not the tiles |
| marunuma-kogen | skimap 47364 (2025-26) | no change; 12 checked; オレンジ上部, シルバー上部 and two connector paths unrated |
| kandatsu-kogen-kandatsu-kogen-suki-ba | skimap 22368 (2020, low resolution) | no change; 15 checked. The map is six seasons old |
| myoko-suginohara | skimap 49560 (2026-27) | 1 harder (Shianoki Trail green to red; blue square = intermediate stored red); Park Connection and Suginohara Trail (connectors) unrated |
| sapporo-teine | skimap 41260 (2025) | no change; 14 checked |
| miyagi-zao-sumikawasu-snow-park | skimap 22290 (2021) | 3 harder (あとみA, あとみシャドー green to red, あとみB red to black). Map is five seasons old: recheck when a newer one appears |
| asarigawa-onsen | skimap 46425 (2026) | 3 harder (Green A, Red B red to black, Green B green to red: two colours drawn, harder taken); Purple (colour not in legend) and Yellow A (probably a lift) unrated |
| kuzuryu | skimap 28801 (2023) | no change; 6 checked |
| skypark-kurumayama-kogen-skypark | skimap 46625 (2025) | 1 harder (スポーツマン red to black); トレビアン, ビーナス drawn beginner+intermediate, rated red |
| kitashiga-komaruyama-kitashiga-komaruyam | skimap 46621 (2020) | no change; 5 checked from the Japanese text labels (no symbol legend); 講習バーン unrated |
| washigatake | skimap 49593 (2026) | no change; 5 checked |
| jiigatake-snow | skimap 49579 (2026-27) | 2 harder (かもしか, 林間(ドッグラン) green to red: drawn as green dashed, "beginner/intermediate", harder taken); エコーゲレンデ unrated |
| mount-racey | skimap 41257 (2025) | no change; only 2 runs named on our map |

Held, with the reason:
- tengendai-kogen: map has no difficulty colours, only photos and route lines. The resort's own page (winter.tengendai.jp, ゲレンデ) describes its four slopes without a level per course; only スラロームバーン is called intermediate to advanced (our map: red). Too little to count as checked.
- aizukogen-nango, echo-valley-nagano-prefecture, geihoku-kokusai, hachimantai-shimokura, iwate-kogen-snow-park, koide, okunakayamakogen, shirakabako-royal-hill, wakasa-hyonosen-wakasa-hyonosen-suki-ba, yuzawa-kogen: the built map has no named runs, so a list cannot be matched by name.
- okutadami-maruyama: the resort's website (okutadami.co.jp/ski/) answered "service unavailable" on 2026-12-17 and no other source with levels was found; our map has only Course A, C and D.
- sugadaira-kogen-davos-hill: our map has one named run (ダボスイーストコース); no course list with levels found.
- minenohara-kogen, naspa-garden-nasupa-suki-gaden, tambara-park: the built map has no named runs, so a list cannot be matched by name.
- iizuna-higashi-kogen, palcall-tsumagoi-hotel: skimap has Iizuna Kogen / Palcall Tsumagoi, but it is not certain they are the same ski area; not matched.
- madarao-kogen-mountain, hakuba-happo-one, aomori-spring, marunuma-kogen, kandatsu, myoko-suginohara, sapporo-teine and all later "checked" rows: the live R2 push was refused by the permission check in this session, so these maps are NOT live yet; the owner or a later session must run `node tools/maps_r2.mjs push <ids>`.

## Second pass from the resorts' own websites (2026-12-17, branch `claude/ratings-japan-finish`)

The held mountains were tried again from each resort's own website (typed course lists).

| Mountain | Source | Result |
| --- | --- | --- |
| sanlaiva | resort course guide (sanlaiva.com/gerende, 7 courses) | 2 harder (Champion Course, Family Course green to red: listed intermediate and beginner, harder taken); Dynamic course and Panorama course are listed as closed with no level and keep the map's rating. Our Latin names paired by hand with the Japanese ones |
| adatara-kogen | resort course table (adatara-resort.com/ski/guide/, 5 courses) | 3 harder (アンドロメダ green to red; ジェミニ green to red: listed beginner to intermediate; アルタイル green to black: listed beginner to advanced, a mogul zone at the top, so the whole run takes the harder level); ペガサス stays green; 赤植大回転コース not on the list; ベガ (black) is not on our map |
| shiga-kogen-nishidateyama | Shiga Kogen lift association course data (the navigator on shigakogen-ski.or.jp, 7 courses with level) | no change in ratings; Nishitateyama Gelende (red on our map) lies on the association's green 西館山高天ヶ原側ゲレンデ: read easier, kept red |

Waiting for the owner's approval to go live (on the preview, R2 `preview/data/<id>/`, not pushed live): sanlaiva, adatara-kogen, shiga-kogen-nishidateyama.

Tests: `npx vitest run tests/resorts.test.js tests/connections.test.js tests/cards.test.js` passed with these maps on disk.
