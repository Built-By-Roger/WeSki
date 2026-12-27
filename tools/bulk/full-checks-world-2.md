# Full hand checks, rest of the world: second group (#837)

Numbers 13 to 24 of `rest-of-world-to-check.md`. Names, levels, lifts and hidden runs of five of them were compared with the resort's own current map and list; at a sixth, Pippu, only the levels. The other six have no page we may read and stay as they are.
A second AI reader read the maps of Grandeco and Kashimayari without seeing our names, levels or conclusions. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Fox Peak (`fox-peak`) | - | not possible: www.foxpeak.co.nz gives a web page instead of robots.txt | everything |
| Geto Kogen (`geto-kogen`) | the beginner run C4 was missing: it was the lower half of our A6 | cut at the top of the quad: A6 1,400 m, C4 1,570 m (resort: 1,410 and 1,570 m); all 14 levels agree | the resort gives no number of seats for its two gondolas |
| Grandeco (`grandeco-snow`) | **a chair that is no longer there** (beside Powder); all run names were old; View and the lower half of The Rock were black, the lower half of Tree red | the chair is hidden; the resort's present names; the walk Road to Powder; three easier pieces (below); rescue number | row 1809 |
| Shirakaba 2 in 1 (`2in1-shirakaba-2-in-1`) | - | not possible: robots.txt of 2in1.jp cannot be read | everything |
| Muikamachi Hakkaisan (`muikamachi-hakkaisan`) | - | not possible: princehotels.co.jp is closed | everything |
| Yamaboku (`yamaboku-wild-snow-park`) | - | not possible: robots.txt of www.yamaboku.co.jp has no User-agent line | the levels not read on 2026-12-24 |
| Meiho (`meiho`) | five chairs without a number of seats | 4 seats (the quads) and 2; every level agrees | row 1810 |
| Kumanoyu (`shiga-kogen-kumanoyu`) | **第1白樺コース was green, the resort's own map says intermediate** | red; all others agree or are harder on ours | - |
| Kashimayari (`kashimayari-snow`) | a black line without a name that no map or list shows | it carries the guess mark; every level agrees | row 1811 |
| Pippu (`pippu-slopes-pippu-sukijo`) | - | all nine courses agree with the resort's course page (2024-25). No copy | lifts and map: the site then asked for a check, so nothing more was opened |
| Dongbeiya (`resort-liaoning-ab0f23`) | - | not possible: a search found no site of its own. A travel site says it is closed until further notice; not checked | is it open this winter? |
| Shijinglong (`shijinglong`) | - | not possible: its site has no https address | everything |

## Levels changed

Harder:

- Kumanoyu: 第1白樺コース (456257338), green to red. "白樺コース 中級 450 m 23°" on the resort's own course map (https://www.kumanoyu.co.jp/lift/f-index/map.pdf, made 2022, linked now). The lift association of Shiga Kogen says beginner: the harder level is taken.

Easier, all at Grandeco, each one step, both readings sure, from its map (GRANDECO_map.pdf) and course page (https://grandecoresort.co.jp/snow/course/):

- View (254090116), black to red: blue on the map, intermediate only in the table (25 degrees). Steepest 30 m: 26 degrees.
- The Rock, lower half (254086265), black to red: the map turns from black to blue in the upper half. Steepest 30 m: 10 degrees.
- Tree, lower half (254090118), red to green: green on the map, "beginner and intermediate" in the table. Steepest 30 m: 8 degrees.

Kept although the resort's is easier in part: the upper half of Tree (254090119: red, although the map is green over most of its length; its first third is blue on the map, the table says beginner and intermediate, and there is no junction where the colour changes, so the piece keeps the harder level of its top), Alpen (all black; blue above), 馬の背コース at Kumanoyu (black; intermediate on the resort's map, advanced for the lift association).

## Hidden

- Grandeco: the chair 254086284 (739 m, 1,363 to 1,565 m, second "第2クアッドリフト"). Not on the resort's map, not in its lift list (gondola and three quads), not found by the second reader. Powder is now reached as the resort says: from View on foot, "Road to Powder" (231 m, 61 m up).

Not hidden: 454518759 at Kashimayari (black, 986 m, steepest 30 m 38 degrees). The second reader was unsure about it.

## Rescue numbers

- Grandeco, read 2026-12-27, about 01:54 UTC, https://grandecoresort.co.jp/snow/course/: "緊急時には 連絡先： TEL: 0241-32-2530 (9:00~17:00) 担当者がパトロール隊と連携し、現場急行など必要なサポートを手配いたします". Its map prints "緊急連絡 EMERGENCY CONTACT 0241-32-2530".

No rescue number found for the others: Geto Kogen (0197-65-9000) and Kashimayari (0261-23-1231) print only their general number.

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0, the same numbers with both unless a row says otherwise; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`.

| Mountain | Copy | Trips lost | Trips | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Geto Kogen | `preview/saved/geto-kogen-eu/` | 0 | 180 | none | none | none |
| Grandeco | `preview/saved/grandeco-snow-eu/` | 0 | 180 | 18 trips | 4 trips, all to the top of the hidden chair (up to 922 m of red for a green skier) | 12, all to the top of the hidden chair |
| Meiho | `preview/saved/meiho-eu/` | 0 | 264 | none | none | none |
| Kumanoyu | `preview/saved/shiga-kogen-kumanoyu-eu/` | 0 | 180 | none | 5 trips for a green skier from the top of 第1ペア: 0 to 253 m of red with today's directions, 0 to 176 m with v.1.3.0. They ski the same slope as before; it now has its true level, and no greener way starts there | none |
| Kashimayari | `preview/saved/kashimayari-snow-eu/` | 0 | 180 | none | none | none |
