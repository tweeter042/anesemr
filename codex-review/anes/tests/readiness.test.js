/* v6 — daily readiness checks (anesthesia machines after ASA 2008, carts, crisis kits) and the controlled-drug register
   (issue → given, read from the anesthetic record → wasted with a witness / returned → count at the change of shift). */
const { open } = require('./harness');
(async () => {
  const t = await open({ user: 'na02', lang: 'th' });
  const { check, page } = t;
  const txt = sel => page.evaluate(s => (document.querySelector(s) || { innerText: '' }).innerText, sel);
  /* ---------- lists and sample data ---------- */
  const d = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, L = V.RD_LISTS, rooms = V.rdRooms(), slots = V.rdSlots(), today = S.db.cases.find(c => c.id === 'C8').date;
    const late = [...new Set(S.db.cases.filter(c => c.date === today && c.status === 'booked' && c.start >= '13:30').map(c => c.or))];
    return { lists: Object.keys(L), m: L.machine.items.map(i => i[0]), each: V.RD_EACH, bil: Object.values(L).every(l => l.l.th && l.l.en && l.items.every(i => i[1].th && i[1].en)), counts: Object.values(L).map(l => l.items.length),
      rooms: rooms.length, allRooms: [...new Set(S.db.cases.map(c => c.or))].every(r => rooms.includes(r)), slots: slots.length, fixed: V.RD_FIXED.map(f => f.k + ':' + f.lists.join('+')),
      late, unchecked: rooms.filter(r => !V.rdGet(r, 'machine')), t: V.rdToday(), faults: S.db.rd.faults.map(f => [f.loc, f.list, f.item, f.status, !!f.action]), hist: S.db.rd.hist.length, mh1: L.mh.items[0][1].en, mhSrc: L.mh.s.en, ex: ['ecart', 'dacart', 'last'].every(k => /Example/.test(L[k].s.en)) };
  });
  check('five checklists; the machine list has the 15 numbered items of the ASA 2008 checkout, every item in Thai and English', d.lists.join() === 'machine,ecart,dacart,mh,last' && d.m.join() === '1,2,3,4,5,6,7,8,9,10,11,12,13,14,15' && d.bil, d.counts);
  check('the items to repeat before each patient are exactly 2, 4, 7, 11, 12, 13, 14 and 15', d.each.join() === '2,4,7,11,12,13,14,15');
  check('the MH kit asks for at least 10 vials of dantrolene and names its source; the cart and LAST lists are labelled as examples', /At least 10 vials of dantrolene/.test(d.mh1) && /Siriraj/.test(d.mhSrc) && d.ex);
  check('every operating room on the case list has a machine to check; corridor (4 lists) and recovery room (emergency cart) are added', d.allRooms && d.slots === d.rooms + 5 && d.fixed.join('|') === 'ORZ:ecart+dacart+mh+last|PACU:ecart', [d.rooms, d.slots]);
  check('sample data: rooms whose first patient comes at 13:30 or later are not checked yet; all other checks are done', d.late.length >= 3 && d.unchecked.slice().sort().join() === d.late.slice().sort().join() && d.t.done === d.t.total - d.late.length, [d.late, d.unchecked]);
  check('…with one fault still open (MH kit short of dantrolene), one found and fixed this morning, and 6 earlier days of history', d.faults.length === 2 && d.faults.some(f => f.join() === 'ORZ,mh,1,open,false') && d.faults.some(f => f[1] === 'machine' && f[2] === 11 && f[3] === 'fixed' && f[4]) && d.hist === 6, d.faults);

  /* ---------- board ---------- */
  await t.go('readiness');
  const b1 = await page.evaluate(() => ({ sum: [...document.querySelectorAll('.rd-sum b')].map(x => x.textContent), cells: document.querySelectorAll('.rd-cell').length, ok: document.querySelectorAll('.rd-cell.ok').length, bad: [...document.querySelectorAll('.rd-cell.bad')].map(x => x.innerText.replace(/\s+/g, ' ')), todo: [...document.querySelectorAll('.rd-cell:not(.ok):not(.bad)')].map(x => x.innerText.replace(/\s+/g, ' ')),
    badge: (document.querySelector('.nav [data-go="readiness"] .badge') || {}).textContent, bars: document.querySelectorAll('.card > .ch6-bars .ch6-bar').length, meter: document.querySelector('.rd-sum [role="meter"]').getAttribute('aria-valuenow'), sys: window.AnesEMR.state.sys }));
  check('the board counts what is done, open and still to do, and the menu shows the open fault', b1.sum[0] === `${d.t.done}/${d.t.total}` && b1.sum[1] === '1' && +b1.sum[2] === d.late.length && b1.cells === d.slots && b1.badge === '1' && +b1.meter === d.t.done && b1.sys === 'qs', b1.sum);
  check('the MH kit is marked as having an open fault in words, not only in colour; unchecked rooms say when their first patient is due', b1.bad.length === 1 && /malignant hyperthermia/.test(b1.bad[0]) && /มีข้อบกพร่องค้าง/.test(b1.bad[0]) && b1.todo.length === d.late.length && b1.todo.every(x => /ยังไม่ตรวจ/.test(x) && /ผู้ป่วยรายแรก \d\d:\d\d/.test(x)), [b1.bad, b1.todo[0]]);
  check('the last 7 days are shown as one bar per day with the count beside the date', b1.bars === 7 && /วันนี้ \(\d+\/\d+\)/.test(await txt('.card:last-of-type')));

  /* ---------- a daily check with a failed item ---------- */
  const room = d.unchecked[0];
  await page.click(`.rd-cell[data-loc="${room}"]`); await page.waitForTimeout(120);
  const dl = await page.evaluate(() => ({ rows: document.querySelectorAll('#modal .rd-item').length, again: document.querySelectorAll('#modal .rd-item .pill').length, radios: document.querySelectorAll('#modal .rd-item input[type=radio]').length, top: document.querySelector('#modal .m-box').scrollTop, title: document.querySelector('#m-title').textContent }));
  check('the checklist of an unchecked room opens at the top with 15 rows (pass / fail / not applicable), 8 marked "again before each patient"', dl.rows === 15 && dl.again === 8 && dl.radios === 45 && dl.top === 0 && dl.title.includes(room), dl);
  await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('saving with nothing answered is refused: "15 items not answered"', await page.evaluate(() => !document.querySelector('#modal').hidden && /15/.test(document.querySelector('#rd-err').textContent)));
  await page.click('#modal [data-act="rdAllOk"]'); await page.waitForTimeout(40);
  check('"all pass" ticks every row', await page.evaluate(() => document.querySelectorAll('#modal .rd-item input[value="ok"]:checked').length === 15 && document.querySelectorAll('#modal .rd-o.on.ok').length === 15));
  await page.check('#modal .rd-item[data-item="11"] input[value="fault"]'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('a failed item needs a description before saving', await page.evaluate(() => !document.querySelector('#modal').hidden && /ไม่ผ่าน/.test(document.querySelector('#rd-err').textContent)));
  await page.fill('#rd-note', 'สารดูดซับ CO₂ เปลี่ยนสีทั้งกระป๋อง'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const s1 = await page.evaluate(room => { const V = window.AnesEMR.v6, S = window.AnesEMR.state, c = V.rdGet(room, 'machine'), f = S.db.rd.faults[0]; return { c: c && { by: c.by, at: c.at, i11: c.items[11], n: Object.keys(c.items).length }, f: [f.loc, f.list, f.item, f.status, f.note.th], cell: document.querySelector(`.rd-cell[data-loc="${room}"]`).className, sum: [...document.querySelectorAll('.rd-sum b')].map(x => x.textContent), badge: document.querySelector('.nav [data-go="readiness"] .badge').textContent, log: S.db.log[0].type, closed: document.querySelector('#modal').hidden }; }, room);
  check('the check is stored with who and when; the failed item opens a fault, the room is marked, the counters and the menu follow', s1.closed && s1.c && /สุดารัตน์/.test(s1.c.by) && /^\d\d:\d\d$/.test(s1.c.at) && s1.c.i11 === 'fault' && s1.c.n === 15 && s1.f.slice(0, 4).join() === `${room},machine,11,open` && /bad/.test(s1.cell) && s1.sum[0] === `${d.t.done + 1}/${d.t.total}` && s1.sum[1] === '2' && s1.badge === '2' && s1.log === 'rd', s1);
  /* fix it */
  await page.click('[data-act="rdFix"] >> nth=0'); await page.waitForTimeout(100);
  await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('a fix cannot be recorded without saying what was done', await page.evaluate(() => !document.querySelector('#modal').hidden && !document.querySelector('#rd-err').hidden));
  await page.fill('#rd-action', 'เปลี่ยนสารดูดซับใหม่ ทดสอบการรั่วซ้ำ ผ่าน'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const s2 = await page.evaluate(room => { const V = window.AnesEMR.v6, S = window.AnesEMR.state, f = S.db.rd.faults[0]; return { f: [f.status, f.fixedBy, f.action.th], i11: V.rdGet(room, 'machine').items[11], cell: document.querySelector(`.rd-cell[data-loc="${room}"]`).className, open: V.rdOpenFaults().length, badge: document.querySelector('.nav [data-go="readiness"] .badge').textContent }; }, room);
  check('recording the fix closes the fault (who, when, what), clears the room and leaves the older fault open', s2.f[0] === 'fixed' && /สุดารัตน์/.test(s2.f[1]) && /เปลี่ยนสารดูดซับ/.test(s2.f[2]) && s2.i11 === 'ok' && /ok/.test(s2.cell) && s2.open === 1 && s2.badge === '1', s2);

  /* ---------- before the next patient, and repeating the check ---------- */
  await page.click(`.rd-cell[data-loc="${room}"]`); await page.waitForTimeout(120);
  const ro = await page.evaluate(() => ({ done: (document.querySelector('#modal .rd-done') || {}).textContent, disabled: [...document.querySelectorAll('#modal .rd-item input')].every(x => x.disabled), btns: [...document.querySelectorAll('#modal .m-act button')].map(b => b.textContent.trim()) }));
  check('a checked room opens read-only (who, when) with two choices: repeat the whole check, or the 8-item check before the next patient', /ตรวจวันนี้เมื่อ/.test(ro.done || '') && ro.disabled && ro.btns.length === 3 && /ตรวจใหม่ทั้งรายการ/.test(ro.btns[1]) && /8 ข้อ/.test(ro.btns[2]), ro.btns);
  await page.click('#modal [data-mi="2"]'); await page.waitForTimeout(150);
  const pre = await page.evaluate(() => [...document.querySelectorAll('#modal .rd-item')].map(x => +x.dataset.item));
  check('the check before the next patient lists exactly items 2, 4, 7, 11, 12, 13, 14, 15', pre.join() === '2,4,7,11,12,13,14,15', pre);
  await page.click('#modal [data-act="rdAllOk"]'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const s3 = await page.evaluate(room => { const c = window.AnesEMR.v6.rdGet(room, 'machine'); return { pre: c.pre.length, n: Object.keys(c.pre[0].items).length, daily: Object.keys(c.items).length, cell: document.querySelector(`.rd-cell[data-loc="${room}"]`).innerText }; }, room);
  check('it is added to the room\'s record without replacing the daily check, and shows on the board', s3.pre === 1 && s3.n === 8 && s3.daily === 15 && /×1/.test(s3.cell), s3);
  await page.click(`.rd-cell[data-loc="${room}"]`); await page.waitForTimeout(120); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  check('"repeat the whole check" reopens all 15 items for editing', await page.evaluate(() => document.querySelectorAll('#modal .rd-item').length === 15 && [...document.querySelectorAll('#modal .rd-item input')].every(x => !x.disabled) && !!document.querySelector('#rd-note')));
  await page.keyboard.press('Escape'); await page.waitForTimeout(60);

  /* ---------- controlled drugs ---------- */
  const cd = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, tx = S.db.cd.tx, c1 = S.db.cases.find(c => c.id === 'C1'), book = Object.fromEntries(V.CD_ITEMS.map(i => [i.k, V.cdBook(i.k)]));
    const calc = k => tx.filter(t => t.item === k).reduce((n, t) => ['open', 'receive', 'ret'].includes(t.type) ? n + t.qty : t.type === 'issue' ? n - t.qty : n, 0);
    const g0 = V.cdGiven(c1, V.CD_ITEM.fentanyl); c1.intra.druglog.push({ t: '11:00', drug: 'Fentanyl', dose: '0.05', unit: 'mg', route: 'IV' }); const g1 = V.cdGiven(c1, V.CD_ITEM.fentanyl); c1.intra.druglog.pop();
    return { items: V.CD_ITEMS.map(i => `${i.k}:${i.per}${i.unit}:${i.cat}`), book, same: V.CD_ITEMS.every(i => calc(i.k) === book[i.k]), counts: V.CD_ITEMS.map(i => { const c = V.cdLastCount(i.k); return c && c.qty === c.book && !!c.witness && c.witness !== c.by; }), mo: V.cdGiven(c1, V.CD_ITEM.morphine), pacu: (c1.pacu.meds || []).filter(m => /morphine/i.test(m.drug)).map(m => m.dose), g0, g1,
      rec: V.cdRecon().map(r => [r.c.id, r.it.k, r.issued, r.given, r.wasted, r.ret, r.diff, r.st].join(' ')), open: V.cdOpenCount(), wit: S.db.cd.tx.filter(t => ['waste', 'ret', 'count', 'receive'].includes(t.type)).every(t => t.witness && t.witness !== t.by) };
  });
  check('six controlled drugs with strength and legal category; the book balance equals opening + received − issued + returned', cd.items.length === 6 && cd.items.includes('fentanyl:100mcg:n2') && cd.items.includes('ketamine:500mg:p2') && cd.same, cd.book);
  check('yesterday\'s count at the change of shift matched the book for every drug, each with a witness other than the counter', cd.counts.every(Boolean) && cd.wit, cd.counts);
  check('"given" is read from the record: intra-operative drug log (150 mcg of fentanyl in C1) plus drugs given in recovery (morphine 2 mg + 1 mg); units are converted (0.05 mg = 50 mcg)', cd.g0 === 150 && cd.g1 === 200 && cd.mo === 3 && cd.pacu.join() === '2 mg,1 mg', [cd.g0, cd.g1, cd.mo]);
  check('reconciliation of today and yesterday: one line per patient and drug; balanced lines close, patients still in theatre stay open, and one ampoule of yesterday is unaccounted for (C25, 100 mcg)',
    cd.rec.length === 12 && cd.rec.includes('C25 fentanyl 2 100 0 0 100 left') && cd.rec.includes('C1 fentanyl 2 150 50 0 0 ok') && cd.rec.includes('C6 morphine 1 0.1 9.9 0 0 ok') && cd.rec.includes('C20 fentanyl 2 100 0 1 0 ok') && cd.rec.filter(r => / run$/.test(r)).length === 3 && cd.open === 1, cd.rec);
  await t.go('cdrugs');
  const c1 = await page.evaluate(() => ({ rows: document.querySelectorAll('.cd-tbl tbody tr').length, alert: [...document.querySelectorAll('.cd-tbl tr.alert')].map(r => r.innerText.replace(/\s+/g, ' ')), badge: (document.querySelector('.nav [data-go="cdrugs"] .badge') || {}).textContent, btn: [...document.querySelectorAll('.cd-tbl tr.alert button')].map(b => b.dataset.type) }));
  check('the page lists the 12 lines; the unaccounted ampoule is flagged in words ("waste or return not recorded", "100 mcg") with both actions offered; the menu shows 1', c1.rows === 12 && c1.alert.length === 1 && /ยังไม่ได้ลงทิ้งยาหรือคืนยา/.test(c1.alert[0]) && /100 mcg/.test(c1.alert[0]) && c1.btn.join() === 'waste,ret' && c1.badge === '1', c1);
  /* waste part, with the rules */
  await page.click('.cd-tbl tr.alert [data-type="waste"]'); await page.waitForTimeout(100);
  const w0 = await page.evaluate(() => ({ qty: document.querySelector('#cd-qty').value, wit: [...document.querySelectorAll('#cd-wit option')].map(o => o.textContent), item: document.querySelector('#cd-item').disabled }));
  check('the waste form is filled with the amount still unaccounted for; the witness list holds anesthesiologists, residents and nurse anesthetists but not the person signed in, and no students', w0.qty === '100' && w0.item && w0.wit.length === 9 && !w0.wit.some(x => /สุดารัตน์|นวพ\./.test(x)), w0.wit);
  await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('waste without a witness is refused', await page.evaluate(() => !document.querySelector('#modal').hidden && /พยาน/.test(document.querySelector('#cd-err').textContent)));
  await page.selectOption('#cd-wit', { index: 1 }); await page.fill('#cd-qty', '130'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('more than what is unaccounted for is refused', await page.evaluate(() => !document.querySelector('#modal').hidden && /เกินปริมาณ/.test(document.querySelector('#cd-err').textContent)));
  await page.fill('#cd-qty', '30'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const w1 = await page.evaluate(() => { const V = window.AnesEMR.v6, r = V.cdRecon().find(x => x.c.id === 'C25'), t0 = window.AnesEMR.state.db.cd.tx[0]; return { r: [r.wasted, r.diff, r.st], t: [t0.type, t0.dose, t0.cid, !!t0.witness, t0.witness !== t0.by], btn: [...document.querySelectorAll('.cd-tbl tr.alert button')].map(b => b.dataset.type) }; });
  check('a partial waste (30 mcg) is recorded with its witness; 70 mcg remain, so only "waste" is offered (less than one ampoule cannot be returned)', w1.r.join() === '30,70,left' && w1.t.join() === 'waste,30,C25,true,true' && w1.btn.join() === 'waste', w1);
  await page.click('.cd-tbl tr.alert [data-type="waste"]'); await page.waitForTimeout(100); await page.selectOption('#cd-wit', { index: 2 }); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const w2 = await page.evaluate(() => ({ open: window.AnesEMR.v6.cdOpenCount(), badge: (document.querySelector('.nav [data-go="cdrugs"] .badge') || {}).textContent || '', alert: document.querySelectorAll('.cd-tbl tr.alert').length }));
  check('wasting the rest balances the line; nothing is flagged any more', w2.open === 0 && w2.alert === 0 && w2.badge === '', w2);
  /* return an unopened ampoule for a patient still in theatre */
  const before = await page.evaluate(() => window.AnesEMR.v6.cdBook('fentanyl'));
  await page.click('.cd-tbl [data-type="ret"][data-cid="C17"]'); await page.waitForTimeout(100);
  await page.fill('#cd-qty', '1.5'); await page.selectOption('#cd-wit', { index: 1 }); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('ampoules are whole numbers', await page.evaluate(() => !document.querySelector('#modal').hidden && /จำนวนเต็ม/.test(document.querySelector('#cd-err').textContent)));
  await page.fill('#cd-qty', '1'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const r1 = await page.evaluate(() => { const V = window.AnesEMR.v6, r = V.cdRecon().find(x => x.c.id === 'C17'); return { book: V.cdBook('fentanyl'), r: [r.ret, r.diff, r.st] }; });
  check('returning an unopened ampoule puts it back on the book; the patient\'s line balances but stays open until the patient is out of theatre', r1.book === before + 1 && r1.r.join() === '1,0,run', r1);
  /* issue */
  await page.click('[data-act="cdForm"][data-type="issue"]'); await page.waitForTimeout(100);
  const is0 = await page.evaluate(() => ({ cases: [...document.querySelectorAll('#cd-case option')].map(o => o.value), st: [...document.querySelectorAll('#cd-case option')].map(o => window.AnesEMR.state.db.cases.find(c => c.id === o.value).status) }));
  check('drugs are issued for today\'s patients who are ready, in theatre or in recovery', is0.cases.length >= 5 && is0.st.every(s => ['ready', 'intraop', 'pacu'].includes(s)), is0.st);
  const ready = is0.cases[is0.st.indexOf('ready')];
  await page.selectOption('#cd-case', ready); await page.selectOption('#cd-item', 'ketamine'); await page.fill('#cd-qty', '99'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('more than the stock cannot be issued', await page.evaluate(() => !document.querySelector('#modal').hidden && /ยอดคงเหลือ/.test(document.querySelector('#cd-err').textContent)));
  await page.selectOption('#cd-item', 'midazolam'); await page.fill('#cd-qty', '2'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const is1 = await page.evaluate(id => { const V = window.AnesEMR.v6, r = V.cdRecon().find(x => x.c.id === id && x.it.k === 'midazolam'); return { book: V.cdBook('midazolam'), r: r && [r.issued, r.given, r.diff, r.st] }; }, ready);
  check('an issue lowers the book at once and opens a line for that patient (2 ampoules = 10 mg, nothing given yet)', is1.book === 38 && is1.r && is1.r.join() === '2,0,10,run', is1);
  /* count and receive */
  await t.go('cdrugs', { tab: 'stock' });
  await page.click('[data-act="cdForm"][data-type="count"]'); await page.waitForTimeout(100);
  const cnt0 = await page.evaluate(() => [...document.querySelectorAll('#modal .cd-cnt')].map(x => [x.dataset.k, x.value]));
  check('the count form shows the book balance beside a box for each of the 6 drugs', cnt0.length === 6 && cnt0.find(x => x[0] === 'midazolam')[1] === '38' && cnt0.find(x => x[0] === 'ketamine')[1] === '11', cnt0);
  await page.fill('#modal .cd-cnt[data-k="ketamine"]', '10'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('a count needs a witness', await page.evaluate(() => !document.querySelector('#modal').hidden && /พยาน/.test(document.querySelector('#cd-err').textContent)));
  await page.selectOption('#cd-wit', { index: 3 }); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const cnt1 = await page.evaluate(() => ({ rows: [...document.querySelectorAll('.tbl.list tbody tr')].map(r => r.innerText.replace(/\s+/g, ' ')), toast: [...document.querySelectorAll('.toast')].map(x => x.textContent).join(' | '), book: window.AnesEMR.v6.cdBook('ketamine') }));
  check('a count that differs from the book is saved, said in words on the stock page (ketamine: counted 10, book 11) and does not change the book', cnt1.rows.length === 6 && /Ketamine.*10 ไม่ตรงบัญชี \(11\)/.test(cnt1.rows.find(r => /Ketamine/.test(r))) && cnt1.rows.filter(r => /ตรง/.test(r) && !/ไม่ตรง/.test(r)).length === 5 && /ไม่ตรงบัญชี 1 รายการ/.test(cnt1.toast || '') && cnt1.book === 11, cnt1.rows.slice(3, 4));
  await page.click('[data-act="cdForm"][data-type="receive"]'); await page.waitForTimeout(100);
  await page.selectOption('#cd-item', 'pethidine'); await page.fill('#cd-qty', '10'); await page.selectOption('#cd-wit', { index: 1 }); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  check('receiving from the pharmacy raises the book (pethidine 20 → 30)', await page.evaluate(() => window.AnesEMR.v6.cdBook('pethidine') === 30));
  await t.go('cdrugs', { tab: 'tx' });
  const txs = await page.evaluate(() => [...document.querySelectorAll('.tbl.list tbody tr')].slice(0, 3).map(r => r.innerText.replace(/\s+/g, ' ')));
  check('the transaction list is newest first and shows who recorded and who witnessed', /รับจากห้องยา/.test(txs[0]) && /Pethidine/.test(txs[0]) && /พยาน/.test(txs[0]) && /นับยา/.test(txs[1]), txs);
  await t.go('cdrugs', { tab: 'month' });
  const mo = await page.evaluate(() => ({ rows: [...document.querySelectorAll('.tbl.list tbody tr')].map(r => [...r.querySelectorAll('td')].map(c => c.innerText.replace(/\s+/g, ' '))), note: document.querySelector('main, #app').innerText }));
  check('the monthly summary has one row per drug ending with the book balance, and says it is an example, not an official form', mo.rows.length === 6 && mo.rows.find(r => /Pethidine/.test(r[0]))[6] === '30' && /ไม่ใช่แบบฟอร์มทางการ/.test(mo.note) && /ประมวลกฎหมายยาเสพติด พ\.ศ\. 2564/.test(mo.note) && /ไม่อ้างรหัสแบบฟอร์มทางการ/.test(mo.note));

  /* ---------- who may act ---------- */
  const t2 = await open({ user: 'sna01', lang: 'en' });
  await t2.go('cdrugs');
  const st = await t2.page.evaluate(() => ({ btn: document.querySelectorAll('[data-act="cdForm"]').length, h1: document.querySelector('h1').textContent }));
  await t2.go('readiness'); await t2.page.click('.rd-cell >> nth=0'); await t2.page.waitForTimeout(100);
  const st2 = await t2.page.evaluate(() => [...document.querySelectorAll('#modal .m-act button')].map(b => b.textContent.trim()));
  check('a student nurse anesthetist can do readiness checks but cannot record controlled drugs; the English screen reads in English', st.btn === 0 && /Controlled-drug register/.test(st.h1) && st2.some(x => /Check before the next patient|Save the check/.test(x)), [st, st2]);
  await t2.browser.close();
  const t3 = await open({ user: 'admin01', lang: 'th' });
  await t3.go('readiness'); await t3.page.click('.rd-cell >> nth=0'); await t3.page.waitForTimeout(100);
  const ad = await t3.page.evaluate(() => ({ btns: [...document.querySelectorAll('#modal .m-act button')].length, dis: [...document.querySelectorAll('#modal .rd-item input')].every(x => x.disabled) }));
  await t3.page.keyboard.press('Escape'); await t3.go('cdrugs');
  check('an administrator reads both pages but cannot check or record', ad.btns === 1 && ad.dis && await t3.page.evaluate(() => document.querySelectorAll('[data-act="cdForm"]').length === 0));
  await t3.browser.close();
  await t.done();
})();
