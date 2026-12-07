/* v6 — incident registry and quality indicators.
   Complications written into a case record enter the registry by themselves; staff can report directly; anesthesiologists
   review with the headings of the PAAd Thai study; reviewed cases can go to the M&M conference. Indicators are worked out
   from monthly counts (fictitious history + what the app records this month); no target or benchmark is shown. */
const { open } = require('./harness');
(async () => {
  const t = await open({ user: 'anes01', lang: 'th' });
  const { check, page } = t;
  const seed = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, names = V.incEventGroups().flatMap(g => g.o), cnt = k => S.db.inc.filter(x => x.status === k).length;
    return { n: S.db.inc.length, st: ['new', 'review', 'mm', 'closed'].map(cnt), src: S.db.inc.filter(x => x.src === 'case').map(x => [x.cid, x.ev, x.phase, x.sev, x.time]), unknown: S.db.inc.filter(x => !names.includes(x.ev)).map(x => x.ev), dup: names.length - new Set(names).size, names: names.length,
      ids: S.db.inc.map(x => x.id).join(), reviewed: S.db.inc.filter(x => x.review).every(x => x.review.factors.length && x.review.note.th && x.review.note.en && x.review.by), needRev: S.db.inc.filter(x => x.status !== 'new' && !x.review).length,
      c1: S.db.cases.find(c => c.id === 'C1').intra.comps, drug: S.db.cases.find(c => c.id === 'C1').intra.druglog.find(d => /ephedrine/i.test(d.drug)), bilingual: S.db.inc.filter(x => x.src === 'mock').every(x => x.desc.th && x.desc.en) };
  });
  check('the registry starts with 14 incidents: 4 waiting for review, 3 reviewed, 2 for the M&M conference, 5 closed', seed.n === 14 && seed.st.join() === '4,3,2,5', seed.st);
  check('every incident names an event from the app\'s own complication lists (no invented names); the option list has no duplicates', seed.unknown.length === 0 && seed.dup === 0 && seed.names > 60, seed.unknown);
  check('one of them came from a case record by itself: hypotension at induction in case C1, at the time of the ephedrine in the drug log', seed.src.length === 1 && seed.src[0][0] === 'C1' && /Hypotension/.test(seed.src[0][1]) && seed.src[0][2] === 'intra' && seed.src[0][4] === seed.drug.t && seed.c1.length === 1, seed.src);
  check('every incident past "waiting" carries a review (factor groups, conclusion in Thai and English, reviewer); sample texts are bilingual', seed.reviewed && seed.needRev === 0 && seed.bilingual);

  /* complications recorded later are picked up once */
  const sync = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, c = S.db.cases.find(x => x.id === 'C20'), w = S.db.cases.find(x => x.id === 'C6');
    c.pacu.comp = 'yes'; c.pacu.comps = [{ name: 'Hypoxemia', time: '12:40', sev: 'E', mgmt: 'Jaw thrust, oxygen 6 L/min' }];
    w.postop = { ...w.postop, vDate: S.db.cases.find(x => x.id === 'C8').date, vTime: '09:00', comps: ['Post-dural puncture headache', 'Backache'], compSev: 'E' };
    const a = V.incSync(S.db), b = V.incSync(S.db), got = S.db.inc.slice(0, 3).map(x => [x.cid, x.phase, x.ev, x.sev, x.status, x.src, x.done]);
    return { a, b, got };
  });
  check('a complication written in the recovery-room record and two findings of a post-operative visit become 3 incidents "waiting for review" — once only', sync.a === 3 && sync.b === 0 && sync.got.every(g => g[4] === 'new' && g[5] === 'case') && sync.got.some(g => g[1] === 'pacu' && g[2] === 'Hypoxemia' && /Jaw thrust/.test(g[6])) && sync.got.filter(g => g[1] === 'post').length === 2, sync);

  /* list */
  await t.go('incidents');
  const l1 = await page.evaluate(() => ({ tabs: [...document.querySelectorAll('.tabs .tab')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), rows: document.querySelectorAll('.ql-tbl tbody tr').length, first: document.querySelector('.ql-tbl tbody tr').innerText.replace(/\s+/g, ' '), badge: (document.querySelector('.nav [data-go="incidents"] .badge') || {}).textContent, sys: window.AnesEMR.state.sys }));
  check('the page opens in the "quality and safety" system on "waiting for review" (7 now), newest first, with patient and source', l1.sys === 'qs' && l1.rows === 7 && /รอทบทวน 7/.test(l1.tabs[0]) && /จากบันทึกผู้ป่วย/.test(l1.first) && l1.badge === '7', l1);
  await t.go('incidents', { tab: 'mm' });
  const mm = await page.evaluate(() => ({ cards: document.querySelectorAll('.ql-mm').length, head: document.querySelector('.ql-mmh').textContent }));
  check('the M&M tab shows the next conference date and its 2 cases with the conclusions of their reviews', mm.cards === 2 && /การประชุม M&M ครั้งถัดไป/.test(mm.head) && /2 เรื่อง/.test(mm.head), mm);

  /* report */
  await t.go('incidents'); await page.click('[data-act="incReport"]'); await page.waitForTimeout(100);
  await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('a report without an event is not sent, and says why', await page.evaluate(() => !document.querySelector('#modal').hidden && !document.querySelector('#inc-err').hidden && /เลือกเหตุการณ์/.test(document.querySelector('#inc-err').textContent)));
  await page.selectOption('#inc-ev', 'Other'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(60);
  check('"other" needs a description', await page.evaluate(() => /ต้องมีรายละเอียด/.test(document.querySelector('#inc-err').textContent)));
  await page.selectOption('#inc-ev', 'Bronchospasm'); await page.selectOption('#inc-sev', 'E'); await page.selectOption('#inc-phase', 'intra');
  await page.fill('#inc-desc', 'หลอดลมหดเกร็งหลังใส่ท่อช่วยหายใจในผู้ป่วยหอบหืด'); await page.fill('#inc-done', 'Salbutamol MDI ผ่านท่อ เพิ่มความลึกของยาสลบ');
  await page.check('#inc-anon'); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const rep = await page.evaluate(() => { const S = window.AnesEMR.state, x = S.db.inc[0]; return { x: { id: x.id, ev: x.ev, sev: x.sev, by: x.by, anon: x.anon, src: x.src, status: x.status }, route: S.route, who: document.querySelector('.ql-rep').innerText, log: S.db.log[0].type }; });
  check('a direct report gets the next number (IR018), opens at once, and an unnamed report shows no reporter', rep.x.id === 'IR018' && rep.x.ev === 'Bronchospasm' && rep.x.sev === 'E' && rep.x.by === '' && rep.x.anon && rep.x.src === 'report' && rep.x.status === 'new' && rep.route.v === 'incident' && /ไม่ระบุชื่อ/.test(rep.who) && !/ศิริพร/.test(rep.who) && rep.log === 'inc', rep);

  /* review */
  await page.click('[data-act="incSave"][data-st="review"]'); await page.waitForTimeout(60);
  check('a review without a factor group or a conclusion is not saved', await page.evaluate(() => !document.querySelector('#rv-err').hidden && window.AnesEMR.state.db.inc[0].status === 'new'));
  await page.check('#rv-factors input[value="patient"]'); await page.check('#rv-factors input[value="anes"]'); await page.check('#rv-contrib input[value="preop"]'); await page.check('#rv-mitig input[value="vigil"]'); await page.check('#rv-strat input[value="guide"]');
  await page.selectOption('#rv-prev', 'partly'); await page.selectOption('#rv-sev', 'D'); await page.fill('#rv-with', 'นพ.ธีรวัฒน์ สุขเกษม'); await page.fill('#rv-note', 'ผู้ป่วยหอบหืดควบคุมไม่ดี ไม่ได้พ่นยาก่อนผ่าตัด — เพิ่มข้อความในใบคำแนะนำก่อนผ่าตัด');
  await page.click('[data-act="incSave"][data-st="review"]'); await page.waitForTimeout(120);
  const rv = await page.evaluate(() => { const x = window.AnesEMR.state.db.inc[0]; return { st: x.status, sev: x.sev, r: x.review, form: !!document.querySelector('#rv-note'), closeBtn: !!document.querySelector('[data-act="incSave"][data-st="closed"]') }; });
  check('the review is stored with its headings (factor groups, contributing, limiting, strategies, preventability), the reviewer, and the severity after review', rv.st === 'review' && rv.sev === 'D' && rv.r.factors.join() === 'anes,patient' && rv.r.contrib.join() === 'preop' && rv.r.mitig.join() === 'vigil' && rv.r.strat.join() === 'guide' && rv.r.prevent === 'partly' && /ศิริพร/.test(rv.r.by) && /ธีรวัฒน์/.test(rv.r.with) && rv.closeBtn, rv);
  await page.click('[data-act="incSave"][data-st="mm"]'); await page.waitForTimeout(120);
  const m2 = await page.evaluate(() => { const S = window.AnesEMR.state, x = S.db.inc[0], other = S.db.inc.find(y => y.status === 'mm' && y.id !== x.id); return { st: x.status, d: x.mmDate, same: other.mmDate, today: S.db.cases.find(c => c.id === 'C8').date }; });
  check('"send to the M&M conference" puts it on the list of the next conference (same date as the cases already waiting)', m2.st === 'mm' && m2.d === m2.same && m2.d >= m2.today, m2);
  await page.click('[data-act="incSave"][data-st="closed"]'); await page.waitForTimeout(120);
  const cl = await page.evaluate(() => ({ st: window.AnesEMR.state.db.inc[0].status, form: !!document.querySelector('#rv-note'), ro: document.querySelector('.ql-rev').innerText }));
  check('a closed incident shows its review read-only', cl.st === 'closed' && !cl.form && /ป้องกันได้บางส่วน/.test(cl.ro) && /การประเมินหรือเตรียมผู้ป่วยก่อนผ่าตัดไม่เหมาะสม/.test(cl.ro), cl.ro.slice(0, 160));

  /* links to the alert registry */
  const ids = await page.evaluate(() => { const S = window.AnesEMR.state; const ana = S.db.inc.find(x => /Anaphylaxis/.test(x.ev) && x.pid).id; const x = S.db.inc.find(x => x.ev === 'Difficult intubation'); x.pid = 'P60'; return { ana, da: x.id }; });
  await t.go('incident', { id: ids.ana });
  check('an anaphylaxis incident of a patient who already has the alert links to the alert card', await page.evaluate(() => !!document.querySelector('.ql-link [data-act="alOpen"][data-pid="P56"]')));
  await t.go('incident', { id: ids.da });
  check('a difficult-intubation incident of a patient without an alert offers to register one, with the kind already chosen', await page.evaluate(() => { const b = document.querySelector('.ql-link [data-act="alNew"]'); return !!b && b.dataset.pid === 'P60' && b.dataset.k === 'da'; }));
  await page.click('.ql-link [data-act="alNew"]'); await page.waitForTimeout(120);
  check('…and the alert form opens for that patient', await page.evaluate(() => !document.querySelector('#modal').hidden && /ธนากร/.test(document.querySelector('#m-title').textContent) && !!document.querySelector('#modal .seg-b.on[data-k="da"]')));
  await page.keyboard.press('Escape'); await page.waitForTimeout(60);

  /* indicators */
  const qi = await page.evaluate(() => {
    const V = window.AnesEMR.v6, S = window.AnesEMR.state, m = V.qiMonths(), cur = m[m.length - 1], bad = [];
    V.QI_DEFS.forEach(d => m.forEach(x => { const v = V.qiVal(d, x); if (v == null || !isFinite(v) || v < 0 || (d.per === 100 && v > 100) || x.n[d.num] > x.n[d.den]) bad.push(d.k + ' ' + x.ym + ' ' + v); }));
    const before = cur.n.ae; S.db.inc.unshift({ ...S.db.inc[0], id: 'IRX', src: 'report', date: S.db.cases.find(c => c.id === 'C8').date, sev: 'F', review: null, status: 'new' }); const after = V.qiMonths().slice(-1)[0].n; S.db.inc.shift();
    return { defs: V.QI_DEFS.length, fams: Object.keys(V.QI_FAM).length, perFam: Object.keys(V.QI_FAM).map(f => V.QI_DEFS.filter(d => d.fam === f).length), months: m.length, yms: m.map(x => x.ym), bad, live: cur.live, before, after: after.ae, sae: after.sae - cur.n.sae, keys: V.QI_DEFS.every(d => d.num in cur.n && d.den in cur.n && d.l.th && d.l.en && d.how.th && d.how.en) };
  });
  check('13 indicators in 4 families, each with a name and a formula in both languages, over 12 consecutive months', qi.defs === 13 && qi.fams === 4 && qi.perFam.join() === '4,3,2,4' && qi.months === 12 && qi.keys && new Set(qi.yms).size === 12 && qi.yms.slice().sort().join() === qi.yms.join(), qi.perFam);
  check('every monthly value is a real number in range (per cent between 0 and 100; numerator never above the denominator)', qi.bad.length === 0, qi.bad.slice(0, 4));
  check('this month adds what the app holds: the anesthetics recorded this month and the incidents not from the sample history; a new level-F report raises both event counts by one', qi.live.cases >= 5 && qi.live.inc >= 4 && qi.after === qi.before + 1 && qi.sae === 1, [qi.live, qi.before, qi.after]);
  await t.go('indicators');
  const p1 = await page.evaluate(() => ({ tiles: document.querySelectorAll('.ql-tile').length, on: document.querySelector('.ql-tile.on').dataset.k, h2: document.querySelector('#ql-detail h2').textContent, hits: document.querySelectorAll('#ql-detail .ch6-hit').length, rows: document.querySelectorAll('#ql-detail > details tbody tr').length, text: document.querySelector('main, #app').innerText,
    bars: [...document.querySelectorAll('.ql-cols .card')].map(c => [...c.querySelectorAll('.ch6-bar b')].reduce((a, b) => a + parseInt(b.textContent, 10), 0)), n90: +(document.querySelector('.ql-fam:last-of-type .muted') || { textContent: '0' }).textContent.replace(/\D/g, ''), wide: document.documentElement.scrollWidth > window.innerWidth + 1 }));
  check('the page shows 13 tiles, the first one open as a 12-point chart with its formula and a month-by-month table', p1.tiles === 13 && p1.on === 'ae' && p1.hits === 12 && p1.rows === 12 && /วิธีคิด/.test(p1.text) && !p1.wide, p1.hits);
  check('it says plainly that past numbers are fictitious and that no target or national benchmark is shown', /ข้อมูลสมมติ/.test(p1.text) && /ไม่แสดงค่าเป้าหมายหรือค่าเทียบระดับประเทศ/.test(p1.text));
  check('the bars of the last 90 days add up: by kind of event and by severity each count every incident once', p1.bars[0] === p1.n90 && p1.bars[1] === p1.n90 && p1.n90 >= 14, [p1.bars, p1.n90]);
  await page.click('.ql-tile[data-k="ponv"]'); await page.waitForTimeout(100);
  const p2 = await page.evaluate(() => ({ on: document.querySelector('.ql-tile.on').dataset.k, h2: document.querySelector('#ql-detail h2').textContent, note: (document.querySelector('#ql-detail .ch6-notes') || {}).textContent, pressed: document.querySelector('.ql-tile.on').getAttribute('aria-pressed') }));
  check('choosing another tile redraws the chart for it; the dotted line is explained under the chart (mean of the 11 months before)', p2.on === 'ponv' && /คลื่นไส้อาเจียน/.test(p2.h2) && /เฉลี่ย 11 เดือนก่อน/.test(p2.note || '') && p2.pressed === 'true', p2);
  await page.hover('#ql-detail .ch6-hit >> nth=5'); await page.waitForTimeout(60);
  check('pointing at a month shows its value', await page.evaluate(() => { const tip = document.querySelector('#ql-detail .ch6-tip'); return !tip.hidden && /%/.test(tip.textContent); }));

  /* who may do what */
  const t2 = await open({ user: 'na01', lang: 'en' });
  await t2.go('incidents');
  const na = await t2.page.evaluate(() => ({ report: !!document.querySelector('[data-act="incReport"]'), title: document.querySelector('h1').textContent, id: window.AnesEMR.state.db.inc.find(x => x.status === 'new').id }));
  await t2.go('incident', { id: na.id });
  const na2 = await t2.page.evaluate(() => ({ form: !!document.querySelector('#rv-note'), text: document.querySelector('.ql-rev').innerText }));
  check('a nurse anesthetist can report but not review; the English screen reads in English', na.report && /incident registry/i.test(na.title) && !na2.form && /Not reviewed yet/.test(na2.text), [na, na2]);
  await t2.browser.close();
  const t3 = await open({ user: 'surg01', lang: 'th' });
  const sg = await t3.page.evaluate(() => window.AnesEMR.v4.sysFor('surgeon').includes('qs'));
  check('a surgeon has no access to the quality and safety system', !sg);
  await t3.browser.close();
  await t.done();
})();
