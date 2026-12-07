/* ===== v4 — Pre-op consultation pathway: surgeon request → screening → internist (when required) → nurse anesthetist / anesthesiologist ===== */
Object.assign(CSTATUS, {
  med: { th: 'รอผลปรึกษาอายุรแพทย์', en: 'Waiting for the internist', tone: 'warn' },
  medDone: { th: 'ได้ผลอายุรแพทย์แล้ว — รอส่งวิสัญญี', en: 'Internist replied — ready to send', tone: 'info' },
  review: { th: 'รอผู้รับรองคำตอบ', en: 'Awaiting co-signature', tone: 'warn' }
});
const SENT_ST = ['pending', 'ack', 'review', 'answered', 'closed'];
const daysSince = d => d ? Math.floor((new Date(TODAY + 'T00:00') - new Date(String(d).slice(0, 10) + 'T00:00')) / 864e5) : 9999;
const nowStamp = () => `${TODAY} ${nowHM()}`;
const srcPill = src => `<span class="pill src-${src === 'ipd' ? 'ipd' : 'opd'}">${src === 'ipd' ? 'IPD' : 'OPD'}</span>`;
function cLog(c, th, en) { (c.log = c.log || []).push({ at: nowStamp(), by: me(), lv: S.role, ev: L(th, en) }); addLog('consult', L(`${c.id}: ${th}`, `${c.id}: ${en}`)); }
function normConsult(c) {
  if (!c.src) c.src = /OPD|คลินิก/i.test((c.req || {}).loc || '') ? 'opd' : 'ipd';
  c.scr = c.scr || { by: '', ans: {}, obj: {} }; c.scr.ans = c.scr.ans || {}; c.scr.obj = c.scr.obj || {};
  c.med = c.med || { status: 'none' }; c.rep = c.rep || {}; c.log = c.log || []; c.tri = c.tri || {};
  return c;
}
const consultCtx = c => { const q = c.req || {}; return { p: pt(c.pid), proc: q.proc, sRisk: q.sRisk, special: q.special || [], urgency: q.urgency, ods: q.setting === 'ods', asaEst: q.asaEst, comorbid: q.comorbid || [], bw: q.bw, ht: q.ht }; };
const consultTri = c => triageEval((c.scr || {}).ans || {}, (c.scr || {}).obj || {}, consultCtx(c));
const consultRoute = c => (c.tri && c.tri.ovr && c.tri.ovr.route) || consultTri(c).route;
function scrState(c) {
  const s = c.scr || {}, o = s.obj || {}, miss = pqMissing(s.ans || {}, consultCtx(c));
  const objMiss = ['sbp', 'dbp', 'exam', 'labAbn'].filter(k => isEmpty(o[k]));
  return { miss, objMiss, complete: !miss.length && !objMiss.length };
}
function medGate(c) {
  const tr = consultTri(c), m = c.med || { status: 'none' }, need = tr.ev.force.length > 0, emergency = (c.req || {}).urgency === 'emergency';
  const priorOk = m.status === 'prior' && !!m.prior && daysSince(m.prior.date) <= MED_PRIOR_DAYS;
  return { tr, need, emergency, priorOk, ok: !need || emergency || m.status === 'done' || priorOk };
}
function replyRight(c) {
  const route = consultRoute(c), r = S.role;
  if (!['pending', 'ack', 'review', 'answered'].includes(c.status)) return { can: false };
  if (r === 'staff') return { can: true, direct: true };
  /* an answer the surgeon already has is revised only by someone who may answer alone */
  if (c.status === 'answered' && ['resident', 'student'].includes(r)) return { can: false };
  if (r === 'resident') return { can: c.status !== 'review' || c.rep.byU === S.user.u, direct: false };
  const na = route === 'na', why = T('คำขอนี้ต้องตอบโดยวิสัญญีแพทย์', 'This request must be answered by an anesthesiologist');
  if (r === 'cnra') return na ? { can: true, direct: true } : { can: false, why };
  if (r === 'student') return na ? { can: c.status !== 'review' || c.rep.byU === S.user.u, direct: false } : { can: false, why };
  return { can: false };
}
const canCosign = c => c.status === 'review' && (S.role === 'staff' || (S.role === 'cnra' && consultRoute(c) === 'na' && c.rep.byLv === 'student'));
function missModal(items) {
  modal({ tone: 'warn', title: T(`ยังขาดข้อมูล ${items.length} รายการ`, `${items.length} required item${items.length > 1 ? 's' : ''} missing`),
    body: `<p>${T('กรอกช่องต่อไปนี้ก่อน แตะเพื่อไปยังช่องนั้น', 'Complete these first. Tap one to jump to it.')}</p><ul class="misslist">${items.slice(0, 30).map(m => `<li><a href="#" data-act="jump" data-sec="sec-${m.fi.id}-${m.s.id}" data-k="${m.f.k || ''}">${tx(m.s.title)}: <b>${tx(m.f.l) || m.f.k}</b></a></li>`).join('')}</ul>`,
    actions: [{ label: T('กลับไปแก้ไข', 'Back to the form'), kind: 'pri' }] });
}
const formMiss = id => FI[id] ? formMissing(FI[id]).map(m => ({ ...m, fi: FI[id] })) : [];

/* ---- extend the surgeon's request form: special requirements; questions now asked by the screening form are hidden in new requests ---- */
(() => {
  const sc = SCHEMA.consultReq.sections, ptSec = sc.find(s => s.id === 'pt');
  ptSec.f.forEach(f => { if (['fc', 'allergy', 'prevProb', 'uri', 'smoke'].includes(f.k)) f.w = r => !r._v4; });
  ptSec.f.find(f => f.k === 'comorbid').h = L('ใช้คำเดียวกับ review of systems ของวิสัญญี — ดึงจากแบบคัดกรองได้ด้วยปุ่ม "เพิ่มรายการปัญหาจากแบบคัดกรอง"', 'Same vocabulary as the anesthesia review of systems — the "Add problems from the screening" button fills it in.');
  sc.find(s => s.id === 'req').f.find(f => f.k === 'loc').l = L('ตำแหน่งผู้ป่วย (คลินิก หรือหอผู้ป่วย/เตียง)', 'Patient location (clinic, or ward / bed)');
  sc.splice(sc.findIndex(s => s.id === 'op') + 1, 0, { id: 'spec', title: L('ความต้องการพิเศษด้านวิสัญญี', 'Special anesthesia requirements'),
    intro: L('ถ้ามีข้อใดข้อหนึ่ง คำขอจะส่งถึงวิสัญญีแพทย์ แม้ผู้ป่วยจะแข็งแรง', 'Any of these sends the request to an anesthesiologist, even for a healthy patient.'), f: [
      { k: 'special', t: 'checks', l: L('อุปกรณ์ทางเดินหายใจที่ไม่ใช่ routine และความต้องการพิเศษอื่น', 'Non-routine airway devices and other special requirements'), o: SPECIAL_REQ, req: true,
        get: r => { if (r.special == null && SPECIAL_FROM_PROC[r.proc]) r.special = [...SPECIAL_FROM_PROC[r.proc]]; return r.special; }, w: r => !!r._v4 || !isEmpty(r.special) },
      { k: 'asaEst', t: 'select', l: L('ASA ที่ผู้ส่งประเมินเบื้องต้น (ถ้าทราบ)', 'Requester\'s ASA estimate (optional)'), o: ['1', '2', '3', '4', '5'], w: r => !!r._v4 || !isEmpty(r.asaEst) }] });
})();

/* ---- internist reply ---- */
SCHEMA.medRep = { id: 'medRep', sections: [
  { id: 'who', title: L('ผู้ตอบปรึกษา', 'Responder'), f: [{ t: 'row', f: [{ k: 'by', t: 'text', l: L('อายุรแพทย์ผู้ตอบ', 'Internist'), req: true }, { k: 'seen', t: 'date', l: L('วันที่ตรวจผู้ป่วย', 'Date seen'), req: true }] }] },
  { id: 'ass', title: L('การประเมิน', 'Assessment'), f: [
    { k: 'findings', t: 'area', rows: 3, l: L('สรุปปัญหาและผลการประเมิน', 'Problems and findings'), req: true },
    { k: 'state', t: 'radio', l: L('สภาวะของโรคขณะนี้', 'Current state of the disease'), req: true, o: [{ v: 'opt', th: 'ควบคุมได้ดีที่สุดแล้ว', en: 'Optimized' }, { v: 'improve', th: 'ปรับการรักษาแล้ว รอประเมินซ้ำ', en: 'Treatment adjusted — reassess' }, { v: 'unstable', th: 'ยังไม่คงที่', en: 'Not stable' }] },
    { k: 'risk', t: 'radio', l: L('ความเสี่ยงทางอายุรกรรมต่อการผ่าตัดนี้', 'Medical risk for this operation'), o: [{ v: 'low', th: 'ต่ำ', en: 'Low' }, { v: 'int', th: 'ปานกลาง', en: 'Intermediate' }, { v: 'high', th: 'สูง', en: 'High' }] }] },
  { id: 'rec', title: L('คำแนะนำ', 'Recommendations'), f: [
    { k: 'rec', t: 'area', rows: 4, l: L('คำแนะนำก่อน ระหว่าง และหลังผ่าตัด', 'Recommendations before, during and after surgery'), req: true },
    { k: 'meds', t: 'area', rows: 2, l: L('การปรับยา', 'Medication changes') },
    { k: 'inv', t: 'checks', l: L('ส่งตรวจเพิ่ม', 'Further tests'), o: LISTS.investigations, other: true },
    { k: 'fu', t: 'date', l: L('นัดติดตามก่อนผ่าตัด (ถ้ามี)', 'Follow-up before surgery (if any)') }] },
  { id: 'con', title: L('สรุปความเห็น', 'Conclusion'), intro: L('สรุปเป็นการประเมินความเสี่ยงและแผนการดูแล ไม่ใช่การ "clear" ผู้ป่วย การตัดสินใจเรื่องการระงับความรู้สึกเป็นของทีมวิสัญญี', 'A risk assessment and a plan — not a "clearance". Decisions about anesthesia stay with the anesthesia team.'), f: [
    { k: 'fit', t: 'radio', l: L('ความเห็นต่อการผ่าตัดตามกำหนด', 'Opinion on surgery as scheduled'), req: true, o: [
      { v: 'ok', th: 'ผ่าตัดได้ ความเสี่ยงยอมรับได้', en: 'Proceed — acceptable risk' }, { v: 'cond', th: 'ผ่าตัดได้ภายใต้เงื่อนไข', en: 'Proceed with conditions' },
      { v: 'opt', th: 'รักษา/ปรับสภาพก่อน แล้วประเมินซ้ำ', en: 'Optimize first, then reassess' }, { v: 'no', th: 'ไม่แนะนำผ่าตัดที่ไม่เร่งด่วนขณะนี้', en: 'Elective surgery not advised now' }] },
    { k: 'fitTxt', t: 'text', l: L('เงื่อนไข / เหตุผล', 'Conditions / reasons'), w: r => r.fit && r.fit !== 'ok' }] }
] };
const MED_FIT = SCHEMA.medRep.sections[3].f[0].o;

/* ---------- pieces shared by the screens ---------- */
function timelineHTML(c) { return (c.log || []).length ? `<details class="tl"><summary>${T('ลำดับเหตุการณ์', 'Timeline')} (${c.log.length})</summary><ol>${c.log.map(x => `<li><span class="muted small">${fmtDT(x.at)}</span> <b>${esc(x.by)}</b> — ${esc(tx(x.ev))}</li>`).join('')}</ol></details>` : ''; }
function scrByText(s) {
  if (!s || !s.by) return T('ยังไม่ได้ทำแบบคัดกรอง', 'Screening not done yet');
  const who = s.by === 'patient' ? T('ผู้ป่วยตอบเอง', 'Answered by the patient') : s.by === 'mixed' ? T('ผู้ป่วยตอบเอง แก้ไขเพิ่มเติมโดยแพทย์', 'Answered by the patient, amended by the clinician') : T('กรอกโดย', 'Entered by') + ' ' + esc(s.byName || '');
  return `${who}${s.at ? ` <span class="sep"></span> ${fmtDT(s.at)}` : ''}`;
}
function objLine(o) {
  if (!o || isEmpty(o)) return '';
  const parts = [];
  if (o.sbp || o.dbp) parts.push(`BP ${o.sbp || '—'}/${o.dbp || '—'} mmHg`);
  if (o.spo2) parts.push(`SpO₂ ${o.spo2}%`);
  if ((o.exam || []).length) parts.push(T('ตรวจร่างกาย', 'Exam') + ': ' + o.exam.map(x => optLabel(SCR_EXAM, x)).join(', '));
  if ((o.labAbn || []).length) parts.push(T('ผลตรวจ', 'Tests') + ': ' + o.labAbn.map(x => optLabel(SCR_LAB, x)).join(', '));
  ['hb', 'plt', 'hba1c', 'egfr'].forEach(k => { if (!isEmpty(o[k])) parts.push({ hb: 'Hb', plt: 'Plt', hba1c: 'HbA1c', egfr: 'eGFR' }[k] + ' ' + o[k]); });
  return parts.map(esc).join(' <span class="sep"></span> ');
}
function notesHTML(ev) { return ev.notes.length ? `<ul class="flags">${ev.notes.map(n => `<li class="${n.tone}">${esc(tx(n.l))}</li>`).join('')}</ul>` : ''; }
/* Screening summary for a saved consult */
function scrPanelHTML(c, open) {
  const s = c.scr || {}, tr = consultTri(c), ev = tr.ev, ctx = consultCtx(c), has = !isEmpty(s.ans);
  return `<section class="card scr"><header class="sec-h"><h3>${T('แบบคัดกรองก่อนปรึกษาวิสัญญี', 'Screening before the anesthesia consultation')}</h3><span class="muted small">${scrByText(s)}</span></header>
    ${has ? `${notesHTML(ev)}
      <p class="small">${ev.stop.score != null ? `<b>STOP-BANG</b> ${ev.stop.score}<span class="muted">/8 (${T('ยังไม่รวมรอบคอ', 'neck not yet measured')})</span> <span class="sep"></span> ` : ''}${ev.dasi.done ? `<b>DASI</b> ${ev.dasi.score.toFixed(1)} <span class="sep"></span> ` : ''}${ev.bmi ? `<b>BMI</b> ${ev.bmi}` : ''}</p>
      ${objLine(s.obj) ? `<p class="small"><b>${T('ผลตรวจโดยแพทย์/พยาบาล', 'Clinician findings')}:</b> ${objLine(s.obj)}</p>` : ''}
      ${ev.med.length ? `<p class="ds-h">${T('ข้อบ่งชี้ปรึกษาอายุรแพทย์', 'Internist triggers')}</p>${medListHTML(ev.med)}` : `<p class="small ok-t">${T('ไม่มีข้อบ่งชี้ต้องปรึกษาอายุรแพทย์ก่อน', 'No trigger for an internist first')}</p>`}
      <details ${open ? 'open' : ''}><summary>${T('ดูคำตอบทั้งหมด', 'All answers')}</summary><div class="tblwrap"><table class="tbl ro pqans"><tbody>${pqAnswersHTML(s.ans, ctx)}</tbody></table></div></details>`
      : `<p class="muted">${T('คำขอนี้ไม่มีคำตอบแบบคัดกรอง (ส่งก่อนมีระบบคัดกรอง) — การคัดแยกใช้รายการปัญหาและชนิดการผ่าตัด', 'No screening answers on this request (sent before screening existed) — triage uses the problem list and the operation.')}</p>`}
  </section>`;
}
function medBlockHTML(c) {
  const m = c.med || {}, role = S.role;
  if (m.status === 'none' || !m.status) return '';
  const head = t => `<header class="sec-h"><h3>${T('ปรึกษาอายุรแพทย์', 'Internist consultation')}</h3>${t}</header>`;
  if (m.status === 'prior') return `<section class="card med">${head(`<span class="st ok">${T('มีผลปรึกษาอยู่แล้ว', 'Existing result')}</span>`)}<p><b>${esc(m.prior.doc || '—')}</b> <span class="sep"></span> ${fmtDate(m.prior.date)} <span class="sep"></span> ${esc(optLabel(MED_FIT, m.prior.fit))}</p><p class="pre">${esc(m.prior.sum || '')}</p>${daysSince(m.prior.date) > MED_PRIOR_DAYS ? `<p class="bad-t small">${T(`ผลเก่ากว่า ${MED_PRIOR_DAYS} วัน — ต้องปรึกษาใหม่`, `Older than ${MED_PRIOR_DAYS} days — a new consultation is needed`)}</p>` : ''}</section>`;
  const q = `<p class="small muted">${T('ส่งโดย', 'Requested by')} ${esc(m.reqBy || '')} <span class="sep"></span> ${fmtDT(m.reqAt)}</p><p class="q">${esc(m.q || '')}</p>`;
  if (m.status === 'req') {
    if (role === 'internist') { m.rep = m.rep || { by: me(), seen: TODAY }; return `<section class="card med">${head(chip('med', CSTATUS))}${q}<h2 class="formtitle">${T('คำตอบของอายุรแพทย์', 'Internist\'s reply')}</h2>${formHTML(SCHEMA.medRep, m.rep, { p: pt(c.pid), item: c }, { id: 'mrep-' + c.id })}</section>`; }
    return `<section class="card med">${head(chip('med', CSTATUS))}${q}<p class="muted">${T('รออายุรแพทย์ตอบ — เข้าสู่ระบบด้วยบัญชีอายุรแพทย์ (เช่น med01) เพื่อตอบ', 'Waiting for the internist — sign in as an internist (e.g. med01) to reply.')}</p></section>`;
  }
  if (m.status === 'done') return `<section class="card med">${head(`<span class="st ok">${T('ตอบแล้ว', 'Answered')}</span> <span class="muted small">${esc(m.repBy || '')} <span class="sep"></span> ${fmtDT(m.repAt)}</span>`)}${q}
    <p><span class="pill ${m.rep.fit === 'ok' ? 'ok' : m.rep.fit === 'cond' ? 'warn' : 'bad'}">${esc(optLabel(MED_FIT, m.rep.fit))}</span>${m.rep.fitTxt ? ` ${esc(m.rep.fitTxt)}` : ''}</p>
    <details><summary>${T('ดูคำตอบฉบับเต็ม', 'Full reply')}</summary>${formHTML(SCHEMA.medRep, m.rep, { p: pt(c.pid), item: c }, { id: 'mrep-' + c.id, ro: true })}</details></section>`;
  return '';
}
function triBlockHTML(c, tr) {
  const o = c.tri && c.tri.ovr, eff = consultRoute(c);
  const note = o ? `${o.esc ? T('ส่งต่อวิสัญญีแพทย์โดย', 'Escalated to an anesthesiologist by') : T('ปรับเส้นทางโดย', 'Route changed by')} ${esc(o.by)} (${fmtDT(o.at)}) — ${esc(o.reason || '')}` : '';
  return triageHTML({ ...tr, route: eff, why: eff === 'md' && !tr.why.length ? [{ id: 'ovr', l: L('ปรับเส้นทางด้วยดุลยพินิจ', 'Route changed by clinical judgement'), src: SRC.user }] : tr.why }, { note });
}
function consultCard(c) {
  normConsult(c);
  const sent = SENT_ST.includes(c.status), q = c.req || {};
  return `<button class="item" data-go="consult" data-id="${c.id}"><span class="it-top">${srcPill(c.src)}${urgChip(q.urgency)}${chip(c.status, CSTATUS)}${sent ? routePill(consultRoute(c), true) : ''}<span class="muted small">${relTime(c.created)}</span></span>${pName(c.pid)}<span class="it-op">${esc(q.op)}</span>
    <span class="muted small">${esc(c.service || q.service || '')} <span class="sep"></span> ${esc(c.from || '')}${q.loc ? ` <span class="sep"></span> ${esc(q.loc)}` : ''}${q.tDate ? ` <span class="sep"></span> ${T('ผ่าตัด', 'surgery')} ${fmtDate(q.tDate)}` : ''}${c.owner ? ` <span class="sep"></span> ${T('ผู้รับเรื่อง', 'taken by')} ${esc(c.owner)}` : ''}</span></button>`;
}
const cardList = list => list.length ? `<div class="cards">${list.map(consultCard).join('')}</div>` : `<p class="empty-msg">${T('ไม่มีรายการในหมวดนี้', 'Nothing here.')}</p>`;
const byNewest = (a, b) => b.created.localeCompare(a.created);

/* ---------- new request (surgeon) ---------- */
function newDraft(src) {
  const u = S.user || {}, sur = S.role === 'surgeon';
  return { pid: '', src: src || 'opd', req: { _v4: true, surgeon: sur ? me() : '', phone: sur ? (u.phone || '') : '', service: sur ? (u.svc || '') : '', urgency: 'routine', setting: src === 'ipd' ? 'inpatient' : '' }, scr: { by: '', ans: {}, obj: {} }, med: { status: 'none' } };
}
function draftSync(d) {
  /* when the patient changes, or a patient-completed questionnaire arrives, load it into the draft */
  const p = d.pid ? pt(d.pid) : null, pq = p ? S.db.pq[d.pid] : null;
  if (d._pid !== d.pid) {
    d._pid = d.pid; const v = (p && p.vitals) || {}, lb = (p && p.labs) || {};
    d.scr = { by: '', ans: {}, obj: { sbp: v.sbp ?? '', dbp: v.dbp ?? '', spo2: v.spo2 ?? '', hb: lb.Hb ?? '', plt: lb.Plt ?? '', hba1c: lb.HbA1c ?? '' } }; d._pq = null; d.med = { status: 'none' };
    if (p && v.bw && !d.req.bw) { d.req.bw = v.bw; d.req.ht = v.ht; }
  }
  if (pq && d._pq !== pq.iso) { d._pq = pq.iso; d.scr.by = 'patient'; d.scr.at = pq.at; d.scr.code = pq.code; d.scr.ans = JSON.parse(JSON.stringify(pq.ans)); d._snap = JSON.stringify(d.scr.ans); }
}
function cfResultHTML(d) {
  if (!d.pid) return `<p class="muted">${T('เลือกผู้ป่วยก่อน', 'Select a patient first')}</p>`;
  const st = scrState(d), g = medGate(d), tr = g.tr, ev = tr.ev, m = d.med || {};
  const newProbs = ev.probs.filter(x => !(d.req.comorbid || []).includes(x));
  const missTxt = st.miss.slice(0, 5).map(q => tx(q.c || q.l)).concat(st.objMiss.map(k => ({ sbp: T('ความดันซิสโตลิก', 'Systolic BP'), dbp: T('ความดันไดแอสโตลิก', 'Diastolic BP'), exam: T('ตรวจร่างกาย', 'Examination'), labAbn: T('ผลตรวจที่ผิดปกติ', 'Abnormal tests') }[k])));
  let gate;
  if (!st.complete) gate = `<div class="ds warn"><p class="ds-h">${T('แบบคัดกรองยังไม่ครบ', 'Screening is incomplete')}</p><p class="small">${T('ยังขาด', 'Missing')} ${st.miss.length + st.objMiss.length} ${T('ข้อ', 'items')}: ${missTxt.map(esc).join(' · ')}${st.miss.length > 5 ? ' …' : ''}</p></div>`;
  else if (g.need && g.emergency) gate = `<div class="ds warn"><p class="ds-h">${T('คำขอด่วนมาก — ข้ามขั้นปรึกษาอายุรแพทย์', 'Emergency — the internist step is skipped')}</p><p class="small">${T('ส่งถึงวิสัญญีแพทย์ได้ทันที ควรปรึกษาอายุรแพทย์ควบคู่กันไป', 'Goes straight to the anesthesiologist; consult the internist in parallel.')}</p></div>`;
  else if (g.need && m.status === 'prior' && g.priorOk) gate = `<div class="ds ok"><p class="ds-h">${T('มีผลปรึกษาอายุรแพทย์แล้ว — ส่งปรึกษาวิสัญญีได้', 'An internist result exists — the anesthesia consult can be sent')}</p><p class="small">${esc(m.prior.doc)} <span class="sep"></span> ${fmtDate(m.prior.date)} <span class="sep"></span> ${esc(optLabel(MED_FIT, m.prior.fit))}</p></div>`;
  else if (g.need) gate = `<div class="ds bad"><p class="ds-h">${T('ต้องปรึกษาอายุรแพทย์ก่อนส่งปรึกษาวิสัญญี', 'An internist must be consulted before the anesthesia consultation')}</p><p class="small">${T('ส่งปรึกษาอายุรแพทย์ในระบบ หรือบันทึกผลปรึกษาที่มีอยู่แล้ว', 'Send the internist consultation here, or record a result you already have.')}${m.status === 'prior' && !g.priorOk ? ` <b class="bad-t">${T(`ผลที่บันทึกไว้เก่ากว่า ${MED_PRIOR_DAYS} วัน`, `The recorded result is older than ${MED_PRIOR_DAYS} days`)}</b>` : ''}</p></div>`;
  else gate = `<div class="ds ok"><p class="ds-h">${T('ไม่มีข้อบ่งชี้ต้องปรึกษาอายุรแพทย์ก่อน', 'No trigger for an internist first')}</p></div>`;
  return `${gate}${ev.med.length ? `<div class="ds"><p class="ds-h">${T('ข้อบ่งชี้ปรึกษาอายุรแพทย์', 'Internist triggers')}</p>${medListHTML(ev.med)}</div>` : ''}
    ${triageHTML(tr, { note: st.complete ? '' : T('ผลคัดแยกอาจเปลี่ยนเมื่อแบบคัดกรองครบ', 'Triage may change once screening is complete') })}
    ${notesHTML(ev)}
    ${newProbs.length ? `<p><button class="btn sm" data-act="cfImportProbs">+ ${T(`เพิ่มรายการปัญหาจากแบบคัดกรอง (${newProbs.length})`, `Add problems from the screening (${newProbs.length})`)}</button> <span class="muted small">${newProbs.slice(0, 4).map(esc).join(', ')}${newProbs.length > 4 ? ' …' : ''}</span></p>` : ''}`;
}
function cfBarHTML(d) {
  const st = d.pid ? scrState(d) : { complete: false }, g = d.pid ? medGate(d) : { need: false, ok: false };
  const back = S.role === 'surgeon' ? 'surgHome' : d.src === 'ipd' ? 'preIpd' : 'preOpd';
  const needMed = st.complete && g.need && !g.ok;
  return `<span class="savestate">${d.pid && st.complete ? (needMed ? T('ต้องปรึกษาอายุรแพทย์ก่อน', 'Internist first') : T('พร้อมส่งปรึกษาวิสัญญี', 'Ready to send to anesthesia')) : T('แบบคัดกรองยังไม่ครบ', 'Screening incomplete')}</span><div class="abar-r"><button class="btn ghost" data-go="${back}">${T('ยกเลิก', 'Cancel')}</button>
    ${needMed ? `<button class="btn" data-act="cfPrior">${T('มีผลปรึกษาอายุรแพทย์แล้ว', 'I already have an internist result')}</button><button class="btn pri" data-act="cfSendMed">${T('ส่งปรึกษาอายุรแพทย์', 'Send to an internist')}</button>`
      : `<button class="btn pri" data-act="cfSubmit">${T('ส่งปรึกษาวิสัญญี', 'Send to anesthesia')}</button>`}</div>`;
}
function cfRefresh() { const d = S.draftConsult; if (!d) return; const r = $('#cf-result'), b = $('#cf-bar'), h = $('#cf-scrby'); if (r) r.innerHTML = cfResultHTML(d); if (b) b.innerHTML = cfBarHTML(d); if (h) h.innerHTML = scrByText(d.scr); }
V.consultNew = p => {
  if (p.new) { S.draftConsult = null; delete p.new; }
  if (!S.draftConsult || (p.src && p.src !== S.draftConsult.src && !S.draftConsult.pid)) S.draftConsult = newDraft(p.src || (S.sys === 'preIpd' ? 'ipd' : 'opd'));
  const d = S.draftConsult; if (p.src && p.src !== d.src) { d.src = p.src; if (d.src === 'ipd' && !d.req.setting) d.req.setting = 'inpatient'; }
  draftSync(d);
  const pat = d.pid ? pt(d.pid) : null, ctx = { p: pat, get ods() { return d.req.setting === 'ods'; } };
  d._ods = ctx.ods;
  const opts = Object.values(S.db.P).map(x => `<option value="${x.id}" ${d.pid === x.id ? 'selected' : ''}>${esc(ptName(x))} — HN ${x.hn}</option>`).join('');
  const back = S.role === 'surgeon' ? 'surgHome' : d.src === 'ipd' ? 'preIpd' : 'preOpd';
  /* the day-surgery questions belong to the screening form: show or hide them as soon as the setting changes */
  const reqF = formHTML(SCHEMA.consultReq, d.req, { p: pat }, { id: 'cnew', onChange: () => { if ((d.req.setting === 'ods') !== d._ods) { d._ods = d.req.setting === 'ods'; if (FI.cnpq && $('[data-form="cnpq"]')) rerenderForm(FI.cnpq); } cfRefresh(); } });
  const pqF = pat ? formHTML(SCHEMA.pq, d.scr.ans, ctx, { id: 'cnpq', onChange: () => {
      /* "amended by the clinician" only when an answer really differs from what the patient sent */
      if (d.scr.by === 'patient') { if (JSON.stringify(d.scr.ans) !== d._snap) d.scr.by = 'mixed'; }
      else if (!d.scr.by && !isEmpty(d.scr.ans)) { d.scr.by = 'surgeon'; d.scr.byName = me(); d.scr.at = nowStamp(); }
      cfRefresh(); } }) : '';
  const objF = pat ? formHTML(SCHEMA.scrObj, d.scr.obj, ctx, { id: 'cnobj', onChange: cfRefresh }) : '';
  return `<div class="crumbs"><a href="#" data-go="${back}">${T('ขอปรึกษาก่อนผ่าตัด', 'Pre-op consultation')}</a><span>/</span>${T('ส่งปรึกษาใหม่', 'New request')}</div>
    ${pageHead(T('แบบส่งปรึกษาวิสัญญีก่อนผ่าตัด', 'Pre-op anesthesia consultation request'), T('สำหรับศัลยแพทย์ — แบบคัดกรองต้องครบก่อนจึงส่งได้', 'For surgeons — screening must be complete before the request can be sent.'))}
    <div class="ws"><div class="ws-main">
      <section class="sec"><header class="sec-h"><h3>${T('ที่มาของคำขอและผู้ป่วย', 'Source and patient')} <span class="req">*</span></h3></header><div class="fields">
        <div class="fld"><span class="fl">${T('ส่งจาก', 'Sent from')}</span><div class="fc"><div class="seg"><button class="seg-b ${d.src === 'opd' ? 'on' : ''}" data-go="consultNew" data-src="opd">${T('ผู้ป่วยนอก (OPD)', 'Outpatient (OPD)')}</button><button class="seg-b ${d.src === 'ipd' ? 'on' : ''}" data-go="consultNew" data-src="ipd">${T('ผู้ป่วยใน (IPD)', 'Inpatient (IPD)')}</button></div></div></div>
        <div class="fld"><label class="fl" for="cnew-pid">${T('เลือกผู้ป่วย (ค้นจาก HIS)', 'Select patient (from HIS)')}</label><div class="fc"><select class="in" id="cnew-pid" data-act-change="cnewPid"><option value="">${T('— เลือก —', '— Select —')}</option>${opts}</select></div></div></div></section>
      ${pat ? patientBanner(pat, null) : ''}${reqF}
      ${pat ? `<h2 class="formtitle">${T('แบบคัดกรองก่อนปรึกษาวิสัญญี', 'Screening before the anesthesia consultation')}</h2>
        <section class="card pqbar"><p><b id="cf-scrby">${scrByText(d.scr)}</b></p><p class="small muted">${T('ให้ผู้ป่วยตอบเองผ่าน QR code (ระบบแยก) หรือกรอกแทนผู้ป่วยด้านล่าง คำตอบของผู้ป่วยจะเข้ามาในแบบฟอร์มนี้เองเมื่อส่งแล้ว', 'Let the patient answer through the QR code (separate system), or fill it in below. The patient\'s answers appear in this form once sent.')}</p>
          <div class="btnrow"><button class="btn" data-act="pqQR" data-pid="${d.pid}" data-ods="${d.req.setting === 'ods' ? 1 : 0}">${ico('qr')} ${T('QR code ให้ผู้ป่วยตอบเอง', 'QR code for the patient')}</button><button class="btn ghost" data-act="pqKiosk" data-pid="${d.pid}" data-ods="${d.req.setting === 'ods' ? 1 : 0}">${ico('phone')} ${T('ให้ผู้ป่วยตอบบนเครื่องนี้', 'Patient answers on this device')}</button><button class="btn ghost" data-act="pqRefresh">${T('ดึงคำตอบล่าสุด', 'Fetch latest answers')}</button></div></section>
        ${pqF}${objF}
        <h2 class="formtitle">${T('ผลการคัดกรองและคัดแยก', 'Screening result and triage')}</h2><div id="cf-result" class="cf-result">${cfResultHTML(d)}</div>` : ''}
    </div><aside class="ws-side"><div id="toc-slot" data-for="cnew">${tocHTML(FI.cnew)}</div></aside></div>
    <div class="abar" id="cf-bar">${cfBarHTML(d)}</div>`;
};
function cfValidate(d) {
  if (!d.pid) { toast(T('เลือกผู้ป่วยก่อน', 'Select a patient first'), 'warn'); const s = $('#cnew-pid'); s && s.focus(); return false; }
  const miss = [...formMiss('cnew'), ...formMiss('cnpq'), ...formMiss('cnobj')];
  if (miss.length) { missModal(miss); return false; }
  return true;
}
function cfCreate(d, status) {
  const id = 'PC' + (Math.max(0, ...S.db.consults.map(x => +String(x.id).replace(/\D/g, '') || 0)) + 1);
  const c = normConsult({ id, pid: d.pid, src: d.src, created: nowStamp(), status, from: d.req.surgeon, fromU: S.user.u, service: d.req.service, req: d.req, rep: {}, scr: { ...d.scr, byName: d.scr.byName || me(), at: d.scr.at || nowStamp() }, med: d.med, log: [] });
  if (!c.scr.by) c.scr.by = 'surgeon';
  S.db.consults.push(c); S.draftConsult = null;
  return c;
}
function medQuestion(d) { const ev = medGate(d).tr.ev; return T('ขอประเมินและเตรียมความพร้อมก่อนผ่าตัด ', 'Please assess and optimize before surgery ') + `(${d.req.op || ''}) — ` + ev.force.map(m => tx(m.l) + (m.extra ? ` (${m.extra})` : '')).join('; '); }

/* ---------- consultation detail ---------- */
V.consult = p => {
  const c = S.db.consults.find(x => x.id === p.id); if (!c) return `<p class="empty-msg">${T('ไม่พบคำขอนี้', 'Request not found')}</p>`;
  normConsult(c);
  const pat = pt(c.pid), role = S.role, anes = isAnes(), tr = consultTri(c), sent = SENT_ST.includes(c.status), rr = replyRight(c), g = medGate(c), q = c.req || {};
  const back = role === 'surgeon' ? 'surgHome' : role === 'internist' ? 'medHome' : c.src === 'ipd' ? 'preIpd' : 'preOpd';
  const ctxF = { p: pat, item: c };
  if (rr.can && c.status !== 'answered') {
    if (!c.rep.responder) c.rep.responder = me();
    if (!c.rep.recvAt) c.rep.recvAt = fmtDT(nowStamp());
    if (!c.rep._pf) { c.rep._pf = 1; const a = c.scr.ans; if (!c.rep.fc && a.stairs) c.rep.fc = a.stairs === 'yes' ? 'ge4' : a.stairs === 'no' ? 'lt4' : 'unk'; if (!c.rep.stopbang && !isEmpty(a)) c.rep.stopbang = { ...tr.ev.stop.items }; }
  }
  const reqF = formHTML(SCHEMA.consultReq, q, ctxF, { id: 'creq-' + c.id, ro: true });
  const showRep = anes || role === 'admin' ? sent : ['answered', 'closed'].includes(c.status);
  const repRO = !rr.can && !(canCosign(c));
  const repF = showRep ? formHTML(SCHEMA.consultRep, c.rep, ctxF, { id: 'crep-' + c.id, ro: repRO || c.status === 'closed' }) : '';
  /* action bar */
  let acts = '', state = c.rep.sentAt ? T('ส่งคำตอบเมื่อ ', 'Reply sent ') + fmtDT(c.rep.sentAt) : '';
  if (role === 'surgeon') {
    if (c.status === 'med') acts = `<span class="muted">${T('รออายุรแพทย์ตอบ', 'Waiting for the internist')}</span><button class="btn" data-act="cfPrior" data-id="${c.id}">${T('บันทึกผลปรึกษาที่มีอยู่แล้ว', 'Record an existing result')}</button>`;
    else if (c.status === 'medDone') acts = `<button class="btn pri" data-act="cfForward" data-id="${c.id}">${T('ส่งปรึกษาวิสัญญี', 'Send to anesthesia')}</button>`;
    else if (c.status === 'answered') acts = `<button class="btn pri" data-act="cfClose" data-id="${c.id}">${T('รับทราบและปิดเรื่อง', 'Acknowledge & close')}</button>`;
    else if (c.status !== 'closed') acts = `<span class="muted">${c.status === 'review' ? T('ทีมวิสัญญีตอบแล้ว รอผู้รับรอง', 'Answered — awaiting co-signature') : T('รอทีมวิสัญญีตอบ', 'Waiting for the anesthesia team')}</span>`;
  } else if (role === 'internist') {
    acts = c.status === 'med' ? `<button class="btn pri" data-act="medSend" data-id="${c.id}">${T('ส่งคำตอบถึงศัลยแพทย์', 'Send the reply to the surgeon')}</button>` : `<span class="muted">${T('ตอบแล้ว', 'Answered')}</span>`;
  } else if (anes) {
    if (!sent) acts = `<span class="muted">${T('คำขอนี้ยังไม่ถึงทีมวิสัญญี', 'This request has not reached anesthesia yet')}</span>`;
    else if (canCosign(c)) acts = `<span class="muted small">${T('ตอบโดย', 'Reply by')} ${esc(c.rep.by || '')}</span><button class="btn pri" data-act="cfCosign" data-id="${c.id}">${T('รับรองและส่งคำตอบ', 'Co-sign and send')}</button>`;
    else if (rr.can) acts = `${S.role === 'staff' && c.status !== 'answered' ? `<button class="btn ghost" data-act="cfOverride" data-id="${c.id}">${T('เปลี่ยนเส้นทาง', 'Change route')}</button>` : ''}
      ${['cnra', 'student'].includes(S.role) && c.status !== 'answered' ? `<button class="btn" data-act="cfEscalate" data-id="${c.id}">${T('ส่งต่อวิสัญญีแพทย์', 'Escalate to an anesthesiologist')}</button>` : ''}
      ${c.status === 'pending' ? `<button class="btn" data-act="cfAck" data-id="${c.id}">${T('รับเรื่อง', 'Take this request')}</button>` : ''}
      <button class="btn pri" data-act="cfReply" data-id="${c.id}">${c.status === 'answered' ? T('ส่งคำตอบฉบับแก้ไข', 'Send revised reply') : rr.direct ? T('ส่งคำตอบ', 'Send reply') : T('ส่งคำตอบให้ผู้รับรอง', 'Submit for co-signature')}</button>`;
    else if (c.status === 'review') acts = `<span class="muted">${T('รอผู้รับรองคำตอบ', 'Awaiting co-signature')}</span>`;
    else if (rr.why) acts = `<span class="bad-t">${rr.why}</span>`;
  }
  return `<div class="crumbs"><a href="#" data-go="${back}">${T('ขอปรึกษาก่อนผ่าตัด', 'Pre-op consultation')}</a><span>/</span>${c.id} ${srcPill(c.src)} ${chip(c.status, CSTATUS)} ${urgChip(q.urgency)} ${sent ? routePill(consultRoute(c), true) : ''}</div>
    ${patientBanner(pat, null)}
    <div class="ws"><div class="ws-main">
      <details class="reqbox" ${(anes && sent) || role === 'internist' ? '' : 'open'}><summary><span><b>${T('คำขอจากศัลยแพทย์', 'Surgeon\'s request')}</b> <span class="muted">${esc(c.from)} <span class="sep"></span> ${fmtDT(c.created)}</span></span><span class="muted small">${T('แตะเพื่อดูแบบฟอร์มเต็ม', 'Tap to expand the full form')}</span></summary>${reqF}</details>
      <div class="reqsum"><p><b>${esc(q.op)}</b> ${q.tDate ? `<span class="muted">${T('วันผ่าตัด', 'surgery date')} ${fmtDate(q.tDate)}</span>` : ''}</p><p class="q">${esc(q.q)}</p></div>
      ${timelineHTML(c)}
      ${typeof cf7FlowHTML === 'function' ? cf7FlowHTML(c) : ''}
      ${scrPanelHTML(c, false)}
      ${medBlockHTML(c)}
      ${sent || anes || role === 'admin' ? triBlockHTML(c, tr) : ''}
      ${g.need && g.emergency && sent ? `<div class="ds warn"><p class="small">${T('คำขอด่วนมาก: ข้ามขั้นปรึกษาอายุรแพทย์ — พิจารณาปรึกษาควบคู่กัน', 'Emergency: the internist step was skipped — consider a parallel consultation.')}</p></div>` : ''}
      ${showRep ? `<h2 class="formtitle">${T('การตอบปรึกษาโดยทีมวิสัญญี', 'Anesthesia team reply')}</h2>${c.rep.cosign ? `<p class="small ok-t">${T('รับรองโดย', 'Co-signed by')} ${esc(c.rep.cosign)}</p>` : ''}${c.status === 'review' ? `<div class="ds warn"><p class="small">${T('คำตอบโดย', 'Reply by')} <b>${esc(c.rep.by || '')}</b> — ${T('รอผู้รับรองก่อนส่งถึงศัลยแพทย์', 'awaiting a co-signature before it reaches the surgeon')}</p></div>` : ''}${repF}` : ''}
    </div><aside class="ws-side">${showRep ? `<div id="toc-slot" data-for="crep-${c.id}">${tocHTML(FI['crep-' + c.id])}</div>` : ''}</aside></div>
    <div class="abar"><span id="savestate" class="savestate">${state}</span><div class="abar-r">${acts}</div></div>`;
};

/* ---------- lists ---------- */
const tabBtn = (view, tab, cur, label, n) => `<button class="seg-b ${cur === tab ? 'on' : ''}" data-go="${view}" data-tab="${tab}">${label}${n != null ? ` <em>${n}</em>` : ''}</button>`;
function myTurn(c) {
  const route = consultRoute(c), r = S.role;
  if (c.status === 'review') return canCosign(c);
  if (!['pending', 'ack'].includes(c.status)) return false;
  return r === 'staff' || r === 'resident' ? true : route === 'na';
}
function anesList(src, view, p) {
  const all = S.db.consults.filter(c => normConsult(c).src === src).sort(byNewest), tab = p.tab || 'mine';
  const open = all.filter(c => ['pending', 'ack', 'review'].includes(c.status));
  const sets = { mine: open.filter(myTurn), open, wait: all.filter(c => ['med', 'medDone'].includes(c.status)), done: all.filter(c => ['answered', 'closed'].includes(c.status)), all };
  return `<div class="filters"><div class="seg">${tabBtn(view, 'mine', tab, T('งานของฉัน', 'For me'), sets.mine.length)}${tabBtn(view, 'open', tab, T('รอตอบทั้งหมด', 'All open'), sets.open.length)}${tabBtn(view, 'wait', tab, T('รอผลอายุรแพทย์', 'With internist'), sets.wait.length)}${tabBtn(view, 'done', tab, T('ตอบแล้ว', 'Answered'))}${tabBtn(view, 'all', tab, T('ทั้งหมด', 'All'))}</div></div>
    ${tab === 'mine' && !isAnes() ? `<p class="muted small">${T('บัญชีนี้ดูได้อย่างเดียว', 'This account is read-only here.')}</p>` : ''}${cardList(sets[tab] || all)}`;
}
V.preIpd = p => `${pageHead(T('ปรึกษาก่อนผ่าตัด — ผู้ป่วยใน (IPD)', 'Pre-op consultations — inpatients (IPD)'), T('คำขอจากหอผู้ป่วย: วิสัญญีพยาบาลรับได้เมื่อ ASA เบื้องต้น 1–2 และไม่มีความต้องการพิเศษ', 'Requests from the wards: a nurse anesthetist may take those with preliminary ASA 1–2 and no special requirement.'))}${anesList('ipd', 'preIpd', p)}`;
V.consults = p => {
  if (S.role === 'surgeon') return V.surgHome(p);
  if (S.role === 'internist') return V.medHome(p);
  const tab = p.tab || 'pending'; let list = S.db.consults.slice().sort(byNewest);
  if (tab === 'pending') list = list.filter(c => ['pending', 'ack', 'review'].includes(c.status));
  if (tab === 'answered') list = list.filter(c => ['answered', 'closed'].includes(c.status));
  return `${pageHead(T('ขอปรึกษาก่อนผ่าตัด (ทั้ง OPD และ IPD)', 'Pre-op consultations (OPD and IPD)'), T('ศัลยแพทย์ส่งข้อมูลการผ่าตัดและผู้ป่วย ทีมวิสัญญีตอบกลับพร้อมคำแนะนำ', 'Surgeons send surgery and patient details; the anesthesia team replies with recommendations.'))}
    <div class="filters"><div class="seg">${tabBtn('consults', 'pending', tab, T('รอตอบ', 'Awaiting reply'))}${tabBtn('consults', 'answered', tab, T('ตอบแล้ว', 'Answered'))}${tabBtn('consults', 'all', tab, T('ทั้งหมด', 'All'))}</div></div>${cardList(list)}`;
};
V.surgHome = p => {
  const mine = S.db.consults.filter(c => normConsult(c) && (S.role !== 'surgeon' || myConsult(c))).sort(byNewest), tab = p.tab || 'todo';
  const sets = { todo: mine.filter(c => ['med', 'medDone', 'answered'].includes(c.status)), wait: mine.filter(c => ['pending', 'ack', 'review'].includes(c.status)), done: mine.filter(c => c.status === 'closed'), all: mine };
  return `${pageHead(T('คำขอปรึกษาวิสัญญีก่อนผ่าตัดของฉัน', 'My pre-op anesthesia consultation requests'), T('ส่งคำขอจาก OPD หรือ IPD — แบบคัดกรองต้องครบ และต้องมีผลปรึกษาอายุรแพทย์ก่อนเมื่อมีข้อบ่งชี้', 'Send from OPD or IPD — screening must be complete, and an internist result comes first when a trigger is present.'),
      `<button class="btn pri" data-go="consultNew" data-src="opd" data-new="1">+ ${T('ส่งปรึกษาจาก OPD', 'New from OPD')}</button><button class="btn pri" data-go="consultNew" data-src="ipd" data-new="1">+ ${T('ส่งปรึกษาจาก IPD', 'New from IPD')}</button>`)}
    <div class="filters"><div class="seg">${tabBtn('surgHome', 'todo', tab, T('รอท่านดำเนินการ', 'Need your action'), sets.todo.length)}${tabBtn('surgHome', 'wait', tab, T('รอทีมวิสัญญี', 'With anesthesia'), sets.wait.length)}${tabBtn('surgHome', 'done', tab, T('ปิดแล้ว', 'Closed'))}${tabBtn('surgHome', 'all', tab, T('ทั้งหมด', 'All'), sets.all.length)}</div></div>${cardList(sets[tab] || mine)}`;
};
V.medHome = p => {
  const all = S.db.consults.filter(c => normConsult(c).med.status === 'req' || c.med.status === 'done').sort(byNewest), tab = p.tab || 'todo';
  const sets = { todo: all.filter(c => c.med.status === 'req'), done: all.filter(c => c.med.status === 'done') };
  return `${pageHead(T('คำขอปรึกษาอายุรกรรมก่อนผ่าตัด', 'Pre-op medicine consultations'), T('คำขอที่แบบคัดกรองกำหนดให้พบอายุรแพทย์ก่อนส่งปรึกษาวิสัญญี', 'Requests that screening sent to an internist before the anesthesia consultation'))}
    <div class="filters"><div class="seg">${tabBtn('medHome', 'todo', tab, T('รอตอบ', 'Awaiting reply'), sets.todo.length)}${tabBtn('medHome', 'done', tab, T('ตอบแล้ว', 'Answered'), sets.done.length)}</div></div>${cardList(sets[tab] || all)}`;
};

/* ---------- actions ---------- */
const cById = id => S.db.consults.find(x => x.id === id);
function priorModal(onSave) {
  modal({ title: T('บันทึกผลปรึกษาอายุรแพทย์ที่มีอยู่แล้ว', 'Record an existing internist result'),
    body: `<p class="small muted">${T(`ใช้ได้เมื่อผลไม่เก่ากว่า ${MED_PRIOR_DAYS} วัน และอาการไม่เปลี่ยนแปลง`, `Valid when no older than ${MED_PRIOR_DAYS} days and the condition has not changed.`)}</p>
      <label class="fl" for="pr-date">${T('วันที่ปรึกษา', 'Date of the consultation')}</label><input class="in" id="pr-date" type="date" max="${TODAY}">
      <label class="fl" for="pr-doc">${T('อายุรแพทย์', 'Internist')}</label><input class="in" id="pr-doc" autocomplete="off">
      <label class="fl" for="pr-fit">${T('สรุปความเห็น', 'Conclusion')}</label><select class="in" id="pr-fit">${MED_FIT.map(opt).map(o => `<option value="${o.v}">${esc(o.l)}</option>`).join('')}</select>
      <label class="fl" for="pr-sum">${T('สรุปคำแนะนำ', 'Summary of the advice')}</label><textarea class="in" id="pr-sum" rows="3"></textarea><p id="pr-err" class="bad-t small" role="alert"></p>`,
    actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึก', 'Save'), kind: 'pri', fn: () => {
      const date = $('#pr-date').value, doc = $('#pr-doc').value.trim(), sum = $('#pr-sum').value.trim(), err = m => { $('#pr-err').textContent = m; return false; };
      if (!date || !doc || !sum) return err(T('กรอกวันที่ ชื่ออายุรแพทย์ และสรุปคำแนะนำ', 'Enter the date, the internist and a summary'));
      if (daysSince(date) > MED_PRIOR_DAYS) return err(T(`ผลเก่ากว่า ${MED_PRIOR_DAYS} วัน — ต้องส่งปรึกษาใหม่`, `Older than ${MED_PRIOR_DAYS} days — send a new consultation`));
      if (daysSince(date) < 0) return err(T('วันที่อยู่ในอนาคต', 'The date is in the future'));
      onSave({ date, doc, fit: $('#pr-fit').value, sum });
    } }] });
}
Object.assign(ACTS, {
  cfImportProbs: () => { const d = S.draftConsult, ev = medGate(d).tr.ev; d.req.comorbid = [...new Set([...(d.req.comorbid || []), ...ev.probs])]; toast(T('เพิ่มรายการปัญหาแล้ว', 'Problems added'), 'ok'); S.keepScroll = true; render(); },
  cfSubmit: b => {
    const d = S.draftConsult; if (!cfValidate(d)) return;
    const g = medGate(d); if (g.need && !g.ok) { toast(T('ต้องปรึกษาอายุรแพทย์ก่อน', 'An internist must be consulted first'), 'warn'); return; }
    if (g.need && g.emergency && d.med.status === 'none') d.med = { status: 'bypass' };
    const tr = g.tr, c = cfCreate(d, 'pending');
    cLog(c, `ส่งปรึกษาวิสัญญี (${c.src.toUpperCase()}) — ASA เบื้องต้น ${tr.asa}, ${tr.route === 'md' ? 'วิสัญญีแพทย์' : 'วิสัญญีพยาบาลรับได้'}`, `Sent to anesthesia (${c.src.toUpperCase()}) — preliminary ASA ${tr.asa}, ${tr.route === 'md' ? 'anesthesiologist' : 'nurse anesthetist may take it'}`);
    toast(tr.route === 'md' ? T('ส่งปรึกษาแล้ว — ถึงวิสัญญีแพทย์', 'Sent — routed to an anesthesiologist') : T('ส่งปรึกษาแล้ว — วิสัญญีพยาบาลรับได้', 'Sent — a nurse anesthetist may take it'), 'ok'); go_('consult', { id: c.id });
  },
  cfSendMed: () => {
    const d = S.draftConsult; if (!cfValidate(d)) return;
    modal({ title: T('ส่งปรึกษาอายุรแพทย์', 'Send to an internist'), body: `<label class="fl" for="mq">${T('คำถามถึงอายุรแพทย์', 'Question for the internist')}</label><textarea class="in" id="mq" rows="5">${esc(medQuestion(d))}</textarea><p class="small muted">${T('คำขอจะถูกบันทึกและรอผลอายุรแพทย์ เมื่อได้ผลแล้วท่านส่งปรึกษาวิสัญญีต่อได้ทันที', 'The request is saved and waits for the internist; once answered you can send it on to anesthesia.')}</p>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('ส่งปรึกษา', 'Send'), kind: 'pri', fn: () => {
        d.med = { status: 'req', reqAt: nowStamp(), reqBy: me(), q: $('#mq').value.trim(), why: medGate(d).tr.ev.force.map(m => m.id) };
        const c = cfCreate(d, 'med'); cLog(c, 'บันทึกคำขอและส่งปรึกษาอายุรแพทย์ก่อน', 'Request saved; internist consulted first');
        toast(T('ส่งปรึกษาอายุรแพทย์แล้ว', 'Sent to the internist'), 'ok'); go_('consult', { id: c.id });
      } }] });
  },
  cfPrior: b => {
    const c = b.dataset.id ? cById(b.dataset.id) : null, d = c || S.draftConsult;
    priorModal(pr => {
      d.med = { ...(d.med || {}), status: 'prior', prior: pr };
      if (c) { c.status = 'medDone'; cLog(c, `บันทึกผลปรึกษาอายุรแพทย์ที่มีอยู่แล้ว (${pr.doc})`, `Recorded an existing internist result (${pr.doc})`); }
      toast(T('บันทึกผลแล้ว — ส่งปรึกษาวิสัญญีได้', 'Saved — the anesthesia consult can be sent'), 'ok'); S.keepScroll = true; render();
    });
  },
  cfForward: b => {
    const c = cById(b.dataset.id), g = medGate(c), fit = c.med.status === 'done' ? c.med.rep.fit : (c.med.prior || {}).fit, send = () => {
      c.status = 'pending'; const tr = g.tr; cLog(c, `ส่งปรึกษาวิสัญญี — ASA เบื้องต้น ${tr.asa}, ${tr.route === 'md' ? 'วิสัญญีแพทย์' : 'วิสัญญีพยาบาลรับได้'}`, `Sent to anesthesia — preliminary ASA ${tr.asa}, ${tr.route === 'md' ? 'anesthesiologist' : 'nurse anesthetist may take it'}`);
      toast(T('ส่งปรึกษาวิสัญญีแล้ว', 'Sent to anesthesia'), 'ok'); go_('consult', { id: c.id }); };
    if (!g.ok) { toast(T('ยังไม่มีผลปรึกษาอายุรแพทย์ที่ใช้ได้', 'No valid internist result yet'), 'warn'); return; }
    if (['opt', 'no'].includes(fit)) modal({ tone: 'warn', title: T('อายุรแพทย์แนะนำให้เตรียมผู้ป่วยก่อน', 'The internist advises optimizing first'), body: `<p>${esc(optLabel(MED_FIT, fit))}</p><p>${T('ยืนยันส่งปรึกษาวิสัญญีตอนนี้หรือไม่', 'Send to anesthesia now anyway?')}</p>`, actions: [{ label: T('ยังไม่ส่ง', 'Not yet'), kind: 'ghost' }, { label: T('ส่งปรึกษาวิสัญญี', 'Send to anesthesia'), kind: 'pri', fn: send }] });
    else send();
  },
  cfClose: b => { const c = cById(b.dataset.id); c.status = 'closed'; cLog(c, 'ศัลยแพทย์รับทราบและปิดเรื่อง', 'Surgeon acknowledged and closed'); toast(T('ปิดเรื่องแล้ว', 'Consultation closed'), 'ok'); go_('surgHome', { tab: 'done' }); },
  medSend: b => {
    const c = cById(b.dataset.id), miss = formMiss('mrep-' + c.id); if (miss.length) { missModal(miss); return; }
    c.med.status = 'done'; c.med.repAt = nowStamp(); c.med.repBy = me(); c.status = 'medDone';
    cLog(c, `อายุรแพทย์ตอบปรึกษา: ${optLabel(MED_FIT, c.med.rep.fit)}`, `Internist replied: ${optLabel(MED_FIT, c.med.rep.fit)}`);
    toast(T('ส่งคำตอบถึงศัลยแพทย์แล้ว', 'Reply sent to the surgeon'), 'ok'); go_('medHome', { tab: 'done' });
  },
  cfAck: b => { const c = cById(b.dataset.id); if (!replyRight(c).can) return; c.status = 'ack'; c.owner = me(); c.rep.recvAt = fmtDT(nowStamp()); cLog(c, 'รับเรื่อง', 'Took the request'); toast(T('รับเรื่องแล้ว แจ้งศัลยแพทย์', 'Taken — the surgeon is notified'), 'ok'); S.keepScroll = true; render(); },
  cfReply: b => {
    const c = cById(b.dataset.id), rr = replyRight(c); if (!rr.can) { toast(rr.why || T('ไม่มีสิทธิ์ตอบคำขอนี้', 'You cannot reply to this request'), 'warn'); return; }
    const miss = formMiss('crep-' + c.id); if (miss.length) { missModal(miss); return; }
    if (['cnra', 'student'].includes(S.role) && (+c.rep.asa >= 3 || c.rep.aw === 'difficult')) {
      modal({ tone: 'warn', title: T('ต้องส่งต่อวิสัญญีแพทย์', 'This must go to an anesthesiologist'), body: `<p>${T('ท่านประเมินได้ ASA ≥ 3 หรือคาดว่าใส่ท่อช่วยหายใจยาก ซึ่งเกินเกณฑ์ที่วิสัญญีพยาบาลตอบปรึกษาเองได้', 'Your assessment gives ASA ≥ 3 or a predicted difficult airway — beyond what a nurse anesthetist may answer alone.')}</p>`,
        actions: [{ label: T('กลับไปแก้ไข', 'Back'), kind: 'ghost' }, { label: T('ส่งต่อวิสัญญีแพทย์', 'Escalate'), kind: 'pri', fn: () => escalate(c, +c.rep.asa >= 3 ? `ASA ${c.rep.asa}` : T('คาดว่าใส่ท่อช่วยหายใจยาก', 'Predicted difficult airway')) }] });
      return;
    }
    c.rep.by = me(); c.rep.byU = S.user.u; c.rep.byLv = S.role; c.owner = c.owner || me();
    if (rr.direct) { c.status = 'answered'; c.rep.sentAt = nowStamp(); cLog(c, 'ส่งคำตอบถึงศัลยแพทย์', 'Reply sent to the surgeon'); toast(T('ส่งคำตอบถึงศัลยแพทย์แล้ว', 'Reply sent to the surgeon'), 'ok'); }
    else { c.status = 'review'; cLog(c, 'ส่งคำตอบให้ผู้รับรอง', 'Reply submitted for co-signature'); toast(T('ส่งคำตอบแล้ว — รอผู้รับรอง', 'Submitted — awaiting co-signature'), 'ok'); }
    go_(c.src === 'ipd' ? 'preIpd' : 'preOpd', { tab: 'open' });
  },
  cfCosign: b => { const c = cById(b.dataset.id); if (!canCosign(c)) return; const miss = formMiss('crep-' + c.id); if (miss.length) { missModal(miss); return; }
    c.rep.cosign = me(); c.status = 'answered'; c.rep.sentAt = nowStamp(); cLog(c, 'รับรองและส่งคำตอบถึงศัลยแพทย์', 'Co-signed and sent to the surgeon'); toast(T('รับรองและส่งคำตอบแล้ว', 'Co-signed and sent'), 'ok'); S.keepScroll = true; render(); },
  cfEscalate: b => {
    const c = cById(b.dataset.id);
    modal({ title: T('ส่งต่อวิสัญญีแพทย์', 'Escalate to an anesthesiologist'), body: `<label class="fl" for="esc-r">${T('เหตุผล', 'Reason')}</label><textarea class="in" id="esc-r" rows="3" placeholder="${T('เช่น ประเมินแล้วเป็น ASA 3, คาดว่าใส่ท่อยาก, ต้องการคำแนะนำเรื่องยา', 'e.g. assessed as ASA 3, predicted difficult airway, medication advice needed')}"></textarea><p class="small muted">${T('บันทึกที่กรอกไว้จะยังอยู่ในแบบตอบปรึกษา', 'What you have entered stays in the reply form.')}</p>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('ส่งต่อ', 'Escalate'), kind: 'pri', fn: () => { const r = $('#esc-r').value.trim(); if (!r) return false; escalate(c, r); } }] });
    setTimeout(() => $('#esc-r') && $('#esc-r').focus(), 40);
  },
  cfOverride: b => {
    const c = cById(b.dataset.id), cur = consultRoute(c);
    modal({ title: T('เปลี่ยนเส้นทางผู้รับปรึกษา', 'Change who takes this request'), body: `<p>${T('ปัจจุบัน', 'Now')}: ${routePill(cur)}</p><label class="fl" for="ov-r">${T('เปลี่ยนเป็น', 'Change to')}</label><select class="in" id="ov-r"><option value="na" ${cur === 'md' ? 'selected' : ''}>${T('วิสัญญีพยาบาลรับได้', 'Nurse anesthetist may take it')}</option><option value="md" ${cur === 'na' ? 'selected' : ''}>${T('ต้องปรึกษาวิสัญญีแพทย์', 'Anesthesiologist required')}</option></select><label class="fl" for="ov-t">${T('เหตุผล', 'Reason')}</label><textarea class="in" id="ov-t" rows="2"></textarea>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึก', 'Save'), kind: 'pri', fn: () => { const r = $('#ov-t').value.trim(); if (!r) return false; c.tri.ovr = { route: $('#ov-r').value, by: me(), at: nowStamp(), reason: r }; cLog(c, `วิสัญญีแพทย์เปลี่ยนเส้นทางเป็น ${c.tri.ovr.route === 'md' ? 'วิสัญญีแพทย์' : 'วิสัญญีพยาบาล'}: ${r}`, `Route changed to ${c.tri.ovr.route === 'md' ? 'anesthesiologist' : 'nurse anesthetist'}: ${r}`); S.keepScroll = true; render(); } }] });
  }
});
function escalate(c, reason) {
  c.tri.ovr = { route: 'md', by: me(), at: nowStamp(), reason, esc: true }; c.status = 'pending'; c.owner = null;
  cLog(c, `ส่งต่อวิสัญญีแพทย์: ${reason}`, `Escalated to an anesthesiologist: ${reason}`);
  toast(T('ส่งต่อวิสัญญีแพทย์แล้ว', 'Escalated to an anesthesiologist'), 'ok'); go_(c.src === 'ipd' ? 'preIpd' : 'preOpd', { tab: 'open' });
}
