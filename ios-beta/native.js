import { Capacitor, CapacitorHttp, registerPlugin } from '@capacitor/core';
import { NativePurchases } from '@capgo/native-purchases';
import { AgeSignals } from '@capawesome/capacitor-age-signals';
import { AppReview } from '@capawesome/capacitor-app-review';
import { AGE_GATES, ageFromRange, minorFromRange } from '../src/agesignal.js';
import { Locator } from '../src/location.js';
import { WatchBridge } from '../src/watchlink.js';
import { gpsStep } from '../src/battery.js';
import { App } from '@capacitor/app';
import { catchPhoneLink } from '../src/joinlink.js';

const background = registerPlugin('BackgroundGeolocation');
/** The same file runs in the iPhone app and the Android app (ios-beta/prepare.mjs --android). */
const ANDROID = Capacitor.getPlatform() === 'android';
// Android 13+ keeps an app's notifications off until it asks, and the tracking plugin never asks, so the "Recording your
// ski session" notification would not show (#278). TrackingNotice is our own small plugin (configure_android.py).
const trackingNotice = registerPlugin('TrackingNotice');
export const NOTIFICATIONS_OFF = 'Notifications are off for SkiWithMe, so Android shows nothing while it records in the background. Tracking still works. To see it, open Settings → Apps → SkiWithMe → Notifications.';
let notificationsAsked;
const notificationsOffShown = 'weski:notifOffShown';
const notificationsAskTimeout = 30000;
function tellNotificationsOff(notice) {
  try {
    if (localStorage.getItem(notificationsOffShown)) return;
    localStorage.setItem(notificationsOffShown, '1');
  } catch { /* storage blocked: show it */ }
  notice(NOTIFICATIONS_OFF);
}
/** Asks once per app start; resolves when answered (never rejects), telling `notice` once ever if notifications stay off. */
function askNotifications(notice) {
  notificationsAsked ??= trackingNotice.ask().then(r => { if (r && r.enabled === false) tellNotificationsOff(notice); })
    .catch(console.warn);
  return notificationsAsked;
}
export const server = 'written by prepare.mjs';
const bundledFetch = window.fetch.bind(window);
const remoteMaps = bundledFetch('/data/r2.json').then(r => r.json()).then(data => new Set(data.ids));
let mapDB;
function openMaps() {
  if (!mapDB) mapDB = new Promise((resolve, reject) => {
    const request = indexedDB.open('skiwithme-ios-maps', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch(error => { mapDB = undefined; throw error; });
  return mapDB;
}
async function mapFile(path, data) {
  const db = await openMaps();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', data ? 'readwrite' : 'readonly');
    const store = tx.objectStore('files');
    const op = data ? store.put(data, path) : store.get(path);
    tx.oncomplete = () => resolve(op.result);
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
  });
}
function mapResponse(bytes, json) {
  return new Response(bytes, {headers: {'content-type': json ? 'application/json' : 'application/octet-stream'}});
}
const requestTimeout = 10000;
const stravaTimeout = 40000;   // a whole ski day goes up, and our server waits for Strava's answer (worker/strava.js)
const revalidateTimeout = 2500;
function requestBody(body) {
  if (!body) return undefined;
  try { return JSON.parse(body); } catch { return body; }
}
function etagOf(headers = {}) {
  const key = Object.keys(headers).find(name => name.toLowerCase() === 'etag');
  return key ? headers[key] : undefined;
}
window.fetch = async function(input, options = {}) {
  const url = new URL(input instanceof Request ? input.url : input, location.href);
  if (url.protocol !== location.protocol || url.host !== location.host) return bundledFetch(input, options);
  if (url.pathname.startsWith('/api/')) {
    // Pictures (the weather radar) are not JSON: fetch the bytes, as the map files below are (#262)
    if (url.pathname === '/api/radar/img') {
      const result = await CapacitorHttp.get({url: server + url.pathname + url.search, responseType: 'arraybuffer',
        connectTimeout: requestTimeout, readTimeout: requestTimeout});
      const ok = result.status === 200 && typeof result.data === 'string';
      const type = Object.entries(result.headers || {}).find(([name]) => name.toLowerCase() === 'content-type')?.[1] || 'image/png';
      return new Response(ok ? Uint8Array.from(atob(result.data), c => c.charCodeAt(0)) : null,
        {status: ok ? 200 : (result.status === 200 ? 502 : result.status), headers: {'content-type': type}});
    }
    const method = options.method || 'GET', timeout = url.pathname.startsWith('/api/strava/') ? stravaTimeout : requestTimeout;
    const result = await CapacitorHttp.request({url: server + url.pathname + url.search, method,
      headers: options.headers || {}, data: requestBody(options.body), responseType: 'json',
      connectTimeout: requestTimeout, readTimeout: timeout});
    return new Response(result.status === 204 ? null : JSON.stringify(result.data), {status: result.status, headers:{'content-type':'application/json'}});
  }
  const [, prefix, id, name] = url.pathname.split('/');
  // Every file of a mountain kept in R2 comes from the server, so the app shows the same map as the website
  // (tree cover canopy.z8 and the land around it landcover.z8 were once left to the bundle, which lacks them).
  if (prefix !== 'data' || !name || !(await remoteMaps).has(id)) return bundledFetch(input, options);
  const json = name.endsWith('.json');
  const saved = await mapFile(url.pathname);
  const savedBytes = saved?.bytes ?? saved;
  const savedEtag = saved?.etag;
  const headers = savedEtag && options.cache !== 'reload' ? {'If-None-Match': savedEtag} : {};
  const request = CapacitorHttp.get({url: server + url.pathname + url.search, headers, responseType: json ? 'json' : 'arraybuffer',
    connectTimeout: requestTimeout, readTimeout: requestTimeout});
  const keep = async result => {
    const bytes = json ? new TextEncoder().encode(JSON.stringify(result.data)) :
      Uint8Array.from(atob(result.data), c => c.charCodeAt(0));
    await mapFile(url.pathname, {bytes, etag: etagOf(result.headers)});
    return bytes;
  };
  let result;
  try {
    result = savedBytes ? await Promise.race([request, new Promise(resolve => setTimeout(resolve, revalidateTimeout))]) : await request;
  } catch (error) {
    if (savedBytes) return mapResponse(savedBytes, json);
    throw error;
  }
  if (!result) {
    request.then(late => late.status === 200 && keep(late)).catch(console.warn);
    return mapResponse(savedBytes, json);
  }
  if (result.status === 304 && savedBytes) return mapResponse(savedBytes, json);
  if (result.status !== 200) {
    if (savedBytes && result.status >= 500) return mapResponse(savedBytes, json);
    return new Response(null,{status:result.status});
  }
  return mapResponse(await keep(result), json);
};

export class PhoneLocator extends Locator {
  backgroundEnabled = false;
  /** Battery saver (#552, src/battery.js): a position only after this many metres of movement. */
  step = gpsStep(false);
  /** A one-off message for the skier (src/main.js shows it as a toast; set in ios-beta/prepare.mjs). */
  onNotice = () => {};
  setBackground(enabled) {
    if (this.backgroundEnabled === enabled) return;
    this.backgroundEnabled = enabled;
    if (this.watch != null && !this.sim) { const {ask} = this.watch; this.stop(); this.start(ask); }
  }
  setSaver(on) {
    const step = gpsStep(on);
    if (this.step === step) return;
    this.step = step;
    if (this.watch != null && !this.sim) { const {ask} = this.watch; this.stop(); this.start(ask); }
  }
  /** A start that asked nothing counts only once a position arrives, so the skier's next tap can still ask. */
  get active() { return this.sim || Boolean(this.watch?.ask); }
  startIfAllowed() { this.start(false); }
  start(ask = true) {
    if (this.sim || (this.watch && (this.watch.ask || !ask))) return;
    this.stop();
    const token = {ask};
    this.watch = token;
    const fail = error => {
      if (this.watch !== token) return;
      if (!token.ask) { this.stop(); return; }
      this.onError(error.code === 'NOT_AUTHORIZED' ? (ANDROID ? 'Location is blocked. Open Settings → Apps → SkiWithMe → Permissions → Location to enable tracking.' : 'Location is blocked. Open iPhone Settings → SkiWithMe → Location to enable tracking.') : error.message);
      if (error.code === 'NOT_AUTHORIZED') this.stop();
    };
    // In the background on Android, ask for notifications first, so the tracking notification can show.
    const ready = ANDROID && ask && this.backgroundEnabled ?
      Promise.race([askNotifications(m => this.onNotice(m)), new Promise(resolve => setTimeout(resolve, notificationsAskTimeout))]) : Promise.resolve();
    token.promise = ready.then(() => this.watch !== token ? null : background.addWatcher({
      requestPermissions:ask, stale:false, distanceFilter:this.step,
      ...(this.backgroundEnabled ? {backgroundMessage:'Recording your ski session'} : {})
    }, (fix, error) => {
      if (error) { fail(error); return; }
      if (!fix || this.watch !== token) return;
      token.ask = true;
      this.onFix({lat:fix.latitude, lon:fix.longitude, acc:fix.accuracy, alt:fix.altitude ?? NaN, altAcc:fix.altitudeAccuracy ?? null,
        heading:fix.bearing != null && fix.speed > 1 ? fix.bearing * Math.PI / 180 : null,
        speed:fix.speed, t:fix.time ?? Date.now()});
    })).catch(error => { fail(error); if (this.watch === token) this.watch = null; });
  }
  stop() {
    const token = this.watch;
    this.watch = null;
    token?.promise?.then(id => id && background.removeWatcher({id})).catch(console.warn);
  }
}

// ---- Apple in-app purchases (StoreKit 2 through @capgo/native-purchases). The app never shows Paddle: every pass
// bought inside the iPhone app goes through Apple, and our server checks Apple's signed transaction
// (worker/apple.js) before putting the pass on the SkiWithMe account. src/account.js finds this as
// window.SkiWithMeStore.
const PRODUCT = { day: 'app.builtbyroger.skiwithme.day', week: 'app.builtbyroger.skiwithme.week',
  season: 'app.builtbyroger.skiwithme.season', crew: 'app.builtbyroger.skiwithme.crew' };
const planOf = id => Object.keys(PRODUCT).find(k => PRODUCT[k] === id);
const claim = jws => fetch('/api/apple/transaction', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({jws})});

// ---- Google Play billing (the Android app), through the same plugin. Google signs nothing the phone can pass on as
// proof, so the app sends the purchase token and our server asks Google what it is worth (worker/google.js). The
// server, not the phone, then tells Google the pass was delivered (a Day or Week Pass is consumed so another can be
// bought; a Season or Crew Pass is acknowledged): a purchase our server never recorded is refunded by Google.
const PLAY = { day: 'day_pass', week: 'week_pass', season: 'season_pass', crew: 'crew_season_pass' };
const PLAY_BASE_PLAN = 'yearly'; // the base plan id of both subscriptions in the Play Console
const PLAY_SUB = { season: true, crew: true };
const playPlan = id => Object.keys(PLAY).find(k => PLAY[k] === id);
const playType = plan => (PLAY_SUB[plan] ? 'subs' : 'inapp');
const playItems = list => (list || []).filter(p => playPlan(p.productIdentifier) && p.purchaseToken && String(p.purchaseState ?? '1') === '1')
  .map(p => ({google: {plan: playPlan(p.productIdentifier), token: p.purchaseToken}}));
if (ANDROID) window.SkiWithMeStore = {
  name: 'google',
  /** Google's own price for each plan, in the buyer's currency. */
  async prices() {
    const ask = type => NativePurchases.getProducts({productIdentifiers: Object.keys(PLAY).filter(k => playType(k) === type).map(k => PLAY[k]), productType: type})
      .then(r => r.products || []).catch(() => []);
    const all = [...await ask('inapp'), ...await ask('subs')];
    // a subscription comes back named by its base plan, with the product id in planIdentifier
    return Object.fromEntries(all.map(p => [playPlan(p.planIdentifier) || playPlan(p.identifier), p.priceString]).filter(([k, v]) => k && v));
  },
  /** Google's purchase sheet for one plan, tied to the account. Returns {google: {plan, token}} | {cancelled} | {pending}. */
  async buy(plan, accountToken) {
    try {
      const tx = await NativePurchases.purchaseProduct({productIdentifier: PLAY[plan], productType: playType(plan),
        ...(PLAY_SUB[plan] ? {planIdentifier: PLAY_BASE_PLAN} : {}), autoAcknowledgePurchases: false, isConsumable: false,
        ...(accountToken ? {appAccountToken: accountToken} : {})});
      if (tx?.purchaseToken && String(tx.purchaseState ?? '1') !== '1') return {pending: true};
      return tx?.purchaseToken ? {google: {plan, token: tx.purchaseToken}} : {};
    } catch (error) {
      if (error?.code === 'USER_CANCELED' || /cancel/i.test(String(error?.message || error))) return {cancelled: true};
      if (/pending/i.test(String(error?.message || error))) return {pending: true};
      throw error;
    }
  },
  /** Every pass Google Play still holds for this Google account: subscriptions, and one-time passes not yet delivered. */
  async restore() {
    const ask = type => NativePurchases.getPurchases({productType: type}).then(r => r.purchases || []).catch(() => []);
    return playItems([...await ask('inapp'), ...await ask('subs')]);
  },
  /** Google Play's own screen to cancel or change a Season or Crew Pass. */
  manage: () => NativePurchases.manageSubscriptions(),
};
if (ANDROID) NativePurchases.addListener('transactionUpdated', tx => {
  // a payment that was pending (cash, a slow card) and has now gone through
  const [item] = playItems([tx]);
  if (item) fetch('/api/google/purchase', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(item.google)}).catch(console.warn);
}).catch(console.warn);

if (!ANDROID) window.SkiWithMeStore = {
  name: 'apple',
  /** Apple's own price for each plan, in the buyer's currency: {day: '$1.99', ...}. */
  async prices() {
    const {products} = await NativePurchases.getProducts({productIdentifiers: Object.values(PRODUCT)});
    return Object.fromEntries(products.map(p => [planOf(p.identifier), p.priceString]).filter(([k]) => k));
  },
  /** Apple's purchase sheet for one plan, tied to the account by its App Store token.
   *  Returns {jws} | {cancelled} | {pending}. */
  async buy(plan, appAccountToken) {
    try {
      const tx = await NativePurchases.purchaseProduct({productIdentifier: PRODUCT[plan], quantity: 1,
        ...(appAccountToken ? {appAccountToken} : {})});
      return tx?.jwsRepresentation ? {jws: tx.jwsRepresentation} : {};
    } catch (error) {
      const text = String(error?.message || error);
      if (/cancel/i.test(text)) return {cancelled: true};
      if (/pending/i.test(text)) return {pending: true};
      throw error;
    }
  },
  /** Every pass Apple has for this Apple Account (after asking Apple to sync), as signed transactions. */
  async restore() {
    await NativePurchases.restorePurchases();
    const {purchases} = await NativePurchases.getPurchases();
    return (purchases || []).filter(p => planOf(p.productIdentifier) && p.jwsRepresentation).map(p => p.jwsRepresentation);
  },
  /** Apple's own screen to cancel or change a Season or Crew Pass. */
  manage: () => NativePurchases.manageSubscriptions(),
};

// A purchase that finishes later (Ask to Buy approved, a payment confirmed, a renewal seen on the phone) arrives here;
// send it to our server too. Signed out, it is picked up by Restore purchases instead. Apple's server messages
// (/api/apple/notifications) cover the same events, so a miss here is not a loss.
if (!ANDROID) NativePurchases.addListener('transactionUpdated', tx => {
  if (tx?.jwsRepresentation && planOf(tx.productIdentifier)) claim(tx.jwsRepresentation).catch(console.warn);
}).catch(console.warn);

// Age signals (Texas SB 2420 and laws like it; src/agesignal.js). Asked only where the store says the law requires it, so
// nobody else sees a prompt: there Apple and Google share the age range without asking. Any failure (older iOS, an old
// Play Store, the entitlement missing from the signing profile) answers null and the year-of-birth question decides.
window.SkiWithMeAge = {
  async check() {
    let required;
    try { required = (await AgeSignals.getRegulatoryRequirements()).ageAssuranceRequired; }
    catch { return null; }
    if (!required) return null;
    const result = await AgeSignals.requestAgeRange(ANDROID ? undefined : {ageGates: AGE_GATES}).catch(() => null);
    this.minor = minorFromRange(result);   // under 18? (src/main.js, comparing totals)
    return ageFromRange(result);
  },
};

// ---- Apple Watch (#312, docs/WATCH_PLAN.md). The plugin is in the iPhone app only when it was built with the watch app
// (ios-beta/watch/add_watch.py); without it every call fails quietly and nothing is ever sent. src/main.js finds this
// as window.SkiWithMeWatch, sends the watch a small snapshot every few seconds and obeys its buttons.
if (!ANDROID) window.SkiWithMeWatch = new WatchBridge(registerPlugin('SkiWithMeWatch'));

// Store rating (#537): Apple's StoreKit review request or Google Play's In-App Review, never a screen of our own. When
// to ask is decided in src/rateprompt.js; the store then decides whether its pop-up actually shows (Apple at most 3 times
// a year, Google its own limit). Apple shows nothing in TestFlight; Google needs an app installed from Play. On iPhone
// the plugin's promise may not settle when no window is active, so it is given up after a few seconds.
window.SkiWithMeReview = {
  request: () => Promise.race([AppReview.requestReview(), new Promise((_, no) => setTimeout(() => no(new Error('review timeout')), 8000))]),
};

// The picture (#1015, src/daypic.js) and the video (#1026, src/dayvideo.js) of a ski day. Android's web view has no share sheet and cannot save a download, so our
// own small plugin (ios-beta/SharePicturePlugin.java, added by configure_android.py) opens the phone's. The iPhone's web
// view has navigator.share, which src/daypic.js uses by itself.
if (ANDROID) {
  const sharePicture = registerPlugin('SharePicture');
  const PIECE = 1 << 20;   // base64 letters handed over at a time (a multiple of 4): a video is too long for one message
  let last = Promise.resolve();   // one file at a time, so that the pieces of two never mix
  const send = async (data, type) => {
    for (let at = 0; at < data.length; at += PIECE) await sharePicture.add({data: data.slice(at, at + PIECE), type, first: at === 0});
    return sharePicture.share({type});
  };
  window.SkiWithMeShare = {
    /** data: the file in base64, type: image/jpeg or video/mp4. Resolves once the share sheet is open. */
    picture(data, type) { return (last = last.catch(() => {}).then(() => send(data, type))); },
  };
}

// Phone sensors (#552): the barometer, motion activity, the phone's heading and the battery, from our own small plugin
// (ios-beta/PhoneSensorsPlugin.swift and .java, added by configure.py and configure_android.py). src/sensors.js starts
// and stops them; nothing is sent anywhere. Motion activity needs the phone's permission (askMotion: iPhone Motion & Fitness,
// Android physical activity), asked by itself the first time the map tracks the skier (motion sensors are on by default). The heading and battery need no permission.
const phoneSensors = registerPlugin('PhoneSensors');
const SENSOR_METHOD = { baro: 'Baro', activity: 'Activity', heading: 'Heading', battery: 'Battery' };
window.SkiWithMeSensors = {
  /** {baro, activity, heading, battery}: which this phone has. */
  available: () => phoneSensors.available(),
  /** Resolves {granted}: motion activity allowed (iPhone: the barometer too). */
  askMotion: () => phoneSensors.askMotion(),
  /** Starts one kind; each reading goes to cb. Resolves a function that stops it. */
  async start(kind, options, cb) {
    const name = SENSOR_METHOD[kind];
    const handle = await phoneSensors.addListener(kind, cb);
    try { await phoneSensors['start' + name](options || {}); } catch (error) { handle.remove(); throw error; }
    return () => { handle.remove(); return phoneSensors['stop' + name]().catch(console.warn); };
  },
};

// Powder alerts as notifications (#1057, docs/POWDER_ALERTS.md), through @capacitor/push-notifications. Off until an owner
// switches PHONE_PUSH on for the build (ios-beta/prepare.mjs): without it the plugin is not in the app and nothing here exists.
// src/powderalerts.js uses it; the permission is asked only by ask(), when the skier turns the switch on.
const pushBuilt = 'written by prepare.mjs';
export function phonePush(plugin, platform) {
  let asking = null;
  const register = async () => {
    const got = [];
    let timer;
    try {
      return await new Promise((resolve, reject) => {
        timer = setTimeout(() => reject(new Error('no answer from the notification service')), 15000);
        got.push(plugin.addListener('registration', ({value}) => resolve(value)), plugin.addListener('registrationError', ({error}) => reject(new Error(error))));
        Promise.all(got).then(() => plugin.register()).catch(reject);
      });
    } finally {
      clearTimeout(timer);
      for (const handle of got) handle.then(h => h.remove()).catch(() => {});
    }
  };
  return {
    platform,
    permission: async () => (await plugin.checkPermissions()).receive,
    ask: async () => (await plugin.requestPermissions()).receive,
    /** This phone's address for notifications. channel: the name Android shows for them in its settings. */
    async token(channel) {
      if (platform === 'android') await plugin.createChannel({id: 'powder', name: channel, importance: 3});
      return (asking ??= register().finally(() => { asking = null; }));
    },
    stop: () => plugin.unregister(),
    /** cb({id, day}) for each tapped notification; one that started the app arrives here too. */
    onTap(cb) {
      plugin.addListener('pushNotificationActionPerformed', ({notification}) => {
        const {resort, day} = notification?.data || {};
        cb({id: String(resort || ''), day: String(day || '')});
      }).catch(console.warn);
    },
  };
}
if (pushBuilt === 'on') window.SkiWithMePush = phonePush(registerPlugin('PushNotifications'), ANDROID ? 'android' : 'ios');

// Invite links open the installed app (#1089, docs/STORE_RELEASE.md). The phone hands over the whole address; src/joinlink.js
// keeps the group code, and the app shows the "Join a group" box. The address is never logged: its code is the group's key.
const LAUNCH_LINK_READ = 'weski:launchlink';
export const phoneLinks = (app, site, store) => ({
  /** cb() for each invite link: the one that started the app, and those tapped while it is open. */
  onJoin(cb) {
    const open = address => { if (catchPhoneLink(address, site, store)) cb(); };
    app.addListener('appUrlOpen', ({url}) => open(url)).catch(console.warn);
    // the phone keeps answering with the launch link, so a page that loads again in the same app start does not ask
    try { if (store.getItem(LAUNCH_LINK_READ)) return; store.setItem(LAUNCH_LINK_READ, '1'); } catch { /* storage off */ }
    app.getLaunchUrl().then(launch => open(launch?.url)).catch(console.warn);
  },
});
window.SkiWithMeLinks = phoneLinks(App, server, globalThis.sessionStorage);

// Ski days saved as files (#1024, src/dayfilesui.js). Android's web view has no share sheet and cannot save a download, so our
// own small plugin (ios-beta/ShareFilePlugin.java, added by configure_android.py) does; the file crosses in 1 MB pieces.
// The iPhone's web view has navigator.share, which src/dayfilesui.js uses by itself.
if (ANDROID) {
  const shareFile = registerPlugin('ShareFile');
  const PIECE = 3 * 2 ** 18;   // a multiple of 3 bytes, so each piece is whole base64
  const base64 = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  window.SkiWithMeFile = {
    /** Resolves once the share sheet is open. */
    async save(blob, name) {
      for (let at = 0; at < blob.size; at += PIECE) await shareFile.add({name, first: at === 0, data: await base64(blob.slice(at, at + PIECE))});
      await shareFile.share({name});
    },
  };
}

// One ski day to Apple Health (#1056, src/sendday.js), through our own small plugin (ios-beta/HealthPlugin.swift). It is in the
// app only when it was built with the switch APPLE_HEALTH (ios-beta/configure.py); without it the button does not show.
if (!ANDROID && Capacitor.isPluginAvailable('SkiHealth')) {
  const health = registerPlugin('SkiHealth');
  window.SkiWithMeHealth = { save: day => health.save(day) };
}

// The card on the lock screen (#1083, src/livecard.js), through our own small plugin. iPhone: a Live Activity
// (ios-beta/LiveCardPlugin.swift), only in an app built with the switch LOCK_CARD (docs/LOCK_SCREEN.md). Android: the
// notification the app already shows while it records (ios-beta/LiveCardPlugin.java).
if (Capacitor.isPluginAvailable('LiveCard')) {
  const card = registerPlugin('LiveCard');
  // the page was loaded anew: the card of the day before goes, unless nobody is looking (a phone in a pocket cannot start another)
  if (globalThis.document?.visibilityState === 'visible') card.end().catch(console.warn);
  window.SkiWithMeCard = {
    /** Resolves to false when the phone does not show it now; then it is worth trying again. */
    update: async content => (await card.update(content)).shown,
    end: () => card.end().catch(console.warn),
    /** cb('sos' | 'map') for a tapped button; one that started the app arrives here too. */
    onOpen: cb => { card.addListener('open', ({what}) => cb(what)).catch(console.warn); },
  };
}

// Sign in with Apple and Google (#625), through @capgo/capacitor-social-login. src/account.js asks our server for a
// single-use nonce, then calls signIn here; the ID token goes back to our server (worker/signin.js), which checks it.
// iPhone: Apple's own sheet and Google's own sign-in. Android: Google through the phone's Credential Manager; Apple has
// no Android sheet, so its web sign-in opens in a browser tab from our server and comes back to skiwithme://signin with
// a single-use code. The Google client for the iPhone is fixed when the app is built (its address scheme goes into
// Info.plist, ios-beta/configure.py), so the Google button shows only when the server's matches it.
const googleIosBuilt = 'written by prepare.mjs';
const cancelled = error => /cancel|dismiss|closed|1001|12501|no credential/i.test(String(error?.code || '') + ' ' + String(error?.message || error));
// loaded only when a sign-in starts: the plugin reads browser storage as soon as it loads
let socialReady;
const social = () => import('@capgo/capacitor-social-login').then(m => m.SocialLogin);
function socialInit(ids) {
  socialReady ??= social().then(SocialLogin => SocialLogin.initialize({
    ...(ANDROID ? {} : {apple: {clientId: ids.appleServicesId || undefined, redirectUrl: ''}}),
    ...(ids.googleWeb ? {google: {webClientId: ids.googleWeb, ...(ANDROID ? {} : {iOSClientId: ids.googleIos})}} : {}),
  })).catch(error => { socialReady = undefined; throw error; });
  return socialReady;
}
// Connecting Strava (#1056, src/sendday.js, worker/strava.js): its page opens in the phone's own browser sheet and comes back to
// skiwithme://signin. Resolves what came back, or null when the sheet was closed.
window.SkiWithMeStrava = {
  async open(url) {
    try { return new URL((await (await social()).openAuthSession({url, callbackURLScheme: 'skiwithme'})).callbackURL).searchParams; }
    catch (error) { if (cancelled(error)) return null; throw error; }
  },
};
window.SkiWithMeSignIn = {
  /** Whether this app can offer the provider with the server's ids (src/account.js providerWays). */
  can(provider, ids = {}) {
    if (provider === 'apple') return true;
    return Boolean(ids.googleWeb) && (ANDROID || (Boolean(ids.googleIos) && ids.googleIos === googleIosBuilt));
  },
  /** Returns {idToken, code} | {handoff} | {cancelled} | {error}. */
  async signIn(provider, nonce, ids = {}, mode = 'in') {
    try {
      if (provider === 'apple' && ANDROID) {
        const url = `${server}/api/auth/web/apple?app=1&n=${encodeURIComponent(nonce)}${mode === 'add' ? '&mode=add' : ''}`;
        const {callbackURL} = await (await social()).openAuthSession({url, callbackURLScheme: 'skiwithme'});
        const back = new URL(callbackURL).searchParams;
        if (back.get('auth')) return {handoff: back.get('auth')};
        return back.get('signin') === 'cancelled' ? {cancelled: true} : {error: back.get('signin') || 'failed'};
      }
      await socialInit(ids);
      const SocialLogin = await social();
      if (provider === 'apple') {
        const {result} = await SocialLogin.login({provider: 'apple', options: {scopes: ['email'], nonce}});
        return {idToken: result?.idToken, code: result?.authorizationCode || result?.accessToken?.token};
      }
      const {result} = await SocialLogin.login({provider: 'google', options: {nonce, scopes: ['email'], forcePrompt: true}});
      return {idToken: result?.idToken};
    } catch (error) {
      if (cancelled(error)) return {cancelled: true};
      throw error;
    }
  },
};
