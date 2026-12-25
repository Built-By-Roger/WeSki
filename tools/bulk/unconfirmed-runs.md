# Runs nobody confirmed, shown as a guess (2026-12-25, #837)

Our rule: a run whose level no resort source settles is shown as a guess, and the directions count it one level harder. 66 runs at 28 mountains, and one run at
Laskowa-Kamionna, stood under `unconfirmed` in `tools/official/` but had no such mark on the live map. For each one the files already in the repository were read
again first. No resort page was opened, OpenStreetMap was not opened, and nothing was tried on a real phone.

## Settled by the resort, so confirmed instead of marked

- Klíny 566043508, the ski school area at the moving belt: blue in the resort's slope table; it was green.
- Kyowa Snow Park 505838217, the lower part of J: black in the course list, red on the map. The harder counts; it was red.

## Marked as a guess: 28 runs at 21 mountains

3-5 Pigadia, Bláfjöll, Damüls-Mellau, Fukui Izumi, Gautefall, Greenpia Onuma (506240693), Großarltal-Dorfgastein, Hachimantai Shimokura (2), Harghita,
Hochkössen-Unterberghorn, Iso-Syöte, Jackson Creek Summit, Javorový vrch (2), Koide, Králičák (3), Krasnoye Ozero (2), La Thuile, Miyagi Zao Shiroishi,
Shuttleberg, Steibis (3) and Laskowa-Kamionna. The mark on Laskowa's 158025477 is also new in the ratings file. The levels themselves stay as they were.

## Left as they are

With the mark, the directions would have no way within the level any more, or would send people on foot instead. Way numbers are OpenStreetMap's.

| Mountain | Runs | Why |
| --- | --- | --- |
| Kandersteg | all 27 | the resort's list alone does not place the runs, so nearly the whole mountain is unconfirmed. With every run marked, many green trips had no way within the level any more, and blue skiers were sent up to 2 km on foot down to the gondola. Leaving out only the runs that did this left the same valley run half marked, half not. The lift company's own winter panorama with run numbers was found on 2026-12-25 (linked from www.oeschinensee.ch/skifahren/): it settles most of them, and goes to a second reader before anything changes |
| Leysin | 30286609, 30286619 | the only way without a harder level from Brion to Leysin for green skiers (25 trips) |
| Iwate Kogen | 871515140 | the green link between the feet of W3 and W1 (3 trips) |
| Greenpia Onuma | 506240691 | the only way for blue skiers (2 trips) |
| Králičák | 206970826 Kurzovní | the only way for green skiers (6 trips) |
| Kyowa Snow Park | 505838221 | the only way for blue skiers (3 trips) |
| Macugnaga | 463080927 Variante della Svizzera | the only way for green skiers (3 trips) |
| Zöblen | 575118849 | the only way for blue skiers (8 trips); the resort's list even calls it easy, ours is red |
| Steibis | 905602344 | 27 green trips would go 560 m further on foot |
| Ljosland | 1123549065 | one green trip with v1.3.0 would get 35 m more blue ground |

These stay under `unconfirmed`, each with this reason. A new build of the map marks them: compare the trips again then. (`guess-marks.md` is the earlier list of runs that already had the mark.)

## Trips

All trips from lift to lift, at four levels, with today's directions and with v1.3.0. The old way was graded with the new levels as well, so that only really
different ground counts. At all 23 changed mountains: 0 trips lost, none with more ground above the level, 0 runs lost. Two trips are over 5 minutes longer, both at
Javorový vrch for blue skiers: 11 and 12 minutes more, and in exchange 1.1 km of the unconfirmed red run less.
