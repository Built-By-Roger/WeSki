# Aerial photo check, Japan: Niseko, Zao and Nozawa looked at by eye (2026-12-27, #837)

These three counted as done, but only a program had measured them: no record said that somebody looked at the runs on the photo. Now every shown run and every lift end was looked at, enlarged, with the line and without it. **Ten run lines were moved onto their own clear cut, eight at Zao and two at Nozawa.** Those two maps are corrected copies and are not live until pushed. At Niseko nothing was moved. Copies on the preview: `zao-onsen` 5baf735c040a, `nozawa-onsen` ccf8d71b20ab. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal).

| Mountain | Live build | Photo of | Runs shown, pieces included | Compared by the program | Enlarged | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Niseko United (`niseko-united`) | 2c89b3f6f6a3 | 2025 | 162 | 111 | all | 0 | all |
| Zao Onsen (`zao-onsen`) | 914f4924e9a5 | 2023 in the north, 2007 in parts, the rest older than 2007 or of unknown year | 89 | 78 | all | 8 | all |
| Nozawa Onsen (`nozawa-onsen`) | b4d62ee05768 | 2022 | 64 | 58 | all | 2 | all |

Zao's photo is mostly old, but nearly every cut of today's map is already on it, so it counts as checked. No whole map was shifted: the lifts lie on their stations at all three.

## Moved

Ends and joins stay where they were, except the lower end of 888270052, which moved 12 m with its join; the line between them follows the cut. The score says how well a line sits in its cut (1 is best). The same lines are in each mountain's config (`way_pts`), so a rebuild keeps them.

| Mountain | Run | Level | Moved, mean / most | Score | Length |
| --- | --- | --- | --- | --- | --- |
| Zao | unnamed run (488304998) | red | 11 / 31 m | 0.39 to 0.57 | 656 to 650 m |
| Zao | 連絡コース (488304989), climb 4.3 to 0.6 m | green | 13 / 51 m | 0.04 to 0.09 | 974 to 968 m |
| Zao | ハーネンカムC (488304968) | red | 5 / 23 m | 0.39 to 0.54 | 257 to 258 m |
| Zao | 太平コース (488304979) | green | 5 / 27 m | 0.56 to 0.66 | 1823 to 1833 m |
| Zao | unnamed run (888270052) | green | 9 / 19 m | 0.19 to 0.58 | 358 to 372 m |
| Zao | unnamed run (888270055) | green | 17 / 31 m | 0.30 to 0.81 | 366 to 353 m |
| Zao | unnamed run (888270067) | red | 11 / 16 m | 0.00 to 0.54 | 134 to 129 m |
| Zao | unnamed run (1243422779) | green | 7 / 11 m | 0.12 to 0.56 | 161 to 159 m |
| Nozawa | Ushikubi (503280480) | black | 5 / 20 m | 0.29 to 0.60 | 744 to 761 m |
| Nozawa | Kandahar West (503404969) | black | 16 / 26 m | 0.06 to 0.14 | 898 to 871 m |

Kandahar West's score is low before and after, because its lane is dark grass, which the score hardly sees. By eye the lane is clear, and the move passed the check.

Trips between all lift tops and bottoms, both ways, all four levels, with today's app and with v1.3.0 (9,660 at Zao, 1,740 at Nozawa): none lost, none with more ground above the skier's level, 30 with less at Nozawa, none more than 5 minutes longer. No run lost its way in or its way off. No level was changed.

## Niseko, Stomping Ground: settled

The line drawn by hand on 2026-12-20 (9000000000, red, 512 m) went straight through closed forest on the photo of 2025. The run itself was on the map already, under another name. Hanazono's own pages, read on 2026-12-27, list Stomping Ground (intermediate, 624 m, at most 25 degrees, "One of the Hokkaido's largest terrain park kickers") and say of the park: "Hanazono Park ... Location: Stomping Ground". That is the open strip OpenStreetMap calls Hanazono Park (213573393, red, 735 m).

- The hand-drawn line is gone, with the two links made up for it (12 and 175 m).
- The strip is named "Stomping Ground (Hanazono Park)". The park stays in the name because it has jumps of 8 to 12 m. Its line and its level are as before, and it no longer counts as missing from the resort's list.
- The card counts 77 named runs instead of 78.
- 6,612 trips between lift tops and bottoms, both ways, all four levels, with today's app and with v1.3.0: none lost, none with more or less ground above the skier's level, none more than 5 minutes longer. No run lost its way in or its way off.
- Pages: hanazononiseko.com/en/winter/resort/courses and /terrain-parks; robots.txt closes only /admin. All 12 runs of that list are on the map with the same levels. The resort's trail map lies on cdn.hanazononiseko.com, whose robots.txt answers 403, so it was not opened and the place rests on the words above.

## Left uncertain

- **Niseko, Ageimo (1231378320, green, 401 m):** crosses the corner of a new building beside the Village Express lift. A line on the road beside it was refused by the check (score 0.20 to 0.17). Queue row 1909.
- **Niseko, no clear cut to be seen:** Challenge (457906878), Fukayuki-rinkan (457906874, a tree run), Boomerang (1409392546), Yard Sale (1231378977), Large (213556375, 1262154577), Dynamic (213556364), Onsenzawa (213556378), Next Stage (506403446), Nekko no Kabe (506403432), Konbu (1412099005), Zangi (1412099004), Joppin (1262797561), 1231662415, a green link at the Hirafu base (331056394) and the overgrown King Area Access Pass (213573384). Above the trees the runs cross open bamboo, where a photo shows no edge.
- **Zao, better line refused by the check:** 高鳥コース (488304961, up to 25 m beside its strip at the western bend), 488304967 (15 to 27 m beside its strip at the station), 見返りコース (488304957, 12 to 15 m beside its road), 488304955 (up to 15 m).
- **Zao, better line left out because of the trips:** 888270051 (8 m on average, 25 m at most: six beginner trips would count up to 24 m more red ground) and パラダイス迂回 (488304990, 12 and 33 m: 365 beginner trips would count 1 m more black ground). Both, and the four above, in queue row 1907.
- **Zao, no cut to be seen:** 888270066 (275 m, closed wood), 888270069 (142 m, along the tree edge), 888270034 (partly under trees), 488304999 (open dark ground). 888270064 crosses a belt of trees; the Sailor Course (1243422778) lies on the right edge of its strip, 11 m.
- **Nozawa:** the lower half of Kandahar East (503404967) lies along the western edge of its strip, up to about 30 m from the middle; the better line was refused by the check twice (score 0.10 to 0.07). Queue row 1906. Kokenashi A (503404975) and the top of Yamabiko E (503404964) show no cut. Grand Prix (503280498) and Bunabayashi (1446648517) follow the edge of their strips.

A missing cut hides nothing here: every run and lift above stays on the map.

## Looked at again: groups 1 to 4

The records of groups 1 to 3 counted enlarged pictures that had been made but not opened. Every one of them has been opened since, and the numbers there are corrected. Looked at again on 2026-12-27, with nothing to move: every shown run at Gala, Kamui and Iwatake; 99 more runs at six mountains of group 1; single sheets at Bankei, Davos, Happo One, Karuizawa and Pippu; and seven runs about which the program had said nothing (two at Davos, two at Iwappara, one each at Cortina, Togakushi and Furano).
