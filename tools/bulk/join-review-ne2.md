# Where runs join: places 151 to 450 by size

Checked 2026-12-23 from the live maps, offline. This covers the known problems in `tests/fixtures/connections/<id>.json`. No map and no known-problems file was changed.

**Order:** runs + 3 x lifts from `public/data/index.json`, ties by id. Obertauern (151) to Meiringen-Hasliberg (450) by this order; places 1 to 150 are the other session's part. Its list and columns were asked for and had not arrived when this was written, so the split has to be compared before the two tables are joined.

**How it was checked:** `tools/check_connections.py` on each live map, then the app's own directions (`src/routing.js`, with the terrain) from the end of every shown run to every lift, and from every lift to every run no lift reaches. For doubled runs, the distance between the lines and the rating of each. Nothing was compared with an aerial photo, and nothing was tried on a real phone.

**Classes**

- **led wrong A:** directions use ground under an easier rating than the resort gives it.
- **led wrong B:** directions say there is no way, or leave the run out, although the resort has a way or very likely has one.
- **seen wrong:** the map shows something untrue (a run twice, a run that stops short), but directions do not mislead.
- **harmless:** true as drawn, or never used by directions.
- **gone:** in the known-problems file, but not on the live map any more.

## Totals

| Kind | led wrong A | led wrong B | seen wrong | harmless | gone | all |
| --- | --- | --- | --- | --- | --- | --- |
| doubled | 1 | 0 | 16 | 37 | 4 | 58 |
| unreachable | 0 | 1 | 0 | 8 | 5 | 14 |
| dead end | 0 | 11 | 9 | 30 | 8 | 58 |
| lift end | 0 | 0 | 0 | 8 | 0 | 8 |
| **all** | 1 | 12 | 25 | 83 | 17 | 138 |

138 entries on 78 mountains; the other 222 of the 300 have none.

## Config entries written, not rebuilt

| Mountain | `drop_ways` | Why it is clear |
| --- | --- | --- |
| anzere | 1027640246 | every point within 1 m of Les Masques supérieur (1130588557) |
| borovets | 105646083 | 97 % within 15 m of the runs below it, 0.8 m on average; no name, rating a guess |
| canaan-valley-west-virginia-231b2f | 1237430302 | the resort has one Meadow 2; the official file already calls this its second line |
| skiarena-andermatt-sedrun | 554703558 | every point on Passstrasse |
| wildkogel | 1104058286 | the resort has one run 5; 95 % within 15 m of it |

They work from the next rebuild of each mountain. That rebuild must look at the joins of these runs again, and at the entries in the known-problems file that then go away.

## The worst twenty

| | Mountain | Run | Class | What a skier meets | What to do |
| --- | --- | --- | --- | --- | --- |
| 1 | anzere | (unnamed run 23) ~ Les Masques supérieur | led wrong A | The same 133 m drawn twice: Les Masques supérieur is black on the resort's report, the unnamed copy (1027640246) is red. The app's directions take the copy, so for a skier set to red the 133 m are called red ground. | config: `drop_ways` 1027640246 |
| 2 | saint-luc-chandolin | Funiculaire | led wrong B | Black run down to Saint-Luc village. The funicular Saint-Luc - Tignousa (lift 1 on the resort's report) is not on the map, so directions know no way back up. | add the funicular under `extra_lifts`; its track needs a permitted source |
| 3 | saint-luc-chandolin | Bisse | led wrong B | Ski route down to Saint-Luc village: same missing funicular. | as above |
| 4 | saint-luc-chandolin | Prilet | led wrong B | Red run, 3.6 km, from below Bella Tola down to the village side: same missing funicular. | as above |
| 5 | saint-luc-chandolin | Prilett | led wrong B | Last 873 m of Prilet: same missing funicular. The name is a misspelling of Prilet. | as above, and `way_names` 28092561 |
| 6 | savognin | Tigia | led wrong B | Blue run in two parts with 387 m missing between them (1687 m to 1656 m): directions do not lead down it to Tigignas, and give no way on from the upper part. | draw the missing piece when a source shows it; a straight 387 m join would be a guess |
| 7 | brigels-waltensburg-andiast-brigels-walt | Denter Vals | led wrong B | The resort's blue Crest Falla - Canischauna. It ends right under the Waltensburg - Alp Dado chair at about 1490 m, half way up its line, with no way on. Two listed runs end at this one place, so it may be a middle station. | if the resort confirms boarding at Canischauna: `lift_boarding` on 22920536 |
| 8 | brigels-waltensburg-andiast-brigels-walt | (unnamed run 29) | led wrong B | Probably the resort's red Parli - Canischauna: ends at the same place. | as above |
| 9 | auron | Le Puy | led wrong B | Red run into Auron village. It ends beside the village streets, 474 m from the Riou lift, but is not joined to them. | join its bottom to the street beside it at the next rebuild |
| 10 | belvedere-col-rodella-passo-pordoi | Canazei | led wrong B | Ends in Canazei village 435 m from the Canazei - Pecol gondola (the known-problems file says about 200 m); directions give no way there. | walking join from its bottom to the gondola |
| 11 | belvedere-col-rodella-passo-pordoi | Mortic | led wrong B | Joins Canazei by the piece below: same end. | as above |
| 12 | belvedere-col-rodella-passo-pordoi | Rodella 3 / Tre | led wrong B | 35 m piece between Mortic and Canazei: same end. | as above |
| 13 | hafjell | Bøygen | led wrong B | Blue run drawn with an 89 m gap. The joining piece (93306390, 226 m, touches both ends) is hidden as "backcountry, no name", so directions leave Bøygen out. | `keep_ways` 93306390 in the official file (changed on another branch, so not written) |
| 14 | schonried-saanenmoser-zweisimmen-st-step | ehemalige rote Piste Parwengesattel - Lengebrand | seen wrong | OpenStreetMap's own name says "former red piste"; it is not on the resort's list, yet the map shows it as a ski route, 1.6 km of it to nowhere. | hide it once a second resort source leaves it out too |
| 15 | bormio | (unnamed run 17) ~ Variante Praimont 1 | seen wrong | Unnamed red line exactly on the listed blue Variante Praimont 1: two colours on one run. Directions for a blue skier use the listed blue. | remove the unnamed line after a check on the resort's map (it is the harder one) |
| 16 | sansicario | 25 | seen wrong | Listed black run that stops at 2439 m on the open slope. It probably goes on towards Sestriere; the Sestriere map does not have it either. | widen the map at the next rebuild |
| 17 | sansicario | 27 alta | seen wrong | Blue run that stops at 2593 m in the same way. | as above |
| 18 | artesina | 14 Gavo | seen wrong | Red run that goes on 1.1 km past its last junction and ends at 1637 m in nothing. Not on the resort's list. | look at the resort's map; hiding needs two resort sources |
| 19 | wildkogel | Skiweg und Rodelbahn "Stockenbaum" | seen wrong | On the resort's list (1b), but the line stops on the slope at 1134 m, 290 m above Neukirchen. | draw the rest when a source shows it |
| 20 | wildkogel | Skiweg und Rodelbahn "Neuhaus" | seen wrong | On the resort's list (15), but the line stops on the slope at 1132 m. | draw the rest when a source shows it |

## One thing for all mountains

The runs marked "ends in the valley" are mostly real runs home with no lift at the bottom. The app shows them like any other run, and nothing on the run says that no lift follows. The build knows it (this check lists them), so a line on the run's card would be possible: "Ends away from the lifts". That is an idea for an issue, not part of this review. Whether a bus runs back was not checked for any of them.

## All entries

| Place | Mountain | Kind | Entry | Class | What a skier meets | What to do |
| --- | --- | --- | --- | --- | --- | --- |
| 151 | obertauern | doubled | (unnamed run 14) ~ Kehrkopf | gone | no longer on the live map |  |
| 152 | saas-fee | doubled | (unnamed run 13) ~ Allalin (Sommer) | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 155 | hochoetz-kuhtai | doubled | DreiSeen ~ Wiesberg | harmless | short black comes out on the listed red DreiSeen |  |
| 155 | hochoetz-kuhtai | doubled | (unnamed run 152) ~ Schwarzmoos | gone | no longer on the live map |  |
| 155 | hochoetz-kuhtai | doubled | DreiSeen ~ Gaiskogel | harmless | short black pieces come out on the listed red DreiSeen |  |
| 162 | sestriere | unreachable | Strada militare del Colle dell'Assietta | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 162 | sestriere | dead end | ex pista 7 (Grangesises) | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 163 | whitewater | unreachable | False Signal | harmless | hike-to expert run; the way in is a bootpack the map does not draw |  |
| 166 | obergurgl-hochgurgl | doubled | (unnamed run 125) ~ (unnamed run 133) | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 167 | rukatunturi-ruka | doubled | (unnamed run 59) ~ Midway slope I | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 170 | holiday-valley | doubled | Bear Cub ~ Wall Bottom | harmless | the trail map draws the shared stretch; the green Bear Cub really uses it |  |
| 175 | obersaxen | dead end | Piz Sezner - Lumbrein | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 175 | obersaxen | dead end | Piz Sezner - Vignogn | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 175 | obersaxen | dead end | Triel - Morissen | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 175 | obersaxen | dead end | Waldegg - Flond | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 177 | gerlitzen-alpe | dead end | Talabfahrt Bodensdorf Skiroute 29 | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 177 | gerlitzen-alpe | doubled | 5b Rennstrecke ~ Moserabfahrt 5a | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 179 | skiarena-andermatt-sedrun | doubled | (unnamed run 15) ~ Passstrasse | seen wrong | The pass road is drawn twice on the same points, once without a name. | config: `drop_ways` 554703558 |
| 179 | skiarena-andermatt-sedrun | doubled | Aline-Run ~ Lochstafel/Aline Run | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 181 | mount-sunapee | doubled | Hawes's Hideout ~ Sunrise Glades | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 186 | auron | dead end | Le Puy | led wrong B | Red run into Auron village. It ends beside the village streets, 474 m from the Riou lift, but is not joined to them. | join its bottom to the street beside it at the next rebuild |
| 187 | belvedere-col-rodella-passo-pordoi | dead end | Mortic | led wrong B | Joins Canazei by the piece below: same end. | as above |
| 187 | belvedere-col-rodella-passo-pordoi | dead end | Canazei | led wrong B | Ends in Canazei village 435 m from the Canazei - Pecol gondola (the known-problems file says about 200 m); directions give no way there. | walking join from its bottom to the gondola |
| 187 | belvedere-col-rodella-passo-pordoi | dead end | Rodella 3 / Tre | led wrong B | 35 m piece between Mortic and Canazei: same end. | as above |
| 193 | groarltal-dorfgastein | unreachable | Wengerhochalmbahn - Talstation | gone | no longer on the live map |  |
| 193 | groarltal-dorfgastein | dead end | Wengerhochalmbahn - Talstation | gone | no longer on the live map |  |
| 194 | mount-rose-tahoe | doubled | Hollywood ~ Macho Bowl | harmless | two lines 15 m apart in one bowl, both black |  |
| 200 | juwel-alpbachtal-wildschonau | dead end | Skiroute 27 Thierbach | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 200 | juwel-alpbachtal-wildschonau | dead end | Skiroute 28 Mühltal | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 201 | tamarack | dead end | Bananna Bowl | gone | no longer on the live map |  |
| 202 | afton-alps | doubled | Barbi's Challenge ~ Belinda's Bowl | harmless | two listed runs side by side on one face (black and blue on the resort's list) |  |
| 209 | wildkogel | dead end | 1A / 6B | seen wrong | Its last 1 km leaves the Dürrnbach lift and ends at 852 m, about 700 m from that lift's base. | check the end on the resort's map |
| 209 | wildkogel | dead end | Skiweg und Rodelbahn "Stockenbaum" | seen wrong | On the resort's list (1b), but the line stops on the slope at 1134 m, 290 m above Neukirchen. | draw the rest when a source shows it |
| 209 | wildkogel | dead end | Skiweg und Rodelbahn "Neuhaus" | seen wrong | On the resort's list (15), but the line stops on the slope at 1132 m. | draw the rest when a source shows it |
| 209 | wildkogel | lift end | Wildkogelbahn I (base) | harmless | valley station of the gondola; directions reach it with a 705 m walk through the village |  |
| 209 | wildkogel | doubled | (unnamed run 87) ~ Smaragdbahn Berg - Ganzer X-Press | gone | no longer on the live map |  |
| 209 | wildkogel | doubled | (unnamed run 55) ~ Smaragdbahn Berg - Ganzer X-Press | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 209 | wildkogel | doubled | Autobahn ~ Pfeifferköpfl ("Autobahn") | seen wrong | The resort lists one run 5; it is drawn twice for 1.4 km, both blue. | config: `drop_ways` 1104058286 |
| 212 | mt-norquay | dead end | Ski Out to Banff | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 216 | hintertuxer-gletscher | doubled | Eissattel ~ Eissattel | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 218 | nakiska | doubled | Cougar ~ North Boundary | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 218 | nakiska | doubled | North Boundary ~ Switchback | harmless | two listed glades side by side (black and blue on the resort's list), about 11 m apart |  |
| 220 | pila | lift end | Aosta / Aoste - Les Fleurs (top) | harmless | gondola from Aosta town; the next gondola starts at its top |  |
| 220 | pila | lift end | Aosta / Aoste - Les Fleurs (base) | harmless | gondola from Aosta town; the next gondola starts at its top |  |
| 223 | saint-luc-chandolin | unreachable | 34 - Bisses | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 223 | saint-luc-chandolin | dead end | Prilett | led wrong B | Last 873 m of Prilet: same missing funicular. The name is a misspelling of Prilet. | as above, and `way_names` 28092561 |
| 223 | saint-luc-chandolin | dead end | Prilet | led wrong B | Red run, 3.6 km, from below Bella Tola down to the village side: same missing funicular. | as above |
| 223 | saint-luc-chandolin | dead end | Funiculaire | led wrong B | Black run down to Saint-Luc village. The funicular Saint-Luc - Tignousa (lift 1 on the resort's report) is not on the map, so directions know no way back up. | add the funicular under `extra_lifts`; its track needs a permitted source |
| 223 | saint-luc-chandolin | dead end | 34 - Bisses | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 223 | saint-luc-chandolin | dead end | Bisse | led wrong B | Ski route down to Saint-Luc village: same missing funicular. | as above |
| 228 | katschberg-aineck | dead end | S1 - Talabfahrt Stranach | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 229 | romme-alpin | doubled | Lätta Löpet ~ Reyiers Fall | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 236 | brighton | dead end | Solbright | harmless | runs down to Solitude, which is another map; directions never use it |  |
| 241 | blue-mountain-pennsylvania | doubled | Barney's Bumps ~ Upper Main Street | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 245 | levin-hiihtokeskus-levi | doubled | (unnamed run 14) ~ (unnamed run 3) | harmless | two lines side by side on one slope or meeting at a junction, one green, one blue: the same level for directions |  |
| 245 | levin-hiihtokeskus-levi | doubled | (unnamed run 18) ~ (unnamed run 5) | seen wrong | A 220 m black line all within 10 m of another black. | leave out at the next rebuild |
| 245 | levin-hiihtokeskus-levi | doubled | (unnamed run 119) ~ (unnamed run 92) | seen wrong | A flat link drawn twice, 2 m apart. | leave one out at the next rebuild |
| 246 | nozawa-onsen | lift end | Yu Road (travelator) (base) | harmless | moving walkway up from the village |  |
| 248 | areches-beaufort | unreachable | Le Grand Rognoux | gone | no longer on the live map |  |
| 248 | areches-beaufort | unreachable | Perdrix | gone | no longer on the live map |  |
| 248 | areches-beaufort | unreachable | La Forclaz | gone | no longer on the live map |  |
| 250 | kaprun-kitzsteinhorn-maiskogel | doubled | (unnamed run 58) ~ Easy Run | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 254 | bormio | doubled | (unnamed run 17) ~ Variante Praimont 1 | seen wrong | Unnamed red line exactly on the listed blue Variante Praimont 1: two colours on one run. Directions for a blue skier use the listed blue. | remove the unnamed line after a check on the resort's map (it is the harder one) |
| 255 | greek-peak-mountain | doubled | Al's Way ~ Down n' Dirty | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 255 | greek-peak-mountain | doubled | Alcmene ~ Down n' Dirty | gone | no longer on the live map |  |
| 261 | murren-schilthorn | lift end | Mürrenbahn (top) | harmless | transport to the village, not a ski lift |  |
| 261 | murren-schilthorn | lift end | Bergbahn Grütschalp - Mürren (BLM) (top) | harmless | transport to the village, not a ski lift |  |
| 261 | murren-schilthorn | lift end | Bergbahn Grütschalp - Mürren (BLM) (base) | harmless | transport to the village, not a ski lift |  |
| 264 | feldberg | unreachable | Wolfsgrübleweg | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 264 | feldberg | unreachable | Hinterwaldabfahrt | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 264 | feldberg | unreachable | Dr.-Fredy-Stober-Straße | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 264 | feldberg | dead end | Wolfsgrübleweg | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 264 | feldberg | dead end | Hinterwaldabfahrt | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 264 | feldberg | dead end | Dr.-Fredy-Stober-Straße | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 273 | anzere | unreachable | (unnamed run 61) | gone | no longer on the live map |  |
| 273 | anzere | dead end | (unnamed run 58) | gone | no longer on the live map |  |
| 273 | anzere | dead end | (unnamed run 59) | gone | no longer on the live map |  |
| 273 | anzere | dead end | (unnamed run 61) | gone | no longer on the live map |  |
| 273 | anzere | dead end | Chemin de Probon | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 273 | anzere | dead end | (unnamed run 76) | gone | no longer on the live map |  |
| 273 | anzere | doubled | (unnamed run 23) ~ Les Masques supérieur | led wrong A | The same 133 m drawn twice: Les Masques supérieur is black on the resort's report, the unnamed copy (1027640246) is red. The app's directions take the copy, so for a skier set to red the 133 m are called red ground. | config: `drop_ways` 1027640246 |
| 273 | anzere | doubled | Les Luys ~ Route des Foués | seen wrong | The road (blue, not on the list) runs on Les Luys (red) for about 80 m. None of the lift-to-lift directions tried for a red skier used it. | `shared_runs` [Les Luys, Route des Foués] at the next rebuild, after a look |
| 281 | welch-village | doubled | Lucas' Loop ~ Tyler's Turn | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 291 | schlick-2000 | doubled | 2 Sennjoch-Abfahrt ~ 4 Mitterjoch-Abfahrt | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 291 | schlick-2000 | doubled | 3a Kanonenrohr ~ 5a Kanonenrohr | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 297 | boyne-highlands | doubled | Amy's Run ~ Amy's Terrain Park | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 299 | hafjell | unreachable | Bøygen | led wrong B | Blue run drawn with an 89 m gap. The joining piece (93306390, 226 m, touches both ends) is hidden as "backcountry, no name", so directions leave Bøygen out. | `keep_ways` 93306390 in the official file (changed on another branch, so not written) |
| 305 | roc-d-enfer | doubled | (unnamed run 16) ~ Graydon | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 307 | big-powderhorn-mountain | doubled | Cannonball ~ Glen's Trail | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 308 | garmisch-classic | doubled | Hochalmweg ~ Längenfelder Abfahrt I | harmless | the listed blue Hochalmweg uses 133 m of the red run: the easier colour stays by the rule for shared stretches |  |
| 313 | st-johann-in-tirol | dead end | Skiweg ehemalige blaue Piste 2d | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 313 | st-johann-in-tirol | dead end | Skiweg | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 319 | bromley-mountain-bromley-mountain | doubled | Lower East Meadow ~ Lower East Meadow | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 321 | corvatsch-furtschellas | dead end | Hahnensee | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 338 | fellhorn-kanzelwand | doubled | (unnamed run 36) ~ Obere Geren-Piste | harmless | flat 149 m unnamed red link beside the listed blue: the harder colour is only on the link |  |
| 341 | metabief-mont-d-or | dead end | Liaison | seen wrong | Listed blue run that ends at 974 m in nothing, 820 m from the next lift. | find what it links to on the resort's map |
| 342 | schonried-saanenmoser-zweisimmen-st-step | dead end | ehemalige rote Piste Parwengesattel - Lengebrand | seen wrong | OpenStreetMap's own name says "former red piste"; it is not on the resort's list, yet the map shows it as a ski route, 1.6 km of it to nowhere. | hide it once a second resort source leaves it out too |
| 344 | vemdalsskalet | doubled | Barnbackarna ~ Nedre blåbär | harmless | two lines side by side on one slope or meeting at a junction, one green, one blue: the same level for directions |  |
| 347 | artesina | dead end | 14 Gavo | seen wrong | Red run that goes on 1.1 km past its last junction and ends at 1637 m in nothing. Not on the resort's list. | look at the resort's map; hiding needs two resort sources |
| 349 | center-lavarone | lift end | Slittinovia (base) | harmless | short tow away from the runs |  |
| 350 | grindelwald-first | dead end | Stepfi | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 350 | grindelwald-first | doubled | 8 Distelboden ~ 8 Distelboden - blau | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 351 | jakobshorn | dead end | Müli | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 351 | jakobshorn | dead end | Teufi | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 354 | puy-saint-vincent | dead end | Vallouise | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 357 | beaver-mountain | unreachable | Backside | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 357 | beaver-mountain | dead end | Backside | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 358 | bergbahnen-disentis | doubled | Plauca Lai Alv: La Nera ~ Plaunca Lai Alv: La Nera | seen wrong | One black run drawn twice, once with a spelling mistake. | `drop_ways` for one line, after a look at which is right |
| 358 | bergbahnen-disentis | doubled | Globi ~ Globi-Rennpiste | seen wrong | The race piste is shown blue beside Globi (blue); the resort lists a red "Rennpiste". Not sure it is this one. | look at the resort's map before any change |
| 362 | brigels-waltensburg-andiast-brigels-walt | dead end | (unnamed run 29) | led wrong B | Probably the resort's red Parli - Canischauna: ends at the same place. | as above |
| 362 | brigels-waltensburg-andiast-brigels-walt | dead end | Denter Vals | led wrong B | The resort's blue Crest Falla - Canischauna. It ends right under the Waltensburg - Alp Dado chair at about 1490 m, half way up its line, with no way on. Two listed runs end at this one place, so it may be a middle station. | if the resort confirms boarding at Canischauna: `lift_boarding` on 22920536 |
| 368 | borovets | doubled | (unnamed run 0) ~ Markudjik 1 | seen wrong | Unnamed line, rating a guess, lying on Markudjik 1 and run 6 for 97 % of its 1,665 m: a double line on the map. | config: `drop_ways` 105646083 |
| 368 | borovets | doubled | (unnamed run 0) ~ (unnamed run 6) | seen wrong | The same extra line. | same entry |
| 370 | sansicario | dead end | 25 | seen wrong | Listed black run that stops at 2439 m on the open slope. It probably goes on towards Sestriere; the Sestriere map does not have it either. | widen the map at the next rebuild |
| 370 | sansicario | dead end | Canale Colò | seen wrong | Listed black run that leads only into 25. | as above |
| 370 | sansicario | dead end | 27 alta | seen wrong | Blue run that stops at 2593 m in the same way. | as above |
| 387 | sudelfeld-bayrischzell | doubled | (unnamed run 58) ~ (unnamed run 70) | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 390 | diedamskopf | doubled | Ahorn ~ Waldabfahrt | harmless | the ski route comes out on the listed blue Ahorn: the easier colour stays |  |
| 391 | ishiuchi-maruyama | doubled | メルヘンコース ~ メルヘンコース | seen wrong | Two lines of one green run, 3.6 m apart where they overlap. | `drop_ways` for the overlap, after a look at the upper part |
| 391 | ishiuchi-maruyama | doubled | (unnamed run 13) ~ メルヘンコース | seen wrong | Unnamed guessed line along the same green run for 82 % of 507 m. | as above |
| 403 | cerro-castor | unreachable | (unnamed run 47) | harmless | black line starting 286 m from and 40 m above the top of Las Piedras: reached on foot; directions never use it |  |
| 404 | deer-mountain-village | doubled | Rodeo Drive ~ Sunset Bowl | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 405 | hemavan | dead end | Transportsträcka | gone | no longer on the live map |  |
| 407 | kals-matrei | dead end | (unnamed run 1) | gone | no longer on the live map |  |
| 407 | kals-matrei | doubled | (unnamed run 20) ~ (unnamed run 59) | harmless | flat 124 m where a black joins a red |  |
| 409 | melchsee-frutt | doubled | (unnamed run 30) ~ Bonistock - Melchsee-Frutt | seen wrong | 120 m flat piece drawn on the run itself. | leave out at the next rebuild |
| 409 | melchsee-frutt | doubled | (unnamed run 42) ~ Bonistock - Melchsee-Frutt | seen wrong | 652 m unnamed line all along the run. | leave out at the next rebuild |
| 414 | sonnenkopf | dead end | Kuhtäli | harmless | marked "not on the resort's map": directions use it only when the skier asks for such runs |  |
| 417 | canaan-valley-west-virginia-231b2f | doubled | Meadow 2 ~ Meadows 2 | seen wrong | One run shown twice under two names; the official file already calls Meadows 2 a second line of Meadow 2. Both black. | config: `drop_ways` 1237430302 |
| 423 | sipapu-and-summer | doubled | No Whiners ~ Uno | seen wrong | Uno (blue) lies about 12 m from No Whiners (black) for 78 % of its 394 m. Both are listed; one line may be misplaced. | already waiting for a rebuild |
| 427 | corralco | dead end | Chucao | harmless | green loop that ends 1.1 km from the lifts; directions never lead over its end (the config belongs to another session) |  |
| 434 | savognin | dead end | Tigia | led wrong B | Blue run in two parts with 387 m missing between them (1687 m to 1656 m): directions do not lead down it to Tigignas, and give no way on from the upper part. | draw the missing piece when a source shows it; a straight 387 m join would be a guess |
| 434 | savognin | dead end | 3 Parsonz-Riom | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 434 | savognin | doubled | Traumpiste ~ Traumpiste | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 435 | the-remarkables | dead end | Outward Bound Run | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 435 | the-remarkables | dead end | Homeward Bound Run | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
| 445 | balderschwang-hochschelpen-riedberger-ho | doubled | (unnamed run 17) ~ (unnamed run 25) | harmless | two lines side by side on one slope or meeting at a junction, with the same rating |  |
| 450 | meiringen-hasliberg | dead end | (unnamed run 0) | harmless | ends in the valley or in a village, away from every lift; directions never use it and give no way back from its end |  |
