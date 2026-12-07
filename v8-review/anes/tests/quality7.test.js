/* v7 — graphs for quality, safety and training: incidents by kind and severity, readiness over four weeks,
   controlled drugs per month, EPA progress. Every count in a picture is recomputed here from the records behind it. */
const { open } = require('./harness');
(async () => {
  const t = await open({ user: 'anes01', lang: 'en' });
  const { check, page } = t;
  const ev = (f, a) => page.evaluate(f, a);
  const cells = sel => ev(sel => { const tb = document.querySelector(sel); return { head: [...tb.querySelectorAll('thead th')].map(th => th.textContent.trim()), rows: [...tb.querySelectorAll('tbody tr')].map(tr => ({ l: tr.querySelector('th').firstChild.textContent.trim(), v: [...tr.querySelectorAll('td')].map(td => +(td.querySelector('b').textContent.replace('·', '0')) || 0), bars: [...tr.querySelectorAll('td .qf7-b i')].map(i => parseFloat(i.style.width) || 0) })), foot: [...tb.querySelectorAll('tfoot td')].map(td => +td.textContent), scope: [...tb.querySelectorAll('th')].every(th => th.hasAttribute('scope')), cap: (tb.querySelector('caption') || {}).textContent }; }, sel);

  /* ---------- incidents ---------- */
  await t.go('incidents', { tab: 'all' });
  const inc = await ev(() => { const S = window.AnesEMR.state, V6 = window.AnesEMR.v6, tx = window.AnesEMR.kb.tx, by = {}; S.db.inc.forEach(x => { const g = tx(V6.incGroupOf(x.ev)), r = 'ABCDEFGHI'.indexOf(x.sev || ''), b = r < 0 ? 3 : r <= 3 ? 0 : r <= 5 ? 1 : 2; (by[g] = by[g] || [0, 0, 0, 0])[b]++; });
    const fig = document.querySelector('details[data-fold="qf7inc"]'); return { by, n: S.db.inc.length, has: !!fig, open: fig && fig.open, note: fig ? fig.querySelector('.fgg-note').textContent : '', above: fig ? !!(fig.compareDocumentPosition(document.querySelector('.ql-tbl')) & 4) : false }; });
  const im = await cells('.qf7-fig table.qf7-m');
  check('incident registry: above the list, a table of counts by kind of event and severity band (A–D, E–F, G–I) with totals; it is a real table with headed rows and columns', inc.has && inc.open && inc.above && im.head.join('|') === 'Kind of event|A–D|E–F|G–I|Total' && im.scope && /Number of incidents by kind and severity/.test(im.cap), [im.head, im.cap]);
  check('every cell is the number of reports of that kind and band in the registry; row and column totals add up; the note gives the size of the registry', im.rows.every(r => inc.by[r.l] && r.v.slice(0, 3).join() === inc.by[r.l].slice(0, 3).join() && r.v[3] === r.v[0] + r.v[1] + r.v[2]) && im.rows.length === Object.keys(inc.by).length && im.foot[3] === im.rows.reduce((a, r) => a + r.v[3], 0) && im.foot.slice(0, 3).every((v, i) => v === im.rows.reduce((a, r) => a + r.v[i], 0)) && new RegExp(`whole registry, ${inc.n} reports`).test(inc.note) && im.foot[3] + Object.values(inc.by).reduce((a, c) => a + c[3], 0) === inc.n, [im.rows, im.foot, inc.by]);
  check('kinds are listed from the most reports to the fewest; a bar grows with its count (the largest cell is full width, an empty cell has no bar)', im.rows.every((r, i, a) => !i || a[i - 1].v[3] >= r.v[3]) && (() => { const all = im.rows.flatMap(r => r.v.slice(0, 3).map((v, i) => [v, r.bars[i]])), max = Math.max(...all.map(x => x[0])); return all.every(([v, w]) => v === 0 ? w === 0 : v === max ? w === 100 : w > 0 && w < 100); })(), im.rows.map(r => r.bars));
  await t.go('incidents', { tab: 'mm' });
  check('the M&M tab keeps its own layout (no table of counts there)', await ev(() => !document.querySelector('details[data-fold="qf7inc"]')));
  const few = await ev(() => { const V = window.AnesEMR.v7; return [V.qf7IncHTML([]), V.qf7IncHTML([{ ev: 'x', sev: 'C' }]), V.qf7IncData([{ ev: 'zzz', sev: '' }, { ev: 'zzz', sev: 'H' }]).ungraded]; });
  check('with fewer than two reports nothing is drawn; a report without a level is counted as "not graded" and kept out of the table', few[0] === '' && few[1] === '' && few[2] === 1, few);

  /* ---------- readiness ---------- */
  await t.go('readiness');
  const rd = await ev(() => { const S = window.AnesEMR.state, h7 = S.db.rd.hist7, h = S.db.rd.hist, fig = document.querySelector('.qf7-fig'), day = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
    const hits = [...fig.querySelectorAll('[data-qf7="rdline"] .ch6-hit')].map(x => x.getAttribute('aria-label')), bars = [...fig.querySelectorAll('[data-qf7="rdfault"] .ch6-bar')].map(b => ({ l: b.querySelector('.ch6-bl').textContent, v: +b.querySelector('b').textContent, n: b.querySelector('.ch6-bn').textContent }));
    const all = [...h7, ...h], share = x => Math.round(x.done / x.total * 1000) / 10;
    return { n7: h7.length, contiguous: all.every((x, i) => !i || day(all[i - 1].date, x.date) === 1), hits: hits.length, first: hits[0], exp0: share(all[0]), last: hits[hits.length - 1], bars, faults: all.slice(-27).reduce((a, x) => a + (x.faults || 0), 0), full: all.slice(-27).filter(x => x.done >= x.total).length, note: fig.querySelector('[data-qf7="rdline"] .fgg-note').textContent, old: document.querySelectorAll('.card .ch6-bars').length, tri: fig.querySelectorAll('[data-qf7="rdline"] .ch6-plot path[fill="#B42318"]').length, notFull: all.slice(-27).filter(x => x.done < x.total).length }; });
  check('readiness: three more weeks of history join the week already there (28 days in a row, ending today); the seven-day bars stay', rd.n7 === 21 && rd.contiguous && rd.hits === 28 && /^Today, Done /.test(rd.last) && rd.old >= 2, rd);
  check('each point is that day\'s share of checks done; days with checks missing change shape and are counted in the note; today is marked as "so far"', new RegExp(`Done ${rd.exp0.toFixed(1)} %`).test(rd.first) && rd.tri >= rd.notFull && rd.tri <= rd.notFull + 1 && /Every item checked on \d+ of 28 days/.test(rd.note) && /today's value is so far/.test(rd.note), [rd.first, rd.exp0, rd.tri, rd.notFull, rd.note]);
  check('faults found are shown per week (four bars); their sum is the number of faults recorded over the period', rd.bars.length === 4 && rd.bars.reduce((a, b) => a + b.v, 0) === rd.faults && rd.bars.every(b => /\d\/7 days fully checked/.test(b.n)) && /today$/.test(rd.bars[3].l), [rd.bars, rd.faults]);

  /* ---------- controlled drugs ---------- */
  await t.go('cdrugs', { tab: 'month' });
  const cd = await ev(() => { const S = window.AnesEMR.state, ym = S.db.cd.tx[0].date.slice(0, 7), V6 = window.AnesEMR.v6, today = [...document.querySelectorAll('.tbl.list tbody tr')].map(tr => ({ drug: tr.querySelector('b').textContent, issued: +tr.cells[2].textContent, ret: +tr.cells[5].textContent }));
    return { months: S.db.cd.month7.map(m => m.ym), today, items: V6.CD_ITEMS.map(i => i.g), d: window.AnesEMR.v7.qf7CdData(), foot: document.querySelector('.qf7-fig .fg-foot').textContent }; });
  const cm = await cells('.qf7-fig table.qf7-m');
  check('controlled drugs: one row per drug, five earlier months and this month ("so far"), counted in ampoules or vials', cm.rows.map(r => r.l).join() === cd.items.join() && cm.head.length === 7 && /so far\)$/.test(cm.head[6]) && cd.months.length === 5 && new Set(cd.months).size === 5 && cd.d.months.length === 6 && /Drug \(counted in ampoules or vials\)/.test(cm.head[0]), [cm.head, cd.months]);
  check('this month\'s number is "issued minus returned" from the monthly table on the same page; each row\'s bars compare within the row (its busiest month is full width)', cm.rows.every(r => { const m = cd.today.find(x => x.drug === r.l); return m && r.v[5] === Math.max(0, m.issued - m.ret) && Math.max(...r.bars) === 100; }) && /this month is counted from the transactions in the app; earlier months are fictitious/.test(cd.foot), [cm.rows.map(r => r.v), cd.today]);

  /* ---------- EPA ---------- */
  await t.go('logbook', { u: 'res03' });
  const ep = await ev(() => { const S = window.AnesEMR.state, lb = S.db.lb.res03, fig = document.querySelector('.qf7-fig'), svg = fig.querySelector('svg.qf7-epa'), alt = svg.getAttribute('aria-label');
    return { alt, latest: Object.keys(lb.epa).map(i => lb.epa[i][0].lv).join(), hist: Object.values(lb.epa).map(a => a.length), dates: Object.values(lb.epa).every(a => a.every((x, i) => !i || a[i - 1].at >= x.at)), down: Object.values(lb.epa).every(a => a.every((x, i) => !i || x.lv <= a[i - 1].lv)), now: svg.querySelectorAll('circle.qf7-now').length, old: svg.querySelectorAll('circle.qf7-old').length, labels: [...svg.querySelectorAll('.qf7-nl')].map(x => x.textContent).join(), tile: [...document.querySelectorAll('.lb-tiles div')].map(d => d.textContent).find(x => /EPAs at level 4/.test(x)), above: !!(fig.compareDocumentPosition(document.querySelector('.lb-epa')) & 4), key: fig.querySelector('.or7-key').innerText.replace(/\s+/g, ' ') }; });
  check('logbook of a resident: above the EPA table, one row per EPA on the 1–5 scale — the latest level filled in and numbered, earlier assessments as open circles', ep.above && ep.now === 10 && ep.labels === ep.latest && ep.old === ep.hist.reduce((a, n) => a + n - 1, 0) && ep.old > 5 && /latest level\s+earlier assessments\s+level 4/.test(ep.key), ep);
  check('the text alternative lists every EPA with its level and the earlier ones; the sample history runs backwards in time and never above the latest level; the level-4 line matches the tile that counts "level 4 or above"', ep.latest.split(',').every((lv, i) => new RegExp(`EPA ${i + 1}: level ${lv}( \\(earlier [\\d → ]+\\))?(;|$)`).test(ep.alt)) && ep.dates && ep.down && new RegExp(`^${ep.latest.split(',').filter(x => +x >= 4).length}/10`).test(ep.tile), [ep.alt, ep.tile]);
  await page.click('[data-act="lbEpa"][data-i="7"]'); await page.waitForSelector('#modal input[name="lb-lv"]');
  const before7 = +ep.latest.split(',')[6], next = before7 >= 5 ? 4 : before7 + 1;
  await page.check(`#modal input[name="lb-lv"][value="${next}"]`); await page.click('#modal [data-mi="1"]'); await page.waitForTimeout(150);
  const ep2 = await ev(() => { const svg = document.querySelector('svg.qf7-epa'), lb = window.AnesEMR.state.db.lb.res03; return { alt: svg.getAttribute('aria-label'), n: lb.epa[7].length, lv: lb.epa[7][0].lv, labels: [...svg.querySelectorAll('.qf7-nl')].map(x => x.textContent).join('') }; });   /* no separator here: one digit per EPA */
  check('a new assessment by the supervisor moves the filled mark at once and leaves the old level behind as an open circle', ep2.lv === next && new RegExp(`EPA 7: level ${next} \\(earlier .*${before7}\\)`).test(ep2.alt) && ep2.labels[6] === String(next), [before7, next, ep2]);
  await t.go('logbook', { u: 'sna01' });
  check('a student nurse anesthetist has no EPA picture (the EPAs belong to the residency curriculum)', await ev(() => !document.querySelector('svg.qf7-epa')));

  /* ---------- phone ---------- */
  await page.setViewportSize({ width: 390, height: 800 });
  const wide = [];
  for (const [v, p] of [['incidents', { tab: 'all' }], ['readiness', {}], ['cdrugs', { tab: 'month' }], ['logbook', { u: 'res03' }]]) { await t.go(v, p); if (await ev(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.push(v); }
  check('on a phone none of the four pages is wider than the screen (wide tables scroll inside their own frame)', wide.length === 0, wide);
  await t.done();
})();
