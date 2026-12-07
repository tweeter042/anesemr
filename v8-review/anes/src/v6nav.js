/* ===== v6 — Navigation for the new systems, seeding, patient-header buttons, test hooks ===== */
/* which system a v6 page belongs to ('*name' = the page opens inside whatever system is already open, or in that system when none is) */
const V6_ROUTE_SYS = { results: 'data', resultsPt: '*data', alerts: 'data', blood: 'or', followup: 'or', incidents: 'qs', incident: 'qs', indicators: 'qs', readiness: 'qs', cdrugs: 'qs', logbook: 'edu', crisis: '*qs', riskSum: '*or' };
Object.assign(PAGE_ICON, { incident: 'alert' });
SYSTEMS.qs = { grp: 'qs', ic: 'shield', home: 'incidents', lv: [...ANES_LV, 'admin'], l: L('คุณภาพและความปลอดภัย', 'Quality and safety'), s: L('คุณภาพ', 'Quality'),
  d: L('ทะเบียนอุบัติการณ์ ตัวชี้วัดคุณภาพ การตรวจความพร้อมประจำวัน บัญชียาเสพติด และคู่มือภาวะวิกฤต', 'Incident registry, quality indicators, daily readiness checks, the controlled-drug register and the crisis manual'),
  nav: [{ v: 'incidents', l: L('ทะเบียนอุบัติการณ์', 'Incident registry'), ic: 'alert', match: ['incident'], badge: () => S.db.inc.filter(x => x.status === 'new').length }, { v: 'indicators', l: L('ตัวชี้วัดคุณภาพ', 'Quality indicators'), ic: 'chartl' },
    { v: 'readiness', l: L('ตรวจความพร้อมประจำวัน', 'Daily readiness checks'), ic: 'clipok', badge: () => rdOpenFaults().length, bad: true }, { v: 'cdrugs', l: L('บัญชียาเสพติด', 'Controlled-drug register'), ic: 'lock', badge: () => cdOpenCount(), bad: true }, { v: 'crisis', l: L('คู่มือภาวะวิกฤต', 'Crisis manual'), ic: 'bolt' }],
  stat: db => [[(db.inc || []).filter(x => x.status === 'new').length, L('อุบัติการณ์รอทบทวน', 'incidents waiting for review')], [(db.inc || []).filter(x => x.status === 'mm').length, L('เรื่องเข้าประชุม M&M', 'cases for the M&M conference')]] };
SYSTEMS.edu = { grp: 'qs', ic: 'cap', home: 'logbook', lv: [...ANES_LV, 'admin'], l: L('การฝึกอบรม', 'Training'), s: L('ฝึกอบรม', 'Training'),
  d: L('สมุดประสบการณ์ของแพทย์ประจำบ้านและนักเรียนวิสัญญีพยาบาล นับจากบันทึกผู้ป่วย พร้อม EPA และการรับรองโดยอาจารย์', 'Logbook of residents and student nurse anesthetists, counted from the case records, with EPAs and supervisor sign-off'),
  nav: [{ v: 'logbook', l: L('สมุดประสบการณ์', 'Logbook'), ic: 'cap' }],
  stat: db => [[(db.users || []).filter(u => u.active && ['resident', 'student'].includes(u.level)).length, L('ผู้ฝึกอบรม', 'trainees')], [LB_ITEMS.length, L('หัวข้อประสบการณ์', 'experience items')]] };
SYSTEMS.data = { grp: 'data', ic: 'flask', home: 'results', lv: [...ANES_LV, 'admin'], l: L('ฐานข้อมูลผู้ป่วย', 'Patient database'), s: L('ฐานข้อมูล', 'Database'),
  d: L('ผล lab, chest X-ray, EKG และ imaging พร้อมภาพและแนวโน้ม', 'Laboratory results, chest X-rays, EKGs and imaging, with pictures and trends'),
  nav: [{ v: 'results', l: L('ฐานข้อมูลผลตรวจ', 'Results database'), ic: 'flask', match: ['resultsPt'] }, { v: 'alerts', l: L('ทะเบียนการแจ้งเตือนทางวิสัญญี', 'Anesthesia alert registry'), ic: 'card' }],
  stat: db => [[Object.values(db.res || {}).filter(l => l.length).length, L('ผู้ป่วยที่มีผลตรวจ', 'patients with results')], [(db.alerts || []).filter(a => a.status === 'active').length, L('การแจ้งเตือนทางวิสัญญี', 'anesthesia alerts')]] };
SYSTEMS.data.d = L('ผล lab, chest X-ray, EKG และ imaging พร้อมภาพและแนวโน้ม และทะเบียนการแจ้งเตือนทางวิสัญญี', 'Laboratory results, chest X-rays, EKGs and imaging with pictures and trends, and the anesthesia alert registry');
SYSTEMS.or.nav.push({ v: 'crisis', l: L('คู่มือภาวะวิกฤต', 'Crisis manual'), ic: 'bolt' }, { v: 'blood', l: L('ความพร้อมของเลือด', 'Blood readiness'), ic: 'drop' }, { v: 'followup', l: L('ติดตามหลังผ่าตัด (ผู้ป่วยตอบเอง)', 'Post-op follow-up (by the patient)'), ic: 'call', badge: () => fuNeedCall().length, bad: true });
SYS_GROUPS.splice(SYS_GROUPS.findIndex(g => g.k === 'ext'), 0, { k: 'data', l: L('ข้อมูลผู้ป่วย', 'Patient data') });
SYS_GROUPS.splice(SYS_GROUPS.findIndex(g => g.k === 'ext'), 0, { k: 'qs', l: L('คุณภาพ ความปลอดภัย และการฝึกอบรม', 'Quality, safety and training') });
SHARED_VIEWS.push('resultsPt', 'proposals');
HELP_NAV.splice(HELP_NAV.length - 1, 0, { v: 'proposals', l: L('ข้อเสนอระบบถัดไป', 'Proposals for what comes next'), ic: 'bulb' });

/* sources of the v6 systems, for the reference page (Thai first, then international). What could not be opened is said in the change log. */
const SOURCES_V6 = {
  data: { l: L('ฐานข้อมูลผลตรวจ ความพร้อมของเลือด และทะเบียนการแจ้งเตือน (v6)', 'Results database, blood readiness and the alert registry (v6)'), s: [
    'โรงพยาบาลหางดง. แนวทางการรายงานค่าวิกฤตทางห้องปฏิบัติการ SD-LAB-148 แก้ไขครั้งที่ 3 (17 ก.ย. 2567) — ตัวอย่างขั้นตอนของห้องปฏิบัติการไทย: ตรวจซ้ำ โทรแจ้งทันที ลงทะเบียน แจ้งแพทย์ (ช่วงอ้างอิงและค่าวิกฤตในระบบนี้เป็นตัวอย่าง แต่ละห้องปฏิบัติการกำหนดเอง)',
    ...SOURCES_BLOOD.map(x => x.t + (x.u ? ' ' + x.u : '')),
    'Australian Red Cross Lifeblood. Maximum surgical blood order schedule (MSBOS) — units typically needed by 80–90 % of patients likely to be transfused; prefer group and screen where possible.',
    'ภาควิชาวิสัญญีวิทยา คณะแพทยศาสตร์ศิริราชพยาบาล. แนวปฏิบัติ AS-00-4-008-05 (anaphylaxis: จดหมายให้ผู้ป่วยถือไว้ ส่งคลินิกภูมิแพ้), AS-00-4-022-03 (MH: บัตร/ประวัติติดตัว คำปรึกษาครอบครัว), AS-00-4-017-02 (ทางเดินหายใจยาก: บันทึกและป้ายข้อมือ)',
    'Koenig HM. APSF Newsletter 2010 — written notification of a difficult airway for the patient: airway examination, what was tried, what worked and what did not; original to the patient, copies to the surgeon, the primary-care doctor and the record.'] },
  pt: { l: L('คำแนะนำก่อนผ่าตัดและการติดตามหลังผ่าตัดโดยผู้ป่วย (v6)', 'Instructions before surgery and follow-up by the patient (v6)'), s: [
    'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางการงดน้ำและอาหารก่อนการระงับความรู้สึก พ.ศ. 2564. วิสัญญีสาร 2564;47(4):380–387 — น้ำใส 2 ชม. นมแม่ 4 ชม. นมผง/อาหารเบา 6 ชม. อาหารมื้อหลักหรืออาหารมัน 8 ชม.',
    'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับคลินิกประเมินและเตรียมความพร้อมผู้ป่วยก่อนการระงับความรู้สึกฯ (ODS/MIS). วิสัญญีสาร 2564;47(4):388–394 — ยาที่รับประทานต่อและยาที่งดเช้าวันผ่าตัด ข้อห้ามใน 24 ชั่วโมงหลังผ่าตัด และอาการที่ต้องติดต่อโรงพยาบาล (ปวดมากขึ้น อาเจียนจนกินไม่ได้ ปัสสาวะไม่ออก เลือดซึมผ้าปิดแผล)',
    'กระทรวงสาธารณสุข. รายละเอียดตัวชี้วัด พ.ศ. 2566 — นิยาม one day surgery: จำหน่ายภายใน 2–24 ชั่วโมงหลังรับไว้',
    'วารสารกรมการแพทย์ 2564 (การศึกษา ODS โรงพยาบาลบุรีรัมย์) — ติดตามทางโทรศัพท์ภายใน 24 ชั่วโมงหลังจำหน่ายโดยพยาบาล ODS',
    'ประกาศโรงพยาบาลศิริราช 6/2569 (30 มิ.ย. 2569) ตรงกับ SPAQI 2025 (ใช้อยู่แล้วในตารางยาของระบบ) — ผู้ใช้ยากลุ่ม GLP-1 RA: งดอาหารแข็ง 24 ชม. เครื่องดื่มใสมีน้ำตาลได้ถึง 8 ชม. ชนิดอื่นได้ถึง 4 ชม. ก่อนระงับความรู้สึก'] },
  qs: { l: L('อุบัติการณ์ ตัวชี้วัด การตรวจความพร้อม ยาเสพติด และสมุดประสบการณ์ (v6)', 'Incidents, indicators, readiness checks, controlled drugs and the logbook (v6)'), s: [
    'Punjasawadwong Y, Sriraj W, Charuluxananan S, et al. Perioperative and Anesthetic Adverse Events in Thailand (PAAd Thai) incident reporting study: hospital characteristics and methods. Asian Biomed 2017;11(1):33–39. https://doi.org/10.5372/1905-7415.1101.536 (abstract)',
    'Akavipat P, et al. Unintended intraoperative awareness: an analysis of PAAd Thai. Int J Risk Saf Med 2021;32(2):123–132. https://doi.org/10.3233/JRS-200023 (abstract) — factor groups, contributing and mitigating factors, corrective strategies',
    'Eiamcharoenwit J, et al. J Perioper Pract 2018;28(6):152–158. https://doi.org/10.1177/1750458918767591 (abstract)',
    'Noitasaeng P, Vorasanon K, Vichitvejpaisal P. Key Performance Indicators for Excellence in Anesthesia Services. วิสัญญีสาร 2567;50(6):436–444 — กลุ่มตัวชี้วัด (ไม่มีสูตรหรือค่าเป้าหมาย)',
    'Feldman JM, Olympio MA, Martin D, Striker A. New Guidelines Available for Pre-Anesthesia Checkout. APSF Newsletter 2008 — ASA 2008 Recommendations for Pre-Anesthesia Checkout Procedures: 15 items daily, 8 before each patient',
    'พระราชบัญญัติให้ใช้ประมวลกฎหมายยาเสพติด พ.ศ. 2564 (ราชกิจจานุเบกษา เล่ม 138 ตอนที่ 73 ก, 8 พ.ย. 2564); กฎกระทรวงการอนุญาตจำหน่ายยาเสพติดให้โทษในประเภท 2 หรือวัตถุออกฤทธิ์ในประเภท 2 พ.ศ. 2567 — สถานพยาบาลที่ได้รับอนุญาตรายงานต่อ อย. ทุกเดือน',
    'ภาควิชาวิสัญญีวิทยา คณะแพทยศาสตร์โรงพยาบาลรามาธิบดี. หลักสูตรการฝึกอบรมแพทย์ประจำบ้านสาขาวิสัญญีวิทยา พ.ศ. 2566 (ตามเกณฑ์ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย พ.ศ. 2565) — EPA 10 ข้อ และระดับความไว้วางใจ 5 ระดับ'] },
  crisis: { l: L('คู่มือภาวะวิกฤตในห้องผ่าตัด (v6)', 'Crisis manual for the operating room (v6)'), s: [
    'ภาควิชาวิสัญญีวิทยา คณะแพทยศาสตร์ศิริราชพยาบาล. แนวปฏิบัติ: malignant hyperthermia AS-00-4-022-03 (5 มิ.ย. 2568); LAST AS-01-4-001-03 (23 มิ.ย. 2569); anaphylaxis AS-00-4-008-05 (3 ส.ค. 2569); การเสียเลือดปริมาณมาก AS-00-4-021-02 และแผนภูมิ MTP TM-IH-D-032-00; ภาวะช่วยหายใจหรือใส่ท่อหายใจยาก AS-00-4-017-02 — แนวปฏิบัติของโรงพยาบาลมหาวิทยาลัยแห่งหนึ่ง ไม่ใช่ข้อกำหนดระดับประเทศ',
    'โรงพยาบาลรามาธิบดี. แนวทางการรับเลือดปริมาณมาก Massive Blood Transfusion (MBT) Protocol',
    'Sereeyotin J, Bunchungmongkol N. From Susceptibility to Safety: Implementing Thailand Malignant Hyperthermia Guidelines 2026. วิสัญญีสาร 2569;52(5):357–363 — บททบทวนแนวทางของราชวิทยาลัยวิสัญญีแพทย์ฯ (ตัวแนวทางฉบับเต็มยังไม่ได้อ่าน)',
    'American Society of Regional Anesthesia and Pain Medicine. Checklist for Treatment of Local Anesthetic Systemic Toxicity, v1.1 (2020) — ASRA lists an update for early 2027',
    'American Heart Association. 2025 Guidelines for CPR and ECC — adult cardiac arrest algorithm',
    'Ahmad I, El-Boghdadly K, Iliff H, et al. Difficult Airway Society 2025 guidelines for management of unanticipated difficult tracheal intubation in adults. Br J Anaesth 2026;136(1):283–307. https://doi.org/10.1016/j.bja.2025.10.006 (abstract only)',
    'Frerk C, Mitchell VS, McNarry AF, et al. Difficult Airway Society 2015 guidelines for management of unanticipated difficult intubation in adults. Br J Anaesth 2015;115(6):827–848. https://doi.org/10.1093/bja/aev371 (abstract; procedural detail from earlier knowledge)'] }
};
/* ideas that were proposed but not built in v6 */
const PROPOSALS = [
  { ic: 'monitor', t: L('การระงับความรู้สึกนอกห้องผ่าตัด (NORA / procedural sedation)', 'Anesthesia outside the operating room (NORA / procedural sedation)'), d: L('แบบประเมินก่อนให้ยา บันทึกการเฝ้าระวังระหว่างหัตถการ (ระดับความลึกของ sedation, capnography) และเกณฑ์จำหน่ายสำหรับห้องส่องกล้อง รังสีร่วมรักษา และ MRI', 'Pre-sedation assessment, a monitoring record during the procedure (depth of sedation, capnography) and discharge criteria for endoscopy, interventional radiology and MRI'), use: L('ข้อมูลผู้ป่วย ตารางยา คะแนน PADSS คู่มือภาวะวิกฤต', 'patient data, the drug table, the PADSS score, the crisis manual'), first: L('ค้นแนวทาง sedation ของราชวิทยาลัยวิสัญญีแพทย์ฯ และของ ASA ก่อน', 'first look up the sedation guidance of the Royal College and of the ASA') },
  { ic: 'baby', t: L('บริการระงับปวดระหว่างคลอด', 'Labour analgesia service'), d: L('บันทึกการใส่ epidural การตรวจทุกชั่วโมง (คะแนนปวด ระดับการชา Bromage ความดันโลหิต) การเติมยา และภาวะแทรกซ้อน', 'Epidural insertion record, hourly checks (pain score, block height, Bromage, blood pressure), top-ups and complications'), use: L('ทะเบียนอุบัติการณ์ (accidental dural puncture) การติดตามหลังคลอดโดยผู้ป่วย (ปวดศีรษะตามท่าทาง) บัญชียาเสพติด', 'the incident registry (accidental dural puncture), follow-up by the patient (postural headache), the controlled-drug register'), first: L('ค้นแนวทางของราชวิทยาลัยฯ และแนวทางสูติวิสัญญีของต่างประเทศก่อน', 'first look up the Royal College guidance and international obstetric anesthesia guidelines') },
  { ic: 'users', t: L('ตารางจัดทีมวิสัญญีประจำห้องผ่าตัด', 'Daily allocation of the anesthesia team'), d: L('จัดวิสัญญีแพทย์ แพทย์ประจำบ้าน และวิสัญญีพยาบาลลงห้องผ่าตัดตามความซับซ้อนของผู้ป่วย (ASA และความต้องการพิเศษ) เห็นภาระงานของแต่ละคน', 'Assign anesthesiologists, residents and nurse anesthetists to theatres by how complex the patients are (ASA and special requirements), with each person\'s workload in view'), use: L('รายการผ่าตัด เกณฑ์คัดแยกของ v4 และสมุดประสบการณ์ (จัดผู้ฝึกอบรมให้ได้หัวข้อที่ยังขาด)', 'the case list, the triage rules of v4 and the logbook (giving trainees the items they still lack)'), first: L('ต้องตกลงกติกาการจัดทีมของหน่วยงานก่อน', 'the unit\'s own allocation rules must be agreed first') },
  { ic: 'drop', t: L('ติดตามผู้ป่วยซีดก่อนผ่าตัดจนถึงวันผ่าตัด', 'Following anemic patients up to the day of surgery'), d: L('รายชื่อผู้ป่วยซีดที่ระบบความพร้อมของเลือดพบ ผล ferritin และการให้ธาตุเหล็ก จนถึงค่า Hb ก่อนผ่าตัด', 'A list of the anemic patients the blood-readiness page finds, their ferritin and iron treatment, up to the haemoglobin before surgery'), use: L('ฐานข้อมูลผลตรวจ (แนวโน้ม Hb) และความพร้อมของเลือด', 'the results database (haemoglobin trend) and blood readiness'), first: L('อ่านฉบับเต็มของ international consensus 2017 และแนวทางไทยเรื่อง patient blood management ก่อน', 'first read the full international consensus of 2017 and Thai guidance on patient blood management') },
  { ic: 'wrench', t: L('ทะเบียนบำรุงรักษาเครื่องมือ', 'Equipment maintenance register'), d: L('วันครบกำหนดบำรุงรักษาและสอบเทียบของเครื่องดมยาสลบและเครื่องเฝ้าระวัง แจ้งเตือนในหน้าตรวจความพร้อมประจำวัน', 'Maintenance and calibration due dates of anesthesia machines and monitors, shown as warnings on the daily readiness page'), use: L('การตรวจความพร้อมประจำวัน และทะเบียนอุบัติการณ์ (equipment malfunction)', 'the daily readiness checks and the incident registry (equipment malfunction)'), first: L('ใช้กำหนดการของฝ่ายเครื่องมือแพทย์ของโรงพยาบาล', 'uses the hospital\'s biomedical engineering schedule') },
  { ic: 'bolt', t: L('บันทึกการซ้อมภาวะวิกฤต', 'Crisis drill log'), d: L('วันที่ซ้อม สถานการณ์ ผู้เข้าร่วม เวลาที่ใช้ในแต่ละขั้น และข้อค้นพบ', 'Date of each drill, the scenario, who took part, the time each step took, and what was learned'), use: L('คู่มือภาวะวิกฤต (เวลาที่ติ๊กแต่ละขั้น) และ EPA ข้อ 7 ในสมุดประสบการณ์', 'the crisis manual (the times of the ticked steps) and EPA 7 in the logbook'), first: L('ไม่ต้องค้นเพิ่ม — สร้างต่อจากคู่มือภาวะวิกฤตได้เลย', 'nothing more to look up — it builds on the crisis manual') }
];
V.proposals = () => `${pageHead(T('ข้อเสนอระบบถัดไป', 'Proposals for what comes next'), T('ระบบที่เสนอไว้แต่ยังไม่ได้สร้างใน v6 — เลือกได้ในรุ่นถัดไป', 'Systems that were proposed but not built in v6 — to choose from for a later version'))}
  <div class="pp-list">${PROPOSALS.map(x => `<article class="card pp"><h2>${ico(x.ic)}${esc(tx(x.t))}</h2><p>${esc(tx(x.d))}</p><dl class="ql-dl"><div><dt>${T('ใช้ข้อมูลที่มีอยู่แล้ว', 'Builds on')}</dt><dd>${esc(tx(x.use))}</dd></div><div><dt>${T('ต้องทำก่อนสร้าง', 'Before building')}</dt><dd>${esc(tx(x.first))}</dd></div></dl></article>`).join('')}</div>
  <p class="muted small">${T('คำแนะนำเดิมยังใช้ได้: เพิ่มครั้งละ 3–4 ระบบ แล้วให้ทีมวิสัญญีทดลองใช้ก่อนเพิ่มรุ่นถัดไป', 'The earlier advice still holds: add 3–4 systems at a time, and let the anesthesia team try them before the next round.')}</p>`;

/* mock data for the v6 systems — called at the end of buildDB3() */
function v6Seed(db) {
  resSeed(db);
  bloodSeed(db);
  alertSeed(db);
  fuSeed(db);
  incSeed(db);
  rdSeed(db);
  lbSeed(db);
}
/* buttons under the patient's name, in every screen that shows the patient header */
function bannerExtra(p, c) {
  if (!p || !p.id) return '';
  alPopupOnce(p);
  return `<div class="ix-pb">${crBannerBtn(c)}${rsBannerBtn(p)}${alBannerBtn(p)}${insBannerBtn(p, c)}${S.route.v !== 'prepAdv' && typeof adv8Btn === 'function' && (S.db.pq[p.id] || (c && c.preop && Object.keys(c.preop).length) || S.db.pac.some(x => x.pid === p.id)) ? adv8Btn(p.id, { c: c && c.id ? c.id : '', a: (S.db.pac.find(x => x.pid === p.id) || {}).id || '' }) : ''}${c && c.id && S.route.v !== 'riskSum' && c.preop && Object.keys(c.preop).length ? `<button class="btn sm ghost" data-go="riskSum" data-id="${c.id}">${ico('shield')}${T('สรุปความเสี่ยงหน้าเดียว', 'Risks on one page')}</button>` : ''}${c && isODS(c) && ['pacu', 'ward', 'done'].includes(c.status) && isAnes() && !S.db.fu[p.id] ? `<button class="btn sm ghost" data-act="fuQR" data-pid="${p.id}" data-cid="${c.id}">${ico('qr')}${T('QR ติดตามอาการหลังผ่าตัด', 'Follow-up QR code')}</button>` : ''}${alSuggest(p, c)}</div>`;
}
function V6_HOOKS() {
  return { ICON, ico, PAGE_ICON, SEC_ICON, CH6, ch6Line, ch6Bars, ch6Spark, ch6Meter, ch6Ticks, simImg, simThumb, simEKGStrip, ekgShape, ekgBeats,
    LABS, LAB_PANELS, RES_KINDS, RES_TPL, RES_SHOW, labFlag, labRef, labRefText, labSeries, labCrits, resAll, resOf, resById, resLatest, resPrev, resCounts, resNote, resSync, resAdd, resFromTpl, rsQuick, V6_ROUTE_SYS,
    MSBOS_EX, msbosFor, bbOf, bbParse, bloodEval, anemiaOf, anemiaCut, BL_ST, SOURCES_BLOOD, AL_TYPES, alertsOf, alOpen, alForm, alCardHTML, alLetterHTML,
    INS_FLAGS, INS_MAX_MEDS, insEncode, insDecode, insLink, insTimes, insDraft, insSheetHTML, SOURCES_V6, PROPOSALS, CR_DEF, CR_ORDER, CR_SRC_ST, crDoses, crState, crStepsOf, crLog, LB_ITEMS, LB_EPA, LB_LEVEL, LB_MIN_EX, lbTrainees, lbCount, lbCases, lbTotals, lbEpaNow, RD_LISTS, RD_EACH, RD_FIXED, rdRooms, rdSlots, rdGet, rdToday, rdOpenFaults, rdOpen, CD_ITEMS, CD_ITEM, CD_ST, cdGiven, cdBook, cdRecon, cdOpenCount, cdLastCount, cdForm, INC_ST, INC_CONTRIB, INC_FACTORS, INC_STRAT, INC_MITIG, incSync, incById, incEventGroups, incGroupOf, incReport, QI_DEFS, QI_FAM, qiMonths, qiVal, qiNextMM, sevRank, insPrintHTML, insMedName, insOpen, insClock, insDateText, INS_PHONE, fuVisible, fuSeed, fuCardHTML, FU_OUT, FU_Q, FU_ALL, FU_RULES, fuFlags, fuLevel, fuMissing, fuTechFlags, fuLink, fuMerge, fuPending, fuNeedCall };
}
