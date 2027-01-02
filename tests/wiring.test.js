// main.js is wired to the tested modules (#327). The rules themselves are tested where they live; main.js cannot run
// here, so this reads its text, without comments, spacing or trailing commas, to see that it still calls them.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const code = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/^\s*\/\*[\s\S]*?\*\//gm, '').replace(/(^|\s)\/\/.*$/gm, '');
const tight = (s) => s.replace(/\s+/g, '').replace(/"/g, "'").replace(/,(?=[)\]}])/g, '');
const src = code('src/main.js'), main = tight(src);
/** The source from `from` up to `to` (a whole function by default). */
const part = (from, to = '\n}\n') => {
  const i = src.indexOf(from), j = src.indexOf(to, i);
  if (i < 0 || j < 0) throw new Error(`not found in src/main.js: ${from}`);
  return tight(src.slice(i, j));
};

describe('main.js is wired to the tested modules', () => {
  it('directions data: the address comes from graphUrl', () => {
    expect(part('function fetchGraph(')).toContain('fetch(graphUrl(id),');
    expect(main).not.toContain('graph.json');
  });
  it('directions never ask for a pass; only their voice does (owner, 2026-12-31)', () => {
    for (const f of ['async function needRouter(', 'async function startNav(', 'function recalcNav(', 'async function proposeMeet(']) expect(part(f), f).not.toMatch(/hasPass|upsell\(/);
    expect(part('function speakNav(')).toMatch(/if\(voiceOn\(\)\)speaker\.sayAll\(guide\.update\(/);
    expect(main).toContain('voiceOn=()=>S.voice&&voiceAllowed()');
    expect(part('async function switchVoice(')).toContain("if(on&&!voiceAllowed()){upsell('voice');return;}");
    expect(part('async function askGroupVoice(')).toMatch(/\{url,headers\}=voiceRequest\(S\.place\.id,\{.*fetch\(url,\{headers/);
  });
  it('the group only ever gets the look a skier may show', () => {
    expect(main).toMatch(/sentProfile=\(nick\)=>\(\{\.\.\.S\.profile,avatar:myAvatar\(\)/);
    expect(part('async function joinGroup(')).toContain('newGroupClient(code,sentProfile(kidNick),');
    for (const [, arg] of main.matchAll(/client\.updateProfile\((.{12})/g)) expect(arg).toBe('sentProfile(');
    expect(part('function lookChanged(')).toContain('c.updateProfile({...c.profile,avatar})');
    for (const f of ['function watchPassEnd(', 'function setSimFree(']) expect(part(f), f).toContain('lookChanged()');
  });
  it('timer: nothing returns before renderChrome, which runs hidden too', () => {
    const f = part('function tick('), chrome = f.search(/if\(due\.chrome\)\{?renderChrome\(\)/);
    expect(f).toContain('due=ticksDue(ticks,shown,!!S.nav)');
    expect(chrome).toBeGreaterThan(0);
    expect(f.slice(0, chrome)).not.toContain('return');
  });
  it('pass sheet: "See plans" in the pop-up about spoken directions leads to the same explanation', () => {
    expect(part('function upsell(')).toContain('data-act=\'up-plans\'data-why=\'${esc(why)}\'');
    expect(part('function sheetPass(')).toMatch(/constreason=\{[^;]*voice:UPSELL\.voice\[1\],[^;]*\}\[why\];/);
  });
  it('saved days, their replays and creating a group never ask for a pass (owners, 2026-12-29)', () => {
    for (const f of ['async function renderDayList(', 'function sheetHistory(', 'function sheetSession(', 'async function startFamilyGroup(']) expect(part(f), f).not.toMatch(/hasPass|upsell\(/);
    for (const [a, b] of [["case 'create-group'", "case 'family-agree'"], ["case 'replay'", "case 'play-close'"]]) expect(part(a, b), a).not.toMatch(/hasPass|upsell\(/);
  });
  it('group closures: always sent with the map stamp, taken only when takeClosures says so', () => {
    expect(main.match(/client\.setClosures\(/g)).toHaveLength(2);
    expect(part('function joinGroup(')).toContain('client.setClosures(...sharedClosures(S.closures,S.resort))');
    expect(part('function setClosures(')).toContain('client.setClosures(...sharedClosures(set,S.resort))');
    expect(part('function joinGroup(')).toMatch(/if\(takeClosures\(S\.resort,st,S\.closures,first\)\)\{?setClosures\(/);
  });
  it('group code: checked before anything connects', () => {
    expect(part('function joinGroup(')).toMatch(/code=groupCode\(code\);if\(!code\)\{.*?return;?\}.*newGroupClient\(/);
    expect(part('function startJoinGo(')).toMatch(/if\(!groupCode\(code\)\)\{?return.*fetch\(/);
  });
  it('map reports: simulated positions are marked, and a reply carries no run number', () => {
    expect(part('function extrasContext(')).toContain('simulated:S.testMode');
    expect(part("case 'report-send'", "case 'report-dup-ok'")).toContain('...reportExtras(p,tg.on,extrasContext())');
    const reply = part("case 'report-reply'", "case 'safety-ok'");
    expect(reply).toContain('extras=replyExtras(p,tg.on,extrasContext())');
    expect(reply).not.toMatch(/reportExtras|\brun:|\.run\b|near:/);
  });
  it('leaving a mountain, pocket mode, the testing switches and the steps', () => {
    expect(part('function leaveResort(')).toContain('awaitcloseDay(S,save,{');
    expect(main).toContain('POCKET=pocketOffered()');
    expect(main).toMatch(/if\(!POCKET\)\{?removePocket\(document\)/);
    const state = part('const S = {', '\n};\n');
    expect(state).toContain('testMode:savedTestMode(prefs)');
    expect(state).toContain('simFree:savedSimFree()');
    expect(part('function stepIcon(')).toContain('stepColor(s.kind)');
    expect(part('function stepIcon(')).toContain("s.kind==='lift'?(s.down?'↓':'↑')");
    expect(main).toContain('nav.over=overWarning(S.resort,r,S.maxDiff,fmtDist)');
    expect(part('function sheetSteps(')).toContain('stepLevel(S.resort,s)');
  });
  it('opening the app again in a group: sharing waits for a tap, and location is asked for only then', () => {
    expect(part('async function boot(')).toContain("saved=reopened(prefs.get('group',null),!!back);if(saved)prefs.set('group',saved);");
    expect(part('async function boot(')).toContain('joinGroup(saved.code,saved.sharing,true,saved.resume,saved.nick?{nick:saved.nick}:null)');
    expect(main).toContain('startCrumbs(resumeOffered())');
    expect(part('function startSession(')).toContain("ensureLocation(kind==='group'&&resumeOffered())");
    expect(part('async function recoverSession(')).toContain('ensureLocation(resumeOffered())');
    expect(part('async function endSession(')).toContain('if(!leaving)startCrumbs(quiet);');
    expect(part('function ensureLocation(')).toContain('if(quiet){const{loc}=S;loc.startIfAllowed(()=>S.loc===loc&&needsLocation());return;}');
    expect(part('function renderChrome(')).toContain("gp.className=S.loc&&needsLocation()?'pillwarn':'pillhidden'");
  });
  it('starting from the watch: records at once when location is allowed, and tells the watch when the phone waits for an answer', () => {
    expect(part('function watchCommand(')).toContain("startSession('solo');if(askingLocation()){const{loc}=S;loc.startIfAllowed(()=>S.loc===loc&&needsLocation());}");
    expect(part('function pushWatch(')).toContain('...(askingLocation()?{ask:true}:{})');
    expect(main).toContain("constaskingLocation=()=>!!$('#modal.maphelp')&&!isHidden('#modal')");
  });
  it('creating a group: a sign-in the server no longer knows is looked up again before the sign-in card opens', () => {
    expect(part("case 'create-group'", "case 'family-agree'")).toContain('if(err.signIn){awaitacct.refreshMe();askAccount();}');
    expect(part('async function startFamilyGroup(')).toContain('if(err.signIn){hideModal();awaitacct.refreshMe();askAccount();}');
  });
  it('the pass pop-up in the phone apps shows the store\'s prices, never ours', () => {
    expect(part('function upsell(')).toContain("price=(k)=>esc((store?S.storePrices[k]:P[k]&&`$${P[k].price.toFixed(2)}`)||'')");
  });
  it('age: an answer under 13 stops the same things from the store and from the year of birth', () => {
    const stop = part('async function stopUnder13(');
    for (const s of ["prefs.set('contrib',null)", "prefs.set('contribW',false)", "if(!prefs.get('group',null)?.kid)", 'leaveGroup(false)', 'acct.signOut()']) expect(stop).toContain(s);
    expect(part('async function storeAgeCheck(')).toContain("if(store==='under')awaitstopUnder13()");
    expect(part("case 'age-go'", "case 'resume-sharing'")).toMatch(/else\{stopUnder13\(\)[^}]*\}\);ageRefused\(\)/);
  });
  it('comparing totals: the age decides, and a minor\'s choice is cleared whichever way the answer came', () => {
    expect(main).toContain("age:()=>isMinor(prefs.get('minor',null))");
    expect(part('function keepMinor(')).toContain("if(answer.minor)prefs.set('compare',null)");
    expect(main.match(/prefs\.set\('minor'/g)).toHaveLength(1);
    expect(part('async function storeAgeCheck(')).toContain('keepMinor(');
    expect(part("case 'age-go'", "case 'resume-sharing'")).toContain('keepMinor(minorFromYear(y))');
  });
  it('lift status: the warning is in view, only the credit folds', () => {
    expect(part('const liveCaution', ';\n')).toContain('hoursbehind');
    expect(part('function liveSource(')).not.toContain('hoursbehind');
    expect(part('function sheetLiveStatus(')).toContain("<pclass='note'>${liveCaution(st)}</p>");
  });
  it('free forecast: the chosen mountain is passed on (src/forecast/ui.js)', () => {
    expect(tight(code('src/forecast/ui.js'))).toContain('tasteResort(fc.here,fc.list,fc.pick)');
  });
});
