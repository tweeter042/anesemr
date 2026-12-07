/* v6 — follow-up after day surgery, answered by the patient on the phone.
   Link: …?q=CODE&p=PID&f=1[sbg]&l=xx (s = spinal / epidural, b = nerve block, g = airway device). Answers travel through the same
   small store as the questionnaire, marked kind 'fu'. Worrying answers put the patient on the "call back" list; trouble breathing
   tells the patient at once to call 1669. Two pages share one browser profile here; localStorage stands in for the Apps Script store. */
const { chromium } = require('playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
const TH = /[฀-๿]/;
(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const errors = []; let n = 0, fails = 0;
  const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const openPage = async (q, vp) => { const pg = await ctx.newPage(); if (vp) await pg.setViewportSize(vp); pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) errors.push('CONSOLE ' + m.text()); }); await pg.goto(URL0 + (q || '')); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v6); return pg; };
  const PHONE = { width: 390, height: 800 };
  const staff = await openPage('');
  await staff.evaluate(() => { window.AnesEMR.state.lang = 'th'; window.AnesEMR.login('na01'); });
  const go = async (v, p) => { await staff.evaluate(([v, p]) => window.AnesEMR.go(v, p), [v, p || {}]); await staff.waitForTimeout(80); };

  /* ---------- rules ---------- */
  const u = await staff.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, base = { fPain: 'mild', fNv: 'none', fBleed: 'none', fFever: 'no', fUrine: 'ok', fDizzy: 'none', fBreath: 'no', fSat: 'good', fCall: 'no' };
    const vis = (f, a) => V.FU_ALL.filter(q => V.fuVisible(q, a || base, { f })).map(q => q.k).join();
    return { n: V.FU_ALL.length, none: vis(''), g: vis('g'), s: vis('s'), b: vis('b'), sbg: vis('sbg'), pain: vis('', { ...base, fPain: 'sev' }),
      missOk: V.fuMissing(base, { f: '' }).map(q => q.k), missG: V.fuMissing(base, { f: 'g' }).map(q => q.k), missPain: V.fuMissing({ ...base, fPain: 'mod' }, { f: '' }).map(q => q.k),
      lvOk: V.fuLevel(base), rules: V.FU_RULES.map(([k, v, lv]) => [k, v, lv, V.fuLevel({ ...base, [k]: v }), V.fuFlags({ ...base, [k]: v }).length]),
      tech: Object.fromEntries(S.db.cases.map(c => [c.id, V.fuTechFlags(c)])), link: V.fuLink('P60', 'ABC234', 'bg', 'my'),
      seed: Object.values(S.db.fu).map(f => [f.pid, V.fuLevel(f.ans), f.lang, f.cid]), pend: V.fuPending().map(c => c.id), need: V.fuNeedCall().map(f => f.pid) };
  });
  check('14 questions in 2 parts; without an anesthetic detail the 3 technique questions stay hidden', u.n === 14 && !/fThroat|fHead|fNumb|fPainCtl/.test(u.none) && u.none.split(',').length === 10, u.none);
  check('airway device → sore throat question; spinal / epidural → postural headache and numbness; nerve block → numbness only', /fThroat/.test(u.g) && !/fHead|fNumb/.test(u.g) && /fHead/.test(u.s) && /fNumb/.test(u.s) && !/fThroat/.test(u.s) && /fNumb/.test(u.b) && !/fHead|fThroat/.test(u.b) && u.sbg.split(',').length === 13, [u.g, u.s, u.b]);
  check('"does the pain medicine help?" appears only with moderate or severe pain, and is then required', /fPainCtl/.test(u.pain) && u.missPain.join() === 'fPainCtl' && u.missOk.length === 0 && u.missG.join() === 'fThroat', [u.missPain, u.missG]);
  check('a normal set of answers needs no call', u.lvOk === 'ok');
  check('each of the 13 worrying answers alone puts the patient on the call-back list; trouble breathing alone is "urgent"', u.rules.length === 13 && u.rules.every(([k, v, lv, got, nf]) => got === lv && nf === 1) && u.rules.filter(r => r[2] === 'urgent').map(r => r[0]).join() === 'fBreath', u.rules.filter(r => r[3] !== r[2]));
  check('the technique letters come from the anesthetic record (spinal → s, block → b, tube / LMA / GA → g)', u.tech.C6 === 's' && u.tech.C15 === 'b' && u.tech.C24 === 'g' && u.tech.C25 === 'bg' && u.tech.C7 === 'g', [u.tech.C6, u.tech.C15, u.tech.C24, u.tech.C25]);
  check('the link carries the code, the patient, the technique letters and the language — nothing else', /\?q=ABC234&p=P60&f=1bg&l=my$/.test(u.link), u.link);
  check('sample data: one answer with nothing worrying, one worrying answer in Vietnamese, one day-surgery patient who has not answered', JSON.stringify(u.seed) === '[["P7","ok","th","C7"],["P59","call","vi","C24"]]' && u.pend.join() === 'C25' && u.need.join() === 'P59', [u.seed, u.pend]);

  /* ---------- staff list ---------- */
  await go('followup');
  const l1 = await staff.evaluate(() => ({ tabs: [...document.querySelectorAll('.tabs .tab')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), cards: [...document.querySelectorAll('.fu-card')].map(x => x.className), flags: [...document.querySelectorAll('.fu-card .fu-flags li')].map(x => x.textContent), note: (document.querySelector('.fu-note [lang]') || {}).lang,
    badge: (document.querySelector('.side [data-go="followup"] .badge, nav [data-go="followup"] .nb, [data-go="followup"] em') || {}).textContent, lang: (document.querySelector('.fu-card .pqlang') || {}).textContent }));
  check('the page opens on "call back": 1 card with the reasons listed (severe pain, pain medicine not helping, vomiting, asked for a call)', l1.cards.length === 1 && /call/.test(l1.cards[0]) && l1.flags.length === 4 && /ปวดมาก/.test(l1.flags.join()) && /ต้องโทรกลับ 1/.test(l1.tabs[0]), l1);
  check('what the patient wrote is shown as written, marked with its language (Vietnamese)', l1.note === 'vi' && /Tiếng Việt/.test(l1.lang), [l1.note, l1.lang]);
  check('the menu shows how many patients wait for a call', await staff.evaluate(() => /1/.test((document.querySelector('[data-go="followup"]') || {}).textContent || '')));
  await go('followup', { tab: 'pend' });
  check('the page has a "fetch latest answers" button and says when it last checked', await staff.evaluate(() => !!document.querySelector('.phead [data-act="fuRefresh"]') && /ตรวจคำตอบใหม่ล่าสุด/.test(document.querySelector("main").innerText)));
  check('"not answered yet" lists the day-surgery patient who went home yesterday, with a button for the QR code', await staff.evaluate(() => document.querySelectorAll('.tbl.list tbody tr').length === 1 && !!document.querySelector('[data-act="fuQR"][data-pid="P60"]')));

  /* ---------- QR, then the patient answers on a phone ---------- */
  await staff.click('[data-act="fuQR"][data-pid="P60"]'); await staff.waitForTimeout(120);
  const qr = await staff.evaluate(() => ({ svg: !!document.querySelector('#fu-qr svg'), href: document.querySelector('#fu-link').getAttribute('href'), langs: document.querySelectorAll('#fu-lang option').length }));
  check('the QR dialog shows a code and a link with the technique letters of this anesthetic (block + airway device)', qr.svg && /\?q=[A-Z0-9]+&p=P60&f=1bg$/.test(qr.href) && qr.langs === 15, qr);
  await staff.selectOption('#fu-lang', 'en'); await staff.waitForTimeout(60);
  const href = await staff.evaluate(() => document.querySelector('#fu-link').getAttribute('href'));
  check('choosing the patient\'s language adds it to the link and redraws the code', href.endsWith('&l=en'), href);
  const q = href.slice(href.indexOf('?'));
  const pt = await openPage(q, PHONE);
  const p1 = await pt.evaluate(() => ({ h1: document.querySelector('.ptapp h1').textContent, text: document.querySelector('.ptapp').innerText, yob: !!document.querySelector('#pt-yob'), sub: (document.querySelector('.pt-brand small, .pt-sub') || {}).textContent }));
  check('the patient\'s page opens on "How are you after your surgery?" and asks for the year of birth first', /How are you after your surgery/.test(p1.h1) && p1.yob && /about 2 minutes/.test(p1.text) && !/Health questionnaire before/.test(p1.text), p1.h1);
  await pt.fill('#pt-yob', '1999'); await pt.click('[data-act="ptVerify"]'); await pt.waitForTimeout(80);
  check('a wrong year of birth is refused', await pt.evaluate(() => !document.querySelector('.pq-step') && !!document.querySelector('.pt-err, [role="alert"]')));
  await pt.fill('#pt-yob', '1986'); await pt.click('[data-act="ptVerify"]'); await pt.waitForTimeout(80);
  const s1 = await pt.evaluate(() => ({ qs: [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q), title: document.querySelector('.ptapp h1, .ptapp h2').textContent }));
  check('part 1 of 2 asks about today: pain, nausea, bleeding, fever, urine, dizziness, breathing', s1.qs.join() === 'fPain,fNv,fBleed,fFever,fUrine,fDizzy,fBreath', s1.qs);
  const pick = (k, v) => pt.click(`.pq-item[data-q="${k}"] [data-v="${v}"]`);
  await pick('fPain', 'sev'); await pt.waitForTimeout(40);
  check('choosing severe pain opens the question about the pain medicine', await pt.evaluate(() => !!document.querySelector('.pq-item[data-q="fPainCtl"]')));
  await pick('fPainCtl', 'no'); await pick('fNv', 'none'); await pick('fBleed', 'none'); await pick('fFever', 'no'); await pick('fUrine', 'ok'); await pick('fDizzy', 'none');
  await pick('fBreath', 'yes'); await pt.waitForTimeout(60);
  const urg = await pt.evaluate(() => { const el = document.querySelector('.pq-item[data-q="fBreath"] .fu-urg'); return el ? { role: el.getAttribute('role'), t: el.textContent } : null; });
  check('answering "yes" to trouble breathing shows the warning at once, under the question: call 1669 or go to the nearest hospital now', urg && /1669/.test(urg.t) && /nearest hospital/.test(urg.t) && urg.role === 'alert', urg);
  await pick('fBreath', 'no'); await pt.waitForTimeout(60);
  check('…and it goes away when the answer is changed to "no"', await pt.evaluate(() => !document.querySelector('.fu-urg')));
  await pt.click('[data-act="ptNext"]'); await pt.waitForTimeout(80);
  const s2 = await pt.evaluate(() => [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q));
  check('part 2 fits this anesthetic: sore throat (airway device) and numbness (block), no headache question (no spinal)', s2.join() === 'fThroat,fNumb,fSat,fCall,fNote', s2);
  await pt.click('[data-act="ptNext"]'); await pt.waitForTimeout(80);
  check('unanswered questions are named before moving on', await pt.evaluate(() => document.querySelectorAll('.pq-item.miss, .pq-item .pq-miss, .pq-err').length >= 1 || /Please answer/.test(document.querySelector('.ptapp').innerText)));
  await pick('fThroat', 'no'); await pick('fNumb', 'yes'); await pick('fSat', 'ok'); await pick('fCall', 'no');
  await pt.fill('.pq-item[data-q="fNote"] textarea', 'My groin is still numb this morning.');
  await pt.click('[data-act="ptNext"]'); await pt.waitForTimeout(80);
  const rev = await pt.evaluate(() => ({ text: document.querySelector('.ptapp').innerText, send: !!document.querySelector('[data-act="ptSend"]') }));
  check('the review page lists the answers before sending', rev.send && /Severe/.test(rev.text) && /still numb this morning/.test(rev.text), rev.text.slice(0, 200));
  await pt.click('[data-act="ptSend"]'); await pt.waitForFunction(() => document.querySelector('.pq-done'), null, { timeout: 5000 });
  const done = await pt.evaluate(() => ({ text: document.querySelector('.pq-done').innerText, urg: !!document.querySelector('.pq-done .fu-urg') }));
  check('after sending, a worrying answer is told: a nurse will phone you back; if worse, phone the clinic or 1669', /nurse will phone you back/.test(done.text) && /0-0000-0000/.test(done.text) && /1669/.test(done.text) && !done.urg, done.text);
  const stored = await pt.evaluate(() => { const k = Object.keys(localStorage).filter(k => /pq|store|anes/i.test(k)); return k.map(x => localStorage.getItem(x)).join('|'); });
  check('the record in the store is marked kind "fu" and carries no name and no hospital number', /"kind":"fu"/.test(stored) && !/71655/.test(stored) && !/Thanakorn|ธนากร/.test(stored), stored.slice(0, 300));

  /* ---------- the answer reaches the staff screen ---------- */
  await staff.evaluate(() => window.AnesEMR.v4.pqSync()); await staff.waitForTimeout(400);
  const arr = await staff.evaluate(() => { const S = window.AnesEMR.state, f = S.db.fu.P60; return { f: f && { lang: f.lang, cid: f.cid, fl: f.f, lv: window.AnesEMR.v6.fuLevel(f.ans), note: f.ans.fNote }, pq: !!S.db.pq.P60, log: S.db.log[0].type, modal: document.querySelector('#modal').hidden, toast: (document.querySelector('.toast') || {}).textContent, need: window.AnesEMR.v6.fuNeedCall().map(x => x.pid), pend: window.AnesEMR.v6.fuPending().length }; });
  check('the staff screen receives it: linked to the case, on the call-back list, off the "not answered" list; the QR dialog closes by itself', arr.f && arr.f.cid === 'C25' && arr.f.fl === 'bg' && arr.f.lv === 'call' && arr.f.lang === 'en' && arr.need.includes('P60') && arr.pend === 0 && arr.modal, arr);
  check('a follow-up answer is never taken for a pre-operative questionnaire', !arr.pq && arr.log === 'fu');
  check('a notice says who needs a call', /ต้องโทรกลับ/.test(arr.toast || ''), arr.toast);
  await go('followup');
  const l2 = await staff.evaluate(() => [...document.querySelectorAll('.fu-card')].map(c => ({ pid: c.dataset.fu, flags: [...c.querySelectorAll('.fu-flags li')].map(x => x.textContent), btn: [...c.querySelectorAll('.btnrow button')].map(b => b.dataset.act).filter(Boolean) })));
  const c60 = l2.find(c => c.pid === 'P60');
  check('the new card lists its reasons (severe pain, pain medicine not helping, still numb) and offers "record the call" and "copy into the post-operative visit"', l2.length === 2 && c60 && c60.flags.length === 3 && c60.btn.join() === 'fuCall,fuImport', l2);

  /* record the call */
  await staff.click('.fu-card[data-fu="P60"] [data-act="fuCall"]'); await staff.waitForTimeout(100);
  await staff.selectOption('#fuc-out', 'none'); await staff.click('#modal [data-mi="1"]'); await staff.waitForTimeout(120);
  check('"no answer" keeps the patient on the call-back list', await staff.evaluate(() => { const f = window.AnesEMR.state.db.fu.P60; return !f.call && f.tries === 1 && !!document.querySelector('.fu-card[data-fu="P60"]'); }));
  await staff.click('.fu-card[data-fu="P60"] [data-act="fuCall"]'); await staff.waitForTimeout(100);
  await staff.selectOption('#fuc-out', 'advice'); await staff.fill('#fuc-note', 'ชาบริเวณขาหนีบจาก nerve block คาดว่าหายใน 24 ชม. แนะนำยาแก้ปวดตามเวลา'); await staff.click('#modal [data-mi="1"]'); await staff.waitForTimeout(120);
  const called = await staff.evaluate(() => { const f = window.AnesEMR.state.db.fu.P60; return { call: f.call, need: window.AnesEMR.v6.fuNeedCall().map(x => x.pid), tabs: [...document.querySelectorAll('.tabs .tab')].map(x => x.textContent.replace(/\s+/g, ' ').trim()) }; });
  check('recording the outcome stores who called, when, and the note, and moves the card to "called"', called.call && called.call.out === 'advice' && /nerve block/.test(called.call.note) && /จันทร์เพ็ญ/.test(called.call.by) && !called.need.includes('P60') && /โทรแล้ว 1/.test(called.tabs[2]), called);
  await go('followup', { tab: 'called' });
  check('the "called" card shows the outcome and no longer offers "record the call"', await staff.evaluate(() => { const c = document.querySelector('.fu-card[data-fu="P60"]'); return !!c && /called/.test(c.className) && !!c.querySelector('.fu-call') && !c.querySelector('[data-act="fuCall"]') && !!c.querySelector('[data-act="fuImport"]'); }));

  /* copy into the post-operative visit */
  await staff.click('.fu-card[data-fu="P60"] [data-act="fuImport"]'); await staff.waitForTimeout(200);
  const imp = await staff.evaluate(() => { const S = window.AnesEMR.state, c = S.db.cases.find(x => x.id === 'C25'); return { po: c.postop, sign: !!c.sign.postop, route: S.route, imp: !!S.db.fu.P60.imp }; });
  check('"copy into the post-operative visit" fills the visit record (telephone visit, pain 8 at rest, pain relief poor, prolonged block, satisfaction 4) and opens it — unsigned, for the nurse to check',
    imp.po.vType === 'phone' && imp.po.nrsRest === 8 && imp.po.painSat === 'poor' && imp.po.comps.join() === 'Prolonged motor block' && imp.po.sat === '4' && !imp.sign && imp.route.v === 'case' && imp.route.p.tab === 'postop' && imp.imp, imp);
  await go('followup', { tab: 'called' });
  check('the card then says "copied" instead of offering the button again', await staff.evaluate(() => { const c = document.querySelector('.fu-card[data-fu="P60"]'); return !c.querySelector('[data-act="fuImport"]') && !!c.querySelector('.pill.ok'); }));

  /* ---------- urgent path, in Burmese ---------- */
  const pt2 = await openPage('?q=URGENT1&p=P7&f=1g&l=my', PHONE);
  await pt2.fill('#pt-yob', '1998'); await pt2.click('[data-act="ptVerify"]'); await pt2.waitForTimeout(80);
  const pick2 = (k, v) => pt2.click(`.pq-item[data-q="${k}"] [data-v="${v}"]`);
  for (const [k, v] of [['fPain', 'none'], ['fNv', 'none'], ['fBleed', 'none'], ['fFever', 'no'], ['fUrine', 'ok'], ['fDizzy', 'none'], ['fBreath', 'yes']]) await pick2(k, v);
  await pt2.click('[data-act="ptNext"]'); await pt2.waitForTimeout(80);
  for (const [k, v] of [['fThroat', 'no'], ['fSat', 'good'], ['fCall', 'no']]) await pick2(k, v);
  await pt2.click('[data-act="ptNext"]'); await pt2.waitForTimeout(80);
  await pt2.click('[data-act="ptSend"]'); await pt2.waitForFunction(() => document.querySelector('.pq-done'), null, { timeout: 5000 });
  const d2 = await pt2.evaluate(() => ({ urg: !!document.querySelector('.pq-done .fu-urg'), text: document.querySelector('.pq-done').innerText, lang: document.documentElement.lang }));
  check('trouble breathing: the last page is the urgent warning (1669, nearest hospital), in the patient\'s language', d2.urg && /1669/.test(d2.text) && /[က-႟]/.test(d2.text) && !/[A-Za-z]{6,}/.test(d2.text) && !TH.test(d2.text) && d2.lang === 'my', d2);
  await staff.evaluate(() => window.AnesEMR.v4.pqSync()); await staff.waitForTimeout(400);
  await go('followup');
  const l3 = await staff.evaluate(() => [...document.querySelectorAll('.fu-card')].map(c => ({ pid: c.dataset.fu, cls: c.className, st: c.querySelector('.fu-st').textContent })));
  check('on the staff list the urgent patient comes first, marked "urgent — call now"; a newer answer replaces the earlier one of the same patient', l3[0].pid === 'P7' && /urgent/.test(l3[0].cls) && /ด่วน/.test(l3[0].st) && l3.length === 2, l3);

  /* ---------- every language ---------- */
  const info = await staff.evaluate(() => { const V = window.AnesEMR.v5; V.ptInstall(); return { codes: V.PT_CODES, title: Object.fromEntries(V.PT_CODES.map(l => [l, V.PT_UI.fuTitle[l]])), en: V.ptSlots().filter(([k]) => /^(fq|fs|fo)\./.test(k) || /^u\.fu/.test(k)).map(([k, o]) => o.en).filter(s => s.length >= 10), th: V.ptSlots().filter(([k]) => /^(fq|fs|fo)\./.test(k) || /^u\.fu/.test(k)).map(([k, o]) => o.th).filter(s => s.length >= 6) }; });
  for (const l of info.codes) {
    const pg = await openPage(`?q=LANG${l.toUpperCase()}9&p=P25&f=1sbg&l=${l}`, PHONE);
    const h1 = await pg.evaluate(() => document.querySelector('.ptapp h1').textContent);
    const yob = await pg.evaluate(() => window.AnesEMR.state.db.P.P25.dob.slice(0, 4));
    await pg.fill('#pt-yob', yob); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(60);
    let text = await pg.evaluate(() => document.querySelector('.ptapp').innerText);
    await pg.evaluate(() => { for (const it of document.querySelectorAll('.pq-item')) { const o = it.querySelector('.pq-o:last-of-type, [data-v]:last-of-type'); if (o) o.click(); } const y = document.querySelector('.pq-item[data-q="fBreath"] [data-v="yes"]'); if (y) y.click(); }); await pg.waitForTimeout(40);
    text += await pg.evaluate(() => document.querySelector('.ptapp').innerText);
    await pg.evaluate(() => { const x = document.createElement('button'); x.dataset.act = 'ptGo'; x.dataset.i = 1; x.hidden = true; document.querySelector('.ptapp').appendChild(x); x.click(); }); await pg.waitForTimeout(40);
    text += await pg.evaluate(() => document.querySelector('.ptapp').innerText);
    const wide = await pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const en = l === 'en' ? [] : info.en.filter(s => text.includes(s)), th = l === 'th' ? [] : info.th.filter(s => text.includes(s));
    check(`[${l}] the follow-up is in that language only: title, both parts, all options, the urgent warning; no sideways scrolling on a phone`, h1 === info.title[l] && en.length === 0 && th.length === 0 && !wide && !/[{}]/.test(text) && /1669/.test(text), { h1, en: en.slice(0, 2), th: th.slice(0, 2), wide });
    await pg.close();
  }

  /* ---------- who may act ---------- */
  await staff.evaluate(() => { window.AnesEMR.logout(); window.AnesEMR.login('admin01'); }); await go('followup');
  check('an administrator can read the list but gets no "record the call" or "copy" buttons', await staff.evaluate(() => document.querySelectorAll('.fu-card').length >= 1 && !document.querySelector('.fu-card [data-act="fuCall"], .fu-card [data-act="fuImport"]')));
  check('no page errors', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
})();
