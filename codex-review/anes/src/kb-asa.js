/* ===== Clinical knowledge base: ASA rules, techniques, complications, drugs, procedures, ERAS, PROSPECT ===== */
const flat = groups => groups.flatMap(g => g.o);

/* ---------- ASA Physical Status: problem → minimum class ----------
   Source: ASA Physical Status Classification System, approved 15 Oct 2014, last amended 13 Dec 2020 (ASA-approved examples for adult,
   pediatric and obstetric patients). The statement lets an institution add its own examples: rows that are this app's reading and
   not an ASA-approved example carry local: true and a note saying why.
   Row: [problem (must exist in LISTS.ros), minimum class, group, ASA example text, note for an app rule (optional → local: true)]
   group: a = adult, p = pediatric (< 18 y), o = obstetric, * = any,
          a+ = ASA adult example that the app also applies to children (the pediatric copy is flagged local). */
const ASA_EF_NOTE = ' (ASA gives no numbers; the EF range is this app\'s)';
const ASA_OB_HEART = 'Uncorrected/decompensated heart disease, acquired or congenital';
const ASA_READ = ex => L(`ระบบอ่านว่าเป็นตัวอย่าง "${ex}" ของ ASA`, `read by this app as the ASA example "${ex}"`);
const ASA_ROWS = [
  // ASA II — adult
  ['Hypertension — well controlled', 2, 'a', 'Well-controlled hypertension'], ['Diabetes — well controlled', 2, 'a', 'Well-controlled diabetes mellitus'], ['Mild lung disease', 2, 'a+', 'Mild lung disease'],
  ['Asthma — well controlled', 2, 'a', 'Mild lung disease', L('ASA ไม่มีตัวอย่างโรคหืดในผู้ใหญ่ — ระบบอ่านว่าเป็น "mild lung disease"', 'ASA gives no adult asthma example — read by this app as "mild lung disease"')],
  ['Social alcohol drinker', 2, 'a', 'Social alcohol drinker'], ['Heavy smoker', 2, 'a', 'Current smoker'], ['Obesity (BMI 30–39.9)', 2, 'a', 'Obesity (30 < BMI < 40)'],
  // ASA II — pediatric
  ['Asthma — well controlled', 2, 'p', 'Asthma without exacerbation'], ['Epilepsy — well controlled', 2, 'p', 'Well controlled epilepsy'], ['Diabetes — well controlled', 2, 'p', 'Non-insulin dependent diabetes mellitus'],
  ['OSA/OHS', 2, 'p', 'Mild/moderate OSA'], ['Cancer in remission', 2, 'p', 'Oncologic state in remission'], ['Autism with mild limitations', 2, 'p', 'Autism with mild limitations'],
  ['Abnormal BMI percentile for age', 2, 'p', 'Abnormal BMI percentile for age'], ['Arrhythmia — well controlled', 2, 'p', 'Well controlled dysrhythmias'],
  ['Congenital heart disease — repaired', 2, 'p', 'Asymptomatic congenital cardiac disease', ASA_READ('asymptomatic congenital cardiac disease')],
  // ASA II — obstetric
  ['Pregnancy', 2, 'o', 'Normal pregnancy'], ['Gestational hypertension — well controlled', 2, 'o', 'Well-controlled gestational hypertension'],
  ['Preeclampsia without severe features', 2, 'o', 'Controlled preeclampsia without severe features'], ['Gestational diabetes — diet controlled', 2, 'o', 'Diet-controlled gestational diabetes'],
  // ASA III — adult
  ['Hypertension — poorly controlled', 3, 'a', 'Poorly controlled hypertension'], ['Diabetes — poorly controlled', 3, 'a', 'Poorly controlled diabetes mellitus'], ['COPD', 3, 'a', 'COPD'], ['Morbid obesity (BMI ≥ 40)', 3, 'a', 'Morbid obesity (BMI ≥ 40)'],
  ['Active hepatitis', 3, 'a+', 'Active hepatitis'], ['Alcohol dependence/abuse', 3, 'a+', 'Alcohol dependence or abuse'],
  ['Heart failure — moderately reduced EF (30–40%)', 3, 'a', 'Moderate reduction of ejection fraction' + ASA_EF_NOTE],
  ['ESRD — on regular dialysis', 3, 'a+', 'ESRD undergoing regularly scheduled dialysis'], ['On peritoneal dialysis', 3, '*', 'ESRD undergoing regularly scheduled dialysis', ASA_READ('ESRD undergoing regularly scheduled dialysis')],
  ['MI > 3 mo', 3, 'a+', 'History (> 3 months) of MI'], ['CVA/TIA > 3 mo', 3, 'a+', 'History (> 3 months) of CVA or TIA'], ['Coronary artery disease / stent > 3 mo', 3, 'a+', 'History (> 3 months) of CAD/stents'],
  // ASA III — pediatric
  ['Preterm infant, PCA < 60 weeks', 3, 'p', 'Premature infant PCA < 60 weeks'], ['Congenital heart disease — unrepaired, stable', 3, 'p', 'Uncorrected stable congenital cardiac abnormality'], ['Asthma with exacerbation', 3, 'p', 'Asthma with exacerbation'],
  ['Epilepsy — poorly controlled', 3, 'p', 'Poorly controlled epilepsy'], ['Insulin-dependent diabetes', 3, 'p', 'Insulin-dependent diabetes mellitus'], ['Morbid obesity (BMI ≥ 40)', 3, 'p', 'Morbid obesity'], ['Malnutrition', 3, 'p', 'Malnutrition'],
  ['Severe OSA', 3, 'p', 'Severe OSA'], ['Cancer (oncologic state)', 3, 'p', 'Oncologic state'], ['Chronic kidney disease (not on dialysis)', 3, 'p', 'Renal failure', ASA_READ('renal failure')],
  ['Muscular dystrophy/myopathy', 3, 'p', 'Muscular dystrophy ("myopathy" is this app\'s wording)'], ['Cystic fibrosis', 3, 'p', 'Cystic fibrosis'],
  ['Post organ transplantation', 3, 'p', 'History of organ transplantation'], ['Kidney transplant', 3, 'p', 'History of organ transplantation'],
  ['Brain/spinal cord malformation', 3, 'p', 'Brain/spinal cord malformation'], ['Symptomatic hydrocephalus', 3, 'p', 'Symptomatic hydrocephalus'], ['Autism with severe limitations', 3, 'p', 'Autism with severe limitations'],
  ['Inborn error of metabolism', 3, 'p', 'Metabolic disease'], ['History of difficult airway', 3, 'p', 'Difficult airway'],
  ['Potential difficult airway', 3, 'p', 'Difficult airway', L('ตัวอย่างของ ASA คือ "difficult airway" — คำว่า "potential" เป็นการตีความของระบบ', 'the ASA example is "difficult airway" — "potential" is this app\'s reading')],
  ['Long-term parenteral nutrition', 3, 'p', 'Long-term parenteral nutrition'],
  // ASA III — obstetric
  ['Preeclampsia with severe features', 3, 'o', 'Preeclampsia with severe features'],
  ['Gestational diabetes — insulin / complicated', 3, 'o', 'Gestational diabetes with complications or high insulin requirements (not any insulin use)'], ['Thrombophilia on anticoagulation', 3, 'o', 'Thrombophilic disease requiring anticoagulation'],
  // ASA IV — adult / any
  ['MI < 3 mo', 4, 'a+', 'Recent (< 3 months) MI'], ['CVA/TIA < 3 mo', 4, 'a+', 'Recent (< 3 months) CVA or TIA'], ['Coronary stent < 3 mo', 4, 'a+', 'Recent (< 3 months) CAD/stents'],
  ['Ongoing cardiac ischemia / unstable angina', 4, '*', 'Ongoing cardiac ischemia'], ['Severe valve dysfunction', 4, '*', 'Severe valve dysfunction'],
  ['Heart failure — severely reduced EF (< 30%)', 4, 'a', 'Severe reduction of ejection fraction' + ASA_EF_NOTE],
  ['Decompensated heart failure', 4, 'a', 'Not an ASA adult example — app rule', L('ไม่มีในตัวอย่างผู้ใหญ่ของ ASA — เกณฑ์ของระบบ', 'not among the ASA adult examples — this app\'s rule')],
  ['Shock', 4, '*', 'Shock'], ['Sepsis', 4, '*', 'Sepsis'], ['Disseminated intravascular coagulation', 4, '*', 'DIC'],
  ['Septic shock', 4, '*', 'Sepsis; shock', L('"sepsis" และ "shock" เป็นตัวอย่างของ ASA แยกกัน — รายการรวมนี้เป็นของระบบ', '"sepsis" and "shock" are separate ASA examples — the combined item is this app\'s')],
  ['ARDS', 4, '*', 'ARD', L('ข้อความของ ASA พิมพ์ว่า "ARD" — ระบบอ่านว่า ARDS', 'the ASA text prints "ARD" — read by this app as ARDS')],
  ['ESRD — not on regular dialysis', 4, 'a+', 'ESRD not undergoing regularly scheduled dialysis'],
  ['On irregular/continuous hemodialysis', 4, '*', 'ESRD not undergoing regularly scheduled dialysis', ASA_READ('ESRD not undergoing regularly scheduled dialysis')],
  // ASA IV — pediatric
  ['Congenital heart disease — symptomatic', 4, 'p', 'Symptomatic congenital cardiac abnormality'], ['Heart failure — EF > 40% (stable)', 4, 'p', 'Congestive heart failure'],
  ['Heart failure — moderately reduced EF (30–40%)', 4, 'p', 'Congestive heart failure'], ['Heart failure — severely reduced EF (< 30%)', 4, 'p', 'Congestive heart failure'],
  ['Active sequelae of prematurity', 4, 'p', 'Active sequelae of prematurity'], ['Acute hypoxic-ischemic encephalopathy', 4, 'p', 'Acute hypoxic-ischemic encephalopathy'], ['On mechanical ventilator', 4, 'p', 'Ventilator dependence'],
  ['Severe endocrinopathy (child)', 4, 'p', 'Endocrinopathy ("severe" is this app\'s wording)'], ['Severe trauma (child)', 4, 'p', 'Severe trauma'], ['Severe respiratory distress', 4, 'p', 'Severe respiratory distress'], ['Advanced cancer', 4, 'p', 'Advanced oncologic state'],
  // ASA IV — obstetric
  ['HELLP / severe preeclampsia with adverse event', 4, 'o', 'Preeclampsia with severe features complicated by HELLP or other adverse event'],
  ['Eclampsia', 4, 'o', 'Preeclampsia with severe features complicated by HELLP or other adverse event', ASA_READ('preeclampsia with severe features complicated by HELLP or other adverse event')],
  ['Peripartum cardiomyopathy (EF < 40%)', 4, 'o', 'Peripartum cardiomyopathy with EF < 40'],
  ['Peripartum hemorrhage with hemodynamic instability', 4, 'o', 'Not in the ASA table — app rule', L('ไม่มีในตารางตัวอย่างของ ASA — เกณฑ์ของระบบ', 'not in the ASA table of examples — this app\'s rule')],
  ['Decompensated heart failure', 4, 'o', ASA_OB_HEART], ['Congenital heart disease — unrepaired, stable', 4, 'o', ASA_OB_HEART], ['Congenital heart disease — symptomatic', 4, 'o', ASA_OB_HEART],
  // ASA V
  ['Ruptured aortic aneurysm', 5, 'a+', 'Ruptured abdominal/thoracic aneurysm'], ['Massive trauma', 5, '*', 'Massive trauma'], ['Intracranial bleed with mass effect', 5, '*', 'Intracranial bleed with mass effect'],
  ['Ischemic bowel with cardiac disease / MODS', 5, '*', 'Ischemic bowel in the face of significant cardiac pathology or multiple organ/system dysfunction'],
  ['Decompensated heart failure', 5, 'p', 'Decompensated congestive heart failure'], ['On ECMO', 5, 'p', 'Patient requiring ECMO'], ['Acute respiratory failure', 5, 'p', 'Respiratory failure or arrest'],
  ['Malignant hypertension', 5, 'p', 'Malignant hypertension'], ['Hepatic encephalopathy', 5, 'p', 'Hepatic encephalopathy'], ['Uterine rupture', 5, 'o', 'Uterine rupture'],
  // ASA VI
  ['Brain death — organ donor', 6, '*', 'Declared brain-dead organ donor']
];
const ASA_RULES = ASA_ROWS.flatMap(([p, min, g, ex, note]) => g === 'a+'
  ? [{ p, min, g: 'a', ex, local: false }, { p, min, g: 'p', ex, local: true, note: L(`ตัวอย่างของผู้ใหญ่ ("${ex}") — ระบบนำมาใช้กับเด็ก`, `ASA adult example ("${ex}") applied to a child by this app`) }]
  : [note ? { p, min, g, ex, local: true, note } : { p, min, g, ex, local: false }]);
/* CIED: the class depends on the device (r.ciedType) and age, so asaFloor works it out; these rows (calc: true) only document it. */
ASA_RULES.push({ p: 'Presence of CIED', min: 3, g: 'a', ex: 'Implanted pacemaker (ICD / CRT-D: app rule; loop recorder: no floor)', local: false, calc: true },
  { p: 'Presence of CIED', min: 4, g: 'p', ex: 'Automatic implantable cardioverter-defibrillator (pacemaker in a child: 3, app rule)', local: false, calc: true });

/* Options for two history questions the floor understands (used by the pre-op "past history" section when present). */
const ASA_SMOKE_OPTS = [{ v: 'never', th: 'ไม่เคยสูบ', en: 'Never smoked' }, { v: 'current', th: 'ยังสูบอยู่', en: 'Current smoker' }, { v: 'ex', th: 'เลิกแล้ว', en: 'Ex-smoker' }];
const ASA_ALCOHOL_OPTS = [{ v: 'none', th: 'ไม่ดื่ม / ดื่มเล็กน้อย', en: 'None / minimal' }, { v: 'social', th: 'ดื่มเข้าสังคม (social drinker)', en: 'Social drinker' }, { v: 'dep', th: 'ติดสุรา / ดื่มหนัก', en: 'Dependence or abuse' }];

/* Smoking status: explicit r.smokeStatus wins; otherwise the yes/no answer + the free-text "stopped for" box.
   That box holds a duration when the patient has stopped ("6 สัปดาห์", "quit 2 y") — only words meaning "still smoking" keep the patient current. */
const ASA_STILL = /ยัง\s*(คง)?\s*(สูบ|ใช้|ดูด)|ไม่(ได้|เคย|คิด|ยอม)?\s*(เลิก|หยุด)|(เลิก|หยุด)\s*ไม่|still|current|ongoing|active\s+smok|not\s+(yet\s+)?(quit|stop)|never\s+(quit|stop)|can.?t\s+(quit|stop)|^(no|none|nil|n\/a|0|-|—|–)$/i;
const ASA_QUIT = /no\s+longer|not\s+current|ไม่ได้สูบแล้ว|ไม่สูบแล้ว/i;
function ASA_smoker(r) {
  if (r.smokeStatus) return r.smokeStatus;
  if (r.smoking !== 'yes') return r.smoking === 'no' ? 'never' : '';
  const s = String(r.smokingStop || '').trim();
  return s && (ASA_QUIT.test(s) || !ASA_STILL.test(s)) ? 'ex' : 'current';
}
/* Obstetric context without relying on the "Pregnancy" chip: any = obstetric rules apply (incl. post-partum problems); ante = still pregnant. */
function ASA_ob(r, probs) {
  const list = [...(probs || Object.keys(LISTS.ros).flatMap(k => r['ros_' + k] || []))], has = re => list.some(x => re.test(x));
  const ticked = list.includes('Pregnancy');
  const ante = list.includes('Multiple pregnancy') || has(/Gestational|Preeclampsia|HELLP|Eclampsia|Placenta|Uterine rupture/) || (procOf(r) || {}).k === 'cesarean' || !!num(r.pregW);
  return { ticked, ante, any: ticked || ante || has(/Peripartum/) };
}

/* Compute the minimum ASA class from a pre-op record → { min, why: [{ p, min, ex, local }], warn: [string], asaMin }
   asaMin = the floor from ASA-approved examples alone (app rules left out) — for callers that want to hold only the ASA examples firm. */
function asaFloor(r, p) {
  if (!r) return { min: 1, why: [], warn: [], asaMin: 1 };
  const age = p && p.dob ? ageYMD(p.dob).y : 30;
  const grp = age < 18 ? 'p' : 'a';
  const probs = new Set(Object.keys(LISTS.ros).flatMap(k => r['ros_' + k] || []));
  const ob = ASA_ob(r, probs);
  let why = [];
  const warn = [];
  const add = (pr, min, ex, local) => why.push({ p: pr, min, ex, local: !!local });
  ASA_RULES.forEach(x => { if (!x.calc && probs.has(x.p) && (x.g === '*' || x.g === grp || (x.g === 'o' && ob.any))) add(x.p, x.min, x.local && x.note ? tx(x.note) : x.ex, x.local); });
  // Still pregnant according to the record, but the "Pregnancy" chip is not ticked
  if (ob.ante && !ob.ticked) add(T('ตั้งครรภ์ (จากข้อมูลสูติกรรมที่บันทึก)', 'Pregnancy (from the obstetric data recorded)'), 2, 'Normal pregnancy');
  // CIED: adult pacemaker = ASA III example; pediatric ICD = ASA IV example; the rest is the app's reading; loop recorder sets no floor
  if (probs.has('Presence of CIED')) {
    const t = r.ciedType || '', icd = /ICD|CRT-D/.test(t), pm = /pacemaker|CRT-P/i.test(t);
    if (/loop recorder/i.test(t)) { /* monitor only */ }
    else if (grp === 'p' && icd) add('Presence of CIED', 4, 'Automatic implantable cardioverter-defibrillator');
    else if (grp === 'a' && pm) add('Presence of CIED', 3, 'Implanted pacemaker');
    else add('Presence of CIED', 3, !t ? T('ยังไม่ระบุชนิดอุปกรณ์ — ใช้ระดับของ pacemaker ไปก่อน', 'device type not recorded yet — pacemaker level used meanwhile')
      : grp === 'a' ? T('ICD / CRT-D ไม่มีในตัวอย่างผู้ใหญ่ของ ASA (ตัวอย่างคือ "implanted pacemaker")', 'ICD / CRT-D is not among the ASA adult examples (the example is "implanted pacemaker")')
        : T('"Implanted pacemaker" เป็นตัวอย่างของผู้ใหญ่ — ระบบนำมาใช้กับเด็ก', '"implanted pacemaker" is an adult example — applied to a child by this app'), true);
  }
  if (grp === 'a') {
    // Measured BMI always counts (ASA adult examples: 30 < BMI < 40 → II, BMI ≥ 40 → III); children need growth charts, so no calculation
    const b = bmiOf(r), chip = probs.has('Morbid obesity (BMI ≥ 40)') ? 'Morbid obesity (BMI ≥ 40)' : probs.has('Obesity (BMI 30–39.9)') ? 'Obesity (BMI 30–39.9)' : '';
    if (b) {
      const cls = b >= 40 ? 3 : b > 30 ? 2 : 1, tick = !chip ? 0 : chip.startsWith('Morbid') ? 3 : 2;
      const differs = chip ? ` — ${T('ไม่ตรงกับรายการที่เลือก', 'differs from the ticked item')} "${chip}"` : '';
      if (cls > 1 && cls !== tick) add(`BMI ${b.toFixed(1)}${differs}`, cls, cls === 3 ? 'Morbid obesity (BMI ≥ 40)' : 'Obesity (30 < BMI < 40)');
      if (chip && cls !== tick) warn.push(T(`BMI ที่วัดได้ ${b.toFixed(1)} ไม่ตรงกับรายการ "${chip}" ที่เลือกไว้ — ตรวจสอบน้ำหนัก ส่วนสูง หรือรายการปัญหา`, `Measured BMI ${b.toFixed(1)} does not match the ticked item "${chip}" — check weight, height or the problem list`));
    }
    // Smoking: only a current smoker is an ASA II example; ex-smokers have no ASA example, so no automatic floor
    if (ASA_smoker(r) === 'current' && !probs.has('Heavy smoker')) add(T('สูบบุหรี่อยู่', 'Current smoker'), 2, 'Current smoker');
    // Alcohol: ASA I allows "no or minimal alcohol use" — a bare "yes" sets no floor; the level (or the ROS items) does
    const dep = probs.has('Alcohol dependence/abuse'), soc = probs.has('Social alcohol drinker');
    if (r.alcoholLevel === 'dep' && !dep) add(T('แอลกอฮอล์: ติดสุรา / ดื่มหนัก', 'Alcohol: dependence or abuse'), 3, 'Alcohol dependence or abuse');
    if (r.alcoholLevel === 'social' && !dep && !soc) add(T('แอลกอฮอล์: ดื่มเข้าสังคม', 'Alcohol: social drinker'), 2, 'Social alcohol drinker');
    if (r.alcohol === 'yes' && !r.alcoholLevel && !dep && !soc) warn.push(T('ดื่มแอลกอฮอล์: ยังไม่ระบุระดับ — ดื่มเล็กน้อยไม่เปลี่ยน ASA; ดื่มเข้าสังคม = ASA ≥ 2; ติดสุรา/ดื่มหนัก = ASA ≥ 3 (เลือกในรายการปัญหา)', 'Alcohol use: level not recorded — minimal use does not change the class; social drinker = ASA ≥ 2; dependence or abuse = ASA ≥ 3 (tick it in the problem list)'));
  }
  // Pediatric III: full-term infant younger than 6 weeks
  const days = p && p.dob ? (NOW - new Date(p.dob + 'T00:00:00')) / 864e5 : null;
  if (days != null && days >= 0 && days < 42) add(T('ทารกอายุ < 6 สัปดาห์', 'Infant < 6 weeks old'), 3, 'Full term infants < 6 weeks of age');
  // One entry per problem: keep the highest class; on a tie prefer the ASA example over the app rule
  const best = {};
  why.forEach(w => { const o = best[w.p]; if (!o || w.min > o.min || (w.min === o.min && o.local && !w.local)) best[w.p] = w; });
  why = Object.values(best).sort((a, b2) => b2.min - a.min);
  return { min: why.length ? why[0].min : 1, why, warn, asaMin: Math.max(1, ...why.filter(w => !w.local).map(w => w.min)) };
}
