/* ===== v7 — Pictures for the risk scores, the pathways and the patient's own trends before surgery =====
   Every band, cut-off and percentage drawn here is read from the same constant the sentence under the score uses
   (STOPBANG_BANDS, APFEL_PCT, POVOC_PCT, RCRI_RATE, the DASI cut-off of 34). A picture never adds a number of its own. */
const SC7 = {
  stopbang(f, v, tot, done, ip) {
    if (!Object.keys(v || {}).length) return '';
    const segs = STOPBANG_BANDS.map(b => ({ to: b.to, l: tx(b.l), tone: b.tone })), inBand = segs.find(s => tot <= s.to) || segs[segs.length - 1];
    /* the second scoring rule can call 3–4 points "high": the number stays where it is on the bar, and the picture says so in words */
    const second = ip && ip.tone === 'bad' && inBand.tone !== 'bad';
    return fgGauge({ min: 0, max: f.max, int: true, v: tot, label: 'STOP-BANG', segs, says: second ? T('เสี่ยงสูงตามเกณฑ์ข้อที่สอง', 'high risk by the second rule') : '',
      note: (second ? T('คะแนนรวมอยู่ในช่วงปานกลาง แต่จัดเป็นเสี่ยงสูง เพราะตอบใช่ ≥ 2 ข้อใน S-T-O-P ร่วมกับเพศชาย หรือ BMI > 35 หรือรอบคอ ≥ 40 ซม. ', 'The total falls in the intermediate band, but the patient counts as high risk: ≥ 2 STOP items together with male sex, BMI > 35 or neck ≥ 40 cm. ') : '') + (done ? '' : T('ยังตอบไม่ครบ ตำแหน่งบนแถบอาจสูงขึ้นได้อีก', 'Not all items are answered yet; the mark can still move up.')) });
  },
  apfel(f, v, tot, done, ip) {
    if (!ip) return '';
    return fgCols(APFEL_PCT.map((p, i) => ({ l: String(i), v: p })), tot, { unit: '%', label: T('โอกาสเกิด PONV ตามจำนวนปัจจัยเสี่ยง', 'PONV risk by number of risk factors'), xLabel: T('จำนวนปัจจัยเสี่ยง (ข้อ) — แท่ง = โอกาสเกิด PONV โดยประมาณ', 'Number of risk factors — bars = approximate risk of PONV') });
  },
  povoc(f, v, tot, done) {
    if (!done) return '';
    return fgCols(POVOC_PCT.map((p, i) => ({ l: String(i), v: p })), tot, { unit: '%', label: T('โอกาสอาเจียนหลังผ่าตัดในเด็กตามจำนวนปัจจัยเสี่ยง', 'Risk of post-operative vomiting in children by number of risk factors'), xLabel: T('จำนวนปัจจัยเสี่ยง (ข้อ) — แท่ง = โอกาสอาเจียนหลังผ่าตัดโดยประมาณ', 'Number of risk factors — bars = approximate risk of vomiting') });
  },
  rcri(f, v, tot) {
    if (!Object.keys(v || {}).length) return '';
    return fgCols(RCRI_RATE.map((p, i) => ({ l: i === 3 ? '≥ 3' : String(i), v: p })), Math.min(3, tot), { unit: '%', dp: 1, label: T('อัตราเหตุการณ์ทางหัวใจใน 30 วันตามคะแนน RCRI', '30-day cardiac event rate by RCRI'),
      groups: [{ from: 0, to: 1, l: T('≤ 1: ไม่เข้าเกณฑ์ elevated', '≤ 1: not elevated'), tone: 'ok' }, { from: 2, to: 3, l: T('> 1: elevated risk', '> 1: elevated risk'), tone: 'warn' }],
      xLabel: T('คะแนน RCRI — แท่ง = อัตราเสียชีวิต MI หรือ cardiac arrest ใน 30 วัน (pooled; CCS 2017, ESC 2022) · เส้นแบ่ง elevated ตาม AHA/ACC', 'RCRI score — bars = pooled 30-day rate of death, MI or cardiac arrest (CCS 2017, ESC 2022) · the "elevated" split is AHA/ACC\'s') });
  },
  dasi(f, v, tot, done) {
    if (!Object.keys(v || {}).length) return '';
    return fgGauge({ min: 0, max: f.max, v: Math.round(tot * 100) / 100, label: 'DASI', segs: [{ to: 34, l: T('ต่ำ (≤ 34)', 'Poor (≤ 34)'), tone: 'warn' }, { to: f.max, l: T('เพียงพอ (> 34)', 'Adequate (> 34)'), tone: 'ok' }],
      note: done ? '' : T('ยังตอบไม่ครบ คะแนนอาจสูงขึ้นได้อีก', 'Not all items are answered yet; the score can still rise.') });
  }
};
function sc7FigHTML(f, v, tot, done, ip) {
  const fn = SC7[f.k]; if (!fn) return '';
  let body = ''; try { body = fn(f, v || {}, tot, done, ip); } catch (e) { return ''; }      /* a picture must never take the score down with it */
  return body ? `<div class="sc7">${body}</div>` : '';
}

/* ---------- cardiac evaluation: where this patient is on the stepwise path ----------
   cv7State() repeats the tests of cvRecHTML() (helpers-cv.js) and nothing else; tests/risk7.test.js runs both over a grid of
   patients and checks that they always end at the same step. */
function cv7State(r, c) {
  const pc = procOf(r) || {};
  if (pc.cardiac) return { end: 'cardiac' };
  const urg = r.urg; if (!urg) return { end: 'none' };
  const active = (r.active || []).filter(x => x !== 'Normal'), mods = (r.mods || []).filter(x => x !== 'Normal'), low = pc.risk === 'low';
  const rv = r.rcri && Object.keys(r.rcri).length ? r.rcri : null, rcri = rv ? scoreTotal(SCORES.rcri, rv) : null, rDone = !!rv && scoreDone(SCORES.rcri, rv);
  const calc = num(r.cvCalc), aub = num(r.cvAub), tool = calc != null || aub != null;
  const aha = (rcri != null && rcri > 1) || (calc != null && calc >= 1) || (aub != null && aub >= 2), app = !aha && !tool && (pc.risk === 'high' || rcri === 1), elevated = !low && (aha || app);
  const dv = r.dasi && Object.keys(r.dasi).length ? Math.round(scoreTotal(SCORES_DASI, r.dasi) * 100) / 100 : null, good = r.mets === 'ge4' || (dv != null && dv > 34);
  const bnp = num(r.bnp), nt = num(r.ntprobnp), npKnown = bnp != null || nt != null, npHigh = (bnp != null && bnp > 92) || (nt != null && nt >= 300);
  const end = urg === 'emergency' ? 'emergency' : active.length && urg !== 'urgent' ? 'defer' : low ? 'low' : (!aha && !app && !tool && !rDone) ? 'need3' : !elevated ? 'proceed3' : good ? 'proceed5' : !npKnown ? 'need6' : npHigh ? 'team6' : 'proceed6';
  return { end, urg, active, mods, low, risk: pc.risk || '', rcri, calc, aub, aha, app, elevated, dv, mets: r.mets || '', good, bnp, nt, npHigh };
}
function cv7FlowHTML(r, c) {
  const s = cv7State(r, c); if (s.end === 'cardiac' || s.end === 'none') return '';
  const e = s.end, order = ['emergency', 'defer', 'low', 'need3', 'proceed3', 'proceed5', 'need6', 'team6', 'proceed6'];
  /* how far the path got: step 1 = emergency, 2 = acute condition, 3 = risk, 5 = functional capacity, 6 = natriuretic peptide */
  const reach = { emergency: 1, defer: 2, low: 3, need3: 3, proceed3: 3, proceed5: 5, need6: 6, team6: 6, proceed6: 6 }[e];
  const st = (n, sideEnds, waits) => reach < n ? 'off' : reach > n ? 'go' : sideEnds.includes(e) ? 'side' : waits.includes(e) ? 'now' : 'go';
  const urgL = optLabel(SEC_CV.f.find(f => f.k === 'urg').o, s.urg), who = T('ผู้ป่วยรายนี้', 'This patient');
  const riskV = [s.risk ? T(`การผ่าตัดความเสี่ยง${tx(CV_TIER[s.risk])}`, `${tx(CV_TIER[s.risk])}-risk surgery`) : '', s.rcri != null ? `RCRI ${s.rcri}` : '', s.calc != null ? `calculator ${s.calc}%` : '', s.aub != null ? `AUB-HAS2 ${s.aub}` : ''].filter(Boolean).join(' · ');
  const fcV = [s.mets ? optLabel(SEC_CV.f.find(f => f.k === 'mets').o, s.mets) : '', s.dv != null ? `DASI ${s.dv}` : ''].filter(Boolean).join(' · ');
  const npV = [s.bnp != null ? `BNP ${s.bnp}` : '', s.nt != null ? `NT-proBNP ${s.nt}` : ''].filter(Boolean).join(' · ');
  const steps = [
    { n: 1, q: T('ผ่าตัดฉุกเฉินหรือไม่', 'Is it emergency surgery?'), v: `${who}: ${esc(urgL)}`, side: { a: T('ใช่', 'Yes'), t: T('ผ่าตัดได้เลยโดยไม่ต้องตรวจหัวใจเพิ่ม', 'Proceed to surgery without further cardiac testing') }, go: T('ไม่ใช่', 'No'), st: st(1, ['emergency'], []) },
    { n: 2, q: T('มีภาวะหัวใจเฉียบพลันหรือไม่', 'Is there an acute cardiac condition?'), v: reach >= 2 ? `${who}: ${s.active.length ? s.active.map(esc).join(', ') + (s.urg === 'urgent' ? T(' — ผ่าตัด urgent: รักษาควบคู่กันและตัดสินใจในทีมสหสาขา', ' — urgent surgery: treat in parallel and decide in the team') : '') : T('ไม่มี', 'none')}` : '',
      side: { a: T('มี (และไม่ใช่ผ่าตัด urgent)', 'Yes (and surgery is not urgent)'), t: T('เลื่อนการผ่าตัดและแก้ไขภาวะหัวใจก่อน', 'Defer surgery and stabilize first'), kind: 'exit' }, go: T('ไม่มี หรือผ่าตัด urgent', 'No, or urgent surgery'), st: st(2, ['defer'], []) },
    { n: 3, q: T('การผ่าตัดความเสี่ยงต่ำ หรือไม่เข้าเกณฑ์ elevated risk หรือไม่', 'Low-risk procedure, or not at elevated risk?'), v: reach >= 3 ? `${who}: ${riskV || T('ยังไม่มีข้อมูล', 'no data yet')}${e === 'need3' ? T(' — ทำ RCRI ให้ครบ หรือกรอกผล calculator', ' — complete RCRI or enter a calculator result') : s.app ? T(' — elevated ตามเกณฑ์คัดกรองของระบบ', ' — elevated by this app\'s screening rule') : ''}` : T('elevated = RCRI > 1 หรือ calculator ≥ 1%', 'elevated = RCRI > 1 or calculator ≥ 1%'),
      side: { a: T('ใช่', 'Yes'), t: T('ผ่าตัดได้', 'Proceed'), d: T('การผ่าตัดความเสี่ยงต่ำ: ไม่แนะนำการตรวจหัวใจเป็นกิจวัตร', 'low-risk procedure: routine cardiac testing is not recommended') }, go: T('elevated risk', 'Elevated risk'), st: st(3, ['low', 'proceed3'], ['need3']) },
    { n: 5, q: T('Functional capacity เพียงพอหรือไม่ (≥ 4 METs หรือ DASI > 34)', 'Is functional capacity adequate (≥ 4 METs or DASI > 34)?'), v: reach >= 5 ? `${who}: ${esc(fcV) || T('ยังไม่ได้ประเมิน (ถือว่าไม่ทราบ)', 'not assessed (taken as unknown)')}` : '',
      side: { a: T('เพียงพอ', 'Adequate'), t: T('ผ่าตัดได้ ไม่ต้องทำ stress test', 'Proceed without stress testing') }, go: T('ต่ำหรือไม่ทราบ → ตรวจ BNP/NT-proBNP', 'Poor or unknown → check BNP/NT-proBNP'), st: st(5, ['proceed5'], []) },
    { n: 6, q: T('BNP/NT-proBNP ปกติหรือไม่ (สูง = BNP > 92 หรือ NT-proBNP ≥ 300 ng/L)', 'Is BNP/NT-proBNP normal (high = BNP > 92 or NT-proBNP ≥ 300 ng/L)?'), v: reach >= 6 ? `${who}: ${npV || T('ยังไม่มีผล', 'no result yet')}` : '',
      side: { a: T('ปกติ', 'Normal'), t: T('ผ่าตัดได้ ไม่ต้องตรวจหัวใจเพิ่ม', 'Proceed without further cardiac testing') }, go: T('สูง', 'High'), st: st(6, ['proceed6'], ['need6']) },
    { end: T('ปรึกษาทีมสหสาขา', 'Team discussion'), d: T('ทำ stress test หรือ coronary CTA เฉพาะเมื่อผลจะเปลี่ยนการรักษา', 'stress test or coronary CTA only if it would change management'), kind: 'warn', st: e === 'team6' ? 'now' : 'off' }
  ];
  const sum = cv7Sum(e);
  return fgFold(T('เส้นทางการประเมินของผู้ป่วยรายนี้', 'This patient\'s path through the evaluation'), `<p class="fg-h">${T('สรุป', 'In short')}: ${sum}</p>${fgSteps(steps, { label: T('ลำดับขั้นการประเมินหัวใจก่อนผ่าตัด', 'Stepwise cardiac evaluation before surgery') })}
    ${s.mods.length ? `<p class="fgg-note">${ico('info')} ${T('ขั้นที่ 4 (ปัจจัยเสริมความเสี่ยง) ไม่ใช่ทางแยก จึงไม่อยู่ในภาพ — ของผู้ป่วยรายนี้', 'Step 4 (risk modifiers) is not a fork, so it is not in the picture — this patient has')}: ${s.mods.map(esc).join(', ')} ${T('ดูคำแนะนำด้านล่าง', '(see the advice below)')}</p>` : ''}`,
    { id: 'cv7', open: window.innerWidth > 760 ? (S.fold7 || {}).cv7 !== false : (S.fold7 || {}).cv7 === true, ic: 'chartl', kind: 'chart', src: `${AHA_SRC}`, note: T('ภาพสรุปเฉพาะทางแยกหลัก รายละเอียดและระดับคำแนะนำอยู่ในข้อความด้านล่าง', 'the picture shows the main forks only; the detail and the classes of recommendation are in the text below') });
}
/* folding figures remember what the reader chose (per figure id) */
document.addEventListener('toggle', e => { const el = e.target; if (!el || !el.matches || !el.matches('details[data-fold]') || /^cr-/.test(el.dataset.fold)) return; (S.fold7 = S.fold7 || {})[el.dataset.fold] = el.open; }, true);

/* ---------- consultation pathway: the same five steps as the rules page, with this request's own route ---------- */
function cf7FlowHTML(c) {
  const generic = !c, g = c ? medGate(c) : null, route = c ? consultRoute(c) : '', tr = c ? consultTri(c) : null, scr = c ? scrState(c) : null, stt = c ? c.status : '';
  const sent = c && SENT_ST.includes(stt), who = T('คำขอนี้', 'This request');
  /* position: 2 = screening, 3 = internist, 4 = triage (waiting to be sent), 5 = anesthesia reply, 6 = closed */
  const pos = generic ? 0 : stt === 'closed' ? 7 : stt === 'answered' ? 6 : ['pending', 'ack', 'review'].includes(stt) ? 5 : stt === 'medDone' ? 4 : stt === 'med' ? 3 : (scr && !scr.complete) ? 2 : (g && !g.ok) ? 3 : 4;
  const at = n => generic ? undefined : pos > n ? 'go' : pos === n ? 'now' : 'off';
  const steps = [
    { n: 1, q: T('ศัลยแพทย์ส่งคำขอ (OPD หรือ IPD)', 'Surgeon sends the request (OPD or IPD)'), v: c ? `${who}: ${c.src === 'ipd' ? 'IPD' : 'OPD'} · ${esc(c.from || '')}` : T('ระบุการผ่าตัด รายการปัญหา และความต้องการพิเศษด้านวิสัญญี', 'states the operation, the problem list and any special anesthesia requirement'), go: ' ', st: generic ? undefined : 'go' },
    { n: 2, q: T('แบบคัดกรองครบหรือไม่', 'Is the screening complete?'), v: c ? `${who}: ${scr.complete ? T('ครบ', 'complete') : T(`ยังขาด ${scr.miss.length + scr.objMiss.length} ข้อ`, `${scr.miss.length + scr.objMiss.length} items missing`)}` : T('ผู้ป่วยตอบเองผ่าน QR code หรือศัลยแพทย์กรอกแทน แล้วบันทึกความดันโลหิต ผลตรวจร่างกาย และผลตรวจที่ผิดปกติ', 'the patient answers through the QR code or the surgeon fills it in; then blood pressure, examination and abnormal results'), go: T('ครบ', 'Complete'), st: at(2) },
    { n: 3, q: T('มีข้อบ่งชี้ระดับ "บังคับ" ให้ปรึกษาอายุรแพทย์ก่อนหรือไม่', 'Is there a "required" trigger for an internist first?'), v: c ? `${who}: ${g.need ? T('มี', 'yes') + ' — ' + tr.ev.force.map(x => esc(tx(x.l))).slice(0, 3).join(', ') + (g.emergency ? T(' (ด่วนมาก: ข้ามขั้นนี้)', ' (emergency: step skipped)') : g.priorOk ? T(' (ใช้ผลปรึกษาเดิม)', ' (existing result used)') : '') : T('ไม่มี', 'none')}` : '',
      side: { a: T('มี', 'Yes'), t: T('ปรึกษาอายุรแพทย์ก่อน', 'Internist consultation first'), d: T(`หรือบันทึกผลปรึกษาที่มีอยู่แล้ว (ไม่เกิน ${MED_PRIOR_DAYS} วัน) · คำขอด่วนมากข้ามขั้นนี้ได้`, `or record an existing result (no older than ${MED_PRIOR_DAYS} days) · emergency requests skip this step`), kind: 'detour' }, go: T('ไม่มี', 'No'),
      st: generic ? undefined : pos < 3 ? 'off' : pos === 3 ? (g.need ? 'side' : 'now') : (g.need && !g.emergency ? 'side' : 'go'), sideNow: pos === 3 },
    { n: 4, q: T('ASA เบื้องต้น ≥ 3 หรือมีความต้องการพิเศษหรือไม่', 'Preliminary ASA ≥ 3, or a special requirement?'), v: c ? `${who}: ${route === 'md' ? (tr.why.map(w => esc(tx(w.l))).slice(0, 3).join(', ') || T('เปลี่ยนเส้นทางโดยวิสัญญีแพทย์', 'route changed by an anesthesiologist')) : T(`ASA เบื้องต้น ${tr.asa} ไม่มีความต้องการพิเศษ`, `preliminary ASA ${tr.asa}, no special requirement`)}` : '',
      side: { a: T('ใช่', 'Yes'), t: T('วิสัญญีแพทย์เป็นผู้ตอบ', 'An anesthesiologist replies'), kind: 'alt' }, go: T('ไม่ใช่ → วิสัญญีพยาบาลรับได้', 'No → a nurse anesthetist may take it'), st: generic ? undefined : pos < 4 ? 'off' : pos === 4 ? 'now' : route === 'md' ? 'side' : 'go' },
    { n: 5, q: T('ทีมวิสัญญีตอบปรึกษา', 'The anesthesia team replies'), v: c && pos >= 5 ? `${who}: ${tx(CSTATUS[stt])}${c.rep && c.rep.by ? ' · ' + esc(c.rep.by) : ''}` : T('วิสัญญีพยาบาลส่งต่อวิสัญญีแพทย์ได้ทุกเมื่อ', 'a nurse anesthetist can escalate at any time'),
      side: { a: T('ตอบโดยแพทย์ประจำบ้านหรือนักเรียน', 'Reply by a resident or a student'), t: T('ต้องมีผู้รับรองก่อนถึงศัลยแพทย์', 'Needs a co-signature before it reaches the surgeon'), kind: 'detour' }, go: ' ', st: generic ? undefined : pos < 5 ? 'off' : pos === 5 ? (stt === 'review' ? 'side' : 'now') : (c.rep && c.rep.cosign ? 'side' : 'go'), sideNow: stt === 'review' },
    { end: T('ศัลยแพทย์ได้รับคำตอบ รับทราบและปิดเรื่อง', 'The surgeon receives the reply, acknowledges and closes'), st: generic ? undefined : pos === 7 ? 'go' : pos === 6 ? 'now' : 'off' }
  ];
  const body = fgSteps(steps, { label: T('ขั้นตอนการขอปรึกษาก่อนผ่าตัด', 'Pre-operative consultation pathway') });
  return generic ? fgBox(T('ภาพรวมขั้นตอน', 'The pathway at a glance'), body, { ic: 'chartl', kind: 'chart', note: T('รายละเอียดของแต่ละขั้นอยู่ในรายการด้านล่าง', 'each step is explained in the list below') })
    : fgFold(T('ผังขั้นตอนของคำขอนี้', 'Where this request is on the pathway'), body, { id: 'cf7', open: (S.fold7 || {}).cf7 === true, ic: 'chartl', kind: 'chart', note: T('เกณฑ์ทั้งหมดดูที่หน้า "ขั้นตอนและเกณฑ์คัดกรอง"', 'all rules are on the "Pathway and screening rules" page') });
}

/* ---------- before surgery: the patient's own trends (blood pressure, capillary glucose, hemoglobin) ----------
   Small multiples: one measure per chart, each on its own axis. Reference lines carry numbers the app already states in words:
   180 / 110 mmHg (the AHA/ACC "consider deferring elective elevated-risk surgery" level, see the cardiac section), the
   peri-operative glucose target 100–180 mg/dL (ADA, see the medication section) and the WHO anemia cut-off for this patient. */
const PRE7 = { bp: [180, 110], glu: [100, 180] };
const pre7Obs = pid => ((S.db.obs7 || {})[pid] || []);
function pre7Charts(r, c, o = {}) {
  const p = c.p, obs = pre7Obs(p.id), out = [], w = o.w || 430, h = o.h || 210, ms = at => new Date(String(at).replace(' ', 'T')).getTime();
  /* under the axis: the date, once, at the first reading of each day (the full date and time stay in the read-out and the table) */
  const days = list => list.map((x, i) => i && String(x.at).slice(0, 10) === String(list[i - 1].at).slice(0, 10) ? '' : rsShort(x.at));
  /* blood pressure: ward readings, then the value in the form (the one the assessment is made on) */
  const bp = obs.filter(x => x.sbp != null).map(x => ({ at: x.at, s: x.sbp, d: x.dbp }));
  if (num(r.sbp) != null && num(r.dbp) != null) { const at = (p.vitals && p.vitals.at && (!bp.length || ms(p.vitals.at) > ms(bp[bp.length - 1].at))) ? p.vitals.at : `${TODAY} ${nowHM()}`; bp.push({ at, s: num(r.sbp), d: num(r.dbp), form: true }); }
  if (bp.length >= 2) { const hiS = bp.some(x => x.s >= PRE7.bp[0]), hiD = bp.some(x => x.d >= PRE7.bp[1]), near = bp.some(x => x.s >= PRE7.bp[0] - 25 || x.d >= PRE7.bp[1] - 15);
    out.push({ k: 'bp', t: T('ความดันโลหิต', 'Blood pressure'), n: bp.length, html: ch6Line({ w, h, unit: 'mmHg', label: T(`ความดันโลหิตก่อนผ่าตัดของ ${ptName(p)}`, `Blood pressure before surgery, ${ptName(p)}`), xs: bp.map(x => rsShort(x.at, true)), xa: days(bp), xt: bp.map(x => ms(x.at)),
      series: [{ name: 'SBP', vals: bp.map(x => x.s), marks: bp.map(x => x.s >= PRE7.bp[0] ? 'H' : '') }, { name: 'DBP', vals: bp.map(x => x.d), marks: bp.map(x => x.d >= PRE7.bp[1] ? 'H' : '') }], refs: near ? [{ v: PRE7.bp[0], l: 'SBP 180' }, { v: PRE7.bp[1], l: 'DBP 110' }] : [] }),
      note: `${bp[bp.length - 1].form ? T('จุดสุดท้าย = ค่าในแบบประเมินนี้ ', 'Last point = the value in this assessment. ') : ''}${near ? T('เส้นประ 180 / 110 mmHg: ระดับที่ AHA/ACC ให้พิจารณาเลื่อนผ่าตัด elective ที่เป็น elevated-risk (2b)', 'Dashed lines 180 / 110 mmHg: the level at which AHA/ACC lets deferral of elective elevated-risk surgery be considered (2b)') : ''}${hiS || hiD ? ` — ${T('มีค่าที่ถึงระดับนี้ (สามเหลี่ยม)', 'some readings reach it (triangles)')}` : ''}` }); }
  const gl = obs.filter(x => x.glu != null);
  if (gl.length >= 2) out.push({ k: 'glu', t: T('น้ำตาลปลายนิ้ว', 'Capillary glucose'), n: gl.length, html: ch6Line({ w, h, unit: 'mg/dL', label: T(`น้ำตาลปลายนิ้วก่อนผ่าตัดของ ${ptName(p)}`, `Capillary glucose before surgery, ${ptName(p)}`), xs: gl.map(x => rsShort(x.at, true)), xa: days(gl), xt: gl.map(x => ms(x.at)),
    series: [{ name: T('น้ำตาล', 'Glucose'), vals: gl.map(x => x.glu), marks: gl.map(x => x.glu > PRE7.glu[1] ? 'H' : x.glu < PRE7.glu[0] ? 'L' : '') }], band: PRE7.glu }),
    note: T(`แถบสี = เป้าหมายช่วงผ่าตัด ${PRE7.glu[0]}–${PRE7.glu[1]} mg/dL (ADA 2026) สามเหลี่ยม = ค่านอกช่วงนี้`, `Shaded band = peri-operative target ${PRE7.glu[0]}–${PRE7.glu[1]} mg/dL (ADA 2026); triangles = readings outside it`) });
  const hb = labSeries(p.id, 'Hb'), cut = anemiaCut(p, casePreg(c.c));
  if (hb.length >= 2) out.push({ k: 'hb', t: 'Hemoglobin', n: hb.length, html: ch6Line({ w, h, unit: 'g/dL', dp: 1, label: T(`Hemoglobin ของ ${ptName(p)}`, `Hemoglobin, ${ptName(p)}`), xs: hb.map(x => rsShort(x.at)), xt: hb.map(x => ms(x.at)),
    series: [{ name: 'Hb', vals: hb.map(x => x.v), marks: hb.map(x => cut && x.v < cut.cut ? 'L' : '') }], refs: cut ? [{ v: cut.cut, l: `< ${cut.cut}` }] : [] }),
    note: cut ? T(`เส้นประ = เกณฑ์ภาวะซีดขององค์การอนามัยโลกสำหรับ${cut.who}: Hb < ${cut.cut} g/dL สามเหลี่ยม = ค่าที่ต่ำกว่าเกณฑ์`, `Dashed line = WHO anemia cut-off for ${cut.who}: Hb < ${cut.cut} g/dL; triangles = values below it`) : '' });
  return out;
}
function pre7TrendsHTML(r, c, o = {}) {
  const ch = pre7Charts(r, c, o); if (!ch.length) return o.always ? `<p class="muted small">${T('ยังไม่มีค่าที่วัดซ้ำพอจะแสดงแนวโน้ม (ต้องมีอย่างน้อย 2 ครั้ง)', 'No repeated measurements to show a trend yet (at least two are needed)')}</p>` : '';
  const body = `<div class="pre7-grid">${ch.map(x => `<section class="pre7-c" data-pre7="${x.k}"><h4>${x.t} <span class="muted small">(${x.n} ${T('ครั้ง', 'readings')})</span></h4>${x.html}${x.note ? `<p class="fgg-note">${x.note}</p>` : ''}</section>`).join('')}</div>`;
  return o.bare ? body : fgFold(T('แนวโน้มก่อนผ่าตัดของผู้ป่วยรายนี้', 'This patient\'s trends before surgery'), body, { id: 'pre7', open: (S.fold7 || {}).pre7 !== false, ic: 'chartl', kind: 'chart', note: T('ข้อมูลตัวอย่าง (สมมติ) — ค่าจากหอผู้ป่วยและห้องปฏิบัติการ', 'sample (fictitious) data — ward readings and laboratory results') });
}

/* ---------- one page: the patient's risks before surgery ---------- */
const cv7Sum = e => ({ emergency: T('ผ่าตัดฉุกเฉิน — ผ่าตัดได้เลย (ขั้นที่ 1)', 'emergency — proceed (step 1)'), defer: T('เลื่อนผ่าตัดและแก้ไขภาวะหัวใจก่อน (ขั้นที่ 2)', 'defer and stabilize first (step 2)'), low: T('การผ่าตัดความเสี่ยงต่ำ — ผ่าตัดได้ (ขั้นที่ 3)', 'low-risk procedure — proceed (step 3)'), need3: T('ขั้นที่ 3 ยังขาดข้อมูลความเสี่ยง', 'step 3 still needs a risk estimate'), proceed3: T('ไม่เข้าเกณฑ์ elevated risk — ผ่าตัดได้ (ขั้นที่ 3)', 'not at elevated risk — proceed (step 3)'),
  proceed5: T('functional capacity เพียงพอ — ผ่าตัดได้ (ขั้นที่ 5)', 'adequate functional capacity — proceed (step 5)'), need6: T('ขั้นที่ 6 รอผล BNP/NT-proBNP', 'step 6 awaits BNP/NT-proBNP'), team6: T('natriuretic peptide สูง — ปรึกษาทีมสหสาขา (ขั้นที่ 6)', 'elevated natriuretic peptide — team discussion (step 6)'), proceed6: T('BNP/NT-proBNP ปกติ — ผ่าตัดได้ (ขั้นที่ 6)', 'normal BNP/NT-proBNP — proceed (step 6)'), cardiac: T('การผ่าตัดหัวใจ (ไม่ใช้แนวทางนี้)', 'cardiac surgery (this pathway does not apply)'), none: T('ยังไม่ได้เริ่มประเมิน', 'not started') }[e] || '');
function risk7Tiles(c) {
  const p = pt(c.pid), r = c.preop || {}, ctx = { c, p }, none = `<p class="muted">${T('ยังไม่ได้ประเมิน', 'Not assessed yet')}</p>`, tiles = [];
  const tile = (k, ic, title, main, body, tone) => tiles.push({ k, html: `<section class="rk7-t${tone ? ' ' + tone : ''}" data-rk7="${k}"><h3>${ico(ic)}${title}</h3>${main ? `<p class="rk7-m">${main}</p>` : ''}${body || ''}</section>` });
  const sc = (def, v) => { const val = v || {}; if (!Object.keys(val).length) return null; const tot = scoreTotal(def, val), done = scoreDone(def, val), ip = def.interp ? def.interp(tot, done, val) : null; return { tot, done, ip, fig: sc7FigHTML(def, val, tot, done, ip) }; };
  const pc = procOf(r), asa = r.asa ? `ASA ${r.asa}${(r.asaE || []).includes('E') ? 'E' : ''}` : '';
  tile('asa', 'clipok', T('สภาพผู้ป่วยและการผ่าตัด', 'Patient and operation'), asa || T('ยังไม่ได้ให้ ASA', 'ASA not given yet'), `<p>${esc(r.op || c.surgeonOp || '')}</p>${pc ? `<p class="small">${T('ความเสี่ยงของการผ่าตัด', 'Surgical risk')}: <b>${tx(RISK_L[pc.risk])}</b></p>` : ''}`, +r.asa >= 3 ? 'warn' : '');
  const cvS = cv7State(r, ctx), rc = sc(SCORES.rcri, r.rcri);
  tile('cv', 'heart', T('หัวใจและหลอดเลือด', 'Cardiovascular'), rc ? `RCRI ${rc.tot}` : '', `<p class="small">${T('ผลตามลำดับขั้น', 'Stepwise result')}: <b>${cv7Sum(cvS.end)}</b></p>${rc ? rc.fig : ''}`, ['defer', 'team6'].includes(cvS.end) ? 'bad' : cvS.elevated ? 'warn' : '');
  const da = sc({ ...SCORES_DASI, k: 'dasi', max: 58.2, items: DASI_ITEMS.map(([w, l], i) => ({ k: 'd' + i })) }, r.dasi);
  tile('fc', 'pulse', 'Functional capacity', r.mets ? esc(optLabel(SEC_CV.f.find(f => f.k === 'mets').o, r.mets)) : '', da ? `<p class="small">DASI <b>${Math.round(da.tot * 100) / 100}</b></p>${da.fig}` : (r.mets ? '' : none), r.mets === 'lt4' ? 'warn' : '');
  const sb = sc(SCORES.stopbang, r.stopbang);
  tile('osa', 'lungs', T('ความเสี่ยง OSA (STOP-BANG)', 'OSA risk (STOP-BANG)'), sb ? `${sb.tot} / 8 — ${sb.ip.txt}` : '', sb ? sb.fig : none, sb ? sb.ip.tone : '');
  const child = SC_child(ctx), pv = child ? sc(SCORES.povoc, r.povoc || (typeof SC_povocAuto === 'function' ? SC_povocAuto(r, ctx) : null)) : sc(SCORES.apfel, r.apfel);
  tile('ponv', 'drop', child ? T('อาเจียนหลังผ่าตัด (POVOC)', 'Post-operative vomiting (POVOC)') : T('คลื่นไส้อาเจียนหลังผ่าตัด (Apfel)', 'PONV (Apfel)'), pv && pv.ip ? `${pv.tot} / 4` : '', pv && pv.ip ? `<p class="small">${pv.ip.txt}</p>${pv.fig}` : none, pv && pv.ip ? pv.ip.tone : '');
  const awp = r.mallampati || r.iig || r.tmd ? airwayPredictors(r, ctx) : '';
  tile('aw', 'airway', T('ทางเดินหายใจ', 'Airway'), r.expDA ? `${T('คาดว่าใส่ท่อยาก', 'Expected difficult airway')}: ${r.expDA === 'yes' ? T('ใช่', 'Yes') : T('ไม่', 'No')}` : '', awp ? `<p class="small">${T('ตัวบ่งชี้ที่พบ', 'Predictors found')}: ${awp}</p>${r.mallampati ? `<p class="small">Mallampati ${r.mallampati}</p>` : ''}` : none, r.expDA === 'yes' || (p.flags && p.flags.da) ? 'bad' : '');
  const an = anemiaOf(p, casePreg(c)), bl = bloodEval(c);
  tile('blood', 'drop', T('ภาวะซีดและเลือด', 'Anemia and blood'), an ? `Hb ${an.hb} g/dL${an.grade ? ' — ' + tx(ANEMIA_L[an.grade]) : ''}` : '', `${an ? `<p class="small">${T('เกณฑ์ของผู้ป่วยรายนี้', 'This patient\'s cut-off')}: Hb &lt; ${an.cut} g/dL (${an.who})</p>` : `<p class="muted small">${T('ยังไม่มีผล Hb', 'No hemoglobin result yet')}</p>`}<p class="small"><span class="pill ${BL_ST[bl.st].tone}">${ico(BL_ST[bl.st].ic)}${tx(BL_ST[bl.st].l)}</span></p>`, an && an.grade ? (an.grade === 'mild' ? 'warn' : 'bad') : BL_ST[bl.st].tone === 'bad' ? 'bad' : '');
  const al = alertsOf(p.id).filter(a => a.status !== 'closed' && a.status !== 'cancelled');
  tile('alert', 'bell', T('แจ้งเตือนทางวิสัญญี', 'Anesthesia alerts'), al.length ? `${al.length} ${T('รายการ', 'on file')}` : T('ไม่มี', 'None'), al.length ? `<ul class="rk7-ul">${al.map(a => `<li>${esc(tx(AL_TYPES[a.type].l))}</li>`).join('')}</ul>` : '', al.length ? 'bad' : '');
  return tiles;
}
V.riskSum = q => {
  const c = caseById(q.id); if (!c) return `<p class="empty-msg">${T('ไม่พบ case นี้', 'Case not found')}</p>`;
  const p = pt(c.pid), r = c.preop || {}, ctx = { c, p }, tiles = risk7Tiles(c), trends = pre7TrendsHTML(r, ctx, { bare: true, always: true, w: 400, h: 200 });
  const fast = typeof fast7StaffHTML === 'function' ? fast7StaffHTML(r, ctx) : '', meds = typeof med7StaffHTML === 'function' ? med7StaffHTML((r.meds && r.meds.length ? r.meds : p.meds) || [], ctx) : '';
  return `<div class="crumbs"><a href="#" data-go="case" data-id="${c.id}" data-tab="preop">${T('กลับไปแบบประเมินก่อนผ่าตัด', 'Back to the pre-operative assessment')}</a></div>${patientBanner(p, c)}
    <div class="rk7"><header class="rk7-h"><div><h2>${ico('shield')}${T('สรุปความเสี่ยงก่อนผ่าตัด (หน้าเดียว)', 'Risks before surgery, on one page')}</h2><p class="muted small">${esc(r.op || c.surgeonOp || '')} <span class="sep"></span> ${fmtDate(c.date)} ${esc(c.start || '')} <span class="sep"></span> ${T('ทุกค่ามาจากแบบประเมินก่อนผ่าตัดของ case นี้ แก้ไขที่นั่น', 'every value comes from this case\'s pre-operative assessment; change it there')}</p></div><button class="btn" data-act="print">${ico('print')}${T('พิมพ์ / บันทึก PDF', 'Print / save PDF')}</button></header>
      <div class="rk7-grid">${tiles.map(t => t.html).join('')}</div>
      <section class="rk7-s"><h3>${ico('chartl')}${T('แนวโน้มก่อนผ่าตัด', 'Trends before surgery')}</h3>${trends}</section>
      ${fast || meds ? `<section class="rk7-s"><h3>${ico('calendar')}${T('การเตรียมก่อนผ่าตัด', 'Preparation')}</h3>${fast}${meds}</section>` : ''}
      <p class="fgg-note">${T('ระบบต้นแบบ ข้อมูลผู้ป่วยเป็นข้อมูลสมมติ — หน้านี้รวบรวมสิ่งที่บันทึกไว้แล้ว ไม่ได้คำนวณความเสี่ยงใหม่', 'Prototype with fictitious patients — this page gathers what is already recorded; it works out no new risk.')}</p></div>`;
};
