/* v4 — the Apps Script side (gas/Code.gs): page boot parameters and the small questionnaire store, run here against stand-in Google services. */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.resolve(__dirname, '..', 'gas', 'Code.gs'), 'utf8');
let n = 0, fails = 0;
const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
function fresh() {
  const props = {}, cache = {}, calls = { propRead: 0, lock: 0 };
  const PropertiesService = { getScriptProperties: () => ({ getProperty: k => { calls.propRead++; return props[k] ?? null; }, setProperty: (k, v) => { if (calls.failSet) throw new Error('Exceeded property storage quota'); if (Buffer.byteLength(String(v), 'utf8') > 9216) throw new Error('Argument too large: value'); props[k] = v; }, deleteProperty: k => { delete props[k]; }, getProperties: () => props }) };
  const CacheService = { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) };
  const LockService = { getScriptLock: () => ({ waitLock() { calls.lock++; }, releaseLock() { calls.lock--; } }) };
  const HtmlService = { XFrameOptionsMode: { ALLOWALL: 1 }, createHtmlOutputFromFile: () => ({ getContent: () => '<html><script>/*__BOOT__*/</script><script>APP</script></html>' }), createHtmlOutput: h => ({ h, setTitle(t) { this.title = t; return this; }, addMetaTag() { return this; }, setXFrameOptionsMode() { return this; } }) };
  const api = new Function('PropertiesService', 'CacheService', 'LockService', 'HtmlService', src + '; return { doGet, qPut, qList, qGet, cleanAns_, readIndex_, clearQuestionnaireStore_, bytes_, Q_MAX, Q_TTL, Q_LEN, Q_BYTES };')(PropertiesService, CacheService, LockService, HtmlService);
  return { api, props, cache, calls };
}
const put = (api, o) => api.qPut(JSON.stringify(o));

/* ---- doGet ---- */
let { api } = fresh();
let h = api.doGet({ parameter: { q: 'K7M2QX', p: 'P52', o: '1' } }).h;
check('doGet passes a valid code, patient and day-surgery flag to the page', h.includes('window.__BOOT__={"q":"K7M2QX","p":"P52","o":1};') && h.includes('<script>APP</script>'), h);
h = api.doGet({ parameter: { q: '"><script>alert(1)</script>', p: 'P1; drop', o: 'yes', app: 'x' } }).h;
check('doGet drops anything that is not a plain code or patient id', h.includes('window.__BOOT__={};') && !h.includes('alert'), h);
h = api.doGet({ parameter: { app: 'patient' } }).h;
check('doGet accepts app=patient', h.includes('"app":"patient"'), h);
h = api.doGet({ parameter: { q: 'K7M2QX', p: 'P52', l: 'my' } }).h;
check('v5: doGet passes one of the 14 patient languages', h.includes('window.__BOOT__={"q":"K7M2QX","p":"P52","l":"my"};'), h);
h = api.doGet({ parameter: { app: 'patient', l: 'de' } }).h + api.doGet({ parameter: { app: 'patient', l: 'th"};alert(1)//' } }).h;
check('v5: doGet drops a language it does not offer', !h.includes('"l"') && !h.includes('alert'), h);
/* v6: the instruction sheet travels in the link (i); follow-up carries the technique letters (f) */
h = api.doGet({ parameter: { i: '1097463i0x18c01ph021s32br00fh010c005c0', l: 'vi' } }).h;
check('v6: doGet passes an instruction-sheet code with its language', h.includes('window.__BOOT__={"l":"vi","i":"1097463i0x18c01ph021s32br00fh010c005c0"};'), h.slice(0, 120));
h = ['1ABC', '2097463i0x18c01', '1097463i0', '1097"};alert(1)//', '1' + 'a'.repeat(58)].map(i => api.doGet({ parameter: { i } }).h).join('');
check('v6: doGet drops an instruction code that is upper case, of another version, too short, too long or not a code', !h.includes('"i"') && !h.includes('alert'), h.slice(0, 200));
h = api.doGet({ parameter: { q: 'K7M2QX', p: 'P60', f: '1bg', l: 'my' } }).h;
check('v6: doGet passes a follow-up link (code, patient, technique letters, language)', h.includes('window.__BOOT__={"q":"K7M2QX","p":"P60","l":"my","f":"1bg"};'), h.slice(0, 120));
h = ['2s', '1x', '1sbgs', 'sbg', '1"'].map(f => api.doGet({ parameter: { q: 'K7M2QX', p: 'P60', f } }).h).join('');
check('v6: doGet drops technique letters it does not know', !h.includes('"f"'), h.slice(0, 200));
{ const a2 = fresh().api;
  let r = put(a2, { code: 'FU12345', pid: 'P60', lang: 'en', via: 'phone', kind: 'fu', ans: { fPain: 'sev', fBreath: 'no', fNote: 'numb' } });
  const got = a2.qGet(['FU12345'])[0], list = a2.qList();
  check('v6: a follow-up record is stored with its kind and comes back in the list', r.ok === true && !!got && got.kind === 'fu' && got.pid === 'P60' && got.ans.fPain === 'sev' && list.length === 1 && list[0][0] === 'FU12345' && list[0][1] === 'P60', [r, got, list]);
  r = put(a2, { code: 'PQ12345', pid: 'P60', lang: 'en', via: 'phone', kind: 'anything', ans: { bw: '70' } });
  const g2 = a2.qGet(['PQ12345'])[0];
  check('v6: any other "kind" is not kept (a questionnaire stays a questionnaire)', r.ok === true && !!g2 && !('kind' in g2) && g2.ans.bw === '70', g2);
  r = put(a2, { code: 'FU99999', pid: 'P60', kind: 'fu', ans: { fNote: 'x'.repeat(400), '<b>': 'no', fPain: { $where: 'x' } } });
  const g3 = a2.qGet(['FU99999'])[0];
  check('v6: follow-up answers pass through the same cleaning as the questionnaire (long text cut, odd keys dropped)', r.ok === true && g3.kind === 'fu' && g3.ans.fNote.length === 300 && !('<b>' in g3.ans) && JSON.stringify(g3.ans.fPain) === '{}', g3 && g3.ans); }
h = api.doGet().h;
check('doGet works with no parameters', h.includes('window.__BOOT__={};'), h);
check('the page title is set', api.doGet({}).title.startsWith('AnesEMR'));

/* ---- store: write, list, read ---- */
let env = fresh(); api = env.api;
let r = put(api, { code: 'ABC234', pid: 'P12', ods: 1, lang: 'en', via: 'kiosk', ans: { dz: ['ht', 'None'], bw: '70', cp: 'no', dasi: { d0: 2.75, d1: 0 } } });
check('a valid questionnaire is stored and stamped by the server', r.ok === true && /^\d{4}-\d\d-\d\dT/.test(r.at), r);
check('it appears in the list without its answers', JSON.stringify(api.qList()) === JSON.stringify([['ABC234', 'P12', r.at]]), api.qList());
let got = api.qGet(['ABC234']);
check('it can be read back by code', got.length === 1 && got[0].pid === 'P12' && got[0].ods === 1 && got[0].lang === 'en' && got[0].via === 'kiosk' && got[0].ans.dasi.d0 === 2.75 && got[0].ans.dz.length === 2, got);
check('unknown or malformed codes return nothing', api.qGet(['ZZZZZZ', '<x>', null, 12]).length === 0 && api.qGet('ABC234').length === 0 && api.qGet().length === 0);
check('the write lock is always released', env.calls.lock === 0, env.calls.lock);

/* ---- store: validation ---- */
check('rejects: not JSON', put(api, undefined).ok === false && api.qPut('{oops').err === 'json');
check('rejects: missing or malformed code / patient id / answers', api.qPut('{}').err === 'shape' && put(api, { code: 'ab', pid: 'P1', ans: {} }).err === 'shape' && put(api, { code: 'ABC234', pid: '12', ans: {} }).err === 'shape' && put(api, { code: 'ABC234', pid: 'P1' }).err === 'shape' && put(api, { code: 'ABC234', pid: 'P1', ans: 'x' }).err === 'shape');
check('rejects: more than 6,000 characters', api.qPut(JSON.stringify({ code: 'ABC234', pid: 'P1', ans: { t: 'x'.repeat(7000) } })).err === 'size');
check('rejects: a non-string payload', api.qPut({ code: 'ABC234' }).err === 'size');
r = put(api, { code: 'CLEAN1', pid: 'P1', lang: 'xx', via: '<b>', ans: { ok: 'yes', 'bad key': 1, __proto__x: 1, long: 'y'.repeat(900), list: ['a', 5, { z: 1 }, 'b'.repeat(99)], nested: { d1: 3, deep: { a: 1 }, s: 'no' }, fn: null, num: 12.5, flag: true, html: '<img src=x onerror=alert(1)>' } });
got = api.qGet(['CLEAN1'])[0];
check('cleaning keeps plain values only', got.ans.ok === 'yes' && !('bad key' in got.ans) && got.ans.long.length === 300 && JSON.stringify(got.ans.list) === JSON.stringify(['a', 'b'.repeat(40)]) && JSON.stringify(got.ans.nested) === '{"d1":3}' && !('fn' in got.ans) && got.ans.num === 12.5 && got.ans.flag === true, got.ans);
check('unknown language / channel fall back to defaults', got.lang === 'th' && got.via === 'phone', [got.lang, got.via]);
['zh', 'my', 'km', 'lo', 'id'].forEach((l, i) => { put(api, { code: 'LANG0' + i, pid: 'P1', lang: l, ans: { cp: 'no' } }); });
check('v5: each of the new languages is kept as sent', api.qGet(['LANG00', 'LANG01', 'LANG02', 'LANG03', 'LANG04']).map(x => x.lang).join() === 'zh,my,km,lo,id', api.qGet(['LANG00', 'LANG01', 'LANG02', 'LANG03', 'LANG04']).map(x => x.lang));
check('text is stored as text (the page escapes it when shown)', got.ans.html === '<img src=x onerror=alert(1)>');
const many = {}; for (let i = 0; i < 120; i++) many['k' + i] = 'v';
put(api, { code: 'MANYKK', pid: 'P1', ans: many });
check('at most 80 answers per questionnaire', Object.keys(api.qGet(['MANYKK'])[0].ans).length === 80);

/* ---- store: same code replaces, cap, expiry ---- */
env = fresh(); api = env.api;
put(api, { code: 'SAME01', pid: 'P1', ans: { v: '1' } }); put(api, { code: 'SAME01', pid: 'P1', ans: { v: '2' } });
check('sending again with the same code replaces the earlier answers', api.qList().length === 1 && api.qGet(['SAME01'])[0].ans.v === '2', api.qList());
for (let i = 0; i < 70; i++) put(api, { code: 'K' + (1000 + i), pid: 'P2', ans: { i } });
const list = api.qList(), stored = Object.keys(env.props).filter(k => k.startsWith('q_') && k !== 'q_idx');
check('never more than 60 questionnaires: the oldest are deleted', list.length === 60 && stored.length === 60 && list[0][0] === 'K1010' && !env.props.q_SAME01 && !env.props.q_K1000, [list.length, stored.length, list[0]]);
env = fresh(); api = env.api;
const old = new Date(Date.now() - api.Q_TTL - 60000).toISOString();
env.props.q_OLD001 = JSON.stringify({ code: 'OLD001', pid: 'P3', at: old, ans: { a: 'x' } }); env.props.q_idx = JSON.stringify([['OLD001', 'P3', old]]);
check('answers older than 24 hours are not listed or returned', api.qList().length === 0 && api.qGet(['OLD001']).length === 0);
put(api, { code: 'NEW001', pid: 'P3', ans: {} });
check('…and are deleted at the next write', !env.props.q_OLD001 && api.qList().length === 1 && api.qList()[0][0] === 'NEW001', Object.keys(env.props));
check('limits: 60 answers, 24 hours, 6,000 characters sent, 8,000 bytes stored', api.Q_MAX === 60 && api.Q_TTL === 86400000 && api.Q_LEN === 6000 && api.Q_BYTES === 8000);

/* ---- store: size in bytes (Thai text is 3 bytes per character; one stored value may not exceed 9 KB; the whole store 500 KB) ---- */
env = fresh(); api = env.api;
check('byte length is counted in UTF-8', api.bytes_('abc') === 3 && api.bytes_('กขค') === 9 && api.bytes_('a ก%') === 6, [api.bytes_('abc'), api.bytes_('กขค'), api.bytes_('a ก%')]);
const thai = n => 'ก'.repeat(n);
r = put(api, { code: 'THAI01', pid: 'P1', ans: { dzOther: thai(300), herbTxt: thai(300), medsTxt: thai(300), allergyTxt: thai(300), ask: thai(300), dz: ['ht', 'dm'], cp: 'no' } });
check('every free-text answer filled to its 300-character limit in Thai is accepted', r.ok === true && Buffer.byteLength(env.props.q_THAI01, 'utf8') < api.Q_BYTES, [r, Buffer.byteLength(env.props.q_THAI01 || '', 'utf8')]);
const big = {}; for (let i = 0; i < 12; i++) big['t' + i] = thai(300);
r = put(api, { code: 'THAI02', pid: 'P1', ans: big });
check('more Thai text than fits one stored value is refused as "size" before anything is written', r.ok === false && r.err === 'size' && !env.props.q_THAI02 && api.qList().length === 1, r);
check('60 answers of the largest accepted size stay under the 500 KB store limit', 60 * api.Q_BYTES + 60 * 60 < 500 * 1024);
env.calls.failSet = true;
r = put(api, { code: 'FULL01', pid: 'P1', ans: { cp: 'no' } });
check('a refused write (storage quota) is reported as "store", the lock is released and the list is unchanged', r.ok === false && r.err === 'store' && env.calls.lock === 0 && api.qList().length === 1 && api.qGet(['FULL01']).length === 0, [r, env.calls.lock]);
env.calls.failSet = false;
check('…and the next write works', put(api, { code: 'FULL01', pid: 'P1', ans: { cp: 'no' } }).ok === true && api.qList().length === 2);

/* ---- polling reads the cache, not the properties ---- */
env = fresh(); api = env.api; put(api, { code: 'POLL01', pid: 'P4', ans: {} });
const before = env.calls.propRead; for (let i = 0; i < 50; i++) api.qList();
check('listing 50 times does not read the stored properties (cached index)', env.calls.propRead === before, env.calls.propRead - before);
delete env.cache.q_idx;
check('…and falls back to the stored index when the cache is empty', api.qList().length === 1 && env.cache.q_idx != null);
api.clearQuestionnaireStore_();
check('the manual clear empties the store', api.qList().length === 0 && Object.keys(env.props).length === 0);

/* ---- surface exposed to the page ---- */
const pub = [...src.matchAll(/^function\s+([A-Za-z0-9_]+)\s*\(/gm)].map(m => m[1]).filter(f => !f.endsWith('_'));
check('only doGet and the three store functions are callable from the page', pub.sort().join() === 'doGet,qGet,qList,qPut', pub);
check('no service that needs extra authorization is used', !/ScriptApp|UrlFetchApp|DriveApp|SpreadsheetApp|GmailApp|Session\./.test(src));
console.log(`${n - fails}/${n} passed`);
process.exit(fails ? 1 : 0);
