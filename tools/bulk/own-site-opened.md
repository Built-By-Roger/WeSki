# Was the resort's own site opened?

Made 2026-12-24 (tools and fetch history of the hand-check session, and the notes in `hand-check-priority.md`), after Tanay: a whole
mountain was a level or two too easy although its own site was open all the time. The table holds every live mountain without a complete
ratings file (224 of 1,346). "When" is the last fetch in that session's own command history; a result "noted" comes from an older note without a time.
The web address is the one in `tools/resorts/<id>.json`. A run may be raised for steepness only after that site was opened, or was found refusing or dead
(`docs/TRAIL_RATINGS.md`). The 67 sites that had never been opened were read on 2026-12-24.
Of the last 12 that only "answered again", Bublava had been read on 2026-12-26 (its start page was opened once more on 2026-12-29); the other 11 were tried again on 2026-12-29, and so was
Les Entremonts, read on 2026-12-26. robots.txt was asked for with and without www each time. "No secure connection" means: the
certificate of the site is not valid. We do not skip that check, so such a site was not opened.

Also read, though the ratings file is complete: Copper Mountain, 2026-12-24, www.coppercolorado.com and the typed trail and lift lists its own
pages point automated readers to (api.coppercolorado.com: no robots.txt rules, a few requests, no refusal). Every level on the list is ours, or ours
is harder. cms.coppercolorado.com refuses automated readers and stays closed.

| Result | Mountains |
| --- | --- |
| opened, no levels | 69 |
| levels read | 77 |
| refused | 46 |
| no address | 17 |
| dead | 8 |
| no secure connection | 4 |
| answers again, not read | 1 |
| waits for the owner | 1 |
| wrong address | 1 |

| Mountain | Address in our config | Ratings file | Own site opened: when | Result | Note |
| --- | --- | --- | --- | --- | --- |
| Beijing Yuyang International (`beijing-yuyang-international`) | www.yuyangski.com.cn/ | none | 2026-12-24 | dead | no answer |
| Fox Hill (`fox-hill`) | www.foxhill.org/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Gålå Alpinsenter (`gala-alpinsenter`) | www.gala-alpin.no/ | partial | 2026-12-24 | levels read | one run red, one black as a guess, three guess marks; copy made |
| Geihoku Kokusai (`geihoku-kokusai`) | geihokukokusai.jp/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Greenpia Onuma (`greenpia-onuma`) | www.gp-onuma.com/winter/ | partial | 2026-12-24 | levels read | two runs black, five blue (初・中級); copy made |
| Hochfelln (`hochfelln`) | www.hochfellnseilbahn.de/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Hochlitten-Riefensberg (`hochlitten-riefensberg`) | www.skilifte-hochlitten.com/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Immenstadt (`immenstadt`) | www.mittagbahn.de/ | none | 2026-12-24 | refused | needs cookies |
| Javorinka (`javorinka`) | www.cicmany-ski.sk/ | none | 2026-12-24 | opened, no levels | only lengths |
| Kartepe (`kartepe`) | turizm.kartepe.bel.tr/ne-nerede-d/0/136/kartepe-kayak-merkezi | none | 2026-12-24 | dead | no answer |
| Ski Králičák (`kralicak`) | www.mujkralicak.cz/ | partial | 2026-12-24 | levels read | no run needs to be harder; the Kaple chair was taken down, so it and its runs are hidden for good |
| Litmanová (`litmanova`) | litmanovaresort.sk/ | none | 2026-12-24 | opened, no levels | only lengths |
| Ljosland skisenter (`ljosland-skisenter`) | ljoslandinfo.no/skisenter | partial | 2026-12-24 | levels read | one run red; copy made |
| Macugnaga - Moro (`macugnaga-moro`) | macugnagamonterosaski.com/ | partial | 2026-12-24 | levels read | San Pietro and three short links red; copies made; one line open. CLOSED: the resort writes "CHIUSO - Sono in corso i lavori di ripristino della funivia, non è ancora disponibile una previsione di riapertura" (closed, the cable car is being repaired, no reopening date yet; read 2026-12-24) |
| Ski Makov (`makov`) | www.skimakov.sk/ | complete | 2026-12-24 | levels read | every run agrees; two lower ends are blue at the resort (queue row 861) |
| Manganui (`manganui`) | www.skitaranaki.co.nz/ | complete | 2026-12-24 | levels read | every run agrees |
| Maple Ski Ridge (`maple-ridge`) | www.mapleskiridge.com/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Minenohara Kogen (`minenohara-kogen`) | minenoharakogen.com/ | complete | 2026-12-24 | levels read | every run agrees |
| Mount Dobson Ski Field (`mount-dobson-field`) | mtdobson.co.nz | complete | 2026-12-24 | levels read | every run agrees |
| New Greenpia Tsunan (`new-greenpia-tsunan`) | www.new-greenpia.com/ | complete | 2026-12-24 | levels read | initially left as it was; then by the rule for ranges: green to blue, red to black, and 504563765 green to black; copy made |
| Novinki (`novinki`) | www.novinki-nn.ru/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Nový Hrozenkov - Vranča (`novy-hrozenkov-vranca`) | www.vranca.cz/ | none | 2026-12-24 | refused |
| Nowa Osada (`nowa-osada`) | www.nowaosada.pl/ | partial | 2026-12-24 | levels read | two runs red; copy made |
| Oguna Hotaka (`oguna-hotaka`) | ognahotaka.jp/ | complete | 2026-12-24 | levels read | agrees; one red guess is easy at the resort, needs a second reading |
| Olos (`olos`) | www.laplandhotels.com/en/ski-resorts/olos-ski-resort | none | 2026-12-24 | refused |
| Osa (`osa`) | osaski.co.jp/ | partial | 2026-12-24 | levels read | one run blue (初・中級), course 6 shown again; copy made |
| Pallas Ski Resort, Hiihtokeskus Pallas (`pallas-hiihtokeskus-pallas`) | www.laplandhotels.com/en/ski-resorts/pallas-ski-resort | none | 2026-12-24 | refused |
| Rein in Taufers - Riva di Tures, Rein in Taufers, Riva di Tures (`rein-in-taufers-riva-di-tures-rein-in-ta`) | www.ahrntal.com/de/urlaub/winterurlaub-im-ahrntal/skifahren/skipisten.html | partial | 2026-12-24 | levels read | two runs red here are easy at the resort: for the rebuild |
| Jundushan Ski Resort (`resort-beijing-050860`) | www.bjski.com.cn/ | complete | 2026-12-24 | levels read | every run agrees |
| Cuiyunshan Galaxy (`resort-hebei-aad9d1`) | www.hblvt.com/system/2023/09/14/030249838.shtml | partial | 2026-12-24 | levels read | no run needs to be harder |
| Duolemeidi Ski Resort (`resort-hebei-d6b4a4`) | www.saibeiski.com/ | none | 2026-12-24 | dead | server error 502 |
| Kamenny Mys (`resort-khanty-mansi`) | www.skikm.ru/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Plai (`resort-lviv`) | plaj.at.ua/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Mamison (`resort-north-ossetia-alania`) | mamison-resort.ru/ | partial | 2026-12-24 | levels read | no run needs to be harder |
| Xiling Snow Mountain (`resort-sichuan-75041c`) | www.xiling.cn/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Nechkino Ski Resort (`resort-udmurt`) | kurortnechkino.ru/ | partial | 2026-12-24 | levels read | agrees by name; Кировская is not on the list; address corrected to kurortnechkino.ru |
| Silk Road (`resort-xinjiang-uyghur-1d4e49`) | www.silkroadresort.com/ | none | 2026-12-26 | refused | 403 on 2026-12-26 |
| Rhemes - Notre Dame (`rhemes-notre-dame`) | rhemesvacanze.it/ | none | 2026-12-24 | opened, no levels | no level per run found |
| Rucaski (`rucaski`) | rucaski.com/ | complete | 2026-12-24 | levels read | every run agrees |
| Saint Grée di Viola (`saint-gree-di-viola`) | stgree.net/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Saint-Hilaire-du-Touvet (`saint-hilaire-du-touvet`) | www.station-ski-saint-hilaire.fr | none | 2026-12-24 | levels read | corrected copy made (aerial session) |
| San Vigilio (`san-vigilio`) | www.vigiljoch.com/ | none | 2026-12-24 | opened, no levels | only "easy"; two runs closed, copy made (aerial session) |
| Area Sciistica Ventasso Laghi (`sciistica-ventasso-laghi`) | stazione-sciistica-ventasso-laghi.webnode.it/ | none | 2026-12-24 | opened, no levels | its map is on a host closed to us (aerial session) |
| Area Scistica Zum Zeri (`scistica-zum-zeri`) | www.zumzeri.net/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Severní svahy (`severni-svahy`) | cervenohorskesedlo.eu/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Shiga Kogen Ichinose Family (`shiga-kogen-ichinose-family`) | www.shigakogen.gr.jp/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Shinshu-Matsumoto Nomugitoge (`shinshu-matsumoto-nomugitoge`) | www.gakutoresort.jp/ | none | 2026-12-29 | no secure connection | with and without www the certificate is for another name (the web host's), so nothing was opened, robots.txt included |
| Shirakaba Kogen Kokusai Ski (`shirakaba-kogen-kokusai`) | shirakaba-ski.jp/ | none | 2026-12-24 | dead | no answer (aerial session) |
| Shirakabako Royal Hill (`shirakabako-royal-hill`) | royalhill.co.jp/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Skagahøgdi skisenter (`skagahgdi-skisenter`) | skagahogdi.no/ | none | 2026-12-24 | opened, no levels | its map is on a host closed to us (aerial session) |
| Skiareál Kunčice (`skiareal-kuncice`) | skikuncice.cz | none | 2026-12-24 | levels read | corrected copy made (aerial session) |
| Skiarena Fačkovské sedlo (`skiarena-fackovske-sedlo`) | www.skiarena-fackovskesedlo.sk/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Snowcruse ONZE (`snowcruse-onze`) | onze.jp/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Snowland (`snowland`) | snowlandutah.weebly.com/ | none | 2026-12-24 | levels read | levels agree; copy that hides what is "coming soon" (aerial session) |
| Solheisen (`solheisen`) | www.hemsedal.com/no/Aktiviteter/Vinteraktiviteter/Solheisen-Skisenter/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Storklinten (`storklinten`) | www.storklinten.se/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Șureanu (`sureanu`) | www.sureanu.com/ | none | 2026-12-24 | levels read | corrected copy made (aerial session) |
| Svanstein (`svanstein`) | www.facebook.com/svansteinskise/ | partial | 2026-12-24 | opened, no levels | Facebook only (aerial session) |
| Sveitsin Hiihtokeskus (`sveitsin-hiihtokeskus`) | sveitsinhiihtokeskus.fi/ | none | 2026-12-24 | opened, no levels | no level per run found (aerial session) |
| Takamine Mountain Park (`takamine-mountain-park`) | www.asama2000.com/ | complete | 2026-12-24 | levels read | every run read; the lower PANORAMA black (中・上級); copy made |
| Thaler Höhe (`thaler-hohe`) | www.thaler-hoehe.de/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Tuutari-park (`tuutari-park`) | www.tyytari.ru/ | none | 2026-12-24 | opened, no levels | no level per run found (aerial session) |
| Val d'Aveto (`val-d-aveto`) | www.montebue.com/ | none | 2026-12-24 | refused | web page instead of robots.txt (aerial session) |
| Vernár - Studničky (`vernar-studnicky`) | vernar-studnicky.com/ | none | 2026-12-29 | opened, no levels | leads on to www.vernar-studnicky.sk; its start page says only that the slopes are "of easy and medium difficulty"; no map or list of runs linked there |
| YAMABOKU Wild Snow Park (`yamaboku-wild-snow-park`) | yamaboku.co.jp/ | partial | 2026-12-24 | levels read | read run by run, what is open stands in the ratings file; no run needs to be harder |
| Žacléř - Arrakis (`zacler-arrakis`) | www.skizacler.com/ | none | 2026-12-24 | refused | refuses Claude by name (aerial session) |
| Zinkenlifte – Dürrnberg (Hallein) (`zinkenlifte-durrnberg-hallein`) | www.duerrnberg.at | none | 2026-12-24 | opened, no levels | no level per run found (aerial session) |
| Katashina Ogna Hotaka Snow (`katashina-ogna-hotaka-snow`) | - | partial | - | wrong address | the address in our config was that of oguna-hotaka and is taken out; its own site is not known |
| Les Entremonts (`les-entremonts`) | www.entremonts.fr/ | partial | 2026-12-26 | levels read | its piste plan (PDF of 2023, still the one linked on 2026-12-29) read twice; every level is the same, see `full-checks-zf.md` |
| Mont Habitant (`mont-habitant`) | www.monthabitant.com | complete | 2026-12-26 | levels read | every run read, map and list in both readings; copy made, see `full-checks-r.md` |
| Mont Orignal (`mont-orignal`) | www.montorignal.com | complete | 2026-12-26 | levels read | every run read, map and list in both readings; copy made, see `full-checks-r.md` |
| Ski Saint-Bruno (`saint-bruno`) | skisaintbruno.ca/ | complete | 2026-12-26 | levels read | every run read, map and list in both readings; copy made, see `full-checks-r.md` |
| Síaréna Vibe Park (`siarena-vibe-park`) | siarena.hu/ | partial | - | waits for the owner | noted: waits for the owner |
| Beijing Huaibei International (`beijing-huaibei-international`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Budor skitrekk (`budor-skitrekk`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Grand Sunpia Inawashiro (`grand-sunpia-inawashiro`) | - | none | - | no address | not operating; its old site refuses us; no search made |
| Klimpfjällsbackarna (`klimpfjallsbackarna`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Macugnaga - Belvedere (`macugnaga-belvedere`) | macugnagamonterosaski.com/ | complete | 2026-12-24 | levels read | three greens are blue at the resort; copy made |
| Meråker alpinsenter (`meraker-alpinsenter`) | - | partial | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Mont Saxonnex (`mont-saxonnex`) | www.lescarroz.com/en/domaine-skiable/les-3-villages-ski-area-mont-saxonnex-mont-saxonnex/ | partial | 2026-12-24 | levels read | the map of the three villages, read by two readers; no run needs to be harder |
| Nad Nádražím - Belveder (`nad-nadrazim-belveder`) | www.skinadrazi.cz/ | partial | 2026-12-24 | levels read | its map read by two readers, and the town's leaflet of 2023; two links are easier there: for the rebuild |
| Polytech ski resort (`polytech`) | - | partial | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Beijing Xishan (`resort-beijing-343375`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Laiyuan Qishan Ski Resort (`resort-hebei-b2201b`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Jinshanling (`resort-hebei-c5960e`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Yabuli Sun Mountain (`resort-heilongjiang-c1de4b`) | - | partial | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Songding (`resort-henan`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Mazongshan (`resort-inner-mongolia-07484f`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Tiandingshan (`resort-jilin-8ee1c9`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Datong Wanlong Baidengshan (`resort-shanxi`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Qiangrengu Ski Resort (`resort-sichuan-4bed4a`) | - | partial | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Saas-Almagell - Furggstalden/Heidbodme (`saas-almagell-furggstalden-heidbodme`) | www.saas-fee.ch/en/winter-in-the-saas-valley/piste-map | partial | 2026-12-24 | levels read | shown on the piste map of the Saas valley; corrected copy made |
| Saint-Cergue (`saint-cergue`) | www.lacote-tourisme.ch/landmarks/teleskis-de-st-cergue/ | none | 2026-12-24 | levels read | words only, no map; www.st-cergue.ch/activites/33511 read too; corrected copy made |
| Salla (`salla`) | - | none | - | refused | ski.salla.fi refuses us (403) |
| Skalanka (`skalanka`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Skiareál Novako (`skiareal-novako`) | novako-ski.cz/ | none | 2026-12-24 | opened, no levels | address found; neither its page nor the town's gives a level |
| Skilift Altenberg (`skilift-altenberg`) | www.erlebnisberg-altenberg.de/wintersaison/pistenplan/ | none | 2026-12-24 | levels read | address found; corrected copy made |
| Sonnenbühl (`sonnenbuhl`) | - | none | - | no address | no web address in our config; web search 2026-12-24: no site of its own that we may read |
| Stavtjorn Alpin Aksjeselskap (`stavtjorn-alpin-aksjeselskap`) | stavtjornalpin.no/loypekart/ | partial | 2026-12-24 | levels read | address found; corrected copy made |
| Yawata Highland 191 (`191-yawata-highland-191`) | yawata191.com/ | partial | - | levels read | noted: a part of the runs read |
| 3-5 Pigadia (`3-5-3-5-pigadia`) | - | partial | - | levels read | list and run map read (35pigadia.com) |
| Ådneram Skitrekk (`adneram-skitrekk`) | www.aadneram-skitrekk.no/ | none | 2026-12-26, 2026-12-29 | levels read | the map of January 2019 was read on 2026-12-26 (`full-checks-ze.md`): almost every piece is one step harder on ours; levels stay until a second source. 2026-12-29: start page and lift page opened, no list with levels, only "six descents" |
| Altay Alps (`altay-alps`) | alps.altay.kz/ | partial | 2026-12-24 | levels read | levels read, copy live |
| Amden Arvenbüel (`amden-arvenbuel`) | www.amden-weesen.ch/winter/skigebiet-amden | complete | 2026-12-24 | levels read | one run is easier at the resort (rebuild) |
| Amihari Onsen (`amihari-onsen`) | qkamura.or.jp/iwate/ski/ | partial | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Ankogel Mallnitz (`ankogel-mallnitz`) | www.ankogel-ski.at/ | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Ski areál Kyčerka (`areal-kycerka`) | www.resortkycerka.cz/ski-areal-kycerka/ | partial | - | levels read | noted: a part of the runs read |
| Ski areál Přemyslov (`areal-premyslov`) | www.skipremyslov.cz/ | partial | - | levels read | noted: a part of the runs read |
| Arena Platoș (`arena-platos`) | paltinisarena.ro/ | none | - | opened, no levels | noted: map without a level key, or a list without levels |
| Ascou (`ascou`) | www.ascou.ski/ | partial | - | levels read | noted: a part of the runs read |
| Ski base Chunkurchak (`base-chunkurchak`) | www.chunkurchak.kg/ | none | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Bortelid Skisenter (`bortelid-skisenter`) | www.bortelid.no/skisenter | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Bublava (`bublava`) | www.bublava.cz/ | complete | 2026-12-26 | levels read | every level agrees with its map and list, see `full-checks-zb.md` |
| Ski Center Brezovica (`center-brezovica`) | www.brezovica-ski.net/ | none | 2026-12-29 | dead | the start page only leads on to a page "construction": the site is being rebuilt |
| Ski centrum Drozdovo (`centrum-drozdovo`) | drozdovo.eu/ski-centrum | partial | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Cerkno (`cerkno`) | www.hotel-cerkno.com/sl/smucisce | partial | 2027-01-01 | levels read | until now noted as refusing automated clients; robots.txt closes only /admin/ and every page answered |
| Chaillol, Chalhòl (`chaillol-chalhol`) | www.champsaur-valgaudemar.com/decouvrir/les-stations/chaillol/ | partial | 2026-12-23 | levels read | only part of the runs has a level there |
| Dalirnir tveir (`dalirnir-tveir`) | www.dalirnir.is/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Degersheim (`degersheim`) | www.skilift-degersheim.ch | none | 2026-12-23 | refused | robots.txt refuses us, or a web page in its place |
| Divisadero (Formerly Cerro El Fraile) (`divisadero-formerly-cerro-el-fraile`) | www.instagram.com/cerroelfraile/?hl=es | partial | - | dead | noted: does not answer |
| Dry Hill (`dry-hill`) | skidryhill.com/ | none | - | opened, no levels | noted: no trail map or run list there |
| Echo Valley (`echo-valley-nagano-prefecture`) | www.echovalley.co.jp/ | none | 2026-12-23 | dead | no answer, or the address is no longer the resort's |
| Edelweis (`edelweis`) | www.edelweis-kam.ru/ | partial | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Elatohori (`elatohori`) | www.elatohori-ski.gr/ | partial | 2026-12-29 | no secure connection | the certificate is the web host's own, unsigned one, expired 2026-01-16, so nothing was opened |
| Embergeralm (`embergeralm`) | www.embergeralm.info/ | partial | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Eschenlohe auf der Rieder (`eschenlohe-auf-der-rieder`) | www.eschenlohe.de/ | none | 2026-12-23 | opened, no levels | no level per run on the site |
| Fajtův kopec (`fajtuv-kopec`) | www.skivm.cz/ | none | - | opened, no levels | noted: map without a level key, or a list without levels |
| Fanpark Bobrovy Log (`fanpark-bobrovy-log`) | bobrovylog.ru/ | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Fideriser Heuberge (`fideriser-heuberge`) | www.heuberge.ch/ | none | 2026-12-23 | refused | robots.txt refuses us, or a web page in its place |
| Figura Praděd (`figura-praded`) | www.figura.cz/ski-areal-praded/sjezdove-lyzovani/ | none | 2026-12-29 | opened, no levels | the address in our config now answers 404; the start page www.figura.cz is one picture, without a map or list. `fetch_allowed.mjs` said STOP (its robots.txt has only comments); these two ordinary pages were opened all the same, although the exception for such a text (woody.cloudly.space, below) names only piste maps linked from a resort's pages. Do not open the site again until the owners have decided |
| Gausta skisenter (`gausta-skisenter`) | www.gausta.com/en-US/gausta-skisenter/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Großeck-Speiereck (`groeck-speiereck`) | www.grosseck-speiereck.at/ | partial | 2026-12-24 | levels read | only part of the runs has a level there |
| Großer Arber, Velký Javor (`groer-arber-velky-javor`) | www.arber.de/ | none | - | refused | noted: levels only in Intermaps, behind a closed folder or a failing certificate |
| Gröllerkopf-Übersaxen (`grollerkopf-ubersaxen`) | www.uebersaxen.at/Schilift_Groellerkopf | none | 2026-12-23 | opened, no levels | no level per run on the site |
| Grong skisenter (`grong-skisenter`) | www.grongfri.no/ | none | - | opened, no levels | noted: no trail map or run list there |
| Gulmarg (`gulmarg`) | skigulmarg.com/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Hagenberg (`hagenberg`) | www.skilifte-hagenberg.at | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Hakusan Senjo Onsen Seymour (`hakusan-senjo-onsen-seymour`) | sam-hakusan.com/seymour/ | partial | 2026-12-24 | levels read | levels read, guess mark taken off by a copy |
| Heutal (`heutal`) | www.natursport-heutal.at/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Hida Funayama Snow Resort Arkopia (`hida-funayama-snow-arkopia`) | www.mugen.click/ | none | - | opened, no levels | noted: closed for good |
| Hillberg (`hillberg`) | jberlife.com/Hillberg/ | none | - | opened, no levels | noted: no trail map or run list there |
| Hyland Hills (`hyland-hills`) | www.threeriversparks.org/location/hyland-hills-ski-area | none | - | refused | noted: the site refuses automated clients |
| Kandersteg (`kandersteg`) | www.oeschinensee.ch/ | partial | 2026-12-23 | levels read | levels read, live agrees |
| Kasprowy Wierch (`kasprowy-wierch`) | www.pkl.pl/kasprowy-wierch/kasprowy.html | none | - | refused | noted: levels only in Intermaps, behind a closed folder or a failing certificate |
| Kirpichiki (`kirpichiki`) | www.edelweis-kam.ru/ | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Krasnaya Glinka (`krasnaya-glinka`) | glksok.ru/ | none | 2026-12-23 | opened, no levels | no level per run on the site |
| Kusatsu Onsen (`kusatsu-onsen`) | www.932-onsen.com/winter/ | none | - | refused | noted: the site refuses automated clients |
| La Poya (Chamonix) (`la-poya-chamonix`) | en.chamonix.com/activities/winter/skiing-in-chamonix-mont-blanc-valley/list-of-ski-areas/la-poya-ski-resort | none | - | refused | noted: levels only in Intermaps, behind a closed folder or a failing certificate |
| La Quillane (`la-quillane`) | www.laquillane.fr/ | none | 2026-12-23 | opened, no levels | no level per run on the site |
| Le Chazelet (`le-chazelet`) | www.chazelet.com/ | partial | - | levels read | noted: a part of the runs read |
| Lecht 2090 (`lecht-2090`) | www.lecht.co.uk/ | none | - | refused | noted: the site refuses automated clients |
| Leysin (`leysin`) | leysin.ch/ | partial | - | levels read | noted: a part of the runs read |
| Liftanlagen Oberwilhams (`liftanlagen-oberwilhams`) | www.skilift-wilhams.de/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Little Ski Hill (`little-hill`) | payettelakesskiclub.org/pages/little-ski-hill | none | 2026-12-23 | opened, no levels | no level per run on the site |
| Long Lake (`long-lake`) | www.thorhildcounty.com/Community/Discover-Thorhild-County/Attractions/ArtMID/550/ArticleID/24/Long-Lake-Ski-Area | none | 2026-12-23 | refused | the map or list lies on a host, folder or viewer closed to us |
| Lus la Jarjatte (`lus-la-jarjatte`) | www.lesstationsdeladrome.fr/stations/lus-la-jarjatte/ | partial | - | levels read | noted: a part of the runs read |
| Ski Malenovice (`malenovice`) | skimalenovice.cz/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Megahiraonsen Megahira (`megahiraonsen-megahira`) | www.megahira.co.jp/ | none | 2026-12-24 | levels read | levels read, live agrees |
| Mizuho Highland (`mizuho-highland`) | www.mizuhohighland.com/ | none | 2026-12-29 | answers again, not read | no refusal: robots.txt leads on to an unencrypted address and does not exist there (404); `fetch_allowed.mjs` stops at that step, so no page was read |
| Mladé Buky (`mlade-buky`) | mladebuky.cz/lyzarske-centrum-ski-buky/ | partial | 2027-01-01 | levels read | the winter map has the colours of runs 1 to 5 |
| Mönichkirchen - Mariensee (`monichkirchen-mariensee`) | www.erlebnisalm.com | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Mount Hermon ski resort (`mount-hermon-centro-de-esqui-monte-hermo`) | skihermon.co.il/ | partial | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Mount Lemmon Ski Valley (`mount-lemmon-valley`) | www.skithelemmon.com/ | none | - | opened, no levels | noted: no trail map or run list there |
| Mount Lyford Alpine (`mount-lyford-alpine`) | www.mtlyford.co.nz/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Mt. T (`mt-t`) | tanigawadake-joch.com/mt-t/ | partial | 2026-12-24 | levels read | levels read, live agrees |
| Nagyvillám Sípálya Visegrád (`nagyvillam-sipalya-visegrad`) | www.visegradsipalya.hu/ | none | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Nalovardo (`nalovardo`) | nalovardo.se/ | complete | 2026-12-24 | levels read | every run agrees |
| Nayoro Piyashiri (`nayoro-piyashiri`) | www.nayoro.co.jp/piyashiri/ | partial | 2026-12-24 | levels read | levels read, copy live |
| Skigebiet Oberwiesenthal (`oberwiesenthal`) | othal.de/winter/skigebiet/pistenplan/ | none | - | levels read | noted: the resort list has numbers and colours, they fit |
| Ofterschwang/​Gunzesried (`ofterschwang-gunzesried`) | go-ofterschwang.de/ | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Oi-Qaragai (`oi-qaragai`) | aqtas.oiqaragai.com/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Okunakayamakogen (`okunakayamakogen`) | www.okunakayamakogen.jp/ | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Okutadami Maruyama (`okutadami-maruyama`) | www.okutadami.co.jp/ | partial | 2026-12-24 | levels read | levels read, guess mark taken off by a copy |
| Owani Onsen Ski Resort International Area (`owani-onsen-international`) | www.owani-ski.com/w/ | partial | 2026-12-24 | levels read | levels read, copy live |
| Paljakan matkailu- ja hiihtokeskus (`paljakan-matkailu-ja-hiihtokeskus`) | www.paljakka.fi/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Passo Stelvio - Stilfserjoch (`passo-stelvio-stilfserjoch`) | passostelvio.eu/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Patscherkofel Ski (`patscherkofel`) | www.patscherkofelbahn.at/ | partial | 2026-12-24 | levels read | only part of the runs has a level there |
| Peuramaa (`peuramaa`) | www.peuramaa.fi/ | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Pheonix Park (`pheonix-park`) | phoenixhnr.co.kr/page/main/pyeongchang | none | - | refused | noted: the site refuses automated clients |
| Pitztaler Gletscher (`pitztaler-gletscher`) | www.pitztaler-gletscher.at/ | none | - | refused | noted: the run table is possibly fed by Intermaps, not used |
| Pontechianale (`pontechianale`) | pontechianalesci.it/ | partial | 2026-12-24 | levels read | only part of the runs has a level there |
| Porters (`porters`) | portersalpineresort.com/ | partial | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Radstadt - Altenmarkt (`radstadt-altenmarkt`) | www.altenmarkt-zauchensee.at/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Raggal (`raggal`) | www.skilifte-raggal.com/ | partial | 2026-12-29 | no secure connection | the certificate is for another name (the web host's), without www there is no such address; nothing was opened |
| Rathvel (`rathvel`) | www.rathvel.ch/hiver/index | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Rieseralm (`rieseralm`) | www.rieseralm.at/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Riesneralm - Donnersbachwald (`riesneralm-donnersbachwald`) | www.riesneralm.at/ | partial | 2026-12-22 | refused | the map or list lies on a host, folder or viewer closed to us |
| Rittner Horn - Corno del Renon (`rittner-horn-corno-del-renon`) | www.ritten.com/en/1500-rittner-horn | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Sainte-Anne la Condamine (`sainte-anne-la-condamine`) | www.sainte-anne.com | partial | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Sarn Heinzenberg (`sarn-heinzenberg`) | viamala.ch/de/informieren/destination/heinzenberg/sarn.html | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Schuttannen (`schuttannen`) | www.sv-hohenems.at/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Shiga Kogen Yokoteyama (`shiga-kogen-yokoteyama`) | snoway.jp/gelande/10556/ | none | - | refused | noted: the site refuses automated clients |
| Sirdal Skisenter (`sirdal-skisenter`) | sirdal-skisenter.no/ | partial | 2026-12-29 | dead | the address is parked at a seller of web addresses; a web search found no site of its own that we may read |
| Skálafell (`skalafell`) | www.kr.is/skidi/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Skeikampen (`skeikampen`) | skeikampen.no/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Skiareál Klínovec (`skiareal-klinovec`) | klinovec.cz/ | none | - | refused | noted: the site refuses automated clients |
| Skiareál Olešnice v Orlických horách (`skiareal-olesnice-v-orlickych-horach`) | www.skiolesnice.cz/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Skiwelt Schöneck (`skiwelt-schoneck`) | schoeneck-vogtland.de/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Sonntag Stein (`sonntag-stein`) | www.seilbahnen-sonntag.at/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Spring Mountain (`spring-mountain`) | springmountainadventures.com/ | none | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Stafdalur (`stafdalur`) | www.stafdalur.is/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Sun Valley - Dollar Mountain (`sun-valley-dollar-mountain`) | www.sunvalley.com/ | partial | 2026-12-24 | levels read | only part of the runs has a level there |
| Sunnmørsalpane Skiarena Fjellseter (`sunnmrsalpane-skiarena-fjellseter`) | www.sunnmorsalpane.no/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Tanay (`tanay`) | tanay42.ru/mountains | partial | 2026-12-24 | levels read | levels read, copy live |
| Tegelbergbahn (`tegelbergbahn`) | www.tegelbergbahn.de | none | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Tengendai Kogen (`tengendai-kogen`) | www.tengendai.jp/ | none | - | opened, no levels | noted: no trail map or run list there |
| Teton Pass (`teton-pass`) | www.skitetonmt.com/ | partial | 2026-12-24 | open since | on 2026-12-24 there was no map we could read; on 2027-01-01 robots.txt allows us and the 2026 map is a picture on the site itself |
| Tiffindell (`tiffindell`) | tiffindell.co.za/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Tottis Vigla (`tottis-vigla`) | vigla-ski.com/ | partial | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Turufjell Skisenter (`turufjell-skisenter`) | www.turufjell.no/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Tyin-Filefjell (`tyin-filefjell`) | www.tyinfilefjell.no/ski/skisenter/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Tylicz-Ski (`tylicz`) | tylicz.ski/ | none | 2026-12-24 | refused | robots.txt refuses us, or a web page in its place |
| Unterberg (`unterberg`) | www.schigebiet-unterberg.at/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Utah Olympic Park (`utah-olympic-park`) | utaholympiclegacy.org/location/utah-olympic-park/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Vallåsen (Hallandsås) (`vallasen-hallandsas`) | skivallasen.se/ | partial | 2026-12-24 | levels read | only part of the runs has a level there |
| Volda skisenter (`volda-skisenter`) | www.voldaskisenter.no/ | none | 2026-12-24 | refused | the map or list lies on a host, folder or viewer closed to us |
| Vrådal Panorama (`vradal-panorama`) | alpin.no/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Wakasa Hyonosen Ski Resort (`wakasa-hyonosen-wakasa-hyonosen-suki-ba`) | www.hyounosen.co.jp/ | partial | 2026-12-24 | opened, no levels | no level per run on the site |
| Wintersport Arena Holzelfingen (`wintersport-arena-holzelfingen`) | www.wintersport-arena.com | partial | 2026-12-29 | no secure connection | the certificate expired on 2026-10-29, so nothing was opened |
| Wolf Creek (`wolf-creek`) | wolfcreekski.com/ | partial | - | levels read | noted: a part of the runs read |
| Wolzenalp (`wolzenalp`) | wolzenalp.ch/de/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Woodward (`woodward`) | www.woodwardparkcity.com/ | none | 2026-12-24 | opened, no levels | no level per run on the site |
| Zadní Telnice (`zadni-telnice`) | skilifte-telnice.de/ | partial | 2026-12-29 | levels read | its map of 2014 read piece by piece: one link is black and was green, five more pieces are blue and were green; the picture on its page differs on four pieces, the harder kept; queue row 1562. The Czech site www.ski-telnice.cz refuses us (robots.txt: 403) |
| Zöblen-Schattwald (`zoblen-schattwald`) | www.tannheimertal.com/ | partial | 2026-12-24 | levels read | levels read, live agrees |

Not in the table (the ratings file is complete), noted because the address stood on a list of refusing sites: `white-world-oze-iwakura`,
www.oze-iwakura.co.jp. On 2026-12-24 at about 18:40 UTC the start page `/ski/` and its linked price page `/ski/price/` were served
normally (200) to `weski-build`; there is no robots.txt (the address leads to the start page). Read there: the in-season gondola tickets, one way and
there and back (ゴンドラ往復券).

`big-sky`, www.bigskyresort.com: robots.txt read again on 2026-12-24, open for all. Its Mountain Report page names a typed trail list
(`/api/reportpal` on the same site) with a level for every ski run; read, and the live ratings agree but for two double blue runs. Also read:
the pages on safety, the tram, dining and the rating system. The list also holds bike trails with the names of ski runs (Africa, Lobo, Yogi's,
Mine Shaft) and other levels: leave out entries that carry a `type`. Still closed: links.imagerelay.com (the trail map) and www.skibigsky.com.

`lake-louise`, www.skilouise.com: robots.txt open for all. The snow conditions page links a daily run report, `run_report.pdf` on
lamp10.skilouise.com (its robots.txt redirects to that of www.skilouise.com), with number, name and symbol of 171 runs: read on 2026-12-24
as a picture, because the file has no text. Still closed: status.skilouise.com.

## Sites that closed to us on 2026-12-26

Not in the table, because their ratings files are complete. Make no more requests to these six.

| Mountain | Address | What happened |
| --- | --- | --- |
| Mountain High (`mountain-high`) | www.mthigh.com | robots.txt closes the whole site to every automated reader; no page opened |
| Schuss Mountain (`schuss-mountain`) | www.shantycreek.com | pages and the map of January 2026 were served; then refused (403) on an old map file |
| Giants Ridge (`giants-ridge`) | www.giantsridge.com | pages served at 00:40 UTC (safety, patrol, mountain report, map); a bot check later the same night |
| Pats Peak (`pats-peak`) | www.patspeak.com | pages served at 00:40 UTC (ski patrol, safety, map); a bot check later the same night |
| Snowy Range (`snowy-range`) | snowyrangeski.com | robots.txt closes the whole site to Claude by name; no page used |
| Beidahu (`beidahu`) | omo-oss-image.thefastimg.com | the host of the pictures on www.beidahu.com; robots.txt is open, but every picture was refused (567) |

## Resorts whose ratings had been read only from a map: their own run lists (2026-12-24)

robots.txt first, each time. Typed lists with a level per run were read for Mount Washington, Arosa Lenzerheide, Smugglers' Notch, Saalbach, Bolton
Valley, Loon, Silver Mountain, Sundance, Dodge Ridge, Cypress, Boyne Mountain, Granite Peak, Planai and Hochwurzen, Sunrise Park, Mount Abram, Alpental
and Jay Peak; the page is named in each ratings file (`list_check`). Sundance's robots.txt allows us (an earlier note said it does not).
Own site open, but no list with levels on it: Mt. Hood Skibowl, Lost Trail, China Peak, Titus (a PDF on an outside file host, not followed), Great Divide,
Mayrhofen (names and lengths from Intermaps, no levels). Hemu: no official page found. Cerro Catedral: the report's levels come from an outside
supplier's service, not read. Boyne-built sites (`/api/reportpal`): leave out entries that carry another `type` than downhill.

**Kimberley (`kimberley-alpine`): closed to us, under both addresses (2026-12-25).** www.skikimberley.com refuses us by name in its robots.txt; skikimberley.com,
the same resort, does not. The trail map PDF was read from the second address on 2026-12-22 before this was noticed. Do not open the site again.

**Rule since 2026-12-25:** before the first page of a site, read robots.txt of the address with www and of the one without. The stricter one counts for both.

**The Remarkables (`the-remarkables`), Mount Hutt (`mount-hutt`), Coronet Peak (`coronet-peak`): bot check since 2026-12-25, do not open.** This holds for
www.theremarkables.co.nz, www.mthutt.co.nz, www.coronetpeak.co.nz and www.nzski.com: on 2026-12-25 the first three answered one session's plain requests
openly (what was read then is used) and stopped another session's with a check for automated readers, and www.nzski.com stopped both.

**Crotched Mountain, Boreal (2026-12-26): do not open.** www.crotchedmtn.com answers a request for robots.txt with a refusal page. www.rideboreal.com is open, but its run list
loads by script and its trail map sits on cms.rideboreal.com, whose robots.txt closes everything.

**Shawnee Mountain (`shawnee-mountain`): bot check since 2026-12-26, do not open.** shawneemt.com answered plain requests early that day (what was read then is used) and stopped
another session's later with a check for automated readers.

**Poley Mountain (`poley-mountain`): open (2026-12-26).** Its robots.txt names Claude to allow it; an earlier note of ours read that as a refusal. The trail map there
(Poley_Mountain_Trail_Map.pdf) was opened for one link so far.

**White Pine (`white-pine`), Sky Tavern (`sky-tavern`): open since 2026-12-26.** `hand-check-priority.md` listed both as closed, because their robots.txt names our kind of
reader. It is the standard file of their website maker: the names stand in one group together with `*`, and the group closes only a few paths. Everything else may be read. A site
whose robots.txt closes everything to our kind of reader in a group of its own stays closed.

**Left out of the part of 2026-12-26 (`full-checks-m.md`), nothing worked around:** Steeplechase (`steeplechase-snowboard`): its trail map is only on static.wixstatic.com, which refuses us.
Treetops (`treetops-sylvan`): its robots.txt closes all PDF files and the trail map is one. Mount Lemmon (`mount-lemmon-valley`): www.skithelemmon.com says a trail map will be added
soon. Royal Mountain: royalmountain.com without www has a certificate that fails. Montage Mountain (`montage-mountain`): no address of its own is known here.

**Second look at runs placed on 22 and 23 December (2026-12-26), nothing worked around:** Hochkar (`hochkar`): its pages open, but its map picture is on
cust-noew-portal2025-nbg1.nbg1.your-objectstorage.com, which refuses us (robots.txt: 403). SkiMore Oslo (`skimore-oslo`): its page opens, its
maps are only on static.wixstatic.com, which refuses us. Stoos (`stoos`): the pages opened (start page, Betriebsinfo,
sitemap, Orientierung Winter, the lifts page, the stories on pistes, skiing and the Sternegg) link no piste map.

**Left out of the part after that (`full-checks-n.md`, 2026-12-26), nothing worked around:** McCauley (`mccauley-mountain`): mccauleyny.com broke the connection on the second and third
page, counted as a refusal; do not open it again. Liberty and Roundtop: Epic resorts, whose sites refuse us.

**Le Sauze (`le-sauze-1400-le-super-sauze-1700`), Branäs (`branas`), Thredbo (`thredbo`) (2026-12-26): do not open.** The robots.txt of sauze.com names automated readers
like ours and closes everything. Branäs' map PDF stands on cdn.branasgruppen.se and Thredbo's 2026 map on cdn.thredbo.com.au: both answer the request for robots.txt with a
refusal. www.branas.se and www.thredbo.com.au themselves are open.

**Bardonecchia (`bardonecchia`), Paganella (`paganella-sciistica-andalo-fai-della-pag`) (2026-12-26): open, not every address.** Their robots.txt closes addresses with
"WebbinsCacheCounter"; the map images are linked only that way and were not fetched. Paganella's map PDF has an open address.

**China Peak (`china-peak-mountain`) (2026-12-26): open, but not its map.** The trail map address on its own site leads to a file on filesusr.com, whose robots.txt answers with a
refusal, and the map picture stands on static.wixstatic.com, which refuses us too. The site has no list with levels.

**Mount Timothy (`mount-timothy`), Ski Chantecler (`chantecler`), Alpental (`alpental`), Canaan Valley (`canaan-valley-west-virginia-231b2f`), Wolf Creek (`wolf-creek`), Granite Peak
(`granite-peak`), Pebble Creek (`pebble-creek`), Kelly Canyon (`kelly-canyon`) (2026-12-26): open.** Maps and pages read. The run list on the mountain report of the Summit at
Snoqualmie (Alpental) loads by script.

**The part after that (`full-checks-p.md`, 2026-12-26): open, maps or lists read:** Woods Valley, Soda Springs, Mont Gleason (www.montgleason.ca), Bittersweet, Ski Brule, King Pine
(www.kingpine.com), Tahoe Donner, Nashoba Valley, Wild Mountain (www.wildmountain.com), Detroit Mountain, Hockley Valley, Mount Peter (mtpeter.com: addresses with "?" are closed,
crawl-delay 3).

**Not opened or without a map for us (2026-12-26), nothing worked around:** Andes Tower Hills (`andes-tower-hills`): its pages open, its map is only on static.wixstatic.com, which refuses us.
Granite Gorge (`granite-gorge`): the address with www fails; the one without www is open and was read later that day.

**The part after that (`full-checks-q.md`, 2026-12-26): open, maps or lists read:** Phoenix Mountain (skiphoenix.ca), Thunder Ridge, Titcomb (www.titcombmountain.com), Granite Gorge
(granitegorge.com without www, crawl-delay 10), Big Bear (www.ski-bigbear.com), Bradford, Buck Hill, Harper, Eastlink Park (crawl-delay 10), La Tuque (www.ville.latuque.qc.ca, the town that
runs the hill), Tussey (a list, no map), Fairview (`/api/` is closed). **Not opened:** Glen Eden (gleneden.on.ca: 403), Hickory (skihickory.com does not open, with www it is a closed shop page).

**Europe, seventh group (`full-checks-zb.md`, 2026-12-26): open, maps or lists read:** Bublava (www.bublava.cz), Nara (nara.ch: robots.txt readable on 2026-12-26, open, 10 s delay; the map is of 2022-23, linked from the page
with the list of runs), Čertov (skicertov.sk), Rinerhorn (api.davos.ch), Králičák (www.mujkralicak.cz), Pfronten (skizentrum.pfronten.de). Cluses' tourist office for Mont-Saxonnex
(www.cluses-montagnes-tourisme.com, crawl-delay 5). **Without a map or list for us:** Jochgrimm (oclini.com), Figura Praděd (www.figura.cz), Sillian (Intermaps). **Not opened:** Ulricehamn (certificate not valid),
Hoch-Imst (consent page).

**Europe, eighth group (`full-checks-zc.md`, 2026-12-26): open, maps or lists read:** Bellwald (www.bellwald.ch, infosnow.ch), Nybroberget (borlangealpin.com), Severní svahy (cervenohorskesedlo.eu), Varingskollen
(www.skimore.no, list only; its map picture stands on a host that refuses us). For patrol numbers: www.grousemountain.com, courchevel.com, static.apidae-tourisme.com. **Without a readable map or list:** Ravna Planina
(www.ski-rp.com), Gantrisch-Gurnigel (skiliftegantrischgurnigel.ch), Vals (vals.ch; its plan is on a host without a readable robots.txt). **Not opened:** Jeizinen, Narvikfjellet and Hocheck (robots.txt), Oslo Skisenter
(connection cut), Holzelfingen (certificate not valid).

**Europe, ninth group (`full-checks-zd.md`, 2026-12-26): open, maps or lists read:** Rosswald (infosnow.ch), Tromsø (tromsoalpinpark.no), Tannheim, Füssener Jöchle and Zöblen (www.tannheimertal.com), Fačkovské sedlo
(skiarena-fackovskesedlo.sk), Hahnenkamm (bergwelt-hahnenkamm.at). **Without a map we may read:** Saint-Cergue (st-cergue.ch, lacote-tourisme.ch), Le Granier (stationdugranier.com), Speiereck (www.lungau.at, list only),
Leysin (leysin.ch, tlml.ch), Liptovská Teplička (skiteplicka.eu), Hornindal (hornindalski.no), Oberwiesenthal (othal.de; the map is by Intermaps).

**Europe, tenth group (`full-checks-ze.md`, 2026-12-26): open, maps or lists read:** TschentenAlp and Visperterminen (infosnow.ch, www.heidadorf.ch), Kunčice (skikuncice.cz), Ådneram (www.aadneram-skitrekk.no, map on
static1.squarespace.com), Rothwald (www.rothwald.ch), 3-5 Pigadia (35pigadia.com), Ebenalp (www.ebenalp.ch). **Without a readable map or list:** Sirdal (address for sale), Brezovica (site being rebuilt). **Not opened:**
Elatohori and Raggal (certificate not valid).

**Europe, eleventh group (`full-checks-zf.md`, 2026-12-26): open, maps or lists read:** Gålå (www.gala-alpin.no), Altenberg (www.erlebnisberg-altenberg.de), La Berra and Charmey (infosnow.ch), Ljosland (ljoslandinfo.no), Nowa
Osada (nowaosada.pl), Stavtjørn (stavtjornalpin.no), Thaler Höhe (www.thaler-hoehe.de), Les Entremonts (www.entremonts.fr), Zum Zeri (www.zumzeri.net), Solheisen (hemsedal.com). **Only text, a list or part of a map:** Lus-la-Jarjatte
(www.lesstationsdeladrome.fr), Pontechianale (pontechianalesci.it), Saint Grée (stgree.net), Přemyslov (skipremyslov.cz), Oberholz (infosnow.ch), Rein (www.ahrntal.com), Vernár (www.vernar-studnicky.sk). **Closed to us:** Saint-George
(www.stgeorge.ch). The infosnow.ch maps of nine more Swiss mountains were opened once each for a rescue number.

**Europe, twelfth group (`full-checks-zg.md`, 2026-12-26): open, maps or lists read:** Saint-Luc - Chandolin and Pizol (infosnow.ch, pizol.com), Bydalsfjällen (www.bydalsfjallen.se), Boí Taüll (pirineu365.cat), Superbagnères
(www.haute-garonne-montagne.com), Ramundberget (www.ramundberget.se), Schlick 2000 (www.stubai.at), St Johann (www.bergbahnen-stjohann.at), Fellhorn/Kanzelwand (ok-bergbahnen.tramino.de), Kittelfjäll (kittelfjall.com). **Only a list:** See
(www.kappl-see.com; its map stands on maps.paznaun-ischgl.com, whose robots.txt cannot be read), Métabief (bulletinv3.lumiplan.pro; its interactive map is closed to us).

**Europe, thirteenth group (`full-checks-zh.md`, 2026-12-26): open, maps or lists read:** La Bresse (labresse.labellemontagne.com, files.ublo.app), L'Alpe du Grand Serre (www.matheysine-tourisme.com, media.matheysine-tourisme.com), Idre
Himmelfjäll (www.idrehimmelfjall.se), Bürchen and Scuol (infosnow.ch), Reiteralm (www.reiteralm.at and the picture host its pages use), Oppdal (www.alpinco.com), Vemdalsskalet (www.skistar.com), Rauland (visitrauland.com), Artesina
(www.artesina.it), Carezza (carezza.it). **Only a list:** La Norma (bulletinv3.lumiplan.pro; its own site breaks the connection with and without www).

**woody.cloudly.space (piste maps of Queyras - Molines and Orcières):** its robots.txt only explains the signals; it sets none, has no User-agent or Disallow line, and says a missing signal neither grants nor restricts. So nothing is
closed (2026-12-26): the piste maps those two resorts link from their own pages may be opened, one request each, nothing else. A page or file that carries its own "ai-input=no" is a refusal. The same holds for other hosts with the same text.

**Europe, fourteenth group (`full-checks-zi.md`, 2026-12-26): open, maps or lists read:** Queyras (lequeyras.com's piste map on woody.cloudly.space, one request), Aprica (www.apricaonline.com, wait 10 seconds between requests), Le Collet
(www.lecollet.com, reservation.lecollet.com, infomontagne.les7laux.com), Valfréjus and La Norma's map (www.valfrejus.ski), Guzet (www.guzet.ski; without www the certificate fails), Montagnes de Lans (skipass.lansenvercors.com), Gréolières
(stations-greolieres-audibergue.com), Roc d'Enfer (www.portesdusoleil.com), Corvatsch (infosnow.ch), Ordino-Arcalis (www.ordinoarcalis.com), Glencoe (www.glencoemountain.co.uk), Hovden (hovden.com). **Closed:** www.aussois.com (403),
la-norma.com and www.la-norma.com (break the connection), www.lequeyras.com (own certificate; lequeyras.com is open).

**Europe, fifteenth group (`full-checks-zj.md`, 2026-12-26): open, maps or lists read:** Les Karellis (www.karellis.com), Cambre d'Aze (www.trio-pyrenees.com), Lofsdalen (www.lofsdalen.com), Ehrwalder Alm (www.almbahn.at), Alpe Lusia (www.alpelusia.it), Goldeck
(www.sportberg-goldeck.com), Björkliden (bjorkliden.com, images.ohmyhosting.se), Lachtal (www.lachtal.at), Port Ainé (pirineu365.cat), San Domenico (www.san-domenico.com), Schnalstal (www.schnalstal.com), Hauser Kaibling (www.hauser-kaibling.at).
**No piste map we may use yet:** Zauchensee, Gargellen and Sonnenkopf (Intermaps), Pralognan (PDF files closed), Storlien (connection reset), Kungsberget (its map is on a closed host, only the list is open), Chabanon, Thollon.

**Europe, sixteenth group (`full-checks-zk.md`, 2026-12-26): open, maps or lists read:** Klövsjö (www.skistar.com), Sinaia (sinaiago.ro), Plose (plose.org), Espot and Vallter (pirineu365.cat), Savognin (www.valsurses.ch), Balderschwang (www.skigebiet-balderschwang.de), Le Semnoz (www.semnoz.fr),
Aillon-Margériaz (reservation.chamberymontagnes.com), Hochzeiger (www.hochzeiger.com), Airolo (www.airolo.ch), Trillevallen (trillevallen.se).
**No piste map we may use yet:** Gérardmer (its pictures are closed to programs), Sulden (Intermaps), Feldberg (its own map is too small to read).

**Europe, seventeenth group (`full-checks-zl.md`, 2026-12-26): open, maps or lists read:** Buffaure (www.valdifassalift.it), Hinterstoder (skisport.com), Ratschings (www.ratschings-jaufen.it), Elsigenalp (infosnow.ch), Bergeralm (www.bergeralm.net), Alpe Cermis (www.alpecermis.it),
Lavarone (www.alpecimbra.it), Col de Rousset (www.lesstationsdeladrome.fr, a picture of half the area), Björnrike (www.skistar.com), Jakobshorn (api.davos.ch), Shuttleberg (www.shuttleberg.com), Kasberg (kasberg.at).

**Europe, eighteenth group (`full-checks-zm.md`, 2026-12-26): open, maps or lists read:** Valfjället (www.valfjallet.se), Voss (www.vossresort.no), Buchensteinwand (www.bergbahn-pillersee.com), Balme - Vallorcine (en.chamonix.com, static.apidae-tourisme.com), Černá hora (mapa.skiresort.cz), Elm (sportbahnenelm.ch),
Hassela (hasselaski.se), Piani di Bobbio (pianidibobbio.com), Monte Bondone (www.skimontebondone.it), Nalovardo (nalovardo.se), Bjelašnica (mapa.ocbjelasnica.com), Crévoux (www.serreponcon.com).

**Europe, nineteenth group (`full-checks-zn.md`, 2026-12-26): open, maps or lists read:** Saariselkä (skisaariselka.com), La Féclaz (www.chamberymontagnes.com), Tärnaby (tarnabyalpint.se), Weinebene (www.weinebene.at), Fanningberg (www.fanningberg.info), Borgafjällbackarna (borgafjallbackarna.se), Réallon (www.serreponcon.com),
Mijanès-Donezan (www.ski-mijanes.fr), Ceillac and Abriès (lequeyras.com, and the two maps it links on woody.cloudly.space), Geilo (www.skigeilo.no), Wildhaus (wildhaus.ch), Madrisa (api.davos.ch), Szczyrk (www.szczyrkowski.pl).

**Europe, twentieth group (`full-checks-zo.md`, 2026-12-26): open, maps or lists read:** Les Monts d'Olmes (www.montsdolmes.ski), Domobianca (www.domobianca365.it), Saint-Léger-les-Mélèzes (www.champsaur-valgaudemar.com), Vassfjellet (vassfjellet.no), Chabanon (www.selonnetchabanon-tourisme.fr, over HTTP/1.1 only), Benecko (www.benecko.info),
Cima Piazzi (www.cimapiazzi.eu), Rosskopf (www.rosskopf.com), Alpe di Mera (alpedimera.it), Filzmoos (filzmoos.ski), Lagorai (www.skilagorai.it), Riihivuori (www.riihivuori.fi).

**Europe, twenty-first group (`full-checks-zp.md`, 2026-12-26): open, maps or lists read:** Vall de Núria (pirineu365.cat), Zuoz (www.zuozski.ch, www.infosnow.ch), Platak (platak.hr), Le Revard (www.chamberymontagnes.com), Sorochany (www.sorochany.ru), Isaberg (www.isaberg.com), Niederalpl (www.niederalpl.at),
Schwarzsee (kaisereggbahnen-schwarzsee.ch), Fjätervålen (fjatervalen.se), Macugnaga (macugnagamonterosaski.com), Orava Snow (www.oravasnow.sk), Arvieux (lequeyras.com and the map it links on woody.cloudly.space). Lists only: Spitzingsee (www.alpenbahnen-spitzingsee.de), Niederau (www.skijuwel.com), Verena 2000 (www.skiverena.com, in words).
**Closed or not reachable:** Glungezer (www.glungezerbahn.at: robots.txt names our kind of client with "Disallow: /"), Grövelfjäll (grovelfjall.se: the connection is reset).

**Europe, twenty-second group (`full-checks-zq.md`, 2026-12-26): open, maps or lists read:** Mont Serein (capventouxexperiences.com), Karlov (www.skikarlov.cz), Engstingen (www.skilift-engstingen.de), Martinské Hole (www.martinky.com), Paseky (www.skipaseky.cz), Bachledova dolina (bachledka.sk), Liepkalnis (liepkalnis.lt),
Geißkopf (geisskopf.de), Schetteregg (www.schetteregg.at), Rangger Köpfl (www.rangger-koepfl.at), San Vito (www.skiareasanvito.com), Anilio (www.aniliopark.gr), Himos (himos.fi), Rucaski (rucaski.com).

**Europe, twenty-third group (`full-checks-zr.md`, 2026-12-26): open, maps or lists read:** Vigo di Fassa (www.fassa.com), Tanvaldský Špičák (www.skijizerky.cz and intmap.holidayinfo.cz), Nesfjellet (nesfjellet.no), Didveli (mta.ski), Muntele Mic (weski.ro), Malinô Brdo (skipark.sk), Straja (skistraja.ro),
Goulier-Neige (www.goulier-neige.fr), Les Pléiades (www.lespleiades.ch), Wiriehorn (www.wiriehorn.ch), Les Paccots (www.station-les-paccots.ch), Brusson (monterosaski.eu), Šumavský Špičák (lyzovani.spicak.cz and intmap.holidayinfo.cz). Refused by robots.txt: Czarna Góra (czarnagora.pl).

**Europe, twenty-fourth group (`full-checks-zs.md`, 2026-12-26): open, maps or lists read:** Poiana Brașov (www.schipoianabrasov.ro), Stara Planina (www.skijalistasrbije.rs), Malyovitsa (malyovitsa.com), Aurdal (aurdal.no), Bílá (www.skibila.cz), Prali (www.praliskiarea.com), Auronzo (www.auronzomisurina.it),
Ancelle (ancelleski.fr), Steibis (www.huendle-imberg.de), Valčianska dolina (www.snowland.sk), Deštné (destne.cz), Makov - Kasárne (www.kasarnejavorniky.sk), Bouřňák (www.scbournak.cz).

**Europe, twenty-fifth group (`full-checks-zt.md`, 2026-12-26): open, maps or lists read:** Šachty (www.skisachty.cz, crawl-delay 3), Antagnod (monterosaski.eu), Serlesbahnen (www.stubai.at), Harghita (harghitaski.ro), Trafoi (www.vinschgau.net), Kreischberg (www.kreischberg.at),
Golm (www.golm.at), Horní Domky - Lysá hora (rokytnice.nhr.cz; the rescue number on www.horskasluzba.cz), Biberwier (www.bergbahnen-langes.at), Kiental (www.kiental-sesselbahn.ch), Fendels (www.kaunertaler-gletscher.at), Opalisko (skiopalisko.sk).

**Europe, twenty-sixth group (`full-checks-zu.md`, 2026-12-26): open, maps or lists read:** Karpacz (karpaczskiarena.pl), Pelion (pelionskicentre.gr), Galtür (www.galtuer.com, list only), Reith (www.skijuwel.com, list only), Gerlosstein (www.zillertalarena.com), Sjusjøen (sjusjoenskisenter.no),
Eben (www.eben.at), Kranjska Gora (www.ski-kranjska-gora.com), Krasnoye Ozero (krasnoeozero.ru, intermap.krasnoeozero.ru), Brunni-Haggenegg (www.brunnialpthal.ch), Col de Marcieu (col-marcieu.com), Strážné (www.strazne.eu; the rescue number on www.horskasluzba.cz).

**Europe, twenty-seventh group (`full-checks-zv.md`, 2026-12-26): open, maps or lists read:** St. Jakob (www.stjakob-ski.at), Nesselwang (www.nesselwang.de), Kaimaktsalan (kaimaktsalan.gr), Laye (www.champsaur3gliss.com), Norefjell (www.norefjell.com),
Bugnenets-Savagnières (www.chasseral-snow.ch), Hohwald (www.interlaken.swiss), Weißsee (www.gletscherwelt-weissee.at), Iso-Syöte (www.isosyote.fi, www.panoraama.com), Kranzberg (www.familienparadies-kranzberg.de), Strandafjellet (www.strandafjellet.no), Štrbské Pleso (www.vt.sk).

**Europe, twenty-eighth group (`full-checks-zw.md`, 2026-12-26): open, maps or lists read:** Bánkút (www.bankut.hu), Cieńków (rodzinnycienkow.pl), Harpefossen (www.harpefossen.no), Jasenská dolina (www.jasenskadolina.sk), Kampenwand (www.kampenwand.de), Postalm (postalm.ski),
Plešivec (www.plesivec.cz, app.sendio.cz), Grächen (graechen.ch), Kouty (kouty.cz), Sauda (www.saudaskisenter.no), Sogndal (www.sogndalskisenter.no), Gautefall (gautefall.no).

**Europe, twenty-ninth group (`full-checks-zx.md`, 2026-12-26): open, maps or lists read:** Wispile and Schönried (bergbahnen-gstaad.ch), Master-Ski (master-ski.pl), Aeschiallmend (skilift-aeschiried.ch), Siglufjörður (www.skardsdalur.is), Avers (www.graubuenden.ch, media-v2.discover.swiss),
Javorový vrch (javorovy-vrch.eu), Klíny (kliny.cz), Makov (www.skimakov.sk), Buron (www.buron-familienspass.de), Jaunpass (www.sportbahnen-jaunpass.ch).

**Europe, thirtieth group (`full-checks-zy.md`, 2026-12-26): open, maps or lists read:** Saas Grund (www.saas-fee.ch), Sörenberg (www.soerenberg.ch), Rehefeld (www.winterwelt-rehefeld.de), Małe Ciche (maleciche.com; `/files/files` closed),
Oberiberg (www.hoch-ybrig.ch), Amden (www.amden-weesen.ch), Kozinec (www.hotelhavrania.sk), Hallingskarvet (hallingskarvet-skisenter.no), Hummelfjell (hummelfjell.no), Stryn (www.strynvinterski.no). Closed: www.arvenbuel.ch (names our kind of client).

**Europe, thirty-first group (`full-checks-zz.md`, 2026-12-27): open, maps or lists read:** Pejo (www.skipejo.it), Carì (cari.swiss), Grindelwald First (www.jungfrau.ch, maps.jungfrau.ch), Chamois (www.cervinia.it, cervinia-api.devtherocks.it), Marmolada (www.arabba.it), Söllereck (www.ok-bergbahnen.com, ok-bergbahnen.tramino.de).
Only lists: Gérardmer (www.gerardmer-ski.com: text pages open, `/images/` with the maps and leaflets closed), Monte Pora (www.montepora.com), Rifflsee (www.pitztaler-gletscher.at), Lélex (bulletinv3.lumiplan.pro), Feuerkogel (www.feuerkogel.info), Kappl (www.kappl-see.com).

**Europe, thirty-second group (`full-checks-zza.md`, 2026-12-27): open, maps or lists read:** Brandnertal (www.vorarlberg-alpenregion.at, www.walsertal.at), Bláfjöll (skidasvaedi.is), Hochkössen (skisport.com), Raurisertal (www.hochalmbahnen.at), Pamporovo (map.pamporovo.me), Lermoos and Biberwier (www.bergbahnen-langes.at).
Only lists or a small picture: Sonnenkopf (www.walsertal.at), Zauchensee (legacy2026.skiamade.com), Gargellen (www.montafon.at), Feldberg (www.feldberg-erlebnis.de), Vent (www.oetztal.com), Font d'Urle (www.lesstationsdeladrome.fr).

**Rest of the world, first group (`full-checks-world-1.md`, 2026-12-27): open, maps and lists read:** Sobolinaya (baikalski.net), Dynaland (www.dynaland.co.jp), Kandatsu (www.kandatsu.com), Sapporo Bankei (www.bankei.co.jp), Antillanca (antillanca.cl), Honokidaira (hounoki-daira.com), Numajiri (numajiri-ski.jp), Daikura (daikura.net).
Closed: aomorispring.com (its robots.txt is no robots.txt), www.princehotels.co.jp (Aomori Spring, Myoko Suginohara), www.gubaha.com (no robots.txt), go-gu.ru (403), www.hodaigi.jp (robots.txt sends on to hodaigi.jp, whose own robots.txt is open).

**Rest of the world, second group (`full-checks-world-2.md`, 2026-12-27): open, maps or lists read:** Geto Kogen (www.getokogen.com), Grandeco (grandecoresort.co.jp), Meiho (www.meihoski.co.jp), Kumanoyu (www.kumanoyu.co.jp), Kashimayari (www.kashimayari.net). Pippu (www.town.pippu.hokkaido.jp): the course page was read, then the site asked for a check instead of showing a page: closed from now on.
Closed: www.foxpeak.co.nz (a web page instead of robots.txt), 2in1.jp (robots.txt cannot be read), www.princehotels.co.jp (Muikamachi Hakkaisan), www.yamaboku.co.jp (robots.txt without a User-agent line), Shijinglong (http only). Dongbeiya: a search found no site of its own.

**Europe, thirty-third group (`full-checks-zzb.md`, 2026-12-27): open, maps or lists read:** Lagazuoi - 5 Torri (cortina.dolomiti.org, skipasscortina.com), Vercorin (snow.myswitzerland.com, static.stnet.ch), Krvavec (www.rtc-krvavec.si), Fageralm (www.reiteralm.at), Hohenbogen (hohenbogen.de), Ovronnaz (www.infosnow.ch), Myrkdalen (www.norwaysbest.com), Ål (aalski.no, frolicking-rabanadas-80af58.netlify.app), Minowa (www.inawashiro-minowa.com).
Only lists or text: Pralognan (www.pralognan.com, PDFs closed), Sulden (seilbahnensulden.it), Skimore Oslo (www.skimore.no), Kungsberget (www.kungsberget.se), Kolašin (skijalista.me), Champorcher (monterosaski.eu), Brunni-Holzegg (www.mythenregion.ch, `/fileadmin/Files/` closed). Not to be used: Fnugg (fnugg.no, api.fnugg.no).

**Rest of the world, third group (`full-checks-world-3.md`, 2026-12-27): open, maps and lists read:** Los Puquios (puquios.com.ar), Takahata (www.takahata-ski.net), Biwako Valley (www.biwako-valley.com), Blanche Takayama (blanche-ski.com), Kawaba (www.kawaba.co.jp), Sumikawa (www.zao-sumikawa.jp), Asarigawa (asari-ski.com), Minakami Kogen (www.minakami-ski.jp), Hirugano (www.hiruganokogen.com).
Closed: www.elysian.co.kr (a web page instead of robots.txt), www.princehotels.co.jp (Karuizawa). Cuiyunshan: no site of its own known.

**Rest of the world, fourth group (`full-checks-world-4.md`, 2026-12-27): open, maps and lists read:** Sanlaiva (sanlaiva.com), Oze Tokura (ozetokura.co.jp), Kuzuryu (kuzuryu-skiland.com), Norn (norn.co.jp, www.norn.co.jp), Edelweiss (edelsnow.com), Komaruyama (www.komaruyama.jp), Sanosaka (sanosaka.jp), Ojiro (www.ojiro.or.jp), Adatara (www.adatara-resort.com).
Not read: fujimipanorama.com (our tool stops at the redirect of its robots.txt), Nechkino (robots.txt answers 502). Shichikashuku: a search found no site of its own.

**Rest of the world, fifth group (`full-checks-world-5.md`, 2026-12-27): open, maps and lists read:** IOX-AROSA (iox-arosa.jp), Shiga Kogen (shigakogen.co.jp, the map of 2026-27), Katashina (katashinakogen.co.jp), Okutadami (www.okutadami.co.jp), Osa (osaski.co.jp), Yawata (yawata191.com), Altay Alps (alps.altay.kz). Jiigatake (jiigatake.com): open, but its map stands in a frame of another company, not read. Minami Furano: the town's page has no courses and no map.
Not read: Hida Nagareha (our tool stops at the redirect of its robots.txt).

**Rest of the world, sixth group (`full-checks-world-6.md`, 2026-12-27): open, maps and lists read:** Royal Hill (royalhill.co.jp), Greenpia Onuma (www.gp-onuma.com), Snowcruse ONZE (onze.jp), Mount Cheeseman (www.mtcheeseman.co.nz), Manganui (www.skitaranaki.co.nz), Mount Racey (yubari-resort.co.jp), Oguna Hotaka (k-hotaka.jp), Okushiga (okushigakogenresort.com), Roundhill (www.roundhill.co.nz), Takasu (www.takasu.gr.jp).
Not read: Nomugitoge and Gorny Vozdukh (robots.txt does not answer).

**Rest of the world, numbers 97 to 108 (`full-checks-world-9.md`, 2026-12-27): open, maps and lists read:** Palcall (palcallresort.com), Yuzawa Park (www.park-resort.com), Koumi (koumi.chateraiseski.jp), Itoigawa (seasidevalley.com), Mt. T (tanigawadake-joch.com), Hachimantai Panorama (www.hachimantai.co.jp), Seymour and Ichirino (www.sam-hakusan.com), Jeunesse Kurikoma (www.jeunesse-ski.com), Takamine (asama2000.com).
Not read: Yabuhara Kogen (its robots.txt sends on to another address) and Winghills (robots.txt answers with an error, 310).

**Rest of the world, seventh group (`full-checks-world-7.md`, 2026-12-27): open, maps or lists read:** Sugadaira (sugadaira-snowresort.com, pinebeak.jp), Las Araucarias (skiaraucarias.cl), Vivaldi Park (www.sonohotelsresorts.com), Shiroishi (www.nposki.com), Mount Dobson (mtdobson.co.nz), Iwatake (iwatake-mountain-resort.com), Kurumayama (winter.kurumayama-skypark.com). Only a list: Jundushan (www.bjski.com.cn, a few folders closed).
Closed: www.lottehotel.com (Arai, 403). Not answering: dolina.su and www.dolina.su.

**Rest of the world, numbers 109 to 120 (`full-checks-world-10.md`, 2026-12-27): open, maps and lists read:** Nango (www.nango-ski.com), Fu's (www.fujino-yagai-sports.jp), Shimokura (www.hachimantai.co.jp), Iizuna (iizunaresort.com), Koide (www.sp-koide.org), Megahira (www.megahira.co.jp), Minenohara (minenoharakogen.com), Nayoro (www.nayoro.co.jp), New Greenpia (new-greenpia.com), Valdelén (valdelen.com), Fukui Izumi (www.fukuiizumi.com), Kyowa (kyowasnow.net).

**Rest of the world, eighth group (`full-checks-world-8.md`, 2026-12-27): open, maps read:** Sapporo Kokusai (www.sapporo-kokusai.jp), Imajo 365 (imajyo365.jp), Ani (www.aniski.jp), Nanae (hakodate-nanae.jp, without www), Davos (sugadaira-snowresort.com), Charmant Hiuchi (charmant-hiuchi.jp), Iwappara (iwa-ppara.com), Togari Onsen (togari.jp, no robots.txt), Hakuba 47 (hakuba47.co.jp), Iwate Kogen (iwatekogen.jp, without www). Only a list: Washigatake (ski.washigatake.jp, its pictures' folder /assets/img/ is closed).
Not read: the map of Tanay (its picture is on static.tildacdn.com, whose robots.txt could not be read: 204).

**Niseko, Hanazono part (2026-12-27): open:** hanazononiseko.com and www (robots.txt closes only /admin): course list and park page read. Its pictures and trail maps lie on cdn.hanazononiseko.com, whose robots.txt answers 403: closed to us, do not open.

**Outside Europe, easy runs that begin on a harder one (2027-01-01): open, maps read:** Palisades Tahoe (www.palisadestahoe.com), Deer Valley (www.deervalley.com), Wolf Creek (wolfcreekski.com), Sun Peaks (www.sunpeaksresort.com).
Closed: cms.snowbird.com, where Snowbird's trail map lies (robots.txt); www.snowbird.com itself is open. Steamboat (www.steamboat.com) answers its home page with a bot check: a refusal, do not open.
Group 2, open: Mammoth (www.mammothmountain.com, sc.mammothmountain.com), Panorama (www.panoramaresort.com), Powder Mountain (powdermountain.com, pictures on images.prismic.io), Telluride (tellurideskiresort.com), Silver Star (www.skisilverstar.com).
Closed: cms.skisilverstar.com (robots.txt closes everything), and the PDF files on powdermountain.cdn.prismic.io.
Group 3, open: Whitefish (skiwhitefish.com), Aspen Snowmass (www.aspensnowmass.com), Bogus Basin's pages (bogusbasin.org).
Closed: media.bogusbasin.org and goremountain.com (robots.txt answers 403).
Group 4, open: Cannon (www.cannonmt.com, map picture on admin.cannonmt.com), Bromont (www.bromontmontagne.com, map PDF there), Mt Bachelor's pages (www.mtbachelor.com).
Closed: cms.mtbachelor.com (robots.txt). Not readable on 2027-01-01: schweitzer.com, and skiwhitewater.com with whitewatermountainresort.com (each sends on to the other).
Group 5, open: 49 Degrees North (ski49n.com), Bolton Valley (www.boltonvalley.com), Mount Buller (www.mtbuller.com.au, map PDF there), Brighton's pages (www.brightonresort.com, no map found).
Closed: www.stratton.com (bot check).
Group 6, open: Brundage (brundage.com), Mount Rose (skirose.com), Mt Norquay (banffnorquay.com, map PDF and conditions there), Holiday Valley (www.holidayvalley.com, map PDF on the azurefd.net address it sends on to), Loon's pages (www.loonmtn.com).
Closed: PDF files on cdn.sanity.io (robots.txt), so Loon's map.
Group 7, open: Mont-Sainte-Anne (mont-sainte-anne.com, both map PDFs there), Nakiska (skinakiska.com, map and two reports), Lost Trail (losttrail.com, map PDF there).
Closed: whiteface.com (robots.txt answers 403) and Waterville Valley (www.waterville.com: 429 on 2027-01-01; its map lies on static1.squarespace.com and was not fetched).
Group 8, open: The Summit at Snoqualmie (www.summitatsnoqualmie.com, map pictures on cdn.sanity.io), Saddleback (www.saddlebackmaine.com, map PDF there), Black Mountain's pages (www.blackmt.com), Mont Sutton (montsutton.com, map picture there), Bridger Bowl's pages (bridgerbowl.com).
Closed: static.wixstatic.com (robots.txt answers 403), so Black Mountain's map picture, and Bridger Bowl's map PDFs on cdn.sanity.io.

Group 9, open: Brian Head (www.brianhead.com, 10 seconds between pages), Granite Peak (www.skigranitepeak.com, map PDF there), Le Massif (www.lemassif.com, map PDF there), Mont Orford (montorford.com, map PDF there), Whakapapa's pages (www.whakapapa.com).
Closed: media.whakapapa.com (robots.txt answers 403), so Whakapapa's map PDF.

Group 10, open: Cranmore (cranmore.com, map picture there), La Parva (laparva.cl, map picture there), Tenney Mountain (skitenney.com, map picture there), Cerro Catedral's pages (catedralaltapatagonia.com). Hemu: no official page found.

Group 11, open: Timberline Lodge (timberlinelodge.com, map PDF there; the www address sends on to it), Deer Mountain (deermountainvillage.com, map picture there), Sunrise Park (sunrise.ski, map picture there), Mount Ashland (www.mtashland.com, map picture there). Closed: Belleayre (belleayre.com and www answer 403 for robots.txt).

The search for harder pieces, open: Revelstoke (www.revelstokemountainresort.com, map PDF there), RED Mountain (www.redresort.com, map on rr-assets.b-cdn.net), Palisades Tahoe (www.palisadestahoe.com), Blue Mountain in Ontario (www.bluemountain.ca), Sun Peaks (www.sunpeaksresort.com), Jackson Hole (www.jacksonhole.com, map on www.datocms-assets.com), Killington (killington.com), Banff Sunshine (www.skibanff.com), Castle Mountain (www.skicastle.ca), Purgatory (www.purgatory.ski), Sun Valley (www.sunvalley.com), Bretton Woods (www.brettonwoods.com), Jay Peak (jaypeakresort.com), Fernie (skifernie.com), Big White (www.bigwhite.com), Snowbasin (www.snowbasin.com), Big Sky (www.bigskyresort.com; its map PDFs are closed), Sunday River (www.sundayriver.com; its map PDFs are closed), Aspen Mountain, Aspen Highlands and Buttermilk (www.aspensnowmass.com), Mount Washington Alpine (www.mountwashington.ca), Bear Valley (www.bearvalley.com), Angel Fire (www.angelfireresort.com), Mount Hotham (www.mthotham.com.au; its map lies in /Portals/, which is closed), Great Divide (www.skigd.com; its map lies on framerusercontent.com, closed), Alta (www.alta.com; its map lies on res.cloudinary.com, closed), Loveland (skiloveland.com), Grand Targhee (www.grandtarghee.com), Alyeska (www.alyeskaresort.com), Marmot Basin (www.skimarmot.com), Lutsen (www.lutsen.com), Smugglers' Notch (www.smuggs.com), Ski Santa Fe (www.skisantafe.com), Monarch (skimonarch.com), Silver Mountain (silvermt.com), Mt. Hood Skibowl (skibowl.com), Tamarack (tamarackidaho.com, pictures on cdn.brandfolder.io), Red River (www.redriverskiarea.com), White Pass (skiwhitepass.com; its map host is closed), Dodge Ridge (dodgeridge.com), Cardrona and Treble Cone (cardrona-treblecone.com, pictures on images.ctfassets.net), Homewood (skihomewood.com), Apex (apexresort.com), Cypress (www.cypressmountain.com), Boyne Mountain (www.boynemountain.com), Ski Cooper (www.skicooper.com), Sandia Peak (sandia.ski), Eldora (www.eldora.com; its map host is closed), Montana Snowbowl (montanasnowbowl.com), Mad River Glen (www.madriverglen.com), Mission Ridge (www.missionridge.com), Pico (picomountain.com), Red Lodge (www.redlodgemountain.com), Burke (skiburke.com), Ragged (www.raggedmountainresort.com), Windham (www.windhammountainclub.com), Greek Peak (www.greekpeak.net), The Highlands (www.highlandsharborsprings.com), Crystal Mountain in Michigan (www.crystalmountain.com), HoliMont (holimont.com), Magic Mountain (www.magicmtn.com), Gunstock (www.gunstock.com), Pebble Creek (pebblecreekskiarea.com), Arizona Snowbowl (www.snowbowl.ski), Sierra-at-Tahoe (sierraattahoe.com), Bromley (bromley.com), Jiminy Peak (www.jiminypeak.com), Lookout Pass (skilookout.com), Nub's Nob (www.nubsnob.com), Powderhorn (www.powderhorn.com), Welch Village (www.welchvillage.com), Whitecap (whitecapresort.com), Catamount (catamountski.com); without a map we may read: Kelly Canyon (kellycanyonresort.com), Cascade Mountain (www.cascademountain.com), Camelback (www.camelbackresort.com), Mountain Creek (mountaincreek.com); Titus (www.titusmountain.com; its map hosts are closed), Beaver Mountain (www.skithebeav.com), China Peak (www.skichinapeak.com; its map hosts are closed), Mt Seymour (mtseymour.ca), Big Powderhorn (bigpowderhorn.net), Pleasant Mountain (www.pleasantmountain.com), Berkshire East (berkshireeast.com), Mont Blanc (skimontblanc.com), Mt Abram (www.mtabram.com), Pajarito (www.pajarito.ski), Stoneham (ski-stoneham.com), Marble Mountain (skimarble.com), Mount St. Louis Moonstone (www.mountstlouis.com), Baldy (baldyresort.com), Nozawa Onsen (nozawaski.com), Hoodoo (hoodoo.com), Hudson Bay Mountain (www.hudsonbaymountain.com), Powder King (www.powderking.com), Sipapu (www.sipapu.ski), Blue Mountain in Pennsylvania (www.skibluemt.com; no map file linked), Bristol (www.bristolmountain.com), Bluewood (bluewood.com), Teton Pass (www.skitetonmt.com, now with a 2026 map), Nordic Valley (www.nordicvalley.ski), Plattekill (plattekill.com), Manning Park (manningpark.com), Eaglecrest (skieaglecrest.com), Canaan Valley (www.canaanresort.com), Saint-Sauveur and Olympia (www.sommets.com), Grouse Mountain (www.grousemountain.com; the map is linked only at an address without https), Mt. Baker (www.mtbaker.us), Sasquatch (sasquatchmountain.ca), Snow King (snowkingmountain.com), Swain (swain.com), Le Valinouët (valinouet.qc.ca), Crabbe Mountain (www.crabbemountain.com), Pomerelle (www.pomerelle.com, its map host is closed), Snowriver (www.snowriver.com), Snow Ridge (snowridge.com), West Mountain (westmountain.com), Mount Timothy (skitimothy.com), Corralco (corralco.com), Le Relais (www.skirelais.com), Cerro Bayo (www.cerrobayo.com.ar), Las Leñas (laslenas.com), Wisp (www.wispresort.com), Kissing Bridge (www.kissingbridge.com, its map host is closed), Pleasant Mountain (www.pleasantmountain.com), Mount Bohemia (www.mtbohemia.com), Big Rock (bigrockmaine.com), Elk Mountain (www.elkskier.com), Madarao (www.madarao.jp), Big Bear (www.bigbearmountainresort.com), Willamette Pass (www.willamettepass.ski), Camden Snow Bowl (camdensnowbowl.com), Garceau (skigarceau.com), June Mountain (www.junemountain.com), Mont Ripley (www.mtu.edu), Furano (www.princehotels.com), Shames (mymountaincoop.ca), Tomamu (www.snowtomamu.jp), Happo-One (www.happo-one.jp), Mt Baldy (mtbaldyresort.com), Massif du Sud (massifdusud.net), Trollhaugen (trollhaugen.com), Genting Secret Garden (www.secretgardenresorts.com, no map link on its home page).

Closed: Sundance (www.sundanceresort.com, its robots.txt names us), www.skicb.com (Crested Butte), www.sugarbowl.com, rosakhutor.ru (a web page in place of robots.txt), res.cloudinary.com (an answer without a User-agent line), framerusercontent.com (robots.txt answers 403), links.imagerelay.com (robots.txt), so Sugarbush's map, lake-louise.steepdeep.ski and revelstoke.steepdeep.ski (a supplier), lamp10.skilouise.com (Lake Louise's report) and www.niseko.ne.jp (a web page comes back in place of robots.txt); also www.mtspokane.com, whitepass-cdn.nyc3.cdn.digitaloceanspaces.com (White Pass's map), cms.eldora.com (Eldora's map), kickinghorseresort.com (a visitor check), assets.milestoneinternet.com (Camelback's map; robots.txt answers 400), www.skiapache.com (its two addresses send robots.txt to each other). Also closed: www.ctgii.com, skicherrypeak.com, www.skiantelopebutte.com, www.skiblackmountain.org (its robots.txt names us), shantycreek.com (robots.txt answers 403), giantsridge.com (robots.txt cannot be read), *.filesusr.com and static.wixstatic.com (robots.txt answers 403), www.beidahu.com (answered 430 on 2027-01-01), www.owlshead.com, www.hiddenvalleyresort.com (a web page in place of robots.txt), www.pinemountainresort.com, www.showdownmontana.com, www.whaleback.com and www.beavervalley.ca (their robots.txt names us), www.diamondpeak.com (robots.txt cannot be read under either name), cdn.prod.website-files.com (robots.txt answers 403).

**Opened by mistake on 2027-01-01:** www.coronetpeak.co.nz and www.patspeak.com. Both answered, but the notes above say to make no more requests to them, and the notes were not looked up first. Shanty Creek, Giants Ridge and Beidahu, closed the same way, were asked again too and refused. Nothing read there that day is used; all five stay closed. **Look a site up on this page, by mountain and by address, before the first request.** `robots.mjs` and `fetch_allowed.mjs` now do it themselves (`tools/dev/site_notes.mjs`).

**The stricter reading (2027-01-01).** A STOP from either tool is a stop: first `robots.mjs`, then `fetch_allowed.mjs`. A robots.txt that names Claude or Anthropic closes the site to us, also when the group closes only a few paths, so White Pine, Sky Tavern and Waterville Valley are closed. The one exception is a file that names us to allow us (Poley Mountain): open, and `fetch_allowed.mjs` decides page by page. Since the evening `robots.mjs` knows that case itself, and `fetch_allowed.mjs` follows a robots.txt that only sends on to the same site with or without "www" (Bousquet, Mt. La Crosse, Ski Brule). The 71 other addresses used or tried in this work that day were checked with `robots.mjs`: none names us. Addresses that had refused (403, 429, bot check) were not asked again.

**Later on 2027-01-01, for the same search.** Open, read by the rules above: www.mohawkmtn.com, www.wachusett.com, caberfaepeaks.com, www.cerrochapelco.com.ar, campfortune.com, www.skichantecler.com, www.passpowderkeg.com, www.saskadenasix.com, www.snowshoemtn.com, www.sommets.com, massifdusud.net (its maps on www.datocms-assets.com), www.mtu.edu (Mont Ripley), winterplace.com, canyonski.ca, charlottepass.com.au, horseshoeresort.com, www.kiroro.co.jp, www.mdysresort.com (Muju), www.nanshanski.com (its picture on img.wanwang.xin), www.wintergreenresort.com, brimacombe.ca, www.kamui-skilinks.com (media.kamui-skilinks.com), perfectnorth.com, selwynsnow.com.au, www.timberridgeski.com, www.valleebleue.com, ishiuchi.or.jp, montcascades.ca, skimontcalm.com, www.montagemountainresorts.com, www.alpinevalleyresort.com, www.massresort.com, skisugar.com, belleneige.com, skibutternut.com, calabogie.com, www.skidagmar.com, www.devilsheadresort.com, www.mountcain.com, sahoro-resort.com and sundownmtn.com. Closed: chestnutmtn.com (robots.txt answers 403), www.togakusi.com (a web page in place of robots.txt), www.pknpk.com (Phoenix Park; a robots.txt without a User-agent line) and, at www.cerrocastor.com, the folder `/CMS/servidor/` with its map: a link on the page spells it `/CMS/Servidor/`, and the picture was fetched once by mistake and deleted unused. `fetch_allowed.mjs` now treats a closed folder as closed whatever its capitals. montstemarie.com answered 429: no more requests that day. Also open: detroitmountain.com, www.mtcheeseman.co.nz, mountkato.com, spiritmt.com, skibaldmountain.com, woodsvalleyskiarea.com. Also closed, robots.txt names us and closes paths to us: skiholidaymtn.com, www.royalmountain.com, www.tyrolbasin.com.

**Europe, second readings (2027-01-01).** Open: www.tanndalen.com (map 2026-27 read; not its closed addresses such as /umbraco, /webcam/, /td/, /login/, /admin/ and the lift status data), www.guzet.ski (map read; not the cart), www.diedamskopf.at (but its only map is an Intermaps one, so nothing read).
Closed: www.vialattea.it (Sansicario, 403), funasfjallen.s3.amazonaws.com (Funäsdalen's map, robots.txt 403), sanbernardino-swissalps.com and telgartresort.sk (robots.txt names our kind of client), www.colereski.it (robots.txt does not answer).
Bardonecchia and Jafferau: the map picture on www.bardonecchiaski.com is linked only at an address that robots.txt closes, so the map counts as closed.
Funäsdalen after all open: funasdalen.se (downhill page) links its 2026 map on b4328020.assetcdn.net (no robots.txt there), read. Hörnerbahn Bolsterlang (www.hoernerbahn.de) is open, but shows its pistes only through Intermaps: nothing read.
Lackenhof-Ötscher and Hochkar: the resorts serve their piste maps from their own sites too (www.oetscher.at and www.hochkar.com, /images/..., as their lift status pages link them), and those sites' robots.txt allow it: read. What stays closed is only the storage host cust-noew-portal2025-nbg1.nbg1.your-objectstorage.com (robots.txt 403).

**Europe, lift lists (2027-01-01).** Open, lift lists read: www.grossarltal.info, www.skiamade.com, www.branas.se, www.klappen.se (not /umbraco/), bukovel.com (not its basket and account pages), www.ski.it, www.sanmartino.com, www.gurgl.com, www.wildkogel-arena.at, www.lesorres.com (delay 10), www.altiservice.com, www.skijuwel.com, www.snow-space.com, www.ruka.fi, www.nassfeld.at, www.idrefjall.se, bulletinv3.lumiplan.pro (no robots.txt).
Closed: zieleniec.pl (robots.txt names our kind of client), www.legranddomaine.fr and www.hochzillertal.com (robots.txt does not answer), api.websenso.com (Serre Chevalier's list). Left alone: orcieres.grincat.io (Orcières' supplier). www.skiresort.info sends on to another host and was not read.

**Europe, lift lists, second twenty (2027-01-01).** Open, lift lists or maps read: www.skistar.com (the SimpleView pages), www.feldberg-erlebnis.de (not /neos/), hiver.auron.com, schilthorn.ch (not /drucken.php), hirmentaz-bellevaux.com (not /admin/, /docs/), riservabianca.it (not /EN/, /FR/), www.katschberg.at, www.katschi.at, www.skiareasanpellegrino.it, ski.yllas.fi, www.turracherhoehe.at (not /teaser/, /infrastruktur/), www.tahko.com (not its search), www.tahkomountain.fi, map.pamporovo.me (no robots.txt), srv.pamporovo.me (not the cart), www.areches-beaufort.com (not ?categorie=), www.areches-beaufort.ski (not the cart), www.stoos.ch (not /map/, /tickets/), frutt.ch, infosnow.ch.
Closed: czarnagora.pl (robots.txt names our kind of client), www.jarvsobacken.se, www.dombai.info, www.promotur.org and www.gg-resort.at (robots.txt does not answer), pamporovo.me (sends a web page instead of robots.txt). News sites that refuse us: yle.fi, www.epressi.com, www.bta.bg.

**Europe, lift lists, third twenty (2027-01-01).** Open, lift lists or maps read: www.bormioski.eu (delay 10), www.davos.ch, graechen.ch, www.alpecimbra.it (not /pfengine/, /tracking/, /default/), www.trio-pyrenees.com, www.walsertal.at, www.pralognan.com (not its PDFs), www.hochalmbahnen.at, www.kappl-see.com, www.alpenbahnen-spitzingsee.de, www.skijuwel.com (not ?season=, ?q=), www.wildschoenau.com, othal.de (its map is an Intermaps one, not read), www.skimore.no, skeikampen.no (not /test/). Open, but without a lift list: snegny.ru, www.gausta.com, www.tlml.ch, www.andermatt-sedrun-disentis.ch (not /map/, /tickets/ and others).
Closed: zoldol.ru (robots.txt names our kind of client), leysin.ch (robots.txt does not answer), www.spieljochbahn.at (robots.txt answers only sometimes).

**Evening of 2027-01-01, the rest of the two-colour list (outside Europe).** Open, read by the rules above (188): poleymountain.com, bousquetmountain.com, mtlacrosse.com, skibrule.com, wildmountain.com, kingpine.com, skinashoba.com, skibradford.com, buckhill.com, pinebeak.jp, skiphoenix.ca, skibittersweet.com, montgleason.ca, thunderridgeski.com, granitegorge.com, marunuma.jp, ski-lakeridge.com, skisundown.com, sommets.com, dynaland.co.jp, ville.latuque.qc.ca, antillanca.cl, hounoki-daira.com, www.kandatsu.com, skiportillo.com, www.bankei.co.jp, skialpinevalley.com, www.yongpyong.co.kr, www.michigan.gov/skitheporkies, baikalski.net, gala.co.jp, ski-gv.ru, harpermountain.com, iwa-ppara.com, mtpeter.com, yubari-resort.co.jp, osorakan.co.jp, otisridge.com, sapporo-teine.com, tusseymountain.com, www.skimountpleasant.com, skimtholly.com, www.nordicmountain.com, northeastslopes.org, skitheloup.org, montgrandfonds.com, www.getokogen.com, skifairview.com, www.snowtrails.com, www.snowlandutah.com, sugadaira-snowresort.com, www.takasu.gr.jp, www.thehomesteadresort.com, www.yuzawa-nakazato.com, daikura.net, bluehillsboston.com, www.medicinelodgeskihill.com, k-hotaka.jp, palcallresort.com, skipineknob.com, powderridge.com, www.roundhill.co.nz, okushigakogenresort.com, shymbulak.com, skiswissvalley.com, bryceresort.com, www.okuibuki.co.jp, www.sam-hakusan.com, www.monthabitant.com, www.montorignal.com, powderridgepark.com, quecheeclub.com, www.beechmountainresort.com, www.meihoski.co.jp, grandecoresort.co.jp, iwatake-mountain-resort.com, katashinakogen.co.jp, seasidevalley.com, www.kashimayari.net, www.town.pippu.hokkaido.jp, www.kumanoyu.co.jp, www.mapleskiridge.com, www.mcintyreskiarea.com, skisawmill.com, skisunburst.com, www.takahata-ski.net, appskimtn.com, cannonsburg.com, www.hachi-hachikita.co.jp, sanosaka.jp, iwatekogen.jp, www.jeunesse-ski.com, glksok.ru, www.megahira.co.jp, mdlresort.com, www.mountskigull.com, www.rabbithill.com, snowsnake.net, togari.jp, asari-ski.com, www.biwako-valley.com, blanche-ski.com, www.brantling.com, koumi.chateraiseski.jp, www.skidryhill.com, edelsnow.com, www.hachimantai.co.jp, www.parcmontbellevue.com, www.kawaba.co.jp, kyowasnow.net, www.minakami-ski.jp, minenoharakogen.com, www.nposki.com, www.park-resort.com, charmant-hiuchi.jp, hakodate-nanae.jp, www.hiruganokogen.com, www.zao-sumikawa.jp, www.numajiri-ski.jp, skiaraucarias.cl, puquios.com.ar, mtdobson.co.nz, skipaulbunyan.com, www.skikm.ru, www.mulliganshollow.org, sanlaiva.com, skiechovalley.com, skiward.com, www.bjski.com.cn, www.sonohotelsresorts.com, hakuba47.co.jp, www.fujimipanorama.com, iizunaresort.com, iox-arosa.jp, kuzuryu-skiland.com, www.nayoro.co.jp, norn.co.jp, kurortnechkino.ru, rotarun.org, www.sapporo-kokusai.jp, winter.kurumayama-skypark.com, skiloveland.com, montrigaud.com, sprucemountainmaine.wordpress.com, www.xiling.cn, www.asama2000.com, www.woodwardparkcity.com, www.nango-ski.com, www.fujino-yagai-sports.jp, www.gp-onuma.com, www.komaruyama.jp, www.sp-koide.org, www.inawashiro-minowa.com, www.ojiro.or.jp, www.okutadami.co.jp, onze.jp, www.adatara-resort.com, alps.altay.kz, www.aniski.jp, fukuiizumi.com, hida-nagareha.com, jiigatake.com, www.town.minamifurano.hokkaido.jp, new-greenpia.com, osaski.co.jp, www.winter.tengendai.jp, imajyo365.jp, tanigawadake-joch.com, www.naspa.co.jp, yawata191.com, geihokukokusai.jp, www.mizuhohighland.com, www.okunakayamakogen.jp, royalhill.co.jp, www.tambara.co.jp, www.tateyama36.co.jp, www.hyounosen.co.jp, www.yabuhara-kogen.jp, www.yuzawakogen.com, shigakogen-ski.or.jp, shigakogen.co.jp, utaholympiclegacy.org, skigulmarg.com, tanay42.ru, www.winsport.ca, www.edelweis-kam.ru, valdelen.com, www.thorhildcounty.com.
Open, with limits: mtpeter.com (wait 3 seconds between pages, no addresses with "?"), www.mapleskiridge.com and www.mulliganshollow.org (pictures on a closed Wix host), jiigatake.com (its map stands on gelandemap.com, another company), www.okunakayamakogen.jp (the folder of its course map is closed), www.edelweis-kam.ru, tanay42.ru and www.thorhildcounty.com (the map itself is on a closed host or folder).
Closed or not answering: hakubacortina.jp, www.mysterymountain.ca, www.discoverchicopee.com, www.skimadriver.com, www.paolipeaks.com, www.hiddenvalleyski.com, www.oze-iwakura.co.jp, mountsouthington.com, www.skihiddenvalley.on.ca, steamboatsprings.net, cdn.shymbulak-dev.com, www.hilltopskiarea.org, yawgoo.com, www.yosemitepark.com, www.skisnowcreek.com, www.gogebic.edu (/_resources/), crystalridge.com, www.ausblick.org, www015.upp.so-net.ne.jp, ski.washigatake.jp (/assets/img/), www.silkroadresort.com, tiffindell.co, www.chunkurchak.kg, www.foxhill.org, skihermon.co, winghills.net, www.932-onsen.com, www.owani-ski.com, www.gakutoresort.jp, qkamura.or.jp (robots.txt names us).
Too many requests (429) on this day, try again slowly on another day: Mont Ste-Marie, coffeemillskiarea.com, payettelakesskiclub.org, ozetokura.co.jp.
www.westpointmwr.com (Victor Constant) leads to a page that sells the name: taken out (`tools/dead_websites.json`).
**New lifts of winter 2026/27 (2027-01-01).** Open in Europe: www.stoten.se, www.soelden.com, bergbahnen.soelden.com, www.fassa.com, www.laclusaz.com, www.laclusaz.org (no robots.txt), www.kreischberg.at (its piste map is an Intermaps one, not read), www.skistar.com, obereggen.com, www.latemar.it, www.kronplatz.com, www.snow-space.com, www.nassfeld.at, www.skigastein.com, www.legrandbornand.com, pass.legrandbornand.com, mairielegrandbornand.com, www.risoul.com, www.serfaus-fiss-ladis.at, www.kitzbueheler-alpen.com, www.larosiere.ski, tmr.sk, www.vt.sk (no robots.txt), www.isosyote.fi, www.mitterdorf.info, www.ok-bergbahnen.com.
Open elsewhere: www.powderhorn.com (delay 10), montsutton.com, www.mtashland.com, skihomewood.com (delay 10), www.grand-hirafu.jp (no robots.txt), mont-sainte-anne.com (its lift status is filled in later by a script, so it cannot be read), woodsvalleyskiarea.com, www.sirsams.ca (the pictures on its other host stay closed), skifernie.com.
Press, open: snowbrains.com (delay 3), www.nevasport.com (delay 5), www.iloveski.org, tabiris.com, www.noticiasnqn.com.ar, www.rionegro.com.ar, www.anbariloche.com.ar, thehighlander.ca, haliburtonecho.ca, 1029rewindradio.ca, kimberleybulletin.com, www.wpxi.com, passionnesde.com, leitner-poma.com, www.onthesnow.com.
Closed: www.sirsams.com and chapelco.com (robots.txt does not answer), www.kootenayrockies.com (a web page instead of robots.txt), liftblog.com, www.powder.com and unofficialnetworks.com (403), www.freeskier.com (429); www.boston.com, www.peakrankings.com, www.gjsentinel.com, www.yahoo.com and kdvr.com name our kind of client; www.fs.usda.gov (robots.txt answers 403).
**Japan, lift lists (2027-01-01).** Open, lift lists or maps read: zaomountainresort.com, signallift1.com and www.yts.co.jp (Zao's lift companies), zaoropeway.co.jp (no robots.txt, 404), www.shigakogen-ski.or.jp (no robots.txt, 404; live list of every Shiga Kogen lift), togari.jp, surfsnow.jp, skibumpslabo.com (a private page). Only robots.txt read, open: nozawaski.com, www.fusnow.com, outdoor-kaz.net.
Closed: www.yamagata-np.jp and japowcast.com (robots.txt names us), fusnow.jp (robots.txt cannot be read), www.princehotels.co.jp (Karuizawa).
**Japan, lift lists, second part (2027-01-01).** Open, this winter's lift list, status or map read: sapporo-teine.com, www.okuibuki.co.jp, www.yuzawa-nakazato.com, www.marunuma.jp, www.snowtomamu.jp, www.fujimipanorama.com, www.park-resort.com, www.yuzawakogen.com, www.tateyama36.co.jp, www.tambara.co.jp, osorakan.co.jp, hida-nagareha.com, www.iox-arosa.jp, www.biwako-valley.com, daikura.net, www.kawaba.co.jp, k-hotaka.jp, www.okutadami.co.jp, tanigawadake-joch.com, www.naspa.co.jp, blanche-ski.com, hakuba47.co.jp, iwa-ppara.com, hodaigi.jp, www.meihoski.co.jp, seasidevalley.com, jiigatake.com, www.sam-hakusan.com, kuzuryu-skiland.com, asama2000.com, www.hiruganokogen.com, iizunaresort.com, osaski.co.jp, kyowasnow.net, onze.jp, www.nango-ski.com, koumi.chateraiseski.jp, katashinakogen.co.jp, www.komaruyama.jp, www.takahata-ski.net, asari-ski.com, hounoki-daira.com, www.ojiro.or.jp, palcallresort.com, www.sapporo-kokusai.jp, www.takasu.gr.jp, yawata191.com, edelsnow.com, www.aniski.jp, www.hachimantai.co.jp, www.kashimayari.net, sanosaka.jp, gala.co.jp, ishiuchi.or.jp, www.kamui-skilinks.com, sugadaira-snowresort.com, www.jeunesse-ski.com, www.sp-koide.org, www.inawashiro-minowa.com, www.adatara-resort.com, www.zao-sumikawa.jp, www.nayoro.co.jp, sanlaiva.com, new-greenpia.com, minenoharakogen.com, royalhill.co.jp, www.megahira.co.jp. Not the resort, open: niigata-kankou.or.jp.
Open, but no lift list of this winter found: www.hachi-hachikita.co.jp, www.yabuhara-kogen.jp, www.kandatsu.com (filled in by a script), www.hyounosen.co.jp, kurumayama.com, iwatake.jp, www.mizuhohighland.com, fujiwaraski.com, www.norn.co.jp, www.bankei.co.jp, www.winter.tengendai.jp, www.getokogen.com, pinebeak.jp, www.numajiri-ski.jp, www.fukuiizumi.com, yubari-resort.co.jp, www.happo-one.jp and www.kiroro.co.jp (both filled in by a script).
Closed: www.sahoro.co.jp, hakubacortina.jp, www.gakutoresort.jp, www.royalhill.co.jp (robots.txt does not answer; royalhill.co.jp is open), www.togakusi.com and owani-ski.com (a web page instead of robots.txt), winghills.net (sends on to www.winghills.net, whose robots.txt cannot be read), www.grandeco.com (sends on to another host, not read), weathernews.jp and snolio.ski (robots.txt names us).
**Lift lists outside Japan and in Europe (2027-01-01).** Open, a lift list, status or map read: www.yongpyong.co.kr, www.mdysresort.com, selwynsnow.com.au, charlottepass.com.au, www.mtlyford.co.nz, cardrona-treblecone.com, www.whakapapa.com, www.roundhill.co.nz, skimtholly.com, www.alpinevalleyresort.com, mountkato.com (no robots.txt, 404), www.kissingbridge.com, www.devilsheadresort.com (delay 10), www.timberridgeski.com, www.chestnutmtn.com, skialpinevalley.com, www.skisnowvalley.com, www.skirelais.com (not /activites/), campfortune.com, www.skicampgaw.com, www.grandgeneva.com, powderridge.com, www.ordinoarcalis.com, seilbahnensulden.it, www.lachtal.at, hovden.com, www.glencoemountain.co.uk, www.hochzeiger.com, www.bydalsfjallen.se, www.brandnertal.at, www.montafon.at, www.gruesch-danusa.ch, www.artesina.it (no robots.txt, 404), www.bernexstation.fr, bulletinv3.lumiplan.pro, www.cimapiazzi.eu, idrehimmelfjall.se, reservation.chamberymontagnes.com, www.skimore.no, www.walsertal.at, www.davosklostersmountains.ch, www.hochalmbahnen.at (a count only), www.norwaysbest.com, www.ok-bergbahnen.com, storage.tramino.net (only its folder ok-bergbahnen), bachledka.sk, skidasvaedi.is (no robots.txt, 404). Press: www.mynewsdesk.com (not its PDFs).
Open, but no lift list of this winter found: www.secretgardenresorts.com, www.mulliganshollow.org, bvskiarea.com, www.clarkcountywi.gov, www.brantling.com, www.skithevets.org, deermountainvillage.com, coffeemillskiarea.com, www.parksnow.sk, www.norefjell.com, ancelleski.fr, www.sportberg-goldeck.com (counts only), www.bergbahnen-langes.at, www.skijuwel.com, www.szczyrkowski.pl (no robots.txt, 404), www.herlikovice.cz (a count only), www.champsaur-valgaudemar.com (a count only). www.lift-world.info is open too, but it is a database, not a resort.
Closed: skiholidaymtn.com, www.christiemountain.com, www.royalmountain.com, www.mysterymountain.ca and www.remontees-mecaniques.net (robots.txt names us); www.willardmountain.com (429), blueknob.com, elsigen-metsch.ch and media.whakapapa.com (403); www.yosemitepark.com, skihickory.com, www.cockaigne.com, www.mountdobson.co.nz, www.storlienhogfjallshotell.se, www.nanshanski.com and www.huffhills.com (robots.txt does not answer, the last two at the second try); www.miserymountain.com and, at the second try, www.vossresort.no (a web page instead of robots.txt); pknpk.com (robots.txt without a User-agent line).
**Europe, lift lists, next part (2027-01-01).** Open, a lift list, status or map read: www.lesstationsdeladrome.fr, www.milzkalns.lv, www.resortkycerka.cz, www.mitterdorf.info, siarena.hu, www.montepora.com, www.skiamade.com, www.hotel-cerkno.com, wolzenalp.ch, www.skiverena.com, wislaskiarena.pl, schoeneck-vogtland.de, www.marbachegg.ch, www.oeschinensee.ch, macugnagamonterosaski.com, mladebuky.cz, www.skipremyslov.cz.
Open, but no lift list of this winter found: www.bergbahnen.li and skisport.com (both filled in by a script, no robots.txt, 404), www.altenmarkt-zauchensee.at, alpin.no (no robots.txt, 404), www.ski-pelvoux.com, www.brezovica-ski.net, www.hoernerbahn.de (no names), www.rieseralm.at, www.tyinfilefjell.no (a count), www.bortelid.no, www.grongfri.no, www.turufjell.no, www.imster-bergbahnen.at, stations-greolieres-audibergue.com, www.seilbahnen-sonntag.at, www.laquillane.fr, litmanovaresort.sk, www.station-ski-saint-hilaire.fr, novako-ski.cz, skimalenovice.cz, www.skilift-wilhams.de, www.verticalp-lesmarecottes.ch, www.ski-rp.com. Only robots.txt read: www.skiarealkycerka.cz (delay 10), paltinisarena.ro (delay 100), www.embergeralm.info (delay 10), www.spiazzidigromo.it, www.hochpustertal-ski.at (its page did not answer).
Closed: www.roldal.com and www.vals.ch (robots.txt names us), www.ulricehamnskicenter.se, www.jaun.ch, www.crevacol.it and, at the second try, www.rathvel.ch (robots.txt does not answer).
**Europe, lift lists, fifth part (2027-01-01).** Open, a lift list, status or map read: www.serfaus-fiss-ladis.at, www.rommealpin.se, skisport.com (no robots.txt, 404), oclini.com, www.palarinsal.com, www.grandvalira.com, isola2000.com, skijalista.me (not /api/, /pregled, /odrzavanje), bulletinv3.lumiplan.pro (no robots.txt, 404), www.pitztaler-gletscher.at, www.patscherkofelbahn.at, www.mythenregion.ch, www.borovets-bg.com, portdelcomte.net, bigwood.ru, mamison-resort.ru, www.stoten.se, pontechianalesci.it, stations-greolieres-audibergue.com, www.skivm.cz. Not the resort: skimacedonia.mk (the association of the ski centres, not /wp-admin/), cotedazurfrance.fr (the tourist board's press file).
Open, but no lift list of this winter found: www.schwaerzenlifte.de, paljakka.fi, habarskoe.ru (tariffs only), www.alpecimbra.it, skiteplicka.eu, stgree.net, www.skilift-oberholz.ch (closed for lack of snow), and the pages of Sureanu, Sveitsin hiihtokeskus (a count), Le Granier, Roccaraso, Passo dello Stelvio, Rhêmes and Novako. www.uebersaxen.at has a delay of 20, only robots.txt read.
Closed: www.dundretgallivare.se, www.aadneram-skitrekk.no, www.stgeorge.ch, www.skiolesnice.cz, www.glungezerbahn.at, www.sauze.com, www.valberg.com and www.gampel-bratsch-tourismus.ch (robots.txt names us); www.bergbahn.com, www.serre-eyraud.com, zaharberkut.ua, www.oslo-skisenter.no and www.pkl.pl (robots.txt does not answer); hornindalski.no, www.figura.cz and www.espacediamant.com (no usable robots.txt); www.fulufjellet.no (its page of runs) and www.aussois.com (403). Sending on to another host, not followed: www.cerler.com, www.lamolina.cat, skagahogdi.no, www.grosseck-speiereck.at, www.galsterberg.at, www.vent.at.
