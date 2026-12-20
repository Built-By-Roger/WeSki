# Ratings shard Asia (2026-12-15)

**Live check, 2026-12-19.** 12 of 60 maps in Asia have a published ratings source matching the
resort file in `tools/official`. The other 48 remain unchecked. Earlier upload notes below are historical.

- Held, fanpark-bobrovy-log. The resort calls 9a [green in its opening notice](https://bobrovylog.ru/news/pervenstvo-i-chempionat-sfo-po-gornolyzhnomu-sportu?PAGEN_1=45)
  and [blue in its answers to visitors](https://bobrovylog.ru/qna/?PAGEN_1=25). The [current overview](https://bobrovylog.ru/about/)
  gives totals only. Verify the numbered runs against a current winter map before applying a list.

Maps are the resorts' own trail maps (via skimap.org). Apply with `tools/bulk/apply_official.py`; the maps on disk are not
pushed (the controller uploads). Tests (`tests/resorts`, `connections`, `cards`) pass with every applied map.

| Mountain | Source | Result |
| --- | --- | --- |
| muju-deogyusan-muju-deogyusan | skimap 41388 (legend) | 22 runs; no change |
| sobolinaya | skimap 47670 (numbered legend, colours) | 12 runs; harder: Могул, Зверева, Лесовозка, Президенская (read as off-piste routes); Западная read easier, kept; Слаломная left unrated (map black, OSM expert) |
| changbaishan-international | skimap 37922 (legend) | 14 runs; no change; 5 Marshal runs read easier, kept |
| nanshan | skimap 43459 (legend) | 15 runs; no change |
| songhua-lake | skimap 42548 (codes with level symbols) | 32 runs; no change; C3, F2 read easier, kept |
| beidahu | skimap 43409 (run table with levels; mixed levels left unrated) | 30 runs; harder: D29; D24 read easier, kept |
| resort-hebei-958659 (Fulong) | skimap 43408 (legend, symbols) | 30 runs; harder: C1, C2, B7, B8, A10; A5 read easier, kept; B2 and C3 (two levels under one name) unrated |
| resort-liaoning-ab0f23 (Dongbeiya) | skimap 30789 (legend, gem names) | 7 runs; harder: 10 蓝宝石高级道 |
| shijinglong | skimap 30644 (legend; runs 1-8 numbered like the map) | 8 runs; no change; 9 and 10 (teaching zones) unrated |
| resort-murmansk (Bolshoy Vudyavr) | skimap 49634 (numbered runs, legend) | 26 runs; no change; 19 read easier, kept |
| solnechnaya-dolina-sunny-valley | skimap 45235 (legend) | 4 rated; harder: Новая, Ильмен-Тау; 5 read easier, kept; Учебная unrated |
| elysian-gangchon | skimap 29044 (2017, legend) | 2 runs; no change; Leopard read easier, kept |

## Held
- rosa-khutor: rated from skimap 29972 (panorama, readable), but 3 unnamed pieces were hidden and Ober Khutor was cut off (tests failed); rating file removed, map unrated.
- shymbulak: rated (Professor, Konus, Green glade blue; Ak Barsik, Belyi Mishka, Zmeika green; Talgar, Asiada, Field of Miracles, Sunny Valley red), but the hidden unnamed piece left Green glade unreachable (tests failed); file removed. Retry with the unnamed piece kept.
- yongpyong: Korean-only guide map, no legend; names matched only by translation.
- pheonix-park (map is a tubing park), vivaldi-park-skiworld (no trail map), dombay (no run names), gubaha (620 px map), gorny-vozdukh-mountain-air (no run names), novinki (no names), sorochany (letter/number codes, no names), resort-leningrad (map numbers 1-12, our names are words), resort-nizhny-novgorod and krasnaya-glinka (numbers only, no legend), resort-udmurt (map has numbered runs, our names differ), krasnoye-ozero (3 freestyle features), didveli (Georgian legend, run names unreadable), oi-qaragai (numbers, tiny legend).
- China: resort-xinjiang-uyghur-6230ab (Hemu, 55 runs, labels too small), resort-hebei-c5960e (map shows 4 unnamed runs), resort-heilongjiang-c1de4b (map codes A1-B5, our names are words), beijing-yuyang-international (map names differ from ours, low res), resort-hebei-aad9d1 (coded labels too small), resort-hebei-d6b4a4 (no legend), resort-xinjiang-uyghur-1d4e49 (pictogram names), beijing-huaibei-international and resort-beijing-050860 (maps under 700 px), resort-hebei-10ae86 (Thaiwoo, map is a commercial plan), yunding-secret-garden (2017 map only), resort-hebei-504760, resort-jilin-8ee1c9, resort-inner-mongolia-07484f, resort-hebei-b2201b, resort-khanty-mansi, resort-beijing-343375, resort-sichuan-75041c, resort-north-ossetia-alania, resort-shanxi, resort-sichuan-4bed4a, resort-henan, tanay, polytech, resort-nizhny-novgorod: no skimap area or no usable map.
- No named runs on our map (all unnamed or lifts only): altay-alps, base-chunkurchak, edelweis, kirpichiki, mount-hermon-centro-de-esqui-monte-hermo, tuutari-park.
