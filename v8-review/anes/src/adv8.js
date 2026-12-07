/* ===== v8 — Printed advice for the patient after the pre-anesthesia clinic (OPD) =====
   After the clinic visit the staff print ONE sheet (or save it as a PDF from the print dialog) that tells this patient how to get ready:
   the day and the times (fasting as clock times, RCAT 2021), the patient's own medicines (the app's drug table, as on the instruction link),
   then advice chosen from the patient's own conditions and the assessment, a list of things to bring, and when to call.
   Rules of the sheet
   - Large print for older readers: body 16 pt, headings 20 pt, the times 20 pt bold; nothing smaller than 12 pt (the footer).
   - Black and white for a monochrome laser printer: black text on white, black line icons, meaning carried by words, tick boxes and borders,
     never by colour or grey shades; the fasting bar is printed in grey scale (it was drawn so that it never relies on colour).
   - Every advice topic says, on the staff screen, WHY it was chosen (which answer or which finding), and staff can switch a topic off before printing.
   - Every topic carries its sources; the content has a review date and the staff screen warns when it is older than one month
     (the content is reviewed monthly — ADV8_REVIEW).
   - Thai and English only: the topics are new medical text, which would need native-speaker review before the other 12 languages. */

const ADV8_REVIEW = { last: '2026-12-06', everyDays: 31 };
/* sources — read: true = read this release (6 Dec 2026); 'sec' = read through a summary only; 'app' = already a source of the app; false = general knowledge, not checked against a text */
const ADV8_SRC = {
  rcat: { l: L('ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย: แนวทางการงดน้ำและอาหารก่อนให้ยาระงับความรู้สึก 2564 และแนวทางคลินิกประเมินก่อนให้ยาระงับความรู้สึกสำหรับผ่าตัดแบบวันเดียวกลับ 2564', 'Royal College of Anesthesiologists of Thailand: fasting guideline 2021 and pre-anesthesia clinic guideline for day surgery 2021'), read: 'app' },
  quit: { l: L('ศูนย์บริการเลิกบุหรี่ทางโทรศัพท์แห่งชาติ สายด่วน 1600', 'Thailand National Quitline 1600'), read: true },
  fbs: { l: L('Royal College of Anaesthetists (UK): Fitter Better Sooner — Medical conditions (29 พ.ย. 2567)', 'Royal College of Anaesthetists (UK): Fitter Better Sooner — Medical conditions (29 Nov 2024)'), read: true, url: 'https://rcoa.ac.uk/documents/fitter-better-sooner/medical-conditions' },
  brain: { l: L('American Society of Anesthesiologists: Perioperative Brain Health Initiative — 6 ขั้นตอน (2564)', 'American Society of Anesthesiologists: Perioperative Brain Health Initiative — six steps (2021)'), read: true, url: 'https://asahq.org/about-asa/newsroom/news-releases/2021/01/6-simple-steps-physician-anesthesiologists-can-lead' },
  hypo: { l: L('American Diabetes Association: Hypoglycemia (2568) — น้ำตาลต่ำกว่า 70 mg/dL ให้คาร์โบไฮเดรตที่ดูดซึมเร็ว 15 กรัม แล้วตรวจซ้ำใน 15 นาที', 'American Diabetes Association: Hypoglycemia (2025) — glucose below 70 mg/dL: 15 g of fast-acting carbohydrate, recheck after 15 minutes'), read: true, url: 'https://professional.diabetes.org/sites/dpro/files/2025-05/hypoglycemia-hcp-5-27-25.pdf' },
  sglt2: { l: L('SPAQI consensus: การดูแลยากลุ่ม SGLT2 ช่วงผ่าตัด (Br J Anaesth 2569;136:1776–99) — อ่านจากบทสรุปของ NYSORA', 'SPAQI consensus on SGLT2 inhibitors around surgery (Br J Anaesth 2026;136:1776–99) — read through the NYSORA summary'), read: 'sec', url: 'https://nysora.com/education-news/perioperative-management-of-sglt2-inhibitors/' },
  drugs: { l: L('ตารางยาของระบบ (คำสั่งก่อนผ่าตัดของยาแต่ละตัว พร้อมแหล่งอ้างอิงของยานั้น)', 'The app\'s drug table (the pre-operative instruction of each medicine, each with its own source)'), read: 'app' },
  osa: { l: L('ASA Practice Guidelines for the Perioperative Management of Patients with Obstructive Sleep Apnea (Anesthesiology 2557;120:268–86)', 'ASA practice guidelines for obstructive sleep apnea (Anesthesiology 2014;120:268–86)'), read: false },
  cied: { l: L('HRS/ASA expert consensus: อุปกรณ์ฝังในหัวใจช่วงผ่าตัด (2554)', 'HRS/ASA expert consensus on implantable cardiac devices around surgery (2011)'), read: 'app' },
  alert: { l: L('การแจ้งเตือนทางวิสัญญีของระบบ (บัตรและจดหมายแจ้งเตือน: APSF 2553 สำหรับทางเดินหายใจยาก; แนวทาง MH ของศิริราช AS-00-4-022-03)', 'The app\'s anesthesia alerts (card and letter: APSF 2010 for difficult airway; Siriraj MH guideline AS-00-4-022-03)'), read: 'app' },
  steroid: { l: L('Woodcock et al. Guidelines for the management of glucocorticoids during the peri-operative period (Anaesthesia 2563;75:654–63)', 'Woodcock et al. Glucocorticoids during the peri-operative period (Anaesthesia 2020;75:654–63)'), read: false },
  access: { l: L('KDOQI Clinical Practice Guideline for Vascular Access 2562 — ถนอมแขนข้างที่มีเส้นฟอกเลือด', 'KDOQI vascular access guideline 2019 — protect the arm with the dialysis access'), read: false }
};
const ADV8_READ = { true: L('อ่านแล้ว', 'read'), sec: L('อ่านจากบทสรุป', 'summary only'), app: L('แหล่งเดิมของระบบ', 'existing app source'), false: L('ความรู้ทั่วไป ยังไม่ได้ตรวจกับต้นฉบับ', 'general knowledge, not checked against the text') };

/* where a finding came from (shown to staff beside each topic) */
const ADV8_FROM = { pq: L('แบบสอบถามผู้ป่วย', 'Patient questionnaire'), pre: L('แบบประเมินก่อนผ่าตัด', 'Pre-op assessment'), pac: L('คลินิกประเมินก่อนผ่าตัด', 'Pre-anesthesia clinic'), med: L('รายการยา', 'Medicine list'), pt: L('ข้อมูลผู้ป่วย', 'Patient record'), al: L('การแจ้งเตือนทางวิสัญญี', 'Anesthesia alert') };

/* the facts the advice is chosen from — every fact keeps the reasons it was set */
function adv8Facts(pid, o = {}) {
  const p = pt(pid), pq = S.db.pq[pid], pa = (pq && pq.ans) || {};
  const a = o.a ? S.db.pac.find(x => x.id === o.a) : S.db.pac.find(x => x.pid === pid);
  const c = o.c ? caseById(o.c) : (S.db.cases.find(x => x.pid === pid && ['booked', 'preop', 'ready'].includes(x.status)) || null);
  const r = (c && c.preop) || {}, ar = (a && a.rec) || {};
  const ros = Object.keys(LISTS.ros).flatMap(k => (r['ros_' + k] || []).filter(x => x !== 'Normal' && x !== 'LMP'));
  const meds = ((r.meds && r.meds.length ? r.meds : p.meds) || []).filter(m => m && m.g);
  const F = {}, set = (k, from, why) => { (F[k] = F[k] || []).push({ from, why }); };
  const dz = v => pqHas(pa, 'dz', v), mg = v => pqHas(pa, 'medGrp', v), rosHas = re => ros.filter(x => re.test(x));
  const fromRos = (k, re) => rosHas(re).forEach(x => set(k, 'pre', x));
  const fromMed = (k, re) => meds.forEach(m => { const d = DRUG[m.g]; if (d && re.test(d.c)) set(k, 'med', `${m.g} (${d.c})`); });
  const PQL = v => { const q = PQ.find(s => s.id === 'dz').q[0].o.find(x => x.v === v); return q ? tx(q) : v; };
  /* conditions */
  if (dz('ht')) set('htn', 'pq', PQL('ht')); fromRos('htn', /^Hypertension|Malignant hypertension/);
  if (dz('dm')) set('dm', 'pq', PQL('dm') + (pa.dmTx ? ` — ${pa.dmTx}` : '')); fromRos('dm', /^Diabetes|Insulin-dependent/);
  fromMed('dm', /insulin|Sulfonylurea|Biguanide|DPP-4|SGLT2|Meglitinide|Thiazolidinedione|Alpha-glucosidase|GLP-1/i);
  if (pa.dmTx === 'insulin') set('insulin', 'pq', T('รักษาเบาหวานด้วยยาฉีดอินซูลิน', 'Diabetes treated with insulin')); fromMed('insulin', /insulin/i); fromRos('insulin', /Insulin-dependent/);
  if (mg('sglt2')) set('sglt2', 'pq', 'SGLT2'); fromMed('sglt2', /SGLT2/);
  if (dz('heart')) set('heart', 'pq', PQL('heart')); fromRos('heart', /Heart failure|MI |Coronary|ischemia|Cardiomyopathy|Valvular|valve|Atrial fibrillation|Congenital heart|Pulmonary hypertension/);
  if (pqHas(pa, 'hrt', 'pm')) set('cied', 'pq', T('มีเครื่องกระตุ้นหัวใจ', 'Has a pacemaker or defibrillator')); fromRos('cied', /pacemaker|ICD|CIED|CRT/i);
  if (mg('anticoag')) set('thin', 'pq', T('ยาต้านการแข็งตัวของเลือด', 'Blood thinner')); if (mg('antiplt')) set('thin', 'pq', T('ยาต้านเกล็ดเลือด', 'Antiplatelet medicine'));
  fromMed('thin', /DOAC|Vitamin K antagonist|LMWH|Heparin|Fondaparinux|P2Y12|Antiplatelet/); fromRos('thin', /^On anticoagulants|^On antiplatelets|on anticoagulation/);
  if (pqHas(pa, 'hrt', 'stent')) set('stent', 'pq', T('ใส่ขดลวดหลอดเลือดหัวใจ', 'Coronary stent')); fromRos('stent', /stent/);
  if (dz('asthma')) set('lung', 'pq', PQL('asthma')); if (dz('copd')) set('lung', 'pq', PQL('copd')); fromRos('lung', /Asthma|COPD|Interstitial|Bronchiectasis/);
  const sb = ar.stopbang || r.stopbang || {}, sbTot = Object.values(sb).reduce((n, v) => n + (+v || 0), 0);
  if (pa.cpap === 'yes') set('osa', 'pq', T('ใช้เครื่อง CPAP', 'Uses CPAP')); if (pa.apnea === 'yes') set('osa', 'pq', T('มีคนเห็นว่าหยุดหายใจขณะหลับ', 'Someone has seen breathing stop during sleep'));
  if (sbTot >= 3) set('osa', ar.stopbang ? 'pac' : 'pre', `STOP-BANG ${sbTot}`); fromRos('osa', /OSA|NIV\/NIPPV/);
  if (pa.cpap === 'yes' || ros.some(x => /NIV\/NIPPV/.test(x))) set('cpap', pa.cpap === 'yes' ? 'pq' : 'pre', 'CPAP');
  if (pa.smoke === 'current') set('smoke', 'pq', T('สูบบุหรี่อยู่', 'Smokes now')); if (r.smoking === 'yes' && r.smokeStatus !== 'ex') set('smoke', 'pre', T('สูบบุหรี่', 'Smoking')); fromRos('smoke', /Heavy smoker/);
  if (pa.alcohol === 'daily') set('alcohol', 'pq', T('ดื่มทุกวัน', 'Drinks every day')); else if (pa.alcohol === 'some') set('alcohol', 'pq', T('ดื่มบ้าง', 'Drinks sometimes'));
  if (r.alcohol === 'yes') set('alcohol', 'pre', T('ดื่มแอลกอฮอล์', 'Alcohol')); fromRos('alcohol', /alcohol/i);
  if (pa.alcohol === 'daily' || ros.some(x => /Alcohol dependence/.test(x))) set('alcDaily', pa.alcohol === 'daily' ? 'pq' : 'pre', T('ดื่มทุกวัน/ติดสุรา', 'Daily drinking or dependence'));
  if (dz('kidney')) set('kidney', 'pq', PQL('kidney')); fromRos('kidney', /kidney|ESRD|dialysis/i);
  if (pa.dialysis === 'yes') set('dialysis', 'pq', T('ฟอกไตอยู่', 'On dialysis')); fromRos('dialysis', /ESRD — on regular dialysis|hemodialysis|peritoneal dialysis/);
  if (dz('blood')) set('anemia', 'pq', PQL('blood')); fromRos('anemia', /anemia|Thalassemia/i);
  try { const an = anemiaOf(p, casePreg(c)); if (an && an.grade) set('anemia', 'pt', `Hb ${an.hb} g/dL`); } catch (e) { /* no result yet */ }
  if (dz('seizure')) set('neuroMeds', 'pq', PQL('seizure')); fromRos('neuroMeds', /Epilepsy|Parkinson|Myasthenia/); fromMed('neuroMeds', /Antiepileptic|Antiparkinson/);
  if (dz('psych')) set('psych', 'pq', PQL('psych')); fromRos('psych', /Depression|Anxiety|Psychosis/); fromMed('psych', /SSRI|SNRI|Antipsychotic|Mood stabilizer|TCA|MAO/);
  if (mg('steroid')) set('steroid', 'pq', T('ยาสเตียรอยด์', 'Steroid medicine')); fromRos('steroid', /Steroid use/); fromMed('steroid', /Glucocorticoid/);
  if (mg('herb')) set('herb', 'pq', pa.herbTxt || T('สมุนไพรหรืออาหารเสริม', 'Herbs or supplements')); fromMed('herb', /Herbal|Supplement/);
  if (pqHas(pa, 'subs', 'kratom') || pqHas(pa, 'subs', 'cannabis') || pqHas(pa, 'subs', 'other')) set('subs', 'pq', (pa.subs || []).filter(x => x !== 'None').join(', '));
  fromRos('subs', /Kratom|Cannabis|Substance/);
  /* the person */
  const age = ageYMD(p.dob).y; if (age >= 65) set('older', 'pt', T(`อายุ ${age} ปี`, `Age ${age}`)); fromRos('older', /^Elderly|^Frailty|Dementia|Delirium/);
  const bmi = typeof bmiOf === 'function' ? bmiOf({ bw: r.bw || pa.bw, ht: r.ht || pa.ht }) : null; if (bmi && bmi >= 30) set('weight', 'pt', `BMI ${Math.round(bmi * 10) / 10}`); fromRos('weight', /Obesity|obesity/);
  (pa.teeth || []).filter(x => x !== 'None').forEach(x => set('teeth', 'pq', ({ loose: T('ฟันโยก', 'Loose teeth'), denture: T('ฟันปลอม', 'Dentures'), crown: T('ครอบฟัน/สะพานฟัน', 'Crowns or bridges') })[x] || x));
  /* anesthesia history and alerts */
  if (pqHas(pa, 'anesProb', 'ponv')) set('ponv', 'pq', T('เคยคลื่นไส้อาเจียนมากหลังผ่าตัด', 'Bad sickness after an earlier operation'));
  const ap = r.apfel || {}, apTot = Object.values(ap).reduce((n, v) => n + (+v || 0), 0); if (apTot >= 3) set('ponv', 'pre', `Apfel ${apTot}`);
  (p.allergies || []).filter(x => x && x.agent).forEach(x => set('allergy', 'pt', `${x.agent}${x.reaction ? ` (${x.reaction})` : ''}`));
  if (pa.allergy === 'yes') set('allergy', 'pq', pa.allergyTxt || T('แจ้งว่ามีประวัติแพ้', 'Reports an allergy'));
  const al = typeof alertsOf === 'function' ? alertsOf(pid) : [];
  al.forEach(x => set(x.type === 'mh' ? 'mh' : x.type === 'da' ? 'da' : 'card', 'al', tx(AL_TYPES[x.type] ? AL_TYPES[x.type].short : '')));
  if (pqHas(pa, 'anesProb', 'diffAirway')) set('da', 'pq', T('เคยใส่ท่อช่วยหายใจยาก', 'Difficult breathing tube before')); if (r.expDA === 'yes') set('da', 'pre', T('คาดว่าใส่ท่อช่วยหายใจยาก', 'Expected difficult airway'));
  if (pqHas(pa, 'anesProb', 'mh') || pa.famAnes === 'yes') set('mh', 'pq', T('ตนเองหรือญาติเคยมีปัญหารุนแรงจากยาดมสลบ', 'A serious reaction to anesthesia in the patient or the family'));
  fromRos('mh', /malignant hyperthermia/i);
  /* the visit */
  const ods = (ar.ods || (a && a.ods)) === 'yes' || (c && isODS(c)); if (ods) set('ods', ar.ods ? 'pac' : 'pre', T('ผ่าตัดแบบวันเดียวกลับ', 'Day surgery'));
  if (c && /RA|block/i.test(r.plan || '') || /RA/.test((a && a.rec && a.rec.tech) || '')) set('block', 'pre', T('วางแผนให้ยาชาเฉพาะส่วน', 'Regional anesthesia planned'));
  if (pa.preg === 'unk') set('preg', 'pq', T('ไม่แน่ใจว่าตั้งครรภ์หรือไม่', 'Not sure whether pregnant'));
  return { p, a, c, r, pa, F, meds, age, ods };
}

/* the advice topics — each: icon, heading, lines (plain words, short), sources. f = the fact that switches it on.
   Medicines with a stop date are NOT repeated here: the medicine table above the topics gives each one its instruction. */
const ADV8 = [
  { k: 'dm', f: 'dm', ic: 'drop', h: L('เบาหวาน', 'Diabetes'), src: ['fbs', 'hypo', 'drugs'], b: [
    L('คุมน้ำตาลให้ดีก่อนผ่าตัด ช่วยลดการติดเชื้อหลังผ่าตัด', 'Good sugar control before surgery lowers the risk of infection afterwards.'),
    L('ถ้ามีเครื่องตรวจน้ำตาลปลายนิ้ว ให้ตรวจเช้าวันผ่าตัด และนำเครื่องมาด้วย', 'If you have a finger-prick meter, check your sugar on the morning of surgery and bring the meter.'),
    L('ระหว่างงดอาหาร ถ้าใจสั่น เหงื่อออก มือสั่น หรือน้ำตาลต่ำกว่า 70: ดื่มน้ำหวานใสหรือน้ำผลไม้ไม่มีกาก ครึ่งแก้ว (คาร์โบไฮเดรต 15 กรัม) ตรวจซ้ำใน 15 นาที และบอกเจ้าหน้าที่ทันทีที่มาถึง', 'While fasting, if you feel shaky, sweaty or your sugar is below 70: drink half a glass of a clear sweet drink or juice without pulp (15 g of sugar), check again after 15 minutes, and tell staff as soon as you arrive.')] },
  { k: 'insulin', f: 'insulin', ic: 'syringe', h: L('ยาฉีดอินซูลิน', 'Insulin'), src: ['drugs'], b: [
    L('ใช้อินซูลินตามขนาดที่เขียนในตารางยาด้านบน ห้ามหยุดเองทั้งหมด', 'Use the insulin dose written in the medicine table above. Do not stop it completely on your own.'),
    L('นำปากกาหรือขวดอินซูลินมาด้วยในวันผ่าตัด', 'Bring your insulin pen or vial on the day of surgery.')] },
  { k: 'sglt2', f: 'sglt2', ic: 'pill', h: L('ยาเบาหวานกลุ่ม SGLT2 (ชื่อยาลงท้ายด้วย "-ฟลอซิน")', 'SGLT2 diabetes medicine (names end in "-flozin")'), src: ['drugs', 'sglt2'], b: [
    L('หยุดหรือใช้ต่อตามที่เขียนในตารางยาด้านบนเท่านั้น', 'Stop or continue exactly as written in the medicine table above.'),
    L('ถ้าคลื่นไส้ อาเจียน ปวดท้อง หายใจเร็ว หรืออ่อนเพลียมาก ก่อนหรือหลังผ่าตัด ให้รีบมาโรงพยาบาล แม้น้ำตาลจะไม่สูง', 'If you feel sick, vomit, have stomach pain, breathe fast or feel very weak before or after surgery, come to hospital quickly, even if your sugar is not high.')] },
  { k: 'htn', f: 'htn', ic: 'pulse', h: L('ความดันโลหิตสูง', 'High blood pressure'), src: ['fbs', 'drugs'], b: [
    L('ใช้ยาความดันตามตารางยาด้านบน ส่วนใหญ่ให้รับประทานตามปกติรวมถึงเช้าวันผ่าตัด', 'Take your blood pressure medicines as the table above says; most are taken as usual, including on the morning of surgery.'),
    L('ถ้ามีเครื่องวัดความดันที่บ้าน วัดและจดค่าไว้ นำมาให้เจ้าหน้าที่ดู', 'If you have a blood pressure monitor at home, write down your readings and bring them.')] },
  { k: 'heart', f: 'heart', ic: 'heart', h: L('โรคหัวใจ', 'Heart condition'), src: ['fbs'], b: [
    L('นำผลตรวจหัวใจ สมุดนัด หรือจดหมายของแพทย์โรคหัวใจมาด้วย', 'Bring your heart test results, appointment book or letters from your heart doctor.'),
    L('ก่อนวันผ่าตัด ถ้าเจ็บแน่นหน้าอก เหนื่อยง่ายขึ้น ขาบวมขึ้น หรือใจสั่นผิดปกติ ให้โทรแจ้งคลินิก', 'Before the day of surgery, if you get chest pain, more breathlessness, more swollen legs or an unusual heartbeat, phone the clinic.')] },
  { k: 'cied', f: 'cied', ic: 'card', h: L('เครื่องกระตุ้นหัวใจหรือเครื่องช็อกไฟฟ้าหัวใจ', 'Pacemaker or defibrillator'), src: ['cied'], b: [
    L('นำบัตรประจำตัวเครื่องมาด้วยทุกครั้ง', 'Always bring the card of your device.'),
    L('แจ้งวันตรวจเครื่องครั้งล่าสุด', 'Tell staff when the device was last checked.')] },
  { k: 'thin', f: 'thin', ic: 'drop', h: L('ยาละลายลิ่มเลือดหรือยาต้านเกล็ดเลือด', 'Blood thinners or antiplatelet medicine'), src: ['drugs'], b: [
    L('หยุดยาตามวันที่เขียนในตารางยาด้านบนเท่านั้น ห้ามหยุดหรือเริ่มเองถ้าไม่ได้เขียนไว้', 'Stop only on the date written in the medicine table above. Do not stop or restart on your own.'),
    L('ถ้าแพทย์ท่านอื่นสั่งให้หยุดต่างจากนี้ ให้โทรถามคลินิกก่อน', 'If another doctor told you something different, phone the clinic before you change anything.')] },
  { k: 'stent', f: 'stent', ic: 'heart', h: L('ใส่ขดลวดหลอดเลือดหัวใจ', 'Coronary stent'), src: ['drugs'], b: [
    L('ห้ามหยุดยาต้านเกล็ดเลือดเอง การหยุดยาเองอาจทำให้ขดลวดอุดตัน', 'Never stop your antiplatelet medicine on your own: the stent can block.')] },
  { k: 'lung', f: 'lung', ic: 'lungs', h: L('หอบหืดหรือโรคปอด', 'Asthma or lung disease'), src: ['rcat'], b: [
    L('นำยาพ่นทุกชนิดมาด้วย และพ่นตามปกติในเช้าวันผ่าตัด', 'Bring all your inhalers and use them as usual on the morning of surgery.'),
    L('ถ้าหอบมากขึ้น ไอมีเสมหะเปลี่ยนสี หรือมีไข้ ก่อนวันผ่าตัด ให้โทรแจ้งคลินิก', 'If your breathing gets worse, your phlegm changes colour or you get a fever before the day, phone the clinic.'),
    L('ฝึกหายใจเข้าลึก ๆ ช้า ๆ และไอออกแรง วันละหลายครั้ง', 'Practise deep slow breaths and strong coughs several times a day.')] },
  { k: 'osa', f: 'osa', ic: 'mask', h: L('นอนกรนหรือหยุดหายใจขณะหลับ', 'Snoring or pauses in breathing during sleep'), src: ['osa'], b: [
    L('บอกเจ้าหน้าที่ทุกครั้งว่านอนกรนหรือหยุดหายใจขณะหลับ', 'Tell every member of staff that you snore or stop breathing in your sleep.'),
    L('หลังผ่าตัด ยาแก้ปวดบางชนิดทำให้ง่วงมาก ญาติควรอยู่ด้วยและปลุกถ้าหายใจไม่สม่ำเสมอ', 'After surgery some pain medicines make you very sleepy; a relative should stay with you and wake you if your breathing is irregular.')] },
  { k: 'cpap', f: 'cpap', ic: 'mask', h: L('เครื่อง CPAP', 'CPAP machine'), src: ['osa'], b: [
    L('นำเครื่อง CPAP และหน้ากากมาด้วย และใช้ทุกครั้งที่นอนหลังผ่าตัด', 'Bring your CPAP machine and mask, and use it whenever you sleep after surgery.')] },
  { k: 'weight', f: 'weight', ic: 'scale', h: L('น้ำหนักตัว', 'Body weight'), src: ['fbs'], b: [
    L('ลดน้ำหนักได้แม้เล็กน้อยก็ช่วยให้คุมน้ำตาล ความดัน และการหายใจได้ดีขึ้น', 'Losing even a little weight helps blood sugar, blood pressure and breathing.')] },
  { k: 'smoke', f: 'smoke', ic: 'x', h: L('บุหรี่', 'Smoking'), src: ['rcat', 'quit'], b: [
    L('หยุดสูบบุหรี่ให้เร็วที่สุด ดีที่สุดคือ 4–8 สัปดาห์ก่อนผ่าตัด แต่หยุดช่วงไหนก็มีประโยชน์ รวมถึงบุหรี่ไฟฟ้า', 'Stop smoking as soon as you can — best 4 to 8 weeks before surgery, but stopping at any time helps. This includes e-cigarettes.'),
    L('ขอความช่วยเหลือเลิกบุหรี่ได้ฟรี โทร 1600', 'Free help to stop smoking: call 1600.'),
    L('ห้ามสูบในวันผ่าตัด', 'Do not smoke on the day of surgery.')] },
  { k: 'alcohol', f: 'alcohol', ic: 'cup', h: L('เครื่องดื่มแอลกอฮอล์', 'Alcohol'), src: ['rcat'], b: [
    L('งดเครื่องดื่มแอลกอฮอล์ 2–8 สัปดาห์ก่อนผ่าตัด', 'Stop drinking alcohol 2 to 8 weeks before surgery.')] },
  { k: 'alcDaily', f: 'alcDaily', ic: 'alert', h: L('ดื่มแอลกอฮอล์ทุกวัน', 'Drinking every day'), src: [], gen: true, b: [
    L('อย่าหยุดดื่มทันทีด้วยตัวเอง อาจมีอาการถอนสุรา ปรึกษาแพทย์เพื่อวางแผนลดอย่างปลอดภัย', 'Do not stop suddenly on your own: you may get withdrawal. Ask your doctor for a safe plan.')] },
  { k: 'kidney', f: 'kidney', ic: 'flask', h: L('โรคไต', 'Kidney disease'), src: ['drugs'], b: [
    L('ห้ามซื้อยาแก้ปวดกลุ่มแก้อักเสบ (NSAIDs) รับประทานเอง', 'Do not buy anti-inflammatory pain medicines (NSAIDs) for yourself.'),
    L('ดื่มน้ำตามที่แพทย์โรคไตกำหนด', 'Drink the amount of fluid your kidney doctor advised.')] },
  { k: 'dialysis', f: 'dialysis', ic: 'drop', h: L('ฟอกไต', 'Dialysis'), src: ['access'], b: [
    L('ฟอกไตตามนัดก่อนวันผ่าตัด และนำตารางฟอกไตมาด้วย', 'Keep your dialysis session before surgery and bring your dialysis schedule.'),
    L('บอกเจ้าหน้าที่ว่าแขนข้างใดมีเส้นฟอกเลือด ห้ามวัดความดันหรือเจาะเลือดแขนข้างนั้น', 'Tell staff which arm has your dialysis access: no blood pressure cuff or needles on that arm.')] },
  { k: 'anemia', f: 'anemia', ic: 'drop', h: L('ภาวะซีด', 'Anemia (low blood count)'), src: ['fbs'], b: [
    L('รับประทานยาบำรุงเลือดตามที่แพทย์สั่งให้ครบ', 'Take any iron tablets you were given, every day.'),
    L('รับประทานอาหารที่มีธาตุเหล็ก เช่น เนื้อสัตว์ ตับ ไข่ ถั่ว และผักใบเขียว', 'Eat iron-rich food: meat, liver, eggs, beans and green leafy vegetables.')] },
  { k: 'neuroMeds', f: 'neuroMeds', ic: 'clock', h: L('ยากันชัก ยาพาร์กินสัน หรือยาโรคกล้ามเนื้ออ่อนแรง', 'Medicines for epilepsy, Parkinson\'s or myasthenia'), src: ['drugs'], b: [
    L('รับประทานตรงเวลาตามปกติ รวมถึงเช้าวันผ่าตัด ห้ามขาดยา', 'Take them on time as usual, including on the morning of surgery. Do not miss a dose.'),
    L('นำยามาด้วย และบอกเวลาที่ต้องรับประทาน', 'Bring the medicines and tell staff the times you take them.')] },
  { k: 'psych', f: 'psych', ic: 'chat', h: L('ซึมเศร้า วิตกกังวล หรือโรคทางจิตเวช', 'Depression, anxiety or another mental health condition'), src: ['fbs'], b: [
    L('รับประทานยาต่อตามปกติ นำยามาด้วย และบอกทีมวิสัญญี', 'Keep taking your medicines, bring them, and tell the anesthesia team.'),
    L('ถ้ากังวลเรื่องผ่าตัด บอกเจ้าหน้าที่ได้ การหายใจช้า ๆ ช่วยให้ผ่อนคลาย', 'If you are worried about the operation, tell us. Slow breathing can help you relax.')] },
  { k: 'steroid', f: 'steroid', ic: 'pill', h: L('ยาสเตียรอยด์', 'Steroid medicine'), src: ['steroid', 'drugs'], b: [
    L('ห้ามหยุดยาสเตียรอยด์เอง รับประทานตามปกติรวมถึงเช้าวันผ่าตัด', 'Never stop steroid medicine on your own. Take it as usual, including on the morning of surgery.'),
    L('บอกทีมวิสัญญีชื่อยาและขนาดที่ใช้', 'Tell the anesthesia team the name and dose.')] },
  { k: 'herb', f: 'herb', ic: 'bowl', h: L('สมุนไพรและอาหารเสริม', 'Herbs and supplements'), src: ['drugs'], b: [
    L('นำสมุนไพรและอาหารเสริมทุกชนิดมาให้ดู และหยุดตามที่เขียนในตารางยา', 'Bring all your herbs and supplements to show us, and stop them as the medicine table says.')] },
  { k: 'subs', f: 'subs', ic: 'lock', h: L('กระท่อม กัญชา หรือสารอื่น', 'Kratom, cannabis or other substances'), src: [], gen: true, b: [
    L('บอกทีมวิสัญญีตามจริง ข้อมูลนี้เป็นความลับ และช่วยให้เลือกยาได้ปลอดภัย', 'Tell the anesthesia team honestly. This is kept private and helps us choose safe medicines.')] },
  { k: 'older', f: 'older', ic: 'users', h: L('ผู้สูงอายุ: ป้องกันอาการสับสนหลังผ่าตัด', 'Older people: preventing confusion after surgery'), src: ['brain'], b: [
    L('นำแว่นตา เครื่องช่วยฟัง และฟันปลอม (ใส่กล่องเขียนชื่อ) มาด้วย เพื่อใช้ทันทีหลังผ่าตัด', 'Bring your glasses, hearing aids and dentures (in a box with your name) so you can have them back straight after surgery.'),
    L('ให้ญาติที่คุ้นเคยมาด้วยและอยู่เป็นเพื่อนเมื่อทำได้', 'Bring a familiar relative who can stay with you when possible.'),
    L('หลังผ่าตัดอาจสับสนได้ชั่วคราว ญาติช่วยบอกวัน เวลา และสถานที่ และแจ้งพยาบาลถ้าสับสนมากขึ้น', 'Some people are confused for a short time after surgery. Relatives can remind you of the day, time and place, and tell the nurse if confusion gets worse.'),
    L('ลุกนั่งและเดินให้เร็วที่สุดเมื่อแพทย์อนุญาต', 'Sit up and walk as soon as you are allowed.')] },
  { k: 'teeth', f: 'teeth', ic: 'alert', h: L('ฟันโยก ฟันปลอม หรือครอบฟัน', 'Loose teeth, dentures or crowns'), src: ['fbs'], b: [
    L('ถ้ามีฟันโยก ไปพบทันตแพทย์ก่อนผ่าตัด', 'If you have loose teeth, see a dentist before surgery.'),
    L('ถอดฟันปลอมก่อนเข้าห้องผ่าตัด และบอกเจ้าหน้าที่ว่ามีครอบฟันหรือสะพานฟัน', 'Take out dentures before going to theatre, and tell staff about crowns or bridges.')] },
  { k: 'ponv', f: 'ponv', ic: 'drop', h: L('เคยคลื่นไส้อาเจียนหลังผ่าตัด', 'Sickness after earlier surgery'), src: [], gen: true, b: [
    L('ทีมวิสัญญีจะให้ยาป้องกันอาการคลื่นไส้ บอกพยาบาลทันทีถ้าคลื่นไส้', 'The anesthesia team will give medicine to prevent sickness. Tell the nurse at once if you feel sick.')] },
  { k: 'allergy', f: 'allergy', ic: 'alert', h: L('ประวัติแพ้', 'Allergies'), src: ['alert'], list: true, b: [
    L('นำบัตรแพ้ยามาด้วย และบอกเจ้าหน้าที่ทุกคนที่ให้ยา', 'Bring your allergy card and tell everyone who gives you medicine.')] },
  { k: 'da', f: 'da', ic: 'airway', h: L('ใส่ท่อช่วยหายใจยาก', 'Difficult breathing tube'), src: ['alert'], b: [
    L('นำบัตรหรือจดหมายแจ้งเตือนทางวิสัญญีมาทุกครั้งที่ผ่าตัดหรือทำหัตถการ', 'Bring your anesthesia alert card or letter every time you have an operation or a procedure.')] },
  { k: 'mh', f: 'mh', ic: 'flame', h: L('ไข้สูงรุนแรงจากยาดมสลบ (ตนเองหรือญาติ)', 'Serious high fever with anesthesia (you or your family)'), src: ['alert'], b: [
    L('บอกทุกครั้งที่ผ่าตัด ทำฟัน หรือได้รับยาระงับความรู้สึก ทีมจะใช้ยาที่ปลอดภัยสำหรับท่าน', 'Tell staff every time you have surgery, dental treatment or anesthesia. The team will use medicines that are safe for you.'),
    L('นำบัตรแจ้งเตือนทางวิสัญญีมาด้วย', 'Bring your anesthesia alert card.')] },
  { k: 'card', f: 'card', ic: 'card', h: L('มีการแจ้งเตือนทางวิสัญญี', 'You have an anesthesia alert'), src: ['alert'], b: [
    L('นำบัตรแจ้งเตือนทางวิสัญญีมาด้วยทุกครั้ง', 'Always bring your anesthesia alert card.')] },
  { k: 'preg', f: 'preg', ic: 'user', h: L('อาจตั้งครรภ์', 'Could be pregnant'), src: [], gen: true, b: [
    L('ถ้าประจำเดือนมาช้าหรืออาจตั้งครรภ์ บอกเจ้าหน้าที่ก่อนผ่าตัด', 'If your period is late or you could be pregnant, tell staff before surgery.')] }
];
const ADV8_K = Object.fromEntries(ADV8.map(x => [x.k, x]));

/* the model of one sheet: facts → topics (with reasons), checklist, fasting and medicines */
function adv8Model(pid, o = {}) {
  const fx = adv8Facts(pid, o), off = o.off || {}, topics = ADV8.filter(t => fx.F[t.f]).map(t => ({ ...t, why: fx.F[t.f], on: !off[t.k] }));
  const has = k => topics.some(t => t.k === k && t.on);
  const allergyList = (fx.F.allergy || []).filter(w => w.from === 'pt').map(w => w.why);
  const bring = [
    { k: 'id', ic: 'card', l: L('บัตรประชาชนและบัตรนัด', 'ID card and appointment card') },
    { k: 'meds', ic: 'pill', l: L('ยาทุกชนิดที่ใช้ประจำ ใส่ถุงพร้อมฉลาก', 'All your regular medicines, in their labelled packs') },
    has('lung') && { k: 'inh', ic: 'lungs', l: L('ยาพ่น', 'Inhalers') },
    has('cpap') && { k: 'cpap', ic: 'mask', l: L('เครื่อง CPAP และหน้ากาก', 'CPAP machine and mask') },
    has('dm') && { k: 'meter', ic: 'drop', l: L('เครื่องตรวจน้ำตาลปลายนิ้ว', 'Blood sugar meter') },
    has('insulin') && { k: 'ins', ic: 'syringe', l: L('ปากกาหรือขวดอินซูลิน', 'Insulin pen or vial') },
    has('cied') && { k: 'ciedc', ic: 'card', l: L('บัตรเครื่องกระตุ้นหัวใจ', 'Pacemaker / defibrillator card') },
    (has('allergy') || has('da') || has('mh') || has('card')) && { k: 'alert', ic: 'alert', l: L('บัตรแพ้ยาหรือบัตรแจ้งเตือนทางวิสัญญี', 'Allergy card or anesthesia alert card') },
    has('heart') && { k: 'heart', ic: 'heart', l: L('ผลตรวจหรือจดหมายของแพทย์โรคหัวใจ', 'Heart results or letters') },
    has('dialysis') && { k: 'dial', ic: 'calendar', l: L('ตารางฟอกไต', 'Dialysis schedule') },
    has('older') && { k: 'aids', ic: 'eye', l: L('แว่นตา เครื่องช่วยฟัง ฟันปลอม (กล่องเขียนชื่อ)', 'Glasses, hearing aids, dentures (box with your name)') }
  ].filter(Boolean);
  const dayOf = [
    L('อาบน้ำ สระผม และแปรงฟันได้ตามปกติ', 'Shower, wash your hair and brush your teeth as usual.'),
    L('ล้างยาทาเล็บ ไม่แต่งหน้า ถอดเครื่องประดับ คอนแทคเลนส์ และฟันปลอม ฝากญาติไว้', 'Remove nail varnish and make-up. Leave jewellery at home; take out contact lenses and dentures and give them to a relative.'),
    L('ใส่เสื้อผ้าที่สวมใส่ง่าย', 'Wear loose, easy clothes.')
  ];
  return { ...fx, topics, bring, dayOf, allergyList, ins: o.ins || (typeof insDraft === 'function' ? insDraft(pid, fx.c ? fx.c.id : '') : null) };
}
const adv8Stale = (today = TODAY) => (new Date(today + 'T12:00:00') - new Date(ADV8_REVIEW.last + 'T12:00:00')) / 864e5 > ADV8_REVIEW.everyDays;

/* ---------- the sheet (rendered in the language chosen for print: S.plang is set while it is built) ---------- */
function adv8SheetHTML(m) {
  const lang = S.plang || S.lang, p = m.p, d = m.ins;
  const box = (k, ic, title, body) => `<section class="a8-s" data-a8="${k}"><h2>${ico(ic)}<span>${esc(title)}</span></h2>${body}</section>`;
  const li = (ic, txt, cls) => `<li class="a8-li${cls ? ' ' + cls : ''}">${ico(ic)}<span>${txt}</span></li>`;
  const tick = txt => `<li class="a8-tk"><span class="a8-box" aria-hidden="true"></span><span>${esc(txt)}</span></li>`;
  let when = '', fast = '', meds = '';
  if (d) {
    const tm = insTimes(d), clk = x => esc(insClock(x, d));
    when = `<ul class="a8-when">${li('calendar', `<b>${esc(insDateText(d.date, lang))}</b>`)}${li('home', esc(pu('insArrive', { t: d.arrive })), 'big')}${li('clock', esc(pu('insSched', { t: d.sched })))}</ul>`;
    const lines = tm.glp ? [['meal', pu('insGlpSolid', { t: '§1' }), tm.solid], ['cup', pu('insGlpSweet', { t: '§1' }), tm.sweet], ['cup', pu('insGlpClear', { t: '§1' }), tm.clear]]
      : [['meal', pu('insHeavy', { t: '§1' }), tm.heavy], ['bowl', pu('insLight', { t: '§1' }), tm.light], ...(d.f.child ? [['baby', pu('insBreast', { t: '§1' }), tm.breast]] : []), ['cup', pu('insClear', { t: '§1' }), tm.clear]];
    fast = box('fast', 'cup', pu('insFastH'), `${tm.glp ? `<p class="a8-note">${esc(pu('insGlpNote'))}</p>` : ''}<ul class="a8-ul">${lines.map(([ic, s, at]) => li(ic, esc(s).replace('§1', `<b class="a8-t">${clk(at)}</b>`))).join('')}${li('x', esc(pu('insNothing', { t: '§1' })).replace('§1', `<b class="a8-t">${clk(tm.clear)}</b>`), 'stop')}</ul>
      ${typeof fast7SVG === 'function' ? `<div class="a8-fig">${fast7SVG(d, { lang })}</div>` : ''}<p class="a8-note">${esc(pu('insDrinkOk'))}</p>`);
    const grp = { take: [], hold: [], stop: [], ask: [] };
    d.meds.forEach(x => { const nm = insMedName(x, lang); if (x.a === 'cont') grp.take.push(nm); else if (x.a === 'holdAM' || x.a === 'nil') grp.hold.push(nm); else if (x.a === 'stop' || x.a === 'hold24') grp.stop.push(`${nm} — ${pu('insMedFrom', { d: insDateText(ymd(addDay(new Date(d.date + 'T12:00:00'), -(x.a === 'hold24' ? 1 : Math.max(1, x.d)))), lang) })}`); else grp.ask.push(nm); });
    const mg = (ic, key, list, cls) => list.length ? `<div class="a8-mg ${cls}"><p class="a8-mgh">${ico(ic)}<span>${esc(pu(key))}</span></p><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
    meds = box('meds', 'pill', pu('insMedH'), (d.meds.length ? mg('check', 'insMedCont', grp.take, 'take') + mg('clock', 'insMedHold', grp.hold, 'hold') + mg('x', 'insMedStop', grp.stop, 'stop') + mg('chat', 'insMedAsk', grp.ask, 'ask') : `<p>${esc(pu('insMedNone'))}</p>`) + `<p class="a8-note">${esc(pu('insMedNote'))}</p>`);
  }
  const tops = m.topics.filter(t => t.on);
  const topic = t => `<div class="a8-tp" data-a8t="${t.k}"><h3>${ico(t.ic)}<span>${esc(tx(t.h))}</span></h3><ul>${t.b.map(x => `<li>${esc(tx(x))}</li>`).join('')}${t.list && m.allergyList.length ? `<li><b>${T('สิ่งที่แพ้', 'You are allergic to')}:</b> ${esc(m.allergyList.join(', '))}</li>` : ''}</ul></div>`;
  const refs = [...new Set(tops.flatMap(t => t.src).concat(d ? ['rcat', 'drugs'] : []))].filter(k => ADV8_SRC[k]);
  const op = (m.r && m.r.op) || (m.c && m.c.surgeonOp) || (m.a && m.a.op) || '';
  return `<article class="a8-sheet" lang="${ptTag(lang)}">
    <header class="a8-h"><h1>${ico('clipok')}<span>${T('คำแนะนำการเตรียมตัวก่อนผ่าตัด', 'Getting ready for your operation')}</span></h1>
      <p class="a8-who"><b>${esc(lang === 'th' ? `${p.prefix}${p.fname} ${p.lname}` : p.en)}</b> <span>HN ${esc(p.hn)}</span>${op ? `<br><span>${T('การผ่าตัด', 'Operation')}: ${esc(op)}</span>` : ''}</p></header>
    ${when}${fast}${meds}
    ${tops.length ? box('you', 'user', T('คำแนะนำเฉพาะสำหรับท่าน', 'Advice for you'), `<div class="a8-tps">${tops.map(topic).join('')}</div>`) : ''}
    ${box('bring', 'bag', T('สิ่งที่ต้องนำมาในวันผ่าตัด', 'What to bring on the day'), `<ul class="a8-tks">${m.bring.map(x => tick(tx(x.l))).join('')}</ul>`)}
    ${box('dayof', 'calendar', T('เช้าวันผ่าตัด', 'On the morning of surgery'), `<ul class="a8-ul">${m.dayOf.map(x => li('dot', esc(tx(x)))).join('')}${li('x', esc(pu('insSmoke')))}${li('call', esc(pu('insSick')))}</ul>`)}
    ${m.ods ? box('home', 'home', pu('insHomeH'), `<ul class="a8-ul">${li('users', esc(pu('insEscort')))}${li('car', esc(pu('ins24h')))}${m.topics.some(t => t.k === 'block') || (m.F.block) ? li('alert', esc(pu('insNumb'))) : ''}</ul>`) : ''}
    ${box('call', 'call', pu('insCallH'), `<ul class="a8-ul">${['insCall1', 'insCall2', 'insCall3', 'insCall4'].map(k => li('dot', esc(pu(k)))).join('')}</ul><p class="a8-emerg">${ico('alert')}<span>${esc(pu('insEmerg'))}</span></p><p class="a8-phone">${ico('call')}<span>${esc(pu('insPhone', { n: INS_PHONE }))}</span></p>`)}
    <footer class="a8-f"><p>${T(`จัดทำ ${insDateText(TODAY, lang)} · เนื้อหาทบทวนล่าสุด ${insDateText(ADV8_REVIEW.last, lang)} · ระบบต้นแบบ ข้อมูลสมมติ`, `Prepared ${insDateText(TODAY, lang)} · content last reviewed ${insDateText(ADV8_REVIEW.last, lang)} · prototype, fictitious data`)}</p>
      ${refs.length ? `<p>${T('อ้างอิง', 'Sources')}: ${refs.map((k, i) => `${i + 1}) ${esc(tx(ADV8_SRC[k].l))}`).join(' ')}</p>` : ''}</footer></article>`;
}
/* the sheet in a given language (th | en) without changing the staff screen */
function adv8Render(m, lang) {
  const keep = S.plang; ptInstall(); S.plang = lang === 'en' ? 'en' : 'th';
  try { return adv8SheetHTML(m); } finally { S.plang = keep; }
}

/* ---------- staff page: choose, see why, print / save as PDF ---------- */
const adv8Key = q => `${q.pid}|${q.a || ''}|${q.c || ''}`;
V.prepAdv = q => {
  const p = pt(q.pid); if (!p) return `<p class="empty-msg">${T('ไม่พบผู้ป่วย', 'Patient not found')}</p>`;
  const st = (S.adv8 = S.adv8 && S.adv8.key === adv8Key(q) ? S.adv8 : { key: adv8Key(q), off: {}, lang: 'th' });
  const m = adv8Model(q.pid, { a: q.a, c: q.c, off: st.off });
  const back = q.a ? `<a href="#" data-go="pacItem" data-id="${esc(q.a)}">${T('กลับไปการประเมินที่คลินิก', 'Back to the clinic assessment')}</a>` : m.c ? `<a href="#" data-go="case" data-id="${m.c.id}" data-tab="preop">${T('กลับไปแบบประเมินก่อนผ่าตัด', 'Back to the pre-operative assessment')}</a>` : '';
  const why = t => t.why.map(w => `${esc(tx(ADV8_FROM[w.from]))}: ${esc(w.why)}`).join(' · ');
  const srcs = t => t.src.length ? t.src.map(k => `${esc(tx(ADV8_SRC[k].l))} <span class="pill srcmark">${esc(tx(ADV8_READ[String(ADV8_SRC[k].read)]))}</span>`).join('<br>') : `<span class="pill srcmark">${esc(tx(ADV8_READ.false))}</span>`;
  const sources = [!S.db.pq[q.pid] && T('ผู้ป่วยยังไม่ได้ตอบแบบสอบถาม', 'The patient has not answered the questionnaire'), !m.c && T('ยังไม่มีการจองผ่าตัด: วันและเวลางดอาหารเป็นค่าตัวอย่าง (พรุ่งนี้ 09:00) — แก้ได้ในหน้าต่าง "คำแนะนำก่อนผ่าตัดถึงผู้ป่วย"', 'No booking yet: the day and fasting times are an example (tomorrow 09:00)')].filter(Boolean);
  return `<div class="crumbs">${back}</div>${patientBanner(p, m.c)}
    <div class="a8-ws"><section class="a8-ctl" aria-label="${T('ตั้งค่าใบคำแนะนำ', 'Sheet settings')}">
      <h2>${ico('print')}${T('ใบคำแนะนำการเตรียมตัว (พิมพ์หรือบันทึกเป็น PDF)', 'Preparation advice (print or save as PDF)')}</h2>
      ${adv8Stale() ? `<p class="ds bad small" role="note">${ico('alert')} ${T(`เนื้อหาทบทวนล่าสุด ${fmtDate(ADV8_REVIEW.last)} เกินรอบทบทวนรายเดือนแล้ว — ตรวจกับแนวทางล่าสุดก่อนใช้`, `Content last reviewed ${fmtDate(ADV8_REVIEW.last)} — past its monthly review; check against current guidance before use`)}</p>` : `<p class="small muted">${T(`เนื้อหาทบทวนล่าสุด ${fmtDate(ADV8_REVIEW.last)} (ทบทวนทุกเดือน)`, `Content last reviewed ${fmtDate(ADV8_REVIEW.last)} (reviewed monthly)`)}</p>`}
      ${sources.map(x => `<p class="small bad-t">${ico('info')} ${esc(x)}</p>`).join('')}
      <fieldset class="a8-lang"><legend>${T('ภาษาของใบคำแนะนำ', 'Language of the sheet')}</legend>${[['th', 'ไทย'], ['en', 'English']].map(([v, l]) => `<label class="al-ck"><input type="radio" name="a8-lang" value="${v}" data-a8lang${st.lang === v ? ' checked' : ''}> ${l}</label>`).join('')}
        <p class="small muted">${T('หัวข้อคำแนะนำใหม่มีเฉพาะภาษาไทยและอังกฤษ — ภาษาอื่นต้องให้เจ้าของภาษาตรวจก่อน สำหรับเวลางดอาหารและยาใน 14 ภาษาใช้ "คำแนะนำก่อนผ่าตัดถึงผู้ป่วย"', 'The advice topics exist in Thai and English only — other languages need native-speaker review first. For fasting and medicines in 14 languages use the instruction link.')}</p></fieldset>
      <fieldset class="a8-pick"><legend>${T(`หัวข้อที่ระบบเลือกจากข้อมูลของผู้ป่วย (${m.topics.length})`, `Topics chosen from this patient's data (${m.topics.length})`)}</legend>
        ${m.topics.length ? m.topics.map(t => `<div class="a8-pi"><label class="al-ck"><input type="checkbox" data-a8off="${t.k}"${t.on ? ' checked' : ''}> ${ico(t.ic)}<b>${esc(tx(t.h))}</b></label>
          <p class="small"><span class="muted">${T('เพราะ', 'Because')}:</span> ${why(t)}</p><details class="small"><summary>${T('แหล่งอ้างอิง', 'Sources')}</summary><p>${srcs(t)}</p></details></div>`).join('')
          : `<p class="muted small">${T('ไม่พบโรคประจำตัวหรือผลการประเมินที่ต้องให้คำแนะนำเพิ่ม — ใบคำแนะนำจะมีเฉพาะเวลา ยา และสิ่งที่ต้องนำมา', 'No condition or finding needs extra advice — the sheet will hold the times, medicines and what to bring.')}</p>`}
        <p class="small muted">${T('เอาเครื่องหมายออกถ้าหัวข้อไม่ตรงกับผู้ป่วย (เช่น ข้อมูลในแบบสอบถามไม่ถูกต้อง) แล้วแก้ข้อมูลต้นทางด้วย', 'Untick a topic that does not fit the patient (for example a wrong questionnaire answer) and correct the source data too.')}</p></fieldset>
      <div class="btnrow"><button class="btn pri" data-act="adv8Print">${ico('print')}${T('พิมพ์ / บันทึกเป็น PDF', 'Print / save as PDF')}</button>${typeof insOpen === 'function' && canGiveIns() ? `<button class="btn ghost" data-act="insOpen" data-pid="${p.id}" data-cid="${m.c ? m.c.id : ''}">${ico('qr')}${T('ลิงก์คำแนะนำ 14 ภาษา', 'Instruction link, 14 languages')}</button>` : ''}</div>
      <p class="small muted">${T('ในหน้าต่างพิมพ์ เลือกเครื่องพิมพ์ขาวดำ หรือเลือก "บันทึกเป็น PDF" ที่ปลายทาง ขนาด A4', 'In the print dialog choose the black-and-white printer, or "Save as PDF" as the destination, A4.')}</p>
    </section>
    <section class="a8-prev" aria-label="${T('ตัวอย่างใบคำแนะนำ', 'Preview of the sheet')}"><div class="a8-paper" id="a8-paper">${adv8Render(m, st.lang)}</div></section></div>`;
};
/* printing: the sheet is copied to a top-level box and everything else is hidden by the print style (html.pr-a8) */
function adv8PrintPrep() {
  const paper = $('#a8-paper'); if (!paper) return null;
  let pr = $('#a8-print'); if (!pr) { pr = document.createElement('div'); pr.id = 'a8-print'; document.body.appendChild(pr); }
  pr.innerHTML = paper.innerHTML; document.documentElement.classList.add('pr-a8');
  return () => { document.documentElement.classList.remove('pr-a8'); pr.innerHTML = ''; };
}
function adv8Print() {
  const undo = adv8PrintPrep(); if (!undo) return;
  const done = () => { undo(); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done);
  const q = S.route.p || {}, p = pt(q.pid); if (p) addLog('ins', L(`พิมพ์ใบคำแนะนำการเตรียมตัวให้ HN ${p.hn}`, `Printed the preparation advice for HN ${p.hn}`));
  window.print(); setTimeout(done, 1500);
}
Object.assign(ACTS, { adv8Print: () => adv8Print() });
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.closest || !S.adv8 || S.route.v !== 'prepAdv') return;
  if (t.matches('[data-a8off]')) { if (t.checked) delete S.adv8.off[t.dataset.a8off]; else S.adv8.off[t.dataset.a8off] = 1; }
  else if (t.matches('[data-a8lang]')) S.adv8.lang = t.value; else return;
  const q = S.route.p || {}, m = adv8Model(q.pid, { a: q.a, c: q.c, off: S.adv8.off }), paper = $('#a8-paper'); if (paper) paper.innerHTML = adv8Render(m, S.adv8.lang);
});
/* the button, on the clinic visit and in the patient banner */
const adv8Btn = (pid, o = {}) => isAnes() ? `<button class="btn ${o.cls || 'sm ghost'}" data-go="prepAdv" data-pid="${pid}"${o.a ? ` data-a="${esc(o.a)}"` : ''}${o.c ? ` data-c="${esc(o.c)}"` : ''}>${ico('print')}${T('ใบคำแนะนำเตรียมตัว (PDF)', 'Preparation advice (PDF)')}</button>` : '';
if (typeof V6_ROUTE_SYS !== 'undefined') V6_ROUTE_SYS.prepAdv = '*or';
const V8_HOOKS = () => ({ ADV8, ADV8_K, ADV8_SRC, ADV8_READ, ADV8_REVIEW, ADV8_FROM, adv8Facts, adv8Model, adv8Render, adv8Stale, adv8PrintPrep });
