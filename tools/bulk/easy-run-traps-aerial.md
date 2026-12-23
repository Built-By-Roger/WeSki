# Easy runs that end on harder ones: the first 22 read

The first 22 rows of `easy-run-traps.md` (ne2's list), read on 23 December 2026. Resort maps were on disk only for Le Massif,
Trillevallen and La Parva; the others are judged from our ratings files, their notes, the terrain and the lines themselves
("no map"). "True" means that the way out really is harder, as far as we can tell: the app should warn, the map is not wrong.

**In short:** 12 are true. 3 have a rating that was too easy or takes the harder one as a guess (7, 12, 22) and get a corrected
copy. 3 stop short on our map (1, 9, 10). 2 are short links at a lift top (4, 18). At 1 the exit may be rated too hard (13),
and 1 is not on the resort's map (16).

| # | Mountain | Run | Answer | Why |
| --- | --- | --- | --- | --- |
| 1 | Taos | Bambi 53769409 | missing piece, probably | the rating is right (resort's list). It ends 108 to 122 m from the top of Lift 1 and 52 m above it, where only Zagava and Longhorn start. No map: the last piece to Lift 1 is not proven |
| 2 | Taos | Honeysuckle 1345357005, 1345357007 | true | green by the list, but only a short link between two lift tops at the summit; the easiest way down is blue Bambi |
| 3 | 4 Vallées | unnamed 1551941469 | true | a level link (1 %) to a red run. No map |
| 4 | Stevens Pass | unnamed 992459098 | link at a lift top | 27 m, flat, between two lift tops; blue Southdivide starts 49 to 57 m away |
| 5 | Le Massif | Accès A, B and others | true | the resort's map draws them as access lines to its black and double black runs; L'Ancrage is blue there too |
| 6 | Windham | unnamed 256174813 | true | a gentle link (6 %) that ends on Wedel, double black. No map |
| 7 | La Parva | Manantiales 696792154 | **too easy** | the resort's 2026 map draws it red, as the way to Barros Negros. Cut at 143 m: blue as far as Piuquenes, red from there. The unnamed 793489668 (35 %) is a red loop of Barros Negros and was blue. Two readers |
| 8 | Koktokay | 可可托海道 1127891929 | true | 吉克普林道 is black in the list, though only 11 % steep there; green runs start again 257 to 350 m further on. No map |
| 9 | Rosa Khutor | Ozernaya 467819320 and others | missing piece | the ratings are right (resort's live list); the line ends in the open, 197 m from the end of Labyrint |
| 10 | Rosa Khutor | Labyrint 405067647 and 404919898 | missing piece | as number 9 |
| 11 | Bad Kleinkirchheim | unnamed 368374369 | true, one level | it only crosses the black Muldenabfahrt; its end joins the red Kaiserburgabfahrt. No map |
| 12 | Beidahu | D13, D15, 老闪电道 | **too easy** | the resort's run table rates D13 beginner to intermediate, so blue; H18 too. 老闪电道 (the old D13) takes blue as a guess. The way on from D13 is D15 and blue D14; black D12 is only crossed |
| 13 | Auron | Prés 272103783 | the exit may be too hard | the 2026-27 map has a blue "vallons" where this line runs; our black Vallons 272103786 may be a mix-up of names. Unclear, so nothing is made easier |
| 14 | Kittelfjäll | Transport 1110121952 | true | a transport track from which only ski routes go down |
| 15 | Obergurgl | 22b 508236934 | true | it ends above two black pieces (36 and 46 % steep). No map |
| 16 | Trillevallen | unnamed 1576134912 | not on the resort's map | the 2024 map draws neither this one (88 m, 19 %) nor 1576134913 (303 m, 18 %); both already carry the mark for unlisted runs. One resort source only, so not hidden |
| 17 | Sureanu | Ausel 1B 918038577 | true on our map, not checked | no ratings from the resort; its website waits for the owner |
| 18 | Kals-Matrei | unnamed 769855177 | link at a lift top | 28 m at the Glocknerblick top; all runs from there are red or black |
| 19 | Kolašin 1450 | 5b 775733470, 3a 775733477 | true, one level | red pieces of 35 and 57 m to other runs. No readable map |
| 20 | Ål | Skarstølløypa 267562772 | true | blue on the resort's list, and it ends on Svartebergløypa, black there |
| 21 | Zuoz | unnamed 1147919586 and others | true | the track along the top to Spih, Pista d'Immez and Fopps; the resort's list has no blue run from there |
| 22 | Patscherkofel | Familienabfahrt 300095076, 893446838, 893446839 | **harder, as a guess**, and a way onto the lift missing | the rest of the run is red and nothing we may read settles it. 893446839 ends on the gondola's line, where the line bends, so probably at a middle station: our map lets nobody get on there |

## Corrected copies (all three live since 23 December)

| Mountain | Build | Live build it replaces | What changes |
| --- | --- | --- | --- |
| La Parva | 393ba2f00fe8 | ad94f5e4638d | Manantiales: 143 m green to blue, 1,128 m green to red; 793489668 blue to red (red shows as a black diamond on this map) |
| La Parva, second copy | ec9e3f7e6a80 | 393ba2f00fe8 | 696792695: blue to red, as a guess (waiting on the preview) |
| Beidahu | fd870e168cee | 24e7c3290db0 | D13, H18 and 老闪电道 green to blue |
| Patscherkofel | 8fa7b83dbc4d | 9ac35ea67582 | three pieces of Familienabfahrt blue to red |

Routes from every lift top to every lift bottom, at each level a skier can choose: the same number stays inside the limit as on live.

## Left open

- La Parva beyond 779 m: the resort's map draws nothing (the end of Manantiales, 696792695, 793489670 and the runs after them).
  696792695 was blue, 30 % steep, with only red leading to it: red now, as a guess, in a second copy. Hiding needs a second
  resort source.
- Patscherkofel: getting on at the middle station (`lift_boarding`) once a source confirms it.
- `hand-check-priority.md` still says "live rating kept" for La Parva's Manantiales (row 3 of the names with two levels): change it after the merge.
