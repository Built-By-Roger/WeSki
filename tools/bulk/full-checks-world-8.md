# Full hand checks, rest of the world: eighth group (#837)

Numbers 85 to 96 of `rest-of-world-to-check.md`. Ten mountains were compared with the resort's own current map: names, levels, lines, lifts and hidden runs. For Washigatake only the resort's list is open to us, for Tanay nothing.
A second AI reader read eight of the course maps without seeing our names, levels or conclusions (Ani, Nanae, Davos, Charmant Hiuchi, Iwappara, Togari, Hakuba 47, Iwate Kogen); on every map two lifts were compared first, so that no map was read the wrong way round. Sapporo Kokusai and Imajo 365 were read once. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Sapporo Kokusai (`sapporo-kokusai-skiing`) | - | nothing to correct | - |
| Washigatake (`washigatake`) | - | nothing: the levels of the named runs agree with the resort's list; its course map lies in a folder closed to us | row 1528 |
| Imajo 365 (`365-imajo-365`) | two lifts without seats | pair lifts; names and levels agree | - |
| Tanay (`tanay`) | - | not possible: the robots.txt of the host with its map could not be read | everything |
| Ani (`ani-mt-moriyoshi`) | seven lines without a name | Sunshine, Paradise (5 lines) and Rakuraku Course; every level agrees or is harder on ours | row 1530 |
| Hakodate Nanae (`hakodate-nanae-snowpark`) | **the first 288 m of our Family course are a violet, intermediate link on the map and were green**; six courses had no name; two lifts had no seats | the link is red; six names (7 lines); seats of the two lifts (4 and 6) | - |
| Davos (`sugadaira-kogen-davos-hill`) | two lifts had their old names and no seats; three courses had no name | the present lift names with seats; Panorama, Skyline, Wave and Heart no Mori; every level agrees or is harder on ours | row 1527 |
| Charmant Hiuchi (`charmant-hiuchi-snow`) | seven courses without a name; the pair lift without seats | the names and the seats; every level agrees or is harder on ours | row 1526 |
| Iwappara (`iwappara`) | no run had a name | fifteen names; every level agrees | row 1524 |
| Togari Onsen (`togari-onsen`) | no run had a name | ten names; the levels hold; emergency number | row 1525 |
| Hakuba 47 (`47-hakuba-47`) | no run had a name | seven names; every level agrees | row 1523 |
| Iwate Kogen (`iwate-kogen-snow-park`) | no run had a name, no lift had seats | ten names; seats of six lifts; every level agrees | row 1529 |

## Levels changed

Harder:

- Hakodate Nanae: the upper 288 m of 506239100, green to red. The resort's course map (https://hakodate-nanae.jp/gelande/, read 2026-12-27) draws a violet (intermediate) arrow from the upper runs to the end of the Champion course, where the green Family course begins. The run is cut there. It has no guess mark, because the resort prints the level.

Easier: none.

Seen and left as it is:

- Togari: the map draws the first metres of テールライン red, and 2 スケールライン as the green way round them. The resort's list calls テールライン a beginner course, and our line goes round to the side there. It stays green; its steepest 30 m are 22 degrees.
- Ani: 1134029386 (green, 310 m) is not drawn on the map. With a guess mark beginners get up to 303 m of harder ground on 13 trips, so it has none.
- Davos: the upper arc of 1476917845 (green) is not drawn; the green trunk runs beside it.

## Hidden

Nothing new. At Charmant Hiuchi four lines that were hidden earlier lie in areas the map names as ungroomed, without a course or a level. They stay hidden (row 1526).

## Rescue numbers

- Togari Onsen, read 2026-12-27, about 03:15 UTC, https://togari.jp/winter/core_w/wp-content/uploads/2026/12/TOGARI_Field-Map-2026_JP.pdf: "緊急連絡先 スキー場事務所 0269-65-2359" (emergency contact, ski area office).

Davos: the map prints telephone numbers beside its patrol centres, but it is older than the present lift names, and the resort's own page gives one of the numbers to a rental shop. No number is used. Hakuba 47 (0261-75-3533) and Iwate Kogen (019-693-4000) print only their general number. None was found on the pages of the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0, the same with both; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`.

| Mountain | Copy | Trips lost | Trips | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Ani | `preview/saved/ani-mt-moriyoshi-chk/` | 0 | 112 | none | none | none |
| Hakodate Nanae | `preview/saved/hakodate-nanae-snowpark-chk/` | 0 | 60 | none | none | none |
| Davos | `preview/saved/sugadaira-kogen-davos-hill-chk/` | 0 | 264 | none | none | none |
| Charmant Hiuchi | `preview/saved/charmant-hiuchi-snow-chk/` | 0 | 24 | none | none | none |
| Iwappara | `preview/saved/iwappara-chk/` | 0 | 364 | none | none | none |
| Togari Onsen | `preview/saved/togari-onsen-chk/` | 0 | 112 | none | none | none |
| Hakuba 47 | `preview/saved/47-hakuba-47-chk/` | 0 | 264 | none | none | none |
| Iwate Kogen | `preview/saved/iwate-kogen-snow-park-chk/` | 0 | 264 | none | none | none |
| Imajo 365 | `preview/saved/365-imajo-365-chk/` | 0 | 24 | none | none | none |

One thing was tried and left out because it made trips worse: cutting 226375923 at Iwappara where Cruise course becomes Arch course, both red (row 1524).
