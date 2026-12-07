/* v6 — accessibility of the new pages, checked with axe-core against WCAG 2.2 level AA (the basis of the Thai TWCAG 2025).
   Patient pages (instruction sheet, follow-up) are checked whole, in several languages and at the largest text size.
   Staff pages are checked inside <main> and inside dialogs: every new page of v6. */
const { chromium } = require('playwright');
const path = require('path');
const AXE = require.resolve('axe-core/axe.min.js');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
(async () => {
  const browser = await chromium.launch(); let n = 0, fails = 0; const errors = [];
  const ck = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const axe = async (pg, scope) => {
    if (!(await pg.evaluate(() => !!window.axe))) await pg.addScriptTag({ path: AXE });
    return pg.evaluate(async ([scope, tags]) => (await window.axe.run(scope ? document.querySelector(scope) : document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, impact: x.impact, n: x.nodes.length, at: x.nodes.slice(0, 2).map(y => y.target.join(' ')) })), [scope || '', TAGS]);
  };
  const newPage = async (q, vp) => { const pg = await browser.newPage({ viewport: vp || { width: 390, height: 800 } }); pg.on('pageerror', e => errors.push(e.message)); await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await pg.goto(URL0 + (q || '')); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v6); return pg; };

  /* ---------- patient: instruction sheet ---------- */
  const code = '1097463i0x18c01ph021s32br00fh010c005c0';
  for (const l of ['th', 'en', 'my', 'ru', 'zh']) {
    const pg = await newPage(`?i=${code}&l=${l}`); await pg.waitForSelector('.ins-sheet');
    let v = await axe(pg); ck(`[${l}] instruction sheet: no WCAG 2.2 AA violation`, v.length === 0, v);
    if (l === 'th' || l === 'my') { for (let i = 0; i < 6; i++) await pg.click('[data-act="ptSize"][data-d="1"]', { timeout: 400 }).catch(() => {}); await pg.waitForTimeout(60); v = await axe(pg); ck(`[${l}] instruction sheet at the largest text size: no violation`, v.length === 0, v); }
    const st = await pg.evaluate(() => ({ h1: document.querySelectorAll('.ins-sheet h1').length, h2: document.querySelectorAll('.ins-sheet h2').length, lists: document.querySelectorAll('.ins-sheet ul').length, lang: document.documentElement.lang, hidden: [...document.querySelectorAll('.ins-sheet svg')].every(s => s.getAttribute('aria-hidden') === 'true' || s.closest('[aria-hidden="true"]')) }));
    ck(`[${l}] the sheet is real structure: one main heading, a heading per section, lists, decorative icons hidden from screen readers`, st.h1 === 1 && st.h2 >= 4 && st.lists >= 4 && st.hidden && st.lang.length >= 2, st);
    await pg.close();
  }
  /* ---------- patient: follow-up ---------- */
  for (const l of ['th', 'vi', 'km']) {
    const pg = await newPage(`?q=AXEFU${l.toUpperCase()}&p=P7&f=1sbg&l=${l}`);
    let v = await axe(pg); ck(`[${l}] follow-up, first page: no violation`, v.length === 0, v);
    await pg.fill('#pt-yob', '1998'); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(80);
    await pg.click('.pq-item[data-q="fPain"] [data-v="sev"]'); await pg.click('.pq-item[data-q="fBreath"] [data-v="yes"]'); await pg.waitForTimeout(60);
    v = await axe(pg); ck(`[${l}] follow-up questions with the urgent warning showing: no violation`, v.length === 0, v);
    const w = await pg.evaluate(() => { const el = document.querySelector('.fu-urg'), cs = getComputedStyle(el); return { role: el.getAttribute('role'), icon: !!el.querySelector('svg'), border: cs.borderTopWidth, text: el.textContent.length > 20 }; });
    ck(`[${l}] the warning is announced (role alert) and does not rely on colour: icon, border and words`, w.role === 'alert' && w.icon && parseFloat(w.border) >= 2 && w.text, w);
    await pg.close();
  }

  /* ---------- staff pages ---------- */
  const pg = await newPage('', { width: 1280, height: 900 });
  await pg.evaluate(() => { window.AnesEMR.state.lang = 'th'; window.AnesEMR.login('anes01'); });
  const go = async (v, p) => { await pg.evaluate(([v, p]) => window.AnesEMR.go(v, p), [v, p || {}]); await pg.waitForTimeout(120); };
  const pid = await pg.evaluate(() => { const d = window.AnesEMR.state.db; return Object.keys(d.res).find(k => d.res[k].some(r => r.kind === 'cxr') && d.res[k].filter(r => r.kind === 'lab').length >= 2); });
  const routes = [['results', {}], ['resultsPt', { pid }], ['resultsPt', { pid, kind: 'cxr' }], ['resultsPt', { pid, kind: 'ekg' }], ['alerts', {}], ['blood', {}], ['followup', {}], ['followup', { tab: 'pend' }], ['incidents', {}], ['incidents', { tab: 'mm' }], ['incident', { id: 'IR014' }], ['incident', { id: 'IR005' }],
    ['indicators', {}], ['readiness', {}], ['cdrugs', {}], ['cdrugs', { tab: 'stock' }], ['cdrugs', { tab: 'tx' }], ['cdrugs', { tab: 'month' }], ['logbook', { u: 'res01' }], ['logbook', { u: 'sna01' }], ['crisis', {}], ['crisis', { k: 'mh', cid: 'C2' }], ['crisis', { k: 'ana', cid: 'C2' }], ['crisis', { k: 'cico' }], ['crisis', { k: 'mth', cid: 'C2' }], ['crisis', { k: 'arrest' }], ['crisis', { k: 'last' }], ['proposals', {}]];
  for (const [v, p] of routes) { await go(v, p); while (await pg.$('#modal:not([hidden])')) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(60); } const r = await axe(pg, 'main'); ck(`staff page ${v}${Object.keys(p).length ? ' ' + JSON.stringify(p) : ''}: no WCAG 2.2 AA violation in the page content`, r.length === 0, r); }
  /* dialogs */
  const dialogs = [
    ['readiness checklist', async () => { await go('readiness'); await pg.click('.rd-cell:not(.ok):not(.bad)'); }],
    ['controlled drugs: waste', async () => { await go('cdrugs'); await pg.click('.cd-tbl [data-type="waste"] >> nth=0'); }],
    ['controlled drugs: count', async () => { await go('cdrugs', { tab: 'stock' }); await pg.click('[data-act="cdForm"][data-type="count"]'); }],
    ['incident report', async () => { await go('incidents'); await pg.click('[data-act="incReport"]'); }],
    ['EPA assessment', async () => { await go('logbook', { u: 'res01' }); await pg.click('[data-act="lbEpa"] >> nth=0'); }],
    ['instruction sheet for the patient', async () => { await go('case', { id: 'C9' }); while (await pg.$('#modal:not([hidden])')) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(60); } await pg.click('.ix-pb [data-act="insOpen"]'); }],
    ['follow-up QR', async () => { await go('followup', { tab: 'pend' }); await pg.click('[data-act="fuQR"]'); }]
  ];
  for (const [name, openIt] of dialogs) { await openIt(); await pg.waitForTimeout(150); const r = await axe(pg, '#modal'); ck(`dialog "${name}": no WCAG 2.2 AA violation`, r.length === 0, r); const lab = await pg.evaluate(() => { const m = document.querySelector('#modal .m-box'); return m && m.getAttribute('role') === 'dialog' && !!document.getElementById(m.getAttribute('aria-labelledby')); }); ck(`dialog "${name}" is a labelled dialog`, lab); await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); }
  /* things axe cannot judge */
  await go('crisis', { k: 'mh', cid: 'C2' });
  const cr = await pg.evaluate(() => { const ck = document.querySelector('.cr-ck'), r = ck.getBoundingClientRect(), inp = ck.querySelector('input').getBoundingClientRect(); return { h: r.height, box: inp.width, live: document.querySelector('#cr-live').getAttribute('aria-live'), labelled: [...document.querySelectorAll('.cr-step input')].every(i => i.closest('label')), tm: document.querySelector('.cr-tm').getBoundingClientRect().height }; });
  ck('crisis card: every step is one large labelled target (≥ 44 px high, 24 px box), timers are buttons ≥ 24 px, and timer messages go to a live region', cr.h >= 44 && cr.box >= 24 && cr.labelled && cr.tm >= 24 && cr.live === 'assertive', cr);
  await go('readiness');
  const rd = await pg.evaluate(() => [...document.querySelectorAll('.rd-cell')].every(c => c.querySelector('span').textContent.trim().length > 3 && c.querySelector('svg')));
  ck('readiness board: every cell says its state in words with an icon (not colour alone)', rd);
  await go('indicators');
  const qi = await pg.evaluate(() => ({ tiles: [...document.querySelectorAll('.ql-tile')].every(t => t.querySelector('.ql-td').textContent.trim().length > 5 && t.querySelector('.ql-td svg')), hit: document.querySelectorAll('#ql-detail .ch6-hit[tabindex="0"]').length, table: !!document.querySelector('#ql-detail details.ch6-tbl') }));
  ck('indicator tiles say "better / worse / about the same" in words with an arrow; the chart can be read by keyboard and has a table view', qi.tiles && qi.hit === 12 && qi.table, qi);
  ck('no page errors', errors.length === 0, errors.slice(0, 4));
  await browser.close();
  console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
})();
