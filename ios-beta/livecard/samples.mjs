/* global console, process */
// Sample cards for the pictures the iPhone build takes of itself (LiveCardPlugin.swift, demo). Printed as one line of JSON.
//   node samples.mjs [watch]     watch: the samples for the small card in the Apple Watch's Smart Stack; the last is shown as an old one
import { cardContent } from '../../src/livecard.js';
import { useTable } from '../../src/i18n.js';
import de from '../../src/i18n/de.js';

const now = Date.now(), mi = 1609.34;
const fmt = { vert: (m) => [Math.round(m * 3.28084).toLocaleString('en-US'), 'ft'], dist: (m) => [(m / mi).toFixed(1), 'mi'], distText: (m) => `${(m / mi).toFixed(1)} mi`, age: (s) => `${Math.round(s / 60)}m ago` };
const friend = (name, avatar, color, miles, o = {}) => ({ id: name, name, avatar, color, x: miles * mi, y: 0, has: true, inBounds: true, stale: false, age: 5, pos: { st: 'ski' }, ...o });
const friends = [friend('Mia', 'girl-ski', '#ff2d92', 0.3), friend('Leo', 'boy-board', '#34c759', 0.8, { pos: { st: 'lift' } }), friend('Sam', 'boy-ski', '#ff9f0a', 0.5, { stale: true, age: 720 }), friend('Ana', 'girl-board', '#0a84ff', 0, { has: false })];
const card = (o) => cardContent({ now, start: now - 134 * 60000, mountain: 'Jay Peak', stats: { runCount: 11, vert: 4343, skiDist: 16.8 * mi, state: 1 }, here: { run: { name: 'Vermonter', d: 1 } }, ride: null,
  resort: { scheme: 'us' }, me: { x: 0, y: 0 }, kidPhone: false, showFriends: true, friends: [], meet: null, toMeet: false, ...o }, fmt);
const phone = () => [
  card({}),
  card({ here: { lift: { name: 'Jet Triple Chair', dur: 480 } }, ride: { frac: 0.45, down: false } }),
  card({ friends: [...friends, friend('Zoe', 'girl-ski', '#ffd60a', 0, { has: false })] }),
  card({ friends, meet: { name: 'Tram Haus Lodge', by: 'Mia', at: now - 60000, x: 0.6 * mi, y: 0 } }),
  card({ here: { run: { name: 'Green Mountain Boys', d: 2 } } }),
];
const watch = () => {
  const long = { here: { lift: { name: 'Green Mountain Flyer Express', dur: 480 } }, ride: { frac: 0.45, down: false } };
  const english = [card({}), card(long), card({ friends }), card({ friends, meet: { name: 'Tram Haus Lodge', by: 'Mia', at: now - 60000, x: 0.6 * mi, y: 0 } })];
  useTable('de', de);
  return [...english, card(long), card({ friends: [friends[2]] }), card({ here: { run: { name: 'Green Mountain Boys', d: 2 } } })];
};
console.log(JSON.stringify(process.argv[2] === 'watch' ? watch() : phone()));
