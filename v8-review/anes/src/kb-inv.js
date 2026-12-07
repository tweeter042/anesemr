/* ---------- Pre-operative tests: indication-based; every reason names the source that states it ----------
   RCAT 2021 (pre-anesthesia clinic guideline for ODS / MIS) has NO test table and no age thresholds. It says: choose tests by age, disease,
   drugs and type of surgery, nothing routine; it names only a coagulogram for a history of abnormal bleeding and LFT when jaundice is found.
   The detailed triggers come from NICE NG45 (2016; adults > 16 y; not pregnancy, cardiothoracic surgery or neurosurgery), AHA/ACC 2026
   (noncardiac surgery), the ASA 2012 advisory (read from a secondary summary), ESAIC 2018 / 2025 (adults, noncardiac), or are this app's
   own rule ("Local rule"). */
const INV_SRC = { rcat: 'RCAT 2021', nice: 'NICE NG45', aha: 'AHA/ACC 2026', aha1: 'AHA/ACC 2026 COR 1', aha2a: 'AHA/ACC 2026 COR 2a', aha2b: 'AHA/ACC 2026 COR 2b', aha3: 'AHA/ACC 2026 COR 3', asa: 'ASA 2012', esa18: 'ESAIC 2018', esa25: 'ESAIC 2025', local: 'Local rule' };
const INV_SEC = [INV_SRC.asa];                                    // read only from a secondary summary
const INV_VALID = { blood: 183, hba1c: 92, ecg: 366, echo: 366 }; // days a result stays usable: blood 6 months if history unchanged (ASA 2012), HbA1c 3 months and ECG 12 months (NICE NG45), echo 12 months (app reading of AHA/ACC)
/* Problem-list patterns (tested against every LISTS.ros string; case-sensitive unless flagged) */
const INV_CVD = /Coronary|\bMI [<>]|ischemia|[Hh]eart failure|[Cc]ardiomyopathy|Valvular|valve|Congenital heart|Pulmonary hypertension|Atrial fibrillation|[Aa]rrhythmia|Premature ventricular|Tachycardia|Bradycardia|Atrioventricular block|abnormal ECG|CIED|Peripheral arterial|CVA\/TIA|[Aa]ortic (aneurysm|dissection)|Cardiomegaly|[Cc]ardiac arrest|Post-cardiac surgery|Pericardial effusion|mechanical circulatory|ECMO/;
const INV_HTN = /^Hypertension —|Malignant hypertension|Gestational hypertension/;
const INV_DM = /^Diabetes —|^Insulin-dependent diabetes|^Gestational diabetes/;                 // not Diabetes insipidus
const INV_RENAL = /kidney|ESRD|dialysis|Nephrotic/i;
const INV_BLEED = /Coagulopathy|Hemophilia|Disseminated intravascular|Thrombocytopenia/;         // not Pediculosis, not Jaundice
const INV_LIVER = /Cirrhosis|Active hepatitis|Jaundice|Abnormal LFT|Esophageal varices|Ascites/; // not hepatitis B/C carrier state
const INV_HEME = /anemia|thalass|bleed|hemophilia|thrombocyt|malignancy|chemotherapy|Cancer \(oncologic state\)|Advanced cancer/i;
const INV_CXR_ACUTE = /Pneumonia|Pleural effusion|Pulmonary edema|Pneumothorax|ARDS|Acute respiratory failure|Severe respiratory distress|Tuberculosis infection|Another abnormal chest imaging|Decompensated heart failure/;
const INV_AIRWAY = /Goiter with airway compression|Upper airway obstruction|Lower airway obstruction/;
const INV_CHEST_STABLE = /COPD|Old TB|Bronchiectasis|Interstitial lung disease|[Hh]eart failure|Heavy smoker|Recent URI/;
const INV_RESP = /COPD|Interstitial lung disease|Bronchiectasis|Cystic fibrosis|Asthma with exacerbation|Kyphoscoliosis|oxygen therapy|NIV\/NIPPV/;
const INV_GRADE = { minor: L('ผ่าตัดเล็ก', 'minor surgery'), int: L('ผ่าตัดขนาดกลาง', 'intermediate surgery'), major: L('ผ่าตัดใหญ่/ซับซ้อน', 'major or complex surgery') };
/* Procedure keys (src/kb-procs.js) */
const INV_NICE_EXCL = ['vats', 'thoracotomy', 'pneumonectomy', 'esophagectomy', 'craniotomy'];     // cardiothoracic surgery and neurosurgery are outside NICE NG45 (plus any procedure flagged cardiac)
const INV_THORACIC = ['esophagectomy', 'vats', 'thoracotomy', 'pneumonectomy', 'cardiac'];
const INV_LUNG_RESECT = ['vats', 'thoracotomy', 'pneumonectomy'];
const INV_URO = ['turp', 'prostatectomy', 'prostatectomyOpen', 'cystectomy', 'nephrectomy'];
const INV_IMPLANT = ['tka', 'tha', 'tsa', 'hipFracture', 'spineFusion', 'spineDeformity'];
const INV_ORTHO_VASC = ['tka', 'tha', 'tsa', 'hipFracture', 'spineFusion', 'spineDeformity', 'carotid', 'openAortic', 'evar', 'leBypass', 'amputation'];
/* Drug classes (class strings of src/kb-drugs.js; word-bounded so that new class names cannot match by accident) */
const INV_RX_AKI = /\bACE\b|\bACEI\b|\bARB\b|\bARNI\b|diuretic|\bMRA\b|NSAID|COX-2/i;
const INV_RX_K = /\bACE\b|\bACEI\b|\bARB\b|\bARNI\b|diuretic|\bMRA\b|glycoside/i;
const INV_meds = (r, p) => ((r && r.meds) || (p && p.meds) || []).filter(m => m && m.g).map(m => ({ g: String(m.g), c: DRUG[m.g] ? DRUG[m.g].c : '' }));
/* Which clotting test an anticoagulant needs: vka → INR, ufh → aPTT, lmwh / doac / fonda → none (PT and aPTT do not show the effect). The generic name decides first, then the class. */
function INV_anticoag(m) {
  const g = m.g || '', c = m.c || '';
  if (/warfarin|coumar/i.test(g) || /Vitamin K antagonist/i.test(c)) return 'vka';
  if (/fondaparinux/i.test(g)) return 'fonda';
  if (/\b(?!heparin\b)[a-z]+parin\b/i.test(g) || /LMWH|low.molecular/i.test(g + ' ' + c)) return 'lmwh';   // enoxaparin, dalteparin, tinzaparin …
  if (/heparin/i.test(g)) return 'ufh';
  if (/DOAC/i.test(c)) return 'doac';
  if (/fondaparinux/i.test(c) && !/heparin/i.test(c)) return 'fonda';
  if (/heparin/i.test(c)) return 'ufh';
  return /anticoagul|thrombin inhibitor|Xa inhibitor/i.test(c) ? 'other' : '';
}
/* Lines shown under every list */
const INV_NOT_ROUTINE = L('ไม่ส่งตรวจเป็นกิจวัตร: ภาพรังสีทรวงอก, echocardiography, สมรรถภาพปอด, urine dipstick, HbA1c ในผู้ไม่เป็นเบาหวาน, sickle cell, PT/aPTT เมื่อไม่มีประวัติเลือดออก, ECG ก่อนผ่าตัดความเสี่ยงต่ำในผู้ไม่มีอาการ, anti-HIV (NICE NG45; AHA/ACC 2026; ESAIC 2018)',
  'Not routine in any patient: chest X-ray, resting echocardiography, lung function tests, urine dipstick, HbA1c without diabetes, sickle-cell test, PT/aPTT without a bleeding history, ECG before low-risk surgery in asymptomatic patients, anti-HIV (NICE NG45; AHA/ACC 2026; ESAIC 2018).');
const INV_HIV_NOTE = L('การตรวจ anti-HIV ต้องเป็นความสมัครใจ ได้รับความยินยอม และมีการให้การปรึกษาก่อน–หลังตรวจทุกครั้ง ผู้ป่วยปฏิเสธได้ — ไม่ใช่การตรวจก่อนผ่าตัดเป็นกิจวัตร (กรมควบคุมโรค แนวทางการตรวจวินิจฉัยการติดเชื้อเอชไอวี 2563)',
  'Anti-HIV testing is voluntary, needs consent and pre-/post-test counselling, and may be declined — it is not a routine pre-operative test (Thai Department of Disease Control, HIV testing guideline 2020).');

/* invRequired(record, { p: patient, c: case }) → [{ k, l, why: ['reason [source]'], have, opt, src, rs: [{ t, src, opt, sec }], old, at, hint }]
   opt = every reason is a "consider"; old = a result exists but is older than its validity window. The returned array also carries
   .notes = [{ t, src }] — things NOT to order and scope limits for this patient. */
function invRequired(r, ctx) {
  r = r || {};
  const p = (ctx && ctx.p) || {}, cs = (ctx && ctx.c) || {}, age = p.dob ? ageYMD(p.dob).y : 30, pc = procOf(r) || {}, grade = r.grade || pc.grade || 'int';
  const probs = Object.keys(LISTS.ros).flatMap(k => r['ros_' + k] || []);
  const has = re => probs.some(x => re.test(x));
  const asa = +(r.asa || asaFloor(r, p).min);
  const meds = INV_meds(r, p), med = re => meds.some(m => re.test(m.c));
  const lb = p.labs || {}, SR = INV_SRC, sx = r.invSx || [], sxHas = re => sx.some(x => re.test(x));
  const out = [], notes = [];
  const w = (cond, th, en, src, o) => cond ? [{ t: T(th, en), src, opt: !!(o && o.opt), sec: !!(o && o.sec) || INV_SEC.includes(src) }] : [];
  const add = (k, l, rs, res, x) => { if (rs.length) out.push({ k, l, why: rs.map(q => `${q.t} [${q.src}]`), have: !!res.have, opt: rs.every(q => q.opt), src: [...new Set(rs.map(q => q.src))].join('; '), rs, old: !!res.old, at: res.at || '', ...(x || {}) }); };
  const note = (cond, th, en, src) => { if (cond) notes.push({ t: T(th, en), src }); };
  // A result counts only inside its validity window (when its date is known)
  const ref = new Date((cs.date || TODAY) + 'T00:00:00');
  const got = (present, at, maxDays) => {
    if (!present) return { have: false };
    const day = at ? String(at).slice(0, 10) : '', d = day ? new Date(day + 'T00:00:00') : null, days = d && !isNaN(d) ? Math.round((ref - d) / 864e5) : null;
    return days != null && maxDays && days > maxDays ? { have: false, old: true, at: day } : { have: true, at: days != null ? day : '' };
  };
  const blood = present => got(present, p.labsAt, INV_VALID.blood);

  // ---- who the patient is ----
  const ob = ASA_ob(r, probs), pregnant = ob.ticked || ob.ante;
  const cardSx = sxHas(/Chest pain|Dyspnea|Palpitations|Syncope|heart failure/i), dyspnea = sxHas(/Dyspnea/i), hfSigns = sxHas(/heart failure/i);
  const murmur = sxHas(/murmur/i) || /murmur/i.test(r.heartTxt || '');
  const cvSx = cardSx || murmur || r.heart === 'abnormal' || (r.active || []).some(x => x !== 'Normal');
  const respSx = sxHas(/respiratory|Dyspnea|heart failure/i) || r.lungs === 'abnormal';
  const emerg = (r.asaE || []).includes('E') || r.urg === 'emergency';
  const elev = pc.risk === 'int' || pc.risk === 'high', lowAsx = pc.risk === 'low' && !cvSx;
  const cardiac = !!pc.cardiac, ahaScope = !cardiac, esaScope = age >= 18 && !cardiac;
  const niceOut = age <= 16 ? T('เด็กอายุ ≤ 16 ปี', 'a child ≤ 16 y') : pregnant ? T('หญิงตั้งครรภ์', 'pregnancy') : cardiac || INV_NICE_EXCL.includes(pc.k) ? T('การผ่าตัดหัวใจ ทรวงอก หรือประสาทศัลยศาสตร์', 'cardiothoracic surgery or neurosurgery') : '';
  const nice = !niceOut;
  const cvd = has(INV_CVD), dm = has(INV_DM), renal = has(INV_RENAL), liver = has(INV_LIVER), hf = has(/[Hh]eart failure/), bmi = bmiOf(r);
  const bmi40 = age >= 18 && (has(/Morbid obesity/) || (bmi != null && bmi >= 40));
  const svc = re => (r.services || []).some(s => re.test(s));

  // ---- CBC ----
  add('cbc', 'CBC (Hb, Hct, Plt)', [
    ...w(nice && grade === 'major', 'ผ่าตัดใหญ่/ซับซ้อน (ทุกระดับ ASA)', 'major or complex surgery (any ASA class)', SR.nice),
    ...w(nice && asa >= 3 && grade === 'int' && (cvd || renal), 'ASA ≥ 3 + ผ่าตัดขนาดกลาง + โรคหัวใจหลอดเลือดหรือโรคไตที่มีอาการซึ่งยังไม่ได้ตรวจเมื่อเร็ว ๆ นี้', 'ASA ≥ 3, intermediate surgery, cardiovascular or renal disease with symptoms not recently investigated', SR.nice, { opt: 1 }),
    ...w(has(INV_HEME), 'ซีด เลือดออกผิดปกติ โรคเลือด หรือมะเร็ง', 'anemia, bleeding, hematologic disease or cancer', SR.asa),
    ...w(liver, 'โรคตับ', 'liver disease', SR.asa),
    ...w(renal, 'โรคไต', 'kidney disease', SR.local),
    ...w(pc.bleed, 'คาดว่าเสียเลือด ≥ 500 mL', 'expected blood loss ≥ 500 mL', SR.local),
    ...w(pc.k === 'cesarean', 'ผ่าตัดคลอด', 'cesarean delivery', SR.local)
  ], blood(lb.Hb != null));

  // ---- Kidney function (NICE: eGFR, electrolytes, creatinine ± urea) → the NICE reasons go to both rows ----
  const akiRisk = renal || hf || dm || liver || has(/Sepsis|Septic shock|Hypovolemia/) || age >= 65 || med(INV_RX_AKI);
  const cell = `${tx(INV_GRADE[grade] || INV_GRADE.int)}${T(' +', ',')} ASA ${asa}`;
  const kf = [
    ...w(nice && ((grade === 'int' && asa >= 3) || (grade === 'major' && asa >= 2)), `ตรวจการทำงานของไต (eGFR, electrolytes, creatinine ± urea): ${cell}`, `kidney function tests (eGFR, electrolytes, creatinine ± urea): ${cell}`, SR.nice),
    ...w(nice && akiRisk && ((grade === 'minor' && asa >= 3) || (grade === 'int' && asa === 2) || (grade === 'major' && asa <= 1)), `ตรวจการทำงานของไต: ${cell} ที่มีความเสี่ยง AKI (รายการปัจจัยเสี่ยงเป็นนิยามของระบบ)`, `kidney function tests: ${cell} at risk of AKI (the risk list is this app's definition)`, SR.nice, { opt: 1 })
  ];
  add('renal', 'Creatinine + eGFR (± BUN)', [...w(renal, 'โรคไตที่ทราบอยู่แล้ว: eGFR + โปรตีนในปัสสาวะ (1C)', 'known kidney disease: eGFR + urine protein (1C)', SR.esa25), ...kf], blood(lb.Cr != null),
    { hint: T('ESAIC: ใช้ eGFR ดีกว่า creatinine อย่างเดียว (2B)', 'ESAIC: prefer eGFR to creatinine alone (2B)') });
  add('lyte', 'Electrolytes (Na, K)', [...kf,
    ...w(has(/kidney|ESRD|dialysis|SIADH|Addison|Adrenal|natremia|kalemia|Bowel obstruction/i), 'โรคไต/ต่อมไร้ท่อ/เกลือแร่ผิดปกติ', 'renal, endocrine or electrolyte disorder', SR.local),
    ...w(med(INV_RX_K) || meds.some(m => /^digoxin/i.test(m.g)), 'ยาที่มีผลต่อ K (ACEI/ARB/ยาขับปัสสาวะ/digoxin)', 'drugs affecting K (ACEI/ARB/diuretic/digoxin)', SR.local)
  ], blood(lb.K != null));

  // ---- Diabetes: HbA1c only in diagnosed diabetes; glucose is a "consider" ----
  add('hba1c', 'HbA1c', w(dm, 'เบาหวาน: ตรวจถ้าไม่มีผลในช่วง 3 เดือน' + (nice ? '' : ' (ผู้ป่วยรายนี้อยู่นอกขอบเขตของ NICE NG45 — ใช้ดุลยพินิจ)'), 'diabetes: test if there is no result from the last 3 months' + (nice ? '' : ' (this patient is outside the NICE NG45 population — use judgement)'), SR.nice, { opt: !nice }), got(lb.HbA1c != null, p.hba1cAt || p.labsAt, INV_VALID.hba1c));
  const glu = [
    ...w(med(/Glucocorticoid/i) || has(/Steroid use|Cushing/i), 'ใช้ยา steroid / Cushing', 'steroid therapy or Cushing', SR.asa, { opt: 1 }),
    ...w(esaScope && bmi40, 'BMI ≥ 40 (2C)', 'BMI ≥ 40 (2C)', SR.esa18, { opt: 1 }),
    ...w(esaScope && grade === 'major' && (INV_ORTHO_VASC.includes(pc.k) || svc(/Orthopedics|Vascular surgery/)), 'ผ่าตัดใหญ่ทางออร์โธปิดิกส์หรือหลอดเลือด (2A)', 'major orthopaedic or vascular surgery (2A)', SR.esa18, { opt: 1 })
  ];
  add('glu', 'Plasma glucose', [...glu, ...w(dm, 'เบาหวาน: ตรวจน้ำตาลปลายนิ้ววันผ่าตัด', 'diabetes: capillary glucose on the day of surgery', SR.local, { opt: 1 })], glu.length ? blood(lb.Glu != null) : { have: false }, dm ? null : { hint: T('ไม่ตรวจ HbA1c ในผู้ที่ไม่ได้รับการวินิจฉัยเบาหวาน (NICE NG45)', 'Do not test HbA1c in people without diagnosed diabetes (NICE NG45)') });

  // ---- Coagulation: history first; the test depends on the anticoagulant ----
  const kinds = meds.map(m => ({ m, k: INV_anticoag(m) })).filter(x => x.k), kind = k => kinds.filter(x => x.k === k).map(x => x.m.g);
  const acChip = has(/On anticoagulants|on anticoagulation/) && !kinds.some(x => x.k !== 'other');
  add('coag', 'Coagulogram (PT/INR, aPTT)', [
    ...w((r.invBleed || []).some(x => x !== 'None') || has(INV_BLEED), 'ประวัติเลือดออกผิดปกติ หรือโรคเลือดออกง่ายที่ทราบอยู่แล้ว', 'history of abnormal bleeding or a known bleeding disorder', SR.rcat),
    ...w(nice && liver && asa >= 3 && grade !== 'minor', 'โรคตับเรื้อรัง + ASA ≥ 3 + ผ่าตัดขนาดกลาง/ใหญ่', 'chronic liver disease, ASA ≥ 3, intermediate or major surgery', SR.nice, { opt: 1 }),
    ...w(has(/Sepsis|Septic/), 'Sepsis', 'sepsis', SR.local),
    ...w(acChip || kind('other').length, 'ได้รับยาต้านการแข็งตัวของเลือดที่ยังไม่ระบุชนิดในรายการยา — warfarin: INR; unfractionated heparin: aPTT; DOAC / LMWH: ไม่ต้องตรวจ PT/aPTT', 'on an anticoagulant not identified in the medication list — warfarin: INR; unfractionated heparin: aPTT; DOAC / LMWH: no PT/aPTT', SR.local, { opt: 1 })
  ], blood(lb.INR != null || lb.PT != null));
  add('inr', 'INR', w(kind('vka').length, `${kind('vka').join(', ')}: ตรวจ INR ก่อนผ่าตัด (ดูคำแนะนำในรายการยา)`, `${kind('vka').join(', ')}: INR before surgery (see the medication advice)`, SR.local), blood(lb.INR != null));
  add('aptt', 'aPTT', w(kind('ufh').length, `${kind('ufh').join(', ')} (unfractionated heparin): ตรวจ aPTT`, `${kind('ufh').join(', ')} (unfractionated heparin): aPTT`, SR.local), blood(lb.aPTT != null));
  note(kind('doac').length, `${kind('doac').join(', ')} (DOAC): การตรวจ PT, aPTT ไม่บอกฤทธิ์ DOAC — ไม่ต้องส่งตรวจเพื่อการนี้ ให้บันทึกเวลายาครั้งสุดท้ายและ CrCl`, `${kind('doac').join(', ')} (DOAC): routine clotting tests do not measure DOAC effect — do not request PT/aPTT for this; record the time of the last dose and creatinine clearance`, SR.nice);
  note(kind('lmwh').length, `${kind('lmwh').join(', ')} (LMWH): ไม่ต้องส่ง PT/aPTT เพื่อดูฤทธิ์ยา — บันทึกเวลายาครั้งสุดท้ายและ CrCl`, `${kind('lmwh').join(', ')} (LMWH): do not request PT/aPTT to measure the drug effect — record the time of the last dose and creatinine clearance`, SR.nice);
  note(kind('fonda').length, `${kind('fonda').join(', ')}: ระบบจัดกลุ่มเดียวกับ DOAC / LMWH — ไม่ส่ง PT/aPTT เพื่อดูฤทธิ์ยา ให้บันทึกเวลายาครั้งสุดท้ายและ CrCl`, `${kind('fonda').join(', ')}: grouped by this app with DOAC / LMWH — no PT/aPTT to measure the drug effect; record the time of the last dose and creatinine clearance`, SR.local);

  // ---- Liver ----
  add('lft', 'LFT + albumin', [
    ...w(has(/Jaundice/), 'ตรวจพบตัวเหลืองตาเหลือง', 'jaundice found', SR.rcat),
    ...w(has(/Cirrhosis|hepatitis|Abnormal LFT|Alcohol dependence/i), 'โรคตับ/ดื่มสุราเรื้อรัง', 'liver disease or alcohol dependence', SR.local),
    ...w(has(/Malnutrition|Hypoalbumin/i), 'ทุพโภชนาการ', 'malnutrition', SR.local)
  ], blood(lb.AST != null || lb.Alb != null));

  // ---- 12-lead ECG: recommended vs consider, per reason ----
  const ekg = got(!!p.ekg && p.ekg !== 'Not done', p.ekgAt, INV_VALID.ecg), noEcg = !ekg.have;
  const split = T(' (NICE: ควรตรวจ — AHA/ACC 2026 COR 3: ไม่มีประโยชน์ในผู้ไม่มีอาการที่ผ่าตัดความเสี่ยงต่ำ)', ' (NICE: yes — AHA/ACC 2026 COR 3: no benefit in asymptomatic patients before low-risk surgery)');
  const ecg = [
    ...w(ahaScope && elev && (cvd || cvSx), 'โรคหัวใจและหลอดเลือดหรือมีอาการ + ผ่าตัดความเสี่ยง ≥ 1%', 'known cardiovascular disease or symptoms + elevated-risk surgery', SR.aha2a),
    ...w(nice && asa >= 3 && grade !== 'minor', 'ASA ≥ 3 + ผ่าตัดขนาดกลาง/ใหญ่' + (lowAsx ? split : ''), 'ASA ≥ 3 with intermediate or major surgery' + (lowAsx ? split : ''), SR.nice, { opt: lowAsx }),
    ...w(nice && asa === 2 && grade === 'major', 'ASA 2 + ผ่าตัดใหญ่' + (lowAsx ? split : ''), 'ASA 2 with major surgery' + (lowAsx ? split : ''), SR.nice, { opt: lowAsx }),
    ...w(nice && asa === 2 && grade === 'int' && (cvd || has(INV_HTN) || renal || dm), 'ASA 2 + ผ่าตัดขนาดกลาง + โรคหัวใจหลอดเลือด โรคไต หรือเบาหวาน', 'ASA 2, intermediate surgery, cardiovascular, renal or diabetes comorbidity', SR.nice, { opt: 1 }),
    ...w(nice && asa >= 3 && grade === 'minor' && noEcg, 'ASA ≥ 3 + ผ่าตัดเล็ก + ไม่มี ECG ใน 12 เดือน', 'ASA ≥ 3, minor surgery, no ECG in the last 12 months', SR.nice, { opt: 1 }),
    ...w(nice && asa === 1 && grade === 'major' && age > 65 && noEcg, 'อายุ > 65 ปี + ผ่าตัดใหญ่ + ไม่มี ECG ใน 12 เดือน', 'age > 65, major surgery, no ECG in the last 12 months', SR.nice, { opt: 1 }),
    ...w(ahaScope && elev && !cvd && !cvSx, 'ไม่มีอาการ + ผ่าตัดความเสี่ยง ≥ 1% (เก็บเป็นค่าพื้นฐาน)', 'asymptomatic, elevated-risk surgery (baseline)', SR.aha2b, { opt: 1 })
  ];
  add('ecg', '12-lead ECG', ecg, ekg);
  note(ahaScope && lowAsx && !ecg.length && !pregnant && !emerg && (cvd || has(INV_HTN) || dm || renal), 'ไม่แนะนำ ECG เป็นกิจวัตรในผู้ป่วยไม่มีอาการที่ผ่าตัดความเสี่ยงต่ำ (no benefit)', 'Routine ECG is not recommended before low-risk surgery in asymptomatic patients (no benefit)', SR.aha3);

  // ---- Chest X-ray: never routine; every reason is a "consider" ----
  const cxr = [
    ...w(has(INV_CXR_ACUTE) || respSx, 'อาการทางหัวใจ-ปอดที่เป็นใหม่/ไม่คงที่ หรือโรคทรวงอกเฉียบพลัน', 'new or unstable cardiopulmonary symptoms, or acute chest disease', SR.asa, { opt: 1 }),
    ...w(cardiac || INV_THORACIC.includes(pc.k), 'ผ่าตัดในช่องอก', 'intrathoracic surgery', SR.local, { opt: 1 }),
    ...w(has(INV_AIRWAY), 'ก้อนกดหรือทางเดินหายใจอุดกั้น', 'airway compression or obstruction', SR.local, { opt: 1 })
  ];
  add('cxr', 'Chest X-ray', cxr, got(!!p.cxr && p.cxr !== 'Not done', p.cxrAt), { hint: T('ไม่ใช่การตรวจกิจวัตร (NICE NG45; ESAIC 2018 1C)', 'Not a routine test (NICE NG45; ESAIC 2018 1C)') });
  note(!cxr.length && (has(INV_CHEST_STABLE) || (age >= 18 && ASA_smoker(r) === 'current')), 'COPD หรือโรคหัวใจที่อาการคงที่ การสูบบุหรี่ อายุ หรือการติดเชื้อทางเดินหายใจส่วนบนที่หายแล้ว ไม่ใช่ข้อบ่งชี้ของภาพรังสีทรวงอกโดยลำพัง — Old TB / COPD ส่งตรวจเมื่อมีอาการใหม่',
    'Stable COPD, stable cardiac disease, smoking, age or a resolved URI are not by themselves indications for a chest X-ray — in old TB or COPD, image only for new symptoms', SR.asa);

  // ---- Pregnancy status: ask, document, test with consent when in doubt ----
  const upt = p.sex === 'F' && age >= 12 && age <= 50 && !pregnant && !(r.meno || []).length;
  add('upt', T('ถามโอกาสตั้งครรภ์ ± UPT', 'Pregnancy status ± UPT'), [
    ...w(upt, 'หญิงวัยเจริญพันธุ์: ถามโอกาสตั้งครรภ์ในวันผ่าตัด บันทึกการพูดคุย และตรวจเมื่อไม่แน่ใจโดยได้รับความยินยอม', 'woman of childbearing potential: ask on the day of surgery, document the discussion, and test with consent if there is any doubt', age > 16 ? SR.nice : SR.asa, { opt: 1 }),
    ...w(upt, 'ช่วงอายุ 12–50 ปีเป็นเกณฑ์ของระบบ (ไม่มีแนวทางใดกำหนดช่วงอายุ)', 'the 12–50 y window is this app\'s (no guideline gives an age range)', SR.local, { opt: 1 })
  ], got(!!lb.UPT, p.labsAt), { done: r.invPregAsked === 'yes' ? T('ถามแล้ว', 'asked') + (r.invPregConsent === 'yes' ? T(' · ยินยอมตรวจ', ' · consented to a test') : r.invPregConsent === 'declined' ? T(' · ปฏิเสธการตรวจ', ' · test declined') : '') : '' });

  // ---- Blood bank ----
  add('gm', 'Group & screen / crossmatch', [
    ...w(pc.bleed, 'คาดว่าเสียเลือด ≥ 500 mL (เกณฑ์ของหน่วยงาน / MSBOS — ไม่มีแนวทางฉบับใดที่ตรวจสอบแล้วกำหนดเกณฑ์นี้)', 'expected blood loss ≥ 500 mL (local / MSBOS threshold — none of the guidelines checked sets it)', SR.local),
    ...w(has(/Placenta previa|hemorrhage/i), 'เสี่ยงตกเลือด', 'hemorrhage risk', SR.local)
  ], got(!!(p.blood && p.blood.ts && !/not required/i.test(p.blood.ts))));

  // ---- Echocardiography: only for a change or a new suspicion; stable disease is COR 3 ----
  const eco = got(!!p.echo, p.echoAt, INV_VALID.echo), valve = has(/Valvular|valve/);
  const echo = [
    ...w(ahaScope && elev && !emerg && ((murmur && cardSx) || (valve && (!eco.have || cardSx))), 'สงสัยลิ้นหัวใจตีบ/รั่วระดับปานกลางขึ้นไป (murmur ร่วมกับอาการ หรือโรคลิ้นหัวใจที่ไม่มี echo ใน 12 เดือนหรืออาการเปลี่ยน) ก่อนผ่าตัดไม่เร่งด่วนที่ความเสี่ยง ≥ 1% — ช่วง 12 เดือนเป็นการตีความของระบบ',
      'suspected moderate or greater valve stenosis/regurgitation (murmur with symptoms, or valve disease with no echo in 12 months or a change in symptoms) before elective elevated-risk surgery — the 12-month window is this app\'s reading', SR.aha1, { sec: 1 }),
    ...w(ahaScope && (has(/Decompensated heart failure|Peripartum cardiomyopathy/) || (r.active || []).includes('Decompensated heart failure') || hfSigns || (dyspnea && !hf)), 'เหนื่อยที่เป็นใหม่ มีอาการแสดงของหัวใจล้มเหลว หรือสงสัยการทำงานของหัวใจห้องล่างผิดปกติใหม่/แย่ลง', 'new dyspnea, physical signs of heart failure, or suspected new or worsening ventricular dysfunction', SR.aha1),
    ...w(ahaScope && hf && dyspnea, 'หัวใจล้มเหลวที่ทราบอยู่แล้วและเหนื่อยมากขึ้นหรืออาการเปลี่ยน', 'known heart failure with worsening dyspnea or another change in clinical status', SR.aha2a, { opt: 1 }),
    ...w(has(/Pulmonary hypertension/) || (r.mods || []).includes('Pulmonary hypertension'), 'Pulmonary hypertension', 'pulmonary hypertension', SR.local, { opt: 1 })
  ];
  add('echo', 'Echocardiogram', echo, eco, { hint: T('NICE NG45: พิจารณาเมื่อมี murmur ร่วมกับอาการทางหัวใจ หรือมีอาการ/อาการแสดงของหัวใจล้มเหลว — ทำ ECG ก่อน และปรึกษาวิสัญญีแพทย์', 'NICE NG45: consider with a murmur plus any cardiac symptom, or signs or symptoms of heart failure — do a resting ECG first and discuss with the anesthetist') });
  note(ahaScope && !echo.length && !cvSx && (valve || hf || has(/[Cc]ardiomyopathy/)), 'ไม่แนะนำ echocardiography เป็นกิจวัตรในผู้ป่วยที่ไม่มีอาการและอาการคงที่ รวมถึง EF ต่ำที่คงที่ (no benefit)', 'Routine echocardiography is not recommended in asymptomatic, clinically stable patients — including stable reduced EF (no benefit)', SR.aha3);

  // ---- Natriuretic peptide ----
  const rcri = r.rcri && SCORES.rcri ? scoreTotal(SCORES.rcri, r.rcri) : null, fcLow = r.mets === 'lt4' || r.mets === 'unk';
  add('bnp', 'BNP / NT-proBNP', [
    ...w(ahaScope && elev && (cvd || age >= 65 || (age >= 45 && cvSx)), 'โรคหัวใจและหลอดเลือด, อายุ ≥ 65 ปี หรืออายุ ≥ 45 ปีที่มีอาการ + ผ่าตัดความเสี่ยง ≥ 1%' + (fcLow ? ' — functional capacity ต่ำ/ประเมินไม่ได้ ยิ่งควรตรวจ' : ''), 'known cardiovascular disease, age ≥ 65, or age ≥ 45 with symptoms + elevated-risk surgery' + (fcLow ? ' — poor or unknown functional capacity adds weight' : ''), SR.aha2a, { opt: 1 }),
    ...w(esaScope && rcri != null && rcri > 2 && pc.risk === 'high', 'RCRI > 2 + ผ่าตัดความเสี่ยงสูง: พิจารณา natriuretic peptide (2C) ร่วมกับ DASI (1C)', 'RCRI > 2 with high-risk surgery: consider a natriuretic peptide (2C), combined with DASI (1C)', SR.esa25, { opt: 1 })
  ], got(lb.NTproBNP != null || lb.BNP != null || num(r.ntprobnp) != null || num(r.bnp) != null, lb.NTproBNP != null || lb.BNP != null ? p.labsAt : ''), { hint: T('ค่าที่ถือว่าสูง: BNP > 92 ng/L หรือ NT-proBNP ≥ 300 ng/L (อ่านจากสไลด์สรุปของ AHA — แหล่งทุติยภูมิ)', 'Raised: BNP > 92 ng/L or NT-proBNP ≥ 300 ng/L (read from the AHA summary slide set — secondary source)') });

  // ---- Considered only when they would change management ----
  const ua = [...w(INV_URO.includes(pc.k) || svc(/^Urosurgery$/), 'หัตถการทางเดินปัสสาวะ', 'urologic procedure', SR.asa, { opt: 1 }), ...w(INV_IMPLANT.includes(pc.k), 'ผ่าตัดใส่ข้อเทียมหรือวัสดุฝัง', 'prosthesis or implant surgery', SR.asa, { opt: 1 }), ...w(sxHas(/Urinary/), 'มีอาการทางเดินปัสสาวะ', 'urinary symptoms', SR.asa, { opt: 1 })];
  add('ua', 'Urine microscopy / culture', [...w(nice && ua.length, 'ส่งเฉพาะเมื่อการพบ UTI จะเปลี่ยนการตัดสินใจผ่าตัด — ไม่ตรวจ urine dipstick เป็นกิจวัตร', 'only if finding a UTI would change the decision to operate — no routine urine dipstick', SR.nice, { opt: 1 }), ...ua], got(lb.UA != null, p.labsAt));
  add('tft', 'Thyroid function test', w(has(/Hyperthyroid|Hypothyroid|Goiter/) || pc.k === 'thyroid', 'โรคไทรอยด์หรือผ่าตัดไทรอยด์: ยืนยันภาวะ euthyroid (ใช้ผลภายใน 6 เดือนได้ถ้าอาการคงที่)', 'thyroid disease or thyroidectomy: confirm a euthyroid state (a result within 6 months is enough if stable)', SR.local, { opt: 1 }), got(lb.TSH != null || lb.FT4 != null || lb.TFT != null, p.labsAt, INV_VALID.blood));
  const sb = r.stopbang && SCORES.stopbang ? scoreTotal(SCORES.stopbang, r.stopbang) : null;
  add('osa', 'Oximetry / sleep study', [
    ...w(esaScope && sb != null && sb >= 3, `STOP-BANG ${sb} (≥ 3): พิจารณา oximetry / sleep study และวางแผน CPAP`, `STOP-BANG ${sb} (≥ 3): consider oximetry or a sleep study and plan CPAP`, SR.esa18, { opt: 1 }),
    ...w(esaScope && bmi40, 'BMI ≥ 40: พิจารณา oximetry / sleep study และวางแผน CPAP', 'BMI ≥ 40: consider oximetry or a sleep study and plan CPAP', SR.esa18, { opt: 1 })
  ], { have: false }, { hint: T('ผู้ป่วยอ้วน: พิจารณา ECG และ glucose/HbA1c ร่วมด้วย (ESAIC 2018, 2B/2C); ราชวิทยาลัยฯ 2564 ใช้ STOP-BANG คัดกรอง OSA', 'In obese patients also consider ECG and glucose/HbA1c (ESAIC 2018, 2B/2C); RCAT 2021 uses STOP-BANG to screen for OSA') });
  add('pft', 'PFT / ABG', [
    ...w(nice && asa >= 3 && grade !== 'minor' && has(INV_RESP), 'ASA ≥ 3 จากโรคระบบหายใจ + ผ่าตัดขนาดกลาง/ใหญ่: ปรึกษาวิสัญญีแพทย์อาวุโสเรื่อง PFT / ABG', 'ASA ≥ 3 because of respiratory disease, intermediate or major surgery: discuss PFT / ABG with a senior anesthetist', SR.nice, { opt: 1 }),
    ...w(esaScope && INV_LUNG_RESECT.includes(pc.k), 'ผ่าตัดปอด: ประเมินตามแนวทางก่อนผ่าตัดปอด (กล่าวถึง CPET เมื่อ predicted DLCO < 40% หรือ FEV₁ < 60%)', 'lung resection: follow the thoracic pathway (mentions CPET when predicted DLCO < 40% or FEV₁ < 60%)', SR.esa25, { opt: 1 }),
    ...w(r.lungs === 'abnormal', 'ตรวจพบความผิดปกติของระบบหายใจ: ส่งพบอายุรแพทย์โรคปอดเพื่อพิจารณา PFT', 'abnormal respiratory findings: refer to pulmonology for PFT', SR.rcat, { opt: 1 })
  ], { have: false }, { hint: T('ไม่ใช่การตรวจกิจวัตร (NICE NG45)', 'Not a routine test (NICE NG45)') });

  // ---- Scope and "do not order" notes for this patient ----
  note(niceOut, `เกณฑ์ของ NICE NG45 (ขนาดการผ่าตัด × ASA) ไม่ได้นำมาใช้ เพราะ NICE NG45 ไม่ครอบคลุมเด็กอายุ ≤ 16 ปี หญิงตั้งครรภ์ การผ่าตัดหัวใจและทรวงอก และประสาทศัลยศาสตร์ (รายนี้: ${niceOut}) — ใช้โปรโตคอลของหน่วยงาน`, `The NICE NG45 grade × ASA triggers are not applied: NICE NG45 does not cover children ≤ 16 y, pregnancy, cardiothoracic surgery or neurosurgery (here: ${niceOut}) — follow local protocol`, SR.nice);
  note(cardiac, 'ผ่าตัดหัวใจ: คำแนะนำ AHA/ACC 2026 เป็นของการผ่าตัดที่ไม่ใช่หัวใจ จึงไม่ได้นำมาใช้ — ใช้โปรโตคอลของทีมผ่าตัดหัวใจ', 'Cardiac surgery: the AHA/ACC 2026 recommendations are for noncardiac surgery and are not applied — follow the cardiac surgical protocol', SR.aha);
  note(has(/Anemia|anemia|Thalassemia/), 'ซีด/ธาลัสซีเมีย: ซักประวัติส่วนตัวและครอบครัว ในไทยพิจารณา thalassemia / Hb E เมื่อซีดแบบ microcytic — ตรวจ hemoglobin typing เฉพาะเมื่อผลเปลี่ยนการรักษา (NICE NG45: ไม่ตรวจ sickle cell เป็นกิจวัตร)', 'Anemia / thalassemia: ask the personal and family history; in Thailand think of thalassemia / Hb E when the anemia is microcytic — hemoglobin typing only if it changes management (NICE NG45: no routine sickle-cell test)', SR.local);
  out.notes = notes;
  return out;
}

/* ---------- DASI (Duke Activity Status Index) ---------- */
const DASI_ITEMS = [
  [2.75, L('ดูแลตนเองได้ (กิน แต่งตัว อาบน้ำ เข้าห้องน้ำ)', 'Take care of yourself (eat, dress, bathe, toilet)')], [1.75, L('เดินในบ้าน', 'Walk indoors')], [2.75, L('เดินทางราบ 1–2 ช่วงตึก', 'Walk a block or two on level ground')],
  [5.5, L('ขึ้นบันได 1 ชั้น หรือเดินขึ้นเนิน', 'Climb a flight of stairs or walk uphill')], [8, L('วิ่งระยะสั้น', 'Run a short distance')], [2.7, L('งานบ้านเบา (ล้างจาน ปัดฝุ่น)', 'Light housework (dusting, dishes)')],
  [3.5, L('งานบ้านปานกลาง (กวาดบ้าน ถือของ)', 'Moderate housework (vacuuming, carrying groceries)')], [8, L('งานบ้านหนัก (ขัดพื้น ยกของหนัก)', 'Heavy housework (scrubbing floors, moving furniture)')], [4.5, L('ทำสวน', 'Yard work (raking, weeding)')],
  [5.25, L('มีเพศสัมพันธ์', 'Sexual relations')], [6, L('กิจกรรมนันทนาการปานกลาง (กอล์ฟ เต้นรำ)', 'Moderate recreation (golf, dancing)')], [7.5, L('กีฬาหนัก (ว่ายน้ำ เทนนิสเดี่ยว ฟุตบอล)', 'Strenuous sports (swimming, singles tennis, football)')]
];

/* ---------- Sources for the reference page: RCAT documents read for v3, then the international sources used for tests, fasting and ASA ---------- */
const SOURCES_RCAT = [
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับคลินิกประเมินและเตรียมความพร้อมผู้ป่วยก่อนการระงับความรู้สึกที่ให้บริการผ่าตัดแบบวันเดียวกลับและการผ่าตัดแผลเล็ก (2564). Thai J Anesthesiol 2021;47(4):388–394.',
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับการงดน้ำและอาหารก่อนได้รับการผ่าตัดและหัตถการ (2564). Thai J Anesthesiol 2021;47(4):380–387.',
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับการป้องกันและรักษาภาวะคลื่นไส้อาเจียนหลังการผ่าตัด (2564). Thai J Anesthesiol 2021;47(4):374–379.',
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับการระงับความปวดระหว่างผ่าตัดสำหรับการผ่าตัดแบบวันเดียวกลับและการผ่าตัดแผลเล็ก (2564). Thai J Anesthesiol 2021;47(4):395–407.',
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย ร่วมกับสมาคมการศึกษาเรื่องความปวดแห่งประเทศไทย. แนวทางพัฒนาการระงับปวดเฉียบพลันหลังผ่าตัด ฉบับที่ 2 (2562). Thai J Anesthesiol 2020;46(1):47–70.',
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติเพื่อการป้องกันและรักษาภาวะอุณหภูมิกายต่ำ ในระยะก่อน ระหว่างและหลังผ่าตัด (2567). Thai J Anesthesiol 2024;50(4):287–300.',
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. Thailand Malignant Hyperthermia Guidelines 2026 (2569) — ไม่ได้เปิดอ่านฉบับเต็ม อ่านจากบทความปริทัศน์: Sereeyotin J, Bunchungmongkol N. Thai J Anesthesiol 2026;52(5):357–363.',
  'NICE. Routine preoperative tests for elective surgery. NICE guideline NG45, April 2016. https://www.nice.org.uk/guidance/ng45',
  '2026 AHA/ACC/ACS/ASNC/HRS/SCA/SCCT/SCMR/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery. Circulation 2026;154(13):e413–e504. doi:10.1161/CIR.0000000000001472 (reaffirms the 2024 guideline; recommendations unchanged).',
  'American Society of Anesthesiologists. Practice Advisory for Preanesthesia Evaluation. Anesthesiology 2012;116(3):522–538 (read from a secondary summary).',
  'De Hert S, et al. Pre-operative evaluation of adults undergoing elective noncardiac surgery: updated ESA guideline. Eur J Anaesthesiol 2018;35(6):407–465. doi:10.1097/EJA.0000000000000817 (read in the ESAIC-hosted translation).',
  'Lamperti M, et al. Preoperative assessment of adults undergoing elective noncardiac surgery: updated ESAIC guidelines. Eur J Anaesthesiol 2025;42(1):1–35. doi:10.1097/EJA.0000000000002069',
  'กรมควบคุมโรค. แนวทางการตรวจวินิจฉัยการติดเชื้อเอชไอวีและการตรวจติดตามการรักษา ปี 2563.',
  'Joshi GP, et al. 2023 ASA Practice Guidelines for Preoperative Fasting (modular update). Anesthesiology 2023;138(2):132–151. doi:10.1097/ALN.0000000000004381',
  'American Society of Anesthesiologists. Practice Guidelines for Preoperative Fasting. Anesthesiology 2017;126(3):376–393. doi:10.1097/ALN.0000000000001452 (read from a secondary summary).',
  'Smith I, et al. Perioperative fasting in adults and children: ESA guidelines. Eur J Anaesthesiol 2011;28:556–569.',
  'Frykholm P, et al. Pre-operative fasting in children: ESAIC guideline. Eur J Anaesthesiol 2022;39(1):4–25. doi:10.1097/EJA.0000000000001599 (formula 4 h and solids 6 h read from a secondary summary).',
  'Rüggeberg A, et al. Peri-operative fasting in adults: an international, multidisciplinary consensus statement. Anaesthesia 2026;81(6):840–851. doi:10.1111/anae.70130',
  'ภาควิชาวิสัญญีวิทยา โรงพยาบาลศิริราช. การจัดการผู้ป่วยที่ได้รับยากลุ่ม GLP-1 ก่อนการระงับความรู้สึก (AS-00-4-027-00, 3 ก.ค. 2569; ตามประกาศโรงพยาบาลที่ 6/2569 ลงวันที่ 30 มิ.ย. 2569).',
  'Amornyotin S. GLP-1 Receptor Agonists: What Anesthesiologists Need to Know? Thai J Anesthesiol 2026;52(5):297–306 (editorial; reports that RCAT has no position on GLP-1 receptor agonists).',
  'American Society of Anesthesiologists. ASA Physical Status Classification System. Approved 15 October 2014, last amended 13 December 2020 (ASA-approved adult, pediatric and obstetric examples).'
];
