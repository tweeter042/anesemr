/* v5 — the QR dialog keeps waiting: every 4 s for 5 minutes, then every 20 s up to 30 minutes (v4 stopped after 5 minutes,
   so a late answer left the dialog open and the list stale). Time is fast-forwarded with Playwright's clock. */
const { chromium } = require('playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
(async () => {
  const browser = await chromium.launch(); let n = 0, fails = 0; const errors = [];
  const ck = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await pg.clock.install();
  await pg.goto(URL0); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v5);
  await pg.evaluate(() => { localStorage.removeItem('anesemr.qstore'); window.AnesEMR.state.lang = 'en'; window.AnesEMR.login('na01'); window.AnesEMR.go('preOpd', {}); });
  /* count store reads */
  await pg.evaluate(() => { const S = window.AnesEMR.v4.STORE, g = S.get.bind(S); window.__gets = 0; S.get = c => { window.__gets++; return g(c); }; });
  const answer = (pid, code, lang) => pg.evaluate(([pid, code, lang]) => window.AnesEMR.v4.STORE.put({ code, pid, ods: 1, lang, via: 'phone', ans: { who: 'self', dz: ['None'], cp: 'no', sob: 'no', syn: 'no', adl: 'yes', stairs: 'yes', uri: 'no', smoke: 'never', snore: 'no', tired: 'no', apnea: 'no', medGrp: ['None'], allergy: 'no', prevAnes: 'no', famAnes: 'no', neck: 'no', teeth: ['None'], bleed: 'no', reflux: 'no', alcohol: 'none', subs: ['None'], care24: 'yes', phone: 'yes', near: 'yes' } }), [pid, code, lang]);
  const W = await pg.evaluate(() => window.AnesEMR.v5.WATCH);
  ck('watch timing: 4 s for the first 5 minutes, then 20 s, up to 30 minutes', W.WATCH_FAST === 4000 && W.WATCH_SLOW === 20000 && W.WATCH_FAST_FOR === 300000 && W.WATCH_MAX === 1800000, W);

  /* 1. an answer that comes after 12 minutes still closes the dialog and redraws the list */
  await pg.click('[data-act="pqQR"][data-pid="P13"]');
  const code = await pg.evaluate(() => document.querySelector('#modal code.big').textContent);
  await pg.clock.runFor(60e3);
  const g1 = await pg.evaluate(() => window.__gets);
  ck('first minute: checked about every 4 seconds', g1 >= 13 && g1 <= 16, g1);
  await pg.clock.runFor(11 * 60e3);
  const g2 = await pg.evaluate(() => window.__gets);
  ck('after 12 minutes the dialog is still waiting (v4 gave up at 5), now about every 20 seconds (4 more minutes × 15 checks + 7 minutes × 3 checks ≈ 81)', await pg.evaluate(() => !!window.AnesEMR.v4.SYNC.watch && !document.querySelector('#modal').hidden) && g2 - g1 >= 76 && g2 - g1 <= 86, [g1, g2]);
  await answer('P13', code, 'vi');
  await pg.clock.runFor(21e3); await pg.waitForTimeout(50);
  const s1 = await pg.evaluate(() => ({ got: !!window.AnesEMR.state.db.pq.P13, lang: (window.AnesEMR.state.db.pq.P13 || {}).lang, closed: document.querySelector('#modal').hidden, watch: window.AnesEMR.v4.SYNC.watch, row: ([...document.querySelectorAll('.tbl.pre tbody tr')].find(tr => /Nattapon/.test(tr.innerText)) || { innerText: '' }).innerText.replace(/\s+/g, ' ') }));
  ck('a late answer (12 min) arrives within 20 s, closes the QR dialog and redraws the list', s1.got && s1.closed && s1.watch === null && /Answered/.test(s1.row), s1);
  ck('…and the list knows it came in Vietnamese', s1.lang === 'vi');

  /* 2. the watch ends after 30 minutes */
  await pg.click('[data-act="pqQR"][data-pid="P23"]');
  await pg.clock.runFor(31 * 60e3);
  const g3 = await pg.evaluate(() => window.__gets);
  await pg.clock.runFor(5 * 60e3);
  ck('after 30 minutes the dialog stops checking by itself (the page\'s slower list check takes over)', await pg.evaluate(() => window.AnesEMR.v4.SYNC.watch === null) && (await pg.evaluate(() => window.__gets)) === g3);
  await pg.keyboard.press('Escape');

  /* 3. closing the dialog stops the watch at once */
  await pg.click('[data-act="pqQR"][data-pid="P23"]'); await pg.clock.runFor(8e3);
  await pg.keyboard.press('Escape'); await pg.clock.runFor(8e3);
  const g4 = await pg.evaluate(() => window.__gets); await pg.clock.runFor(60e3);
  ck('closing the dialog stops the checking', await pg.evaluate(() => window.AnesEMR.v4.SYNC.watch === null) && (await pg.evaluate(() => window.__gets)) === g4);

  /* 4. an answer that arrives while ANOTHER dialog is open: the list is redrawn when that dialog closes */
  const code2 = 'LATE23';
  await pg.evaluate(() => window.AnesEMR.go('preOpd', {}));
  await pg.click('[data-act="pqQR"]:not([data-pid="P23"]):not([data-pid="P13"])');
  const other = await pg.evaluate(() => !document.querySelector('#modal').hidden && !document.querySelector('#modal [data-qr-pid="P23"]'));
  await answer('P23', code2, 'th');
  await pg.evaluate(() => window.AnesEMR.v4.pqSync()); await pg.waitForTimeout(50);
  const s2 = await pg.evaluate(() => ({ got: !!window.AnesEMR.state.db.pq.P23, open: !document.querySelector('#modal').hidden, pending: window.AnesEMR.state.pendingRender, row: ([...document.querySelectorAll('.tbl.pre tbody tr')].find(tr => /HN 7[0-9]{4}\/6/.test(tr.innerText) && /P23|Sunanta|Suda|Wipa/.test(tr.innerText + tr.outerHTML)) || { innerText: '' }).innerText }));
  ck('with another dialog open, the answer is taken in but that dialog is left alone', other && s2.got && s2.open && s2.pending === true, s2);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(50);
  ck('closing that dialog redraws the list with the new answer', await pg.evaluate(() => window.AnesEMR.state.pendingRender === false && document.querySelector('#modal').hidden && [...document.querySelectorAll('.tbl.pre tbody tr')].filter(tr => /Answered/.test(tr.innerText)).length >= 2));

  ck('no page errors', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
