# Closed for this winter, and closed mountains

Lifts and runs that the app hides because the resort says they are closed in winter 2026-27. They are not gone: from
**October 2027** look at each resort's own site again (robots.txt first), and bring back what runs again.

**To bring one back:** remove its entry (`drop_ways` in `tools/resorts/<id>.json`, or `hide` in
`tools/official/<id>.json`), take `hide` off the same lifts and runs in a copy of the live map, run
`node tools/check_lost_runs.mjs`, and send the copy to the preview. Then delete the row here. If it is still closed,
change the season in the row and in the reason.

**To add one:** write the reason in the config as "this winter (2026-27) only, bring it back afterwards: ..." and add a
row here. `tools/test_closed_this_winter.py` fails when a config says so and its mountain has no row.

## Whole mountains that do not run this winter

They stay in the app with everything that works, and their card, their "Lift & run status" and their public page say
"This ski area does not run this winter (2026-27)." **To add one:** `"not_running": "2026-27"` and `"not_running_note"` (why
and where it says so) in `tools/resorts/<id>.json`, `"notRunning": "2026-27"` at its entry in `public/data/index.json`
(`tools/build_index.py` writes it), and a row here; the test above checks all three. **In October 2027** look at each again:
take the note off, change the season, or take the mountain out. The Forecast does not know about it and still scores them.

| Mountain | Why, and where it says so (read 2027-01-02) |
| --- | --- |
| Graukogel (`graukogel`) | the lift company pauses three winters, 2026/27 to 2028/29; summer stays open (schneehoehen.de/artikel/graukogel-pausiert-skibetrieb) |
| Heutal (`heutal`) | no lift in winter 2026/27, to be rebuilt; the cross-country tracks stay open (heute.at, 2026-04-22, quoting the managing director; schneehoehen.de; snowplaza.nl, 2026-04-24) |
| Echo Valley, Nagano (`echo-valley-nagano-prefecture`) | closed since the season 2020-21, the owner looks for a buyer (snow.tabiris.com/echovalley.html; blog.skibumpslabo.com/archives/9403). No page speaks of 2026-27 itself. Not Echo Valley in Washington, which runs |
| Geihoku Kokusai (`geihoku-kokusai`) | closed since the season 2020-21 (snow.tabiris.com/geihoku.html; jp.wamazing.com); the operator's own list leaves it out (www.macearthgroup.jp/snowresorts/). No page speaks of 2026-27 itself |
| Grand Sunpia Inawashiro (`grand-sunpia-inawashiro`) | not operating (gelanding.com/japanskiarea/tohoku/grandsunpia; the list of Fukushima prefecture, which is old). No page speaks of 2026-27 itself |
| Hida Funayama Arkopia (`hida-funayama-snow-arkopia`) | **closed for good** in March 2023: the city of Takayama abolished it (bill 15 of March 2023, www.city.takayama.lg.jp). It has the note for now; taking it out is the owners' decision |

## Mountains taken out because they closed

How: "Taking a mountain out" in `ADDING_MOUNTAINS.md`.

| Mountain | Why, and where it says so (read 2027-01-02) |
| --- | --- |
| Unterberg (`unterberg`) | closed for good (its own site, www.schigebiet-unterberg.at; heute.at; schneehoehen.de, September 2026) |
| Näsfjället (`nasfjallet`) | bankrupt since 2021 and for sale (siljannews.se); Swedish news of spring 2026, seen in search results only, says still without a buyer. Not said to be closed for good: if a new owner opens it, bring it back |

## Closed for the winter

| Mountain | Hidden | Why, and where the resort says so |
| --- | --- | --- |
| 365 Imajo (`365-imajo-365`) | two lifts 452644579, 452644580 and runs 452644566 to 452644573, all eight numbers | the course map calls the area 今季休業エリア (closed this season); two lifts and three courses run (imajyo365.jp, read 2026-12-24) |
| Popova Shapka (`resort-bogovinje-municipality`) | Ajducka Ramnina 2 1014641741 | "not operational" on the live list of the association of the Macedonian ski centres, not the resort itself (skimacedonia.mk/ski-lifts/, read 2027-01-01) |
| Seven Springs (`seven-springs-mountain`) | chair Blitzen 248396958 | **not for the whole winter:** the old triple is gone, its new quad is to open "later this season" (wpxi.com, 2026-12-26; the resort's own site is closed to programs). Look in the press from mid January; when it runs, bring it back with four seats and count 16 lifts again in `public/data/index.json` |
| Sir Sam's (`sir-sam-s`) | nothing hidden for the winter: its new quad on the site of Eagle View 365128233 is shown, but nobody has reported yet that it runs | two of five lifts were open on 2027-01-01, for lack of snow (www.sirsams.ca/resort-information). Look again in mid January |
| Aspen Mountain (`aspen-mountain`) | E. 5th Ave 423694108, Norway 423694115 and 1049271290, Normandy 423698157, Lower Corkscrew 423700004 | inside "Closed area. Homeowner access. No entry. Winter season 26.27" on the 2026-27 trail map (aspensnowmass.com, read 2026-12-23). Look again when the 2027-28 map is out |
| Brigels (`brigels-waltensburg-andiast-brigels-walt`) | chair Crest Falla - La Cauma 22920533 | closed for the whole winter |
| Buffaure - Ciampac (`buffaure-ciampac`) | lift Pozza - Aloch 27255606 and its pistes 7 Aloch (328528000, 1156102426) and 8 Aloch Variante Checene (839380272) | open in the daytime for training only; the night opening is suspended for winter 2026-27 (www.fassa.com, page of the ski area, read 2026-12-26) |
| Charmant Hiuchi (`charmant-hiuchi-snow`) | 第3ペア 455174787 | does not run in winter (charmant-hiuchi.jp/gelande/, read 2026-12-24) |
| Familienparadies Kranzberg (`familienparadies-kranzberg`) | Wildenseelift 29901119, Gipfellift 29901121, and runs 30025106, 30025107, 30025108, 30027900, 30027980, 113281751, 113281764, 113281765, 113281775, 1060300543 | the two lifts do not run (resort's own site, read 2026-12-24) |
| GALA Yuzawa (`gala-yuzawa-snow`) | lifts Waggonette 504457839 and Landau 504457840; runs 226377165, 504457821, 504457822, 504457824, 504457838, 1235764611 | the southern area is closed for the whole winter (gala.co.jp) |
| Großarltal - Dorfgastein (`groarltal-dorfgastein`) | chair 4er Sonnenbahn 23028825 | missing from the resort's current lists, which do not say that it is closed: its lift status names 17 lifts, and its ski map page counts the same 17 (www.grossarltal.info, read 2027-01-01). The map of 2023 still draws it, and the stations stand on the newest photo; it may never come back. Our card counts 19, two more than the resort: the carpet Alm Express at the Fischbacherwiese practice ground (759129159, 90 m), which the resort does not count, and the lowest 17 m of the Fischbacher practice tow (912864134), which OpenStreetMap draws as a line of its own |
| Jeunesse Kurikoma (`jeunesse-kurikoma`) | 第4クワッドリフト 505797389 and runs 505797381, 505797382, 505797383 | 休止中 (not running) on the course map, slope no entry (www.jeunesse-ski.com, read 2026-12-24) |
| Les Grands Montets (`les-grands-montets`) | runs from the top station: 218454353, 244280952, 244281102, 311743620, 377312006, 860901464, 1365539613, 1434833522, 1434833523 | the summit cable car is being rebuilt (2026-27 map). It may take more than one winter |
| Lus-la-Jarjatte (`lus-la-jarjatte`) | lifts Aiguilles 213210779 and Champ Tondu 2 213210776; runs 213210773, 213210774, 213210780, 213210782, 213210783, 213210785 | not on the list of lifts for this winter (lesstationsdeladrome.fr, read 2026-12-22; drome-cestmanature.com, 2026-12-11) |
| Mount Racey (`mount-racey`) | Shuttle Gondola 6 327026441 | シャトル６ゴンドラは機器整備のため、今シーズン（2026-2027）も営業休止 (closed this season too, for work on the equipment); the resort plans to reopen it in December 2027 (yubari-resort.co.jp/2026_2027_open/ and /price/, read 2026-12-26). The runs from the summit stay on the map: the resort says one has to walk up to them (山頂エリアからの滑走にはハイクアップが必要です) |
| New Greenpia Tsunan (`new-greenpia-tsunan`) | No. 1 Lift 504563775 and both lines of slope 6, 504563763 and 504563765 | on the course map 2026-27 the lift is リフト修理のため今シーズンのみ休止 (closed this season only, lift repair) and the slope 今シーズンのみ ハイクアップ専用 非圧雪ゾーン (this season on foot only, not groomed) (new-greenpia.com, read 2026-12-24) |
| Teton Pass, Montana (`teton-pass`) | No-Name Lift 257010002 | "No-Name Lift, not operating" on the 2026 trail map; "Lifts 2": Big Bear Chair and a conveyor (www.skitetonmt.com/mountain, read 2027-01-01). The map still shows the 11 runs that start beyond it, so they stay on ours; no page says how people get there, so directions say there is no way (`tests/fixtures/connections/teton-pass.json`) |
| Winghills Shiratori (`winghills-shiratori`) | ペアリフト 452691964 | no operation planned this season (winghills.net, read 2026-12-24) |
| Yongpyong (`yongpyong`) | runs Rainbow II 533260311, Silver 533239979, New Gold 533196096 | not open in the 2026-27 season. Of Rainbow II only the upper part is closed |
| Yuzawa Kogen (`yuzawa-kogen`) | Landau 504457840, the ropeway to GALA | closed for the winter (gala.co.jp, notice of 2026-09-15, read 2026-12-23) |
| Zao Onsen (`zao-onsen`) | 国体ペア (32 Onsen Zao Kokutai Pair) 309920436 | 今シーズン運休 (not running this season) on the resort's own map of 2026-27 (zaomountainresort.com, read 2027-01-01) |

## Opens during the winter

| Mountain | Hidden | When |
| --- | --- | --- |
| Cerler (`aramon-cerler`) | the new gondola Benasque - Cerler 1503685096 | OpenStreetMap gives 18 January 2027. Look at the resort's snow report from that day |

## Closed for longer: ask again next autumn too

| Mountain | Hidden | Why |
| --- | --- | --- |
| Vivaldi Park (`vivaldi-park-skiworld`) | slope Rock 996683268 and its lift 1427700386 | not operated since the 2024/25 season (the resort's slope list, read 2026-12-24) |
| Okushiga Kogen (`shiga-kogen-okushiga-kogen`) | 第6ペア 92190497 and the link to it 781604538 | the resort says lift 6 does not run, and its course map leaves it out (read 2026-12-24) |

## Not hidden: look again in the second half of January 2027

The resort says closed, but not that it is for the season. Hide only if it then says so.

| Mountain | What | What the resort says |
| --- | --- | --- |
| Mount Racey (`mount-racey`) | runs Swinging Line C 327026233, Thrilling Line 507084381, Carving Line 507084384 and Panorama Line C 507084385 | Swinging Line C: closed "for the time being" (しばらくの間、本コースをクローズ) in the course list, a page that still speaks of 2025-26; the resort's daily status gives it the same mark as its open runs. The other three are 閉鎖中 (closed) in the daily status of 2026-12-26, without a season (yubari-resort.co.jp/gm_c_guide/ and /weather_traffic/, read 2026-12-26) |
| Sanlaiva (`sanlaiva`) | courses 1 and 2 (506287012, 506287013), probably with 第2リフト 506287023 | courses 1 and 2 and 1 of 3 lifts 休止; the day's status has an x at lift 2; nothing says it is for the season (sanlaiva.com/gerende, read 2026-12-27) |
| Vuokatti (`vuokatinrinteet`) | Itärinteiden tuolihissi 24243397 | closed, beside the opening hours for 19 December to 9 January (vuokatti.fi, read 2026-12-24) |
| Yuzawa Park (`yuzawa-park-yuzawa-paku-suki-ba`) | 第3ペアリフト 504416217 | repair planned about 20 January (www.park-resort.com, read 2026-12-24) |
| Valberg (`valberg`) | the sectors Barzès (chair 278725674, tows 278725688, 278725690) and Beuil - Les Launes (tows 319787287, 319787288, 319787360, 279003819, 279003823, 279003826), with their runs | "out of period" on the resort's bulletin, lifts and runs alike; no word that it is for the season, and a press file for 2026-27 counts all 21 lifts (bulletinv3.lumiplan.pro, cotedazurfrance.fr, read 2027-01-01) |
| Vigiljoch (`san-vigilio`) | runs Seehof and Jocher (245214922, 245214923, 245214924) and their two tows | the two runs "bleiben geschlossen", without a season, on a page changed on 2026-11-26 (www.vigiljoch.com, read 2026-12-24) |
| Snowland (`snowland`) | the whole ski area until it opens: the new main lift Ridgeline 1587141451, the Magic Carpet 1587141453 and the Beginner Area 1587144835 | "under construction, Opening January 2027", the Magic Carpet and the beginner area "coming soon" (www.snowlandutah.com, read 2026-12-24): nothing is hidden on our map. Look whether all of it has opened; hide only what then still has not |
| Glungezer (`glungezer`) | Schartenkogel-Express 54302055, the new lift for this winter | **from 2 January**, not the second half: a report found only as a search result (26 December 2026) says it was not running yet and its start was planned before New Year. The resort's own site is closed to programs, so a person looks there. If it is still not running, hide it until it opens |
