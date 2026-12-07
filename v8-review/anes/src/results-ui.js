/* ===== v6 — Results database: pages and viewers ===== */
S.rs = { kind: 'all', crit: false, an: {}, zoom: 1, inv: false, cmp: false, addKind: 'lab' };
const canAddRes = () => !!(ROLES[S.role] && (ROLES[S.role].anes || ROLES[S.role].admin));
/* short date for chart axes and lists: day and month, with the time when it is today or two results share a day */
function rsShort(at, withTime) { const [d, t] = String(at).split(' '), [y, m, dd] = d.split('-').map(Number); const s = S.lang === 'th' ? `${dd} ${TH_MONTH[m - 1]}` : `${dd} ${EN_MONTH[m - 1]}`; return (y !== NOW.getFullYear() ? `${s} ${S.lang === 'th' ? String(y + 543).slice(2) : String(y).slice(2)}` : s) + (withTime && t ? ` ${t}` : ''); }
const rsTitle = r => r.kind === 'lab' ? T('ผล lab', 'Laboratory results') : tx(r.title);
function rsSummary(p, r) {
  if (r.kind !== 'lab') return esc(r.sum);
  const abn = labAbn(p, r), n = Object.keys(r.vals).length;
  return abn.length ? abn.slice(0, 4).map(k => `<span class="rs-abn">${esc(LABS[k] ? LABS[k].n : k)} ${esc(labFmt(k, r.vals[k]))}${labMark(labFlag(p, k, r.vals[k]))}</span>`).join(' ') + (abn.length > 4 ? ` <span class="muted">+${abn.length - 4}</span>` : '') : `<span class="muted">${T(`${n} รายการ อยู่ในช่วงอ้างอิงทั้งหมด`, `${n} tests, all within range`)}</span>`;
}
const rsCritMark = () => `<span class="pill bad rs-crit">${ico('alert')}${T('ค่าวิกฤต', 'Critical')}</span>`;
const SIM_NOTE = () => `<p class="rs-simnote">${ico('info')}<span>${T('ผลตรวจและภาพทั้งหมดเป็นข้อมูลจำลองที่ระบบวาดขึ้นเอง ไม่ใช่ของผู้ป่วยจริง ช่วงอ้างอิงและค่าวิกฤตเป็นตัวอย่าง — แต่ละห้องปฏิบัติการกำหนดเอง', 'All results and pictures are simulated and drawn by the app; none belongs to a real patient. Reference ranges and critical limits are examples — every laboratory sets its own.')}</span></p>`;

/* ---------- database home ---------- */
const RES_SHOW = [['P24', 'cxr'], ['P24', 'ekg'], ['P24', 'echo'], ['P4', 'cxr'], ['P30', 'ct'], ['P30', 'pft'], ['P1', 'us'], ['P25', 'ekg']];
V.results = () => {
  const st = S.rs, all = Object.values(S.db.P).map(p => ({ p, c: resCounts(p.id), last: resAll(p.id)[0], note: resNote(p) }));
  const have = all.filter(x => x.last), rows = have.filter(x => (st.kind === 'all' || x.c[st.kind]) && (!st.crit || x.note.length)).sort((a, b) => (b.note.length ? 1 : 0) - (a.note.length ? 1 : 0) || (a.last.at < b.last.at ? 1 : -1));
  const total = have.reduce((n, x) => n + Object.values(x.c).reduce((a, b) => a + b, 0), 0);
  const tile = ([pid, kind]) => { const r = resLatest(pid, kind), p = pt(pid); return r ? `<button class="rs-tile" data-go="resultsPt" data-pid="${pid}" data-id="${r.id}"><span class="rs-thumb">${simThumb(r.img.t, r.img.o)}</span><b>${ico(RES_KIND[kind].ic)}${esc(tx(r.title))}</b><small>${esc(r.sum)}</small><small class="muted">${esc(ptName(p))}</small></button>` : ''; };
  return `${pageHead(T('ฐานข้อมูลผลตรวจ', 'Results database'), T('ผล lab, chest X-ray, EKG และการตรวจอื่นของผู้ป่วย พร้อมภาพและแนวโน้ม', 'Laboratory results, chest X-rays, EKGs and other studies, with pictures and trends'))}
    ${SIM_NOTE()}
    <div class="counts lv">${[[have.length, T('ผู้ป่วยที่มีผลตรวจ', 'patients with results'), 'user'], [total, T('ผลตรวจทั้งหมด', 'results in all'), 'flask'], [have.filter(x => x.note.length).length, T('ผู้ป่วยที่มีค่าวิกฤตหรือผลสำคัญ', 'patients with a critical value or finding'), 'alert'], [have.reduce((n, x) => n + ['cxr', 'ekg', 'echo', 'ct', 'us', 'pft'].reduce((a, k) => a + (x.c[k] || 0), 0), 0), T('ภาพและกราฟจำลอง', 'simulated pictures'), 'xray']].map(([n, l, ic]) => `<div class="count ix-count">${ico(ic)}<b>${n}</b><span>${l}</span></div>`).join('')}</div>
    <section class="card"><h2>${ico('eye')}${T('ตัวอย่างผลตรวจ', 'Sample results')}</h2><p class="muted small">${T('แตะเพื่อเปิดดูภาพเต็มและรายงาน', 'Tap one to open the full picture and report')}</p><div class="rs-tiles">${RES_SHOW.map(tile).join('')}</div></section>
    <div class="filters rs-filters"><label class="rs-search">${ico('search')}<span class="sr">${T('ค้นหาผู้ป่วย', 'Search patients')}</span><input class="in" id="rs-q" type="search" placeholder="${T('ค้นหาชื่อหรือ HN', 'Search name or HN')}" autocomplete="off"></label>
      <div class="chips" role="group" aria-label="${T('ชนิดผลตรวจ', 'Kind of result')}">${[{ k: 'all', l: L('ทั้งหมด', 'All') }, ...RES_KINDS].map(k => `<button class="seg-b ${st.kind === k.k ? 'on' : ''}" data-act="rsKind" data-k="${k.k}" aria-pressed="${st.kind === k.k}">${k.ic ? ico(k.ic) : ''}${tx(k.l)}</button>`).join('')}
      <button class="seg-b ${st.crit ? 'on' : ''}" data-act="rsCrit" aria-pressed="${st.crit}">${ico('alert')}${T('เฉพาะที่มีค่าวิกฤต', 'Critical only')}</button></div></div>
    <div class="tblwrap"><table class="tbl list rs-tbl"><thead><tr><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('ผลล่าสุด', 'Latest result')}</th><th>${T('ผลที่มี', 'Results on file')}</th><th>${T('ข้อสังเกต', 'To note')}</th><th></th></tr></thead><tbody>
      ${rows.map(({ p, c, last, note }) => `<tr class="click" data-go="resultsPt" data-pid="${p.id}" data-q="${esc((p.hn + ' ' + p.fname + ' ' + p.lname + ' ' + p.en).toLowerCase())}">
        <td><b>${esc(ptName(p))}</b><br><span class="muted small">HN ${p.hn} <span class="sep"></span> ${sexL(p.sex)} ${ageText(p.dob)}</span></td>
        <td>${ico(RES_KIND[last.kind].ic)} ${esc(rsTitle(last))}<br><span class="muted small">${fmtDT(last.at)}</span></td>
        <td><span class="rs-kinds">${RES_KINDS.filter(k => c[k.k]).map(k => `<span title="${esc(tx(k.l))}">${ico(k.ic)}${tx(k.l)} <b>${c[k.k]}</b></span>`).join('')}</span></td>
        <td>${note.length ? note.map(n => `<span class="pill bad">${ico('alert')}${esc(n.l)}</span>`).join(' ') : '<span class="muted">—</span>'}</td>
        <td><button class="btn sm" data-go="resultsPt" data-pid="${p.id}">${ico('eye')}${T('เปิดดู', 'Open')}</button></td></tr>`).join('') || `<tr class="empty"><td colspan="5">${T('ไม่พบผลตรวจตามตัวกรองนี้', 'No result matches this filter')}</td></tr>`}
    </tbody></table></div>
    <p class="muted small">${T(`ผู้ป่วยอีก ${all.length - have.length} รายยังไม่มีผลตรวจในระบบ — เปิดจากปุ่ม "ผลตรวจ" ในแถบข้อมูลผู้ป่วยเพื่อเพิ่มผล`, `${all.length - have.length} more patients have no result yet — open "Results" in a patient's header to add one`)}</p>`;
};

/* ---------- one patient ---------- */
V.resultsPt = q => {
  const p = pt(q.pid); if (!p) return `<p class="empty-msg">${T('ไม่พบผู้ป่วย', 'Patient not found')}</p>`;
  const kind = q.kind || 'all', c = resCounts(p.id), list = resOf(p.id, kind), cur = (q.id && resById(q.id)) || list[0], n = resAll(p.id).length;
  const tabs = [{ k: 'all', l: L('ทั้งหมด', 'All'), n }, ...RES_KINDS.filter(k => c[k.k]).map(k => ({ ...k, n: c[k.k] }))];
  return `<div class="crumbs"><a href="#" data-go="results">${T('ฐานข้อมูลผลตรวจ', 'Results database')}</a><span>/</span>${esc(ptName(p))}</div>
    ${patientBanner(p, null)}
    <div class="rs-bar"><div class="tabs" role="tablist" aria-label="${T('ชนิดผลตรวจ', 'Kind of result')}">${tabs.map(t => `<button class="tab ${kind === t.k ? 'on' : ''}" role="tab" aria-selected="${kind === t.k}" data-go="resultsPt" data-pid="${p.id}" data-kind="${t.k}">${t.ic ? ico(t.ic) : ''}${tx(t.l)} <em class="rs-n">${t.n}</em></button>`).join('')}</div>
      ${canAddRes() ? `<button class="btn pri sm" data-act="rsAddOpen" data-pid="${p.id}">${ico('plus')}${T('เพิ่มผลตรวจ', 'Add a result')}</button>` : ''}</div>
    ${!n ? `<div class="empty-msg">${ico('flask')} ${T('ยังไม่มีผลตรวจของผู้ป่วยรายนี้', 'No result on file for this patient yet')}${canAddRes() ? ` — ${T('กด "เพิ่มผลตรวจ" เพื่อจำลองการรับผลจากห้องปฏิบัติการหรือรังสี', 'use "Add a result" to simulate a result arriving from the laboratory or radiology')}` : ''}</div>` : `
    <div class="rs-wrap"><nav class="rs-list" aria-label="${T('รายการผลตรวจ', 'List of results')}">${list.map(r => `<button class="rs-item ${cur && r.id === cur.id ? 'on' : ''}" data-act="rsSel" data-id="${r.id}" ${cur && r.id === cur.id ? 'aria-current="true"' : ''}>
        <span class="rs-i-h">${ico(RES_KIND[r.kind].ic)}<b>${esc(rsTitle(r))}</b>${r.crit || (r.kind === 'lab' && labCrits(p, r).length) ? rsCritMark() : ''}</span>
        <span class="rs-i-d">${fmtDT(r.at)}${r.added ? ` <span class="pill">${T('เพิ่มในเบราว์เซอร์นี้', 'added in this browser')}</span>` : ''}</span><span class="rs-i-s">${rsSummary(p, r)}</span></button>`).join('')}</nav>
      <section class="rs-view card" id="rs-view" tabindex="-1" aria-live="polite">${cur ? (cur.kind === 'lab' ? rsLabView(p, cur) : rsPicView(p, cur)) : ''}</section></div>`}
    ${SIM_NOTE()}`;
};
function rsLabView(p, rec) {
  const prev = resPrev(rec), crit = labCrits(p, rec), keys = Object.keys(rec.vals);
  const groups = LAB_PANELS.map(pn => ({ pn, ks: pn.a.filter(k => rec.vals[k] != null) })).filter(g => g.ks.length);
  const other = keys.filter(k => !LAB_PANELS.some(pn => pn.a.includes(k))); if (other.length) groups.push({ pn: { l: L('อื่น ๆ', 'Other') }, ks: other });
  const row = k => {
    const v = rec.vals[k], f = labFlag(p, k, v), d = LABS[k] || { n: k, u: '' }, pv = prev && prev.vals[k];
    let delta = '<span class="muted">—</span>';
    if (pv != null) { const dn = typeof v === 'number' && typeof pv === 'number' ? v - pv : null; delta = `${esc(labFmt(k, pv))}${dn ? ` <span class="rs-delta">${ico(dn > 0 ? 'up' : 'down')}${Math.abs(dn).toFixed(d.dp == null ? 1 : d.dp)}</span>` : ''}`; }
    return `<tr class="${/LL|HH/.test(f) ? 'alert' : ''}"><td>${esc(d.n)}</td><td class="${f ? 'abn' : ''}"><b>${esc(labFmt(k, v))}</b> ${labMark(f)}</td><td class="muted">${esc(d.u || '')}</td><td class="muted">${labRefText(p, k) || '—'}</td><td>${delta}</td></tr>`;
  };
  /* trend: any analyte measured at least twice */
  const tk = Object.keys(LABS).filter(k => labSeries(p.id, k).length > 1), sel = tk.includes(S.rs.an[p.id]) ? S.rs.an[p.id] : (keys.find(k => tk.includes(k) && labFlag(p, k, rec.vals[k])) || (tk.includes('Hb') ? 'Hb' : tk[0]));
  let trend = '';
  if (sel) {
    const ser = labSeries(p.id, sel), d = LABS[sel], r = labRef(p, sel), days = ser.map(x => x.at.slice(0, 10)), flags = ser.map(x => labFlag(p, sel, x.v));
    const near = lim => lim != null && ser.some(x => Math.abs(x.v - lim) / (Math.abs(lim) || 1) < 0.18 || /LL|HH/.test(labFlag(p, sel, x.v)));
    trend = `<section class="rs-trend"><h3>${ico('chartl')}${T('แนวโน้ม', 'Trend')}: ${esc(d.n)}${d.u ? ` <span class="muted small">(${esc(d.u)})</span>` : ''}</h3>
      <div class="chips" role="group" aria-label="${T('เลือกรายการที่จะดูแนวโน้ม', 'Choose a test to see its trend')}">${tk.map(k => `<button class="seg-b ${k === sel ? 'on' : ''}" data-act="rsAn" data-pid="${p.id}" data-k="${k}" aria-pressed="${k === sel}">${esc(LABS[k].n)}</button>`).join('')}</div>
      ${ch6Line({ label: T(`แนวโน้ม ${d.n} ของ ${ptName(p)}`, `${d.n} over time for ${ptName(p)}`), xs: ser.map((x, i) => rsShort(x.at, days.filter(y => y === days[i]).length > 1 || days[i] === TODAY)), xt: ser.map(x => new Date(x.at.replace(' ', 'T')).getTime()), unit: d.u, dp: d.dp,
        series: [{ name: d.n, vals: ser.map(x => x.v), marks: flags }], band: r.lo != null || r.hi != null ? [r.lo, r.hi] : null,
        refs: [near(r.cl) ? { v: r.cl, l: T('วิกฤต', 'critical') } : null, near(r.ch) ? { v: r.ch, l: T('วิกฤต', 'critical') } : null].filter(Boolean) })}</section>`;
  }
  /* every result side by side, newest first (up to six sets) */
  const sets = resOf(p.id, 'lab').slice(0, 6), allK = Object.keys(LABS).filter(k => sets.some(s => s.vals[k] != null));
  const cum = sets.length > 1 ? `<details class="rs-cum"><summary>${ico('compare')}${T(`เทียบผล ${sets.length} ครั้งล่าสุด`, `Compare the last ${sets.length} sets`)}</summary><div class="tblwrap"><table class="tbl compact rs-cumt"><thead><tr><th>${T('รายการ', 'Test')}</th>${sets.map(s => `<th class="${s.id === rec.id ? 'cur' : ''}">${rsShort(s.at, true)}</th>`).join('')}<th>${T('ช่วงอ้างอิง', 'Reference')}</th></tr></thead><tbody>
      ${allK.map(k => `<tr><td>${esc(LABS[k].n)}</td>${sets.map(s => { const v = s.vals[k], f = labFlag(p, k, v); return `<td class="${f ? 'abn' : ''} ${s.id === rec.id ? 'cur' : ''}">${v == null ? '<span class="muted">·</span>' : esc(labFmt(k, v)) + labMark(f)}</td>`; }).join('')}<td class="muted">${labRefText(p, k)} ${esc(LABS[k].u || '')}</td></tr>`).join('')}</tbody></table></div></details>` : '';
  return `<header class="rs-vh"><h2>${ico('flask')}${T('ผล lab', 'Laboratory results')}</h2><p class="muted">${fmtDT(rec.at)} <span class="sep"></span> ${T('แหล่งที่มา', 'Source')}: ${esc(rec.src || 'LIS')}${rec.added ? ` <span class="sep"></span> ${T('เพิ่มโดย', 'added by')} ${esc(rec.added.by)}` : ''}</p></header>
    ${crit.length ? `<div class="rs-critbox" role="alert">${ico('alert')}<div><b>${T('ค่าวิกฤต', 'Critical value')}: ${crit.map(k => `${esc(LABS[k].n)} ${esc(labFmt(k, rec.vals[k]))} ${esc(LABS[k].u || '')}`).join(', ')}</b><br><span class="small">${T('ห้องปฏิบัติการแจ้งผลทางโทรศัพท์และบันทึกผู้รับแจ้ง (ขั้นตอนตัวอย่าง: ตรวจซ้ำ → โทรแจ้งทันที → ลงทะเบียน → แจ้งแพทย์)', 'The laboratory telephones the result and records who took the call (example procedure: recheck → phone at once → register → tell the doctor)')}</span></div></div>` : ''}
    <div class="tblwrap"><table class="tbl rs-lab"><thead><tr><th>${T('รายการ', 'Test')}</th><th>${T('ผล', 'Result')}</th><th>${T('หน่วย', 'Unit')}</th><th>${T('ช่วงอ้างอิง', 'Reference')}</th><th>${T('ครั้งก่อน', 'Previous')}${prev ? ` <span class="muted">(${rsShort(prev.at)})</span>` : ''}</th></tr></thead>
      <tbody>${groups.map(g => `<tr class="grp"><th colspan="5">${esc(tx(g.pn.l))}</th></tr>${g.ks.map(row).join('')}`).join('')}</tbody></table></div>
    ${trend}${cum}`;
}
function rsFig(rec, cap) {
  return `<figure class="rs-fig"><div class="rs-scroll" tabindex="0" aria-label="${esc(rsTitle(rec))} — ${T('เลื่อนเพื่อดูส่วนอื่นของภาพ', 'scroll to see other parts of the picture')}"><div class="rs-zoom" style="--z:${S.rs.zoom}">${simImg(rec.img.t, { ...rec.img.o, alt: `${rsTitle(rec)}: ${rec.sum}`, read: tx(rec.imp) })}</div></div><figcaption>${cap} <span class="sep"></span> ${fmtDT(rec.at)}</figcaption></figure>`;
}
function rsReport(rec) {
  const rows = [[T('การตรวจ', 'Study'), esc(rsTitle(rec))], [T('วันและเวลา', 'Date and time'), fmtDT(rec.at)], rec.tech ? [T('เทคนิค', 'Technique'), esc(tx(rec.tech))] : null,
    rec.find ? [T('สิ่งที่พบ (Findings)', 'Findings'), `<span lang="en">${esc(rec.find)}</span>`] : null, [T('สรุปผล (Impression)', 'Impression'), `<b>${esc(tx(rec.imp))}</b>`], [T('รายงานโดย', 'Reported by'), esc(tx(rec.by))],
    rec.added ? [T('เพิ่มในระบบโดย', 'Added by'), `${esc(rec.added.by)} · ${fmtDT(rec.added.at)}`] : null].filter(Boolean);
  return `<dl class="rs-rep">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
function rsPicView(p, rec) {
  const prev = resPrev(rec), cmp = S.rs.cmp && prev, dark = ['cxr', 'ct'].includes(rec.kind);
  return `<header class="rs-vh"><h2>${ico(RES_KIND[rec.kind].ic)}${esc(rsTitle(rec))}${rec.crit ? ' ' + rsCritMark() : ''}</h2><p class="muted">${fmtDT(rec.at)} <span class="sep"></span> ${esc(tx(rec.by))}</p></header>
    <div class="rs-tools" role="toolbar" aria-label="${T('เครื่องมือดูภาพ', 'Picture tools')}">
      <button class="btn sm" data-act="rsZoom" data-d="-1">${ico('zoomout')}${T('ย่อ', 'Smaller')}</button><button class="btn sm" data-act="rsZoom" data-d="0"><span id="rs-zv">${Math.round(S.rs.zoom * 100)}%</span></button><button class="btn sm" data-act="rsZoom" data-d="1">${ico('zoomin')}${T('ขยาย', 'Larger')}</button>
      ${dark ? `<button class="btn sm ${S.rs.inv ? 'on' : ''}" data-act="rsInv" aria-pressed="${S.rs.inv}">${ico('contrast')}${T('กลับขาว–ดำ', 'Invert')}</button>` : ''}
      ${prev ? `<button class="btn sm ${cmp ? 'on' : ''}" data-act="rsCmp" aria-pressed="${!!cmp}">${ico('compare')}${T('เทียบกับครั้งก่อน', 'Compare with previous')}</button>` : ''}</div>
    <div class="rs-figs ${cmp ? 'two' : ''} ${S.rs.inv && dark ? 'inv' : ''} k-${rec.kind}">${rsFig(rec, cmp ? T('ครั้งนี้', 'This study') : T('ภาพจำลอง', 'Simulated image'))}${cmp ? rsFig(prev, T('ครั้งก่อน', 'Previous')) : ''}</div>
    ${rsReport(rec)}${cmp ? `<h3 class="rs-prevh">${T('รายงานครั้งก่อน', 'Previous report')}</h3>${rsReport(prev)}` : ''}`;
}
/* a picture and its report in a dialog (opened from a form, so the form is not left) */
function rsQuick(id) {
  const r = resById(id); if (!r) return; const p = pt(r.pid); S.rs.zoom = 1;
  modal({ tone: 'wide', title: `${esc(rsTitle(r))} — ${esc(ptName(p))}`, body: `<div class="rs-figs k-${r.kind}">${r.kind === 'lab' ? '' : rsFig(r, T('ภาพจำลอง', 'Simulated image'))}</div>${r.kind === 'lab' ? rsLabView(p, r) : rsReport(r)}`,
    actions: [{ label: T('เปิดในฐานข้อมูลผลตรวจ', 'Open in the results database'), kind: 'ghost', fn: () => { go_('resultsPt', { pid: r.pid, id: r.id }); } }, { label: T('ปิด', 'Close'), kind: 'pri' }] });
}
/* buttons that other screens use */
const rsOpenBtn = (p, kind) => { const r = p && resLatest(p.id, kind); return r ? ` <button type="button" class="btn sm ghost rs-open" data-act="rsOpen" data-id="${r.id}">${ico(RES_KIND[kind].ic)}${kind === 'lab' ? T('ดูแนวโน้ม', 'Trends') : T('เปิดดูภาพ', 'Open picture')}</button>` : ''; };
const rsBannerBtn = p => { const n = resAll(p.id).length, crit = resNote(p).length; return `<button class="btn sm ${crit ? 'ix-bad' : ''}" data-go="resultsPt" data-pid="${p.id}">${ico('flask')}${T('ผลตรวจ', 'Results')} <b>${n}</b>${crit ? ` ${ico('alert')}<span class="sr">${T('มีค่าวิกฤต', 'critical value')}</span>` : ''}</button>`; };

/* ---------- add a result (simulates a result arriving from the laboratory or radiology) ---------- */
const RS_QUICK_LABS = ['Hb', 'Hct', 'WBC', 'Plt', 'Na', 'K', 'Cr', 'Glu', 'INR'];
function rsAddDialog(pid) {
  const p = pt(pid), k = S.rs.addKind, inp = a => `<label class="rs-in"><span>${esc(LABS[a].n)}${LABS[a].u ? ` <small class="muted">${esc(LABS[a].u)}</small>` : ''}</span><input class="in" id="rsa-${a}" ${LABS[a].q ? 'type="text" placeholder="Negative"' : 'type="number" step="any" inputmode="decimal"'} autocomplete="off"></label>`;
  const rest = Object.keys(LABS).filter(a => !RS_QUICK_LABS.includes(a));
  const body = `<p class="muted small">${T('จำลองการรับผลจากระบบห้องปฏิบัติการ (LIS) หรือระบบภาพรังสี (PACS) ผลที่เพิ่มอยู่ในเบราว์เซอร์นี้เท่านั้น และจะกลายเป็น "ผลล่าสุด" ที่ระบบใช้ประเมินก่อนผ่าตัด', 'Simulates a result arriving from the laboratory (LIS) or imaging (PACS) system. It stays in this browser only and becomes the "latest result" the pre-operative checks read.')}</p>
    <div class="chips" role="group" aria-label="${T('ชนิดผลตรวจ', 'Kind of result')}">${RES_KINDS.map(x => `<button class="seg-b ${x.k === k ? 'on' : ''}" data-act="rsAddKind" data-pid="${pid}" data-k="${x.k}" aria-pressed="${x.k === k}">${ico(x.ic)}${tx(x.l)}</button>`).join('')}</div>
    <div class="rs-when"><label class="rs-in"><span>${T('วันที่', 'Date')}</span><input class="in" type="date" id="rsa-date" value="${TODAY}" max="${TODAY}"></label><label class="rs-in"><span>${T('เวลา', 'Time')}</span><input class="in" type="time" id="rsa-time" value="${nowHM()}"></label></div>
    ${k === 'lab' ? `<div class="rs-ins">${RS_QUICK_LABS.map(inp).join('')}</div><details class="rs-more"><summary>${T('รายการอื่น', 'More tests')}</summary><div class="rs-ins">${rest.map(inp).join('')}</div></details><p class="small muted">${T('กรอกเฉพาะรายการที่มีผล', 'Fill in only the tests that were done')}</p>`
      : `<label class="rs-in wide"><span>${T('เลือกผลตรวจตัวอย่าง (ระบบจะวาดภาพและรายงานตามแบบที่เลือก)', 'Choose a sample result (the picture and report follow the sample)')}</span><select class="in" id="rsa-tpl">${RES_TPL[k].map(t => `<option value="${t.key}">${esc(t.sum)}</option>`).join('')}</select></label>`}`;
  modal({ title: `${T('เพิ่มผลตรวจ', 'Add a result')} — ${esc(ptName(p))}`, body, actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึกผลตรวจ', 'Save result'), kind: 'pri', fn: () => {
    const d = $('#rsa-date').value || TODAY, t = $('#rsa-time').value || nowHM(), at = `${d} ${t}`; let rec;
    if (k === 'lab') {
      const vals = {}; Object.keys(LABS).forEach(a => { const el = $('#rsa-' + a); if (!el || el.value.trim() === '') return; vals[a] = LABS[a].q ? el.value.trim() : +el.value; });
      if (!Object.keys(vals).length || Object.values(vals).some(v => typeof v === 'number' && !isFinite(v))) { toast(T('กรอกผลอย่างน้อย 1 รายการ', 'Enter at least one result'), 'warn'); return false; }
      rec = { kind: 'lab', at, src: T('บันทึกในระบบ (จำลอง LIS)', 'Entered here (simulated LIS)'), vals };
    } else rec = resFromTpl(k, $('#rsa-tpl').value, at);
    const r = resAdd(pid, rec), crit = r.kind === 'lab' ? labCrits(p, r) : (r.crit ? [1] : []);
    toast(crit.length ? T('บันทึกแล้ว — มีค่าวิกฤต', 'Saved — critical value') : T('บันทึกผลตรวจแล้ว', 'Result saved'), crit.length ? 'warn' : 'ok');
    setTimeout(() => go_('resultsPt', { pid, id: r.id }), 0);
  } }] });
}
Object.assign(ACTS, {
  rsKind: b => { S.rs.kind = b.dataset.k; S.keepScroll = true; render(); },
  rsCrit: () => { S.rs.crit = !S.rs.crit; S.keepScroll = true; render(); },
  rsSel: b => { const r = resById(b.dataset.id); if (!r) return; S.rs.zoom = 1; S.rs.cmp = false; S.route.p = { ...S.route.p, id: r.id }; S.keepScroll = true; render(); const v = $('#rs-view'); if (v) { if (window.innerWidth < 900) v.scrollIntoView({ block: 'start' }); v.focus({ preventScroll: true }); } },
  rsAn: b => { S.rs.an[b.dataset.pid] = b.dataset.k; S.keepScroll = true; if (!$('#modal').hidden) { const m = $('#modal .rs-trend'); if (m) { const r = resLatest(b.dataset.pid, 'lab'); m.closest('.m-body').innerHTML = rsLabView(pt(b.dataset.pid), r); } return; } render(); },
  rsZoom: b => { const d = +b.dataset.d; S.rs.zoom = d === 0 ? 1 : Math.min(4, Math.max(0.5, +(S.rs.zoom * (d > 0 ? 1.25 : 0.8)).toFixed(2))); $$('.rs-zoom').forEach(z => z.style.setProperty('--z', S.rs.zoom)); const zv = $('#rs-zv'); if (zv) zv.textContent = Math.round(S.rs.zoom * 100) + '%'; },
  rsInv: () => { S.rs.inv = !S.rs.inv; S.keepScroll = true; render(); },
  rsCmp: () => { S.rs.cmp = !S.rs.cmp; S.keepScroll = true; render(); },
  rsOpen: b => rsQuick(b.dataset.id),
  rsAddOpen: b => { S.rs.addKind = 'lab'; rsAddDialog(b.dataset.pid); },
  rsAddKind: b => { S.rs.addKind = b.dataset.k; rsAddDialog(b.dataset.pid); }
});
/* search box on the database home: hides rows without redrawing (the caret stays where it is) */
document.addEventListener('input', e => { if (e.target.id !== 'rs-q') return; const q = e.target.value.trim().toLowerCase(); $$('.rs-tbl tbody tr[data-q]').forEach(tr => { tr.hidden = !!q && !tr.dataset.q.includes(q); }); });
