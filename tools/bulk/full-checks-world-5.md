# Full hand checks, rest of the world: fifth group (#837)

Numbers 49 to 60 of `rest-of-world-to-check.md`. Nine were compared with the resort's own current map or list; Hida Nagareha could not be read, and Jiigatake and Minami Furano print nothing to compare levels with.
A second AI reader read the maps of IOX-AROSA, Okutadami and Osa without seeing our names, levels or conclusions. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Hida Nagareha (`hida-nagareha`) | - | not read: our tool stops at the redirect of its robots.txt | everything |
| IOX-AROSA (`iox-arosa`) | **the top of エンジェル was red, the map draws it black**; an easy way was black; a course that no longer exists; four pieces without a name; the gondola only went up | levels and names (below); ヨーデル hidden; the gondola also down | row 1825 |
| Jiigatake (`jiigatake-snow`) | one chair no number of seats | 2 | row 1826; no levels to compare with |
| Ichinose Family (`shiga-kogen-ichinose-family`) | - | all levels agree. No copy | row 1827 |
| Minami Furano (`minami-furano`) | - | nothing to compare with. No copy | it has put off its opening for an urgent check of the equipment |
| Katashina (`katashina-kogen`) | eight runs and a lift without a name | the resort's names; seats of two lifts; all levels agree | row 1830 |
| Nishidateyama (`shiga-kogen-nishidateyama`) | run 19 had an English name of its own | 西館山高天ヶ原側ゲレンデ; all levels agree | row 1828 |
| Terakoya (`shiga-kogen-terakoya`) | - | all levels agree. No copy | row 1829 |
| Okutadami (`okutadami-maruyama`) | **カモシカB was called Course D, ブナ平C was called Course C**; the last 98 m of カモシカA red instead of black | names; black | row 1831: カモシカD stays black with the guess mark |
| Osa (`osa`) | **two chairs that the resort does not have**; no names; three beginner to intermediate pieces red; the end of チャンピオン red instead of black | hidden; names; levels (below) | row 1832 |
| Yawata (`191-yawata-highland-191`) | - | all levels agree. No copy | row 1833 |
| Altay Alps (`altay-alps`) | five runs without a name | the resort's names | row 1834 |

## Levels changed

Harder, from the resort's own current map:

- IOX-AROSA (https://iox-arosa.jp/gelande, map ゲレンデ.png of 2026/11): エンジェル 452862614, the 384 m above the return of ハミング, red to black. The list calls the course 中・上級.
- Okutadami (https://www.okutadami.co.jp/ski/gelande.html, map-japan_winter2026): カモシカA below the 2nd lift, 98 m, red to black.
- Osa (https://osaski.co.jp/course/): the last 73 m of チャンピオン (451859160), red to black.

Easier, both readings sure:

- IOX-AROSA, the upper branch of アサギリ from the 5th pair (452862611, 239 m), black to green, two steps: green on the map, and the list calls アサギリ 初・中級. Steepest 30 m: 12 degrees.
- Osa, red to blue: 20451859160 (275 m), 112651603 (440 m) and 451859162 (421 m) are drawn as 初・中級者向け, blue by our rule for a Japanese range. Steepest 30 m: 20, 18 and 22 degrees.

Kept although the map is easier, because the second reader was not sure of the place: カモシカD (627205976, black with the guess mark) and カモシカC (627205972, red) at Okutadami. A guess mark on カモシカC would send blue skiers over 445 m of the black カモシカB, so it has none. カモシカD was black only by the rule of 23 December "one name, two levels: the harder counts"; the other run of that name is カモシカB, so the rule does not fit.

## Hidden

- IOX-AROSA, ヨーデルコース (452862613): not on the map, not on the list; the second reader: sure that it is not drawn.
- Osa, two chairs, the outer ones on the lower slope (278011062 and 278011069): the safety report of 2025 (https://osaski.co.jp/safetyreport/) names five lifts, the 2nd, 3rd, 4th, 7th and 8th; the map draws the same five. The second reader found only pylons without a name or a lift line in the photo under the map (278011069 sure, 278011062 probable; I read it the same way).

## Rescue numbers

None found on the pages read.

## Rides down

IOX-AROSA, gondola: its hours on https://iox-arosa.jp/gelande are "8:00～16:00（下り16:30）", and at night until "下り21:10" (下り: the ride down). Read 2026-12-27.

## Corrected maps

Trips from lift to lift compared with today's directions and with v.1.3.0; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Every copy passes `tests/resorts`, `tests/connections` and `tests/run-ends`. No trip is lost.

| Mountain | Copy | Trips | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| IOX-AROSA | `preview/saved/iox-arosa-eu/` | 264 | 24 trips | none | 12, all for beginners: 7 to 16 minutes more, because they now ride the gondola down instead of skiing 364 to 759 m of エンジェル (red on the live map) |
| Jiigatake | `preview/saved/jiigatake-snow-eu/` | 180 | none | none | none |
| Katashina | `preview/saved/katashina-kogen-eu/` | 180 | none | none | none |
| Nishidateyama | `preview/saved/shiga-kogen-nishidateyama-eu/` | 60 | none | none | none |
| Okutadami | `preview/saved/okutadami-maruyama-eu/` | 180 | 17 trips | 18 trips: 98 m that were called red are black. The same ground was skied before | none |
| Osa | `preview/saved/osa-eu/` | 180 | 5 trips | 1 trip with today's directions, none with v.1.3.0: a 52 m link between two lift stations; the way is the same as before | none |
| Altay Alps | `preview/saved/altay-alps-eu/` | 112 | none | none | none |

## A slip

While opening the sites of the sixth group I asked for www.nomugi.jp, an address I had guessed for Nomugitoge. Our rules do not allow guessed addresses. Nothing from it was kept or used.
