# Ratings shards (2026-12-15)

Each session owns one shard below; every mountain is on one list only.
Numbered-only maps of big resorts belong to the numbered-runs session; the held list from R1 (unreliable reads, broken joins, missing winter maps) to the held-maps session; Whistler, Banff Sunshine, Wolf Creek to their own session.

## Instructions for every shard

Start from branch claude/ratings-r1 (PR #490, about to merge): make your own branch claude/ratings-<shard> (shard name in lower case) from it, and merge origin/main into it once #490 is in. Open a GitHub issue first and one pull request at the end (do not merge it; no releases or tags). Read CLAUDE.md, docs/TRAIL_RATINGS.md, docs/MAP_CONFIG.md and tools/bulk/ratings-R1.md (method and held lists) first.

Aim for the most accurate result, not the cheapest. Usage is not limited. For each mountain, biggest first:
1. Find the best source: the resort's own current piste list or trail map (resort website, its PDF, winter.intermaps.com), then skimap.org (tools/skimap.py). Prefer a published list with names or numbers and colours over reading a drawing. If a site refuses automated clients, use another source; never fake a browser User-Agent.
2. Read it carefully. Use one reader agent at a time (model opus), open every tile and zoom in where text is small. Colour schemes: Europe uses blue/red/black (map_read.py notes --colour); Japan uses green/red/black (names may be Japanese: match against our map's names, name:ja and name:en). Numbered runs: use OpenStreetMap ref tags ("numbers" in the official json); otherwise match by position, using the named lifts on both maps as landmarks, and only record matches you are sure of.
3. Run ratings_finish.py, then tools/bulk/apply_official.py. Check its before/after summary: nothing may get easier on an unclear reading; look at every hidden named run or lift, and keep the piece if unsure.
4. Run the tests (tests/resorts, connections, cards) for that mountain. If the only failures come from hidden unnamed pieces, keep those pieces rather than dropping the mountain.
5. Push the passed map live: node tools/maps_r2.mjs push <id>. The owner has given standing approval.
6. Rebuild the index (python3 tools/build_index.py public/data), then commit and push after every mountain or two.
Keep your own log in tools/bulk/ratings-<shard>.md, with each mountain's result and each held one with its reason. Do not edit ratings-R1.md, so sessions do not clash. Rebuild public/data/index.json on merge conflicts.
Map files live in R2 (node tools/maps_r2.mjs pull <id>). CLAUDE.md rules apply: User-Agent weski-build, python3 -I for downloaded files, plain commit messages with no model names, ending with "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>". If you hit a rate limit, wait and continue. Keep going until your list is done.

When it is done, send one short plain-language summary to the parent session with send_message (session_id "@parent"). Include:
- mountains checked;
- runs made harder;
- mountains held, and why;
- the PR number.

## Shards

### Japan-1 (45)

nozawa-onsen furano kiroro gala-yuzawa-snow dynaland honokidaira hodaigi white-world-oze-iwakura oguna-hotaka aizu-kogen-daikura shiga-kogen-okushiga-kogen arai-snow shiga-kogen-yokoteyama minowa grand-sunpia-inawashiro biwako-valley miyagi-zao-shiroishi yuzawa-nakazato minakami-kogen hakuba-iwatake sapporo-kokusai-skiing sugadaira-taro hakuba-sanosaka-snow ojiro iox-arosa shiga-kogen-ichinose-family kusatsu-onsen 365-imajo-365 hakodate-nanae-snowpark charmant-hiuchi-snow 47-hakuba-47 chateraise-valley-koumi fukui-izumi hachimantai-panorama-are hida-funayama-snow-arkopia iwappara katashina-ogna-hotaka-snow megahiraonsen-megahira mt-t new-greenpia-tsunan owani-onsen-international shinshu-matsumoto-nomugitoge takamine-mountain-park togari-onsen yabuhara-kogen

### Japan-2 (45)

madarao-kogen-mountain hakuba-happo-one aomori-spring togakushi marunuma-kogen kandatsu-kogen-kandatsu-kogen-suki-ba myoko-suginohara zao-onsen sapporo-teine grandeco-snow takasu-snow-park meiho gransnow-okuibuki pippu-slopes-pippu-sukijo hachikogen blanche-takayama miyagi-zao-sumikawasu-snow-park asarigawa-onsen sanlaiva kuzuryu skypark-kurumayama-kogen-skypark adatara-kogen kitashiga-komaruyama-kitashiga-komaruyam washigatake jiigatake-snow tengendai-kogen shiga-kogen-nishidateyama okutadami-maruyama mount-racey sugadaira-kogen-davos-hill aizukogen-nango echo-valley-nagano-prefecture geihoku-kokusai hachimantai-shimokura iizuna-higashi-kogen iwate-kogen-snow-park koide minenohara-kogen naspa-garden-nasupa-suki-gaden okunakayamakogen palcall-tsumagoi-hotel shirakabako-royal-hill tambara-park wakasa-hyonosen-wakasa-hyonosen-suki-ba yuzawa-kogen

### Japan-3 (45)

tomamu kamui-links sahoro ishiuchi-maruyama hakuba-cortina sapporo-bankei osorakan-snow-park numajiri 2in1-shirakaba-2-in-1 muikamachi-hakkaisan yamaboku-wild-snow-park shiga-kogen-kumanoyu kashimayari-snow aizu-kogen-takahata sugadairakogen-pine-beak kawaba-kawaba-suki-ba prince-hotels-and-resorts-karuizawa hirugano-kogen fujimi-panorama norn-minakami snow-park-oze-tokura edelweiss miyagi-zao-shichikashuku hida-nagareha minami-furano katashina-kogen shiga-kogen-terakoya ani-mt-moriyoshi shirakaba-kogen-kokusai 191-yawata-highland-191 amihari-onsen fu-s-snow greenpia-onuma hakusan-senjo-onsen-seymour itoigawa-seaside-valley jeunesse-kurikoma kyowa-snow-park mizuho-highland nayoro-piyashiri osa sam-hakusan-ichirino snowcruse-onze tateyama-sanroku winghills-shiratori yuzawa-park-yuzawa-paku-suki-ba

### Italy-1 (51)

campiglio-dolomiti-di-brenta roccaraso-rivisondoli civetta nassfeld-mokrine pila bormio san-pellegrino-falcade sestriere zoncolan-concolan riserva-bianca belvedere-col-rodella-passo-pordoi bardonecchia aprica sansicario paganella-sciistica-andalo-fai-della-pag brentonico borovets sinaia buffaure-ciampac sulden alpe-cermis champorcher bansko lagazuoi-5-torri resort-bogovinje-municipality bardonecchia-jafferau kolasin-1450-kolasin-1450-rezort-1450 crevacol pamporovo gressoney-saint-jean verena-2000 passo-stelvio-stilfserjoch rucaski marmolada anilio-metsovo brusson san-vito-di-cadore straja auronzo malyovitsa poiana-brasov centar-ravna-planina-pale-center-ravna-p jochgrimm-passo-oclini pelion-agriolefkes-centre kranjska-gora san-vigilio 3-5-3-5-pigadia kartepe rein-in-taufers-riva-di-tures-rein-in-ta saint-gree-di-viola scistica-zum-zeri

### Italy-2 (51)

la-thuile latemar-dolomites kronplatz-plan-de-corones-kronplatz-plan center-kopaonik ponte-di-legno-passo-tonale folgarida-marilleva folgaria-sciistica-folgaria san-martino-di-castrozza-passo-rolle kayseri-erciyes arabba kaunertaler-gletscher tarvisio-tarvis artesina carezza alpe-lusia skiarea-san-domenico schnalstal brixen-plose-plose-di-bressanone-brixen krvavec ratschings-jaufen center-lavarone oc-bjelasnica-zoi-84 kolasin-1600 piani-di-bobbio-valtorta-skiarea sureanu forni-di-sopra scopello-alpe-di-mera lagorai rosskopf platak macugnaga-belvedere rittner-horn-corno-del-renon macugnaga-moro schwemmalm arena-platos chamois spiazzi-di-gromo vigo-di-fassa-ciampedie center-stara-planina muntele-mic antagnod harghita alpe-devero val-d-aveto kaimaktsalan elatohori center-brezovica pontechianale rhemes-notre-dame sciistica-ventasso-laghi tottis-vigla

### France-1 (46)

espace-diamant le-grand-massif estacion-de-esqui-y-montana-de-sierra-ne serre-chevalier foret-blanche-vars-risoul les-deux-alpes aramon-cerler val-cenis montgenevre la-molina peyragudes le-grand-bornand isola-2000 les-orres pal-arinsal font-romeu-pyrenees-2000-font-romeu la-bresse-hohneck la-norma queyras-molines-saint-veran le-collet-d-allevard guzet-neige bonneval-sur-arc les-karellis roc-d-enfer aussois pralognan-la-vanoise estacio-d-esqui-de-port-aine l-audibergue gerardmer lelex du-col-de-rousset pelvoux-vallouise la-feclaz queyras-ceillac font-d-urle-chaud-clapier reallon saint-leger-les-melezes le-chazelet queyras-arvieux chaillol-chalhol mont-serein la-bresse-lispach serre-eyraud le-granier laye les-entremonts

### France-2 (46)

grandvalira estacio-d-esqui-baqueira-beret pra-loup-1600 le-grand-domaine galibier-thabor la-clusaz super-besse valberg praz-de-lys-sommand le-lioran chamrousse-isere-13e89a la-rosiere le-sauze-1400-le-super-sauze-1700 les-7-laux les-angles-els-angles l-alpe-du-grand-serre metabief-mont-d-or puy-saint-vincent hirmentaz-les-haberes valfrejus montagnes-de-lans estacio-d-esqui-port-del-comte ordino-arcalis sainte-foy-tarentaise espace-cambre-d-aze aillon-margeriaz thollon-les-memises formigueres le-semnoz queyras-haut-guil-abries estacio-d-esqui-i-muntanya-vallter-2000 val-d-allos-le-seignus mijanes-donezan ascou mijoux-la-faucille sainte-anne-la-condamine estacio-de-muntanya-vall-de-nuria le-revard abondance saint-hilaire-du-touvet goulier-neige mont-saxonnex la-quillane col-de-marcieu la-poya-chamonix lus-la-jarjatte

### Switzerland-1 (40)

skiarena-andermatt-sedrun saint-luc-chandolin saas-fee bergbahnen-disentis scuol-motta-naluns corvatsch-furtschellas engelberg-titlis savognin elsigenalp arolla melchsee-frutt splugen-tambo jaun-gastlosen-bergbahnen la-fouly cari grusch-danusa les-marecottes nax-mont-noble vicheres-bavon la-forclaz nara bellwald gantrisch-gurnigel vals jeizinen rosswald san-bernadino-pian-cales adelboden-tschentenalp visperterminen grachen rothwald aeschiallmend avers charmey ebenalp-horn jaunpass la-berra oberholz-farner saint-george skilift-oberiberg

### Switzerland-2 (39)

obersaxen anzere burchen-torbel brigels-waltensburg-andiast-brigels-walt grindelwald-first murren-schilthorn leukerbad-torrent airolo-pescium schonried-saanenmoser-zweisimmen-st-step ovronnaz jakobshorn vercorin madrisa saas-grund betelberg schwarzsee les-pleiades saas-almagell-furggstalden-heidbodme wiriehorn les-paccots stoos brunni-holzegg-rotenflue meiringen-hasliberg kiental rinerhorn saint-cergue brunni-haggenegg leysin wolzenalp hohwald-beatenberg wispile-gstaad amden-arvenbuel bugnenets-savagnieres degersheim fideriser-heuberge kandersteg marbachegg rathvel sarn-heinzenberg

### Nordic-1 (41)

klappen rukatunturi-ruka tanndalen idre-himmelfjall hundfjallet klovsjo-storhogna beitostlen-skisenter nalovardo skimore-oslo borgafjallbackarna tahko funasdalen hiihtokeskus-ukkohalla safsen al-skisenter edsasdalen peuramaa vuokatinrinteet vallasen-hallandsas levin-hiihtokeskus-levi nybroberget narvikfjellet troms-alpinpark adneram-skitrekk gausta-skisenter paljakan-matkailu-ja-hiihtokeskus turufjell-skisenter budor-skitrekk gautefall-skisenter hallingskarvet-skisenter iso-syote ljosland-skisenter norefjell rros-alpinsenter-hummelfjell siglufjordur skagahgdi-skisenter skeikampen solheisen stavtjorn-alpin-aksjeselskap stryn-vinterski volda-skisenter

### Nordic-2 (41)

romme-alpin ramundberget kittelfjall vemdalsskalet bjorkliden trillevallen bjornrike laajavuori tarmaby riksgransen agnasbacken geilo-viken-5acf20 saariselka-laskuttelukeskus-sport-saaris storklinten blasjons-fjallanlaggning nasfjallet sveitsin-hiihtokeskus hiihtokeskus-himosvuori fulufjellet-alpinsenter blafjoll oslo-skisenter sjusjen-skisenter hornindal-skisenter dalirnir-tveir olos rldal-skisenter bortelid-skisenter gala-alpinsenter grong-skisenter harpefossen-skisenter klimpfjallsbackarna meraker-alpinsenter pallas-hiihtokeskus-pallas sauda-skisenter sirdal-skisenter skalafell sogndal-skisenter stafdalur strandafjellet-skisenter sunnmrsalpane-skiarena-fjellseter vradal-panorama

### Asia (60)

resort-xinjiang-uyghur-6230ab songhua-lake beidahu rosa-khutor yunding-secret-garden resort-hebei-958659 resort-hebei-504760 resort-murmansk changbaishan-international muju-deogyusan-muju-deogyusan nanshan resort-hebei-10ae86 yongpyong pheonix-park resort-hebei-c5960e gubaha sobolinaya fanpark-bobrovy-log gorny-vozdukh-mountain-air resort-heilongjiang-c1de4b resort-inner-mongolia-07484f resort-jilin-8ee1c9 shymbulak beijing-huaibei-international dombay resort-nizhny-novgorod solnechnaya-dolina-sunny-valley sorochany elysian-gangchon krasnaya-glinka novinki oi-qaragai resort-hebei-aad9d1 resort-liaoning-ab0f23 shijinglong beijing-yuyang-international resort-hebei-b2201b resort-hebei-d6b4a4 resort-khanty-mansi vivaldi-park-skiworld didveli resort-beijing-050860 resort-beijing-343375 resort-leningrad resort-sichuan-75041c resort-udmurt resort-xinjiang-uyghur-1d4e49 krasnoye-ozero tanay polytech resort-north-ossetia-alania resort-shanxi altay-alps base-chunkurchak edelweis kirpichiki mount-hermon-centro-de-esqui-monte-hermo resort-henan resort-sichuan-4bed4a tuutari-park

### Austria-1 (36)

zillertal-arena damuls-mellau gerlitzen-alpe groarltal-dorfgastein hochoetz-kuhtai see obergurgl-hochgurgl hochzillertal-hochfugen ehrwalder-alm kaprun-kitzsteinhorn-maiskogel hochzeiger hinterstoder lermoos-grubigstein shuttleberg-flachauwinkl-kleinarl kals-matrei bergbahnen-werfenweng galsterberg spieljoch-fugen rieseralm kappl steinplatte-winklmoosalm hoch-imst serlesbahnen golm galtur monte-popolo-eben-im-pongau vent hahnenkamm tannheim-neunerkopfle fussener-jochle-gran embergeralm kristberg-silbertal raggal grollerkopf-ubersaxen heutal schuttannen

### Austria-2 (36)

snow-space-salzburg planai-hochwurzen skiregion-dachstein-west katschberg-aineck schlick-2000 st-johann-in-tirol diedamskopf reiteralm sonnenkopf hauser-kaibling heuberg-arena-walmendingerhorn kasberg-grunau-almtal fageralm weinebene raurisertal filzmoos-neuberg niederalpl radstadt-altenmarkt brandnertal-brand-burserberg schetteregg graukogel fendels biberwier-marienberg kreischberg juwel-reith-im-alpbachtal pitztaler-gletscher groeck-speiereck sonntag-stein brunnalm-st-jakob ankogel-mallnitz hochkossen-unterberghorn monichkirchen-mariensee zoblen-schattwald hagenberg postalm weisee-gletscherwelt

### Central-1 (59)

bukowina fellhorn-kanzelwand sudelfeld-bayrischzell hochficht-bohmerwald park-snow-donovaly todtnauberg skiareal-benecko hundle-thalkirchdorf sollereck schwarzenlifte-eschach silichy spitzingsee-tegernsee haldenkopfle nebelhorn sipark-matraszentistvan zadni-telnice dolni-morava-sport-relax herlikovice kompleks-pilsko-jontek nad-nadrazim-belveder bila-bila certov-javorniky kubinska-hola skiareal-novako areal-kycerka destne-v-orlickych-horach kralicak novy-hrozenkov-vranca skiarena-steibis severni-svahy centrum-drozdovo karpacz-arena mitterdorf wintersport-arena-holzelfingen fajtuv-kopec oberwiesenthal winterwelt-rehefeld skiareal-strazne kasprowy-wierch nesselwang-alpspitzbahnen zacler-arrakis bankut-siklub centrum-kozinec eschenlohe-auf-der-rieder hochfelln hohenbogen jasenska-dolina javorovy-vrch kliny liftanlagen-oberwilhams makov mlade-buky resort-lviv skiareal-olesnice-v-orlickych-horach skilift-altenberg soszow stacja-narciarska-mae-ciche thaler-hohe vernar-studnicky

### Central-2 (58)

jasna-low-tatras skiareal-klinovec garmisch-classic janske-lazne-cerna-hora szczyrk-mountain ofterschwang-gunzesried grasgehren siarena-vibe-park groer-arber-velky-javor ifen slavske-zahar-berkut engstingen martinske-hole-zilina-065bb4 paseky-nad-jizerou skiarena-karlov bachledova-dolina geikopf hornerbahn-bolsterlang liepkalnis-lipowka bike-spicak bublava czarna-gora malino-brdo tanvaldsky-spicak bournak figura-praded malenovice sachty skizentrum-pfronten skiareal-horni-domky-lysa-hora hocheck-erlebnisberg-oberaudorf milzkalns tegelbergbahn zavazna-poruba-opalisko liptovska-teplicka-smreciny skiarena-fackovske-sedlo skiareal-kuncice zinkenlifte-durrnberg-hallein nagyvillam-sipalya-visegrad sonnenbuhl areal-premyslov buron cienkow familienparadies-kranzberg hochlitten-riefensberg immenstadt javorinka kampenwand kouty litmanova master-lesser-poland-voivodeship-eec299 nowa-osada skalanka skiareal-plesivec skiwelt-schoneck stacja-narciarska-laskowa-kamionna strbske-pleso tylicz

### Americas-Oceania-1 (28)

mount-buller whakapapa cerro-catedral nevis-range las-lenas cerro-bayo glencoe-mountain charlotte-pass porcupine-mountains-winter-sports-comple mount-cheeseman tahoe-donner-downhill estacion-esqui-antillanca saint-bruno loup-loup-bowl fox-peak roundhill-field hilltop hyland-hills badger-pass las-araucarias-formerly-llaima los-puquios ausblick-hill echo-valley-washington portillo woodward tiffindell de-du-mont-bellevue lecht-2090

### Americas-Oceania-2 (28)

thredbo la-parva coronet-peak corralco mount-hutt cerro-castor chapelco selwyn-snow porters hillberg detroit-mountain manganui howelson-hill snowland mount-lyford-alpine bryce mont-habitant maple-ridge divisadero-formerly-cerro-el-fraile little-hill dry-hill mount-dobson-field loveland-valley spring-mountain utah-olympic-park long-lake fox-hill valdelen


## Before you resume (2026-12-15)

- Names written in Japanese, Cyrillic, Hangul or Greek: `tools/official_ratings.py` used to drop every non-Latin
  letter, so such names all matched one another, and every run took the hardest rating on the list. The fix is on
  `claude/ratings-r2` (commit "Match run names written in Japanese, Cyrillic or with accents"). Merge or cherry-pick it
  before applying any list with such names, then re-apply any map with such names that was already pushed.
- Japanese PDFs need `apt-get install -y poppler-data`, or their labels come out blank. build_zones needs
  `pip install shapely`.
- Cloudflare's API allows 1,200 requests per 5 minutes, shared by every session and the GitHub checks. Pull only the
  maps you work on.
