// The check that values put into HTML are escaped (tools/escape_rule.mjs, run by `npm run lint`).
import { describe, it, expect } from 'vitest';
import { Linter } from 'eslint';
import escape from '../tools/escape_rule.mjs';

const found = (code) => new Linter().verify(code, [{
  plugins: { weski: { rules: { escape } } }, rules: { 'weski/escape': ['error', { trusted: ['levelName', 'ctx.back'] }] },
}]).map((m) => (m.ruleId === 'weski/escape' ? m.message.split('" goes')[0].slice(1) : m.message));

const UNSAFE = {
  'straight into a template': ['const f = (m) => `<b>${m.name}</b>`;', 'm.name'],
  'in an attribute': ['const f = (m) => `<b title="${m.name}">x</b>`;', 'm.name'],
  'behind a condition': ["const f = (m) => `<b>${m.on ? m.name : ''}</b>`;", 'm.name'],
  'as a fallback': ["const f = (m) => `<b>${m.name || 'Friend'}</b>`;", 'm.name'],
  'by way of a variable': ["export function f(m) { let s = 'Hi'; s = m.name; return `<b>${s}</b>`; }", 's'],
  'by way of a function in the file': ['const label = (m) => m.name; const f = (m) => `<b>${label(m)}</b>`;', 'label(m)'],
  'through a parameter, when one caller hands over raw text': ["const row = (x) => `<b>${x}</b>`; row('a'); export const f = (m) => row(m.name);", 'x'],
  'inside a translated phrase': ["import { t } from './i18n.js'; const f = (m) => `<b>${t('Hi {0}', m.name)}</b>`;", "t('Hi {0}', m.name)"],
  'in a list': ["const f = (list) => `<ul>${list.map((m) => m.name).join('')}</ul>`;", "list.map((m) => m.name).join('')"],
  'pushed onto a list first': ["export function f(m) { const a = []; a.push(m.name); return `<p>${a.join(' ')}</p>`; }", "a.join(' ')"],
  'joined with +': ["const f = (m) => '<b>' + m.name + '</b>';", 'm.name'],
  'written to the page': ['export const f = (el, m) => { el.innerHTML = m.name; };', 'm.name'],
  'inserted into the page': ["export const f = (el, m) => el.insertAdjacentHTML('beforeend', m.name);", 'm.name'],
  'from another file that is not on the list': ["import { runName } from './rating.js'; const f = () => `<b>${runName()}</b>`;", 'runName()'],
  'marked without a reason': ['const f = (m) => `<b>${/* safe: */ m.name}</b>`;', 'm.name'],
  'in two variables that feed each other': ["export function f(m) { let a = '', b = ''; b = a; a = b + m.name; return `<i>${a}</i><b>${b}</b>`; }", 'a', 'b'],
};
const SAFE = {
  'escaped': "import { esc } from './safetext.js'; const f = (m) => `<b title=\"${esc(m.name)}\">${esc(m.name)}</b>`;",
  'a number or true/false': 'const f = (m) => `<b aria-pressed="${!!m.on}">${+m.n} ${m.list.length} ${Math.round(m.x)} ${m.x.toFixed(1)}</b>`;',
  'our own words': "const NAMES = { a: 'One' }; const f = (m) => `<b class=\"${m.on ? 'on' : ''}\">${NAMES[m.k]}</b>`;",
  'other checked HTML': "import { esc } from './safetext.js'; const row = (m) => `<li>${esc(m.name)}</li>`; const f = (l) => `<ul>${l.map(row).join('')}</ul>`;",
  'named in the settings': "import { levelName } from './rating.js'; const f = (ctx) => `<b>${levelName(1)}${ctx.back('x')}</b>`;",
  'marked with a reason': 'const f = (m) => `<b>${/* safe: drawn by us */ m.svg}</b>`;',
  'text that is not HTML': 'const f = (el, m) => { el.textContent = `Hi ${m.name}`; };',
};

describe('the check for unescaped values in HTML', () => {
  it.each(Object.entries(UNSAFE))('catches a value %s', (_, [code, ...what]) => expect(found(code)).toEqual(what));
  it.each(Object.entries(SAFE))('leaves alone: %s', (_, code) => expect(found(code)).toEqual([]));
});
