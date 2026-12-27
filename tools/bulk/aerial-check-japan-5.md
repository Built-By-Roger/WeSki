# Aerial photo check, Japan, group 5: ten mountains (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. The comparison with each resort's own map was not repeated. **Six run lines were moved onto their own clear cut, on three mountains.** Those three maps are corrected copies and are not live until pushed. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal).

How: as in group 1 (`aerial-check-japan-1.md`). Every shown run and every lift end was looked at on the photo, with the line and without it, on squares of 1.5 km; runs the program flagged, and most of those it could not measure, were enlarged and looked at one by one.

| Mountain | Live build | Photo of | Runs shown | Compared by the program | Enlarged | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Myoko Suginohara (`myoko-suginohara`) | 77315a7364d8 | 2017, one corner 2022 | 19 | 18 | 9 | 2 | 5 |
| Oguna Hotaka (`oguna-hotaka`) | 05213238d9c8 | 2019 | 15 | 15 | 10 | 2 | 6 |
| Geto Kogen (`geto-kogen`) | 092d76cd983a | 2016 | 16 | 15 | 5 | 0 | 5 |
| Biwako Valley (`biwako-valley`) | f170bbf724ed | 2020 in the lower part, partly with snow; the north part an autumn photo of unknown year | 10 | 10 | 9 | 0 | 6 |
| Shiga Kogen Kumanoyu (`shiga-kogen-kumanoyu`) | b2a919e09be1 | 2022, the south rim older | 18 | 16 | 8 | 0 | 5 |
| Fujimi Panorama (`fujimi-panorama`) | 18f99994b0ba | 2020 in the middle, the rest of other years | 8 | 8 | 5 | 0 | 7 |
| Honokidaira (`honokidaira`) | a604f0eab29b | 2021 | 18 | 18 | 11 | 0 | 4 |
| Iwate Kogen (`iwate-kogen-snow-park`) | b76d0e1baffb | 2019 | 12 | 11 | 3 | 2 | 6 |
| Arai (`arai-snow`) | 2e12115039b5 | 2019 | 14 | 14 | 9 | 0 | 5 |
| Blanche Takayama (`blanche-takayama`) | b6f07252d8a0 | 2013 | 13 | 11 | 7 | 0 | 6 |

## Moved

Ends and joins stay where they were; only the line between them follows the cut. The score says how well a line sits in its cut (1 is best). The same lines are in each mountain's config (`way_pts`), so a rebuild keeps them.

| Mountain | Run | Level | Moved, mean / most | Score | Length | Climb |
| --- | --- | --- | --- | --- | --- | --- |
| Myoko Suginohara | Dynamic Trail A (1353757276) | red | 12 / 23 m | 0.63 to 0.78 | 404 to 408 m | 0 |
| Myoko Suginohara | Park Connection (455516952) | green | 5 / 15 m | 0.30 to 0.55 | 686 to 701 m | 4.2 m |
| Oguna Hotaka | 第4ゲレンデ (503122380), below its join with ウェーデルンコース | red | 10 / 23 m | 0.42 to 0.60 | 773 to 777 m | 0 |
| Oguna Hotaka | ほたかスカイウェイ (503122381) | red | 5 / 16 m | 0.28 to 0.53 | 1760 to 1739 m | 1.7 to 1.4 m |
| Iwate Kogen | E1 (871515145), upper part | black | 8 / 21 m | 0.46 to 1.00 | 328 to 334 m | 0 |
| Iwate Kogen | unnamed link (871515144) | red | 5 / 11 m | 0.21 to 0.36 | 133 to 135 m | 0.1 to 0.9 m |

Trips between all lift tops and bottoms, both ways, all four levels, with today's app and with v1.3.0 (180 at Myoko, 264 at Oguna, 264 at Iwate Kogen): none lost, none with more ground above the skier's level, none more than 5 minutes longer. No level was changed.

## Left uncertain

- **Myoko Suginohara:** the upper 300 m of the three runs from the top are hardly seen under young trees; the last kilometre of Panorama Lower (455516951) is partly a forest path.
- **Oguna Hotaka:** the whole map, lifts too, lies about 6 m west and 12 m south of the photo: a shift for a rebuild, queue row 1904. **Corrected the same day:** roofs and lift stations fit, no shift (`aerial-check-japan-8.md`). 第5ゲレンデ (915058093) lies on its tree edge, 8 m on average, 14 m at most; moving it made a black piece longer and put it in front of blue skiers, so it stays. The upper 130 m of 第4ゲレンデ lie in the tree edge too.
- **Geto Kogen:** the cut of C5 (1201570804) is overgrown in the middle. Looked at again on the same day: the whole map lay 12 m too far east and 3 m too far north (`aerial-check-japan-7.md`).
- **Biwako Valley:** the upper lanes lie in deep shadow and are only just seen.
- **Shiga Kogen Kumanoyu:** the lower half of 第3林間 (456257325) runs on the shaded edge of its lane, up to about 18 m from the middle, held there by a join.
- **Honokidaira:** the whole map, lifts too, lies about 9 m east and 9 m south of the photo, queue row 1905. **Corrected the same day** by a roof test: about 1 m east and 6 m south, no shift (`aerial-check-japan-8.md`). チャレンジコース (453398312) goes about 250 m through closed wood with no cut to be seen.
- **Arai:** the green part of 六本木ロード (226626421) runs up to 10 m beside its road over an open slope; a green link (1531306323, 151 m) goes through wood with no cut to be seen; the lower piece of アンコール (934895756) runs over bare stony ground beside its strip.
- **Blanche Takayama:** the photo is 13 years old, but every run's cut is on it.

A missing cut hides nothing here: every run and lift above stays on the map.

## Missing photo tiles

In Austria the program turned tiles that did not arrive into black areas without a warning. For Japan the tiles were counted afterwards, for the 50 mountains of groups 1 to 5: 2,319 tiles round the shown runs (30 m) and lift ends (75 m). None was missing, empty or black, and none of the 393 photo squares the program measured on has a black part.

## Row 1903, Aizu Kogen Daikura: moved after a second look

Group 4 left this one open. The lower end of Komadome one now runs on its road instead of through about 200 m of wood. Corrected copy from live 633efc85e97f, not live until pushed.

| Run | Level | Moved, mean / most | Score | Length | Climb |
| --- | --- | --- | --- | --- | --- |
| Komadome one (303144106) | red | 6 / 32 m | 0.37 to 0.49 | 807 to 813 m | 5.9 to 0.2 m |
| Swing (303144088), cut back to start at the road, the rest unchanged | black | none of the part that stays | 0.04 to 0.08 | 280 to 232 m | 0 |

Shadow (303144087) already started at the road's edge and did not need to move. Two things go beyond the usual rules; the controller looked at the pictures from before and after and agreed to both on 2026-12-27:

- **Swing, an exception for this one line.** The program's gate asks for a score at least 0.05 better and refuses it at 0.047 (0.036 to 0.083). Its lane is dark grass, which the score does not see. The gate itself stays as strict as it was.
- **The made-up link from Komadome one to Novice** went through the wood (47 m). It now follows the real road round the bend (231 m). Beginners' trips therefore count more red ground: 1 of 264 with today's app (70 m more, and 11 trips with less), 12 of 264 with v1.3.0 (228 m more at most). It is the true length of a way they were already sent on. None gets ground two levels above, none is lost, none is more than 5 minutes longer.

The two run lines are in the config (`way_pts`). The link's shape has no setting: a rebuild would draw it straight again, so row 1903 stays open for that alone.
