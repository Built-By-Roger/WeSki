# Aerial photo check, Japan: the enlarged pictures looked at again (2026-12-28, #837)

**What was wrong.** From 01:45 UTC on 2026-12-28 the enlarged pictures of the Japanese photo check put our lines and the metre grid on the photo as if our maps stood straight north. They are turned by up to about 2 degrees, so a point near the edge of a large picture was drawn metres beside its true place. It touches the records 12 to 20 only. The squares, the run sheets, the lift sheets and the photo score were drawn with the right projection and are not touched.

**What it means.** "Looked at by eye, nothing to move" holds where it was read from the squares and run sheets. Where a run was moved, or left, on the strength of an enlarged picture, it was looked at again with a right one: every moved run (127, those of the earlier records included), every whole-map move (Geto Kogen, Miyagi Zao Shiroishi), and every run that was left with an error of more than 5 m at its place.

**Result.** Every moved run lies on its lane, so no moved line had to be taken back. Three runs that had been left do lie beside a visible lane: at Hakusan Ichirino, Megahira and Aizukogen Nango.

| Mountain | Record | Runs in the enlarged pictures | Largest error | Runs over 5 m | After the second look |
| --- | --- | --- | --- | --- | --- |
| Aizu Kogen Takahata (`aizu-kogen-takahata`) | 12 | 4 | 12.2 m | 3 | as before |
| Hakuba Sanosaka Snow (`hakuba-sanosaka-snow`) | 12 | 1 | 14.9 m | 1 | as before |
| Togari Onsen (`togari-onsen`) | 12 | 5 | 9.4 m | 3 | as before |
| Kurumayama Kogen SKYPARK (`skypark-kurumayama-kogen-skypark`) | 13 | 1 | 9.3 m | 1 | as before |
| Mount Racey (`mount-racey`) | 13 | 1 | 4.6 m | 0 | as before |
| Asarigawa Onsen (`asarigawa-onsen`) | 13 | 3 | 1.3 m | 0 | as before |
| Minakami Kogen (`minakami-kogen`) | 13 | 4 | 33.0 m | 4 | as before |
| Miyagi Zao Shiroishi (`miyagi-zao-shiroishi`) | 13 | 2 | 2.2 m | 0 | as before |
| Okutadami Maruyama (`okutadami-maruyama`) | 14 | 4 | 5.2 m | 1 | as before |
| Megahiraonsen Megahira (`megahiraonsen-megahira`) | 15 | 3 | 9.8 m | 3 | 451787840 was left; it lies up to 14 m beside its track for about 60 m. 451787843 has no single clear track (row 1916) |
| Jeunesse Kurikoma (`jeunesse-kurikoma`) | 15 | 1 | 1.4 m | 0 | as before |
| SAM Hakusan Ichirino (`sam-hakusan-ichirino`) | 15 | 3 | 13.8 m | 3 | 452826534 was left as "cannot be judged"; it lies up to 27 m beside its road |
| Takamine Mountain Park (`takamine-mountain-park`) | 16 | 1 | 24.3 m | 1 | as before |
| Tateyama Sanroku (`tateyama-sanroku`) | 17 | 1 | 12.0 m | 1 | as before |
| Hakodate Nanae Snowpark (`hakodate-nanae-snowpark`) | 17 | 1 | 1.0 m | 0 | as before |
| Miyagi Zao Sumikawasu Snow Park (`miyagi-zao-sumikawasu-snow-park`) | 17 | 1 | 1.2 m | 0 | as before |
| Sanlaiva (`sanlaiva`) | 18 | 2 | 0.8 m | 0 | as before |
| Ani (Mt. Moriyoshi) (`ani-mt-moriyoshi`) | 18 | 8 | 2.3 m | 0 | as before |
| Mt. T (`mt-t`) | 18 | 2 | 15.8 m | 2 | as before |
| IIZUNA HIGASHI KOGEN RESORT (`iizuna-higashi-kogen`) | 19 | 3 | 6.7 m | 3 | as before |
| Nayoro Piyashiri (`nayoro-piyashiri`) | 19 | 4 | 12.2 m | 2 | as before |
| Kyowa Snow Park (`kyowa-snow-park`) | 19 | 1 | 1.8 m | 0 | as before |
| Minenohara Kogen (`minenohara-kogen`) | 19 | 6 | 6.6 m | 5 | as before |
| Aizukogen Nango (`aizukogen-nango`) | 19 | 2 | 4.8 m | 0 | 1546557452 was left; two pieces lie up to 12 m and 29 m inside the trees |
| Fu's snow area (`fu-s-snow`) | 20 | 1 | 1.0 m | 0 | as before |
| Koide (`koide`) | 20 | 9 | 9.5 m | 7 | as before |
| Amihari Onsen (`amihari-onsen`) | 20 | 2 | 1.2 m | 0 | as before |
| Okunakayamakogen (`okunakayamakogen`) | 20 | 9 | 1.1 m | 0 | as before |
| Wakasa Hyonosen Ski Resort (`wakasa-hyonosen-wakasa-hyonosen-suki-ba`) | 20 | 7 | 3.1 m | 0 | as before |

The number of runs counts every run inside a picture, not only the one it was made for.

**Proof of the repair.** A dot was drawn at the true place of each lift station, worked out from the map's UTM grid and not from the map's own formula, and read back from the picture: Mizuho Highland (10 stations) at most 1.4 m off, Shirakaba Kogen Kokusai (8) 1.5 m, Charmant Hiuchi (6) 1.2 m, Koide (6) 0.9 m. The faulty way was 7.9 to 11.9 m off at the same stations. New pictures come from `tools/dev/map_picture.py`, whose test does the same.
