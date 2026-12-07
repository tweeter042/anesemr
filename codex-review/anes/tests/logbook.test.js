/* v6 — trainee logbook: experience counted from the anesthetic records that name the trainee, example minimums (labelled as
   examples, editable by an administrator), the ten EPAs with five entrustment levels, and sign-off by the supervisor. */
const { open } = require('./harness');
(async () => {
  const t = await open({ user: 'anes01', lang: 'th' });
  const { check, page } = t;
  const d = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, cs = id => S.db.cases.find(c => c.id === id), keys = id => V.lbCount(cs(id)).join();
    return { items: V.LB_ITEMS.length, groups: [...new Set(V.LB_ITEMS.map(i => i.g))].join(), bil: V.LB_ITEMS.every(i => i.l.th && i.l.en) && V.LB_EPA.every(l => l.th && l.en) && V.LB_LEVEL.slice(1).every(l => l.th && l.en), epa: V.LB_EPA.length, epa1: V.LB_EPA[0].en, epa7: V.LB_EPA[6].th, lv: V.LB_LEVEL.length - 1, lv5: V.LB_LEVEL[5].th,
      tr: V.lbTrainees().map(u => u.u + ':' + u.level).join(), c1: keys('C1'), c2: keys('C2'), c6: keys('C6'), c17: keys('C17'), c7: keys('C7'),
      cases: Object.fromEntries(V.lbTrainees().map(u => [u.u, V.lbCases(u.u).map(x => x.c.id + (x.ok ? '+' : '')).join()])), tot: V.lbTotals('res01').rows.map(r => [r.it.k, r.base, r.live, r.n, r.min]), r1: S.db.lb.res02.base, r3: V.lbTotals('res03').rows.filter(r => r.min && r.n >= r.min).length,
      mins: JSON.stringify(S.db.lbMin) === JSON.stringify(V.LB_MIN_EX), epaSeed: Object.keys(S.db.lb.res01.epa).length, epaStu: Object.keys(S.db.lb.sna01.epa).length, sane: V.lbTrainees().every(u => { const b = S.db.lb[u.u].base; return b.ga <= b.total && b.ett <= b.ga && b.sga >= 0; }) };
  });
  check('19 experience items in 5 groups, 10 EPAs and 5 entrustment levels, all in Thai and English', d.items === 19 && d.groups === 'vol,tech,proc,pt,svc' && d.epa === 10 && d.lv === 5 && d.bil);
  check('the EPA titles and the levels are those of the curriculum (EPA 1 "Provide preanesthetic evaluation and preparation", EPA 7 "จัดการภาวะวิกฤต", level 5 "…ควบคุมผู้ที่มีประสบการณ์น้อยกว่า")', d.epa1 === 'Provide preanesthetic evaluation and preparation' && d.epa7 === 'จัดการภาวะวิกฤต' && /ควบคุมผู้ที่มีประสบการณ์น้อยกว่า/.test(d.lv5));
  check('five trainees: three residents and two student nurse anesthetists', d.tr === 'res01:resident,res02:resident,res03:resident,sna01:student,sna02:student', d.tr);
  check('a record counts towards what it contains: lap chole in a 68-year-old ASA 3 → GA, intubation, aged 65+, ASA 3+', /total/.test(d.c1) && /ga/.test(d.c1) && /ett/.test(d.c1) && /ger/.test(d.c1) && /asa3/.test(d.c1) && !/ob|ped|emer/.test(d.c1), d.c1);
  check('…emergency laparotomy → emergency; cesarean under spinal → spinal + obstetric, not GA; VATS lobectomy → thoracic; day-case breast lump with LMA → supraglottic airway, no intubation', /emer/.test(d.c2) && /spinal/.test(d.c6) && /ob/.test(d.c6) && !/ga/.test(d.c6) && /thoracic/.test(d.c17) && /sga/.test(d.c7) && !/ett/.test(d.c7), [d.c2, d.c6, d.c17, d.c7]);
  check('cases are found by the provider names in the anesthetic record; a case finished before today is already signed off', d.cases.res01 === 'C1' && d.cases.res02 === 'C2' && d.cases.sna01 === 'C6+' && d.cases.res03 === '' && d.cases.sna02 === '', d.cases);
  check('done = number brought forward + records in this app (one more anesthetic, GA, intubation … for the second-year resident)', d.tot.every(r => r[3] === r[1] + r[2]) && d.tot.find(r => r[0] === 'total')[2] === 1 && d.tot.find(r => r[0] === 'ga')[2] === 1 && d.tot.find(r => r[0] === 'spinal')[2] === 0, d.tot.slice(0, 3));
  check('sample numbers are coherent (GA ≤ all, intubations ≤ GA); a first-year resident has no cardiac cases yet, a third-year has reached several example minimums', d.sane && d.r1.cardiac === 0 && d.r3 >= 3, [d.r1.cardiac, d.r3]);
  check('the minimums start as the example table; residents carry an assessment for each of the 10 EPAs, students none', d.mins && d.epaSeed === 10 && d.epaStu === 0);

  /* supervisor's view */
  await t.go('logbook', { u: 'res01' });
  const p1 = await page.evaluate(() => ({ who: [...document.querySelectorAll('.lb-who .seg-b')].map(b => b.textContent.trim()), on: document.querySelector('.lb-who .seg-b.on').textContent, tiles: [...document.querySelectorAll('.lb-tiles b')].map(b => b.textContent), rows: document.querySelectorAll('.lb-tbl tbody tr:not(.lb-g)').length, grp: document.querySelectorAll('.lb-tbl .lb-g').length, meters: document.querySelectorAll('.lb-tbl [role="meter"]').length,
    epa: document.querySelectorAll('.lb-epa tbody tr').length, sign: document.querySelectorAll('[data-act="lbSign"]').length, assess: document.querySelectorAll('[data-act="lbEpa"]').length, text: document.querySelector('main, #app').innerText, sys: window.AnesEMR.state.sys, wide: document.documentElement.scrollWidth > window.innerWidth + 1 }));
  check('an anesthesiologist picks a trainee and sees: totals, the cases from this app, 19 rows against the minimums (18 with a meter), and the 10 EPAs', p1.who.length === 5 && /ณิชา/.test(p1.on) && p1.rows === 19 && p1.grp === 5 && p1.meters === 18 && p1.epa === 10 && p1.sys === 'edu' && !p1.wide, [p1.rows, p1.meters, p1.epa]);
  check('the page says in three places that the minimums are examples, not the College\'s criteria, and names the curriculum the EPAs come from', (p1.text.match(/ตัวอย่าง/g) || []).length >= 3 && /ไม่ใช่เกณฑ์ของราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย/.test(p1.text) && /รามาธิบดี พ\.ศ\. 2566/.test(p1.text));
  check('one finished case waits for sign-off', p1.tiles[3] === '1' && p1.sign === 1 && p1.assess === 10, p1.tiles);
  await page.click('[data-act="lbSign"]'); await page.waitForTimeout(120);
  const s1 = await page.evaluate(() => ({ ok: window.AnesEMR.state.db.lb.res01.ok.C1, tile: [...document.querySelectorAll('.lb-tiles b')].map(b => b.textContent)[3], pill: (document.querySelector('.lb-cases .pill.ok') || {}).textContent, btn: document.querySelectorAll('[data-act="lbSign"]').length, log: window.AnesEMR.state.db.log[0].type }));
  check('signing off records who and when, and clears the waiting count', s1.ok && /ศิริพร/.test(s1.ok.by) && s1.tile === '0' && /รับรองแล้ว/.test(s1.pill || '') && s1.btn === 0 && s1.log === 'lb', s1);
  await page.click('[data-act="lbEpa"][data-i="6"]'); await page.waitForTimeout(100);
  const e0 = await page.evaluate(() => ({ radios: document.querySelectorAll('#modal input[name="lb-lv"]').length, cur: (document.querySelector('#modal input[name="lb-lv"]:checked') || {}).value, hist: /ประวัติ/.test(document.querySelector('#modal').innerText), n0: window.AnesEMR.state.db.lb.res01.epa[6].length, lv0: window.AnesEMR.state.db.lb.res01.epa[6][0].lv }));
  await page.check('#modal input[name="lb-lv"][value="4"]'); await page.fill('#lb-note', 'ใส่ epidural ได้เองในผู้ป่วยไม่ซับซ้อน'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(120);
  const e1 = await page.evaluate(() => { const h = window.AnesEMR.state.db.lb.res01.epa[6]; return { n: h.length, lv: h[0].lv, by: h[0].by, note: h[0].note, old: h[1].lv, row: document.querySelector('.lb-epa tbody tr:nth-child(6)').innerText.replace(/\s+/g, ' '), tile: [...document.querySelectorAll('.lb-tiles b')].map(b => b.textContent)[2] }; });
  check('an EPA assessment offers the 5 levels with the present one chosen and the history shown; saving keeps the history and shows the new level in words', e0.radios === 5 && e0.cur && e0.hist && e0.n0 >= 1 && e1.n === e0.n0 + 1 && e1.old === e0.lv0 && e1.lv === 4 && /ศิริพร/.test(e1.by) && /epidural/.test(e1.note) && /ระดับ 4/.test(e1.row) && /ให้ความช่วยเหลือเมื่อต้องการ/.test(e1.row), e1);
  /* a record still being written, and a student */
  await t.go('logbook', { u: 'res02' });
  check('a case still in theatre is listed as "record not finished" and cannot be signed off yet', await page.evaluate(() => /ยังบันทึกไม่เสร็จ/.test(document.querySelector('.lb-cases').innerText) && document.querySelectorAll('[data-act="lbSign"]').length === 0));
  await t.go('logbook', { u: 'sna01' });
  const st = await page.evaluate(() => ({ epa: !!document.querySelector('.lb-epa'), text: document.querySelector('main, #app').innerText, tiles: document.querySelectorAll('.lb-tiles > div').length, mins: [...document.querySelectorAll('.lb-tbl tbody tr:not(.lb-g)')].filter(r => r.querySelector('[role="meter"]')).length }));
  check('a student nurse anesthetist\'s page has no EPA table (they belong to the residency curriculum) and fewer items with a minimum', !st.epa && /EPA ในระบบนี้เป็นของหลักสูตรแพทย์ประจำบ้าน/.test(st.text) && st.tiles === 3 && st.mins === 9, st.mins);
  /* a new record counts at once */
  const live = await page.evaluate(() => { const V = window.AnesEMR.v6, S = window.AnesEMR.state, c = S.db.cases.find(x => x.id === 'C20'), nm = S.db.users.find(u => u.u === 'res03').name.th, before = V.lbTotals('res03').rows[0].n; c.intra.providers.push({ name: nm, role: 'resident', start: '11:01', end: '13:00' }); const a = V.lbTotals('res03'); return { before, after: a.rows[0].n, cases: a.cases.map(x => x.c.id).join(), keys: a.cases[0].keys.join() }; });
  check('naming a trainee as a provider in a record adds it to the logbook at once', live.after === live.before + 1 && live.cases === 'C20' && /ga/.test(live.keys), live);

  /* who may do what */
  const t2 = await open({ user: 'na01', lang: 'th' });
  await t2.go('logbook', { u: 'res03' });
  const n1 = await t2.page.evaluate(() => ({ sign: document.querySelectorAll('[data-act="lbSign"]').length, epa: document.querySelectorAll('[data-act="lbEpa"]').length }));
  await t2.page.evaluate(() => { const S = window.AnesEMR.state, c = S.db.cases.find(x => x.id === 'C20'); c.intra.providers.push({ name: S.db.users.find(u => u.u === 'sna02').name.th, role: 'student', start: '11:01', end: '13:00' }); c.intra.providers.push({ name: S.db.users.find(u => u.u === 'res03').name.th, role: 'resident', start: '11:01', end: '13:00' }); });
  await t2.go('logbook', { u: 'sna02' }); const n2 = await t2.page.evaluate(() => document.querySelectorAll('[data-act="lbSign"]').length);
  await t2.go('logbook', { u: 'res03' }); const n3 = await t2.page.evaluate(() => ({ sign: document.querySelectorAll('[data-act="lbSign"]').length, wait: /รอรับรอง/.test(document.querySelector('.lb-cases').innerText) }));
  check('a nurse anesthetist can sign off a student\'s cases but not a resident\'s, and cannot assess EPAs', n1.epa === 0 && n2 === 1 && n3.sign === 0 && n3.wait, [n1, n2, n3]);
  await t2.browser.close();
  const t3 = await open({ user: 'res01', lang: 'en' });
  await t3.go('logbook', { u: 'res03' });
  const own = await t3.page.evaluate(() => ({ who: document.querySelectorAll('.lb-who').length, name: document.querySelector('.lb-head h2').textContent, btn: document.querySelectorAll('[data-act="lbSign"], [data-act="lbEpa"], [data-act="lbMin"]').length, h1: document.querySelector('h1').textContent, lv: document.querySelector('.lb-epa tbody tr').innerText }));
  check('a trainee sees only their own logbook, without any sign-off or assessment button; in English on the English screen', own.who === 0 && /Nicha/.test(own.name) && own.btn === 0 && /Trainee logbook/.test(own.h1) && /Level \d — (Observes|Acts)/.test(own.lv), own);
  await t3.browser.close();
  const t4 = await open({ user: 'admin01', lang: 'th' });
  await t4.go('logbook', { u: 'res03' });
  const a0 = await t4.page.evaluate(() => ({ btn: !!document.querySelector('[data-act="lbMin"]'), sign: document.querySelectorAll('[data-act="lbSign"], [data-act="lbEpa"]').length, fob: [...document.querySelectorAll('.lb-tbl tbody tr')].find(r => /กล้องส่องหลอดลม/.test(r.innerText)).innerText.replace(/\s+/g, ' ') }));
  await t4.page.click('[data-act="lbMin"]'); await t4.page.waitForTimeout(100);
  const inputs = await t4.page.evaluate(() => document.querySelectorAll('#modal .lb-min').length);
  await t4.page.fill('#modal .lb-min[data-lv="resident"][data-k="fob"]', '5'); await t4.page.fill('#modal .lb-min[data-lv="student"][data-k="sga"]', '0'); await t4.page.click('#modal [data-mi="1"]'); await t4.page.waitForTimeout(120);
  const a1 = await t4.page.evaluate(() => ({ min: window.AnesEMR.state.db.lbMin.resident.fob, stu: window.AnesEMR.state.db.lbMin.student.sga, fob: [...document.querySelectorAll('.lb-tbl tbody tr')].find(r => /กล้องส่องหลอดลม/.test(r.innerText)).innerText.replace(/\s+/g, ' '), ex: window.AnesEMR.v6.LB_MIN_EX.resident.fob }));
  check('an administrator can change the example minimums (38 boxes: 19 items × 2 kinds of trainee) but cannot sign off or assess; the table follows at once and the built-in examples stay untouched', a0.btn && a0.sign === 0 && inputs === 38 && a1.min === 5 && a1.stu === 0 && / 5 /.test(a1.fob) && a1.ex === 10 && a0.fob !== a1.fob, [a0.fob, a1.fob]);
  await t4.browser.close();
  await t.done();
})();
