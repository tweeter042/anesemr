/* ===== v4 — Screening questionnaire, "internist first" rules and anesthesia triage =====
   One questionnaire, two wordings: `l` = plain language for the patient, `c` = wording for the clinician who fills it in for the patient.
   Sources are tagged on every rule (see SOURCES_SCREEN and research/G-screening-triage.md). A tag of 'local' means: no source gives this
   cut-off — it is this app's example and the hospital should set its own. */
const SRC = {
  rcat: 'RCAT 2021', aha: 'AHA/ACC 2026', ada: 'ADA 2026', asa: 'ASA PS 2020', qld: 'Queensland 2021', cpoc: 'CPOC 2021', esaic: 'ESAIC 2025',
  hrs: 'HRS/ASA 2011', si: 'Siriraj SiPAC', mh: 'Thailand MH 2026', user: L('กำหนดโดยผู้ใช้ระบบ', 'Set by the service'), local: L('เกณฑ์ตัวอย่างของระบบ', 'App example (local)')
};
const PQ_YN = [{ v: 'yes', th: 'ใช่', en: 'Yes' }, { v: 'no', th: 'ไม่ใช่', en: 'No' }];
const PQ_YNU = [...PQ_YN, { v: 'unk', th: 'ไม่แน่ใจ', en: 'Not sure' }];
const PQ_WHEN = [{ v: 'lt3', th: 'ภายใน 3 เดือนที่ผ่านมา', en: 'Within the last 3 months' }, { v: 'm3_12', th: '3–12 เดือนที่แล้ว', en: '3–12 months ago' }, { v: 'gt12', th: 'มากกว่า 1 ปี', en: 'More than a year ago' }];
const pqHas = (a, k, v) => Array.isArray(a[k]) && a[k].includes(v);
const pqAnyDz = a => Array.isArray(a.dz) && a.dz.some(x => x !== 'None');

const PQ = [
  { id: 'gen', t: L('ข้อมูลทั่วไป', 'About you'), q: [
    { k: 'who', t: 'pick', opt: true, o: [{ v: 'self', th: 'ผู้ป่วยตอบเอง', en: 'I am the patient' }, { v: 'proxy', th: 'ผู้ปกครองหรือญาติตอบแทนผู้ป่วย', en: 'I am answering for the patient (parent, guardian or relative)' }],
      l: L('ใครเป็นผู้ตอบแบบสอบถามนี้', 'Who is answering this questionnaire?'), c: L('ผู้ให้ข้อมูล', 'Informant') },
    { k: 'bw', t: 'num', unit: 'kg', opt: true, l: L('น้ำหนักตัว (กิโลกรัม)', 'Your weight (kg)'), c: L('น้ำหนัก', 'Weight') },
    { k: 'ht', t: 'num', unit: 'cm', opt: true, l: L('ส่วนสูง (เซนติเมตร)', 'Your height (cm)'), c: L('ส่วนสูง', 'Height') }
  ] },
  { id: 'dz', t: L('โรคประจำตัว', 'Health conditions'), q: [
    { k: 'dz', t: 'multi', l: L('ท่านมีโรคประจำตัว หรือแพทย์เคยบอกว่าเป็นโรคต่อไปนี้หรือไม่ (เลือกได้หลายข้อ)', 'Do you have, or has a doctor told you that you have, any of these? (choose all that apply)'), c: L('โรคประจำตัว', 'Chronic conditions'), o: [
      { v: 'ht', th: 'ความดันโลหิตสูง', en: 'High blood pressure' }, { v: 'dm', th: 'เบาหวาน', en: 'Diabetes' },
      { v: 'heart', th: 'โรคหัวใจ', en: 'Heart disease' }, { v: 'stroke', th: 'โรคหลอดเลือดสมอง อัมพฤกษ์ อัมพาต', en: 'Stroke or mini-stroke (TIA)' },
      { v: 'asthma', th: 'หอบหืด', en: 'Asthma' }, { v: 'copd', th: 'ถุงลมโป่งพอง หรือโรคปอดเรื้อรัง', en: 'COPD / emphysema or chronic lung disease' },
      { v: 'kidney', th: 'โรคไต', en: 'Kidney disease' }, { v: 'liver', th: 'โรคตับ ตับแข็ง ไวรัสตับอักเสบ', en: 'Liver disease, cirrhosis or hepatitis' },
      { v: 'thyroid', th: 'ไทรอยด์', en: 'Thyroid disease' }, { v: 'blood', th: 'โลหิตจาง หรือโรคเลือด', en: 'Anemia or a blood disorder' },
      { v: 'seizure', th: 'ลมชัก', en: 'Epilepsy / seizures' }, { v: 'muscle', th: 'โรคกล้ามเนื้ออ่อนแรง', en: 'Muscle weakness disease (e.g. myasthenia)' },
      { v: 'cancer', th: 'มะเร็ง (กำลังรักษา)', en: 'Cancer (under treatment)' }, { v: 'psych', th: 'ซึมเศร้า วิตกกังวล หรือโรคทางจิตเวช', en: 'Depression, anxiety or other mental health condition' },
      { v: 'other', th: 'โรคอื่น ๆ', en: 'Another condition' }, { v: 'None', th: 'ไม่มีโรคประจำตัว', en: 'None of these' }] },
    { k: 'dzOther', t: 'text', w: a => pqHas(a, 'dz', 'other'), l: L('โรคอื่น ๆ คือ', 'Which other condition?'), c: L('โรคอื่น ๆ (ระบุ)', 'Other condition (specify)') },
    { k: 'htCtl', t: 'pick', w: a => pqHas(a, 'dz', 'ht'), o: [{ v: 'yes', th: 'คุมได้ดี', en: 'Well controlled' }, { v: 'no', th: 'ยังสูง / คุมไม่ได้', en: 'Still high / not controlled' }, { v: 'unk', th: 'ไม่แน่ใจ', en: 'Not sure' }],
      l: L('ความดันโลหิตของท่านคุมได้ดีหรือไม่', 'Is your blood pressure well controlled?'), c: L('ความดันโลหิต — การควบคุม', 'Blood pressure control') },
    { k: 'dmTx', t: 'pick', w: a => pqHas(a, 'dz', 'dm'), o: [{ v: 'diet', th: 'ควบคุมอาหาร', en: 'Diet only' }, { v: 'pills', th: 'ยากิน', en: 'Tablets' }, { v: 'insulin', th: 'ยาฉีด{insulin}', en: 'Insulin injections' }],
      l: L('ท่านรักษาเบาหวานด้วยวิธีใด', 'How is your diabetes treated?'), c: L('เบาหวาน — การรักษา', 'Diabetes treatment') },
    { k: 'dmCtl', t: 'pick', w: a => pqHas(a, 'dz', 'dm'), o: [{ v: 'yes', th: 'คุมได้ดี', en: 'Well controlled' }, { v: 'no', th: 'น้ำตาลยังสูง / คุมไม่ได้', en: 'Sugar still high / not controlled' }, { v: 'unk', th: 'ไม่แน่ใจ', en: 'Not sure' }],
      l: L('ระดับน้ำตาลของท่านคุมได้ดีหรือไม่', 'Is your blood sugar well controlled?'), c: L('เบาหวาน — การควบคุม', 'Diabetes control') },
    { k: 'hrt', t: 'multi', w: a => pqHas(a, 'dz', 'heart'), l: L('โรคหัวใจของท่านเป็นแบบใด (เลือกได้หลายข้อ)', 'What kind of heart problem? (choose all that apply)'), c: L('ชนิดของโรคหัวใจ', 'Type of heart disease'), o: [
      { v: 'mi', th: 'กล้ามเนื้อหัวใจขาดเลือด / หัวใจวาย', en: 'Heart attack' }, { v: 'stent', th: 'ทำบอลลูน หรือใส่ขดลวดหลอดเลือดหัวใจ', en: 'Balloon or stent in a heart artery' },
      { v: 'cabg', th: 'เคยผ่าตัดหัวใจ / บายพาส', en: 'Heart surgery / bypass' }, { v: 'hf', th: 'หัวใจล้มเหลว / น้ำท่วมปอด', en: 'Heart failure / fluid in the lungs' },
      { v: 'valve', th: 'ลิ้นหัวใจผิดปกติ', en: 'Heart valve problem' }, { v: 'af', th: 'หัวใจเต้นผิดจังหวะ', en: 'Irregular heartbeat' },
      { v: 'pm', th: 'ใส่เครื่องกระตุ้นหัวใจ หรือเครื่องกระตุกหัวใจ', en: 'Pacemaker or implanted defibrillator' }, { v: 'unk', th: 'ไม่ทราบชนิด', en: 'I do not know' }] },
    { k: 'hrtWhen', t: 'pick', w: a => pqHas(a, 'dz', 'heart') && ['mi', 'stent', 'cabg', 'hf'].some(x => pqHas(a, 'hrt', x)), o: PQ_WHEN,
      l: L('อาการกำเริบ หรือการรักษาโรคหัวใจครั้งล่าสุดเกิดขึ้นเมื่อใด', 'When was the most recent heart event or heart procedure?'), c: L('เหตุการณ์/หัตถการหัวใจครั้งล่าสุด', 'Most recent cardiac event / procedure') },
    { k: 'strokeWhen', t: 'pick', w: a => pqHas(a, 'dz', 'stroke'), o: PQ_WHEN, l: L('อาการหลอดเลือดสมองครั้งล่าสุดเกิดขึ้นเมื่อใด', 'When was the most recent stroke or mini-stroke?'), c: L('Stroke/TIA ครั้งล่าสุด', 'Most recent stroke / TIA') },
    { k: 'lungEx', t: 'yn', w: a => pqHas(a, 'dz', 'asthma') || pqHas(a, 'dz', 'copd'),
      l: L('ใน 3 เดือนที่ผ่านมา ท่านเคยหอบจนต้องไปพ่นยาที่โรงพยาบาล นอนโรงพยาบาล หรือกินยาสเตียรอยด์เพราะหอบหรือไม่', 'In the last 3 months, have you had an attack that needed hospital treatment, a hospital stay, or steroid tablets?'),
      c: L('หอบกำเริบใน 3 เดือน (พ่นยาที่ รพ. / นอน รพ. / ได้ steroid)', 'Exacerbation within 3 months (ER nebuliser / admission / steroids)') },
    { k: 'homeO2', t: 'yn', w: a => pqHas(a, 'dz', 'copd'), l: L('ท่านใช้ออกซิเจนที่บ้านหรือไม่', 'Do you use oxygen at home?'), c: L('ใช้ออกซิเจนที่บ้าน', 'Home oxygen') },
    { k: 'dialysis', t: 'yn', w: a => pqHas(a, 'dz', 'kidney'), l: L('ท่านฟอกไต (ล้างไต) อยู่หรือไม่', 'Are you on dialysis?'), c: L('ฟอกไต', 'On dialysis') },
    { k: 'thyCtl', t: 'pick', w: a => pqHas(a, 'dz', 'thyroid'), o: [{ v: 'yes', th: 'คุมได้ดี', en: 'Well controlled' }, { v: 'no', th: 'ยังคุมไม่ได้ / เพิ่งปรับยา', en: 'Not controlled / medicine recently changed' }, { v: 'unk', th: 'ไม่แน่ใจ', en: 'Not sure' }],
      l: L('โรคไทรอยด์ของท่านคุมได้ดีหรือไม่', 'Is your thyroid disease well controlled?'), c: L('ไทรอยด์ — การควบคุม', 'Thyroid control') },
    { k: 'szWhen', t: 'pick', w: a => pqHas(a, 'dz', 'seizure'), o: [{ v: 'lt3', th: 'ภายใน 3 เดือนที่ผ่านมา', en: 'Within the last 3 months' }, { v: 'gt3', th: 'นานกว่า 3 เดือน', en: 'More than 3 months ago' }],
      l: L('ท่านชักครั้งล่าสุดเมื่อใด', 'When was your last seizure?'), c: L('ชักครั้งล่าสุด', 'Last seizure') },
    { k: 'admit6', t: 'yn', w: pqAnyDz, l: L('ใน 6 เดือนที่ผ่านมา ท่านเคยนอนโรงพยาบาลเพราะโรคประจำตัวหรือไม่', 'In the last 6 months, have you stayed in hospital because of any of these conditions?'), c: L('นอน รพ. จากโรคประจำตัวใน 6 เดือน', 'Admitted for a chronic condition within 6 months') }
  ] },
  { id: 'cv', t: L('หัวใจและการออกแรง', 'Heart and exertion'), q: [
    { k: 'cp', t: 'yn', l: L('ใน 1 เดือนที่ผ่านมา ท่านมีอาการเจ็บหรือแน่นหน้าอก ขณะออกแรงหรือขณะพักหรือไม่', 'In the last month, have you had chest pain or tightness, on exertion or at rest?'), c: L('เจ็บ/แน่นหน้าอกใน 1 เดือน', 'Chest pain or tightness in the past month') },
    { k: 'sob', t: 'yn', l: L('ท่านเหนื่อยง่ายกว่าเดิม นอนราบไม่ได้ ตื่นมาหอบกลางคืน หรือขาบวมหรือไม่', 'Are you more breathless than before, unable to lie flat, waking breathless at night, or having swollen legs?'), c: L('เหนื่อยมากขึ้น / นอนราบไม่ได้ / PND / ขาบวม', 'New or worse dyspnea, orthopnea, PND or leg edema') },
    { k: 'syn', t: 'yn', l: L('ท่านเคยหน้ามืด เป็นลมหมดสติ หรือใจสั่นผิดปกติ โดยยังไม่ทราบสาเหตุหรือไม่', 'Have you fainted, blacked out, or had unexplained palpitations?'), c: L('เป็นลม / ใจสั่นที่ยังไม่ได้วินิจฉัย', 'Syncope or undiagnosed palpitations') },
    { k: 'adl', t: 'yn', l: L('ท่านทำกิจวัตรประจำวันเองได้หรือไม่ เช่น อาบน้ำ แต่งตัว เดินในบ้าน', 'Can you look after yourself — washing, dressing, walking indoors?'), c: L('ทำกิจวัตรประจำวันเองได้', 'Independent in daily activities') },
    { k: 'stairs', t: 'pick', o: [{ v: 'yes', th: 'ได้', en: 'Yes' }, { v: 'no', th: 'ไม่ได้', en: 'No' }, { v: 'unk', th: 'ไม่แน่ใจ / ไม่เคยลอง', en: 'Not sure / never tried' }],
      l: L('ท่านเดินขึ้นบันได 2 ชั้นต่อเนื่องได้โดยไม่ต้องหยุดพักหรือไม่', 'Can you climb two flights of stairs without stopping?'), c: L('ขึ้นบันได 2 ชั้นได้โดยไม่หยุดพัก', 'Climbs two flights of stairs without stopping') },
    { k: 'dasi', t: 'dasi', opt: true, w: a => a.stairs === 'no' || a.stairs === 'unk' || ['heart', 'stroke', 'asthma', 'copd'].some(x => pqHas(a, 'dz', x)),
      l: L('ท่านทำกิจกรรมต่อไปนี้ได้หรือไม่ (ตอบทุกข้อ)', 'Can you do the following activities? (answer each one)'), c: L('Duke Activity Status Index (DASI)', 'Duke Activity Status Index (DASI)') }
  ] },
  { id: 'air', t: L('การหายใจและการนอน', 'Breathing and sleep'), q: [
    { k: 'uri', t: 'yn', l: L('ใน 4 สัปดาห์ที่ผ่านมา ท่านเป็นหวัด ไอ เจ็บคอ หรือมีไข้หรือไม่', 'In the last 4 weeks, have you had a cold, cough, sore throat or fever?'), c: L('ติดเชื้อทางเดินหายใจใน 4 สัปดาห์', 'Respiratory infection within 4 weeks') },
    { k: 'smoke', t: 'pick', o: [{ v: 'never', th: 'ไม่เคยสูบ', en: 'Never' }, { v: 'ex', th: 'เลิกแล้ว', en: 'Stopped' }, { v: 'current', th: 'ยังสูบอยู่', en: 'Still smoking' }], l: L('ท่านสูบบุหรี่หรือบุหรี่ไฟฟ้าหรือไม่', 'Do you smoke or vape?'), c: L('สูบบุหรี่', 'Smoking') },
    { k: 'snore', t: 'yn', l: L('ท่านนอนกรนเสียงดังหรือไม่ (ดังกว่าเสียงพูด หรือได้ยินผ่านประตูที่ปิด)', 'Do you snore loudly (louder than talking, or heard through a closed door)?'), c: L('กรนเสียงดัง (S)', 'Loud snoring (S)') },
    { k: 'tired', t: 'yn', l: L('ท่านง่วงหรืออ่อนเพลียตอนกลางวันบ่อย ๆ หรือไม่', 'Do you often feel tired or sleepy in the daytime?'), c: L('ง่วง/อ่อนเพลียกลางวัน (T)', 'Daytime tiredness (T)') },
    { k: 'apnea', t: 'yn', l: L('เคยมีคนเห็นท่านหยุดหายใจขณะหลับหรือไม่', 'Has anyone seen you stop breathing during sleep?'), c: L('มีคนเห็นหยุดหายใจขณะหลับ (O)', 'Observed apnea (O)') },
    { k: 'cpap', t: 'yn', w: a => a.snore === 'yes' || a.apnea === 'yes', l: L('ท่านใช้เครื่องช่วยหายใจขณะหลับ (CPAP) หรือไม่', 'Do you use a CPAP machine for sleep?'), c: L('ใช้ CPAP', 'Uses CPAP') }
  ] },
  { id: 'med', t: L('ยาและการแพ้', 'Medicines and allergies'), q: [
    { k: 'medGrp', t: 'multi', l: L('ท่านใช้ยากลุ่มต่อไปนี้เป็นประจำหรือไม่ (เลือกได้หลายข้อ)', 'Do you regularly take any of these? (choose all that apply)'), c: L('ยาที่ต้องจัดการก่อนผ่าตัด', 'Medicines that need a plan before surgery'), o: [
      { v: 'anticoag', th: 'ยาละลายลิ่มเลือด (ยาต้านการแข็งตัวของเลือด) เช่น {warfarin}', en: 'Blood thinner (anticoagulant), e.g. {warfarin}' },
      { v: 'antiplt', th: 'ยาต้านเกล็ดเลือด เช่น {aspirin}, {clopidogrel}', en: 'Antiplatelet medicine, e.g. {aspirin}, {clopidogrel}' },
      { v: 'glp1', th: 'ยาฉีดเบาหวานหรือลดน้ำหนัก (กลุ่ม GLP-1) เช่น {semaglutide}', en: 'Diabetes or weight-loss injection (GLP-1 type), e.g. {semaglutide}' },
      { v: 'sglt2', th: 'ยาเม็ดเบาหวานกลุ่ม SGLT2 เช่น {dapagliflozin}, {empagliflozin}', en: 'Diabetes tablet of the SGLT2 type, e.g. {dapagliflozin}, {empagliflozin}' },
      { v: 'steroid', th: 'ยาสเตียรอยด์ เช่น {prednisolone}', en: 'Steroid tablets, e.g. {prednisolone}' },
      { v: 'opioid', th: 'ยาแก้ปวดชนิดแรงที่ใช้เป็นประจำ เช่น {morphine}, {tramadol}', en: 'Strong painkiller taken regularly, e.g. {morphine}, {tramadol}' },
      { v: 'sedative', th: 'ยานอนหลับ หรือยาคลายกังวลเป็นประจำ', en: 'Regular sleeping or anxiety tablets' },
      { v: 'herb', th: 'สมุนไพร หรืออาหารเสริม', en: 'Herbal medicine or supplements' },
      { v: 'unk', th: 'ใช้ยาประจำ แต่จำชื่อไม่ได้', en: 'I take regular medicines but cannot name them' }, { v: 'None', th: 'ไม่ใช้ยากลุ่มนี้', en: 'None of these' }] },
    { k: 'herbTxt', t: 'text', opt: true, w: a => pqHas(a, 'medGrp', 'herb'), l: L('สมุนไพรหรืออาหารเสริมที่ใช้', 'Which herbs or supplements?'), c: L('สมุนไพร/อาหารเสริม', 'Herbs / supplements') },
    { k: 'medsTxt', t: 'text', opt: true, l: L('ยาประจำอื่น ๆ (ถ้าทราบชื่อ) — กรุณานำยาทั้งหมดมาด้วยในวันนัด', 'Other regular medicines, if you know the names — please bring all your medicines to the clinic'), c: L('ยาประจำอื่น ๆ', 'Other regular medicines') },
    { k: 'allergy', t: 'yn', l: L('ท่านเคยแพ้ยา อาหาร หรือสารใดหรือไม่', 'Have you ever had an allergy to a medicine, food or other substance?'), c: L('ประวัติแพ้', 'Allergy') },
    { k: 'allergyTxt', t: 'text', w: a => a.allergy === 'yes', l: L('แพ้อะไร และมีอาการอย่างไร', 'What are you allergic to, and what happened?'), c: L('สิ่งที่แพ้และอาการ', 'Allergen and reaction') }
  ] },
  { id: 'anes', t: L('ประวัติการผ่าตัดและการระงับความรู้สึก', 'Operations and anesthesia'), q: [
    { k: 'prevAnes', t: 'yn', l: L('ท่านเคยดมยาสลบ หรือฉีดยาชาเข้าไขสันหลัง (บล็อกหลัง) มาก่อนหรือไม่', 'Have you had a general anesthetic or a spinal injection before?'), c: L('เคยได้รับการระงับความรู้สึก', 'Previous anesthesia') },
    { k: 'anesProb', t: 'multi', w: a => a.prevAnes === 'yes', l: L('ครั้งก่อนมีปัญหาต่อไปนี้หรือไม่ (เลือกได้หลายข้อ)', 'Did you have any of these problems? (choose all that apply)'), c: L('ปัญหาจากการระงับความรู้สึกครั้งก่อน', 'Problems with previous anesthesia'), o: [
      { v: 'ponv', th: 'คลื่นไส้อาเจียนมาก', en: 'Severe nausea or vomiting' }, { v: 'diffAirway', th: 'แพทย์แจ้งว่าใส่ท่อช่วยหายใจยาก', en: 'I was told the breathing tube was difficult to place' },
      { v: 'slowWake', th: 'ตื่นช้า หรือต้องเข้า ICU โดยไม่ได้วางแผน', en: 'Slow to wake, or an unplanned stay in intensive care' }, { v: 'mh', th: 'ไข้สูงรุนแรงหลังดมยาสลบ', en: 'Dangerously high fever after the anesthetic' },
      { v: 'allergyAnes', th: 'แพ้ยาชาหรือยาสลบ', en: 'Allergy to an anesthetic drug' }, { v: 'other', th: 'ปัญหาอื่น', en: 'Another problem' }, { v: 'None', th: 'ไม่มีปัญหา', en: 'No problems' }] },
    { k: 'famAnes', t: 'pick', o: PQ_YNU, l: L('ญาติสายตรงของท่านเคยมีปัญหารุนแรง หรือเสียชีวิตจากการดมยาสลบหรือไม่', 'Has a blood relative had a serious problem, or died, because of an anesthetic?'), c: L('ญาติสายตรงมีภาวะแทรกซ้อนรุนแรงจากการระงับความรู้สึก', 'Serious anesthetic complication in a blood relative') },
    { k: 'neck', t: 'yn', l: L('ท่านอ้าปากได้น้อย หรือก้ม-เงยคอได้ไม่เต็มที่ หรือปวดตึงคอหรือขากรรไกรหรือไม่', 'Is it hard to open your mouth wide or to bend your neck back and forth, or do you have a stiff or painful neck or jaw?'), c: L('อ้าปากได้น้อย / คอหรือขากรรไกรเคลื่อนไหวจำกัด', 'Limited mouth opening or neck / jaw movement') },
    { k: 'teeth', t: 'multi', l: L('ฟันของท่านเป็นอย่างไร (เลือกได้หลายข้อ)', 'About your teeth (choose all that apply)'), c: L('ฟัน', 'Teeth'), o: [
      { v: 'loose', th: 'มีฟันโยก', en: 'Loose teeth' }, { v: 'denture', th: 'ใส่ฟันปลอมแบบถอดได้', en: 'Removable dentures' }, { v: 'crown', th: 'ครอบฟันหรือรากเทียมที่ฟันหน้า', en: 'Crowns or implants at the front' }, { v: 'None', th: 'ไม่มีข้อใดเลย', en: 'None of these' }] }
  ] },
  { id: 'oth', t: L('เรื่องอื่น ๆ', 'A few more questions'), q: [
    { k: 'preg', t: 'pick', o: PQ_YNU, w: (a, c) => !!(c && c.p && c.p.sex === 'F' && ageYMD(c.p.dob).y >= 12 && ageYMD(c.p.dob).y <= 55), l: L('ท่านกำลังตั้งครรภ์ หรือมีโอกาสตั้งครรภ์หรือไม่', 'Are you pregnant, or could you be pregnant?'), c: L('ตั้งครรภ์ / อาจตั้งครรภ์', 'Pregnant or possibly pregnant') },
    { k: 'bleed', t: 'yn', l: L('ท่านเลือดออกง่าย หยุดยาก หรือมีจ้ำเลือดง่ายหรือไม่', 'Do you bleed or bruise easily, or bleed for a long time?'), c: L('เลือดออกง่าย / หยุดยาก', 'Bleeding tendency') },
    { k: 'reflux', t: 'yn', l: L('ท่านมีกรดไหลย้อน หรือแสบร้อนกลางอกบ่อย ๆ หรือไม่', 'Do you often have acid reflux or heartburn?'), c: L('กรดไหลย้อน', 'Reflux') },
    { k: 'alcohol', t: 'pick', o: [{ v: 'none', th: 'ไม่ดื่ม', en: 'No' }, { v: 'some', th: 'ดื่มบางครั้ง', en: 'Sometimes' }, { v: 'daily', th: 'ดื่มเกือบทุกวัน', en: 'Almost every day' }], l: L('ท่านดื่มเครื่องดื่มแอลกอฮอล์หรือไม่', 'Do you drink alcohol?'), c: L('แอลกอฮอล์', 'Alcohol') },
    { k: 'subs', t: 'multi', l: L('ท่านใช้สิ่งต่อไปนี้หรือไม่ (เลือกได้หลายข้อ)', 'Do you use any of these? (choose all that apply)'), c: L('กระท่อม กัญชา สารเสพติด', 'Kratom, cannabis, other substances'), o: [
      { v: 'kratom', th: 'กระท่อม', en: 'Kratom' }, { v: 'cannabis', th: 'กัญชา', en: 'Cannabis' }, { v: 'other', th: 'สารเสพติดอื่น', en: 'Other recreational drugs' }, { v: 'None', th: 'ไม่ใช้', en: 'None' }] }
  ] },
  { id: 'ods', t: L('สำหรับการผ่าตัดแบบไม่ค้างคืน', 'For day surgery'), w: (a, c) => !!(c && c.ods), q: [
    { k: 'care24', t: 'yn', l: L('หลังผ่าตัด จะมีผู้ใหญ่อยู่ดูแลท่านที่บ้านตลอด 24 ชั่วโมงแรกหรือไม่', 'Will a responsible adult stay with you at home for the first 24 hours after surgery?'), c: L('มีผู้ดูแล 24 ชม.', 'Adult caregiver for 24 h') },
    { k: 'phone', t: 'yn', l: L('ท่านมีโทรศัพท์ที่ติดต่อได้ตลอดหรือไม่', 'Do you have a telephone we can reach you on?'), c: L('มีโทรศัพท์ติดต่อได้', 'Contact telephone') },
    { k: 'near', t: 'yn', l: L('ท่านเดินทางจากบ้านมาโรงพยาบาลได้ภายในประมาณ 1 ชั่วโมงหรือไม่', 'Can you get from home to a hospital within about an hour?'), c: L('บ้านอยู่ในระยะเดินทางถึง รพ. ได้', 'Lives within reach of a hospital') }
  ] },
  { id: 'end', t: L('คำถามถึงทีมวิสัญญี', 'Your questions'), q: [
    { k: 'ask', t: 'text', opt: true, area: true, l: L('มีเรื่องที่ท่านกังวล หรืออยากถามทีมวิสัญญีหรือไม่ (ไม่ตอบก็ได้)', 'Is there anything you are worried about, or want to ask the anesthesia team? (optional)'), c: L('คำถาม/ข้อกังวลของผู้ป่วย', 'Patient\'s questions or concerns') }
  ] }
];
const PQ_ALL = PQ.flatMap(s => s.q.map(q => ({ ...q, sec: s })));
const pqVisible = (q, a, ctx) => (!q.sec.w || q.sec.w(a, ctx)) && (!q.w || q.w(a, ctx));
const dasiDone = d => !!d && DASI_ITEMS.every((x, i) => d['d' + i] != null);
const dasiScore = d => DASI_ITEMS.reduce((s, x, i) => s + (d && +d['d' + i] ? x[0] : 0), 0);
function pqAnswered(q, a) { const v = a[q.k]; return q.t === 'dasi' ? dasiDone(v) : !isEmpty(v); }
function pqMissing(a, ctx) { return PQ_ALL.filter(q => !q.opt && pqVisible(q, a, ctx) && !pqAnswered(q, a)); }
function pqLabel(q, v) { const o = q.o || (q.t === 'yn' ? PQ_YN : null); return Array.isArray(v) ? v.map(x => optLabel(o, x)).join(', ') : o ? optLabel(o, v) : String(v ?? ''); }

/* Objective findings — entered by a clinician (surgeon, nurse anesthetist, anesthesiologist), never by the patient */
const SCR_EXAM = [{ v: 'murmur', th: 'Heart murmur', en: 'Heart murmur' }, { v: 'breath', th: 'เสียงหายใจผิดปกติ', en: 'Abnormal breath sounds' }, { v: 'conscious', th: 'ความรู้สึกตัวผิดปกติ', en: 'Altered consciousness' }, { v: 'None', th: 'ไม่พบ', en: 'None found' }];
const SCR_LAB = [{ v: 'hct', th: 'Hct / Hb ผิดปกติ', en: 'Abnormal Hct / Hb' }, { v: 'plt', th: 'เกล็ดเลือดผิดปกติ', en: 'Abnormal platelet count' }, { v: 'ecg', th: 'ECG ผิดปกติ', en: 'Abnormal ECG' }, { v: 'cxr', th: 'ภาพรังสีทรวงอกผิดปกติ', en: 'Abnormal chest X-ray' }, { v: 'notdone', th: 'ยังไม่ได้ตรวจ', en: 'Not done yet' }, { v: 'None', th: 'ปกติทั้งหมด', en: 'All normal' }];

/* Special anesthesia requirements ticked by the surgeon. g: 'air' = non-routine airway device or technique (the user's rule), 'oth' = other special requirement (proposed rule) */
const SPECIAL_REQ = [
  { v: 'dlt', g: 'air', th: 'Double-lumen tube / bronchial blocker (one-lung ventilation)', en: 'Double-lumen tube / bronchial blocker (one-lung ventilation)' },
  { v: 'awake', g: 'air', th: 'Awake / flexible bronchoscopic intubation', en: 'Awake / flexible bronchoscopic intubation' },
  { v: 'jet', g: 'air', th: 'Jet ventilation / tubeless technique', en: 'Jet ventilation / tubeless technique' },
  { v: 'laser', g: 'air', th: 'Laser-safe tube (ผ่าตัด laser ในทางเดินหายใจ)', en: 'Laser-safe tube (airway laser surgery)' },
  { v: 'nim', g: 'air', th: 'Nerve-monitoring (EMG) tube', en: 'Nerve-monitoring (EMG) tube' },
  { v: 'shared', g: 'air', th: 'Shared airway (rigid bronchoscopy, laryngeal surgery)', en: 'Shared airway (rigid bronchoscopy, laryngeal surgery)' },
  { v: 'trach', g: 'air', th: 'วางแผนเจาะคอ / surgical airway', en: 'Planned tracheostomy / surgical airway' },
  { v: 'inv', g: 'oth', th: 'Invasive monitoring (arterial line / central line)', en: 'Invasive monitoring (arterial line / central line)' },
  { v: 'icu', g: 'oth', th: 'จอง ICU / เครื่องช่วยหายใจหลังผ่าตัด', en: 'Planned ICU / post-operative ventilation' },
  { v: 'ebl', g: 'oth', th: 'คาดว่าเสียเลือด > 1,000 mL', en: 'Expected blood loss > 1,000 mL' },
  { v: 'tech', g: 'oth', th: 'เทคนิคพิเศษ (CPB, neuromonitoring/TIVA, awake craniotomy)', en: 'Special technique (CPB, neuromonitoring / TIVA, awake craniotomy)' },
  { v: 'req', g: 'oth', th: 'ศัลยแพทย์หรือผู้ป่วยขอพบวิสัญญีแพทย์', en: 'Surgeon or patient asks for an anesthesiologist' },
  { v: 'None', g: '', th: 'ไม่มีความต้องการพิเศษ', en: 'No special requirement' }
];
const SPECIAL_FROM_PROC = { vats: ['dlt'], pneumonectomy: ['dlt'], thoracotomy: ['dlt'], esophagectomy: ['dlt'] };

/* ---- Rule catalogue. g: 'med' = see an internist first (levels force | advise | off); 'anes' = must be an anesthesiologist (on | off).
        user: true = stated by the user of this mock-up; everything else is a proposal to review. ---- */
const SCR_RULES = [
  { id: 'm_cp', g: 'med', def: 'force', src: SRC.aha, l: L('เจ็บหรือแน่นหน้าอกในช่วง 1 เดือน', 'Chest pain or tightness in the past month'), n: L('อาการของโรคหัวใจที่ยังเป็นอยู่ ต้องประเมินก่อนผ่าตัดที่ไม่เร่งด่วน', 'An active cardiac symptom: evaluate before non-urgent surgery') },
  { id: 'm_sob', g: 'med', def: 'force', src: SRC.aha, l: L('เหนื่อยมากขึ้น นอนราบไม่ได้ หอบกลางคืน หรือขาบวม', 'New or worse breathlessness, orthopnea, night-time breathlessness or leg swelling'), n: L('ประเมินการทำงานของหัวใจห้องล่างซ้าย (COR 1)', 'Assess left ventricular function (COR 1)') },
  { id: 'm_syn', g: 'med', def: 'force', src: SRC.aha, l: L('เป็นลมหมดสติ หรือใจสั่นที่ยังไม่ได้วินิจฉัย', 'Syncope or undiagnosed palpitations') },
  { id: 'm_adl', g: 'med', def: 'force', src: SRC.rcat, l: L('ทำกิจวัตรประจำวันเองไม่ได้', 'Cannot carry out daily activities'), n: L('ข้อบ่งชี้ส่งปรึกษาตามแผนภูมิขั้นที่ 4', 'A referral indication in flowchart step 4') },
  { id: 'm_fc', g: 'med', def: 'force', src: SRC.aha, l: L('ออกแรงได้น้อย (ขึ้นบันได 2 ชั้นไม่ได้ หรือ DASI ≤ 34) ร่วมกับปัจจัยเสี่ยงทางคลินิก ก่อนผ่าตัดความเสี่ยงปานกลางถึงสูง', 'Poor functional capacity (cannot climb two flights, or DASI ≤ 34) with a clinical risk factor, before intermediate- or high-risk surgery'), n: L('ปัจจัยเสี่ยง: โรคหัวใจ หลอดเลือดสมอง เบาหวานที่ใช้อินซูลิน หรือโรคไต', 'Risk factors: heart disease, stroke, insulin-treated diabetes or kidney disease') },
  { id: 'm_fc2', g: 'med', def: 'advise', src: SRC.rcat, l: L('ออกแรงได้น้อย หรือยังประเมินไม่ได้', 'Poor or unknown functional capacity'), n: L('ใช้เมื่อไม่เข้าเกณฑ์ข้อบน: ไม่มีปัจจัยเสี่ยงทางคลินิก หรือการผ่าตัดความเสี่ยงต่ำ / ยังไม่ระบุชนิดการผ่าตัด', 'Applies when the rule above does not: no clinical risk factor, or low-risk / not yet specified surgery') },
  { id: 'm_recent', g: 'med', def: 'force', src: `${SRC.asa}; ${SRC.aha}`, l: L('เหตุการณ์หรือหัตถการหัวใจ หรือ stroke/TIA ภายใน 3 เดือน', 'Cardiac event or procedure, or stroke / TIA, within 3 months'), n: L('ASA IV (ตัวอย่างของ ASA); หลัง stroke/TIA ควรเลื่อนผ่าตัดที่ไม่เร่งด่วนอย่างน้อย 3 เดือน (2a)', 'ASA IV by the ASA examples; after stroke / TIA delaying elective surgery at least 3 months is reasonable (2a)') },
  { id: 'm_stent', g: 'med', def: 'force', src: SRC.aha, l: L('ใส่ขดลวดหลอดเลือดหัวใจเมื่อ 3–12 เดือนก่อน', 'Coronary stent 3–12 months ago'), n: L('DES หลัง ACS ≥ 12 เดือน (COR 1); DES ในโรคหลอดเลือดหัวใจเรื้อรัง ≥ 6 เดือน (2a) — วางแผนยาต้านเกล็ดเลือดกับอายุรแพทย์หัวใจ', 'DES for ACS ≥ 12 months (COR 1); DES for chronic coronary disease ≥ 6 months (2a) — plan antiplatelets with cardiology') },
  { id: 'm_cied', g: 'med', def: 'advise', src: `${SRC.hrs}; ${SRC.aha}`, l: L('มีเครื่องกระตุ้นหัวใจ หรือ ICD', 'Pacemaker or ICD'), n: L('ตรวจเครื่องภายใน 12 เดือน (pacemaker) หรือ 6 เดือน (ICD/CRT) และมีแผนดูแลเครื่องก่อนผ่าตัด', 'Device check within 12 months (pacemaker) or 6 months (ICD / CRT) and a device plan before surgery') },
  { id: 'm_bp', g: 'med', def: 'force', src: `${SRC.rcat}; ${SRC.aha}`, l: L('ความดันโลหิตวันนี้ ≥ 180/110 mmHg', 'Blood pressure today ≥ 180/110 mmHg'), n: L('ราชวิทยาลัยฯ: > 180/110 เป็นข้อบ่งชี้ส่งปรึกษา; AHA/ACC: อาจพิจารณาเลื่อนผ่าตัดความเสี่ยงสูง (2b)', 'RCAT: above 180/110 is a referral indication; AHA/ACC: deferring elevated-risk surgery may be considered (2b)') },
  { id: 'm_bpPt', g: 'med', def: 'advise', src: SRC.rcat, l: L('ผู้ป่วยแจ้งว่าความดันโลหิตยังคุมไม่ได้', 'Patient reports uncontrolled blood pressure') },
  { id: 'm_a1c', g: 'med', def: 'force', src: SRC.ada, sec: true, l: L('HbA1c ≥ 8%', 'HbA1c ≥ 8%'), n: L('เป้าหมายก่อนผ่าตัดที่ไม่เร่งด่วน: HbA1c < 8% เมื่อทำได้', 'Target before elective surgery: HbA1c below 8% whenever possible') },
  { id: 'm_dmPt', g: 'med', def: 'advise', src: SRC.rcat, l: L('ผู้ป่วยแจ้งว่าน้ำตาลยังคุมไม่ได้', 'Patient reports uncontrolled blood sugar') },
  { id: 'm_lung', g: 'med', def: 'force', src: `${SRC.rcat}; ${SRC.qld}`, l: L('หอบหืด/ถุงลมโป่งพองกำเริบใน 3 เดือน หรือใช้ออกซิเจนที่บ้าน', 'Asthma / COPD exacerbation within 3 months, or home oxygen') },
  { id: 'm_spo2', g: 'med', def: 'force', src: SRC.local, l: L('SpO₂ < 94% ขณะหายใจอากาศปกติ', 'SpO₂ below 94% on room air') },
  { id: 'm_dial', g: 'med', def: 'force', src: SRC.local, l: L('ฟอกไตอยู่', 'On dialysis'), n: L('นัดวันฟอกไตและวันผ่าตัดร่วมกับอายุรแพทย์โรคไต', 'Plan the dialysis day and the operation day with nephrology') },
  { id: 'm_egfr', g: 'med', def: 'advise', src: SRC.local, l: L('eGFR < 30 mL/min/1.73 m²', 'eGFR below 30 mL/min/1.73 m²') },
  { id: 'm_sz', g: 'med', def: 'force', src: [SRC.rcat, SRC.local], l: L('ชักภายใน 3 เดือน', 'Seizure within 3 months'), n: L('โรคเดิมควบคุมได้ไม่ดี (ราชวิทยาลัยฯ); ระยะ 3 เดือนเป็นเกณฑ์ตัวอย่างของระบบ', 'Poorly controlled disease (RCAT); the 3-month window is this app\'s example') },
  { id: 'm_thy', g: 'med', def: 'advise', src: SRC.rcat, l: L('ผู้ป่วยแจ้งว่าไทรอยด์ยังคุมไม่ได้', 'Patient reports uncontrolled thyroid disease') },
  { id: 'm_exam', g: 'med', def: 'force', src: SRC.rcat, l: L('ตรวจพบ murmur เสียงหายใจผิดปกติ หรือความรู้สึกตัวผิดปกติ', 'Murmur, abnormal breath sounds or altered consciousness on examination') },
  { id: 'm_lab', g: 'med', def: 'force', src: `${SRC.rcat}; ${SRC.si}`, l: L('ผล Hct, เกล็ดเลือด, ECG หรือภาพรังสีทรวงอกผิดปกติ', 'Abnormal Hct, platelet count, ECG or chest X-ray'), n: L('ราชวิทยาลัยฯ ไม่กำหนดตัวเลข — ตัวอย่างเกณฑ์ของระบบ: Hb < 10 g/dL, เกล็ดเลือด < 100,000; ภาพรังสีทรวงอก: ดูแนวทาง SiPAC', 'RCAT gives no numbers — this app\'s examples: Hb below 10 g/dL, platelets below 100,000; chest X-ray: see the SiPAC guidance') },
  { id: 'm_coag', g: 'med', def: 'force', src: SRC.rcat, l: L('ได้รับยาต้านการแข็งตัวของเลือด', 'On an anticoagulant'), n: L('ตัดสินใจหยุดหรือให้ยาต่อร่วมกับศัลยแพทย์และอายุรแพทย์ผู้ดูแล', 'Decide stopping or continuing with the surgeon and the treating physician') },
  { id: 'm_aplt', g: 'med', def: 'advise', src: SRC.rcat, l: L('ได้รับยาต้านเกล็ดเลือด', 'On an antiplatelet drug') },
  { id: 'm_admit', g: 'med', def: 'advise', src: SRC.local, l: L('นอนโรงพยาบาลจากโรคประจำตัวใน 6 เดือน', 'Admitted for a chronic condition within 6 months') },
  { id: 'm_bleed', g: 'med', def: 'advise', src: SRC.rcat, l: L('เลือดออกง่ายหรือหยุดยาก', 'Bleeding tendency'), n: L('ส่งตรวจ coagulogram', 'Order a coagulogram') },
  { id: 'm_ster', g: 'med', def: 'advise', src: SRC.local, l: L('ใช้ยาสเตียรอยด์ต่อเนื่อง', 'Long-term steroid treatment') },
  { id: 'm_liver', g: 'med', def: 'advise', src: SRC.local, l: L('โรคตับ', 'Liver disease') },
  { id: 'm_frail', g: 'med', def: 'advise', src: `${SRC.esaic}; ${SRC.aha}`, l: L('อายุ ≥ 65 ปี ร่วมกับช่วยเหลือตนเองไม่ได้หรือออกแรงได้น้อย ก่อนผ่าตัดความเสี่ยงปานกลางถึงสูง', 'Age ≥ 65 with dependence or poor functional capacity before intermediate- or high-risk surgery'), n: L('ประเมินภาวะเปราะบาง (Clinical Frailty Scale) และพิจารณาปรึกษาอายุรแพทย์ผู้สูงอายุ', 'Screen for frailty (Clinical Frailty Scale) and consider a geriatric assessment') },
  { id: 'm_preg', g: 'med', def: 'advise', src: SRC.local, l: L('ตั้งครรภ์หรืออาจตั้งครรภ์', 'Pregnant or possibly pregnant'), n: L('ปรึกษาสูติแพทย์', 'Consult an obstetrician') },

  { id: 'a_asa3', g: 'anes', def: 'on', user: true, src: SRC.user, l: L('ASA เบื้องต้น ≥ 3', 'Preliminary ASA ≥ 3') },
  { id: 'a_airdev', g: 'anes', def: 'on', user: true, src: SRC.user, l: L('ต้องใช้อุปกรณ์หรือวิธีจัดการทางเดินหายใจที่ไม่ใช่ routine', 'Non-routine airway device or technique needed') },
  { id: 'a_hisurg', g: 'anes', def: 'on', user: true, src: SRC.user, l: L('การผ่าตัดความเสี่ยงสูง (แม้ผู้ป่วยความเสี่ยงต่ำ)', 'High-risk surgery (even in a low-risk patient)'), n: L('ระดับความเสี่ยงตาม ESC 2022 หรือที่ศัลยแพทย์ระบุ', 'Risk tier from ESC 2022 or as marked by the surgeon') },
  { id: 'a_da', g: 'anes', def: 'on', src: `${SRC.rcat}; ${SRC.qld}`, l: L('คาดว่าหรือเคยใส่ท่อช่วยหายใจยาก', 'Predicted or previous difficult airway') },
  { id: 'a_hx', g: 'anes', def: 'on', src: `${SRC.rcat}; ${SRC.qld}; ${SRC.mh}`, l: L('ผู้ป่วยหรือญาติสายตรงเคยมีภาวะแทรกซ้อนรุนแรงจากการระงับความรู้สึก หรือสงสัย malignant hyperthermia', 'Serious anesthetic complication in the patient or a blood relative, or suspected malignant hyperthermia') },
  { id: 'a_osa', g: 'anes', def: 'on', src: SRC.rcat, l: L('เสี่ยง OSA สูง (STOP-BANG) หรือใช้ CPAP', 'High OSA risk (STOP-BANG) or CPAP user') },
  { id: 'a_spec', g: 'anes', def: 'on', src: SRC.local, l: L('ความต้องการพิเศษอื่น (invasive monitoring, ICU, เสียเลือดมาก, เทคนิคพิเศษ)', 'Other special requirement (invasive monitoring, ICU, major blood loss, special technique)') },
  { id: 'a_inf', g: 'anes', def: 'on', src: [SRC.rcat, SRC.local], l: L('ทารกอายุน้อยกว่า 1 ปี', 'Infant under 1 year'), n: L('ราชวิทยาลัยฯ กำหนดเฉพาะทารกเกิดก่อนกำหนด (PCA > 60 สัปดาห์ สำหรับ ODS); อายุ 1 ปีเป็นเกณฑ์ตัวอย่างของระบบ', 'RCAT only names ex-preterm infants (PCA over 60 weeks for day surgery); the 1-year cut-off is this app\'s example') },
  { id: 'a_preg', g: 'anes', def: 'on', src: SRC.local, l: L('ตั้งครรภ์ (ผ่าตัดที่ไม่ใช่ทางสูติกรรม)', 'Pregnancy (non-obstetric surgery)') },
  { id: 'a_emer', g: 'anes', def: 'on', src: SRC.local, l: L('คำขอด่วนมาก (emergency)', 'Emergency request') },
  { id: 'a_med', g: 'anes', def: 'on', src: SRC.local, l: L('มีข้อบ่งชี้ต้องปรึกษาอายุรแพทย์ก่อน', 'An "internist first" trigger is present') },
  { id: 'a_req', g: 'anes', def: 'on', src: SRC.local, l: L('ศัลยแพทย์หรือผู้ป่วยขอพบวิสัญญีแพทย์', 'Surgeon or patient asks for an anesthesiologist') },
  { id: 'a_major', g: 'anes', def: 'off', src: SRC.qld, l: L('การผ่าตัดใหญ่/ซับซ้อนทุกราย', 'Every major / complex operation'), n: L('Queensland 2021 ส่งผู้ป่วยผ่าตัดใหญ่ทุกรายพบวิสัญญีแพทย์ — ปิดไว้เป็นค่าเริ่มต้น', 'Queensland 2021 sends every major case to an anaesthetist — switched off by default') }
];
const SCR_RULE = Object.fromEntries(SCR_RULES.map(r => [r.id, r]));
const ruleLvl = id => { const o = S.db && S.db.rules ? S.db.rules[id] : null; return o || SCR_RULE[id].def; };
const MED_PRIOR_DAYS = 90;   // an older internist note counts for 90 days (local rule)

const surgRiskOf = ctx => { const s = ctx.sRisk === 'intermediate' ? 'int' : ctx.sRisk; return s || (ctx.proc && PROC[ctx.proc] ? PROC[ctx.proc].risk : '') || ''; };
const RISK_RANK = { low: 0, int: 1, high: 2 };

/* Evaluate one set of answers (+ optional objective findings). ctx: { p, proc, sRisk, special[], urgency, ods, asaEst, comorbid[] } */
function scrEval(a0, obj0, ctx0) {
  const a = a0 || {}, o = obj0 || {}, ctx = ctx0 || {}, p = ctx.p || null;
  const age = p && p.dob ? ageYMD(p.dob).y : null, male = p ? p.sex === 'M' : null;
  const has = (k, v) => pqHas(a, k, v), dz = v => has('dz', v);
  const bw = num(a.bw) ?? num(o.bw), ht = num(a.ht) ?? num(o.ht), bmi = bw && ht ? +(bw / Math.pow(ht / 100, 2)).toFixed(1) : null;
  const missing = pqMissing(a, ctx);
  /* --- problem list in the app's review-of-systems vocabulary --- */
  const probs = [], P = x => { if (!probs.includes(x)) probs.push(x); };
  if (dz('ht')) P(a.htCtl === 'no' ? 'Hypertension — poorly controlled' : 'Hypertension — well controlled');
  if (dz('dm')) P(a.dmCtl === 'no' ? 'Diabetes — poorly controlled' : 'Diabetes — well controlled');
  const recentH = a.hrtWhen === 'lt3';
  if (has('hrt', 'mi')) P(recentH ? 'MI < 3 mo' : 'MI > 3 mo');
  if (has('hrt', 'stent')) P(recentH ? 'Coronary stent < 3 mo' : 'Coronary artery disease / stent > 3 mo');
  if (has('hrt', 'cabg')) { P('Coronary artery disease / stent > 3 mo'); P('Post-cardiac surgery'); }
  if (has('hrt', 'valve')) P('Valvular heart disease — mild/moderate');
  if (has('hrt', 'af')) P('Atrial fibrillation');
  if (has('hrt', 'pm')) P('Presence of CIED');
  if (dz('stroke')) P(a.strokeWhen === 'lt3' ? 'CVA/TIA < 3 mo' : 'CVA/TIA > 3 mo');
  if (dz('asthma')) P(a.lungEx === 'yes' ? 'Asthma with exacerbation' : 'Asthma — well controlled');
  if (dz('copd')) P('COPD');
  if (dz('kidney')) P(a.dialysis === 'yes' ? 'ESRD — on regular dialysis' : 'Chronic kidney disease (not on dialysis)');
  if (dz('seizure')) P(a.szWhen === 'lt3' ? 'Epilepsy — poorly controlled' : 'Epilepsy — well controlled');
  if (dz('muscle')) P('Myasthenia gravis');
  if (dz('cancer')) P('Cancer (oncologic state)');
  if (a.uri === 'yes') P('Recent URI');
  if (a.snore === 'yes') P('Snoring');
  if (a.reflux === 'yes') P('GERD');
  if (has('anesProb', 'diffAirway')) P('History of difficult airway');
  if (a.neck === 'yes') P('Potential difficult airway');
  if (has('anesProb', 'mh')) P('History of malignant hyperthermia');
  if (has('medGrp', 'anticoag')) P('On anticoagulants');
  if (has('medGrp', 'antiplt')) P('On antiplatelets');
  if (has('medGrp', 'steroid')) P('Steroid use');
  if (has('medGrp', 'opioid')) P('Chronic pain / chronic opioid use');
  if (has('subs', 'kratom')) P('Kratom use');
  if (has('subs', 'cannabis')) P('Cannabis use');
  if (has('subs', 'other')) P('Substance abuse');
  if (a.preg === 'yes') P('Pregnancy');
  if (age != null && age >= 65) P('Elderly');
  /* --- scores --- */
  const sbItems = { s: a.snore === 'yes' ? 1 : 0, t: a.tired === 'yes' ? 1 : 0, o: a.apnea === 'yes' ? 1 : 0, p: dz('ht') ? 1 : 0, b: bmi != null && bmi > 35 ? 1 : 0, a: age != null && age > 50 ? 1 : 0, g: male ? 1 : 0 };
  const sbScore = Object.values(sbItems).reduce((x, y) => x + y, 0), sbStop = sbItems.s + sbItems.t + sbItems.o + sbItems.p;
  const stop = { items: sbItems, score: sbScore, high: sbScore >= 5 || (sbStop >= 2 && (sbItems.g === 1 || sbItems.b === 1)), neckUnknown: true };
  const dasi = { done: dasiDone(a.dasi), score: +dasiScore(a.dasi).toFixed(2) };
  const poorFC = a.stairs === 'no' || (dasi.done && dasi.score <= 34), unkFC = !poorFC && a.stairs === 'unk' && !dasi.done;
  const sr = surgRiskOf(ctx), elevSurg = RISK_RANK[sr] >= 1;
  const clinRisk = dz('heart') || dz('stroke') || (dz('dm') && a.dmTx === 'insulin') || dz('kidney');
  /* --- internist-first triggers --- */
  const med = [], M = (id, extra) => { const lvl = ruleLvl(id); if (lvl !== 'off') med.push({ id, lvl, l: SCR_RULE[id].l, src: SCR_RULE[id].src, n: SCR_RULE[id].n, sec: SCR_RULE[id].sec, extra }); };
  if (a.cp === 'yes') M('m_cp');
  if (a.sob === 'yes') M('m_sob');
  if (a.syn === 'yes') M('m_syn');
  if (a.adl === 'no') M('m_adl');
  if (poorFC && elevSurg && clinRisk) M('m_fc'); else if (poorFC || unkFC) M('m_fc2');
  if ((dz('heart') && recentH) || (dz('stroke') && a.strokeWhen === 'lt3')) M('m_recent');
  if (has('hrt', 'stent') && a.hrtWhen === 'm3_12') M('m_stent');
  if (has('hrt', 'pm')) M('m_cied');
  const sbp = num(o.sbp), dbp = num(o.dbp);
  if ((sbp != null && sbp >= 180) || (dbp != null && dbp >= 110)) M('m_bp', `${sbp ?? '—'}/${dbp ?? '—'}`); else if (dz('ht') && a.htCtl === 'no') M('m_bpPt');
  const a1c = num(o.hba1c);
  if (a1c != null && a1c >= 8) M('m_a1c', a1c + '%'); else if (dz('dm') && a.dmCtl === 'no') M('m_dmPt');
  if (a.lungEx === 'yes' || a.homeO2 === 'yes') M('m_lung');
  const spo2 = num(o.spo2); if (spo2 != null && spo2 < 94) M('m_spo2', spo2 + '%');
  if (a.dialysis === 'yes') M('m_dial');
  const egfr = num(o.egfr); if (egfr != null && egfr < 30 && a.dialysis !== 'yes') M('m_egfr', String(egfr));
  if (dz('seizure') && a.szWhen === 'lt3') M('m_sz');
  if (dz('thyroid') && a.thyCtl === 'no') M('m_thy');
  const exam = (o.exam || []).filter(x => x !== 'None'); if (exam.length) M('m_exam', exam.map(x => optLabel(SCR_EXAM, x)).join(', '));
  const labAbn = (o.labAbn || []).filter(x => x !== 'None' && x !== 'notdone'), hb = num(o.hb), plt = num(o.plt);
  if (labAbn.length || (hb != null && hb < 10) || (plt != null && plt < 100)) M('m_lab', [...labAbn.map(x => optLabel(SCR_LAB, x)), hb != null && hb < 10 ? `Hb ${hb}` : '', plt != null && plt < 100 ? `Plt ${plt}k` : ''].filter(Boolean).join(', '));
  if (has('medGrp', 'anticoag')) M('m_coag');
  if (has('medGrp', 'antiplt') && !(has('hrt', 'stent') && a.hrtWhen !== 'gt12')) M('m_aplt');
  if (a.admit6 === 'yes') M('m_admit');
  if (a.bleed === 'yes') M('m_bleed');
  if (has('medGrp', 'steroid')) M('m_ster');
  if (dz('liver')) M('m_liver');
  if (age != null && age >= 65 && (a.adl === 'no' || poorFC) && elevSurg) M('m_frail');
  if (a.preg === 'yes' || a.preg === 'unk') M('m_preg');
  /* --- reasons an anesthesiologist must take the consult (evaluated from answers; the ASA and surgery rules are added in triageEval) --- */
  const anes = [], A = (id, extra) => { if (ruleLvl(id) !== 'off') anes.push({ id, l: SCR_RULE[id].l, src: SCR_RULE[id].src, user: !!SCR_RULE[id].user, extra }); };
  if (has('anesProb', 'diffAirway') || a.neck === 'yes') A('a_da');
  if (has('anesProb', 'mh') || has('anesProb', 'slowWake') || has('anesProb', 'allergyAnes') || a.famAnes === 'yes') A('a_hx');
  if (stop.high || a.cpap === 'yes') A('a_osa', `STOP-BANG ≥ ${sbScore}`);
  if (a.preg === 'yes') A('a_preg');
  /* --- things staff should see at a glance --- */
  const notes = [], N = (tone, th, en) => notes.push({ tone, l: L(th, en) });
  if (a.allergy === 'yes') N('bad', `แพ้: ${a.allergyTxt || 'ไม่ระบุ'}`, `Allergy: ${a.allergyTxt || 'not specified'}`);
  if (a.uri === 'yes') N('warn', 'ติดเชื้อทางเดินหายใจใน 4 สัปดาห์ — เด็ก: เลื่อนผ่าตัดไม่เร่งด่วนอย่างน้อย 4 สัปดาห์ (ราชวิทยาลัยฯ 2564)', 'Respiratory infection within 4 weeks — children: postpone non-urgent surgery at least 4 weeks (RCAT 2021)');
  if (has('medGrp', 'glp1')) N('warn', 'ใช้ยา GLP-1 — ดูคำแนะนำงดอาหารและยา', 'On a GLP-1 drug — see the fasting and medication advice');
  if (has('medGrp', 'sglt2')) N('warn', 'ใช้ยา SGLT2 inhibitor — ต้องหยุดยาก่อนผ่าตัด', 'On an SGLT2 inhibitor — needs to be stopped before surgery');
  if (has('medGrp', 'herb')) N('info', `สมุนไพร/อาหารเสริม: ${a.herbTxt || '—'}`, `Herbs / supplements: ${a.herbTxt || '—'}`);
  if (has('medGrp', 'unk')) N('warn', 'ใช้ยาประจำแต่จำชื่อไม่ได้ — ทบทวนรายการยา', 'Takes regular medicines but cannot name them — reconcile the list');
  if (a.smoke === 'current') N('warn', 'ยังสูบบุหรี่ — แนะนำหยุด 4–8 สัปดาห์ก่อนผ่าตัด (ราชวิทยาลัยฯ 2564)', 'Current smoker — advise stopping 4–8 weeks before surgery (RCAT 2021)');
  if (a.alcohol === 'daily') N('warn', 'ดื่มแอลกอฮอล์เกือบทุกวัน — แนะนำหยุด 2–8 สัปดาห์ (ราชวิทยาลัยฯ 2564)', 'Drinks almost daily — advise stopping 2–8 weeks before (RCAT 2021)');
  if (has('anesProb', 'ponv')) N('warn', 'เคย PONV รุนแรง', 'Previous severe PONV');
  if (has('teeth', 'loose') || has('teeth', 'crown')) N('info', 'ฟันโยก / ครอบฟันหน้า — เสี่ยงฟันบาดเจ็บ', 'Loose teeth / front crowns — risk of dental damage');
  if (has('teeth', 'denture')) N('info', 'ฟันปลอมถอดได้', 'Removable dentures');
  if (a.reflux === 'yes') N('info', 'กรดไหลย้อน — ประเมินความเสี่ยงสำลัก', 'Reflux — assess aspiration risk');
  if (ctx.ods && [a.care24, a.phone, a.near].includes('no')) N('bad', 'ไม่ผ่านเกณฑ์ทางสังคมของ ODS (ผู้ดูแล / โทรศัพท์ / ระยะทาง)', 'Day-surgery social criteria not met (caregiver / telephone / distance)');
  if (a.ask) N('info', `ผู้ป่วยถาม: ${a.ask}`, `Patient asks: ${a.ask}`);
  return { complete: !missing.length, missing, probs, med, force: med.filter(x => x.lvl === 'force'), advise: med.filter(x => x.lvl === 'advise'), anes, notes, stop, dasi, poorFC, unkFC, bmi, age, surgRisk: sr };
}

/* Preliminary ASA = highest of: ASA floor from the problem list (v3 rules), floors read from the screening answers, and the requester's estimate */
function prelimASA(a0, ctx0, ev0) {
  const a = a0 || {}, ctx = ctx0 || {}, ev = ev0 || scrEval(a, null, ctx);
  const list = [...new Set([...(ctx.comorbid || []), ...ev.probs])];
  const rec = { ...rosRecFromList(list), bw: num(a.bw) ?? ctx.bw, ht: num(a.ht) ?? ctx.ht, smokeStatus: a.smoke || undefined, alcoholLevel: a.alcohol === 'none' ? 'none' : a.alcohol ? 'social' : undefined };
  const fl = asaFloor(rec, ctx.p);
  const why = fl.why.map(w => ({ l: w.p, min: w.min, local: w.local }));
  const X = (min, th, en) => why.push({ l: T(th, en), min, scr: true });
  if (pqHas(a, 'hrt', 'hf')) X(3, 'หัวใจล้มเหลว (ยังไม่ทราบ EF)', 'Heart failure (EF not recorded)');
  if (pqHas(a, 'dz', 'asthma') && a.lungEx === 'yes' && (ev.age == null || ev.age >= 18)) X(3, 'หอบหืดกำเริบใน 3 เดือน', 'Asthma exacerbation within 3 months');
  if (pqHas(a, 'hrt', 'unk') || (pqHas(a, 'dz', 'heart') && !(a.hrt || []).length)) X(3, 'โรคหัวใจ (ไม่ทราบชนิด)', 'Heart disease (type unknown)');
  if (a.homeO2 === 'yes') X(3, 'ใช้ออกซิเจนที่บ้าน', 'Home oxygen');
  ['liver', 'thyroid', 'blood', 'psych', 'other'].forEach(k => { if (pqHas(a, 'dz', k)) X(2, 'โรคประจำตัว: ' + optLabel(PQ_ALL.find(q => q.k === 'dz').o, k), 'Chronic condition: ' + optLabel(PQ_ALL.find(q => q.k === 'dz').o, k)); });
  const est = num(ctx.asaEst); if (est) why.push({ l: T('ASA ที่ผู้ส่งประเมิน', 'Requester\'s ASA estimate'), min: est, est: true });
  const asa = Math.max(1, fl.min || 1, ...why.map(w => w.min || 1));
  return { asa, why: why.filter(w => w.min >= 2).sort((x, y) => y.min - x.min), floor: fl };
}

/* Full triage: who takes the anesthesia consult, and is an internist needed first */
function triageEval(a, obj, ctx0) {
  const ctx = ctx0 || {}, ev = scrEval(a, obj, ctx), pa = prelimASA(a, ctx, ev), why = [...ev.anes];
  const A = (id, extra) => { if (ruleLvl(id) !== 'off' && !why.some(w => w.id === id)) why.push({ id, l: SCR_RULE[id].l, src: SCR_RULE[id].src, user: !!SCR_RULE[id].user, extra }); };
  if (pa.asa >= 3) A('a_asa3', `ASA ${pa.asa}`);
  const sp = (ctx.special || []).filter(x => x !== 'None'), spOf = g => sp.filter(v => (SPECIAL_REQ.find(x => x.v === v) || {}).g === g);
  if (spOf('air').length) A('a_airdev', spOf('air').map(v => optLabel(SPECIAL_REQ, v)).join(', '));
  if (ev.surgRisk === 'high') A('a_hisurg', ctx.proc && PROC[ctx.proc] ? tx(PROC[ctx.proc].l) : '');
  if (sp.includes('req')) A('a_req');
  if (spOf('oth').filter(v => v !== 'req').length) A('a_spec', spOf('oth').filter(v => v !== 'req').map(v => optLabel(SPECIAL_REQ, v)).join(', '));
  const cm = ctx.comorbid || [];
  if (['Potential difficult airway', 'History of difficult airway', 'Goiter with airway compression', 'Upper airway obstruction', 'Atlanto-axial instability'].some(x => cm.includes(x))) A('a_da');
  if (['History of malignant hyperthermia', 'Malignant hyperthermia susceptibility'].some(x => cm.includes(x))) A('a_hx');
  if (cm.includes('Severe OSA') || cm.includes('OSA/OHS')) A('a_osa');
  if (cm.includes('Pregnancy')) A('a_preg');
  if (ev.age != null && ev.age < 1 || cm.includes('Preterm infant, PCA < 60 weeks')) A('a_inf');
  if (ctx.urgency === 'emergency') A('a_emer');
  if (ev.force.length) A('a_med');
  if (ctx.proc && PROC[ctx.proc] && PROC[ctx.proc].grade === 'major') A('a_major');
  const ord = id => SCR_RULES.findIndex(r => r.id === id); why.sort((x, y) => ord(x.id) - ord(y.id));   // the service's own rules first
  return { asa: pa.asa, asaWhy: pa.why, route: why.length ? 'md' : 'na', why, ev, emergency: ctx.urgency === 'emergency' };
}

/* ---- Form schemas built from the questionnaire (clinician wording) ---- */
const PQ_DASI_F = { k: 'dasi', t: 'score', hidePts: true, max: 58.2, items: DASI_ITEMS.map((x, i) => ({ k: 'd' + i, l: x[1], o: [{ p: 0, l: L('ไม่ได้', 'No') }, { p: x[0], l: L('ได้', 'Yes') }] })),
  interp: (t, done) => !done ? { txt: T('ตอบไม่ครบ', 'Incomplete'), tone: '' } : t <= 34 ? { txt: T('DASI ≤ 34 — ออกแรงได้น้อย', 'DASI ≤ 34 — poor functional capacity'), tone: 'warn' } : { txt: T('DASI > 34', 'DASI > 34'), tone: 'ok' },
  h: L('คำแปลภาษาไทยในระบบนี้ไม่ใช่ฉบับที่ผ่านการตรวจสอบความตรง', 'The Thai wording here is this app\'s translation, not a validated Thai version.') };
function pqField(q) {
  const base = { k: q.k, l: q.c || q.l, req: !q.opt, w: q.w ? (r, c) => q.w(r, c) : undefined };
  if (q.t === 'yn') return { ...base, t: 'radio', o: PQ_YN };
  if (q.t === 'pick') return { ...base, t: 'radio', o: q.o };
  if (q.t === 'multi') return { ...base, t: 'checks', o: q.o };
  if (q.t === 'num') return { ...base, t: 'num', unit: q.unit };
  if (q.t === 'dasi') return { ...PQ_DASI_F, l: q.c, w: base.w };
  return { ...base, t: q.area ? 'area' : 'text', rows: 2 };
}
SCHEMA.pq = { id: 'pq', sections: PQ.map(s => ({ id: 'pq_' + s.id, title: s.t, w: s.w ? (r, c) => s.w(r, c) : undefined, reactive: true, f: s.q.map(pqField) })) };
SCHEMA.scrObj = { id: 'scrObj', sections: [{ id: 'obj', title: L('ผลตรวจโดยแพทย์/พยาบาล', 'Findings recorded by a clinician'), intro: L('ส่วนนี้กรอกโดยบุคลากรเท่านั้น ผู้ป่วยไม่เห็นคำถามส่วนนี้', 'Clinicians only — patients never see this part.'), f: [
  { t: 'row', f: [{ k: 'sbp', t: 'num', l: L('ความดันซิสโตลิกวันนี้', 'Systolic BP today'), unit: 'mmHg', req: true }, { k: 'dbp', t: 'num', l: L('ความดันไดแอสโตลิกวันนี้', 'Diastolic BP today'), unit: 'mmHg', req: true }, { k: 'spo2', t: 'num', l: 'SpO₂ (room air)', unit: '%' }] },
  { k: 'exam', t: 'checks', l: L('ตรวจร่างกายพบ', 'Examination findings'), o: SCR_EXAM, req: true, src: SRC.rcat },
  { k: 'labAbn', t: 'checks', l: L('ผลตรวจที่ผิดปกติ', 'Abnormal test results'), o: SCR_LAB, req: true, src: SRC.rcat, h: L('ไม่นับความผิดปกติที่เป็นโรคที่จะผ่าตัดเอง (เช่น ก้อนในปอดที่จะตัดออก) — ตัวอย่างเกณฑ์ของระบบ: Hb < 10 g/dL หรือเกล็ดเลือด < 100,000 ถือว่าผิดปกติ', 'Do not count the abnormality that is itself the reason for surgery (e.g. the lung nodule to be resected). App examples: Hb below 10 g/dL or platelets below 100,000 count as abnormal.') },
  { t: 'row', f: [{ k: 'hb', t: 'num', l: 'Hb', unit: 'g/dL' }, { k: 'plt', t: 'num', l: 'Platelets', unit: '×10³/µL' }, { k: 'hba1c', t: 'num', l: 'HbA1c', unit: '%' }, { k: 'egfr', t: 'num', l: 'eGFR', unit: 'mL/min/1.73 m²' }] }
] }] };

/* ---- Rendering helpers shared by the surgeon, internist and anesthesia screens ---- */
const srcTxt = s => (Array.isArray(s) ? s : [s]).map(tx).join('; ');
const srcTag = s => `<span class="src">${esc(srcTxt(s))}</span>`;
const lvlPill = lvl => lvl === 'force' ? `<span class="pill bad">${T('ต้องปรึกษาก่อน', 'Required first')}</span>` : `<span class="pill warn">${T('แนะนำ', 'Advised')}</span>`;
const routePill = (route, small) => route === 'tbd' ? `<span class="pill route tbd">${T('รอคัดกรอง', 'Not screened')}</span>` : route === 'md' ? `<span class="pill route md" title="${T('ต้องปรึกษาวิสัญญีแพทย์', 'Anesthesiologist required')}">${small ? T('วิสัญญีแพทย์', 'Anesthesiologist') : T('ต้องปรึกษาวิสัญญีแพทย์', 'Anesthesiologist required')}</span>` : `<span class="pill route na" title="${T('วิสัญญีพยาบาลรับปรึกษาได้', 'Nurse anesthetist may take it')}">${small ? T('วิสัญญีพยาบาล', 'Nurse anesthetist') : T('วิสัญญีพยาบาลรับปรึกษาได้', 'Nurse anesthetist may take it')}</span>`;
function medListHTML(list) {
  return list.length ? `<ul class="ds-list rules">${list.map(m => `<li>${lvlPill(m.lvl)} <b>${tx(m.l)}</b>${m.extra ? ` <span class="muted">(${esc(m.extra)})</span>` : ''} ${srcTag(m.src)}${m.sec ? secMark() : ''}${m.n ? `<br><span class="muted small">${tx(m.n)}</span>` : ''}</li>`).join('')}</ul>` : '';
}
function triageHTML(tr, o = {}) {
  const md = tr.route === 'md';
  return `<div class="ds triage ${md ? 'md' : 'na'}"><p class="ds-h">${T('ผลคัดแยกเบื้องต้น', 'Preliminary triage')}</p>
    <p class="tri-top"><span class="pill asa">ASA ${T('เบื้องต้น', 'preliminary')} ${tr.asa}</span> ${routePill(tr.route)}</p>
    ${tr.asaWhy.length ? `<p class="small muted">${T('เหตุผลของ ASA', 'ASA reasons')}: ${tr.asaWhy.slice(0, 5).map(w => `${esc(w.l)} (≥ ${w.min})`).join(' · ')}</p>` : ''}
    ${md ? `<ul class="ds-list rules">${tr.why.map(w => `<li><b>${tx(w.l)}</b>${w.extra ? ` <span class="muted">(${esc(w.extra)})</span>` : ''} ${srcTag(w.src)}</li>`).join('')}</ul>`
      : `<p class="small">${T('ASA เบื้องต้น 1–2 และไม่มีความต้องการพิเศษ — วิสัญญีพยาบาลประเมินได้ และขอปรึกษาวิสัญญีแพทย์ได้ทุกเมื่อ (ราชวิทยาลัยฯ 2564)', 'Preliminary ASA 1–2 with no special requirement — a nurse anesthetist may assess and can consult an anesthesiologist at any time (RCAT 2021).')}</p>`}
    ${o.note ? `<p class="small muted">${o.note}</p>` : ''}</div>`;
}
/* Read-only list of answers; flags first */
function pqAnswersHTML(a, ctx) {
  return PQ.filter(s => !s.w || s.w(a, ctx)).map(s => {
    const rows = s.q.filter(q => pqVisible({ ...q, sec: s }, a, ctx) && (pqAnswered(q, a) || !q.opt)).map(q => {
      const v = a[q.k]; let val;
      if (q.t === 'dasi') val = dasiDone(v) ? `DASI ${dasiScore(v).toFixed(1)}` : '';
      else val = isEmpty(v) ? '' : esc(pqLabel(q, v)) + (q.unit ? ' ' + q.unit : '');
      return `<tr><td>${tx(q.c || q.l)}</td><td>${val || `<span class="bad-t">${T('ยังไม่ตอบ', 'Not answered')}</span>`}</td></tr>`;
    }).join('');
    return rows ? `<tr class="grp"><th colspan="2">${tx(s.t)}</th></tr>${rows}` : '';
  }).join('');
}

const SOURCES_SCREEN = [
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับคลินิกประเมินและเตรียมความพร้อมผู้ป่วยก่อนการระงับความรู้สึกฯ. วิสัญญีสาร 2564;47(4):388–394 — ผู้ประเมินคือวิสัญญีแพทย์หรือวิสัญญีพยาบาล (วิสัญญีพยาบาลควรขอปรึกษาวิสัญญีแพทย์ได้) และข้อบ่งชี้ส่งปรึกษาแพทย์เฉพาะทาง (อ่านฉบับเต็มซ้ำ 14 พ.ย. 2569)',
  'Sanguanwongwan S, Unratana K. Evaluation of the Pre-anesthetic Evaluation Nursing Clinic of One Day Surgery and Minimally Invasive Surgery in Sunpasitthiprasong Hospital. J Nursing and Health Care 2023;41(1):e260711.',
  'ภาควิชาวิสัญญีวิทยา คณะแพทยศาสตร์ศิริราชพยาบาล (SiPAC). แนวทางเตรียมความพร้อมก่อนผ่าตัดสำหรับผู้ป่วยที่มีความผิดปกติของเอกซเรย์ปอด (AS-11-4-002-01); ผู้ป่วยโรคหลอดเลือดสมอง (AS-11-4-003-00); Cardiac evaluation for noncardiac surgery (AS-00-4-003-02). https://www.si.mahidol.ac.th/Th/department/anesthesiology/anesthesia/anesthkm.html',
  'Centre for Perioperative Care and partners. Preoperative Assessment and Optimisation for Adult Surgery. June 2021. https://cpoc.org.uk/media/2071 — patient self-assessment questionnaire as the basis of triage; nurse-led assessment with locally agreed referral criteria.',
  'Queensland Health, Statewide Anaesthesia and Perioperative Care Clinical Network. Triage Guidelines for Pre-Anaesthetic Evaluation, version 2.0, 30 Sep 2021 — Green / Amber / Red streams; major or complex surgery always seen by an anaesthetist.',
  'Hilditch WG, Asbury AJ, Jack E, McGrane S. Validation of a pre-anaesthetic screening questionnaire. Anaesthesia 2003;58(9):874–877. doi:10.1046/j.1365-2044.2003.03335.x (abstract read)',
  'Lamperti M, et al. Preoperative assessment of adults undergoing elective noncardiac surgery: updated ESAIC guidelines. Eur J Anaesthesiol 2025;42(1):1–35. doi:10.1097/EJA.0000000000002069 — R1.2 (1B) questionnaires and telemedicine; R2.2 an expert anaesthetist coordinates; R3.3 (1A) against subjective METs.',
  'Osman T, et al. PreAnaesThesia computerized health (PATCH) assessment: development and validation. BMC Anesthesiol 2020;20:286. doi:10.1186/s12871-020-01202-8 — patient-entered answers agreed with the nurse in 93.9%.',
  'Goodhart IM, et al. Patient-completed, preoperative web-based anaesthetic assessment questionnaire (ePAQ-PO): development and validation. Eur J Anaesthesiol 2017;34(4):221–228. doi:10.1097/EJA.0000000000000545 (abstract read)',
  'Nicholson A, et al. Nurse-led versus doctor-led preoperative assessment for elective surgical patients requiring regional or general anaesthesia. Cochrane Database Syst Rev 2013;(11):CD010160. doi:10.1002/14651858.CD010160.pub2 (abstract read) — no trial evidence on cancellations or complications.',
  'Thilen SR, Wijeysundera DN, Treggiari MM. Preoperative Consultations. Anesthesiol Clin 2016;34(1):17–33. doi:10.1016/j.anclin.2015.10.003 (abstract read) — consultation benefits mainly intermediate- to high-risk patients before major surgery.',
  'Thompson A, et al. 2024 AHA/ACC guideline for perioperative cardiovascular management for noncardiac surgery, reaffirmed 2026 (doi:10.1161/CIR.0000000000001472) — active cardiac symptoms, functional capacity (DASI ≤ 34), timing after stroke and PCI, blood pressure 180/110.'
];
