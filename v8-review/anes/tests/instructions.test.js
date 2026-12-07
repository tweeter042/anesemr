/* v6 — the patient's own instruction sheet before surgery.
   The sheet travels inside the link (…?i=CODE&l=xx): date, times, flags and up to 12 medicines with the action chosen for each.
   Checked here: the code (round trip, refusal of bad codes, size), fasting clock times (Royal College of Anesthesiologists of
   Thailand 2021: 8 h full or fatty meal, 6 h light meal / milk / formula, 4 h breast milk, 2 h clear fluids), the medicine
   groups, the patient's page in all 14 languages, reading aloud, text size, and the staff dialog (QR, print, record as given). */
const { open } = require('./harness');
const { chromium } = require('playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
const TH = /[฀-๿]/;
(async () => {
  const t = await open({ user: 'anes01', lang: 'th' });
  const { check, page } = t;

  /* ---------- the code ---------- */
  const code = await page.evaluate(() => {
    const V = window.AnesEMR.v6, D = window.AnesEMR.kb.DRUGS, ix = n => D.findIndex(d => d.g.toLowerCase().startsWith(n));
    const d = { date: '2026-12-14', sched: '12:30', arrive: '10:30', f: { ods: true, child: false, glp: false, cpap: true, inh: true, block: true },
      meds: [{ i: ix('aspirin'), a: 'cont', d: 0 }, { i: ix('metformin'), a: 'holdAM', d: 0 }, { i: ix('empagliflozin'), a: 'stop', d: 3 }, { i: ix('insulin glargine'), a: 'reduce', d: 0 }, { i: ix('warfarin'), a: 'stop', d: 5 }, { i: ix('enoxaparin'), a: 'hold24', d: 0 }] };
    const c = V.insEncode(d), back = V.insDecode(c);
    const twelve = { ...d, meds: Array.from({ length: 15 }, (x, i) => ({ i: i * 7, a: 'cont', d: 0 })) }, c12 = V.insEncode(twelve);
    return { c, same: JSON.stringify(back) === JSON.stringify(d), idx: d.meds.map(m => m.i), c12, n12: V.insDecode(c12).meds.length, max: V.INS_MAX_MEDS,
      link: V.insLink(c12, 'vi'), qr: window.AnesEMR.v4.qrSVG(V.insLink(c12, 'vi')).length,
      bad: ['', '2' + c.slice(1), c.slice(0, 8), c.toUpperCase(), c + 'x', c.slice(0, 10) + 'zzc0', c.slice(0, 10) + '00q0', '1' + '000' + 'zz' + '00' + '00', '1000' + '00' + 'zz' + '00', c + c.slice(10) + c.slice(10) + c.slice(10)].map(x => V.insDecode(x)) };
  });
  check('every drug used in the test exists in the drug table', code.idx.every(i => i >= 0), code.idx);
  check('a sheet survives the round trip through its code unchanged (date, times, 6 flags, 6 medicines with action and days)', code.same, code.c);
  check('the code is short: 10 characters + 4 per medicine, lower-case letters and digits only', code.c.length === 10 + 6 * 4 && /^1[0-9a-z]+$/.test(code.c), code.c);
  check('at most 12 medicines travel in the link (58 characters); the link still fits a QR code', code.max === 12 && code.n12 === 12 && code.c12.length === 58 && code.qr > 500 && code.link.endsWith('&l=vi'), [code.c12.length, code.link.length]);
  check('the link carries nothing but the code and the language (no name, no hospital number)', /\?i=1[0-9a-z]+&l=vi$/.test(code.link) && !/[?&](p|q|hn)=/.test(code.link), code.link);
  check('bad codes are refused: empty, wrong version, too short, upper case, odd length, unknown drug, unknown action, impossible times, too many medicines', code.bad.every(x => x === null), code.bad.map(x => x === null));

  /* ---------- fasting times as clock times ---------- */
  const tm = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, hm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const f = { ods: false, child: false, glp: false, cpap: false, inh: false, block: false };
    const one = (sched, fl) => { const d = { date: '2026-12-14', sched, arrive: '06:00', f: { ...f, ...fl }, meds: [] }, x = V.insTimes(d); return { heavy: hm(x.heavy), light: hm(x.light), breast: hm(x.breast), clear: hm(x.clear), prev: V.insClock(x.heavy, d), same: V.insClock(x.clear, d), html: V.insSheetHTML(d) }; };
    S.plang = 'en'; const r = { noon: one('12:30'), glp: one('12:30', { glp: true }), early: one('07:00'), child: one('09:00', { child: true }) }; S.plang = null; return r;
  });
  check('surgery 12:30 → full meal until 04:30, light meal or milk until 06:30, clear fluids until 10:30 (8 / 6 / 2 hours)', tm.noon.heavy === '04:30' && tm.noon.light === '06:30' && tm.noon.clear === '10:30', tm.noon);
  check('GLP-1 receptor agonist (the rule of the app\'s drug table): no food or milk from 24 hours before (12:30 on the day before), clear drinks with sugar until 04:30, water until 08:30 — and the sheet says why',
    tm.glp.heavy === '12:30' && /All food, and milk: you may eat until 12:30 on the day before surgery/.test(tm.glp.html) && /Clear drinks with sugar[^<]*until 04:30/.test(tm.glp.html) && /Water, tea or black coffee without sugar[^<]*until 08:30/.test(tm.glp.html) && /After 08:30: nothing/.test(tm.glp.html) && /GLP-1 medicine/.test(tm.glp.html) && !/A full meal|A light meal/.test(tm.glp.html) && !/GLP-1/.test(tm.noon.html), [tm.glp.heavy, tm.glp.clear]);
  check('surgery 07:00 → the full-meal time falls on the evening before and says so (23:00 on the day before surgery)', tm.early.heavy === '23:00' && /23:00 on the day before surgery/.test(tm.early.prev) && tm.early.same === '05:00' && tm.early.html.includes('23:00 on the day before surgery'), tm.early.prev);
  check('breast milk line (4 hours) appears only for an infant', tm.child.breast === '05:00' && /Breast milk: until 05:00/.test(tm.child.html) && !/Breast milk/.test(tm.noon.html));
  check('"nothing after" repeats the clear-fluid time, and the sheet says that drinking up to that time is encouraged', /After 10:30: nothing to eat or drink/.test(tm.noon.html) && /Keep drinking clear fluids/.test(tm.noon.html));

  /* ---------- medicines ---------- */
  const med = await page.evaluate(c => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, d = V.insDecode(c), box = document.createElement('div');
    S.plang = 'en'; box.innerHTML = V.insSheetHTML(d); const en = g => [...box.querySelectorAll(`.ins-mg.${g} li`)].map(x => x.textContent);
    const r = { take: en('take'), hold: en('hold'), stop: en('stop'), ask: en('ask'), home: /Going home the same day/.test(box.textContent), numb: /numb area/.test(box.textContent), cpap: /CPAP/.test(box.textContent), inh: /inhalers/.test(box.textContent) };
    S.plang = 'th'; box.innerHTML = V.insSheetHTML(d); r.th = [...box.querySelectorAll('.ins-mg li')].map(x => x.textContent);
    S.plang = 'zh'; window.AnesEMR.v5.ptInstall(); box.innerHTML = V.insSheetHTML(d); r.zh = [...box.querySelectorAll('.ins-mg li')].map(x => x.textContent);
    S.plang = 'en'; const none = V.insSheetHTML({ ...d, meds: [], f: { ods: false, child: false, glp: false, cpap: false, inh: false, block: false } }); S.plang = null;
    r.none = /No regular medicine needs changing/.test(none) && !/Going home the same day/.test(none) && !/CPAP/.test(none);
    return r;
  }, code.c);
  check('medicines are grouped by what the patient must do: take / not this morning / stop / ask', med.take.length === 1 && /aspirin/i.test(med.take[0]) && med.hold.length === 1 && /metformin/i.test(med.hold[0]) && med.stop.length === 3 && med.ask.length === 1 && /insulin/i.test(med.ask[0]), med);
  check('a stopped medicine shows the date to stop from: empagliflozin 3 days before (11 December), warfarin 5 days (9 December), enoxaparin the day before (13 December)',
    /empagliflozin.*December 11, 2026/i.test(med.stop.join('|')) && /warfarin.*December 9, 2026/i.test(med.stop.join('|')) && /enoxaparin.*December 13, 2026/i.test(med.stop.join('|')), med.stop);
  check('medicine names follow the questionnaire rule: the language\'s own name first, the label name in brackets (วาร์ฟาริน (Warfarin), 华法林（Warfarin）)', med.th.some(x => /วาร์ฟาริน \(Warfarin\)/.test(x)) && med.zh.some(x => /华法林（Warfarin）/.test(x)), [med.th, med.zh]);
  check('day-surgery, numb-area, CPAP and inhaler lines follow the flags; a sheet without them, and without medicines, says so', med.home && med.numb && med.cpap && med.inh && med.none);

  /* ---------- the patient's page, 14 languages ---------- */
  const b = await chromium.launch(), errors = [];
  const info = await page.evaluate(() => { const V = window.AnesEMR.v5; V.ptInstall(); return { langs: V.PT_LANGS.map(l => ({ c: l.c, tag: l.tag || V.ptTag(l.c), own: l.own })), title: Object.fromEntries(V.PT_CODES.map(l => [l, V.PT_UI.insTitle[l]])), ui: Object.fromEntries(['th', 'en'].map(l => [l, Object.keys(V.PT_UI).filter(k => /^ins/.test(k)).map(k => V.PT_UI[k][l].replace(/\{[a-z]\}.*/, '')).filter(s => s.length >= 12)])) }; });
  for (const l of info.langs) {
    const pg = await b.newPage({ viewport: { width: 390, height: 800 } });
    pg.on('pageerror', e => errors.push(l.c + ' ' + e.message));
    await pg.goto(`${URL0}?i=${code.c}&l=${l.c}`); await pg.waitForFunction(() => window.AnesEMR && document.querySelector('.ins-sheet'));
    const r = await pg.evaluate(() => ({ lang: document.documentElement.lang, h1: document.querySelector('.ins-sheet h1').textContent, text: document.querySelector('.ptapp').innerText, n: document.querySelectorAll('.ins-sheet [data-ins]').length,
      wide: document.documentElement.scrollWidth > window.innerWidth + 1, meds: document.querySelectorAll('.ins-mg li').length, login: !!document.querySelector('.login, #login'), say: !!document.querySelector('[data-act="ptSayAll"]') }));
    const en = l.c === 'en' ? [] : info.ui.en.filter(s => r.text.includes(s)), th = l.c === 'th' ? [] : info.ui.th.filter(s => r.text.includes(s));
    check(`[${l.c}] the link opens the sheet straight away in ${l.own}: title, 6 medicines, 1669 and the clinic number, no stray marks, no sideways scrolling`,
      r.lang === l.tag && r.h1 === info.title[l.c] && r.meds === 6 && r.n >= 30 && r.text.includes('1669') && r.text.includes('0-0000-0000') && !/[{}]/.test(r.text) && !r.wide && !r.login && r.say, { lang: r.lang, h1: r.h1, n: r.n, wide: r.wide });
    check(`[${l.c}] the sheet is in that language only (no ${l.c === 'th' ? 'English' : 'Thai or English'} instruction text left)`, en.length === 0 && th.length === 0 && (l.c === 'th' || !TH.test(r.text.replace(/วาร์ฟาริน|แอสไพริน|เมตฟอร์มิน|อินซูลิน|[฀-๿]+ \(/g, ''))), en.concat(th).slice(0, 3));
    await pg.close();
  }

  /* reading aloud, text size, language picker, invalid link */
  const pg = await b.newPage({ viewport: { width: 390, height: 800 } });
  pg.on('pageerror', e => errors.push('pt ' + e.message));
  await pg.addInitScript(() => {
    window.__spoken = []; class U { constructor(x) { this.text = x; } }
    const s = { speaking: false, pending: false, q: [], getVoices: () => [{ name: 'Kanya', lang: 'th-TH', localService: true }], speak(u) { window.__spoken.push(u.text); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 5); }, 2); }, cancel() {}, pause() {}, resume() {}, addEventListener() {} };
    Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true }); window.SpeechSynthesisUtterance = U;
  });
  await pg.goto(`${URL0}?i=${code.c}`); await pg.waitForFunction(() => window.AnesEMR && document.querySelector('.ptapp'));
  check('without a language in the link the patient first chooses one of the 14 languages', await pg.evaluate(() => document.querySelectorAll('[data-act="ptLang"]').length === 14 && !document.querySelector('.ins-sheet')));
  await pg.click('[data-act="ptLang"][data-l="th"]'); await pg.waitForTimeout(80);
  check('…and then sees the sheet in that language', await pg.evaluate(() => /คำแนะนำก่อนผ่าตัดสำหรับท่าน/.test(document.querySelector('.ins-sheet h1').textContent)));
  const items = await pg.evaluate(() => document.querySelectorAll('.ins-sheet [data-ins]').length);
  await pg.click('[data-act="ptSayAll"]'); await pg.waitForTimeout(900);
  const spoken = await pg.evaluate(() => window.__spoken);
  check('"listen to the whole page" reads every line of the sheet, in order, starting with the title', spoken.length === items && /คำแนะนำก่อนผ่าตัด/.test(spoken[0]) && spoken.some(x => /1669/.test(x)) && spoken.some(x => /10:30/.test(x)), [spoken.length, items, spoken[0]]);
  const size0 = await pg.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.ins-sheet .ins-li')).fontSize));
  for (let i = 0; i < 6; i++) await pg.click('[data-act="ptSize"][data-d="1"]', { timeout: 400 }).catch(() => {});
  await pg.waitForTimeout(60);
  const big = await pg.evaluate(() => ({ fs: parseFloat(getComputedStyle(document.querySelector('.ins-sheet .ins-li')).fontSize), wide: document.documentElement.scrollWidth > window.innerWidth + 1, icon: document.querySelector('.ins-sheet .ins-li svg').getBoundingClientRect().width }));
  check('the text-size control enlarges the whole sheet (text and icons) without sideways scrolling', big.fs > size0 * 1.5 && !big.wide && big.icon > 30, [size0, big]);
  await pg.goto(`${URL0}?i=1000zz0000&l=en`); await pg.waitForFunction(() => window.AnesEMR && document.querySelector('.ptapp'));
  check('a damaged link shows a plain message asking for a new one (no sheet, no error)', await pg.evaluate(() => !document.querySelector('.ins-sheet') && /not valid/.test(document.querySelector('.ptapp [role="alert"]').textContent)));
  await pg.goto(`${URL0}?i=<script>&l=en`); await pg.waitForFunction(() => window.AnesEMR);
  check('anything that is not a code is ignored at start-up (the staff sign-in page opens)', await pg.evaluate(() => !document.querySelector('.ptapp') && !window.AnesEMR.v4.BOOT().i));
  await pg.close(); await b.close();
  check('no page errors on the patient pages', errors.length === 0, errors.slice(0, 4));

  /* ---------- staff side ---------- */
  const cs = await page.evaluate(() => { const S = window.AnesEMR.state; const c = S.db.cases.find(x => ['booked', 'preop', 'ready'].includes(x.status) && (S.db.P[x.pid].meds || []).length >= 3); return { id: c.id, pid: c.pid, n: S.db.P[c.pid].meds.length, start: c.start }; });
  await t.go('case', { id: cs.id });
  check('a case that has not gone to theatre shows "instructions for the patient" on the patient banner', await page.evaluate(() => !!document.querySelector('.ix-pb [data-act="insOpen"]')), cs);
  await page.click('.ix-pb [data-act="insOpen"]'); await page.waitForTimeout(120);
  const dlg = await page.evaluate(() => ({ date: document.querySelector('#insf-date').value, sched: document.querySelector('#insf-sched').value, arrive: document.querySelector('#insf-arrive').value, flags: document.querySelectorAll('#modal [data-flag]').length, rows: document.querySelectorAll('#modal .ins-form table tbody tr').length,
    qr: !!document.querySelector('#ins-out .qrbox svg'), href: document.querySelector('#ins-link').getAttribute('href'), top: document.querySelector('#modal .m-box').scrollTop, langs: document.querySelectorAll('#insf-lang option').length }));
  check('the dialog is filled from the case: date, time of surgery, arrival 2 hours earlier, the patient\'s medicines, six optional lines, 14 languages + "patient chooses"', /^\d{4}-\d\d-\d\d$/.test(dlg.date) && dlg.sched === (/^\d\d:\d\d$/.test(cs.start) ? cs.start : '09:00') && dlg.flags === 6 && dlg.rows >= 1 && dlg.langs === 15 && dlg.top === 0, dlg);
  check('…with a QR code and a link that carries the sheet', dlg.qr && /\?i=1[0-9a-z]{9,57}$/.test(dlg.href), dlg.href);
  await page.fill('#insf-sched', '14:00'); await page.dispatchEvent('#insf-sched', 'change'); await page.waitForTimeout(60);
  const ch1 = await page.evaluate(() => ({ out: document.querySelector('#ins-out').innerText, href: document.querySelector('#ins-link').getAttribute('href') }));
  check('changing the time of surgery recalculates the fasting times and the link at once (14:00 → 06:00 / 08:00 / 12:00)', /06:00/.test(ch1.out) && /08:00/.test(ch1.out) && /12:00/.test(ch1.out) && ch1.href !== dlg.href, ch1.out);
  await page.evaluate(() => { const el = document.querySelector('#modal [data-flag="glp"]'); if (!el.checked) el.click(); }); await page.waitForTimeout(60);
  await page.selectOption('#insf-lang', 'ja'); await page.waitForTimeout(60);
  const ch2 = await page.evaluate(() => ({ out: document.querySelector('#ins-out').innerText, href: document.querySelector('#ins-link').getAttribute('href'), dec: window.AnesEMR.v6.insDecode(new URL(document.querySelector('#ins-link').href).searchParams.get('i')) }));
  check('ticking "GLP-1" changes the summary to the longer fast (food and milk until 14:00 the day before, sweet clear drinks 06:00, water 10:00); choosing Japanese adds the language to the link', /10:00/.test(ch2.out) && ch2.href.endsWith('&l=ja') && ch2.dec.f.glp && ch2.dec.sched === '14:00' && /14:00 \(วันก่อน\)/.test(ch2.out) && /06:00/.test(ch2.out), ch2.out);
  /* print: in the chosen language */
  await page.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; window.__prClass = document.documentElement.classList.contains('pr-modal'); }; });
  await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(100);
  const pr = await page.evaluate(() => { const el = document.querySelector('#modal .ins-pr'); return { n: window.__printed, cls: window.__prClass, lang: el && el.lang, h1: el && el.querySelector('h1').textContent, open: !document.querySelector('#modal').hidden, plang: window.AnesEMR.state.plang || null }; });
  check('"print" prints the same sheet in the chosen language (Japanese) and keeps the dialog open; the staff screen stays Thai', pr.n === 1 && pr.cls && pr.lang === 'ja' && /手術前のご案内/.test(pr.h1) && pr.open && pr.plang === null, pr);
  /* record as given */
  await page.click('#modal [data-mi="2"]'); await page.waitForTimeout(120);
  const given = await page.evaluate(pid => { const S = window.AnesEMR.state, p = S.db.P[pid]; return { g: p.insGiven, btn: (document.querySelector('.ix-pb [data-act="insOpen"]') || {}).textContent, log: S.db.log[0] && S.db.log[0].type, closed: document.querySelector('#modal').hidden }; }, cs.pid);
  check('"record as given" stores who gave the instructions and when, shows it on the banner and in the activity log', given.g && given.g.sched === '14:00' && given.g.lang === 'ja' && /ให้คำแนะนำก่อนผ่าตัดแล้ว/.test(given.btn) && given.log === 'ins' && given.closed, given);
  /* preview of the patient's page from the dialog, and back */
  await page.click('.ix-pb [data-act="insOpen"]'); await page.waitForTimeout(120);
  await page.click('#modal [data-mi="0"]'); await page.waitForTimeout(200);
  const prev = await page.evaluate(() => ({ sheet: !!document.querySelector('.ptapp .ins-sheet'), back: !!document.querySelector('[data-act="ptExit"]') }));
  check('"see the patient\'s page" shows the sheet as the patient will see it, with a way back to the staff screen', prev.sheet && prev.back, prev);
  await page.click('[data-act="ptExit"]'); await page.waitForTimeout(120);
  check('…and back on the staff screen the case is still open', await page.evaluate(() => !document.querySelector('.ptapp') && !!document.querySelector('.ix-pb')));

  /* medicines the link cannot carry */
  const extra = await page.evaluate(pid => {
    const S = window.AnesEMR.state, V = window.AnesEMR.v6, p = S.db.P[pid], keep = p.meds; const D = window.AnesEMR.kb.DRUGS;
    p.meds = D.slice(0, 14).map(d => ({ g: d.g, s: '', ins: d.ins })).concat([{ g: 'Herbal mixture (unknown)', s: '' }]);
    const d = V.insDraft(pid); V.insOpen(pid); const txt = document.querySelector('#modal').innerText, n = V.insDecode(V.insEncode(d)).meds.length; p.meds = keep; return { known: d.meds.length, unknown: d.unknown, n, warn: /12/.test(document.querySelector('#ins-out .bad-t') ? document.querySelector('#ins-out .bad-t').textContent : ''), listed: /Herbal mixture \(unknown\)/.test(txt) };
  }, cs.pid);
  await page.keyboard.press('Escape'); await page.waitForTimeout(60);
  check('more than 12 medicines: the dialog warns that the link holds 12; a medicine that is not in the drug table is named as "not in the link"', extra.known === 14 && extra.n === 12 && extra.warn && extra.unknown.length === 1 && extra.listed, extra);

  /* who may give instructions */
  const t2 = await open({ user: 'surg01', lang: 'th' });
  await t2.go('case', { id: cs.id });
  const surg = await t2.page.evaluate(() => !!document.querySelector('[data-act="insOpen"]'));
  check('a surgeon does not get the button (instructions are given by the anesthesia team)', !surg);
  await t2.browser.close();
  const t3 = await open({ user: 'na01', lang: 'en' });
  await t3.go('case', { id: cs.id });
  const na = await t3.page.evaluate(() => { const b = document.querySelector('.ix-pb [data-act="insOpen"]'); return b ? b.textContent.trim() : ''; });
  check('a nurse anesthetist does; the button reads in English on the English screen', /Instructions/.test(na), na);
  await t3.browser.close();
  /* cases already in theatre or later do not offer it */
  const late = await page.evaluate(() => window.AnesEMR.state.db.cases.find(x => ['pacu', 'ward', 'done'].includes(x.status)).id);
  await t.go('case', { id: late });
  check('a case that is already in recovery or on the ward no longer offers pre-operative instructions', await page.evaluate(() => !document.querySelector('.ix-pb [data-act="insOpen"]')));
  await t.done();
})();
