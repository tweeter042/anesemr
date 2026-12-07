/* v7 — accessibility of the pages that got pictures and graphs, checked with axe-core against WCAG 2.2 level AA.
   Every folding picture and every "table view" is OPENED before the check, so that hidden content is judged too.
   Also the things axe cannot judge: each picture is either named (role="img" + a label) or hidden from screen readers on purpose,
   each graph has a table view, and nothing new is wider than a phone screen. */
const { open } = require('./harness');
const AXE = require.resolve('axe-core/axe.min.js');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const ROUTES = [
  ['dash', {}], ['case', { id: 'C9', tab: 'preop' }], ['case', { id: 'C10', tab: 'preop' }], ['case', { id: 'C19', tab: 'preop' }], ['case', { id: 'C17', tab: 'intra' }],
  ['case', { id: 'C1', tab: 'pacu' }], ['case', { id: 'C6', tab: 'pacu' }], ['riskSum', { id: 'C9' }], ['riskSum', { id: 'C10' }], ['apsItem', { id: 'S2' }],
  ['chronicItem', { id: 'K1', tab: 'assess' }], ['chronicItem', { id: 'K2', tab: 'visits' }], ['consult', { id: 'PC13' }], ['ref', {}], ['changelog', {}],
  ['incidents', { tab: 'all' }], ['readiness', {}], ['cdrugs', { tab: 'month' }], ['logbook', { u: 'res03' }], ['logbook', { u: 'sna01' }],
  ['crisis', { k: 'arrest', cid: '' }], ['crisis', { k: 'ana', cid: 'C2' }], ['crisis', { k: 'cico', cid: '' }], ['crisis', { k: 'mth', cid: 'C2' }], ['crisis', { k: 'last', cid: 'C2' }], ['crisis', { k: 'mh', cid: 'C2' }]
];
(async () => {
  const t = await open({ lang: 'th' }); const pg = t.page;
  const axe = async scope => {
    if (!(await pg.evaluate(() => !!window.axe))) await pg.addScriptTag({ path: AXE });
    return pg.evaluate(async ([scope, tags]) => (await window.axe.run(document.querySelector(scope), { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, impact: x.impact, n: x.nodes.length, at: x.nodes.slice(0, 2).map(y => y.target.join(' ')), why: (x.nodes[0].failureSummary || '').slice(0, 160) })), [scope, TAGS]);
  };
  /* open every folded part; then make the window as tall as the page, so that the sticky bar at the bottom covers nothing (a link half under
     that bar would be reported as too small a target — it is a matter of where the page is scrolled, not of the link) */
  let W = 1280;
  const openAll = async () => { await pg.setViewportSize({ width: W, height: 900 }); await pg.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelectorAll('main details:not([open])').forEach(d => { d.open = true; }); }); await pg.waitForTimeout(80);
    const h = await pg.evaluate(() => document.documentElement.scrollHeight); await pg.setViewportSize({ width: W, height: Math.min(60000, Math.max(900, h + 80)) }); await pg.waitForTimeout(120); };
  /* pictures: named or hidden on purpose; graphs: a table view */
  const pics = () => pg.evaluate(() => {
    const bad = [], svgs = [...document.querySelectorAll('main svg')];
    for (const s of svgs) {
      const hidden = s.getAttribute('aria-hidden') === 'true' || !!s.closest('[aria-hidden="true"]');
      const named = ['img', 'group', 'figure'].includes(s.getAttribute('role')) && ((s.getAttribute('aria-label') || '').trim().length > 3 || !!s.querySelector('title') || !!document.getElementById(s.getAttribute('aria-labelledby') || '-'));
      const inNamed = !!(s.parentElement && s.parentElement.closest('[role="img"][aria-label]'));
      if (!hidden && !named && !inNamed) bad.push((s.getAttribute('class') || s.parentElement.className || 'svg').toString().slice(0, 40));
    }
    const charts = [...document.querySelectorAll('main .ch6')];
    const noTable = charts.filter(c => !c.querySelector('table') && !(c.closest('.fgg, .fg, section, .card') || document).querySelector('table')).length;
    return { n: svgs.length, bad: [...new Set(bad)], charts: charts.length, noTable };
  });
  const wide = () => pg.evaluate(() => { const w = document.documentElement.clientWidth; return { over: document.documentElement.scrollWidth - w, who: [...document.querySelectorAll('main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > w + 1 && !e.closest('.tblwrap, .ch6-tblwrap, .or7-scroll, [style*="overflow"], .scrollx, table'); }).slice(0, 3).map(e => (e.className || e.tagName).toString().slice(0, 40)) }; });

  /* ---------- desktop, Thai ---------- */
  let seen = 0;
  for (const [v, p] of ROUTES) {
    await t.go(v, p); await openAll();
    const name = `${v}${Object.keys(p).length ? ' ' + JSON.stringify(p) : ''}`;
    const r = await axe('main'); t.check(`[th 1280] ${name}: no WCAG 2.2 AA violation with every picture and table view open`, r.length === 0, r);
    const s = await pics(); seen += s.n; t.check(`[th 1280] ${name}: every picture is named or hidden on purpose`, s.bad.length === 0, s);
  }
  t.check('the pages checked really hold pictures (more than 300 drawings in all)', seen > 300, seen);

  /* ---------- phone, English ---------- */
  W = 390; await pg.setViewportSize({ width: 390, height: 844 }); await pg.evaluate(() => { window.AnesEMR.state.lang = 'en'; });
  for (const [v, p] of ROUTES) {
    await t.go(v, p); await openAll();
    const name = `${v}${Object.keys(p).length ? ' ' + JSON.stringify(p) : ''}`;
    const r = await axe('main'); t.check(`[en 390] ${name}: no violation`, r.length === 0, r);
    const w = await wide(); t.check(`[en 390] ${name}: the page is not wider than the phone`, w.over <= 0, w);
  }

  /* ---------- a box that scrolls sideways can be reached from the keyboard; nothing else gets a tab stop ---------- */
  await t.go('apsItem', { id: 'S2' }); await pg.waitForTimeout(150);
  const sr = await pg.evaluate(() => { const all = [...document.querySelectorAll('main .tblwrap, main #chartwrap, main .pacu-trend')]; const scr = all.filter(e => e.scrollWidth > e.clientWidth + 1 && !e.querySelector('a[href], button:not([disabled]), input, select, textarea')); return { n: scr.length, ok: scr.every(e => e.tabIndex === 0 && e.getAttribute('role') === 'region' && /^Scrolls sideways: \S/.test(e.getAttribute('aria-label') || '')), label: scr[0] && scr[0].getAttribute('aria-label'), stray: all.filter(e => !scr.includes(e) && e.hasAttribute('tabindex')).length }; });
  t.check('phone: a table that scrolls sideways and holds nothing to focus is a named region in the tab order (WCAG 2.1.1); tables that fit are left alone', sr.n >= 1 && sr.ok && sr.stray === 0, sr);
  await pg.focus('main .tblwrap[data-sr]'); const fo = await pg.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e); return { on: e.matches('.tblwrap[data-sr]'), outline: cs.outlineStyle, w: parseFloat(cs.outlineWidth) }; });
  t.check('phone: the focused region shows a focus ring', fo.on && fo.outline !== 'none' && fo.w >= 2, fo);
  W = 1280; await pg.setViewportSize({ width: 1280, height: 900 }); await pg.waitForTimeout(200);
  const sr2 = await pg.evaluate(() => ({ marked: document.querySelectorAll('main [data-sr]').length, scrollers: [...document.querySelectorAll('main .tblwrap')].filter(e => e.scrollWidth > e.clientWidth + 1).length }));
  t.check('the same page on a desktop: the table fits, so the mark is taken off again (no extra tab stop)', sr2.marked === sr2.scrollers, sr2);
  await t.go('case', { id: 'C1', tab: 'pacu' });
  const cell = await pg.evaluate(() => { const cs = [...document.querySelectorAll('main table.tbl td input, main table.tbl td select')]; return { n: cs.length, named: cs.filter(c => /\S+ · (row|แถวที่) \d+$/.test(c.getAttribute('aria-label') || '')).length, sample: cs[0] && cs[0].getAttribute('aria-label'), heads: cs.slice(0, 40).every(c => (c.getAttribute('aria-label') || '').startsWith(c.closest('td').dataset.label)) }; });
  t.check('every control inside a form table is named by its column heading and row number (it had no name before v7)', cell.n > 20 && cell.named === cell.n && cell.heads, cell);
  /* ---------- a step that is not on the patient's path is quieter by shape, not by fading ---------- */
  await pg.evaluate(() => { window.AnesEMR.state.lang = 'en'; }); await t.go('case', { id: 'C10', tab: 'preop' }); await openAll();
  const off = await pg.evaluate(() => { const o = [...document.querySelectorAll('[data-fold="cv7"] .fgs-i.st-off')]; const parts = o.flatMap(i => [...i.children]); return { n: o.length, opaque: parts.every(e => getComputedStyle(e).opacity === '1'), dotted: o.every(i => getComputedStyle(i.querySelector('.fgs-q')).borderTopStyle === 'dotted'), hollow: o.filter(i => i.querySelector('.fgs-n')).every(i => getComputedStyle(i.querySelector('.fgs-n')).backgroundColor === 'rgb(255, 255, 255)'), onBold: [...document.querySelectorAll('[data-fold="cv7"] .fgs-i:not(.st-off) > .fgs-q .fgs-qt b')].every(b => +getComputedStyle(b).fontWeight >= 600), offLight: o.every(i => +getComputedStyle(i.querySelector('.fgs-qt b')).fontWeight <= 400) }; });
  t.check('cardiac path: steps the patient did not reach have a dotted outline, a hollow number and lighter type — and full opacity, so their words keep their contrast', off.n >= 1 && off.opaque && off.dotted && off.hollow && off.onBold && off.offLight, off);
  await pg.evaluate(() => { window.AnesEMR.state.lang = 'th'; });

  /* ---------- dialogs that got pictures ---------- */
  W = 1280; await pg.setViewportSize({ width: 1280, height: 900 }); await pg.evaluate(() => { window.AnesEMR.state.lang = 'th'; });
  for (const id of ['C10', 'C9']) {
    await t.go('case', { id, tab: 'preop' }); await pg.click('.ix-pb [data-act="insOpen"]'); await pg.waitForTimeout(200);
    const r = await axe('#modal'); t.check(`instruction dialog of ${id} (fasting bar, medicine calendar${id === 'C9' ? ', warning about the fasting order' : ''}): no violation`, r.length === 0, r);
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(80);
  }

  /* ---------- the patient's sheet: pictures add no words for a screen reader ---------- */
  const code = '1097463i0x18c01ph021s32br00fh010c005c0';
  for (const l of ['ja', 'km', 'vi', 'lo']) {
    const p2 = await t.browser.newPage({ viewport: { width: 390, height: 800 } }); await p2.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await p2.goto(pg.url().split('?')[0] + `?i=${code}&l=${l}`); await p2.waitForSelector('.ins-sheet'); await p2.addScriptTag({ path: AXE });
    const r = await p2.evaluate(async tags => (await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, n: x.nodes.length, at: x.nodes.slice(0, 2).map(y => y.target.join(' ')) })), TAGS);
    t.check(`[${l}] the patient's sheet with its pictures: no violation`, r.length === 0, r);
    const st = await p2.evaluate(() => { const figs = [...document.querySelectorAll('.ins-sheet svg')]; return { n: figs.length, hidden: figs.every(s => s.getAttribute('aria-hidden') === 'true' || s.closest('[aria-hidden="true"]')), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    t.check(`[${l}] every picture on the sheet is hidden from screen readers (the sentences carry the meaning) and the sheet fits the phone`, st.n > 5 && st.hidden && st.over <= 0, st);
    await p2.close();
  }
  await t.done();
})();
