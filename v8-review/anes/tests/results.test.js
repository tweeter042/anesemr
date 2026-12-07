/* v6 — icons, charts, simulated pictures and the results database */
const { open } = require('./harness');
(async () => {
  const t = await open({ lang: 'en' }), pg = t.page, ck = t.check;
  const ev = (fn, a) => pg.evaluate(fn, a);

  /* ---- icons ---- */
  const ic = await ev(() => { const A = window.AnesEMR, V = A.v6, used = new Set(); Object.values(A.v4.SYSTEMS).forEach(s => { used.add(s.ic); s.nav.forEach(n => used.add(n.ic)); }); Object.values(V.PAGE_ICON).forEach(k => used.add(k)); Object.values(V.SEC_ICON).forEach(k => used.add(k)); V.RES_KINDS.forEach(k => used.add(k.ic));
    return { n: Object.keys(V.ICON).length, missing: [...used].filter(k => !V.ICON[k]), bad: Object.entries(V.ICON).filter(([k, v]) => !/^<(path|circle|rect)/.test(v) || /undefined|NaN/.test(v)).map(x => x[0]), fallback: V.ico('no-such-icon').includes('circle') }; });
  ck('icon set has at least 80 drawings and every icon used by a menu, page, section or result kind exists', ic.n >= 80 && ic.missing.length === 0, ic);
  ck('every icon is plain drawing code; an unknown name falls back to a dot instead of "undefined"', ic.bad.length === 0 && ic.fallback, ic.bad);
  await t.go('dash', {});
  const d1 = await ev(() => ({ head: !!document.querySelector('.phead .ix-ph svg.ic'), nav: [...document.querySelectorAll('.nav-i')].every(a => a.querySelector('svg.ic') && a.textContent.trim().length > 1), undef: /undefined/.test(document.querySelector('#main').innerHTML) }));
  ck('page header carries its icon; every menu entry has an icon AND a word', d1.head && d1.nav && !d1.undef, d1);
  await t.go('case', { id: 'C1', tab: 'preop' });
  const d2 = await ev(() => { const hs = [...document.querySelectorAll('.sec-h h3')]; return { n: hs.length, withIc: hs.filter(h => h.querySelector('svg.ic')).length, hidden: [...document.querySelectorAll('svg.ic')].every(s => s.getAttribute('aria-hidden') === 'true') }; });
  ck('form sections show icons, all hidden from screen readers (the words carry the meaning)', d2.n > 5 && d2.withIc >= d2.n - 2 && d2.hidden, d2);

  /* ---- catalogue and flags ---- */
  const cat = await ev(() => { const V = window.AnesEMR.v6, db = window.AnesEMR.state.db, L = V.LABS, keys = new Set(); Object.values(db.P).forEach(p => Object.keys(p.labs || {}).forEach(k => keys.add(k)));
    const m = { sex: 'M' }, f = { sex: 'F' };
    return { panelsOk: V.LAB_PANELS.every(pn => pn.a.every(k => L[k])), unknown: [...keys].filter(k => !L[k]),
      flags: [V.labFlag(m, 'Hb', 12.4), V.labFlag(f, 'Hb', 12.4), V.labFlag(m, 'K', 6.4), V.labFlag(m, 'K', 2.7), V.labFlag(m, 'Lactate', 4.2), V.labFlag(f, 'Plt', 85), V.labFlag(m, 'HIV', 'Positive'), V.labFlag(m, 'HIV', 'Negative'), V.labFlag(m, 'HBsAg', 'Non-reactive'), V.labFlag(m, 'Na', 140), V.labFlag(m, 'Hb', '')],
      ref: [V.labRefText(m, 'Hb'), V.labRefText(f, 'Hb'), V.labRefText(m, 'eGFR'), V.labRefText(m, 'HbA1c')] }; });
  ck('every test in the panels and in the mock patients is in the catalogue', cat.panelsOk && cat.unknown.length === 0, cat.unknown);
  ck('flags: below / above range, example critical limits, positive serology', JSON.stringify(cat.flags) === JSON.stringify(['L', '', 'HH', 'LL', 'HH', 'L', '!', '', '', '', '']), cat.flags);
  ck('reference range differs by sex where it should', cat.ref[0] === '13–17' && cat.ref[1] === '12–15.5' && cat.ref[2] === '≥ 60' && cat.ref[3] === '≤ 6.4', cat.ref);

  /* ---- repository: the old "latest result" fields are untouched ---- */
  const seed = await ev(() => { const A = window.AnesEMR, V = A.v6, db = A.state.db, bad = [], snap = p => JSON.stringify([p.labs, p.labsAt, p.cxr, p.cxrAt, p.ekg, p.ekgAt, p.echo, p.echoAt, p.hba1cAt]);
    let n = 0, pics = 0, hist = 0;
    Object.values(db.P).forEach(p => { const all = V.resAll(p.id); n += all.length; pics += all.filter(r => r.kind !== 'lab').length; const lab = V.resLatest(p.id, 'lab');
      if (p.labs && Object.keys(p.labs).length) { if (!lab || lab.at !== p.labsAt || JSON.stringify(lab.vals) !== JSON.stringify(p.labs)) bad.push(p.id + ' lab'); if (V.resOf(p.id, 'lab').length > 1) hist++; } else if (lab) bad.push(p.id + ' lab without snapshot');
      [['cxr', p.cxr], ['ekg', p.ekg], ['echo', p.echo]].forEach(([k, txt]) => { const r = V.resLatest(p.id, k), has = txt && !/^not done$/i.test(txt); if (has ? (!r || r.sum !== txt) : !!r) bad.push(p.id + ' ' + k); });
      const before = snap(p); V.resSync(p); if (snap(p) !== before) bad.push(p.id + ' resSync changed the snapshot'); });
    const ids = Object.values(db.res).flat().map(r => r.id);
    return { n, pics, hist, bad, uniq: new Set(ids).size === ids.length, order: V.resAll('P22').map(r => r.at).join() === V.resAll('P22').map(r => r.at).sort().reverse().join() }; });
  ck('mock repository: more than 100 results, 30+ pictures, histories behind the snapshots', seed.n > 100 && seed.pics >= 30 && seed.hist >= 20, seed);
  ck('the latest result of every patient is word for word the old snapshot, and re-deriving the snapshot changes nothing', seed.bad.length === 0, seed.bad.slice(0, 8));
  ck('result ids are unique and lists are newest first', seed.uniq && seed.order);

  /* ---- simulated pictures ---- */
  const sim = await ev(() => { const V = window.AnesEMR.v6, out = {}; ['cxr', 'ekg', 'echo', 'pft', 'ct', 'us'].forEach(k => { out[k] = V.RES_TPL[k].map(tp => { const s = V.simImg(k, tp.o); return { ok: s.startsWith('<svg') && s.includes('role="img"') && /Simulated image|ภาพจำลอง/.test(s) && !/NaN|undefined/.test(s), len: s.length }; }); });
    const a = V.simImg('cxr', {}), b = V.simImg('cxr', {}), idA = a.match(/id="(s\d+)b"/)[1], idB = b.match(/id="(s\d+)b"/)[1];
    const beatsAF = V.ekgBeats({ rate: 80, rhythm: 'af', seed: 21 }, 10), beatsS = V.ekgBeats({ rate: 60 }, 10), rr = bs => bs.slice(1).map((x, i) => +(x - bs[i]).toFixed(3));
    const ekg = V.simImg('ekg', { rate: 76, lvh: 1 }), leads = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'].filter(l => ekg.includes('>' + l + '</text>'));
    return { out, uniq: idA !== idB, afVar: Math.max(...rr(beatsAF)) - Math.min(...rr(beatsAF)), sVar: Math.max(...rr(beatsS)) - Math.min(...rr(beatsS)), rr60: rr(beatsS)[0], leads: leads.length,
      lvh: V.ekgShape('V5', { lvh: 1 }).r > V.ekgShape('V5', {}).r * 1.5, infQ: V.ekgShape('III', { infMI: 1 }).q > 0.3, afNoP: V.ekgShape('II', { rhythm: 'af' }).p === 0, pacedWide: V.ekgShape('V1', { rhythm: 'paced' }).wide > 2, strip: V.simThumb('ekg', { rate: 70 }).length < 30000 }; });
  ck('every sample picture is drawn (X-ray, EKG, echo, lung function, CT, ultrasound) and labelled as simulated', Object.values(sim.out).every(l => l.length && l.every(x => x.ok)), sim.out);
  ck('two pictures on one page never share gradient or filter ids', sim.uniq);
  ck('EKG: 12 leads; 60/min gives 1.00 s between beats; AF is irregular, sinus rhythm is regular', sim.leads === 12 && sim.rr60 === 1 && sim.afVar > 0.15 && sim.sVar < 0.001, sim);
  ck('EKG shapes follow the finding: tall R in V5 for LVH, Q in III for old inferior infarct, no P wave in AF, wide QRS when paced', sim.lvh && sim.infQ && sim.afNoP && sim.pacedWide && sim.strip, sim);

  /* ---- database home ---- */
  await t.go('results', {});
  const home = await ev(() => ({ sys: window.AnesEMR.state.sys, rows: document.querySelectorAll('.rs-tbl tbody tr[data-q]').length, tiles: document.querySelectorAll('.rs-tile').length, thumbs: document.querySelectorAll('.rs-tile .rs-thumb svg.sim').length, note: !!document.querySelector('.rs-simnote'), crit: [...document.querySelectorAll('.rs-tbl .pill.bad')].map(x => x.textContent.trim()).join(' | ') }));
  ck('results database opens in the "patient database" system with 25+ patients and 8 sample tiles with pictures', home.sys === 'data' && home.rows >= 25 && home.tiles === 8 && home.thumbs === 8 && home.note, home);
  ck('critical values and critical findings are listed first (lactate 4.2, free air, severe AS)', /Lactate 4\.2/.test(home.crit) && /Free air/.test(home.crit) && /Severe AS/.test(home.crit), home.crit);
  await pg.fill('#rs-q', 'sompong'); await pg.waitForTimeout(40);
  const srch = await ev(() => [...document.querySelectorAll('.rs-tbl tbody tr[data-q]')].filter(tr => !tr.hidden).map(tr => tr.querySelector('b').textContent));
  ck('search narrows the list without redrawing the page', srch.length === 1 && /Sompong/.test(srch[0]) && await ev(() => document.activeElement.id === 'rs-q'), srch);
  await pg.fill('#rs-q', ''); await pg.click('[data-act="rsKind"][data-k="pft"]');
  ck('filter by kind: lung function → one patient', await ev(() => document.querySelectorAll('.rs-tbl tbody tr[data-q]').length) === 1);
  await pg.click('[data-act="rsKind"][data-k="all"]'); await pg.click('[data-act="rsCrit"]');
  const critRows = await ev(() => document.querySelectorAll('.rs-tbl tbody tr[data-q]').length);
  ck('"critical only" keeps the patients with a critical value or finding', critRows >= 2 && critRows <= 6, critRows);
  await pg.click('[data-act="rsCrit"]');

  /* ---- one patient: laboratory view, trend chart ---- */
  await t.go('resultsPt', { pid: 'P22', kind: 'lab' });
  const lab = await ev(() => ({ items: document.querySelectorAll('.rs-item').length, hb: [...document.querySelectorAll('.rs-lab tbody tr')].find(tr => /^Hemoglobin/.test(tr.textContent)).textContent.replace(/\s+/g, ' '), flagged: document.querySelectorAll('.rs-lab .rs-fl').length, chart: !!document.querySelector('.rs-trend .ch6 svg'), hits: document.querySelectorAll('.rs-trend .ch6-hit').length, chips: [...document.querySelectorAll('[data-act="rsAn"]')].map(b => b.textContent), marks: document.querySelectorAll('.rs-trend .ch6 svg path[fill="#B42318"]').length, tbl: document.querySelectorAll('.rs-trend .ch6-tbl tbody tr').length, cum: document.querySelectorAll('.rs-cumt thead th').length }));
  ck('P22: four lab sets; hemoglobin 10.4 flagged low against the male range, with the previous value and the change', lab.items === 4 && /10\.4/.test(lab.hb) && /L/.test(lab.hb) && /13–17/.test(lab.hb) && /10\.8/.test(lab.hb) && /0\.4/.test(lab.hb), lab.hb);
  ck('trend chart: one point per result, low values drawn as a different SHAPE, a table of the same numbers', lab.chart && lab.hits === 4 && lab.marks >= 4 && lab.tbl === 4, lab);
  ck('trend can be switched to any test measured more than once; "compare sets" has one column per set', lab.chips.includes('Hemoglobin') && lab.chips.includes('MCV') && lab.chips.includes('Creatinine') && lab.cum === 6, lab.chips);
  await pg.focus('.rs-trend .ch6-hit >> nth=0');
  const tipK = await ev(() => { const tip = document.querySelector('.rs-trend .ch6-tip'); return { shown: !tip.hidden, txt: tip.textContent, cross: document.querySelector('.rs-trend .ch6-cross').getAttribute('visibility') }; });
  ck('keyboard focus on a point shows the read-out (value, unit, flag) and the cross-hair', tipK.shown && /12\.9/.test(tipK.txt) && /g\/dL/.test(tipK.txt) && tipK.cross === 'visible', tipK);
  await pg.hover('.rs-trend .ch6-hit >> nth=3');
  ck('pointing at a point shows the same read-out', /10\.4/.test(await ev(() => document.querySelector('.rs-trend .ch6-tip').textContent)));
  await pg.click('[data-act="rsAn"][data-k="MCV"]');
  ck('choosing MCV redraws the trend (74 fL low)', await ev(() => /MCV/.test(document.querySelector('.rs-trend h3').textContent) && document.querySelectorAll('.rs-trend .ch6-hit').length === 3));

  /* ---- one patient: pictures ---- */
  await t.go('resultsPt', { pid: 'P24', kind: 'cxr' });
  const pic = await ev(() => ({ figs: document.querySelectorAll('.rs-fig svg.sim-cxr').length, rep: document.querySelector('.rs-rep').textContent.replace(/\s+/g, ' '), tools: [...document.querySelectorAll('.rs-tools [data-act]')].map(b => b.dataset.act + (b.dataset.d || '')), crit: !!document.querySelector('.rs-vh .rs-crit') }));
  ck('P24 chest X-ray: picture, report with technique, findings, impression and reporter', pic.figs === 1 && /AP portable/.test(pic.rep) && /Calcified aortic knob/.test(pic.rep) && /radiologist/.test(pic.rep), pic.rep.slice(0, 160));
  ck('picture tools: smaller, reset, larger, invert, compare with previous', ['rsZoom-1', 'rsZoom0', 'rsZoom1', 'rsInv', 'rsCmp'].every(a => pic.tools.includes(a)), pic.tools);
  await pg.click('[data-act="rsCmp"]');
  ck('compare shows the previous film beside this one, each with its date and report', await ev(() => document.querySelectorAll('.rs-figs.two .rs-fig').length === 2 && /Previous report/.test(document.querySelector('.rs-view').textContent) && /Mild enlargement/.test(document.querySelector('.rs-view').textContent)));
  await pg.click('[data-act="rsZoom"][data-d="1"]');
  ck('zoom enlarges the picture without redrawing', await ev(() => document.querySelector('.rs-zoom').style.getPropertyValue('--z') === '1.25' && document.querySelector('#rs-zv').textContent === '125%'));
  await pg.click('[data-act="rsInv"]');
  ck('invert switches black and white (state is announced with aria-pressed)', await ev(() => !!document.querySelector('.rs-figs.inv') && document.querySelector('[data-act="rsInv"]').getAttribute('aria-pressed') === 'true'));
  await pg.click('[data-act="rsInv"]'); await pg.click('[data-act="rsZoom"][data-d="0"]');
  await pg.click('.rs-bar .tab[data-kind="ekg"]'); await pg.waitForTimeout(80);
  ck('EKG tab: 12-lead tracing of AF with LVH and strain, older tracing listed for comparison', await ev(() => !!document.querySelector('.rs-fig svg.sim-ekg') && document.querySelectorAll('.rs-item').length === 2 && /strain/.test(document.querySelector('.rs-rep').textContent)));
  await pg.click('.rs-item:nth-child(2)'); await pg.waitForTimeout(60);
  ck('choosing another result in the list shows it and moves focus to the viewer', await ev(() => /controlled ventricular rate/.test(document.querySelector('.rs-rep').textContent) && document.activeElement.id === 'rs-view'));
  await t.go('resultsPt', { pid: 'P30' });
  ck('P30: lab, X-ray, EKG, CT and lung-function results together', await ev(() => ['lab', 'cxr', 'ekg', 'ct', 'pft'].every(k => document.querySelector(`.rs-bar .tab[data-kind="${k}"]`))));

  /* ---- adding a result updates the "latest result" the rest of the app reads ---- */
  await t.go('resultsPt', { pid: 'P13' });
  ck('a patient without results shows an invitation to add one', await ev(() => /No result on file/.test(document.querySelector('.empty-msg').textContent) && !!document.querySelector('[data-act="rsAddOpen"]')));
  await pg.click('[data-act="rsAddOpen"]'); await pg.fill('#rsa-K', '6.5'); await pg.fill('#rsa-Hb', '13.8'); await pg.click('#modal .m-act .btn.pri'); await pg.waitForTimeout(120);
  const add1 = await ev(() => { const p = window.AnesEMR.state.db.P.P13; return { labs: p.labs, at: p.labsAt, crit: !!document.querySelector('.rs-critbox'), txt: (document.querySelector('.rs-critbox') || {}).textContent, added: /added in this browser/.test(document.querySelector('.rs-item').textContent), log: window.AnesEMR.state.db.log[0].type }; });
  ck('new lab set is saved, flagged critical (K 6.5) and becomes the patient\'s latest result', add1.labs.K === 6.5 && add1.labs.Hb === 13.8 && add1.at.slice(0, 10) === await ev(() => new Date().toLocaleDateString('sv')) && add1.crit && /Potassium 6\.5/.test(add1.txt) && add1.added && add1.log === 'result', add1);
  await pg.click('[data-act="rsAddOpen"]'); await pg.click('#modal [data-act="rsAddKind"][data-k="ekg"]'); await pg.selectOption('#rsa-tpl', 'peakedT'); await pg.click('#modal .m-act .btn.pri'); await pg.waitForTimeout(120);
  const add2 = await ev(() => { const p = window.AnesEMR.state.db.P.P13; return { ekg: p.ekg, at: p.ekgAt, fig: !!document.querySelector('.rs-fig svg.sim-ekg') }; });
  ck('new EKG: the tracing is drawn from the chosen sample and the snapshot text is updated', /peaked T/.test(add2.ekg) && add2.fig && !!add2.at, add2);
  await pg.click('[data-act="rsAddOpen"]'); await pg.click('#modal .m-act .btn.pri'); await pg.waitForTimeout(60);
  ck('an empty lab form is refused (the dialog stays open)', await ev(() => !document.querySelector('#modal').hidden)); await pg.keyboard.press('Escape');
  const old = await ev(() => { const A = window.AnesEMR, V = A.v6, p = A.state.db.P.P7, at0 = p.labsAt, d = new Date(at0.replace(' ', 'T')); d.setDate(d.getDate() + 45); const at = d.toLocaleDateString('sv') + ' 09:00'; V.resAdd('P7', { kind: 'lab', at, vals: { K: 4.1 } }); const r1 = { keys: Object.keys(p.labs), at: p.labsAt };
    const d2 = new Date(d); d2.setDate(d2.getDate() + 10); V.resAdd('P7', { kind: 'lab', at: d2.toLocaleDateString('sv') + ' 09:00', vals: { Na: 139 } }); return { r1, keys2: Object.keys(p.labs).sort(), hist: V.resOf('P7', 'lab').length }; });
  ck('a value older than 30 days is not carried into the latest snapshot (so it can never look fresh); newer ones are merged', old.r1.keys.join() === 'K' && old.keys2.join() === 'K,Na' && old.hist >= 4, old);

  /* ---- links from the rest of the app ---- */
  await t.go('case', { id: 'C11', tab: 'preop' });
  const ban = await ev(() => { const b = document.querySelector('.pbanner .ix-pb [data-go="resultsPt"]'); return { txt: b && b.textContent.replace(/\s+/g, ' '), open: [...document.querySelectorAll('.rs-open')].map(x => x.textContent.trim()) }; });
  ck('patient header has a "Results" button with the count; the investigations section offers the pictures and trends', /Results 8/.test(ban.txt) && ban.open.filter(x => /Open picture/.test(x)).length === 3 && ban.open.some(x => /Trends/.test(x)), ban);
  await pg.click('.rs-open[data-act="rsOpen"] >> nth=1'); await pg.waitForTimeout(80);
  ck('"Open picture" shows the picture and report in a dialog without leaving the form', await ev(() => !document.querySelector('#modal').hidden && !!document.querySelector('#modal svg.sim') && !!document.querySelector('#modal .rs-rep') && window.AnesEMR.state.route.v === 'case'));
  await pg.keyboard.press('Escape');
  const lone = await ev(() => { const d = window.AnesEMR.state.db; const p = Object.values(d.P).find(p => ![d.cases, d.aps, d.chronic, d.consults, d.ward, d.pac].some(l => l.some(x => x.pid === p.id))); return p ? { id: p.id, hn: p.hn } : null; });
  if (lone) { await pg.fill('#gsearch', lone.hn); await pg.waitForTimeout(60); }
  ck('global search finds a patient who has no case or clinic visit, and offers the results database', !lone || await ev(id => { const b = document.querySelector('#gresults button'); return !!b && b.dataset.go === 'resultsPt' && b.dataset.pid === id; }, lone.id), lone);
  await t.browser.close();

  /* ---- other user levels ---- */
  const s = await open({ lang: 'th', user: 'surg01' });
  await s.go('resultsPt', { pid: 'P22' });
  const sv = await s.page.evaluate(() => ({ sys: window.AnesEMR.state.sys, view: !!document.querySelector('.rs-view'), add: !!document.querySelector('[data-act="rsAddOpen"]'), th: document.querySelector('.rs-vh h2').textContent }));
  s.check('a surgeon stays in the surgeon system, can read results, cannot add them', sv.sys === 'surg' && sv.view && !sv.add, sv);
  s.check('no page errors (surgeon)', s.errors.length === 0, s.errors.slice(0, 3)); await s.browser.close();
  const a = await open({ lang: 'th', user: 'admin01' });
  await a.go('resultsPt', { pid: 'P22' });
  a.check('an administrator can add results (simulated LIS)', await a.page.evaluate(() => !!document.querySelector('[data-act="rsAddOpen"]')));
  a.check('no page errors (admin)', a.errors.length === 0, a.errors.slice(0, 3)); await a.browser.close();
  await t.done();
})();
