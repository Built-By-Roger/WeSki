# Walks that directions use downhill over steep ground (2026-12-23)

A walk in the graph (kind `w`) works in both directions and gives no warning, whatever its one-way mark says. Measured on all
1,346 live maps with their own terrain. Counted: 20 m or more on ground of 30° or more, and on the way from its upper to its
lower end in a trip the app itself gives (lift tops and run ends to lift bases and run tops, no place harder than the level;
all four levels, uphill "normal"; checked with the app's own `route()`).

- 7,258 such walks on 698 maps; 452 on 198 maps are used downhill. The two of them that came into use through a copy of
  today (Mountain High 187 m, Gstaad 20 m) are out in corrected copies; 450 are listed in `steep-walks.json`.
- **102 are straight joins we made up** (first table). The other 348 follow roads and paths of OpenStreetMap: there the
  ground beside the path is steep, not always the path. The second table holds the 30 whose own line falls 30° or more and
  which are told to a green or blue skier without any warning.
- "Told for a run": the trip also holds a run above the level, so it already warns, but not of the walk.
- The last column is what the planned change to the directions (issue #657) does: it measures the fall of the walk itself, over 24 m, with
  limits of 14, 22, 35 and 45° for the four levels, and does not judge walks under 25 m or a level walk across a steep face.
  "Within this level" is not a gap: a walk of 30° is not too hard for a black skier.
- **Later on 2026-12-23:** the made-up walks that green and blue skiers were sent down without a warning are out in corrected
  copies of 20 maps (queue rows 564 to 583; at Crystal Mountain a level 3 join takes its place). Kept: the walks of 350 m at
  Sörenberg (a tunnel by the resort's own words, row 584) and 101 m at Zermatt (we think a tunnel; no resort source says so, row 474), and the walk of 38 m
  between the lift stations at Furi (Zermatt), where the slope is the bank beside the station.
- **Then the harder levels** (rows 585 to 592): the made-up walks told to black skiers on 40° or more, and to double black
  skiers on 45° or more where another way exists, are out or are level 3 joins on 7 more maps. Kept as walks: Park City's hikes along
  the ridge from the Jupiter lift and Palisades Tahoe's from Summit Six to Idiot's Delight (ridge hikes: Park City's by the
  resort's map, Palisades' by the note in our config, which names no source; the straight line cuts across steep ground, the
  ridge does not; black skiers are told them only for a double black run, which already warns), Fernie 52 m (a level walk of 8° and the only way on; each such trip already
  warns of a double black run) and Arapahoe Basin 65 m (the only way to North Pole).
- A join with a level counts as skied, and its climbs as nothing. On a long walk the level stays only where the ground is steep (30° for
  level 3, 28° for level 2) and the line falls or is level; a climb of 8 m or more is a walk, the rest the one-way link it was (rows 593 to 601).
- Measured on the ground only. No resort map was read, and a tunnel or stairs look like steep ground (Klein Matterhorn).

## Straight joins we made up

| map | upper end (lat, lon) | length | steepest ground, 20 m | steepest fall of the walk, 20 m | total fall | lowest level sent there | another way | does safe-joins warn at that level |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `zermatt` | 45.93822, 7.72914 | 101 m | 45° | 45° | 47 m | green | yes, about 11 min longer | yes |
| `silvretta-arena-ischgl-samnaun` | 46.99612, 10.30221 | 178 m | 40° | 40° | 53 m | green | yes, about 3 min longer | yes |
| `gransnow-okuibuki` | 35.51773, 136.39405 | 203 m | 34° | 38° | 76 m | green | yes, about 15 min longer | yes |
| `hakuba-cortina` | 36.78146, 137.87686 | 68 m | 39° | 37° | 34 m | green | yes, about 8 min longer | yes |
| `st-anton-st-christoph-stuben` | 47.13443, 10.24412 | 136 m | 34° | 35° | 11 m | green | yes, about 5 min longer | yes |
| `liepkalnis-lipowka` | 54.65464, 25.30776 | 212 m | 31° | 34° | 39 m | green | yes, about 1 min longer | yes |
| `garmisch-classic` | 47.43615, 11.07381 | 61 m | 32° | 33° | 31 m | green | yes, about 2 min longer | yes |
| `le-grand-massif` | 46.00518, 6.69883 | 213 m | 32° | 33° | 90 m | green | yes, about 1 min longer | yes |
| `murren-schilthorn` | 46.55797, 7.89107 | 167 m | 37° | 33° | 22 m | green | yes, about 3 min longer | yes |
| `stoos` | 46.97328, 8.66606 | 204 m | 33° | 33° | 44 m | green | yes, about 3 min longer | yes |
| `madarao-kogen-mountain` | 36.84547, 138.27938 | 63 m | 32° | 32° | 35 m | green | yes, about 6 min longer | yes |
| `melchsee-frutt` | 46.78696, 8.28441 | 81 m | 31° | 32° | 33 m | green | yes, about 1 min longer | yes |
| `alyeska` | 60.95959, -149.09123 | 89 m | 31° | 31° | 43 m | green | yes, about 5 min longer | yes |
| `courmayeur` | 45.79093, 6.94621 | 212 m | 38° | 29° | 12 m | green | yes, about 1 min longer | yes |
| `le-grand-massif` | 46.00622, 6.69649 | 191 m | 31° | 28° | 73 m | green | yes, about 1 min longer | yes |
| `grachen` | 46.21007, 7.86585 | 195 m | 32° | 26° | 68 m | green | yes, about 1 min longer | yes |
| `zermatt` | 46.00167, 7.73212 | 38 m | 33° | 20° | 12 m | green | yes, about 1 min longer | yes |
| `st-anton-st-christoph-stuben` | 47.13390, 10.26508 | 84 m | 34° | 16° | 12 m | green | yes, about 2 min longer | yes |
| `jasna-low-tatras` | 48.96276, 19.58470 | 60 m | 34° | 13° | 8 m | green | yes, about 1 min longer | no: the walk itself is gentle |
| `zoblen-schattwald` | 47.50679, 10.47260 | 198 m | 33° | 10° | 7 m | green | yes, about 1 min longer | no: the walk itself is gentle |
| `chabanon` | 44.34566, 6.28737 | 26 m | 34° | 6° | 2 m | green | yes, about 1 min longer | no: the walk itself is gentle |
| `madarao-kogen-mountain` | 36.84603, 138.27929 | 73 m | 37° | 5° | 0 m | green | yes, about 1 min longer | no: the walk itself is gentle |
| `crystal-mountain` | 46.93779, -121.50001 | 780 m | 45° | 45° | 9 m | blue | yes, about 40 min longer | yes |
| `sorenberg` | 46.78727, 8.04448 | 350 m | 63° | 39° | 26 m | blue | not for all trips | yes |
| `fernie-alpine` | 49.44663, -115.09603 | 22 m | 36° | 38° | 17 m | blue | yes, about 1 min longer | no: under 25 m |
| `madarao-kogen-mountain` | 36.84595, 138.27279 | 58 m | 33° | 35° | 31 m | blue | yes, about 2 min longer | yes |
| `kronplatz-plan-de-corones-kronplatz-plan` | 46.72891, 11.96673 | 52 m | 34° | 25° | 22 m | blue | yes, about 5 min longer | yes |
| `kirkwood-mountain` | 38.67551, -120.07727 | 1195 m | 49° | 51° | 137 m | black | not for all trips | yes |
| `kirkwood-mountain` | 38.67551, -120.07727 | 797 m | 48° | 50° | 44 m | black | not for all trips | yes |
| `kirkwood-mountain` | 38.67551, -120.07727 | 1552 m | 45° | 49° | 125 m | black | not for all trips | yes |
| `kirkwood-mountain` | 38.67672, -120.07876 | 47 m | 49° | 42° | 25 m | black | not for all trips | yes |
| `alta-snowbird` | 40.57926, -111.64912 | 191 m | 36° | 33° | 25 m | black | yes, about 15 min longer | not needed: within this level |
| `jackson-hole` | 43.59308, -110.83565 | 38 m | 32° | 33° | 24 m | black | yes, about 1 min longer | not needed: within this level |
| `keystone` | 39.54523, -105.92013 | 671 m | 35° | 33° | 30 m | black | yes, about 7 min longer | not needed: within this level |
| `crystal-mountain` | 46.93663, -121.49013 | 121 m | 34° | 32° | 13 m | black | not for all trips | not needed: within this level |
| `palisades-tahoe` | 39.14893, -120.24609 | 1573 m | 34° | 32° | 62 m | black | not for all trips | not needed: within this level |
| `crystal-mountain` | 46.93679, -121.48855 | 117 m | 35° | 30° | 54 m | black | not for all trips | not needed: within this level |
| `palisades-tahoe` | 39.14893, -120.24609 | 922 m | 39° | 29° | 54 m | black | not for all trips | not needed: within this level |
| `arapahoe-basin` | 39.62049, -105.88509 | 47 m | 35° | 24° | 20 m | black | yes, about 37 min longer | not needed: within this level |
| `loveland-basin` | 39.67347, -105.92620 | 1291 m | 37° | 23° | 41 m | black | not for all trips | not needed: within this level |
| `castle-mountain` | 49.29866, -114.41452 | 35 m | 31° | 22° | 11 m | black | yes, about 1 min longer | not needed: within this level |
| `three-summits` | 47.41038, -121.41995 | 45 m | 36° | 22° | 15 m | black | yes, about 1 min longer | not needed: within this level |
| `miyagi-zao-shichikashuku` | 37.99520, 140.37765 | 71 m | 31° | 17° | 12 m | black | yes, about 7 min longer | not needed: within this level |
| `stevens-pass` | 47.74150, -121.08189 | 105 m | 39° | 17° | 16 m | black | yes, about 33 min longer | not needed: within this level |
| `airolo-pescium` | 46.50944, 8.61341 | 91 m | 36° | 15° | 8 m | black | yes, about 8 min longer | not needed: within this level |
| `les-deux-alpes` | 45.01561, 6.13635 | 37 m | 31° | 13° | 7 m | black | yes, about 1 min longer | not needed: within this level |
| `whistler-blackcomb` | 50.09557, -122.89421 | 24 m | 34° | 11° | 5 m | black | yes, about 8 min longer | no: under 25 m |
| `marmot-basin` | 52.80099, -118.11658 | 168 m | 35° | 10° | 22 m | black | not for all trips | not needed: within this level |
| `arapahoe-basin` | 39.62497, -105.86345 | 65 m | 50° | 49° | 48 m | double black | not for all trips | yes |
| `kicking-horse` | 51.28337, -117.09844 | 347 m | 46° | 47° | 161 m | double black | yes, about 7 min longer | not needed: within this level |
| `kirkwood-mountain` | 38.66898, -120.07224 | 92 m | 43° | 46° | 25 m | double black | yes, about 1 min longer | not needed: within this level |
| `crystal-mountain` | 46.92928, -121.50104 | 27 m | 43° | 43° | 25 m | double black | yes, about 2 min longer | not needed: within this level |
| `mount-bohemia` | 47.38762, -88.01274 | 34 m | 44° | 43° | 31 m | double black | yes, about 1 min longer | not needed: within this level |
| `crystal-mountain` | 46.92934, -121.50171 | 52 m | 38° | 39° | 37 m | double black | yes, about 2 min longer | not needed: within this level |
| `heavenly` | 38.92944, -119.89290 | 68 m | 38° | 39° | 33 m | double black | yes, about 1 min longer | not needed: within this level |
| `banff-sunshine-village` | 51.07483, -115.75405 | 83 m | 38° | 38° | 52 m | double black | not for all trips | not needed: within this level |
| `park-city` | 40.60995, -111.55318 | 1696 m | 40° | 38° | 142 m | double black | yes, about 10 min longer | not needed: within this level |
| `whistler-blackcomb` | 50.10404, -122.88528 | 144 m | 38° | 37° | 73 m | double black | not for all trips | not needed: within this level |
| `park-city` | 40.60995, -111.55318 | 2002 m | 41° | 36° | 142 m | double black | yes, about 4 min longer | not needed: within this level |
| `revelstoke-mountain` | 50.96567, -118.10086 | 98 m | 44° | 36° | 58 m | double black | yes, about 1 min longer | not needed: within this level |
| `crystal-mountain` | 46.91752, -121.50316 | 193 m | 35° | 35° | 73 m | double black | no way round | not needed: within this level |
| `park-city` | 40.60995, -111.55318 | 2985 m | 40° | 35° | 281 m | double black | not for all trips | not needed: within this level |
| `arapahoe-basin` | 39.63267, -105.86074 | 64 m | 45° | 34° | 36 m | double black | yes, about 1 min longer | not needed: within this level |
| `crystal-mountain` | 46.91710, -121.50273 | 57 m | 38° | 34° | 37 m | double black | no way round | not needed: within this level |
| `park-city` | 40.60995, -111.55318 | 1423 m | 44° | 34° | 143 m | double black | not for all trips | not needed: within this level |
| `park-city` | 40.60995, -111.55318 | 2369 m | 42° | 34° | 190 m | double black | yes, about 5 min longer | not needed: within this level |
| `solitude` | 40.59822, -111.60997 | 133 m | 33° | 32° | 34 m | double black | not for all trips | not needed: within this level |
| `crystal-mountain` | 46.92966, -121.50196 | 36 m | 31° | 30° | 21 m | double black | yes, about 7 min longer | not needed: within this level |
| `loveland-basin` | 39.67347, -105.92620 | 1484 m | 33° | 30° | 84 m | double black | not for all trips | not needed: within this level |
| `arapahoe-basin` | 39.62665, -105.86192 | 107 m | 43° | 28° | 8 m | double black | not for all trips | not needed: within this level |
| `crystal-mountain` | 46.92828, -121.50253 | 54 m | 40° | 28° | 26 m | double black | not for all trips | not needed: within this level |
| `crystal-mountain` | 46.92784, -121.50283 | 54 m | 33° | 27° | 5 m | double black | not for all trips | not needed: within this level |
| `marmot-basin` | 52.79089, -118.12379 | 651 m | 33° | 27° | 4 m | double black | not for all trips | not needed: within this level |
| `palisades-tahoe` | 39.15078, -120.24822 | 1141 m | 37° | 27° | 11 m | double black | not for all trips | not needed: within this level |
| `telluride` | 37.90203, -107.82676 | 361 m | 47° | 27° | 10 m | double black | yes, about 3 min longer | not needed: within this level |
| `whiteface` | 44.36556, -73.90137 | 127 m | 38° | 27° | 38 m | double black | yes, about 2 min longer | not needed: within this level |
| `breckenridge` | 39.47273, -106.10133 | 746 m | 34° | 26° | 58 m | double black | not for all trips | not needed: within this level |
| `breckenridge` | 39.47273, -106.10133 | 813 m | 34° | 25° | 71 m | double black | yes, about 1 min longer | not needed: within this level |
| `whistler-blackcomb` | 50.10337, -122.88354 | 60 m | 41° | 25° | 26 m | double black | yes, about 1 min longer | not needed: within this level |
| `palisades-tahoe` | 39.15078, -120.24822 | 680 m | 50° | 23° | 10 m | double black | not for all trips | not needed: within this level |
| `crystal-mountain` | 46.91772, -121.50124 | 50 m | 35° | 22° | 19 m | double black | no way round | not needed: within this level |
| `copper-mountain` | 39.46827, -106.17472 | 646 m | 37° | 21° | 6 m | double black | yes, about 6 min longer | not needed: within this level |
| `mammoth` | 37.63728, -119.04539 | 71 m | 32° | 21° | 12 m | double black | not for all trips | not needed: within this level |
| `revelstoke-mountain` | 50.96940, -118.10411 | 66 m | 31° | 19° | 17 m | double black | yes, about 1 min longer | not needed: within this level |
| `banff-sunshine-village` | 51.09259, -115.74682 | 59 m | 37° | 16° | 16 m | double black | yes, about 1 min longer | not needed: within this level |
| `breckenridge` | 39.47011, -106.10323 | 38 m | 35° | 16° | 11 m | double black | not for all trips | not needed: within this level |
| `deer-valley` | 40.60958, -111.52026 | 100 m | 32° | 14° | 13 m | double black | not for all trips | not needed: within this level |
| `revelstoke-mountain` | 50.96988, -118.09891 | 37 m | 42° | 14° | 7 m | double black | yes, about 26 min longer | not needed: within this level |
| `whistler-blackcomb` | 50.08803, -122.87611 | 248 m | 32° | 11° | 29 m | double black | no way round | not needed: within this level |
| `mammoth` | 37.63756, -119.04082 | 175 m | 33° | 10° | 4 m | double black | yes, about 18 min longer | not needed: within this level |
| `crested-butte-mountain` | 38.89061, -106.92412 | 37 m | 34° | 8° | 3 m | double black | yes, about 1 min longer | not needed: within this level |
| `fernie-alpine` | 49.45275, -115.11062 | 52 m | 40° | 8° | 4 m | double black | not for all trips | not needed: within this level |
| `mammoth` | 37.63867, -119.04635 | 44 m | 48° | 47° | 43 m | blue (told for a run) | yes, about 2 min longer | yes |
| `palisades-tahoe` | 39.18301, -120.24144 | 37 m | 33° | 38° | 6 m | green (told for a run) | yes, about 12 min longer | yes |
| `kappl` | 47.06671, 10.37010 | 33 m | 36° | 37° | 24 m | green (told for a run) | yes, about 8 min longer | yes |
| `park-city` | 40.60995, -111.55318 | 2086 m | 41° | 35° | 158 m | green (told for a run) | yes, about 1 min longer | yes |
| `les-7-laux` | 45.25277, 6.02349 | 67 m | 33° | 30° | 27 m | green (told for a run) | yes, about 4 min longer | yes |
| `breckenridge` | 39.47273, -106.10133 | 830 m | 33° | 25° | 79 m | blue (told for a run) | yes, about 1 min longer | yes |
| `powder-mountain` | 41.36994, -111.80169 | 187 m | 33° | 23° | 60 m | green (told for a run) | yes, about 26 min longer | yes |
| `mammoth` | 37.63911, -119.04566 | 185 m | 38° | 20° | 31 m | blue (told for a run) | yes, about 10 min longer | no: the walk itself is gentle |
| `mount-lyford-alpine` | -42.44571, 173.14883 | 86 m | 34° | 12° | 17 m | green (told for a run) | yes, about 10 min longer | no: the walk itself is gentle |
| `zinkenlifte-durrnberg-hallein` | 47.65550, 13.09017 | 91 m | 43° | 11° | 8 m | green (told for a run) | yes, about 1 min longer | no: the walk itself is gentle |

## Roads and paths that fall 30° or more themselves, green or blue, no warning

| map | upper end (lat, lon) | length | steepest ground, 20 m | steepest fall of the walk, 20 m | total fall | lowest level sent there | another way | does safe-joins warn at that level |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `zermatt` | 45.93813, 7.72953 | 67 m | 46° | 47° | 47 m | green | yes, about 4 min longer | yes |
| `weisee-gletscherwelt` | 47.13362, 12.62900 | 269 m | 53° | 43° | 92 m | green | yes, about 9 min longer | yes |
| `alta-snowbird` | 40.56195, -111.64248 | 108 m | 39° | 39° | 67 m | green | yes, about 30 min longer | yes |
| `balme-vallorcine` | 46.03072, 6.94474 | 1026 m | 43° | 39° | 372 m | green | yes, about 6 min longer | yes |
| `folgarida-marilleva` | 46.28323, 10.81685 | 347 m | 38° | 37° | 155 m | green | yes, about 54 min longer | yes |
| `groarltal-dorfgastein` | 47.23759, 13.16641 | 669 m | 43° | 37° | 140 m | green | yes, about 1 min longer | yes |
| `snow-king-mountain` | 43.46383, -110.76275 | 98 m | 37° | 37° | 68 m | green | yes, about 4 min longer | yes |
| `macugnaga-moro` | 45.97446, 7.96642 | 248 m | 41° | 36° | 103 m | green | not for all trips | yes |
| `monte-popolo-eben-im-pongau` | 47.40064, 13.40700 | 416 m | 37° | 36° | 154 m | green | yes, about 2 min longer | yes |
| `fernie-alpine` | 49.46403, -115.10646 | 345 m | 35° | 35° | 142 m | green | yes, about 2 min longer | yes |
| `macugnaga-moro` | 45.97678, 7.96577 | 308 m | 36° | 34° | 111 m | green | not for all trips | yes |
| `owani-onsen-international` | 40.50076, 140.57744 | 363 m | 34° | 34° | 158 m | green | yes, about 52 min longer | yes |
| `snow-king-mountain` | 43.46297, -110.76262 | 182 m | 34° | 34° | 27 m | green | yes, about 4 min longer | yes |
| `balme-vallorcine` | 46.03204, 6.93752 | 242 m | 43° | 33° | 52 m | green | yes, about 6 min longer | yes |
| `courmayeur` | 45.79118, 6.93015 | 449 m | 34° | 33° | 127 m | green | yes, about 11 min longer | yes |
| `dundret-gallivare` | 67.10274, 20.62291 | 69 m | 32° | 33° | 39 m | green | yes, about 1 min longer | yes |
| `kubinska-hola` | 49.25172, 19.26582 | 201 m | 35° | 33° | 10 m | green | yes, about 1 min longer | yes |
| `les-deux-alpes` | 45.00268, 6.16979 | 100 m | 32° | 33° | 60 m | green | yes, about 1 min longer | yes |
| `obergurgl-hochgurgl` | 46.85812, 11.03836 | 630 m | 32° | 33° | 244 m | green | yes, about 2 min longer | yes |
| `center-brezovica` | 42.16998, 21.04908 | 217 m | 35° | 32° | 78 m | green | no way round | yes |
| `snow-king-mountain` | 43.46491, -110.76288 | 143 m | 33° | 32° | 80 m | green | yes, about 5 min longer | yes |
| `tengendai-kogen` | 37.77469, 140.13605 | 647 m | 37° | 32° | 194 m | green | only by much harder runs or a long climb | yes |
| `aussois` | 45.24364, 6.73568 | 197 m | 39° | 31° | 55 m | green | yes, about 1 min longer | yes |
| `macugnaga-moro` | 45.97346, 7.96453 | 509 m | 43° | 31° | 125 m | green | not for all trips | yes |
| `folgarida-marilleva` | 46.28973, 10.82033 | 1268 m | 36° | 30° | 89 m | green | yes, about 2 min longer | yes |
| `kandersteg` | 46.50093, 7.69392 | 502 m | 40° | 30° | 136 m | green | only by much harder runs or a long climb | yes |
| `okutadami-maruyama` | 37.16198, 139.23923 | 690 m | 31° | 30° | 88 m | green | yes, about 9 min longer | yes |
| `pejo-3000` | 46.37820, 10.66482 | 74 m | 35° | 30° | 27 m | green | yes, about 4 min longer | yes |
| `val-gardena-groden-gherdeina` | 46.57631, 11.67482 | 167 m | 35° | 33° | 23 m | blue | yes, about 2 min longer | yes |
| `kitzski` | 47.43956, 12.37891 | 435 m | 39° | 31° | 104 m | blue | yes, about 1 min longer | yes |
