/* v6 — blood readiness and pre-operative anemia */
const { open } = require('./harness');
(async () => {
  const t = await open({ lang: 'en' }), pg = t.page, ck = t.check, ev = (fn, a) => pg.evaluate(fn, a);
  const u = await ev(() => { const V = window.AnesEMR.v6, P = window.AnesEMR.state.db.P, kb = window.AnesEMR.kb;
    const an = (sex, dob, hb, preg) => { const r = V.anemiaOf({ sex, dob, labs: { Hb: hb } }, preg); return r ? r.grade + '@' + r.cut : null; };
    const y = n => { const d = new Date(); d.setFullYear(d.getFullYear() - n); return d.toLocaleDateString('sv'); };
    return { sched: [V.msbosFor('cataract'), V.msbosFor('lapChole'), V.msbosFor('tka'), V.msbosFor('hipFracture'), V.msbosFor('liver'), V.msbosFor('nothing-like-this')],
      allProcs: kb.PROCS.every(p => ['none', 'ts', 'xm'].includes(V.msbosFor(p.k).o)), dup: [...V.MSBOS_EX.none, ...V.MSBOS_EX.ts, ...Object.keys(V.MSBOS_EX.xm)].length === new Set([...V.MSBOS_EX.none, ...V.MSBOS_EX.ts, ...Object.keys(V.MSBOS_EX.xm)]).size,
      unknown: [...V.MSBOS_EX.none, ...V.MSBOS_EX.ts, ...Object.keys(V.MSBOS_EX.xm)].filter(k => !kb.PROC[k]),
      parse: [V.bbParse({ blood: { abo: 'B', rh: 'Positive', ts: 'Type & screen: negative antibody', units: 'PRC 2 units reserved' }, labsAt: '2026-01-01 10:00' }), V.bbParse({ blood: { abo: 'A', rh: 'Positive', ts: 'Crossmatch in progress', units: 'PRC 2 units, FFP 4 units requested' } }), V.bbParse({ blood: { abo: 'O', rh: 'Positive', ts: 'Not required', units: '—' } }), V.bbParse({ blood: { abo: 'O', rh: 'Positive', ts: 'Type & screen done', units: 'Plt 6 units on call' } })],
      an: [an('M', y(40), 12.9), an('M', y(40), 13), an('F', y(40), 12.9), an('F', y(40), 11.9), an('F', y(40), 10.9), an('M', y(40), 7.9), an('F', y(30), 10.9, true), an('F', y(30), 11, true), an('M', y(3), 10.9), an('M', y(8), 11.4), an('F', y(13), 11.9), an('M', y(1), 10.4), an('M', y(40), undefined)],
      seeds: { P5: P.P5.bb.screen + '/' + P.P5.bb.ab, P5ts: P.P5.blood.ts, P1: P.P1.bb.xm, P4: P.P4.bb.xmState + '/' + P.P4.bb.other, P57: P.P57.bb.screen } }; });
  ck('example schedule: none → cataract, lap chole; group and screen → knee replacement; crossmatch 2 → hip fracture, 4 → liver; unknown → group and screen', JSON.stringify(u.sched.map(x => x.o + x.u)) === JSON.stringify(['none0', 'none0', 'ts0', 'xm2', 'xm4', 'ts0']), u.sched);
  ck('every procedure in the app has exactly one entry, and every entry is a real procedure key', u.allProcs && u.dup && u.unknown.length === 0, u.unknown);
  ck('blood bank text of the mock patients is read into a structured record', u.parse[0].screen === 'neg' && u.parse[0].xm === 2 && u.parse[0].other === '' && u.parse[1].xmState === 'prog' && /FFP 4 units requested/.test(u.parse[1].other) && u.parse[2].screen === 'none' && u.parse[3].xm === 0 && /Plt 6 units/.test(u.parse[3].other), u.parse);
  ck('anemia by WHO 2024: men < 13, women < 12, pregnancy < 11, children by age; mild / moderate / severe', JSON.stringify(u.an) === JSON.stringify(['mild@13', '@13', '@12', 'mild@12', 'mod@12', 'sev@13', 'mild@11', '@11', 'mild@11', 'mild@11.5', 'mild@12', 'mild@10.5', null]), u.an);
  ck('mock examples: antibody-positive patient, pending sample, crossmatch in progress', u.seeds.P5 === 'pos/anti-E' && /Antibody screen positive/.test(u.seeds.P5ts) && u.seeds.P1 === 2 && /^prog\/FFP/.test(u.seeds.P4) && u.seeds.P57 === 'pend', u.seeds);
  const st = await ev(() => { const V = window.AnesEMR.v6, db = window.AnesEMR.state.db, o = {}; db.cases.forEach(c => { const e = V.bloodEval(c); o[c.id] = e.st + ':' + e.need.o + e.need.u + (e.an && e.an.grade ? ':' + e.an.grade : ''); }); return o; });
  ck('readiness per case: hip fracture ready (2 units for 2), spine fusion not sent, knee with antibody waiting, pending sample waiting, emergency laparotomy crossmatch in progress',
    /^ok:xm2/.test(st.C11) && /^none:xm2/.test(st.C18) && /^wait:ts0/.test(st.C3) && /^wait:ts0/.test(st.C22) && /^wait:xm2/.test(st.C2) && /^na:none0/.test(st.C19) && /^none:ts0/.test(st.C10), st);
  ck('anemia is graded on the same cases (colon cancer patient: moderate; hip fracture: moderate)', /:mod$/.test(st.C9) && /:mod$/.test(st.C11), [st.C9, st.C11]);

  /* card inside the pre-op form */
  await t.go('case', { id: 'C9', tab: 'preop' });
  const card = await ev(() => { const c = document.querySelector('.bl-card'); return c ? c.textContent.replace(/\s+/g, ' ') : ''; });
  ck('C9 (right hemicolectomy, Hb 10.4): ready, group A, 2 units, schedule says group and screen → over-ordering note', /Blood ready/.test(card) && /A Rh Positive/.test(card) && /2 units/.test(card) && /Group and screen only/.test(card) && /C\/T ratio/.test(card), card.slice(0, 300));
  ck('…with the anemia warning, the trend of four haemoglobin values, and the microcytosis advice', /Moderate anemia/.test(card) && /12\.9 → 11\.6 → 10\.8 → 10\.4/.test(card) && /MCV 74 fL/.test(card) && /ferritin/.test(card) && /example/.test(card), card.slice(300, 900));
  await t.go('case', { id: 'C18', tab: 'preop' });
  const c18 = await ev(() => ({ txt: document.querySelector('.bl-card').textContent.replace(/\s+/g, ' '), btn: [...document.querySelectorAll('.bl-card [data-act]')].map(b => b.dataset.act) }));
  ck('C18 (spine fusion): group and screen not sent, schedule says crossmatch 2 units, one button to send the sample', /Group and screen not sent/.test(c18.txt) && /Crossmatch 2 red cell units/.test(c18.txt) && c18.btn.join() === 'bbSend', c18);
  await pg.click('.bl-card [data-act="bbSend"]'); await pg.waitForTimeout(60);
  const s2 = await ev(() => ({ txt: document.querySelector('.bl-card').textContent.replace(/\s+/g, ' '), btn: [...document.querySelectorAll('.bl-card [data-act]')].map(b => b.dataset.act), ts: window.AnesEMR.state.db.P.P31.blood.ts }));
  ck('sending the sample → waiting for the blood bank; the older text field follows', /Waiting for the blood bank/.test(s2.txt) && s2.btn.join() === 'bbResult' && /in progress/.test(s2.ts), s2);
  await pg.click('.bl-card [data-act="bbResult"]'); await pg.waitForTimeout(60);
  ck('result negative → still short of the schedule, with a button to request 2 units', await ev(() => /Fewer units than the schedule/.test(document.querySelector('.bl-card').textContent) && !!document.querySelector('.bl-card [data-act="bbXm"][data-u="2"]')));
  await pg.click('.bl-card [data-act="bbXm"]'); await pg.waitForTimeout(60);
  const s4 = await ev(() => ({ ok: /Blood ready/.test(document.querySelector('.bl-card').textContent), units: window.AnesEMR.state.db.P.P31.blood.units, ts: window.AnesEMR.state.db.P.P31.blood.ts, log: window.AnesEMR.state.db.log.slice(0, 2).map(l => l.type), btns: document.querySelectorAll('.bl-card [data-act]').length, form: window.AnesEMR.state.route.v }));
  ck('after the crossmatch the case is ready, the text fields say so, and both steps are in the activity log', s4.ok && s4.units === 'PRC 2 units' && s4.ts === 'Crossmatch done' && s4.log.join() === 'blood,blood' && s4.btns === 0 && s4.form === 'case', s4);
  await t.go('case', { id: 'C3', tab: 'preop' });
  ck('antibody-positive patient: explains why compatible units are needed although the schedule says group and screen, and offers to request them', await ev(() => { const c = document.querySelector('.bl-card'); return /anti-E/.test(c.textContent) && /even where the schedule says group and screen only/.test(c.textContent) && !!c.querySelector('[data-act="bbXm"][data-u="2"]'); }));

  /* operating board and the readiness page */
  await t.go('dash', {});
  const chips = await ev(() => [...document.querySelectorAll('.orcase')].map(b => (b.querySelector('.oc-or').textContent + ':' + ((b.querySelector('.bl-chip') || {}).textContent || '')).trim()));
  ck('the operating board shows the blood state of cases not yet started (icon + words)', chips.some(x => /509\/3:Blood ready/.test(x)) && chips.some(x => /505\/2:Waiting/.test(x)) && chips.some(x => /503\/2:Group and screen not sent/.test(x)) && await ev(() => [...document.querySelectorAll('.orcase .bl-chip')].every(c => c.querySelector('svg.ic') && c.textContent.trim().length > 3)), chips);
  await t.go('blood', {});
  const page = await ev(() => ({ sys: window.AnesEMR.state.sys, rows: document.querySelectorAll('.bl-tbl tbody tr.click').length, counts: [...document.querySelectorAll('.counts .count b')].map(b => b.textContent), alert: document.querySelectorAll('.bl-tbl tr.alert').length, how: document.querySelector('.bl-how').textContent.replace(/\s+/g, ' ') }));
  ck('"Blood readiness" page in the OR system: today\'s cases with schedule, blood bank state and status', page.sys === 'or' && page.rows >= 12 && page.counts.length === 5 && page.alert >= 1, page);
  ck('…and the three figures that judge blood ordering (C/T ≤ 2, %T ≥ 30 %, Ti ≥ 0.5) with their Thai sources', /2 or less/.test(page.how) && /30 %/.test(page.how) && /0\.5 or more/.test(page.how) && /Vajira/.test(page.how) && /Chiang Mai/.test(page.how), page.how.slice(0, 200));
  await pg.click('.bl-tbl tbody tr.click >> nth=0'); await pg.waitForTimeout(80);
  ck('a row opens the case at the pre-operative assessment', await ev(() => window.AnesEMR.state.route.v === 'case' && window.AnesEMR.state.route.p.tab === 'preop'));
  ck('four sources listed for the reference page, Thai ones first', await ev(() => { const s = window.AnesEMR.v6.SOURCES_BLOOD; return s.length === 4 && s[0].th && s[1].th && s.every(x => /^https:\/\//.test(x.u)); }));
  await t.browser.close();
  const n = await open({ lang: 'th', user: 'sna01' });
  await n.go('case', { id: 'C18', tab: 'preop' });
  n.check('a student nurse anesthetist sees the card and may send the sample (anesthesia team)', await n.page.evaluate(() => !!document.querySelector('.bl-card') && !!document.querySelector('.bl-card [data-act="bbSend"]')));
  n.check('no page errors (student)', n.errors.length === 0, n.errors.slice(0, 3)); await n.browser.close();
  const a = await open({ lang: 'th', user: 'admin01' });
  await a.go('case', { id: 'C18', tab: 'preop' });
  a.check('an administrator sees the card read-only', await a.page.evaluate(() => !!document.querySelector('.bl-card') && !document.querySelector('.bl-card [data-act]')));
  await a.browser.close();
  await t.done();
})();
