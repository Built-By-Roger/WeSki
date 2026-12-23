# Steep lines the first search passed over (2026-12-23)

The first search (`tools/steep_unnamed.py`, tables in `steep-unnamed-lines.md` and `steep-named-lines.md`) did not list La Rosière Liaison
257135174, Røldal 543781516 and Kicking Horse Home Run 316623716. Why, line by line:

| Line | Why it was not listed |
| --- | --- |
| La Rosière 257135174 | measured over 100 m only (34 %; the 44 % is over 50 m), and European blue was held to the limit made for American blue (30 % average, 50 % over 100 m), although it is the easiest level on most European maps |
| Røldal 543781516 | the mountain has no ratings file, and only the 954 mountains with one were searched; the same too generous limit for European blue |
| Kicking Horse 316623716 | left out on purpose: the resort's own list has exactly this name, green. **It stays green.** |

Two more gaps of the same kind: red lines were never searched, and lines under 300 m were left out.

## The new search

All 1,251 live maps with runs or lifts apart from Jay Peak (274 of them without a ratings file), every shown green, blue and red line of 150 m or more that the resort's own list
does not confirm, measured over 50, 100 and 150 m. 352 lines on 211 mountains are steep for their colour:

- easiest level drawn blue: average 28 %, or 40 % over 50 m with 30 % over 150 m, or 38 % over 50 m with 33 % over 150 m;
- green: average 25 %, or 35 % over 50 m with 28 % over 150 m;
- red (and American blue): average 42 %, or 55 % over 50 m with 45 % over 150 m.

Most of these are ordinary: of the lines from the first two tables that could be checked, most turned out to be right. So only the clearly
steeper ones were changed: **easiest level with 45 % over 100 m or an average of 30 %; red and American blue with 60 % over 100 m or an average
of 45 %.** Moving a line 10 or 15 m in any direction takes at most 8 points off its
100 m figure, so these are not lines drawn slightly beside their run, and each was looked at on a plan with height lines. La Rosière and Røldal are below that limit and were changed because they were asked about by name.

## Raised one colour, as a guess: copies on the preview

No resort source was read for these. "As a guess" means that the app says the rating is unconfirmed and directions count the line one level harder still.
Marks such as "not on the resort's list" are kept. What a rebuild does to them: see below.

| Mountain | Build | Way | Name | Length m | Average % | Steepest 50 / 100 m % | Old | New |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3-5-3-5-pigadia | 3e76aa2fd22c | 136634095 |  | 812 | 21.9 | 53 / 50 | blue | red |
| 3-5-3-5-pigadia | 3e76aa2fd22c | 136634104 |  | 869 | 34.8 | 64 / 61 | blue | red |
| artesina | 9c73b6cea3f3 | 1234241789 |  | 472 | 20.0 | 52 / 45 | blue | red |
| cari | 7b710feca12e | 620653348 |  | 1337 | 23.3 | 58 / 47 | blue | red |
| corvatsch-furtschellas | eb23fd5f798c | 55888125 |  | 190 | 40.7 | 47 / 45 | blue | red |
| crevacol | d21098811c49 | 1262925737 |  | 267 | 31.9 | 50 / 48 | blue | red |
| grandeco-snow | 1361fd9f059a | 254090120 | モーグルC | 525 | 29.6 | 49 / 47 | green | red |
| jakobshorn | 24f7c35c93a2 | 551029610 |  | 262 | 33.1 | 54 / 45 | blue | red |
| kolasin-1450-kolasin-1450-rezort-1450 | 104f43698c0f | 775733473 | 5 | 2419 | 18.8 | 49 / 45 | blue | red |
| kolasin-1450-kolasin-1450-rezort-1450 | 104f43698c0f | 1245202469 | 3b | 356 | 37.4 | 63 / 57 | blue | red |
| kranjska-gora | 044ec6a68782 | 1169192057 |  | 723 | 40.7 | 68 / 64 | red | black |
| l-alpe-du-grand-serre | 05c52ced2046 | 213145942 | Stade | 506 | 30.1 | 40 / 37 | blue | red |
| la-clusaz | a39985c98c60 | 1546814336 |  | 309 | 47.6 | 59 / 56 | red | black |
| la-rosiere | a79745a540d0 | 257135174 | Liaison | 2777 | 13.0 | 44 / 34 | blue | red |
| la-thuile | 0f96fd5ad2d7 | 23859242 | Arnouvaz | 867 | 16.5 | 68 / 61 | red | black |
| les-contamines | c57550213c9f | 813176061 |  | 1044 | 11.3 | 79 / 48 | blue | red |
| leysin | 04d9f25b5943 | 48740079 |  | 819 | 21.5 | 46 / 45 | blue | red |
| meraker-alpinsenter | 7bc5f08dd6ac | 1101869825 |  | 403 | 27.2 | 50 / 48 | blue | red |
| monte-popolo-eben-im-pongau | f993e5d1cae9 | 1339586873 |  | 479 | 15.7 | 54 / 47 | blue | red |
| narvikfjellet | 7d7e6a478fa7 | 1095555851 |  | 520 | 32.5 | 40 / 39 | blue | red |
| park-city | 889af0302807 | 1036083683 |  | 853 | 23.9 | 61 / 60 | blue | black |
| prali | cdc47e12a389 | 298234717 |  | 498 | 30.7 | 40 / 40 | blue | red |
| resort-xinjiang-uyghur-6230ab | 76ddfba906c4 | 1127891883 |  | 726 | 40.0 | 67 / 61 | red | black |
| resort-xinjiang-uyghur-6230ab | 76ddfba906c4 | 1127891900 |  | 171 | 38.8 | 48 / 46 | green | red |
| rldal-skisenter | b299e10f02ec | 543781516 |  | 564 | 21.8 | 38 / 37 | blue | red |
| roccaraso-rivisondoli | 5859e6e95f57 | 776875565 |  | 488 | 23.5 | 52 / 47 | blue | red |
| schonried-saanenmoser-zweisimmen-st-step | db08728881c7 | 34560160 |  | 692 | 25.7 | 50 / 45 | blue | red |
| skiwelt | 05a0bc3f6f71 | 155815359 | Gampenkogelabfahrt II | 334 | 30.5 | 40 / 37 | blue | red |
| stevens-pass | 226f8a77b2a1 | 386643799 | Tye Bowl | 254 | 52.3 | 75 / 68 | blue | black |
| strandafjellet-skisenter | e9b8883e1d22 | 1117075268 |  | 979 | 30.0 | 42 / 41 | blue | red |
| sunnmrsalpane-skiarena-fjellseter | 1f4a44a94cc6 | 1116748531 |  | 722 | 30.1 | 42 / 40 | blue | red |
| superbagneres | 10bbcd7a524f | 1224722108 | Bigourdan | 748 | 33.6 | 46 / 45 | blue | red |
| togari-onsen | ad8b67828ec7 | 503411281 |  | 292 | 28.7 | 71 / 58 | green | red |
| yuzawa-park-yuzawa-paku-suki-ba | 65ff4e3a5a9a | 504416210 |  | 360 | 30.3 | 46 / 42 | green | red |
| yuzawa-park-yuzawa-paku-suki-ba | 65ff4e3a5a9a | 504416211 |  | 601 | 29.8 | 53 / 45 | green | red |

### Ten more, decided by the controller later that day

Named runs (three of the ten were taken back the same day, see "Taken back" below). The first nine are on mountains whose own list this branch had not read: raised one level as a guess until somebody reads it, and
**the resort's own rating then replaces the guess.** Variante Poutran is on the live map plus this one change; the controller's own copy of
that mountain (a1cc947e8509) is in preview/saved/alpe-d-huez-grand-domaine-a1cc947e8509.

| Mountain | Build | Way | Name | Length m | Average % | Steepest 50 / 100 m % | Old | New |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| estacio-de-muntanya-vall-de-nuria | ac4243ded00b | 296950381 | Coma del Clot | 353 | 30.8 | 41 / 37 | blue | red |
| macugnaga-moro | c9830ca5c431 | 467792569 | Meccia | 2782 | 33.2 | 65 / 61 | red | black |
| minowa | 112e4efd4b33 | 257209493 | サンダンス | 344 | 39.5 | 62 / 61 | red | black |
| miyagi-zao-shiroishi | 70dcc1271ded | 481606076 | Dコース | 492 | 40.0 | 65 / 60 | red | black |
| mount-lyford-alpine | fadc21f08ed0 | 296388590 | Thriller | 553 | 37.0 | 62 / 61 | blue | black |
| resort-heilongjiang-c1de4b | 3845d210d6c1 | 640840697 | Crystal | 638 | 31.5 | 42 / 41 | green | red |
| rosskopf | d210705ff85b | 672331477 | Talabfahrt - Discesa valle | 1843 | 27.6 | 80 / 62 | red | black |
| sun-valley-dollar-mountain | ceca05aaabad | 776091016 | Joint Venture | 389 | 32.7 | 47 / 40 | green | blue |
| tarmaby | 15ed60220f81 | 662450306 | Granbacken | 1088 | 27.6 | 58 / 56 | blue | red |
| alpe-d-huez-grand-domaine | 44aac55bef8e | 1219500862 | Variante Poutran | 277 | 19.3 | 53 / 48 | blue | red |

### Keeping them at a rebuild

- 28 lines on 25 mountains with a ratings file on one of the branches: `do_merge.py` writes them from `raised-ne2.json` as `way_ratings` with
  `unconfirmed`. `way_levels` would keep the old colour, and here the colour changes too.
- 13 lines on 12 mountains without one: whole ratings files marked `"partial"`, ready in `raised-partial-ne2.json`. Main's
  `verify_exists.py` would hide unlisted runs because of them (issue #659), so `do_merge.py` writes them only once that is mended
  (branch `claude/partial-ratings`); until then a rebuild loses these raises. Tried through `build_zones.py` and `verify_exists.py`: each
  file changes its own lines and nothing else.

### Taken back the same day: the resort's own list settles them

Another branch had read the resort's list, which was not looked at before the raise. **Before changing any rating, run
`python3 tools/bulk/on_lists.py <id>:<way>:<name>`:** it asks main and all four branches. `do_merge.py` asks the same of the merged
files and stops when a list settles a raised line. All four are back on live since 2026-12-23.

| Mountain | Way | Name | Raised to | The resort's own | Copy with it put back |
| --- | --- | --- | --- | --- | --- |
| estacio-de-muntanya-vall-de-nuria | 296950381 | Coma del Clot | red | blue: piste map with run table | ceaea3d07abb |
| sun-valley-dollar-mountain | 776091016 | Joint Venture | blue | green: mountain report and 2026-27 trail map | c7718e995807 |
| rosskopf | 672331477 | Talabfahrt | black | red: ski map 2026-27, no. 9 | 783ea8a75998 |
| skiwelt | 155815359 | Gampenkogelabfahrt II | red | blue: the resort's list, 119a | a2969b91f27e |

The other 41 are on no list on any branch. Leysin, Pigadia and Tarmaby have a file on aerial's branch that does not settle the line.

### Files without a run list that are not marked partial

46 ratings files on the branches rate by way number only. Read one by one on 2026-12-23: does the file cover everything the resort shows?

- **Not complete, to be marked `partial`:** kandersteg (done here: run 5 Läger is not placed; with its three pieces hidden five runs lose
  their way down). On the aerial branch: 3-5-3-5-pigadia, 47-hakuba-47, aeschiallmend, aizukogen-nango, amden-arvenbuel, brunnalm-st-jakob,
  charmant-hiuchi-snow, embergeralm, hohwald-beatenberg, leysin. A rebuild would mark 202 of their runs "not on the resort's list", which is not true.
- **Complete, and losing the pieces is right** (short links or lines the resort's map does not draw; nothing becomes unreachable): javorovy-vrch
  868092790, 868101972, 1047221774; iwappara 877916757; familienparadies-kranzberg 113281764; kranjska-gora 476112713, 484350629, 484350630;
  col-de-marcieu 204132318, 294937385.
- **Complete, a line on the map was missing in the file:** jasenska-dolina and norefjell (added here); szczyrk-mountain 768307403 and alpe-devero
  299986723, 299986724 (on the branches that own them).
- The others are complete.

`partial` works only once #659 is mended. Until then a rebuild of these eleven mountains treats the file as the full list.

## Steep enough, but not changed

| Mountain | Way | Name | Length m | Average % | Steepest 50 / 100 m % | Colour | Why |
| --- | --- | --- | --- | --- | --- | --- | --- |
| goldeck | 328854961 | Bärnbissabfahrt | 1284 | 31.5 | 42 / 40 | blue | stays blue, already a guess: blue on the resort's map of 2022-23 |
| groarltal-dorfgastein | 179001992 | Familien | 904 | 27.3 | 50 / 48 | blue | stays: the resort lists four runs "Familienabfahrt …", all blue; which one this is needs its map |
| les-contamines | 29181728 | Variante Boulevard | 820 | 16.7 | 71 / 47 | blue | stays: the resort lists a blue "Variante"; whether it is this one needs its map |
| murren-schilthorn | 373695816 |  | 3877 | 20.0 | 68 / 67 | red | right: the resort's no. 3, red (`tools/official`) |
| saalbach | 31865569 | Bergeralmabfahrt | 411 | 33.2 | 41 / 38 | blue | stays: the pieces above and below are the resort's own blue run of the same name |

## Steep for their colour, below the limit: where to look next

Not changed. Leave the three resorts that do not operate (Grand Sunpia, Geihoku, Divisadero) as they are; they are not in this list.

| Mountain | Way | Name | Colour | Length m | Average % | 50 / 100 / 150 m % | Ratings file |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 191-yawata-highland-191 | 451850364 |  | green | 697 | 23.0 | 35 / 33 / 32 | no |
| 3-5-3-5-pigadia | 136634125 |  | blue | 371 | 10.6 | 49 / 41 / 38 | no |
| 4-vallees-verbier-la-tzoumaz-nendaz-veys | 28234453 | Moneyeu | blue | 746 | 21.0 | 40 / 34 / 30 | yes |
| 4-vallees-verbier-la-tzoumaz-nendaz-veys | 446319346 | Gentianes - La Chaux | red | 652 | 29.0 | 55 / 52 / 50 | yes |
| 47-hakuba-47 | 454570742 |  | green | 3652 | 14.4 | 37 / 31 / 30 | no |
| abondance | 787515409 |  | blue | 804 | 25.3 | 44 / 41 / 39 | yes |
| adelboden-lenk | 29569980 | Route 9 | blue | 966 | 18.9 | 42 / 40 / 37 | yes |
| adelboden-lenk | 475945530 |  | red | 349 | 28.6 | 61 / 59 / 50 | yes |
| adelboden-lenk | 475945566 | Chuenisbärgli - Bergläger | blue | 581 | 26.8 | 41 / 38 / 36 | yes |
| aletsch-arena | 1508000648 |  | blue | 192 | 27.6 | 40 / 36 / 34 | yes |
| alpe-d-huez-grand-domaine | 222115164 | Cristalliere | blue | 1104 | 29.6 | 46 / 41 / 38 | yes |
| alpe-d-huez-grand-domaine | 1499660857 | Stade | red | 1186 | 37.2 | 55 / 50 / 47 | yes |
| alta-snowbird | 564199019 | Race Course Saddle | blue | 531 | 35.3 | 62 / 58 / 53 | yes |
| altay-alps | 542759156 |  | green | 424 | 20.3 | 35 / 30 / 28 | no |
| altay-alps | 542759158 |  | green | 689 | 28.1 | 42 / 41 / 38 | no |
| altay-alps | 542759160 |  | green | 878 | 24.0 | 44 / 43 / 41 | no |
| altay-alps | 542759161 |  | green | 744 | 14.4 | 40 / 39 / 37 | no |
| altay-alps | 542759165 |  | green | 1404 | 15.0 | 38 / 34 / 32 | no |
| amihari-onsen | 871516302 |  | green | 368 | 23.8 | 38 / 35 / 31 | no |
| amihari-onsen | 871516305 |  | green | 273 | 26.2 | 42 / 39 / 35 | no |
| auronzo | 374172311 | Alberto Tomba | red | 1508 | 26.4 | 65 / 59 / 56 | no |
| auronzo | 374172313 | Ansiei | blue | 228 | 21.0 | 49 / 38 / 30 | no |
| aussois | 93259756 | Paerot | blue | 1136 | 21.9 | 38 / 37 / 35 | yes |
| bald-mountain | 923545053 | Easy Out | green | 696 | 18.7 | 45 / 41 / 35 | no |
| bardonecchia | 49714695 |  | green | 289 | 14.8 | 36 / 32 / 28 | yes |
| base-chunkurchak | 322495809 |  | green | 265 | 28.0 | 45 / 41 / 37 | no |
| beidahu | 1245451194 | H18南楼大道 | green | 4458 | 15.9 | 45 / 37 / 35 | yes |
| beidahu | 1313129890 | 老闪电道 | green | 991 | 22.8 | 38 / 32 / 32 | yes |
| bergbahnen-werfenweng | 1356138355 | IKARUS Talabfahrt | blue | 1039 | 21.1 | 38 / 36 / 35 | yes |
| bike-spicak | 44369625 | Lubák | blue | 539 | 22.8 | 40 / 38 / 35 | no |
| bjorkliden | 691077393 |  | blue | 266 | 27.2 | 42 / 39 / 35 | yes |
| bormio | 1135764521 |  | blue | 181 | 30.1 | 43 / 39 / 34 | yes |
| centar-ravna-planina-pale-center-ravna-p | 753408126 | 3 | blue | 794 | 21.9 | 53 / 38 / 33 | yes |
| cerro-catedral | 331812608 |  | green | 1270 | 19.3 | 39 / 36 / 33 | yes |
| champorcher | 910512613 | Snowpark | red | 365 | 12.4 | 65 / 57 / 46 | no |
| chamrousse-isere-13e89a | 210631968 | Perchette | blue | 950 | 20.1 | 41 / 35 / 31 | yes |
| courchevel-meribel | 107475282 |  | red | 381 | 31.2 | 56 / 51 / 46 | yes |
| dombay | 402648154 | Нижний лягушатник | green | 254 | 34.0 | 49 / 44 / 39 | yes |
| eaglecrest | 1010413016 | Super G | blue | 290 | 40.2 | 60 / 57 / 47 | yes |
| edelweis | 1019542401 |  | green | 473 | 20.2 | 40 / 35 / 33 | no |
| embergeralm | 1054820324 |  | blue | 537 | 27.8 | 39 / 35 / 34 | yes |
| espace-diamant | 245896173 |  | green | 168 | 28.9 | 39 / 36 / 30 | yes |
| espace-diamant | 327314620 | La Grange | blue | 1083 | 24.7 | 39 / 36 / 33 | yes |
| estacio-d-esqui-baqueira-beret | 334320144 |  | blue | 321 | 23.9 | 41 / 37 / 34 | yes |
| fanningberg | 33197859 |  | blue | 493 | 22.1 | 39 / 36 / 35 | no |
| fanpark-bobrovy-log | 905452851 | 9a | green | 1907 | 17.7 | 49 / 44 / 37 | no |
| folgarida-marilleva | 50841053 | Casina | blue | 297 | 23.6 | 51 / 41 / 36 | yes |
| foret-blanche-vars-risoul | 30099876 |  | blue | 199 | 30.1 | 38 / 35 / 34 | yes |
| foret-blanche-vars-risoul | 1167740225 |  | blue | 432 | 23.5 | 42 / 39 / 35 | yes |
| gala-yuzawa-snow | 1235756714 |  | green | 228 | 33.3 | 47 / 39 / 38 | yes |
| gala-yuzawa-snow | 1238347532 |  | green | 154 | 28.7 | 37 / 30 / 29 | yes |
| gantrisch-gurnigel | 572935461 |  | blue | 494 | 22.1 | 45 / 38 / 34 | yes |
| gausta-skisenter | 1020947239 |  | green | 1564 | 20.2 | 42 / 32 / 31 | no |
| gausta-skisenter | 1022096625 |  | blue | 643 | 15.0 | 40 / 35 / 32 | no |
| gerlitzen-alpe | 1587205535 |  | green | 167 | 28.8 | 36 / 32 / 30 | yes |
| golm | 30246910 |  | blue | 1769 | 22.9 | 39 / 36 / 34 | yes |
| groarltal-dorfgastein | 23404742 | Familien | blue | 1413 | 26.2 | 41 / 33 / 33 | yes |
| groer-arber-velky-javor | 29385390 | Damenstrecke (D) | blue | 907 | 16.5 | 41 / 37 / 33 | no |
| gulmarg | 1358174206 | Groomer Run | green | 2979 | 13.2 | 36 / 33 / 29 | no |
| gulmarg | 1479259465 |  | red | 480 | 40.4 | 57 / 53 / 51 | no |
| gulmarg | 1479259466 |  | red | 1212 | 35.5 | 55 / 51 / 50 | no |
| gulmarg | 1479259467 |  | red | 976 | 28.5 | 60 / 57 / 56 | no |
| gulmarg | 1479259468 |  | red | 765 | 33.1 | 60 / 59 / 58 | no |
| gulmarg | 1479259470 |  | red | 616 | 22.6 | 56 / 51 / 51 | no |
| hakusan-senjo-onsen-seymour | 452859424 |  | green | 416 | 24.9 | 35 / 30 / 28 | no |
| herlikovice | 151990195 | Severní I | blue | 341 | 27.1 | 51 / 44 / 39 | yes |
| heutal | 419948913 |  | blue | 1118 | 21.1 | 50 / 43 / 39 | no |
| hochkossen-unterberghorn | 1071907911 |  | blue | 701 | 18.2 | 49 / 36 / 32 | yes |
| hochoetz-kuhtai | 764208094 |  | blue | 314 | 28.3 | 44 / 37 / 36 | yes |
| hochzillertal-hochfugen | 1481678526 |  | blue | 1198 | 18.1 | 43 / 37 / 33 | yes |
| honokidaira | 1561330537 | エアターンコース | green | 1317 | 16.4 | 38 / 34 / 28 | yes |
| hovden-alpinsenter | 1024319672 |  | blue | 989 | 17.4 | 39 / 36 / 33 | yes |
| hundle-thalkirchdorf | 189370634 |  | blue | 1126 | 14.8 | 41 / 34 / 30 | yes |
| hundle-thalkirchdorf | 392771997 |  | blue | 1196 | 12.7 | 42 / 39 / 34 | yes |
| iox-arosa | 452862616 | アサギリコース | green | 584 | 17.1 | 43 / 35 / 29 | yes |
| jackson-hole | 318672160 | F.I.S. Cut | blue | 193 | 47.9 | 61 / 59 / 53 | yes |
| javorinka | 1242019719 |  | blue | 747 | 24.2 | 40 / 37 / 36 | no |
| jeunesse-kurikoma | 505797383 |  | green | 1063 | 21.6 | 40 / 33 / 32 | yes |
| juwel-alpbachtal-wildschonau | 53375734 |  | blue | 1555 | 15.0 | 54 / 37 / 30 | yes |
| kals-matrei | 728369875 |  | blue | 592 | 20.3 | 45 / 40 / 36 | yes |
| kandersteg | 4229324 |  | red | 589 | 18.6 | 63 / 56 / 46 | yes |
| kartepe | 294037579 |  | blue | 654 | 24.6 | 38 / 36 / 33 | no |
| kartepe | 294037581 |  | red | 1019 | 31.1 | 63 / 58 / 52 | no |
| kartepe | 294037584 |  | blue | 1402 | 21.2 | 41 / 41 / 40 | no |
| kasberg-grunau-almtal | 51707244 |  | blue | 431 | 26.0 | 50 / 36 / 33 | yes |
| katashina-ogna-hotaka-snow | 503126369 |  | green | 395 | 19.3 | 35 / 34 / 33 | no |
| kaunertaler-gletscher | 1125721388 | Kaunipiste | blue | 764 | 22.0 | 47 / 39 / 34 | yes |
| kicking-horse | 86573622 |  | green | 218 | 20.6 | 38 / 35 / 29 | yes |
| kolasin-1450-kolasin-1450-rezort-1450 | 752918047 | 3 | blue | 1688 | 18.0 | 40 / 37 / 35 | yes |
| kolasin-1450-kolasin-1450-rezort-1450 | 775733400 |  | blue | 1062 | 18.5 | 46 / 42 / 42 | yes |
| kolasin-1450-kolasin-1450-rezort-1450 | 775733401 |  | blue | 669 | 25.6 | 42 / 41 / 38 | yes |
| kolasin-1450-kolasin-1450-rezort-1450 | 775733403 |  | blue | 2570 | 15.5 | 41 / 39 / 36 | yes |
| krasnaya-glinka | 692074606 | 5 | blue | 642 | 18.5 | 42 / 39 / 38 | no |
| kvitfjell | 320426943 |  | blue | 173 | 27.9 | 43 / 37 / 30 | yes |
| l-audibergue | 261580399 | Le Faucon | green | 239 | 21.9 | 36 / 33 / 29 | no |
| la-clusaz | 30245446 |  | blue | 452 | 21.8 | 42 / 40 / 36 | yes |
| la-plagne | 668715509 | Variante Emile Allais | blue | 265 | 27.8 | 42 / 40 / 36 | yes |
| la-plagne | 677132965 | Stade de slalom Jean-Luc Crétier | red | 1017 | 33.6 | 55 / 48 / 45 | yes |
| la-thuile | 262734353 | Stade de Slalom | blue | 471 | 27.4 | 38 / 35 / 33 | yes |
| las-lenas | 294534939 |  | green | 792 | 25.0 | 44 / 41 / 37 | yes |
| le-chazelet | 793932327 | Martignard | blue | 733 | 28.5 | 41 / 38 / 37 | no |
| le-granier | 257294768 | Quarty | blue | 356 | 29.7 | 42 / 41 / 40 | yes |
| le-granier | 257294770 | Quarty | blue | 639 | 27.5 | 45 / 44 / 41 | yes |
| le-lioran | 83832184 | Stade | blue | 266 | 29.3 | 40 / 37 / 36 | yes |
| le-sauze-1400-le-super-sauze-1700 | 1426293384 |  | blue | 178 | 31.1 | 40 / 37 / 32 | yes |
| lecht-2090 | 1119250752 |  | blue | 591 | 17.9 | 41 / 35 / 32 | no |
| lecht-2090 | 1119250753 |  | blue | 602 | 17.6 | 42 / 39 / 34 | no |
| les-contamines | 1265516486 |  | blue | 336 | 26.3 | 38 / 36 / 36 | yes |
| les-deux-alpes | 44625683 |  | red | 317 | 44.5 | 58 / 55 / 52 | yes |
| les-deux-alpes | 44626287 |  | blue | 175 | 29.6 | 44 / 39 / 34 | yes |
| les-deux-alpes | 660937151 |  | red | 314 | 40.0 | 59 / 53 / 47 | yes |
| les-monts-d-olmes | 245533321 |  | blue | 959 | 22.5 | 39 / 38 / 35 | yes |
| leysin | 48740061 |  | blue | 1006 | 23.5 | 38 / 36 / 33 | no |
| leysin | 48740066 |  | blue | 694 | 28.1 | 39 / 38 / 38 | no |
| leysin | 48740101 |  | blue | 386 | 22.4 | 46 / 40 / 36 | no |
| leysin | 98297860 |  | blue | 275 | 26.7 | 42 / 37 / 32 | no |
| los-puquios | 688978011 |  | green | 308 | 22.8 | 36 / 34 / 32 | yes |
| loup-loup-bowl | 266484168 | Loup Run | green | 2016 | 18.5 | 43 / 38 / 36 | no |
| loup-loup-bowl | 1361889809 | Ridge | green | 1474 | 25.3 | 41 / 37 / 36 | no |
| loup-loup-bowl | 1361889813 | Double Z | green | 582 | 28.0 | 36 / 34 / 34 | no |
| malenovice | 328180204 | Malá | red | 233 | 41.4 | 64 / 56 / 49 | no |
| mammoth | 1499653534 | East Bowl | blue | 548 | 36.0 | 55 / 53 / 52 | yes |
| marbachegg | 548908743 |  | blue | 1499 | 23.0 | 41 / 38 / 33 | no |
| meiringen-hasliberg | 32653267 |  | blue | 2194 | 20.5 | 45 / 35 / 32 | yes |
| meiringen-hasliberg | 104016230 |  | red | 510 | 37.9 | 55 / 53 / 53 | yes |
| minowa | 257209489 | P.P | green | 673 | 26.7 | 34 / 34 / 32 | no |
| minowa | 257209494 | ファミリーゲレンデ | green | 663 | 16.6 | 38 / 32 / 28 | no |
| minowa | 257209499 | メイプルストリート | green | 787 | 24.9 | 36 / 35 / 35 | no |
| miyagi-zao-shiroishi | 481606065 | Bコース | green | 273 | 28.0 | 42 / 37 / 34 | no |
| miyagi-zao-shiroishi | 481606068 | Aコース | green | 964 | 22.3 | 42 / 40 / 39 | no |
| miyagi-zao-shiroishi | 481606071 | Cコース | red | 305 | 37.0 | 57 / 50 / 46 | no |
| miyagi-zao-shiroishi | 481606074 | Bコース | red | 234 | 46.9 | 62 / 58 / 54 | no |
| miyagi-zao-shiroishi | 481606079 | Eコース | red | 280 | 45.6 | 58 / 55 / 52 | no |
| miyagi-zao-sumikawasu-snow-park | 482033667 | * | red | 476 | 24.4 | 65 / 54 / 46 | yes |
| mizuho-highland | 451884740 |  | red | 1653 | 29.5 | 57 / 55 / 54 | no |
| montgenevre | 606605448 | Montquitaine | blue | 292 | 28.6 | 43 / 42 / 39 | yes |
| montgenevre | 606605451 | Montquitaine | blue | 306 | 24.6 | 39 / 37 / 34 | yes |
| mount-hermon-centro-de-esqui-monte-hermo | 95227416 |  | green | 367 | 19.5 | 38 / 34 / 34 | no |
| mount-lyford-alpine | 296388592 |  | blue | 553 | 39.4 | 60 / 59 / 57 | no |
| mt-t | 180888349 |  | green | 410 | 29.7 | 41 / 37 / 36 | no |
| mt-t | 503094297 |  | green | 446 | 25.9 | 41 / 38 / 36 | no |
| mt-t | 503094305 |  | green | 296 | 20.8 | 37 / 34 / 29 | no |
| mt-t | 503094470 |  | red | 2803 | 20.2 | 55 / 50 / 46 | no |
| murren-schilthorn | 208096178 |  | blue | 681 | 22.9 | 46 / 40 / 36 | yes |
| murren-schilthorn | 208114577 |  | red | 385 | 26.4 | 58 / 50 / 46 | yes |
| murren-schilthorn | 566822760 |  | red | 507 | 40.9 | 58 / 55 / 53 | yes |
| nagyvillam-sipalya-visegrad | 148751293 |  | red | 172 | 47.9 | 55 / 54 / 50 | no |
| obergurgl-hochgurgl | 777486423 | Verbindung Mahdstudllift | blue | 809 | 17.5 | 41 / 38 / 35 | yes |
| oguna-hotaka | 503122382 | 第1ゲレンデ | green | 603 | 23.4 | 44 / 38 / 35 | no |
| oi-qaragai | 1124777944 | Irbis | green | 277 | 26.5 | 53 / 38 / 34 | no |
| okutadami-maruyama | 627205972 | Course C | red | 664 | 33.5 | 55 / 51 / 46 | no |
| okutadami-maruyama | 627205978 |  | green | 295 | 23.0 | 37 / 34 / 30 | no |
| orcieres-merlette | 1157451300 |  | blue | 641 | 17.4 | 40 / 35 / 31 | yes |
| pal-arinsal | 269525358 |  | red | 853 | 32.4 | 57 / 53 / 51 | yes |
| park-city | 990515735 | Off Ramp | blue | 441 | 27.9 | 57 / 54 / 51 | yes |
| pelion-agriolefkes-centre | 170305654 |  | green | 1801 | 11.4 | 42 / 37 / 32 | no |
| perisher | 708741899 |  | green | 153 | 28.2 | 36 / 33 / 28 | yes |
| peyragudes | 203579988 | Passe Bleue | blue | 637 | 28.1 | 42 / 40 / 40 | yes |
| peyragudes | 217554415 | Isards | red | 376 | 30.5 | 56 / 48 / 47 | yes |
| peyragudes | 217589662 |  | blue | 168 | 29.6 | 43 / 37 / 32 | yes |
| pheonix-park | 1420120608 | half pipe | green | 439 | 21.5 | 46 / 37 / 33 | no |
| poley-mountain | 317201200 |  | green | 979 | 20.0 | 36 / 33 / 31 | yes |
| pontechianale | 768080994 |  | blue | 272 | 23.3 | 45 / 33 / 30 | no |
| pontechianale | 768080996 |  | blue | 684 | 27.3 | 42 / 41 / 38 | no |
| pontechianale | 768080997 |  | red | 455 | 37.3 | 55 / 53 / 51 | no |
| pra-loup-1600 | 1412720398 | Crête | red | 714 | 25.4 | 60 / 54 / 49 | yes |
| praz-de-lys-sommand | 705701220 | La Traverse | blue | 991 | 20.5 | 40 / 36 / 33 | yes |
| puy-saint-vincent | 195658690 | La Balme | blue | 1146 | 27.3 | 38 / 34 / 33 | yes |
| radstadt-altenmarkt | 442930479 | Familien-Abfahrt | blue | 2253 | 25.1 | 38 / 36 / 35 | no |
| radstadt-altenmarkt | 449873148 | Nössler | blue | 1886 | 19.9 | 43 / 37 / 33 | no |
| raurisertal | 472323525 |  | blue | 1439 | 19.5 | 40 / 32 / 31 | yes |
| reallon | 277069528 | Auriga | blue | 1145 | 23.5 | 39 / 38 / 37 | no |
| reallon | 277069531 | Columba | blue | 308 | 29.6 | 36 / 33 / 31 | no |
| red-river | 331312361 | Hollywood | green | 621 | 20.4 | 41 / 34 / 28 | yes |
| reiteralm | 24271038 | Schoberbahn (Almanger) | blue | 1202 | 17.6 | 44 / 36 / 32 | yes |
| resort-xinjiang-uyghur-1d4e49 | 1020146548 | 欢乐谷 | red | 2155 | 22.8 | 56 / 47 / 46 | no |
| resort-xinjiang-uyghur-6230ab | 1127891895 |  | green | 185 | 35.2 | 45 / 44 / 38 | yes |
| resort-xinjiang-uyghur-6230ab | 1127891928 | 可可托海道 | green | 5144 | 12.2 | 50 / 40 / 34 | yes |
| resort-xinjiang-uyghur-6230ab | 1127891929 | 可可托海道 | green | 2374 | 12.3 | 47 / 39 / 32 | yes |
| revelstoke-mountain | 1317062099 |  | blue | 246 | 44.1 | 55 / 50 / 48 | yes |
| rinerhorn | 51566861 |  | red | 1707 | 26.4 | 56 / 50 / 46 | yes |
| rinerhorn | 51566882 |  | blue | 1291 | 24.1 | 43 / 40 / 36 | yes |
| rinerhorn | 1556495837 |  | blue | 800 | 18.4 | 44 / 37 / 33 | yes |
| rittner-horn-corno-del-renon | 477374938 | Pemmern - Tre Vie | blue | 896 | 17.6 | 38 / 36 / 33 | no |
| rldal-skisenter | 543781542 |  | blue | 191 | 32.7 | 46 / 41 / 36 | no |
| rldal-skisenter | 543781547 |  | blue | 1452 | 24.1 | 43 / 40 / 37 | no |
| rosa-khutor | 260784106 |  | blue | 300 | 25.3 | 49 / 39 / 33 | yes |
| rosa-khutor | 404919891 |  | green | 283 | 35.8 | 48 / 44 / 41 | yes |
| rosa-khutor | 781636083 |  | blue | 518 | 24.2 | 51 / 43 / 40 | yes |
| rosskopf | 245204455 | Sonne | blue | 1468 | 17.7 | 48 / 41 / 36 | no |
| rosskopf | 881573372 | Slalom | blue | 607 | 18.3 | 39 / 38 / 36 | no |
| saas-fee | 30724103 | Spielboden | red | 1269 | 31.1 | 59 / 52 / 47 | yes |
| saas-fee | 1317588491 | Trainingspiste (Sommer) | red | 673 | 36.5 | 62 / 56 / 53 | yes |
| sachty | 1041258425 | Turistická | blue | 1397 | 12.9 | 43 / 37 / 35 | no |
| sahoro | 327565016 |  | green | 232 | 24.5 | 36 / 33 / 31 | yes |
| sainte-anne-la-condamine | 261280726 | Les Lauzières | blue | 1949 | 23.0 | 42 / 38 / 36 | no |
| sainte-anne-la-condamine | 261281763 | Les Vallons | green | 1276 | 21.4 | 35 / 34 / 32 | no |
| sainte-anne-la-condamine | 261281765 | La Traditionnelle | blue | 2045 | 23.0 | 39 / 37 / 35 | no |
| sainte-foy-tarentaise | 1512277694 |  | red | 226 | 40.3 | 63 / 54 / 50 | yes |
| san-martino-di-castrozza-passo-rolle | 60638443 |  | red | 600 | 29.0 | 62 / 51 / 45 | yes |
| sanlaiva | 506287013 | Panorama course | red | 879 | 31.4 | 57 / 55 / 53 | yes |
| sauda-skisenter | 1121630232 |  | green | 828 | 22.1 | 36 / 33 / 30 | no |
| schonried-saanenmoser-zweisimmen-st-step | 34167725 | 34 | blue | 987 | 25.8 | 49 / 44 / 42 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 34206307 |  | blue | 1015 | 19.0 | 42 / 39 / 35 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 34319210 |  | blue | 1219 | 21.8 | 44 / 41 / 38 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 34325255 |  | blue | 1001 | 13.6 | 38 / 36 / 35 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 34374997 |  | blue | 1509 | 18.3 | 44 / 37 / 32 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 77195646 |  | blue | 199 | 33.2 | 41 / 36 / 36 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 95409401 |  | blue | 520 | 22.9 | 39 / 36 / 36 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 95409411 |  | blue | 534 | 22.2 | 40 / 36 / 36 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 675595008 |  | blue | 519 | 24.0 | 45 / 39 / 35 | yes |
| schonried-saanenmoser-zweisimmen-st-step | 1462649804 | 5 | red | 867 | 33.9 | 58 / 49 / 47 | yes |
| schwarzsee | 159152799 | Kaiseregg blau | blue | 612 | 26.9 | 40 / 38 / 37 | no |
| scopello-alpe-di-mera | 298866773 | Pianaccia | blue | 518 | 18.0 | 41 / 35 / 30 | no |
| shiga-kogen-okushiga-kogen | 781604540 |  | green | 180 | 28.4 | 38 / 35 / 31 | no |
| shiga-kogen-yokoteyama | 456260157 | Yokoteyama 2nd Gelande | green | 332 | 24.7 | 42 / 39 / 37 | no |
| shuttleberg-flachauwinkl-kleinarl | 833630329 |  | red | 847 | 32.0 | 71 / 52 / 45 | yes |
| sirdal-skisenter | 48483670 |  | green | 615 | 14.9 | 40 / 34 / 29 | no |
| sirdal-skisenter | 339253228 |  | green | 662 | 24.2 | 37 / 35 / 31 | no |
| skiareal-horni-domky-lysa-hora | 210636436 | Turistická | blue | 2160 | 24.8 | 41 / 37 / 35 | no |
| skiareal-horni-domky-lysa-hora | 210636437 | Turistická | blue | 319 | 23.8 | 47 / 43 / 38 | no |
| skiareal-klinovec | 484485383 | Lázeňská | blue | 565 | 17.6 | 47 / 39 / 35 | no |
| skiareal-plesivec | 1014147722 |  | blue | 529 | 23.3 | 49 / 42 / 36 | no |
| skiwelt | 28949234 | Foischingabfahrt a | blue | 1673 | 23.5 | 39 / 38 / 37 | yes |
| skiwelt | 155775238 | Skiweg Fleiding Nord | blue | 1226 | 14.1 | 47 / 40 / 35 | yes |
| skiwelt | 400862070 | Steindlabfahrt | blue | 926 | 18.8 | 40 / 39 / 39 | yes |
| skiwelt | 404313101 | Hollernabfahrt | blue | 2613 | 19.8 | 38 / 37 / 36 | yes |
| skiwelt | 479846378 | Skiabfahrt Windau | blue | 4428 | 19.2 | 38 / 36 / 35 | yes |
| skiwelt | 765993192 | Neuhögen Abfahrt | blue | 1104 | 25.3 | 40 / 38 / 35 | yes |
| skiwelt | 1576924868 | 31 | red | 372 | 39.3 | 56 / 52 / 49 | yes |
| skiwelt-schoneck | 206530944 |  | blue | 196 | 29.3 | 46 / 40 / 35 | no |
| sky-tavern | 1211522985 | High Five | blue | 305 | 42.6 | 52 / 47 / 47 | yes |
| snow-ridge | 1333776759 | South Park | green | 609 | 21.2 | 35 / 32 / 32 | yes |
| sorenberg | 378220931 |  | red | 888 | 28.2 | 55 / 49 / 47 | yes |
| soszow | 53357854 |  | blue | 415 | 21.9 | 47 / 38 / 32 | no |
| spieljoch-fugen | 1387348455 |  | red | 331 | 44.6 | 56 / 53 / 52 | yes |
| storklinten | 1590520898 | Gläntan | blue | 307 | 19.7 | 42 / 35 / 31 | no |
| strandafjellet-skisenter | 319728903 |  | green | 890 | 20.9 | 35 / 30 / 28 | no |
| strandafjellet-skisenter | 1117075258 |  | green | 391 | 27.9 | 35 / 34 / 33 | no |
| strandafjellet-skisenter | 1117075260 |  | green | 614 | 25.2 | 37 / 33 / 31 | no |
| strandafjellet-skisenter | 1117075263 |  | green | 536 | 26.7 | 40 / 38 / 33 | no |
| strandafjellet-skisenter | 1117075269 |  | green | 3346 | 18.2 | 35 / 33 / 31 | no |
| strandafjellet-skisenter | 1117075295 |  | green | 1357 | 22.5 | 36 / 34 / 32 | no |
| sugadaira-taro | 1476135885 |  | green | 837 | 18.0 | 46 / 33 / 29 | yes |
| sulden | 771943787 |  | red | 414 | 29.9 | 56 / 54 / 50 | yes |
| sun-valley-dollar-mountain | 776091003 | Forbidden Fruit | green | 582 | 21.0 | 44 / 38 / 33 | no |
| sun-valley-dollar-mountain | 776091006 | Sepp | green | 490 | 22.7 | 35 / 33 / 31 | no |
| sun-valley-dollar-mountain | 776091010 | Lombard Street | green | 237 | 29.1 | 39 / 37 / 31 | no |
| sun-valley-dollar-mountain | 776091017 | Arrowhead Way | green | 259 | 27.6 | 37 / 35 / 33 | no |
| sun-valley-dollar-mountain | 776091021 |  | green | 655 | 17.6 | 36 / 33 / 32 | no |
| sunnmrsalpane-skiarena-fjellseter | 1116748532 |  | green | 1179 | 21.2 | 38 / 35 / 35 | no |
| superbagneres | 104328201 | Marmottes | blue | 288 | 30.3 | 38 / 37 / 35 | yes |
| tanndalen | 901929452 |  | blue | 231 | 30.0 | 39 / 36 / 33 | yes |
| tanvaldsky-spicak | 1350742836 | pod Lesem | blue | 269 | 30.6 | 49 / 40 / 38 | no |
| taos-valley | 53800632 |  | blue | 191 | 46.4 | 63 / 51 / 49 | yes |
| tarmaby | 1389220692 | Anjabacken | blue | 322 | 22.4 | 38 / 35 / 33 | no |
| tarmaby | 1389220695 | Lillians | blue | 537 | 27.2 | 44 / 40 / 37 | no |
| tiffindell | 23907194 | Main Slope | blue | 311 | 44.6 | 51 / 47 / 46 | no |
| tignes-val-disere | 23139770 | Saxifrage | red | 713 | 32.7 | 61 / 56 / 50 | yes |
| tignes-val-disere | 30700554 | Glacier | blue | 1545 | 18.2 | 38 / 36 / 33 | yes |
| tignes-val-disere | 56681511 | Joubarbe | blue | 574 | 23.4 | 41 / 40 / 39 | yes |
| tignes-val-disere | 90410038 |  | blue | 681 | 25.6 | 38 / 35 / 34 | yes |
| tignes-val-disere | 330481984 | Verte, Mont Blanc | green | 735 | 15.9 | 36 / 35 / 32 | yes |
| togakushi | 1560647759 | 中社中央バーン | green | 436 | 21.7 | 40 / 35 / 32 | yes |
| togari-onsen | 503411269 |  | green | 1276 | 19.3 | 37 / 31 / 30 | no |
| torgnon | 91789670 | Chantorné-Mongnod | blue | 388 | 25.5 | 38 / 38 / 35 | yes |
| trafoi | 180184885 | 3 | blue | 1120 | 24.8 | 43 / 40 / 37 | no |
| trafoi | 244923529 | 2 | blue | 1755 | 19.6 | 57 / 38 / 32 | no |
| trafoi | 244924204 | 7 | red | 614 | 19.3 | 68 / 57 / 49 | no |
| trafoi | 244924533 | 9 | blue | 1055 | 21.7 | 41 / 37 / 34 | no |
| unterberg | 42778047 | Talabfahrt | blue | 1760 | 11.9 | 54 / 41 / 30 | no |
| unterberg | 84286406 | Muldenabfahrt | blue | 621 | 21.3 | 44 / 40 / 37 | no |
| val-d-allos-le-seignus | 277427522 | Gros Tapy | red | 1892 | 27.0 | 58 / 55 / 50 | yes |
| val-d-allos-le-seignus | 508263228 | Valcibière | red | 3057 | 24.8 | 56 / 50 / 50 | yes |
| val-d-allos-le-seignus | 1426649537 |  | red | 369 | 39.2 | 60 / 57 / 54 | yes |
| val-gardena-groden-gherdeina | 95423750 | Dantercepies Variante | blue | 690 | 25.4 | 39 / 37 / 35 | yes |
| val-thorens | 47586797 |  | blue | 422 | 25.9 | 39 / 37 / 35 | yes |
| val-thorens | 104717496 | Plan du Bouquet | blue | 1147 | 22.2 | 41 / 36 / 34 | yes |
| val-thorens | 1044470314 |  | blue | 267 | 20.6 | 38 / 37 / 33 | yes |
| valfjallet-skicenter | 543403986 | Danmark | green | 326 | 19.7 | 36 / 32 / 29 | yes |
| vals | 30981726 |  | blue | 970 | 21.6 | 50 / 41 / 36 | yes |
| vent | 507947686 |  | blue | 1069 | 27.0 | 43 / 41 / 40 | yes |
| vicheres-bavon | 1022896508 |  | red | 643 | 38.9 | 59 / 56 / 53 | yes |
| vigo-di-fassa-ciampedie | 30792447 | Vajolet 1 | blue | 1478 | 16.9 | 49 / 32 / 32 | no |
| vigo-di-fassa-ciampedie | 208093057 | Thöni | red | 2790 | 22.7 | 62 / 51 / 46 | no |
| vigo-di-fassa-ciampedie | 335033076 | Ciampedie - Pian Pecei | blue | 1022 | 18.0 | 42 / 34 / 30 | no |
| wakasa-hyonosen-wakasa-hyonosen-suki-ba | 452136021 |  | green | 484 | 23.0 | 41 / 38 / 35 | no |
| weisee-gletscherwelt | 209911907 |  | blue | 678 | 21.7 | 42 / 35 / 33 | no |
| weisee-gletscherwelt | 620782433 |  | blue | 453 | 24.1 | 47 / 41 / 38 | no |
| white-pass | 1373234385 | Base Area Access | green | 1362 | 8.0 | 42 / 32 / 29 | yes |
| wildkogel | 48348681 | Ganzeralm | blue | 735 | 23.6 | 38 / 36 / 34 | yes |
| wiriehorn | 388954139 | Tubelfärrich-Nüegg | blue | 1603 | 21.7 | 40 / 38 / 37 | no |
| wispile-gstaad | 95407321 |  | blue | 387 | 24.1 | 48 / 42 / 33 | no |
| yabuhara-kogen | 453536379 |  | green | 598 | 20.3 | 45 / 34 / 28 | no |
| yuzawa-kogen | 504419764 |  | green | 273 | 24.1 | 44 / 39 / 34 | no |
| yuzawa-kogen | 1238347541 |  | green | 464 | 27.8 | 41 / 39 / 37 | no |
| yuzawa-park-yuzawa-paku-suki-ba | 504416209 |  | green | 260 | 28.7 | 40 / 36 / 34 | no |
| zao-onsen | 888270070 |  | green | 232 | 25.5 | 35 / 33 / 28 | yes |
| zauchensee-flachauwinkl | 254342382 | Übungslift See | blue | 194 | 29.6 | 44 / 38 / 33 | yes |
| zavazna-poruba-opalisko | 211675648 | Fajka | blue | 403 | 29.7 | 45 / 41 / 39 | no |
| zavazna-poruba-opalisko | 211675651 | Stará | red | 540 | 39.8 | 57 / 52 / 51 | no |
| zieleniec | 390896600 |  | blue | 218 | 29.1 | 44 / 37 / 32 | yes |
