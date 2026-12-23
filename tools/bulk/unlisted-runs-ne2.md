# Easy-coloured runs that are not on the resort's list: results of session ne2

Method and rules: `unlisted-runs.md` on `claude/hand-check-ne1`. Read 2026-12-23 from resort maps already at hand, on
the mountains that no other branch holds: 314 lines on about 55 mountains. Every line was compared by place with the
resort's map by one reader; the changes were read a second time by a reader who knew neither our colours nor the first
reading. Nothing was made easier.

## Changed (copies on the preview, waiting to go live)

| Mountain | Run | Ours | Resort's map | Second reader |
| --- | --- | --- | --- | --- |
| banff-sunshine-village | unnamed 842310497, 466 m, from The Shoulder to Christmas Trees | green | blue, "To Goat's Eye", on two maps | blue |
| queyras-molines-saint-veran | lower 204 m of Bouticari Vert (426725639), now 20426725639 | green | blue, "Forest bleu" | blue |
| revelstoke-mountain | unnamed 1317062099, 246 m, between Bread & Butter and Critical Path | blue | not printed; black on both sides | not printed; black on both sides |

Revelstoke's line is black **as a guess**: it falls 44 % on average and 53 % at its steepest. Forest bleu is cut from
Bouticari Vert at the junction by the Cassettes base, in the live copy and in the config (`split_ways`).

## Right, nothing to change

The printed colour is ours, or an easier one:
jackson-hole, kicking-horse, tamarack, kelly-canyon, sommet-olympia, bluewood, le-valinouet, sorenberg, kronplatz (all
ten), brixen-plose, hochzillertal-hochfugen (map of 2024/25), balderschwang-hochschelpen-riedberger-ho (map of November
2021), hakuba-happo-one, hakuba-iwatake (three of four), kaunertaler-gletscher, feldberg, hauser-kaibling, aprica,
rauland-skisenter-2, monte-popolo-eben-im-pongau, kungsberget, schwarzenlifte-eschach, le-collet-d-allevard,
les-monts-d-olmes, madarao-kogen-mountain, asarigawa-onsen, alpe-lusia (1008173828, 1011506883),
queyras-molines-saint-veran (Les Rhodos 426726991, 1483797774, the upper Bouticari Vert), riesneralm-donnersbachwald
(398009943 is blue 1, 922010940 the second arm of blue 5; the map carries no date).

## One level up as a guess, by steepness (23 December, later)

Standing rule: a green line without a resort level that has 25 % or more over 50 m goes one level up, with the guess mark.
Before each raise: the lists of all four branches, and whether a green skier loses a way from any lift top to any lift
bottom. Copies on the preview only, each compared with live on every field.

| Mountain | Line | Length | Steepest over 50 m | Now | Copy |
| --- | --- | --- | --- | --- | --- |
| brundage | Lakeview Return |
| brundage | Bear Terrain Park 342388431 | 267 m | 27 % | green to blue | bca8bf05c52e |
| gala-yuzawa-snow | 1235756714 | 228 m | 47 % | green to red | 6a9df6cee318 |
| gala-yuzawa-snow | 1238347532 | 154 m | 37 % | green to red | 6a9df6cee318 |
| sahoro | 327565016 | 232 m | 35 % | green to red | cb075ff31b86 |
| sahoro | 327566837 | 266 m | 34 % | green to red | cb075ff31b86 |
| sahoro | 327566824 | 170 m | 34 % | green to red | cb075ff31b86 |
| sahoro | Thrilling Course 327566835 | 1,745 m | 25 % | green to red | cb075ff31b86 |

Bridger Bowl's unnamed blue line 810028923 (126 m, 62 % over 50 m) is black as a guess (the controller's decision).

Not raised, because it is the only easy way. Both stay green with the guess mark: directions still use them, but warn first.

| Mountain | Line | Length | Steepest over 50 m | What a green skier would lose |
| --- | --- | --- | --- | --- |
| quechee | Terrain Park 966251836 | 329 m | 29 % | every green way from the top of the T-Bar; then only over 204 m of Plateau, blue |
| sahoro | 327565019 | 248 m | 31 % | every easy way from the top of #4 Lift; then only over this line and 186 m of red (786502736) |

Left green: sahoro 327565014 (35 %, looks like the rest of South Street, beginner on the resort's list) and gala-yuzawa-snow
592107657 (40 %, agrees with the resort's map).

## Not settled, left as they are

The map does not draw the line, not clearly, or gives it no level:

| Mountain | Lines |
| --- | --- |
| alpe-lusia | Aquile Funslope 654261088 (fun slope), Malga Pozza 1126244317 |
| brixen-plose | 678145047 |
| brundage | Lakeview Return |
| feldberg | Wolfsgrübleweg 35830935 |
| greolieres | Gréo Parc 1207112111 |
| hakuba-cortina | 1453336420 |
| hakuba-iwatake | 1453651798 (green, about 20 %, beside printed red lines) |
| hochzillertal-hochfugen | 259355975 (flat traverse) |
| jackson-hole, kicking-horse | 1289771246; 86573422 |
| kashimayari-snow | 1352852121 |
| le-valinouet | 260475264 |
| lofsdalen | 677706320, 508281999, 677706321 (probably the dashed "Skidled") |
| montagnes-de-lans | Rhodos 331655173, 674082618, 674081361 |
| owl-s-head | Cindy's Slip (snow park) |
| queyras-molines-saint-veran | L'Arbre 426725646 |
| riesneralm-donnersbachwald | the children's area: 201390937, 336971374, 1561662297 |
| serlesbahnen | 670942821 (loop at the top station) |

No piste map at hand: bridger-bowl (810046693), sahoro (the lines not named above).

## For the next rebuild

- banff-sunshine-village: name 842310497 "To Goat's Eye".
- queyras-molines-saint-veran: the folded map prints Les Sagnières red, the 2026-27 map black: black stays.
