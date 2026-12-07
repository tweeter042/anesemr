/* v6 — anesthesia alert registry and alert card */
const { open } = require('./harness');
(async () => {
  const t = await open({ lang: 'en' }), pg = t.page, ck = t.check, ev = (fn, a) => pg.evaluate(fn, a);
  const seed = await ev(() => { const db = window.AnesEMR.state.db, V = window.AnesEMR.v6; return { n: db.alerts.length, types: db.alerts.map(a => a.pid + ':' + a.type).join(), of8: V.alertsOf('P8').length, keys: Object.keys(V.AL_TYPES).join(), recs: Object.values(V.AL_TYPES).filter(x => x.rec.th && x.rec.en).length }; });
  ck('registry starts with five examples: difficult airway, MH family history, anaphylaxis, succinylcholine apnea, awareness', seed.n === 5 && seed.types === 'P8:da,P58:mh,P56:anaph,P21:sux,P36:aware' && seed.of8 === 1 && seed.recs === 5, seed);

  /* the alert reaches every screen that shows the patient */
  await pg.evaluate(() => window.AnesEMR.go('case', { id: 'C23', tab: 'preop' })); await pg.waitForTimeout(120);
  const pop = await ev(() => ({ open: !document.querySelector('#modal').hidden, title: (document.querySelector('#m-title') || {}).textContent, txt: document.querySelector('#modal .m-body').textContent.replace(/\s+/g, ' ') }));
  ck('opening the MH patient\'s case shows the alert with what happened and what to do', pop.open && /Anesthesia alert: MH risk/.test(pop.title) && /RYR1/.test(pop.txt) && /no volatile agent and no succinylcholine/.test(pop.txt) && /at least 10 vials/.test(pop.txt), pop);
  await pg.keyboard.press('Escape');
  const ban = await ev(() => ({ flag: [...document.querySelectorAll('.pbanner .al-flag')].map(f => f.textContent.trim()), btn: (document.querySelector('.pbanner [data-act="alOpen"]') || {}).textContent, icon: !!document.querySelector('.pbanner .al-flag svg.ic') }));
  ck('the patient header keeps a red line (icon + words) and a button to the alert card', ban.flag.length === 1 && /MH risk/.test(ban.flag[0]) && /Anesthesia alert\s*1/.test(ban.btn) && ban.icon, ban);
  await pg.evaluate(() => window.AnesEMR.go('case', { id: 'C23', tab: 'intra' })); await pg.waitForTimeout(120);
  ck('the pop-up is shown once per patient per session, not on every page', await ev(() => document.querySelector('#modal').hidden));
  await pg.evaluate(() => window.AnesEMR.go('chronicItem', { id: 'K3' })); await pg.waitForTimeout(120);
  ck('it also appears in another system (chronic pain clinic: succinylcholine alert)', await ev(() => !document.querySelector('#modal').hidden && /No succinylcholine/.test(document.querySelector('#m-title').textContent) && /mivacurium/.test(document.querySelector('#modal .m-body').textContent)));
  await pg.keyboard.press('Escape');
  await pg.evaluate(() => window.AnesEMR.go('case', { id: 'C8', tab: 'preop' })); await pg.waitForTimeout(200);
  ck('difficult airway keeps its own (older) pop-up and header line, shown once', await ev(() => !document.querySelector('#modal').hidden && /difficult airway history/i.test(document.querySelector('#m-title').textContent) && document.querySelectorAll('.pbanner .flag.danger').length >= 1 && document.querySelectorAll('.pbanner .al-flag').length === 0));
  await pg.keyboard.press('Escape');
  await t.go('dash', {});
  const dots = await ev(() => [...document.querySelectorAll('.orcase')].map(b => b.querySelector('.oc-or').textContent + ':' + [...b.querySelectorAll('.dot-da')].map(d => d.textContent).join('+')).filter(x => !/:$/.test(x)));
  ck('operating board marks: DA, MH and ANA on the right cases', dots.some(x => /ENDO\/1:DA/.test(x)) && dots.some(x => /501\/3:MH/.test(x)) && dots.some(x => /505\/4:ANA/.test(x)), dots);

  /* card and letter */
  await t.go('alerts', {});
  const reg = await ev(() => ({ sys: window.AnesEMR.state.sys, rows: document.querySelectorAll('.al-tbl tbody tr').length, filt: [...document.querySelectorAll('.filters .seg-b em')].map(e => e.textContent).join() }));
  ck('registry page in the patient-database system: five rows, counts per kind', reg.sys === 'data' && reg.rows === 5 && reg.filt === '5,1,1,1,1,1,0', reg);
  await pg.click('.al-tbl [data-act="alOpen"][data-pid="P56"]'); await pg.waitForTimeout(120);
  const card = await ev(() => { const m = document.querySelector('#modal'); return { cards: m.querySelectorAll('.al-card').length, th: m.querySelector('.al-card.front').textContent.replace(/\s+/g, ' '), en: m.querySelector('.al-card.back').textContent.replace(/\s+/g, ' '), langs: [...m.querySelectorAll('.al-card')].map(c => c.lang).join(), letter: m.querySelector('.al-letter').textContent.replace(/\s+/g, ' '), top: m.querySelector('.m-box').scrollTop, lang: window.AnesEMR.state.lang }; });
  ck('wallet card: Thai front, English back, with the name, HN, what to avoid and what is safe', card.cards === 2 && card.langs === 'th,en' && /บัตรเตือนทางวิสัญญี/.test(card.th) && /ห้ามใช้: Rocuronium, vecuronium/.test(card.th) && /ANESTHESIA ALERT/.test(card.en) && /Avoid: Rocuronium, vecuronium · safe: Cisatracurium/.test(card.en) && /Mr\. Weera Thongma/.test(card.en) && card.lang === 'en', card);
  ck('letter: what happened, evidence, advice, who gets copies; the dialog opens at the top', /Tryptase 38/.test(card.letter) && /Do not use rocuronium or vecuronium/.test(card.letter) && /Copies: patient · surgeon · family doctor/.test(card.letter) && /fictitious/.test(card.letter) && card.top === 0, card.letter.slice(0, 200));
  let printed = false; await pg.exposeFunction('__printed', () => { printed = true; }); await pg.evaluate(() => { window.print = () => window.__printed(document.documentElement.classList.contains('pr-modal')); });
  await pg.click('#modal .m-act .btn:has-text("Print card and letter")'); await pg.waitForTimeout(100);
  ck('"Print" prints the dialog only and leaves it open', printed && await ev(() => !document.querySelector('#modal').hidden));
  await pg.keyboard.press('Escape');

  /* registering a new alert */
  await t.go('resultsPt', { pid: 'P13' });
  ck('a patient without an alert offers "Register an alert" in the header', await ev(() => !!document.querySelector('.pbanner [data-act="alNew"]')));
  await pg.click('.pbanner [data-act="alNew"]'); await pg.waitForTimeout(60);
  await pg.click('#modal .m-act .btn.pri'); await pg.waitForTimeout(40);
  ck('an empty form is refused', await ev(() => !document.querySelector('#modal').hidden && !!document.querySelector('#alf-what')));
  await pg.fill('#alf-what', 'Could not ventilate by mask after induction; two-person technique needed'); await pg.fill('#alf-cl', '4'); await pg.fill('#alf-worked', 'Awake fibreoptic intubation');
  await pg.click('#modal [data-act="alType"][data-k="anaph"]'); await pg.waitForTimeout(40);
  ck('switching the kind keeps what was typed and loads that kind\'s fields and standard advice', await ev(() => /two-person/.test(document.querySelector('#alf-what').value) && !!document.querySelector('#alf-agents') && /allergy clinic/.test(document.querySelector('#alf-rec').value)));
  await pg.click('#modal [data-act="alType"][data-k="da"]'); await pg.waitForTimeout(40);
  await pg.fill('#alf-cl', '4'); await pg.fill('#alf-worked', 'Awake fibreoptic intubation');
  await pg.click('#modal .m-act .btn.pri'); await pg.waitForTimeout(150);
  const made = await ev(() => { const db = window.AnesEMR.state.db, a = db.alerts[db.alerts.length - 1]; return { a: a.pid + ':' + a.type + ':' + a.status, flag: db.P.P13.flags && db.P.P13.flags.da, told: a.told, card: !document.querySelector('#modal').hidden && /Awake fibreoptic intubation/.test(document.querySelector('#modal .al-card.back').textContent), log: db.log[0].type, btnTold: !!document.querySelector('#modal .m-act .btn:nth-child(2)') }; });
  ck('registered: in the registry, the older airway flag is set, the card opens ready to print, and the log has it', made.a === 'P13:da:active' && made.flag === true && made.told === false && made.card && made.log === 'alert', made);
  await pg.click('#modal .m-act .btn:has-text("Mark as told and card given")'); await pg.waitForTimeout(120);
  ck('"told and card given" is recorded', await ev(() => { const db = window.AnesEMR.state.db, a = db.alerts[db.alerts.length - 1]; return a.told && a.card; }));
  await pg.keyboard.press('Escape');
  await t.go('alerts', {});
  await pg.click('.al-tbl [data-act="alRetire"] >> nth=0'); await pg.waitForTimeout(60);
  await pg.click('#modal .m-act .btn.pri'); await pg.waitForTimeout(40);
  ck('retiring needs a reason', await ev(() => !document.querySelector('#modal').hidden));
  await pg.fill('#alr-why', 'Entered for the wrong patient'); await pg.click('#modal .m-act .btn.pri'); await pg.waitForTimeout(120);
  const ret = await ev(() => { const db = window.AnesEMR.state.db, a = db.alerts[db.alerts.length - 1]; return { st: a.status, why: a.retired && a.retired.why, flag: db.P.P13.flags.da, row: document.querySelectorAll('.al-tbl tr.al-ret').length, of: window.AnesEMR.v6.alertsOf('P13').length }; });
  ck('a retired alert stays in the registry with its reason, stops warning, and clears the older airway flag', ret.st === 'retired' && /wrong patient/.test(ret.why) && ret.flag === false && ret.row === 1 && ret.of === 0, ret);

  /* a difficult airway recorded in a case enters the registry by itself, and complications prompt registration */
  const auto = await ev(() => { const A = window.AnesEMR, db = A.state.db, c = db.cases.find(x => x.id === 'C1'); db.P.P1.flags = { da: true }; c.intra.da = 'yes'; c.intra.cl = '3a'; c.intra.attempts = '2'; const l = A.v6.alertsOf('P1'); return { n: l.length, auto: l[0] && l[0].auto, cl: l[0] && l[0].d.cl, again: A.v6.alertsOf('P1').length }; });
  ck('a difficult airway flagged in the intra-operative record gets a registry entry marked "details needed" (once)', auto.n === 1 && auto.auto === true && auto.cl === '3a' && auto.again === 1, auto);
  await ev(() => { const c = window.AnesEMR.state.db.cases.find(x => x.id === 'C20'); c.intra.comp = 'yes'; c.intra.comps = [{ name: 'Anaphylaxis / allergic reaction', time: '10:00', sev: 'F' }]; });
  await t.go('case', { id: 'C20', tab: 'summary' });
  ck('a recorded anaphylaxis offers "Register alert" in the patient header', await ev(() => { const b = document.querySelector('.pbanner [data-act="alNew"][data-k="anaph"]'); return !!b && /Perioperative anaphylaxis/.test(b.textContent); }));
  await t.browser.close();
  const s = await open({ lang: 'th', user: 'sna01' });
  await s.page.evaluate(() => window.AnesEMR.go('case', { id: 'C21', tab: 'preop' })); await s.page.waitForTimeout(120);
  s.check('a student sees the alert (Thai) but cannot register or retire', await s.page.evaluate(() => !document.querySelector('#modal').hidden && /Anaphylaxis ระหว่างดมยา/.test(document.querySelector('#m-title').textContent)));
  await s.page.keyboard.press('Escape'); await s.go('alerts', {});
  s.check('…registry is read-only for the student', await s.page.evaluate(() => !document.querySelector('[data-act="alNew"]') && !document.querySelector('[data-act="alRetire"]') && document.querySelectorAll('.al-tbl [data-act="alOpen"]').length === 5));
  s.check('no page errors (student)', s.errors.length === 0, s.errors.slice(0, 3)); await s.browser.close();
  const g = await open({ lang: 'th', user: 'surg01' });
  await g.page.evaluate(() => { const c = window.AnesEMR.state.db.consults.find(x => x.pid === 'P10') || window.AnesEMR.state.db.consults[0]; window.AnesEMR.go('consult', { id: c.id }); }); await g.page.waitForTimeout(80);
  g.check('no page errors (surgeon opening a consultation with the new header buttons)', g.errors.length === 0, g.errors.slice(0, 3)); await g.browser.close();
  await t.done();
})();
