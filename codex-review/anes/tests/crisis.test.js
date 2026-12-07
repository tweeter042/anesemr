/* v6 — crisis manual: six cards, every dose worked out from the weight, ticks with their time, timers, writing the ticked
   steps into the anesthetic record (events + complication row → incident registry), sources with how far each was read. */
const { open } = require('./harness');
const near = (a, b) => Math.abs(a - b) < 1e-9, pair = (a, b) => a.length === b.length && a.every((x, i) => near(x, b[i]));
(async () => {
  const t = await open({ user: 'anes01', lang: 'th' });
  const { check, page } = t;
  /* ---------- every dose ---------- */
  const d = await page.evaluate(() => { const D = window.AnesEMR.v6.crDoses; return { a70: D(70, 40), a80: D(80, 40), a120: D(120, 55), c20: D(20, 5), c8: D(26, 8), a13: D(50, 13), a12: D(40, 12), none: [D('', 40), D(0, 40), D(null)], noAge: D(70, '') }; });
  check('MH at 70 kg: dantrolene first 140–210 mg (7–11 vials of 20 mg), repeat 70 mg (4 vials), rethink at 700 mg, bicarbonate 70–140 mEq, urine ≥ 140 mL/h', pair(d.a70.mh.first, [140, 210]) && pair(d.a70.mh.vials, [7, 11]) && d.a70.mh.rep === 70 && d.a70.mh.repVials === 4 && d.a70.mh.rethink === 700 && pair(d.a70.mh.bicarb, [70, 140]) && d.a70.mh.urine === 140, d.a70.mh);
  check('MH at 120 kg: the single dose is capped at 300 mg (240–300 mg, 12–15 vials)', pair(d.a120.mh.first, [240, 300]) && pair(d.a120.mh.vials, [12, 15]) && d.a120.mh.rep === 120, d.a120.mh);
  check('LAST at 70 kg (per-kilogram rule): bolus 105 mL, infusion 17.5 mL/min, maximum 840 mL, epinephrine ≤ 70 mcg', !d.a70.last.big && near(d.a70.last.bolus, 105) && near(d.a70.last.inf, 17.5) && d.a70.last.max === 840 && d.a70.last.epi === 70, d.a70.last);
  check('LAST at 80 kg (> 70 kg rule): bolus 100 mL, 250 mL over 15–20 minutes, maximum 960 mL', d.a80.last.big && d.a80.last.bolus === 100 && d.a80.last.inf === 250 && d.a80.last.max === 960, d.a80.last);
  check('anaphylaxis at 70 kg: adrenaline infusion 3.5–7 mcg/min, crystalloid 700–1,400 mL, norepinephrine 3.5–70 mcg/min', pair(d.a70.ana.inf, [3.5, 7]) && pair(d.a70.ana.fluid, [700, 1400]) && pair(d.a70.ana.norepi, [3.5, 70]), d.a70.ana);
  check('child of 5 years, 20 kg: adrenaline IV 20 mcg (up to 100–200), infusion from 2 mcg/min, fluid 400 mL, IM 150 mcg, glucagon 400–600 mcg', d.c20.child && d.c20.ana.childIV === 20 && pair(d.c20.ana.childIVmax, [100, 200]) && near(d.c20.ana.childInf, 2) && d.c20.ana.childFluid === 400 && d.c20.ana.childIM === 150 && pair(d.c20.ana.childGlucagon, [400, 600]), d.c20.ana);
  check('IM adrenaline by age band: 8 years → 300 mcg; 12 years → still 300 mcg (the source\'s band is 6–12); 13 years → adult rules; no age → adult rules and no age-band dose', d.c8.child && d.c8.ana.childIM === 300 && d.a12.child && d.a12.ana.childIM === 300 && d.a12.mth.bv === 3200 && !d.a13.child && d.a13.ana.childIM === 500 && d.a13.mth.bv === 3500 && d.noAge.ana.childIM === null && !d.noAge.child, [d.c8.ana.childIM, d.a12.child, d.a12.ana.childIM, d.a13.child]);
  check('massive hemorrhage at 70 kg: blood volume about 4,900 mL (half 2,450), FFP 700–1,050 mL, cryoprecipitate 7 U, platelets 700–1,050 mL; a child is estimated at 80 mL/kg', d.a70.mth.bv === 4900 && d.a70.mth.half === 2450 && pair(d.a70.mth.ffp, [700, 1050]) && near(d.a70.mth.cryo, 7) && pair(d.a70.mth.plt, [700, 1050]) && d.c20.mth.bv === 1600, d.a70.mth);
  check('cardiac arrest at 70 kg: lidocaine 70–105 mg, then 35–52.5 mg', pair(d.a70.arrest.lido1, [70, 105]) && pair(d.a70.arrest.lido2, [35, 52.5]), d.a70.arrest);
  check('without a weight nothing is calculated', d.none.every(x => x === null));

  /* ---------- content of the cards ---------- */
  const c = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, D = V.CR_DEF, names = V.incEventGroups().flatMap(g => g.o), out = {};
    for (const k of V.CR_ORDER) { const def = D[k], steps = V.crStepsOf(k, V.crDoses(70, 40)), keys = steps.map(s => s.k), all = l => JSON.stringify(['th', 'en'].map(x => [def.name[x], def.first[x], (typeof def.signs === 'function' ? def.signs(V.crDoses(70, 40)) : def.signs)[x], ...steps.map(s => s.t[x] + ' ' + (s.d ? s.d[x] || '' : '')), ...def.after.map(a => a[x])]));
      out[k] = { n: steps.length, uniq: new Set(keys).size === keys.length, bil: steps.every(s => s.t.th && s.t.en && (!s.d || typeof s.d === 'string' || (s.d.th && s.d.en))) && def.name.th && def.name.en && def.first.th && def.first.en && def.after.every(a => a.th && a.en), src: def.src.map(s => s.st).join(''), srcBil: def.src.every(s => s.t.th && s.t.en), comp: names.includes(def.comp), timers: steps.filter(s => s.tm).map(s => s.k + ':' + s.tm.every).join(), text: all(), note: def.note ? def.note.th : '' }; }
    return { order: V.CR_ORDER.join(), out, st: Object.keys(V.CR_SRC_ST).join('') };
  });
  const O = c.out;
  check('six cards in this order: cardiac arrest, anaphylaxis, CICO, massive hemorrhage, LAST, malignant hyperthermia — every step and heading in Thai and English, step keys unique', c.order === 'arrest,ana,cico,mth,last,mh' && Object.values(O).every(x => x.uniq && x.bil && x.srcBil && x.n >= 6), Object.fromEntries(Object.entries(O).map(([k, x]) => [k, x.n])));
  check('every card names its sources and marks how far each was read (read / abstract only / from earlier knowledge); the CICO card says the DAS 2015 detail was not re-read', c.st === 'VAK' && Object.values(O).every(x => /^[VAK]+$/.test(x.src)) && O.cico.src === 'AKV' && /DAS 2015/.test(O.cico.note) && /DAS ฉบับเต็ม/.test(O.cico.note) && O.mh.src === 'VV', Object.fromEntries(Object.entries(O).map(([k, x]) => [k, x.src])));
  check('each card writes a complication that exists in the app\'s list (so the incident registry recognises it)', Object.values(O).every(x => x.comp));
  check('timers: CPR 2 min and epinephrine 3 min (arrest), adrenaline 2 min and tryptase 60 min (anaphylaxis), dantrolene 5 min (MH)', O.arrest.timers === 'cpr:120,epi:180' && O.ana.timers === 'adr:120,trypt:3600' && O.mh.timers === 'rep:300' && O.last.timers === '' && O.cico.timers === '', [O.arrest.timers, O.ana.timers, O.mh.timers]);
  check('figures that could not be trusted are not shown: no lipid rate of 1.5 mL/kg/min, no vasopressin dose, no magnesium dose', !/1\.5 mL\/kg\/min/.test(O.last.text) && /0\.25 mL\/kg\/min/.test(O.last.text) && !/vasopressin \d|magnesium \d|MgSO/i.test(O.ana.text) && /vasopressin/.test(O.last.text));
  check('key verified figures are on the cards: dantrolene end-points (38.5 °C, 6 kPa), stop cooling at 38 °C, no calcium-channel blockers; LAST maximum 12 mL/kg; TXA 1 g then every 8 h; packs 4+2, 4+4+6, 4+4+10; 100–120/min and 5 cm',
    /38\.5 °C/.test(O.mh.text) && /6 kPa/.test(O.mh.text) && /38 °C/.test(O.mh.text) && /calcium channel blocker/.test(O.mh.text) && /12 mL\/kg/.test(O.last.text) && /1 g ทุก 8 ชั่วโมง/.test(O.mth.text) && /PRC 4 U \+ FFP 2 U/.test(O.mth.text) && /เกล็ดเลือด 6 U/.test(O.mth.text) && /cryoprecipitate 10 U/.test(O.mth.text) && /100–120/.test(O.arrest.text) && /5 cm/.test(O.arrest.text));

  /* ---------- the page, without a patient ---------- */
  await t.go('crisis');
  const p0 = await page.evaluate(() => ({ tiles: [...document.querySelectorAll('.cr-tile')].map(x => x.dataset.k).join(), warn: document.querySelector('.cr-warn').textContent, pt: document.querySelector('.cr-pt').textContent, kind: document.querySelector('.cr-kind').textContent, w: document.querySelector('#cr-w').value, card: !!document.querySelector('.cr-card'), sys: window.AnesEMR.state.sys }));
  check('the manual opens on six large tiles, says it is a demonstration and not a medical device, and asks for the weight when no patient is attached', p0.tiles === c.order && /ไม่ใช่เครื่องมือแพทย์/.test(p0.warn) && /ไม่ได้เปิดจากผู้ป่วย/.test(p0.pt) && /ยังไม่มีน้ำหนัก/.test(p0.kind) && p0.w === '' && !p0.card && p0.sys === 'qs', p0);
  await page.click('.cr-tile[data-k="mh"]'); await page.waitForTimeout(100);
  const m0 = await page.evaluate(() => ({ text: document.querySelector('.cr-card').innerText, bold: document.querySelectorAll('.cr-card .cr-d b').length, steps: document.querySelectorAll('.cr-step').length, src: document.querySelectorAll('.cr-src .pill').length, logBtn: !!document.querySelector('[data-act="crLog"]'), rep: !!document.querySelector('.cr-card [data-act="incReport"]') }));
  check('without a weight the MH card shows the per-kilogram doses only, plus sources with their status; "report an incident" is offered instead of writing to a record', /2–3 mg\/kg/.test(m0.text) && !/= \d/.test(m0.text.replace(/= ≥/g, '')) && m0.bold === 0 && m0.steps === 12 && m0.src === 2 && !m0.logBtn && m0.rep, m0.bold);
  await page.fill('#cr-w', '70'); await page.dispatchEvent('#cr-w', 'change'); await page.waitForTimeout(100);
  const m1 = await txtOf(page, '.cr-card');
  check('typing 70 kg fills in the numbers: 140–210 mg = 7–11 vials, 70 mg (4 vials), 700 mg, 70–140 mEq, ≥ 140 mL/h', /140–210 mg/.test(m1) && /7–11 ขวด/.test(m1) && /70 mg \(4 ขวด\)/.test(m1) && /700 mg/.test(m1) && /70–140 mEq/.test(m1) && /≥ 140 mL\/ชม\./.test(m1), m1.slice(300, 520));
  await page.click('.cr-tile[data-k="ana"]'); await page.waitForTimeout(100);
  await page.fill('#cr-w', '20'); await page.press('#cr-w', 'Tab'); await page.waitForTimeout(60);
  const focusKept = await page.evaluate(() => document.activeElement && document.activeElement.id);
  await page.keyboard.type('5'); await page.press('#cr-age', 'Tab'); await page.waitForTimeout(100);
  const a1 = await page.evaluate(() => ({ text: document.querySelector('.cr-card').innerText, kind: document.querySelector('.cr-kind').textContent }));
  check('typing the weight and pressing Tab moves on to the age box without losing the focus (only the card is redrawn)', focusKept === 'cr-age', focusKept);
  check('the anaphylaxis card switches to children\'s doses for a 5-year-old of 20 kg (IV 20 mcg, IM 150 mcg for this patient, fluid 400 mL) and says so', /คำนวณแบบเด็ก/.test(a1.kind) && /เด็ก: adrenaline IV/.test(a1.text) && /= 20 mcg/.test(a1.text) && /ผู้ป่วยรายนี้ 150 mcg/.test(a1.text) && /= 400 mL/.test(a1.text) && !/ระดับ II: 10–50 mcg/.test(a1.text), a1.kind);
  await page.click('.cr-card [data-act="incReport"]'); await page.waitForTimeout(100);
  check('"report an incident" opens the report form with the event already chosen', await page.evaluate(() => !document.querySelector('#modal').hidden && document.querySelector('#inc-ev').value === 'Anaphylaxis / allergic reaction'));
  await page.keyboard.press('Escape'); await page.waitForTimeout(60);

  /* ---------- from a patient in theatre ---------- */
  const cs = await page.evaluate(() => { const S = window.AnesEMR.state, c = S.db.cases.find(x => x.id === 'C2'), p = S.db.P[c.pid]; return { bw: c.preop.bw, ev: c.intra.events.length, comp: c.intra.comp, hn: p.hn, inc: S.db.inc.length }; });
  await t.go('case', { id: 'C2' });
  check('a patient in theatre has a "crisis manual" button in the header', await page.evaluate(() => { const b = document.querySelector('.ix-pb .cr-open'); return !!b && b.dataset.cid === 'C2'; }));
  await page.click('.ix-pb .cr-open'); await page.waitForTimeout(100);
  const p1 = await page.evaluate(() => ({ pt: document.querySelector('.cr-pt').innerText, w: document.querySelector('#cr-w').value, age: document.querySelector('#cr-age').value, tilesCid: [...document.querySelectorAll('.cr-tile')].every(x => x.dataset.cid === 'C2'), route: window.AnesEMR.state.route.v }));
  check('it opens with the patient, the recorded weight and the age already filled in', p1.route === 'crisis' && p1.pt.includes(cs.hn) && +p1.w === +cs.bw && +p1.age > 17 && p1.tilesCid, p1);
  await page.click('.cr-tile[data-k="mh"]'); await page.waitForTimeout(100);
  check('nothing can be written to the record before a step is ticked', await page.evaluate(() => document.querySelector('[data-act="crLog"]').disabled));
  for (const k of ['mh.call', 'mh.stop', 'mh.dant']) { await page.check(`[data-cr="${k}"]`); await page.waitForTimeout(30); }
  const tk = await page.evaluate(() => { const st = window.AnesEMR.v6.crState(); return { ticks: st.ticks, done: document.querySelectorAll('.cr-step.done').length, at: [...document.querySelectorAll('.cr-step.done .cr-at')].map(x => x.textContent), t0: !!st.t0.mh, log: document.querySelector('[data-act="crLog"]').disabled, badge: (document.querySelector('.cr-tile.on em') || {}).textContent }; });
  check('ticking a step keeps its time to the second, marks the row, and starts the card\'s clock', Object.keys(tk.ticks).length === 3 && tk.done === 3 && tk.at.every(x => /^\d\d:\d\d:\d\d$/.test(x)) && tk.t0 && !tk.log, tk.at);
  await page.uncheck('[data-cr="mh.stop"]'); await page.waitForTimeout(30);
  check('un-ticking removes it', await page.evaluate(() => !window.AnesEMR.v6.crState().ticks['mh.stop'] && document.querySelectorAll('.cr-step.done').length === 2));
  await page.check('[data-cr="mh.stop"]');
  /* timers */
  await page.click('[data-act="crTimer"][data-key="mh.rep"]'); await page.waitForTimeout(2300);
  const tm = await page.evaluate(() => ({ txt: document.querySelector('[data-tm="mh.rep"]').textContent, on: document.querySelector('[data-act="crTimer"]').classList.contains('on'), el: document.querySelector('[data-el="mh"]').textContent }));
  check('the 5-minute dantrolene timer counts down and the elapsed clock runs', /^04:5[6-9]$/.test(tm.txt) && tm.on && /^00:0[1-9]$/.test(tm.el), tm);
  await page.evaluate(() => { window.AnesEMR.v6.crState().tm['mh.rep'].start -= 299000; }); await page.waitForTimeout(2200);
  const due = await page.evaluate(() => ({ live: document.querySelector('#cr-live').textContent, toast: [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|'), due: document.querySelector('[data-act="crTimer"]').classList.contains('due'), txt: document.querySelector('[data-tm="mh.rep"]').textContent, lap: window.AnesEMR.v6.crState().tm['mh.rep'].lap }));
  check('when 5 minutes are up it says what is due (on screen and to screen readers) and starts the next round by itself', /ครบ 5 นาที/.test(due.live) && /dantrolene/.test(due.toast) && due.due && /^04:5\d$/.test(due.txt) && due.lap === 1, due);
  await page.click('[data-act="crTimer"][data-key="mh.rep"]'); await page.waitForTimeout(60);
  check('pressing the timer again stops it', await page.evaluate(() => !window.AnesEMR.v6.crState().tm['mh.rep'] && !document.querySelector('[data-act="crTimer"]').classList.contains('on')));
  /* write into the record */
  await page.click('[data-act="crLog"]'); await page.waitForTimeout(150);
  const lg = await page.evaluate(() => { const S = window.AnesEMR.state, c = S.db.cases.find(x => x.id === 'C2'), ev = c.intra.events.filter(e => /^Malignant hyperthermia:/.test(e.n || '')), row = (c.intra.comps || []).find(x => /malignant hyperthermia/i.test(x.name)); return { ev: ev.map(e => [e.t, e.c, e.n.slice(0, 70)]), n: c.intra.events.length, sorted: c.intra.events.map(e => e.t).join() === c.intra.events.map(e => e.t).slice().sort().join(), comp: c.intra.comp, row, inc: S.db.inc[0], incN: S.db.inc.length, log: S.db.log[0].type }; });
  check('"write into the anesthetic record" adds one timed event per ticked step (3), in time order, with the dose that was shown', lg.ev.length === 3 && lg.n === cs.ev + 3 && lg.sorted && lg.ev.every(e => /^\d\d:\d\d$/.test(e[0]) && e[1] === 'other') && lg.ev.some(e => /128–192 mg|ครั้งแรก 2–3 mg\/kg/.test(e[2])), lg.ev);
  check('…and a complication row "Suspected malignant hyperthermia" with the steps as its management; the incident registry picks it up at once', lg.comp === 'yes' && lg.row && /^\d\d:\d\d$/.test(lg.row.time) && /ตามคู่มือภาวะวิกฤต/.test(lg.row.mgmt) && (lg.row.mgmt.match(/\d\d:\d\d /g) || []).length === 3 && lg.incN === cs.inc + 1 && lg.inc.cid === 'C2' && /malignant hyperthermia/i.test(lg.inc.ev) && lg.inc.src === 'case' && lg.log === 'crisis', lg.row);
  await page.click('[data-act="crLog"]'); await page.waitForTimeout(100);
  await page.check('[data-cr="mh.cool"]'); await page.click('[data-act="crLog"]'); await page.waitForTimeout(150);
  const lg2 = await page.evaluate(() => { const S = window.AnesEMR.state, c = S.db.cases.find(x => x.id === 'C2'); return { ev: c.intra.events.filter(e => /^Malignant hyperthermia:/.test(e.n || '')).length, rows: c.intra.comps.filter(x => /malignant hyperthermia/i.test(x.name)).length, m: (c.intra.comps.find(x => /malignant/i.test(x.name)).mgmt.match(/\d\d:\d\d /g) || []).length, inc: S.db.inc.filter(x => x.cid === 'C2' && /malignant/i.test(x.ev)).length }; });
  check('writing again never duplicates: a step ticked later adds one event, the same complication row is updated, the registry keeps one incident', lg2.ev === 4 && lg2.rows === 1 && lg2.m === 4 && lg2.inc === 1, lg2);
  check('the card offers to register an anesthesia alert for this patient (kind: MH)', await page.evaluate(() => { const b = document.querySelector('.cr-acts [data-act="alNew"]'); return !!b && b.dataset.k === 'mh'; }));
  /* other cards keep the patient; links between cards */
  await page.click('.cr-tile[data-k="arrest"]'); await page.waitForTimeout(100);
  const ar = await page.evaluate(() => ({ links: [...document.querySelectorAll('.cr-step [data-go="crisis"]')].map(b => b.dataset.k + ':' + b.dataset.cid).join(), note: document.querySelector('.cr-src').innerText, ticksKept: Object.keys(window.AnesEMR.v6.crState().ticks).length, lido: document.querySelector('.cr-card').innerText }));
  check('the cardiac arrest card links to the causes seen in theatre (hemorrhage, anaphylaxis, LAST, MH) with the same patient, shows lidocaine for this weight, and says it has no children\'s doses', ar.links === 'mth:C2,ana:C2,last:C2,mh:C2' && /ไม่มีขนาดยาสำหรับเด็ก/.test(ar.note) && /64–96 mg/.test(ar.lido) && ar.ticksKept === 4, ar);
  await page.click('.cr-step [data-go="crisis"][data-k="mth"]'); await page.waitForTimeout(100);
  const mt = await page.evaluate(() => ({ on: document.querySelector('.cr-tile.on').dataset.k, bank: [...document.querySelectorAll('.cr-step .cr-d')].map(x => x.textContent).find(x => /HN/.test(x)) || '', mhBadge: (document.querySelector('.cr-tile[data-k="mh"] em') || {}).textContent }));
  check('the massive hemorrhage card shows what to tell the blood bank for this patient (name, HN, blood group, sample status); the MH tile keeps its count of ticked steps', mt.on === 'mth' && mt.bank.includes(cs.hn) && /Rh/.test(mt.bank) && /4/.test(mt.mhBadge || ''), mt);

  /* recovery room, and a patient not yet in theatre */
  await t.go('crisis', { k: 'ana', cid: 'C20' });
  const fresh = await page.evaluate(() => Object.keys(window.AnesEMR.v6.crState().ticks).length);
  await page.check('[data-cr="ana.stop"]'); await page.check('[data-cr="ana.adr"]'); await page.click('[data-act="crLog"]'); await page.waitForTimeout(150);
  const pc = await page.evaluate(() => { const c = window.AnesEMR.state.db.cases.find(x => x.id === 'C20'); return { comps: (c.pacu.comps || []).map(x => x.name), mgmt: (c.pacu.comps || [])[0] && c.pacu.comps[0].mgmt, ev: c.intra.events.filter(e => /^Anaphylaxis:/.test(e.n || '')).length, comp: c.pacu.comp }; });
  check('opening the manual for another patient starts clean; in the recovery room the steps go into the recovery record under the recovery list\'s own name ("Anaphylaxis"), not into the intra-operative events', fresh === 0 && pc.comp === 'yes' && pc.comps.join() === 'Anaphylaxis' && /10–50 mcg/.test(pc.mgmt) && pc.ev === 0, pc);
  await t.go('crisis', { k: 'last', cid: 'C9' });
  const nr = await page.evaluate(() => ({ dis: document.querySelector('[data-act="crLog"]').disabled, hint: document.querySelector('.cr-acts').innerText }));
  await page.check('[data-cr="last.stop"]');
  check('for a patient who is not in theatre or recovery the manual works but cannot write into a record, and says why', nr.dis && /ระหว่างผ่าตัดหรือในห้องพักฟื้น/.test(nr.hint) && await page.evaluate(() => document.querySelector('[data-act="crLog"]').disabled));
  await t.go('crisis');
  check('opening the manual from the menu detaches it from the last patient', await page.evaluate(() => /ไม่ได้เปิดจากผู้ป่วย/.test(document.querySelector('.cr-pt').textContent) && window.AnesEMR.v6.crState().cid === ''));
  await page.evaluate(() => { window.AnesEMR.state.sys = 'or'; window.AnesEMR.go('dash'); }); await page.waitForTimeout(80);
  check('the manual is in the menu of the operating-room system too, and opens without leaving it', await page.evaluate(() => !!document.querySelector('.nav [data-go="crisis"]')) && await (async () => { await page.click('.nav [data-go="crisis"]'); await page.waitForTimeout(80); return page.evaluate(() => window.AnesEMR.state.sys === 'or' && window.AnesEMR.state.route.v === 'crisis'); })());

  /* the prompts already in the record link to the manual */
  await page.evaluate(() => { const c = window.AnesEMR.state.db.cases.find(x => x.id === 'C17'); c.intra.comp = 'yes'; c.intra.comps = [{ name: 'LAST (local anesthetic systemic toxicity)', time: '12:30', sev: 'F', mgmt: '' }]; });
  await t.go('case', { id: 'C17', tab: 'intra' });
  check('when LAST is recorded as a complication, the prompt in the record offers "open the crisis manual" for that card and patient', await page.evaluate(() => { const b = document.querySelector('.cr-open[data-k="last"]'); return !!b && b.dataset.cid === 'C17'; }));

  /* English, phone, and who sees the button */
  const t2 = await open({ user: 'res01', lang: 'en', viewport: { width: 390, height: 800 } });
  await t2.go('crisis', { k: 'last', cid: 'C1' });
  const en = await t2.page.evaluate(() => ({ text: document.querySelector('.cr-card').innerText, wide: document.documentElement.scrollWidth > window.innerWidth + 1, th: /[฀-๿]/.test(document.querySelector('.cr-card').innerText.replace(/[฀-๿ .]+\(HN|นาย[^·]*/g, '')), pills: [...document.querySelectorAll('.cr-src .pill')].map(x => x.textContent) }));
  check('on a phone, in English: the LAST card reads in English, fits the width, and marks both sources as read', /Stop injecting/.test(en.text) && /Lipid emulsion 20 %/.test(en.text) && !en.wide && !en.th && en.pills.join() === 'read from the source,read from the source', [en.wide, en.pills]);
  await t2.browser.close();
  const t3 = await open({ user: 'surg01', lang: 'th' });
  await t3.go('case', { id: 'C2' });
  check('a surgeon does not get the crisis manual button', await t3.page.evaluate(() => !document.querySelector('.cr-open')));
  await t3.browser.close();
  await t.done();
})();
async function txtOf(page, sel) { return page.evaluate(s => document.querySelector(s).innerText, sel); }
