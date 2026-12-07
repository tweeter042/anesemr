/* v7 — pain services: graphs over the APS rounds and the chronic-pain visits, and the pain body map on the v7 outline.
   The graphs draw the same values as the tables under them; their reference lines are the app's own alert rules
   (sedation ≥ 2, RR < 10; 50 and 90 MME per day). The body map stores exactly what it stored before. */
const { open } = require('./harness');
(async () => {
  const t = await open({ user: 'anes01', lang: 'en' });
  const { check, page } = t;
  const ev = (f, a) => page.evaluate(f, a);

  /* ---------- sample data ---------- */
  const sd = await ev(() => { const db = window.AnesEMR.state.db, mme = k => Math.round((k.meds || []).reduce((s, m) => { const f = { }; return s; }, 0));
    return { aps: db.aps.map(a => ({ id: a.id, n: a.rounds.length, sorted: a.rounds.every((r, i, l) => !i || l[i - 1].at < r.at), last: [a.rounds[a.rounds.length - 1].nrsR, a.rounds[a.rounds.length - 1].sed, a.rounds[a.rounds.length - 1].rr].join('/'), by: a.rounds.every(r => !!r.by) })),
      chr: db.chronic.map(k => ({ id: k.id, n: k.visits.length, mme: k.visits.map(v => v.mme), all: k.visits.every(v => typeof v.mme === 'number') })) }; });
  const A = id => sd.aps.find(a => a.id === id);
  check('sample APS patients now have a course of rounds (2–4 each, in time order, each signed); the latest round of each is the one they had before (S2: pain 2, sedation 2, RR 9)', sd.aps.every(a => a.n >= 2 && a.sorted && a.by) && A('S2').n === 4 && A('S2').last === '2/2/9' && A('S4').last === '5/0/22' && A('S1').last === '2/0/18', sd.aps);
  check('every chronic-pain visit carries the opioid dose of that day (MME per day)', sd.chr.every(k => k.all && k.n >= 2), sd.chr);

  /* ---------- acute pain service ---------- */
  await t.go('apsItem', { id: 'S2' });
  const ap = await ev(() => { const fig = document.querySelector('.pn7-fig'), sec = k => fig.querySelector(`[data-pn7="${k}"]`), hits = k => [...sec(k).querySelectorAll('.ch6-hit')].map(h => h.getAttribute('aria-label')), a = window.AnesEMR.state.db.aps.find(x => x.id === 'S2');
    const rows = [...document.querySelectorAll('.tbl.ro.compact tbody tr')].map(tr => [...tr.cells].slice(2, 5).map(td => td.textContent.trim()).join('|')).reverse();
    return { kinds: [...fig.querySelectorAll('[data-pn7]')].map(x => x.dataset.pn7).join(), nrs: hits('nrs'), sed: hits('sed'), rr: hits('rr'), rows, rounds: a.rounds.map(r => `${r.nrsR}/${r.nrsM}|${r.sed}|${r.rr}`), sedPts: sec('sed').querySelectorAll('.ch6-plot circle[r="4"]').length + sec('sed').querySelectorAll('.ch6-plot path[fill="#B42318"]').length, sedTri: sec('sed').querySelectorAll('.ch6-plot path[fill="#B42318"]').length, rrTri: sec('rr').querySelectorAll('.ch6-plot path[fill="#B42318"]').length,
      refs: [sec('nrs'), sec('sed'), sec('rr')].map(s => s.querySelectorAll('line[stroke-dasharray="2 4"]').length).join(), notes: fig.innerText, yTop: [...sec('nrs').querySelectorAll('.ch6-ax')].map(x => x.textContent).filter(x => /^\d+$/.test(x)).join(), tables: fig.querySelectorAll('details').length, foot: fig.querySelector('.fg-foot').textContent, alerts: a.rounds.map(r => (r.sed === '2' || r.sed === '3') || +r.rr < 10) }; });
  check('APS patient: three small charts (pain at rest and on movement, sedation, respiratory rate), each with a table view, in place of the old single spark line', ap.kinds === 'nrs,sed,rr' && ap.tables === 3 && /4 rounds — the same values as the table below/.test(ap.foot) && !(await ev(() => document.querySelector('.trendrow'))), [ap.kinds, ap.tables]);
  check('each point reads the value of its round — the same numbers as the table under the chart, in the same order', ap.rounds.every((r, i) => { const [nr, sed, rr] = r.split('|'), [a, b] = nr.split('/'); return new RegExp(`At rest ${a}, On movement ${b}$`).test(ap.nrs[i]) && (sed === 'S' ? /Sedation —/.test(ap.sed[i]) : new RegExp(`Sedation ${sed}`).test(ap.sed[i])) && new RegExp(`RR ${rr} /min`).test(ap.rr[i]) && ap.rows[i] === `${nr}|${sed}|${rr}`; }), [ap.rounds, ap.rows, ap.sed]);
  check('the pain scale is fixed at 0–10 (whole numbers); "S" (normal sleep) is not plotted as a number and the chart says so', ap.yTop === '0,2,4,6,8,10' && ap.sedPts === 3 && /S \(normal sleep\) is not plotted; see the table/.test(ap.notes), [ap.yTop, ap.sedPts]);
  check('the dashed lines are the app\'s own alert rule (sedation ≥ 2, RR < 10); exactly the rounds that raise the alert change shape', ap.refs === '0,1,1' && ap.sedTri === 1 && ap.rrTri === 1 && ap.alerts.join() === 'false,false,false,true' && /alert at a sedation score of 2 or more/.test(ap.notes) && /alert when RR is below 10/.test(ap.notes), [ap.refs, ap.sedTri, ap.rrTri]);
  const one = await ev(() => { const V = window.AnesEMR.v7, a = window.AnesEMR.state.db.aps.find(x => x.id === 'S1'); return V.pain7ApsHTML({ ...a, rounds: a.rounds.slice(-1) }); });
  check('with a single round there is no chart yet, only a line saying when one will appear', /at least two rounds/.test(one) && !/<svg/.test(one), one);

  /* ---------- chronic pain ---------- */
  await t.go('chronicItem', { id: 'K2', tab: 'visits' });
  const ch = await ev(() => { const V = window.AnesEMR.v7, k = window.AnesEMR.state.db.chronic.find(x => x.id === 'K2'), fig = document.querySelector('.pn7-fig'), sec = s => fig.querySelector(`[data-pn7="${s}"]`), hits = s => [...sec(s).querySelectorAll('.ch6-hit')].map(h => h.getAttribute('aria-label'));
    const tab = [...document.querySelectorAll('.tbl.ro tbody tr')].map(tr => [...tr.cells].slice(1, 3).map(td => td.textContent.trim()).join('|')).reverse();
    return { kinds: [...fig.querySelectorAll('[data-pn7]')].map(x => x.dataset.pn7).join(), nrs: hits('nrs'), mme: hits('mme'), visits: k.visits.map(v => `${v.nrs}|${v.mme}`), tab, refs: sec('mme').querySelectorAll('line[stroke-dasharray="2 4"]').length, note: sec('mme').querySelector('.fgg-note').textContent, ser: V.pain7MmeSeries(k).map(x => x.v + (x.now ? '*' : '')).join(), head: [...document.querySelectorAll('.tbl.ro thead th')].map(x => x.textContent).join('|') }; });
  check('chronic pain patient on a strong opioid: pain score and opioid dose are two charts on their own scales; the dose chart ends on today\'s total from the medication list', ch.kinds === 'nrs,mme' && ch.nrs.length === ch.visits.length && /\*$/.test(ch.ser) && /MME 90 MME/.test(ch.mme[ch.mme.length - 1]) && /Last point = today's total from the medication list/.test(ch.note), ch);
  check('the 50 and 90 MME lines are drawn with what they mean, and the visit table now shows the dose of each visit', ch.refs === 2 && /"caution" and "high risk" levels the medication tab uses \(CDC 2022\)/.test(ch.note) && ch.head === 'Date|NRS|MME/day|Note' && ch.tab.join(',') === ch.visits.join(','), [ch.refs, ch.head, ch.tab]);
  await t.go('chronicItem', { id: 'K4', tab: 'visits' });
  const ch2 = await ev(() => { const fig = document.querySelector('.pn7-fig'), k = window.AnesEMR.state.db.chronic.find(x => x.id === 'K4'); return { kinds: [...fig.querySelectorAll('[data-pn7]')].map(x => x.dataset.pn7).join(), mme: k.visits.map(v => v.mme).join(), n: fig.querySelectorAll('[data-pn7="nrs"] .ch6-hit').length }; });
  check('a patient on no opioid gets the pain chart only', ch2.kinds === 'nrs' && /^(0,?)+$/.test(ch2.mme) && ch2.n === 3, ch2);
  await t.go('chronicItem', { id: 'K5', tab: 'visits' });
  const before = await ev(() => document.querySelectorAll('.pn7-fig [data-pn7="nrs"] .ch6-hit').length);
  await page.fill('#q-visit [name="nrs"]', '4'); await page.fill('#q-visit [name="note"]', 'test visit'); await page.click('[data-act="chronicVisit"]'); await page.waitForTimeout(150);
  const after = await ev(() => { const k = window.AnesEMR.state.db.chronic.find(x => x.id === 'K5'), last = k.visits[k.visits.length - 1]; return { n: document.querySelectorAll('.pn7-fig [data-pn7="nrs"] .ch6-hit').length, last: [...document.querySelectorAll('.pn7-fig [data-pn7="nrs"] .ch6-hit')].pop().getAttribute('aria-label'), mme: last.mme, note: last.note }; });
  check('adding today\'s visit puts a new point on the chart at once and stores the day\'s opioid dose with the visit', after.n === before + 1 && /NRS 4$/.test(after.last) && typeof after.mme === 'number' && after.note === 'test visit', [before, after]);

  /* ---------- body map ---------- */
  const bm = await ev(() => { const V = window.AnesEMR.v7, K = window.AnesEMR.kb, names = K.LISTS.painRegions, all = V.FG_BODY.all.map(p => [p.k, V.BM7(p.k)]);
    return { unmapped: all.filter(x => !x[1]).map(x => x[0]), bad: all.filter(x => x[1] && !names.includes(x[1])).map(x => x.join('→')), uncovered: names.filter(n => n !== 'Whole body' && !all.some(x => x[1] === n)), sample: [V.BM7('headB'), V.BM7('head'), V.BM7('calfL'), V.BM7('buttockR'), V.BM7('backMR'), V.BM7('backLL'), V.BM7('groinR'), V.BM7('forearmBL')].join('|') }; });
  check('every part of the outline belongs to one of the app\'s pain regions and every region has a part (back of the head = Head, front = Face, calf = Leg, buttock = Hip …)', bm.unmapped.length === 0 && bm.bad.length === 0 && bm.uncovered.length === 0 && bm.sample === 'Head|Face|Leg (L)|Hip (R)|Upper back|Low back|Pelvis / perineum|Arm (L)', bm);
  await t.go('chronicItem', { id: 'K1', tab: 'assess' });
  const b0 = await ev(() => { const k = window.AnesEMR.state.db.chronic.find(x => x.id === 'K1'), w = document.querySelector('.bm7-wrap'); return { stored: k.assess.regions.join(), on: [...new Set([...w.querySelectorAll('.bm7-r.on')].map(g => g.dataset.r))].sort().join(), alt: w.querySelector('.bm7-pics').getAttribute('aria-label'), svgHidden: [...w.querySelectorAll('svg')].every(s => s.getAttribute('aria-hidden') === 'true'), chips: w.querySelectorAll('.chip').length, pressed: [...w.querySelectorAll('.chip[aria-pressed="true"]')].map(c => c.textContent).sort().join(), views: w.querySelectorAll('svg.bm7').length, old: !!document.querySelector('.bm-dot') }; });
  check('the stored regions are untouched (Low back, Leg (L), Foot (L)) and are drawn hatched on the front and the back; the list of names stays the control for keyboard and screen reader', b0.stored === 'Low back,Leg (L),Foot (L)' && b0.on === 'Foot (L),Leg (L),Low back' && b0.pressed === 'Foot (L),Leg (L),Low back' && /Pain location: Low back, Leg \(L\), Foot \(L\)/.test(b0.alt) && b0.svgHidden && b0.chips === 21 && b0.views === 2 && !b0.old, b0);
  await page.click('.bm7 .bm7-r[data-r="Hip (L)"]'); await page.waitForTimeout(80);
  const b1 = await ev(() => { const k = window.AnesEMR.state.db.chronic.find(x => x.id === 'K1'); return { stored: k.assess.regions.join(), chip: document.querySelector('.bm7-wrap .chip.on[data-r="Hip (L)"]') !== null, shapes: document.querySelectorAll('.bm7 .bm7-r.on[data-r="Hip (L)"]').length }; });
  await page.click('.bm7-wrap .chip[data-r="Low back"]'); await page.waitForTimeout(80);
  const b2 = await ev(() => { const k = window.AnesEMR.state.db.chronic.find(x => x.id === 'K1'); return { stored: k.assess.regions.join(), shapes: document.querySelectorAll('.bm7 .bm7-r.on[data-r="Low back"]').length }; });
  check('touching the hip on the picture adds "Hip (L)" (front and back are both marked, the name is ticked); un-ticking "Low back" in the list clears it on the picture — both ways do the same', b1.stored === 'Low back,Leg (L),Foot (L),Hip (L)' && b1.chip && b1.shapes === 2 && b2.stored === 'Leg (L),Foot (L),Hip (L)' && b2.shapes === 0, [b1, b2]);
  const ro = await ev(() => { const V = window.AnesEMR.v7, box = document.createElement('div'); box.innerHTML = V.bodyMap7(null, ['Whole body'], true); const r = { act: box.querySelectorAll('[data-act]').length, on: box.querySelectorAll('.bm7-r.on').length, all: box.querySelectorAll('.bm7-r').length, chip: box.querySelector('.chips').textContent }; return r; });
  check('read-only: nothing can be clicked; "Whole body" marks every region', ro.act === 0 && ro.on === ro.all && ro.all > 20 && ro.chip === 'Whole body', ro);

  /* ---------- phone ---------- */
  await page.setViewportSize({ width: 390, height: 800 });
  const wide = [];
  for (const [v, p] of [['apsItem', { id: 'S2' }], ['chronicItem', { id: 'K2', tab: 'visits' }], ['chronicItem', { id: 'K1', tab: 'assess' }]]) { await t.go(v, p); if (await ev(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.push(v + JSON.stringify(p)); }
  check('on a phone none of these pages is wider than the screen', wide.length === 0, wide);
  await t.done();
})();
