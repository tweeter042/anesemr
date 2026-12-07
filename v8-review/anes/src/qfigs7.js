/* ===== v7 — Graphs for quality, safety and training =====
   1. incidents by kind and severity (a table of counts with bars, the whole registry)
   2. readiness checks over four weeks (share of the day's checks done; faults found per week)
   3. controlled drugs used per month (ampoules or vials issued and not returned), six months
   4. EPA progress of a resident (every assessment on the 1–5 scale, the latest filled in)
   All data are fictitious. The counts are worked out from the same records the tables on each page show. */
/* (o.end: on a narrow screen the table opens scrolled to its LAST column — the latest month — and the row names stay in view)
/* a table of counts with a bar in every cell. rows = [{ l, sub, cells: [n…] }], cols = [labels]; o = { label, total, rowHead, unit, max: 'row' | 'all' } */
function qf7Matrix(rows, cols, o = {}) {
  const all = Math.max(1, ...rows.flatMap(r => r.cells)), tot = r => r.cells.reduce((a, b) => a + b, 0);
  const cell = (n, max) => `<td class="qf7-c${n ? '' : ' z'}"><span class="qf7-b" aria-hidden="true"><i style="width:${n ? Math.max(6, n / max * 100).toFixed(1) : 0}%"></i></span><b>${n ? ch6Num(n) : '<span class="muted">·</span>'}</b></td>`;
  return `<div class="tblwrap"${o.end ? ' data-scroll-end' : ''}><table class="tbl compact qf7-m${o.end ? ' stick' : ''}"><caption class="vh">${esc(o.label || '')}</caption><thead><tr><th scope="col">${esc(o.rowHead || '')}</th>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}${o.total ? `<th scope="col">${T('รวม', 'Total')}</th>` : ''}</tr></thead>
    <tbody>${rows.map(r => { const max = o.max === 'row' ? Math.max(1, ...r.cells) : all; return `<tr><th scope="row">${esc(r.l)}${r.sub ? `<br><span class="muted small">${esc(r.sub)}</span>` : ''}</th>${r.cells.map(n => cell(n, max)).join('')}${o.total ? `<td class="qf7-t"><b>${ch6Num(tot(r))}</b></td>` : ''}</tr>`; }).join('')}</tbody>
    ${o.total && rows.length > 1 ? `<tfoot><tr><th scope="row">${T('รวม', 'Total')}</th>${cols.map((_, i) => `<td class="qf7-t"><b>${ch6Num(rows.reduce((a, r) => a + r.cells[i], 0))}</b></td>`).join('')}<td class="qf7-t"><b>${ch6Num(rows.reduce((a, r) => a + tot(r), 0))}</b></td></tr></tfoot>` : ''}</table></div>`;
}
/* 1. incidents: kind × severity band. The three bands are the ones the registry's own level pills use (A–D, E–F, G–I). */
const QF7_SEV = [{ l: 'A–D', from: 0, to: 3 }, { l: 'E–F', from: 4, to: 5 }, { l: 'G–I', from: 6, to: 8 }];
function qf7IncData(list) {
  const by = {}; (list || []).forEach(x => { const g = tx(incGroupOf(x.ev)), r = x.sev ? sevRank(x.sev) : -1, b = QF7_SEV.findIndex(s => r >= s.from && r <= s.to);   /* no level yet → not in any band */ (by[g] = by[g] || [0, 0, 0, 0])[b < 0 ? 3 : b]++; });
  const rows = Object.entries(by).map(([l, c]) => ({ l, cells: c.slice(0, 3), none: c[3] })).sort((a, b) => b.cells.reduce((x, y) => x + y, 0) - a.cells.reduce((x, y) => x + y, 0) || a.l.localeCompare(b.l));
  return { rows, n: (list || []).length, ungraded: rows.reduce((a, r) => a + r.none, 0) };
}
function qf7IncHTML(list) {
  const d = qf7IncData(list); if (d.n < 2) return '';
  const sev = k => { const s = LISTS.severity.find(x => x.v === k); return s ? tx(s).replace(/^\w\s*[—–-]\s*/, '') : ''; };
  return fgFold(T('อุบัติการณ์แยกตามชนิดและระดับความรุนแรง', 'Incidents by kind and severity'), qf7Matrix(d.rows, QF7_SEV.map(s => s.l), { label: T('จำนวนอุบัติการณ์แยกตามชนิดและระดับความรุนแรง', 'Number of incidents by kind and severity'), rowHead: T('ชนิดของเหตุการณ์', 'Kind of event'), total: true })
    + `<p class="fgg-note">${T(`ทั้งทะเบียน ${d.n} เรื่อง`, `The whole registry, ${d.n} reports`)}${d.ungraded ? T(` (ยังไม่ได้ให้ระดับ ${d.ungraded} เรื่อง ไม่อยู่ในตาราง)`, ` (${d.ungraded} not graded yet, not in the table)`) : ''} · A–D: ${T('ไม่ถึงตัวผู้ป่วยหรือไม่เกิดอันตราย', 'did not reach the patient, or no harm')} · E–F: ${T('อันตรายชั่วคราว', 'temporary harm')} · G–I: ${T('อันตรายถาวร ต้องช่วยชีวิต หรือเสียชีวิต', 'permanent harm, life-saving intervention, or death')}</p>`,
    { id: 'qf7inc', open: (S.fold7 || {}).qf7inc !== false, ic: 'chartb', kind: 'chart', note: T('แถบในแต่ละช่องยาวตามจำนวน เทียบกับช่องที่มากที่สุดในตาราง — ข้อมูลสมมติ', 'the bar in each cell grows with the count, against the largest cell in the table — fictitious data'), cls: 'qf7-fig' });
}
/* 2. readiness: four weeks */
function qf7RdHTML(hist) {
  const h = (hist || []).filter(x => x && x.total).slice(-28); if (h.length < 8) return '';
  const pct = h.map(x => Math.round(x.done / x.total * 1000) / 10), xs = h.map(x => x.date === TODAY ? T('วันนี้', 'Today') : rsShort(x.date)), xt = h.map(x => pain7Ms(x.date + ' 12:00'));
  const weeks = []; for (let i = h.length; i > 0; i -= 7) { const w = h.slice(Math.max(0, i - 7), i); weeks.unshift({ l: `${rsShort(w[0].date)} – ${w[w.length - 1].date === TODAY ? T('วันนี้', 'today') : rsShort(w[w.length - 1].date)}`, v: w.reduce((a, x) => a + (x.faults || 0), 0), note: `${w.filter(x => x.done >= x.total).length}/${w.length} ${T('วันที่ตรวจครบ', 'days fully checked')}` }); }
  const full = h.filter(x => x.done >= x.total).length;
  return fgBox(T('สี่สัปดาห์ล่าสุด', 'The last four weeks'), `<div class="pre7-grid"><section class="pre7-c" data-qf7="rdline"><h4>${T('ร้อยละของรายการที่ตรวจแล้วในแต่ละวัน', 'Share of each day\'s checks that were done')}</h4>${ch6Line({ w: 430, h: 200, unit: '%', dp: 1, yMax: 100, xs, xt, xa: h.map((x, i) => i % 7 === 0 || i === h.length - 1 ? xs[i] : ''), label: T('ร้อยละของรายการตรวจความพร้อมที่ตรวจแล้วในแต่ละวัน 4 สัปดาห์', 'Share of the daily readiness checks done, four weeks'), series: [{ name: T('ตรวจแล้ว', 'Done'), vals: pct, marks: pct.map(v => v < 100 ? 'L' : '') }], refs: [{ v: 100, l: '100%' }] })}<p class="fgg-note">${T(`ตรวจครบทุกรายการ ${full} จาก ${h.length} วัน · สามเหลี่ยม = วันที่ตรวจไม่ครบ`, `Every item checked on ${full} of ${h.length} days · triangles = days with checks missing`)}${h[h.length - 1].date === TODAY ? T(' · ค่าของวันนี้คือถึงขณะนี้', ' · today\'s value is so far') : ''}</p></section>
      <section class="pre7-c" data-qf7="rdfault"><h4>${T('ข้อบกพร่องที่พบ รายสัปดาห์', 'Faults found, by week')}</h4>${ch6Bars(weeks, { label: T('จำนวนข้อบกพร่องที่พบในแต่ละสัปดาห์', 'Number of faults found each week'), max: Math.max(3, ...weeks.map(w => w.v)) })}</section></div>`, { ic: 'history', kind: 'chart', note: T('ข้อมูลสมมติ', 'fictitious data'), cls: 'qf7-fig' });
}
/* 3. controlled drugs: units issued and not returned, per month */
function qf7CdData() {
  const past = (S.db.cd.month7 || []).slice(-5), ym = TODAY.slice(0, 7);
  const now = Object.fromEntries(CD_ITEMS.map(it => { const tm = cdTx(it.k).filter(t => t.date.slice(0, 7) === ym), s = ty => tm.filter(t => t.type === ty).reduce((n, t) => n + (t.qty || 0), 0); return [it.k, Math.max(0, s('issue') - s('ret'))]; }));
  return { months: [...past.map(m => m.ym), ym], rows: CD_ITEMS.map(it => ({ it, cells: [...past.map(m => m.n[it.k] || 0), now[it.k]] })) };
}
function qf7CdHTML() {
  const d = qf7CdData(); if (d.months.length < 2) return '';
  const mon = ym => { const [y, m] = ym.split('-').map(Number); return S.lang === 'th' ? `${TH_MONTH[m - 1]} ${String(y + 543).slice(2)}` : `${EN_MONTH[m - 1]} ${String(y).slice(2)}`; };
  return fgBox(T('ปริมาณที่ใช้ต่อเดือน (เบิกแล้วไม่ได้คืน)', 'Used per month (issued and not returned)'), qf7Matrix(d.rows.map(r => ({ l: r.it.g, sub: tx(r.it.form), cells: r.cells })), d.months.map((m, i) => i === d.months.length - 1 ? `${mon(m)} (${T('ถึงวันนี้', 'so far')})` : mon(m)), { label: T('จำนวนแอมพูลหรือขวดที่ใช้ในแต่ละเดือน แยกตามยา', 'Ampoules or vials used each month, by drug'), rowHead: T('ยา (หน่วยนับ: แอมพูล/ขวด)', 'Drug (counted in ampoules or vials)'), max: 'row', end: true }),
    { ic: 'chartb', kind: 'chart', note: T('แถบในแต่ละแถวเทียบกับเดือนที่ใช้มากที่สุดของยานั้น · เดือนนี้นับจากรายการเคลื่อนไหวในระบบ เดือนก่อนหน้าเป็นข้อมูลสมมติ', 'bars compare within a row, against that drug\'s busiest month · this month is counted from the transactions in the app; earlier months are fictitious'), cls: 'qf7-fig' });
}
/* 4. EPA progress: one row per activity, the 1–5 scale across; earlier assessments are open circles, the latest is filled and numbered */
function qf7EpaSVG(u) {
  const lb = S.db.lb[u]; if (!lb || !lb.epa) return '';
  const W = 360, rh = 24, top = 26, x0 = 86, x1 = 336, X = lv => x0 + (x1 - x0) * (lv - 1) / 4, rows = LB_EPA.map((_, i) => ({ n: i + 1, a: (lb.epa[i + 1] || []).slice().reverse() }));   /* oldest first */
  const H = top + rows.length * rh + 8, alt = rows.map(r => r.a.length ? `EPA ${r.n}: ${T('ระดับ', 'level')} ${r.a[r.a.length - 1].lv}${r.a.length > 1 ? ` (${T('เดิม', 'earlier')} ${r.a.slice(0, -1).map(x => x.lv).join(' → ')})` : ''}` : `EPA ${r.n}: ${T('ยังไม่ได้ประเมิน', 'not assessed')}`).join('; ');
  const body = rows.map((r, i) => { const y = top + i * rh + rh / 2, last = r.a[r.a.length - 1];
    return `<text x="6" y="${y + 4}" class="qf7-el">EPA ${r.n}</text><path d="M${x0} ${y} H${x1}" class="qf7-rail"/>${[1, 2, 3, 4, 5].map(l => `<path d="M${X(l)} ${y - 3} v6" class="qf7-tick"/>`).join('')}
      ${r.a.length > 1 ? `<path d="M${X(Math.min(...r.a.map(x => x.lv)))} ${y} H${X(Math.max(...r.a.map(x => x.lv)))}" class="qf7-path"/>` : ''}${r.a.slice(0, -1).map(x => `<circle cx="${X(x.lv)}" cy="${y}" r="4.2" class="qf7-old"/>`).join('')}
      ${last ? `<circle cx="${X(last.lv)}" cy="${y}" r="8" class="qf7-now"/><text x="${X(last.lv)}" y="${y + 3.6}" text-anchor="middle" class="qf7-nl">${last.lv}</text>` : `<text x="${x0}" y="${y + 4}" class="qf7-na">—</text>`}`; }).join('');
  return `<svg class="qf7-epa" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T('ระดับ EPA ของผู้ฝึกอบรม', 'EPA levels of the trainee') + ' — ' + alt)}">${[1, 2, 3, 4, 5].map(l => `<text x="${X(l)}" y="14" text-anchor="middle" class="qf7-lv">${l}</text>`).join('')}<path d="M${X(4)} 20 V${H - 4}" class="qf7-g4"/>${body}</svg>`;
}
function qf7EpaHTML(u) {
  const svg = qf7EpaSVG(u); if (!svg) return '';
  return fgBox(T('ความก้าวหน้าของ EPA', 'EPA progress'), `<div class="qf7-epaw">${svg}<div class="rg-side"><p class="or7-key"><span><svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><circle cx="9" cy="9" r="7" class="qf7-now"/></svg>${T('ระดับล่าสุด', 'latest level')}</span><span><svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><circle cx="9" cy="9" r="4.2" class="qf7-old"/></svg>${T('การประเมินก่อนหน้า', 'earlier assessments')}</span><span><svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><path d="M9 1V17" class="qf7-g4"/></svg>${T('ระดับ 4', 'level 4')}</span></p>
    <p class="fgg-note">${T('เส้นประที่ระดับ 4: ระดับที่หน้าสรุปด้านบนใช้นับ "EPA ที่ได้ระดับ 4 ขึ้นไป" ความหมายของแต่ละระดับอยู่ใต้ตาราง', 'The dashed line at level 4 is the level the tiles above count as "EPAs at level 4 or above". What each level means is under the table.')}</p></div></div>`, { ic: 'target', kind: 'chart', note: T('ข้อมูลสมมติ', 'fictitious data'), cls: 'qf7-fig' });
}
