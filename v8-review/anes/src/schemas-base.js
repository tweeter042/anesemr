/* ===== Form schemas ===== */
const YN = (no, yes) => [{ v: 'no', th: no ? no.th : 'ไม่มี', en: no ? no.en : 'No' }, { v: 'yes', th: yes ? yes.th : 'มี', en: yes ? yes.en : 'Yes' }];
const NA = [{ v: 'normal', th: 'ปกติ', en: 'Normal' }, { v: 'abnormal', th: 'ผิดปกติ', en: 'Abnormal' }];
const abn = (k, l, extra = []) => ({ k, t: 'yn', l, o: NA, dv: 'abnormal', d: [{ k: k + 'Txt', t: 'text', l: L('ระบุ', 'Describe') }, ...extra] });
const DET = (k, ph) => ({ k, t: 'text', l: L('รายละเอียด', 'Details'), ph });
const STOP = k => ({ k, t: 'text', l: L('หยุดมาแล้ว', 'Stopped for'), ph: L('เช่น 6 สัปดาห์ / ยังใช้อยู่', 'e.g. 6 weeks / still using') });
const severeRx = v => /anaphyla|stevens|\bsjs\b|toxic epidermal|\bten\b|\btens\b/i.test(v || '');
const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const SEV_HELP = L('ระดับความรุนแรง A–I ตามเกณฑ์ความเสี่ยงทางคลินิกของ สรพ. (HA Thailand): A–B ยังไม่ถึงผู้ป่วย, C–D ถึงผู้ป่วยแต่ไม่เกิดอันตราย, E–F อันตรายชั่วคราว, G อันตรายถาวร, H ต้องช่วยชีวิต, I เสียชีวิต',
  'Severity A–I follows the HA Thailand clinical risk scale: A–B did not reach the patient, C–D reached without harm, E–F temporary harm, G permanent harm, H life-sustaining intervention, I death.');
const compTable = (list) => ({ k: 'comps', t: 'table', addL: L('เพิ่มภาวะแทรกซ้อน', 'Add complication'), cols: [{ k: 'name', l: L('ภาวะแทรกซ้อน', 'Complication'), list, w: '34%' }, { k: 'time', t: 'time', l: L('เวลา', 'Time'), w: '110px' }, { k: 'sev', t: 'select', l: L('ความรุนแรง', 'Severity'), o: LISTS.severity, w: '150px' }, { k: 'mgmt', l: L('การจัดการ', 'Management') }] });
const months = TH_MONTH.map((m, i) => ({ v: String(i + 1), th: m, en: EN_MONTH[i] }));
/* NPO guide (RCAT 2021) */
const ASA_F = (k, get, set) => ({ k, t: 'radio', l: 'ASA physical status', o: LISTS.asa, req: true, get, set, min: (r, c) => asaFloor(c.c ? c.c.preop : r, c.p), valid: (r, c) => { const v = get ? get(r, c) : r[k]; const fl = asaFloor(c.c ? c.c.preop : r, c.p), m = fl.asaMin != null ? fl.asaMin : fl.min; return v && +v < m ? T(`ASA ต่ำกว่าตัวอย่างที่ ASA รับรอง (≥ ${m})`, `ASA below the ASA-approved example (≥ ${m})`) : ''; } });
const TECH_F = (k, l) => ({ k, t: 'checks', l: l || L('เทคนิคเพิ่มเติม', 'Additional techniques'), groups: TECH_GROUPS, o: LISTS.techniques, other: true });
const MED_TABLE = (k, src) => ({ k, t: 'table', l: L('รายการยา (เลือกจากบัญชียา ชื่อสามัญ)', 'Medication list (generic names from the formulary)'), addL: L('เพิ่มยา', 'Add medication'), cards: true,
  get: src ? (r, c) => r[k] || (r[k] = src(r, c)) : undefined, empty: L('ไม่มียาที่ใช้ประจำ', 'No regular medications'),
  newRow: () => ({}), cols: [
    { k: 'g', t: 'select', l: L('ยา (generic)', 'Drug (generic)'), groups: drugOptgroups, rerender: true, w: '24%', onSet: (row, v) => { const d = DRUG[v]; if (d) { row.s = d.s[0]; row.r = d.r; row.ins = d.ins; row.f = row.f || 'OD'; } } },
    { k: 's', t: 'select', l: L('ขนาด', 'Strength'), o: row => (DRUG[row.g] ? DRUG[row.g].s : []), w: '110px' },
    { k: 'q', t: 'num', l: L('จำนวน', 'Qty'), w: '70px' },
    { k: 'f', t: 'select', l: L('ความถี่', 'Freq.'), o: LISTS.freq, w: '96px' },
    { k: 'r', t: 'select', l: L('ทาง', 'Route'), o: LISTS.route, w: '96px' },
    { k: 'last', t: 'text', l: L('ครั้งสุดท้าย', 'Last dose'), w: '130px' },
    { k: 'ins', t: 'select', l: L('คำแนะนำก่อนผ่าตัด', 'Pre-op instruction'), o: LISTS.medInstr, w: '150px' },
    { k: 'adv', t: 'ro', l: L('หลักฐาน', 'Evidence'), f: (row, fi) => medAdvice(row, fi.ctx) }
  ] });
function rosRecFromList(list) { const r = {}; Object.entries(LISTS.ros).forEach(([k, s]) => { r['ros_' + k] = (list || []).filter(x => s.o.includes(x)); }); return r; }
const ROS_GROUPS = Object.values(LISTS.ros).map(s => ({ l: s.t, o: s.o }));
const SCHEMA = {};
const SCORES_DASI = { items: DASI_ITEMS.map((x, i) => ({ k: 'd' + i })) };

/* ---------------- v3 shared helpers (scores, prompts, standards) ---------------- */
const SC_o = (v, th, en) => ({ v, th, en: en == null ? v : en });
const SC_age = c => (c && c.p && c.p.dob ? ageYMD(c.p.dob).y : null);
const SC_child = c => { const a = SC_age(c); return a != null && a < 18; };
const SC_has = (arr, re) => (Array.isArray(arr) ? arr : []).some(x => re.test(String(x)));
const SC_pill = (tone, txt) => `<span class="pill ${tone || ''}">${txt}</span>`;
const SC_adv = (tone, txt) => `<span class="advice ${tone || ''}">${txt}</span>`;
const SC_gap = '<div style="height:6px"></div>';
const SC_ref = txt => `<span class="ref">${T('อ้างอิง', 'Ref')}: ${txt}</span>`;
const SC_muted = txt => `<span class="muted small">${txt}</span>`;
const SC_sec = () => `<span class="pill srcmark" title="${T('อ้างอิงจากบทสรุปทุติยภูมิ ยังไม่ได้ตรวจกับเอกสารต้นฉบับ', 'Based on a secondary summary; not checked against the primary text')}">${T('แหล่งทุติยภูมิ', 'secondary source')}</span>`;
const SC_box = (tone, title, body) => `<div class="ds ${tone || ''}">${title ? `<p class="ds-h">${title}</p>` : ''}${body}</div>`;
const SC_ul = items => `<ul class="ds-list">${items.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`;
const SC_checklist = items => `<ul class="checklist">${items.map(([t, v]) => `<li class="${v ? 'ok' : 'no'}"><i aria-hidden="true">${v ? '✓' : '•'}</i><span>${t}</span></li>`).join('')}</ul>`;
const SC_povocAuto = (r, c) => { const a = SC_age(c), v = {}; if (a != null) v.age = a >= 3 ? 1 : 0; if (/strabismus|squint/i.test((r && r.op) || '')) v.strab = 1; return v; };

/* ---------------- Scores ---------------- */
const yesNoItem = (k, l) => ({ k, l, o: [{ p: 0, l: L('ไม่ใช่', 'No') }, { p: 1, l: L('ใช่', 'Yes') }] });
/* risk in % by number of risk factors — one list, used by the sentence under each score and by its picture (v7) */
const APFEL_PCT = [10, 21, 39, 61, 79], POVOC_PCT = [10, 10, 30, 50, 70];
/* STOP-BANG bands (RCAT 2021): 0–2 low, 3–4 intermediate, 5–8 high */
const STOPBANG_BANDS = [{ to: 2, l: L('ต่ำ', 'Low'), tone: 'ok' }, { to: 4, l: L('ปานกลาง', 'Intermediate'), tone: 'warn' }, { to: 8, l: L('สูง', 'High'), tone: 'bad' }];
const SCORES = {
  stopbang: { k: 'stopbang', t: 'score', l: 'STOP-BANG', max: 8, hidePts: true,
    items: [yesNoItem('s', L('S — กรนเสียงดัง', 'S — Loud snoring')), yesNoItem('t', L('T — อ่อนเพลีย ง่วงกลางวัน', 'T — Daytime tiredness')), yesNoItem('o', L('O — มีคนเห็นหยุดหายใจขณะหลับ', 'O — Observed apnea')), yesNoItem('p', L('P — เป็นหรือกำลังรักษาความดันโลหิตสูง', 'P — Has or is being treated for high blood pressure')), yesNoItem('b', 'B — BMI > 35'), yesNoItem('a', L('A — อายุ > 50 ปี', 'A — Age > 50')), yesNoItem('n', L('N — รอบคอ ≥ 40 ซม. (คอเสื้อ 16 นิ้ว)', 'N — Neck ≥ 40 cm (16 in collar)')), yesNoItem('g', L('G — เพศชาย', 'G — Male'))],
    /* official second rule (stopbang.ca): 3–4 points are high risk when ≥ 2 STOP items are positive together with male sex, BMI > 35 or neck ≥ 40 cm */
    interp: (t, done, v = {}) => {
      const stop = ['s', 't', 'o', 'p'].reduce((n, k) => n + (+v[k] || 0), 0);
      const high = t >= 5 || (stop >= 2 && (+v.g === 1 || +v.b === 1 || +v.n === 1));
      return high ? { txt: T('เสี่ยง OSA สูง', 'High OSA risk'), tone: 'bad' }
        : t >= 3 ? { txt: T('เสี่ยงปานกลาง', 'Intermediate risk'), tone: 'warn' }
        : { txt: T('เสี่ยงต่ำ', 'Low risk'), tone: 'ok' };
    },
    h: L('RCAT 2021 แนะนำให้ใช้ STOP-BANG คัดกรอง OSA ก่อนผ่าตัด — 0–2 ต่ำ, 3–4 ปานกลาง, 5–8 สูง; ถือว่าเสี่ยงสูงด้วยถ้าตอบใช่ ≥ 2 ข้อใน S-T-O-P ร่วมกับเพศชาย หรือ BMI > 35 หรือรอบคอ ≥ 40 ซม. (เกณฑ์ของผู้พัฒนาแบบประเมิน) หมายเหตุ: งานวิจัยในผู้ป่วยไทยพบว่าจุดตัด BMI > 30 ให้ความไวสูงขึ้นเล็กน้อย (Banhiran 2014) — ระบบนี้ยังใช้เกณฑ์มาตรฐาน > 35',
      'RCAT 2021 recommends STOP-BANG for pre-operative OSA screening — 0–2 low, 3–4 intermediate, 5–8 high; also high if ≥ 2 STOP items plus male sex, BMI > 35 or neck ≥ 40 cm (official scoring rule). Note: in Thai patients a BMI cut-off of > 30 gave slightly higher sensitivity (Banhiran 2014) — this form keeps the standard > 35.') },
  apfel: { k: 'apfel', t: 'score', l: L('Apfel score (ความเสี่ยง PONV)', 'Apfel score (PONV risk)'), max: 4, hidePts: true,
    items: [yesNoItem('f', L('เพศหญิง', 'Female')), yesNoItem('ns', L('ไม่สูบบุหรี่', 'Non-smoker')), yesNoItem('h', L('เคย PONV / เมารถ', 'History of PONV / motion sickness')), yesNoItem('op', L('ใช้ opioid หลังผ่าตัด', 'Post-operative opioids'))],
    /* bands: RCAT 2021 = 0–1 low, 2 medium, ≥ 3 high; Fifth Consensus 2025 = 0 low, 1–2 medium, ≥ 3 high. Both give 2 agents for 1–2 risk factors, so the tone follows the number of agents. */
    interp: (t, done, v) => { const p = APFEL_PCT[t];
      if (!done && !['f', 'ns', 'h', 'op'].some(k => v && v[k] != null)) return null;
      const rx = t >= 3 ? T('เสี่ยงสูง: ยาป้องกัน 3–4 ชนิดต่างกลุ่ม + ลดปัจจัยเสี่ยง (TIVA, ลด opioid)', 'high risk: 3–4 antiemetics of different classes + risk reduction (TIVA, opioid-sparing)')
        : t === 2 ? T('เสี่ยงปานกลาง: ยาป้องกัน 2 ชนิดต่างกลุ่ม', 'medium risk: 2 antiemetics of different classes')
        : t === 1 ? T('RCAT 2021: เสี่ยงต่ำ · Fifth Consensus 2025: เสี่ยงปานกลาง — ยาป้องกัน 2 ชนิดต่างกลุ่ม', 'RCAT 2021: low risk · Fifth Consensus 2025: medium risk — 2 antiemetics of different classes')
        : T('เสี่ยงต่ำ', 'low risk');
      return { txt: T(`โอกาส PONV ~${p}% — ${rx}`, `PONV risk ~${p}% — ${rx}`) + (done === false ? T(' (ยังตอบไม่ครบ)', ' (incomplete)') : ''), tone: t >= 3 ? 'bad' : t >= 1 ? 'warn' : 'ok' }; },
    h: L('ใช้กับผู้ใหญ่ (เด็กใช้ POVOC score) ระดับความเสี่ยง: แนวทาง PONV ของราชวิทยาลัยวิสัญญีแพทย์ฯ (RCAT) พ.ศ. 2564 0–1 ต่ำ, 2 ปานกลาง, ≥ 3 สูง; Fifth Consensus Guidelines 2025 0 ต่ำ, 1–2 ปานกลาง, ≥ 3 สูง — ต่างกันที่คะแนน 1 จำนวนยาป้องกันตรงกันทั้งสองแนวทาง: ปัจจัยเสี่ยง 1–2 ข้อ ให้ 2 ชนิด, ≥ 3 ข้อ ให้ 3–4 ชนิด (RCAT 2021; ของ Fifth Consensus มาจากแผนภูมิที่อ้างผ่านบทสรุป เนื้อความระบุว่ายังต้องการงานวิจัยเพิ่มสำหรับยาชนิดที่ 3–4) Fifth Consensus ข้อ 3 ขยายการป้องกัน 2 วิธีไปถึงผู้ใหญ่ทุกระดับความเสี่ยง; RCAT: ผู้ป่วยที่การอาเจียนก่อให้เกิดอันตรายสูง ให้ถือเป็นความเสี่ยงสูง',
      'Adults only (children: POVOC score). Risk bands: RCAT PONV guideline 2021 0–1 low, 2 medium, ≥ 3 high; Fifth Consensus Guidelines 2025 0 low, 1–2 medium, ≥ 3 high — they differ at a score of 1. The number of agents is the same in both: 1–2 risk factors → 2 agents, ≥ 3 → 3–4 agents (RCAT 2021; for the Fifth Consensus this comes from its figure via a secondary summary, and its text says more research is needed on a third or fourth agent). Fifth Consensus Guideline 3 extends two interventions to adults at any risk; RCAT treats cases where vomiting would cause high harm as high risk.'),
    w: (r, c) => !SC_child(c) },
  povoc: { k: 'povoc', t: 'score', l: L('POVOC / Eberhart score (ความเสี่ยงอาเจียนหลังผ่าตัดในเด็ก)', 'POVOC / Eberhart score (post-operative vomiting risk in children)'), max: 4, hidePts: true,
    items: [yesNoItem('dur', L('ผ่าตัดนาน ≥ 30 นาที', 'Surgery ≥ 30 min')), yesNoItem('age', L('อายุ ≥ 3 ปี', 'Age ≥ 3 years')), yesNoItem('strab', L('ผ่าตัดตาเหล่', 'Strabismus surgery')), yesNoItem('hx', L('เด็กเคยอาเจียนหลังผ่าตัด หรือพ่อแม่/พี่น้องเคย PONV', 'Previous POV in the child, or PONV in parents/siblings'))],
    interp: (t, done) => { if (!done) return { txt: T('ยังประเมินไม่ครบ', 'Incomplete'), tone: '' };
      const p = POVOC_PCT[t];
      const rx = t >= 3 ? T('ยาป้องกันอย่างน้อย 2 ชนิด + ลดปัจจัยเสี่ยง (TIVA)', 'at least 2 antiemetics + risk reduction (TIVA)')
        : t >= 1 ? T('ยาป้องกัน 2 ชนิด (มักใช้ ondansetron + dexamethasone)', '2 antiemetics (usually ondansetron + dexamethasone)')
        : T('ยาป้องกัน 1 ชนิด', '1 antiemetic');
      return { txt: T(`โอกาสอาเจียนหลังผ่าตัด ~${p}% — ${rx}`, `POV risk ~${p}% — ${rx}`), tone: t >= 3 ? 'bad' : t >= 1 ? 'warn' : 'ok' }; },
    h: L('สำหรับอายุ < 18 ปี (Apfel ใช้ไม่ได้ในเด็ก) ข้อ "อายุ" ระบบเลือกให้จากวันเกิด ร้อยละความเสี่ยงตามแนวทาง PONV ของ RCAT พ.ศ. 2564 (≈ 10/10/30/50/70%); งานวิจัยต้นฉบับ Eberhart 2004 รายงาน 9/10/30/55/70% RCAT ใช้ถ้อยคำว่า อายุ > 3 ปี, ผ่าตัด > 30 นาที และนับประวัติเมารถด้วย จำนวนยาตาม Fifth Consensus Guidelines 2025: ไม่มีปัจจัยเสี่ยง 1 ชนิด, 1–2 ข้อ 2 ชนิด, ≥ 3 ข้อ อย่างน้อย 2 ชนิดร่วมกับ TIVA; RCAT 2564: เสี่ยงปานกลางให้ ondansetron + dexamethasone, เสี่ยงสูงเพิ่ม TIVA',
      'For age < 18 years (Apfel is not valid in children). The age item is pre-selected from the date of birth. Risk percentages follow the RCAT PONV guideline 2021 (≈ 10/10/30/50/70%); the original study (Eberhart 2004) reported 9/10/30/55/70%. RCAT words the items as age > 3 years, surgery > 30 min and also counts motion sickness. Number of agents per the Fifth Consensus Guidelines 2025: no risk factor → 1, 1–2 → 2, ≥ 3 → at least 2 plus TIVA; RCAT 2021: medium risk → ondansetron + dexamethasone, high risk → add TIVA.'),
    w: (r, c) => SC_child(c), get: (r, c) => r.povoc || SC_povocAuto(r, c) },
  aldrete: { k: 'aldrete', t: 'score', l: 'Modified Aldrete score', max: 10,
    items: [
      { k: 'act', l: L('การเคลื่อนไหว', 'Activity'), o: [{ p: 2, l: L('ขยับแขนขาได้ 4 ข้าง', 'Moves 4 limbs') }, { p: 1, l: L('ขยับได้ 2 ข้าง', 'Moves 2 limbs') }, { p: 0, l: L('ขยับไม่ได้', 'Unable to move') }] },
      { k: 'resp', l: L('การหายใจ', 'Respiration'), o: [{ p: 2, l: L('หายใจลึก ไอได้', 'Breathes deeply, coughs') }, { p: 1, l: L('หายใจตื้น/เหนื่อย', 'Dyspnea / shallow') }, { p: 0, l: L('หยุดหายใจ', 'Apneic') }] },
      { k: 'circ', l: L('ระบบไหลเวียน', 'Circulation'), o: [{ p: 2, l: L('BP ±20% จากก่อนให้ยา', 'BP ±20% of baseline') }, { p: 1, l: L('BP เปลี่ยน 20–49% จากก่อนให้ยา', 'BP deviates 20–49% from baseline') }, { p: 0, l: L('BP เปลี่ยน ≥ 50% จากก่อนให้ยา', 'BP deviates ≥ 50% from baseline') }] },
      { k: 'cons', l: L('ความรู้สึกตัว', 'Consciousness'), o: [{ p: 2, l: L('ตื่นดี', 'Fully awake') }, { p: 1, l: L('ปลุกตื่น', 'Arousable on calling') }, { p: 0, l: L('ไม่ตอบสนอง', 'Not responding') }] },
      { k: 'spo2', l: 'SpO₂', o: [{ p: 2, l: L('SpO₂ > 92% ใน room air', '> 92% on room air') }, { p: 1, l: L('ต้องให้ O₂ เพื่อ > 90%', 'Needs O₂ for > 90%') }, { p: 0, l: L('< 90% แม้ให้ O₂', '< 90% with O₂') }] }],
    interp: (t, done) => done ? (t >= 9 ? { txt: T('พร้อมจำหน่าย (≥ 9)', 'Meets discharge (≥ 9)'), tone: 'ok' } : { txt: T('ยังไม่พร้อม', 'Not yet'), tone: 'warn' }) : { txt: T('ยังประเมินไม่ครบ', 'Incomplete'), tone: '' },
    h: L('เกณฑ์ ≥ 9 เป็นเกณฑ์ที่ใช้กันทั่วไป — เกณฑ์จำหน่ายเป็นสิ่งที่ภาควิชากำหนด (ASA Standards for Postanesthesia Care)', 'A threshold of ≥ 9 is conventional — the discharge criteria are for the department to set (ASA Standards for Postanesthesia Care).') },
  padss: { k: 'padss', t: 'score', l: 'Modified PADSS (Chung 1995)', max: 10,
    items: [
      { k: 'vs', l: L('สัญญาณชีพ', 'Vital signs'), o: [{ p: 2, l: L('ภายใน 20% ของค่าก่อนผ่าตัด', 'Within 20% of baseline') }, { p: 1, l: '20–40%' }, { p: 0, l: '> 40%' }] },
      { k: 'act', l: L('การเดิน', 'Activity'), o: [{ p: 2, l: L('เดินได้มั่นคง ไม่เวียนศีรษะ', 'Steady gait, no dizziness') }, { p: 1, l: L('ต้องช่วยพยุง', 'Needs assistance') }, { p: 0, l: L('เดินไม่ได้', 'Unable to ambulate') }] },
      { k: 'nv', l: L('คลื่นไส้อาเจียน', 'Nausea / vomiting'), o: [{ p: 2, l: L('ไม่มี / เล็กน้อย', 'Minimal') }, { p: 1, l: L('ปานกลาง ต้องให้ยาฉีด', 'Moderate, parenteral Rx') }, { p: 0, l: L('รุนแรง ไม่ตอบสนองต่อยา', 'Severe, refractory') }] },
      { k: 'pain', l: L('ความปวด', 'Pain'), o: [{ p: 2, l: L('NRS 0–3 ยอมรับได้ คุมได้ด้วยยารับประทาน', 'NRS 0–3, acceptable, oral analgesics') }, { p: 1, l: 'NRS 4–6' }, { p: 0, l: 'NRS 7–10' }] },
      { k: 'bleed', l: L('เลือดออกจากแผล', 'Surgical bleeding'), o: [{ p: 2, l: L('เล็กน้อย ไม่ต้องเปลี่ยนผ้าปิดแผล', 'Minimal') }, { p: 1, l: L('ปานกลาง เปลี่ยน ≤ 2 ครั้ง', 'Moderate, ≤ 2 dressing changes') }, { p: 0, l: L('มาก เปลี่ยนผ้าปิดแผล ≥ 3 ครั้ง', 'Severe, ≥ 3 dressing changes') }] }],
    interp: (t, done) => done ? (t >= 9 ? { txt: T('กลับบ้านได้ (≥ 9)', 'Home-ready (≥ 9)'), tone: 'ok' } : { txt: T('ยังไม่พร้อมกลับบ้าน', 'Not home-ready'), tone: 'warn' }) : { txt: T('ยังประเมินไม่ครบ', 'Incomplete'), tone: '' },
    h: L('ฉบับ Modified PADSS (5 ข้อ) ตัดข้อ "ปัสสาวะได้ / ดื่มน้ำได้" ของ PADSS เดิมออก: ผู้ป่วยความเสี่ยงต่ำไม่จำเป็นต้องปัสสาวะหรือดื่มน้ำได้ก่อนกลับบ้าน (Chung 1995; Association of Anaesthetists/BADS 2019)', 'The Modified PADSS (5 items) dropped the intake/output item of the original PADSS: low-risk patients do not have to void or drink before going home (Chung 1995; Association of Anaesthetists/BADS 2019).') },
  at4: { k: 'at4', t: 'score', l: L('4AT (คัดกรองภาวะสับสนเฉียบพลัน / delirium)', '4AT (rapid delirium screen)'), max: 12,
    items: [
      { k: 'alert', l: L('1. ความตื่นตัว (Alertness)', '1. Alertness'), o: [{ p: 0, l: L('ปกติ', 'Normal') }, { p: 4, l: L('ผิดปกติชัดเจน', 'Clearly abnormal') }] },
      { k: 'amt4', l: L('2. AMT4: อายุ วันเกิด สถานที่ ปีปัจจุบัน', '2. AMT4: age, date of birth, place, year'), o: [{ p: 0, l: L('ตอบถูกทุกข้อ', 'No error') }, { p: 1, l: L('ผิด 1 ข้อ', 'One error') }, { p: 2, l: L('ผิด ≥ 2 ข้อ หรือทดสอบไม่ได้', '≥ 2 errors or untestable') }] },
      { k: 'attn', l: L('3. สมาธิ: บอกชื่อเดือนย้อนหลัง', '3. Attention: months backwards'), o: [{ p: 0, l: L('ถูก ≥ 7 เดือน', '≥ 7 months correct') }, { p: 1, l: L('ถูกน้อยกว่า 7 เดือน หรือปฏิเสธ', 'Fewer, or refuses') }, { p: 2, l: L('ทดสอบไม่ได้', 'Untestable') }] },
      { k: 'acute', l: L('4. เปลี่ยนแปลงเฉียบพลัน หรืออาการขึ้น ๆ ลง ๆ', '4. Acute change or fluctuating course'), o: [{ p: 0, l: L('ไม่มี', 'No') }, { p: 4, l: L('มี', 'Yes') }] }],
    interp: (t, done) => t >= 4 ? { txt: T('≥ 4: อาจมี delirium — แจ้งทีมผู้ดูแล', '≥ 4: possible delirium — notify the team'), tone: 'bad' }
      : !done ? { txt: T('ยังประเมินไม่ครบ', 'Incomplete'), tone: '' }
      : t >= 1 ? { txt: T('1–3: อาจมีความบกพร่องด้านการรู้คิด', '1–3: possible cognitive impairment'), tone: 'warn' }
      : { txt: T('0: ผลคัดกรองเป็นลบ', '0: screen negative'), tone: 'ok' },
    h: L('ใช้เมื่ออายุ ≥ 65 ปี หรือมีอาการสับสนเกิดขึ้นใหม่ ทำซ้ำทุกครั้งที่เยี่ยมอย่างน้อย 3 วัน เริ่มตั้งแต่ห้องพักฟื้น (ESAIC 2023 ซึ่งอ่านต้นฉบับได้เพียงบางส่วน และ ASA 2025 จากบทสรุปทุติยภูมิ) ฉบับภาษาไทย (4AT-T; Kuladee & Prachason 2016) ใช้จุดตัด ≥ 4 (ความไว 83% ความจำเพาะ 86%) — เมื่อถามผู้ป่วยให้ใช้ถ้อยคำของ 4AT-T ฉบับที่ผ่านการตรวจสอบแล้ว ข้อความในช่องนี้เป็นเพียงคำอธิบายเกณฑ์ให้คะแนน ไม่ใช่ฉบับแปลที่ผ่านการ validate',
      'Use for age ≥ 65 or any new confusion; repeat at each visit for at least 3 days starting in recovery (ESAIC 2023, only partly read, and ASA 2025 via a secondary summary). The Thai version (4AT-T; Kuladee & Prachason 2016) uses a cut-off of ≥ 4 (sensitivity 83%, specificity 86%) — when questioning Thai patients use the validated 4AT-T wording; the Thai text here only describes the scoring and is not the validated translation.') },
  dn4: { k: 'dn4', t: 'score', l: L('DN4 (คัดกรองปวดจากเส้นประสาท)', 'DN4 (neuropathic pain screen)'), max: 10, hidePts: true,
    items: [yesNoItem('burn', L('ปวดแสบร้อน', 'Burning')), yesNoItem('cold', L('ปวดเย็น', 'Painful cold')), yesNoItem('shock', L('ปวดเหมือนไฟช็อต', 'Electric shocks')), yesNoItem('ting', L('ชาเหมือนเข็มทิ่ม', 'Tingling')), yesNoItem('pin', L('เหมือนมดไต่', 'Pins and needles')), yesNoItem('numb', L('ชา', 'Numbness')), yesNoItem('itch', L('คัน', 'Itching')), yesNoItem('htouch', L('ตรวจพบชาต่อการสัมผัส', 'Hypoesthesia to touch')), yesNoItem('hpin', L('ตรวจพบชาต่อเข็ม', 'Hypoesthesia to pinprick')), yesNoItem('brush', L('ปวดเมื่อลูบเบา ๆ', 'Brushing allodynia'))],
    interp: (t, done) => ({ txt: t >= 4 ? T('น่าจะเป็น neuropathic pain (≥ 4)', 'Likely neuropathic (≥ 4)') : T('ไม่เข้าเกณฑ์ neuropathic', 'Below neuropathic cut-off'), tone: t >= 4 ? 'warn' : 'ok' }) },
  q2: { k: 'q2', t: 'score', l: L('2Q คัดกรองภาวะซึมเศร้า (กรมสุขภาพจิต)', '2Q depression screen (Thai DMH)'), max: 2, hidePts: true,
    items: [yesNoItem('q1', L('ใน 2 สัปดาห์ที่ผ่านมา รู้สึกหดหู่ เศร้า หรือท้อแท้สิ้นหวัง', 'Past 2 weeks: felt down, depressed or hopeless')), yesNoItem('q2', L('ใน 2 สัปดาห์ที่ผ่านมา รู้สึกเบื่อ ทำอะไรก็ไม่เพลิดเพลิน', 'Past 2 weeks: little interest or pleasure'))],
    interp: t => t ? { txt: T('มีความเสี่ยง — ประเมินต่อด้วย 9Q', 'Positive — continue with 9Q'), tone: 'warn' } : { txt: T('ปกติ', 'Negative'), tone: 'ok' } }
};

/* ---------------- v3 option lists for new fields (stored value = v; labels bilingual) ---------------- */
const SC_NM_QUAL = 'Neuromuscular monitoring (TOF)', SC_NM_QUANT = 'Neuromuscular monitoring (quantitative TOF ratio)';
const SC_val = x => (typeof x === 'string' ? x : x.v);
/* monitors: the list entry is split into qualitative (existing value, relabelled) and quantitative (new value) */
const FORM_MONITORS = (() => {
  const out = LISTS.monitors.map(x => (x === SC_NM_QUAL ? SC_o(x, 'Neuromuscular monitoring — qualitative (TOF count)', 'Neuromuscular monitoring — qualitative (TOF count)') : x));
  if (!LISTS.monitors.some(x => /quantitative/i.test(SC_val(x)))) { const i = LISTS.monitors.indexOf(SC_NM_QUAL); out.splice(i < 0 ? out.length : i + 1, 0, SC_o(SC_NM_QUANT, 'Neuromuscular monitoring — quantitative (TOF ratio)', 'Neuromuscular monitoring — quantitative (TOF ratio)')); }
  return out;
})();
/* WHO Surgical Safety Checklist 2009: wording of two items and one missing time-out item (stored values unchanged) */
const FORM_WHO_TXT = { 'Blood loss risk > 500 mL planned': 'Blood loss risk > 500 mL (7 mL/kg in children): IV access and fluids planned', 'Antibiotic within 60 min': 'Antibiotic within 60 min (or not applicable)' };
const FORM_WHO_ADD = { timeOut: [['Sterility confirmed, equipment issues reviewed', 'Critical events reviewed']] };
const SC_whoOpts = k => {
  const out = [...(LISTS.who[k] || [])];
  (FORM_WHO_ADD[k] || []).forEach(([v, after]) => { if (out.some(x => SC_val(x) === v)) return; const i = out.findIndex(x => SC_val(x) === after); out.splice(i < 0 ? out.length : i + 1, 0, v); });
  return out.map(x => (typeof x === 'string' && FORM_WHO_TXT[x] ? SC_o(x, FORM_WHO_TXT[x], FORM_WHO_TXT[x]) : x));
};
/* PACU handover grouped by ISBAR (ANZCA PS53 2026 pilot, PS04(A) 2020); the seven v2 values are kept */
const FORM_HANDOVER = [
  { l: L('I — ระบุตัว (Identify)', 'I — Identify'), o: [SC_o('Identity & procedure', 'ตัวผู้ป่วยและการผ่าตัด'), SC_o('Allergy & drugs given', 'ประวัติแพ้ และยาที่ได้รับ')] },
  { l: L('S — สถานการณ์ (Situation)', 'S — Situation'), o: [SC_o('Anesthetic technique', 'เทคนิคการระงับความรู้สึก'), SC_o('Airway: device, grade, difficulty', 'ทางเดินหายใจ: อุปกรณ์ เกรด ความยาก')] },
  { l: L('B — ภูมิหลัง (Background)', 'B — Background'), o: [SC_o('Comorbidity / pre-op status', 'โรคร่วมและสภาพก่อนผ่าตัด'), SC_o('Intra-op events', 'เหตุการณ์ระหว่างผ่าตัด')] },
  { l: L('A — การประเมิน (Assessment)', 'A — Assessment'), o: [SC_o('Drug times: last opioid, antiemetic, next antibiotic, reversal + TOF ratio', 'เวลาให้ยา: opioid ครั้งสุดท้าย, ยาแก้อาเจียน, antibiotic ครั้งถัดไป, ยาแก้ฤทธิ์ + TOF ratio'), SC_o('Fluid / blood balance', 'สารน้ำ เลือดที่เสีย และปัสสาวะ', 'Fluids, blood loss, urine'), SC_o('Lines, drains, catheters', 'สาย ท่อระบาย และสายสวน'), SC_o('Regional block: type, time, expected regression', 'Regional block: ชนิด เวลา และเวลาที่คาดว่าหมดฤทธิ์'), SC_o('Current vitals, pain, temperature', 'สัญญาณชีพ ความปวด และอุณหภูมิขณะส่งต่อ')] },
  { l: L('R — ข้อเสนอแนะ (Recommendation)', 'R — Recommendation'), o: [SC_o('Analgesia plan', 'แผนระงับปวด'), SC_o('PONV plan', 'แผนป้องกัน/รักษา PONV'), SC_o('O₂ device & flow', 'อุปกรณ์และอัตราการให้ O₂'), SC_o('Monitoring orders', 'คำสั่งการเฝ้าระวัง'), SC_o('Escalation contact', 'ผู้ที่ต้องติดต่อเมื่อมีปัญหา'), SC_o('Expected discharge criteria', 'เกณฑ์จำหน่ายที่คาดไว้'), SC_o('Specific concerns', 'ข้อกังวลเฉพาะ')] }
];
const FORM_DA_DEVICES = [...LISTS.laryngoscopy.filter(x => SC_val(x) !== 'Not applicable'), 'Supraglottic airway (SGA)', 'Facemask ventilation', 'Front-of-neck access (eFONA)'];
const FORM_DA_FOLLOW = [SC_o('Patient told verbally and in writing', 'แจ้งผู้ป่วยด้วยวาจาและเป็นลายลักษณ์อักษร'), SC_o('Airway alert card / form issued', 'มอบบัตรหรือแบบแจ้งเตือน airway'), SC_o('Alert coded in HIS', 'ลงรหัสแจ้งเตือนใน HIS')];
const FORM_HYPO = [SC_o('ASA II–V', 'ASA II–V'), SC_o('Pre-op temperature < 36 °C', 'อุณหภูมิก่อนผ่าตัด < 36 °C'), SC_o('Combined GA + RA', 'GA ร่วมกับ RA'), SC_o('Major / complex surgery', 'การผ่าตัดใหญ่/ซับซ้อน'), SC_o('Cardiovascular risk', 'มีความเสี่ยงระบบหัวใจและหลอดเลือด')];
const FORM_WARMING = ['Forced-air warmer', 'Warm blanket', 'Fluid warmer'];
const FORM_ANTIEMETICS = (DRUG_CLASS.antiemetic ? DRUG_CLASS.antiemetic.d : []).slice();
const FORM_PDPH_RED = [SC_o('None', 'ไม่มี'), SC_o('Focal neurological deficit', 'ความผิดปกติทางระบบประสาทเฉพาะที่ (focal deficit)'), SC_o('Visual change', 'การมองเห็นผิดปกติ'), SC_o('Altered consciousness', 'ระดับความรู้สึกตัวเปลี่ยน'), SC_o('Seizure', 'ชัก')];
const FORM_ODS_HOME = [SC_o('Responsible adult escort', 'มีผู้ใหญ่ที่รับผิดชอบพากลับบ้านและดูแล'), SC_o('Written instructions with contact number', 'ได้รับคำแนะนำเป็นลายลักษณ์อักษรพร้อมเบอร์ติดต่อ'), SC_o('Next-day call booked', 'นัดโทรติดตามวันรุ่งขึ้นแล้ว')];
const FORM_ODS_SPINAL = [SC_o('Perianal (S4–5) sensation returned', 'การรับความรู้สึกรอบทวารหนัก (S4–5) กลับมาแล้ว'), SC_o('Plantar flexion at pre-op strength', 'Plantar flexion แรงเท่าก่อนผ่าตัด'), SC_o('Big-toe proprioception intact', 'Proprioception ของนิ้วหัวแม่เท้าปกติ')];

/* ---------------- v3 lookups shared by the prompts ---------------- */
const SC_logOf = c => (c && c.c && c.c.intra && Array.isArray(c.c.intra.druglog) ? c.c.intra.druglog : []);
const SC_drugNames = (r, c) => [...SC_logOf(c).map(d => d.drug), ...(Array.isArray(r && r.agents) ? r.agents.map(a => a.drug) : [])].filter(Boolean);
const SC_ofClass = (r, c, k) => [...new Set(SC_drugNames(r, c).filter(d => drugClass(d) === k))];
const SC_tech = c => (c && c.c ? (Array.isArray(c.c.intra.tech) ? c.c.intra.tech : (c.c.preop.tech || [])) : []);
const SC_neuraxial = c => SC_has(SC_tech(c), /spinal|epidural|caudal|intrathecal/i);
const SC_isTube = r => /ETT|tube|tracheal/i.test((r && r.awDevice) || '');
const SC_minsFrom = (a, b) => { const x = toMin(a), y = toMin(b); if (x == null || y == null || isNaN(x) || isNaN(y)) return null; return y - x < 0 ? y - x + 1440 : y - x; };
const SC_addHM = (t, m) => { const x = toMin(t) + m; return `${pad(Math.floor(x / 60) % 24)}:${pad(x % 60)}`; };
const SC_nxRoute = d => /\b(IT|intrathecal|spinal|epidural|ED|caudal)\b/i.test(`${(d && d.route) || ''} ${(d && d.amt) || ''}`);

/* ---------------- Pre-op prompts ---------------- */
/* timing of the assessment — ESAIC 2025 R1.3 (clinical practice statement) */
function SC_preWhen(c) {
  const cs = c && c.c; if (!cs || !cs.date) return null;
  const s = cs.sign && cs.sign.preop, at = s && s.at ? (s.at.includes(' ') ? s.at : `${cs.date} ${s.at}`) : `${TODAY} ${nowHM()}`;
  const a = new Date(at.replace(' ', 'T')), b = new Date(`${cs.date}T${/^\d\d:\d\d$/.test(cs.start || '') ? cs.start : '08:00'}`);
  return isNaN(a) || isNaN(b) ? null : { signed: !!s, at, h: (b - a) / 36e5 };
}
function SC_preTiming(r, c) {
  const w = SC_preWhen(c), rule = SC_muted(T('ประเมินภายใน 30 วันก่อนผ่าตัด และให้วิสัญญีแพทย์ผู้ดูแลตรวจซ้ำภายใน 48 ชม. ก่อนผ่าตัด', 'Assess within 30 days of surgery; the attending anesthetist re-checks within 48 h before surgery')) + SC_ref('ESAIC 2025 R1.3 (clinical practice statement)');
  if (!w) return rule;
  const when = w.signed ? T(`ลงนามเมื่อ ${fmtDT(w.at)}`, `Signed ${fmtDT(w.at)}`) : T('ยังไม่ได้ลงนาม (นับจากเวลานี้)', 'Not signed yet (counted from now)');
  const gap = w.h < 0 ? T('หลังเวลาเริ่มผ่าตัดที่นัดไว้', 'after the scheduled start') : w.h < 48 ? T(`${Math.round(w.h)} ชม. ก่อนผ่าตัด`, `${Math.round(w.h)} h before surgery`) : T(`${Math.floor(w.h / 24)} วันก่อนผ่าตัด`, `${Math.floor(w.h / 24)} days before surgery`);
  const pill = w.h > 720 ? SC_pill('warn', T('เกิน 30 วัน — ควรประเมินใหม่', 'Older than 30 days — reassess'))
    : w.h > 48 ? (r.recheck48 === 'yes' ? SC_pill('ok', T('ตรวจซ้ำภายใน 48 ชม. แล้ว', 'Re-checked within 48 h')) : SC_pill('warn', T('เกิน 48 ชม. — รอวิสัญญีแพทย์ผู้ดูแลตรวจซ้ำก่อนผ่าตัด', 'Older than 48 h — attending anesthetist to re-check before surgery')))
    : SC_pill('ok', T('อยู่ในช่วง 48 ชม. ก่อนผ่าตัด', 'Within 48 h of surgery'));
  return `${when} — ${gap} ${pill}<br>${rule}`;
}
const SC_preOld = (r, c) => { const w = SC_preWhen(c); return !!(w && w.h > 48) || !isEmpty(r.recheck48); };
/* malignant hyperthermia screen — review of the RCAT Thailand MH Guidelines 2026 (secondary) */
const SC_mhPos = r => SC_has((r && r.mhScreen) || [], /^(?!None$)/) || SC_has((r && r.ros_msk) || [], /malignant hyperthermia/i);
function SC_mhAlert(r) {
  if (!SC_mhPos(r)) return '';
  return SC_box('bad', `${T('MH-susceptible (คัดกรองพบความเสี่ยง) — trigger-free anesthesia', 'MH-susceptible (screen positive) — trigger-free anesthesia')} ${SC_sec()}`,
    SC_ul([T('วางแผน trigger-free anesthesia และเตรียมเครื่องดมยาสลบ (machine preparation)', 'Plan trigger-free anesthesia and prepare the anesthesia machine'),
      T('ตรวจสอบว่ามี dantrolene พร้อมใช้ (ราชวิทยาลัยฯ: อย่างน้อย 10 vials)', 'Check that dantrolene is available (RCAT minimum: 10 vials)'),
      T('Capnography และวัด core temperature ต่อเนื่องทุกราย ไม่ว่าการระงับความรู้สึกจะนานเท่าใด', 'Capnography and continuous core temperature in every case, whatever the duration')])
    + SC_ref(T('บทความทบทวนแนวทาง MH ของราชวิทยาลัยวิสัญญีแพทย์ฯ พ.ศ. 2569 (Thai J Anesthesiol 2026;52(5):357–363) — ยังไม่ได้เปิดแนวทางฉบับเต็ม', 'Review of the RCAT Thailand MH Guidelines 2026 (Thai J Anesthesiol 2026;52(5):357–363) — the guideline itself was not opened')));
}
const SC_onGLP = (r, c) => ((r && r.meds) || (c && c.p && c.p.meds) || []).some(m => m && m.g && ((DRUG[m.g] && /GLP-1/i.test(DRUG[m.g].c || '')) || /glutide|tirzepatide|enatide/i.test(m.g)));
/* airway predictors: adds snoring, observed apnea and neck ≥ 40 cm (DAS 2025) to airwayPredictors() without repeating what it already shows */
function SC_awPred(r, c) {
  const base = airwayPredictors(r, c), sb = r.stopbang || {}, add = [];
  const push = (re, th, en) => { if (!re.test(base)) add.push(SC_pill('warn', T(th, en))); };   // skipped when airwayPredictors() already reports it
  if (+sb.s === 1 || (r.ros_resp || []).includes('Snoring')) push(/snor|กรน/i, 'กรนเสียงดัง', 'Loud snoring');
  if (+sb.o === 1) push(/apn[oe]|หยุดหายใจ/i, 'มีคนเห็นหยุดหายใจขณะหลับ', 'Observed apnea');
  if (+sb.n === 1) push(/40 ?(cm|ซม)/i, 'รอบคอ ≥ 40 ซม.', 'Neck ≥ 40 cm');
  if (!add.length) return base;
  return `${/class="pill/.test(base) ? base + ' ' : ''}${add.join(' ')}${SC_child(c) ? '' : ` ${SC_muted(T('DAS 2025 (ผู้ใหญ่): ประวัติใส่ท่อยาก OSA และการกรน เป็นตัวทำนายที่มีน้ำหนักมากกว่าความอ้วน', 'DAS 2025 (adults) ranks previous difficulty, OSA and snoring above obesity as predictors'))}`}`;
}
/* hypothermia risk — RCAT 2024 (adults): high risk = ≥ 2 factors */
function SC_hypoAuto(r) {
  const out = [], pc = procOf(r), g = r.grade || (pc && pc.grade);
  if (+r.asa >= 2 && +r.asa <= 5) out.push('ASA II–V');
  if (num(r.bt) != null && +r.bt < 36) out.push('Pre-op temperature < 36 °C');
  if (r.plan === 'GA combined RA') out.push('Combined GA + RA');
  if (g === 'major') out.push('Major / complex surgery');
  return out;
}
const SC_hypoList = r => (Array.isArray(r.hypoRisk) ? r.hypoRisk : SC_hypoAuto(r));
function SC_hypoChk(r) {
  const n = SC_hypoList(r).length, bt = num(r.bt);
  const pill = n >= 2 ? SC_pill('warn', T(`เสี่ยงสูง (${n} ข้อ — เกณฑ์ ≥ 2 ข้อ)`, `High risk (${n} factors — threshold ≥ 2)`)) : SC_pill('', T(`${n} ข้อ — ไม่ถึงเกณฑ์เสี่ยงสูง (≥ 2 ข้อ)`, `${n} factor${n === 1 ? '' : 's'} — below the high-risk threshold (≥ 2)`));
  return `${pill} ${SC_muted(T(`วัดอุณหภูมิภายใน 1 ชม. ก่อนออกจากหอผู้ป่วย${bt != null ? ` (ค่าที่บันทึก ${bt} °C)` : ''} วัดก่อนเริ่มระงับความรู้สึกและทุก 30 นาทีเมื่อนานกว่า 30 นาที จำหน่ายจากห้องพักฟื้นเมื่อ ≥ 36 °C`, `Measure temperature within 1 h before leaving the ward${bt != null ? ` (recorded ${bt} °C)` : ''}; before induction and every 30 min when anesthesia lasts > 30 min; discharge from recovery at ≥ 36 °C`))}${SC_ref(T('ราชวิทยาลัยวิสัญญีแพทย์ฯ แนวทางป้องกันและรักษาภาวะอุณหภูมิกายต่ำ พ.ศ. 2567 (ผู้ใหญ่ ≥ 18 ปี)', 'RCAT perioperative hypothermia guideline 2024 (adults ≥ 18 y)'))}`;
}
const SC_frail = (r, c) => { const a = SC_age(c); return (a != null && a >= 65) || SC_has(r.ros_other, /Frailty/i) || SC_has(r.mods, /Frailty/i) || !isEmpty(r.cfs); };

/* ---------------- Intra-op prompts ---------------- */
/* airway: attempt limit (DAS 2025), waveform capnography (PUMA 2022), follow-through after a difficult airway (DAS 2025, ESAIC 2025 R6.6) */
function SC_awChk(r) {
  const out = [], n = num(r.attempts);
  if (n != null && n > 3) out.push(SC_adv('bad', T(`พยายามใส่ท่อ ${n} ครั้ง (> 3) — DAS 2025: ใส่ท่อไม่เกิน 3 ครั้ง + อีก 1 ครั้งโดยผู้ที่มีประสบการณ์มากกว่า จากนั้นเปลี่ยนเป็น SGA ซึ่งพยายามได้ไม่เกิน 3 ครั้ง การพยายามซ้ำ ๆ นำไปสู่ภาวะให้ออกซิเจนไม่ได้`, `${n} intubation attempts (> 3) — DAS 2025: at most 3 attempts + 1 by a more experienced colleague, then SGA, at most 3 attempts. Repeated attempts lead to the "cannot oxygenate" spiral.`)));
  if (SC_isTube(r) && !(r.tubeConfirm || []).includes('Sustained waveform EtCO₂')) out.push(SC_adv('warn', T('ยังไม่ได้บันทึกการยืนยันตำแหน่งท่อด้วย waveform EtCO₂ ต่อเนื่อง — การฟังปอด ไอน้ำในท่อ และการขยับของทรวงอก ไม่สามารถตัดภาวะใส่ท่อเข้าหลอดอาหารได้', 'Tube position not yet confirmed by sustained waveform EtCO₂ — auscultation, misting and chest rise do not exclude oesophageal intubation.')));
  if (r.da === 'yes') { const miss = FORM_DA_FOLLOW.filter(o => !(r.daFollow || []).includes(o.v)).map(o => tx(o)); if (miss.length) out.push(SC_adv('warn', `${T('Difficult airway — ยังไม่ได้บันทึก', 'Difficult airway — not yet recorded')}: ${miss.join(' · ')}`)); }
  if (!out.length) return r.awDevice ? SC_pill('ok', T('ไม่มีข้อที่ต้องเตือน', 'Nothing to flag')) : SC_muted(T('จะเตือนเมื่อพยายามใส่ท่อเกิน 3 ครั้ง หรือยังไม่ได้ยืนยันตำแหน่งท่อด้วย waveform EtCO₂', 'Flags more than 3 attempts and a tube not confirmed by waveform EtCO₂'));
  return out.join(SC_gap) + SC_ref(T('DAS 2025 (Br J Anaesth 2026;136:283–307 — อ่านฉบับเต็มจากสำเนาที่สมาคมวิสัญญีแพทย์เอกวาดอร์เผยแพร่); PUMA 2022; ESAIC 2025 R6.6', 'DAS 2025 (Br J Anaesth 2026;136:283–307 — full text read from a copy hosted by the Ecuadorian Society of Anesthesiology); PUMA 2022; ESAIC 2025 R6.6'));
}
/* neuromuscular block: monitoring, reversal, TOF ratio before extubation (ASA 2023, ESAIC 2023, Association of Anaesthetists 2021) */
const SC_nmGiven = (r, c) => SC_ofClass(r, c, 'nmb').length > 0;
const SC_nmQuant = r => r.nmMonitor === 'quant' || SC_has(r.monitors, /quantitative/i) || SC_has(r.tech, /Quantitative neuromuscular/i);
const SC_nmMode = r => r.nmMonitor || (SC_nmQuant(r) ? 'quant' : (r.monitors || []).includes(SC_NM_QUAL) ? 'qual' : '');
const SC_nmShow = (r, c) => SC_nmGiven(r, c) || !!(r.nmMonitor || r.reversal || r.reversalDose || r.tofrExt);
const SC_revOf = (r, c) => { const is = d => d && drugClass(d.drug) === 'reversal', hit = [...SC_logOf(c)].reverse().find(is) || [...((r && r.agents) || [])].reverse().find(is); return hit ? { drug: /^sugam/i.test(hit.drug) ? 'Sugammadex' : /^neost/i.test(hit.drug) ? 'Neostigmine' : '', dose: hit.amt || `${hit.dose || ''} ${hit.unit || ''}`.trim() } : null; };
function SC_nmChk(r) {
  const v = num(r.tofrExt), ratio = v == null ? null : v > 1.5 ? v / 100 : v;
  const ref = SC_ref(T('ASA 2023 (บทคัดย่อและบทสรุปของ APSF): TOF ratio ≥ 0.9; ESAIC 2023 (บทคัดย่อ) และ Association of Anaesthetists 2021: > 0.9', 'ASA 2023 (abstract and APSF summaries): TOF ratio ≥ 0.9; ESAIC 2023 (abstract) and Association of Anaesthetists 2021: > 0.9'));
  if (ratio == null) return SC_adv('warn', T('ยังไม่ได้บันทึก TOF ratio ก่อนถอดท่อ — ยืนยัน TOF ratio ≥ 0.9 ด้วยเครื่องวัดเชิงปริมาณที่ adductor pollicis ก่อนถอดท่อ การทดสอบทางคลินิกตรวจไม่พบ residual block', 'TOF ratio before extubation not recorded — confirm a TOF ratio ≥ 0.9 with a quantitative monitor at the adductor pollicis before extubation; clinical tests miss residual block.')) + ref;
  if (ratio < 0.9) return SC_adv('bad', T(`TOF ratio ${ratio.toFixed(2)} < 0.9 — ยังมี residual neuromuscular blockade ยังไม่ถึงเกณฑ์ถอดท่อ`, `TOF ratio ${ratio.toFixed(2)} < 0.9 — residual neuromuscular blockade; the extubation threshold is not met`)) + ref;
  return SC_pill('ok', T(`TOF ratio ${ratio.toFixed(2)} — ถึงเกณฑ์ ≥ 0.9`, `TOF ratio ${ratio.toFixed(2)} — meets ≥ 0.9`)) + (SC_nmQuant(r) ? '' : ` ${SC_muted(T('TOF ratio ต้องวัดด้วยเครื่องเชิงปริมาณ — ตรวจสอบชนิดการเฝ้าระวังที่บันทึกไว้', 'A TOF ratio needs a quantitative monitor — check the monitoring type recorded'))}`) + ref;
}
/* monitoring gaps: the minimum standard turned into case-specific reminders */
function SC_monGaps(r, c) {
  if (!r.anesStart) return SC_muted(T('จะตรวจสอบเมื่อลงเวลาเริ่มระงับความรู้สึก', 'Checked once the anesthesia start time is recorded'));
  const mon = r.monitors || [], tech = r.tech || [], has = re => SC_has(mon, re), gaps = [];
  const basic = [['ECG', /^ECG/i], ['NIBP', /NIBP|Arterial line/i], ['SpO₂', /SpO/i]].filter(x => !has(x[1])).map(x => x[0]);
  if (basic.length) gaps.push(T(`ยังไม่ได้ติ๊กการเฝ้าระวังพื้นฐานที่ต้องมีทุกราย: ${basic.join(', ')}`, `Basic monitors required for every anesthetic are not ticked: ${basic.join(', ')}`));
  const ga = /GA/.test(r.mainTech || ''), airway = SC_isTube(r) || /LMA|SGA|laryngeal/i.test(r.awDevice || '') || SC_has(tech, /endotracheal|lumen|Laryngeal mask|Tracheostomy/i);
  if (ga && airway && !has(/EtCO/i)) gaps.push(T('GA ใส่ท่อ/SGA โดยไม่มี waveform EtCO₂', 'GA with a tracheal tube or SGA without waveform EtCO₂'));
  if (r.mainTech === 'MAC' && !has(/EtCO/i)) gaps.push(T('MAC / sedation โดยไม่มีการเฝ้าระวัง CO₂ ลมหายใจออก (ต้องมีเมื่อ sedation ระดับปานกลาง–ลึก)', 'MAC / sedation without exhaled CO₂ monitoring (needed for moderate–deep sedation)'));
  const nmb = SC_nmGiven(r, c);
  if (nmb && !SC_nmQuant(r)) gaps.push(T('ให้ยาหย่อนกล้ามเนื้อโดยไม่มี quantitative TOF', 'Neuromuscular blocker given without quantitative TOF monitoring'));
  if (nmb && SC_has(tech, /TIVA|TCI/i) && !has(/Processed EEG|BIS/i) && !SC_has(tech, /Processed EEG/i)) gaps.push(T('TIVA/TCI ร่วมกับยาหย่อนกล้ามเนื้อโดยไม่มี processed EEG', 'TIVA/TCI with a neuromuscular blocker but no processed EEG'));
  const dur = SC_minsFrom(r.anesStart, r.anesEnd || nowHM());
  if (dur != null && dur > 30) {
    const temps = (r.vitals || []).filter(v => v && v.t && num(v.temp) != null);
    if (!has(/Temp/i) && !temps.length) gaps.push(T('ระงับความรู้สึก > 30 นาที โดยไม่มีการวัดอุณหภูมิ', 'Anesthesia > 30 min without temperature monitoring'));
    if (temps.length) {
      const pts = [0, ...temps.map(v => SC_minsFrom(r.anesStart, v.t)).filter(m => m != null && m <= dur).sort((a, b) => a - b), dur];
      const worst = Math.max(...pts.slice(1).map((m, i) => m - pts[i]));
      if (worst > 30) gaps.push(T(`ไม่ได้บันทึกอุณหภูมิทุก 30 นาที (เว้นนานสุด ${worst} นาที)`, `Temperature not recorded every 30 min (longest gap ${worst} min)`));
      const low = Math.min(...temps.map(v => +v.temp));
      if (low < 36) gaps.push(T(`อุณหภูมิต่ำสุด ${low} °C (< 36 °C = hypothermia)`, `Lowest temperature ${low} °C (< 36 °C = hypothermia)`));
    }
    if (!(r.warming || []).length) gaps.push(T('ระงับความรู้สึก > 30 นาที โดยยังไม่ได้บันทึกการให้ความอบอุ่น (active warming)', 'Anesthesia > 30 min with no active warming recorded'));
  }
  const ref = SC_ref(T('ASA Standards for Basic Anesthetic Monitoring (แก้ไข 15 ต.ค. 2025); Association of Anaesthetists 2021; ราชวิทยาลัยวิสัญญีแพทย์ฯ 2567 (อุณหภูมิ); NICE CG65; ESAIC delirium 2023 (ข้อ 5.1–5.2, คำแนะนำระดับอ่อน)', 'ASA Standards for Basic Anesthetic Monitoring (amended 15 Oct 2025); Association of Anaesthetists 2021; RCAT 2024 (temperature); NICE CG65; ESAIC delirium 2023 (rec. 5.1–5.2, weak)'));
  return (gaps.length ? gaps.map(g => SC_pill('warn', g)).join(' ') : SC_pill('ok', T('ไม่พบช่องว่างเทียบกับมาตรฐานขั้นต่ำ', 'No gaps against the minimum standard'))) + ref;
}
/* PONV: recommended (pre-op Apfel / POVOC) versus given */
const SC_antiCanon = n => FORM_ANTIEMETICS.find(d => String(n).toLowerCase().startsWith(d.toLowerCase().split(' ')[0])) || n;
const SC_ponvAuto = (r, c) => [...new Set(SC_ofClass(r, c, 'antiemetic').map(SC_antiCanon))];
const SC_ponvGiven = (r, c) => (Array.isArray(r.ponvRx) ? r.ponvRx : SC_ponvAuto(r, c)).map(x => (x === 'Other' ? (r.ponvRx_other || T('อื่น ๆ', 'Other')) : x));
function SC_ponvPlan(c) {
  const pre = (c && c.c && c.c.preop) || {}, child = SC_child(c), f = child ? SCORES.povoc : SCORES.apfel, v = child ? (pre.povoc || SC_povocAuto(pre, c)) : pre.apfel;
  if (!v || !scoreDone(f, v)) return { child, done: false };
  const t = scoreTotal(f, v);
  return { child, done: true, t, min: child ? (t === 0 ? 1 : 2) : (t === 0 ? 0 : t <= 2 ? 2 : 3), txt: child ? (t === 0 ? '1' : t <= 2 ? '2' : '≥ 2 + TIVA') : (t === 0 ? '' : t <= 2 ? '2' : '3–4') };
}
function SC_ponvCmp(r, c) {
  const plan = SC_ponvPlan(c), given = SC_ponvGiven(r, c), n = given.length, name = plan.child ? 'POVOC' : 'Apfel';
  const g = n ? `${T('ให้แล้ว', 'Given')} <b>${n}</b> ${T('ชนิด', n === 1 ? 'agent' : 'agents')} (${given.map(esc).join(', ')})` : T('ยังไม่ได้บันทึกยาป้องกัน', 'No prophylactic antiemetic recorded');
  const ref = SC_ref(T('ราชวิทยาลัยวิสัญญีแพทย์ฯ แนวทาง PONV พ.ศ. 2564; Fifth Consensus Guidelines for PONV 2025', 'RCAT PONV guideline 2021; Fifth Consensus Guidelines for PONV 2025'));
  if (!plan.done) return `${g} ${SC_muted(T(`ยังไม่ได้ประเมิน ${name} score ในแบบประเมินก่อนผ่าตัด จึงยังไม่มีจำนวนที่แนะนำ`, `${name} score not completed in the pre-op form, so there is no recommended number yet`))}${ref}`;
  if (!plan.child && plan.t === 0) return `${T('Apfel 0 (เสี่ยงต่ำ)', 'Apfel 0 (low risk)')} · ${g} ${SC_muted(T('Fifth Consensus 2025 ขยายการป้องกัน 2 วิธีไปถึงผู้ใหญ่ทุกระดับความเสี่ยง', 'The Fifth Consensus 2025 extends two interventions to adults at any risk'))}${ref}`;
  const tiva = plan.t >= 3 && !SC_has(r.ponvRisk, /TIVA/i) && !SC_has(r.tech, /TIVA|TCI/i) ? ` ${SC_muted(T('เสี่ยงสูง: ลดปัจจัยเสี่ยงร่วมด้วย (TIVA, ลด opioid)', 'High risk: add risk reduction (TIVA, opioid-sparing)'))}` : '';
  return `${T('แนะนำ', 'Recommended')} <b>${plan.txt}</b> ${T('ชนิด', 'agents')} (${name} ${plan.t}) · ${g} ${n < plan.min ? SC_pill('warn', T('น้อยกว่าที่แนะนำ', 'Fewer than recommended')) : SC_pill('ok', T('ครบตามที่แนะนำ', 'Meets the recommendation'))}${tiva}${ref}`;
}
/* crisis cards for anaphylaxis, LAST and suspected malignant hyperthermia (intra-op and PACU complication tables) */
function SC_crisisAna(row, r, c) {
  const t0 = /^\d\d:\d\d$/.test(row.time || '') ? row.time : '', log = [...SC_logOf(c), ...(Array.isArray(r.meds) ? r.meds.filter(m => m && m.drug && m.t) : [])];
  const ref = (c && c.c && c.c.intra.anesStart) || '', rel = x => (ref ? SC_minsFrom(ref, x) : toMin(x));   // minutes since anesthesia start, so cases crossing midnight sort correctly
  const agents = [...new Set((t0 ? log.filter(d => d.t && rel(d.t) != null && rel(d.t) <= rel(t0)) : log).map(d => d.drug).filter(Boolean))];
  const at = m => (t0 ? ` (≈ ${SC_addHM(t0, m)})` : '');
  return SC_box('bad', T('Anaphylaxis — สิ่งที่ต้องบันทึกและติดตาม', 'Anaphylaxis — what to record and follow up'), SC_ul([
    T('ระดับความรุนแรง (grade) ของปฏิกิริยา', 'Grade of the reaction'),
    T(`Serum tryptase: เมื่ออาการคงที่, ที่ 1 ชม.${at(60)}, ที่ 4 ชม.${at(240)} และค่า baseline หลัง > 24 ชม.`, `Serum tryptase: once stable, at 1 h${at(60)}, at 4 h${at(240)}, and a baseline after > 24 h`),
    `${T('ระบุยาและสารทุกชนิดที่ได้รับก่อนเริ่มมีอาการ', 'List every agent given before onset')}${agents.length ? `: <b>${agents.map(esc).join(', ')}</b> ${SC_muted(T('(จากบันทึกยา — เพิ่มสารอื่นที่ไม่อยู่ในบันทึก)', '(from the drug log — add anything not in the log)'))}` : ''}`,
    T('มอบจดหมายแจ้งเหตุการณ์ให้ผู้ป่วย', 'Give the patient a letter'), T('ส่งต่อคลินิกภูมิแพ้', 'Refer to an allergy clinic'), T('ติดธงแพ้ใน HIS', 'Flag the allergy in the HIS')])
    + SC_ref('ANZAAG–ANZCA 2022 (card 6); RCoA NAP6, chapter 14 (2018)'));
}
function SC_crisisLAST(w) {
  const lip = !w ? T('> 70 kg: bolus 100 mL แล้วให้ 250 mL ใน 15–20 นาที; < 70 kg: bolus 1.5 mL/kg แล้วให้ 0.25 mL/kg/min', '> 70 kg: 100 mL bolus, then 250 mL over 15–20 min; < 70 kg: 1.5 mL/kg bolus, then 0.25 mL/kg/min')
    : w > 70 ? T('bolus 100 mL แล้วให้ 250 mL ใน 15–20 นาที (เกณฑ์ > 70 kg)', '100 mL bolus, then 250 mL over 15–20 min (> 70 kg rule)')
    : T(`bolus 1.5 mL/kg = ${Math.round(1.5 * w)} mL แล้วให้ 0.25 mL/kg/min = ${+(0.25 * w).toFixed(1)} mL/min (เกณฑ์ < 70 kg)`, `1.5 mL/kg bolus = ${Math.round(1.5 * w)} mL, then 0.25 mL/kg/min = ${+(0.25 * w).toFixed(1)} mL/min (< 70 kg rule)`);
  return SC_box('bad', T('LAST (local anesthetic systemic toxicity)', 'LAST (local anesthetic systemic toxicity)'), SC_ul([
    `Lipid emulsion 20%${w ? ` — ${T('น้ำหนักที่บันทึก', 'recorded weight')} ${w} kg` : ''}: ${lip}`,
    T(`ขนาดสูงสุด 12 mL/kg${w ? ` = ${Math.round(12 * w)} mL` : ''}`, `Maximum 12 mL/kg${w ? ` = ${Math.round(12 * w)} mL` : ''}`),
    T(`Epinephrine < 1 mcg/kg${w ? ` (< ${Math.round(w)} mcg)` : ''}; หลีกเลี่ยง vasopressin, calcium channel blocker และ beta-blocker`, `Epinephrine < 1 mcg/kg${w ? ` (< ${Math.round(w)} mcg)` : ''}; avoid vasopressin, calcium channel blockers and beta-blockers`),
    T('เฝ้าสังเกต 2 ชม. หลังชัก และ 4–6 ชม. หลังระบบไหลเวียนเลือดไม่คงที่', 'Observe for 2 h after a seizure and 4–6 h after cardiovascular instability')])
    + SC_ref(T('ASRA LAST checklist v1.1 (2020) — ASRA แจ้งว่าจะปรับปรุงต้นปี 2027; ใช้ checklist ฉบับเต็มขณะเกิดเหตุ', 'ASRA LAST checklist v1.1 (2020) — ASRA lists an update for early 2027; use the full checklist during the event')));
}
function SC_crisisMH(w) {
  return SC_box('bad', T('Suspected malignant hyperthermia', 'Suspected malignant hyperthermia'), SC_ul([
    T(`Dantrolene 2–3 mg/kg${w ? ` = ${Math.round(2 * w)}–${Math.round(3 * w)} mg` : ''} แล้วให้ซ้ำ 1 mg/kg${w ? ` (${Math.round(w)} mg)` : ''} ทุก 5 นาที จน EtCO₂ < 6 kPa (45 mmHg) และอุณหภูมิ < 38.5 °C`, `Dantrolene 2–3 mg/kg${w ? ` = ${Math.round(2 * w)}–${Math.round(3 * w)} mg` : ''}, then 1 mg/kg${w ? ` (${Math.round(w)} mg)` : ''} every 5 min until EtCO₂ < 6 kPa (45 mmHg) and temperature < 38.5 °C`),
    T('บันทึก EtCO₂ และอุณหภูมิสูงสุด, ABG, K⁺, CK (สูงสุดที่ 12–24 ชม.) และ myoglobinuria', 'Record peak EtCO₂ and temperature, ABG, K⁺, CK (peaks at 12–24 h) and myoglobinuria'),
    T('หลังเหตุการณ์: ให้คำปรึกษาผู้ป่วยและครอบครัว ส่งต่อเพื่อตรวจ MH และติดธงใน HIS', 'Afterwards: counsel the patient and family, refer for MH testing and flag the HIS')])
    + SC_ref(T('ประเทศไทย: แนวปฏิบัติภาควิชาวิสัญญีวิทยา ศิริราช AS-00-4-022-03 (2568) ให้ขนาด dantrolene เดียวกัน (ไม่เกิน 300 mg ต่อครั้ง); แนวทาง MH ของราชวิทยาลัยวิสัญญีแพทย์ฯ พ.ศ. 2569 ยังไม่ได้เปิดฉบับเต็ม (อ่านจากบททบทวนในวิสัญญีสาร 2569;52(5):357–363); Association of Anaesthetists QRH 3-8 v2 (2021)', 'Thailand: the Siriraj practice guideline AS-00-4-022-03 (2025) gives the same dantrolene doses (at most 300 mg per dose); the RCAT MH Guidelines 2026 were not opened in full (read through the review in Thai J Anesthesiol 2026;52(5):357–363); Association of Anaesthetists QRH 3-8 v2 (2021)')));
}
function SC_crisis(r, c) {
  const rows = r.comp === 'yes' ? (r.comps || []).filter(x => x && x.name) : [], w = num(c && c.c && c.c.preop.bw), cards = [];
  const ana = rows.find(x => /anaphyla|allergic/i.test(x.name)), last = rows.find(x => /\bLAST\b/.test(x.name) || /local ana?esthetic systemic/i.test(x.name)), mh = rows.find(x => /malignant hyperthermia/i.test(x.name));
  /* v6: each of these opens the matching card of the crisis manual, with the patient's weight */
  const man = k => c && c.c && typeof CR_DEF !== 'undefined' ? `<p><button type="button" class="btn sm cr-open" data-go="crisis" data-k="${k}" data-cid="${c.c.id}">${ico('bolt')}${T('เปิดคู่มือภาวะวิกฤต: ขั้นตอนและขนาดยาตามน้ำหนัก', 'Open the crisis manual: steps and doses by weight')}</button></p>` : '';
  if (ana) cards.push(SC_crisisAna(ana, r, c) + man('ana'));
  if (last) cards.push(SC_crisisLAST(w) + man('last'));
  if (mh) cards.push(SC_crisisMH(w) + man('mh'));
  if (rows.some(x => /residual neuromuscular/i.test(x.name))) cards.push(SC_box('warn', 'Residual neuromuscular blockade', T('นิยาม: TOF ratio < 0.9 ที่ adductor pollicis วัดด้วยเครื่องเชิงปริมาณ (ASA 2023; ESAIC 2023) — บันทึกค่า TOF ratio และยาแก้ฤทธิ์ที่ให้', 'Defined as a TOF ratio < 0.9 at the adductor pollicis on a quantitative monitor (ASA 2023; ESAIC 2023) — record the TOF ratio and the reversal given')));
  return cards.length ? cards.join('') : SC_muted(T('เมื่อบันทึก anaphylaxis, LAST หรือ suspected malignant hyperthermia ระบบจะแสดงสิ่งที่ต้องบันทึกและติดตามที่นี่', 'When anaphylaxis, LAST or suspected malignant hyperthermia is recorded, what to document and follow up appears here'));
}

/* ---------------- PACU prompts ---------------- */
function SC_pacuTemp(r) {
  const all = r.obs || [], withT = all.filter(o => o && num(o.temp) != null), ref = SC_ref(T('ราชวิทยาลัยวิสัญญีแพทย์ฯ 2567; NICE CG65', 'RCAT 2024; NICE CG65'));
  if (!withT.length) return SC_adv('warn', T('ยังไม่ได้บันทึกอุณหภูมิ — วัดเมื่อแรกรับและก่อนจำหน่าย', 'No temperature recorded — measure on arrival and before discharge')) + ref;
  const first = all[0] ? num(all[0].temp) : null, last = +withT[withT.length - 1].temp;
  return `${T('แรกรับ', 'On arrival')} <b>${first != null ? first + ' °C' : T('ไม่ได้วัด', 'not measured')}</b> · ${T('ล่าสุด', 'Latest')} <b>${last} °C</b> ${last < 36 ? SC_pill('bad', T('< 36 °C — วัดซ้ำทุก 15 นาที และยังไม่จำหน่ายจนกว่าจะ ≥ 36 °C', '< 36 °C — re-measure every 15 min; do not discharge until ≥ 36 °C')) : SC_pill('ok', '≥ 36 °C')}${ref}`;
}
/* neuraxial block regression: straight-leg raise by 4 h (Association of Anaesthetists/OAA 2020; threshold via SALG 2025, secondary) */
const SC_blockAuto = c => { const hit = [...SC_logOf(c)].reverse().find(d => d && d.t && SC_nxRoute(d) && drugClass(d.drug) === 'local'); return hit ? hit.t : ''; };
const SC_blockT = (r, c) => r.blockTime || SC_blockAuto(c);
function SC_blockReg(r, c) {
  const t = SC_blockT(r, c), ref = SC_ref(T('Association of Anaesthetists/OAA 2020 (บทคัดย่อ); เกณฑ์ 4 ชม. จาก SALG patient safety update 2025', 'Association of Anaesthetists/OAA 2020 (abstract); the 4-hour threshold is from the SALG patient safety update 2025'));
  if (!/^\d\d:\d\d$/.test(t || '')) return SC_muted(T('ใส่เวลาให้ยาชาทาง neuraxial ครั้งสุดท้าย เพื่อคำนวณเวลาที่ควรยกขาเหยียดตรงได้', 'Enter the time of the last neuraxial dose to compute when straight-leg raise is expected')) + ref;
  const due = SC_addHM(t, 240), late = c.c.date === TODAY && r.bromage !== '0' && !r.dcTime && toMin(nowHM()) > toMin(t) + 240;
  return `${T(`ยกขาเหยียดตรงได้ภายใน <b>${due}</b> (4 ชม. หลัง ${t}) — ถ้าไม่ได้ แจ้งวิสัญญีแพทย์`, `Straight-leg raise expected by <b>${due}</b> (4 h after ${t}) — if not, call the anesthesiologist`)} ${SC_sec()}`
    + (late ? SC_gap + SC_adv('bad', T('เลย 4 ชม. แล้ว — ตรวจกำลังขา ถ้ายังยกขาเหยียดตรงไม่ได้ให้แจ้งวิสัญญีแพทย์', 'More than 4 h have passed — test leg strength; if straight-leg raise is still not possible, call the anesthesiologist')) : '')
    + (r.bromage === '3' ? SC_gap + SC_adv('warn', T('Bromage 3: ต้องให้วิสัญญีแพทย์ประเมินก่อนจำหน่าย', 'Bromage 3: anesthesiologist review is required before discharge')) : '') + ref;
}
/* neuraxial opioid: ward monitoring order (ASA/ASRA 2016; PRODIGY; RCAT/TASP 2019 for the sedation score and actions) */
function SC_nxInfo(c) {
  const cs = c && c.c; if (!cs) return null;
  const tech = SC_tech(c), pain = [...(cs.preop.pain || []), ...((cs.postop && cs.postop.painMod) || [])], rows = [...SC_logOf(c), ...((cs.intra && cs.intra.agents) || [])];
  const via = re => rows.some(d => d && re.test(d.drug || '') && SC_nxRoute(d));
  const morph = SC_has(tech, /Intrathecal morphine/i) || via(/^morphine/i), fent = via(/^fentanyl/i), inf = SC_has(pain, /Epidural analgesia|PCEA/i) || SC_has(tech, /Epidural analgesia/i);
  return morph || fent || inf || SC_has(pain, /Intrathecal opioid/i) ? { morph, fent, inf } : null;
}
function SC_nxOrder(r, c) {
  const x = SC_nxInfo(c); if (!x) return '';
  const pre = c.c.preop, a = SC_age(c), flags = [], hi = (on, t) => (on ? `<b>${t}</b>` : t), bmi = bmiOf(pre);
  if (SC_has(pre.ros_resp, /OSA/i) || (pre.stopbang && SCORES.stopbang.interp(scoreTotal(SCORES.stopbang, pre.stopbang), true, pre.stopbang).tone === 'bad')) flags.push('OSA');
  if ((bmi && bmi >= 30) || SC_has(pre.ros_endo, /obesity/i)) flags.push(T('โรคอ้วน', 'obesity'));
  if (a != null && a >= 60) flags.push(T('อายุ ≥ 60 ปี', 'age ≥ 60'));
  if (SC_has(pre.ros_cvs, /Heart failure/i)) flags.push(T('หัวใจล้มเหลวเรื้อรัง', 'chronic heart failure'));
  if (SC_ofClass(c.c.intra, c, 'benzo').length) flags.push(T('ได้ยา sedative ร่วม', 'concurrent sedative'));
  return SC_box('warn', T('คำสั่งเฝ้าระวังสำหรับหอผู้ป่วยหลังได้ opioid ทาง neuraxial', 'Ward monitoring order after a neuraxial opioid'), SC_ul([
    hi(x.morph, T('Morphine ครั้งเดียว (single shot): วัด RR, sedation score และ SpO₂ อย่างน้อยทุก 1 ชม. นาน 12 ชม. จากนั้นทุก 2 ชม. จนครบ 24 ชม.', 'Single-shot neuraxial morphine: RR, sedation score and SpO₂ at least hourly for 12 h, then 2-hourly to 24 h')),
    hi(x.fent, T('Fentanyl ครั้งเดียว: เฝ้าระวังต่อเนื่อง 20 นาที จากนั้นทุก 1 ชม. จนครบ 2 ชม.', 'Single-shot fentanyl: continuous for 20 min, then hourly to 2 h')),
    hi(x.inf, T('Infusion / PCEA ที่มี opioid: ตลอดช่วงที่ให้ยา — ทุก 1 ชม. ใน 12 ชม.แรก, ทุก 2 ชม. จนครบ 24 ชม. จากนั้นทุก 4 ชม.', 'Opioid infusion / PCEA: for the whole infusion — hourly for 12 h, 2-hourly to 24 h, then 4-hourly')),
    T('หยุด opioid และแจ้งแพทย์เมื่อ sedation score ≥ 2 หรือ RR < 10 ครั้ง/นาที (RCAT/TASP 2562)', 'Stop opioids and call the doctor if the sedation score is ≥ 2 or RR < 10/min (RCAT/TASP 2019)'),
    `${T('ผู้ป่วยที่เสี่ยงสูงขึ้น — ASA/ASRA: OSA, โรคอ้วน, อายุน้อยมากหรือสูงอายุ, ได้ยา sedative ร่วม; PRODIGY: อายุ ≥ 60 ปี, เพศ, ไม่เคยได้ opioid, sleep disorder, หัวใจล้มเหลวเรื้อรัง', 'Higher-risk patients — ASA/ASRA: OSA, obesity, extremes of age, concurrent sedatives; PRODIGY: age ≥ 60, sex, opioid-naivety, sleep disorders, chronic heart failure')}. ${T('พบในผู้ป่วยรายนี้', 'Found in this patient')}: <b>${flags.length ? flags.join(', ') : T('ไม่พบจากข้อมูลที่บันทึก', 'none in the record')}</b>`])
    + SC_ref(T('ASA/ASRA 2016 (Anesthesiology 2016;124:535–52); Khanna 2020 PRODIGY (บทคัดย่อ); RCAT/TASP 2562', 'ASA/ASRA 2016 (Anesthesiology 2016;124:535–52); Khanna 2020 PRODIGY (abstract); RCAT/TASP 2019')));
}
const SC_home = (r, c) => isODS(c.c) || r.dest === 'home';
/* discharge readiness: pacuReadiness() plus temperature, block-specific and day-surgery checks (each is skipped if pacuReadiness already shows it) */
function SC_pacuReady(r, c) {
  const base = pacuReadiness(r, c), items = [], withT = (r.obs || []).filter(o => o && num(o.temp) != null), last = withT[withT.length - 1], home = SC_home(r, c), nx = SC_neuraxial(c);
  if (!/36(\.0)?\s*°C/.test(base)) items.push([T('อุณหภูมิ ≥ 36.0 °C (ค่าล่าสุด)', 'Temp ≥ 36.0 °C (latest)'), !!last && +last.temp >= 36]);
  if (nx) items.push([T('Bromage < 3 — ถ้าเป็น 3 ต้องให้วิสัญญีแพทย์ประเมินก่อนจำหน่าย', 'Bromage < 3 — a score of 3 needs anesthesiologist review before discharge'), r.bromage != null && r.bromage !== '' && +r.bromage < 3]);
  if (SC_nxInfo(c)) items.push([T('เขียนคำสั่งเฝ้าระวังหลังได้ opioid ทาง neuraxial แล้ว', 'Neuraxial-opioid monitoring order written'), r.nxOrd === 'yes']);
  if (home) FORM_ODS_HOME.forEach(o => items.push([tx(o), (r.odsHome || []).includes(o.v)]));
  if (home && nx) FORM_ODS_SPINAL.forEach(o => items.push([tx(o), (r.odsSpinal || []).includes(o.v)]));
  if (!items.length) return base;
  return `${base}<p class="ds-h" style="margin-top:10px">${T('เกณฑ์เพิ่มเติม', 'Additional checks')}</p>${SC_checklist(items)}${items.every(i => i[1]) ? '' : SC_pill('warn', T('ยังมีเกณฑ์เพิ่มเติมที่ไม่ผ่าน', 'Additional checks not met yet'))}`;
}
const SC_at4Show = (r, c) => { const a = SC_age(c); return (a != null && a >= 65) || r.confNew === 'yes' || !isEmpty(r.at4) || (r.comps || []).some(x => /delirium|confus/i.test(typeof x === 'string' ? x : (x && x.name) || '')); };

/* ---------------- Post-op prompts ---------------- */
const SC_pdph = r => (r.comps || []).includes('Post-dural puncture headache');
function SC_pdphNeedle(c) {
  const i = (c && c.c && c.c.intra) || {}, notes = [i.techNote, ...(i.events || []).filter(e => e && e.n && /spinal|epidural|dural|\d+\s?G\b/i.test(e.n) && !(i.techNote || '').includes(e.n)).map(e => `${e.t} ${e.n}`)].filter(Boolean);
  const adp = (i.comps || []).some(x => x && /dural puncture/i.test(x.name || '')) ? ` ${SC_pill('warn', T('บันทึก accidental dural puncture ระหว่างผ่าตัด', 'Accidental dural puncture recorded intra-op'))}` : '';
  return (notes.length ? `${notes.map(esc).join('<br>')} ${SC_muted(T('(จากบันทึกระหว่างผ่าตัด)', '(from the intra-op record)'))}` : SC_muted(T('ไม่พบชนิด/ขนาดเข็มและจำนวนครั้งในบันทึกระหว่างผ่าตัด — ระบุในช่องรายละเอียด PDPH', 'Needle type, gauge and attempts not found in the intra-op record — add them to the PDPH details'))) + adp;
}
function SC_pdphChk(r) {
  const red = (r.pdphRed || []).filter(x => x !== 'None').map(v => optLabel(FORM_PDPH_RED, v));
  if (r.pdphOnset === 'gt5') red.push(T('เริ่มปวด > 5 วันหลังเจาะ', 'onset > 5 days after puncture'));
  if (r.pdphPost === 'no') red.push(T('ปวดไม่สัมพันธ์กับท่าทาง', 'non-postural headache'));
  return (red.length ? SC_adv('bad', `Red flag: ${red.map(esc).join(', ')} → ${T('ส่งตรวจภาพถ่ายทางรังสี (imaging)', 'imaging')}`) : SC_pill('ok', T('ยังไม่มี red flag ที่บันทึก', 'No red flag recorded')))
    + SC_ref('Uppal V, et al. JAMA Netw Open 2023;6:e2325387');
}

/* ---------------- Sources behind the v3 scores, monitoring, airway, PACU and post-op prompts (plain text, ≤ 300 characters each) ---------------- */
const SOURCES_STANDARDS = [
  'ASA. Standards for Basic Anesthetic Monitoring. Approved 1986, last amended 15 Oct 2025.',
  'ASA. Standards for Postanesthesia Care. Approved 2004, last amended 23 Oct 2024.',
  'Klein AA, et al. Recommendations for standards of monitoring during anaesthesia and recovery 2021 (Association of Anaesthetists). Anaesthesia 2021;76:1212–23. doi:10.1111/anae.15501 — read from the University of Dundee repository copy.',
  'RCAT. Clinical guideline for prevention and management of perioperative hypothermia. Thai J Anesthesiol 2024;50(4):287–300 (the text read was cut off in the intra-operative fluid section; flow chart not read).',
  'NICE CG65. Hypothermia: prevention and management in adults having surgery. 2008, updated 14 Dec 2016.',
  'Ahmad I, et al. Difficult Airway Society 2025 guidelines for unanticipated difficult tracheal intubation in adults. Br J Anaesth 2026;136:283–307. doi:10.1016/j.bja.2025.10.006 — full text read from a copy hosted by the Ecuadorian Society of Anesthesiology (sea.org.ec), not from the publisher.',
  'Chrimes N, et al. Preventing unrecognised oesophageal intubation (PUMA). Anaesthesia 2022;77:1395–415. doi:10.1111/anae.15817',
  'Popat M, et al. Difficult Airway Society guidelines for tracheal extubation. Anaesthesia 2012;67:318–40. doi:10.1111/j.1365-2044.2012.07075.x (abstract only).',
  'APSF. Update: 2022 ASA Practice Guidelines for Management of the Difficult Airway (Anesthesiology 2022;136:31–81) — secondary summary; the guideline itself was not opened.',
  'Lamperti M, et al. Preoperative assessment of adults undergoing elective noncardiac surgery: updated ESAIC guidelines. Eur J Anaesthesiol 2025;42(1):1–35. doi:10.1097/EJA.0000000000002069 — read from a university repository copy (93% of the text).',
  'Thilen SR, et al. 2023 ASA practice guidelines for monitoring and antagonism of neuromuscular blockade. Anesthesiology 2023;138:13–41. doi:10.1097/ALN.0000000000004379 — abstract plus APSF and one educational summary; full text not opened.',
  'Fuchs-Buder T, et al. Peri-operative management of neuromuscular blockade: ESAIC guideline. Eur J Anaesthesiol 2023;40:82–94. doi:10.1097/EJA.0000000000001769 (abstract only).',
  'Gan TJ, et al. Fifth Consensus Guidelines for the Management of PONV. Anesth Analg 2026;143:497–513. doi:10.1213/ANE.0000000000007816 — Appendix 1 full report read; "3–4 agents for ≥ 3 risk factors" comes from the guideline figure via a secondary summary (NYSORA).',
  'RCAT. Prevention and Treatment Guideline for PONV. Thai J Anesthesiol 2021;47(4):374–379.',
  'Apfel CC, et al. Anesthesiology 1999;91:693–700. doi:10.1097/00000542-199909000-00022 (Apfel score; abstract only).',
  'Eberhart LHJ, et al. Anesth Analg 2004;99:1630–7. doi:10.1213/01.ANE.0000135639.57715.6C (POVOC score for children; abstract only).',
  'STOP-Bang official site, screening page (stopbang.ca/osa/screening.php); Chung F, et al. Chest 2016;149:631–8. doi:10.1378/chest.15-0903 (abstract only).',
  'Banhiran W, et al. STOP-Bang and modified version in Thai patients. J Med Assoc Thai 2014;97:644–54 (abstract only).',
  'Chung F. Discharge criteria — a new trend. Can J Anaesth 1995;42:1056–8; Chung F, et al. J Clin Anesth 1995;7:500–6. doi:10.1016/0952-8180(95)00130-a (Modified PADSS; second paper abstract only).',
  'Aldrete JA. J Clin Anesth 1995;7:89–91 (letter not readable); the Modified Aldrete wording was taken from StatPearls, "Aldrete Scoring System", updated July 2023 — secondary source.',
  'WHO Surgical Safety Checklist, 2009 revision.',
  'ANZCA PS04(A) Position statement on the post-anaesthesia care unit, 2020; ANZCA PS53(A) Position statement on the handover responsibilities of the anaesthetist, 2026 pilot.',
  'Yentis SM, et al. Neurological monitoring associated with obstetric neuraxial block 2020. Anaesthesia 2020;75:913–9. doi:10.1111/anae.14993 (abstract only); the 4-hour straight-leg-raise threshold is from SALG patient safety updates 2023 and 2025 — secondary source.',
  'ASA/ASRA. Practice guidelines: respiratory depression with neuraxial opioids. Anesthesiology 2016;124:535–52. doi:10.1097/ALN.0000000000000975',
  'Khanna AK, et al. PRODIGY. Anesth Analg 2020;131:1012–24. doi:10.1213/ANE.0000000000004788 (abstract only; point weights not available).',
  'RCAT and TASP. Clinical guidance for acute postoperative pain management 2019, 2nd ed. Thai J Anesthesiol 2020;46(1):47–70; RCAT. Perioperative pain management for ODS and MIS. Thai J Anesthesiol 2021;47(4):395–407.',
  '4AT guide (the4at.com/4atguide); Kuladee S, Prachason T. Thai version of the 4AT. Neuropsychiatr Dis Treat 2016;12:437–43. doi:10.2147/NDT.S97228 (abstract only; the validated Thai wording was not available).',
  'Aldecoa C, et al. ESAIC update, postoperative delirium guideline. Eur J Anaesthesiol 2024;41:81–108. doi:10.1097/EJA.0000000000001876 (read up to chapter 6); Sieber F, et al. 2025 ASA advisory, older adults. Anesthesiology 2025;142:22–51 (secondary summary only).',
  'ANZAAG–ANZCA. Perioperative anaphylaxis management guidelines 2022, card 6 (post-crisis management); RCoA. NAP6 report, chapter 14 "Investigation" (2018).',
  'ASRA. Checklist for treatment of local anesthetic systemic toxicity, v1.1 (2020). doi:10.1136/rapm-2020-101986 — ASRA lists an update for early 2027.',
  'Association of Anaesthetists. Quick Reference Handbook 3-8, Malignant hyperthermia crisis, v2 (2021) — read from an NHS trust copy; Hopkins PM, et al. Malignant hyperthermia 2020. Anaesthesia 2021;76:655–64. doi:10.1111/anae.15317 (abstract only).',
  'Sereeyotin J, Bunchungmongkol N. From Susceptibility to Safety: Implementing Thailand Malignant Hyperthermia Guidelines 2026. Thai J Anesthesiol 2026;52(5):357–363 — a review of the RCAT guideline (secondary); the guideline itself was not opened.',
  'Uppal V, et al. Consensus practice guidelines on postdural puncture headache: summary report. JAMA Netw Open 2023;6:e2325387. doi:10.1001/jamanetworkopen.2023.25387',
  'Bailey CR, et al. Guidelines for day-case surgery 2019 (Association of Anaesthetists and BADS). Anaesthesia 2019;74:778–92. doi:10.1111/anae.14639 — read from a repository copy (core.ac.uk).',
  'RCAT. Pre-anesthesia clinic guideline for one day surgery and minimally invasive surgery. Thai J Anesthesiol 2021;47(4):388–394.',
  'RCoA. NAP5 report, chapter 7 (2014) — repeat the modified Brice questions at the 24–48 h visit.',
  'De Hert S, et al. Pre-operative evaluation of adults undergoing elective noncardiac surgery: updated ESA guideline. Eur J Anaesthesiol 2018;35(6):407–465. doi:10.1097/EJA.0000000000000817 — read in the ESAIC-hosted Portuguese translation (bleeding history).',
  'AHA/ACC 2026 guideline for perioperative cardiovascular management for noncardiac surgery. Circulation 2026;154:e413–e504. doi:10.1161/CIR.0000000000001472 (frailty screening from age 65, COR 2a) — read in a third-party copy of the 2024 text, which the 2026 guideline reaffirms unchanged.'
];
