import '@fontsource-variable/montserrat';
import '@fontsource-variable/nunito-sans';
import { Geo, nearestOnLine } from './geo.js';
import { fetchHeights, fetchCanopy, fetchLandcover } from './heights.js';
import { sameBuild, gridChanged, sharedClosures, takeClosures } from './mapstamp.js';
import { repairEdges } from './seam.js';
const noZ16 = new Set();
import { trailAt, hereNow } from './ontrail.js';
import { matchProblem, problemsAt, sentByMe, reportExtras, replyExtras } from './reportmatch.js';
import { daySummary, blockedPlaces, contribBody } from './contrib.js';
import { liftWaits, waitRows, currentWaits, waitJustNow, liftKey } from './waits.js';
import { Router, suggestMeetingPoint, DIFF_NAMES, TOLERANCE, GRADE_NAMES } from './routing.js';
import { loadLiveStatus, matchLive, shutIds, counts as liveCounts, STATE_LABEL, STATES, liveLocalTime } from './livestatus.js';
import { getOff, cueLine, Guide, Speaker } from './voice.js';
import { speedScale, speedColour } from './speedcolour.js';
import { Tracker, LiftSense, computeStats, smoothSpeed, ST } from './tracker.js';
import { MotionLock } from './motionlock.js';
import { TEST_TOOLS, savedTestMode, savedSimFree, savedFullLandscape } from './testtools.js';
import { esc, hexColor, groupCode } from './safetext.js';
import { avatarSvg } from './riderpic.js';
import { stepColor, stepLevel, overWarning, wayOnWarning, noWayOnWarning, walkNote, downNote, steepWalkWarning, hikeWarning, hikeText, gateNote, stepFigures, midSentence, onFoot, footText } from './routesteps.js';
import { pocketOffered, removePocket } from './pocket.js';
import { inPhoneApp } from './platform.js';
import { createDayVideo, dayPath } from './dayvideo.js';
import { createDayFiles } from './dayfilesui.js';
import { createSendDay } from './sendday.js';
import { ticksDue } from './ticks.js';
import { closeDay } from './dayend.js';
import { goodDay, markAsked, noteLaunch, readRate, shouldAsk, writeRate } from './rateprompt.js';
import { reopened } from './resume.js';
import { COLORS, ZONES, fmtAge, DEFAULT_ANTIALIAS } from './mapstyle.js';
import { LiveCard, cardContent, rideTimes } from './livecard.js';
// The 3D map (three.js) loads when the first mountain opens, not with the start screen.
let mapCodeP = null;
const mapCode = () => (mapCodeP ||= import('./map.js'));
import { Locator } from './location.js';
import { mergeAge, minorFromYear, isMinor } from './agesignal.js';
import { scheme, cls, runColor, runSym, runCss, runName, levelName, classesUsed } from './rating.js';
import { regionChoices, groupsOf, stateOn, toggleRegion, regionSummary, placeMatches, panelCount, sortPlaces, START_FILTERS, cleanStartFilters, PLACE_CHIPS, liftGroup, isGroomed, itemMatches, orderItems } from './filters.js';
import PASSES from './passes.json';
import { foldInfo } from './infofold.js';
import { radarCard, paintRadar, toggleRadar } from './radarview.js';
import { avalancheSlot, onAvalancheDrawn } from './avalanche.js';
import { webcamLink } from './webcams.js';
import { GroupClient, createGroup, createFamilyGroup, childCode } from './group.js';
import { qrSvg } from './qr.js';
import { FAMILY_NOTICE, FAMILY_NOTICE_V } from './familynotice.js';
import { sessions, kv, prefs, persist } from './store.js';
import { createLayersUi } from './layersui.js';
import { createBadges } from './badgesui.js';
import { sessionSummary } from './badges.js';
import { createCompare } from './compare.js';
import { createPowder } from './powderalerts.js';
import { loadList } from './forecast/watchlist.js';
import { canForecast } from './forecast/resorts.js';
import { forecastPoints } from './forecast/catalog.js';
import { FRAME, createDayPicture, trackParts } from './daypic.js';
import { dayHere, routeHere, trackHere, withFrame } from './frames.js';
import { riddenLines, shootDay } from './daymap.js';
import { loadWeather, loadSnowMap, loadHistory as loadSnowHistory, describeCode, hourIndex, skiNotes } from './weather.js';
import { COMING_SOON } from './resorts.js';
import { Clouds } from './clouds.js';
import { runCard, runRating, ratingNotes, pinPieces } from './runcard.js';
import { dragPanel, dragStops } from './drag.js';
import { parseLook, lookString, shownLook, hasFun, isBasic, SKIN, HAIR_COLORS, LENS, HAT_COLORS, PANTS, GEAR, HEADS, HAIRS, OUTFITS, TOPPERS, EYES, BACKS } from './look.js';
import { t, nameText, getLang, setLang, initialLang, watchPage, onLangChange, LANGS } from './i18n.js';
import { localizePlaces } from './mountainnames.js';
import { watchUpdates } from './update.js';
import { placeTr } from './placenames.js';
import { watchClearButtons, syncClear, scan as addClearButtons } from './clearfield.js';
import * as acct from './account.js';
import { createSettingSync } from './settingsync.js';
import { FREE_FORECAST_DAYS, canDownload, mountainFiles, mountainOfPath, tidyCache, localDay, planChoices, graphUrl, groupRoute, voiceOpen, voiceRequest } from './passrules.js';
import { say, setBehindInert, escapeAction, pillState, openDialog } from './a11y.js';
import { FC_SHEETS } from './forecast/sheets.js';
import { isUprightTablet } from './tablet.js';
import { debounce, pageRows, LIST_FIRST, LIST_STEP } from './listpage.js';
import { emergencyFor, mainNumber, telHref, fmtCoords, nearestLift, nearestRun, sourceHost } from './emergency.js';
import { watchFriends, watchMeet, watchSos, watchNav, watchSnapshot, unescapeHtml, TurnCues, watchLift, watchTurn, routeLine, faceKey } from './watchlink.js';
import { watchMap, WayUp, dayProfile } from './watchmap.js';
import { facePicture } from './softface.js';
import { FEEDBACK_TAGS, FEEDBACK_LABELS, FEEDBACK_MAX_AGE_DAYS, feedbackAsked, answerFeedback, flushFeedback } from './feedback.js';
import { createErrorNotes, appKind } from './errornotes.js';
import { RidePose, POSE, sharedSpeed } from './ridepose.js';
import { HeightFusion } from './height.js';
import { ActivityGate, activityFor, nearSkiing } from './activity.js';
import { BatteryWatch, shareLowBattery } from './battery.js';
import { CompassSmoother } from './compass.js';
import { inviteMessage, shareInvite } from './invite.js';
import { catchJoinLink, groupFull, keepJoinLink, takeJoinLink } from './joinlink.js';
import { createSensors, sensorOn, motionState } from './sensors.js';

const $ = (s) => document.querySelector(s);

/** Dark by default; light can be chosen in More. */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f5f7fa' : '#030b16');
}
applyTheme((() => { try { return JSON.parse(localStorage.getItem('weski:theme')) || 'dark'; } catch { return 'dark'; } })());

/**
 * Use the whole screen. An iPhone home-screen app with a see-through status bar reports a
 * viewport that is one status bar shorter than the screen, which left an unused strip at
 * the bottom; in that mode the real height is the screen's.
 */
// On a computer the app is shown as a phone-sized column (see "Phone shape" in styles.css). A tablet held upright
// (a touch screen 600 px or more across, no mouse) fills its screen instead, with panels kept to a readable width
// (html.tablet, "Tablets" in styles.css). A tablet turned sideways keeps the column; the iPad app stays upright, and
// Android tablets on Android 16 may rotate. The decision uses the device's screen, not the page size, so an
// on-screen keyboard shrinking the page cannot flip it; it is re-read only when the screen turns.
let tablet = isUprightTablet(window);
const COLUMN = window.matchMedia('(min-width: 600px) and (min-height: 541px), (min-width: 600px) and (hover: hover) and (pointer: fine)');
/** Whether the app is drawn as the phone-sized column (computers, tablets turned sideways). */
const column = () => COLUMN.matches && !tablet;
/** Panels that list results as you type: they keep one height while typing (see fitSheetToKeyboard). */
const LIST_SHEETS = new Set(['search', 'fcadd', 'closures']);
function fitScreen() {
  if (window.visualViewport && window.visualViewport.scale > 1.01) return;
  const portrait = window.innerHeight >= window.innerWidth;
  document.documentElement.classList.toggle('tablet', tablet);
  const h = column() ? Math.min(window.innerHeight - 32, 932)
    : navigator.standalone === true && portrait ? Math.max(window.innerHeight, screen.height) : window.innerHeight;
  document.documentElement.style.setProperty('--app-h', h + 'px');
}
COLUMN.addEventListener?.('change', fitScreen);
function screenTurned() { tablet = isUprightTablet(window); fitScreen(); }
screen.orientation?.addEventListener?.('change', screenTurned);
// Turned sideways, a phone shows "turn your phone upright" (iPhones cannot lock the page upright).
screen.orientation?.lock?.('portrait').catch(() => {});
fitScreen();
window.addEventListener('resize', fitScreen);
window.addEventListener('orientationchange', () => setTimeout(screenTurned, 250));
const STALE_S = 120;          // a friend's location older than this is "stale"
const PALETTE = ['#ff3b30', '#ff9f0a', '#ffd60a', '#34c759', '#00c7be', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff2d92', '#8e6e53'];

const S = {
  sheetBack: [], navFromSheet: false,   // the panels to go back through (the back arrow), and whether a tap came from a panel
  resort: null, geo: null, router: null, map: null, loc: null,
  profile: prefs.get('profile', null) || { id: randomId(), name: '', avatar: 'boy-ski', color: PALETTE[5] },
  units: prefs.get('units', 'imperial'),
  crumbsOn: prefs.get('crumbsOn', false), crumbScope: 'session',
  maxDiff: prefs.get('maxDiff', 2),
  unofficial: prefs.get('unofficial', false),
  uphill: prefs.get('uphill', 'normal'),   // uphill tolerance for directions: low | normal | high
  voice: prefs.get('voice', false),        // spoken directions
  closures: new Set(),
  place: null,              // the resort currently open (an entry of PLACES)
  testMode: savedTestMode(prefs),
  simFree: savedSimFree(),   // "Simulate free tier": lasts until the app is closed, so a pass never stays hidden by mistake
  showFps: prefs.get('showFps', false),
  fps120: prefs.get('fps120', false),
  landscape: prefs.get('landscape', true),
  smooth: prefs.get('smoothEdges', null),   // antialiasing: null = the default (on)
  me: null,                 // {x, y, lat, lon, heading, acc, t}
  pose: new RidePose(),     // skiing or standing, for the rider's figure (src/ridepose.js)
  height: new HeightFusion(),      // ground, GPS and barometer heights in one (#552, src/height.js)
  act: new ActivityGate(),         // the phone's motion activity (#552, src/activity.js)
  battery: new BatteryWatch(),     // low battery and power saving (#552, src/battery.js)
  compass: new CompassSmoother(),  // which way the skier faces (#552, src/compass.js)
  gpsMsg: '',
  group: null,              // {code, client, state, status}
  groupFresh: null,         // the code of a group just created here: its screen says "Your group is ready" until shared (#606)
  joining: null,            // {code, sharing, resume} while flying to the group's mountain
  sharing: false,
  tracker: null, session: null,
  nav: null,                // {target, route, problem, lastCalc}
  pin: null,
  tab: 'map', sheet: null,
  favs: new Set(prefs.get('favorites', [])), favOnly: false, nearMe: null,
  mf: { downloaded: false, checked: false, region: [], pass: '', vmin: 0, sort: START_FILTERS.sort }, mfReady: false, mfOpen: false, mfReg: false, mfCtry: new Set(),   // start-screen filters
  sf: { kind: 'all', cls: [], glade: false, groom: false, lit: false, lg: '' }, sfOpen: false,                      // filters of a mountain's own search
  player: null,
};

// the weather and ground layers on the 3D map: the button that unfolds the icons, and the panel (src/layersui.js)
const layersUi = createLayersUi({
  map: () => S.map, place: () => S.place, weather: () => S.wx, refresh: () => refreshWeather(false).catch(() => {}),
  pass: () => acct.hasPass(), upsell: (why) => upsell(why), busy: () => !!(S.nav || S.player), changed: () => {}, snowMap: loadSnowMap, geo: () => S.geo,
  fmt: { temp: (c) => fmtTemp(c), wind: (ms) => `${fmtWind(ms)} ${imp() ? 'mph' : 'km/h'}`, snow: (cm) => fmtSnow(cm), snowHour: (cm) => (cm > 0 && cm < (imp() ? 0.127 : 0.05) ? (imp() ? '<0.1 in' : '<0.1 cm') : imp() ? `${+(cm / 2.54).toFixed(1)} in` : `${+cm.toFixed(1)} cm`), rain: (mm) => (imp() ? `${+(mm / 25.4).toFixed(mm < 10 ? 2 : 1)} in` : `${+mm.toFixed(mm < 10 ? 1 : 0)} mm`), height: (m) => fmtVert(m), time: (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? 'a' : 'p'}`, day: (iso, i, far) => dayLabel(iso, i, far) },
});
// badges, comparing totals in a group and the picture of a day (#1015): src/badgesui.js, src/compare.js, src/daypic.js
const badges = createBadges({
  sessions, place: (id) => placeById(id), resortOf: (s) => resortOf(s), fmtVert: (m) => fmtVert(m), fmtDist: (m) => fmtDist(m), fmtDay: (day) => fmtLongDay(Date.parse(`${day}T12:00:00Z`), 'UTC'), toast: (m) => toast(m, 5000),
  quiet: () => !!S.session || !isHidden('#mlock') || (S.me?.speed || 0) > 1.5,
  changed: () => { if (['history', 'session', 'badges'].includes(S.sheet)) renderSheet(); compare.sync(); },
});
const compare = createCompare({
  age: () => isMinor(prefs.get('minor', null)),
  prefs, group: () => S.group, myId: () => myId(), place: () => S.place, days: () => badges.days(), fmtVert: (m) => fmtVert(m),
  live: () => (S.session && S.tracker ? sessionSummary({ ...S.session, stats: S.tracker.stats }, S.place) : null),
});
const dayPicture = createDayPicture({ data: (id) => dayPictureData(id), redraw: () => { if (S.sheet === 'daypic') renderSheet(); }, toast: (m) => toast(m, 5000), inApp: inPhoneApp() });
const dayVideo = createDayVideo({ data: (id) => dayVideoData(id), redraw: () => { if (['dayvideo', 'session'].includes(S.sheet)) renderSheet(); }, back: (id) => openSheet('session', id), toast: (m) => toast(m, 5000), say: (m) => say($('#sr-status'), m), awake: (on) => { S.filming = on; return on ? wakeLock() : releaseWake(); }, inApp: inPhoneApp() });
prefs.set('profile', S.profile, true);   // made by the app, not the skier's change (#488)

// ---------- settings that follow the account (#488, src/settingsync.js): signed in, a change is sent to the account
// and another phone takes it on sign-in or at start-up; newest wins. Signed out, nothing is sent.
const settingSync = createSettingSync({
  prefs, signedIn: () => acct.signedIn(), apply: settingsArrived,
  api: { get: acct.getSettings, put: acct.putSettings },
  ageOk: () => prefs.get('ageGate', null) === 'ok',   // opt-ins are switched on only where the age check passed
});
prefs.onChange = (k) => settingSync.changed(k);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') settingSync.flush(); });
/** Values from the account arrived: show them (they are already in prefs). */
function settingsArrived(keys) {
  const has = (k) => keys.includes(k);
  if (has('profile')) {
    S.profile = prefs.get('profile', S.profile);
    S.group?.client.updateProfile(sentProfile(S.group.state?.kid && S.group.client.profile?.name));
    if (S.me && S.map?.me) S.map.setMe({ ...S.map.me, avatar: myAvatar(), color: S.profile.color });
  }
  for (const [k, f] of [['units', 'units'], ['maxDiff', 'maxDiff'], ['uphill', 'uphill'], ['voice', 'voice'], ['unofficial', 'unofficial'], ['showFps', 'showFps'], ['fps120', 'fps120'], ['smoothEdges', 'smooth'], ['landscape', 'landscape']]) {
    if (has(k)) S[f] = prefs.get(k, S[f]);
  }
  if (has('units')) showUnits();
  if (has('fps120') && S.map) S.map.maxFps = S.fps120 ? 120 : 60;
  if (has('showFps')) fpsReadout();
  if (has('theme')) applyTheme(prefs.get('theme', 'dark'));
  if (has('lang')) setLang(prefs.get('lang', 'en'), false).catch(() => showUpdateBar());
  if (has('startFilters') && S.mfReady) { restoreStartFilters(); if (!$('#start').classList.contains('hidden')) renderResortList(); }
  if (S.nav && ['maxDiff', 'uphill', 'unofficial', 'fitGroup'].some(has)) recalcNav(true);
  renderChrome(); renderSheet();
}

// ---------- app error notes (#317, src/errornotes.js): a short private note to the owners when something breaks on a
// phone. Never a position, email, account or group. Off in local development unless local storage "weski:errorNotes"
// is "1", and off in preview builds with the test tools.
const errorNotes = createErrorNotes({
  enabled: import.meta.env.DEV ? (() => { try { return localStorage.getItem('weski:errorNotes') === '1'; } catch { return false; } })() : !TEST_TOOLS,
  context: () => ({ screen: currentScreen(), v: import.meta.env.VITE_APP_BUILD || 'unknown', resort: S.place?.id || '', app: appKind() }),
  send: (note) => fetch('/api/client-error', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(note) }),
});
errorNotes.listen(window);
/** The screen an error happened on, for its note: "start", "tab:map", "sheet:more"... */
function currentScreen() {
  const start = $('#start');
  const where = start && !start.classList.contains('hidden') ? (S.sheet ? 'start:' + S.sheet : 'start') : S.sheet ? 'sheet:' + S.sheet : 'tab:' + S.tab;
  return String(where).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 32);
}

function randomId() {
  const a = crypto.getRandomValues(new Uint8Array(12));
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ---------- formatting
const imp = () => S.units === 'imperial';
/** Smooth edges (antialiasing) on the 3D map: the user's choice, or automatic. */
const smoothEdges = () => S.smooth ?? DEFAULT_ANTIALIAS;
const fmtSpeed = (ms) => (imp() ? ms * 2.23694 : ms * 3.6).toFixed(ms * 2.2 >= 99.5 ? 0 : 1);
const speedUnit = () => (imp() ? 'mph' : 'km/h');
const fmtDist = (m) => (imp() ? (m < 300 ? `${Math.round(m * 3.28084)} ft` : `${(m / 1609.34).toFixed(m < 16093 ? 1 : 0)} mi`) : m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`);
const distParts = (m) => (imp() ? [(m / 1609.34).toFixed(1), 'mi'] : [(m / 1000).toFixed(1), 'km']);
const vertParts = (m) => (imp() ? [Math.round(m * 3.28084).toLocaleString(), 'ft'] : [Math.round(m).toLocaleString(), 'm']);
const fmtVert = (m) => vertParts(m).join(' ');
const fmtDur = (sec) => { const s = Math.round(sec), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}h ${m}m` : m ? `${m} min` : `${s}s`; };
const fmtClock = (x) => new Date(x).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
const fmtDate = (x) => new Date(x).toLocaleDateString(locale(), { weekday: 'short', month: 'short', day: 'numeric' });
const fmtLongDay = (x, timeZone) => new Date(x).toLocaleDateString(locale(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone });
/** Dates and times in the app's language (the phone's own format when that is the same language). */
const locale = () => { const l = getLang(); return (navigator.language || '').slice(0, 2) === l ? navigator.language : l; };

function toast(msg, ms = 3200) {
  const t = $('#toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.add('hidden'), ms);
}

// ---------- resorts
let PLACES = [];            // every resort in the picker; the ones with `available` have a built map
const fetchOk = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r; });
let CARDS = {};           // resort id -> {made} for the picture made from our own 3D map (tools/mountain_cards.mjs)
async function loadPlaces() {
  if (PLACES.length) return;
  const relist = () => { if (!$('#start').classList.contains('hidden')) renderResortList(); };
  fetch('/photos/cards.json').then((r) => (r.ok ? r.json() : {})).then((p) => { CARDS = p; relist(); }).catch(() => {});
  const built = await fetchOk('/data/index.json').then((r) => r.json());
  const have = new Set(built.map((r) => r.id));
  // a coming-soon entry is left out once a built mountain has its id or sits within 15 km (built under another id)
  const near = (r) => built.some((b) => Math.hypot((b.lat - r.lat) * 111, (b.lon - r.lon) * 111 * Math.cos(r.lat * Math.PI / 180)) < 15);
  PLACES = [...built.map((r) => ({ ...r, available: true })), ...COMING_SOON.filter((r) => !have.has(r.id) && !near(r))];
  localizePlaces(PLACES, getLang());
  restoreStartFilters();
}

/** The start screen's filters and order come back as the skier left them (#544; search text is not kept). A pass or
 *  region that no longer exists is dropped (src/filters.js cleanStartFilters). Needs PLACES for the regions. */
function restoreStartFilters() {
  const { fav, ...mf } = cleanStartFilters(prefs.get('startFilters', null), { passes: PASSES.passes.map((p) => p.key), regions: regionChoices(PLACES) });
  S.favOnly = fav;
  Object.assign(S.mf, mf);
  S.mfReady = true;
}
/** Keep the filters for next time; only once they were restored, so an early drawing cannot overwrite them. */
function saveStartFilters() {
  if (!S.mfReady) return;
  const v = { fav: !!S.favOnly, ...S.mf };
  if (JSON.stringify(prefs.get('startFilters', null)) !== JSON.stringify(v)) prefs.set('startFilters', v);
}
const placeById = (id) => PLACES.find((r) => r.id === id);
// Ski days in from other apps and out as files (#1024)
const dayFiles = createDayFiles({
  sessions, places: () => PLACES, here: () => (S.place && S.resort && S.geo ? { id: S.place.id, geo: S.geo, resort: S.resort } : null), inApp: inPhoneApp(),
  saved: () => { S.allDays = null; return loadHistory(); }, redraw: () => { if (S.sheet === 'history' || S.sheet === 'session') renderSheet(); },
  toast: (m) => toast(m, 5000), modal: (html) => showModal(/* safe: made in src/dayfilesui.js */ html), closeModal: () => hideModal(), fmtDate: (x) => fmtDay(x),
});
// One saved day to Strava or Apple Health (#1056)
const sendDay = createSendDay({
  sessions, place: (s) => dayFiles.place(s), acct, saved: () => { S.allDays = null; return loadHistory(); },
  redraw: () => { if (S.sheet === 'history' || S.sheet === 'session') renderSheet(); }, toast: (m) => toast(m, 6000),
  modal: (html) => showModal(/* safe: made in src/sendday.js */ html), closeModal: () => hideModal(), signIn: () => openSheet('pass'),
  rides: () => parseLook(S.profile.avatar).ride, native: () => window.SkiWithMeStrava || null, health: () => window.SkiWithMeHealth || null,
});
/** Settings that belong to one mountain (closures, saved routes, tracks...) are stored per resort. */
const pkey = (k) => `${k}:${S.place.id}`;
const resortOf = (session) => session.resort || 'jay-peak'; // sessions saved before multi-resort were all Jay Peak
/** The open map, for moving something saved on an earlier map of this mountain (src/frames.js). */
const hereMap = () => ({ resort: S.resort, geo: S.geo });

// ---------- boot
let mapP = null, mapId = null, mapBuild = 0, ticking = false;

// While the globe turns toward a mountain picked on the start screen, building that mountain's 3D map (seconds of
// main-thread work on a big resort: meshes, lifts, buildings, shaders) waits, or the turn freezes partway. The files
// still download and the ground is still worked out in the background worker meanwhile. The wait ends when the turn
// ends, when Ski Here is tapped, when another mountain is opened, or after 4 s. Back on the card keeps it waiting
// (the globe is turning away again) until the mountain is picked again or another one is opened.
let mapGate = null;
function holdMapBuild(until) {
  openMapGate();                                // a build already waiting re-checks and waits on the new gate
  let open;
  const g = { p: new Promise((r) => { open = r; }) };
  g.open = () => { clearTimeout(g.timer); if (mapGate === g) mapGate = null; open(); };
  g.timer = setTimeout(g.open, 4000);
  // let the globe's last frame of the turn reach the screen before the heavy work starts
  Promise.resolve(until).then(() => requestAnimationFrame(() => setTimeout(g.open, 0)), g.open);
  mapGate = g;
}
function openMapGate() { mapGate?.open(); }
/** Back from the card: the globe turns away, so do not build now (its turn would never "arrive"). */
function keepMapGate() { if (mapGate) { clearTimeout(mapGate.timer); mapGate.timer = null; } }

/** Open a resort: load its data and build its 3D map (replacing any other mountain that was open). */
function initMap(id) {
  // the same mountain again keeps its map, unless the map turned out older than its directions data (see loadGraph)
  if (mapP && mapId === id && !(S.mapOutdated && !S.session)) return mapP;
  const prev = mapP;
  openMapGate();                                // a build of another mountain waiting for the globe gives up now
  mapId = id;
  const build = ++mapBuild;
  return (mapP = (async () => {
    if (prev) await prev.catch(() => {});
    await loadPlaces();
    const pl = placeById(id);
    if (!pl?.available) throw new Error('no map for ' + id);
    const resortP = fetchOk(`/data/${id}/resort.json`).then((r) => r.json());
    const graphP = fetchGraph(id).catch(() => null);   // directions data, asked for with the map files and compared below
    let [{ SkiMap }, resort, buf, sur, canopy, landcover] = await Promise.all([
      mapCode(),
      resortP,
      fetchHeights(`/data/${id}/terrain`, resortP.then((R) => R.grid), undefined, noZ16),
      fetchHeights(`/data/${id}/surround`, resortP.then((R) => R.surround), undefined, noZ16).catch(() => null),
      fetchCanopy(`/data/${id}/canopy`),         // real tree cover; older maps have none and keep the old trees
      // what covers the land around the map (forest, fields, water), for maps built with it
      // (tried for every map: a map without one answers "not found" and keeps its plain surroundings)
      fetchLandcover(`/data/${id}/landcover`),
    ]);
    if (mapBuild !== build) return;                 // another resort was picked while this one was loading
    // The map saved on the phone can be older than the directions data from the server (the mountain was rebuilt):
    // take the newer map from the server, so the two never mix (#204).
    const pre = await graphP;
    if (pre?.graph && !sameBuild(resort, pre.graph)) {
      const fresh = await fetch(`/data/${id}/resort.json`, { cache: 'reload' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (fresh && sameBuild(fresh, pre.graph)) {
        if (gridChanged(fresh, resort)) {
          const reload = (u) => fetch(u, { cache: 'reload' });
          buf = await fetchHeights(`/data/${id}/terrain`, fresh.grid, reload, noZ16);
          sur = await fetchHeights(`/data/${id}/surround`, fresh.surround, reload, noZ16).catch(() => null);
        }
        resort = fresh;
      }
      if (mapBuild !== build) return;
    }
    const heights = new Uint16Array(buf);
    repairEdges(heights, resort.grid.nx, resort.grid.ny);   // a few maps have a broken outermost row (src/seam.js)
    // the ground's heavy set-up runs in a background worker, so the screen does not freeze while it is worked out
    const prep = await SkiMap.prepare(resort, { h: heights }, { landscape: S.landscape });
    if (mapBuild !== build) return;
    while (mapGate) { await mapGate.p; if (mapBuild !== build) return; }   // see holdMapBuild
    // built a step at a time, a frame drawn between steps, so the globe and clouds never freeze (SkiMap.create)
    const geo = new Geo(resort, heights);
    const map = await SkiMap.create($('#map'), resort, geo, sur ? new Uint16Array(sur) : null, canopy,
      { prep, antialias: smoothEdges(), landscape: S.landscape, fullLandscape: savedFullLandscape(prefs), landcover, cancelled: () => mapBuild !== build, paused: !!globe });
    if (!map) return;
    const q0 = S.map?.q || 0;   // keep the quality step the phone settled on at the last resort
    if (S.map) {                              // leaving the previous mountain
      S.loc?.setSim(false); S.loc?.stop();
      S.map.dispose();
      S.map = null;
    }
    S.place = pl;
    S.resort = resort;
    S.geo = geo;
    S.router = null;
    S.graphP = loadGraph(id, pre || undefined);
    S.closures = new Set(prefs.get(pkey('closures'), id === 'jay-peak' ? prefs.get('closures', []) : []));
    S.me = null; S.pose.reset(); S.height.reset(); S.pin = null; S.nav = null; S.wx = null; S.history = null; S.historyLoaded = false; S.crumbRec = null;
    S.hasCanopy = !!canopy; S.hasLandcover = !!landcover;
    S.map = map;
    if (import.meta.env.DEV) window.__map = S.map;   // for local browser checks only
    S.map.maxFps = S.fps120 ? 120 : 60;
    if (q0) S.map.setQuality(q0);
    fpsReadout();
    S.map.setUnits(S.units);
    S.map.setClosures(S.closures);
    S.live = null; S.liveMatch = null; S.liveShut = new Set(); S.liveAt = 0; refreshLive(true);
    S.map.setSaver(saverOn());
    S.map.onTap(onMapTap);
    S.sense = new LiftSense(resort.lifts, S.geo); S.lift = null; S.hereRun = null;
    S.mlock = new MotionLock(resort.lifts); setMotionLock(false);
    S.loc = new Locator(S.geo, onFix, (m) => { S.gpsMsg = m; renderChrome(); if (m.startsWith('Location is blocked')) toast(m, 7000); });
    if (S.testMode) S.loc.setSim(true);
    prefs.set('lastResort', id);
    markOpened(id);
    try { S.tracksSaved = (await kv.get(pkey('tracks'))) || []; } catch { S.tracksSaved = []; }
    S.wx = null; layersUi.reset();   // before anything is drawn: the last mountain's layer is not this one's
    renderChrome();
    refreshWeather(false).catch(() => {});
    await recoverSession();
    if (S.crumbsOn) { startCrumbs(resumeOffered()); loadHistory(); }
    applySaver();
    if (!ticking) { ticking = true; setInterval(tick, 1000); }
    window.skiwithme = S; // handy for debugging from the Safari console
    flushContrib().catch(() => {});
    S.waitsPub = null; loadWaits(id).catch(() => {});
    askLiftWaits();
    flushFeedback(prefs).catch(() => {});
  })().catch((e) => { if (mapBuild === build) { mapP = null; mapId = null; } throw e; }));
}

/** Ask the server for a mountain's directions data: {graph}. Throws when it fails. */
async function fetchGraph(id) {
  const r = await fetch(graphUrl(id), { credentials: 'same-origin' });
  if (!r.ok) throw new Error(String(r.status));
  return { graph: await r.json() };
}

/** Directions data, free for everyone.
 *  pre: an answer from fetchGraph already in hand (opening a mountain asks for it with the map files). */
async function loadGraph(id, pre) {
  const R = S.resort;
  if (R.graph) { S.router = new Router(R, S.geo); return; }        // local preview: the map file still holds it
  try {
    const got = pre || await fetchGraph(id);
    if (S.resort !== R) return;                                       // another mountain was opened meanwhile
    if (!sameBuild(R, got.graph)) {
      // The map on screen and the directions data are from different builds (the mountain was rebuilt while it was
      // open): never combine them. Refresh the saved map, so the mountain opens with the new one next time.
      S.router = null; S.mapOutdated = true;
      fetch(`/data/${id}/resort.json`, { cache: 'reload' }).catch(() => {});
      return;
    }
    S.mapOutdated = false;
    S.router = new Router({ ...R, graph: got.graph }, S.geo);
  } catch { S.router = null; }
}

/** Is the directions data here? Tries once more when it did not load, and says so when it still does not. */
async function needRouter() {
  if (!S.router) await S.graphP;
  if (!S.router) { S.graphP = loadGraph(S.place.id); await S.graphP; }
  if (S.router) return true;
  if (S.mapOutdated) toast(t('This mountain’s map was just updated. Leave and open the mountain again to use directions.'), 6000);
  else toast('Directions could not load. Check your connection and try again.');
  return false;
}

/** "Simulate free tier": this phone acts as if it had no pass. */
function setSimFree(on) {
  S.simFree = !!on; acct.setSimFree(S.simFree);
  try { if (S.simFree) sessionStorage.setItem('weski:simFree', '1'); else sessionStorage.removeItem('weski:simFree'); } catch { /* private mode */ }
  if (!voiceOn()) speaker.stop();   // the route itself stays
  lookChanged();
  const rc = $('#resort-card'), rp = rc?.dataset.id && placeById(rc.dataset.id);
  if (rp) rc.innerHTML = resortCard(rp);   // its Download button carries the Pass badge
  renderChrome(); renderAcctChip(); renderSheet();
}

/** After an Apple or Google sign-in (or adding one as a way to sign in): the answer, then a pass to buy if one was waiting. */
async function afterProvider(r, mode) {
  if (!r.ok) { toast(t(SIGNIN_BACK[r.reason] || r.error || 'Could not sign in.'), 5000); renderSheet(); return; }
  if (mode === 'add') { toast(t('Added.')); renderSheet(); return; }
  S.signin = null; toast('Signed in.');
  await afterPassChange(); renderAcctChip(); renderSheet();
  let plan = S.buyAfter;
  try { plan ||= sessionStorage.getItem('weski:buyAfter'); sessionStorage.removeItem('weski:buyAfter'); } catch { /* private mode */ }
  if (plan && !r.linkOffer) { S.buyAfter = null; buyPlan(plan); } else if (!r.linkOffer) backToGroup();
}

/** After signing in or out, or buying: ask the server again and show what the pass unlocks. */
async function afterPassChange() {
  await acct.refreshMe();
  settingSync.sync().catch(() => {});   // just signed in: take the account's settings, or give it this phone's
  if (S.simFree && acct.account()?.pass?.active) setSimFree(false);   // a pass just bought or redeemed is never hidden
  if (S.wx?.data && acct.hasPass() && !('outlook' in S.wx.data)) refreshWeather(false).catch(() => {});   // days 8 to 15 come with the pass
  watchPassEnd();
  powder.sync().catch(() => {});   // signed out: the evening notification stops here too
}

/** When a pass ends while the app is open (a Day pass at midnight), go back to the free tier at that moment.
 *  Called whenever the server has answered about the pass, so my rider follows that answer here too. */
let passEndTimer = 0;
function watchPassEnd() {
  lookChanged();
  clearTimeout(passEndTimer);
  const me = acct.account(), until = me?.pass?.until;
  if (!acct.config().paywall || !acct.passActive(me) || !until) return;
  const wait = until - Date.now() + 1000;
  if (wait > 0 && wait < 2 ** 31 - 1) passEndTimer = setTimeout(() => afterPassChange().then(() => { renderChrome(); renderAcctChip(); renderSheet(); }), wait);
}

function bootFailed(e) {
  console.error(e);
  // a phone that is simply offline is not a fault worth a note
  if (navigator.onLine !== false) errorNotes.report('map', e);
  const msg = navigator.onLine === false
    ? 'You are offline and the map has not been downloaded on this phone yet. Connect once to load it.'
    : 'Could not load the map. Check your connection and reopen.';
  if ($('#splash-msg')) $('#splash-msg').textContent = msg; else toast(msg, 8000);
}

function hideSplash() {
  const sp = $('#splash');
  if (!sp) return;
  sp.classList.add('done');
  setTimeout(() => sp.remove(), 600);
}

// ---------- terms and safety agreement
// Shown before anything else until agreed. Asked again when the terms change (TERMS_V, the date on the legal pages),
// after a year, or whenever this phone has no record of it (cleared data, new phone, a browser that dropped it).
const TERMS_V = '2027-01-01', CONSENT_MAX_MS = 365 * 864e5;
function consentOk() {
  const c = prefs.get('consent', null);
  return !!c && c.v === TERMS_V && Date.now() - c.at < CONSENT_MAX_MS;
}
function showConsent() {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.id = 'consent';
    el.innerHTML = `<div class="consent-box" role="dialog" aria-modal="true" aria-labelledby="consent-h">
      <img src="/icons/icon-192.png" alt="" class="consent-logo" />
      <h2 id="consent-h">Before you ski</h2>
      <p>SkiWithMe is a guide, not a safety device. Maps, ratings, closures and directions can be wrong or out of date, and GPS can be off by tens of metres.</p>
      <ul class="ticks"><li>Resort signs, ropes, closures and ski patrol always come first.</li><li>Ski only terrain within your ability. A route can include runs harder than you chose when there is no other way.</li><li>${phoneRule()}</li><li>Your battery and signal can fail: know how to get down without the app.</li></ul>
      <p>Phone sensors (motion, compass, barometer and battery) are on from the start to make your tracking more accurate. Their readings stay on this phone; your group sees only a “battery low” warning. Turn any of them off in More → Appearance &amp; advanced.</p>
      <p class="consent-links"><a href="/legal/terms" target="_blank" rel="noopener noreferrer">Terms</a> · <a href="/legal/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a> · <a href="/legal/refunds" target="_blank" rel="noopener noreferrer">Refunds</a> · <a href="/about" target="_blank" rel="noopener noreferrer">About</a> · <a href="mailto:hello@builtbyroger.app" translate="no">hello@builtbyroger.app</a></p>
      <label class="consent-tick"><input type="checkbox" id="f-consent" /><span>I have read and agree to the Terms of Use and the Privacy Policy, including the assumption of risk.</span></label>
      <button class="btn" id="consent-ok" disabled>I understand and agree</button></div>`;
    document.body.appendChild(el);
    const dlg = openDialog(el.querySelector('.consent-box'));
    const tick = el.querySelector('#f-consent'), ok = el.querySelector('#consent-ok');
    tick.addEventListener('change', () => { ok.disabled = !tick.checked; });
    ok.addEventListener('click', () => {
      if (!tick.checked) return;
      prefs.set('consent', { v: TERMS_V, at: Date.now() });
      dlg.close();
      el.remove();
      acct.syncConsent(TERMS_V).catch(() => {});
      resolve();
    });
  });
}

async function boot() {
  try { await loadPlaces(); } catch (e) { bootFailed(e); return; }
  if (!consentOk()) { hideSplash(); await showConsent(); }
  if (inPhoneApp()) noteLaunch();   // the first app start never asks for a rating (src/rateprompt.js)
  prefs.set('simFree', false);   // older versions kept the simulation on between launches
  startWatch();
  acct.setSimFree(S.simFree);
  const acctReady = S.acctReady = acct.loadConfig().then(() => acct.refreshMe()).then(() => { acct.syncConsent(TERMS_V).catch(() => {}); settingSync.sync().catch(() => {}); tidyMaps(); watchPassEnd(); renderAcctChip(); if (S.sheet === 'more' || S.sheet === 'pass') renderSheet(); powder.sync().catch(() => {}); });
  {
    const q = new URLSearchParams(location.search);
    if (q.has('signedin') || q.has('signin')) {
      toast(q.has('signedin') ? 'Signed in.' : t(SIGNIN_BACK[q.get('signin')] || 'That sign-in link has expired or was used. Ask for a new one.'), 5000);
      q.delete('signedin'); q.delete('signin');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    }
    // back from Apple's or Google's sign-in page on the website (#625): finish with the single-use code
    const auth = q.get('auth');
    if (auth) {
      q.delete('auth');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
      acctReady.then(() => acct.finishHandoff(auth)).then((r) => { if (r.ok && acct.account()?.linkOffer) openSheet('pass'); return afterProvider(r, r.ways ? 'add' : 'in'); }).catch(() => toast('Check your connection and try again.'));
    }
  }
  // back from Strava on the website (#1056)
  {
    const q = new URLSearchParams(location.search), code = q.get('strava'), state = q.get('st');
    if (code) {
      q.delete('strava'); q.delete('st');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
      acctReady.then(() => sendDay.finish(code, state)).catch(() => toast(t('Check your connection and try again.')));
    }
  }
  // the child code from a parent's QR code, scanned with the phone's camera (#534)
  const kidLink = childCode(new URLSearchParams(location.search).get('child'));
  if (kidLink) history.replaceState(null, '', location.pathname);
  const ageChecked = storeAgeCheck().catch(() => {});
  acctReady.then(finishUnder13).catch(() => {});
  // opened from a powder notification (public/sw.js): the Forecast, over the start screen or the map
  const q = new URLSearchParams(location.search), alertTap = q.get('open') === 'forecast';
  if (alertTap) history.replaceState(null, '', location.pathname);
  const showAlert = () => { if (alertTap) acctReady.catch(() => {}).then(() => openForecastFromAlert()); };
  // Straight to the map when rejoining a group (you're mid-ski-day) or when asked to skip.
  const back = takeReopen(), saved = reopened(prefs.get('group', null), !!back);
  if (saved) prefs.set('group', saved);
  if (!kidLink && (saved || back || q.has('skip'))) {
    const want = (saved && saved.resort) || back?.resort || q.get('skip') || 'jay-peak';
    try {
      await initMap(placeById(want)?.available ? want : 'jay-peak');
      hideSplash();
      if (saved) ageChecked.then(() => { const cur = prefs.get('group', null); if (cur) joinGroup(saved.code, saved.sharing, true, saved.resume, saved.nick ? { nick: saved.nick } : null); });
      if (back?.resort === want) restoreAfterReload(back, acctReady);
      else if (q.has('forecast')) { forecastHere(q.get('skip')); openSheet('forecast'); }   // the forecast link of a mountain's public page (#1022)
      showAlert();
      if (back?.group && !S.group && !acct.account()?.linkOffer) openSheet('group');
    } catch (e) { bootFailed(e); }
    return;
  }
  try {
    await openStart(); hideSplash();
    if (kidLink) childJoin(kidLink);
    showAlert();
    if (!alertTap) acctReady.then(() => powder.check()).catch(() => {});
  } catch (e) {
    // The globe is a nicety: if it can't load, go straight to the last mountain.
    console.warn('start screen unavailable', e);
    $('#start').classList.add('hidden');
    const last = prefs.get('lastResort', 'jay-peak');
    try { await initMap(placeById(last)?.available ? last : 'jay-peak'); hideSplash(); if (kidLink) childJoin(kidLink); } catch (err) { bootFailed(err); }
  }
}

/** Put back the dropped pin and the directions that were showing before Reload was tapped. */
async function restoreAfterReload(back, acctReady) {
  const pin = back.pin;
  if (pin && Number.isFinite(pin.x) && Number.isFinite(pin.y)) { S.pin = pin; S.map.setPin(pin); }
  const tg = back.nav;
  if (!tg || !['poi', 'pin', 'meet', 'friend'].includes(tg.type)) return;
  if (tg.type === 'poi' && !S.resort.pois[tg.id]) return;
  if (tg.type === 'pin' && !S.pin && !Number.isFinite(tg.x)) return;
  if ((tg.type === 'meet' || tg.type === 'friend') && !S.group) return;
  await acctReady.catch(() => {});            // the voice needs to know about the pass
  if (!S.nav && S.place?.id === back.resort) startNav(tg);
}

// ---------- start screen (globe + resort picker)
let globe = null, clouds = null;
/** Show the globe. With `from` (a resort) it starts on the ground there, hidden, ready to pull back. */
/** The list keeps room at its bottom for the Join Group / Forecast bar, which stays put over it. */
let actsWatch = null;
function watchStartActs() {
  const a = $('#start > .start-actions');
  if (!a || actsWatch) return;
  const set = () => { if (a.offsetHeight) { $('#start').style.setProperty('--acts-h', a.offsetHeight + 'px'); startGeomLast = null; } };
  actsWatch = typeof ResizeObserver === 'function' ? new ResizeObserver(set) : null;
  actsWatch?.observe(a); set();
}

async function openStart(from = null) {
  watchStartActs();
  const el = $("#start");
  S.allDays = null;   // re-read saved days next time History is shown
  const [{ Globe }, meta, bin] = await Promise.all([import('./globe.js'), fetchOk('/data/globe.json').then((r) => r.json()), fetchOk('/data/globe.bin').then((r) => r.arrayBuffer()), loadPlaces()]);
  el.classList.toggle('prep', !!from);          // laid out but invisible until the map has flown out
  el.classList.toggle('fade', !!from);
  el.classList.remove('focus');
  el.classList.remove('hidden');
  $('#resort-card').classList.add('hidden');
  showStartPanel();
  $('.start-top').classList.remove('hidden');
  $('#f-resort').value = '';
  syncClear($('#f-resort'));
  renderResortList('');
  globe = new Globe($('#globe'), meta, new Int16Array(bin), PLACES);
  // tap a mountain's peak to open its card; tapping elsewhere zooms in (the button top right zooms back out)
  globe.onPick = (rs) => pickResort(rs.id);
  globe.onZoom = (on) => $('#globe-out').classList.toggle('hidden', !on);
  // the first tap on the globe slides the mountain list down (as if dragged down by its bar) so the globe fills the space
  globe.onTap = () => {
    const p = $('#start-panel');
    if (p.classList.contains('hidden') || startState() !== 'normal') return false;
    goStart('mini');
    return true;
  };
  $('#globe-out').classList.add('hidden');
  showMeOnGlobe();
  if (import.meta.env.DEV) window.__globe = globe;   // for local browser checks only
  layoutGlobe(false);                           // measured with the list in place, so the globe lands in the right spot
  $('#start-panel').classList.toggle('hidden', !!from);
  $('.start-top').classList.toggle('hidden', !!from);
  if (from) globe.surface(from);
}

/** Size the resting globe to the space between the title and the mountain list. */
function layoutGlobe(animate = true, state = startState()) {
  if (!globe || state === 'full') return;      // the list covers the whole screen: the globe is hidden
  const box = $('#start').getBoundingClientRect(), st = $('.start-top'), top = st.offsetTop + st.offsetHeight + 14;
  const p = $('#start-panel');
  const bottom = p.classList.contains('hidden') ? box.height : startGeom().pos[state];
  globe.setFrame(top, bottom - 14, animate);
}

// The mountain list rests in one of three places: 'normal', 'full' (pulled up over the whole screen; the globe,
// title and backdrop fade out and the globe stops drawing) or 'mini' (pulled down: only its bar and title show).
// It moves between them by dragging its bar, tapping the bar, tapping the globe or starting a search.
const START_PAD = 22;                            // space above the grab bar and title in the normal place
let startTok = 0;
function startState() {
  const p = $('#start-panel');
  return p.classList.contains('full') ? 'full' : p.classList.contains('mini') ? 'mini' : 'normal';
}
/** The list's sizes, measured as it would sit in its normal place, and the top of the panel in each place. */
/** The height of the notch (the safe area at the top of the screen), read from a still probe element. It used to be read
 *  from the panel's own padding, which is mid-animation when a drag is let go: it then read 0, so the list glided up
 *  with its title under the camera and dropped back down once the glide ended (#140). */
function notchHeight() {
  let el = document.getElementById('sat-probe');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sat-probe';
    el.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:var(--sat)';
    document.body.append(el);
  }
  return parseFloat(getComputedStyle(el).paddingTop) || 0;
}
let startGeomLast = null;
function startGeom() {
  const p = $('#start-panel'), H = $('#start').clientHeight;
  // while the list glides, measuring it would stop the glide dead (it switches the glide off for a moment), so the
  // sizes measured when it started are used: the globe asks for them as the list sets off
  if (startGeomLast && startGeomLast.H === H && p.getAnimations?.().some((a) => a.transitionProperty)) return startGeomLast;
  const keep = { h: p.style.height, mh: p.style.maxHeight, pt: p.style.getPropertyValue('--padt'), full: p.classList.contains('full'), drag: p.classList.contains('dragging') };
  const sat = notchHeight();
  // measure with the glide switched off: otherwise the brief changes below start glides of their own, and on letting go
  // of a drag the list jumped to the whole screen and then slid its title down out of the notch (#140)
  p.classList.add('dragging');
  p.style.removeProperty('--padt');
  p.classList.remove('full');
  p.style.height = ''; p.style.maxHeight = '';
  const h = p.offsetHeight, hd = p.querySelector('h2');
  // Join Group and Forecast stay put at the bottom, over the list: the shrunk list shows its title above them
  const acts = $('#start > .start-actions')?.offsetHeight || 0;
  const mini = Math.max(0, h - (hd.offsetTop + hd.offsetHeight + (acts ? 6 : 16)) - acts);
  p.classList.toggle('full', keep.full);
  p.style.height = keep.h; p.style.maxHeight = keep.mh;
  if (keep.pt) p.style.setProperty('--padt', keep.pt);
  if (!keep.drag) { void p.offsetHeight; p.classList.remove('dragging'); }
  startGeomLast = { H, h, mini, sat, pos: { full: 0, normal: H - h, mini: H - h + mini } };
  return startGeomLast;
}
/** Put the top of the list at p (px from the top of the screen). Above its normal place the list is as tall as the
 *  screen and slides up and down as one piece (g.tall: also for a glide between the whole screen and normal), the same
 *  way it slides down to its bar: moving it by changing its height made the phone lay out the whole list again on every
 *  frame, so going up to the whole screen felt heavier than going down (owner, 2026-11-24). */
function placeStart(g, p) {
  const el = $('#start-panel');
  el.style.maxHeight = 'none';
  if (p >= g.pos.normal && !(g.tall && p <= g.pos.normal + 1)) { el.style.height = g.h + 'px'; el.style.transform = `translateY(${Math.round(p - g.pos.normal)}px)`; }
  else { el.style.height = Math.round(g.H) + 'px'; el.style.transform = `translateY(${Math.round(Math.max(p, 0))}px)`; }
  // near the top the title moves down out of the notch, and the rounded corners square off
  el.style.setProperty('--padt', START_PAD + Math.max(0, g.sat - Math.max(0, p)) + 'px');
  const r = Math.max(0, Math.min(26, p / 2));
  el.style.borderRadius = `${r}px ${r}px 0 0`;
}
/** Back to the stylesheet's place and size, with no glide (it already sits there). */
function clearStartPlace() {
  const el = $('#start-panel'), drag = el.classList.contains('dragging');
  el.classList.add('dragging');
  for (const k of ['height', 'max-height', 'transform', 'border-radius', '--padt']) el.style.removeProperty(k);
  if (!drag) { void el.offsetHeight; el.classList.remove('dragging'); }
}
/** Glide the list to one of its places, from where a drag left it (`from`) or from where it rests now.
 *  `snap`: go there at once, with no glide (used when the search is tapped, see the focus handler below). */
function goStart(state, from = null, g = startGeom(), snap = false) {
  const el = $('#start-panel'), start = $('#start'), prev = startState(), tok = ++startTok;
  markGrab(state);
  if (snap) {
    if (prev === state) return;
    el.classList.add('dragging');
    el.classList.toggle('full', state === 'full');
    el.classList.toggle('mini', state === 'mini');
    if (state === 'mini') el.style.setProperty('--mini', g.mini + 'px');
    start.classList.toggle('full', state === 'full');
    clearStartPlace();
    void el.offsetHeight;                       // lay it out in its new place now, before the phone measures it
    requestAnimationFrame(() => requestAnimationFrame(() => { if (tok === startTok) el.classList.remove('dragging'); }));
    if (state === 'full') setTimeout(() => { if (tok === startTok) globe?.setPaused(true); }, 420);
    else { globe?.setPaused(false); layoutGlobe(true, state); }
    return;
  }
  // between the whole screen and normal the list slides at full height (see placeStart)
  g = { ...g, tall: state === 'full' || prev === 'full' || (from != null && from < g.pos.normal) };
  if (from == null) {
    if (prev === state) return;
    el.classList.add('dragging'); placeStart(g, g.pos[prev]); void el.offsetHeight; el.classList.remove('dragging');
  }
  if (state === 'mini') el.style.setProperty('--mini', g.mini + 'px');
  el.classList.toggle('full', state === 'full');
  el.classList.toggle('mini', state === 'mini');
  start.classList.toggle('full', state === 'full');
  // the globe stops drawing as the list sets off for the whole screen, so the phone only moves the list (it fades out
  // frozen): drawing it under the gliding list made the slide up feel slower than the others (owner, 2026-11-24)
  globe?.setPaused(state === 'full');
  if (state !== prev && (state === 'mini' || prev === 'full')) $('#f-resort').blur();
  placeStart(g, g.pos[state]);
  if (state !== 'full') layoutGlobe(true, state);
  setTimeout(() => {
    if (tok !== startTok) return;
    clearStartPlace();
    if (state === 'full') globe?.setPaused(true);   // faded out by now: stop drawing it
  }, 380);
}
/** Back to the normal place at once (when the list is hidden for a mountain's card, or shown again). */
function resetStartPanel() {
  startTok++;
  clearStartPlace();
  $('#start-panel').classList.remove('mini', 'full', 'dragging');
  $('#start').classList.remove('full');
  markGrab('normal');
  globe?.setPaused(false);
}
function markGrab(state) {
  const b = $('#start-grab');
  b.setAttribute('aria-expanded', String(state === 'full'));
  b.setAttribute('aria-label', state === 'full' ? 'Make the mountain list smaller' : 'Make the mountain list bigger');
}
function cycleStart() {
  const now = startState();
  goStart(now === 'mini' ? 'normal' : now === 'normal' ? 'full' : 'normal');
  return true;
}
function hideStartPanel() { resetStartPanel(); $('#start-panel').classList.add('hidden'); }
function showStartPanel() { resetStartPanel(); $('#start-panel').classList.remove('hidden'); }

function renderResortList(q) {
  q = (q ?? $('#f-resort').value).trim().toLowerCase();
  $('#hist-btn').classList.toggle('on', !!S.histOnly);
  if (S.histOnly) { renderDayList(q); return; }
  const f = { q, fav: S.favOnly, ...S.mf };
  const ctx = { favs: S.favs, downloaded: new Set(Object.keys(offlineMaps())), passes: PASS_IDS };
  let list = PLACES.filter((r) => placeMatches(r, f, ctx));
  const near = S.nearMe;
  const dist = (r) => (near ? kmBetween(near.lat, near.lon, r.lat, r.lon) : 0);
  const last = prefs.get('lastResort', null);
  // "Near me" lists purely nearest first (the last mountain visited keeps its tag but takes its place by distance);
  // picking another order under Filters switches it off. Otherwise the order chosen under Filters, A to Z by name
  // unless the skier picked another; under A to Z and Suggested the last mountain visited comes first.
  list = sortPlaces(list.map((r, i) => ({ r, i, d: dist(r) })), near ? 'near' : S.mf.sort, { last, favs: S.favs, lang: getLang() });
  saveStartFilters();
  const filtered = S.favOnly || S.mf.downloaded || S.mf.checked || S.mf.region.length || S.mf.pass || S.mf.vmin > 0;
  renderStartFilters(filtered ? list.length : null);
  const away = (km) => (imp() ? `${Math.round(km / 1.609).toLocaleString()} mi` : `${Math.round(km).toLocaleString()} km`);
  $('#near-btn').classList.toggle('on', !!near);
  $('#fav-btn').classList.toggle('on', !!S.favOnly);
  // a new search or filter starts again from the first rows; "Show more" adds the next ones
  const key = JSON.stringify([q, f, !!near]);
  if (S.listKey !== key) { S.listKey = key; S.listMax = LIST_FIRST; }
  const { rows, more } = pageRows(list, S.listMax);
  $('#resort-list').innerHTML = list.length
    ? rows.map(({ r, d }) => `<button class="mrow ${r.id === last ? 'sel' : ''}" data-act="pick-resort" data-id="${esc(r.id)}">${thumbPic(r)}<span class="grow"><span class="nm"><b>${esc(r.name)}</b>${S.favs.has(r.id) ? '<span class="star">★</span>' : ''}${r.id === last ? '<span class="lastv">Last visited</span>' : ''}</span>${r.under ? `<small class="local" translate="no">${esc(r.under)}</small>` : ''}<small>${esc(r.region)}${near ? ` · ${away(d)}` : ''}</small>${r.available ? '' : '<em class="soon-tag">Map coming soon</em>'}</span><i>›</i></button>`).join('')
      + (more ? `<button class="list-more" data-act="list-more">${esc(t('Show {0} more', Math.min(more, LIST_STEP)))}</button>` : '')
    : `<p class="start-empty">${S.favOnly && !S.favs.size ? 'No favorites yet. Open a mountain and tap its star to add it here.' : S.mf.downloaded && !ctx.downloaded.size ? 'No mountains downloaded yet.' : filtered ? 'No mountain matches these filters.' : 'No mountain matches that search yet.'}</p>`;
  if (globe && !$('#start').classList.contains('focus') && !$('#start-panel').classList.contains('hidden')) requestAnimationFrame(() => layoutGlobe(true));
}

/** The chip row under the start screen's search, the choices that open under "Filters", and the count of matches.
 *  count: how many mountains pass the filters, or null when no filter is set (or History is showing). */
function renderStartFilters(count) {
  const n = panelCount(S.mf), hist = !!S.histOnly;
  $('#filt-btn').classList.toggle('on', !hist && (S.mfOpen || n > 0));
  $('#filt-btn').setAttribute('aria-expanded', String(!hist && S.mfOpen));
  $('#filt-n').textContent = n || ''; $('#filt-n').classList.toggle('hidden', !n || hist);
  const more = $('#start-more');
  more.classList.toggle('hidden', hist || !S.mfOpen);
  if (!hist && S.mfOpen) {
    const chip = (k, v, label, on = S.mf[k] === v) => `<button class="fchip${on ? ' on' : ''}" data-act="mf-set" data-k="${k}" data-v="${v}">${label}</button>`;
    const vs = vertSlider();
    // Region: tick boxes, several at once. A country's row opens its groups (New England...) and states.
    const RC = regionChoices(PLACES), R = S.mf.region;
    const box = (v, label, on) => `<button class="fchip chk${on ? ' on' : ''}" data-act="mf-region" data-v="${esc(v)}" role="checkbox" aria-checked="${!!on}"><i class="cb"></i>${label}</button>`;
    const sum = regionSummary(R, RC).map((x) => (x.kind === 'group' ? esc(t(x.name)) : esc(x.name))).join(', ');
    const regions = !S.mfReg ? '' : `<div class="fregs">${RC.map((c) => {
      const open = S.mfCtry.has(c.country), whole = R.includes('c:' + c.country), gs = groupsOf(c);
      return `<div class="fctry"><div class="fctry-h">${box('c:' + c.country, `<span translate="no">${esc(c.country)}</span> (${+c.n})`, whole)}${c.states.length > 1 ? `<button class="fexp" data-act="mf-ctry" data-c="${esc(c.country)}" aria-expanded="${open}">${t('Pick areas')}<i class="chev">${open ? '▴' : '▾'}</i></button>` : ''}</div>
        ${open ? `${gs.length ? `<div class="fchips wrap">${gs.map((g) => box(`g:${g.name}|${c.country}`, esc(t(g.name)), g.states.every((s) => stateOn(R, s, c.country)))).join('')}</div>` : ''}<div class="fchips wrap sts" translate="no">${c.states.map((st) => box(`s:${st.name}|${c.country}`, `${esc(st.name)} (${+st.n})`, stateOn(R, st.name, c.country))).join('')}</div>` : ''}</div>`;
    }).join('')}</div>`;
    const only = (act, label, on) => `<button class="fchip${on ? ' on' : ''}" data-act="${act}">${label}</button>`;
    const html = `<div class="frow"><span class="flab">${t('Show only')}</span><div class="fchips">${only('start-dl', t('Downloaded'), S.mf.downloaded)}${only('start-chk', t('Checked ratings'), S.mf.checked)}</div></div>
      <div class="frow"><span class="flab">${t('Region')}</span><button class="fsel freg${R.length ? ' on' : ''}" data-act="mf-reg" aria-expanded="${!!S.mfReg}"><span>${sum || t('Anywhere')}</span><i class="chev">${S.mfReg ? '▴' : '▾'}</i></button>${regions}</div>
      <div class="frow"><span class="flab">${t('Ski pass')}</span><div class="fchips">${PASSES.passes.map((p) => `<button class="fchip${S.mf.pass === p.key ? ' on' : ''}" data-act="mf-set" data-k="pass" data-v="${p.key}" translate="no">${esc(p.name)}</button>`).join('')}</div>${S.mf.pass ? `<p class="fnote">${t('Mountains with days on the pass for the {0} season. Check with the pass before you go.', PASSES.season)}</p>` : ''}</div>
      <div class="frow"><span class="flab">${t('Minimum vertical drop')} <b id="f-vmin-v"></b></span><input id="f-vmin" class="fslide" type="range" min="0" max="${vs.max}" step="${vs.step}" aria-label="${t('Minimum vertical drop')}"></div>
      <div class="frow"><span class="flab">${t('Sort by')}</span><div class="fchips">${chip('sort', 'name', t('Name'), S.mf.sort === 'name' && !S.nearMe)}${chip('sort', 'near', t('Nearest'), !!S.nearMe)}${chip('sort', 'suggested', t('Suggested'), S.mf.sort === 'suggested' && !S.nearMe)}${chip('sort', 'runs', t('Most runs'), S.mf.sort === 'runs' && !S.nearMe)}${chip('sort', 'vert', t('Biggest vertical'), S.mf.sort === 'vert' && !S.nearMe)}</div></div>`;
    if (more.dataset.h !== html) { const y = more.scrollTop; more.dataset.h = html; more.innerHTML = html; more.scrollTop = y; }
    // the slider's place and its reading are set apart from the drawing, so the panel is not redrawn under the finger
    const sl = $('#f-vmin'), val = String(Math.min(vs.max, Math.round(S.mf.vmin / vs.unit / vs.step) * vs.step));
    if (sl.value !== val) sl.value = val;
    sl.style.setProperty('--f', `${(+val / vs.max) * 100}%`);
    $('#f-vmin-v').textContent = +val ? `${(+val).toLocaleString()} ${vs.label}` : t('Any');
  }
  const c = $('#start-count');
  c.classList.toggle('hidden', hist || (count == null && !n));
  c.innerHTML = `<span>${count == null ? '' : count === 1 ? t('1 mountain') : t('{0} mountains', count.toLocaleString())}</span><button data-act="mf-clear">${t('Clear filters')}</button>`;
}

/** The mountains on each ski pass (src/passes.json), as sets of ids for the pass filter. */
const PASS_IDS = Object.fromEntries(Object.entries(PASSES.on).map(([k, ids]) => [k, new Set(ids)]));

/** The minimum-vertical slider in the reader's units: 0 to 4,000 ft in steps of 250, or 0 to 1,200 m in steps of 50. */
const vertSlider = () => (imp() ? { max: 4000, step: 250, unit: 0.3048, label: 'ft' } : { max: 1200, step: 50, unit: 1, label: 'm' });

/** Home screen "History": every saved ski day on this phone, newest first, any mountain. */
async function renderDayList(q) {
  $('#near-btn').classList.remove('on'); $('#fav-btn').classList.remove('on');
  renderStartFilters(null);
  if (!S.allDays) {
    $('#resort-list').innerHTML = '<p class="start-empty">Loading…</p>';
    try { S.allDays = (await sessions.list()).filter((s) => !s.active); } catch { S.allDays = []; }
    if (!S.histOnly) return;
  }
  const name = (s) => placeById(resortOf(s))?.name || (s.origin ? s.place || t('Another mountain') : resortOf(s));
  const days = S.allDays.filter((s) => !q || name(s).toLowerCase().includes(q));
  $('#resort-list').innerHTML = days.length
    ? days.map((s) => `<button class="mrow day" data-act="start-day" data-id="${esc(s.id)}" data-r="${esc(resortOf(s))}">${thumbPic(placeById(resortOf(s)) || { id: resortOf(s), name: name(s), region: '' })}<span class="grow"><span class="nm"><b>${esc(name(s))}</b></span><small>${fmtDate(s.start)} · ${s.kind === 'group' ? 'Group' : 'Solo'}</small><small>${+s.stats.runCount} run${s.stats.runCount === 1 ? '' : 's'} · ${fmtVert(s.stats.vert)} · top ${fmtSpeed(s.stats.topSpeed)} ${speedUnit()}</small></span><i>›</i></button>`).join('')
    : `<p class="start-empty">${S.allDays.length ? 'No saved day matches that search.' : 'No saved ski days yet. Start tracking on a mountain and your days will be listed here.'}</p>`;
  dayFiles.markList($('#resort-list'), days);
  if (globe && !$('#start').classList.contains('focus') && !$('#start-panel').classList.contains('hidden')) requestAnimationFrame(() => layoutGlobe(true));
}

/** Open a saved day from the home screen: fly into its mountain and show that day. */
async function openDay(rid, sid) {
  const r = placeById(rid);
  if (S.allDays?.find((s) => s.id === sid)?.origin) { toast(t('There is no map for this day. Open any mountain and look in its History.'), 5000); return; }
  if (!r?.available || !globe) { toast('That mountain\'s map is not available.'); return; }
  hideStartPanel();
  $('#start').classList.add('focus');
  const card = $('#resort-card');
  card.innerHTML = `<p class="soon" style="text-align:center;margin:10px 0 14px">Opening your day at <b>${esc(r.name)}</b>…</p>`;
  card.classList.remove('hidden'); card.dataset.id = r.id;
  initMap(r.id).catch(() => {});
  await globe.flyTo(r, 1.4);
  await goSki(r.id, null);
  S.pendingDay = sid; S.historyLoaded = false;
  openSheet('history');
}

/** Great-circle distance in km. */
function kmBetween(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180, a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

/** A small painted mountain for each resort (the same picture every time for the same resort). */
function thumbSvg(r) {
  let h = 0;
  for (const c of r.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
  const px = 38 + rnd() * 30, py = 10 + rnd() * 8, lx = 10 + rnd() * 20, ly = 26 + rnd() * 8, rx = 84 + rnd() * 16, ry = 22 + rnd() * 10;
  const k = esc('g' + r.id.replace(/[^a-z0-9]/g, ''));
  const trees = Array.from({ length: 9 }, (_, i) => { const x = i * 12.5 + rnd() * 6, t = 40 + rnd() * 6; return `M${x.toFixed(1)} 56 ${(x + 3.5).toFixed(1)} ${t.toFixed(1)} ${(x + 7).toFixed(1)} 56z`; }).join('');
  return `<svg class="thumb" viewBox="0 0 104 56" aria-hidden="true"><defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fd6"/><stop offset="1" stop-color="#a8d4f5"/></linearGradient><clipPath id="c${k}"><rect width="104" height="56" rx="9"/></clipPath></defs><g clip-path="url(#c${k})">
    <rect width="104" height="56" fill="url(#${k})"/>
    <path d="M-4 56 ${lx} ${ly} ${lx + 18} 40 ${px} ${py} ${rx} ${ry} 110 46V56z" fill="#c9daea"/>
    <path d="M${px} ${py} ${rx} ${ry} 110 46V56H${px + 6}z" fill="#8fadc9"/>
    <path d="M${px} ${py} ${px + 7} ${py + 9} ${px + 2} ${py + 8} ${px - 2} ${py + 13} ${px - 6} ${py + 8}z" fill="#fff"/>
    <path d="M${px - 2} ${py + 14} C${px - 14} ${py + 24} ${px + 10} ${py + 30} ${px - 8} 50" stroke="#fff" stroke-width="2.200" fill="none" opacity=".9"/>
    <path d="${trees}" fill="#1d4a3a"/><path d="M0 52h104v4H0z" fill="#eef5fb"/></g></svg>`;
}

/** The mountain's card, a picture made from our own 3D map with its numbers (tools/mountain_cards.mjs), else the
 *  painted one (mountains coming soon, or before cards.json has loaded). */
const hasPic = (id) => !!CARDS[id];
function thumbPic(r) {
  return hasPic(r.id) ? `<img class="thumb photo" src="/photos/${esc(r.id)}-s.jpg" width="208" height="112" alt="" loading="lazy" />` : thumbSvg(r);
}

const STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"><path d="M12 3.200l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 17l-5.400 2.900 1.100-6.100L3.200 9.600l6.100-.8z"/></svg>';
// r.trails counts the names of runs: 0 means that our data has no names there, not that there are no runs, so it is left out
function resortCard(r) {
  const fav = S.favs.has(r.id);
  const photo = hasPic(r.id) ? `<div class="photo-big"><img src="/photos/${esc(r.id)}.jpg" width="768" height="360" alt="${esc(r.name)}" /><small>Made from our 3D map · © OpenStreetMap contributors</small></div>` : '';
  return `<button class="back" data-act="resort-back">‹ All mountains</button>${photo}
    <div class="head">${photo ? '' : thumbSvg(r)}<div class="grow"><h2>${esc(r.name)}</h2>${r.under ? `<p class="local" translate="no">${esc(r.under)}</p>` : ''}<p class="region">${esc(r.region)}</p></div><button class="fav ${fav ? 'on' : ''}" data-act="fav" data-id="${esc(r.id)}">${STAR}${fav ? 'Favorite' : 'Favorite'}</button></div>
    ${r.available ? `<div class="facts"><div><b>${fmtVert(r.top)}</b><span>Summit</span></div><div><b>${fmtVert(r.top - r.base)}</b><span>Vertical</span></div>${r.trails > 0 ? `<div><b>${esc(r.trails)}</b><span>Trails</span></div>` : ''}<div><b>${esc(r.lifts)}</b><span>Lifts</span></div></div>
      ${r.checked === false ? '<p class="note map-note">Trail ratings not yet checked against the resort’s own list: they come from OpenStreetMap. Signs on the mountain always win.</p>' : ''}
      ${r.coarse ? '<p class="note map-note">Lower-detail terrain for this mountain: the 3D slopes look smoother than they are.</p>' : ''}
      <button class="ski-here" data-act="ski-here" data-id="${esc(r.id)}">Ski Here</button>
      <div class="card-offline">${offlineBlock(r.id, r.name, true)}</div>`
    : '<p class="soon">The 3D map for this mountain has not been built yet.</p><button class="ski-here off" disabled>Map coming soon</button>'}
    <button class="btn outline join-btn" data-act="start-join">Join Group</button>`;
}

async function pickResort(id) {
  const r = placeById(id);
  if (!r || !globe) return;
  $('#f-resort').blur();
  S.listWas = $('#start-panel').classList.contains('hidden') ? S.listWas : startState();   // the list comes back there
  hideStartPanel();
  $('#start').classList.add('focus');
  const card = $('#resort-card');
  card.innerHTML = resortCard(r);
  card.classList.remove('hidden');
  card.dataset.id = r.id;
  // aim the mountain at the middle of the space left above the card (the card is taller with a photo)
  const h = $('#start').clientHeight, f = Math.max(0.17, (card.getBoundingClientRect().top - $('#start').getBoundingClientRect().top) / h / 2);
  const flight = globe.flyTo(r, 1.8, 0.13 * (0.5 - f) / 0.19);
  // download the mountain during the turn and build it once the globe has arrived (see holdMapBuild), then hold it
  // still until it is needed
  if (r.available) {
    const built = initMap(r.id);
    holdMapBuild(flight);
    built.then(() => { if (globe && S.map) S.map.setPaused(true); }).catch(() => {});
  }
  await flight;
}

function toggleFav(id) {
  if (S.favs.has(id)) S.favs.delete(id); else S.favs.add(id);
  prefs.set('favorites', [...S.favs]);
  const card = $('#resort-card');
  if (!card.classList.contains('hidden') && card.dataset.id === id) card.innerHTML = resortCard(placeById(id));
  renderResortList();
}

/**
 * Put the viewer's position on the home globe, but only when they already share their location with the app
 * (never asks: the question only comes from "Use my location" or GPS on the mountain).
 */
async function showMeOnGlobe() {
  if (S.nearMe) { globe?.setMe(S.nearMe.lat, S.nearMe.lon); return; }
  try {
    if (!navigator.geolocation || !navigator.permissions) return;
    const st = await navigator.permissions.query({ name: 'geolocation' });
    if (st.state !== 'granted') return;
    navigator.geolocation.getCurrentPosition((p) => globe?.setMe(p.coords.latitude, p.coords.longitude), () => {}, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  } catch { /* no permissions API: wait for "Use my location" */ }
}

/** "Use my location": sort the list by distance from here (asks for location once). */
function nearMe() {
  if (S.nearMe) { S.nearMe = null; renderResortList(); return; }
  if (!navigator.geolocation) { toast('This browser cannot share its location.'); return; }
  $('#near-btn').classList.add('on');
  toast('Finding your location…', 2500);
  navigator.geolocation.getCurrentPosition(
    (p) => { S.nearMe = { lat: p.coords.latitude, lon: p.coords.longitude }; globe?.setMe(S.nearMe.lat, S.nearMe.lon); renderResortList(); toast('Nearest mountains first.'); },
    (e) => { $('#near-btn').classList.remove('on'); toast(e.code === 1 ? 'Location is blocked. Allow it for this site in Settings to sort by distance.' : 'Could not find your location. Try again outside or near a window.', 5000); },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
  );
}

/** Joined from inside a mountain, but the group is on another one: offer to go there. */
function offerGroupMountain(code, r) {
  if ($('#modal:not(.hidden) #f-join')) return;   // an invite link's box is open: it would be lost (#1027)
  showModal(`<div class="modal-box"><h2>Your group is at ${esc(r.name)}</h2><p>Group ${esc(code)} is skiing at ${esc(r.name)}, not ${esc(S.place.name)}. Go there to see everyone on the right map?</p>
    <button class="btn" data-act="go-group-mtn" data-code="${esc(code)}" data-id="${esc(r.id)}">Go to ${esc(r.name)}</button><button class="btn alt" data-act="modal-cancel">Stay here</button></div>`);
}
async function goGroupMountain(code, id) {
  const { sharing } = S, resume = resumeOffered();   // a paused group stays paused on the other mountain
  hideModal();
  await leaveResort(true);                       // saves the day so far, leaves the group here, back to the globe
  if (globe) await travelToGroup(code, placeById(id), sharing, resume);
}

// ---------- join a group from the start screen: the code says which mountain, so go straight there
/** link: {code} from an invite link (src/joinlink.js), '' when it held no whole code. The person may be in a group already. */
function startJoinAsk(link = null) {
  const code = link?.code || '', now = link && (S.group?.code || prefs.get('group', null)?.code);
  if (now && now === code) { openSheet('group'); toast(t('You are already in this group.')); return; }
  if (now && !code) { toast(t('This invite link is not complete. Ask your friend for the code.'), 6000); return; }
  if (now && prefs.get('group', null)?.kid) {
    showModal(`<div class="modal-box"><h2>${t('Your parent\'s group')}</h2><p>${t('This phone is in a parent\'s group, so it cannot join another group from a link.')}</p>
      <button class="btn" data-act="modal-cancel">OK</button></div>`);
    return;
  }
  const intro = now ? t('You are in group {0} now. Joining group {1} takes you out of it. Your runs are saved on this phone.', now, code)
    : code ? t('This link is an invite to group {0}. Join only if you know who sent it.', code) : 'Enter the code your friend shared. You\'ll go straight to the mountain the group is on.';
  showModal(`<div class="modal-box"><h2>Join a group</h2><p>${esc(intro)}</p>
    <input class="field code" id="f-join" maxlength="13" placeholder="CODE" aria-label="${t('Join with a code')}" autocapitalize="characters" autocomplete="off" value="${esc(code)}" ${now ? 'readonly data-noclear' : ''} />
    <p class="err" id="join-err" role="alert">${link && !code ? t('This invite link is not complete. Ask your friend for the code.') : ''}</p>
    <p class="note">Your location is shared with the group as soon as you create or join it. You can pause it any time.</p>
    <button class="btn" data-act="start-join-go">${now ? t('Leave my group and join') : 'Join Group'}</button><button class="btn alt" data-act="modal-cancel">Cancel</button>
    ${link && !IN_APP ? `<p class="note">${t('Prefer the phone app? Get it, then tap Join Group there and enter this code.')} <a href="/about#get" target="_blank" rel="noopener noreferrer" style="color:inherit">${t('Get the app')}</a></p>` : ''}</div>`);
  if (!code) setTimeout(() => $('#f-join')?.focus(), 50);
}
/** After the start: the box for the invite link the app was opened with. A start that failed keeps it for the next try. */
function openJoinLink() {
  const link = (globe || S.map) && takeJoinLink();
  if (link) startJoinAsk(link);
}
/** A link tapped while the phone app is open (ios-beta/native.js) waits until no other box is open and no mountain is loading. */
let joinLinkWait = 0;
function joinLinkWhenFree() {
  clearTimeout(joinLinkWait);
  const busy = !(globe || S.map) || S.joining || !isHidden('#modal') || $('#consent') || document.body.classList.contains('flying');
  if (busy) joinLinkWait = setTimeout(joinLinkWhenFree, 1000); else openJoinLink();
}

async function startJoinGo(btn) {
  const kid = childCode($('#f-join').value);
  if (kid) { hideModal(); childJoin(kid); return; }
  const code = ($('#f-join').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const label = btn.textContent, err = (t) => { $('#join-err').textContent = t; btn.disabled = false; btn.textContent = label; };
  if (!groupCode(code)) return err('A group code is 6 letters and numbers.');
  btn.disabled = true; btn.textContent = 'Finding the group…';
  let info;
  try {
    const res = await fetch(`/api/groups/${code}`, { cache: 'no-store' });
    if (res.status === 404) return err(t('This group has ended, or the code is wrong. Ask your friend for a new invite.'));
    if (res.status === 429) return err(t('Too many group codes were tried from this network. Try again in an hour.'));
    if (!res.ok) throw new Error();
    info = await res.json();
  } catch { return err(navigator.onLine === false ? 'You are offline. Joining a group needs a connection.' : 'Could not reach the group. Try again in a moment.'); }
  const r = info.resort ? placeById(info.resort) : null;
  if (!r) return err('This group has not picked a mountain yet. Ask your friend to open the group on their mountain.');
  if (!r.available) return err(`This group is at ${r.name}, whose map is not ready yet.`);
  if (!btn.isConnected || isHidden('#modal')) return;   // cancelled meanwhile
  // from a link the person may be on a mountain, in another group: that one is left only now that the new one is found
  if (S.group && !S.group.state) return err(t('Not connected. Try again in a moment.'));
  if (S.group && groupFull(info)) return err(t('This group is full. You are still in your own group.'));
  if (S.group?.state.family && S.group.state.owner === myId() && !confirm(t('Leave and end this group for everyone? Your child\'s nickname and location are deleted, and your runs are saved on this phone.'))) return err('');
  hideModal();
  if (!globe && r.id === S.place?.id) {
    if (S.group) await leaveGroup(false);
    await joinGroup(code, true); openSheet('group');
    return;
  }
  if (!globe) {
    keepJoinLink(code);                           // leaving a mountain can load a new version of the app: asked again then
    await leaveResort(true);
    if (!globe) { toast(t('Could not reach the group. Try again in a moment.')); return; }
    takeJoinLink();
  }
  await travelToGroup(code, r);
}

/** A child joining a parent's family group with the code from the parent's phone (scanned: ?child=…, or typed):
 *  a nickname, then the group's mountain. No account, no name, no email, no age question (#534). */
function childJoin(kid) {
  S.kidJoin = kid;
  showModal(`<div class="modal-box"><h2>${t('Join your parent\'s group')}</h2>
    <p>${t('Pick a nickname. Only your parent will see it, and where you are.')}</p>
    <input class="field" id="f-nick" maxlength="20" placeholder="${t('Nickname')}" aria-label="${t('Nickname')}" autocomplete="off" />
    <p class="err" id="join-err"></p>
    <button class="btn" data-act="kid-go">${t('Join')}</button><button class="btn alt" data-act="modal-cancel">${t('Cancel')}</button></div>`);
  setTimeout(() => $('#f-nick')?.focus(), 50);
}
async function childJoinGo(btn) {
  const kid = S.kidJoin, nick = ($('#f-nick').value || '').trim().slice(0, 20);
  const err = (m) => { $('#join-err').textContent = t(m); btn.disabled = false; };
  if (!kid) { hideModal(); return; }
  if (!nick) return err('Pick a nickname first.');
  btn.disabled = true;
  let info;
  try {
    const res = await fetch(`/api/groups/${kid.code}`, { cache: 'no-store' });
    if (res.status === 404) return err('No group with that code. Check it with your friend.');
    if (!res.ok) throw new Error();
    info = await res.json();
  } catch { return err(navigator.onLine === false ? 'You are offline. Joining a group needs a connection.' : 'Could not reach the group. Try again in a moment.'); }
  const r = info.resort ? placeById(info.resort) : null;
  if (!r?.available) return err('This group has not picked a mountain yet. Ask your friend to open the group on their mountain.');
  hideModal();
  const join = { invite: kid.invite, nick };
  S.kidJoin = null;
  if (!globe && r.id !== S.place?.id) await leaveResort(true);
  if (globe) await travelToGroup(kid.code, r, true, false, join);
  else if (r.id === S.place?.id) { await joinGroup(kid.code, true, false, false, join); openSheet('group'); }
  else toast(t('Could not reach the group. Try again in a moment.'));
}

/** From the globe: fly to the group's mountain and join it there. */
async function travelToGroup(code, r, sharing = true, resume = false, family = null) {
  S.joining = { code, sharing, resume, ...(family && { family }) };
  hideStartPanel();
  $('#start').classList.add('focus');
  const card = $('#resort-card');
  card.innerHTML = `<p class="soon" style="text-align:center;margin:10px 0 14px">Joining group <b>${esc(code)}</b> at <b>${esc(r.name)}</b>…</p>`;
  card.classList.remove('hidden'); card.dataset.id = r.id;
  initMap(r.id).catch(() => {});
  try { await globe.flyTo(r, 1.4); await goSki(r.id, null, S.joining); } finally { S.joining = null; }
}

const skiHere = (btn) => goSki(btn.dataset.id, btn);
/** Dive from the globe into a mountain; with `join` ({code, sharing, resume}), join that group once there. */
async function goSki(id, btn, join = null) {
  if (btn) { btn.disabled = true; btn.textContent = 'Loading the mountain…'; }
  openMapGate();                                // tapped before the globe arrived: build it now
  const r = placeById(id);
  try { await initMap(r.id); } catch (e) { if (btn) { btn.disabled = false; btn.textContent = 'Ski Here'; } bootFailed(e); return; }
  const g = globe;
  globe = null;
  $('#resort-card').classList.add('hidden');
  $('#start').classList.add('fade');           // the mountain backdrop and title fade as the dive starts
  document.body.classList.add('flying');
  // One continuous zoom: the globe dives until the land colour under the resort fills the
  // screen; the 3D map starts high above the mountain in haze of exactly that colour and
  // keeps descending as the haze clears. No fade, no cut.
  const color = g.colorAt(r);
  const landing = S.map.fly(1, color, 2.3);
  S.map.setPaused(true);                        // hold the map's first frame while the globe is on top
  // Clouds: near the end of the dive you drop into a cloud layer; the globe hands over to the
  // mountain inside it, and you come out of the bottom of the clouds above the resort.
  const sky = (clouds ||= new Clouds($('#clouds')));
  sky.start(1);
  // tapped before the globe had turned to the mountain: a slightly longer dive finishes the turn on the way down
  const more = Math.min(1, Math.abs(g.turnLeft()) * 0.5);
  const into = new Promise((res) => setTimeout(() => sky.to(1, 0.75).then(res), 700 + more * 1000));
  await Promise.all([g.dive(1.45 + more), into]);
  S.map.setPaused(false);
  $('#start').classList.add('hidden');
  g.dispose();
  sky.to(0, 1.25).then(() => sky.stop());
  await landing;
  document.body.classList.remove('flying');
  renderChrome();
  const arrive = async () => { await joinGroup(join.code, join.sharing, false, join.resume, join.family); openSheet('group'); };
  if (join && (join.family?.invite || ageOk(arrive))) await arrive();
}

/** Leave the mountain: climb away into the haze, then pull back from the ground to the spinning globe. */
async function exitToGlobe() {
  closeSheet();
  document.body.classList.add('flying');
  try {
    await openStart(S.place);
    const sky = (clouds ||= new Clouds($('#clouds')));
    sky.start(-1);                              // climb up into the clouds, swap inside them, come out above the globe
    const into = new Promise((res) => setTimeout(() => sky.to(1, 0.7).then(res), 800));
    await Promise.all([S.map.fly(-1, globe.colorAt(S.place), 1.5), into]);
    $('#start').classList.remove('prep');
    S.map.setPaused(true);
    sky.to(0, 1.1).then(() => sky.stop());
    await globe.rise(1.8);
    $('.start-top').classList.remove('hidden');
    $('#start').classList.remove('fade');
    // back from a mountain, the list always opens in its normal half-way place with the globe in view (owner,
    // 2026-12-01), wherever it was pulled to before; only "All mountains" on a mountain's card puts it back there
    showStartPanel();                           // (it resets the list to that place)
    layoutGlobe(true);                          // the list may have changed height while hidden (saved days load late)
  } catch (e) {
    // no globe available (e.g. first run offline): stay on the mountain
    console.warn(e);
    clouds?.stop();
    $('#start').classList.add('hidden');
    S.map.setPaused(false);
    await S.map.fly(1, '#b9d7f0', 1.2);
    toast('The resort picker could not be opened.');
  }
  document.body.classList.remove('flying');
}

/** "Choose a different resort": wrap up the ski day (saving it or not), then go back to the globe. */
async function leaveResort(save) {
  hideModal();
  if (S.player) stopReplay();
  if (S.nav) endNav();
  await stopCrumbs();
  if (S.group) {
    S.group.client.leave();
    S.group = null; S.groupFresh = null; S.sharing = false; prefs.set('group', null);
    S.map.setFriends([]); S.map.setMeet(null);
  }
  await closeDay(S, save, {
    end: async () => { const s = await endSession('Ski day saved.', { leaving: true }); askRatingLater(s); return s; },
    discard: async () => {
      const id = S.session.id;
      S.session = null; S.tracker = null;
      releaseWake();
      try { await sessions.del(id); } catch { /* nothing stored yet */ }
      toast('Left without saving this session.');
    },
  });
  S.loc.stop();
  S.me = null; S.pose.reset(); S.map.setMe(null);
  S.pin = null; S.map.setPin(null);
  renderChrome();
  // A new version arrived while on the mountain: everything is wrapped up, so start the new version on the globe
  // (the screen's old code may no longer be on the server).
  if (updates?.ready) { updates.reloadNow(); return; }
  await exitToGlobe();
}

let modalDlg = null, modalLater = null;
function showModal(html) {
  if (!isHidden('#mlock')) { modalLater = html; return; }
  const m = $('#modal'), prev = modalDlg;
  modalDlg = null; modalLater = null;
  prev?.close(false);
  m.innerHTML = html;
  m.classList.remove('hidden');
  modalDlg = openDialog(m, { opener: prev?.opener, escape: () => m.querySelector('[data-act="modal-cancel"], [data-act="family-cancel"]')?.click() });
}
function hideModal() {
  modalLater = null;
  $('#modal').classList.add('hidden');
  modalDlg?.close();
  modalDlg = null;
}

function askLeaveResort() {
  const st = S.tracker ? S.tracker.stats : null;
  const what = S.session
    ? (S.session.kind === 'group' ? t('This group session has {0} runs and {1} GPS points.', st.runCount, S.tracker.points.length) : t('This tracking session has {0} runs and {1} GPS points.', st.runCount, S.tracker.points.length))
      + (S.session.routes.length ? ' ' + t('It also has {0} saved routes.', S.session.routes.length) : '')
    : t('Nothing is being tracked right now, so there is no new ski data to save.');
  showModal(`<div class="modal-box"><h2>Choose a different resort?</h2>
    <p>${esc(what)}${S.group ? ' You will also leave your group.' : ''}</p>
    <button class="btn go" data-act="exit-save">Save ski data and exit</button>
    <button class="btn danger" data-act="exit-nosave">Exit without saving</button>
    <button class="btn alt" data-act="modal-cancel">Stay at ${esc(S.place.name)}</button></div>`);
}

// New versions: reload by itself only while the start screen shows and nothing is under way (no directions, group,
// tracking, open sheet, pop-up or typing); otherwise show a "New version ready" bar and let the person choose.
const isHidden = (sel) => { const el = document.querySelector(sel); return !el || el.classList.contains('hidden'); };
function safeToReload() {
  if (S.nav || S.group || S.tracker || S.session) return false;
  if (isHidden('#start') || document.body.classList.contains('flying')) return false;
  if (!isHidden('#sheet') || !isHidden('#modal') || $('#consent') || $('#docview:not(.hidden)')) return false;
  const f = document.activeElement;
  return !(f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName));
}
function showUpdateBar() {
  if ($('#update-bar')) return;
  const el = document.createElement('div');
  el.id = 'update-bar';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(t('New version ready'))}</span>
    <button class="up-go" data-act="update-reload">${esc(t('Reload'))}</button>
    <button class="up-x" data-act="update-later" aria-label="${esc(t('Not now'))}">✕</button>`;
  document.body.appendChild(el);
}
// Tapping Reload inside a mountain comes back to it: the ski day is saved first and resumes, the group rejoins with
// sharing as it was (src/resume.js), and a dropped pin and the directions being followed are put back.
const REOPEN = 'weski:reopen';
async function reloadKeepingPlace() {
  if (S.map && S.place && isHidden('#start')) {
    try { sessionStorage.setItem(REOPEN, JSON.stringify({ resort: S.place.id, at: Date.now(), pin: S.pin || null, nav: S.nav?.target || null })); } catch { /* storage off: reload anyway */ }
    await autosave();
    if (S.crumbRec) await saveTracks(true);
  }
  if (updates) updates.reloadNow(); else location.reload();   // the bar also shows when a language file is missing
}
/** What to reopen after a Reload tapped inside a mountain, or after signing in on Apple's or Google's page on the way to
 *  creating a group (`group`; signing in may take a while). Read once; ignored if old. */
function takeReopen() {
  try {
    const v = JSON.parse(sessionStorage.getItem(REOPEN) || 'null');
    sessionStorage.removeItem(REOPEN);
    return v && Date.now() - v.at < (v.group ? 15 : 1) * 60 * 1000 && placeById(v.resort)?.available ? v : null;
  } catch { return null; }
}
const updates = 'serviceWorker' in navigator && location.protocol === 'https:'
  ? watchUpdates({ sw: navigator.serviceWorker, isSafe: safeToReload, show: showUpdateBar })
  : null;
if (updates) {
  navigator.serviceWorker.register('/sw.js').then((r) => updates.attach(r)).catch(() => {});
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') updates.check();
    else updates.tryReload();               // leaving the app on the start screen: the new version is there on return
  });
}
persist();
// Language: translate the page as it changes, starting with the saved choice or the phone's language.
watchPage();
watchClearButtons();
// A language file that will not load means the app on screen is older than the one on the server: offer the reload.
setLang(initialLang(), false).catch(() => showUpdateBar());
onLangChange((lang) => {
  powder.refresh();   // notifications are worded in the app's language
  localizePlaces(PLACES, lang);   // mountain names follow the language (src/mountainnames.js)
  if (!$('#start').classList.contains('hidden')) {
    renderResortList();
    const card = $('#resort-card');
    if (card && !card.classList.contains('hidden') && placeById(card.dataset.id)) card.innerHTML = resortCard(placeById(card.dataset.id));
  }
  if (S.nav?.route) recalcNav(true);   // its warnings are written in the skier's language when the route is worked out
  if (!$('#sheet').classList.contains('hidden')) renderSheet();
  if (S.map) { renderChrome(); S.map.overlayDirty = true; }
});
// The Forecast screens load the first time one is opened (FC_SHEETS lists them).
let fcUi = null, fcP = null, fcHereNext;
const isForecastSheet = (name) => FC_SHEETS.includes(name);
function loadForecastUi() {
  return (fcP ||= import('./forecast/ui.js').then((m) => { m.init(fcHost); if (fcHereNext !== undefined) m.setHere(fcHereNext); fcUi = m; return m; })
    .catch((e) => { fcP = null; throw e; }));
}
/** The mountain the Forecast opens on (set before the screens may have loaded). */
function forecastHere(id) { if (fcUi) fcUi.setHere(id); else fcHereNext = id; }
const fcHost = {
  sheet: () => S.sheet,
  open: (name, arg) => openSheet(name, arg),
  render: () => { if (isForecastSheet(S.sheet)) renderSheet(); },
  toast: (msg, ms) => { toast(msg, ms); say($('#fc-status'), msg); },   // the toast sits behind the panel, so it is spoken from inside it
  announce: (msg) => say($('#fc-status'), msg),
  alert: (msg) => say($('#fc-alert'), msg),
  units: () => S.units,
  pass: () => acct.hasPass(), askPassParts: () => acct.askPassParts(),
  upsell: (why) => upsell(why),
  // on an iPhone a website gets notifications only from the home screen
  addToHome: () => !!acct.config().push && !IN_APP && navigator.standalone === false && !('PushManager' in window),
  get powder() { return powder; },
};
// powder alerts (#1020): src/powderalerts.js. The line at the top of the start screen, and the evening notification.
const powder = createPowder({
  prefs, units: () => S.units, pass: () => acct.hasPass(), signedIn: () => acct.signedIn(), known: () => acct.accountKnown(), native: window.SkiWithMePush,
  pushKey: () => (IN_APP ? !!acct.config().pushApps?.[window.SkiWithMePush?.platform] : acct.config().push || null),
  supported: () => (IN_APP ? !!window.SkiWithMePush : !!updates && 'PushManager' in window && 'Notification' in window),
  post: (url, body) => acct.postJson(url, body),
  list: () => loadList(prefs).filter((r) => !r.pin && canForecast(r)),
  load: async (r) => { const place = forecastPoints(r), weather = await loadWeather(place, false, { allowStale: true }); return { weather, history: await loadSnowHistory(place) }; },
  free: () => !isHidden('#start') && isHidden('#sheet') && isHidden('#modal') && !$('#consent'),
  show: showPowderBar,
  changed: () => { if (S.sheet === 'fcpowder' && !isHidden('#sheet')) renderSheet(); },
});
function showPowderBar(alerts) {
  $('#powder-bar')?.remove();
  const el = document.createElement('div');
  el.id = 'powder-bar';
  el.setAttribute('role', 'status');
  const amount = (cm) => (S.units === 'imperial' ? `${(cm / 2.54).toFixed(cm < 25.4 ? 1 : 0)} in` : `${Math.round(cm)} cm`);
  const line = (a) => (a.today ? t('{0}: about {1} of new snow by this morning', a.name, amount(a.cm)) : t('{0}: about {1} of new snow by tomorrow morning', a.name, amount(a.cm)));
  el.innerHTML = `<div class="pw-text"><b>${esc(t('Powder alert'))}</b>${alerts.map((a) => `<span translate="no">${esc(line(a))}</span>`).join('')}</div>
    <button class="up-go" data-act="powder-open">${esc(t('Forecast'))}</button><button class="up-x" data-act="powder-close" aria-label="${esc(t('Close'))}">✕</button>`;
  $('#start').appendChild(el);   // goes away with the start screen: never over the map
}
/** at: {id, day} of the mountain and morning a phone app's notification was about; its day view opens, or the calendar once that day is over. */
function openForecastFromAlert(at) {
  $('#powder-bar')?.remove();
  if (!isHidden('#start')) { $('#sheet').classList.add('over-start'); forecastHere(null); }
  if (at?.id && at.day >= new Date(Date.now() - 864e5).toISOString().slice(0, 10)) openSheet('fcday', { id: at.id, date: at.day });
  else openSheet('forecast');
}
// a tapped notification while the app is open (public/sw.js); not over directions or a pop-up
if (updates) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'weski:forecast' && isHidden('#modal') && !S.nav) openForecastFromAlert(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') powder.check().catch(() => {}); });
document.addEventListener('click', onClick);
// Escape closes the panel, or goes back one screen inside the Forecast (its "‹" control); in the Forecast search
// it first empties the field. Pop-ups, the legal page viewer and the terms screen handle their own keys.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  const f = document.activeElement;
  const act = escapeAction({
    sheetOpen: !isHidden('#sheet'),
    overlay: !isHidden('#modal') || !!$('#consent') || !!$('#docview:not(.hidden)') || !isHidden('#pocket') || (!isHidden('#mlock') && S.sheet !== 'sos'),
    backControl: isForecastSheet(S.sheet) ? $('#sheet-body .fc-back') : null,
    searchHasText: f?.id === 'fc-q' && !!f.value,
  });
  if (act === 'none') return;
  e.preventDefault();
  if (act === 'clear') { f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true })); }
  else if (act === 'back') $('#sheet-body .fc-back').click();
  else closeSheet();
});
// Legal pages and the About page open in a viewer over the app (an installed app has no browser Back button),
// so Back returns to exactly where the person was: same map, same group, same panel.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !/^\/(legal\/|about)/.test(u.pathname)) return;
  e.preventDefault();
  openDoc(u.pathname + u.hash);
}, true);
let docDlg = null;
function openDoc(href) {
  let v = $('#docview');
  if (!v) {
    v = document.createElement('div'); v.id = 'docview';
    v.innerHTML = `<div class="doc-bar"><button class="doc-back" data-doc="close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>${t('Back')}</button><span class="doc-title"></span></div><iframe></iframe>`;
    document.body.appendChild(v);
    v.querySelector('[data-doc="close"]').addEventListener('click', closeDoc);
    v.querySelector('iframe').addEventListener('load', () => {
      try {
        const title = v.querySelector('iframe').contentDocument.title.replace(/^SkiWithMe:?\s*/, '');
        v.querySelector('.doc-title').textContent = title;
        if (title) { v.setAttribute('aria-label', title); v.querySelector('iframe').title = title; }
      } catch { /* ignore */ }
    });
  }
  v.querySelector('.doc-title').textContent = '';
  v.setAttribute('aria-label', t('Terms, privacy and About pages'));
  v.querySelector('iframe').title = t('Terms, privacy and About pages');
  v.querySelector('iframe').src = href;
  v.classList.remove('hidden');
  docDlg ||= openDialog(v, { focus: v.querySelector('.doc-back'), escape: closeDoc });
}
function closeDoc() {
  $('#docview')?.classList.add('hidden');
  docDlg?.close();
  docDlg = null;
}
// the pages ask to close the viewer (their own "Back to the app" link, or a link to the app itself)
window.addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'skiwithme:close-doc') closeDoc(); });
// Pull panels down by their grab bar: the mountain list shrinks (the globe grows into the space),
// every other panel closes.
// The mountain list: drag its bar up to fill the screen, down to shrink it to its title; a tap on the bar goes
// up one step from shrunk or normal, and back to normal from the whole screen.
dragStops($('#start-panel'), {
  zone: () => { const h = $('#start-panel .start-head'); return h.offsetTop + h.offsetHeight + 4; },
  stops: () => startGeom().pos,
  current: startState,
  move: (p, stops) => placeStart({ ...startGeom(), pos: stops }, p),
  settle: (state, p) => goStart(state, p),
  onTap: cycleStart,
});
$('#start-grab').addEventListener('click', cycleStart);
// Starting a search: give the list the whole screen, so more results show above the keyboard.
// On an iPhone the first tap used to push the search bar off the top of the screen: the phone scrolls the page to keep
// the field above the keyboard, measuring it where it sat before the list had glided up. So the list now jumps to the
// whole screen at once (laid out before the phone measures) and the page is kept scrolled to the top; the keyboard then
// covers the list's lower part (fitStartToKeyboard).
$('#f-resort').addEventListener('focus', () => {
  if (!$('#start-panel').classList.contains('hidden') && startState() !== 'full') goStart('full', null, startGeom(), true);
  unscrollPage();
  fitStartToKeyboard();
});
$('#f-resort').addEventListener('blur', () => setTimeout(fitStartToKeyboard, 0));
/** The app never scrolls as a page; undo the scroll a phone makes to show a focused field. */
function unscrollPage() {
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  const se = document.scrollingElement;
  if (se && se.scrollTop) se.scrollTop = 0;
}
/** While the on-screen keyboard is up the whole-screen mountain list keeps its size and place, as the panels do: the
 *  keyboard covers its lower part and the list gets room at its bottom (--kb-cover) to scroll every result clear of it.
 *  (It used to shrink to the part above the keyboard and grow back when the keyboard closed: a jolt, owner 2026-11-24.) */
function fitStartToKeyboard() {
  const p = $('#start-panel'), vv = window.visualViewport;
  const typing = !!vv && document.activeElement === $('#f-resort') && !column();
  const kb = typing && window.innerHeight - vv.height > 120;   // a keyboard, not just the browser's bars moving
  p.classList.toggle('kb', kb);
  if (kb) p.style.setProperty('--kb-cover', Math.max(0, Math.round(p.getBoundingClientRect().bottom - (vv.offsetTop + vv.height))) + 'px');
  else p.style.removeProperty('--kb-cover');
}
// Panels (sheets) with a text field (owner, 2026-11-23, changed 2026-11-24): while the keyboard is up the panel keeps
// its full size and place and the keyboard covers its lower part (cutting the panel off at the keyboard let the mountain
// show through around it). The page is kept unscrolled, the panel's content gets room to scroll clear of the keyboard
// (--kb-cover), and the field being typed in is scrolled into view inside the panel. Panels that list results as you
// type (search, Forecast "add a mountain", closures) keep one fixed height, the tallest they can be, so the list does
// not shrink as fewer results match: results sit at the top, under the field (LIST_SHEETS, near the top of this file).
/** The text field the person is typing in, when it is inside the panel. */
function sheetField() {
  const a = document.activeElement;
  return a && $('#sheet').contains(a) && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'date', 'button'].includes(a.type))) ? a : null;
}
/** While the on-screen keyboard is up and a panel field has focus, keep that field and the content above the keyboard. */
function fitSheetToKeyboard() {
  const sh = $('#sheet'), vv = window.visualViewport, f = sheetField();
  const kb = !!vv && !!f && !column() && !sh.classList.contains('hidden') && window.innerHeight - vv.height > 120;
  sh.classList.toggle('kb', kb);
  if (!kb) { sh.style.removeProperty('--kb-cover'); return; }
  const seen = vv.offsetTop + vv.height;                         // bottom of the part of the screen the keyboard leaves
  sh.style.setProperty('--kb-cover', Math.max(0, Math.round(sh.getBoundingClientRect().bottom - seen)) + 'px');
  const body = $('#sheet-body'), r = f.getBoundingClientRect(), top = Math.max(body.getBoundingClientRect().top, vv.offsetTop);
  if (r.bottom > seen - 12) body.scrollTop += r.bottom - (seen - 12);          // field hidden by the keyboard: lift it
  else if (r.top < top + 4) body.scrollTop -= top + 4 - r.top;                  // above the panel's visible part
}
// Tapping a text field (owner, 2026-11-24: "the app jolts down and then back up" as the keyboard comes up): an iPhone
// scrolls the whole page to bring the field above the keyboard, and unscrollPage then snaps it back. The in-map search
// never did this because it is focused with preventScroll. So a tap on any text field that is not yet focused focuses it
// the same way, with the caret at the end; the panel code above keeps the field visible inside its panel instead.
const TEXT_TYPES = new Set(['text', 'search', 'email', 'tel', 'url', 'password', 'number', '']);
let tapFrom = null;                 // where the touch began: a touch that moved is a scroll, not a tap
document.addEventListener('touchstart', (e) => { const t = e.touches[0]; tapFrom = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { passive: true });
document.addEventListener('touchend', (e) => {
  const f = e.target;
  if (!(f instanceof HTMLElement) || f === document.activeElement || f.disabled || f.readOnly) return;
  if (!(f.tagName === 'TEXTAREA' || (f.tagName === 'INPUT' && TEXT_TYPES.has(f.getAttribute('type') || '')))) return;
  const t = e.changedTouches[0];
  if (e.touches.length || e.changedTouches.length !== 1 || !tapFrom || Math.hypot(t.clientX - tapFrom[0], t.clientY - tapFrom[1]) > 10) return;
  e.preventDefault();               // no native focus, so no page scroll; focusing here still opens the keyboard
  f.focus({ preventScroll: true });
  try { const n = f.value.length; f.setSelectionRange(n, n); } catch { /* email and number fields have no caret API */ }
  unscrollPage();
}, { passive: false });
$('#sheet').addEventListener('focusin', () => { if (sheetField()) { unscrollPage(); fitSheetToKeyboard(); } });
$('#sheet').addEventListener('focusout', () => setTimeout(fitSheetToKeyboard, 0));
if (window.visualViewport) {
  const onVV = () => {
    if (document.activeElement === $('#f-resort')) { unscrollPage(); fitStartToKeyboard(); } else if ($('#start-panel').classList.contains('kb')) fitStartToKeyboard();
    if (sheetField()) { unscrollPage(); fitSheetToKeyboard(); } else if ($('#sheet').classList.contains('kb')) fitSheetToKeyboard();
  };
  window.visualViewport.addEventListener('resize', onVV);
  window.visualViewport.addEventListener('scroll', onVV);
}
window.addEventListener('scroll', () => { if (document.activeElement === $('#f-resort') || sheetField()) unscrollPage(); });
dragPanel($('#sheet'), { zone: 64, onDown: () => closeSheet() });
window.addEventListener('resize', () => requestAnimationFrame(() => layoutGlobe(false)));
// The title can grow after the first layout without the window resizing: in the iPhone app the phone's top safe area
// and the title font arrive late, and the globe kept its first, too-large size. Frame it again whenever the title moves.
new ResizeObserver(() => requestAnimationFrame(() => layoutGlobe(false))).observe($('.start-top'), { box: 'border-box' });
document.fonts?.ready.then(() => requestAnimationFrame(() => layoutGlobe(false)));
document.addEventListener('input', onInput);
document.addEventListener('change', onInput);
document.addEventListener('visibilitychange', () => { syncSensors(); if (!S.map) return; if (document.visibilityState === 'visible') { wakeLock(); S.mlock?.resume(); if (needsLocation()) ensureLocation(true); refreshLive(false); } else autosave(); });
window.addEventListener('pagehide', () => { autosave(); if (S.crumbRec) saveTracks(true); });
// ---------- phone sensors (#552, src/sensors.js): the barometer and motion activity (phone apps, once the phone allowed
// them), the compass (while the map is open) and the battery. All on by default, each can be turned off in More
// (meaning of the stored values: sensorOn and motionState in src/sensors.js). Readings stay on the phone; only the
// "battery low" flag goes to the group with the position.
const sensors = createSensors({
  baro: (r) => S.height.baro(r.t, r.rel),
  activity: (r) => S.act.update(r),
  heading: onHeading,
  battery: onBattery,
});
/** The motion switch shows on until turned off; the sensors run once the phone allowed them (motionState 'on'). */
const motionOn = () => sensors.native && motionState(prefs.get('motion', null)) !== 'off';
const motionLive = () => sensors.native && motionState(prefs.get('motion', null)) === 'on';
const compassOn = () => sensorOn(prefs.get('compass', null));
const saverPref = () => sensorOn(prefs.get('saver', null));
const saverOn = () => saverPref() && S.battery.saver;
const batWarnOn = () => sensorOn(prefs.get('batWarn', null));
/** Start or stop each sensor for what the app is doing now (called with every redraw of the map's buttons). */
function syncSensors() {
  const mapOpen = !!S.map && !!S.place && !S.map.paused && document.visibilityState === 'visible';
  const at = S.me || S.place;
  const tracking = !!S.map && (!!S.loc?.active || needsLocation());
  if (tracking && S.me) askMotionSensors();   // after the location question, so the two never meet
  sensors.want({ motion: motionLive() && tracking, compass: compassOn() && mapOpen,
    battery: true, place: at ? { lat: at.lat, lon: at.lon } : null });
}
function onHeading(r) {
  if (S.compass.update(r.t, r.deg, r.acc) == null) return;
  const me = S.map?.me, now = performance.now();
  if (!me || me.moving || me.lift || now - (S.headingAt || 0) < 120 || !S.compass.turned()) return;
  S.headingAt = now;
  const heading = S.compass.radAt(Date.now());
  if (S.me) S.me.heading = heading;
  S.map.setMe({ ...me, heading });
}
function onBattery(r) {
  const known = S.battery.known;
  if (!S.battery.update(r).changed && known) return;
  applySaver();
  tellGroupBattery();
  if (S.sheet === 'group' || S.sheet === 'advanced') renderSheet();
}
/** The group hears about a change of the "battery low" flag at once, not only with the next position. */
function tellGroupBattery() {
  const pos = S.group?.client.lastPos, lowBat = shareLowBattery(S.battery.low, batWarnOn());
  if (!pos || !S.sharing || !!pos.lowBat === lowBat) return;
  const next = { ...pos };
  delete next.lowBat;
  if (lowBat) next.lowBat = true;
  S.group.client.sendPos(next);
  if (S.lastSent) S.lastSent.lowBat = lowBat;
}
/** Battery saver: a lighter map and, in the phone apps, fewer position updates while the battery is low. */
function applySaver() {
  const on = saverOn();
  S.map?.setSaver(on);
  S.loc?.setSaver(on);
  if (on && !S.saverTold) { S.saverTold = true; toast(t('Battery low: the map is drawn lighter to save battery.')); }
  if (!on) S.saverTold = false;
}
async function setCompass(on) {
  // the iPhone's question must come from the tap itself, so it is asked first
  if (on) S.compassAsked = true;
  if (on && !(await sensors.askCompass())) {
    prefs.set('compass', false);
    toast(t('Motion and orientation access was not allowed, so the compass is off.'));
  } else prefs.set('compass', on);
  syncSensors(); renderSheet();
}
/** Phone apps: motion sensors are on by default, so the phone's own question (iPhone Motion & Fitness, Android Physical
 *  activity) comes by itself the first time the map tracks the skier: a ski day, the trail or a shared position. A no
 *  from the phone turns the switch off and the app works without them; the switch in More asks again. */
async function askMotionSensors() {
  if (!sensors.native || S.testMode || S.motionAsked || motionState(prefs.get('motion', null)) !== 'ask') return;
  S.motionAsked = true;                            // once per start of the app
  const a = await sensors.available();
  if (!a.baro && !a.activity) return;              // nothing to ask for: stays "on", unused
  const r = await sensors.askMotion();
  if (motionState(prefs.get('motion', null)) !== 'ask') return;   // the skier used the switch meanwhile
  // Android: the barometer needs no permission, so it still helps when physical activity was not allowed
  prefs.set('motion', r.granted || r.baro === true ? Date.now() : false, true);
  syncSensors(); if (S.sheet === 'advanced') renderSheet();
}
async function setMotion(on) {
  if (!on) { prefs.set('motion', false); syncSensors(); renderSheet(); return; }
  const r = await sensors.askMotion();
  // Android: the barometer needs no permission, so it still helps when physical activity was not allowed
  const ok = !!r.granted || r.baro === true;
  prefs.set('motion', ok ? Date.now() : false);
  if (!r.granted) toast(r.baro === true ? t('Physical activity was not allowed, so walking and driving are not recognised. The barometer still helps.') : t('Motion access is off for SkiWithMe. To use it, open iPhone Settings → SkiWithMe → Motion & Fitness.'), 9000);
  syncSensors(); renderSheet();
}
// A browser with a compass permission step (iPhone Safari, newer Chrome) asks only from a tap: the tap that opens a
// mountain ("Ski Here"), or the first tap on the map once it is open (it also forgets the answer between visits, so this
// comes again on the next visit). A no turns the switch off; a tap that could not ask changes nothing.
document.addEventListener('click', (e) => {
  if (S.compassAsked || !compassOn() || !sensors.compassNeedsAsk()) return;
  if (!e.target?.closest?.('[data-act="ski-here"]') && !(S.map && !globe)) return;
  S.compassAsked = true;
  sensors.askCompass().then((ok) => {
    if (ok === false && compassOn()) { prefs.set('compass', false, true); syncSensors(); if (S.sheet === 'advanced') renderSheet(); }
    else if (ok === null) S.compassAsked = false;
  });
}, true);

catchJoinLink();
// ---------- the card on the phone's lock screen (#1083, src/livecard.js); ready before the first drawing. Only the phone apps have window.SkiWithMeCard
const lockCard = window.SkiWithMeCard ? new LiveCard(window.SkiWithMeCard) : null;
const lockCardOn = () => prefs.get('lockCard', true) !== false;
const lockFriendsOn = () => prefs.get('lockFriends', true) !== false;
let lockStats = null;   // the stats run through every point of the day: worked out again after 5 s at the earliest
const booted = boot();
booted.then(openJoinLink);
window.SkiWithMeLinks?.onJoin(() => booted.then(joinLinkWhenFree));
// a tapped notification in the phone apps (#1057, ios-beta/native.js), also the one that started the app
window.SkiWithMePush?.onTap((at) => booted.then(() => S.acctReady).catch(() => {}).then(() => { if (isHidden('#modal') && !S.nav) openForecastFromAlert(at); }));

/** Shown when tracking starts on the website (unless switched off): the screen has to stay on, pocket mode helps. */
function trackNotice() {
  // the iPhone and Android apps keep tracking with the phone locked, so the notice is for the website only
  if (prefs.get('trackNoteOff', false) || !POCKET) return;
  if ($('#modal .maphelp') && !$('#modal').classList.contains('hidden')) { S.noteAfterAsk = true; return; }
  showModal(`<div class="modal-box"><button class="x" data-act="modal-cancel" aria-label="Close">✕</button>
    <h2>Keep SkiWithMe open</h2>
    <p>Tracking only runs while the app is open on screen. If the phone locks or you switch apps, tracking pauses until you come back.</p>
    ${POCKET ? '<p>To save battery, turn on <b>Pocket mode</b>: the screen goes dark and ignores touches in your pocket, while tracking, GPS and spoken directions keep going. Press and hold to unlock.</p>' : ''}
    <label class="check"><input type="checkbox" id="f-tracknote" /> Don't show this again</label>
    ${POCKET ? '<button class="btn" data-act="track-pocket">Turn on pocket mode</button>' : ''}
    <button class="btn alt" data-act="modal-cancel">Got it</button></div>`);
}

// ---------- location
function onFix(fix) {
  const [x, y] = S.geo.toLocal(fix.lat, fix.lon);
  let heading = fix.heading;
  if (heading == null && S.me) {
    const d = Math.hypot(x - S.me.x, y - S.me.y);
    heading = d > 3 ? Math.atan2(x - S.me.x, y - S.me.y) : S.me.heading;
  }
  const inBounds = S.geo.inBounds(x, y);
  // the phone's motion activity (#552, src/activity.js): standing still, walking or driving, with careful rules
  const kind = S.act.kindAt(fix.t);
  const act = activityFor(kind, { inBounds, onLift: !!S.lift, speed: Number.isFinite(fix.speed) ? fix.speed : 0,
    nearSki: kind === 'car' && inBounds ? nearSkiing(S.resort, x, y) : true });
  // skiing or standing (#548, src/ridepose.js): the phone's own speed when it gives one, else distance beyond the fix's accuracy
  const { speed, riding: moving } = S.pose.update({ t: fix.t, x, y, acc: fix.acc, speed: fix.speed, still: act === 'still' });
  // standing: the compass shows which way the skier faces (#552)
  if (!moving) heading = S.compass.radAt(Date.now()) ?? heading;
  // one height from the map's ground, the GPS height and the barometer (#552, src/height.js)
  const z = S.height.fix({ t: fix.t, alt: fix.alt, altAcc: fix.altAcc, ground: inBounds ? S.geo.elev(x, y) : NaN, onLift: !!S.lift });
  S.me = { x, y, lat: fix.lat, lon: fix.lon, alt: fix.alt, z, heading, acc: fix.acc, t: fix.t, inBounds, speed };
  S.gpsMsg = '';
  const tfix = { ...fix, z, steady: S.height.steadyAt(fix.t), act };
  if (S.tracker) S.tracker.add(tfix); else if (S.crumbRec) S.crumbRec.add(tfix);
  // Lift riding is worked out from every fix, whether or not stats or directions are on.
  const was = S.lift?.id;
  S.lift = S.me.inBounds && !(fix.acc > 60) ? S.sense.update(x, y, fix.t) : null;
  if (S.lift?.id !== was && S.nav) S.nav.lastCalc = 0;   // getting on or off a lift changes the route at once
  if (S.lift && S.lift.id !== was) sendLiveWait(S.lift);
  // motion lock (#307): pause the screen while skiing or riding fast, never on a lift
  if (S.mlock.update({ t: fix.t, x, y, z: Number.isFinite(z) ? z : S.geo.elev(x, y), speed: fix.speed, acc: fix.acc, inBounds: S.me.inBounds, onLift: !!S.lift })) setMotionLock(S.mlock.locked);
  else if (S.mlock.locked) mlockSpeed();
  const riding = moving && !S.lift;
  const me = S.me.inBounds ? { x, y, heading, avatar: myAvatar(), color: S.profile.color, moving: riding, lift: S.lift } : null;
  S.map.setMe(me);
  // The phone apps send a fix only after 2 m of movement: with none for a while, the rider stands.
  clearTimeout(S.poseTimer);
  if (riding && me) S.poseTimer = setTimeout(() => { S.pose.still(); if (S.me?.t === fix.t) { S.me.speed = 0; S.map.setMe({ ...me, moving: false }); } }, POSE.QUIET_MS);
  if (S.group && S.sharing) {
    const now = Date.now(), last = S.lastSent;
    const moved = last ? Math.hypot(x - last.x, y - last.y) : Infinity;
    const lowBat = shareLowBattery(S.battery.low, batWarnOn());
    if (!last || now - last.t > (moved > 4 ? 4000 : 20000) || last.lowBat !== lowBat) {
      S.lastSent = { x, y, t: now, lowBat };
      S.group.client.sendPos({ lat: fix.lat, lon: fix.lon, acc: fix.acc, spd: sharedSpeed(speed, riding), hdg: heading == null ? null : (heading * 180) / Math.PI, st: S.lift ? 'lift' : S.tracker ? ['idle', 'ski', 'lift'][S.tracker.state] : speed > 2.5 ? 'ski' : 'idle', ...(lowBat ? { lowBat: true } : {}) });
    }
  }
  if (S.followMe && S.me.inBounds) { S.map.focus(x, y, 700); S.followMe = false; }
  if (S.nav) recalcNav();
  renderChrome();
  if (S.tab === 'track' && S.sheet === 'track') renderTrackLive();
  if (S.sheet === 'sos') renderSheet();
}

/** Optional frames-per-second readout (More > Show frame rate). */
function fpsReadout() {
  let el = document.getElementById('fps');
  clearInterval(fpsReadout.timer);
  if (!S.showFps) { el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'fps'; el.style.cssText = 'position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 58px);z-index:30;font:600 12px/1 ui-monospace,monospace;color:#fff;background:rgba(10,20,30,.72);padding:5px 7px;border-radius:8px;pointer-events:none'; document.body.appendChild(el); }
  const tick = () => { const p = S.map?.perf; el.textContent = p ? `${p.fps} fps · Q${p.q}${p.limited ? ' · slowed by phone' : ''}` : 'move the map…'; };
  tick(); fpsReadout.timer = setInterval(tick, 500);
}

const needsLocation = () => !!(S.sharing || S.tracker || S.crumbRec);

/** quiet: use location only if it is already allowed, and ask nothing (while "Resume sharing" is on offer). */
function ensureLocation(quiet = false) {
  if (S.loc.active) return;
  if (quiet) { const { loc } = S; loc.startIfAllowed(() => S.loc === loc && needsLocation()); return; }
  // The first time location is turned on, ask once (an active choice, never pre-ticked) whether to help the maps.
  // Never ask on a child's phone (no age-gated map-help prompt should block sharing with a parent).
  const isChildOrUnder = !!(prefs.get('group', null)?.kid || S.group?.state?.kid || prefs.get('ageGate', null) === 'under');
  if (!S.testMode && !isChildOrUnder && prefs.get('contribAsked', null) == null) { askMapHelp(); return; }
  S.loc.start();
}

/** People who switched map help on before lift waits existed agreed to "never times": ask them once, never assume. */
function askLiftWaits() {
  if (!prefs.get('contrib', null) || prefs.get('contribW', null) != null || !$('#modal').classList.contains('hidden')) return;
  showModal(`<div class="modal-box maphelp">
    <h2>Map help can now include lift waits</h2>
    <p>You are helping improve the maps. May the app also send how long you waited at each lift, with the hour of day? It is used to show the usual wait at each lift and to pick quicker lifts in directions.</p>
    <p class="sub">Each wait is also sent as you board, so others see the line right now; those are deleted after one hour.</p>
    <p class="sub">Never your track, exact times, speed or who you are. A lift’s usual wait is shown only once at least 5 different ski days reported it. Change it any time in More → Privacy &amp; map help.</p>
    <button class="btn" data-act="liftwaits" data-v="1">Yes, include lift waits</button>
    <button class="btn alt" data-act="liftwaits" data-v="0">No, keep it as it is</button>
    <p class="note" style="text-align:center"><a href="/legal/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a></p></div>`);
}

// ---------- age (terms section 1, privacy policy "Children"): accounts, groups and anything sent to us need 13 or over.
// Asked once, neutrally (a year of birth, not "are you over 13?"), the first time one of them is used. Only the outcome is
// kept on the phone, never the year; an answer under 13 is remembered so the question cannot simply be answered again.
const AGE_GATED = new Set(['create-group', 'join-group', 'start-join-go', 'signin-start', 'signin-provider', 'link-start', 'report-send', 'report-reply', 'fb-send']);
const AGE_MIN = 13;
/** Where the law makes the App Store or Google Play share the person's age range (Texas SB 2420; ios-beta/native.js
 *  sets window.SkiWithMeAge), the store's answer decides ahead of the year-of-birth question. Either answer
 *  "under 13" closes the same features, and stops what this phone was still sending (stopUnder13): the group is left, map
 *  help switched off and the account signed out on this phone. The website has no store signal and keeps the question alone. */
async function storeAgeCheck() {
  const store = await window.SkiWithMeAge?.check().catch(() => null);
  const minor = window.SkiWithMeAge?.minor;
  if (minor === true || minor === false) keepMinor({ minor, at: Date.now() });
  if (!store) return;
  prefs.set('ageGate', mergeAge(prefs.get('ageGate', null), store));
  if (store === 'under') await stopUnder13();
}
/** Under 18 or not, kept with when it was learned. Comparing totals is for adults: a minor's choice is not kept. */
function keepMinor(answer) {
  prefs.set('minor', answer);
  if (answer.minor) prefs.set('compare', null);
}
/** An "under 13", from the store or the year of birth, stops what this phone was still sending. */
async function stopUnder13() {
  prefs.set('contrib', null); prefs.set('contribW', false);
  // a child in their parent's family group stays in it: the parent agreed to that (#534)
  if (!prefs.get('group', null)?.kid) { prefs.set('group', null); if (S.group) await leaveGroup(false).catch(() => {}); }
  if (!acct.signedIn()) return;
  // only a signed-in account can delete its Strava key (#1056): when that did not get through, stay signed in for the next try
  const r = await acct.postJson('/api/strava/disconnect').catch(() => null);
  if (r && r.status < 500) await acct.signOut().catch(() => {});
  await afterPassChange().catch(() => {}); renderSheet();
}
/** Both need a signal: an "under 13" given without one is finished at the next start, once the account is known. */
async function finishUnder13() { if (prefs.get('ageGate', null) === 'under' && acct.signedIn()) await stopUnder13(); }
/** True when the person may go on; otherwise asks (then calls `then` if 13 or over) or explains, and returns false. */
function ageOk(then) {
  const a = prefs.get('ageGate', null);
  if (a === 'ok') return true;
  if (a === 'under') { ageRefused(); return false; }
  askBirthYear(then);
  return false;
}
/** Comparing totals is for people 18 and over (Connor, 2026-12-30): asked once here when the app does not know yet. */
function setCompare(on) {
  if (!on || isMinor(prefs.get('minor', null)) === false) { compare.set(on); return; }
  askBirthYear(() => {
    if (isMinor(prefs.get('minor', null)) === false) compare.set(true); else toast('Comparing totals is for people 18 and over.', 5000);
    renderSheet();
  });
}
function askBirthYear(then) {
  S.ageThen = then;
  const now = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => now - i);
  showModal(`<div class="modal-box agegate"><button class="x" data-act="modal-cancel" aria-label="Close">✕</button>
    <h2>${t('What year were you born?')}</h2>
    <select class="field" id="f-birthyear"><option value="">${t('Year')}</option>${years.map((y) => `<option value="${y}">${y}</option>`).join('')}</select>
    <button class="btn" data-act="age-go">${t('Continue')}</button></div>`);
}
function ageRefused() {
  showModal(`<div class="modal-box agegate"><button class="x" data-act="modal-cancel" aria-label="Close">✕</button>
    <h2>${t('Ask a parent or guardian')}</h2><p>${t('Accounts, groups and sending things to SkiWithMe are for people 13 and over. You can still look at the map with a parent or guardian.')}</p>
    <p>${t('A parent or guardian can add you to a family group: they create a group with “{0}” switched on and tap “{1}”. Then scan the QR code it shows, or type that code under “{2}”.', t('This group includes a child under 13'), t('Add a child'), t('Join Group'))}</p>
    <button class="btn" data-act="modal-cancel">OK</button></div>`);
}

function askMapHelp() {
  if ($('#modal .maphelp')) return;
  showModal(`<div class="modal-box maphelp">
    <h2>Turning on your location</h2>
    <p>SkiWithMe uses your location on this phone to show where you are, which run you are on, directions and your stats. It stays on your phone, unless you create or join a group: then the group’s members see your position.</p>
    <h3 style="margin:14px 0 4px">Help improve the maps?</h3>
    <p class="sub">After each ski day, send which runs you skied, the spots you skied off the mapped runs, and how long you waited at each lift with the hour of day. Never your track, exact times, speed or who you are, and nothing from lodges or car parks. Change it any time in More → Privacy &amp; map help.</p>
    <p class="sub">Each wait is also sent as you board, so others see the line right now; those are deleted after one hour.</p>
    <button class="btn" data-act="maphelp" data-v="1">Yes, help improve the maps</button>
    <button class="btn alt" data-act="maphelp" data-v="0">No thanks</button>
    <p class="note" style="text-align:center"><a href="/legal/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a></p></div>`);
}

let lock = null;
async function wakeLock() {
  // Keep the screen awake while tracking/sharing: iOS stops web GPS when the screen locks.
  if (!(S.tracker || S.crumbRec || S.nav || S.filming || (S.group && S.sharing)) || document.visibilityState !== 'visible') return;
  try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch { /* not supported / denied */ }
}
function releaseWake() { if (!(S.tracker || S.crumbRec || S.nav || S.filming || (S.group && S.sharing))) { lock?.release?.().catch(() => {}); lock = null; } }

// ---------- sessions (solo tracking and group sessions)
function startSession(kind) {
  if (S.tracker) { if (kind === 'group') { S.session.kind = 'group'; S.session.group = S.group?.code; } return; }
  S.tracker = new Tracker(S.geo, S.resort.lifts);
  stopCrumbs();                               // stats tracking records the track itself from here on
  S.session = { id: 's' + Date.now(), resort: S.place.id, kind, group: kind === 'group' ? S.group?.code : null, start: Date.now(), sim: S.testMode, end: null, active: true, routes: [], points: S.tracker.points, stats: null, frame: S.geo.p };
  ensureLocation(kind === 'group' && resumeOffered());
  wakeLock();
}

async function autosave() {
  if (!S.session) return;
  S.session.stats = stripStats(S.tracker.stats);
  S.session.end = Date.now();
  try { await sessions.put({ ...S.session }); } catch (e) { console.warn('autosave failed', e); }
}

/** quiet: ask nothing about location. leaving: the mountain is being closed, so its tracks do not start again. */
async function endSession(reason, { quiet = false, leaving = false } = {}) {
  if (!S.session) return null;
  const s = S.session;
  s.stats = stripStats(S.tracker.stats);
  s.end = s.points.length ? s.points[s.points.length - 1][0] : Date.now();
  if (s.points.length) s.start = Math.min(s.start, s.points[0][0]);
  s.active = false;
  S.session = null; S.tracker = null;
  releaseWake();
  const worth = s.points.length >= 5 || s.routes.length;
  try { if (worth) await sessions.put(s); else await sessions.del(s.id); } catch (e) { toast('Could not save this session on the phone.'); return null; }
  S.historyLoaded = false;
  if (S.crumbsOn) { loadHistory(); if (!leaving) startCrumbs(quiet); }
  if (worth) badges.saved(s.id);
  if (worth) toast(`${reason} ${s.stats.runCount === 1 ? t('Saved 1 run to History.') : t('Saved {0} runs to History.', s.stats.runCount)}`);
  renderChrome();
  return worth ? s : null;
}

/** After a ski day is saved, maybe show the App Store's or Google Play's own rating pop-up (#537, src/rateprompt.js).
 *  Phone apps only: window.SkiWithMeReview comes from ios-beta/native.js. Waits a moment so the day's summary shows
 *  first, then checks again that nothing else is going on. */
function askRatingLater(day) {
  const review = globalThis.SkiWithMeReview;
  if (!review || !goodDay(day)) return;
  setTimeout(() => {
    const rec = readRate(), version = import.meta.env.VITE_APP_BUILD;
    const app = { recording: !!S.session, navigating: !!S.nav, sheet: isHidden('#sheet') ? null : S.sheet,
      modal: !isHidden('#modal') || !!$('#consent') || !!$('#docview:not(.hidden)') };
    if (!shouldAsk({ day, rec, version, app })) return;
    writeRate(markAsked(rec, version));
    review.request().catch(() => { /* the store decides; nothing to tell the skier */ });
  }, 4000);
}

function stripStats(st) {
  const { speed, state, rejected, ...rest } = st;
  return { ...rest, rejected };
}

/** After the app was closed mid-session: resume if it was moments ago, otherwise file it in History. */
async function recoverSession() {
  let list;
  try { list = await sessions.list(); } catch { return; }
  for (const s of list.filter((x) => x.active)) {
    const lastT = s.points.length ? s.points[s.points.length - 1][0] : s.start;
    // a day begun on an earlier map of the mountain is not carried on: its points and the new ones would not share one frame
    if (!S.session && resortOf(s) === S.place.id && Date.now() - lastT < 10 * 60 * 1000 && dayHere(s, hereMap()) === s) {
      S.tracker = new Tracker(S.geo, S.resort.lifts);
      S.tracker.points = s.points;
      S.tracker.state = s.points.length ? s.points[s.points.length - 1][4] : 0;
      S.session = s;
      ensureLocation(resumeOffered()); wakeLock();
      toast('Resumed your tracking session.');
    } else {
      s.active = false; s.end = lastT; s.stats = stripStats({ ...computeStats(s.points), rejected: s.stats?.rejected || 0 });
      if (s.points.length >= 5 || s.routes?.length) await sessions.put(s); else await sessions.del(s.id);
    }
  }
}

// ---------- my tracks (breadcrumbs)
// "Show where I've skied" works on its own: with stats tracking off it runs a light,
// location-only recorder. Those tracks are kept for the map only - never in History.
const MAX_TRACK_POINTS = 60000;

/** Keep just the skied parts of a recording (plus the point before each, so segments join up). */
function skiOnly({ points: P, geo }) {
  const out = [];
  let kept = -2;
  for (let i = 1; i < P.length; i++) {
    if (P[i][4] !== ST.SKI || P[i][5]) continue;
    if (kept !== i - 1) out.push([...P[i - 1].slice(0, 4), 0, 1]);   // start of a stretch: marked as a gap so it isn't joined to the last one
    out.push(P[i].slice(0, 6));
    kept = i;
  }
  return withFrame(out, geo);
}

function startCrumbs(quiet = false) {
  if (!S.crumbsOn || S.tracker || S.crumbRec || !S.map) return;
  S.crumbRec = new Tracker(S.geo, S.resort.lifts);
  ensureLocation(quiet);
  wakeLock();
}

async function saveTracks(withLive = false) {
  const lists = withLive && S.crumbRec ? [...S.tracksSaved, skiOnly(S.crumbRec)] : S.tracksSaved;
  try { await kv.set(pkey('tracks'), lists.filter((l) => l.length > 1)); } catch { /* storage full or unavailable */ }
}

/** Stop the location-only recorder and keep what it recorded. */
async function stopCrumbs() {
  if (!S.crumbRec) return;
  const pts = skiOnly(S.crumbRec);
  S.crumbRec = null;
  if (pts.length > 1) {
    S.tracksSaved.push(pts);
    let total = S.tracksSaved.reduce((n, l) => n + l.length, 0);
    while (total > MAX_TRACK_POINTS && S.tracksSaved.length > 1) total -= S.tracksSaved.shift().length;   // oldest tracks go first
    await saveTracks();
  }
  releaseWake();
}

/** Draw a light dotted trail of where you have skied. */
function showTracks() {
  if (!S.map) return;
  if (!S.crumbsOn) { S.map.setBreadcrumbs(null); return; }
  const lists = [];
  if (S.tracker) lists.push(S.tracker.points);
  if (S.crumbRec) lists.push(S.crumbRec.points);
  if (S.crumbScope === 'all') {
    lists.push(...(S.tracksSaved || []).map((l) => trackHere(l, S.place.id, hereMap())));
    for (const s of S.history || []) if (!s.origin) lists.push(s.points);
  }
  S.map.setBreadcrumbs(lists);
}

function tracksCard() {
  const all = S.crumbScope === 'all';
  const saved = (S.tracksSaved || []).length + (S.history || []).length;
  return `<div class="card"><h3>My tracks</h3>
    <div class="rowf"><div class="grow"><h4 style="margin:0 0 3px">Show where I've skied</h4><div class="sub">A dotted pink trail on the map along the runs you come down.</div></div><label class="switch"><input type="checkbox" id="f-crumbs" ${S.crumbsOn ? 'checked' : ''} /><i></i></label></div>
    <div class="seg" style="margin-top:12px"><button data-act="crumb-scope" data-v="session" class="${all ? '' : 'on'}">Today</button><button data-act="crumb-scope" data-v="all" class="${all ? 'on' : ''}">All saved${saved ? ` (${saved})` : ''}</button></div>
    <p class="note" style="font-size:14px">Tracks show downhill runs, excluding lifts.${S.crumbsOn ? (S.tracker ? ' Recording along with your stats.' : ` Recording your location only: no stats, and nothing is added to History.${S.me ? '' : ' Waiting for GPS.'}`) : ''}</p>
    ${POCKET ? `<div class="rowf" style="gap:10px;font-weight:600;font-size:14.5px">${ICON.info}<span>Keep the app open and screen on while tracking.</span></div>` : ''}
    ${(S.tracksSaved || []).length ? '<button class="btn alt" data-act="clear-tracks" style="margin:12px 0 0">Clear saved location-only tracks</button>' : ''}</div>`;
}

// ---------- family groups (#534): a parent adds a child under 13, seen by the parent only
/** The app's web address, put in the child code's QR code (ios-beta/prepare.mjs puts the live one in the phone apps). */
const siteOrigin = () => location.origin;

function familyNotice() {
  const pts = FAMILY_NOTICE.points.map(([h, p]) => `<h3 style="margin:12px 0 2px">${esc(t(h))}</h3><p class="sub" style="margin:0">${esc(t(p))}</p>`).join('');
  showModal(`<div class="modal-box"><button class="x" data-act="family-cancel" aria-label="Close">✕</button>
    <h2>${esc(t(FAMILY_NOTICE.title))}</h2>${pts}
    <label class="rowf" style="gap:10px;margin:14px 0 10px;align-items:flex-start"><input type="checkbox" id="f-family-ok" /><span>${esc(t(FAMILY_NOTICE.agree))}</span></label>
    <button class="btn" data-act="family-agree" disabled>${t('Agree and start the group')}</button>
    <button class="btn alt" data-act="family-cancel">${t('Cancel')}</button>
    <p class="note" style="text-align:center"><a href="/legal/privacy#children" target="_blank" rel="noopener noreferrer">${t('Privacy policy')}</a></p></div>`);
}

/** Record the parent's consent (signed in with their own email), then start the family group with this phone as parent. */
async function startFamilyGroup(btn) {
  const r = await acct.familyConsent(FAMILY_NOTICE_V).catch(() => ({ ok: false }));
  if (!r.ok) {
    btn.disabled = false;
    toast(r.status === 401 ? t('Sign in with your own email first (More → SkiWithMe Pass). The confirmation is sent there.') : t('Could not save your consent. Check your connection.'), 6000);
    return;
  }
  try {
    const { code, pk } = await createFamilyGroup();
    hideModal(); S.familyOn = false;
    await joinGroup(code, true, false, false, { pk });
    openSheet('group');
  } catch (err) { btn.disabled = false; if (err.signIn) { hideModal(); await acct.refreshMe(); askAccount(); } else toast(t(err.message)); }
}

/** The child code on the parent's phone: a QR code for the child's phone camera, and the same code to type. */
function showChildCode(code, m) {
  const typed = `${code}-${m.code}`, until = m.until + (S.group?.skew || 0);
  showModal(`<div class="modal-box" style="text-align:center"><button class="x" data-act="modal-cancel" aria-label="Close">✕</button>
    <h2>${t('Add a child')}</h2>
    <p class="sub">${t('On your child\'s phone, open the camera and point it at this code. Or open SkiWithMe there, tap Join Group and type the code below.')}</p>
    <div style="display:inline-block;background:#fff;padding:8px;border-radius:12px;margin:8px 0">${/* safe: an SVG made by src/qr.js from the code alone */ qrSvg(`${siteOrigin()}/?child=${typed}`, 220)}</div>
    <div class="bigcode" translate="no" style="font-size:26px">${esc(typed)}</div>
    <p class="note">${esc(t('Works once, until {0}.', fmtClock(until)))}</p>
    <button class="btn" data-act="modal-cancel">${t('Done')}</button></div>`);
}

// ---------- group
function myId() { return S.group?.client?.id || S.profile.id; }

/** Sharing was on when the app was last closed, and the person has not answered the offer to resume it yet. */
function resumeOffered() { return !!(S.joining || prefs.get('group', null))?.resume; }

/** family: {pk} for the parent starting a family group, {invite, nick} for a child joining one (#534). */
async function joinGroup(code, sharing = false, silent = false, resume = false, family = null) {
  code = groupCode(code);
  if (!code) { if (!silent) toast('A group code is 6 letters and numbers.'); return; }
  if (S.group) S.group.client.stop();
  const g = (S.group = { code, state: null, status: 'connecting', client: null });
  const created = S.groupFresh === code;   // the sheet says "Your group is ready."; "Joined group" would wipe out the invite's message (#743)
  S.sharing = sharing;
  // the app open twice is one member: the choice made in the other window counts here too, without asking or saving
  const follow = (on) => {
    if (S.group !== g) return;
    S.sharing = on;
    if (on) { ensureLocation(true); wakeLock(); } else releaseWake();
    renderChrome(); refreshGroupSheet();
  };
  const savedGrp = prefs.get('group', null);
  const kid = !!family?.invite || (savedGrp?.code === code && !!savedGrp?.kid);
  const kidNick = family?.nick || (kid && savedGrp?.code === code ? savedGrp.nick || '' : '');
  g.client = new GroupClient(code, sentProfile(kidNick), {
    status: (st) => { g.status = st; renderChrome(); refreshGroupSheet(); },
    sharing: follow,
    saved: () => { if (!g.stored) return null; const s = prefs.get('group', null); return s?.code === code ? !!s.sharing : 'left'; },
    state: (st) => {
      const first = !g.state;
      g.state = st; g.skew = g.client.skew || 0;
      compare.sync();
      if (first && st.resort && st.resort !== S.place.id && placeById(st.resort)?.available) offerGroupMountain(g.code, placeById(st.resort));
      if (first) {
        startSession('group');
        if (S.closures.size && !st.closures.length && !st.kid && !st.waiting) g.client.setClosures(...sharedClosures(S.closures, S.resort));
        if (!silent && !created) toast(`Joined group ${code}`);
      }
      // shared closures are run numbers: taken only when they were marked on this phone's build of the map
      if (takeClosures(S.resort, st, S.closures, first)) setClosures(new Set(st.closures), false);
      syncFriends();
      if (S.nav) recalcNav();
      renderChrome();
      refreshGroupSheet();
    },
    error: (m) => toast(t(m)),
    reported: () => toast(t('Thank you. We will look at your report.')),
    invite: (m) => showChildCode(code, m),
    ended: (reason, message) => {
      const was = S.group === g, quiet = resumeOffered();
      if (was) { S.group = null; S.groupFresh = null; S.sharing = false; S.map.setFriends([]); S.map.setMeet(null); }
      compare.forget(code);
      if (was && prefs.get('group', null)?.code === code) prefs.set('group', null);   // not a group joined since in another window
      if (was && S.nav && ['friend', 'meet'].includes(S.nav.target.type)) endNav();
      const why = reason === 'closed' ? t('The group was closed.') : reason === 'removed' ? t(message || 'The group creator removed you from this group.') : '';
      // said here too: endSession only speaks when there was something to save
      if (why) { toast(why); endSession(why, { quiet }); } else if (reason !== 'left') toast(t(message || 'Could not join that group.'));
      renderChrome();
      if (S.sheet === 'group') renderSheet();
    },
  }, S.place.id, family || {});
  g.client.sharing = sharing;
  prefs.set('group', { code, sharing, resort: S.place.id, resume, ...(kid && { kid: true, ...(kidNick && { nick: kidNick }) }) });
  g.stored = !!prefs.get('group', null);          // false in a private window that keeps nothing
  if (sharing) { ensureLocation(); wakeLock(); }
  renderChrome();
}

async function leaveGroup(closeForAll) {
  const g = S.group;
  if (!g) return;
  if (closeForAll) { g.client.close(); return; } // server confirms with "closed" -> ended('closed')
  g.client.leave();
  compare.forget(g.code);
  S.group = null; S.groupFresh = null; S.sharing = false; prefs.set('group', null);
  S.map.setFriends([]); S.map.setMeet(null);
  if (S.nav && ['friend', 'meet'].includes(S.nav.target.type)) endNav();
  await endSession('You left the group.');
  renderChrome(); renderSheet();
}

function setSharing(on) {
  S.sharing = on;
  S.group?.client.setSharing(on);
  const cur = prefs.get('group', null);
  prefs.set('group', { code: S.group.code, sharing: on, resort: S.place.id, ...(cur?.kid && { kid: true, ...(cur.nick && { nick: cur.nick }) }) });
  S.group.stored = prefs.get('group', null)?.sharing === on;   // with storage full the old choice is still there
  if (on) { ensureLocation(); wakeLock(); S.lastSent = null; if (S.me) onFix({ lat: S.me.lat, lon: S.me.lon, acc: S.me.acc, heading: S.me.heading, t: Date.now() }); }
  else releaseWake();
  renderChrome(); renderSheet();
}

/** Group members other than me, with local coordinates and how old their location is. */
/** The lift someone reported as riding is on, from their position: {id, frac, down} or null. */
function liftAt(x, y) {
  let best = null;
  for (const l of S.resort.lifts) {
    const n = nearestOnLine(l.pts, x, y);
    if (n.d < 45 && (!best || n.d < best.d)) best = { d: n.d, id: l.id, frac: n.along / (l.len || 1), down: false };
  }
  return best;
}

function friends() {
  const g = S.group;
  if (!g?.state) return [];
  const now = Date.now() - (g.skew || 0);
  return g.state.members.filter((m) => m.id !== myId()).map((m) => {
    const f = { ...m, age: null, stale: true, has: false, paused: !m.sharing && !!m.pos };
    if (m.pos) {
      [f.x, f.y] = S.geo.toLocal(m.pos.lat, m.pos.lon);
      f.age = Math.max(0, (now - m.pos.at) / 1000);
      f.has = true;
      f.inBounds = S.geo.inBounds(f.x, f.y);
      f.heading = m.pos.hdg == null ? null : (m.pos.hdg * Math.PI) / 180;
      f.lift = m.pos.st === 'lift' ? liftAt(f.x, f.y) : null;
      f.stale = f.age > STALE_S || !m.sharing;
      f.moving = !f.stale && f.age < 30 && m.pos.spd > 1.2 && m.pos.st !== 'lift';
    }
    return f;
  });
}

// ---------- the card on the phone's lock screen (#1083, src/livecard.js)
function showLockCard(here) {
  if (!lockCard) return;
  const ses = S.session, st = S.group?.state, now = Date.now();
  if (!ses || !S.tracker || !S.place || S.testMode || !lockCardOn()) { lockStats = null; lockCard.show(null); return; }
  if (lockStats?.id !== ses.id || lockStats.state !== S.tracker.state || now - lockStats.at > 5000) lockStats = { id: ses.id, at: now, state: S.tracker.state, stats: S.tracker.stats };
  let meet = null;
  if (st?.meet) {
    const [x, y] = S.geo.toLocal(st.meet.lat, st.meet.lon), by = st.members.find((m) => m.id === st.meet.byId);
    meet = { name: st.meet.name, by: st.meet.by, at: st.meet.at + (S.group.skew || 0), x, y, mine: st.meet.byId === myId() || !!by?.kid };
  }
  lockCard.show(cardContent({ now, start: ses.start, mountain: S.place.name, stats: lockStats.stats, here, ride: S.lift, resort: S.resort,
    me: S.me?.inBounds && now - S.me.t < 120000 ? S.me : null, kidPhone: !!st?.kid, showFriends: lockFriendsOn(), friends: friends(), meet, toMeet: S.nav?.target?.type === 'meet' },
  { vert: vertParts, dist: distParts, distText: fmtDist, age: fmtAge }), now);
}
// a tap on the card's SOS button opens the emergency page
window.SkiWithMeCard?.onOpen((what) => booted.then(() => { if (what === 'sos') openSheet('sos'); }));

function syncFriends() {
  const g = S.group;
  S.map.setFriends(friends().filter((f) => f.has && f.inBounds));
  const meet = g?.state?.meet;
  if (meet) { const [x, y] = S.geo.toLocal(meet.lat, meet.lon); S.map.setMeet({ x, y, name: meet.name }); }
  else S.map.setMeet(null);
}

function setClosures(set, share = true) {
  S.closures = set;
  prefs.set(pkey('closures'), [...set]);
  S.map.setClosures(set);
  if (share && S.group) S.group.client.setClosures(...sharedClosures(set, S.resort));
  if (S.nav) recalcNav(true);
}

// ---------- navigation
/** How many people directions should seat together on a lift: the group's size, when the Group tab's switch is on. */
const fitGroupOn = () => prefs.get('fitGroup', true);
const groupSize = () => (S.group && fitGroupOn() ? S.group.state?.members.length || 1 : 1);
const routeOpts = () => {
  const w = S.resort && S.waitsPub ? currentWaits(S.waitsPub, S.resort.lifts, new Date(), S.place?.tz) : {};
  return { maxDiff: S.maxDiff, closed: routeClosed(), tol: S.uphill, unofficial: S.unofficial, waits: w.waits, live: w.live, group: groupSize() };
};

// ---------- live lift and run status (#656, src/livestatus.js): the resort's own word, kept apart from S.closures
const LIVE_EVERY_MS = 5 * 60 * 1000;   // the feed is cached for 5 minutes on the server
const liveOnMap = () => prefs.get('liveMap', true);
const liveInRoutes = () => prefs.get('liveRoute', false);
/** The closures directions avoid: the skier's own, plus the resort's when the skier switched that on. */
const routeClosed = () => (liveInRoutes() && S.liveShut?.size ? new Set([...S.closures, ...S.liveShut]) : S.closures);
/** Load the status when a mountain opens (force) and when the app comes back, no more often than the feed changes. */
async function refreshLive(force) {
  const R = S.resort;
  if (!R || (!force && Date.now() - (S.liveAt || 0) < LIVE_EVERY_MS)) return;
  S.liveAt = Date.now();
  const st = await loadLiveStatus(R.id);
  if (S.resort !== R) return;
  // a failed reload keeps the status already shown rather than wiping it
  if (st.failed && S.live && !S.live.assumed) return;
  S.live = st;
  S.liveMatch = matchLive(R, st);
  applyLive();
  if (S.sheet === 'livestatus' || S.sheet === 'more') renderSheet();
}
function applyLive() {
  const shut = S.liveMatch ? shutIds(S.liveMatch) : new Set();
  const changed = [...shut].sort().join() !== [...(S.liveShut || [])].sort().join();
  S.liveShut = shut;
  S.map?.setResortClosed(liveOnMap() ? shut : new Set());
  if (changed && liveInRoutes() && S.nav) recalcNav(true);
}
/** "Resort reports: Open · Groomed" for a matched lift or run, or ''. */
function liveNote(entry) {
  if (!entry) return '';
  return t('Resort reports: {0}', t(STATE_LABEL[entry.state])) + (entry.groomed ? ` · ${t('Groomed')}` : '');
}
const liveFor = (kind, i) => S.liveMatch?.[kind].get(i) || null;


/** Tell the server the wait just finished, as the skier boards (only with "Include lift waits" on). Nothing identifying:
 *  the lift, whole minutes, and a random key that changes every day so one phone counts once. */
function sendLiveWait(lift) {
  if (!prefs.get('contribW', null) || !S.tracker || S.testMode || !navigator.onLine) return;
  const L = S.resort.lifts[lift.id], sec = waitJustNow(S.tracker.points, L, lift.down, S.resort.buildings);
  if (sec == null) return;
  const day = new Date().toLocaleDateString('en-CA');
  let k = prefs.get('liveKey', null);
  if (k?.day !== day) { k = { day, key: [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('') }; prefs.set('liveKey', k); }
  fetch('/api/waits/now', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ resort: S.place.id, lift: liftKey(L), min: Math.round(sec / 60), key: k.key }) }).catch(() => {});
}

/** Usual lift waits for this mountain (built from opted-in skiers' days; empty until enough days exist). */
async function loadWaits(id) {
  if (!navigator.onLine) return;
  const r = await fetch(`/api/waits/${id}`).catch(() => null);
  if (!r?.ok) return;
  const pub = await r.json().catch(() => null);
  if (pub && S.place?.id === id) S.waitsPub = pub;
}

/** What the list of steps says about a walk that is steep. */
function steepNote(s) {
  const w = walkNote(s);
  return !w ? '' : w.strong ? ` · <b class="danger-ink">⚠ ${esc(w.text)}</b>` : ` · ${esc(w.text)}`;
}

/** The extra line under a lift step: the usual wait there at this hour, and whether the group fits on one chair or cabin. */
function liftNote(s) {
  if (s.kind !== 'lift') return '';
  let x = '';
  if (s.wait != null) x += ` · ${esc(t(s.live ? '{0} wait now' : 'usual wait {0}', s.wait < 60 ? t('under 1 min') : fmtDur(s.wait)))}${s.live ? ` (${esc(t('{0} skiers reported', s.live))})` : ''}`;
  if (s.seats) x += ` · ${s.split ? `<b class="danger-ink">${esc(t('seats {0}: your group of {1} would split up', s.seats, groupSize()))}</b>` : esc(t('seats {0}: fits your group', s.seats))}`;
  return x;
}

async function startNav(target) {
  if (!(await needRouter())) return;
  S.nav = { target, route: null, problem: null, lastCalc: 0, key: '', fresh: true, first: true };
  S.map.setNavPin(target.type === 'pin' && Number.isFinite(target.x) ? target : null);
  guide.reset(); turnCues.reset(); window.SkiWithMeWatch?.endTaps();
  ensureLocation(); wakeLock();
  closeSheet();
  recalcNav(true);
  if (S.nav?.route) S.map.fit(S.nav.route.pts);
  askGroupVoice();
}

function endNav() {
  S.nav = null;
  window.SkiWithMeWatch?.endTaps();
  speaker.stop(); releaseWake(); setPocket(false);
  S.map.setRoute(null);
  S.map.setNavPin(null);
  S.loc.simPath = null;
  renderChrome();
}

function navDest() {
  const t = S.nav.target;
  if (t.type === 'poi') { const p = S.resort.pois[t.id]; return { place: p.n >= 0 ? { node: p.n } : { x: p.x, y: p.y }, name: p.name, x: p.x, y: p.y }; }
  if (t.type === 'pin') {
    // The pin the directions were started for: dropping a new pin does not move the route (Directions on it does).
    const p = Number.isFinite(t.x) ? t : S.pin;
    return p ? { place: { x: p.x, y: p.y }, name: p.name || 'Dropped pin', x: p.x, y: p.y } : null;
  }
  if (t.type === 'meet') { const m = S.map.meet; return m ? { place: { x: m.x, y: m.y }, name: m.name || 'Meeting point', x: m.x, y: m.y } : null; }
  const f = friends().find((m) => m.id === t.id);
  if (!f) return { gone: true, name: t.name };
  return { friend: f, name: f.name, place: f.has ? { x: f.x, y: f.y } : null, x: f.x, y: f.y };
}

/** Is the only way on from the destination to a lift above the limit (#665), or is there none? Asked again only when the
 *  destination (to about 25 m, for a friend who moves), the limit, the closures, the uphill setting or the unofficial-runs
 *  setting change. */
function wayOnFor(dest) {
  const nav = S.nav, p = dest.place;
  if (!p) return null;
  const key = [p.node ?? `${Math.round(p.x / 25)},${Math.round(p.y / 25)}`, S.maxDiff, [...(routeClosed() || [])].sort().join(' '), S.uphill, S.unofficial, getLang()].join('|');
  if (nav.wayOnKey !== key) {
    nav.wayOnKey = key;
    const { maxDiff, closed, tol, unofficial } = routeOpts(), o = { maxDiff, closed, tol, unofficial }, w = S.router.wayOn(p, o);
    nav.wayOnWarn = w ? wayOnWarning(S.resort, w, S.maxDiff, fmtDist) : noWayOnWarning(S.router.whyNoWayOn(p, o));
  }
  return nav.wayOnWarn;
}

/** Recompute the route. Runs whenever I move, my friend moves, or limits/closures change. */
function recalcNav(force = false) {
  const nav = S.nav;
  if (!nav || !S.router) return;
  const now = Date.now();
  if (!force && now - nav.lastCalc < 1500) return;
  nav.lastCalc = now;
  const dest = navDest();
  nav.problem = null; nav.warn = null; nav.over = null; nav.wayOn = null; nav.steepWalk = null; nav.hike = null;
  if (!dest || dest.gone) { nav.problem = { title: `${dest?.name || 'That place'} is no longer available`, text: dest?.gone ? 'They left the group.' : '' }; nav.route = null; }
  else {
    nav.name = dest.name;
    const f = dest.friend;
    if (f && !f.has) nav.problem = { title: `${f.name} isn't sharing a location`, text: 'Ask them to turn on sharing, or pick a meeting point.', meet: true };
    else if (!S.me) nav.problem = { title: 'Waiting for your location…', text: S.gpsMsg || 'Allow location access so directions can start from where you are.' };
    else {
      if (f && f.stale) nav.warn = { title: `${f.name}'s location is stale`, text: `${f.paused ? 'They paused sharing. ' : ''}Last update ${fmtAge(f.age)} — this route goes to where they were.`, meet: true };
      // on a lift, directions start from where it lets you off
      const r = S.router.route(S.lift ? { lift: S.lift.id, frac: S.lift.frac, down: S.lift.down, x: S.me.x, y: S.me.y } : { x: S.me.x, y: S.me.y }, dest.place, routeOpts());
      if (r.ok) {
        // A reroute is a new list of steps, not just the old list getting shorter as you ski it.
        const sig = (rt) => rt.steps.map((s) => `${s.kind}:${s.name}`).join('|');
        const changed = !!nav.route && !(`|${sig(nav.route)}`).endsWith(`|${sig(r)}`);
        if (changed) { nav.fresh = true; nav.rerouted = true; if (!force) toast(f ? `Rerouted — ${f.name} or you moved` : 'Rerouted'); }
        nav.route = r;
        nav.over = overWarning(S.resort, r, S.maxDiff, fmtDist);
        nav.wayOn = wayOnFor(dest);
        nav.steepWalk = steepWalkWarning(r, fmtDist);
        nav.hike = hikeWarning(r, fmtDist, fmtVert);
        recordRoute(dest.name, r);
        const left = Math.hypot(S.me.x - dest.x, S.me.y - dest.y);
        nav.arrived = left < 30;
      } else {
        nav.route = null;
        const who = f ? f.name : dest.name;
        nav.problem = {
          from_off_network: { title: "You're off the mapped trails", text: 'Directions start once you are within 1 km of a mapped trail, lift or base area here.', meet: !!f },
          to_off_network: { title: `${who} is off the mapped network`, text: 'Their location is more than 1 km from any mapped trail, lift or walkway, so there is no verified route.', meet: !!f },
          no_route_closures: { title: `Closures block the way to ${who}`, text: 'Every route uses a lift or trail you marked closed. Reopen it in More → Closures if that has changed, or meet somewhere you can both reach.', meet: true },
          no_route: { title: `No mapped route to ${who}`, text: 'The mapped trails, lifts and walkways do not connect you.', meet: true },
        }[r.reason];
      }
    }
  }
  S.map.setRoute(nav.route ? nav.route.pts : null, nav.route?.walk);
  speakNav();
  renderChrome();
}

// ---------- spoken directions
const speaker = new Speaker();
const spokenDist = (m) => {
  if (!imp()) return m < 1000 ? t('{0} metres', Math.max(10, Math.round(m / 10) * 10)) : t('{0} kilometres', (m / 1000).toFixed(1));
  const ft = m * 3.28084;
  return ft < 1000 ? t('{0} feet', Math.max(50, Math.round(ft / 50) * 50)) : t('{0} miles', (m / 1609.34).toFixed(1));
};
const guide = new Guide(spokenDist);
const turnCues = new TurnCues();   // wrist taps on the Apple Watch, on the same timing as the spoken directions

/** The voice is the part of directions that needs a pass, or the pass of the group's creator (src/passrules.js). */
/** The safety screen's rule about the phone: spoken directions are named only to someone who has them (owner, 2027-01-01). */
function phoneRule() { return acct.hasPass() ? t('Do not look at your phone while moving. Stop in a safe place to check the map, or use spoken directions.') : t('Do not look at your phone while moving. Stop in a safe place to check the map.'); }
const voiceAllowed = () => voiceOpen(acct.hasPass(), { target: S.nav?.target, inGroup: !!S.group, groupVoice: S.group?.voice });
/** Is the voice switched on, and allowed? The switch itself is kept for when a pass arrives. */
const voiceOn = () => S.voice && voiceAllowed();
const voiceBadge = () => (voiceAllowed() ? '' : passBadge());

/** Start again from the first sentence: the way, the time and any caution about it. */
function speakAgain() { guide.reset(); S.nav.fresh = true; speakNav(); }

/** Without a pass, on the way to a friend or the meeting point: ask the server whether the group's creator has one.
 *  With no answer the last one stays. */
async function askGroupVoice() {
  const g = S.group, before = voiceOn();
  if (acct.hasPass() || !groupRoute(S.nav?.target, !!g)) return;
  const { url, headers } = voiceRequest(S.place.id, { group: g.code, member: myId() });
  const r = await fetch(url, { headers, cache: 'no-store' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  if (!r || S.group !== g) return;
  g.voice = r.voice === true;
  if (voiceOn() && !before && S.nav?.route) speakAgain();
  renderChrome();
}

/** The voice button or switch: on needs a pass, and shows the pass pop-up without one. */
async function switchVoice(on) {
  if (on && !voiceAllowed() && groupRoute(S.nav?.target, !!S.group)) { speaker.unlock(); await askGroupVoice(); }
  if (on && !voiceAllowed()) { upsell('voice'); return; }
  setVoice(on);
}

/** Say whatever is due for the current position (called after every route update). */
function speakNav() {
  const nav = S.nav;
  if (!nav || !nav.route) return;
  if (voiceOn()) speaker.sayAll(guide.update(nav, S.me?.speed || 0), nav.fresh);
  if (window.SkiWithMeWatch?.active) {
    const cue = turnCues.update(nav, S.me?.speed || 0);
    if (cue && cue.id !== S.lastCue) {   // a tap is due: ask for it at once, and show the new step
      S.lastCue = cue.id;
      window.SkiWithMeWatch.tap(cue, cueLine(cue.kind, nav, spokenDist));
      setTimeout(() => pushWatch(true), 0);
      if (nav.first && cue.kind === 'start') watchTapHelp();
    }
  }
  nav.fresh = false; nav.rerouted = false; nav.first = false;
}

/** New directions with the phone in hand (never a reroute, or the voice switched on): ask, once ever, for the notifications that
 *  carry the taps, and say once that the phone has to be locked, as they stay away while the app is in front. */
async function watchTapHelp() {
  const calm = () => document.visibilityState === 'visible' && !S.mlock?.locked;
  if (!calm()) return;
  const state = await window.SkiWithMeWatch.askTaps(() => toast(t('Allow notifications so your Apple Watch taps your wrist before each turn.'), 9000));
  if (state !== 'granted' || !S.nav || !calm() || prefs.get('watchLockTip', false)) return;
  prefs.set('watchLockTip', true);
  toast(t('Lock your iPhone before you put it away, so your Apple Watch can tap your wrist.'), 9000);
}

function setVoice(on) {
  S.voice = on; prefs.set('voice', on);
  if (on) {
    speaker.unlock();
    if (!speaker.ok) toast('This browser has no speech voice.');
    else if (S.nav?.route) speakAgain();
    else speaker.say('Spoken directions are on.');
    wakeLock();
  } else { speaker.stop(); setPocket(false); }
  renderChrome();
}
// Speech may only start from a tap on iPhone: unlock it on the first touch after opening the app.
document.addEventListener('pointerdown', () => { if (S.voice) speaker.unlock(); }, { once: true });

/** Pocket mode (website only; the iPhone app leaves it out, owner 2026-11-26): a black, touch-proof screen that keeps
 *  the phone awake so tracking, GPS and voice keep going in a pocket. Press and hold for 1.5 s to unlock. True on the
 *  website, false in the store apps, which keep tracking with the phone locked (so their screen-on notes are left out). */
const POCKET = pocketOffered();
const IN_APP = inPhoneApp(); // the phone apps are installed already: no install help (#475)
function setPocket(on) {
  const el = $('#pocket');
  if (!el) return;
  el.classList.toggle('hidden', !on);
  if (on) el.querySelector('span').firstChild.data = t(voiceOn() ? 'Voice directions and GPS stay on.' : 'GPS stays on.');
  if (on) { wakeLock(); el.focus({ preventScroll: true }); }
}
{
  const el = document.getElementById('pocket');
  if (!POCKET) removePocket(document);
  else if (el) {
    let hold = null;
    const end = () => { clearTimeout(hold); el.classList.remove('holding'); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.add('holding'); hold = setTimeout(() => { end(); setPocket(false); }, 1500); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, end);
    // keyboard: hold Enter or Space for the same 1.5 s
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (e.repeat || el.classList.contains('holding')) return;
      el.classList.add('holding'); hold = setTimeout(() => { end(); setPocket(false); }, 1500);
    });
    el.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') end(); });
  }
}

/** Motion lock (#307, rules in src/motionlock.js): a screen over the whole app while skiing or riding fast. It goes
 *  away by itself on stopping; a passenger ticks the box and slides the slider all the way across (10 minutes off).
 *  The SOS button on it opens the emergency panel above it. Pocket mode, where there is one, stays on top. */
let mlockReset = () => {};
function setMotionLock(on) {
  const el = $('#mlock');
  if (!el || on === !el.classList.contains('hidden')) return;
  el.classList.toggle('hidden', !on);
  mlockReset();
  if (on) {
    mlockSpeed();
    el.querySelector('.mlock-sub').textContent = t(voiceOn() ? 'Spoken directions, tracking and group sharing keep going.' : 'Tracking and group sharing keep going.');
    S.mlockDlg = openDialog(el, { focus: $('#mlock-h'), keep: ['pocket'] });
  } else {
    S.mlockDlg?.close();
    S.mlockDlg = null;
  }
  renderChrome();
  if (!on && modalLater) showModal(modalLater);
}
function mlockSpeed() {
  const v = S.mlock?.speed || 0;
  $('#mlock-v').textContent = String(Math.round(imp() ? v * 2.23694 : v * 3.6));
  $('#mlock-u').textContent = speedUnit();
}
{
  const tick = $('#f-mlock-pass'), slide = $('#mlock-slide'), knob = $('#mlock-knob');
  let drag = null, pos = 0;
  const max = () => Math.max(1, slide.clientWidth - knob.offsetWidth - 8);
  const place = (px, ease) => {
    pos = px;
    knob.classList.toggle('back', !!ease);
    knob.style.transform = `translateX(${px}px)`;
    knob.setAttribute('aria-valuenow', String(Math.round((100 * px) / max())));
  };
  const enable = (on) => {
    slide.classList.toggle('off', !on);
    knob.tabIndex = on ? 0 : -1;
    knob.setAttribute('aria-disabled', String(!on));
    if (!on) place(0, true);
  };
  const unlock = () => { drag = null; S.mlock?.passenger(Date.now()); setMotionLock(false); toast(t('Unlocked for 10 minutes.')); };
  mlockReset = () => { drag = null; tick.checked = false; enable(false); };
  tick.addEventListener('change', () => enable(tick.checked));
  // one continuous drag from the knob all the way across; letting go early sends it back, taps do nothing
  knob.addEventListener('pointerdown', (e) => {
    if (!tick.checked) return;
    e.preventDefault();
    knob.setPointerCapture?.(e.pointerId);
    drag = { x0: e.clientX - pos, id: e.pointerId };
    knob.classList.remove('back');
  });
  knob.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const p = Math.min(max(), Math.max(0, e.clientX - drag.x0));
    place(p);
    if (p >= max() - 2) unlock();
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) knob.addEventListener(ev, () => { if (drag) { drag = null; place(0, true); } });
  // keyboard: four presses of the right arrow, after ticking the box
  knob.addEventListener('keydown', (e) => {
    if (!tick.checked) return;
    if (e.key === 'ArrowRight' || e.key === 'End') {
      e.preventDefault();
      const p = Math.min(max(), pos + max() / 4 + 1);
      place(p, true);
      if (p >= max() - 2) unlock();
    } else if (e.key === 'ArrowLeft' || e.key === 'Home') { e.preventDefault(); place(0, true); }
  });
  knob.addEventListener('blur', () => { if (!drag) place(0, true); });
}

function recordRoute(name, r) {
  const rec = { t: Date.now(), to: name, time: r.time, dist: r.dist, steps: r.steps.map((s) => ({ kind: s.kind, name: s.name, d: s.d, dist: s.dist })), pts: r.pts.map((v) => Math.round(v)), walk: (r.walk || []).map((w) => w.map((v) => Math.round(v))) };
  // Kept with the current session, or in a standalone list when nothing is being tracked.
  if (!S.session) rec.frame = S.geo.p;   // a day's own routes are on the day's map
  const list = S.session ? S.session.routes : prefs.get(pkey('routes'), []), last = list[list.length - 1];
  if (last && last.to === name && Date.now() - last.t < 30 * 60 * 1000) list[list.length - 1] = { ...rec, t: last.t };
  else list.push(rec);
  if (!S.session) prefs.set(pkey('routes'), list.slice(-15));
}

/** Offer a shared meeting point both people can reach, and share it with the group. */
async function proposeMeet() {
  if (!(await needRouter())) return;
  const f = S.nav?.target.type === 'friend' ? friends().find((m) => m.id === S.nav.target.id) : null;
  const me = S.me && S.router.snap(S.me.x, S.me.y) ? { x: S.me.x, y: S.me.y } : null;
  const fr = f?.has && S.router.snap(f.x, f.y) ? { x: f.x, y: f.y } : null;
  const best = suggestMeetingPoint(S.router, me, fr, routeOpts());
  if (!best) { toast('No meeting point is reachable with the current closures.'); return; }
  const p = best.poi, [lat, lon] = S.geo.toLatLon(p.x, p.y), name = p.name.replace(' (base)', ' base');
  if (S.group) S.group.client.setMeet({ lat, lon, name });
  S.map.setMeet({ x: p.x, y: p.y, name });
  toast(`Meeting point: ${name}${S.group ? ' — shared with your group' : ''}`, 4500);
  await startNav({ type: 'meet', name });   // clears the old directions pin, starts location and keeps the screen on
}

// ---------- map taps
function onMapTap(ev) {
  if (S.player) return;
  if (layersUi.isOpen()) { layersUi.close(); return; }   // a tap beside the open icons only folds them
  // the snow and rain layer: a tap on open ground reads the amount there; runs and lifts answer as always, and a tap on the
  // amount drops the pin
  if (ev.type === 'ground' && !S.sheet && layersUi.layer() === 'snow' && !trailAt(S.resort, ev.x, ev.y) && !nearestLift(S.resort, ev.x, ev.y, 25) && layersUi.probe(ev.x, ev.y)) return;
  if (ev.type === 'ground' || ev.type === 'probe') { layersUi.probe(null); S.pin = { x: ev.x, y: ev.y }; S.map.setPin(S.pin); openSheet('place', { type: 'pin' }); }
  else if (ev.type === 'me') S.map.wave('me');                  // tap yourself: your rider waves
  else if (ev.type === 'navpin') {                             // the pin the directions lead to: it becomes the dropped pin again
    const tg = S.nav?.target; if (!tg || !Number.isFinite(tg.x)) return;
    S.pin = { x: tg.x, y: tg.y, ...(tg.name && tg.name !== 'Dropped pin' ? { name: tg.name } : {}) }; S.map.setPin(S.pin); openSheet('place', { type: 'pin' });
  }
  else {
    if (ev.type === 'friend') S.map.wave(ev.id);                // a friend's rider waves, and their card opens
    openSheet('place', ev);
  }
}

/** Legend card for the zones this resort actually has. */
function zonesCard() {
  const R = S.resort, have = {};
  const add = (k, name) => { (have[k] ||= new Set()); if (name) have[k].add(name); };
  for (const t of R.trails) if (!t.hide) { const z = t.z || (t.slow ? 'slow' : null); if (z) add(z, t.name); }
  for (const p of R.parks) add('park', p.name);
  for (const z of R.zones || []) add(z.kind, z.name);
  const rows = Object.keys(ZONES).filter((k) => have[k]).map((k) => {
    const Z = ZONES[k], names = [...have[k]].filter((n) => n !== Z.name), hatch = k === 'free' || k === 'extreme';
    // thin stripes over about a third of the swatch, as the hatching on the map (stripe 0.6-0.95 of each 9 m step)
    const bg = hatch ? `repeating-linear-gradient(135deg, #f6fafd 0 6.5px, rgb(${Z.rgb}) 6.5px 10px)` : `rgb(${Z.rgb})`;
    const list = names.length ? ` Here: ${names.slice(0, 8).map(esc).join(', ')}${names.length > 8 ? ` and ${names.length - 8} more` : ''}.` : '';
    return `<div class="legend-row"><div class="sw"><div class="band" style="background:${bg};color:${Z.ink}">${Z.sym}</div></div><span><b>${Z.name}</b> — ${Z.text}${k === 'free' || k === 'extreme' ? '' : list}</span></div>`;
  });
  const lit = R.trails.some((t) => t.lit) ? '<p class="note">☾ Tap a run to see whether it is lit for night skiing.</p>' : '';
  const src = R.sources.zones ? `Zones come from: ${esc(R.sources.zones)}.${R.parks.some((p) => p.approx) ? ' Positions marked approximate on the map are estimates.' : ''} Slow and family zones are only shown where they have been checked against the resort’s own trail map.`
    : `No zones are recorded for ${esc(S.place.name)} yet.`;
  return `<div class="card"><h3>Zones (painted on the snow)</h3>${rows.join('')}${lit}<p class="note">${R.sources.zones ? '' : `${src} `}Signs and ropes on the mountain always win.</p>${R.sources.zones ? `<p data-info="zones">${src}</p>` : ''}</div>`;
}

function describeSpot(x, y, acc) {
  const best = trailAt(S.resort, x, y, { acc });
  const bits = [`Elevation ${fmtVert(S.geo.elev(x, y))}`];
  if (best) {
    bits.unshift(`<span class="${runCss(S.resort, best.t)}">${runSym(S.resort, best.t)}</span> On ${esc(runName(best.t) || 'a connector trail')}${best.t.glade ? ' (glade)' : ''}`);
    bits.push(...ratingNotes(S.resort, best.t));
    const tag = (k, name) => `<span class="zn" style="--zn-l:${ZONES[k].ink};--zn-d:rgb(${ZONES[k].rgb})">${ZONES[k].sym} ${esc(name || ZONES[k].name)}</span>`;
    const tz = best.t.z || (best.t.slow ? 'slow' : null);
    if (tz) bits.push(tag(tz));
    const park = S.resort.parks.find((p) => nearestOnLine(p.pts, x, y).d < 30);
    if (park) bits.push(tag('park', park.name));
    const zone = (S.resort.zones || []).find((p) => nearestOnLine(p.pts, x, y).d < 25);
    if (zone) bits.push(tag(zone.kind, zone.name));
    if (best.t.lit) bits.push('☾ Lit for night skiing');
    if (S.closures.has('t' + best.t.id)) bits.push('Marked closed');
    const live = liveNote(liveFor('trail', best.t.id));
    if (live) bits.push(esc(live));
  }
  return bits.join(' · ');
}

// ---------- chrome (pills, nav banner, tabs)
/** Speak a top-bar pill when its state changes (GPS found or lost, group offline, simulation on), never on every
 *  GPS fix: the accuracy figure is left out of the comparison. Silent the first time, when nothing has changed yet. */
function announcePills(pills) {
  const now = pills.map((el) => (el && !el.classList.contains('hidden') ? pillState(el.textContent) : ''));
  const was = S.pillsSaid;
  S.pillsSaid = now;
  if (!was) return;
  const said = now.filter((v, i) => v && v !== was[i]);
  if (said.length) say($('#sr-status'), said.join('. '));
}
function renderChrome() {
  syncSensors();
  const sosOverLock = S.sheet === 'sos' && !isHidden('#mlock') && !isHidden('#sheet');
  $('#sheet').classList.toggle('over-lock', sosOverLock);
  if (sosOverLock && !S.sosDlg) S.sosDlg = openDialog($('#sheet'), { keep: ['mlock', 'pocket'], opener: null });
  else if (!sosOverLock && S.sosDlg) { S.sosDlg.close(false); S.sosDlg = null; }
  const gp = $('#gps-pill');
  if (S.testMode) { gp.innerHTML = ICON.sim + (S.me ? (S.lift ? 'On lift' : 'Simulation') : 'Simulation: tap map'); gp.className = 'pill sim'; }
  else if (S.me && Date.now() - S.me.t < 20000) { gp.textContent = S.lift ? '● On lift' : S.tracker ? ['● Tracking', '● Skiing', '● On lift'][S.tracker.state] : `GPS ±${Math.round(S.me.acc)} m`; gp.className = 'pill ok'; }
  else if (S.loc?.active) { gp.textContent = 'Finding GPS…'; gp.className = 'pill warn'; }
  else { gp.textContent = 'GPS off'; gp.className = S.loc && needsLocation() ? 'pill warn' : 'pill hidden'; }   // a tap turns it on
  const fp = $('#free-pill');
  if (fp) { fp.innerHTML = S.simFree ? ICON.ticket + esc(t('Free tier simulation')) : ''; fp.className = S.simFree ? 'pill sim' : 'pill hidden'; }
  const g = $('#group-pill');
  if (S.group) {
    const n = S.group.state?.members.length || 1;
    g.textContent = `${S.group.code} · ${n}${S.group.status === 'online' ? '' : ' · offline'}${S.sharing ? ' · sharing' : ''}`;
    g.className = 'pill' + (S.sharing && S.group.status === 'online' ? ' live' : '');
  } else g.className = 'pill hidden';
  const offer = !!S.group && !S.sharing && resumeOffered();
  $('#resume-bar').classList.toggle('hidden', !offer);
  // spoken once the group has answered: the pill's "offline" and "online" just before would cut it off
  announcePills([gp, fp, g, offer && S.group.state && $('#resume-bar span')]);
  $('#resort-btn-name').textContent = S.place?.name || '';
  $('#infobar').classList.toggle('hidden', !S.place);
  $('#searchbtn').classList.toggle('hidden', !S.place);
  // top left: the elevation where you stand (terrain height on the map, GPS height off it)
  const fresh = S.me && Date.now() - S.me.t < 20000;
  const ev = !fresh ? (S.loc?.active ? 'Finding…' : 'GPS OFF') : S.me.inBounds ? fmtVert(S.geo.elev(S.me.x, S.me.y)) : Number.isFinite(S.me.alt) ? fmtVert(S.me.alt) : '—';
  $('#elev-val').textContent = ev;
  $('#elev').classList.toggle('off', !fresh);
  // bottom bar: the run or lift you are on while skiing, the mountain's name otherwise (owner, 2026-11-29)
  const here = fresh && S.me.inBounds && S.resort ? hereNow(S.resort, S.me, S.lift, S.hereRun) : null;
  S.hereRun = here?.run || null;
  S.here = here;
  showLockCard(here);
  const nm = $('#info-name');
  const hereHtml = !here ? esc(S.place?.name || '')
    : here.lift ? t('On {0}', `<span translate="no">${esc(here.lift.name)}</span>`)
    : `<span class="here-sym ${runCss(S.resort, here.run)}">${runSym(S.resort, here.run)}</span><span translate="no">${esc(runName(here.run) || t('a connecting run'))}</span>`;
  if (nm.dataset.h !== hereHtml) { nm.dataset.h = hereHtml; nm.innerHTML = hereHtml; }
  const cur = S.wx?.data?.summit?.current;
  $('#info-wx').textContent = cur ? `${emo(describeCode(cur.weather_code)[1])} ${fmtTemp(cur.temperature_2m)}${tUnit()}` : '';
  // a long run name shrinks to fit beside the weather (down to 13 px), and only then is cut with "…"
  const fitKey = `${hereHtml}|${$('#info-wx').textContent}|${innerWidth}`;
  if (nm.dataset.fit !== fitKey && nm.clientWidth) {
    nm.dataset.fit = fitKey; nm.style.fontSize = '';
    const base = parseFloat(getComputedStyle(nm).fontSize) || 18;
    if (nm.scrollWidth > nm.clientWidth) nm.style.fontSize = `${Math.max(13, Math.floor(base * (nm.clientWidth - 3) / nm.scrollWidth * 10) / 10)}px`;
  }
  document.body.classList.toggle('navigating', !!S.nav && !S.player);
  layersUi.render();
  $('#fab-fold').setAttribute('aria-label', t($('#fabs').classList.contains('folded') ? 'Show the map buttons' : 'Hide the map buttons'));
  $('#mode-btn').textContent = S.map?.mode === '3d' ? '2D' : '3D';
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));

  const nb = $('#navbar'), nav = S.nav;
  if (!nav || S.player) { nb.classList.add('hidden'); S.navHtml = ''; S.navSaid = ''; S.navAlarm = ''; return; }
  nb.classList.remove('hidden');
  const r = nav.route, p = nav.problem, w = nav.warn;
  const box = (b) => `<div class="warnbox"><b>${esc(b.title)}</b>${esc(b.text)}</div>`;
  const voiceButton = () => (voiceAllowed()
    ? `<button class="${S.voice ? 'voice on' : 'voice'}" data-act="voice" aria-label="Spoken directions ${S.voice ? 'on' : 'off'}">${S.voice ? '🔊 Voice on' : '🔇 Voice off'}</button>`
    : `<button class="voice" data-act="voice" aria-label="${esc(t('Spoken directions, part of the SkiWithMe Pass'))}">🔇 ${t('Voice')}${passBadge()}</button>`);
  let html = `<div class="row"><div class="to">To ${esc(nav.name || nav.target.name || 'destination')}</div>${voiceButton()}<button class="end" data-act="end-nav">End</button></div>`;
  if (r) {
    const foot = onFoot(r);
    html += `<div class="meta">${nav.arrived ? "You've arrived" : `${fmtDur(r.time)} · ${fmtDist(r.dist)} · ↓${fmtVert(r.vertDown)} ↑${fmtVert(r.vertUp)}${foot ? ` · <span translate="no">${esc(footText(foot, fmtDist, fmtVert))}</span>` : ''}`}</div>`;
    const s = r.steps[0];
    if (s && !nav.arrived) html += `<div class="next">${stepIcon(s)}<span translate="no">${r.steps[1] ? t('{0}, then {1}', stepText(s), stepText(r.steps[1], true)) : stepText(s)}</span></div>`;
    const down = nav.arrived ? '' : downNote(s) || downNote(r.steps[1]);
    if (down) html += `<div class="warnbox" translate="no">${esc(down)}</div>`;
  }
  if (nav.over && r) html += `<div class="warnbox over" translate="no"><b>⚠ ${esc(nav.over.title)}</b>${esc(nav.over.text)}</div>`;
  if (nav.steepWalk && r && !nav.arrived) html += `<div class="warnbox over" translate="no"><b>⚠ ${esc(nav.steepWalk.title)}</b>${esc(nav.steepWalk.text)}</div>`;
  const gate = nav.hike || nav.arrived ? '' : gateNote(r?.steps.find((s) => s.gate));   // a hike's box names the gate itself
  if (gate) html += `<div class="warnbox" translate="no">${esc(gate)}</div>`;
  if (nav.hike && r && !nav.arrived) html += `<div class="warnbox over" translate="no"><b>⚠ ${esc(nav.hike.title)}</b>${esc(nav.hike.text)}</div>`;
  if (nav.wayOn && r) html += `<div class="warnbox over" translate="no"><b>⚠ ${esc(nav.wayOn.title)}</b>${esc(nav.wayOn.text)}</div>`;
  if (w) html += box(w);
  if (p) html += box(p);
  html += '<div class="btns">';
  if (r) html += `<button data-act="steps">Steps (${r.steps.length})</button>`;
  if ((p?.meet || w?.meet)) html += `<button class="primary" data-act="meet">Set a shared meeting point</button>`;
  if (POCKET && voiceOn() && r) html += `<button data-act="pocket">Pocket mode</button>`;
  if (S.testMode && r && !nav.arrived) html += `<button data-act="sim-go">▶ Simulate skiing it</button>`;
  html += '</div>';
  if (html !== S.navHtml) { S.navHtml = html; nb.innerHTML = html; } // don't replace buttons mid-tap
  // spoken: the next step when it changes (not the time and distance, which change all the time), and problems loudly
  const next = nav.arrived ? t("You've arrived") : (nb.querySelector('.next span')?.textContent || '');
  if (next && next !== S.navSaid) say($('#sr-status'), next);
  S.navSaid = next;
  const alarm = [...nb.querySelectorAll('.warnbox')].map((x) => x.textContent).join('. ');
  if (alarm && alarm !== S.navAlarm) say($('#sr-alert'), alarm);
  S.navAlarm = alarm;
}

function stepIcon(s) {
  return `<span class="ico step-ico" style="background:${s.kind === 'ski' ? runColor(S.resort, s) : stepColor(s.kind)};width:26px;height:26px;border-radius:8px;display:inline-grid;place-items:center;color:#fff;font-weight:800;flex:none">${s.kind === 'ski' ? runSym(S.resort, s)[0] : s.kind === 'lift' ? (s.down ? '↓' : '↑') : s.kind === 'up' ? '⇡' : s.kind === 'cross' || s.kind === 'join' ? '⇢' : 'W'}</span>`;
}
/** A step in the skier's language: put it on the page in an element with translate="no", so a run called "Summit …" keeps
 *  its name. */
function stepText(s, lower) {
  const d = fmtDist(s.dist), name = nameText(s.name), to = nameText(s.to);
  const x = s.kind === 'ski' ? t('Ski {0}', name) : s.kind === 'lift' ? getOff(s, t('Ride {0}', name))
    : s.kind === 'up' ? (s.grade <= 0 ? (name ? t('Skate back {0} along {1}', d, name) : t('Skate back {0}', d))
      : s.grade === 1 ? (name ? t('Climb back {0} on {1}', d, name) : t('Climb back {0}', d))
        : (name ? t('Sidestep back up {0} on {1}', d, name) : t('Sidestep back up {0}', d)))
    : s.kind === 'cross' ? (to ? t('Cut across {0} to {1}', d, to) : t('Cut across {0}', d))
    : s.kind === 'walk' && s.hike ? hikeText(s, fmtDist, fmtVert)
    : s.kind === 'walk' ? t('Walk {0}', d)
    : s.kind === 'join' ? t('Link {0} off the marked runs', d)
    : s.kind === 'offwalk' ? (to ? t('Walk {0} off the trail to {1}', d, to) : t('Walk {0} off the trail to the finish', d)) : t('Continue {0}', d);
  return esc(lower ? midSentence(x, name || to) : x);
}

// ---------- sheets
/**
 * Open a panel. A panel opened from inside another one (a button in its body) remembers it: the back arrow at the top
 * left goes back there, as the panel's own Done or "Back to …" button does. `back` is that step back itself.
 */
function openSheet(name, arg, back = false) {
  if (isForecastSheet(name) && !fcUi) {
    // first Forecast of this visit: load its screens, then open (a file that will not load means a newer version is out)
    loadForecastUi().then(() => openSheet(name, arg), () => showUpdateBar());
    return;
  }
  const wasHidden = $('#sheet').classList.contains('hidden');
  const fresh = S.sheet !== name || wasHidden;
  // remember the button that opened the panel, to put the focus back there when it closes
  if (wasHidden) { const a = document.activeElement; S.sheetOpener = a && a !== document.body && !$('#sheet').contains(a) ? a : null; }
  if (isForecastSheet(S.sheet) && !isForecastSheet(name)) fcUi?.onClose();
  if (S.sheet === 'dayvideo' && name !== 'dayvideo') dayVideo.close();
  if (!back) {
    const top = S.sheetBack.at(-1);
    if (wasHidden || isForecastSheet(name)) S.sheetBack = [];                // the Forecast has its own "‹" control
    else if (name === S.sheet) { /* the same panel again */ }
    else if (top?.name === name) S.sheetBack.pop();                          // its Done button: one step back
    else if (S.navFromSheet) S.sheetBack.push({ name: S.sheet, arg: S.sheetArg });
    else S.sheetBack = [];                                                   // a tab button: a fresh start
  }
  S.sheet = name; S.sheetArg = arg;
  if (fresh) { S.sheetHtml = null; S.sheetTitle = null; $('#sheet-title').textContent = ''; $('#sheet-body').scrollTop = 0; }
  const tab = { group: 'group', customize: 'group', track: 'track', history: 'history', session: 'history', badges: 'history', daypic: 'history', dayvideo: 'history', more: 'more', routeprefs: 'more', advanced: 'more', closures: 'more', pass: 'more', privacy: 'more', report: 'more', forecast: 'forecast', fcday: 'forecast', fcadd: 'forecast', fcedit: 'forecast', fcpin: 'forecast', fctrip: 'forecast' }[name];
  if (tab) S.tab = tab;
  $('#sheet').classList.remove('hidden');
  renderSheet();
  renderChrome();
  setBehindInert($('#app'), isForecastSheet(name));
  // focus the panel's title on opening, or when the panel changed and the focus was lost with the old content;
  // a field the panel focuses itself (search, Forecast's own focus rules) keeps it
  const a = document.activeElement, lost = !a || a === document.body || !a.isConnected;
  if ((wasHidden && !$('#sheet').contains(a)) || (fresh && lost)) $('#sheet-title').focus({ preventScroll: true });
}
function closeSheet() {
  if (isForecastSheet(S.sheet)) fcUi?.onClose();
  if (S.sheet === 'dayvideo') dayVideo.close();
  $('#sheet').classList.remove('over-start');
  S.buyAfter = null; S.groupAfter = false;
  S.sheet = null; S.tab = 'map'; S.sheetBack = [];
  const a = document.activeElement, inside = !a || a === document.body || !a.isConnected || $('#sheet').contains(a);
  $('#sheet').classList.add('hidden');
  setBehindInert($('#app'), false);
  fitSheetToKeyboard();
  renderChrome();
  // back to the button that opened it, unless the person moved on (a tab button keeps the focus)
  const o = S.sheetOpener; S.sheetOpener = null;
  if (inside && o?.isConnected && o.getClientRects().length) o.focus({ preventScroll: true });
}

/** Sign-in button at the top right of the start panel: "Sign in", or the account's initial (teal ring with a pass). */
/** The buttons at the right of the map: SOS always stands there, the others fold away behind the small arrow above it. */
function showFabs(open) {
  $('#fabs').classList.toggle('folded', !open);
  $('#fab-fold').setAttribute('aria-expanded', String(open));
  $('#fab-fold').setAttribute('aria-label', t(open ? 'Hide the map buttons' : 'Show the map buttons'));
}
showFabs(prefs.get('fabsOpen', false));

function renderAcctChip() {
  const el = $('#acct-chip'); if (!el) return;
  const me = acct.account();
  el.classList.toggle('hidden', !acct.signInOpen() && !me?.signedIn);
  if (me?.signedIn) {
    const paid = acct.passActive(me) && !acct.simulatingFree();
    el.className = `acct-chip me${paid ? ' paid' : ''}`;
    el.setAttribute('aria-label', paid ? t('Your account and SkiWithMe Pass') : t('Your account'));
    el.innerHTML = `<b translate="no">${esc((me.email || '?')[0].toUpperCase())}</b>${paid ? `<i>${ICON.ticket}</i>` : ''}`;
  } else {
    el.className = `acct-chip${!acct.signInOpen() ? ' hidden' : ''}`;
    el.removeAttribute('aria-label');
    el.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c1.200-3.800 4-5.600 7.500-5.600s6.300 1.800 7.500 5.600"/></svg><span>${t('Sign in')}</span>`;
  }
}

onAvalancheDrawn(() => foldInfo($('#sheet-body')));
function renderSheet() {
  renderAcctChip();
  if (!S.sheet) return;
  const fn = { group: sheetGroup, track: sheetTrack, history: () => badges.onHistory(sheetHistory()), session: sheetSession, badges: () => badges.sheet(), daypic: () => dayPicture.sheet(), dayvideo: () => dayVideo.sheet(), more: sheetMore, legend: sheetLegend, place: sheetPlace, steps: sheetSteps, closures: sheetClosures, livestatus: sheetLiveStatus, weather: sheetWeather, routeprefs: sheetRoutePrefs, advanced: sheetAdvanced, search: sheetSearch, customize: sheetCustomize, pass: sheetPass, privacy: sheetPrivacy, report: sheetReport, safety: sheetSafety, sos: sheetSos, ...fcUi?.sheets }[S.sheet];
  const [title, html, small] = fn(S.sheetArg);
  const body = $('#sheet-body'), keep = body.scrollTop, same = S.sheetTitle === title && S.sheetLang === getLang(), infoOpen = same && !!body.querySelector('.info-fold')?.open;
  S.sheetTitle = title; S.sheetLang = getLang();
  // size first, before any early return, so a panel never keeps the short size of the one before it
  $('#sheet').classList.toggle('small', !!small);
  $('#sheet').classList.toggle('tall', isForecastSheet(S.sheet));
  $('#sheet').classList.toggle('fill', LIST_SHEETS.has(S.sheet));
  $('#sheet-title').setAttribute('translate', S.sheet === 'place' ? 'no' : 'yes');   // place names stay as they are
  $('#sheet-title').textContent = title;
  $('#sheet-title').classList.toggle('long', title.length > 19);
  $('#sheet-back').classList.toggle('hidden', !S.sheetBack.length);
  $('#sheet').classList.toggle('has-back', !!S.sheetBack.length);
  // don't clobber a text field the person is typing in
  const a = document.activeElement;
  if (same && a && body.contains(a) && a.tagName === 'INPUT' && a.type !== 'checkbox') return;
  if (same && html === S.sheetHtml) return; // nothing changed: leave the DOM (and any tap in progress) alone
  S.sheetHtml = html;
  // a sideways row of choices stays where it was slid to (the costume rows): picking one must not send it back to the start
  const slid = same ? new Map([...body.querySelectorAll('[data-keep-x]')].map((el) => [el.dataset.keepX, el.scrollLeft])) : null;
  body.innerHTML = /* safe: each sheet builds its own HTML and is checked there */ html;
  foldInfo(body, infoOpen);
  addClearButtons(body);   // before anything focuses a field: wrapping a focused field would drop its focus
  if (same) body.scrollTop = keep;
  if (slid) for (const el of body.querySelectorAll('[data-keep-x]')) if (slid.has(el.dataset.keepX)) el.scrollLeft = slid.get(el.dataset.keepX);
  if (isForecastSheet(S.sheet)) fcUi?.afterRender(S.sheet);
  if (S.sheet === 'weather') {
    paintRadar({ place: S.place, places: PLACES, imperial: imp(), coldIn: radarCold, clock: radarClock, force: S.radarForce });
    S.radarForce = false;
  }
  if (S.sheet === 'history') dayFiles.markList(body, S.history);
  const pv = $('#av-preview');
  if (pv) {
    const flat = () => { pv.innerHTML = avatarSvg(S.profile.avatar.split('~')[0], S.profile.color); };
    if (!avatarView) { flat(); loadAvatarView(); } else { try { avatarView.mountPreview(pv, myAvatar(), S.profile.color); } catch { flat(); } }
  }
}

// ---------- small line icons used in the panels
const ICON = {
  route: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2.500"/><circle cx="18" cy="5" r="2.500"/><path d="M8.500 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500"/></svg>',
  map: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6.500 9 4l6 2.500L21 4v13.500L15 20l-6-2.500L3 20z"/><path d="M9 4v13.500M15 6.500V20"/></svg>',
  ticket: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7.500A1.500 1.500 0 0 1 4.500 6h15A1.500 1.500 0 0 1 21 7.500V10a2 2 0 0 0 0 4v2.500a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 16.500V14a2 2 0 0 0 0-4z"/><path d="M14.500 6v12" stroke-dasharray="2 2.500"/></svg>',
  lock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/></svg>',
  gear: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/></svg>',
  mtn: '<svg viewBox="0 0 32 20" width="40" height="25" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" style="vertical-align:-6px;margin-right:12px"><path d="M1 19 11 6l5 6 4-4 11 11z"/><path d="M8 10l3 2 2-2"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M8 10H6a1.500 1.500 0 0 0-1.500 1.500v8A1.500 1.500 0 0 0 6 21h12a1.500 1.500 0 0 0 1.500-1.500v-8A1.500 1.500 0 0 0 18 10h-2"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"><path d="M12 3 2.500 8 12 13l9.500-5z"/><path d="M2.500 12 12 17l9.500-5"/><path d="M2.500 16 12 21l9.500-5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.500 4.500 5.500v6c0 4.500 3.200 8.200 7.500 10 4.300-1.800 7.500-5.500 7.500-10v-6z"/><path d="M12 8.500v7M8.500 12h7"/></svg>',
  mic: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2.500" width="6" height="12" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7"/></svg>',
  ban: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200"><circle cx="12" cy="12" r="9"/><path d="M5.700 5.700l12.600 12.600"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.800" style="flex:none"><rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.800" style="flex:none"><circle cx="12" cy="12" r="9.500"/><path d="M12 11v6M12 7.500v.01" stroke-linecap="round" stroke-width="2.200"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M20 11a8 8 0 0 0-14.500-4.500L4 8M4 4v4h4M4 13a8 8 0 0 0 14.500 4.500L20 16M20 20v-4h-4"/></svg>',
  sos: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  sim: '<svg viewBox="0 0 24 24"><path d="M3 11 21 3l-8 18-2-8z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/></svg>',
};
const FIRST_DAY = `<svg viewBox="0 0 210 120" aria-hidden="true"><path d="M18 108 70 58 92 74 122 30 150 62 168 50 196 108z" fill="#8fb0cc"/><path d="M122 30 150 62 140 108H96z" fill="#5f84a8"/><path d="M70 58 92 74 80 108H18z" fill="#6f93b5"/><path d="M122 30 131 41 123 39 117 45 112 41z" fill="#f4f8fb"/><path d="M70 58 77 65 70 64 65 67z" fill="#eaf1f7"/><path d="M168 50 175 58 168 57 163 60z" fill="#eaf1f7"/><path d="M122 31V12" stroke="#d9e4ee" stroke-width="2"/><path d="M123 12h16l-4 5 4 5h-16z" fill="#3ee6c4"/><path d="M121 46c-14 8 10 16-4 26s-28 10-12 26" stroke="#fff" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M30 108l6-16 6 16zM168 108l6-18 6 18zM186 108l5-13 5 13z" fill="#1f8a6a"/><path d="M8 108h194" stroke="#9fb7cc" stroke-width="2"/></svg>`;

/** A rider picture for lists: 3D when the phone can draw it, the flat drawing otherwise. */
function riderPic(avatar, color, size = 96) {
  if (!avatarView) loadAvatarView();
  try { if (avatarView) return `<img class="rider" src="${/* safe: a picture we draw, as a data: address */ avatarView.avatarThumb(avatar, color, size)}" alt="" />`; } catch { /* no 3D: flat drawing */ }
  return avatarSvg(String(avatar).split('~')[0], color);
}
// The 3D riders (three.js) load the first time a panel shows one; until then the flat drawing stands in.
let avatarView = null, avatarP = null;
function loadAvatarView() {
  avatarP ||= import('./avatarview.js').then((m) => { avatarView = m; if (S.sheet) { S.sheetHtml = null; renderSheet(); } }, () => { avatarP = null; });
  return avatarP;
}

/** Your rider as you and others see it now: fun items only with a pass (the saved look keeps them for later). */
const myAvatar = () => lookString(shownLook(parseLook(S.profile.avatar), acct.hasPass()));
/** The profile the group gets: the look others may see, and a child's nickname in place of the name. */
const sentProfile = (nick) => ({ ...S.profile, avatar: myAvatar(), ...(nick && { name: nick }) });
/** A pass came or went: my rider on the map and in the group follows. */
function lookChanged() {
  const avatar = myAvatar(), c = S.group?.client;
  if (c && c.profile.avatar !== avatar) c.updateProfile({ ...c.profile, avatar });
  if (S.me && S.map?.me && S.map.me.avatar !== avatar) S.map.setMe({ ...S.map.me, avatar });
}

function profileFields() {
  const p = S.profile;
  return `<label class="lbl">Display name</label><input class="field" id="f-name" maxlength="20" placeholder="Optional" value="${esc(p.name)}" autocomplete="off" />
    <label class="lbl">Your rider</label>
    <div class="rider-stage"><div id="av-preview" class="av-preview" title="Tap to wave"></div>
      <button class="btn outline sm" data-act="open-sheet" data-s="customize">Customize</button></div>
`;
}

const sw = (k, list, cur, jacket) => `<div class="swatches">${list.map((c, i) => `<button data-act="look" data-k="${k}" data-v="${i}" class="${cur === i ? 'on' : ''} ${c === 'match' ? 'match' : ''}" style="background:${c === 'match' ? esc(jacket) : c}" aria-label="${k} ${i}">${c === 'match' ? '=' : ''}</button>`).join('')}</div>`;
const chips = (k, list, cur) => `<div class="seg wrap">${list.map(([, n], i) => `<button data-act="look" data-k="${k}" data-v="${i}" class="${cur === i ? 'on' : ''}">${n}</button>`).join('')}</div>`;
// The fun items (#477): one row of pictures per slot, "None" first. Locked ones carry the Pass badge and open the pass offer.
const CUST_TABS = [['rider', 'Rider'], ['outfit', 'Costumes'], ['topper', 'Hats'], ['eyes', 'Eyes'], ['back', 'Back']];
const FUN_LISTS = { outfit: OUTFITS, topper: TOPPERS, eyes: EYES, back: BACKS };
function funPanel(k, L, color) {
  const open = acct.hasPass();
  const note = open ? (S.group ? 'Everyone in your group sees your costume.' : 'With your pass, your costume shows everywhere.')
    : 'Costumes are part of the SkiWithMe Pass. With one, you wear yours everywhere and your group sees it too.';
  // free items (No goggles) sit right after the first one; the saved number stays the same
  const order = FUN_LISTS[k].map((_, i) => i).sort((a, b) => (a > 0 && !isBasic(k, a)) - (b > 0 && !isBasic(k, b)) || a - b);
  const tiles = order.map(i => {
    const n = FUN_LISTS[k][i][1];
    const lockedItem = !open && i > 0 && !isBasic(k, i);
    return `<button data-act="${lockedItem ? 'fun-locked' : 'look'}" data-k="${esc(k)}" data-v="${i}" class="${L[k] === i ? 'on' : ''}${lockedItem ? ' locked' : ''}">${riderPic(lookString({ ...L, [k]: i }), color, 72)}<span>${esc(n)}</span>${lockedItem ? `<i class="lock">${ICON.lock}</i>` : ''}</button>`;
  }).join('');
  return `<div class="card"><p class="sub" style="margin-top:0">${note}</p>${!open && hasFun(L) ? `<p class="sub">${t('Your costume is saved and comes back with a pass.')}</p>` : ''}<div class="avatars chars fun" data-keep-x="fun-${esc(k)}">${tiles}</div></div>`;
}
function sheetCustomize() {
  const p = S.profile, L = parseLook(p.avatar), tab = S.custTab || 'rider';
  const tabs = `<div class="seg cust-tabs">${CUST_TABS.map(([k, n]) => `<button data-act="cust-tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const stage = `<div class="rider-stage big"><button class="btn sm alt reset-look" data-act="look-reset">${ICON.refresh} ${t('Reset')}</button><div id="av-preview" class="av-preview" title="Tap to wave"></div><p class="sub">Drag your rider to turn them round, tap to wave. Your group sees this look on the map.</p></div>`;
  // the build (body shape) sits with the costumes: both change the rider's shape
  const build = `<div class="card"><h3>Build</h3><div class="seg"><button data-act="look" data-k="who" data-v="boy" class="${L.who === 'boy' ? 'on' : ''}">Square jacket</button><button data-act="look" data-k="who" data-v="girl" class="${L.who === 'girl' ? 'on' : ''}">Fitted jacket</button></div></div>`;
  if (tab !== 'rider') return ['Customize rider', `${stage}${tabs}${funPanel(tab, L, p.color)}${tab === 'outfit' ? build : ''}<button class="btn" data-act="tab" data-tab="group">Done</button>`];
  return ['Customize rider', `${stage}${tabs}
    <div class="card"><h3>Ride</h3><div class="seg"><button data-act="look" data-k="ride" data-v="ski" class="${L.ride === 'ski' ? 'on' : ''}">Skier</button><button data-act="look" data-k="ride" data-v="board" class="${L.ride === 'board' ? 'on' : ''}">Snowboarder</button></div>
      ${L.ride === 'board' ? `<h3 style="margin-top:14px">Stance</h3><div class="seg"><button data-act="look" data-k="stance" data-v="0" class="${L.stance ? '' : 'on'}">Regular</button><button data-act="look" data-k="stance" data-v="1" class="${L.stance ? 'on' : ''}">Goofy</button></div><p class="sub">Regular: left foot forward. Goofy: right foot forward.</p>` : ''}
      <h3 style="margin-top:14px">Skin tone</h3>${sw('skin', SKIN, L.skin)}</div>
    <div class="card"><h3>Headwear</h3>${chips('head', HEADS, L.head)}<h3 style="margin-top:14px">Hat or helmet color</h3>${sw('hat', HAT_COLORS, L.hat, p.color)}
      <h3 style="margin-top:14px">Goggle lens</h3>${sw('lens', LENS, L.lens)}</div>
    <div class="card"><h3>Hair</h3>${chips('hair', HAIRS, L.hair)}<h3 style="margin-top:14px">Hair color</h3>${sw('hairColor', HAIR_COLORS, L.hairColor)}</div>
    <div class="card"><h3>Jacket</h3><div class="swatches">${PALETTE.map((c) => `<button data-act="color" data-v="${c}" class="${p.color === c ? 'on' : ''}" style="background:${c}" aria-label="color"></button>`).join('')}</div>
      <h3 style="margin-top:14px">Pants</h3>${sw('pants', PANTS, L.pants, p.color)}
      <h3 style="margin-top:14px">${L.ride === 'board' ? 'Snowboard' : 'Skis'}</h3>${sw('gear', GEAR, L.gear)}</div>
    <div class="card"><h3>Extras</h3>
      <div class="rowf"><div class="grow"><h4 style="margin:0">Backpack</h4></div><label class="switch"><input type="checkbox" data-look="pack" ${L.pack ? 'checked' : ''} /><i></i></label></div>
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4 style="margin:0">Neck warmer</h4><div class="sub">Same color as the hat.</div></div><label class="switch"><input type="checkbox" data-look="gaiter" ${L.gaiter ? 'checked' : ''} /><i></i></label></div></div>
    <button class="btn" data-act="tab" data-tab="group">Done</button>`];
}
/** Change one part of the look, save it and tell the group. */
function setLook(k, v) {
  const L = parseLook(S.profile.avatar);
  L[k] = k === 'ride' || k === 'who' ? v : +v;
  saveProfile({ avatar: lookString(L) });
}
function saveProfile(change) {
  Object.assign(S.profile, change);
  prefs.set('profile', S.profile);
  S.group?.client.updateProfile(sentProfile(S.group.state?.kid && !change.name && S.group.client.profile?.name));
  if (S.me && S.map?.me) S.map.setMe({ ...S.map.me, avatar: myAvatar(), color: S.profile.color });
  renderSheet();
}

function profileForm() {
  return `<div class="card"><h3>Your profile</h3>${profileFields()}</div>`;
}

function sheetGroup() {
  const g = S.group;
  if (!g) {
    return ['Group', `<p class="note" style="text-align:center">Your location is shared with the group as soon as you create or join it. You can pause it any time.</p>
      <div class="card"><h4>Create a private group</h4><p class="sub">Up to 20 people. Share the code with friends; everyone in the group sees where the others are.</p>
        <div class="rowf" style="margin:4px 0 10px"><div class="grow"><b>${t('This group includes a child under 13')}</b><div class="sub">${t('Only you will see your child. You let in everyone else who joins.')}</div></div><label class="switch"><input type="checkbox" id="f-family" aria-label="${t('This group includes a child under 13')}" ${S.familyOn ? 'checked' : ''} /><i></i></label></div>
        <button class="btn" data-act="create-group">Create Group</button>${acct.hasPass() ? '' : `<p class="note">${t('Free with an account. While you have a pass, everyone in your group also gets spoken directions to friends and to the meeting point.')}</p>`}</div>
      <div class="card"><h4>Join with a code</h4><input class="field code" id="f-code" maxlength="13" placeholder="CODE" autocapitalize="characters" autocomplete="off" /><button class="btn outline" data-act="join-group" style="margin-bottom:2px">Join Group</button></div>
      <div class="plain"><div class="sec-title">Profile <small>(optional)</small></div>${profileFields()}</div>`];
  }
  const st = g.state, mine = st?.members.find((m) => m.id === myId());
  const owner = st?.owner === myId();
  // waiting for the parent's yes in a family group: nothing of the group is shown
  if (st?.waiting === true) {
    S.groupSig = groupSig();
    return [`Group ${g.code}`, `<div class="card"><h3>${t('Waiting to be let in')}</h3><p class="sub">${t('This group includes a child. The person who started it lets in everyone who joins. You will see the group once they do.')}</p></div>
      <button class="btn danger" data-act="leave-group">${t('Leave group')}</button>`];
  }
  const isKid = !!st?.kid, parentView = !!st?.family && owner;
  const people = st ? [mine, ...friends()].filter(Boolean) : [];
  S.groupSig = groupSig();
  const rows = people.map((m) => {
    const me = m.id === myId(), [status, cls] = memberStatus(m);
    return `<div class="member"><div class="dot" style="background:${hexColor(m.color)}22">${riderPic(m.avatar, m.color)}</div>
      <div class="grow" style="flex:1;min-width:0"><div class="nm">${esc(m.name)}${me ? ' <span class="tag">you</span>' : ''}${st.owner === m.id ? ' <span class="tag">creator</span>' : ''}${m.kid ? ` <span class="tag">${t('child')}</span>` : ''}</div><div class="st ${esc(cls)}" data-st="${esc(m.id)}">${esc(status)}</div></div>
      ${me ? '' : `<button class="btn sm go" data-act="nav-friend" data-id="${esc(m.id)}">Directions</button>`}</div>`;
  }).join('');
  const meet = st?.meet;
  const parentName = st?.members.find((m) => m.id === st.owner)?.name || '';
  const kids = (st?.members || []).filter((m) => m.kid);
  const famCard = isKid ? `<div class="card"><h3>${t('Your parent\'s group')}</h3><p class="sub">${esc(t('Only {0} sees where you are. Nobody else in the group can see you.', parentName))}</p></div>`
    : parentView ? `<div class="card"><h3>${t('Children')}</h3>
      <p class="sub">${t('Only you see your children. Everyone else who joins waits until you let them in.')}</p>
      ${kids.map((k) => `<div class="rowf" style="margin:6px 0"><div class="grow"><b>${esc(k.name)}</b></div><button class="btn sm danger" data-act="kid-remove" data-id="${esc(k.id)}">${t('Remove and delete')}</button></div>`).join('')}
      <button class="btn" data-act="kid-add">${t('Add a child')}</button>
      ${(st.waiting || []).length ? `<h3 style="margin-top:14px">${t('Waiting to join')}</h3>${st.waiting.map((w) => `<div class="rowf" style="margin:6px 0"><div class="grow"><b>${esc(w.name)}</b></div><button class="btn sm go" data-act="wait-yes" data-id="${esc(w.id)}">${t('Let in')}</button> <button class="btn sm danger" data-act="wait-no" data-id="${esc(w.id)}">${t('Refuse')}</button></div>`).join('')}` : ''}
      <button class="btn alt" data-act="family-withdraw">${t('Withdraw my consent')}</button></div>` : '';
  return [`Group ${g.code}`, `
    <div class="card">${S.groupFresh === g.code && (st?.members.length || 1) <= 1 ? `<p class="sub" style="text-align:center;margin:0 0 6px"><b>${t('Your group is ready.')}</b> ${t('Invite your crew so they can join and see each other on the map.')}</p>` : ''}<div class="bigcode">${esc(g.code)}</div><p class="sub" style="text-align:center;margin:4px 0 8px">${g.status === 'online' ? `${st?.members.length || 1} of ${+st?.max || 20} people` : g.status === 'connecting' ? 'Connecting…' : 'Offline — reconnecting…'}</p>${isKid ? '' : `<button class="btn" data-act="share-code">${t('Invite your crew')}</button>`}</div>
    ${famCard}
    <div class="card"><div class="rowf"><div class="grow"><b>Share my GPS location</b><div class="sub">${S.sharing ? (S.me ? 'On — your group sees you live. Turn off to pause.' : 'Waiting for your location…') : 'Off — your group cannot see you.'}</div></div><label class="switch"><input type="checkbox" id="f-share" ${S.sharing ? 'checked' : ''} /><i></i></label></div>
      ${POCKET ? '<p class="note">Keep SkiWithMe open with the screen on while sharing: iPhone pauses web-app GPS when the screen locks. Your last location then shows as stale with its time.</p>' : ''}
      ${S.battery.known ? `<div class="divide"></div><div class="rowf"><div class="grow"><b>${t('Warn my group when my battery is low')}</b><div class="sub">${t('Your group sees “battery low” on your card when your battery is at 20% or less. Only that flag is shared, never the level.')}</div></div><label class="switch"><input type="checkbox" id="f-batwarn" ${batWarnOn() ? 'checked' : ''} /><i></i></label></div>` : ''}</div>
    <div class="card"><h3>Members</h3>${rows || '<p class="sub">Connecting…</p>'}</div>
    ${/* safe: made in src/compare.js, names escaped there */ compare.card()}
    <div class="card"><h3>Riding lifts together</h3><div class="rowf"><div class="grow"><b>Prefer lifts that fit the whole group</b><div class="sub">${esc(t('Directions favour chairs and gondolas with a seat for all {0} of you, and say when a lift would split you up. A smaller lift is still used when it is much quicker.', st?.members.length || 1))}</div></div><label class="switch"><input type="checkbox" id="f-fitgroup" ${fitGroupOn() ? 'checked' : ''} /><i></i></label></div>
      <p class="note">Seat counts come from the map and are missing for some lifts; those are treated as fitting.</p></div>
    ${meet ? `<div class="card"><h3>Meeting point</h3><div class="rowf"><div class="grow"><b>${esc(meet.name)}</b><div class="sub">Set by ${esc(meet.by)} at ${fmtClock(meet.at + (g.skew || 0))}</div></div><button class="btn sm go" data-act="nav-meet">Directions</button></div>${isKid ? '' : '<button class="btn alt" data-act="clear-meet">Clear meeting point</button>'}</div>` : ''}
    ${S.editProfile ? profileForm() : '<button class="btn alt" data-act="edit-profile">Edit my name, avatar and color</button>'}
    <button class="btn danger" data-act="leave-group">Leave group &amp; save my runs</button>
    ${owner ? '<button class="btn danger" data-act="close-group">Close group for everyone</button>' : ''}
    ${parentView ? `<p class="note">${t('Leaving or closing this group deletes your child\'s nickname and location at once.')}</p>` : ''}
    <p class="note">Leaving or closing saves your runs, routes and stats to History on this phone. Closing deletes every shared location from the server.</p>`];
}

function memberStatus(m) {
  const me = m.id === myId();
  let status, cls = '';
  if (me) return [S.sharing ? (S.me ? 'Sharing your location' : 'Sharing on — waiting for GPS') : 'Not sharing', ''];
  if (!m.has) status = m.sharing ? 'Sharing on — no location yet' : 'Not sharing';
  else if (!m.sharing) { status = `Paused · last updated ${fmtAge(m.age)}`; cls = 'stale'; }
  else if (m.stale) { status = `Stale · last updated ${fmtAge(m.age)}`; cls = 'stale'; }
  else status = `Live · updated ${fmtAge(m.age)}${m.pos.st === 'lift' ? ' · on a lift' : m.pos.st === 'ski' ? ' · skiing' : ''}`;
  if (m.has && m.sharing && !m.stale && m.pos?.lowBat) status += ' · ' + t('battery low');
  if (!m.online) status += ' · app closed';
  if (m.has && !m.inBounds) status += ` · away from ${S.place.name}`;
  return [status, cls];
}

/** Everything about the group sheet except the ticking "updated Xs ago" texts. */
function groupSig() {
  const g = S.group, st = g?.state;
  return JSON.stringify([g?.code, g?.status, S.sharing, !!S.me, S.editProfile, fitGroupOn(), st?.owner, st?.meet, st?.members.map((m) => [m.id, m.name, m.avatar, m.color, m.kid]), st?.waiting, st?.kid, st?.family, compare.sig()]);
}

let tapUntil = 0;   // a press in the panel lasts until just after its release, when the click has come; 10 s at most
$('#sheet-body').addEventListener('pointerdown', () => { tapUntil = Date.now() + 10000; });
for (const end of ['pointerup', 'pointercancel']) document.addEventListener(end, () => { if (tapUntil) tapUntil = Math.min(tapUntil, Date.now() + 300); });

/** Update the group sheet without replacing buttons under the user's finger. */
function refreshGroupSheet() {
  if (S.sheet !== 'group') return;
  if (groupSig() !== S.groupSig) {
    // a button replaced between press and release loses the tap (#743): the redraw waits until the tap is over
    if (Date.now() < tapUntil) { clearTimeout(refreshGroupSheet.timer); refreshGroupSheet.timer = setTimeout(refreshGroupSheet, 100); } else renderSheet();
    return;
  }
  const mine = S.group?.state?.members.find((m) => m.id === myId());
  for (const m of [mine, ...friends()].filter(Boolean)) {
    const el = document.querySelector(`[data-st="${CSS.escape(m.id)}"]`);
    if (!el) continue;
    const [status, cls] = memberStatus(m);
    if (el.textContent !== status) el.textContent = status;
    el.className = 'st ' + cls;
  }
}

function trackChip() {
  if (!S.tracker) return '<div class="status-chip"><i></i>Not tracking</div>';
  return `<div class="status-chip on"><i></i>${S.me ? ['Tracking', 'Skiing', 'On lift'][S.tracker.stats.state] : 'Tracking · finding GPS'}</div>`;
}
const box = (label, val, unit = '') => `<div class="box"><span>${label}</span><b>${esc(val)}${unit ? `<small>${unit}</small>` : ''}</b></div>`;

function statGrid(st, live) {
  const d = distParts(st.skiDist), v = vertParts(st.vert);
  return `<div class="boxes b4">${box('Runs', st.runCount)}${box('Vertical', v[0], v[1])}${box('Distance', d[0], d[1])}${live ? box('Speed', fmtSpeed(st.speed), speedUnit()) : box('Top speed', fmtSpeed(st.topSpeed), speedUnit())}</div>
  <div class="boxes b3">${box('Avg ski speed', fmtSpeed(st.avgSpeed), speedUnit())}${live ? box('Top speed', fmtSpeed(st.topSpeed), speedUnit()) : box('Lift rides', st.liftCount)}${box('Ski time', fmtDur(st.skiTime).replace(' min', 'm'))}</div>
  <div class="card"><h3>Lifts (not counted in ski stats)</h3><div class="liftbox"><span><b>${+st.liftCount}</b> rides</span><span><b>${fmtVert(st.liftVert)}</b> up</span><span><b>${fmtDist(st.liftDist)}</b></span><span><b>${fmtDur(st.liftTime)}</b></span></div></div>`;
}

function sheetTrack() {
  if (!S.tracker) {
    return ['Your ski day', `${trackChip()}
      <div class="boxes b4">${['Runs', 'Vertical', 'Distance', 'Speed'].map((l) => box(l, '—')).join('')}</div>
      <button class="btn" data-act="start-track">Start tracking</button>
      ${tracksCard()}
      ${S.gpsMsg ? `<p class="note">${esc(S.gpsMsg)}</p>` : ''}
      <p class="foot">Saved on this phone.</p>`];
  }
  const st = S.tracker.stats, s = S.session;
  return [s.kind === 'group' ? `Group ski day ${s.group || ''}` : 'Your ski day', `<div id="live-stats">${trackChip()}${statGrid(st, true)}</div>
    ${tracksCard()}
    <p class="note">Started ${fmtClock(s.start)} · ${S.tracker.points.length} GPS points${st.rejected ? ` · ${+st.rejected} bad fixes filtered` : ''}</p>
    ${s.kind === 'group' && S.group ? '<p class="note">This session ends and saves when you leave or close the group.</p><button class="btn danger" data-act="leave-group">Leave group &amp; save</button>' : '<button class="btn danger" data-act="end-track">End &amp; save</button>'}`];
}
function renderTrackLive() {
  const el = $('#live-stats');
  if (el && S.tracker) el.innerHTML = trackChip() + statGrid(S.tracker.stats, true);
}

function sheetHistory() {
  const list = S.history || [];
  if (!S.historyLoaded) { loadHistory(); return ['Your ski days', '<p class="sub">Loading…</p>']; }
  const loose = prefs.get(pkey('routes'), []);
  const looseHtml = loose.length ? `<div class="card"><h3>Recent directions</h3>${loose.slice().reverse().map((r, k) => routeRow(r, 'loose', loose.length - 1 - k)).join('')}</div>` : '';
  const elsewhere = /* safe: made in src/dayfilesui.js */ dayFiles.card(list.length + S.historyElsewhere > 0) + /* safe: made in src/sendday.js */ sendDay.card() + (S.historyElsewhere ? `<p class="note">${+S.historyElsewhere} saved day${S.historyElsewhere > 1 ? 's' : ''} at other resorts: open that resort to see ${S.historyElsewhere > 1 ? 'them' : 'it'}.</p>` : '');
  // The welcome screen, with its own Start tracking button, only shows before the first saved day at this mountain.
  if (!list.length) {
    return ['Your ski days', `<div class="empty">${FIRST_DAY}<h3>Your first ski day<br>starts here</h3><p>Finish a tracking session to save your runs and replay them.</p>
      ${S.tracker ? '<button class="btn" data-act="tab" data-tab="track">Tracking now: see live stats</button>' : '<button class="btn" data-act="hist-start">Start tracking</button>'}
      <p class="foot">Saved on this phone • Available offline</p></div>${looseHtml}${elsewhere}`];
  }
  const dayCard = (s) => `<button class="day-card" data-act="open-session" data-id="${esc(s.id)}"><div class="grow"><div class="t">${fmtDate(s.start)} <span class="tag ${esc(s.kind)}">${s.kind === 'group' ? 'Group ' + esc(s.group || '') : 'Solo'}</span></div><div class="s">${fmtClock(s.start)}–${fmtClock(s.end)} · ${+s.stats.runCount} runs · ${fmtVert(s.stats.vert)} · top ${fmtSpeed(s.stats.topSpeed)} ${speedUnit()}${s.routes?.length ? ` · ${s.routes.length} route${s.routes.length > 1 ? 's' : ''}` : ''}</div></div><span class="chev">›</span></button>`;
  return ['Your ski days', `${list.map(dayCard).join('')}
    ${looseHtml}${elsewhere}<p class="foot">Saved on this phone • Available offline</p>`];
}
async function loadHistory() {
  // History, replay and tracks are per mountain: a recording only makes sense on the map it was made on.
  let all = [];
  try { all = (await sessions.list()).filter((s) => !s.active); } catch { /* storage unavailable */ }
  badges.take(all);
  S.history = all.filter((s) => resortOf(s) === S.place.id).map((s) => dayHere(s, hereMap()));
  S.historyElsewhere = all.length - S.history.length;
  // an imported day at a mountain we have no map of (origin) is listed at every mountain
  if (all.some((s) => s.origin)) { const here = new Map(S.history.map((s) => [s.id, s])); S.history = all.filter((s) => s.origin || here.has(s.id)).map((s) => here.get(s.id) || s); S.historyElsewhere = all.length - S.history.length; }
  showTracks();
  S.historyLoaded = true;
  if (S.pendingDay && S.history.some((s) => s.id === S.pendingDay)) { const id = S.pendingDay; S.pendingDay = null; openSheet('session', id); return; }
  S.pendingDay = null;
  if (S.sheet === 'history' || S.sheet === 'session') renderSheet();
}

/** Time spent in lift lines on a saved day, worked out on the phone from its own track (nothing is sent for this). */
function liftLines(s) {
  if (!S.resort || resortOf(s) !== S.place.id || !s.points?.length) return '';
  const w = liftWaits(s.points, S.resort.lifts, S.resort.buildings);
  if (!w.length) return '';
  const total = w.reduce((n, x) => n + x.wait, 0), by = new Map();
  for (const x of w) { const e = by.get(x.lift) || by.set(x.lift, [0, 0]).get(x.lift); e[0] += x.wait; e[1] += 1; }
  const rows = [...by].sort((a, b) => b[1][0] - a[1][0]).slice(0, 6).map(([i, [sec, n]]) => `<div class="rowf"><div class="grow" translate="no">${esc(S.resort.lifts[i].name)}</div><div class="sub">${esc(t('{0} in line over {1} rides', fmtDur(sec), n))}</div></div>`).join('');
  return `<div class="card"><h3>Lift lines</h3><p class="sub" style="margin-top:0">${esc(t('About {0} in lift lines, measured for {1} of {2} rides.', fmtDur(total), w.length, s.stats.liftCount))}</p>${rows}</div>`;
}

function sheetSession(id) {
  const s = (S.history || []).find((x) => x.id === id);
  if (!s) return ['Session', '<p class="sub">Not found.</p>'];
  const runs = s.stats.runs.map((r, i) => `<button class="list-item" data-act="replay" data-id="${esc(s.id)}" data-run="${i}"><div class="grow"><div class="t">Run ${i + 1} · ${fmtClock(r.t0)}</div><div class="s">${fmtDist(r.dist)} · ${fmtVert(r.vert)} · top ${fmtSpeed(r.top)} ${speedUnit()} · ${fmtDur(r.time)}</div></div><span class="chev">▶</span></button>`).join('');
  const routes = (s.routes || []).map((r, i) => routeRow(r, s.id, i)).join('');
  return [`${fmtDate(s.start)} · ${s.kind === 'group' ? 'Group' : 'Solo'}`, `
    ${feedbackCard(s)}
    <button class="btn" data-act="replay" data-id="${esc(s.id)}" ${s.points.length < 2 || s.origin ? 'disabled' : ''}>▶ Replay on map</button>
    ${statGrid(s.stats, false)}
    ${s.points.length > 1 && !s.origin ? `<button class="btn outline" data-act="daypic" data-id="${esc(s.id)}">${t('Picture of the day')}</button>` : ''}
    ${/* safe: made in src/dayvideo.js from our own texts */ dayVideo.button(s)}
    ${/* safe: made in src/badgesui.js from our own texts */ badges.dayCard(s.id)}
    ${liftLines(s)}
    <div class="card"><h3>Runs</h3>${runs || '<p class="sub">No complete runs in this session.</p>'}</div>
    ${routes ? `<div class="card"><h3>Routes</h3>${routes}</div>` : ''}
    ${/* safe: made in src/sendday.js */ sendDay.buttons(s)}
    ${/* safe: made in src/dayfilesui.js */ dayFiles.exportButton(s.id)}
    <button class="btn alt" data-act="tab" data-tab="history">Back to history</button>
    <button class="btn danger" data-act="delete-session" data-id="${esc(s.id)}">Delete session</button>`];
}

/** Every source of the 3D map, for a picture or a video of it. */
function mapCredit() {
  const src = S.resort?.sources || {};
  return [src.map, src.map?.includes('OpenStreetMap') && 'openstreetmap.org/copyright', src.landcover, src.terrain, src.surround].filter(Boolean).join(' · ');
}

/** What the picture of a saved day shows (src/daypic.js): no speed, no names, only its track on the runs and lifts. */
function dayPictureData(id) {
  const s = (S.history || []).find((x) => x.id === id);
  if (!s || s.origin) return null;   // an imported day from a mountain without a map here (#1024): not this mountain's positions
  const v = vertParts(s.stats.vert), d = distParts(s.stats.skiDist), track = trackParts(s.points, s.stats, S.resort), R = S.resort;
  return { mountain: S.place.name, date: fmtLongDay(s.start, S.place.tz), sim: s.sim ? t('Simulated location') : '', track, geo: S.geo, mapCredit: mapCredit(),
    shoot: (style) => (S.map && track.length ? shootDay(S.map, track, riddenLines(track, R), R, style, FRAME) : null), credit: S.resort.sources?.terrain || '',
    facts: [[t('Vertical'), ...v], [t('Runs'), s.stats.runCount], [t('Distance'), ...d], [t('Ski time'), fmtDur(s.stats.skiTime)]],
    alt: t('Your ski day at {0}: {1} of vertical, {2} runs.', S.place.name, v.join(' '), s.stats.runCount) };
}

const skiDayOf = (s) => new Date(s.start).toLocaleDateString('en-CA');

/** What the video of a saved day shows (src/dayvideo.js): the picture's facts and track, on the 3D map. */
function dayVideoData(id) {
  const s = (S.history || []).find((x) => x.id === id), d = dayPictureData(id);
  if (!d || !S.map) return null;
  return { ...d, map: S.map, site: siteOrigin().replace(/^https?:\/\//, ''), path: dayPath(s.points, s.stats, S.resort), totals: [s.stats.vert, s.stats.runCount, s.stats.skiDist],
    facts: (vert, runs, dist) => [[t('Vertical'), ...vertParts(vert)], [t('Runs'), runs], [t('Distance'), ...distParts(dist)]],
    credit: mapCredit(),
    colour: S.profile.color, rider: ({ x, y, lift }) => ({ avatar: myAvatar(), lift: lift ? liftAt(x, y) : null }) };
}

/** "How was it?" on a saved day: optional, asked once per mountain and day, sent without identity, place or time of day. */
function feedbackCard(s) {
  if (s.imported) return /* safe: made in src/dayfilesui.js */ dayFiles.note(s);
  if (s.sim || Date.now() - s.start > (FEEDBACK_MAX_AGE_DAYS - 2) * 864e5 || feedbackAsked(prefs, resortOf(s), skiDayOf(s))) return '';
  const f = S.fb?.id === s.id ? S.fb : (S.fb = { id: s.id, rating: 0, tags: [] });
  const rate = [1, 2, 3, 4, 5].map((n) => `<button data-act="fb-rate" data-v="${n}" aria-pressed="${f.rating === n}" aria-label="${f.rating === n ? t('Rated {0} of 5', n) : t('Rate {0} of 5', n)}" class="${f.rating === n ? 'on' : ''}">${n}</button>`).join('');
  const tags = FEEDBACK_TAGS.map((k) => `<button data-act="fb-tag" data-v="${k}" aria-pressed="${f.tags.includes(k)}" class="${f.tags.includes(k) ? 'on' : ''}">${FEEDBACK_LABELS[k]}</button>`).join('');
  return `<div class="card" role="group" aria-labelledby="fb-h"><h3 id="fb-h">How was it?</h3>
    <p class="sub">Optional. Rate the day from 1 (poor) to 5 (great). It is sent without your name, location or time of day: only the mountain, the date and your answer.</p>
    <div class="seg" role="group" aria-label="${t('How was it?')}">${rate}</div>
    <div class="seg wrap" role="group" aria-label="${t('What was it like?')}">${tags}</div>
    <button class="btn" data-act="fb-send" data-id="${esc(s.id)}" ${f.rating ? '' : 'disabled'}>Send</button>
    <button class="btn alt" data-act="fb-skip" data-id="${esc(s.id)}">Skip</button></div>`;
}

async function answerSkiDayFeedback(id, send) {
  const s = (S.history || []).find((x) => x.id === id);
  if (!s) return;
  answerFeedback(prefs, resortOf(s), skiDayOf(s), send && S.fb?.id === id && S.fb.rating ? S.fb : null);
  S.fb = null;
  if (send) { toast(navigator.onLine ? 'Thank you for the feedback.' : 'Thank you. It will be sent when you are online.'); await flushFeedback(prefs).catch(() => {}); }
  renderSheet();
}

function routeRow(r, id, i) {
  return `<button class="list-item" data-act="show-route" data-id="${esc(id)}" data-i="${i}"><div class="grow"><div class="t">To ${esc(r.to)} · ${fmtDate(r.t)} ${fmtClock(r.t)}</div><div class="s">${fmtDur(r.time)} · ${fmtDist(r.dist)} · ${r.steps.filter((x) => x.name).map((x) => esc(nameText(x.name))).slice(0, 4).join(' → ')}</div></div><span class="chev">›</span></button>`;
}

function sheetMore() {
  const n = closedNames();
  const src = S.resort.sources;
  const me = acct.account();
  return ['More', `
    <div class="card sos-row"><button class="row-link" data-act="sos">${ICON.sos}<div class="grow">Emergency<small>Ski patrol and emergency numbers, your position</small></div><span class="chev">›</span></button></div>
    <div class="card"><button class="row-link" data-act="open-sheet" data-s="pass">${ICON.ticket}<div class="grow">SkiWithMe Pass<small>${acct.config().paywall ? (me?.signedIn ? esc(passStatus(me)) : 'Sign in, plans and prices') : 'Free during the preview · plans and prices'}</small></div><span class="chev">›</span></button></div>
    <div class="card"><button class="row-link" data-act="open-sheet" data-s="routeprefs">${ICON.route}<div class="grow">Route preferences<small>Hardest trail: ${esc(levelName(S.resort, S.maxDiff))} · Uphill: ${esc(TOLERANCE[S.uphill].label)}</small></div><span class="chev">›</span></button></div>
    <div class="card"><div class="rowf"><div class="grow"><h4>Spoken directions${voiceBadge()}</h4><div class="sub">Turn-by-turn voice through the speaker or headphones, timed ahead of each turn for your speed.</div></div><label class="switch"><input type="checkbox" id="f-voice" ${voiceOn() ? 'checked' : ''} /><i></i></label></div>
      <div class="rowf sub" style="margin-top:10px;gap:12px">${ICON.phone}<span>${POCKET ? 'Keep screen on for directions • Use Pocket mode while riding.' : window.SkiWithMeWatch?.active ? 'Lock your iPhone before you put it away, so your Apple Watch can tap your wrist.' : 'Keep the screen on for directions.'}</span></div></div>
    <div class="card"><div class="rowf"><div class="grow"><h4>Closures</h4><div class="sub">${n.length ? `${n.length} marked closed: ${esc(n.slice(0, 4).join(', '))}${n.length > 4 ? '…' : ''}` : 'Avoid trails and lifts you mark closed.'}</div></div><button class="btn sm" data-act="open-closures">Edit</button></div>${S.group ? '<p class="note">Closures are shared with your group.</p>' : ''}</div>
    <div class="card"><button class="row-link" data-act="open-sheet" data-s="livestatus">${ICON.info}<div class="grow">Lift &amp; run status<small>${esc(liveSummary())}</small></div><span class="chev">›</span></button></div>
    <div class="card"><h4>Offline map</h4>${offlineBlock(S.place.id, S.place.name)}</div>
    ${offlineListCard()}
    <div class="card"><h4>Language</h4><select class="field" id="f-lang" translate="no" style="margin:6px 0 8px">${LANGS.map(([k, n]) => `<option value="${k}" ${getLang() === k ? 'selected' : ''}>${n}</option>`).join('')}</select><div class="sub">Words in the app, spoken directions, and the meaning of foreign place names on the map (shown in brackets under the real name).</div></div>
    <div class="card"><button class="row-link" data-act="open-sheet" data-s="advanced">${ICON.gear}<div class="grow">Appearance &amp; advanced<small>${TEST_TOOLS ? 'Dark or light, units, frame rate, simulated location' : 'Dark or light, units, frame rate'}</small></div><span class="chev">›</span></button></div>
    <div class="card"><button class="row-link" data-act="open-sheet" data-s="privacy">${ICON.lock}<div class="grow">Privacy &amp; map help<small>${prefs.get('contrib', null) ? 'Helping improve the maps' : 'Help improve the maps, report a mistake'}</small></div><span class="chev">›</span></button></div>
    <button class="btn outline" data-act="change-resort">${ICON.mtn}Change mountain</button>
    ${IN_APP ? '' : `<div class="card"><h4>Install SkiWithMe</h4><div class="icon-row">${ICON.share}<div class="txt">In Safari tap Share → Add to Home Screen. Open SkiWithMe from the icon for full screen and offline use.</div></div></div>`}
    <div data-info="map"><b>Map credits</b><br>Terrain: ${esc(src.terrain)}.<br>Trails, lifts, buildings, places: ${esc(src.map)}.${src.zones ? `<br>Zones: ${esc(src.zones)}.` : ''}<br><a href="/legal/credits" target="_blank" rel="noopener noreferrer">All credits and licences</a></div>
    <div class="card"><div class="icon-row">${ICON.shield}<div class="txt">Not an official ${esc(S.place.name)} product. Closures you mark are your own; a live status, where shown, is the resort’s own feed and can lag. Follow mountain signs, ropes and ski patrol.</div></div></div>`];
}

// ---------- SkiWithMe Pass (paid tier), sign-in, map help, reports, safety notice
const PLAN_TEXT = { day: '24 hours', week: '7 days in a row', season: 'A full year. Renews each year; cancel any time.' };
/** How many friends a Crew Pass covers besides its buyer (seats in PLANS, worker/accounts.js); 0 until the plans are in. */
const crewFriends = () => (acct.config().plans?.crew?.seats || 1) - 1;
const freeList = () => ['3D map of every mountain', 'The map you open stays on your phone that day, even without signal', 'Where you are and which run you are on', 'Search, mountain weather, map legend', t('Ski forecast for {0} days starting today, at any mountain, one at a time', FREE_FORECAST_DAYS), 'Today’s snow, rain, freezing level, temperature and wind on the 3D map', 'Create or join a group and share locations', 'Directions to any run, lift, place, friend or meeting point: the route, the steps, distance and time', 'In a group whose creator has a pass: spoken directions to friends and to the meeting point', 'Track and save every ski day, with stats and replays', 'Emergency numbers, offline'];
const passList = () => ['Spoken directions, turn by turn, anywhere on the mountain', 'The full ski forecast: all your mountains in one calendar and the later days', '15 days of forecast, with an estimated score for the later days', 'Every map layer: the days ahead, steepness, sun and shade', 'Download mountains for offline use', 'Costumes for your rider, which your group sees too',
  // the evening message only where this browser and the server can do it (docs/POWDER_ALERTS.md)
  powder.offered() ? t('Powder alerts: a message the evening before fresh snow') : t('Powder alerts: see when fresh snow is coming as you open the app')];
const fmtDay = (x) => new Date(x).toLocaleDateString(locale(), { month: 'short', day: 'numeric', year: 'numeric' });

function passStatus(me) {
  const p = me?.pass;
  if (!p?.active) return me?.trialUsed ? 'No pass. Your free day has been used.' : 'No pass yet.';
  if (p.comp) return t('Owner pass');
  if (p.review) return t('App review access');
  const name = p.trial ? 'Free day' : (acct.config().plans?.[p.plan]?.name || 'Pass');
  const end = p.until || p.ends;
  if (p.member && end > Date.now() + 3650 * 864e5) return `${t('Crew member')} · ${t(name)}`;
  return `${p.member ? t('Crew member') + ' · ' : ''}${t(name)} · ${t('until {0}', `${fmtDay(end)} ${fmtClock(end)}`)}`;
}

// Paid features stay visible to everyone; tapping one without a pass opens this short pop-up.
const UPSELL = {
  layers: ['Every map layer, every day', 'See snow, rain, freezing level, temperature and wind on the mountain for the days ahead, plus steepness and sun and shade.'],
  voice: ['Spoken directions', 'Hear every turn through the speaker or your headphones, anywhere on the mountain. The route, the steps and the warnings on the screen stay free.'],
  forecast: ['The full ski forecast', 'With a pass you see all your mountains in one calendar, with the later days and sorting by day.'],
  offline: ['Download mountains for offline', 'Save whole mountains on your phone ahead of time, so the map opens with no signal on any day.'],
  costume: ['Costumes for your rider', 'With a pass you wear costumes, hats, glasses and back items everywhere, and your group sees them too. Your rider’s colors, hair and clothes stay free.'],
};
const passBadge = () => (acct.hasPass() ? '' : ` <span class="pass-badge">${ICON.ticket}${t('Pass')}</span>`);
/** Ask the phone's store for its prices, once; the pass screen is drawn again when they arrive. */
function loadStorePrices(store) {
  if (!store || S.storePrices) return;
  S.storePrices = {};
  store.prices().then((p) => { S.storePrices = p || {}; if (S.sheet === 'pass') renderSheet(); }).catch(() => {});
}
function upsell(why) {
  const [title, text] = UPSELL[why] || UPSELL.voice;
  const c = acct.config(), me = acct.account(), P = c.plans || {};
  // in the phone apps only the store's own price, or none until it has answered: that is what gets charged
  const store = acct.nativeStore();
  loadStorePrices(store);
  const price = (k) => esc((store ? S.storePrices[k] : P[k] && `$${P[k].price.toFixed(2)}`) || '');
  const trialLeft = !me?.trialUsed && !me?.pass?.active;
  const trialBtn = !trialLeft ? '' : me?.signedIn
    ? '<button class="btn" data-act="up-trial">Try a free day</button>'
    : `<button class="btn" data-act="up-plans" data-why="${esc(why)}">Sign in and try a free day</button>`;
  showModal(`<div class="modal-box upsell"><button class="x" data-act="modal-cancel" aria-label="Close">✕</button>
    <p class="kicker">${ICON.ticket} ${t('Part of the SkiWithMe Pass')}</p>
    <h2>${title}</h2><p>${text}</p>
    ${price('day') && price('season') ? `<p class="sub">${t('Day Pass {0} · Season Pass {1} a year', price('day'), price('season'))}</p>` : ''}
    ${P.crew && price('crew') ? `<p class="sub">${t('Skiing with friends? The Crew Season Pass covers {0} people for {1} a year.', esc(P.crew.seats), price('crew'))}</p>` : ''}
    ${trialBtn}
    <button class="btn ${trialBtn ? 'alt' : ''}" data-act="up-plans" data-why="${esc(why)}">See plans</button>
    <button class="learn" data-act="modal-cancel">Not now</button></div>`);
}

/** Bring the pass sheet's sign-in card into view. */
function showSignIn() {
  $('#signin-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => ($('#f-email') || $('#f-signcode'))?.focus(), 350);
}

/** Creating a group is free but needs an account: ask to sign in, then come back to the Group panel (backToGroup). */
function askAccount() {
  openSheet('pass', 'group');
  S.groupAfter = true;
  showSignIn();
}
/** Just signed in on the way to creating a group: back to the Group panel. */
function backToGroup() {
  if (!S.groupAfter) return;
  S.groupAfter = false;
  if (S.resort && !S.group) openSheet('group');
}

/** Buy a plan. Without an account, first ask for the email (sign-in makes the account), then open checkout. */
async function buyPlan(plan) {
  if (!acct.signedIn()) {
    S.buyAfter = plan; renderSheet();
    showSignIn();
    return;
  }
  if (acct.nativeStore()) { await buyInApp(plan); return; }
  try { await acct.checkout(plan, async (ok) => { toast(ok ? 'Thank you! Your pass is on.' : 'Payment received. Your pass will appear in a minute.'); await afterPassChange(); renderSheet(); }); }
  catch (err) { toast(err.message); }
}

/** Inside the iPhone app every pass is bought through Apple (App Store rules): Apple's sheet, then our server checks
 *  Apple's signed receipt and puts the pass on the account. */
async function buyInApp(plan) {
  const r = await acct.buyApple(plan).catch(() => ({ error: 'store' }));
  if (r.cancelled) toast('Purchase cancelled.');
  else if (r.pending) toast(acct.nativeStore()?.name === 'google' ? 'Payment is pending. Your pass appears once Google confirms it.' : 'Payment is pending. Your pass appears once Apple confirms it.', 5000);
  else if (r.ok) toast('Purchase complete. Your pass is on your account.');
  else if (r.error === 'other_account') toast('This purchase belongs to another SkiWithMe account. Sign in with that account to use it.', 6000);
  else toast('Could not complete the purchase. You were not charged. Try again later.', 5000);
  await afterPassChange(); renderSheet();
}

/** The devices signed in to this account (at most 2), so a shared sign-in is easy to spot. */
function deviceList(devices) {
  if (!devices?.length) return '';
  const names = devices.map((d) => `<span translate="no">${esc(d.name || t('Unknown device'))}</span>${d.current ? ` (${t('this device')})` : ''}`);
  return `<p class="sub">${t('Signed in on: {0}', names.join(', '))}</p>`;
}

const simNote = () => (acct.simulatingFree() ? `<div class="sim-note"><p class="sub">${esc(t('Free tier simulation is on, so this phone acts as if it had no pass. Your pass is not affected.'))}</p><button class="btn alt" data-act="simfree-off">${esc(t('Turn off'))}</button></div>` : '');

// ---------- Sign in with Apple and Google (#625): one window, the same on the website and in both phone apps
const APPLE_LOGO = '<svg viewBox="0 0 17 20" width="16" height="19" aria-hidden="true"><path fill="currentColor" d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM11.6 3c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>';
const GOOGLE_LOGO = '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5z"/><path fill="#34A853" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.7H.9v2.3A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.9 10.8a5.4 5.4 0 0 1 0-3.6V4.9H.9a9 9 0 0 0 0 8.2l3-2.3z"/><path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.5 1.4l2.6-2.6A9 9 0 0 0 .9 4.9l3 2.3C4.6 5.1 6.6 3.6 9 3.6z"/></svg>';
const WAY_NAME = { email: 'Email', apple: 'Apple', google: 'Google' };
/** Apple first and the same size as Google (App Review 4.8), then "Use email instead". */
function providerButtons(mode = 'in') {
  const w = acct.providerWays();
  return (w.apple ? `<button class="btn sso apple" data-act="signin-provider" data-p="apple" data-mode="${mode}">${APPLE_LOGO}<span>${esc(t('Continue with Apple'))}</span></button>` : '')
    + (w.google ? `<button class="btn sso google" data-act="signin-provider" data-p="google" data-mode="${mode}">${GOOGLE_LOGO}<span>${esc(t('Continue with Google'))}</span></button>` : '');
}
/** The account's ways to sign in: remove any but the last, add the ones it does not have. */
function waysCard(me) {
  const ways = me.ways || [], w = acct.providerWays(), have = new Set(ways.map((x) => x.way));
  const rows = ways.map((x) => `<div class="rowf way"><div class="grow">${x.way === 'email' ? `<b>${esc(t('Email'))}</b>` : `<b translate="no">${esc(WAY_NAME[x.way] || x.way)}</b>`}${x.email ? `<div class="sub" translate="no">${esc(x.email)}</div>` : ''}</div>${ways.length > 1 ? `<button class="btn sm alt" data-act="way-remove" data-way="${esc(x.way)}">${esc(t('Remove'))}</button>` : ''}</div>`).join('');
  const add = [
    w.apple && !have.has('apple') ? `<button class="btn sso apple" data-act="signin-provider" data-p="apple" data-mode="add">${APPLE_LOGO}<span>${esc(t('Add Apple'))}</span></button>` : '',
    w.google && !have.has('google') ? `<button class="btn sso google" data-act="signin-provider" data-p="google" data-mode="add">${GOOGLE_LOGO}<span>${esc(t('Add Google'))}</span></button>` : '',
    acct.config().signIn && !have.has('email') ? `<button class="btn alt" data-act="way-email">${esc(t('Add email'))}</button>` : '',
  ].join('');
  if (!add && ways.length <= 1 && have.has('email') && !w.apple && !w.google) return '';
  return `<label class="lbl">${esc(t('Ways to sign in'))}</label>${rows}${add}${ways.length <= 1 ? `<p class="note">${esc(t('Your only way to sign in cannot be removed. Add another first.'))}</p>` : ''}`;
}
/** Once, after signing in with Apple's "Hide My Email" address that matched no account. */
function linkOfferCard() {
  const L = S.linking || {};
  const step = L.sent
    ? `<p class="sub">${t('We sent a 6-digit code to {0}. It works for 15 minutes.', esc(L.email))}</p><input class="field code" id="f-linkcode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456" />
      <button class="btn" data-act="link-finish">${esc(t('Link account'))}</button>`
    : `<input class="field" id="f-linkemail" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(L.email || '')}" /><button class="btn" data-act="link-start">${esc(t('Email me a code'))}</button>`;
  return `<div class="card" id="link-card"><h4>${esc(t('Link an existing account'))}</h4><p class="sub">${esc(t('You signed in with Apple’s Hide My Email address, so this is a new account. If you already have a SkiWithMe account with another email, link it once: we send a code to that email, and its pass and settings open here.'))}</p>
    ${step}<button class="learn" data-act="link-dismiss">${esc(t('Not now'))}</button></div>`;
}
const SIGNIN_BACK = { cancelled: 'Sign-in cancelled.', failed: 'That sign-in could not be checked. Try again.', expired: 'That sign-in has expired. Try again.', unavailable: 'Sign in with Apple or Google is not set up yet.', busy: 'Too many sign-ins from this network. Try again in an hour.' };

function sheetPass(why) {
  const c = acct.config(), me = acct.account(), P = c.plans || {};
  const reason = { voice: UPSELL.voice[1], costume: UPSELL.costume[1], group: 'Creating a group is free, but it needs an account. Sign in here first.', forecast: t('The full ski forecast is part of the SkiWithMe Pass. {0} days starting today, at any mountain, one at a time, stay free.', FREE_FORECAST_DAYS), offline: t('Downloading mountains for offline use is part of the SkiWithMe Pass. The map you open stays on your phone that day, free.') }[why];
  const open = !c.paywall && !acct.simulatingFree();
  let who;
  if (me?.signedIn) {
    const own = me.pass?.comp || (me.purchases || []).find((p) => p.plan === 'crew' && p.ends > Date.now());
    who = `<div class="card"><h4>Your account</h4><p class="sub" translate="no">${esc(me.email)}</p><p class="${me.pass?.active ? 'ok-text' : 'sub'}">${esc(passStatus(me))}</p>
      ${own && crewFriends() ? `<label class="lbl">${t('Your crew (up to {0} friends’ emails)', crewFriends())}</label>${Array.from({ length: crewFriends() }, (_, i) => `<input class="field" data-crew id="f-crew${i}" type="email" autocomplete="off" placeholder="friend@example.com" value="${esc(me.crew?.[i] || '')}" />`).join('')}<button class="btn alt" data-act="crew-save">Save crew</button><p class="note">Each friend signs in with that email to use the pass.</p>` : ''}
      ${deviceList(me.devices)}
      ${waysCard(me)}
      <p class="note">Your rider look, name, language and other settings follow this account to your other devices. Saved ski days stay on each phone.</p>
      <button class="btn alt" data-act="signout">Sign out</button>
      <button class="btn alt" data-act="signout-all">Sign out of all devices</button>
      <button class="learn" data-act="acct-delete-ask">Delete my account</button>
      ${S.askDelete ? '<p class="note">This deletes your account, sign-ins, saved settings, crew list and pass on our server, and any pass ends. Cancel a renewing Season Pass first: from the link in your Paddle receipt, or for one bought in the iPhone app, in iPhone Settings → your name → Subscriptions. Paddle and Apple keep their payment records as the law requires. Ski days saved on this phone stay on this phone.</p>' + (acct.nativeStore()?.name === 'google' ? `<p class="note">${t('A Season Pass bought in the Android app is cancelled in Google Play → Payments & subscriptions → Subscriptions. Google keeps its payment records as the law requires.')}</p>` : '') + '<button class="btn danger" data-act="acct-delete">Delete my account</button>' : ''}</div>`;
  } else if (!acct.signInOpen()) {
    who = '<div class="card"><h4>Sign in</h4><p class="sub">Accounts open with the paid launch. Until then everything is free.</p></div>';
  } else if (S.signin?.sent) {
    who = `<div class="card"><h4>Check your email</h4><p class="sub">${t('We sent a 6-digit code to {0}. It works for 15 minutes.', esc(S.signin.email))}</p>
      <input class="field code" id="f-signcode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456" />
      <button class="btn" data-act="signin-code">Sign in</button><button class="learn" data-act="signin-again">Use a different email</button></div>`;
  } else {
    const want = S.buyAfter && P[S.buyAfter], ways = acct.providerWays(), sso = ways.apple || ways.google;
    const emailForm = `<input class="field" id="f-email" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(S.signin?.email || '')}" />
      <button class="btn" data-act="signin-start">Email me a code</button>`;
    const sub = why === 'group' && !want ? esc(reason) : sso ? (want ? t('To buy the {0}, sign in. No password. Then checkout opens.', esc(want.name)) : esc(t('No password. Your pass then works on up to 2 devices.')))
      : (want ? t('To buy the {0}, enter your email. We send a 6-digit code: no password. Then checkout opens.', esc(want.name)) : 'With your email: no password. Your pass then works on up to 2 devices.');
    const email = !c.signIn ? '' : !sso || S.signin?.useEmail ? emailForm : `<button class="learn" data-act="signin-email">${esc(t('Use email instead'))}</button>`;
    who = `<div class="card${want ? ' buy-first' : ''}" id="signin-card"><h4>${want ? 'Create your account or sign in' : 'Sign in'}</h4><p class="sub">${sub}</p>
      ${providerButtons()}${email}</div>`;
  }
  if (me?.signedIn && me.linkOffer) who = linkOfferCard() + who;
  who = simNote() + who;
  // inside the iPhone app: Apple only, with Apple's own prices (in the buyer's currency) once the App Store answers
  const store = acct.nativeStore();
  loadStorePrices(store);
  const google = store?.name === 'google';
  // Google Play: Buy shows once our server can check purchases with Google (its key is set)
  const canBuy = google ? !!c.googlePlay : store ? true : !!c.paddle;
  // what each plan offers this account: no Day or Week while a yearly pass is on, Season to Crew as an upgrade
  const pick = planChoices(me?.signedIn ? me : null, Date.now(), store ? (store.name || 'apple') : false);
  const button = (k) => {
    const a = pick.action[k] || 'buy';
    if (a === 'have') return `<div class="per ok-text">${t('Your pass')}</div>`;
    if (a === 'upgrade') return `<button class="btn sm" data-act="upgrade-ask">${t('Upgrade')}</button>`;
    return a === 'buy' && canBuy ? `<button class="btn sm" data-act="buy" data-plan="${esc(k)}">Buy</button>` : '';
  };
  const plans = Object.entries(P).map(([k, p]) => `<div class="plan${k === 'season' ? ' best' : ''}"><div class="grow"><b>${esc(p.name)}</b>${k === 'season' ? ' <span class="tag">best value</span>' : ''}<div class="sub">${k === 'crew' ? t('Season Pass for you and {0} friends', crewFriends()) : PLAN_TEXT[k] || ''}</div></div><div class="pr"><div class="price">${esc(S.storePrices?.[k] || `$${p.price.toFixed(2)}`)}</div><div class="per">${p.renews ? 'a year' : ''}</div>
    ${button(k)}</div></div>`).join('');
  const planNote = [
    pick.yearly && pick.yearly.plan !== 'comp' ? t('Your {0} is on until {1}, so Day and Week passes are not needed.', t(P[pick.yearly.plan]?.name || 'Pass'), fmtDay(pick.yearly.until)) : '',
    pick.shortUntil ? t('A new Day or Week Pass starts when your current pass ends: {0}.', `${fmtDay(pick.shortUntil)} ${fmtClock(pick.shortUntil)}`) : '',
  ].filter(Boolean).map((x) => `<p class="note">${esc(x)}</p>`).join('')
    + (pick.action.crew === 'upgrade' && S.askUpgrade
      ? `<p class="note">${store ? t('Upgrade to the Crew Season Pass? Apple starts it now and refunds the unused part of your Season Pass, then charges {0} a year. Your pass then covers you and {1} friends.', esc(S.storePrices?.crew || `$${P.crew?.price?.toFixed(2)}`), crewFriends())
        : t('Upgrade to the Crew Season Pass? Paddle charges the difference for the rest of your year now, then {0} a year. Your pass then covers you and {1} friends.', `$${P.crew?.price?.toFixed(2)}`, crewFriends())}</p><button class="btn" data-act="upgrade">${t('Confirm upgrade')}</button>`
      : '');
  const trial = me?.signedIn && !me.trialUsed && !me.pass?.active ? '<button class="btn alt" data-act="trial">Try a free day</button>' : '';
  return ['SkiWithMe Pass', `
    ${reason ? `<div class="card"><p style="margin:0">${esc(reason)}</p></div>` : ''}
    ${open ? '<div class="card"><p class="ok-text" style="margin:0">Everything is free while SkiWithMe is in preview.</p></div>' : ''}
    <div class="card"><div class="cols2"><div><h4>Free</h4><ul class="ticks">${freeList().map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>With a pass</h4><ul class="ticks plus">${passList().map((x) => `<li>${x}</li>`).join('')}</ul></div></div></div>
    ${who}
    <div class="card"><h4>Plans</h4>${plans}${planNote}${trial}${store ? `<p class="note">${google ? t('Payment is charged to your Google Play account. Season and Crew Season passes renew every year at the price shown until you cancel. Cancel any time in Manage subscription (or Google Play → Payments & subscriptions → Subscriptions); the pass runs to the end of the year you paid for. Day and Week passes do not renew.') : t('Payment is charged to your Apple Account. Season and Crew Season passes renew every year at the price shown until you cancel. Cancel at least 24 hours before the renewal date in Manage subscription (or iPhone Settings → your name → Subscriptions). Day and Week passes do not renew.')}</p>
      ${google && !canBuy ? `<p class="note">${t('Passes cannot be bought in the Android app yet. A pass already on your account works here after you sign in.')}</p>` : ''}<button class="btn alt" data-act="store-restore">${t('Restore purchases')}</button><button class="btn alt" data-act="store-manage">${t('Manage subscription')}</button>`
    : `<p class="note">${canBuy ? 'Payments are handled by Paddle, our reseller. Prices in US dollars; tax is added where it applies.' : 'Payments open with the paid launch.'}</p>${canBuy ? `<p class="note">${t('Season and Crew Season passes renew every year at the price shown until you cancel. Cancel any time from the link in your Paddle receipt; the pass runs to the end of the year you paid for. Day and Week passes do not renew.')}</p>` : ''}`}</div>
    <p class="foot"><a href="/about" target="_blank" rel="noopener noreferrer">About</a> · <a href="/legal/terms" target="_blank" rel="noopener noreferrer">Terms</a> · <a href="/legal/privacy" target="_blank" rel="noopener noreferrer">Privacy</a> · <a href="/legal/refunds" target="_blank" rel="noopener noreferrer">Refunds</a></p>`];
}

// ---------- help improve the maps (opt-in) and reports
function sheetPrivacy() {
  return ['Privacy & map help', `
    <div class="card"><div class="rowf"><div class="grow"><h4 style="margin:0">Help improve the maps</h4><div class="sub">After each ski day, send which runs you skied and which spots off the mapped runs you crossed. Never your track, exact times or speed, and never who you are.</div></div><label class="switch"><input type="checkbox" id="f-contrib" ${prefs.get('contrib', null) ? 'checked' : ''} /><i></i></label></div>
      ${prefs.get('contrib', null) ? `<div class="rowf" style="margin-top:10px"><div class="grow"><b>Include lift waits</b><div class="sub">Also send how long you waited at each lift, with the hour of day (for example “6 minutes, 10 o’clock”). Used for the usual wait shown in directions.</div><div class="sub">Each wait is also sent as you board, so others see the line right now; those are deleted after one hour.</div></div><label class="switch"><input type="checkbox" id="f-contribw" ${prefs.get('contribW', null) ? 'checked' : ''} /><i></i></label></div>` : ''}
      ${S.learn?.contrib ? '' : '<button class="learn" data-act="learn" data-k="contrib">How it works<i>›</i></button>'}
      ${S.learn?.contrib ? '<p class="learn-text">Off unless you switch it on. The day after a ski day, the phone sends a summary of the parts that look like skiing: moving at ski speed on the mountain, not on a lift, not standing still, and not in or near lodges, other buildings or car parks. It lists the run numbers you skied and the 20 m squares off the mapped runs you skied through. There is no account, device number or time on it. Our server only adds up counts, and a square or run is used only once at least 5 different ski days reached it, so one person’s day cannot be picked out. We use the counts to find runs missing from the map and lines drawn in the wrong place. Switching it off stops it at once.</p><p class="learn-text">With “Include lift waits” on, it also lists how long you waited before each lift ride and the hour of day. A lift’s usual wait is shown only once at least 5 different ski days reported it.</p>' : ''}</div>
    <div class="card"><h4>Ski-day feedback</h4><p class="sub">After a saved ski day you can rate it from 1 to 5 and tag what it was like. It is optional and asked once per day. Only the mountain, the date, your rating and tags are sent. No name, account, location or time of day.</p></div>
    <div class="card"><h4>Report a map mistake</h4><p class="sub">A run missing or in the wrong place, a wrong rating, a run that does not exist. Drop a pin on the spot first (tap the map), then report it from the pin.</p><button class="btn alt" data-act="report-open">Report a mistake</button></div>
    <div class="card"><h4>Your data</h4><p class="sub">Your ski days, settings and favorites stay on this phone, except the ski totals you choose to show your group. Group locations pass through our server only while you share them and are not stored after the group ends. Read the full privacy policy for what is kept and for how long.</p>
      <p class="foot" style="text-align:left"><a href="/legal/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a> · <a href="/legal/terms" target="_blank" rel="noopener noreferrer">Terms</a> · <a href="/legal/credits" target="_blank" rel="noopener noreferrer">Map and data credits</a></p></div>
    <button class="btn alt" data-act="tab" data-tab="more">Back to More</button>`];
}

/** What reportExtras (src/reportmatch.js) works from: a random id made once per install (never tied to an account, gone
 *  when the app is removed), this phone's own position, and the map on screen. */
function extrasContext() {
  let dev = prefs.get('installId', null);
  if (!/^[0-9a-f]{32}$/.test(dev || '')) {
    dev = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
    prefs.set('installId', dev);
  }
  return { dev, me: S.me, simulated: S.testMode, build: S.resort.build, toLatLon: (x, y) => S.geo.toLatLon(x, y) };
}

const REPORT_KINDS = [['missing', 'A run or lift is missing'], ['not_real', 'This run does not exist'], ['wrong_rating', 'Wrong rating'], ['wrong_place', 'Drawn in the wrong place'], ['closed_for_good', 'Closed for good'], ['wrong_name', 'The name is wrong'], ['no_connection', 'Runs or lifts don’t connect here'], ['other', 'Something else']];
/** What a report is about (#112): the run at the spot, or a lift when the spot is on a lift line and nearer to it than
 *  to any run. The server groups reports by the run's OpenStreetMap id or name, or by "lift:<OSM id or name>", never by
 *  the run number, which changes between map builds. */
function reportTarget(p) {
  const on = trailAt(S.resort, p.x, p.y);
  const lift = nearestLift(S.resort, p.x, p.y, 25);
  // the lift wins when the pin is on its line (8 m), or nearer its line than a run's middle while outside every run
  if (lift && (!on || lift.d <= 8 || (on.edge > 0 && lift.d < on.d))) return { lift, ref: `lift:${lift.osm || lift.name}`, name: lift.name };
  if (on) return { on, ref: on.t.osm ? String(on.t.osm) : '', name: on.t.name || '' };
  return { ref: '', name: '' };
}
/** "It should be:" choices for a wrong rating, on this resort's own scale: green/blue/black/double black, or the
 *  European and Japanese piste colours. Sent as `should` (resort.json `d`, or the colour class `c`) with `scale`. */
function ratingChoices() {
  const sc = scheme(S.resort);
  return { scale: sc.id === 'us' ? 'us' : 'colour', list: sc.names.map((n, i) => ({ v: i, name: n, sym: sc.syms[i], css: sc.css[i] })) };
}
function sheetReport() {
  const p = S.pin || S.me;
  if (!p) return ['Report a map mistake', '<div class="card"><p class="sub">Tap the map where the mistake is to drop a pin, then choose “Report a map mistake” on the pin.</p></div>'];
  const tg = reportTarget(p);
  const kind = S.reportKind || 'wrong_place';
  const rc = ratingChoices();
  const should = kind === 'wrong_rating' ? `<label class="lbl">${t('It should be:')}</label><div class="seg wrap" id="report-should">${rc.list.map((r) => `<button data-act="report-should" data-v="${r.v}" class="${S.reportShould === r.v ? 'on' : ''}"><span class="${r.css}">${r.sym}</span> ${r.name}</button>`).join('')}</div>` : '';
  const where = tg.lift ? ` · ${t('On {0}', `<span translate="no">${esc(tg.name)}</span>`)}` : tg.on ? ` · ${t('On {0}', esc(tg.on.t.name || t('a connecting run')))}` : '';
  // the same problem already reported by others (#112): say so, so people need not send duplicates
  loadProblems();
  const dup = matchProblem(knownProblems(), { kind, ref: tg.ref, name: tg.name, x: p.x, y: p.y });
  const mine = dup && sentByMe(prefs.get('myReports', []), dup);
  const others = dup ? Math.max(0, dup.people - (mine ? 1 : 0)) : 0;
  const othersText = others === 1 ? t('1 other skier reported this') : t('{0} other skiers reported this', others);
  const dupCard = !dup ? '' : `<div class="report-dup">${mine ? `<b>${t('You reported this already')}</b>${others ? `<p class="sub">${othersText}</p>` : ''}<p class="sub">${t('Sending it again does not count twice.')}</p>`
    : `<b>${othersText}</b><p class="sub">${t('You can add yours: it counts as agreeing and helps get it fixed sooner.')}</p>`}</div>`;
  const buttons = dup ? `<button class="btn" data-act="report-send">${t('Add my report too')}</button><button class="btn alt" data-act="report-dup-ok">${t('Already reported, thanks')}</button>`
    : '<button class="btn" data-act="report-send">Send report</button>';
  return ['Report a map mistake', `<div class="card"><p class="sub">${S.pin ? t('At the pin') : t('Where you are')}${where}</p>
    <div class="seg wrap">${REPORT_KINDS.map(([k, n]) => `<button data-act="report-kind" data-v="${k}" class="${kind === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${should}
    ${dupCard}
    <label class="lbl">What is wrong? (optional)</label><textarea class="field" id="f-report" maxlength="500" rows="3" placeholder="For example: the run turns left here, at the trees">${esc(S.reportText || '')}</textarea>
    ${buttons}
    <p class="note">Reports are public notes on the map, so leave out your name and contact details. We check every report against the resort’s map and aerial photos before changing anything.</p></div>`];
}

// ---------- known map problems (#112, step 5): "N other skiers reported this", and quick replies on a pin
/** The mountain's open problems (GET /api/reports/<id>/problems: public counts and reasons, nothing about any phone),
 *  fetched at most every 5 minutes, or at once after this phone sent something. Re-renders the sheet when they arrive. */
function loadProblems(force) {
  const id = S.place?.id, cur = S.problems;
  if (!id || navigator.onLine === false) return;
  if (!force && cur?.id === id && (cur.loading || Date.now() - cur.at < 300000)) return;
  S.problems = { id, at: Date.now(), loading: true, list: cur?.id === id ? cur.list : [] };
  fetch(`/api/reports/${encodeURIComponent(id)}/problems`).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((j) => {
    if (S.problems?.id !== id) return;
    S.problems = { id, at: Date.now(), list: Array.isArray(j?.problems) ? j.problems : S.problems.list };
    if (S.sheet === 'report' || (S.sheet === 'place' && S.sheetArg?.type === 'pin')) {
      if ($('#f-report')) S.reportText = $('#f-report').value;
      renderSheet();
    }
  });
}
const knownProblems = () => (S.problems?.id === S.place?.id ? S.problems.list : []);
/** What this phone sent (kept on the phone only, last 60 days), so it does not count itself as "another skier". */
function rememberSent(key, item) {
  const list = prefs.get(key, []).filter((m) => Date.now() - (m.at || 0) < 60 * 86400e3);
  list.push({ ...item, at: Date.now() });
  prefs.set(key, list.slice(-40));
}
const kindLabel = (k) => (REPORT_KINDS.find(([v]) => v === k) || [k, k])[1];
/** On a dropped pin: the known problems a reply from here would answer, with "This spot is fine" and
 *  "It's been fixed, thanks". The replies lower the problem's confidence on the server (worker/confidence.js). */
function knownProblemCard(p) {
  if (!S.resort || !p) return '';
  loadProblems();
  const tg = reportTarget(p);
  const known = problemsAt(knownProblems(), { ref: tg.ref, name: tg.name, x: p.x, y: p.y });
  if (!known.length) return '';
  const replied = known.every((k) => sentByMe(prefs.get('myReplies', []), k));
  return `<div class="card known-prob"><h4>${t('Known map problem here')}</h4>
    ${known.map((k) => `<p class="sub">${esc(kindLabel(k.kind))}${k.name ? ` · <span translate="no">${esc(k.name)}</span>` : ''} · ${k.people === 1 ? t('1 skier reported it') : t('{0} skiers reported it', esc(k.people))}</p>`).join('')}
    ${replied ? `<p class="ok-text">${t('Thanks for letting us know.')}</p>`
    : `<p class="sub">${t('Does it look right to you now?')}</p><div class="cols2"><button class="btn alt sm" data-act="report-reply" data-v="fine">${t('This spot is fine')}</button><button class="btn alt sm" data-act="report-reply" data-v="fixed">${t('It’s been fixed, thanks')}</button></div>`}</div>`;
}

function sheetSafety() {
  return ['Before you ski', `<div class="card"><p>SkiWithMe is a guide, not a safety device. Maps, ratings, closures and directions can be wrong or out of date, and GPS can be off by tens of metres.</p>
    <ul class="ticks"><li>Resort signs, ropes, closures and ski patrol always come first.</li><li>Ski only terrain within your ability. A route can include runs harder than you chose when there is no other way.</li><li>${phoneRule()}</li><li>Your battery and signal can fail: know how to get down without the app.</li></ul>
    <p class="sub"><a href="/legal/terms" target="_blank" rel="noopener noreferrer">By continuing you agree to the Terms of Use.</a></p>
    <button class="btn" data-act="safety-ok">I understand</button></div>`];
}

// ---------- emergency (free for everyone, works offline: the numbers are bundled into the app)
const callBtn = (n, cls = '') => `<a class="btn sos-call ${cls}" href="${telHref(n.tel)}"><span>${t('Call')}</span> <b translate="no">${esc(n.phone)}</b></a>`;
function sheetSos() {
  const E = emergencyFor(S.place?.id), main = mainNumber(E.general), P = E.patrol;
  const general = E.general.filter((g) => !P || g.tel !== P.tel);
  const patrol = P ? `<div class="card sos-card"><h4>Ski patrol at this mountain</h4>
      <p class="sos-label" translate="no">${esc(P.label)}</p>${callBtn(P, 'red')}
      ${P.hours ? `<p class="sub">${t('Hours: {0}', esc(P.hours))}. ${t('Outside them, call {0}.', esc(main.phone))}</p>` : ''}
      ${(P.more || []).map((m) => `<p class="sos-label" translate="no">${esc(m.label)}</p>${callBtn(m, 'alt')}`).join('')}
      ${E.note ? `<p class="sub" translate="no">${esc(E.note)}</p>` : ''}
      <p data-info="patrol">${t('Source: {0}, checked {1}.', `<a href="${esc(P.source)}" target="_blank" rel="noopener noreferrer" translate="no">${esc(sourceHost(P.source))}</a>`, esc(fmtDay(P.checked + 'T12:00:00')))}</p><p class="note">${t('Numbers can change: check the trail map or signs at the resort.')}</p></div>`
    : `<div class="card sos-card"><h4>Ski patrol at this mountain</h4><p class="sub">No ski patrol number found for this mountain. Use the general emergency number, or tell any lift attendant or resort staff member.</p>${E.note ? `<p class="sub" translate="no">${esc(E.note)}</p>` : ''}</div>`;
  const gen = `<div class="card sos-card"><h4>General emergency number</h4>${general.map((g) => `<p class="sos-label">${esc(g.label)}</p>${callBtn(g, g === main ? 'red' : 'alt')}`).join('')}</div>`;
  let pos;
  if (S.me) {
    const c = fmtCoords(S.me.lat, S.me.lon), bits = [];
    const on = S.me.inBounds && trailAt(S.resort, S.me.x, S.me.y, { acc: S.me.acc });
    const run = on ? null : S.me.inBounds && nearestRun(S.resort, S.me.x, S.me.y);
    const lift = S.me.inBounds && nearestLift(S.resort, S.me.x, S.me.y);
    if (on) bits.push(t('On {0}', `<b translate="no">${esc(on.t.name || t('a connecting run'))}</b>`));
    else if (run) bits.push(t('Near {0}', `<b translate="no">${esc(run.name)}</b>`));
    if (lift) bits.push(t('Near lift {0}', `<b translate="no">${esc(lift.name)}</b>`));
    const elev = S.me.inBounds ? S.geo.elev(S.me.x, S.me.y) : S.me.alt;
    if (elev != null && Number.isFinite(elev)) bits.push(t('Elevation {0}', fmtVert(elev)));
    if (S.me.acc) bits.push(t('Accuracy about {0}', fmtDist(S.me.acc)));
    const old = Date.now() - S.me.t > 120000;
    pos = `<p class="sos-coords" translate="no">${c.human}</p><p class="sub">${bits.join(' · ')}</p>
      ${old ? `<p class="sub">${t('Last GPS fix at {0}', fmtClock(S.me.t))}</p>` : ''}
      <p class="sub">Read this out to the dispatcher.</p>
      <button class="btn alt sm" data-act="sos-copy">Copy position</button>`;
  } else {
    pos = `<p class="sub">Location not known yet. Turn on GPS, or describe the run, lift or sign nearest to you.</p><button class="btn alt sm" data-act="sos-locate">Find my position</button>`;
  }
  return ['Emergency', `<div class="card sos-intro"><p><b>${t('If someone is hurt, call for help. If you are unsure who to call, call {0}.', `<span translate="no">${esc(main.phone)}</span>`)}</b></p>
      <p class="sub">SkiWithMe does not contact anyone for you. Pressing Call opens your phone’s dialler. Stay with the injured person if it is safe, and mark the spot above them with crossed skis.</p></div>
    ${patrol}${gen}
    <div class="card sos-card"><h4>Your position</h4>${pos}</div>
    <p class="note">You can also tell any lift attendant or resort staff member: they can reach ski patrol by radio.</p>`];
}

/** One summary per ski day, sent the day after, only for days skied after switching map help on. */
async function flushContrib() {
  const since = prefs.get('contrib', null);
  if (!since || !S.resort || !navigator.onLine) return;
  const today = new Date().toLocaleDateString('en-CA');
  const done = new Set(prefs.get('contribDone', []));
  let all;
  try { all = await sessions.list(); } catch { return; }
  const byDay = new Map();
  for (const s of all) {
    if (s.active || s.imported || resortOf(s) !== S.place.id || s.start < since || !s.points?.length) continue;   // imported days are never sent
    const day = new Date(s.start).toLocaleDateString('en-CA');
    if (day >= today || done.has(`${S.place.id}:${day}`)) continue;
    (byDay.get(day) || byDay.set(day, []).get(day)).push(dayHere(s, hereMap()));
  }
  for (const [day, list] of byDay) {
    const runs = new Set(), cells = new Set(), onCells = new Set();
    const deps = { trailOf: (x, y, prev) => trailAt(S.resort, x, y, { prev }), inBounds: (x, y) => S.geo.inBounds(x, y), near: blockedPlaces(S.resort) };
    for (const s of list) daySummary(s.points, deps, runs, cells, onCells);
    // lift waits: only with "Include lift waits" on, and only from days skied after it was switched on
    const wsince = prefs.get('contribW', null);
    const waits = wsince ? waitRows(list.filter((s) => s.start >= wsince).flatMap((s) => liftWaits(s.points, S.resort.lifts, S.resort.buildings)), S.place.tz) : [];
    const key = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
    // on: how many 20 m squares on the shown runs were skied (a count only, never which squares), so the server can
    // tell what share of the skiing was on the drawn runs (#112)
    const body = contribBody(S.place.id, key, day, runs, cells, onCells, S.resort.build);
    if (waits.length) body.waits = waits;
    const r = await fetch('/api/contrib', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    if (!r || (!r.ok && r.status !== 400)) return;            // offline or busy: try again next time
    done.add(`${S.place.id}:${day}`);
    prefs.set('contribDone', [...done].slice(-400));
  }
}

const UPHILL_TEXT = { low: 'Only an easy skate or a step or two up; otherwise directions take the downhill way round.', normal: 'Allows short climbs when they save time.', high: 'Accepts a real sidestep or short boot-pack to avoid a lap.' };
function sheetRoutePrefs() {
  return ['Route preferences', `
    <div class="card"><h3>Hardest trail</h3><div class="seg">${DIFF_NAMES.map((x, i) => `<button data-act="max-diff" data-v="${i}" class="${S.maxDiff === i ? 'on' : ''}"><span class="${runCss(S.resort, { d: i })}">${runSym(S.resort, { d: i })}</span> ${levelName(S.resort, i)}</button>`).join('')}</div>
      <p class="note" style="font-size:14.5px">Prefer routes within this level. Harder terrain may be unavoidable; warnings appear.</p></div>
    <div class="card"><h3>Uphill tolerance</h3><div class="seg">${Object.entries(TOLERANCE).filter(([k]) => k !== 'none').map(([k, t]) => `<button data-act="uphill" data-v="${k}" class="${S.uphill === k ? 'on' : ''}">${t.label}</button>`).join('')}</div>
      <p class="note" style="font-size:14.5px">${UPHILL_TEXT[S.uphill]}</p></div>
    <div class="card"><div class="rowf"><div class="grow"><h4 style="margin:0">Runs not on the resort map</h4><div class="sub">Use them in directions. They can be ungroomed and unpatrolled.</div></div><label class="switch"><input type="checkbox" id="f-unofficial" ${S.unofficial ? 'checked' : ''} /><i></i></label></div></div>
    <div class="card"><div class="rowf" style="gap:14px">${ICON.mic}<div class="grow"><h4 style="margin:0">Spoken directions${voiceBadge()}</h4></div><label class="switch"><input type="checkbox" id="f-voice" ${voiceOn() ? 'checked' : ''} /><i></i></label></div></div>
    <div class="card"><div class="rowf" style="gap:14px">${ICON.ban}<div class="grow"><h4 style="margin:0">Closures</h4><div class="sub">Manage marked closures.</div></div><button class="btn sm" data-act="open-closures">Edit</button></div></div>
    <button class="btn alt" data-act="tab" data-tab="more">Back to More</button>`];
}

function sheetAdvanced() {
  const L = (k, text) => `<button class="learn ${S.learn?.[k] ? 'open' : ''}" data-act="learn" data-k="${k}">Learn more<i>›</i></button>${S.learn?.[k] ? `<p class="learn-text">${text}</p>` : ''}`;
  const light = document.documentElement.dataset.theme === 'light';
  return ['Appearance & advanced', `
    <div class="card"><h3>Appearance</h3><div class="seg"><button data-act="theme" data-v="dark" class="${light ? '' : 'on'}">Dark</button><button data-act="theme" data-v="light" class="${light ? 'on' : ''}">Light</button></div></div>
    <div class="card"><h3>Units</h3><div class="seg"><button data-act="units" data-v="imperial" class="${imp() ? 'on' : ''}">mph · ft</button><button data-act="units" data-v="metric" class="${imp() ? '' : 'on'}">km/h · m</button></div></div>
    <div class="card"><h3>${t('Phone sensors')}</h3>
      <div class="rowf"><div class="grow"><h4>${t('Compass')}</h4><div class="sub">${t('While you stand, your figure on the map faces the way you face. Only while the map is open.')}</div></div><label class="switch"><input type="checkbox" id="f-compass" ${compassOn() ? 'checked' : ''} /><i></i></label></div>
      ${sensors.native ? `<div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>${t('Motion sensors')}</h4><div class="sub">${t('The barometer and the phone’s motion activity give steadier vertical, quicker lift and run detection, and leave walking and driving out of your stats. They stay on this phone.')}</div></div><label class="switch"><input type="checkbox" id="f-motion" ${motionOn() ? 'checked' : ''} /><i></i></label></div>` : ''}
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>${t('Save battery when it is low')}</h4><div class="sub">${sensors.native ? t('When the battery is low or Low Power Mode is on, the map is drawn lighter and the app asks for fewer position updates.') : t('When the battery is low, the map is drawn lighter. Only some browsers tell the app the battery level.')}</div></div><label class="switch"><input type="checkbox" id="f-saver" ${saverPref() ? 'checked' : ''} /><i></i></label></div>
      ${S.battery.known ? `<div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>${t('Warn my group when my battery is low')}</h4><div class="sub">${t('Your group sees “battery low” on your card when your battery is at 20% or less. Only that flag is shared, never the level.')}</div></div><label class="switch"><input type="checkbox" id="f-batwarn" ${batWarnOn() ? 'checked' : ''} /><i></i></label></div>` : ''}
      <p class="note">${t('All on from the start, to make your tracking more accurate. The readings stay on this phone, and your group sees only “battery low”. Turn off any you do not want.')}</p></div>
    ${lockCard ? `<div class="card"><h3>${t('Lock screen')}</h3>
      <div class="rowf"><div class="grow"><h4>${t('Your day on the lock screen')}</h4><div class="sub">${t('While you track: your run or lift, your runs and vertical, and an SOS button. An iPhone needs iOS 16.2 or newer.')}</div></div><label class="switch"><input type="checkbox" id="f-lockcard" ${lockCardOn() ? 'checked' : ''} /><i></i></label></div>
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>${t('Friends on the lock screen')}</h4><div class="sub">${t('Names and distances of your group. Anyone who sees your phone can read them. Children in a family group are never shown.')}</div></div><label class="switch"><input type="checkbox" id="f-lockfriends" ${lockFriendsOn() ? 'checked' : ''} /><i></i></label></div></div>` : ''}
    <div class="card"><h3>Advanced</h3>
      <div class="rowf"><div class="grow"><h4>Show frame rate</h4><div class="sub">Show frames per second while you move the map.</div></div><label class="switch"><input type="checkbox" id="f-fps" ${S.showFps ? 'checked' : ''} /><i></i></label></div>
      ${L('fps', 'A small readout on the map: frames per second while you move it, and the automatic quality step (Q0 best to Q3 lightest). The app lowers quality by itself when the phone can’t keep up. “Slowed by phone” means the phone is holding the app back (usually heat), which lower quality cannot fix.')}
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>120 fps motion</h4><div class="sub">Use up to 120 fps (if supported) for smoother motion.</div></div><label class="switch"><input type="checkbox" id="f-fps120" ${S.fps120 ? 'checked' : ''} /><i></i></label></div>
      ${L('fps120', 'Off: the map moves at up to 60 frames a second, which keeps the phone cooler and the battery going. On: up to 120 on screens that support it.')}
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>Smooth edges</h4><div class="sub">Softens jagged edges on the 3D map. Applies the next time you open a mountain.</div></div><label class="switch"><input type="checkbox" id="f-smooth" ${smoothEdges() ? 'checked' : ''} /><i></i></label></div>
      ${L('smooth', 'Off by default on very sharp screens, where jagged edges are hard to see and smoothing them costs the most speed. Turn it off if the map feels slow; turn it on if edges look jagged.')}
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>Real landscape</h4><div class="sub">Rock, snow, forest and ice as they look in winter. Turn it off if the map feels slow. Applies the next time you open a mountain.</div></div><label class="switch"><input type="checkbox" id="f-landscape" ${S.landscape ? 'checked' : ''} /><i></i></label></div></div>
    ${TEST_TOOLS ? `<div class="card"><div class="rowf"><div class="grow"><h4>Simulated location</h4>${S.testMode ? `<span class="pill sim" style="margin:2px 0 6px">${ICON.sim}Simulated location</span>` : ''}<div class="sub">${S.testMode ? 'Tap the map to place your simulated position.' : 'Try sharing and rerouting away from the mountain.'}</div></div><label class="switch"><input type="checkbox" id="f-test" ${S.testMode ? 'checked' : ''} /><i></i></label></div>
      ${L('sim', 'Tap the map, then “Put me here”. Sharing, directions and tracking then use that spot instead of GPS. Turn this off to go back to real GPS.')}
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>Simulate free tier</h4><div class="sub">See the app as someone without a pass.</div></div><label class="switch"><input type="checkbox" id="f-simfree" ${S.simFree ? 'checked' : ''} /><i></i></label></div>
      ${L('simfree', 'This phone acts as if it had no pass: paid buttons show the Pass badge and open the pass pop-up. Nothing is bought or changed on your account. Turn it off to go back.')}</div>` : ''}
    <button class="btn alt" data-act="tab" data-tab="more">Back to More</button>`];
}

function closedNames() {
  const n = new Set();
  for (const id of S.closures) { const o = id[0] === 't' ? S.resort.trails[+id.slice(1)] : S.resort.lifts[+id.slice(1)]; if (o?.name) n.add(o.name); }
  return [...n];
}

function sheetClosures() {
  const q = (S.closureQ || '').toLowerCase();
  const names = new Map();
  for (const t of S.resort.trails) if (t.name && !t.hide) { const e = names.get(t.name) || { d: t.d, c: t.c, ids: [] }; e.ids.push('t' + t.id); names.set(t.name, e); }
  const row = (name, ids, badge) => {
    const on = ids.every((i) => S.closures.has(i));
    return `<div class="list-item"><div class="grow t" style="font-weight:600">${badge} ${esc(name)}</div><span class="sub">${on ? 'Closed' : 'Open'}</span><label class="switch"><input type="checkbox" data-closure="${esc(ids.join(','))}" ${on ? 'checked' : ''} /><i></i></label></div>`;
  };
  const lifts = S.resort.lifts.filter((l) => !l.hide && l.name.toLowerCase().includes(q)).map((l) => row(l.name, ['l' + l.id], `<span style="color:${COLORS.lift}">↑</span>`)).join('');
  const trails = [...names.entries()].filter(([n]) => n.toLowerCase().includes(q)).sort((a, b) => a[0].localeCompare(b[0])).map(([n, e]) => row(n, e.ids, `<span class="${runCss(S.resort, e)}">${runSym(S.resort, e)}</span>`)).join('');
  return ['Confirmed closures', `<input class="field" id="f-closure-q" placeholder="Search lifts and trails" value="${esc(S.closureQ || '')}" autocomplete="off" />
    <p class="note">Switch on anything you have confirmed is closed (lift board, patrol, rope). ${S.group ? 'Shared with your group.' : ''}</p>
    <div class="card" id="closure-list"><h3>Lifts</h3>${lifts || '<p class="sub">None</p>'}<h3 style="margin-top:14px">Trails</h3>${trails || '<p class="sub">None</p>'}</div>
    <button class="btn alt" data-act="clear-closures">Reopen everything</button><button class="btn alt" data-act="tab" data-tab="more">Done</button>`];
}

/** One line for the More tab: the open counts, or why there are none. */
function liveSummary() {
  const st = S.live;
  if (!st) return t('Loading…');
  if (st.assumed) return t('No live status for this mountain');
  const c = liveCounts(st);
  return [c.lifts.all && t('{0} of {1} lifts open', c.lifts.open, c.lifts.all), c.trails.all && t('{0} of {1} runs open', c.trails.open, c.trails.all)].filter(Boolean).join(' · ') || t('Status not clear');
}

/** What to know before relying on the status: always in view. */
const liveCaution = (st) => esc(t(st.source === 'liftradar' ? 'From LiftRadar (CC BY 4.0), which collects the resort’s own reports, matched to the map by name. It is read a few times a day, so it can be hours behind. Signs at the lifts and ski patrol always win.' : 'Signs at the lifts and ski patrol always win.'));
/** Where the status comes from, with the credits a source asks for (LiftRadar is CC BY 4.0: it and the site it read). */
function liveSource(st) {
  if (st.source !== 'liftradar') return esc(t('From the resort’s own status feed (mtnpowder.com), matched to the map by name. Signs at the lifts and ski patrol always win.'));
  const credit = st.credit?.length ? st.credit : [{ name: 'LiftRadar', url: 'https://liftradar.eu/' }];
  const links = credit.map((c) => `<a href="${esc(c.url)}" target="_blank" rel="noopener" translate="no">${esc(c.name)}</a>`).join(', ');
  return `${esc(t('Credits'))}: ${links}`;
}

function sheetLiveStatus() {
  const st = S.live, title = 'Lift & run status';
  const back = '<button class="btn alt" data-act="tab" data-tab="more">Back to More</button>';
  if (!st) return [title, `<p class="sub">${esc(t('Loading…'))}</p>${back}`];
  if (st.assumed) {
    const why = st.failed ? 'The live status could not be loaded. Nothing is marked open or closed by the resort.'
      : 'This mountain does not publish a status feed the app can read, so nothing is marked open or closed by the resort. Check the resort’s own lift board.';
    return [title, `<div class="card"><h3>No live status for this mountain</h3><p class="sub">${why}</p></div>${back}`];
  }
  const local = liveLocalTime(st, S.place?.tz);
  const when = Date.now() - Date.parse(st.updatedAt) > 12 * 3600e3 ? local.replace('T', ' ') : local.slice(11, 16);
  const list = (items, kind) => {
    const rank = (x) => STATES.indexOf(x.state);
    return [...items].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)).map((x) => `<div class="list-item"><div class="grow"><div class="t" style="font-weight:600" translate="no">${esc(x.name)}</div>${x.area ? `<div class="sub" translate="no">${esc(x.area)}</div>` : ''}</div><span class="sub"><b>${esc(t(STATE_LABEL[x.state]))}</b>${kind === 'trail' && x.groomed ? ` · ${esc(t('Groomed'))}` : ''}</span></div>`).join('') || '<p class="sub">None</p>';
  };
  return [title, `<p class="sub">${esc(liveSummary())}</p><p class="note">${esc(t(st.readOnly ? 'Read by LiftRadar at {0}, local time at the mountain. The resort’s report gives no time.' : 'Updated {0}, local time at the mountain', when))}</p>
    <div class="card"><div class="rowf"><div class="grow"><h4>Show the resort’s closures on the map</h4></div><label class="switch"><input type="checkbox" id="f-live-map" ${liveOnMap() ? 'checked' : ''} /><i></i></label></div>
      <div class="divide"></div>
      <div class="rowf"><div class="grow"><h4>Plan directions around the resort’s closures</h4><div class="sub">Off by default: a lift or run the resort reports closed is drawn grey, but directions still use it unless you switch this on. Your own closures always count.</div></div><label class="switch"><input type="checkbox" id="f-live-route" ${liveInRoutes() ? 'checked' : ''} /><i></i></label></div></div>
    <div class="card"><h3>Lifts</h3>${list(st.lifts, 'lift')}<h3 style="margin-top:14px">Runs</h3>${list(st.trails, 'trail')}</div>
    <p class="note">${liveCaution(st)}</p><p data-info="live">${liveSource(st)}</p>${back}`];
}

function sheetLegend() {
  const sc = scheme(S.resort);
  const line = (c, label, dash, sym) => `<div class="legend-row"><div class="sw"><div class="ln" style="background:${dash ? `repeating-linear-gradient(90deg, ${c} 0 10px, #10202f 10px 16px)` : c}"></div></div>${sym != null ? `<span class="sym">${sym}</span>` : ''}<span>${label}</span></div>`;
  const ic = (c, ch, label) => `<div class="legend-row"><div class="sw"><div class="ic" style="background:${c}">${ch}</div></div><span>${label}</span></div>`;
  return ['Map legend', `<div class="card"><h3>Trail difficulty</h3>
      ${classesUsed(S.resort).map((c) => line(sc.colors[c], sc.legend[c], false, `<b class="${sc.css[c]}">${sc.syms[c]}</b>`)).join('')}
      ${line(sc.colors[1], 'Glades and tree runs (long dashes)', true)}${S.resort.areas?.length ? `<div class="legend-row"><div class="sw"><div class="ln" style="height:2px;background:repeating-linear-gradient(90deg, ${sc.colors[1]} 0 3px, transparent 3px 8px)"></div></div><span>${t('Edge of a wide slope (thin dotted outline, same colour as its run)')}</span></div>` : ''}${S.resort.trails.some((x) => x.unof) ? `<div class="legend-row"><div class="sw"><div class="ln" style="background:${sc.colors[1]};opacity:.45"></div></div><span>${t('Faded: a run not on the resort’s trail map (rating unconfirmed)')}</span></div>` : ''}${line(COLORS.closed, 'Marked closed (grey dashed)', true)}${S.liveShut?.size && liveOnMap() ? line(COLORS.closed, 'Reported closed by the resort (grey dashed)', true) : ''}</div>
    ${zonesCard()}
    <div class="card"><h3>Lifts &amp; routes</h3>${line(COLORS.lift, `Lift (one ${sc.liftWord} line per lift)`)}${line(COLORS.route, 'Your directions')}${line(COLORS.walk, 'Directions on foot (off the trails or along a walkway)')}${line(COLORS.track, 'Replay (grey = lift ride)')}<div class="legend-row"><div class="sw"><span class="crumb"></span></div><span>My tracks</span></div></div>
    <div class="card"><h3>Places &amp; people</h3>${ic('#14365f', 'L', 'Lodge / hotel')}${ic(COLORS.lift, '↑', 'Lift base')}${ic('#c7641a', 'F', 'Food &amp; drink')}${ic('#59636e', '•', 'Services')}${ic('#5d6875', '▲', 'Summit')}
      ${ic(PALETTE[5], 'A', 'Friend (grey = location out of date)')}${ic('#d92d20', '', 'Dropped pin')}${ic('#c96f00', '⚑', 'Group meeting point')}</div>
    <p class="foot">Follow mountain signs and ropes.</p>`];
}

// ---------- search for places, runs and lifts on this mountain
const POI_KIND = { lodge: 'Lodge', lift: 'Lift base', lifttop: 'Lift top', food: 'Food & drink', peak: 'Summit', service: 'Service', parking: 'Parking', shelter: 'Shelter' };
function searchIndex() {
  if (S.searchIdx?.id === S.place.id) return S.searchIdx.items;
  Object.assign(S.sf, { kind: 'all', cls: [], glade: false, groom: false, lit: false, lg: '' });   // another mountain: its own filters
  const items = [];
  for (const p of S.resort.pois) if (p.name) items.push({ k: 'poi', v: p.id, name: p.name, sub: POI_KIND[p.kind] || 'Place', badge: '<span class="sbadge poi">⌂</span>', pk: p.kind, pos: [[p.x, p.y]] });
  const runs = new Map();
  // a stretch two runs share is found under both names
  for (const t of S.resort.trails) if (t.name && !t.hide) for (const n of [t.name, ...(t.also || [])]) {
    const e = runs.get(n) || { ids: [], d: t.d, c: t.c, u: t.u, bb: t.bb, pos: [] };
    e.ids.push(t.id); e.glade ||= !!t.glade; e.groom ||= isGroomed(t.groom); e.lit ||= !!t.lit;
    const m = (t.pts.length >> 2) * 2; e.pos.push([t.pts[0], t.pts[1]], [t.pts[m], t.pts[m + 1]], [t.pts.at(-2), t.pts.at(-1)]);
    runs.set(n, e);
  }
  for (const [name, e] of runs) items.push({ k: 'trail', v: e.ids.join(','), name, sub: 'Run · ' + levelName(S.resort, e.d), badge: `<span class="sbadge ${runCss(S.resort, e)}">${runSym(S.resort, e)}</span>`, cls: cls(S.resort, e), glade: e.glade, groom: e.groom, lit: e.lit, pos: e.pos });
  for (const l of S.resort.lifts) if (l.name && !l.hide) items.push({ k: 'lift', v: l.id, name: l.name, sub: 'Lift', badge: `<span class="sbadge" style="color:${COLORS.lift}">↑</span>`, lg: liftGroup(l.kind), pos: [[l.pts[0], l.pts[1]]] });
  (S.resort.parks || []).forEach((p, n) => { if (p.name && p.pts?.length > 1) items.push({ k: 'park', v: n, name: p.name, sub: 'Terrain park', badge: '<span class="sbadge park">▲</span>', pos: [[p.pts[0], p.pts[1]]] }); });
  items.sort((a, b) => a.name.localeCompare(b.name));
  S.searchIdx = { id: S.place.id, items };
  return items;
}
/** Under a mountain's search: a "Filters" button that opens the choices and closes them again, so the list gets the
 *  room back; closed, the row says what is chosen. Only kinds of thing this mountain has are offered. */
function searchChips() {
  const all = searchIndex(), f = S.sf, R = S.resort, sc = scheme(R);
  const has = (fn) => all.some(fn);
  const chip = (act, v, label, on, extra = '') => `<button class="fchip${on ? ' on' : ''} ${extra}" data-act="${act}" data-v="${esc(v)}">${label}</button>`;
  const KIND = { all: 'All', trail: 'Runs', lift: 'Lifts', food: 'Food', lodge: 'Lodges', parking: 'Parking', shelter: 'Shelters', service: 'Services', park: 'Terrain parks' };
  const LG = { chair: 'Chairs', cabin: 'Gondolas & trams', surface: 'Surface lifts' }, FLAG = { glade: 'Glades', groom: 'Groomed', lit: 'Night skiing' };
  const n = (f.kind !== 'all' ? 1 : 0) + f.cls.length + (f.glade ? 1 : 0) + (f.groom ? 1 : 0) + (f.lit ? 1 : 0) + (f.lg ? 1 : 0);
  const chosen = f.kind === 'all' ? [] : [t(KIND[f.kind]), ...f.cls.slice().sort().map((c) => t(sc.names[c])), ...Object.keys(FLAG).filter((k) => f[k]).map((k) => t(FLAG[k])), ...(f.lg ? [t(LG[f.lg])] : [])];
  const bar = `<div class="sf-bar"><button class="fchip filt${S.sfOpen || n ? ' on' : ''}" data-act="sf-open" aria-expanded="${!!S.sfOpen}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg><span>${t('Filters')}</span>${n ? `<b class="fn">${n}</b>` : ''}<i class="chev">${S.sfOpen ? '▴' : '▾'}</i></button><span class="sf-sum">${chosen.map(esc).join(' · ')}</span>${n ? `<button class="sf-clear" data-act="sf-clear">${t('Clear')}</button>` : ''}</div>`;
  if (!S.sfOpen) return bar;
  const kind = (v) => chip('sf-kind', v, t(KIND[v]), f.kind === v);
  const kinds = kind('all') + (has((i) => i.k === 'trail') ? kind('trail') : '') + (has((i) => i.k === 'lift') ? kind('lift') : '')
    + PLACE_CHIPS.filter((k) => has((i) => i.pk === k)).map(kind).join('') + (has((i) => i.k === 'park') ? kind('park') : '');
  let more = '';
  if (f.kind === 'trail') {
    const used = [...new Set(all.filter((i) => i.k === 'trail').map((i) => i.cls))].sort();
    const flags = Object.keys(FLAG).filter((k) => has((i) => i[k])).map((k) => chip('sf-flag', k, (k === 'lit' ? '☾ ' : '') + t(FLAG[k]), f[k])).join('');
    more = `<div class="frow"><span class="flab">${t('Rating')}</span><div class="fchips">${used.map((c) => chip('sf-cls', c, `<b class="${sc.css[c]}">${sc.syms[c]}</b>${t(sc.names[c])}`, f.cls.includes(c), 'sym')).join('')}</div></div>`
      + (flags ? `<div class="frow"><span class="flab">${t('Kind of run')}</span><div class="fchips">${flags}</div></div>` : '');
  } else if (f.kind === 'lift') {
    const groups = Object.keys(LG).filter((g) => has((i) => i.lg === g));
    if (groups.length > 1) more = `<div class="frow"><span class="flab">${t('Kind of lift')}</span><div class="fchips">${groups.map((g) => chip('sf-lg', g, t(LG[g]), f.lg === g)).join('')}</div></div>`;
  }
  return `${bar}<div class="fpanel"><div class="frow"><span class="flab">${t('Show')}</span><div class="fchips">${kinds}</div></div>${more}<button class="btn sm alt fdone" data-act="sf-open">${t('Done')}</button></div>`;
}
function searchResults() {
  const q = (S.searchQ || '').trim().toLowerCase();
  const all = searchIndex(), f = S.sf;
  const hit = all.filter((i) => itemMatches(i, f) && (!q || i.name.toLowerCase().includes(q)));
  const filtered = f.kind !== 'all';
  if (!hit.length) return `<p class="sub" style="margin:14px 4px">${filtered ? t('Nothing on this mountain matches these filters.') : t('Nothing on this mountain matches that name.')}</p>`;
  // nearest first when we know where the skier is on this mountain, otherwise A to Z
  const me = S.me && S.me.inBounds && Date.now() - S.me.t < 60000 ? S.me : null;
  const rows = orderItems(hit, q, me);
  const head = filtered ? `<p class="found">${rows.length === 1 ? t('1 found') : t('{0} found', rows.length)}${me ? ' · ' + t('nearest first') : ''}</p>` : '';
  return head + rows.slice(0, 80).map(({ it: i, d }) => { const m = i.k !== 'trail' && placeTr(i.name); return `<button class="srow" data-act="search-go" data-k="${esc(i.k)}" data-v="${esc(i.v)}" data-name="${esc(i.name)}">${/* safe: made in searchIndex from our own signs */ i.badge}<span class="grow"><b translate="no">${esc(i.name)}</b>${m ? `<small class="means" translate="no">(${esc(m)})</small>` : ''}<small>${esc(i.sub)}${me && Number.isFinite(d) ? ` · ${fmtDist(d)}` : ''}</small></span><i>›</i></button>`; }).join('');
}
function sheetSearch() {
  return [`Search ${S.place.name}`, `<label class="search"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/></svg><input id="f-search" type="search" placeholder="Lodges, runs, lifts, food…" value="${esc(S.searchQ || '')}" autocomplete="off" autocorrect="off" spellcheck="false" /></label>
    <div id="search-chips">${searchChips()}</div>
    <div id="search-list">${searchResults()}</div>`];
}
/** A chip of the mountain's search was tapped: redraw the chips and the list, never the field (it keeps the keyboard). */
function searchFilter(act, v) {
  const f = S.sf;
  if (act === 'sf-kind') Object.assign(f, { kind: v, cls: [], glade: false, groom: false, lit: false, lg: '' });
  else if (act === 'sf-cls') { const c = +v; f.cls = f.cls.includes(c) ? f.cls.filter((x) => x !== c) : [...f.cls, c]; }
  else if (act === 'sf-flag') f[v] = !f[v];
  else if (act === 'sf-lg') f.lg = f.lg === v ? '' : v;
  else if (act === 'sf-open') S.sfOpen = !S.sfOpen;
  else if (act === 'sf-clear') Object.assign(f, { kind: 'all', cls: [], glade: false, groom: false, lit: false, lg: '' });
  $('#search-chips').innerHTML = searchChips();
  $('#search-list').innerHTML = searchResults();
  if (act !== 'sf-open') $('#sheet-body')?.scrollTo?.(0, 0);
}
/** Show a search result: frame it on the map and offer directions to it. */
function searchGo(k, v, found) {
  if (k === 'poi') {
    const p = S.resort.pois[+v];
    S.map.focus(p.x, p.y, 650);
    openSheet('place', { type: 'poi', id: p.id });
    return;
  }
  let pts = [], x, y, name, ids;
  if (k === 'trail') {
    const ts = v.split(',').map((i) => S.resort.trails[+i]);
    for (const t of ts) pts.push(...t.pts);
    // directions go to the top of the run, where you would start skiing it
    const top = ts.reduce((a, b) => (b.top > a.top ? b : a));
    [x, y] = [top.pts[0], top.pts[1]]; name = found || top.name; ids = [top, ...ts.filter((r) => r !== top)].map((r) => r.id);
  } else if (k === 'park') {
    const p = S.resort.parks[+v];
    pts = p.pts; [x, y] = [p.pts[0], p.pts[1]]; name = p.name;
  } else {
    const l = S.resort.lifts[+v];
    pts = l.pts; [x, y] = [l.pts[0], l.pts[1]]; name = l.name;   // a lift starts at its bottom station
  }
  S.map.fit(pts);
  S.pin = { x, y, name, kind: k, ...(ids && { ids }) };
  S.map.setPin(S.pin);
  openSheet('place', { type: 'pin' });
}

function sheetPlace(ev) {
  if (ev.type === 'poi') {
    const p = S.resort.pois[ev.id];
    const kind = { lodge: 'Lodge', lift: 'Lift base', lifttop: 'Lift top', food: 'Food & drink', peak: 'Summit', service: 'Service', parking: 'Parking', shelter: 'Shelter' }[p.kind];
    const means = placeTr(p.name);
    const L = p.kind === 'lift' || p.kind === 'lifttop' ? S.resort.lifts.find((l) => !l.hide && `${l.name} (${p.kind === 'lift' ? 'base' : 'top'})` === p.name) : null;
    const live = L ? liveNote(liveFor('lift', L.id)) : '';
    return [p.name, `${means ? `<p class="means" translate="no">(${esc(means)})</p>` : ''}<p class="sub">${kind} · Elevation ${fmtVert(S.geo.elev(p.x, p.y))}</p>${live ? `<p class="sub"><b>${esc(live)}</b></p>` : ''}<button class="btn go" data-act="nav-poi" data-id="${esc(p.id)}">Directions</button>`, true];
  }
  if (ev.type === 'friend') {
    const f = friends().find((m) => m.id === ev.id);
    if (!f) return [t('Friend'), '<p class="sub">No longer in the group.</p>', true];
    return [f.name, `<div class="rowf"><div class="dot" style="width:48px;height:48px;border-radius:50%;background:${hexColor(f.color)}22;display:grid;place-items:center">${riderPic(f.avatar, f.color)}</div><div class="grow"><div class="sub ${f.stale ? 'warn-ink' : ''}">${!f.sharing ? 'Sharing paused' : f.stale ? 'Location is stale' : 'Live'} · last updated ${fmtAge(f.age)}</div><div class="sub">${/* safe: describeSpot escapes the names in it */ describeSpot(f.x, f.y, f.acc)}</div></div></div><button class="btn go" data-act="nav-friend" data-id="${esc(f.id)}">Directions to ${esc(f.name)}</button>${memberSafety(f)}`, true];
  }
  if (ev.type === 'meet') {
    const m = S.map.meet, canMeet = S.group && !S.group.state?.kid && !S.group.state?.waiting;
    return [m?.name || t('Meeting point'), `<p class="sub">Shared meeting point${S.group?.state?.meet ? ` set by ${esc(S.group.state.meet.by)}` : ''}</p><button class="btn go" data-act="nav-meet">Directions</button>${canMeet ? '<button class="btn alt" data-act="clear-meet">Clear meeting point</button>' : ''}`, true];
  }
  const p = S.pin;
  const found = pinPieces(S.resort, p), rated = runRating(S.resort, found), run = found[0] || (p.kind ? null : trailAt(S.resort, p.x, p.y)?.t);
  const where = p.kind === 'trail' ? [...rated.signs, 'Top of the run', `Elevation ${fmtVert(S.geo.elev(p.x, p.y))}`, ...rated.notes].join(' · ') : p.kind === 'lift' ? `Bottom of the lift · Elevation ${fmtVert(S.geo.elev(p.x, p.y))}` : describeSpot(p.x, p.y);
  const pm = p.name && placeTr(p.name);
  const canMeet = S.group && !S.group.state?.kid && !S.group.state?.waiting;
  return [p.name || t('Dropped pin'), `${pm ? `<p class="means" translate="no">(${esc(pm)})</p>` : ''}<p class="sub">${/* safe: our own words, signs and escaped notes */ where}</p><button class="btn go" data-act="nav-pin">Directions</button>
    ${run ? /* safe: escaped in src/runcard.js */ runCard({ resort: S.resort, geo: S.geo, place: S.place, run, ...(found.length && { name: p.name, above: found }), fmt: { dist: fmtDist, height: fmtVert, dur: fmtDur, clock: radarClock } }) : ''}
    ${canMeet ? '<button class="btn alt" data-act="meet-here">Make this the group meeting point</button>' : ''}
    ${S.testMode ? '<button class="btn alt" data-act="sim-here">Put me here (test mode)</button>' : ''}
    <button class="btn alt" data-act="remove-pin">Remove pin</button>
    ${knownProblemCard(p)}
    <button class="learn" data-act="report-open">Report a map mistake here</button>`, true];
}

/** Report and, for the group's creator, remove (App Store guideline 1.2): under a group member's card. */
function memberSafety(f) {
  const st = S.group?.state;
  if (!st || st.kid) return '';
  if (f.kid) return st.owner === myId() ? `<button class="btn danger" data-act="kid-remove" data-id="${esc(f.id)}">${t('Remove and delete')}</button>` : '';
  return `<button class="btn alt" data-act="block-member" data-id="${esc(f.id)}">${t('Block this person')}</button>
    ${st.owner === myId() ? `<button class="btn alt" data-act="remove-member" data-id="${esc(f.id)}">${t('Remove from the group')}</button>` : ''}
    <button class="learn" data-act="report-member" data-id="${esc(f.id)}">${t('Report this person')}</button>
    <p class="note">${t('Blocking hides you from each other in this group. Only the group creator can remove someone. Anyone can leave a group at any time. Reports go to hello@builtbyroger.app.')}</p>`;
}

function sheetSteps() {
  const r = S.nav?.route;
  if (!r) return ['Directions', '<p class="sub">No route.</p>', true];
  return [`To ${S.nav.name}`, `<p class="sub">${fmtDur(r.time)} · ${fmtDist(r.dist)} · your limit: ${levelName(S.resort, S.maxDiff)}</p>${S.nav.over ? `<div class="card bad" translate="no"><b>⚠ ${esc(S.nav.over.title)}</b><br>${esc(S.nav.over.text)}</div>` : ''}${S.nav.steepWalk ? `<div class="card bad" translate="no"><b>⚠ ${esc(S.nav.steepWalk.title)}</b><br>${esc(S.nav.steepWalk.text)}</div>` : ''}${S.nav.hike ? `<div class="card bad" translate="no"><b>⚠ ${esc(S.nav.hike.title)}</b><br>${esc(S.nav.hike.text)}</div>` : ''}${S.nav.wayOn ? `<div class="card bad" translate="no"><b>⚠ ${esc(S.nav.wayOn.title)}</b><br>${esc(S.nav.wayOn.text)}</div>` : ''}<div class="card">${r.steps.map((s) => `<div class="step">${stepIcon(s)}<div><b translate="no">${stepText(s)}</b><div class="sub">${esc(stepFigures(s, fmtDist, fmtDur, fmtVert))}${s.kind === 'ski' ? ` · ${esc(stepLevel(S.resort, s))}` : ''}${s.grade >= 0 ? ` · ${GRADE_NAMES[s.grade]}` : s.kind === 'cross' ? ' · level or downhill' : s.kind === 'offwalk' ? ' · on foot, off the trails' : ''}${s.over ? ' · <b class="danger-ink">⚠ above your limit</b>' : ''}${steepNote(s)}${liftNote(s)}</div>${s.ask ? `<div class="sub" translate="no">${esc(downNote(s))}</div>` : ''}${s.gate ? `<div class="sub" translate="no">${esc(gateNote(s))}</div>` : ''}</div></div>`).join('')}</div><p class="note">Routes use mapped trails, lifts and walking links, plus short climbs and cut-acrosses allowed by your uphill tolerance (${TOLERANCE[S.uphill].label}, set in More). A cut-across is judged from the terrain only: the app cannot see trees, ropes or signs, so look before you go. Times are estimates.</p>`];
}

// ---------- weather
const tempU = (c) => (imp() ? Math.round(c * 1.8 + 32) : Math.round(c));
const fmtTemp = (c) => `${tempU(c)}°`;
const fmtWind = (ms) => (ms == null ? '–' : `${Math.round(imp() ? ms * 2.23694 : ms * 3.6)}`);
const fmtSnow = (cm) => (imp() ? `${cm / 2.54 < 0.95 && cm > 0.2 ? '<1' : Math.round(cm / 2.54)} in` : `${cm < 0.95 && cm > 0.2 ? '<1' : Math.round(cm)} cm`);
const compass = (deg) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
const hourLabel = (iso) => { const h = +iso.slice(11, 13); return `${h % 12 || 12}${h < 12 ? 'a' : 'p'}`; };
const dayLabel = (iso, i, far = false) => (i === 0 ? 'Today' : new Date(iso + 'T12:00').toLocaleDateString(locale(), { weekday: 'short', ...(far && { day: 'numeric' }) }));   // far: weeks ahead a weekday alone is not one day

async function refreshWeather(force) {
  S.wx = S.wx || {};
  S.wx.loading = true;
  if (S.sheet === 'weather') renderSheet();
  try { S.wx = { data: await loadWeather(S.place, force, { outlook: acct.askPassParts() }) }; } catch (e) { S.wx = S.wx?.data ? { data: { ...S.wx.data, stale: true } } : { error: navigator.onLine === false ? 'You are offline and no forecast is saved on this phone yet.' : 'The weather service did not answer. Try again in a moment.' }; }
  if (S.sheet === 'weather') renderSheet();
  renderChrome();
}

const EMO = { '☀': '☀️', '⛅': '⛅', '☁': '☁️', '☂': '☔', '❄': '❄️', '⚡': '⚡' };
const emo = (g) => EMO[g] || g;
const tUnit = () => (imp() ? 'F' : 'C');
const unitSplit = (txt) => { const [a, u] = txt.split(' '); return `${a}${u ? `<small>${u}</small>` : ''}`; };

// Is it freezing `hours` from now at the summit or the base, whichever the weather screen is showing? Decides snow or
// rain where the radar pictures do not say (owner, 2026-12-01: a storm can be rain at the base and snow at the top).
// The radar card's times are the mountain's own clock (owner, 2026-12-01, #268), like the hourly forecast beside it.
function radarClock(x) {
  try { return new Date(x).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit', timeZone: S.place?.tz || undefined }); } catch { return fmtClock(x); }
}
function radarCold(hours) {
  const b = S.wx?.data?.[S.wxSite === 'base' ? 'base' : 'summit'] || S.wx?.data?.base;
  if (!b) return true;
  const temp = hours < 0.5 ? b.current?.temperature_2m : b.hourly?.temperature_2m?.[hourIndex(b) + Math.round(hours)];
  return (temp ?? b.current?.temperature_2m ?? 0) <= 1;
}

function sheetWeather() {
  const T = 'Mountain weather';
  const wx = S.wx || {};
  // free for everyone and there even when the weather service is not (#1055)
  const avalanche = /* safe: escapes every value (src/avalanche.js) */ avalancheSlot(S.place, { height: fmtVert, locale: locale() }), cams = /* safe: escapes the address (src/webcams.js) */ webcamLink(S.place?.id);
  if (wx.error) return [T, `<div class="card"><p class="sub">${esc(wx.error)}</p><button class="btn alt" data-act="wx-refresh">Try again</button></div>${avalanche}${cams}`];
  if (!wx.data) return [T, `<div class="card"><p class="sub">Loading the forecast…</p></div>${avalanche}${cams}`];
  const { summit, base, at, stale } = wx.data;
  const atBase = S.wxSite === 'base', week = S.wxView === 'week';
  const s = atBase ? base : summit, other = atBase ? summit : base, where = atBase ? 'base' : 'summit';
  const c = s.current, d = s.daily, h = s.hourly, hi = hourIndex(s);
  const [label, glyph] = describeCode(c.weather_code);
  const day = (i) => ({ snow: d.snowfall_sum[i], rain: d.rain_sum[i], gust: d.wind_gusts_10m_max[i], feelsMin: d.apparent_temperature_min[i], tMax: d.temperature_2m_max[i], tMin: d.temperature_2m_min[i] });
  const vis = h.visibility?.[hi], frz = h.freezing_level_height?.[hi];
  const next24 = h.snowfall.slice(hi, hi + 24).reduce((n, v) => n + (v || 0), 0);
  const cbox = (v, l) => `<div class="box cap"><b>${v}</b><span>${l}</span></div>`;
  const segs = `<div class="seg solid"><button data-act="wx-site" data-v="summit" class="${atBase ? '' : 'on'}">Summit</button><button data-act="wx-site" data-v="base" class="${atBase ? 'on' : ''}">Base</button></div>
    <div class="seg solid" style="margin-top:8px"><button data-act="wx-view" data-v="today" class="${week ? '' : 'on'}">Today</button><button data-act="wx-view" data-v="week" class="${week ? 'on' : ''}">7 days</button></div>`;
  const foot = `<div class="wx-foot"><div class="grow"><b>${stale ? 'Saved ' : 'Updated '}${fmtClock(at)}${wx.loading ? ' · refreshing…' : ''}</b>Summit ${fmtVert(S.place.top)} / Base ${fmtVert(S.place.base)}</div><button class="btn" data-act="wx-refresh">${ICON.refresh} Refresh</button></div><p data-info="forecast"><b>${t('Forecast')}:</b> <a href="/legal/credits#wx" target="_blank" rel="noopener noreferrer">${t('Credits')}</a>${wx.data.source === 'met' || wx.data.fillSource === 'met' ? ` · ${t('gusts estimated')}` : ''}</p>`;
  if (week) {
    const rows = d.time.map((t, i) => {
      const n = skiNotes(day(i), null, fmtSnow)[0];
      return `<div class="wx-day"><b class="dn">${dayLabel(t, i)}</b><i>${emo(describeCode(d.weather_code[i])[1])}</i><span class="tt">${fmtTemp(d.temperature_2m_min[i])} / ${fmtTemp(d.temperature_2m_max[i])}</span><span class="sn ${d.snowfall_sum[i] >= 5 ? 'pow' : ''}">❄ ${fmtSnow(d.snowfall_sum[i] || 0)}</span><span class="wd">${fmtWind(d.wind_gusts_10m_max[i])} ${speedUnit()}</span><small class="${esc(n[0])}">${esc(describeCode(d.weather_code[i])[0])}${d.rain_sum[i] >= 1 ? ' · rain' : ''}${d.precipitation_probability_max[i] != null ? ` · ${+d.precipitation_probability_max[i]}% precip` : ''} · feels ${fmtTemp(d.apparent_temperature_min[i])} at coldest${n[0] !== 'good' || d.snowfall_sum[i] >= 5 ? ' · ' + esc(n[1].split(':')[0].split(' — ')[0]) : ''}</small></div>`;
    }).join('');
    return [T, `${segs}<div class="card"><h3>7-day ski forecast (${where})</h3><div class="wx-head"><span>Day</span><span>Low / High</span><span>Snow</span><span>Gust</span></div>${rows}</div>${avalanche}${cams}${foot}`];
  }
  const hours = h.time.slice(hi, hi + 12).map((t, k) => {
    const i = hi + k;
    return `<div class="wx-hour"><span>${k === 0 ? 'Now' : hourLabel(t)}</span><i>${emo(describeCode(h.weather_code[i])[1])}</i><b>${fmtTemp(h.temperature_2m[i])}</b><small>${h.snowfall[i] > 0.05 ? '❄ ' + fmtSnow(h.snowfall[i]) : h.precipitation_probability[i] != null ? +h.precipitation_probability[i] + '%' : '–'}</small><small>${fmtWind(h.wind_gusts_10m[i])} ${speedUnit()}</small></div>`;
  }).join('');
  const notes = skiNotes(day(0), { vis }, fmtSnow).map(([k, t]) => `<div class="wx-note ${esc(k)}">${esc(t)}</div>`).join('');
  const open = S.wxMore !== false;
  return [T, `${segs}
    <div class="wx-hero"><div class="g">${emo(glyph)}</div><div><div class="t">${fmtTemp(c.temperature_2m)}${tUnit()}</div><div class="l">${label} · Feels like ${fmtTemp(c.apparent_temperature)}${tUnit()}</div><div class="l">${atBase ? 'Summit' : 'Base'} ${fmtTemp(other.current.temperature_2m)}${tUnit()} · today ${fmtTemp(d.temperature_2m_min[0])} to ${fmtTemp(d.temperature_2m_max[0])}</div></div></div>
    ${notes}
    <div class="boxes b3">
      ${cbox(unitSplit(fmtSnow(d.snowfall_sum[0] || 0)), 'New snow')}${cbox(unitSplit(fmtSnow(next24)), 'Next 24 h')}${cbox(d.precipitation_probability_max[0] != null ? `${+d.precipitation_probability_max[0]}<small>%</small>` : '–', 'Precip chance')}
      ${cbox(`${fmtWind(c.wind_speed_10m)}<small>${speedUnit()}</small>`, `Wind ${compass(c.wind_direction_10m)}`)}${cbox(`${fmtWind(c.wind_gusts_10m)}<small>${speedUnit()}</small>`, 'Gusts')}${cbox(`${fmtWind(d.wind_gusts_10m_max[0])}<small>${speedUnit()}</small>`, 'Peak gust today')}
    </div>
    ${radarCard(S.place)}
    <div class="card"><h3>Next 12 hours at the ${where} · temp, snow or precip chance, gusts</h3><div class="wx-hours">${hours}</div></div>
    <div class="wx-more ${open ? 'open' : ''}"><button data-act="wx-more">More conditions<i>⌄</i></button>${open ? `<div class="cols">
      <div><b>${vis != null ? (imp() ? `${(vis / 1609.34).toFixed(vis < 1609 ? 1 : 0)}<small>mi</small>` : `${(vis / 1000).toFixed(vis < 1000 ? 1 : 0)}<small>km</small>`) : '–'}</b><span>Visibility</span></div>
      <div><b>${frz != null ? unitSplit(fmtVert(frz)) : '–'}</b><span>Freezing level</span></div>
      <div><b>${esc(c.cloud_cover)}<small>%</small></b><span>Cloud cover</span></div></div>` : ''}</div>
    <p class="wx-sun">Sunrise ${hourLabelFull(d.sunrise[0])} · Sunset ${hourLabelFull(d.sunset[0])}</p>
    ${avalanche}${cams}${foot}`];
}
const hourLabelFull = (iso) => { const h = +iso.slice(11, 13); return `${h % 12 || 12}:${esc(iso.slice(14, 16))} ${h < 12 ? 'am' : 'pm'}`; };

// ---------- playback
function startReplay(s, runIdx) {
  if (s.origin) { toast(t('There is no map of this mountain here, so the day has no replay.')); return; }
  let pts = s.points;
  if (runIdx != null) { const r = s.stats.runs[runIdx]; pts = s.points.slice(r.i0, r.i1 + 1); }
  if (pts.length < 2) return;
  closeSheet();
  S.player = { pts, i: 0, t: pts[0][0], playing: true, rate: 20, label: runIdx != null ? `Run ${runIdx + 1}` : fmtDate(s.start), sid: s.id };
  document.body.classList.add('playing');
  S.map.setTrack(pts, imp() ? 'mph' : 'kmh');
  const flat = [];
  for (const p of pts) if (S.geo.inBounds(p[1], p[2])) flat.push(p[1], p[2]);
  if (flat.length >= 4) S.map.fit(flat);
  $('#player').classList.remove('hidden');
  $('#player').innerHTML = `<div class="row"><button data-act="play-toggle" id="pl-play">❚❚</button><input type="range" id="pl-seek" min="0" max="1000" value="0" /><button data-act="play-rate" id="pl-rate">20×</button><button data-act="play-close">✕</button></div><div class="info"><span id="pl-a"></span><span id="pl-b"></span></div>${speedBar()}`;
  S.player.last = performance.now();
  requestAnimationFrame(playFrame);
  renderChrome();
}

/** What the line's colours mean, under the replay's slider. */
function speedBar() {
  const { css, marks } = speedScale(imp() ? 'mph' : 'kmh');
  return `<div class="pl-scale" aria-hidden="true"><div><i style="background:${/* safe: our own colours */ css}"></i>${marks.map((m) => `<b style="left:${+m.left}%">${esc(m.text)}</b>`).join('')}</div><span>${speedUnit()}</span></div>`;
}

/** The skier's units on the map, and in the colours and scale of a replay that is running. */
function showUnits() {
  S.map?.setUnits(S.units);
  if (!S.player) return;
  S.map.setTrack(S.player.pts, imp() ? 'mph' : 'kmh');
  $('#player .pl-scale').outerHTML = speedBar();
}

function playFrame(now) {
  const P = S.player;
  if (!P) return;
  const dt = Math.min(0.5, (now - P.last) / 1000);
  P.last = now;
  const t0 = P.pts[0][0], t1 = P.pts[P.pts.length - 1][0];
  if (P.playing) {
    P.t += dt * 1000 * P.rate;
    // skip long gaps (lunch, GPS off) quickly
    if (P.t >= t1) { P.t = t1; P.playing = false; $('#pl-play').textContent = '▶'; }
  }
  while (P.i < P.pts.length - 2 && P.pts[P.i + 1][0] <= P.t) P.i++;
  while (P.i > 0 && P.pts[P.i][0] > P.t) P.i--;
  const a = P.pts[P.i], b = P.pts[Math.min(P.i + 1, P.pts.length - 1)];
  if (P.playing && b[0] - a[0] > 60000 && P.t < b[0] - 2000) { P.t = b[0] - 2000; P.jump = true; }
  const f = b[0] > a[0] ? Math.min(1, Math.max(0, (P.t - a[0]) / (b[0] - a[0]))) : 0;
  const x = a[1] + (b[1] - a[1]) * f, y = a[2] + (b[2] - a[2]) * f;
  const sp = smoothSpeed(P.pts, Math.min(P.i + 1, P.pts.length - 1));
  const hd = Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.5 ? Math.atan2(b[1] - a[1], b[2] - a[2]) : P.hd;
  P.hd = hd;
  // Same avatar and riding animation as live tracking: carving while skiing, still on lifts and stops.
  S.map.setPlayhead(S.geo.inBounds(x, y) ? { x, y, heading: hd, avatar: myAvatar(), color: S.profile.color, moving: P.playing && b[4] === ST.SKI && sp > 1.2, lift: b[4] === ST.LIFT ? liftAt(x, y) : null, snap: P.seeking || P.jump } : null);
  P.jump = false;
  if (!P.seeking) $('#pl-seek').value = String(Math.round(((P.t - t0) / (t1 - t0 || 1)) * 1000));
  const st = b[4];
  $('#pl-a').textContent = `${P.label} · ${fmtClock(P.t)} · ${['stopped', 'skiing', 'on lift'][st]}`;
  $('#pl-b').textContent = `${fmtSpeed(sp)} ${speedUnit()} · ${fmtVert(b[3])}`;
  $('#pl-b').style.setProperty('--sp', st === ST.SKI ? `rgb(${speedColour(sp, imp() ? 'mph' : 'kmh').map(Math.round).join(',')})` : 'transparent');
  requestAnimationFrame(playFrame);
}

/** End the replay and leave the open panel as it is. */
function endReplay() {
  S.player = null;
  document.body.classList.remove('playing');
  $('#player').classList.add('hidden');
  S.map.setTrack(null); S.map.setPlayhead(null);
}
function stopReplay() {
  const sid = S.player?.sid;
  endReplay();
  if (sid) openSheet('session', sid);
  renderChrome();
}

// ---------- offline download
// The map you open stays on the phone for that day, free (the service worker keeps every file it loads). Downloading
// whole mountains ahead of time, kept for later days, is part of the pass (src/passrules.js).
const MAP_CACHE = 'weski-map';
/** Mountains downloaded ahead of time: {id: {at, bytes}} (older builds kept one entry per mountain as offline:<id>). */
function offlineMaps() {
  const out = { ...prefs.get('offlineMaps', {}) };
  for (const r of PLACES) { if (!out[r.id]) { const o = prefs.get(`offline:${r.id}`, null); if (o) out[r.id] = o; } }
  return out;
}
function setOfflineMap(id, v) {
  const all = offlineMaps();
  if (v) all[id] = v; else delete all[id];
  prefs.set('offlineMaps', all);
  try { localStorage.removeItem(`weski:offline:${id}`); } catch { /* storage blocked */ }
}
/** Remember that this mountain was opened today, so its saved map is kept until the day ends, and when, so a pass
 *  holder's phone keeps the mountains opened last. */
function markOpened(id) {
  const today = localDay(Date.now()), was = prefs.get('openedMaps', {});
  prefs.set('openedMaps', { ...Object.fromEntries(Object.entries(was).filter(([, d]) => d === today)), [id]: today });
  prefs.set('recentMaps', { ...prefs.get('recentMaps', {}), [id]: Date.now() });
}
/** Remove saved maps the rules no longer keep (staleMountains): without a pass those opened on earlier days, with one
 *  all but the downloads and the few opened last. Only on a sure answer from the server (acct.passKnown). */
async function tidyMaps() {
  if (typeof caches === 'undefined') return;
  try {
    const stale = await tidyCache(await caches.open(MAP_CACHE), prefs, { today: localDay(Date.now()), pass: acct.hasPass(), known: acct.passKnown(), keep: [S.place?.id, mapId].filter(Boolean), offline: Object.keys(offlineMaps()) });
    for (const id of stale) if (offlineMaps()[id]) setOfflineMap(id, null);
  } catch { /* storage unavailable */ }
}
/** Delete one downloaded mountain from the phone. */
async function deleteOffline(id) {
  try {
    const cache = await caches.open(MAP_CACHE);
    for (const req of await cache.keys()) if (mountainOfPath(new URL(req.url).pathname) === id) await cache.delete(req);
  } catch { /* storage unavailable */ }
  setOfflineMap(id, null);
  S.storage = null;
  toast(t('{0} removed from this phone.', placeById(id)?.name || id));
  renderSheet();
  if (!$('#resort-card').classList.contains('hidden') && $('#resort-card').dataset.id === id) $('#resort-card').innerHTML = resortCard(placeById(id));
}
const fmtMB = (b) => `${(b / 1048576).toFixed(1)} MB`;
/** Storage this site uses on the phone (all of it: maps, saved days, the app), when the browser says. */
async function storageUsed() {
  try { const e = await navigator.storage?.estimate?.(); S.storage = e ? { used: e.usage || 0, quota: e.quota || 0 } : { used: null }; } catch { S.storage = { used: null }; }
  if (S.sheet === 'more') renderSheet();
}
/** The whole mountain (the app, the map, terrain, tree cover and directions), stored ahead of time. */
async function downloadMountain(id, box) {
  if (!canDownload(acct.hasPass())) { upsell('offline'); return false; }
  const pl = placeById(id);
  const say = (html) => { if (box()) box().innerHTML = html; };
  try {
    const app = await (await fetch('/offline.json', { cache: 'no-store' })).json();
    const files = mountainFiles(id, { z16: typeof DecompressionStream !== 'undefined', graphInline: !!(S.place?.id === id && S.resort?.graph) });
    const required = new Set([...app, ...files.required]), list = [...required, ...files.optional];
    const store = await caches.open(MAP_CACHE);
    let done = 0, bytes = 0;
    say(`<p class="sub">${t('Downloading…')} <span class="dl-n">0</span>/${list.length}</p><progress class="dl-p" max="${list.length}" value="0"></progress>`);
    for (const url of list) {
      let at = url, res = await fetch(at, { cache: 'reload', credentials: 'same-origin' }).catch(() => null);
      if (res && !res.ok && at.endsWith('.z16')) res = await fetch(at = at.replace(/\.z16$/, '.bin'), { cache: 'reload' }).catch(() => null);
      if (res?.ok) {
        const blob = await res.clone().blob();
        bytes += blob.size;
        await store.put(at, res);
      } else if (required.has(url)) throw new Error(url);   // canopy, the outer terrain and the directions data may be missing
      done++;
      const n = box()?.querySelector('.dl-n'), pr = box()?.querySelector('.dl-p');
      if (n) n.textContent = done;
      if (pr) pr.value = done;
    }
    setOfflineMap(id, { at: Date.now(), bytes });
    S.storage = null;
    toast(t('{0} is saved on this phone for offline use.', pl?.name || id));
    return true;
  } catch (e) {
    toast('Download failed. Check your connection and try again.');
    return false;
  }
}
/** The offline part of a mountain's card or the More panel. */
/** The offline download block. On the start screen's mountain card (compact) it is just the button, plus the size once
 *  downloaded: the explanations live in More's "Offline map" card and in the pass pop-up (owner, 2026-11-24: the grey
 *  text took too much room on the card). */
function offlineBlock(id, name, compact = false) {
  const off = offlineMaps()[id];
  if (compact) {
    const done = off ? `<p class="sub" style="margin:0 0 2px">✓ ${t('Downloaded for offline')} • ${fmtMB(off.bytes)}</p>` : '';
    return `<div class="dl-box" data-dl="${esc(id)}">${done}</div><button class="btn ${off ? 'alt' : ''}" data-act="download" data-id="${esc(id)}">${off ? t('Download again') : t('Download for offline')}${passBadge()}</button>`;
  }
  const open = S.place?.id === id && S.map;   // inside this mountain: it is on the phone today
  const free = `<p class="sub">${open ? t('This mountain stays on your phone today, even without signal.') : t('The map you open stays on your phone that day, even without signal')}</p>`;
  const saved = off ? `<p class="ok-text" style="margin:4px 0 2px">✓ ${t('Downloaded for offline')}</p><p class="sub" style="margin:0 0 4px 22px">${fmtMB(off.bytes)} • ${fmtDate(off.at)}</p>` : `<p class="sub">${t('Download the whole {0} map ahead of time (3D terrain, trails, lifts, buildings and the app itself) so it opens with no signal on any day.', esc(name))}</p>`;
  return `<div class="dl-box" data-dl="${esc(id)}">${free}${saved}</div><button class="btn ${off ? 'alt' : ''}" data-act="download" data-id="${esc(id)}">${off ? t('Download again') : t('Download for offline')}${passBadge()}</button>`;
}
function offlineListCard() {
  const all = Object.entries(offlineMaps()).sort((a, b) => b[1].at - a[1].at);
  if (S.storage === undefined || S.storage === null) { S.storage = { used: undefined }; storageUsed(); }
  const used = S.storage?.used;
  const rows = all.map(([id, o]) => `<div class="rowf dl-row"><div class="grow"><b translate="no">${esc(placeById(id)?.name || id)}</b><div class="sub">${fmtMB(o.bytes)} • ${fmtDate(o.at)}</div></div><button class="btn sm alt" data-act="offline-delete" data-id="${esc(id)}">${t('Delete')}</button></div>`).join('');
  const total = all.reduce((n, [, o]) => n + (o.bytes || 0), 0);
  return `<div class="card"><h4>${t('Downloaded mountains')}</h4>${rows || `<p class="sub">${t('No mountains downloaded yet.')}</p>`}
    <p class="note">${all.length ? t('Downloads: {0}', fmtMB(total)) : ''}${used != null ? `${all.length ? ' · ' : ''}${t('SkiWithMe uses {0} on this phone in all', fmtMB(used))}` : ''}</p>
    ${acct.hasPass() ? '' : `<p class="note">${t('Downloads stay while you have a pass. Without one, a map is kept for the day you open it.')}</p>`}</div>`;
}

// ---------- events
// Search lists redraw once typing pauses (src/listpage.js), not on every key.
const redrawResortList = debounce(() => renderResortList());
const redrawSearch = debounce(() => { const el = $('#search-list'); if (el && S.sheet === 'search') el.innerHTML = searchResults(); });
function onInput(e) {
  const t = e.target;
  if (t.id?.startsWith('fc-')) { fcUi?.onInput(t, e.type); return; }
  if (t.id === 'f-search') { if (e.type === 'input') { S.searchQ = t.value; redrawSearch(); } return; } // not on blur: that would redraw under the tap
  if (t.id === 'f-vmin') { S.mf.vmin = +t.value * vertSlider().unit; renderResortList(); return; }
  if (t.id === 'f-resort') { if (e.type === 'input') redrawResortList(); return; } // not on blur: that would redraw under the tap
  if (t.id === 'f-lang') { if (e.type === 'change') setLang(t.value).catch(() => showUpdateBar()); return; }
  if (t.id === 'f-name') { S.profile.name = t.value.trim().slice(0, 20); prefs.set('profile', S.profile); if (e.type === 'change' && S.group) S.group.client.updateProfile(sentProfile()); }
  else if (t.id === 'f-share' && e.type === 'change') setSharing(t.checked);
  else if (t.id === 'f-crumbs' && e.type === 'change') {
    S.crumbsOn = t.checked; prefs.set('crumbsOn', S.crumbsOn);
    if (S.crumbsOn) { startCrumbs(); if (!S.historyLoaded) loadHistory(); if (!S.me && !S.tracker) toast(S.testMode ? 'Test mode: tap the map, then “Put me here”.' : 'Finding your location…'); }
    else stopCrumbs();
    showTracks(); renderSheet(); renderChrome();
  }
  else if (t.dataset.look && e.type === 'change') setLook(t.dataset.look, t.checked ? 1 : 0);
  else if (t.id === 'f-tracknote' && e.type === 'change') prefs.set('trackNoteOff', t.checked);
  else if (t.id === 'f-voice' && e.type === 'change') switchVoice(t.checked).then(() => { t.checked = voiceOn(); renderSheet(); });
  else if (t.id === 'f-contribw' && e.type === 'change') {
    prefs.set('contribW', t.checked ? Date.now() : false);
    toast(t.checked ? 'Thank you. Your lift waits will help everyone pick the quicker lift.' : 'Lift waits are off. None will be sent.');
  }
  else if (t.id === 'f-family' && e.type === 'change') { S.familyOn = t.checked; if (t.checked) familyNotice(); }
  else if (t.id === 'f-family-ok' && e.type === 'change') { const go = $('#modal [data-act="family-agree"]'); if (go) go.disabled = !t.checked; }
  else if (t.id === 'f-fitgroup' && e.type === 'change') { prefs.set('fitGroup', t.checked); if (S.nav) recalcNav(true); renderSheet(); }
  else if (t.id === 'f-contrib' && e.type === 'change') {
    if (t.checked && !ageOk(() => { t.checked = true; t.dispatchEvent(new Event('change', { bubbles: true })); })) { t.checked = false; return; }
    // the switch-on time is kept so only days skied after it are ever sent
    prefs.set('contrib', t.checked ? Date.now() : null); prefs.set('contribAsked', Date.now());
    // lift waits start off here: they have their own switch, shown once map help is on
    prefs.set('contribW', false);
    toast(t.checked ? 'Thank you. Your next ski days will help improve the maps.' : 'Map help is off. Nothing more will be sent.');
    renderSheet();
  }
  else if (t.id === 'f-unofficial' && e.type === 'change') { S.unofficial = t.checked; prefs.set('unofficial', S.unofficial); if (S.nav) recalcNav(true); }
  else if (t.id === 'f-fps' && e.type === 'change') { S.showFps = t.checked; prefs.set('showFps', S.showFps); fpsReadout(); }
  else if (t.id === 'f-compass' && e.type === 'change') setCompass(t.checked);
  else if (t.id === 'f-motion' && e.type === 'change') setMotion(t.checked);
  else if (t.id === 'f-saver' && e.type === 'change') { prefs.set('saver', t.checked); applySaver(); }
  else if (t.id === 'f-compare' && e.type === 'change') { setCompare(t.checked); renderSheet(); }
  else if (t.id === 'f-batwarn' && e.type === 'change') { prefs.set('batWarn', t.checked); tellGroupBattery(); }
  else if (t.id === 'f-landscape' && e.type === 'change') { S.landscape = t.checked; prefs.set('landscape', S.landscape); toast('Applies the next time you open a mountain.'); }
  else if (t.id === 'f-smooth' && e.type === 'change') { S.smooth = t.checked; prefs.set('smoothEdges', S.smooth); toast('Applies the next time you open a mountain.'); }
  else if (t.id === 'f-lockcard' && e.type === 'change') { prefs.set('lockCard', t.checked); renderChrome(); }
  else if (t.id === 'f-lockfriends' && e.type === 'change') { prefs.set('lockFriends', t.checked); renderChrome(); }
  else if (t.id === 'f-fps120' && e.type === 'change') { S.fps120 = t.checked; prefs.set('fps120', S.fps120); if (S.map) S.map.maxFps = S.fps120 ? 120 : 60; }
  else if (t.id === 'f-simfree' && e.type === 'change') {
    setSimFree(t.checked);
    toast(S.simFree ? t('Free tier simulation on until you close the app: paid features now show the pass pop-up.') : 'Free tier simulation off.');
  } else if (t.id === 'f-test' && e.type === 'change') {
    S.testMode = t.checked; prefs.set('testMode', S.testMode);
    if (S.testMode && S.session) S.session.sim = true;   // a day that is partly simulated never counts for badges or totals
    S.loc.setSim(S.testMode);
    if (!S.testMode) { S.me = null; S.pose.reset(); S.map.setMe(null); if (S.tracker || S.sharing) S.loc.start(); }
    toast(S.testMode ? 'Simulated location on: tap the map, then “Put me here”.' : 'Simulated location off: using real GPS.');
    renderChrome(); renderSheet();
  } else if ((t.id === 'f-live-map' || t.id === 'f-live-route') && e.type === 'change') {
    prefs.set(t.id === 'f-live-map' ? 'liveMap' : 'liveRoute', t.checked);
    S.liveShut = new Set();   // applied again below, so directions are recalculated when they use it
    applyLive();
    if (t.id === 'f-live-route' && S.nav) recalcNav(true);
  } else if (t.id === 'f-closure-q') {
    S.closureQ = t.value;
    const tmp = document.createElement('div'); tmp.innerHTML = sheetClosures()[1];
    $('#closure-list').innerHTML = /* safe: taken from HTML already built above */ tmp.querySelector('#closure-list').innerHTML;
  } else if (t.dataset.closure && e.type === 'change') {
    const set = new Set(S.closures);
    for (const id of t.dataset.closure.split(',')) t.checked ? set.add(id) : set.delete(id);
    setClosures(set);
    t.closest('.list-item').querySelector('.sub').textContent = t.checked ? 'Closed' : 'Open';
  } else if (t.id === 'pl-seek' && S.player) {
    const P = S.player, t0 = P.pts[0][0], t1 = P.pts[P.pts.length - 1][0];
    P.t = t0 + ((t1 - t0) * +t.value) / 1000;
    P.seeking = e.type === 'input';
  }
}

async function onClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act, d = b.dataset;
  S.navFromSheet = !!b.closest('#sheet-body');
  // still signed in after an "under 13" when the sign-out failed: nothing goes to Strava, disconnecting stays allowed
  if (act.startsWith('send-strava') && act !== 'send-strava-off' && prefs.get('ageGate', null) === 'under') { ageRefused(); return; }
  if (dayFiles.act(act, d) || sendDay.act(act, d)) return;
  if (act.startsWith('fc-')) { fcUi?.onClick(b); return; }
  // a child joining with the parent's code needs no age question: the parent agreed for them (#534)
  const kidJoin = (act === 'join-group' && childCode($('#f-code')?.value)) || (act === 'start-join-go' && childCode($('#f-join')?.value));
  const joinBox = act === 'start-join-go' && b.closest('.modal-box');   // the age question takes its place: put back after, with its code
  if ((AGE_GATED.has(act) || (act === 'maphelp' && d.v === '1')) && !kidJoin && !ageOk(() => { if (joinBox) { showModal(''); $('#modal').append(joinBox); } onClick({ target: b }); })) return;
  switch (act) {
    case 'tab':
      if (d.tab === 'track' && !S.historyLoaded) loadHistory();
      if (d.tab === 'forecast') forecastHere(S.place?.id);     // inside a mountain: its forecast first
      if (d.tab === 'map') closeSheet();
      else if (S.sheet === d.tab) closeSheet();
      else openSheet(d.tab);
      break;
    case 'close-sheet': closeSheet(); break;
    case 'sheet-back': {
      const prev = S.sheetBack.pop();
      if (prev) { openSheet(prev.name, prev.arg, true); $('#sheet-body').scrollTop = 0; } else closeSheet();
      break;
    }
    case 'mode': S.map.setMode(S.map.mode === '3d' ? '2d' : '3d'); renderChrome(); break;
    case 'legend': openSheet('legend'); break;
    case 'layer-pick': case 'layer-off': layersUi.act(act, d); showFabs(!document.body.classList.contains('layer-on') && prefs.get('fabsOpen', false)); break;   // an open layer has the screen to itself
    case 'layers': case 'layer-by': case 'layer-day': case 'layer-play': case 'layer-more': case 'layer-retry': layersUi.act(act, d); break;
    case 'fab-fold': { const open = $('#fabs').classList.contains('folded'); prefs.set('fabsOpen', open); showFabs(open); break; }
    case 'sos': openSheet('sos'); break;
    case 'sos-locate':      // straight to GPS: no map-help question in an emergency (it is asked another time)
      if (S.testMode) { toast('Test mode: tap the map, then “Put me here”.'); break; }
      S.loc.start(); toast('Finding your location…'); renderChrome();
      break;
    case 'sos-copy': {
      const c = S.me && fmtCoords(S.me.lat, S.me.lon);
      if (c) { try { await navigator.clipboard.writeText(c.plain); toast('Position copied'); } catch { toast(c.plain, 8000); } }
      break;
    }
    case 'weather': if (S.sheet === 'weather') closeSheet(); else { openSheet('weather'); refreshWeather(false); } break;
    case 'wx-site': S.wxSite = d.v; renderSheet(); break;
    case 'wx-view': S.wxView = d.v; $('#sheet-body').scrollTop = 0; renderSheet(); break;
    case 'wx-more': S.wxMore = S.wxMore === false; renderSheet(); break;
    case 'open-sheet': openSheet(d.s); $('#sheet-body').scrollTop = 0; break;
    case 'learn': S.learn = { ...S.learn, [d.k]: !S.learn?.[d.k] }; renderSheet(); break;
    case 'hist-start': startSession('solo'); if (!S.me) toast(S.testMode ? 'Tracking started (simulated location).' : 'Tracking started: finding GPS…'); openSheet('track'); trackNotice(); break;
    case 'wx-refresh': S.radarForce = true; refreshWeather(true); break;
    case 'radar-play': toggleRadar(); break;
    case 'pick-resort': pickResort(d.id); break;
    case 'globe-out': globe?.zoomOut(); break;
    case 'ski-here': skiHere(b); break;
    case 'resort-back': keepMapGate(); $('#resort-card').classList.add('hidden'); $('#start-panel').classList.remove('hidden'); $('#start').classList.remove('focus'); if (S.listWas === 'mini' || S.listWas === 'full') goStart(S.listWas, null, startGeom(), true); globe?.release(); requestAnimationFrame(() => layoutGlobe(true)); break;
    case 'fav': toggleFav(d.id); break;
    case 'favs': S.favOnly = !S.favOnly; if (S.favOnly) S.histOnly = false; renderResortList(); break;
    case 'start-dl': S.mf.downloaded = !S.mf.downloaded; S.histOnly = false; renderResortList(); break;
    case 'start-chk': S.mf.checked = !S.mf.checked; S.histOnly = false; renderResortList(); break;
    case 'start-filt':
      S.mfOpen = S.histOnly ? true : !S.mfOpen; S.histOnly = false;
      if (S.mfOpen && startState() !== 'full') goStart('full');      // the choices need the room
      renderResortList(); break;
    case 'mf-set':
      if (d.k === 'sort' && d.v === 'near') { if (!S.nearMe) nearMe(); else renderResortList(); break; }
      if (d.k === 'pass') { S.mf.pass = S.mf.pass === d.v ? '' : d.v; renderResortList(); break; }
      // any other order switches "Near me" off: the two would disagree about what the list shows
      if (d.k === 'sort') { S.mf.sort = d.v; S.nearMe = null; renderResortList(); }
      break;
    case 'mf-clear': { const { fav, ...mf } = START_FILTERS; S.favOnly = fav; Object.assign(S.mf, mf, { region: [] }); renderResortList(); break; }
    case 'mf-reg': S.mfReg = !S.mfReg; renderResortList(); break;
    case 'mf-ctry': if (!S.mfCtry.delete(d.c)) S.mfCtry.add(d.c); renderResortList(); break;
    case 'mf-region': { const c = regionChoices(PLACES).find((x) => d.v.endsWith('|' + x.country) || d.v === 'c:' + x.country); if (c) S.mf.region = toggleRegion(S.mf.region, d.v, c); renderResortList(); break; }
    case 'list-more': S.listMax += LIST_STEP; renderResortList(); break;
    case 'near-me': S.histOnly = false; nearMe(); break;
    case 'start-hist': S.histOnly = !S.histOnly; if (S.histOnly) { S.favOnly = false; S.nearMe = null; S.allDays = null; S.mfOpen = false; } renderResortList(); break;
    case 'start-day': openDay(d.r, d.id); break;
    case 'start-join': startJoinAsk(); break;
    case 'start-forecast': $('#sheet').classList.add('over-start'); forecastHere(null); openSheet('forecast'); break;
    case 'acct-chip': $('#sheet').classList.add('over-start'); openSheet('pass'); break;
    case 'start-join-go': startJoinGo(b); break;
    case 'go-group-mtn': goGroupMountain(d.code, d.id); break;
    case 'change-resort': askLeaveResort(); break;
    case 'exit-save': leaveResort(true); break;
    case 'exit-nosave': leaveResort(false); break;
    case 'modal-cancel': hideModal(); break;
    case 'age-go': {
      const y = +$('#f-birthyear')?.value;
      if (!y) break;
      // born in the year that makes 13 this year counts as 13: a year alone cannot tell, and asking the day is more than needed
      const ok = new Date().getFullYear() - y >= AGE_MIN;
      prefs.set('ageGate', ok ? 'ok' : 'under');
      keepMinor(minorFromYear(y));
      hideModal();
      const then = S.ageThen; S.ageThen = null;
      if (ok) then?.(); else { stopUnder13().catch(() => {}); ageRefused(); }   // not waited for: signing out can hang on a poor signal
      break;
    }
    case 'resume-sharing': case 'resume-later':
      $('#group-pill').focus(); setSharing(act === 'resume-sharing');
      // stats and tracks waited for this answer, whichever it is: they need location too
      if (S.tracker || S.crumbRec) ensureLocation();
      break;
    case 'update-reload': b.disabled = true; await reloadKeepingPlace(); break;
    case 'update-later': $('#update-bar')?.remove(); break;
    case 'powder-open': openForecastFromAlert(); break;
    case 'powder-close': $('#powder-bar')?.remove(); break;
    case 'up-plans': hideModal(); if (!$('#start').classList.contains('hidden')) $('#sheet').classList.add('over-start'); openSheet('pass', d.why); break;
    case 'up-trial': {
      hideModal();
      const r = await acct.startTrial().catch(() => ({}));
      toast(r.ok ? 'Your free day has started: 24 hours of everything.' : 'The free day could not start.');
      await afterPassChange(); break;
    }
    case 'maphelp': {
      const yes = d.v === '1';
      prefs.set('contribAsked', Date.now());
      prefs.set('contrib', yes ? Date.now() : null); prefs.set('contribW', yes ? Date.now() : false);
      hideModal();
      if (yes) toast('Thank you. Your next ski days will help improve the maps.');
      S.loc.start();
      if (S.noteAfterAsk) { S.noteAfterAsk = false; trackNotice(); }
      if (S.sheet === 'privacy') renderSheet();
      break;
    }
    case 'liftwaits': {
      prefs.set('contribW', d.v === '1' ? Date.now() : false);
      hideModal();
      if (d.v === '1') toast('Thank you. Your lift waits will help everyone pick the quicker lift.');
      if (S.sheet === 'privacy') renderSheet();
      break;
    }
    case 'simfree-off':
      setSimFree(false); toast('Free tier simulation off.');
      break;
    case 'track-pocket': hideModal(); closeSheet(); setPocket(true); break;
    case 'locate':
      if (S.testMode) { if (S.me) S.map.focus(S.me.x, S.me.y, 700); else toast('Test mode: tap the map, then “Put me here”.'); break; }
      ensureLocation();
      if (S.me && S.me.inBounds) S.map.focus(S.me.x, S.me.y, 700);
      else if (S.me) toast(`You're outside the ${S.place.name} map area — your position will appear when you're at the resort.`, 4500);
      else { S.followMe = true; toast('Finding your location…'); }
      renderChrome();
      break;
    case 'edit-profile': S.editProfile = true; renderSheet(); break;
    case 'color': saveProfile({ color: d.v }); break;
    case 'look': setLook(d.k, d.v); break;
    case 'cust-tab': S.custTab = d.v; renderSheet(); break;
    case 'look-reset':
      showModal(`<div class="modal-box"><h2>${t('Reset your rider?')}</h2><p>${t('Everything goes back to the starting look: costume, hat, colors and all.')}</p>
        <button class="btn" data-act="look-reset-go">${t('Reset')}</button><button class="btn alt" data-act="modal-cancel">${t('Cancel')}</button></div>`);
      break;
    case 'look-reset-go': hideModal(); saveProfile({ avatar: 'boy-ski', color: PALETTE[5] }); break;
    case 'fun-locked': upsell('costume'); break;
    case 'signin-start': {
      const email = ($('#f-email').value || '').trim();
      b.disabled = true;
      const r = await acct.startSignIn(email).catch(() => ({ error: 'Check your connection and try again.' }));
      if (r.ok) S.signin = { email, sent: true }; else { toast(r.error || 'Could not send the email.'); S.signin = { email }; }
      renderSheet(); break;
    }
    case 'signin-again': S.signin = { email: S.signin?.email, useEmail: true }; renderSheet(); break;
    case 'signin-email': S.signin = { ...(S.signin || {}), useEmail: true }; renderSheet(); setTimeout(() => $('#f-email')?.focus(), 50); break;
    case 'signin-provider': {
      const mode = b.dataset.mode === 'add' ? 'add' : 'in';
      // the website leaves for Apple's or Google's page: remember a pass to buy right after
      // ...or the mountain where a group was being created
      try {
        if (S.buyAfter) sessionStorage.setItem('weski:buyAfter', S.buyAfter);
        if (S.groupAfter && S.place) sessionStorage.setItem(REOPEN, JSON.stringify({ resort: S.place.id, at: Date.now(), pin: S.pin || null, group: true }));
      } catch { /* private mode */ }
      b.disabled = true;
      const r = await acct.providerSignIn(b.dataset.p, mode).catch(() => ({ error: 'Check your connection and try again.' }));
      try { sessionStorage.removeItem(REOPEN); } catch { /* private mode */ }   // still here: a phone app, or it failed
      b.disabled = false;
      if (r.cancelled) break;
      await afterProvider(r, mode);
      break;
    }
    case 'way-remove': {
      b.disabled = true;
      const r = await acct.removeWay(b.dataset.way).catch(() => ({ error: 'Check your connection and try again.' }));
      toast(r.ok ? t('Removed.') : r.error || 'Could not remove it.');
      renderSheet(); break;
    }
    case 'way-email': {
      const r = await acct.addEmailWay().catch(() => ({ error: 'Check your connection and try again.' }));
      toast(r.ok ? t('Added.') : r.error || 'Could not add it.');
      renderSheet(); break;
    }
    case 'link-start': {
      const email = ($('#f-linkemail').value || '').trim();
      b.disabled = true;
      const r = await acct.startSignIn(email).catch(() => ({ error: 'Check your connection and try again.' }));
      S.linking = r.ok ? { email, sent: true } : { email };
      if (!r.ok) toast(r.error || 'Could not send the email.');
      renderSheet(); break;
    }
    case 'link-finish': {
      b.disabled = true;
      const r = await acct.linkExisting(S.linking?.email, ($('#f-linkcode').value || '').trim()).catch(() => ({ error: 'Check your connection and try again.' }));
      if (r.ok) { S.linking = null; toast(t('Linked. Your existing account is open.'), 5000); await afterPassChange(); renderAcctChip(); }
      else { toast(r.error || 'That code did not work.'); b.disabled = false; }
      renderSheet(); break;
    }
    case 'link-dismiss': S.linking = null; await acct.dismissLink().catch(() => {}); renderSheet(); break;
    case 'signin-code': {
      b.disabled = true;
      const r = await acct.finishSignIn(S.signin.email, ($('#f-signcode').value || '').trim()).catch(() => ({ error: 'Check your connection and try again.' }));
      if (r.ok) { S.signin = null; toast('Signed in.'); await afterPassChange(); } else { toast(r.error || 'That code did not work.'); b.disabled = false; }
      renderSheet();
      if (r.ok && S.buyAfter) { const plan = S.buyAfter; S.buyAfter = null; renderSheet(); buyPlan(plan); } else if (r.ok) backToGroup();
      break;
    }
    case 'signout': await acct.signOut().catch(() => {}); await afterPassChange(); renderSheet(); break;
    case 'signout-all': {
      const r = await acct.signOutAll().catch(() => ({}));
      toast(r.ok ? 'Signed out of all devices.' : 'Could not reach the server. Try again.');
      await afterPassChange(); renderSheet(); break;
    }
    case 'upgrade-ask': S.askUpgrade = !S.askUpgrade; renderSheet(); break;
    case 'store-restore': {
      if (!acct.signedIn()) { buyPlan(null); break; }
      const r = await acct.restoreApple().catch(() => ({ error: 'store' }));
      toast(r.none ? (acct.nativeStore()?.name === 'google' ? 'No purchases to restore for this Google account.' : 'No purchases to restore for this Apple Account.') : r.ok ? 'Purchases restored.'
        : r.error === 'other_account' ? 'This purchase belongs to another SkiWithMe account. Sign in with that account to use it.'
          : 'Could not complete the purchase. You were not charged. Try again later.', 5000);
      await afterPassChange(); renderSheet(); break;
    }
    case 'store-manage': acct.nativeStore()?.manage().catch(() => {}); break;
    case 'upgrade': {
      S.askUpgrade = false;
      if (acct.nativeStore()) { await buyInApp('crew'); break; }
      toast('Upgrading…');
      const r = await acct.upgradeToCrew().catch(() => ({ error: 'net' }));
      toast(r.ok ? (r.done ? t('Upgraded: your pass now covers you and {0} friends.', crewFriends()) : 'Upgrade received. Your Crew Pass will appear in a minute.')
        : r.error === 'not_open' ? 'Upgrading is not open yet. Write to hello@builtbyroger.app and we will switch your pass.'
          : 'Could not upgrade. Nothing was charged. Try again later.');
      await afterPassChange(); renderSheet(); break;
    }
    case 'acct-delete-ask': S.askDelete = !S.askDelete; renderSheet(); break;
    case 'acct-delete': {
      const r = await acct.deleteAccount().catch(() => ({}));
      toast(r.ok ? 'Your account was deleted.' : 'Could not delete the account. Check your connection.');
      S.askDelete = false; await afterPassChange(); renderSheet(); break;
    }
    case 'trial': {
      const r = await acct.startTrial().catch(() => ({}));
      toast(r.ok ? 'Your free day has started: 24 hours of everything.' : 'The free day could not start.');
      await afterPassChange(); renderSheet(); break;
    }
    case 'buy': buyPlan(d.plan); break;
    case 'crew-save': {
      const emails = [...document.querySelectorAll('#sheet [data-crew]')].map((x) => x.value.trim()).filter(Boolean);
      const r = await acct.setCrew(emails).catch(() => ({}));
      toast(r.ok ? 'Crew saved.' : (r.error || 'Could not save the crew.')); renderSheet(); break;
    }
    case 'report-open': S.reportKind = null; S.reportShould = null; S.reportText = ''; openSheet('report'); break;
    case 'report-fab':
      S.reportKind = null; S.reportShould = null; S.reportText = '';
      if (!S.pin && S.me) openSheet('report');
      else if (S.pin) openSheet('report');
      else toast('Tap the map where the mistake is, then tap this button again (or “Report a map mistake here” on the pin).', 5000);
      break;
    case 'report-kind': S.reportText = $('#f-report')?.value || ''; S.reportKind = d.v; renderSheet(); break;
    case 'report-should': S.reportText = $('#f-report')?.value || ''; S.reportShould = Number(d.v); renderSheet(); break;
    case 'report-send': {
      const p = S.pin || S.me;
      if (!p) break;
      const tg = reportTarget(p), kind = S.reportKind || 'wrong_place';
      if (kind === 'wrong_rating' && !Number.isInteger(S.reportShould)) { toast(t('Choose what the rating should be.')); break; }
      b.disabled = true;
      const body = { resort: S.place.id, kind, x: p.x, y: p.y, ref: tg.ref, name: tg.name, text: $('#f-report').value || '', ...reportExtras(p, tg.on, extrasContext()) };
      if (kind === 'wrong_rating') Object.assign(body, { should: S.reportShould, scale: ratingChoices().scale });
      const r = await fetch('/api/reports', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
      toast(r?.ok ? 'Thank you. The report was sent.' : r?.status === 429 ? 'Too many reports today. Try again tomorrow.' : 'Could not send. Check your connection.');
      if (r?.ok) { rememberSent('myReports', { kind, ref: tg.ref, name: tg.name, x: p.x, y: p.y }); loadProblems(true); S.reportText = ''; closeSheet(); } else b.disabled = false;
      break;
    }
    case 'report-dup-ok': S.reportText = ''; toast(t('Thanks. It is already on our list.')); closeSheet(); break;
    case 'report-reply': {
      // "This spot is fine" / "It's been fixed, thanks" on a pin: one reply per known problem there (#112)
      const p = S.pin;
      if (!p || !['fine', 'fixed'].includes(d.v)) break;
      const tg = reportTarget(p), known = problemsAt(knownProblems(), { ref: tg.ref, name: tg.name, x: p.x, y: p.y });
      if (!known.length) break;
      b.disabled = true;
      const extras = replyExtras(p, tg.on, extrasContext());
      const sent = await Promise.all(known.map((k) => fetch('/api/reports', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ resort: S.place.id, kind: d.v, about: k.kind, x: p.x, y: p.y, ref: tg.ref, name: tg.name, ...extras }) }).catch(() => null)));
      const ok = sent.some((r) => r?.ok);
      if (ok) { for (const k of known) rememberSent('myReplies', { kind: k.kind, ref: tg.ref, name: tg.name, x: p.x, y: p.y, reply: d.v }); loadProblems(true); }
      toast(ok ? t('Thanks for letting us know.') : sent.some((r) => r?.status === 429) ? 'Too many reports today. Try again tomorrow.' : 'Could not send. Check your connection.');
      renderSheet();
      break;
    }
    case 'safety-ok': prefs.set('safetyAccepted', Date.now()); closeSheet(); break;
    case 'create-group':
      if (acct.config().paywall && !acct.signedIn()) { askAccount(); break; }
      if (S.familyOn) { familyNotice(); break; }
      b.disabled = true;
      try { const code = await createGroup(); S.groupFresh = code; await joinGroup(code, true); openSheet('group'); } catch (err) { b.disabled = false; if (err.signIn) { await acct.refreshMe(); askAccount(); } else toast(err.message); }
      break;
    case 'family-agree': b.disabled = true; await startFamilyGroup(b); break;
    case 'family-cancel': S.familyOn = false; hideModal(); renderSheet(); break;
    case 'kid-go': await childJoinGo(b); break;
    case 'kid-add': if (!S.group?.client.invite()) toast(t('Not connected. Try again in a moment.')); break;
    case 'kid-remove': if (confirm(t('Remove your child from the group? Their nickname and location are deleted now.'))) S.group?.client.remove(d.id); break;
    case 'wait-yes': S.group?.client.approve(d.id); break;
    case 'wait-no': S.group?.client.remove(d.id); break;
    case 'family-withdraw': {
      if (!confirm(t('Withdraw your consent? Your family groups end now and everything about your child is deleted.'))) break;
      const r = await acct.familyWithdraw().catch(() => ({ ok: false }));
      toast(r.ok ? t('Consent withdrawn. Your family groups have ended.') : t('Could not withdraw. Check your connection, or use the link in our email.'));
      break;
    }
    case 'join-group': {
      const kid = childCode($('#f-code').value);
      if (kid) { childJoin(kid); break; }
      const code = ($('#f-code').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) { toast('Enter the 6-character group code.'); break; }
      joinGroup(code, true); openSheet('group');
      break;
    }
    case 'share-code': {
      // "Invite your crew" (#606, src/invite.js): the share sheet, else copied, else the code to read out
      if (!S.group || b.disabled) break;
      b.disabled = true;
      const code = S.group.code, keepFocus = document.activeElement === b;
      let how;
      try { how = await shareInvite(inviteMessage(location.origin, S.group.code)); } finally { b.disabled = false; }
      if (how === 'copied') toast('Invite copied.');
      else if (how === 'failed') toast(`Code: ${code}`, 8000);
      if (how !== 'cancelled' && how !== 'failed' && S.groupFresh === code) {
        S.groupFresh = null;
        if (S.sheet === 'group') {
          renderSheet();
          if (keepFocus) $('#sheet-body [data-act="share-code"]')?.focus({ preventScroll: true });
        }
      }
      break;
    }
    case 'leave-group': {
      // a family group's parent leaving ends it for everyone (worker/room.js)
      const ends = S.group?.state?.family && S.group.state.owner === myId();
      if (confirm(t(ends ? 'Leave and end this group for everyone? Your child\'s nickname and location are deleted, and your runs are saved on this phone.' : 'Leave this group? Your runs, routes and stats will be saved on this phone.'))) leaveGroup(false);
      break;
    }
    case 'close-group': if (confirm(t('Close the group for everyone? All shared locations are deleted and each person keeps their own runs.'))) leaveGroup(true); break;
    case 'report-member': {
      // in-app report (App Store 1.2, Google Play user-content rules): the server emails it to us (worker/room.js)
      const f = friends().find((m) => m.id === d.id);
      if (!S.group || !f) break;
      $('#modal').innerHTML = `<div class="modal-box report-member"><button class="x" data-act="modal-cancel" aria-label="Close">✕</button>
        <h2>${t('Report this person')}</h2><p class="sub"><span translate="no">${esc(f.name)}</span></p>
        <p>${t('Why are you reporting this person?')}</p>
        ${[['name', 'Offensive name or meeting point'], ['tracking', 'Unwanted tracking or following'], ['harassment', 'Harassment or bullying'], ['other', 'Something else']]
          .map(([v, l], i) => `<label class="radio"><input type="radio" name="f-why" value="${v}"${i ? '' : ' checked'}> ${t(l)}</label>`).join('')}
        <textarea class="field" id="f-repnote" maxlength="500" rows="3" placeholder="${t('Anything else we should know? (optional)')}"></textarea>
        <button class="btn" data-act="report-member-go" data-id="${esc(f.id)}">${t('Send report')}</button>
        <p class="note">${t('Your report goes to SkiWithMe, not to this person. You can also block them.')}</p></div>`;
      $('#modal').classList.remove('hidden');
      break;
    }
    case 'report-member-go': {
      const why = document.querySelector('input[name="f-why"]:checked')?.value || 'other';
      const sent = S.group?.client.report(d.id, why, $('#f-repnote')?.value || '');
      $('#modal').classList.add('hidden');
      if (!sent) toast(t('Could not send the report. Check your connection and try again, or email hello@builtbyroger.app.'), 6000);
      break;
    }
    case 'block-member': if (S.group && confirm(t('Block this person? From now on neither of you sees the other’s location, name or meeting points in this group.'))) { S.group.client.block(d.id); closeSheet(); } break;
    case 'remove-member': if (S.group && confirm(t('Remove this person from the group? Their location is deleted and they cannot rejoin this group.'))) { S.group.client.remove(d.id); closeSheet(); } break;
    case 'nav-friend': { const f = friends().find((m) => m.id === d.id); if (f) startNav({ type: 'friend', id: f.id, name: f.name }); break; }
    case 'nav-poi': startNav({ type: 'poi', id: +d.id, name: S.resort.pois[+d.id].name }); break;
    case 'nav-pin': if (S.pin) startNav({ type: 'pin', name: S.pin.name || 'Dropped pin', x: S.pin.x, y: S.pin.y }); break;
    case 'search': if (S.sheet === 'search') closeSheet(); else { openSheet('search'); setTimeout(() => $('#f-search')?.focus({ preventScroll: true }), 60); } break;
    case 'sf-kind': case 'sf-cls': case 'sf-flag': case 'sf-lg': case 'sf-open': case 'sf-clear': searchFilter(act, d.v); break;
    case 'search-go': $('#f-search')?.blur(); searchGo(d.k, d.v, d.name); break;
    case 'nav-meet': startNav({ type: 'meet', name: S.map.meet?.name || 'Meeting point' }); break;
    case 'end-nav': endNav(); break;
    case 'steps': openSheet('steps'); break;
    case 'clear-tracks': if (confirm(t('Remove the saved location-only tracks from the map? Sessions in History are not affected.'))) { S.tracksSaved = []; await saveTracks(); S.map.crumbCount = -2; showTracks(); renderSheet(); } break;
    case 'cmp-span': compare.span(d.v); renderSheet(); break;
    case 'daypic': dayPicture.open(d.id); openSheet('daypic'); break;
    case 'daypic-style': dayPicture.setStyle(d.v); break;
    case 'daypic-share': await dayPicture.share(); break;
    case 'dayvideo': if (S.player) endReplay(); openSheet('dayvideo'); dayVideo.open(d.id); renderSheet(); break;
    case 'dayvideo-share': await dayVideo.share(); break;
    case 'dayvideo-cancel': dayVideo.cancel(); break;
    case 'crumb-scope': S.crumbScope = d.v; if (!S.historyLoaded) loadHistory(); showTracks(); renderSheet(); break;
    case 'theme': prefs.set('theme', d.v); applyTheme(d.v); renderSheet(); break;
    case 'meet': proposeMeet(); break;
    case 'meet-here': {
      const [lat, lon] = S.geo.toLatLon(S.pin.x, S.pin.y);
      S.group.client.setMeet({ lat, lon, name: 'Meeting point' });
      // the pin has become the flag: leave one marker there, so a tap on it opens the meeting point
      const tg = S.nav?.target;
      if (!(tg?.type === 'pin' && tg.x === S.pin.x && tg.y === S.pin.y)) { S.pin = null; S.map.setPin(null); }
      toast('Meeting point shared with your group.'); closeSheet();
      break;
    }
    case 'clear-meet': S.group?.client.setMeet(null); S.map.setMeet(null); if (S.nav?.target.type === 'meet') endNav(); closeSheet(); break;
    case 'remove-pin': {
      const tg = S.nav?.target, routed = tg?.type === 'pin' && (!Number.isFinite(tg.x) || (tg.x === S.pin?.x && tg.y === S.pin?.y));
      S.pin = null; S.map.setPin(null); if (routed) endNav(); closeSheet(); break;
    }
    case 'sim-here': S.loc.simTeleport(S.pin.x, S.pin.y); S.pin = null; S.map.setPin(null); closeSheet(); toast('Test location set.'); break;
    case 'sim-go': if (S.nav?.route) { S.loc.simFollow(S.nav.route.pts, 9); toast('Simulating movement along the route…'); } break;
    case 'start-track': startSession('solo'); if (!S.me) toast(S.testMode ? 'Tracking started (test mode).' : 'Tracking started — finding GPS…'); renderSheet(); renderChrome(); trackNotice(); break;
    case 'end-track': if (confirm(t('End tracking and save this session?'))) { const s = await endSession('Tracking ended.'); S.historyLoaded = false; if (s) { await loadHistory(); openSheet('session', s.id); askRatingLater(s); } else { toast('Nothing recorded yet, so nothing was saved.'); renderSheet(); } } break;
    case 'open-session': openSheet('session', d.id); break;
    case 'fb-rate': if (S.fb) { S.fb.rating = +d.v; renderSheet(); } break;
    case 'fb-tag': if (S.fb) { S.fb.tags = S.fb.tags.includes(d.v) ? S.fb.tags.filter((k) => k !== d.v) : [...S.fb.tags, d.v]; renderSheet(); } break;
    case 'fb-send': await answerSkiDayFeedback(d.id, true); break;
    case 'fb-skip': await answerSkiDayFeedback(d.id, false); break;
    case 'delete-session': if (confirm(t('Delete this session from this phone?'))) { await sessions.del(d.id); S.historyLoaded = false; openSheet('history'); } break;
    case 'replay': { const s = S.history.find((x) => x.id === d.id); if (s) startReplay(s, d.run != null ? +d.run : null); break; }
    case 'show-route': { const loose = d.id === 'loose' && prefs.get(pkey('routes'), [])[+d.i], r = loose ? routeHere(loose, S.place.id, hereMap()) : S.history.find((x) => x.id === d.id)?.routes[+d.i]; if (r) { S.map.setRoute(r.pts, r.walk); S.map.fit(r.pts); closeSheet(); toast(`Saved route to ${r.to}. Tap the map to dismiss.`); S.savedRouteShown = true; } break; }
    case 'play-toggle': { const P = S.player; if (P.t >= P.pts[P.pts.length - 1][0]) { P.t = P.pts[0][0]; P.i = 0; } P.playing = !P.playing; b.textContent = P.playing ? '❚❚' : '▶'; break; }
    case 'play-rate': { const P = S.player, r = [5, 20, 60, 180]; P.rate = r[(r.indexOf(P.rate) + 1) % r.length]; b.textContent = P.rate + '×'; break; }
    case 'play-close': stopReplay(); break;
    case 'uphill': S.uphill = d.v; prefs.set('uphill', S.uphill); if (S.nav) recalcNav(true); renderSheet(); break;
    case 'voice': switchVoice(!voiceOn()); break;
    case 'pocket': setPocket(true); break;
    case 'max-diff': S.maxDiff = +d.v; prefs.set('maxDiff', S.maxDiff); if (S.nav) recalcNav(true); renderSheet(); break;
    case 'units': S.units = d.v; prefs.set('units', S.units); powder.refresh(); showUnits(); renderSheet(); renderChrome(); break;
    case 'open-closures': S.closureQ = ''; openSheet('closures'); break;
    case 'clear-closures': setClosures(new Set()); renderSheet(); break;
    case 'download': {
      const id = d.id || S.place?.id;
      if (!canDownload(acct.hasPass())) { upsell('offline'); break; }
      b.disabled = true;
      const ok = await downloadMountain(id, () => document.querySelector(`[data-dl="${id}"]`));
      if (S.sheet === 'more') renderSheet();
      const card = $('#resort-card');
      if (!card.classList.contains('hidden') && card.dataset.id === id) card.innerHTML = resortCard(placeById(id));
      else if (!ok) b.disabled = false;
      break;
    }
    case 'offline-delete': await deleteOffline(d.id); break;
  }
}

// History list refresh whenever the tab opens; saved-route overlay dismissal
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act="tab"][data-tab="history"]');
  if (b) { S.historyLoaded = false; loadHistory(); }
});
$('#map').addEventListener('pointerdown', () => { if (S.savedRouteShown && !S.nav) { S.map.setRoute(null); S.savedRouteShown = false; } });

/** Once a second: refresh "last updated" ages, stale flags, autosave. */
let ticks = 0;
// ---------- Apple Watch (#312, docs/WATCH_PLAN.md)
// The iPhone app's native layer (ios-beta/native.js) sets window.SkiWithMeWatch; the website and Android never do,
// and a phone without a paired watch running SkiWithMe sends nothing. The watch only shows what is sent here.
const watchCache = { stats: null, statsAt: 0, sos: null, sosAt: 0, sosKey: '', profile: null, profileAt: 0, map: null, mapOf: null };
let wayUp = new WayUp();
async function startWatch() {
  const bridge = window.SkiWithMeWatch;
  if (!bridge) return;
  bridge.onCommand = (c) => { try { watchCommand(c); } catch (e) { console.warn('watch command failed', e); } };
  await bridge.start();
  setInterval(() => pushWatch(), 2000);
  pushWatch(true);
}

function watchStats() {
  if (!S.tracker) { watchCache.stats = watchCache.profile = null; watchCache.profileAt = 0; return null; }
  const now = Date.now();
  if (now - watchCache.profileAt > 60000) { watchCache.profile = dayProfile(S.tracker.points); watchCache.profileAt = now; }
  if (!watchCache.stats || now - watchCache.statsAt > 5000) {
    const st = S.tracker.stats;
    watchCache.stats = { runs: st.runCount, vert: fmtVert(st.vert), dist: distParts(st.skiDist).join(' '), top: `${fmtSpeed(st.topSpeed)} ${speedUnit()}`, lifts: st.liftCount, time: fmtDur(st.skiTime), profile: watchCache.profile };
    watchCache.statsAt = now;
  }
  return watchCache.stats;
}

/** The emergency screen's numbers and position, worked out again only every 10 s or when the mountain changes. */
function watchSosNow() {
  const now = Date.now(), key = S.place?.id || '';
  if (watchCache.sos && key === watchCache.sosKey && now - watchCache.sosAt < 10000) return watchCache.sos;
  const E = emergencyFor(S.place?.id);
  let pos = null;
  if (S.me) {
    const near = [];
    const on = S.me.inBounds && S.resort && trailAt(S.resort, S.me.x, S.me.y, { acc: S.me.acc });
    const run = on ? null : S.me.inBounds && S.resort && nearestRun(S.resort, S.me.x, S.me.y);
    const lift = S.me.inBounds && S.resort && nearestLift(S.resort, S.me.x, S.me.y);
    if (on) near.push(t('On {0}', on.t.name || t('a connecting run'))); else if (run) near.push(t('Near {0}', run.name));
    if (lift) near.push(t('Near lift {0}', lift.name));
    const elev = S.me.inBounds ? S.geo.elev(S.me.x, S.me.y) : S.me.alt;
    if (elev != null && Number.isFinite(elev)) near.push(t('Elevation {0}', fmtVert(elev)));
    if (S.me.acc) near.push(t('Accuracy about {0}', fmtDist(S.me.acc)));
    pos = { coords: fmtCoords(S.me.lat, S.me.lon).human, near, old: now - S.me.t > 120000 ? t('Last GPS fix at {0}', fmtClock(S.me.t)) : null };
  }
  watchCache.sos = watchSos(E, mainNumber(E.general), pos);
  watchCache.sosAt = now; watchCache.sosKey = key;
  return watchCache.sos;
}

/** "6 min wait now" (reported by skiers in the last half hour) or "usual wait 6 min". */
const waitText = (sec, live) => { const d = sec < 60 ? t('under 1 min') : fmtDur(sec); return live ? t('{0} wait now', d) : t('usual wait {0}', d); };

function watchNavNow() {
  const nav = S.nav;
  if (!nav) { turnCues.update(null); return null; }
  const r = nav.route, s = r?.steps[0];
  return watchNav({
    to: nav.name || nav.target.name || t('Meeting point'),
    next: nav.arrived ? t("You've arrived") : s ? unescapeHtml(r.steps[1] ? t('{0}, then {1}', stepText(s), stepText(r.steps[1], true)) : stepText(s)) : '',
    meta: r && !nav.arrived ? `${fmtDur(r.time)} · ${fmtDist(r.dist)}` : '',
    arrived: nav.arrived, problem: nav.problem?.title || null,
    step: r ? r.steps.slice(0, 2).map((x) => `${x.kind}:${x.name || ''}`).join('|') + (nav.arrived ? '|arrived' : '') : '',
    left: r && s && !nav.arrived ? fmtDist(s.dist) : null,
    cue: turnCues.last, line: r && !nav.arrived ? routeLine(r.pts) : null,
    ...(r && !nav.arrived ? watchTurn(r.steps, (x) => { const tr = S.resort.trails[x.ref]; return tr ? { name: x.name, color: runColor(S.resort, tr), sym: runSym(S.resort, tr) } : null; }) : { icon: nav.arrived ? 'end' : null }),
    lift: r && !nav.arrived ? watchLift({ steps: r.steps, text: waitText }) : null,
  });
}

/** The mountain's small map and the friends' pictures: each goes to the watch once, when it is first needed. */
function watchFiles(bridge, list) {
  if (S.resort && S.geo && watchCache.mapOf !== S.resort) {
    watchCache.mapOf = S.resort; wayUp = new WayUp();
    watchCache.map = watchMap(S.resort, S.geo, S.place?.id);
  }
  const map = S.resort && S.geo ? watchCache.map : null;
  if (map) bridge.file('map', map.id, () => JSON.stringify(map));
  // drawn without the graphics chip, so this also works with the phone in a pocket (src/softface.js)
  for (const f of list) {
    const color = /^#[0-9a-f]{6}$/i.test(f.color || '') ? f.color : '#2fb6a6';
    if (f.avatar && bridge.file('face', faceKey(f.avatar, color), () => { try { return facePicture(f.avatar, color); } catch { return null; } })) break;   // one at a time
  }
  return map?.id || null;
}

/** Build the watch's snapshot from the app's state and send it (the bridge skips repeats and waits 2 s between sends). */
function pushWatch(force = false) {
  const bridge = window.SkiWithMeWatch;
  if (!bridge?.active) return;
  const fresh = S.me && Date.now() - S.me.t < 120000;
  const me = fresh && S.geo ? S.me : null;
  const fmt = { dist: fmtDist, age: (s) => fmtAge(s) };
  const here = S.here?.lift ? { kind: 'lift', name: S.here.lift.name, color: COLORS.lift, sym: '↑', id: S.here.lift.id, down: !!S.lift?.down, mins: liftMins() }
    : S.here?.run ? { kind: 'run', name: runName(S.here.run) || t('a connecting run'), color: runColor(S.resort, S.here.run), sym: runSym(S.resort, S.here.run), id: S.here.run.id } : null;
  const inMap = me && me.inBounds && S.resort;
  const up = wayUp.update({ me: inMap ? me : null, run: S.here?.run, lift: S.here?.lift, ride: S.lift, geo: S.geo, now: Date.now() });
  let group = null;
  let list = [];
  if (S.group && S.place) {
    list = S.geo ? friends().map((f) => ({ ...f, st: f.pos?.st, liftName: f.lift ? S.resort.lifts[f.lift.id]?.name : null })) : [];
    const meet = S.map?.meet ? watchMeet(S.map.meet, me, fmt, t) : null;
    group = { code: S.group.code, online: S.group.status === 'online', sharing: S.sharing, friends: watchFriends(list, me, fmt, t), meet };
  }
  const map = watchFiles(bridge, list);
  bridge.push(watchSnapshot({
    map, pos: inMap ? { x: me.x, y: me.y, up } : null,
    units: S.units, lang: getLang(), resort: S.place?.name || null,
    track: { on: !!S.tracker, kind: S.session?.kind || null, state: S.tracker ? ['idle', 'ski', 'lift'][S.tracker.state] : null, gps: !!fresh },
    here, speed: fresh ? fmtSpeed(S.me.speed || 0) : null, speedUnit: speedUnit(),
    moving: !!S.mlock?.locked, stats: watchStats(), group, nav: watchNavNow(),
    // not following directions: the wait at the lift just ahead, when skiers have reported one
    lift: !S.nav && S.resort && S.waitsPub ? watchLift({ lifts: S.resort.lifts, me: me && S.me.inBounds ? me : null, riding: !!S.lift, ...currentWaits(S.waitsPub, S.resort.lifts), text: waitText }) : null,
    sos: S.place ? watchSosNow() : null,
  }), force);
}

/** Whole minutes left on the lift being ridden, from its own ride time, or null. */
function liftMins() {
  const left = rideTimes(S.here.lift, S.lift, Date.now());
  return left && Math.max(1, Math.round(left.to / 60 - Date.now() / 60000));
}

/** A button pressed on the watch. Each does what the same button on the phone does. */
function watchCommand(c) {
  if (c.type === 'map') window.SkiWithMeWatch?.resend();
  if (S.place && S.resort) {
    if (c.type === 'start' && !S.tracker) { startSession('solo'); renderSheet(); renderChrome(); toast(t('Tracking started from your watch.')); }
    // a group ski day ends when the skier leaves the group, on the phone, as on the phone's own Group tab
    else if (c.type === 'stop' && S.tracker && S.session?.kind !== 'group') endSession(t('Tracking ended from your watch.')).then(() => { S.historyLoaded = false; renderSheet(); });
    else if (c.type === 'friend') { const f = friends().find((m) => m.id === c.id); if (f) startNav({ type: 'friend', id: f.id, name: f.name }).catch(console.warn); }
    else if (c.type === 'meet' && S.map?.meet) startNav({ type: 'meet', name: S.map.meet.name || 'Meeting point' }).catch(console.warn);
    else if (c.type === 'endnav' && S.nav) endNav();
  }
  watchCache.statsAt = 0;
  setTimeout(() => pushWatch(true), 300);
}

function tick() {
  ticks++;
  // hidden (another app in front, screen off): only what tracking, directions and saving need keeps running (#327)
  const shown = document.visibilityState === 'visible', due = ticksDue(ticks, shown, !!S.nav);
  if (S.group?.state) {
    syncFriends();
    compare.sync();
    if (shown) refreshGroupSheet();
    if (shown && S.sheet === 'place' && S.sheetArg?.type === 'friend') renderSheet();
    if (S.nav?.target.type === 'friend' && due.friendRoute) recalcNav(true);
  }
  if (S.session && due.autosave) autosave();
  if (S.crumbRec && due.saveTracks) saveTracks(true);
  if (S.mlock?.stale(Date.now())) setMotionLock(false);
  if (due.chrome) renderChrome();
  if (S.crumbsOn && (S.tracker || S.crumbRec) && due.drawTracks) showTracks();
  // live lift waits: fresh every 3 minutes while the app is in front (sooner while following directions)
  if (S.place && S.resort && due.waits) loadWaits(S.place.id).catch(() => {});
  if (shown && S.sheet === 'track' && S.tracker) renderTrackLive();
}
