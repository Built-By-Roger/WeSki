# Ratings shard Japan-1 (from 2026-12-15)

Japanese maps: green, red, black (`--colour`). Live push of each map needs R2; where it failed the map is "not live" below.

| Mountain | Source | Result |
| --- | --- | --- |
| kiroro | skimap 45411 (resort's own 2026/27 map, numbered table) | 22 runs; 2 harder (Yoichi Course 1-B, Asari Panorama); Powder Ride left unrated; Center C not on our map; 3 unnamed segments hidden; live (pushed 2026-12-15) |
| nozawa-onsen | skimap 49582 (resort's 2027 map, course list) | 38 runs; 1 harder (Mizunashi B); Skyline split red/black as the map shows; live (pushed 2026-12-15) |
| furano | skimap 47083 (resort's 2025-26 map; runs labelled by code, matched by position and lifts) | 25 runs; harder: Spies, Sailer, プリンス; Premium Zone, Challenge (map double black, read black), Ladies Downhill (inferred) left unrated; live (pushed 2026-12-15) |
| gala-yuzawa-snow | gala.co.jp course page (skimap maps have colour lines only) | 17 runs; harder: Entertainment (初中級 taken as red), 下山コース ファルコン; the forest road 林道湯の沢線 shows one level harder as an unrated guess; Bronco B not on our map; south area closed this season; 1 unnamed segment hidden; live (pushed 2026-12-15) |
| dynaland | skimap 36639 (resort's 2025-26 Takasu Mountains map) | 16 runs; 1 harder (スカイラインA); オトメツリーラン left unrated; not live yet |
| hodaigi | skimap 49548 (resort map with numbered course names) | 15 runs; 2 harder (パノラマ, スラローム); not live yet |

Note (2026-12-15): `tools/official_ratings.py` key()/loose() used to drop non-Latin characters, so Japanese-only names shared one key and a rating could land on unrelated runs. Fixed; furano and gala-yuzawa-snow were re-applied after the fix (their live maps from before the fix carry one wrong run each: プリンス on furano, 林道湯の沢線 on gala) and need a new push.
| honokidaira | skimap 46665 (resort's course map, four levels; both black levels read as black) | 15 runs; no change; エアターンコース read easier, kept; ナラの木, チャンピオン not on our map; not live yet |
| white-world-oze-iwakura | skimap 49549 numbers + the resort's slope guide names | 14 runs; no change; みずなら, とちの木 not on our map; not live yet |
| oguna-hotaka | skimap 22541 (2021 illustrated map) | HELD: map has no legend (colours by convention only, like grusch-danusa) and is from 2021; ほたかスカイウェイ may be a connector. Notes kept in the session only. |
| aizu-kogen-daikura | skimap 32699 (2024 map with legend; lettered name list matched to our names by translation) | 13 runs; 4 harder (Shirakaba Inner, Komadome one, central, shirakaba inner); not live yet |
| shiga-kogen-okushiga-kogen | skimap 49585 | HELD: regional panorama of all Shiga Kogen with numbered runs, no run names; none of our names appear |
| biwako-valley | skimap 46708 (2025-26 map, legend) | 8 runs; no change; チャンピオンコース read easier, kept; not live yet |
| yuzawa-nakazato | skimap 49563 (2026 map, legend; blue read as red) | 7 runs; no change; Angel, No. 5 left unrated; not live yet |
| minowa | skimap 32696 | HELD: numbered courses only, sheet names do not match |
| miyagi-zao-shiroishi | skimap 46448 | HELD: courses numbered 1-11 only, A-E names cannot be matched; no legend |
| arai-snow | none | HELD: no skimap area (skimap's Arai is Lotte Arai); try the resort's own site |
| minakami-kogen | skimap 46490 (legend; 2 names matched by number/position, spelled differently) | 8 runs; no change; not live yet |
| hakuba-iwatake | skimap 41142 (legend; double-diamond read as black) | 5 runs; 2 harder (ViewD, ViewC); ホワイトリボン unrated; ノース read easier, kept; not live yet |
| sugadaira-taro | skimap 32448 (legend; Taro and Pine Beak areas share names) | 3 runs only; no change; Family, Rabbit, 天狗 unrated (same names in two areas); not live yet |
| sapporo-kokusai-skiing | skimap 50096 | HELD: no printed legend (colours by convention only); transparent PNG |
| hakuba-sanosaka-snow | skimap 48939 (bilingual legend) | 6 runs; no change; not live yet |
| ojiro | skimap 47380 (legend with 5 levels) | 2 runs; 2 harder (小代コース, 大谷第1コース); 初中級/中上級 courses left unrated; not live yet |
| iox-arosa | skimap 49564 (legend) | 3 runs; no change; アサギリ (初・中級) and ヨーデル unrated; not live yet |
| 365-imajo-365 | skimap 46592 | HELD: no printed legend, numbered coloured labels only |
| hakodate-nanae-snowpark | skimap 39702 | HELD: legend marks 上級 red and 中級 purple (not the usual scheme), 2 runs only |
| shiga-kogen-yokoteyama, shiga-kogen-ichinose-family | skimap 49585/49586 | HELD: Shiga Kogen map is a regional panorama with numbered runs, no run names |
| kusatsu-onsen | skimap 1448 | HELD: only the Shakunage runs have names on our map |
| grand-sunpia-inawashiro | skimap 14257 (2016) | HELD: only a 2016 map exists |
| charmant-hiuchi-snow | skimap 22536 (2021) | HELD: our map has one named run; 2021 map |
| 47-hakuba-47, chateraise-valley-koumi, fukui-izumi, hachimantai-panorama-are, hida-funayama-snow-arkopia, iwappara, katashina-ogna-hotaka-snow, megahiraonsen-megahira, mt-t, new-greenpia-tsunan, owani-onsen-international, shinshu-matsumoto-nomugitoge, takamine-mountain-park, togari-onsen, yabuhara-kogen | various | HELD: no named runs on our map (OpenStreetMap has no names), so a map's ratings cannot be matched by name; would need matching by position and lifts |

## Status (2026-12-15)
Live maps pushed: kiroro, nozawa-onsen, furano and gala-yuzawa-snow (furano and gala were pushed before the Japanese-name fix and need a new push). Ratings committed but not yet pushed live (R2 push needs approval): furano and gala (redo), dynaland, hodaigi, honokidaira, white-world-oze-iwakura, aizu-kogen-daikura, biwako-valley, yuzawa-nakazato, minakami-kogen, hakuba-iwatake, sugadaira-taro, hakuba-sanosaka-snow, ojiro, iox-arosa, and (R2 shard) foret-blanche-vars-risoul, les-deux-alpes. Push with `node tools/maps_r2.mjs push <ids>` after `git fetch` of this branch; the maps on disk must be the ones this branch's apply_official.py produced (rerun apply_official.py on a fresh pull first).
