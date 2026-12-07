/* Opens every page, every case tab and every item in both languages; fails on any runtime error.
   v4: also every system and list tab as each user level, the sign-in page, and the patient system. */
const { open } = require('./harness');
(async () => {
  let n = 0, fails = 0;
  const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const run = async (t, routes) => { const bad = []; for (const [v, p] of routes) { const n0 = t.errors.length; try { await t.go(v, p); } catch (e) { bad.push(v + JSON.stringify(p) + ': ' + String(e.message).split('\n')[0]); } if (t.errors.length > n0) bad.push(v + JSON.stringify(p) + ' → ' + t.errors.slice(n0).join(' | ').slice(0, 240)); const empty = await t.page.evaluate(() => { const m = document.querySelector('main'); return !m || m.innerText.trim().length < 20; }); if (empty) bad.push(v + JSON.stringify(p) + ': empty page'); } return bad; };

  /* ---- 1. anesthesiologist: every route and every record ---- */
  for (const lang of ['th', 'en']) {
    const t = await open({ lang });
    const db = await t.page.evaluate(() => { const d = window.AnesEMR.state.db; return { cases: d.cases.map(c => c.id), consults: d.consults.map(c => c.id), pac: d.pac.map(x => x.id), ward: d.ward.map(x => x.id), aps: d.aps.map(x => x.id), chronic: d.chronic.map(x => x.id) }; });
    const routes = ['systems', 'dash', 'cases', 'consults', 'pac', 'preOpd', 'preIpd', 'pqList', 'ward', 'wardNew', 'aps', 'chronic', 'rules', 'ref', 'changelog'].map(v => [v, {}]);
    ['preOpd', 'preIpd'].forEach(v => ['mine', 'open', 'wait', 'done', 'all'].forEach(tab => routes.push([v, { tab }])));
    routes.push(['consultNew', {}], ['consultNew', { src: 'opd', new: '1' }], ['consultNew', { src: 'ipd', new: '1' }]);
    db.cases.forEach(id => ['preop', 'intra', 'pacu', 'postop', 'summary'].forEach(tab => routes.push(['case', { id, tab }])));
    db.consults.forEach(id => routes.push(['consult', { id }])); db.pac.forEach(id => routes.push(['pacItem', { id }]));
    db.ward.forEach(id => routes.push(['wardItem', { id }])); db.aps.forEach(id => routes.push(['apsItem', { id }]));
    db.chronic.forEach(id => ['assess', 'meds', 'visits'].forEach(tab => routes.push(['chronicItem', { id, tab }])));
    /* v6: results of every patient, every incident, indicator, trainee and crisis card */
    const v6 = await t.page.evaluate(() => { const A = window.AnesEMR, d = A.state.db, V = A.v6; return { pts: Object.keys(d.P), res: Object.values(d.res).flat().filter((x, i) => i % 9 === 0).map(x => [x.pid, x.id]), inc: d.inc.map(x => x.id), qi: V.QI_DEFS.map(x => x.k), tr: V.lbTrainees().map(u => u.u), cr: V.CR_ORDER }; });
    ['results', 'alerts', 'blood', 'followup', 'incidents', 'indicators', 'readiness', 'cdrugs', 'logbook', 'crisis', 'proposals'].forEach(v => routes.push([v, {}]));
    ['need', 'ok', 'called', 'pend'].forEach(tab => routes.push(['followup', { tab }])); ['new', 'review', 'mm', 'closed', 'all'].forEach(tab => routes.push(['incidents', { tab }])); ['cases', 'stock', 'tx', 'month'].forEach(tab => routes.push(['cdrugs', { tab }]));
    v6.pts.forEach(pid => routes.push(['resultsPt', { pid }])); v6.res.forEach(([pid, id]) => routes.push(['resultsPt', { pid, id }]));
    v6.inc.forEach(id => routes.push(['incident', { id }])); v6.qi.forEach(k => routes.push(['indicators', { k }])); v6.tr.forEach(u => routes.push(['logbook', { u }]));
    v6.cr.forEach(k => routes.push(['crisis', { k }], ['crisis', { k, cid: 'C2' }], ['crisis', { k, cid: 'C4' }]));
    const bad = await run(t, routes);
    check(`[${lang}] anesthesiologist: ${routes.length} routes render`, bad.length === 0, bad.slice(0, 6));
    check(`[${lang}] no page errors`, t.errors.length === 0, t.errors.slice(0, 5));
    await t.browser.close();
  }

  /* ---- 2. every other level: its own systems, lists and every consultation ---- */
  for (const u of ['res01', 'na01', 'sna01', 'surg01', 'surg03', 'med01', 'admin01']) for (const lang of ['th', 'en']) {
    const t = await open({ lang, user: u });
    const db = await t.page.evaluate(() => { const A = window.AnesEMR, d = A.state.db; return { consults: d.consults.map(c => c.id), pac: d.pac.map(x => x.id), cases: d.cases.slice(0, 4).map(c => c.id), role: A.state.role, sys: A.v4.sysFor(A.state.role) }; });
    const routes = [['systems', {}], ['rules', {}], ['ref', {}], ['changelog', {}]];
    if (['resident', 'cnra', 'student', 'admin'].includes(db.role)) {
      ['preOpd', 'preIpd'].forEach(v => ['mine', 'open', 'wait', 'done', 'all'].forEach(tab => routes.push([v, { tab }])));
      routes.push(['pqList', {}], ['consults', {}], ['pac', {}], ['dash', {}], ['cases', {}], ['aps', {}], ['chronic', {}], ['ward', {}]);
      db.pac.forEach(id => routes.push(['pacItem', { id }]));
      db.cases.forEach(id => ['preop', 'intra', 'summary'].forEach(tab => routes.push(['case', { id, tab }])));
    }
    if (['resident', 'cnra', 'student', 'admin'].includes(db.role)) { ['results', 'alerts', 'blood', 'followup', 'incidents', 'indicators', 'readiness', 'cdrugs', 'logbook', 'crisis'].forEach(v => routes.push([v, {}])); routes.push(['incident', { id: 'IR014' }], ['resultsPt', { pid: 'P1' }], ['crisis', { k: 'mh', cid: 'C2' }], ['cdrugs', { tab: 'stock' }], ['logbook', { u: 'sna01' }]); }
    routes.push(['proposals', {}], ['resultsPt', { pid: 'P22' }]);
    if (db.role === 'surgeon') { ['todo', 'wait', 'done', 'all'].forEach(tab => routes.push(['surgHome', { tab }])); routes.push(['consultNew', { src: 'opd', new: '1' }], ['consultNew', { src: 'ipd', new: '1' }]); }
    if (db.role === 'internist') ['todo', 'done', 'all'].forEach(tab => routes.push(['medHome', { tab }]));
    if (db.role === 'admin') routes.push(['adminUsers', {}], ['adminRules', {}], ['adminLog', {}]);
    db.consults.forEach(id => routes.push(['consult', { id }]));
    const bad = await run(t, routes);
    check(`[${lang}] ${u} (${db.role}; systems: ${db.sys.join(' ')}): ${routes.length} routes render`, bad.length === 0 && t.errors.length === 0, bad.concat(t.errors).slice(0, 6));
    await t.browser.close();
  }

  /* ---- 3. pages outside the staff shell: sign-in and the patient system ---- */
  for (const lang of ['th', 'en']) {
    let t = await open({ lang, noLogin: true });
    await t.page.evaluate(() => window.AnesEMR.logout()); await t.page.waitForTimeout(80);
    check(`[${lang}] sign-in page renders with the sample accounts`, await t.page.evaluate(() => !!document.querySelector('.login') && document.querySelectorAll('[data-act="loginAs"]').length >= 10) && t.errors.length === 0, t.errors.slice(0, 3));
    await t.browser.close();
    for (const q of ['?q=SWEEP1&p=P52&o=1', '?q=SWEEP2&p=P12', '?app=patient']) {
      t = await open({ lang, noLogin: true, query: q });
      const steps = [];
      const snap = async () => steps.push(await t.page.evaluate(() => (document.querySelector('.ptapp') || { innerText: '' }).innerText.trim().length));
      await snap();
      await t.page.click(`.pt-langs [data-l="${lang}"]`); await t.page.waitForTimeout(80); await snap();   /* v5: the language picker comes first */
      if (q !== '?app=patient') {
        const yob = await t.page.evaluate(() => { const A = window.AnesEMR, m = /p=(P\d+)/.exec(location.search); return +A.state.db.P[m[1]].dob.slice(0, 4) + 543; });
        await t.page.fill('#pt-yob', String(yob)); await t.page.click('[data-act="ptVerify"]'); await t.page.waitForTimeout(80); await snap();
        /* walk through every part without answering: each must render; "next" must not throw */
        const parts = await t.page.evaluate(() => { const m = /\/\s*(\d+)/.exec((document.querySelector('.pq-step') || {}).textContent || ''); return m ? +m[1] : 0; });
        for (let i = 0; i < parts; i++) { await t.page.evaluate(i => { const b = document.createElement('button'); b.dataset.act = 'ptGo'; b.dataset.i = i; b.style.display = 'none'; document.querySelector('.ptapp').appendChild(b); b.click(); }, i); await t.page.waitForTimeout(50); await snap(); await t.page.click('[data-act="ptNext"]').catch(() => {}); await t.page.waitForTimeout(40); }
        check(`[${lang}] patient system ${q}: ${parts} parts`, parts >= 8, parts);
      }
      check(`[${lang}] patient system ${q}: ${steps.length} screens render`, steps.every(x => x > 40) && t.errors.length === 0, [steps, t.errors.slice(0, 3)]);
      await t.browser.close();
    }
  }
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
