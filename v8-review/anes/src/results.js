/* ===== v6 — Results database: catalogue, repository and mock results =====
   db.res[pid] = [{ id, pid, kind, at, … }]   kind: lab | cxr | ekg | echo | pft | ct | us
   The older one-snapshot fields (p.labs, p.labsAt, p.cxr, p.ekg, p.echo …) stay: they are the "latest result" that the
   investigation rules read (kb-inv.js). Mock patients keep their snapshot exactly as before; the repository adds the history
   behind it. A result added in the browser updates the snapshot (resSync).
   Reference ranges and critical limits are EXAMPLES for the mock-up — every laboratory sets its own. */
const RES_KINDS = [
  { k: 'lab', ic: 'flask', l: L('ผล lab', 'Laboratory') }, { k: 'cxr', ic: 'xray', l: L('Chest X-ray', 'Chest X-ray') }, { k: 'ekg', ic: 'ecg', l: L('EKG', 'EKG') },
  { k: 'echo', ic: 'heart', l: L('Echocardiogram', 'Echocardiogram') }, { k: 'ct', ic: 'scan', l: L('CT', 'CT') }, { k: 'us', ic: 'probe', l: L('Ultrasound', 'Ultrasound') }, { k: 'pft', ic: 'lungs', l: L('สมรรถภาพปอด', 'Lung function') }
];
const RES_KIND = Object.fromEntries(RES_KINDS.map(x => [x.k, x]));
const LAB_PANELS = [
  { k: 'cbc', l: 'CBC', a: ['Hb', 'Hct', 'WBC', 'Plt', 'MCV'] }, { k: 'renal', l: L('การทำงานของไต', 'Renal function'), a: ['BUN', 'Cr', 'eGFR'] },
  { k: 'lytes', l: 'Electrolytes', a: ['Na', 'K', 'Cl', 'HCO3', 'Ca', 'Mg'] }, { k: 'glu', l: L('น้ำตาล', 'Glucose'), a: ['Glu', 'HbA1c'] },
  { k: 'coag', l: 'Coagulation', a: ['PT', 'INR', 'aPTT', 'Fib'] }, { k: 'lft', l: 'Liver function', a: ['AST', 'ALT', 'ALP', 'TB', 'Alb'] },
  { k: 'card', l: L('หัวใจ', 'Cardiac'), a: ['TnT', 'NTproBNP', 'BNP', 'CK'] }, { k: 'abg', l: L('ก๊าซในเลือดและ lactate', 'Blood gas and lactate'), a: ['pH', 'pCO2', 'pO2', 'Lactate'] },
  { k: 'endo', l: L('ต่อมไทรอยด์', 'Thyroid'), a: ['TSH', 'FT4'] }, { k: 'sero', l: L('ซีโรโลยีและการตั้งครรภ์', 'Serology and pregnancy test'), a: ['HIV', 'HBsAg', 'HCV', 'UPT'] }
];
/* lo / hi = reference range ([male, female] when they differ) · cl / ch = example critical limits · dp = decimals · q = words, not a number */
const LABS = {
  Hb: { n: 'Hemoglobin', u: 'g/dL', lo: [13, 12], hi: [17, 15.5], cl: 7, ch: 20, dp: 1 }, Hct: { n: 'Hematocrit', u: '%', lo: [39, 36], hi: [51, 46], cl: 21, ch: 60, dp: 1 },
  WBC: { n: 'White cells', u: '×10³/µL', lo: 4.5, hi: 11, cl: 1.5, ch: 30, dp: 1 }, Plt: { n: 'Platelets', u: '×10³/µL', lo: 150, hi: 450, cl: 50, ch: 1000, dp: 0 }, MCV: { n: 'MCV', u: 'fL', lo: 80, hi: 100, dp: 0 },
  BUN: { n: 'BUN', u: 'mg/dL', lo: 7, hi: 20, ch: 100, dp: 0 }, Cr: { n: 'Creatinine', u: 'mg/dL', lo: [0.7, 0.5], hi: [1.2, 1.0], dp: 2 }, eGFR: { n: 'eGFR', u: 'mL/min/1.73 m²', lo: 60, dp: 0 },
  Na: { n: 'Sodium', u: 'mmol/L', lo: 135, hi: 145, cl: 120, ch: 160, dp: 0 }, K: { n: 'Potassium', u: 'mmol/L', lo: 3.5, hi: 5.1, cl: 2.8, ch: 6.2, dp: 1 }, Cl: { n: 'Chloride', u: 'mmol/L', lo: 98, hi: 107, dp: 0 },
  HCO3: { n: 'Bicarbonate', u: 'mmol/L', lo: 22, hi: 29, cl: 12, ch: 40, dp: 0 }, Ca: { n: 'Calcium', u: 'mg/dL', lo: 8.6, hi: 10.2, cl: 6.5, ch: 13, dp: 1 }, Mg: { n: 'Magnesium', u: 'mg/dL', lo: 1.6, hi: 2.6, cl: 1, ch: 4.7, dp: 1 },
  Glu: { n: 'Glucose', u: 'mg/dL', lo: 70, hi: 140, cl: 50, ch: 400, dp: 0 }, HbA1c: { n: 'HbA1c', u: '%', hi: 6.4, dp: 1 },
  PT: { n: 'PT', u: 's', lo: 10.5, hi: 13.5, dp: 1 }, INR: { n: 'INR', u: '', lo: 0.8, hi: 1.2, ch: 4.5, dp: 2 }, aPTT: { n: 'aPTT', u: 's', lo: 25, hi: 35, ch: 100, dp: 1 }, Fib: { n: 'Fibrinogen', u: 'mg/dL', lo: 200, hi: 400, cl: 100, dp: 0 },
  AST: { n: 'AST', u: 'U/L', hi: 40, dp: 0 }, ALT: { n: 'ALT', u: 'U/L', hi: 41, dp: 0 }, ALP: { n: 'ALP', u: 'U/L', lo: 40, hi: 130, dp: 0 }, TB: { n: 'Total bilirubin', u: 'mg/dL', lo: 0.2, hi: 1.2, dp: 1 }, Alb: { n: 'Albumin', u: 'g/dL', lo: 3.5, hi: 5.2, dp: 1 },
  TnT: { n: 'hs-Troponin T', u: 'ng/L', hi: 14, dp: 0 }, NTproBNP: { n: 'NT-proBNP', u: 'pg/mL', hi: 300, dp: 0 }, BNP: { n: 'BNP', u: 'pg/mL', hi: 100, dp: 0 }, CK: { n: 'CK', u: 'U/L', hi: 190, dp: 0 },
  pH: { n: 'pH', u: '', lo: 7.35, hi: 7.45, cl: 7.2, ch: 7.6, dp: 2 }, pCO2: { n: 'pCO₂', u: 'mmHg', lo: 35, hi: 45, cl: 20, ch: 70, dp: 0 }, pO2: { n: 'pO₂', u: 'mmHg', lo: 80, hi: 100, cl: 50, dp: 0 }, Lactate: { n: 'Lactate', u: 'mmol/L', lo: 0.5, hi: 2, ch: 4, dp: 1 },
  TSH: { n: 'TSH', u: 'mIU/L', lo: 0.4, hi: 4.2, dp: 2 }, FT4: { n: 'Free T4', u: 'ng/dL', lo: 0.9, hi: 1.7, dp: 2 },
  HIV: { n: 'Anti-HIV', q: 1 }, HBsAg: { n: 'HBsAg', q: 1 }, HCV: { n: 'Anti-HCV', q: 1 }, UPT: { n: 'Urine pregnancy test', q: 1 }
};
const labPick = (x, p) => Array.isArray(x) ? x[p && p.sex === 'F' ? 1 : 0] : x;
const labRef = (p, k) => { const d = LABS[k] || {}; return { lo: labPick(d.lo, p), hi: labPick(d.hi, p), cl: d.cl, ch: d.ch }; };
/* '' normal · L / H outside the reference range · LL / HH at or beyond an example critical limit · '!' positive / reactive */
function labFlag(p, k, v) {
  const d = LABS[k]; if (v == null || v === '') return '';
  if (typeof v !== 'number') return /positive|reactive/i.test(String(v)) && !/non-?reactive/i.test(String(v)) ? '!' : '';
  if (!d) return '';
  const r = labRef(p, k);
  if (r.cl != null && v <= r.cl) return 'LL'; if (r.ch != null && v >= r.ch) return 'HH';
  if (r.lo != null && v < r.lo) return 'L'; if (r.hi != null && v > r.hi) return 'H';
  return '';
}
const labRefText = (p, k) => { const d = LABS[k]; if (!d || d.q) return ''; const r = labRef(p, k); return r.lo != null && r.hi != null ? `${r.lo}–${r.hi}` : r.lo != null ? `≥ ${r.lo}` : r.hi != null ? `≤ ${r.hi}` : ''; };
const labFmt = (k, v) => typeof v === 'number' && LABS[k] && LABS[k].dp != null ? v.toFixed(LABS[k].dp) : String(v);
/* the mark beside a value: a shape and a letter, so the meaning never depends on colour */
const labMark = f => !f ? '' : `<span class="rs-fl ${/LL|HH|!/.test(f) ? 'crit' : ''}" title="${f === 'HH' ? T('สูงถึงระดับวิกฤต', 'Critically high') : f === 'LL' ? T('ต่ำถึงระดับวิกฤต', 'Critically low') : f === 'H' ? T('สูงกว่าช่วงอ้างอิง', 'Above range') : f === 'L' ? T('ต่ำกว่าช่วงอ้างอิง', 'Below range') : T('ผลบวก', 'Positive')}">${/H/.test(f) ? ico('up') : /L/.test(f) ? ico('down') : ''}${f}</span>`;

/* ---------- repository ---------- */
const resAll = pid => ((S.db.res || {})[pid] || []).slice().sort((a, b) => a.at < b.at ? 1 : a.at > b.at ? -1 : 0);
const resOf = (pid, kind) => resAll(pid).filter(r => !kind || kind === 'all' || r.kind === kind);
const resById = id => { for (const l of Object.values(S.db.res || {})) { const r = l.find(x => x.id === id); if (r) return r; } return null; };
const resLatest = (pid, kind) => resOf(pid, kind)[0] || null;
const resPrev = rec => resOf(rec.pid, rec.kind).find(r => r.at < rec.at) || null;
/* every value of one analyte, oldest first */
const labSeries = (pid, k) => resOf(pid, 'lab').filter(r => r.vals[k] != null && typeof r.vals[k] === 'number').map(r => ({ at: r.at, v: r.vals[k], id: r.id })).reverse();
const labCrits = (p, rec) => Object.keys(rec.vals).filter(k => /LL|HH/.test(labFlag(p, k, rec.vals[k])));
const labAbn = (p, rec) => Object.keys(rec.vals).filter(k => labFlag(p, k, rec.vals[k]));
function resCounts(pid) { const o = {}; ((S.db.res || {})[pid] || []).forEach(r => { o[r.kind] = (o[r.kind] || 0) + 1; }); return o; }
/* what needs attention in the latest results of a patient */
function resNote(p) {
  const out = [], lab = resLatest(p.id, 'lab');
  if (lab) labCrits(p, lab).forEach(k => out.push({ t: 'crit', l: `${LABS[k].n} ${labFmt(k, lab.vals[k])}` }));
  resAll(p.id).filter(r => r.kind !== 'lab' && r.crit).slice(0, 2).forEach(r => out.push({ t: 'crit', l: tx(r.title) + ': ' + r.sum }));
  return out;
}
const resShift = (at, min) => { const d = new Date(String(at).replace(' ', 'T')); d.setMinutes(d.getMinutes() + min); return `${ymd(d)} ${hm(d)}`; };
const resDaysAgo = (d, t) => `${ymd(addDay(NOW, -d))} ${t || '09:10'}`;

/* A new result (typed in this browser) becomes part of the "latest result" the rest of the app reads.
   Lab values older than 30 days before the newest set are left out of the snapshot, so an old value never looks fresh. */
function resSync(p) {
  const labs = resOf(p.id, 'lab');
  if (labs.length) {
    const newest = labs[0].at, cut = resShift(newest, -30 * 1440), snap = {};
    labs.forEach(r => { if (r.at >= cut) Object.keys(r.vals).forEach(k => { if (!(k in snap)) snap[k] = r.vals[k]; }); });   /* newest first: a newer value is never replaced by an older one */
    /* HbA1c stays usable for three months, so the latest one is kept with its own date */
    const a1c = labs.find(r => r.vals.HbA1c != null); if (a1c) { snap.HbA1c = a1c.vals.HbA1c; if (p.hba1cAt != null || a1c !== labs[0]) p.hba1cAt = a1c.at.slice(0, 10); }
    p.labs = snap; p.labsAt = newest;
  }
  [['cxr', 'cxr', 'cxrAt'], ['ekg', 'ekg', 'ekgAt'], ['echo', 'echo', 'echoAt']].forEach(([kind, f, fa]) => { const r = resLatest(p.id, kind); if (r) { p[f] = r.sum; if (r.added || p[fa]) p[fa] = r.at.slice(0, 10); } });
}
function resAdd(pid, rec) {
  const p = S.db.P[pid]; if (!p) return null;
  const list = S.db.res[pid] = S.db.res[pid] || [];
  rec.id = `R-${pid}-${list.length + 1}-${uid()}`; rec.pid = pid; rec.added = { by: me(), at: `${TODAY} ${nowHM()}` };
  list.push(rec); resSync(p);
  if (typeof addLog === 'function') addLog('result', L(`เพิ่มผลตรวจ (${tx(RES_KIND[rec.kind].l)}): ${ptName(p)} HN ${p.hn}`, `Result added (${RES_KIND[rec.kind].l.en}): ${p.en} HN ${p.hn}`));
  return rec;
}

/* ---------- mock results ---------- */
const RAD = L('พญ.อรอุมา รังสีวงศ์ (รังสีแพทย์)', 'Dr. Ornuma Rangsiwong (radiologist)'), CARD = L('นพ.วีรยุทธ จันทร์แก้ว (อายุรแพทย์โรคหัวใจ)', 'Dr. Weerayut Chankaew (cardiologist)'), PULM = L('พญ.ปิยนุช ลมดี (อายุรแพทย์โรคปอด)', 'Dr. Piyanuch Lomdee (pulmonologist)');
const CXR_T = { pa: L('ท่ายืน ถ่ายจากหลังไปหน้า (PA upright)', 'PA upright'), ap: L('ท่านั่ง/นอน ถ่ายจากหน้าไปหลังด้วยเครื่องเคลื่อนที่ (AP portable)', 'AP portable') };
/* report templates: sum = the one-line text kept in the snapshot; o = what the picture shows */
const RES_TPL = {
  cxr: [
    { key: 'normal', sum: 'No active pulmonary infiltration. Normal heart size.', o: {}, find: 'Lungs are clear. No pleural effusion or pneumothorax. Heart size is normal (cardiothoracic ratio 0.46). Mediastinal contour and bony thorax are unremarkable.', imp: L('ปอดและหัวใจปกติ', 'Normal chest radiograph.') },
    { key: 'cardiomegaly', sum: 'Mild cardiomegaly, no infiltration', o: { ctr: 0.54 }, find: 'Mild enlargement of the cardiac silhouette (cardiothoracic ratio 0.54). No pulmonary congestion. Lungs are clear. No pleural effusion.', imp: L('หัวใจโตเล็กน้อย ไม่มีน้ำท่วมปอด', 'Mild cardiomegaly without pulmonary congestion.') },
    { key: 'cardiomegalyKnob', sum: 'Cardiomegaly, aortic knob calcification', o: { ctr: 0.6, knob: 1, ap: 1 }, find: 'Cardiomegaly (cardiothoracic ratio 0.60 on an AP film, which magnifies the heart). Calcified aortic knob. No overt pulmonary oedema. No pleural effusion. Osteopenic bones.', imp: L('หัวใจโต มีหินปูนที่ aortic knob ไม่มีน้ำท่วมปอด', 'Cardiomegaly with a calcified aortic knob. No pulmonary oedema.') },
    { key: 'effusion', sum: 'Elevated right hemidiaphragm, small right pleural effusion', o: { rElev: 1, eff: 'R' }, find: 'Elevated right hemidiaphragm. Blunting of the right costophrenic angle with a meniscus, in keeping with a small pleural effusion. Left lung is clear. Heart size is normal.', imp: L('กะบังลมขวายกสูง และมีน้ำในช่องเยื่อหุ้มปอดขวาเล็กน้อย', 'Elevated right hemidiaphragm with a small right pleural effusion.') },
    { key: 'freeAir', sum: 'Free air under right hemidiaphragm', crit: 1, o: { freeAir: 1 }, find: 'Crescent of free gas beneath the right hemidiaphragm, consistent with pneumoperitoneum. Lungs are clear. Heart size is normal.', imp: L('พบลมใต้กะบังลมขวา (pneumoperitoneum) — แจ้งแพทย์เจ้าของไข้ทางโทรศัพท์แล้ว', 'Free intraperitoneal gas under the right hemidiaphragm — referring doctor informed by telephone.') },
    { key: 'pacemaker', sum: 'Dual-chamber pacemaker in situ', o: { pm: 1 }, find: 'Left pectoral dual-chamber pacemaker with lead tips projected over the right atrial appendage and the right ventricular apex. Leads are intact. Lungs are clear. Heart size is normal.', imp: L('มีเครื่องกระตุ้นหัวใจชนิดสองห้อง ตำแหน่งสายเหมาะสม', 'Dual-chamber pacemaker with satisfactory lead positions.') },
    { key: 'noduleHyper', sum: 'RUL nodule, hyperinflation', o: { nodule: 1, noduleR: 12, hyper: 1 }, find: 'A 2.8 cm nodule in the right upper lobe. Hyperinflated lungs with flattened hemidiaphragms and a narrow cardiac silhouette, in keeping with emphysema. No pleural effusion.', imp: L('ก้อนที่ปอดขวากลีบบน 2.8 ซม. ร่วมกับปอดโป่งพอง', 'Right upper lobe nodule (2.8 cm) with hyperinflation.') },
    { key: 'nodule', sum: 'RUL nodule 1.4 cm', o: { nodule: 1, noduleR: 8 }, find: 'A 1.4 cm nodule in the right upper lobe. No other focal lesion. Heart size is normal. No pleural effusion.', imp: L('ก้อนที่ปอดขวากลีบบน 1.4 ซม. แนะนำ CT chest', 'Right upper lobe nodule (1.4 cm). CT chest advised.') }
  ],
  ekg: [
    { key: 'nsr', sum: 'Normal sinus rhythm', o: { rate: 72 }, imp: L('จังหวะไซนัสปกติ', 'Normal sinus rhythm. Normal EKG.') },
    { key: 'lvh', sum: 'Sinus rhythm 76/min, LVH by voltage criteria', o: { rate: 76, lvh: 1 }, imp: L('จังหวะไซนัส 76 ครั้ง/นาที เข้าเกณฑ์ LVH จาก voltage (SV1 + RV5 > 35 mm)', 'Sinus rhythm 76/min. Left ventricular hypertrophy by voltage criteria (SV1 + RV5 > 35 mm).') },
    { key: 'tachy', sum: 'Sinus tachycardia 120/min', o: { rate: 120, qt: 300, pr: 136, meas: { qtc: 424 } }, imp: L('Sinus tachycardia 120 ครั้ง/นาที', 'Sinus tachycardia 120/min. No acute ST-T change.') },
    { key: 'af', sum: 'Atrial fibrillation, controlled ventricular rate 80/min', o: { rate: 80, rhythm: 'af', seed: 21 }, imp: L('Atrial fibrillation อัตรา ventricle ประมาณ 80 ครั้ง/นาที', 'Atrial fibrillation with a controlled ventricular rate of about 80/min.') },
    { key: 'afLvh', sum: 'Atrial fibrillation 86/min, LVH with strain', o: { rate: 86, rhythm: 'af', lvh: 1, strain: 1, seed: 33 }, imp: L('Atrial fibrillation 86 ครั้ง/นาที ร่วมกับ LVH และ strain pattern', 'Atrial fibrillation 86/min. Left ventricular hypertrophy with strain pattern.') },
    { key: 'infMI', sum: 'Sinus rhythm 64/min, old inferior Q waves', o: { rate: 64, infMI: 1 }, imp: L('จังหวะไซนัส 64 ครั้ง/นาที มี Q wave ที่ II, III, aVF (inferior MI เก่า)', 'Sinus rhythm 64/min. Q waves in II, III and aVF — old inferior infarct.') },
    { key: 'paced', sum: 'Paced rhythm 70/min (DDD)', o: { rate: 70, rhythm: 'paced', meas: { qrs: 160, axis: -60 } }, imp: L('จังหวะจากเครื่องกระตุ้นหัวใจ (AV sequential pacing) 70 ครั้ง/นาที', 'AV sequential paced rhythm 70/min with appropriate capture.') },
    { key: 'peakedT', sum: 'Sinus rhythm, peaked T waves (mild)', o: { rate: 74, peakedT: 1 }, imp: L('จังหวะไซนัส T wave สูงแหลมเล็กน้อยที่ V2–V5 — ตรวจระดับโพแทสเซียม', 'Sinus rhythm. Mildly peaked T waves in V2–V5 — check potassium.') },
    { key: 'rad', sum: 'Sinus rhythm, right axis deviation', o: { rate: 82, rad: 1 }, imp: L('จังหวะไซนัส แกนไฟฟ้าหัวใจเบนขวา', 'Sinus rhythm with right axis deviation.') },
    { key: 'sinus', sum: 'Sinus rhythm 68/min', o: { rate: 68 }, imp: L('จังหวะไซนัส 68 ครั้ง/นาที', 'Sinus rhythm 68/min. Normal EKG.') }
  ],
  echo: [
    { key: 'as', sum: 'Severe AS (AVA 0.8 cm², mean PG 44 mmHg), LVEF 60%', crit: 1, o: { as: 1, tag: 'LVEF 60 %' }, find: 'Heavily calcified trileaflet aortic valve with restricted opening: AVA 0.8 cm² (continuity equation), peak velocity 4.3 m/s, mean gradient 44 mmHg. Concentric LV hypertrophy, LVEF 60 % (biplane). Dilated left atrium. Mild mitral regurgitation. Estimated PASP 38 mmHg. No pericardial effusion.', imp: L('ลิ้นหัวใจเอออร์ติกตีบรุนแรง (AVA 0.8 ซม.², mean gradient 44 mmHg) LVEF 60 %', 'Severe aortic stenosis (AVA 0.8 cm², mean gradient 44 mmHg) with preserved LVEF 60 %.') },
    { key: 'normal', sum: 'Normal LV size and systolic function, LVEF 62%', o: { tag: 'LVEF 62 %' }, find: 'Normal LV size and wall thickness, LVEF 62 %. No regional wall motion abnormality. Valves are structurally normal. No pericardial effusion.', imp: L('ขนาดและการบีบตัวของหัวใจห้องล่างซ้ายปกติ LVEF 62 %', 'Normal echocardiogram, LVEF 62 %.') }
  ],
  pft: [{ key: 'obs', sum: 'Moderate obstruction: FEV1 1.72 L (62% predicted), FEV1/FVC 52%', o: { fvcP: 3.9, fvc: 3.3, pefP: 8.2, pef: 4.4, k: 2.3 }, find: 'FEV1 1.72 L (62 % predicted), FVC 3.30 L (85 % predicted), FEV1/FVC 52 %. PEF 4.4 L/s. No significant bronchodilator response (FEV1 +5 %). DLCO 68 % predicted. The expiratory limb of the flow–volume loop is concave.', imp: L('การอุดกั้นทางเดินหายใจระดับปานกลาง (FEV1 62 % ของค่าคาดหมาย) DLCO ลดลงเล็กน้อย', 'Moderate airflow obstruction (FEV1 62 % predicted) with mildly reduced DLCO.') },
    { key: 'normal', sum: 'Normal spirometry: FEV1 96% predicted', o: { fvcP: 3.6, fvc: 3.5, pefP: 7.8, pef: 7.6, k: 1.05 }, find: 'FEV1 2.95 L (96 % predicted), FVC 3.50 L (97 % predicted), FEV1/FVC 84 %.', imp: L('สมรรถภาพปอดปกติ', 'Normal spirometry.') }],
  ct: [
    { key: 'chestNoduleEmph', sum: 'CT chest: RUL mass 2.8 cm, emphysema', o: { nodule: 1, noduleR: 11, emph: 1 }, title: L('CT chest (ฉีดสารทึบรังสี)', 'CT chest with contrast'), find: 'Spiculated 2.8 × 2.4 cm mass in the apical segment of the right upper lobe, abutting but not invading the pleura. No enlarged hilar or mediastinal lymph node. Centrilobular emphysema, upper-zone predominant. No pleural effusion. Adrenal glands are normal.', imp: L('ก้อนที่ปอดขวากลีบบน 2.8 ซม. ลักษณะเข้าได้กับมะเร็งปอดระยะต้น (cT1c N0) ร่วมกับถุงลมโป่งพอง', 'Right upper lobe mass 2.8 cm, radiologically cT1c N0, with emphysema.') },
    { key: 'chestNodule', sum: 'CT chest: RUL nodule 1.4 cm', o: { nodule: 1, noduleR: 7 }, title: L('CT chest', 'CT chest'), find: 'Solid 1.4 cm nodule in the right upper lobe with slightly irregular margins. No lymphadenopathy. Remaining lungs are clear.', imp: L('ก้อนที่ปอดขวากลีบบน 1.4 ซม. — พิจารณาตัดชิ้นเนื้อหรือผ่าตัด', 'Right upper lobe nodule 1.4 cm — biopsy or resection to be considered.') },
    { key: 'abdFreeAir', sum: 'CT abdomen: pneumoperitoneum, suspected perforated duodenal ulcer', crit: 1, o: { region: 'abd', freeAir: 1 }, title: L('CT whole abdomen (ฉุกเฉิน)', 'CT whole abdomen (emergency)'), find: 'Moderate pneumoperitoneum, mainly anterior to the liver, with gas locules near the duodenal bulb and a small amount of free fluid in the right paracolic gutter. Wall thickening of the first part of the duodenum. Solid organs are unremarkable.', imp: L('ลมในช่องท้องปริมาณปานกลาง สงสัยแผลกระเพาะอาหาร/ลำไส้เล็กส่วนต้นทะลุ — แจ้งศัลยแพทย์แล้ว', 'Pneumoperitoneum, most likely from a perforated duodenal ulcer — surgeon informed.') }
  ],
  us: [{ key: 'gallstones', sum: 'US: multiple gallstones, no cholecystitis', o: { stones: 3 }, title: L('Ultrasound upper abdomen', 'Ultrasound of the upper abdomen'), find: 'Multiple mobile echogenic foci in the gallbladder with posterior acoustic shadowing, the largest 1.2 cm. Gallbladder wall is not thickened (2 mm). No pericholecystic fluid. Common bile duct 4 mm. Liver parenchyma is homogeneous.', imp: L('นิ่วในถุงน้ำดีหลายก้อน ไม่มีลักษณะถุงน้ำดีอักเสบ ท่อน้ำดีไม่ขยาย', 'Multiple gallstones without cholecystitis. Normal common bile duct.') }]
};
const tpl = (kind, key) => RES_TPL[kind].find(t => t.key === key);
const RES_BY = { cxr: RAD, ct: RAD, us: RAD, ekg: CARD, echo: CARD, pft: PULM };
function resFromTpl(kind, key, at, extra) {
  const t = tpl(kind, key);
  return { kind, at, title: t.title || RES_KIND[kind].l, tech: kind === 'cxr' ? (t.o.ap ? CXR_T.ap : CXR_T.pa) : null, sum: t.sum, find: t.find || '', imp: t.imp, by: RES_BY[kind], crit: !!t.crit, img: { t: kind, o: { ...t.o } }, ...(extra || {}) };
}
/* which template a snapshot text belongs to */
const RES_MATCH = {
  cxr: [[/free air/i, 'freeAir'], [/pacemaker/i, 'pacemaker'], [/hyperinflation/i, 'noduleHyper'], [/nodule/i, 'nodule'], [/aortic knob/i, 'cardiomegalyKnob'], [/cardiomegaly/i, 'cardiomegaly'], [/effusion|hemidiaphragm/i, 'effusion'], [/./, 'normal']],
  ekg: [[/paced/i, 'paced'], [/fibrillation.*LVH|LVH.*fibrillation/i, 'afLvh'], [/fibrillation/i, 'af'], [/tachycardia/i, 'tachy'], [/inferior/i, 'infMI'], [/peaked/i, 'peakedT'], [/right axis/i, 'rad'], [/LVH/i, 'lvh'], [/68\/min/, 'sinus'], [/./, 'nsr']],
  echo: [[/AS\b|stenosis/i, 'as'], [/./, 'normal']]
};
/* hand-written lab histories for the patients used in presentations: [days ago, time, values] (newest values are the snapshot) */
const RES_HIST = {
  P1: [[36, '08:40', { Hb: 12.6, Hct: 38.0, WBC: 6.9, Plt: 251, BUN: 22, Cr: 1.38, eGFR: 51, Glu: 156, Na: 139, K: 4.5, HbA1c: 7.4 }], [128, '09:05', { Hb: 12.9, Hct: 38.8, BUN: 21, Cr: 1.31, eGFR: 55, Glu: 171, K: 4.4, HbA1c: 7.9 }], [310, '08:50', { Hb: 13.2, Hct: 39.6, BUN: 19, Cr: 1.22, eGFR: 60, Glu: 188, K: 4.3, HbA1c: 8.3 }]],
  P8: [[2, '06:10', { Hb: 10.6, Hct: 31.5, WBC: 11.8, Plt: 98, PT: 15.2, INR: 1.36, TB: 5.1, AST: 96, ALT: 88, Alb: 2.9, Na: 132 }], [40, '09:30', { Hb: 11.4, Hct: 34.0, WBC: 6.2, Plt: 104, PT: 14.6, INR: 1.3, TB: 2.4, AST: 64, ALT: 52, Alb: 3.1, Na: 134, Cr: 1.0 }], [210, '10:00', { Hb: 12.0, Plt: 118, INR: 1.24, TB: 1.9, Alb: 3.3 }]],
  P22: [[31, '09:20', { Hb: 10.8, Hct: 32.9, MCV: 74, Plt: 262, Cr: 1.28, eGFR: 57, Glu: 178 }], [92, '08:30', { Hb: 11.6, Hct: 35.2, MCV: 77, Plt: 248, Cr: 1.25, eGFR: 59, HbA1c: 8.6 }], [188, '09:00', { Hb: 12.9, Hct: 38.8, MCV: 82, Plt: 240, Cr: 1.2, eGFR: 62, HbA1c: 8.1 }]],
  P24: [[1, '02:10', { Hb: 11.2, Hct: 33.8, WBC: 11.6, Plt: 204, BUN: 24, Cr: 1.1, eGFR: 46, Na: 136, K: 4.3, PT: 13.6, INR: 1.18 }], [150, '09:40', { Hb: 12.1, Hct: 36.5, Plt: 215, Cr: 1.0, eGFR: 52 }]],
  P27: [[0.25, '', { Hb: 12.0, Hct: 35.9, Plt: 104, AST: 48, ALT: 44, Cr: 0.8 }], [1, '10:15', { Hb: 12.2, Hct: 36.4, Plt: 126, AST: 36, ALT: 33, Cr: 0.7 }], [14, '09:00', { Hb: 12.1, Hct: 36.0, Plt: 168, AST: 24, ALT: 21 }]],
  P28: [[3, '06:20', { Hb: 9.2, Hct: 27.8, BUN: 66, Cr: 10.4, Na: 135, K: 6.4, HCO3: 17 }], [5, '13:30', { BUN: 22, Cr: 4.6, K: 3.9, HCO3: 25 }], [33, '06:25', { Hb: 9.0, Hct: 27.2, BUN: 58, Cr: 9.6, K: 5.6, HCO3: 19 }]],
  P34: [[9, '08:15', { Hb: 11.4, WBC: 12.2, Plt: 224, Glu: 268, AST: 142, ALT: 168, TB: 12.4, Alb: 3.0, PT: 16.2, INR: 1.46 }], [30, '09:10', { Hb: 12.2, Glu: 232, AST: 118, ALT: 131, TB: 9.8, Alb: 3.2, HbA1c: 10.6 }]],
  P4: [[0.14, '', { Hb: 14.2, Hct: 42.1, WBC: 16.9, Plt: 201, BUN: 31, Cr: 1.62, Glu: 152, Na: 134, K: 3.5, HCO3: 19, Lactate: 3.1 }], [380, '09:00', { Hb: 14.6, WBC: 7.1, Plt: 232, Cr: 0.98, Glu: 96 }]]
};
/* extra studies that the old snapshot never had a field for */
const RES_EXTRA = {
  P30: [['pft', 'obs', 16, '10:20'], ['ct', 'chestNoduleEmph', 21, '14:05']], P43: [['ct', 'chestNodule', 12, '11:30']], P4: [['ct', 'abdFreeAir', 0, '']],
  P1: [['us', 'gallstones', 24, '09:45']], P25: [['us', 'gallstones', 18, '10:10']]
};
/* an earlier film or tracing to compare with: [kind, template, days ago] */
const RES_OLDER = { P24: [['cxr', 'cardiomegaly', 420], ['ekg', 'af', 420]], P5: [['ekg', 'af', 365]], P1: [['ekg', 'nsr', 900]], P30: [['cxr', 'nodule', 75]], P22: [['ekg', 'infMI', 400]] };
function resSeed(db) {
  db.res = {};
  Object.values(db.P).forEach(p => {
    const list = db.res[p.id] = [], h = [...p.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7), r = rng(h);
    const add = rec => { rec.id = `R-${p.id}-${list.length + 1}`; rec.pid = p.id; list.push(rec); };
    if (p.labs && Object.keys(p.labs).length) {
      const at = p.labsAt || resDaysAgo(1);
      add({ kind: 'lab', at, src: 'LIS', vals: { ...p.labs } });
      const hist = RES_HIST[p.id] || [[28 + Math.floor(r() * 30), '09:' + pad(10 + Math.floor(r() * 45)), null], [150 + Math.floor(r() * 120), '08:' + pad(10 + Math.floor(r() * 45)), null]];
      hist.forEach(([d, t, vals], hi) => {
        const when = d < 1 ? resShift(at, -Math.round(d * 1440)) : resDaysAgo(d, t);
        if (!vals) { vals = {}; Object.keys(p.labs).forEach(k => { const v = p.labs[k], def = LABS[k]; if (typeof v !== 'number' || !def || (hi && !['Hb', 'Hct', 'WBC', 'Plt', 'Cr', 'eGFR', 'K', 'Na', 'Glu', 'HbA1c'].includes(k))) return; vals[k] = +(v * (1 + (r() - 0.5) * 0.09)).toFixed(def.dp == null ? 1 : def.dp); }); }
        if (when < at && Object.keys(vals).length) add({ kind: 'lab', at: when, src: 'LIS', vals });
      });
    }
    [['cxr', p.cxr, p.cxrAt], ['ekg', p.ekg, p.ekgAt], ['echo', p.echo, p.echoAt]].forEach(([kind, text, at]) => {
      if (!text || /^not done$/i.test(text)) return;
      const key = RES_MATCH[kind].find(([re]) => re.test(text))[1], rec = resFromTpl(kind, key, `${at || (p.labsAt || resDaysAgo(1)).slice(0, 10)} ${kind === 'cxr' ? '10:35' : kind === 'ekg' ? '10:05' : '13:20'}`);
      rec.sum = text;   /* the snapshot text stays word for word */
      add(rec);
    });
    (RES_OLDER[p.id] || []).forEach(([kind, key, d]) => add(resFromTpl(kind, key, resDaysAgo(d, '10:40'))));
    (RES_EXTRA[p.id] || []).forEach(([kind, key, d, t]) => add(resFromTpl(kind, key, d ? resDaysAgo(d, t) : resShift(p.labsAt || resDaysAgo(0), 35))));
  });
}
