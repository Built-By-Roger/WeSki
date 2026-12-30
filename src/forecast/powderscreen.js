// The Forecast's "Powder alerts" screen (issue #1020, docs/POWDER_ALERTS.md): the switch, the amount of snow, the mountains and
// the evening notification. What the switches do is in src/powderalerts.js.
import { t } from '../i18n.js';
import { PHONE } from '../platform.js';
import { AMOUNTS } from '../powder.js';
import { esc } from './text.js';

const WHY = {
  sign_in: 'Sign in first: the notification needs an account.',
  no_mountain: 'Pick at least one mountain first.',
  denied: 'Notifications are blocked for SkiWithMe. Allow them in your phone’s or browser’s settings, then switch this on again.',
  failed: 'That did not work. Check your connection and try again.',
};

/** ctx: {host(), back, offlineBanner, nameOf, list(): mountains that can be followed, focusSel}. */
export function createPowderScreen(ctx) {
  const H = () => ctx.host(), P = () => H().powder;
  let why = '', busy = false;

  const toggle = (id, on, title, sub, attrs = '') => `<div class="rowf"><div class="grow"><b id="${id}-t">${title}</b>${sub ? `<div class="sub" id="${id}-d">${sub}</div>` : ''}</div><label class="switch"><input type="checkbox" id="${id}" aria-labelledby="${id}-t"${sub ? ` aria-describedby="${id}-d"` : ''} ${on ? 'checked' : ''} ${attrs} /><i></i></label></div>`;

  const options = (picked) => {
    const units = H().units(), inch = units === 'imperial';
    return (AMOUNTS[units] ?? AMOUNTS.metric).map((cm) => `<option value="${+cm}" ${cm === picked ? 'selected' : ''}>${Math.round(inch ? cm / 2.54 : cm)} ${inch ? 'in' : 'cm'}</option>`).join('');
  };

  function mountains(s) {
    const list = ctx.list();
    if (!list.length) return `<p class="sub">${t('Add a mountain to your Forecast list first. Pins you dropped yourself cannot be followed.')}</p><button class="btn alt" data-act="fc-add">${t('Add a mountain')}</button>`;
    return `<ul class="fc-pwlist" role="list">${list.map((r, i) => `<li><label class="check"><input type="checkbox" id="fc-pw-m${i}" data-m="${esc(r.id)}" ${s.ids.includes(r.id) ? 'checked' : ''} /> <span translate="no">${esc(ctx.nameOf(r))}</span></label>${s.ids.includes(r.id) ? `<select class="field" id="fc-pw-a${i}" data-amount="${esc(r.id)}" aria-label="${esc(t('Least new snow for {0}', ctx.nameOf(r)))}">${options(P().amountOf(r.id))}</select>` : ''}</li>`).join('')}</ul>
      ${s.ids.length ? '' : `<p class="note">${t('Pick at least one mountain.')}</p>`}`;
  }

  function push(s) {
    const add = !PHONE && H().addToHome?.();
    if (add) return `<div class="card"><p class="sub">${t('On an iPhone, evening notifications work when SkiWithMe is on your home screen: tap Share, then “Add to Home Screen”.')}</p></div>`;
    if (!P().offered()) return '';
    return `<div class="card">${toggle('fc-pw-push', s.push, t('Notification the evening before'), t('Sent between 6 and 9 pm at the mountain, also when the app is closed. Your phone asks for permission first.'), busy ? 'disabled' : '')}
      <p id="fc-pw-err" class="fc-error" role="alert">${why ? t(WHY[why]) : ''}</p>${why === 'sign_in' ? `<button class="btn alt" data-act="fc-powder-signin">${t('Sign in')}</button>` : ''}
      <p class="note">${P().app ? t('While it is on, our server keeps this phone’s notification address, your mountains and their names, the amount, and the app’s language and units. Switch it off and they are deleted. {0} delivers the message and can read it.', P().app === 'ios' ? 'Apple' : 'Google') : t('While it is on, our server keeps this device’s notification address, your mountains and the amount. Switch it off and they are deleted.')}</p></div>`;
  }

  function sheet() {
    const s = P().state();
    return [t('Powder alerts'), `${ctx.back('fc-home', 'Forecast')}${ctx.offlineBanner()}
      <div class="card">${toggle('fc-pw-on', s.on, t('Tell me when fresh snow is coming'), t('One message for each snowfall, the evening before. Without the notification it shows when you open the app.'))}</div>
      ${s.on ? `<div class="card"><label class="lbl" for="fc-pw-cm">${t('New snow by 9 am the next morning, at least')}</label><select class="field" id="fc-pw-cm">${options(s.cm)}</select><p class="note">${t('For all your mountains. Some get more snow than others: give one its own amount beside its name.')}</p>
        <h3 id="fc-pw-h">${t('Mountains on your list')}</h3><div role="group" aria-labelledby="fc-pw-h">${mountains(s)}</div></div>${push(s)}` : ''}
      <p class="fc-note">${t('Counted over 24 hours at the summit. A forecast can be wrong, and it does not know whether the lifts run: check with the resort.')}</p>`, false];
  }

  function onClick(act) {
    if (act === 'fc-powder') { why = ''; H().open('fcpowder'); return true; }
    if (act === 'fc-powder-signin') { why = ''; H().open('pass'); return true; }
    return false;
  }

  function onInput(el, type) {
    if (!el.id.startsWith('fc-pw-')) return false;
    if (type !== 'change') return true;
    const redraw = () => { ctx.focusSel(`#${el.id}`); H().render(); };
    if (el.id === 'fc-pw-on') { why = ''; P().setOn(el.checked); redraw(); }
    else if (el.id === 'fc-pw-cm') { P().setAmount(+el.value); redraw(); }
    else if (el.dataset.amount) { P().setAmount(+el.value, el.dataset.amount); redraw(); }
    else if (el.id === 'fc-pw-push') {
      busy = true;
      why = '';
      P().setPush(el.checked).then((r) => { why = r; }).finally(() => { busy = false; redraw(); });
    } else if (el.dataset.m) {
      if (!P().follow(el.dataset.m, el.checked)) { el.checked = false; H().toast(t('10 mountains at most.')); return true; }
      if (why === 'no_mountain') why = '';
      redraw();
    }
    return true;
  }

  return { sheet, onClick, onInput };
}
