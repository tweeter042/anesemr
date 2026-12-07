/* ===== Decision-support renderers ===== */
const box = (tone, title, body) => `<div class="ds ${tone || ''}">${title ? `<p class="ds-h">${title}</p>` : ''}${body}</div>`;
const ul = items => `<ul class="ds-list">${items.map(x => `<li>${typeof x === 'string' ? x : tx(x)}</li>`).join('')}</ul>`;

function procInfoHTML(r) {
  const pc = procOf(r);
  if (!pc) return `<span class="muted">${T('เลือกกลุ่มการผ่าตัดเพื่อดูความเสี่ยงและแนวทาง', 'Choose a procedure category to see risk and pathways')}</span>`;
  const tags = [
    `<span class="pill ${pc.risk === 'high' ? 'bad' : pc.risk === 'int' ? 'warn' : 'ok'}"${typeof RISK_NOTE !== 'undefined' ? ` title="${esc(tx(RISK_NOTE))}"` : ''}>${T('ความเสี่ยงหัวใจจากการผ่าตัด', 'Surgical CV risk')}${typeof RISK_SRC !== 'undefined' ? ' — ' + RISK_SRC : ''}: ${tx(RISK_L[pc.risk])}</span>`,
    `<span class="pill">${T('ขนาด', 'Grade')}: ${tx(GRADE_L[r.grade || pc.grade])}</span>`,
    pc.eras ? `<span class="pill tag-eras">ERAS</span>` : '', pc.prospect ? `<span class="pill tag-prospect">PROSPECT</span>` : '',
    pc.bleed ? `<span class="pill warn">${T('เสียเลือด ≥ 500 mL', 'Blood loss ≥ 500 mL')}</span>` : '',
    pc.closed ? `<span class="pill warn">${T('Closed-space surgery', 'Closed-space surgery')}</span>` : ''
  ].join(' ');
  return `${tags}${!r.proc && guessProc(r.op) ? '' : ''}`;
}

function problemListHTML(r, c) {
  const fl = asaFloor(r, c.p);
  const minOf = Object.fromEntries(fl.why.map(w => [w.p, w.min]));
  const localOf = Object.fromEntries(fl.why.map(w => [w.p, !!w.local]));
  const tail = (fl.why.some(w => w.local) ? `<p class="small muted">* ${T('เกณฑ์ของระบบ (ไม่ใช่ตัวอย่างของ ASA) — ไม่บังคับ', 'App rule (not an ASA example) — advisory')}</p>` : '') + (fl.warn || []).map(x => `<p class="small bad-t">${esc(x)}</p>`).join('');
  const groups = Object.entries(LISTS.ros).map(([k, s]) => ({ t: s.t, items: (r['ros_' + k] || []).filter(x => x !== 'Normal' && x !== 'LMP').map(x => x === 'Other' ? (r['ros_' + k + '_other'] || T('อื่น ๆ', 'Other')) : x) })).filter(g => g.items.length);
  const extra = fl.why.filter(w => !groups.some(g => g.items.includes(w.p)));
  if (!groups.length && !extra.length) return `<span class="muted">${T('ยังไม่มีปัญหาจาก review of systems', 'No problems recorded in the review of systems yet')}</span>`;
  return `<div class="plist">${groups.map(g => `<div><span class="pl-sys">${tx(g.t)}</span>${g.items.map(x => `<span class="chip on ro">${esc(x)}${minOf[x] ? ` <b class="asa-b">ASA ≥ ${minOf[x]}${localOf[x] ? '*' : ''}</b>` : ''}</span>`).join('')}</div>`).join('')}
    ${extra.length ? `<div><span class="pl-sys">${T('ประวัติ/สัดส่วนร่างกาย', 'History & body habitus')}</span>${extra.map(w => `<span class="chip on ro">${esc(w.p)} <b class="asa-b">ASA ≥ ${w.min}${w.local ? '*' : ''}</b></span>`).join('')}</div>` : ''}</div>${tail}`;
}

function medSummaryHTML(meds, c) {
  const rows = (meds || []).filter(m => m.g);
  if (!rows.length) return '<span class="muted">—</span>';
  const date = c.c ? c.c.date : TODAY;
  const by = {};
  rows.forEach(m => { const d = DRUG[m.g]; const ins = m.ins || (d && d.ins); (by[ins] = by[ins] || []).push(m); });
  const order = ['stop', 'hold24', 'holdAM', 'reduce', 'nil', 'bridge', 'discuss', 'cont'];
  return `<div class="medsum">${order.filter(k => by[k]).map(k => `<div class="ms-row ms-${k}"><b>${tx(INS[k])}</b><span>${by[k].map(m => { const d = DRUG[m.g]; const days = k === 'stop' && d && d.days ? ` — ${T('หยุดตั้งแต่', 'stop from')} ${fmtDate(ymd(addDay(new Date(date + 'T00:00'), -d.days)))} (${d.days} ${T('วัน', 'd')})` : ''; return `${esc(m.g)} ${esc(m.s || '')}${days}`; }).join('<br>')}</span></div>`).join('')}</div>${typeof med7StaffHTML === 'function' ? med7StaffHTML(rows, c) : ''}`;
}

/* ---- ERAS & PROSPECT ---- */
const SECMARK = {
  prospect: [L('ตรวจจากบทสรุป/abstract', 'summary + abstract only'), L('ตรวจกับหน้าสรุปของ PROSPECT และ abstract ของบทความ ยังไม่ได้อ่านบทความฉบับเต็ม', 'Checked against the PROSPECT summary page and the paper abstract; full paper not read')],
  eras: [L('ตรวจจาก abstract/บทปริทัศน์', 'abstract or review only'), L('อ้างอิงจากบทคัดย่อหรือบทสรุปทุติยภูมิ ยังไม่ได้ตรวจกับเอกสารฉบับเต็ม', 'Based on an abstract or a secondary summary; not checked against the full text')],
  any: [L('แหล่งทุติยภูมิ', 'secondary source'), L('อ้างอิงจากบทสรุปทุติยภูมิ ยังไม่ได้ตรวจกับเอกสารต้นฉบับ', 'Based on a secondary summary; not checked against the primary text')]
};
const secMark = kind => { const m = SECMARK[kind] || SECMARK.any; return `<span class="pill srcmark" title="${esc(tx(m[1]))}">${esc(tx(m[0]))}</span>`; };
const srcLine = e => (e.src || e.doi) ? `<span class="ref">${T('อ้างอิง', 'Ref')}: ${esc(e.src || '')}${e.doi ? ` · doi:${esc(e.doi)}` : ''}</span>` : '';
function erasHTML(r, c) {
  const pc = procOf(r); if (!pc || !pc.eras || !ERAS[pc.eras]) return '';
  const e = ERAS[pc.eras], skip = e.skip || [];
  const common = k => ul((ERAS_COMMON[k] || []).filter(x => !(x.id && skip.includes(x.id))).map(x => x.l || x));
  return `<details class="ds ds-eras" open><summary><b>${esc(e.l)}</b> ${e.sec ? secMark('eras') : ''}<span class="muted small">${T('แนวทาง ERAS Society — ตรวจสอบโปรโตคอลของโรงพยาบาล', 'ERAS Society guideline — check local protocol')}</span></summary>
    ${e.note ? `<p class="ds-note">${tx(e.note)}</p>` : ''}
    ${typeof eras7RailHTML === 'function' ? eras7RailHTML(r, c) : ''}
    <div class="eras-grid"><div><p class="ds-h">${T('เฉพาะการผ่าตัดนี้', 'Procedure-specific')}</p>${ul(e.x)}</div><div><p class="ds-h">${T('ก่อนผ่าตัด', 'Pre-op')}</p>${common('pre')}</div><div><p class="ds-h">${T('ระหว่างผ่าตัด', 'Intra-op')}</p>${common('intra')}</div><div><p class="ds-h">${T('หลังผ่าตัด', 'Post-op')}</p>${common('post')}</div></div>${srcLine(e)}</details>`;
}
function prospectHTML(r) {
  const pc = procOf(r); if (!pc || !pc.prospect || !PROSPECT[pc.prospect]) return '';
  const p = PROSPECT[pc.prospect], tech = p.tech || [], pain = p.pain || [], alt = p.alt || [], not = p.not || [];
  const applied = tech.every(t => (r.tech || []).includes(t)) && pain.every(t => (r.pain || []).includes(t));
  return `<div class="ds ds-prospect"><p class="ds-h">PROSPECT — ${esc(p.l)} (${p.y}) ${p.sec ? secMark('prospect') : ''}</p>${ul(p.rec)}
    ${alt.length ? `<p class="ds-h">${T('ทางเลือก / ยาเสริม (ไม่เพิ่มในแผนอัตโนมัติ)', 'Alternatives and optional adjuncts (not added to the plan automatically)')}</p><p>${alt.map(a => `<span class="pill">${esc(a)}</span>`).join(' ')}</p>` : ''}
    ${not.length ? `<p class="ds-h">${T('ไม่แนะนำ', 'Not recommended')}</p>${ul(not)}` : ''}
    ${p.note ? `<p class="ds-note">${tx(p.note)}</p>` : ''}
    <div class="row-btn">${tech.length || pain.length ? `<button type="button" class="btn sm ${applied ? 'ghost' : 'pri'}" data-act="applyProspect" ${applied ? 'disabled' : ''}>${applied ? T('ใช้ในแผนแล้ว', 'Already in plan') : T('ใช้คำแนะนำนี้ในแผน', 'Apply to plan')}</button>` : ''}<span class="ref">${T('สรุปย่อ ตรวจรายละเอียดที่ esraeurope.org/prospect', 'Summary — see esraeurope.org/prospect for detail')}</span></div>${srcLine(p)}</div>`;
}
ACTS.applyProspect = b => {
  const fi = fiOf(b); if (!fi || fi.ro) return;
  const pc = procOf(fi.rec); const p = PROSPECT[pc.prospect];
  fi.rec.tech = [...new Set([...(fi.rec.tech || []), ...(p.tech || [])])];
  fi.rec.pain = [...new Set([...(fi.rec.pain || []).filter(x => x !== 'Unnecessary'), ...(p.pain || [])])];
  markDirty(); rerenderSec(fi, b.closest('[data-sec]'));
  toast(T('เพิ่มเทคนิคและวิธีระงับปวดตาม PROSPECT แล้ว', 'PROSPECT techniques and analgesia added to the plan'), 'ok');
};

/* ---- Consult reply decision support ---- */
function consultRec(c) { const q = (c.item && c.item.req) || {}; return { ...rosRecFromList(q.comorbid), bw: q.bw, ht: q.ht, op: q.op, proc: q.proc, smoking: q.smoke }; }
function consultAutoHTML(c) {
  const q = (c.item && c.item.req) || {}, rr = consultRec(c), fl = asaFloor(rr, c.p), pc = procOf(rr);
  const parts = [];
  parts.push(`<div><p class="ds-h">${T('ASA ขั้นต่ำจากรายการปัญหา', 'ASA floor from problem list')}</p>${fl.why.length ? `<b>ASA ≥ ${fl.asaMin != null ? fl.asaMin : fl.min}</b> — ${fl.why.slice(0, 4).map(w => esc(w.p) + (w.local ? '*' : '')).join(', ')}` : T('ไม่มีปัญหาที่กำหนด ASA ขั้นต่ำ', 'No problem sets a floor')}</div>`);
  if (pc) parts.push(`<div><p class="ds-h">${T('การผ่าตัด', 'Procedure')}</p>${tx(pc.l)} — ${tx(RISK_L[pc.risk])}${pc.eras ? ' <span class="pill tag-eras">ERAS</span>' : ''}${pc.prospect ? ' <span class="pill tag-prospect">PROSPECT</span>' : ''}</div>`);
  const fc = q.fc === 'lt4' || q.fc === 'unk';
  const cvProbs = (q.comorbid || []).filter(x => INV_CVD.test(x) || INV_DM.test(x) || INV_RENAL.test(x));
  if (pc && pc.risk !== 'low' && cvProbs.length) parts.push(`<div><p class="ds-h">${AHA_SRC}</p>${fc ? T('ความเสี่ยงสูง + functional capacity ต่ำ/ไม่ทราบ → BNP/NT-proBNP (2a); stress test หรือ coronary CTA เฉพาะเมื่อผลจะเปลี่ยนการรักษา (2b)', 'Elevated risk with poor/unknown functional capacity → BNP/NT-proBNP (2a); stress test or coronary CTA only if it would change management (2b)') : T('Functional capacity ดี → ผ่าตัดได้โดยไม่ต้อง stress test', 'Good functional capacity → proceed without stress testing')}</div>`);
  const meds = (q.meds || []).filter(m => m.g && DRUG[m.g] && DRUG[m.g].ins !== 'cont');
  if (meds.length) parts.push(`<div><p class="ds-h">${T('ยาที่ต้องจัดการ', 'Drugs needing action')}</p>${meds.map(m => `${esc(m.g)}: ${tx(INS[DRUG[m.g].ins])}${DRUG[m.g].days ? ` (${DRUG[m.g].days} ${T('วัน', 'd')})` : ''}`).join('<br>')}</div>`);
  return `<div class="ds"><div class="auto-grid">${parts.join('')}</div></div>`;
}
