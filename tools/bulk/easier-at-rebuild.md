# Runs a plain rebuild would show easier than today

Worked out on 2026-12-23 for all 1086 mountains that have a ratings file on `main` or on one of the four hand-check branches:
the live maps of that morning against the four branches put together, with `tools/bulk/easier_at_rebuild.py`. No map was rebuilt.

Many live maps were corrected in place, and a correction only lives on through a rebuild when the ratings file holds it.

**Until the branches are merged, rebuild nothing from one branch or from `main` alone.** With this branch's files only, 81 runs on 33
mountains would become easier without a reason, most of them corrections that are live already and written down on another branch.

| | Runs | Mountains |
| --- | --- | --- |
| No reason noted, pinned on this branch | 62 | 15 |
| No reason noted, in files only another branch changed (below) | 83 | 24 |
| Permission noted (`changes` with a source) | 158 | 82 |

Pinned here: aletsch-arena, ancelle, anilio-metsovo, apache, hochzeiger, kranjska-gora, la-thuile, le-semnoz, lermoos-grubigstein,
massanutten, portillo, reiteralm, savognin, sugarbush, szczyrk-mountain. On maps with piste colours the pin is a `keep_live` entry, on
maps with North American signs a `way_ratings` entry. Vallée Bleue's La Débarque got the missing `changes` entry instead.

What this cannot see: a run raised on the live map without any trace in the files, a run whose way number OpenStreetMap has changed or
split since, and OpenStreetMap's own rating today. `check_easier.py push` still compares every rebuilt map with the live one.

## For the merge notes: easier on the list, no entry that allows it

Planned, but `check_easier.py push` will stop them. Either a `changes` entry with its source, or a pin at the live rating.

| Mountain | Run | Way | Live | List | Branch |
| --- | --- | --- | --- | --- | --- |
| Asarigawa Onsen (`asarigawa-onsen`) | Purple | 506717450 | black | red | ne2 |
| Brandnertal – Brand/​Bürserberg (`brandnertal-brand-burserberg`) | Natursprünge-Weg | 20031693513 | ski route | blue | ny |
| Brandnertal – Brand/​Bürserberg (`brandnertal-brand-burserberg`) | Loischbahn Berg - Tal | 122579309 | red | blue | ny |
| Hakuba Happo One (`hakuba-happo-one`) | Urakuro | 454576762 | black, one level harder | black | ne2 |
| Hakuba Happo One (`hakuba-happo-one`) | Kurobishi | 454576763 | black, one level harder | black | ne2 |
| Hakuba Happo One (`hakuba-happo-one`) | Omusubi | 822608906 | black, one level harder | black | ne2 |
| Hakuba Happo One (`hakuba-happo-one`) | うさぎ新コース | 822608907 | black, one level harder | black | ne2 |
| Harghita Ski (`harghita`) | Miklós | 901088597 | black | red | ne2 |
| Hemavan (`hemavan`) | Viktoriafallet | 1359398194 | ski route | red | ne1 |
| Nassfeld, Mokrine (`nassfeld-mokrine`) | Bobo-Skiweg Tressdorfer Alm | 31112864 | red | blue | ny |
| Nassfeld, Mokrine (`nassfeld-mokrine`) | Bobo-Skiweg Tressdorfer Alm | 20031112864 | red | blue | ny |
| Obergurgl-Hochgurgl (`obergurgl-hochgurgl`) | unnamed | 20508236939 | black | blue | ny |

Way 20031112864 (Nassfeld) and 20031693513 (Brandnertal) are the second parts of a cut. `merge_sources.py` already adds the
entries for Brandnertal.

`tools/official/harghita.json` (ne2) and `gransnow-okuibuki.json` (main and ne2) hold plain sentences under `changes`. The older
`check_easier.py` could not read such a file; the one on this branch skips the sentence. ny's Gransnow file has a proper entry. Harghita
needs one for Miklós.

## For the merge notes: nothing holds the live rating

The run is held as a guess, or its entry is gone, and no entry gives its rating. If OpenStreetMap rates it easier, a rebuild follows
OpenStreetMap. Pin each at the rating shown here, `way: value`, under the key named.

| Mountain | Branch | Key | Pins |
| --- | --- | --- | --- |
| Bansko (`bansko`) | ne2 | keep_live | 605934726: 1, 945029795: 1, 605934727: 1, 945029796: 1 |
| Eaglecrest (`eaglecrest`) | ne1 | way_ratings | 1010413006: 2, 1010413007: 2, 1010413016: 1, 1593034327: 2 |
| Elm (`elm`) | ny | keep_live | 20151074357: 2 |
| Goldeck (`goldeck`) | ne1 | keep_live | 328854961: 1, 1418411766: 2, 1418411767: 1, 674547124: 1, 674754163: 1, 1418401662: 1 |
| Großarltal-Dorfgastein (`groarltal-dorfgastein`) | ne1 | keep_live | 1324991883: 4 |
| Gubaha (`gubaha`) | ne2 | keep_live | 90647448: 4, 472649973: 4, 484888474: 4, 477688738: 4, 477688739: 4, 477688740: 4, 484888472: 4, 484655319: 2, 1061791422: 2 |
| Hachimantai Resort Shimokura Ski area (`hachimantai-shimokura`) | ne2 | keep_live | 871517220: 2, 871517223: 2 |
| Hochzillertal-Hochfügen (`hochzillertal-hochfugen`) | ne2 | keep_live | 48091204: 1, 48095212: 1, 1145433613: 1, 1466714717: 1, 149585348: 2, 30285573: 2, 1145433724: 2 |
| Iwappara (`iwappara`) | ne2 | keep_live | 877916757: 2 |
| Javorový Vrch (`javorovy-vrch`) | ne2 | keep_live | 218977368: 2, 309917585: 2 |
| Jeunesse Kurikoma (`jeunesse-kurikoma`) | ne2 | keep_live | 505797381: 2 |
| Kandersteg (`kandersteg`) | ne2 | keep_live | 40585553: 2, 120924711: 2, 172272316: 2, 172272328: 2, 172272342: 2, 532074405: 2, 1300570841: 2, 1422676274: 2, 532074409: 1, 1422674025: 1, 1422674026: 1, 1422674027: 1, 4229324: 2, 532072382: 1, 532072383: 1, 784212583: 1, 4229322: 2, 532072381: 1, 1422674029: 1, 1422674030: 1, 1422675842: 2, 1422675843: 1, 1422675844: 1, 1422675846: 1, 1422675847: 1, 1422675848: 1, 1422675849: 1 |
| Koide (`koide`) | ne2 | keep_live | 627198690: 2 |
| Krasnoye Ozero (`krasnoye-ozero`) | ne2 | keep_live | 559100768: 2, 559100769: 1 |
| Zolotaya Dolina (`resort-leningrad`) | ny | keep_live | 270868981: 1 |
| SkiWelt (`skiwelt`) | ne1 | keep_live | 1246397175: 1 |
| Zillertal Arena (`zillertal-arena`) | ne1 | keep_live | 1259204618: 1 |
