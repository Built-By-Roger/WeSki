# Slow chairs in the USA and Canada: what was read

Part of issue #841, the counterpart of `slow-chairs-europe.md`. It covers the 135 chairs on 82 mountains that `tools/slow_chairs.py`
finds on the 93 live maps of the USA and Canada of 30 December 2026. Every page named here was read on that day, most visited mountains
first. The resort's own word decides: a printed ride time or speed first, then "high-speed", "express" or "detachable". The number of
seats never does. The wording is also in each mountain's `way_tags_note`.

- **5 chairs get faster**, on 5 mountains.
- **43 chairs are right as they are**: the resort calls them fixed-grip, gives a slow time, or lists them apart from its high-speed ones.
- **50 chairs: nothing found**, 19 not readable, 18 at Epic resorts, which refuse automated readers. All stay as they were.

**Not live.** The configs are changed, the maps are not. Each faster map needs a corrected copy, the owner's approval and a push.
**Trips compared for one map only.** A faster chair can lead skiers over harder runs (`docs/MAP_CONFIG.md`), so compare with
`node tools/compare_trips.mjs` before a copy goes up. The live site gives no `graph.json` without a pass, so this was only possible for
Mont Orignal, on a copy of the map of 13 December: 60 trips, none lost, none with more ground above the level, none over 5 minutes longer.

`slow-chairs.md` was not made again: that needs the maps of every mountain, and `--write` with these 93 would drop all the others.

## Made faster (5)

"New" is the resort's time, or 5 m/s where it says only that the chair is fast.

| Mountain | Chair | Way | Shown | New | What the resort says | Where |
| --- | --- | --- | --- | --- | --- | --- |
| `snow-valley-mountain` | Chair 1 | 7153966 | 9.7 min | 4.7 min | The Snow Valley Express, "Southern California's first high-speed detachable 6-seat chairlift". The page does not name "Chair 1": the match rests on it being the only six-seater | https://www.bigbearmountainresort.com/blog/fish-camp-to-snow-valley |
| `marmot-basin` | Paradise Quad | 157780577 | 9.5 min | 4.6 min | Paradise Quad: "carries skiers 1,450m in only 4.6 minutes" (a high-speed quad). Knob Quad: fixed-grip, 2.3 m/s, "inclined length of 1,087 metres", so 7.9 minutes ("under eight minutes"). Eagle Ridge: "Fixed Grip Quad" | https://www.skimarmot.com/mountain/marmots-story/, https://www.skimarmot.com/new-updates/new-knob-quad-chair/ |
| `mont-sutton` | II | 332022024 | 8.1 min | 3.9 min | Its lift table says "II quadruple détachable" and "IV quadruple"; the figures page says 4 quads, "Incluant 1 détachable" | https://montsutton.com/conditions/, https://montsutton.com/fiche-technique/ |
| `mont-orignal` | A | 258771796 | 6.9 min | 3.3 min | "un télésiège sextuple débrayable" | https://www.montorignal.com/ |
| `mont-orford` | 5-Quad Alfred D. | 242170263 | 9.3 min | 8.8 min | The Alfred-Desrochers quad is a "quadruple fixe": "Durée du trajet, de la base au sommet : 8,78 minutes" | https://montorford.com/fr-ca/hiver/nouvelle-remontee-alfred-desrochers/ |

## Right: fixed-grip, or a slow time, in the resort's own words (21)

Recorded in the config, so the chairs leave the list. Two get the resort's own time or speed: Knob Quad 7.9 min (shown 7.0) and Eagle Peak 12.3 min (shown 11.3). Both are counted along the slope, not on the flat.

| Mountain | Chairs | What the resort says | Where |
| --- | --- | --- | --- |
| `sugarbush` | Heaven's Gate Quad (44972460), Summit Quad (32220826), Valley House Quad (44972466), Inverness Quad (32221009) | "High-Speed Quads: 5, Fixed-Grip Quads: 6"; the five are the ones named Express | https://www.sugarbush.com/mountain/terrain-and-maps |
| `taos-valley` | Lift 2 (53215306), Lift 8 (53215476) | "2 high-speed quads, 2 fixed-grip quads"; the fast ones are Lifts 1 and 4, so Lifts 2 and 8 are the fixed ones | https://www.skitaos.com/mountain |
| `kicking-horse` | Stairway to Heaven (31289084), Catamount (31289028) | Both chairs are called "fixed grip" | https://kickinghorseresort.com/discover-kickinghorse/mountain-stats/ |
| `jay-peak` | Bonaventure Quad (199923204) | Its trail map prints "3 fixed grip chairs (Metro, Bonaventure & Taxi Quads)" | the resort's trail map PDF on https://jaypeakresort.com/ |
| `red-mountain` | Grey Mountain Chair (277944989) | Grey Mountain: "The fixed-grip Poma quad chair" | https://www.redresort.com/lift-expansion-is-official-for-red-mountain-resort/ |
| `angel-fire` | Rakes Rider (1381817999) | "1 high-speed six-pack, 2 high-speed quads, 1 fixed grip quad": the fast quads are the Chile Express and the Southwest Flyer, so Rakes Rider is the fixed one | https://www.angelfireresort.com/mountain-stats/ |
| `marmot-basin` | Knob Quad (1228892495), Eagle Ridge Quad (191532777) | Paradise Quad: "carries skiers 1,450m in only 4.6 minutes" (a high-speed quad). Knob Quad: fixed-grip, 2.3 m/s, "inclined length of 1,087 metres", so 7.9 minutes ("under eight minutes"). Eagle Ridge: "Fixed Grip Quad" | https://www.skimarmot.com/mountain/marmots-story/, https://www.skimarmot.com/new-updates/new-knob-quad-chair/ |
| `monarch-mountain` | Pioneer (96514207) | "Fixed Quad 1": Pioneer is its only quad | https://skimonarch.com/hours-stats/ |
| `bromley-mountain-bromley-mountain` | Blue Ribbon Quad (171655467) | "1 Doppelmayr high-speed detachable quad, 1 Poma fixed grip quad"; the fast one is the Sun Mountain Express, so Blue Ribbon is the fixed one | https://bromley.com/about |
| `magic-mountain` | Black Line Quad (1230989230) | "Two lifts are one-mile long fixed-grip chairlifts": the Red Chair and the Black Line Quad | https://www.magicmtn.com/about-magic |
| `lookout-pass` | Eagle Peak (1006229162) | Eagle Peak runs at its maximum speed of "450ft/min" (2.29 m/s), which is 12.3 minutes for 1,682 m along the slope (ours: 1630 m flat, 415 m up) | https://skilookout.com/news/ |
| `touristique-stoneham` | L'Eclipse (199289110), L'Aurore Boreale (199289109) | Four quads: "1 débrayable avec bulles \| 1 fixe avec tapis d'embarquement \| 2 fixes"; the detachable one is La Tempête Express, so all the others are fixed | https://ski-stoneham.com/montagne/donnees-techniques/ |
| `mt-baldy-family` | Sugarlump Chair (Alyce) (101303263) | "Sugarlump is a fixed-grip quad chairlift" | https://baldyresort.com/mountain/baldy-story/ |
| `pine-creek` | Lift (257372987) | "fixed grip quad" | https://www.pinecreekskiresort.com/history-of-pine-creek |

## Right: listed apart from the high-speed chairs (22)

An inference: the resort marks or counts its high-speed chairs, and these are not among them. The page does not itself say "fixed-grip".

| Mountain | Chairs | What the resort says | Where |
| --- | --- | --- | --- |
| `mammoth` | Chair 25 (32921879) | "25 (includes 8 express quads, 4 express six-packs, 2 gondolas)": Chair 25 is not named Express and is not one of them | https://www.mammothmountain.com/on-the-mountain/winter-trail-map |
| `sugarloaf` | Skyline (137778470), King Pine (137778672), Timberline (137778679) | "3 SuperQuads, 3 high-capacity quads": the fast ones are the SuperQuad, Whiffletree and Bucksaw Express, so these three are the others | https://www.sugarloaf.com/media-room |
| `solitude` | Powderhorn 2 (137770109) | The resort's lift feed marks its high-speed chairs and has Powderhorn II as "Quad Chair"; the figures page counts 2 ordinary quads, which are this one and Honeycomb Return | https://www.solitudemountain.com/mountain-and-village/mountain-information/solitude-by-the-numbers |
| `crystal-mountain` | Quicksilver (49962027) | The resort's lift feed has Quicksilver as "Quad Chair" beside the Rainier Express as "High-Speed Quad" | https://mtnpowder.com/feed?resortId=80 |
| `mont-tremblant-mont-tremblant` | Edge (30794224) | The resort's lift feed marks its high-speed chairs and has Edge as "Quad Chair" | https://mtnpowder.com/feed?resortId=4 |
| `sun-peaks` | Burfield (85730843), Elevation (258228860), Crystal Quad (854343271), Orient (657740361) | "4 high-speed quad chairlifts, 4 quad chairlifts": the four fast ones are those named Express | https://www.sunpeaksresort.com/ski-ride/the-mountain/trail-maps-stats |
| `bromont-montagne-d-experience` | 3 (La Directe) (198872995), 9 (Versant des Cantons) (332075949) | "#3 Quad chairlift", "#9 Quad chairlift", beside "#5 Detachable quad lift" | https://www.bromontmontagne.com/en/maps-of-the-mountain/?act=1 |
| `wolf-creek` | Alberta Lift (258650172) | Alberta stands under "Quad Chairlifts", apart from "High-Speed Detachable Quad Chairlifts" | https://wolfcreekski.com/the-mountain/ |
| `loveland-basin` | Lift 9 (42646654), Lift 8 (42646657) | "1 high-speed quad, 3 quad": the fast one is Chet's Dream | https://skiloveland.com/the-mountain/trail-map-mountain-stats/ |
| `eldora` | Indian Peaks (99645420), Corona (99645422) | "One High-Speed 6-Person Lift, Two Quads": the two quads are Indian Peaks and Corona | https://www.eldora.com/the-mountain/questions/hours-faq/ |
| `mont-sutton` | IV (332022019) | Its lift table says "II quadruple détachable" and "IV quadruple"; the figures page says 4 quads, "Incluant 1 détachable" | https://montsutton.com/conditions/, https://montsutton.com/fiche-technique/ |
| `homewood` | Ellis Chair (258142253) | The lift table calls the Old Homewood Express "High-speed chairlift" and the Ellis Chair "Chairlift" | https://skihomewood.com/snowreport/ |
| `berkshire-east` | Summit Quad (150810657) | "2 Quad Chairs, 1 High-Speed detatchable Quad": the fast one is the T-Bar Express | https://berkshireeast.com/ |
| `bristol-mountain` | Morning Star Quad (143024853) | "2 High Speed Quads": the Galaxy and the Comet Express, so not Morning Star | https://www.bristolmountain.com/ |

## Pages read, nothing found (50)

| Mountain | Read | Chairs left as they were |
| --- | --- | --- |
| `killington` | killington.com (lift status, improvements, the article on fixed-grip lifts): neither chair is named as either kind | Canyon Quad (143877545), South Ridge Quad (749970317) |
| `sunday-river` | www.sundayriver.com and printedreports.boyneresorts.com/sr: no speed and no grip. **For the owner:** https://www.sundayriver.com/the-mountain/signature-lifts says that on the Chondola six-seat chairs "alternate with eight-passenger gondola cabins". Mont Orford's hybrid lift was made fast for that reason alone; the same here would make 12.8 min into 6.1 | White Heat Quad (198546880), Chondola (181218173), White Cap Quad (181218314), Aurora Peak Quad (198546883), Little White Cap Quad (198546885) |
| `stratton` | the resort's lift feed (mtnpowder.com/feed?resortId=1) only: it does not mark speed consistently, so it proves nothing. The resort's own site sends a web page in place of robots.txt and was not read | Shooting Star (30907662), Solstice (30922669) |
| `brighton` | www.brightonresort.com and printedreports.boyneresorts.com/br: no lift type in the text (the conditions page fills its list by script) | Majestic (44478908) |
| `mount-washington-alpine` | www.mountwashington.ca | Boomerang (66339704), Sunrise Quad (66339680) |
| `red-mountain` | www.redresort.com: "the Dopplemayr CTEC Quad", no word on the grip | Silverlode Chair (101303226) |
| `dodge-ridge` | dodgeridge.com, with the history page | Boulder Creek (38563519) |
| `bolton-valley` | www.boltonvalley.com: the scenic rides page says "about 17 minutes each way" for summer rides on foot; not used for winter | Timberline Lift (44136506), Vista Lift (43746400) |
| `bridger-bowl` | bridgerbowl.com | Sunnyside (98064891) |
| `mont-orford` | montorford.com, with the map of 2025-26: "Quad Giroux Est" | 1-Quad Giroux Est (242170252) |
| `china-peak-mountain` | www.skichinapeak.com | Chair 6 - Canyon (1207848969) |
| `catamount` | catamountski.com | Ridge Quad (20061420) |
| `mt-baker` | www.mtbaker.us | Chair 6 (147063471), Chair 1 (147063475), Chair 8 (147063476) |
| `lookout-pass` | skilookout.com: the resort calls Timber Wolf a triple since 2021; ours has four seats, which is for a map check | Timber Wolf Chair 2 (257036489) |
| `pajarito-mountain` | www.pajarito.ski | Townsight Quad (257377166) |
| `hoodoo` | hoodoo.com | Big Green Machine (132579199) |
| `owl-s-head` | owlshead.com: only the Lake chair is called fixed | Main Quad (258804439), Black Chair (258804445) |
| `sommet-olympia` | www.sommets.com: "a brand new quadruple lift equipped with a boarding mat", no word on the grip | B - Apollo (208507361) |
| `elk-mountain` | www.elkskier.com | Lift F North Chair (96605548) |
| `manning-park` | manningpark.com | Bear Chair (66405322) |
| `june-mountain` | www.junemountain.com | J7 (258025257), J6 (258025252) |
| `sasquatch-mountain` | sasquatchmountain.ca | Yeti Cruiser Quad (55314594) |
| `le-valinouet` | valinouet.qc.ca: "2 télésièges quadruples" | Télésiège quadruple 4 (259805000), Télésiège quadruple 2 (260475258) |
| `butternut` | skibutternut.com, with the press release on Jane's Quad ("state-of-the-art Skytrac lift"): no word on grip or time | Jane's Quad (143792509), Top Flight Quad (143792517) |
| `big-rock-mountain` | bigrockmaine.com | Sunrise Quad (1326404533) |
| `garceau` | skigarceau.com: "2 télésièges quadruples" | Télésiège quadruple (361114748), Télésiège quadruble (361114749) |
| `sommet-edelweiss` | www.sommets.com | Streif (330225515), Meister 4000 (330225514) |
| `touristique-du-massif-du-sud` | massifdusud.net, massifdusud.com | Chaise Quadruple (200643595) |
| `beech-mountain` | www.beechmountainresort.com: "5 - Quad Chair" in a list without speeds | Lift 5 (256770665) |
| `calabogie-peaks` | calabogie.com | Lakeview Quad (257835804) |
| `du-mont-gleason` | www.montgleason.ca: "une nouvelle remontée quadruple fixe" (2019-20), but not which of the two quads that is | Quadruple Laurent Lemaire (258775866), Quadruple Mylène Laroche (258775870) |
| `loup-loup-bowl` | skitheloup.org | Quad Chairlift (257772433) |
| `utah-olympic-park` | utaholympiclegacy.org contradicts itself: the expansion page plans a "fixed-grip triple", the board report of January 2023 says "high-speed quad chairlift". Left slow until the park says which | West Peak Lift (844372243) |

## Not read: refused, stopped or no answer (19)

| Mountain | Why | Chairs left as they were |
| --- | --- | --- |
| `arapahoe-basin` | arapahoebasin.com: our own checking tool stops at its redirect between two names; not bypassed | Zuma Lift (102018790), Beavers (677913293) |
| `whiteface` | robots.txt answers 403 | Face Lift (32051128), Summit Quad (32051129), The Notch (1212896782) |
| `gore-mountain` | robots.txt answers 403 | High Peaks Quad (1218310839), Topridge Quad (39629648), North Quad (39629645), Burnt Ridge Quad (184393260), Sunway (252218568), Hudson Chair (137720828) |
| `whitewater` | whitewatermountainresort.com: the same | Raven (1039462415) |
| `sundance` | robots.txt closes the site to us | Red's Lift (48664305) |
| `sunrise-park` | no answer. "Sunrise High Speed Quad" gets the fast time from its name at the next rebuild; nothing found for the other two | Sunrise High Speed Quad (151171078), Rustler Quad (151182109), Spirit Ridge Quad (151182048) |
| `shawnee-mountain` | its pages answer 403 | B Quad (246011921) |
| `misery-mountain-hill` | a web page in place of robots.txt | Frontline Chairlift (780024354) |
| `de-mont-edouard` | robots.txt closes the site to us | Lift (678848728) |

## Epic resorts, skipped (18)

They refuse automated readers. A person has to read their lift lists.

| Mountain | Chairs left as they were |
| --- | --- |
| `vail` | Cascade Village Lift (190560472) |
| `breckenridge` | Falcon SuperChair (23259961) |
| `park-city` | Dreamscape (31772920), Dreamcatcher (31772909) |
| `keystone` | Wayback (99979750) |
| `stowe` | FourRunner Quad (19699990), Sunrise Six (46350308), Sensation Quad (19699124), Sunny Spruce Quad (46351474) |
| `okemo` | Glades Peak Quad (44077722), Sachem Quad (255727372), Quantum Six (44077717) |
| `crested-butte-mountain` | Teocalli Lift (771419035) |
| `kirkwood-mountain` | Sunrise (4) (10282120) |
| `hunter-mountain` | Kaatskill Flyer (47793897) |
| `attitash-mountain` | Abenaki Quad (204726132) |
| `seven-springs-mountain` | Gunnar Lift (248396955) |
| `crotched-mountain-ride` | Crotched Rocket (255586621) |
