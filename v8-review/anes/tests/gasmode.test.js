/* v4 — the page as Google Apps Script serves it.
   Part A runs the real doGet (gas/Code.gs) over the built page and opens the result.
   Part B gives the page a stand-in for google.script.run that executes the real qPut / qList / qGet from gas/Code.gs
   (storage shared between the two "devices"), so the cross-device path is exercised end to end without a network. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const DIST = path.resolve(__dirname, '..', 'dist', 'Index.html');
const CODE = fs.readFileSync(path.resolve(__dirname, '..', 'gas', 'Code.gs'), 'utf8');
let n = 0, fails = 0;
const ck = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };

/* ---------- Part A: what doGet sends ---------- */
const html0 = fs.readFileSync(DIST, 'utf8');
ck('the built page has the boot placeholder exactly once', html0.split('/*__BOOT__*/').length === 2);
const HtmlService = { XFrameOptionsMode: { ALLOWALL: 1 }, createHtmlOutputFromFile: () => ({ getContent: () => html0 }), createHtmlOutput: h => ({ h, setTitle() { return this; }, addMetaTag() { return this; }, setXFrameOptionsMode() { return this; } }) };
const doGet = new Function('HtmlService', CODE + '; return doGet;')(HtmlService);
const served = q => doGet({ parameter: q }).h;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anesemr-'));
const save = (name, q) => { const f = path.join(tmp, name); fs.writeFileSync(f, served(q)); return 'file://' + f; };
const sv = served({ q: 'BOOT01', p: 'P52', o: '1' });
ck('doGet changes nothing in the page except the boot line', sv.replace('window.__BOOT__={"q":"BOOT01","p":"P52","o":1};', '/*__BOOT__*/') === html0 && sv.length - html0.length < 80, sv.length - html0.length);

/* ---------- stand-in for the Apps Script runtime inside the page ---------- */
const FAKE = `(() => {
  /* storage is looked up at call time: a Storage object first touched while the document is still being created (when this script runs)
     can end up private to the page, which showed as an occasional failure of the cross-device steps */
  const LS = { getItem: k => window.localStorage.getItem(k), setItem: (k, v) => window.localStorage.setItem(k, v) };
  const rd = k => { try { return JSON.parse(LS.getItem(k) || '{}'); } catch (e) { return {}; } }, wr = (k, o) => LS.setItem(k, JSON.stringify(o));
  const store = name => ({ get: k => { const o = rd(name); return k in o ? o[k] : null; }, set: (k, v) => { const o = rd(name); o[k] = String(v); wr(name, o); }, del: k => { const o = rd(name); delete o[k]; wr(name, o); }, all: () => rd(name) });
  const P = store('fake.props'), C = store('fake.cache');
  const PropertiesService = { getScriptProperties: () => ({ getProperty: P.get, deleteProperty: P.del, getProperties: P.all,
    setProperty: (k, v) => { if (LS.getItem('fake.quota')) throw new Error('Exceeded property storage quota'); if (new TextEncoder().encode(String(v)).length > 9216) throw new Error('Argument too large: value'); P.set(k, v); } }) };
  const CacheService = { getScriptCache: () => ({ get: C.get, put: (k, v) => C.set(k, v), remove: C.del }) };
  const LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) };
  const HtmlService = null;
  const server = (function () { ${CODE}\n; return { qPut, qList, qGet }; })();
  window.__calls = [];
  const runner = (ok, fail) => new Proxy({}, { get: (_, name) => name === 'withSuccessHandler' ? f => runner(f, fail) : name === 'withFailureHandler' ? f => runner(ok, f) : (...args) => {
    window.__calls.push([name, JSON.stringify(args).length, Date.now()]);
    setTimeout(() => { try {
      if (LS.getItem('fake.fail') === name) throw new Error('ScriptError: We are sorry, a server error occurred.');
      if (LS.getItem('fake.size') === name) return ok && ok({ ok: false, err: 'size' });
      if (!server[name]) throw new Error('Script function not found: ' + name);
      const r = server[name](...JSON.parse(JSON.stringify(args)));
      ok && ok(r === undefined ? null : JSON.parse(JSON.stringify(r)));
    } catch (e) { fail && fail(e); } }, 40);
  } });
  window.google = { script: { run: runner(), url: { getLocation: cb => setTimeout(() => cb({ hash: '', parameter: rd('fake.loc'), parameters: {} }), 20) } } };
})();`;

(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.addInitScript({ content: FAKE });
  const errors = [];
  const openPage = async (url, vp) => { const pg = await ctx.newPage(); if (vp) await pg.setViewportSize(vp); pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) errors.push('CONSOLE ' + m.text()); }); await pg.goto(url); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v4); return pg; };
  const wait = (pg, ms) => pg.waitForTimeout(ms || 100);
  const step = pg => pg.evaluate(() => { const s = document.querySelector('.pq-step'); return s ? s.textContent.replace(/\s+/g, ' ').trim() : document.querySelector('.pq-done') ? 'done' : document.querySelector('.pq-rev') ? 'review' : document.querySelector('#pt-hn') ? 'find' : document.querySelector('#pt-yob') ? 'id' : document.querySelector('.pt-langs') ? 'lang' : document.querySelector('.login') ? 'login' : '?'; });
  const PREF = { who: 'self', adl: 'yes', stairs: 'yes', smoke: 'never', alcohol: 'none', famAnes: 'no', preg: 'no', care24: 'yes', phone: 'yes', near: 'yes' };
  const toReview = async (pg, text) => { for (let i = 0; i < 14 && (await step(pg)) !== 'review'; i++) {
    const keys = await pg.evaluate(() => [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q));
    for (const k of keys) {
      const kind = await pg.evaluate(q => { const el = document.querySelector(`.pq-item[data-q="${q}"]`); if (!el) return 'gone'; if (el.querySelector('.pq-opts.multi')) return 'multi'; if (el.querySelector('.pq-opts')) return 'pick'; if (el.querySelector('input[inputmode="decimal"]')) return 'num'; return 'text'; }, k);
      if (kind === 'multi') await pg.click(`.pq-item[data-q="${k}"] [data-v="None"]`);
      else if (kind === 'pick') await pg.click(`.pq-item[data-q="${k}"] [data-v="${PREF[k] || 'no'}"]`);
      else if (kind === 'num') await pg.fill(`.pq-item[data-q="${k}"] input`, k === 'bw' ? '76' : '173');
      else if (kind === 'text' && text) await pg.fill(`.pq-item[data-q="${k}"] input, .pq-item[data-q="${k}"] textarea`, text);
      await wait(pg, 20);
    }
    await pg.click('[data-act="ptNext"]'); await wait(pg, 80);
  } };
  const calls = pg => pg.evaluate(() => window.__calls.map(c => c[0]));

  /* ---- A (continued): open what doGet sent (in a browser profile of its own, so part B starts with an empty store) ---- */
  const ctxA = await browser.newContext({ viewport: { width: 390, height: 800 } });
  await ctxA.addInitScript({ content: FAKE });
  const openA = async url => { const pg = await ctxA.newPage(); pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); await pg.goto(url); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v4); return pg; };
  const a1 = await openA(save('patient.html', { q: 'BOOT01', p: 'P52', o: '1' }));
  ck('a link with a code opens the patient system from the server\'s boot line (the address has no parameters here); v5: language picker first', await a1.evaluate(() => window.AnesEMR.mode() === 'patient' && location.search === '' && JSON.stringify(window.AnesEMR.v4.BOOT()) === '{"q":"BOOT01","p":"P52","o":1}' && !!document.querySelector('.pt-langs')));
  const a3 = await openA(save('patient-km.html', { q: 'BOOT02', p: 'P52', l: 'km' }));
  ck('v5: doGet passes a known language (l=km): the page opens in Khmer without the picker', await a3.evaluate(() => JSON.stringify(window.__BOOT__) === '{"q":"BOOT02","p":"P52","l":"km"}' && document.documentElement.lang === 'km' && !!document.querySelector('#pt-yob') && /ខ្មែរ/.test(document.querySelector('.pt-langbtn').innerText)));
  const a4 = await openA(save('patient-xx.html', { q: 'BOOT03', p: 'P52', l: 'xx"><b>' }));
  ck('v5: doGet drops an unknown language', await a4.evaluate(() => JSON.stringify(window.__BOOT__) === '{"q":"BOOT03","p":"P52"}' && !!document.querySelector('.pt-langs')));
  const a2 = await openA(save('bad.html', { q: '<script>alert(1)</script>', p: '../../etc', o: '1' }));
  ck('doGet passes nothing from a malformed link: staff sign-in page', await a2.evaluate(() => window.AnesEMR.mode() === 'staff' && JSON.stringify(window.__BOOT__) === '{"o":1}' && !!document.querySelector('.login')));
  await ctxA.close();

  /* ---- B: staff screen on Apps Script (every page of this part stays open to the end) ---- */
  const staff = await openPage(save('staff.html', {}));
  ck('on Apps Script the page uses the shared store, not the browser', await staff.evaluate(() => window.AnesEMR.v4.STORE.mode === 'server' && JSON.stringify(window.__BOOT__) === '{}' && !!document.querySelector('.login')));
  ck('nothing is sent to the server before sign-in', (await calls(staff)).length === 0, await calls(staff));
  await staff.evaluate(() => { window.AnesEMR.state.lang = 'en'; window.AnesEMR.login('na01', 'preOpd'); }); await wait(staff, 300);
  await staff.evaluate(() => window.AnesEMR.go('adminLog', {}));
  await staff.evaluate(() => window.AnesEMR.go('preOpd', {})); await wait(staff, 200);
  await staff.click('[data-act="pqQR"][data-pid="P52"]'); await wait(staff, 200);
  const qr = await staff.evaluate(() => ({ code: document.querySelector('#modal code.big').textContent, href: document.querySelector('#modal a[target="_blank"]').getAttribute('href') }));
  ck('the QR link points at the published web app address, with code + patient + day-surgery flag', new RegExp('^https://script\\.google\\.com/macros/s/[\\w-]+/exec\\?q=' + qr.code + '&p=P52&o=1$').test(qr.href), qr.href);

  /* ---- B: the patient's phone ---- */
  const q = Object.fromEntries(new URL(qr.href).searchParams);
  await staff.evaluate(() => { const k = Object.keys(localStorage).find(k => /pref/i.test(k)); if (k) localStorage.removeItem(k); });   /* a real phone has its own browser: no saved language */
  const phone = await openPage(save('phone.html', q), { width: 390, height: 800 });
  ck('the phone opens the questionnaire for that patient (language picker, then Thai)', (await step(phone)) === 'lang' && !!(await phone.click('.pt-langs [data-l="th"]'), await wait(phone), true) && (await step(phone)) === 'id' && /64402\/66/.test(await phone.evaluate(() => document.body.innerText)));
  await phone.fill('#pt-yob', '2522'); await phone.click('[data-act="ptVerify"]'); await wait(phone);
  await toReview(phone, 'ทดสอบ');
  ck('answering sends nothing until the patient presses send', (await calls(phone)).length === 0, await calls(phone));
  /* server error, then "too long", then storage full, then success */
  await phone.evaluate(() => localStorage.setItem('fake.fail', 'qPut')); await phone.click('[data-act="ptSend"]'); await wait(phone, 250);
  ck('a server error keeps the answers and asks the patient to send again', (await step(phone)) === 'review' && /ส่งคำตอบไม่สำเร็จ กรุณาตรวจสัญญาณ/.test(await phone.evaluate(() => document.body.innerText)));
  await phone.evaluate(() => { localStorage.removeItem('fake.fail'); localStorage.setItem('fake.size', 'qPut'); }); await phone.click('[data-act="ptSend"]'); await wait(phone, 250);
  ck('"too long" from the server is explained in words', (await step(phone)) === 'review' && /ยาวเกินไป/.test(await phone.evaluate(() => document.body.innerText)));
  await phone.evaluate(() => { localStorage.removeItem('fake.size'); localStorage.setItem('fake.quota', '1'); }); await phone.click('[data-act="ptSend"]'); await wait(phone, 250);
  ck('a full store is reported by the server as a refusal, not a crash', (await step(phone)) === 'review' && /ส่งคำตอบไม่สำเร็จ/.test(await phone.evaluate(() => document.body.innerText)) && await phone.evaluate(() => !Object.keys(JSON.parse(localStorage.getItem('fake.props') || '{}')).some(k => k !== 'q_idx')));
  await phone.evaluate(() => localStorage.removeItem('fake.quota')); await phone.click('[data-act="ptSend"]'); await wait(phone, 300);
  ck('sent', (await step(phone)) === 'done');
  const pc = await phone.evaluate(() => window.__calls);
  ck('the phone called the server four times, always qPut, each under 6,000 characters', pc.length === 4 && pc.every(c => c[0] === 'qPut' && c[1] < 6000), pc);
  const rec = await phone.evaluate(code => JSON.parse(JSON.parse(localStorage.getItem('fake.props'))['q_' + code]), qr.code);
  ck('what the server stored: the code, the patient id, the language, the answers and a server time — no name, no HN', rec.code === qr.code && rec.lang === 'th' && rec.pid === 'P52' && rec.ods === 1 && rec.via === 'phone' && /^\d{4}-\d\d-\d\dT/.test(rec.at) && rec.ans.stairs === 'yes' && !/บุญเกิด|ชัยยุทธ|Chaiyut|64402/.test(JSON.stringify(rec)), Object.keys(rec));
  ck('Thai text survives the round trip', Object.values(rec.ans).includes('ทดสอบ'));

  /* ---- B: it reaches the staff screen by itself ---- */
  await staff.bringToFront();   /* the screen showing the QR dialog is in front; a background tab's timers are slowed by the browser */
  await staff.waitForFunction(() => !!window.AnesEMR.state.db.pq.P52, null, { timeout: 12000 }).catch(() => {});
  await wait(staff, 250);
  ck('the staff screen receives the answers within seconds and closes the QR dialog', await staff.evaluate(() => { const r = window.AnesEMR.state.db.pq.P52; return !!r && r.by === 'patient' && r.via === 'phone' && r.ods === true && document.querySelector('#modal').hidden && window.AnesEMR.v4.SYNC.watch === null; }));
  const row = await staff.evaluate(() => [...document.querySelectorAll('.tbl.pre tbody tr')].find(tr => /Chaiyut/.test(tr.innerText)).innerText.replace(/\s+/g, ' '));
  ck('the clinic list shows "answered" for that patient', /Answered/.test(row) && !/Not screened/.test(row), row);
  const sc = await staff.evaluate(() => window.__calls);
  const names = [...new Set(sc.map(c => c[0]))].sort();
  ck('the staff screen only ever calls qList and qGet', names.length > 0 && names.every(x => x === 'qGet' || x === 'qList'), names);
  ck('polling while the QR dialog was open stayed modest', sc.length <= 40, sc.length);
  const before = sc.length; await wait(staff, 6500);
  const after = (await staff.evaluate(() => window.__calls)).length;
  ck('after the answers arrived the fast polling stopped', after - before <= 1, after - before);
  await staff.evaluate(() => window.AnesEMR.go('adminLog', {}));
  /* manual refresh */
  await staff.evaluate(() => window.AnesEMR.go('preOpd', {})); await wait(staff, 150);
  const c0 = (await staff.evaluate(() => window.__calls)).length;
  await staff.click('[data-act="pqRefresh"]'); await wait(staff, 400);
  const c1 = await staff.evaluate(() => window.__calls.map(c => c[0]));
  ck('"fetch latest answers" asks for the list once and does not download what it already has', c1.length - c0 === 1 && c1[c1.length - 1] === 'qList', c1.slice(c0));
  /* a server error while polling is shown, not thrown */
  await staff.evaluate(() => localStorage.setItem('fake.fail', 'qList')); await staff.click('[data-act="pqRefresh"]'); await wait(staff, 400);
  ck('a failed refresh is reported on the page and the page keeps working', await staff.evaluate(() => !!window.AnesEMR.v4.SYNC.err && !!document.querySelector('.tbl.pre')), await staff.evaluate(() => window.AnesEMR.v4.SYNC.err));
  await staff.evaluate(() => localStorage.removeItem('fake.fail'));

  /* ---- v6: the two new kinds of link, through the real doGet and the real store ---- */
  await staff.evaluate(() => { window.AnesEMR.login('na01', 'or'); window.AnesEMR.go('followup', { tab: 'pend' }); }); await wait(staff, 250);
  const nIns0 = (await staff.evaluate(() => window.__calls)).length;
  const insHref = await staff.evaluate(() => { const V = window.AnesEMR.v6, S = window.AnesEMR.state, c = S.db.cases.find(c => ['booked', 'preop', 'ready'].includes(c.status)); const d = V.insDraft(c.pid, c.id); d.lang = 'vi'; return V.insLink(V.insEncode(d), 'vi'); });
  ck('v6: the instruction link points at the published web app address and carries only a code and a language', /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?i=1[0-9a-z]{9,57}&l=vi$/.test(insHref), insHref);
  const insPg = await openPage(save('ins.html', Object.fromEntries(new URL(insHref).searchParams)), { width: 390, height: 800 });
  await insPg.waitForFunction(() => document.querySelector('.ins-sheet'), null, { timeout: 5000 }).catch(() => {});
  ck('v6: the phone opens the instruction sheet in Vietnamese from the server\'s boot line, with no sign-in page', await insPg.evaluate(() => window.AnesEMR.mode() === 'patient' && location.search === '' && /^\{"l":"vi","i":"1[0-9a-z]+"\}$/.test(JSON.stringify(window.__BOOT__)) && document.documentElement.lang === 'vi' && !!document.querySelector('.ins-sheet h1') && document.querySelectorAll('.ins-sheet [data-ins]').length >= 5 && !document.querySelector('.login')), await insPg.evaluate(() => [window.AnesEMR.mode(), JSON.stringify(window.__BOOT__), document.documentElement.lang]));
  await wait(insPg, 400);
  ck('v6: the instruction sheet sends nothing to the server and stores nothing', (await calls(insPg)).length === 0 && (await staff.evaluate(() => window.__calls)).length - nIns0 <= 1, await calls(insPg));
  /* follow-up after day surgery */
  await staff.bringToFront();
  await staff.click('[data-act="fuQR"][data-pid="P60"]'); await wait(staff, 200);
  await staff.selectOption('#fu-lang', 'en'); await wait(staff, 80);
  const fuHref = await staff.evaluate(() => document.querySelector('#fu-link').getAttribute('href'));
  ck('v6: the follow-up link points at the web app with code + patient + technique letters + language', /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?q=[A-Z0-9]{6}&p=P60&f=1[sbg]{0,3}&l=en$/.test(fuHref), fuHref);
  const fq = Object.fromEntries(new URL(fuHref).searchParams);
  const fuPg = await openPage(save('fu.html', fq), { width: 390, height: 800 });
  ck('v6: the phone opens "How are you after your surgery?" (not the questionnaire before surgery)', /How are you after your surgery/.test(await fuPg.evaluate(() => (document.querySelector('.ptapp h1') || {}).textContent || '')) && await fuPg.evaluate(() => JSON.stringify(window.__BOOT__)) === JSON.stringify({ q: fq.q, p: 'P60', l: 'en', f: fq.f }), await fuPg.evaluate(() => JSON.stringify(window.__BOOT__)));
  await fuPg.fill('#pt-yob', '1986'); await fuPg.click('[data-act="ptVerify"]'); await wait(fuPg);
  const fpick = (k, v) => fuPg.click(`.pq-item[data-q="${k}"] [data-v="${v}"]`);
  for (const [k, v] of [['fPain', 'none'], ['fNv', 'none'], ['fBleed', 'none'], ['fFever', 'no'], ['fUrine', 'ok'], ['fDizzy', 'none'], ['fBreath', 'no']]) await fpick(k, v);
  await fuPg.click('[data-act="ptNext"]'); await wait(fuPg);
  const part2 = await fuPg.evaluate(() => [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q));
  for (const k of part2) { if (k === 'fNote') continue; const v = await fuPg.evaluate(q => { const o = [...document.querySelectorAll(`.pq-item[data-q="${q}"] [data-v]`)].map(b => b.dataset.v); return q === 'fCall' ? 'yes' : q === 'fSat' ? 'good' : o.includes('no') ? 'no' : o[0]; }, k); await fpick(k, v); }
  await fuPg.click('[data-act="ptNext"]'); await wait(fuPg);
  await fuPg.click('[data-act="ptSend"]'); await fuPg.waitForFunction(() => document.querySelector('.pq-done'), null, { timeout: 5000 }).catch(() => {});
  const frec = await fuPg.evaluate(code => { const s = JSON.parse(localStorage.getItem('fake.props') || '{}')['q_' + code]; return s ? JSON.parse(s) : null; }, fq.q);
  ck('v6: the server stored the follow-up as kind "fu" with the code, patient id and answers — no name, no HN', !!frec && frec.kind === 'fu' && frec.pid === 'P60' && frec.lang === 'en' && frec.ans.fCall === 'yes' && frec.ans.fBreath === 'no' && !/Thanakorn|ธนากร|อินแก้ว/.test(JSON.stringify(frec)), frec && Object.keys(frec));
  ck('v6: the follow-up page called the server once (qPut)', JSON.stringify(await calls(fuPg)) === '["qPut"]', await calls(fuPg));
  await staff.bringToFront();
  await staff.click('#modal .m-act [data-mi="0"]'); await wait(staff, 120);   /* the patient went home with the link; the answer comes the next day */
  const nFu0 = (await staff.evaluate(() => window.__calls)).length;
  await staff.click('[data-act="fuRefresh"]'); await staff.waitForFunction(() => !!window.AnesEMR.state.db.fu.P60, null, { timeout: 6000 }).catch(() => {});
  await wait(staff, 250);
  ck('v6: "fetch latest answers" on the follow-up page brings it in as a follow-up (not as a questionnaire) and lists the patient under "call back"', await staff.evaluate(() => { const S = window.AnesEMR.state, f = S.db.fu.P60; return !!f && f.cid === 'C25' && f.lang === 'en' && !S.db.pq.P60 && window.AnesEMR.v6.fuNeedCall().some(x => x.pid === 'P60') && /Last checked for new answers: \d\d:\d\d/.test(document.querySelector('main').innerText); }), await staff.evaluate(() => { const S = window.AnesEMR.state; return [S.db.fu.P60 || null, !!S.db.pq.P60, window.AnesEMR.v4.SYNC.err]; }));
  const fuCalls = (await staff.evaluate(() => window.__calls)).slice(nFu0).map(c => c[0]);
  ck('v6: that took one list request and one download', fuCalls.join() === 'qList,qGet', fuCalls);
  await staff.evaluate(() => localStorage.setItem('fake.fail', 'qList')); await staff.click('[data-act="fuRefresh"]'); await wait(staff, 400);
  ck('v6: a failed fetch is said on the follow-up page in words, and the page keeps working', await staff.evaluate(() => /Could not reach the answer store/.test(document.querySelector('main').innerText) && !!document.querySelector('.tabs .tab')));
  await staff.evaluate(() => localStorage.removeItem('fake.fail')); await staff.click('[data-act="fuRefresh"]'); await wait(staff, 400);
  ck('v6: …and the message goes away after the next successful fetch', await staff.evaluate(() => !/Could not reach the answer store/.test(document.querySelector('main').innerText)));
  const fuNames = [...new Set((await staff.evaluate(() => window.__calls)).map(c => c[0]))].sort();
  ck('v6: the staff screen still only calls qList and qGet', fuNames.every(x => x === 'qGet' || x === 'qList'), fuNames);

  /* ---- B: the admin's view of the store ---- */
  await staff.evaluate(() => { window.AnesEMR.login('admin01', 'admin'); window.AnesEMR.go('adminLog', {}); }); await wait(staff, 200);
  ck('the admin log page says the shared store is connected', /Connected to the shared store/.test(await staff.evaluate(() => document.querySelector('main').innerText)));

  /* ---- safety net: the server did not pass the parameters (plain page), the host page still has them ---- */
  await staff.evaluate(() => localStorage.setItem('fake.loc', JSON.stringify({ q: 'FALLB1', p: 'P12' })));
  const fb = await openPage('file://' + DIST, { width: 390, height: 800 }); await fb.waitForFunction(() => window.AnesEMR.mode() === 'patient', null, { timeout: 4000 }).catch(() => {});
  ck('without a boot line the page asks Apps Script for the link parameters and still opens the patient system', await fb.evaluate(() => window.__BOOT__ === undefined && window.AnesEMR.mode() === 'patient' && JSON.stringify(window.AnesEMR.v4.BOOT()) === '{"q":"FALLB1","p":"P12"}' && !!document.querySelector('.pt-langs')), await fb.evaluate(() => [typeof window.__BOOT__, window.AnesEMR.mode(), JSON.stringify(window.AnesEMR.v4.BOOT()), !!document.querySelector('.pt-langs'), document.body.innerText.slice(0, 120)]));
  await staff.evaluate(() => localStorage.setItem('fake.loc', JSON.stringify({ q: 'x', p: '<b>' })));
  const fb2 = await openPage('file://' + DIST); await wait(fb2, 200);
  ck('…and ignores parameters that are not a plain code and patient id', await fb2.evaluate(() => window.AnesEMR.mode() === 'staff'));

  ck('no page errors', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
