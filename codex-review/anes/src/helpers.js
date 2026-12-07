/* ===== Clinical helpers & small renderers ===== */
const pt = id => S.db.P[id];
const ptName = p => !p ? '' : S.lang === 'th' ? `${p.prefix}${p.fname} ${p.lname}` : p.en;
const sexL = s => s === 'M' ? T('ชาย', 'Male') : T('หญิง', 'Female');
const caseById = id => S.db.cases.find(c => c.id === id);
function fmtDT(s) {
  if (!s) return '';
  const [d, t] = String(s).split(' ');
  if (!t) return d.includes('-') ? fmtDate(d) : d;
  return d === TODAY ? `${T('วันนี้', 'Today')} ${t}` : `${fmtDate(d)} ${t}`;
}
function mapOf(r) { if (!r) return null; const s = num(r.sbp), d = num(r.dbp); return s && d ? Math.round((s + 2 * d) / 3) : null; }
function bmiOf(r) { const w = num(r.bw), h = num(r.ht); return w && h ? w / ((h / 100) ** 2) : null; }
function bmiText(r) {
  const b = bmiOf(r); if (!b) return '—';
  const cat = b < 18.5 ? T('น้ำหนักน้อย', 'Underweight') : b < 23 ? T('ปกติ', 'Normal') : b < 25 ? T('น้ำหนักเกิน', 'Overweight') : b < 30 ? T('อ้วนระดับ 1', 'Obese I') : T('อ้วนระดับ 2', 'Obese II');
  return `<b class="big">${b.toFixed(1)}</b> kg/m² <span class="pill ${b >= 30 ? 'warn' : ''}">${cat}</span> <span class="muted">${T('เกณฑ์เอเชีย', 'Asian cut-offs')}</span>`;
}
function weightRefs(r, c) {
  const w = num(r.bw), h = num(r.ht); if (!w || !h) return '<span class="muted">—</span>';
  const a = ageYMD(c.p.dob).y;
  if (a < 14) return `${T('เด็ก: EBV ~', 'Child: EBV ~')}${Math.round(w * 75).toLocaleString()} mL ${T('(75 mL/kg)', '(75 mL/kg)')}`;
  const ibw = (c.p.sex === 'M' ? 50 : 45.5) + 0.91 * (h - 152.4);
  const ebv = w * (c.p.sex === 'M' ? 70 : 65);
  return `<span class="kv"><span>IBW</span><b>${ibw.toFixed(0)} kg</b></span><span class="kv"><span>EBV</span><b>${Math.round(ebv).toLocaleString()} mL</b></span><span class="muted">${T('IBW ตามสูตร Devine, EBV 70/65 mL/kg (ชาย/หญิง)', 'Devine IBW; EBV 70/65 mL/kg (male/female)')}</span>`;
}
function mablText(c) {
  const r = c.c.preop, w = num(r.bw), hct = num((c.p.labs || {}).Hct);
  if (!w || !hct) return `<span class="muted">${T('ต้องมีน้ำหนักและ Hct ก่อนผ่าตัด', 'Needs pre-op weight and Hct')}</span>`;
  const ebv = w * (ageYMD(c.p.dob).y < 14 ? 75 : c.p.sex === 'M' ? 70 : 65), target = 24;
  const mabl = ebv * (hct - target) / hct;
  return `<b>${Math.max(0, Math.round(mabl)).toLocaleString()} mL</b> <span class="muted">${T(`EBV ${Math.round(ebv).toLocaleString()} mL, Hct ${hct}% → เป้า ${target}%`, `EBV ${Math.round(ebv).toLocaleString()} mL, Hct ${hct}% → target ${target}%`)}</span>`;
}
function gcsText(r) {
  const e = num(r.gcsE), m = num(r.gcsM), v = r.gcsV;
  if (e == null || m == null || !v) return '—';
  return v === 'NT' ? `<b>E${e}VTM${m}</b>` : `<b>${e + +v + m}</b> <span class="muted">E${e}V${v}M${m}</span>`;
}
function airwayPredictors(r, c) {
  const p = [];
  if (+r.mallampati >= 3) p.push('Mallampati ' + r.mallampati);
  if (r.iig === 'lt3') p.push('IIG < 3 cm');
  if (r.ulbt === '3') p.push('ULBT 3');
  if (r.tmd === 'lt6') p.push('TMD < 6 cm');
  if (r.neck === 'limited') p.push(T('คอเคลื่อนไหวจำกัด', 'Limited neck'));
  if ((r.ros_resp || []).some(x => /difficult airway|OSA|obstruction/i.test(x))) p.push(T('ประวัติ/โรคทางเดินหายใจ', 'Airway history'));
  if (c.p.flags && c.p.flags.da) p.push(T('เคยใส่ท่อยาก', 'Prior difficult airway'));
  const b = bmiOf(r); if (b && b >= 35) p.push('BMI ≥ 35');
  if (!p.length) return `<span class="muted">${T('ไม่พบตัวบ่งชี้', 'None identified')}</span>`;
  return `${p.map(x => `<span class="pill warn">${x}</span>`).join(' ')} ${p.length >= 2 ? `<span class="muted">${T('พิจารณาเตรียมอุปกรณ์ difficult airway', 'Consider difficult-airway equipment')}</span>` : ''}`;
}
function hisBlock(c) {
  const p = c.p, cs = c.c;
  const rows = [['HN', p.hn], ['AN', cs.an], ['Anesthetic no.', cs.anNo], [T('ชื่อ–นามสกุล', 'Name'), ptName(p)], [T('เพศ', 'Sex'), sexL(p.sex)], [T('วันเกิด', 'Date of birth'), fmtDate(p.dob)], [T('อายุ', 'Age'), ageText(p.dob)], [T('สิทธิการรักษา', 'Coverage'), p.right], [T('วันผ่าตัด', 'Operation date'), fmtDate(cs.date)], [T('วันที่บันทึก', 'Record date'), fmtDate(TODAY)]];
  return `<dl class="his">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}
function allergyTable(list) {
  if (!list || !list.length) return `<span class="muted">${T('ไม่พบข้อมูลการแพ้ในระบบ', 'No allergy recorded in HIS')}</span>`;
  return `<table class="tbl ro"><thead><tr><th>${T('ชื่อยา/อาหาร/สาร', 'Drug / food / substance')}</th><th>${T('อาการ', 'Reaction')}</th></tr></thead><tbody>${list.map(a => `<tr><td>${esc(a.agent)}</td><td class="${severeRx(a.reaction) ? 'hl' : ''}">${esc(a.reaction)}</td></tr>`).join('')}</tbody></table>`;
}
function prevTable(list) {
  if (!list || !list.length) return `<span class="muted">${T('ไม่พบประวัติในระบบ', 'No record in HIS')}</span>`;
  return `<table class="tbl ro"><thead><tr><th>${T('การผ่าตัด', 'Operation')}</th><th>${T('วันที่', 'Date')}</th><th>${T('การระงับความรู้สึก', 'Anesthesia')}</th><th>${T('ภาวะแทรกซ้อน', 'Complication')}</th></tr></thead><tbody>${list.map(a => `<tr><td>${esc(a.op)}</td><td>${fmtDate(a.date)}</td><td>${esc(a.anes)}</td><td class="${/difficult|anaphyl|arrest/i.test(a.comp) ? 'hl' : ''}">${esc(a.comp)}</td></tr>`).join('')}</tbody></table>`;
}
const LABDEF = [
  ['CBC with platelets', [['Hb', 'g/dL', 12, 16], ['Hct', '%', 36, 48], ['WBC', '×10³/µL', 4.5, 11], ['Plt', '×10³/µL', 150, 450]]],
  ['BUN/Cr', [['BUN', 'mg/dL', 7, 20], ['Cr', 'mg/dL', 0.6, 1.2], ['eGFR', 'mL/min/1.73m²', 60, null]]],
  ['POCT glucose', [['Glu', 'mg/dL', 70, 140]]],
  ['HbA1c', [['HbA1c', '%', null, null]]],
  ['Electrolytes', [['Na', 'mmol/L', 135, 145], ['K', 'mmol/L', 3.5, 5.1], ['Cl', 'mmol/L', 98, 107], ['HCO3', 'mmol/L', 22, 29]]],
  ['Coagulogram', [['PT', 's', 10.5, 13.5], ['INR', '', 0.8, 1.2], ['aPTT', 's', 25, 35]]],
  ['Anti-HIV, HBsAg, Anti-HCV', [['HIV', ''], ['HBsAg', ''], ['HCV', '']]],
  ['LFT', [['AST', 'U/L', 0, 40], ['ALT', 'U/L', 0, 41], ['ALP', 'U/L', 40, 130], ['TB', 'mg/dL', 0.2, 1.2], ['Alb', 'g/dL', 3.5, 5.2]]],
  ['Other', [['Lactate', 'mmol/L', 0.5, 2]]]
];
function labTable(p) {
  const lb = p.labs || {};
  const groups = LABDEF.map(([g, items]) => {
    const have = items.filter(i => lb[i[0]] != null);
    if (!have.length) return ['Other', 'HbA1c'].includes(g) ? '' : `<tr class="grp"><th colspan="3">${g}</th></tr><tr><td colspan="3" class="muted">${T('ไม่มีผล', 'No result')}</td></tr>`;
    return `<tr class="grp"><th colspan="3">${g}</th></tr>` + have.map(([n, u, lo, hi]) => {
      /* v6: ranges and flags come from the results catalogue (sex-specific where needed; LL / HH = example critical limit) */
      const v = lb[n], f = LABS[n] ? labFlag(p, n, v) : '', ref = LABS[n] ? labRefText(p, n) : (lo != null ? `${lo}${hi != null ? '–' + hi : '+'}` : '');
      return `<tr><td>${n}</td><td class="${f ? 'abn' : ''}"><b>${esc(v)}</b> ${f ? `<span class="flagx">${f}</span>` : ''}</td><td class="muted">${u}${ref ? ` (${ref})` : ''}</td></tr>`;
    }).join('');
  }).join('');
  return `<p class="muted small">${T('รายงานผลเมื่อ', 'Reported')} ${fmtDT(p.labsAt) || '—'}${p.id ? rsOpenBtn(p, 'lab') : ''}</p><table class="tbl ro labs"><tbody>${groups}</tbody></table>`;
}
function bloodBlock(p) {
  const b = p.blood || {};
  return `<dl class="his">${[['ABO', b.abo], ['Rh', b.rh], ['T&S / Crossmatch', b.ts], [T('จองไว้', 'Reserved'), b.units]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || '—')}</dd></div>`).join('')}</dl>`;
}
const isODS = c => ['ODS', 'มว. 7B'].includes(c.preop.ward || c.ward);
const usedRA = c => /RA/.test(c.intra.mainTech || c.preop.plan || '') || (c.intra.tech || c.preop.tech || []).some(t => /spinal|epidural|block/i.test(t));
function pacuReadiness(r, c) {
  const a = r.aldrete || {}, al = SCORES.aldrete, done = scoreDone(al, a), tot = scoreTotal(al, a);
  const last = (r.obs || [])[(r.obs || []).length - 1] || {};
  const items = [
    [T(`Modified Aldrete ≥ 9 (ตอนนี้ ${done ? tot : '—'})`, `Modified Aldrete ≥ 9 (now ${done ? tot : '—'})`), done && tot >= 9],
    [T('ปวด NRS ≤ 4 (ค่าล่าสุด)', 'Pain NRS ≤ 4 (latest)'), num(last.pain) != null && +last.pain <= 4],
    ['SpO₂ ≥ 92%', num(last.spo2) != null && +last.spo2 >= 92],
    [T('ไม่มีอาเจียน', 'No active vomiting'), r.ponv !== 'vomit']
  ];
  if (isODS(c.c)) { const pd = r.padss || {}; items.push([T('Modified PADSS ≥ 9 (กลับบ้าน)', 'Modified PADSS ≥ 9 (home)'), scoreDone(SCORES.padss, pd) && scoreTotal(SCORES.padss, pd) >= 9]); }
  if (usedRA(c.c)) items.push([T('Bromage ≤ 1 / ระดับชาลดลง (เกณฑ์ของหน่วยงาน)', 'Bromage ≤ 1 / block regressing (local policy)'), r.bromage != null && r.bromage !== '' && +r.bromage <= 1]);
  const ok = items.every(i => i[1]);
  return `<ul class="checklist">${items.map(([t, v]) => `<li class="${v ? 'ok' : 'no'}"><i aria-hidden="true">${v ? '✓' : '•'}</i>${t}</li>`).join('')}</ul><span class="pill ${ok ? 'ok' : 'warn'}">${ok ? T('ผ่านเกณฑ์จำหน่าย', 'Meets discharge criteria') : T('ยังไม่ผ่านเกณฑ์', 'Criteria not met yet')}</span>`;
}
function podText(r, c) {
  if (!r.vDate) return '—';
  const d = Math.round((new Date(r.vDate) - new Date(c.c.date)) / 864e5);
  return `<b>POD ${d}</b>`;
}
function responseTime(r, c) {
  if (!r.arrive || !c.item) return '—';
  const created = c.item.created.split(' ')[1];
  const m = minsBetween(created, r.arrive);
  return `<b>${m} ${T('นาที', 'min')}</b>`;
}
function apsAlert(r) {
  const out = [];
  if (r.sed === '2' || r.sed === '3') out.push(`<span class="pill bad">${T('ง่วงมาก (sedation ≥ 2) — หยุด opioid, ให้ O₂, แจ้งทีม APS', 'Sedation ≥ 2 — stop opioid, give O₂, call APS')}</span>`);
  if (num(r.rr) != null && +r.rr < 10) out.push(`<span class="pill bad">${T('RR < 10 — เสี่ยงกดการหายใจ พิจารณา naloxone', 'RR < 10 — respiratory depression risk, consider naloxone')}</span>`);
  if (num(r.nrsM) >= 7 || num(r.nrsR) >= 7) out.push(`<span class="pill warn">${T('ปวดมาก NRS ≥ 7 — ทบทวนแผนระงับปวด', 'NRS ≥ 7 — review analgesia')}</span>`);
  if (num(r.sbp) != null && +r.sbp < 90) out.push(`<span class="pill warn">${T('ความดันต่ำ', 'Hypotension')}</span>`);
  return out.length ? out.join(' ') : `<span class="muted">${T('ไม่มีการแจ้งเตือน', 'No alerts')}</span>`;
}
const roundAlert = r => r && ((r.sed === '2' || r.sed === '3') || (num(r.rr) != null && +r.rr < 10));

/* Dental chart (FDI) */
function dentalChart(fi, v, ro) {
  v = v || {};
  const child = fi.ctx && fi.ctx.p && ageYMD(fi.ctx.p.dob).y < 12;
  const up = child ? [55, 54, 53, 52, 51, 61, 62, 63, 64, 65] : [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  const lo = child ? [85, 84, 83, 82, 81, 71, 72, 73, 74, 75] : [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  const lab = { loose: T('โยก', 'Loose'), missing: T('ไม่มี', 'Missing'), crown: T('ครอบ/ปลอม', 'Crown/denture') };
  const tooth = n => `<button type="button" class="tooth ${v[n] || ''}" ${ro ? 'disabled' : `data-act="tooth" data-t="${n}"`} title="${n}${v[n] ? ' ' + lab[v[n]] : ''}" aria-label="${T('ฟันซี่', 'Tooth')} ${n}${v[n] ? ' ' + lab[v[n]] : ''}">${n}</button>`;
  const marked = Object.entries(v).filter(([, s]) => s);
  return `<div class="dental${child ? ' child' : ''}"><div class="jaw">${up.map(tooth).join('')}</div><div class="jaw">${lo.map(tooth).join('')}</div>
    <div class="legend small"><span><i class="sw t-loose"></i>${lab.loose}</span><span><i class="sw t-missing"></i>${lab.missing}</span><span><i class="sw t-crown"></i>${lab.crown}</span>${marked.length ? `<span class="muted">${marked.map(([n, s]) => `${n} ${lab[s]}`).join(', ')}</span>` : ''}</div></div>`;
}
ACTS.tooth = b => {
  const fi = fiOf(b); if (!fi || fi.ro) return;
  const t = fi.rec.teeth = { ...(fi.rec.teeth || {}) };
  const cyc = ['', 'loose', 'missing', 'crown'];
  t[b.dataset.t] = cyc[(cyc.indexOf(t[b.dataset.t] || '') + 1) % 4];
  if (!t[b.dataset.t]) delete t[b.dataset.t];
  markDirty(); rerenderSec(fi, b.closest('[data-sec]'));
};

/* Body map for chronic pain */
const BODY = { 'Head': [50, 9, 6], 'Face': [50, 19, 4], 'Neck': [50, 27, 3.5], 'Shoulder (R)': [31, 37, 5], 'Shoulder (L)': [69, 37, 5], 'Chest': [50, 46, 8], 'Arm (R)': [24, 62, 5], 'Arm (L)': [76, 62, 5], 'Hand (R)': [19, 88, 4.5], 'Hand (L)': [81, 88, 4.5], 'Abdomen': [50, 70, 8], 'Pelvis / perineum': [50, 92, 6], 'Leg (R)': [40, 124, 6], 'Leg (L)': [60, 124, 6], 'Foot (R)': [32, 151, 4.5], 'Foot (L)': [68, 151, 4.5], 'Upper back': [150, 48, 9], 'Low back': [150, 78, 8], 'Hip (L)': [138, 95, 6], 'Hip (R)': [162, 95, 6] };
function bodyMap(fi, v, ro) {
  if (typeof bodyMap7 === 'function') return bodyMap7(fi, v, ro);   /* v7: the same choices on the redrawn outline (painfigs7.js) */
  v = Array.isArray(v) ? v : [];
  const fig = x => `<g transform="translate(${x},0)" class="bm-fig"><circle cx="50" cy="14" r="10"/><path d="M38 30 h24 l14 10 l8 52 h-8 l-8 -40 v46 l6 58 h-12 l-12 -52 l-12 52 h-12 l6 -58 v-46 l-8 40 h-8 l8 -52 z"/></g>`;
  const dots = Object.entries(BODY).map(([k, [x, y, r]]) => `<circle cx="${x}" cy="${y}" r="${r}" class="bm-dot ${v.includes(k) ? 'on' : ''}" ${ro ? '' : `data-act="region" data-r="${k}" tabindex="0" role="button"`} aria-label="${k}"><title>${k}</title></circle>`).join('');
  return `<div class="bodymap"><svg viewBox="0 0 200 172" width="260" role="img" aria-label="${T('แผนภาพตำแหน่งปวด', 'Pain map')}">${fig(0)}${fig(100)}<text x="50" y="170" text-anchor="middle" class="bm-t">${T('ด้านหน้า', 'Front')}</text><text x="150" y="170" text-anchor="middle" class="bm-t">${T('ด้านหลัง', 'Back')}</text>${dots}</svg>
    <div class="chips${ro ? ' ro' : ''}">${ro ? v.map(x => `<span class="chip on">${esc(x)}</span>`).join('') || '—' : LISTS.painRegions.map(x => `<button type="button" class="chip${v.includes(x) ? ' on' : ''}" data-act="region" data-r="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`;
}
ACTS.region = b => {
  const fi = fiOf(b); if (!fi || fi.ro) return;
  let a = Array.isArray(fi.rec.regions) ? [...fi.rec.regions] : [];
  const r = b.dataset.r; a = a.includes(r) ? a.filter(x => x !== r) : [...a, r];
  fi.rec.regions = a; markDirty(); rerenderSec(fi, b.closest('[data-sec]'));
};

/* Difficult airway pop-ups */
function daRecordedPopup(ctx) {
  modal({ tone: 'danger', title: T('บันทึกภาวะใส่ท่อช่วยหายใจยาก', 'Difficult airway recorded'),
    body: `<p>${T(`ระบบติดธง <b>Difficult airway</b> ในเวชระเบียนของ ${esc(ptName(ctx.p))} (HN ${ctx.p.hn}) แล้ว และจะแสดงการแจ้งเตือนทุกครั้งที่มีการเปิดเวชระเบียนหรือจองผ่าตัดครั้งต่อไป`, `<b>Difficult airway</b> is now flagged on ${esc(ptName(ctx.p))}'s record (HN ${ctx.p.hn}). An alert will show whenever the chart is opened or a new case is booked.`)}</p>
      <p>${T('กรุณากรอกรายละเอียด ventilation, intubation, อุปกรณ์ และผู้ทำ ให้ครบ แล้วแจ้งผู้ป่วยพร้อมมอบบัตรแจ้งเตือน (airway alert card)', 'Please complete ventilation, intubation, devices and performer, then inform the patient and give an airway alert card.')}</p>`,
    actions: [{ label: T('รับทราบ', 'Got it'), kind: 'pri' }] });
}
function daHistoryPopup(p) {
  const prev = (p.prevAnes || []).find(x => /difficult/i.test(x.comp));
  modal({ tone: 'danger', title: T('แจ้งเตือน: เคยใส่ท่อช่วยหายใจยาก', 'Alert: difficult airway history'),
    body: `<p><b>${esc(ptName(p))}</b> HN ${p.hn}</p>${prev ? `<p>${fmtDate(prev.date)} ${esc(prev.op)}<br><b class="danger-t">${esc(prev.comp)}</b></p>` : ''}<p>${T('เตรียมอุปกรณ์ difficult airway (video laryngoscope, bougie, supraglottic airway, ชุด front-of-neck access) และวางแผนร่วมกับอาจารย์ก่อนเริ่มระงับความรู้สึก', 'Prepare difficult-airway equipment (video laryngoscope, bougie, supraglottic airway, front-of-neck access kit) and plan with the attending before induction.')}</p>`,
    actions: [{ label: T('รับทราบ', 'Acknowledge'), kind: 'pri' }] });
}
