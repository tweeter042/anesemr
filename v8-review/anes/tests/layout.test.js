/* No page may scroll sideways on a phone (390 px) or tablet (768 px): scans every route for elements that stick out of the viewport.
   v4: also the new systems for each user level, the sign-in page, the QR dialog and the patient system. */
const { open } = require('./harness');
const scan = W => { const res = []; document.querySelectorAll('main *, .top *, .bnav *, .abar *, .login *, .ptapp *, #modal:not([hidden]) *').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > W + 1 && r.width > 0) { let par = e.parentElement, clipped = false; while (par && par !== document.body) { const cs = getComputedStyle(par); if (/(auto|scroll|hidden)/.test(cs.overflowX)) { clipped = true; break; } par = par.parentElement; } if (!clipped) res.push(e.tagName + '.' + (e.className.baseVal ?? e.className) + ' r=' + Math.round(r.right) + ' "' + (e.textContent || '').trim().slice(0, 40) + '"'); } }); return [document.documentElement.scrollWidth, res.slice(0, 3)]; };
(async () => {
  let n = 0, fails = 0;
  const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  for (const [name, w] of [['phone', 390], ['tablet', 768]]) {
    const vp = { width: w, height: 800 };
    const sweep = async (t, routes) => { const bad = {}; for (const [v, p] of routes) { await t.go(v, p); const r = await t.page.evaluate(scan, w); if (r[0] > w + 1 || r[1].length) bad[v + JSON.stringify(p)] = r; } return Object.keys(bad).slice(0, 6).map(k => k + ' → ' + JSON.stringify(bad[k])); };

    /* ---- anesthesiologist: every route ---- */
    let t = await open({ lang: 'th', viewport: vp });
    const db = await t.page.evaluate(() => { const d = window.AnesEMR.state.db; return { cases: d.cases.map(c => c.id), consults: d.consults.map(c => c.id), pac: d.pac.map(x => x.id), ward: d.ward.map(x => x.id), aps: d.aps.map(x => x.id), chronic: d.chronic.map(x => x.id) }; });
    let routes = ['systems', 'dash', 'cases', 'consults', 'pac', 'preOpd', 'preIpd', 'pqList', 'ward', 'wardNew', 'aps', 'chronic', 'rules', 'ref', 'changelog'].map(v => [v, {}]);
    ['preOpd', 'preIpd'].forEach(v => ['open', 'wait', 'done', 'all'].forEach(tab => routes.push([v, { tab }])));
    routes.push(['consultNew', {}], ['consultNew', { src: 'opd', new: '1' }], ['consultNew', { src: 'ipd', new: '1' }]);
    db.cases.forEach(id => ['preop', 'intra', 'pacu', 'postop', 'summary'].forEach(tab => routes.push(['case', { id, tab }])));
    db.consults.forEach(id => routes.push(['consult', { id }])); db.pac.forEach(id => routes.push(['pacItem', { id }]));
    db.ward.forEach(id => routes.push(['wardItem', { id }])); db.aps.forEach(id => routes.push(['apsItem', { id }]));
    db.chronic.forEach(id => ['assess', 'meds', 'visits'].forEach(tab => routes.push(['chronicItem', { id, tab }])));
    /* v6 pages */
    ['results', 'alerts', 'blood', 'followup', 'incidents', 'indicators', 'readiness', 'cdrugs', 'logbook', 'crisis', 'proposals'].forEach(v => routes.push([v, {}]));
    routes.push(['followup', { tab: 'pend' }], ['incidents', { tab: 'all' }], ['incidents', { tab: 'mm' }], ['incident', { id: 'IR014' }], ['incident', { id: 'IR005' }], ['indicators', { k: 'rev7' }], ['cdrugs', { tab: 'stock' }], ['cdrugs', { tab: 'tx' }], ['cdrugs', { tab: 'month' }], ['logbook', { u: 'res03' }], ['logbook', { u: 'sna01' }]);
    ['arrest', 'ana', 'cico', 'mth', 'last', 'mh'].forEach(k => routes.push(['crisis', { k, cid: 'C2' }]));
    ['P1', 'P8', 'P22', 'P24', 'P27', 'P28', 'P34', 'P4', 'P59'].forEach(pid => ['', 'lab', 'cxr', 'ekg'].forEach(kind => routes.push(['resultsPt', kind ? { pid, kind } : { pid }])));
    let bad = await sweep(t, routes);
    /* the top bar: one row — nothing wraps under it or is squeezed out of it */
    const bar = await t.page.evaluate(() => { const top = document.querySelector('.top').getBoundingClientRect(), out = []; document.querySelectorAll('.top > *, .top-r > *, .top .lang > *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width === 0 && r.height === 0) return; if (r.top < top.top - 1 || r.bottom > top.bottom + 1 || r.left < -1 || r.right > window.innerWidth + 1) out.push((e.className.baseVal ?? e.className) + ' ' + Math.round(r.top) + '–' + Math.round(r.bottom)); }); const l = document.querySelector('.top .lang').getBoundingClientRect(); if (l.height > 44) out.push('language switch wraps: ' + Math.round(l.height) + 'px'); return out; });
    check(`[${name} ${w}px] the top bar stays on one row`, bar.length === 0, bar);
    check(`[${name} ${w}px] no horizontal overflow on ${routes.length} routes`, bad.length === 0, bad);
    /* the QR dialog */
    await t.go('preOpd', {}); await t.page.evaluate(() => document.querySelector('[data-act="pqQR"]').click()); await t.page.waitForTimeout(150);
    let r = await t.page.evaluate(scan, w);
    check(`[${name}] the QR dialog fits`, r[0] <= w + 1 && r[1].length === 0 && await t.page.evaluate(() => { const b = document.querySelector('#modal svg.qr').getBoundingClientRect(); return b.width >= 180 && b.left >= 0 && b.right <= window.innerWidth; }), r);
    /* v6 dialogs: each must fit the screen */
    const dlg = [['readiness', {}, '.rd-cell:not(.ok):not(.bad)'], ['cdrugs', {}, '.cd-tbl [data-type="waste"]'], ['cdrugs', { tab: 'stock' }, '[data-act="cdForm"][data-type="count"]'], ['incidents', {}, '[data-act="incReport"]'], ['logbook', { u: 'res01' }, '[data-act="lbEpa"]'], ['case', { id: 'C9' }, '.ix-pb [data-act="insOpen"]'], ['followup', { tab: 'pend' }, '[data-act="fuQR"]'], ['case', { id: 'C9' }, '.ix-pb [data-act="alOpen"], .ix-pb [data-act="alNew"]'], ['resultsPt', { pid: 'P1' }, '[data-act="rsAddOpen"]']];
    const dbad = [];
    for (const [v, p, sel] of dlg) { await t.go(v, p); const ok = await t.page.evaluate(sel => { const b = document.querySelector(sel); if (b) b.click(); return !!b; }, sel); await t.page.waitForTimeout(160); const r2 = await t.page.evaluate(scan, w); if (!ok || r2[0] > w + 1 || r2[1].length) dbad.push(sel + ' → ' + JSON.stringify(ok ? r2 : 'button not found')); await t.page.keyboard.press('Escape'); await t.page.waitForTimeout(60); }
    check(`[${name}] the ${dlg.length} new dialogs of v6 fit the screen`, dbad.length === 0, dbad.slice(0, 4));
    check(`[${name}] no page errors`, t.errors.length === 0, t.errors.slice(0, 3));
    await t.browser.close();

    /* ---- the other levels: their own screens ---- */
    for (const [u, list] of [
      ['surg01', [['systems', {}], ['surgHome', {}], ['surgHome', { tab: 'wait' }], ['surgHome', { tab: 'all' }], ['consultNew', { src: 'opd', new: '1' }], ['consultNew', { src: 'ipd', new: '1' }], ['rules', {}]].concat(db.consults.map(id => ['consult', { id }]))],
      ['med01', [['systems', {}], ['medHome', {}], ['medHome', { tab: 'done' }], ['consult', { id: 'PC9' }], ['consult', { id: 'PC10' }], ['consult', { id: 'PC14' }], ['consult', { id: 'PC19' }]]],
      ['na01', [['systems', {}], ['preOpd', {}], ['preIpd', {}], ['pqList', {}]].concat(db.consults.map(id => ['consult', { id }]), db.pac.map(id => ['pacItem', { id }]))],
      ['sna01', [['systems', {}], ['preOpd', {}], ['consult', { id: 'PC7' }], ['consult', { id: 'PC13' }], ['consult', { id: 'PC11' }]]],
      ['admin01', [['systems', {}], ['adminUsers', {}], ['adminRules', {}], ['adminLog', {}], ['preOpd', {}], ['cases', {}]]],
    ]) {
      t = await open({ lang: 'th', viewport: vp, user: u });
      bad = await sweep(t, list);
      check(`[${name}] ${u}: no horizontal overflow on ${list.length} screens`, bad.length === 0 && t.errors.length === 0, bad.concat(t.errors.slice(0, 2)));
      await t.browser.close();
    }

    /* ---- outside the staff shell ---- */
    for (const lang of ['th', 'en']) {
      t = await open({ lang, viewport: vp, noLogin: true });
      await t.page.evaluate(() => window.AnesEMR.logout()); await t.page.waitForTimeout(80);
      r = await t.page.evaluate(scan, w);
      check(`[${name}] [${lang}] the sign-in page fits`, r[0] <= w + 1 && r[1].length === 0 && await t.page.evaluate(() => !!document.querySelector('.login')), r);
      await t.browser.close();
      t = await open({ lang, viewport: vp, noLogin: true, query: '?q=LAYOUT&p=P52&o=1' });
      const pbad = [];
      const look = async tag => { const x = await t.page.evaluate(scan, w); if (x[0] > w + 1 || x[1].length) pbad.push(tag + ' ' + JSON.stringify(x)); };
      await look('languages');
      await t.page.click(`.pt-langs [data-l="${lang}"]`); await t.page.waitForTimeout(80);
      await look('identity');
      await t.page.fill('#pt-yob', '2522'); await t.page.click('[data-act="ptVerify"]'); await t.page.waitForTimeout(80);
      for (let i = 0; i < 9; i++) {
        await t.page.evaluate(i => { const b = document.createElement('button'); b.dataset.act = 'ptGo'; b.dataset.i = i; b.style.display = 'none'; document.querySelector('.ptapp').appendChild(b); b.click(); }, i); await t.page.waitForTimeout(50);
        /* open every follow-up on the part so the longest version of the page is measured */
        /* v5: a tick that brings in follow-up questions redraws the part, so every label is looked up again before it is clicked */
        await t.page.evaluate(() => { for (let pass = 0; pass < 4; pass++) for (const it of [...document.querySelectorAll('.pq-item')]) { const q = it.dataset.q; if (!it.querySelector('.pq-opts.multi')) continue; for (const v of [...it.querySelectorAll('.pq-o')].map(l => l.dataset.v)) { if (v === 'None') continue; const l = document.querySelector(`.pq-item[data-q="${q}"] .pq-o[data-v="${v}"]`); if (l && !l.classList.contains('on')) l.click(); } } }); await t.page.waitForTimeout(60);
        await t.page.evaluate(() => { for (let pass = 0; pass < 4; pass++) for (const q of [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q)) { const l = document.querySelector(`.pq-item[data-q="${q}"] .pq-opts:not(.multi) .pq-o[data-v="yes"]`); if (l && !l.classList.contains('on')) l.click(); } }); await t.page.waitForTimeout(60);
        await look('part ' + (i + 1));
      }
      check(`[${name}] [${lang}] the patient system fits (languages + identity + 9 parts with every follow-up open)`, pbad.length === 0 && t.errors.length === 0, pbad.slice(0, 4).concat(t.errors.slice(0, 2)));
      await t.browser.close();
    }
  }
  /* ---- the top bar at every width: one row, nothing pushed off-screen, the search box stays usable (v4 added the system chip, the user chip and sign-out) ---- */
  {
    const { chromium } = require('playwright'), path = require('path');
    const b = await chromium.launch(), bad = []; let combos = 0;
    for (const w of [360, 390, 430, 600, 641, 700, 768, 820, 900, 901, 1024, 1100, 1101, 1180, 1240, 1241, 1280, 1366, 1440]) {
      const pg = await b.newPage({ viewport: { width: w, height: 800 } });
      await pg.goto('file://' + path.resolve(__dirname, '..', 'dist', 'Index.html')); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v4);
      for (const lang of ['th', 'en']) for (const [u, sys] of [['anes01', 'or'], ['anes01', 'preOpd'], ['anes01', 'aps'], ['anes01', 'chronic'], ['anes01', 'ward'], ['res03', 'preIpd'], ['na01', 'preOpd'], ['surg04', 'surg'], ['med02', 'med'], ['admin01', 'admin']]) {
        await pg.evaluate(([l, u, sys]) => { window.AnesEMR.state.lang = l; window.AnesEMR.login(u, sys); }, [lang, u, sys]); await pg.waitForTimeout(25); combos++;
        const r = await pg.evaluate(() => { const top = document.querySelector('.top').getBoundingClientRect(), out = []; document.querySelectorAll('.top > *, .top-r > *, .top .lang > *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width === 0 && r.height === 0) return; if (r.top < top.top - 1 || r.bottom > top.bottom + 1 || r.left < -1 || r.right > window.innerWidth + 1) out.push((e.className.baseVal ?? e.className) + ' x' + Math.round(r.left) + '–' + Math.round(r.right) + ' y' + Math.round(r.top) + '–' + Math.round(r.bottom)); }); const l = document.querySelector('.top .lang').getBoundingClientRect(); if (l.height > 44) out.push('language switch wraps'); const g = document.querySelector('.gsearch'), gw = g && getComputedStyle(g).display !== 'none' ? Math.round(g.getBoundingClientRect().width) : null; const who = [...document.querySelectorAll('.top .userchip b, .top .userchip .uc')].some(e => e.getBoundingClientRect().width > 20); return { out, gw, who, sw: document.documentElement.scrollWidth }; });
        if (r.out.length || r.sw > w + 1 || (r.gw !== null && r.gw < 110) || (w > 640 && !r.who)) bad.push(`${w}px ${lang} ${u}/${sys}: search=${r.gw} who=${r.who} ${r.out.join(' | ')}`);
      }
      await pg.close();
    }
    await b.close();
    check(`top bar: one row, search ≥ 110 px, signed-in user shown from tablet width up (${combos} width × language × user combinations)`, bad.length === 0, bad.slice(0, 6));
  }
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
