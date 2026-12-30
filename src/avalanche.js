// The official avalanche danger level (issue #1055), on the weather sheet and the Forecast tab's day view. Free for
// everyone, never behind the pass. The server passes on the official bulletin (worker/avalanche.js); nothing here works a
// level out, and none is shown once its bulletin has ended. Where we may not show the level there is only a link.
import { t, getLang } from './i18n.js';
import { esc } from './safetext.js';

const FRESH_MS = 10 * 60e3, RETRY_MS = 60e3;
const HEAD = () => `<h3>${t('Avalanche danger')}</h3>`;
const link = (url, text) => `<a class="av-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;

const LEVEL = ['No level given', 'Level 1 of 5: low', 'Level 2 of 5: moderate', 'Level 3 of 5: considerable', 'Level 4 of 5: high', 'Level 5 of 5: very high'];
const PART = { earlier: 'first part of the day', later: 'later in the day' };

const inLang = (langs) => (langs.includes(getLang()) ? getLang() : langs[0]);
const albina = (region) => `/bulletin/latest?region=${encodeURIComponent(region)}`;
const EUREGIO = { de: 'https://lawinen.report', it: 'https://valanghe.report' };
/** Who wrote a region's bulletin, under what licence, and where the whole text is (and the home page, where the licence asks for that link). The first matching start wins. */
const WRITERS = [
  ['CH', 'WSL Institute for Snow and Avalanche Research SLF', 'CC BY 4.0', () => `https://whiterisk.ch/${inLang(['en', 'de', 'fr', 'it'])}/conditions`, 'https://www.slf.ch'],
  ['NO', 'Norwegian Avalanche Warning Service, www.varsom.no', 'NLOD', () => 'https://www.varsom.no/en/avalanches/avalanche-warnings/'],
  ['AT-07', 'Avalanche Warning Service of the Province of Tyrol', 'CC BY 4.0', (r) => (EUREGIO[getLang()] ?? 'https://avalanche.report') + albina(r)],
  ['IT-32-BZ', 'Avalanche Warning Service of the Autonomous Province of Bolzano', 'CC BY 4.0', (r) => (EUREGIO[getLang()] ?? 'https://avalanche.report') + albina(r)],
  ['IT-32-TN', 'Avalanche Warning Service of the Autonomous Province of Trento', 'CC BY 4.0', (r) => (EUREGIO[getLang()] ?? 'https://avalanche.report') + albina(r)],
  ['AT-02', 'Avalanche Warning Service Carinthia, Office of the Carinthian Provincial Government', 'CC BY 4.0', () => 'https://lawinen.report/'],
  ...[['IT-21', 'Arpa Piemonte'], ['IT-23', 'Regione Autonoma Valle d’Aosta'], ['IT-25', 'ARPA Lombardia'], ['IT-34', 'ARPA Veneto'], ['IT-36', 'Regione Autonoma Friuli Venezia Giulia']]
    .map(([start, name]) => [start, `${name}, AINEVA`, 'CC BY 4.0', (r) => (getLang() === 'it' ? 'https://bollettini.aineva.it' : 'https://bollettini-en.aineva.it') + albina(r)]),
];
export const writerOf = (region) => WRITERS.find(([start]) => String(region).startsWith(start)) ?? null;

// The official bulletin's own site, for the places where we show no level or have none right now. Every address was opened
// on 2026-12-30 (docs/FORECAST_SOURCES.md, "Avalanche bulletins"). Matched on the mountain's "region, country".
const AINEVA = ['AINEVA', 'https://bollettini.aineva.it/'], MF = 'https://meteofrance.com/meteo-montagne/';
const SITES = [
  [/Switzerland|Liechtenstein$/, 'SLF', 'https://whiterisk.ch/en/conditions'],
  [/Norway$/, 'Varsom', 'https://www.varsom.no/en/avalanches/avalanche-warnings/'],
  [/^(Tyrol|Carinthia), Austria$|^(Bolzano|Trento).*, Italy$/, 'avalanche.report', 'https://avalanche.report/'],
  [/^(Valle D'Aosta|Turin|Cuneo|Verbano|Vercelli|Biella|Sondrio|Bergamo|Brescia|Lecco|Como|Belluno|Vicenza|Udine|Pordenone|Gorizia|Varese|Alessandria).*, Italy$/i, ...AINEVA],
  [/^Salzburg, Austria$/, 'Lawinenwarndienst Salzburg', 'https://lawine.salzburg.at/'],
  [/^Styria, Austria$/, 'Lawinenwarndienst Steiermark', 'https://lawine-steiermark.at/'],
  [/^Vorarlberg, Austria$/, 'Lawinenwarndienst Vorarlberg', 'https://warnung.vorarlberg.at/'],
  [/^Lower Austria, Austria$/, 'Lawinenwarndienst Niederösterreich', 'https://www.lawinenwarndienst-niederoesterreich.at/'],
  [/^Upper Austria, Austria$/, 'Lawinenwarndienst Oberösterreich', 'https://www.land-oberoesterreich.gv.at/lawinenwarndienst.htm'],
  [/^Bavaria, Germany$/, 'Lawinenwarndienst Bayern', 'https://lawinenwarndienst.bayern.de/', (p) => p.lat < 47.9],
  [/^(Savoie|Haute-Savoie|Isère), France$/, 'Météo-France', `${MF}alpes-du-nord/risques-avalanche`],
  [/^(Hautes-Alpes|Alpes-Maritimes|Alpes-de-Haute-Provence), France$/, 'Météo-France', `${MF}alpes-du-sud/risques-avalanche`],
  [/^(Ariège|Pyrénées-Orientales|Haute-Garonne|Hautes-Pyrénées|Pyrénées-Atlantiques|Aude), France$/, 'Météo-France', `${MF}pyrenees/risques-avalanche`],
  [/^(Highland|Aberdeenshire), (GB|United Kingdom)$/, 'Scottish Avalanche Information Service', 'https://www.sais.gov.uk/'],
  [/^(Jamtland|Vasterbotten|Norrbotten).*, Sweden$/, 'Lavinprognoser.se', 'https://www.lavinprognoser.se/en/'],
  [/, Slovakia$/, 'laviny.sk', 'https://www.laviny.sk/'],
  [/, (IS|Iceland)$/, 'Icelandic Meteorological Office', 'https://en.vedur.is/avalanches/forecast/'],
  [/^(Washington|Oregon|California|Nevada|Idaho|Montana|Wyoming|Utah|Colorado|New Mexico|Arizona|Alaska|New Hampshire)\b.*, (USA|United States)$/, 'Avalanche.org', 'https://avalanche.org/'],
  [/^(British Columbia|Alberta|Yukon), Canada$/, 'Avalanche Canada', 'https://avalanche.ca/map'],
  [/^(Canterbury|Otago|Tasman|Marlborough|Manawatu-Wanganui|Taranaki) Region, New Zealand$/, 'New Zealand Avalanche Advisory', 'https://www.avalanche.net.nz/'],
];
/** { name, url } of the official site for a mountain, or null. A map's region ends with its country; the forecast list keeps it apart. */
export function officialSite(place) {
  const where = [place?.region, place?.country].filter(Boolean).join(', ');
  const s = SITES.find(([re, , , also]) => re.test(where) && (!also || also(place)));
  return s ? { name: s[1], url: s[2] } : null;
}

/** Is the mountain near a service whose level we may show? Rough boxes (the Alps, Norway); the server knows the exact regions. */
export const asks = (p) => !p?.pin && /^[a-z0-9-]{2,60}$/.test(p?.id ?? '')
  && ((p.lat > 44 && p.lat < 47.9 && p.lon > 5.9 && p.lon < 15.1) || (p.lat > 57.5 && p.lat < 81 && p.lon > 4 && p.lon < 31.5));

const okHeight = (h) => h === null || h === 'treeline' || (Number.isInteger(h) && h >= 0 && h <= 9999);
const okRating = (r) => Number.isInteger(r?.level) && r.level >= 0 && r.level <= 5 && okHeight(r.above) && okHeight(r.below);
/** The server's answer, checked: a bulletin with anything odd in it counts as one without a level. */
export function validBulletins(body) {
  if (!Array.isArray(body?.bulletins)) return null;
  return body.bulletins.filter((b) => writerOf(b?.region)).slice(0, 2).map((b) => {
    const good = Array.isArray(b.ratings) && b.ratings.length > 0 && b.ratings.length <= 8 && b.ratings.every(okRating) && b.to > b.from && typeof b.name === 'string';
    return good ? b : { region: b.region };
  });
}

const known = new Map();   // mountain id -> { at, bulletins (null: failed), loading }; never kept on the phone
const slots = new Map();   // mountain id -> how to draw its card now

async function load(id) {
  known.set(id, { ...known.get(id), loading: true });
  let bulletins = null;
  try {
    const res = await fetch(`/api/avalanche/${id}`);
    if (res.ok) bulletins = validBulletins(await res.json());
  } catch { /* offline or no answer: "not available" below */ }
  known.set(id, { at: Date.now(), bulletins, failed: !bulletins });   // a failed look drops the level we had
  redraw(id);
  const ends = Math.min(...(known.get(id).bulletins ?? []).map((b) => b.to ?? Infinity)) - Date.now();
  if (ends > 0 && ends < 2 ** 31) setTimeout(redraw, ends + 1000, id);   // a sheet left open does not keep an old level
}

function redraw(id) {
  for (const el of document.querySelectorAll('[data-av]')) if (el.dataset.av === id && slots.has(id)) el.innerHTML = /* safe: avalancheCard escapes every value */ slots.get(id)();
  drawn();
}

const localDay = (ms, timeZone) => new Date(ms).toLocaleDateString('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });

function bulletinHtml(b, place, { height, locale }, now) {
  const [, writer, licence, page, home] = writerOf(b.region);
  if (!b.ratings || b.to <= now) return `<p>${t('The official level is not available right now. Check the official bulletin before you leave the marked runs.')}</p><p>${link(page(b.region), t('Official bulletin: {0}', writer))}</p>`;
  const when = (ms) => new Date(ms).toLocaleString(locale, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: place.tz || undefined });
  const at = (h, metres, trees) => (h === null ? '' : h === 'treeline' ? t(trees) : t(metres, height(h)));
  const rows = b.ratings.map((r) => {
    const where = [at(r.above, 'Above {0}', 'Above the treeline'), at(r.below, 'Below {0}', 'Below the treeline')].filter(Boolean).join(' · ') || t('All heights');
    return `<li><b class="av-lv l${+r.level}" aria-hidden="true">${+r.level || '–'}</b><span><b>${t(LEVEL[r.level])}</b><small>${esc(where)}${PART[r.part] ? ` · ${t(PART[r.part])}` : ''}</small></span></li>`;
  }).join('');
  return `<p class="av-area">${t('Area: {0}', `<b translate="no">${esc(b.name)}</b>`)}</p><ul class="av-rows" role="list">${rows}</ul>
    ${b.ratings.some((r) => r.level === 0) ? `<p>${t('The official service gives no level for this area right now. That does not mean it is safe.')}</p>` : ''}
    <p>${esc(t('Valid from {0} until {1}', when(b.from), when(b.to)))}</p>
    <p>${link(page(b.region), t('Full bulletin'))}</p>
    <p data-info="avalanche"><b>${t('Avalanche danger')}:</b> ${t('From the official bulletin by {0} ({1}). We show its danger level only.', home ? `<a href="${esc(home)}" target="_blank" rel="noopener noreferrer">${esc(writer)}</a>` : esc(writer), `<a href="/legal/credits#avalanche" target="_blank" rel="noopener noreferrer">${esc(licence)}</a>`)}</p>`;
}

/**
 * The card's HTML. state: { bulletins, loading } or undefined; opts: { height(m) → text, locale, date } where `date` is the
 * Forecast tab's day ("YYYY-MM-DD"): another day than today shows the card only when a bulletin reaches into it.
 */
export function avalancheCard(place, state, opts, now = Date.now()) {
  const list = state?.bulletins ?? [], today = localDay(now, place.tz || undefined);
  if (opts.date && opts.date !== today && (opts.date < today || !list.some((b) => b.ratings && b.to > now && localDay(b.from, place.tz || undefined) <= opts.date && localDay(b.to, place.tz || undefined) >= opts.date))) return '';
  const site = officialSite(place);
  const siteLink = site ? `<p>${link(site.url, t('Official bulletin: {0}', site.name))}</p>` : '';
  const rule = `<p class="av-rule">${t('For terrain outside the marked runs. On the mountain, the resort’s signs and ski patrol decide.')}</p>`;
  let body;
  if (list.length) body = list.map((b) => `<div class="av-one">${bulletinHtml(b, place, opts, now)}</div>`).join('');
  else if (!site) return '';
  else if (state?.loading) body = `<p>${t('Loading the official avalanche level…')}</p>${siteLink}`;
  else if (state?.failed) body = `<p>${t('The official level is not available right now. Check the official bulletin before you leave the marked runs.')}</p>${siteLink}`;
  else body = `<p>${t('We do not show the level for this area. Read the official bulletin before you leave the marked runs.')}</p>${siteLink}`;
  return `<div class="card av-card">${HEAD()}${body}${rule}</div>`;
}

/** What to do after a card was drawn again: main.js moves its credit to the bottom of the panel. */
let drawn = () => {};
export const onAvalancheDrawn = (cb) => { drawn = cb; };

/** The card in its place on a sheet: asks the server when needed and fills itself in when the answer comes. */
export function avalancheSlot(place, opts) {
  if (!place?.id || place.pin) return '';
  const s = known.get(place.id);
  if (asks(place)) {
    if (!s || (!s.loading && Date.now() - s.at > (s.failed ? RETRY_MS : FRESH_MS))) load(place.id);
    slots.set(place.id, () => avalancheCard(place, known.get(place.id), opts));
  }
  return `<div data-av="${esc(place.id)}" aria-live="polite">${/* safe: avalancheCard escapes every value */ avalancheCard(place, known.get(place.id), opts)}</div>`;
}
