/* ===== v4 mock data (fictitious): users, more patients, consultations in every state of the pathway, patient questionnaires ===== */
function buildDB3() {
  const db = buildDB2(), P = db.P, y = beYear(), T0 = new Date(NOW); T0.setSeconds(0, 0);
  const at = m => { const d = addMin(T0, -m); return `${ymd(d)} ${hm(d)}`; };
  const day = n => ymd(addDay(NOW, n));
  db.users = seedUsers(); db.rules = {}; db.log = []; db.pq = {};
  const U = u => db.users.find(x => x.u === u), nm = u => U(u).name.th;
  const pat = (id, hn, prefix, fname, lname, en, sex, dob, x) => { P[id] = Object.assign({ id, hn, prefix, fname, lname, en, sex, dob, right: 'บัตรทอง (UC)', allergies: [], prevAnes: [], meds: [], labs: {}, vitals: {}, cxr: 'Not done', ekg: 'Not done', blood: { abo: 'O', rh: 'Positive', ts: 'Not required', units: '—' } }, x || {}); };
  const V_ = (sbp, dbp, hr, spo2, bw, ht) => ({ src: 'opd', at: `${TODAY} 08:10`, bt: 36.7, sbp, dbp, hr, rr: 16, spo2, bw, ht });
  /* ---- new patients ---- */
  pat('P38', '71204/69', 'นาง', 'สุนันทา', 'แก้วใส', 'Mrs. Sunanta Kaewsai', 'F', '1992-05-19', { vitals: V_(112, 70, 72, 99, 58, 160), right: 'ประกันสังคม (SSS)' });
  pat('P39', '70933/68', 'นาย', 'วิทยา', 'พรหมสุวรรณ', 'Mr. Wittaya Promsuwan', 'M', '1981-02-11', { vitals: V_(128, 78, 70, 98, 74, 171), meds: [Rx('Amlodipine', '5 mg', 1, 'OD', `${day(-1)} 08:00`)] });
  pat('P40', '31190/57', 'นาง', 'บุญเรือน', 'ศรีสวัสดิ์', 'Mrs. Boonruean Srisawat', 'F', '1958-08-30', { vitals: V_(168, 96, 84, 97, 71, 153), labs: { Hb: 11.8, Plt: 262, HbA1c: 9.1, Cr: 0.9, eGFR: 68 }, labsAt: `${day(-3)} 10:00`, meds: [Rx('Metformin', '1000 mg', 1, 'BID', `${day(-1)} 18:00`), Rx('Glipizide', '5 mg', 1, 'BID', `${day(-1)} 18:00`), Rx('Losartan', '50 mg', 1, 'OD', `${day(-1)} 08:00`)], right: 'ข้าราชการ (CSMBS)' });
  pat('P41', '26641/56', 'นาย', 'ประยูร', 'ทองคำ', 'Mr. Prayoon Thongkham', 'M', '1954-11-02', { vitals: V_(132, 74, 62, 97, 66, 165), meds: [Rx('Aspirin', '81 mg', 1, 'OD', `${day(-1)} 08:00`), Rx('Clopidogrel', '75 mg', 1, 'OD', `${day(-1)} 08:00`), Rx('Atorvastatin', '40 mg', 1, 'HS', `${day(-1)} 21:00`), Rx('Bisoprolol', '2.5 mg', 1, 'OD', `${day(-1)} 08:00`)] });
  pat('P42', '69870/68', 'น.ส.', 'ปิยะนุช', 'วงศ์ทอง', 'Ms. Piyanuch Wongthong', 'F', '1987-07-23', { vitals: V_(110, 68, 76, 99, 52, 158) });
  pat('P43', '55410/63', 'นาย', 'ธนวัฒน์', 'อินทร์แก้ว', 'Mr. Thanawat Inkaew', 'M', '1971-03-14', { vitals: V_(126, 80, 74, 97, 68, 170), cxr: 'RUL nodule 1.4 cm' });
  pat('P44', '48820/62', 'นาง', 'รัตนา', 'พึ่งบุญ', 'Mrs. Rattana Phuengboon', 'F', '1976-09-09', { vitals: V_(118, 72, 78, 99, 61, 157), meds: [Rx('Budesonide/formoterol', '160/4.5 mcg', 1, 'BID', `${day(-1)} 20:00`)] });
  pat('P45', '18842/52', 'นาง', 'ทองใบ', 'สายสุวรรณ', 'Mrs. Thongbai Saisuwan', 'F', '1945-01-20', { vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 37.1, sbp: 142, dbp: 70, hr: 88, rr: 18, spo2: 95, bw: 48, ht: 150 }, labs: { Hb: 10.4, Plt: 210, Cr: 1.1, eGFR: 48 }, labsAt: `${TODAY} 05:30`, meds: [Rx('Apixaban', '2.5 mg', 1, 'BID', `${day(-1)} 20:00`), Rx('Bisoprolol', '2.5 mg', 1, 'OD', `${day(-1)} 08:00`)], admission: 'ล้มที่บ้าน ปวดสะโพกขวา เดินไม่ได้ X-ray: fracture neck of right femur' });
  pat('P46', '71555/69', 'นาย', 'อภิชาติ', 'มั่นคง', 'Mr. Apichat Mankong', 'M', '1966-06-06', { vitals: { src: 'ER', at: at(40), bt: 38.4, sbp: 98, dbp: 56, hr: 118, rr: 26, spo2: 94, bw: 70, ht: 168 }, admission: 'ปวดท้องเฉียบพลันรุนแรง 6 ชม. ท้องแข็งเกร็ง free air ใต้กะบังลม' });
  pat('P47', '71560/69', 'นาย', 'กฤษณะ', 'แสงเพชร', 'Mr. Kritsana Saengphet', 'M', '2002-04-12', { vitals: { src: 'ward', at: at(90), bt: 37.9, sbp: 118, dbp: 70, hr: 92, rr: 18, spo2: 99, bw: 65, ht: 174 }, admission: 'ปวดท้องน้อยขวา 1 วัน คลื่นไส้ Alvarado 8' });
  pat('P48', '71562/69', 'นาง', 'ศศิธร', 'นิลวงศ์', 'Mrs. Sasithorn Nilwong', 'F', '1998-10-03', { vitals: { src: 'ward', at: at(70), bt: 37.8, sbp: 108, dbp: 64, hr: 96, rr: 18, spo2: 99, bw: 60, ht: 159 }, admission: 'G1P0 GA 20 สัปดาห์ ปวดท้องน้อยขวา US: acute appendicitis' });
  pat('P49', '71490/69', 'ด.ช.', 'ภูผา', 'จันทร์หอม', 'Master Phupha Chanhom', 'M', day(-280), { vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.9, sbp: 88, dbp: 50, hr: 126, rr: 30, spo2: 100, bw: 8.6, ht: 71 } });
  pat('P50', '39025/58', 'นาย', 'สมบูรณ์', 'ศรีจันทร์', 'Mr. Somboon Srichan', 'M', '1961-12-25', { vitals: V_(156, 88, 80, 97, 59, 163), labs: { Hb: 9.6, Plt: 188, Cr: 7.8, eGFR: 7, K: 5.1 }, labsAt: `${day(-1)} 10:00`, meds: [Rx('Amlodipine', '10 mg', 1, 'OD', `${day(-1)} 08:00`), Rx('Furosemide', '40 mg', 1, 'OD', `${day(-1)} 08:00`)] });
  pat('P51', '60118/65', 'นาง', 'จิราพร', 'สุขสวัสดิ์', 'Mrs. Jiraporn Suksawat', 'F', '1984-03-08', { vitals: V_(116, 74, 74, 99, 63, 155) });
  pat('P52', '64402/66', 'นาย', 'ชัยยุทธ', 'บุญเกิด', 'Mr. Chaiyut Boonkoet', 'M', '1979-08-17', { vitals: V_(122, 78, 68, 99, 76, 173) });
  pat('P53', '70771/68', 'น.ส.', 'กนกวรรณ', 'ศรีประเสริฐ', 'Ms. Kanokwan Sriprasert', 'F', '2000-01-30', { vitals: V_(104, 64, 70, 100, 50, 162) });
  pat('P54', '35507/58', 'นาย', 'สุรชัย', 'วงศ์ษา', 'Mr. Surachai Wongsa', 'M', '1963-04-04', { vitals: V_(152, 90, 88, 96, 82, 166), labs: { Hb: 13.1, Plt: 240, HbA1c: 8.4, Cr: 1.2, eGFR: 62 }, labsAt: `${day(-5)} 10:00`, meds: [Rx('Insulin glargine', 'units', 20, 'HS', `${day(-1)} 21:00`), Rx('Enalapril', '10 mg', 1, 'OD', `${day(-1)} 08:00`)] });
  pat('P55', '52630/63', 'นาง', 'พิมพ์ใจ', 'อ่อนละมัย', 'Mrs. Pimjai Onlamai', 'F', '1972-11-11', { vitals: V_(120, 76, 72, 99, 57, 156) });
  pat('P56', '57720/64', 'นาย', 'วีระ', 'ทองมา', 'Mr. Weera Thongma', 'M', '1970-02-02', { vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.6, sbp: 130, dbp: 80, hr: 72, rr: 16, spo2: 98, bw: 79, ht: 169 } });
  pat('P57', '33915/57', 'นาง', 'อัมพร', 'ศรีสุข', 'Mrs. Amporn Srisuk', 'F', '1965-07-19', { vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.5, sbp: 138, dbp: 82, hr: 76, rr: 16, spo2: 98, bw: 68, ht: 154 }, meds: [Rx('Amlodipine', '5 mg', 1, 'OD', `${day(-1)} 08:00`)] });
  pat('P58', '68015/67', 'ด.ญ.', 'ณัฐณิชา', 'พลอยงาม', 'Miss Natnicha Ploy-ngam', 'F', '2019-06-10', { vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.8, sbp: 96, dbp: 58, hr: 98, rr: 22, spo2: 99, bw: 21, ht: 116 } });

  /* ---- questionnaire answers ---- */
  const A = x => Object.assign({ dz: ['None'], cp: 'no', sob: 'no', syn: 'no', adl: 'yes', stairs: 'yes', uri: 'no', smoke: 'never', snore: 'no', tired: 'no', apnea: 'no', medGrp: ['None'], allergy: 'no', prevAnes: 'no', famAnes: 'no', neck: 'no', teeth: ['None'], bleed: 'no', reflux: 'no', alcohol: 'none', subs: ['None'] }, x);
  const ODS = { care24: 'yes', phone: 'yes', near: 'yes' };
  const O = (sbp, dbp, x) => Object.assign({ sbp, dbp, spo2: 98, exam: ['None'], labAbn: ['None'] }, x);
  const dasiAll = v => Object.fromEntries(DASI_ITEMS.map((d, i) => ['d' + i, v(i) ? d[0] : 0]));
  const pq = (pid, minsAgo, ans, x) => { const d = addMin(T0, -minsAgo); db.pq[pid] = Object.assign({ pid, code: 'DEMO' + pid.slice(1), iso: d.toISOString(), at: `${ymd(d)} ${hm(d)}`, by: 'patient', via: 'phone', lang: 'th', ods: !!ans.care24, ans }, x || {}); };
  pq('P12', 1500, A({ bw: '55', ht: '160', preg: 'no', prevAnes: 'yes', anesProb: ['None'], ...ODS }), { rev: { by: nm('na01'), at: `${TODAY} 09:55` } });
  pq('P32', 2900, A({ bw: '60', ht: '158', dz: ['ht', 'dm'], htCtl: 'yes', dmTx: 'pills', dmCtl: 'yes', admit6: 'no', prevAnes: 'yes', anesProb: ['None'], teeth: ['denture'], ...ODS }), { rev: { by: nm('na01'), at: `${TODAY} 11:20` } });
  pq('P38', 1300, A({ bw: '58', ht: '160', preg: 'no', prevAnes: 'yes', anesProb: ['ponv'], ...ODS, ask: 'หลังผ่าตัดจะกลับบ้านได้กี่โมงคะ' }));
  pq('P39', 4300, A({ bw: '74', ht: '171', dz: ['ht'], htCtl: 'yes', admit6: 'no', smoke: 'ex', alcohol: 'some', ...ODS }), { rev: { by: nm('na01'), at: `${day(-2)} 10:10` } });
  pq('P42', 200, A({ bw: '52', ht: '158', dz: ['thyroid'], thyCtl: 'yes', admit6: 'no', preg: 'no' }));
  pq('P44', 2800, A({ bw: '61', ht: '157', dz: ['asthma'], lungEx: 'no', admit6: 'no', preg: 'no', prevAnes: 'yes', anesProb: ['None'], medGrp: ['None'], dasi: dasiAll(i => i !== 4 && i !== 11) }));
  pq('P53', 95, A({ bw: '50', ht: '162', preg: 'no', ...ODS, allergy: 'yes', allergyTxt: 'กุ้ง — ผื่นคัน' }));
  pq('P54', 160, A({ bw: '82', ht: '166', dz: ['ht', 'dm'], htCtl: 'unk', dmTx: 'insulin', dmCtl: 'no', admit6: 'no', cp: 'yes', sob: 'no', stairs: 'no', dasi: dasiAll(i => [0, 1, 2, 5, 6].includes(i)), smoke: 'current', snore: 'yes', tired: 'yes', apnea: 'no', cpap: 'no', medGrp: ['unk'], alcohol: 'daily', teeth: ['loose'], ask: 'กลัวดมยาแล้วไม่ตื่น' }));
  pq('P55', 9000, A({ bw: '57', ht: '156', preg: 'no', prevAnes: 'yes', anesProb: ['None'], ...ODS }), { rev: { by: nm('na02'), at: `${day(-5)} 09:30` } });

  /* ---- existing six requests: tag source, screening and internist state ---- */
  const C0 = id => db.consults.find(c => c.id === id);
  const tag = (id, src, u, scr, x) => { const c = C0(id); if (!c) return; Object.assign(c, { src, fromU: u || undefined, scr, med: { status: 'none' }, tri: {}, log: [{ at: c.created, by: c.from, lv: 'surgeon', ev: L('ส่งปรึกษาวิสัญญี', 'Sent to anesthesia') }] }, x || {}); c.req.special = c.req.special || ['None']; };
  const byS = (name, created, ans, obj) => ({ by: 'surgeon', byName: name, at: created, ans, obj });
  tag('PC1', 'ipd', 'surg01', byS(nm('surg01'), C0('PC1').created, A({ dz: ['ht', 'heart', 'kidney'], htCtl: 'yes', hrt: ['stent', 'hf'], hrtWhen: 'm3_12', dialysis: 'no', admit6: 'no', stairs: 'no', medGrp: ['antiplt'], dasi: dasiAll(i => [0, 1, 2, 5].includes(i)) }), O(136, 78, { spo2: 96, labAbn: ['ecg'], hb: 10.1, egfr: 38 })),
    { med: { status: 'done', reqAt: `${day(-2)} 10:15`, reqBy: nm('surg01'), q: 'CAD s/p DES 8 เดือน on DAPT, HFrEF EF 35% ขอประเมินและแนะนำเรื่องยาต้านเกล็ดเลือดก่อน lap hemicolectomy', why: ['m_fc', 'm_stent', 'm_lab'],
      rep: { by: nm('med02'), seen: day(-1), findings: 'CAD s/p DES to LAD 8 เดือน (ACS) ไม่มี angina, HFrEF NYHA II euvolemic, CKD 3b. Echo: LVEF 35%', state: 'opt', risk: 'high', rec: 'ผ่าตัดมะเร็งเป็น time-sensitive: ทำได้โดยให้ aspirin ต่อเนื่อง หยุด clopidogrel 5 วัน เริ่มกลับภายใน 24–48 ชม. หลังผ่าตัดเมื่อไม่มีเลือดออก ให้ beta-blocker และ statin ต่อ ตรวจ troponin หลังผ่าตัด 48 ชม.', meds: 'หยุด furosemide เช้าวันผ่าตัด', inv: ['ECG'], fit: 'cond', fitTxt: 'ให้ aspirin ต่อ และเฝ้าระวังใน ICU/HDU หลังผ่าตัด' }, repAt: `${day(-1)} 13:40`, repBy: nm('med02') } });
  tag('PC2', 'opd', 'surg02', byS(nm('surg02'), C0('PC2').created, A({ bw: '61', ht: '156', dz: ['thyroid'], thyCtl: 'yes', admit6: 'no', neck: 'yes', allergy: 'yes', allergyTxt: 'Penicillin — หน้าบวม ปากบวม', preg: 'no' }), O(124, 76)), {});
  C0('PC2').req.special = ['awake'];
  tag('PC3', 'opd', '', byS('พญ.ปิยนุช ศรีทอง', C0('PC3').created, A({ bw: '128', ht: '174', dz: ['ht'], htCtl: 'yes', admit6: 'no', smoke: 'current', snore: 'yes', tired: 'yes', apnea: 'yes', cpap: 'no', reflux: 'yes', stairs: 'unk' }), O(142, 88)), { owner: nm('anes01') });
  tag('PC4', 'opd', 'surg03', byS(nm('surg03'), C0('PC4').created, A({ bw: '66', ht: '152', dz: ['ht', 'heart'], htCtl: 'yes', hrt: ['af'], admit6: 'no', stairs: 'no', medGrp: ['anticoag'], allergy: 'yes', allergyTxt: 'Co-trimoxazole — ผื่น', prevAnes: 'yes', anesProb: ['ponv'], dasi: dasiAll(i => [0, 1, 2, 5, 6].includes(i)) }), O(134, 80, { labAbn: ['ecg'] })),
    { med: { status: 'prior', prior: { date: day(-20), doc: 'นพ.วีรยุทธ จันทร์แก้ว', fit: 'cond', sum: 'AF rate-controlled, CHA₂DS₂-VASc 4: หยุด warfarin 5 วัน ไม่ต้อง bridging ตรวจ INR วันก่อนผ่าตัด' } }, owner: nm('anes01') });
  tag('PC5', 'ipd', 'surg01', byS(nm('surg01'), C0('PC5').created, A({ dz: ['dm'], dmTx: 'pills', dmCtl: 'yes', admit6: 'no', smoke: 'ex' }), O(128, 76, { labAbn: ['hct'], hb: 10.8 })), { med: { status: 'prior', prior: { date: day(-12), doc: nm('med01'), fit: 'ok', sum: 'เบาหวานคุมได้ดี HbA1c 6.9% Hb 10.8 จาก chronic disease — ให้ธาตุเหล็กทางหลอดเลือดดำแล้ว' } } });
  C0('PC5').req.special = ['inv', 'icu', 'ebl'];
  tag('PC6', 'opd', 'surg04', byS(nm('surg04'), C0('PC6').created, A({ dz: ['ht', 'copd'], htCtl: 'yes', lungEx: 'no', homeO2: 'no', admit6: 'no', smoke: 'ex', stairs: 'unk' }), O(146, 84, { spo2: 95 })), { owner: nm('anes02') });
  C0('PC6').req.special = ['inv', 'icu', 'ebl'];

  /* ---- new requests ---- */
  const RQ = o => Object.assign({ _v4: true, urgency: 'routine', side: 'na', approach: 'open', ebl: '<500', special: ['None'], comorbid: [], meds: [], invDone: [], reason: ['Optimization advice'] }, o);
  const lg = (c, when, who, lv, th, en) => c.log.push({ at: when, by: who, lv, ev: L(th, en) });
  const mk = (id, pid, src, u, status, created, req, scr, x) => {
    const usr = U(u), from = usr ? usr.name.th : u;
    const c = Object.assign({ id, pid, src, created, status, from, fromU: usr ? u : undefined, service: req.service, req: Object.assign({ surgeon: from, phone: (usr && usr.phone) || '4500' }, RQ(req)), rep: {}, scr: Object.assign({ byName: from, at: created }, scr), med: { status: 'none' }, tri: {}, log: [] }, x || {});
    db.consults.push(c); return c;
  };
  const pqOf = pid => JSON.parse(JSON.stringify(db.pq[pid].ans));
  let c;
  /* OPD — healthy, patient answered on her phone → a nurse anesthetist may take it */
  c = mk('PC7', 'P38', 'opd', 'surg01', 'pending', at(55), { service: 'General surgery', loc: 'OPD ศัลยกรรม', dx: 'Symptomatic gallstones', op: 'Laparoscopic cholecystectomy (ODS)', proc: 'lapChole', approach: 'lap', dur: 1, setting: 'ods', tDate: day(10), sRisk: 'low', bw: 58, ht: 160, invDone: ['CBC'], invTxt: 'CBC ปกติ', reason: ['Optimization advice'], q: 'ผู้ป่วยแข็งแรง นัดผ่าตัดแบบ ODS ขอประเมินก่อนระงับความรู้สึก' },
    { by: 'patient', at: db.pq.P38.at, code: db.pq.P38.code, ans: pqOf('P38'), obj: O(112, 70, { spo2: 99 }) });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (OPD) — ASA เบื้องต้น 1, วิสัญญีพยาบาลรับได้', 'Sent to anesthesia (OPD) — preliminary ASA 1, nurse anesthetist may take it');
  /* OPD — answered by a nurse anesthetist */
  c = mk('PC8', 'P39', 'opd', 'surg01', 'answered', `${day(-3)} 10:40`, { service: 'General surgery', loc: 'OPD ศัลยกรรม', dx: 'Right inguinal hernia', op: 'Open right inguinal hernia repair (ODS)', proc: 'inguinal', side: 'right', dur: 1, setting: 'ods', tDate: day(4), sRisk: 'low', bw: 74, ht: 171, comorbid: ['Hypertension — well controlled'], meds: [{ g: 'Amlodipine', s: '5 mg', q: 1, f: 'OD', r: 'PO', last: '—' }], invDone: ['CBC', 'ECG'], invTxt: 'ECG: normal sinus rhythm', q: 'ความดันสูงคุมได้ดี ขอประเมินสำหรับ ODS' },
    { by: 'patient', at: db.pq.P39.at, code: db.pq.P39.code, ans: pqOf('P39'), obj: O(128, 78) },
    { owner: nm('na01'), rep: { recvAt: `${day(-2)} 09:30`, responder: nm('na01'), mode: 'pac', asa: '2', aw: 'normal', fc: 'ge4', fit: 'fit', npo: 'rcat', icuPlan: 'none', tech: 'RA', techs: ['Spinal block'], painPlan: ['Oral analgesics'], risksTold: 'yes', medRec: [{ g: 'Amlodipine', s: '5 mg', q: 1, f: 'OD', r: 'PO', last: '—', ins: 'cont' }],
      answer: 'ASA 2 ความดันโลหิตคุมได้ดี เหมาะกับ ODS: ให้ amlodipine ต่อเช้าวันผ่าตัดด้วยน้ำเล็กน้อย งดอาหารตามแนวทาง แนะนำ spinal anesthesia หรือ GA with LMA ได้ทั้งสองวิธี ให้คำแนะนำ ODS และเอกสารแล้ว', fu: 'dos', sentAt: `${day(-2)} 10:20`, by: nm('na01'), byU: 'na01', byLv: 'cnra' } });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (OPD) — ASA เบื้องต้น 2, วิสัญญีพยาบาลรับได้', 'Sent to anesthesia (OPD) — preliminary ASA 2, nurse anesthetist may take it');
  lg(c, `${day(-2)} 09:30`, nm('na01'), 'cnra', 'รับเรื่อง', 'Took the request'); lg(c, `${day(-2)} 10:20`, nm('na01'), 'cnra', 'ส่งคำตอบถึงศัลยแพทย์', 'Reply sent to the surgeon');
  /* OPD — waiting for the internist (HbA1c 9.1%, BP 168/96) */
  c = mk('PC9', 'P40', 'opd', 'surg03', 'med', at(200), { service: 'Orthopedics', loc: 'OPD ออร์โธปิดิกส์', dx: 'Primary OA right knee', op: 'Right total knee arthroplasty', proc: 'tka', side: 'right', dur: 2, setting: 'inpatient', tDate: day(28), sRisk: 'intermediate', bw: 71, ht: 153, comorbid: ['Hypertension — poorly controlled', 'Diabetes — poorly controlled'], invDone: ['CBC', 'BUN/Cr', 'ECG'], invTxt: 'HbA1c 9.1%, Cr 0.9', reason: ['Optimization advice', 'Regional anesthesia / analgesia plan'], q: 'เบาหวานและความดันยังคุมไม่ดี ขอประเมินและวางแผนการระงับความรู้สึก' },
    { by: 'surgeon', ans: A({ bw: '71', ht: '153', dz: ['ht', 'dm'], htCtl: 'no', dmTx: 'pills', dmCtl: 'no', admit6: 'no', stairs: 'unk', dasi: dasiAll(i => i < 8 && i !== 4), snore: 'yes', cpap: 'no' }), obj: O(168, 96, { hba1c: 9.1, hb: 11.8 }) },
    { med: { status: 'req', reqAt: at(195), reqBy: nm('surg03'), q: 'ขอประเมินและเตรียมความพร้อมก่อนผ่าตัด (Right TKA) — HbA1c 9.1%, ผู้ป่วยแจ้งว่าความดันโลหิตยังคุมไม่ได้ (168/96)', why: ['m_a1c'] } });
  lg(c, c.created, c.from, 'surgeon', 'บันทึกคำขอและส่งปรึกษาอายุรแพทย์ก่อน', 'Request saved; internist consulted first');
  /* OPD — internist replied, surgeon has to send it on (stent 5 months ago) */
  c = mk('PC10', 'P41', 'opd', 'surg01', 'medDone', `${day(-2)} 14:05`, { service: 'General surgery', loc: 'OPD ศัลยกรรม', dx: 'Left inguinal hernia, reducible', op: 'Laparoscopic left inguinal hernia repair (TEP)', proc: 'inguinal', side: 'left', approach: 'lap', dur: 1.5, setting: 'inpatient', tDate: day(35), sRisk: 'low', bw: 66, ht: 165, comorbid: ['Coronary artery disease / stent > 3 mo', 'On antiplatelets', 'Elderly'], invDone: ['CBC', 'ECG'], invTxt: 'ECG: old anterior Q waves', reason: ['Peri-operative medication management'], q: 'ใส่ DES 5 เดือนก่อน ยังได้ DAPT ขอคำแนะนำเรื่องเวลาผ่าตัดและยา' },
    { by: 'surgeon', ans: A({ bw: '66', ht: '165', dz: ['heart'], hrt: ['mi', 'stent'], hrtWhen: 'm3_12', admit6: 'yes', medGrp: ['antiplt'], smoke: 'ex', dasi: dasiAll(i => i !== 11 && i !== 4) }), obj: O(132, 74, { labAbn: ['ecg'] }) },
    { med: { status: 'done', reqAt: `${day(-2)} 14:10`, reqBy: nm('surg01'), q: 'ขอประเมินและเตรียมความพร้อมก่อนผ่าตัด (Lap inguinal hernia repair) — ใส่ขดลวดหลอดเลือดหัวใจเมื่อ 3–12 เดือนก่อน', why: ['m_stent', 'm_lab'],
      rep: { by: nm('med02'), seen: day(-1), findings: 'NSTEMI s/p DES to RCA 5 เดือนก่อน ไม่มี angina, LVEF 55%, functional capacity ดี', state: 'opt', risk: 'int', rec: 'ไส้เลื่อนไม่เร่งด่วน: แนะนำเลื่อนผ่าตัดจนครบ 12 เดือนหลัง DES (ACS) ถ้าจำเป็นต้องผ่าก่อน ให้รออย่างน้อย 6 เดือนและให้ aspirin ต่อเนื่อง', meds: 'ให้ DAPT ต่อจนครบกำหนด', fit: 'opt', fitTxt: 'เลื่อนผ่าตัดที่ไม่เร่งด่วน' }, repAt: `${day(-1)} 15:20`, repBy: nm('med02') } });
  lg(c, c.created, c.from, 'surgeon', 'บันทึกคำขอและส่งปรึกษาอายุรแพทย์ก่อน', 'Request saved; internist consulted first'); lg(c, `${day(-1)} 15:20`, nm('med02'), 'internist', 'อายุรแพทย์ตอบปรึกษา: รักษา/ปรับสภาพก่อน แล้วประเมินซ้ำ', 'Internist replied: optimize first, then reassess');
  /* OPD — healthy patient but a non-routine airway device → anesthesiologist */
  c = mk('PC11', 'P42', 'opd', 'surg02', 'pending', at(150), { service: 'Ear, nose & throat surgery', loc: 'OPD ENT', dx: 'Papillary thyroid carcinoma, right lobe', op: 'Total thyroidectomy with intra-operative nerve monitoring', proc: 'thyroid', side: 'bilat', dur: 3, setting: 'inpatient', tDate: day(12), sRisk: 'low', bw: 52, ht: 158, special: ['nim'], invDone: ['CBC', 'Thyroid function'], invTxt: 'TFT ปกติ', reason: ['Airway concern'], q: 'ขอใช้ nerve-monitoring (EMG) tube และงดยาหย่อนกล้ามเนื้อหลังใส่ท่อ' },
    { by: 'patient', at: db.pq.P42.at, code: db.pq.P42.code, ans: pqOf('P42'), obj: O(110, 68, { spo2: 99 }) });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (OPD) — ASA เบื้องต้น 2, วิสัญญีแพทย์', 'Sent to anesthesia (OPD) — preliminary ASA 2, anesthesiologist');
  /* OPD — one-lung ventilation → anesthesiologist; already taken */
  c = mk('PC12', 'P43', 'opd', 'surg04', 'ack', `${day(-1)} 11:10`, { service: 'Cardiovascular thoracic surgery', loc: 'OPD ศัลยกรรมทรวงอก', dx: 'Right upper lobe nodule 1.4 cm', op: 'VATS wedge resection, right upper lobe', proc: 'vats', side: 'right', approach: 'lap', dur: 2, setting: 'inpatient', tDate: day(9), sRisk: 'intermediate', bw: 68, ht: 170, special: ['dlt'], invDone: ['CBC', 'Chest X-ray', 'Pulmonary function test'], invTxt: 'CXR/CT: RUL nodule 1.4 cm (รอยโรคที่จะผ่าตัด), FEV1 82% predicted', reason: ['Airway concern', 'Regional anesthesia / analgesia plan'], q: 'ขอ one-lung ventilation และวางแผนระงับปวด' },
    { by: 'surgeon', ans: A({ bw: '68', ht: '170', smoke: 'ex', prevAnes: 'yes', anesProb: ['None'] }), obj: O(126, 80, { spo2: 97 }) }, { owner: nm('anes02'), rep: { recvAt: `${day(-1)} 13:00`, responder: nm('anes02'), mode: 'pac' } });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (OPD) — ASA เบื้องต้น 1, วิสัญญีแพทย์', 'Sent to anesthesia (OPD) — preliminary ASA 1, anesthesiologist'); lg(c, `${day(-1)} 13:00`, nm('anes02'), 'staff', 'รับเรื่อง', 'Took the request');
  /* OPD — student nurse anesthetist replied; waits for a co-signature */
  c = mk('PC13', 'P44', 'opd', 'surg01', 'review', `${day(-1)} 09:20`, { service: 'General surgery', loc: 'OPD ศัลยกรรมเต้านม', dx: 'Invasive ductal carcinoma, left breast', op: 'Left breast-conserving surgery with sentinel node biopsy', proc: 'breastConserving', side: 'left', dur: 2, setting: 'inpatient', tDate: day(7), sRisk: 'low', bw: 61, ht: 157, comorbid: ['Asthma — well controlled'], invDone: ['CBC', 'Chest X-ray'], q: 'หอบหืดคุมได้ดี ขอประเมินก่อนผ่าตัด' },
    { by: 'patient', at: db.pq.P44.at, code: db.pq.P44.code, ans: pqOf('P44'), obj: O(118, 72, { spo2: 99 }) },
    { owner: nm('sna01'), rep: { recvAt: `${TODAY} 08:40`, responder: nm('sna01'), supervisor: nm('na01'), mode: 'pac', asa: '2', aw: 'normal', fc: 'ge4', fit: 'fit', npo: 'rcat', icuPlan: 'none', tech: 'GA', techs: ['Laryngeal mask airway'], painPlan: ['Oral analgesics', 'IV analgesics (as needed)'], risksTold: 'yes',
      answer: 'ASA 2 หอบหืดคุมได้ดี ไม่มีอาการกำเริบใน 3 เดือน: ให้พ่นยา budesonide/formoterol ตามปกติรวมถึงเช้าวันผ่าตัด นำยาพ่นฉุกเฉินมาด้วย แผน GA with LMA', fu: 'dos', by: nm('sna01'), byU: 'sna01', byLv: 'student' } });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (OPD) — ASA เบื้องต้น 2, วิสัญญีพยาบาลรับได้', 'Sent to anesthesia (OPD) — preliminary ASA 2, nurse anesthetist may take it'); lg(c, `${TODAY} 09:05`, nm('sna01'), 'student', 'ส่งคำตอบให้ผู้รับรอง', 'Reply submitted for co-signature');
  /* IPD — hip fracture on apixaban: internist first */
  c = mk('PC14', 'P45', 'ipd', 'surg03', 'med', at(240), { service: 'Orthopedics', loc: 'ออร์โธปิดิกส์ 9A เตียง 7', urgency: 'urgent', dx: 'Fracture neck of right femur', op: 'Right bipolar hemiarthroplasty', proc: 'hipFracture', side: 'right', dur: 1.5, setting: 'inpatient', tDate: day(1), sRisk: 'intermediate', bw: 48, ht: 150, comorbid: ['Atrial fibrillation', 'On anticoagulants', 'Hip fracture', 'Elderly', 'Frailty'], meds: [{ g: 'Apixaban', s: '2.5 mg', q: 1, f: 'BID', r: 'PO', last: 'เมื่อคืน 20:00' }], invDone: ['CBC', 'BUN/Cr', 'Electrolytes', 'Coagulogram', 'Chest X-ray', 'ECG'], invTxt: 'ECG: AF rate 88, Hb 10.4, eGFR 48', reason: ['High-risk pre-anesthetic evaluation', 'Peri-operative medication management'], q: 'ผู้สูงอายุ AF on apixaban ต้องการผ่าตัดภายใน 48 ชม. ขอประเมินและวางแผน' },
    { by: 'surgeon', ans: A({ bw: '48', ht: '150', dz: ['heart'], hrt: ['af'], admit6: 'no', adl: 'no', stairs: 'no', medGrp: ['anticoag'], teeth: ['denture'], dasi: dasiAll(i => i < 2) }), obj: O(142, 70, { spo2: 95, labAbn: ['ecg'], hb: 10.4, egfr: 48 }) },
    { med: { status: 'req', reqAt: at(235), reqBy: nm('surg03'), q: 'ขอประเมินและเตรียมความพร้อมก่อนผ่าตัด (Right bipolar hemiarthroplasty) — ทำกิจวัตรประจำวันเองไม่ได้; ได้รับยาต้านการแข็งตัวของเลือด; ECG ผิดปกติ', why: ['m_adl', 'm_coag', 'm_lab'] } });
  lg(c, c.created, c.from, 'surgeon', 'บันทึกคำขอและส่งปรึกษาอายุรแพทย์ก่อน', 'Request saved; internist consulted first');
  /* IPD — emergency: internist step skipped, straight to the anesthesiologist */
  c = mk('PC15', 'P46', 'ipd', 'surg01', 'pending', at(25), { service: 'General surgery', loc: 'ER เตียงสังเกตอาการ 3', urgency: 'emergency', dx: 'Perforated peptic ulcer with generalized peritonitis', op: 'Exploratory laparotomy with omental patch repair', proc: 'emergLap', dur: 2, ebl: '500-1000', setting: 'inpatient', tDate: TODAY, sRisk: 'high', bw: 70, ht: 168, comorbid: ['Sepsis', 'Full stomach'], special: ['inv', 'icu'], invDone: ['CBC', 'BUN/Cr', 'Electrolytes', 'Chest X-ray', 'ECG'], invTxt: 'WBC 19,800, lactate 3.8, Cr 1.6', reason: ['High-risk pre-anesthetic evaluation', 'ICU / HDU planning'], q: 'Perforated PU มี sepsis ขอผ่าตัดด่วน' },
    { by: 'surgeon', ans: A({ bw: '70', ht: '168', dz: ['ht'], htCtl: 'unk', admit6: 'no', sob: 'yes', stairs: 'unk', smoke: 'current', alcohol: 'daily', medGrp: ['unk'] }), obj: O(98, 56, { spo2: 94, exam: ['None'], labAbn: ['ecg'] }) }, { med: { status: 'bypass' } });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (IPD) — ด่วนมาก ข้ามขั้นอายุรแพทย์, วิสัญญีแพทย์', 'Sent to anesthesia (IPD) — emergency, internist step skipped, anesthesiologist');
  /* IPD — healthy young man → nurse anesthetist */
  c = mk('PC16', 'P47', 'ipd', 'surg01', 'pending', at(80), { service: 'General surgery', loc: 'ศัลยกรรมชาย 2 เตียง 14', urgency: 'urgent', dx: 'Acute appendicitis', op: 'Laparoscopic appendectomy', proc: 'appendicectomy', approach: 'lap', dur: 1, setting: 'inpatient', tDate: TODAY, sRisk: 'intermediate', bw: 65, ht: 174, comorbid: ['Full stomach'], invDone: ['CBC'], invTxt: 'WBC 14,200', q: 'ผู้ป่วยแข็งแรง ขอผ่าตัดวันนี้' },
    { by: 'surgeon', ans: A({ bw: '65', ht: '174', alcohol: 'some' }), obj: O(118, 70, { spo2: 99 }) });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (IPD) — ASA เบื้องต้น 2, วิสัญญีพยาบาลรับได้', 'Sent to anesthesia (IPD) — preliminary ASA 2, nurse anesthetist may take it');
  /* IPD — pregnancy → anesthesiologist */
  c = mk('PC17', 'P48', 'ipd', 'surg01', 'pending', at(60), { service: 'General surgery', loc: 'สูติกรรม 5 เตียง 3', urgency: 'urgent', dx: 'Acute appendicitis in pregnancy (GA 20 wk)', op: 'Laparoscopic appendectomy', proc: 'appendicectomy', approach: 'lap', dur: 1, setting: 'inpatient', tDate: TODAY, sRisk: 'intermediate', bw: 60, ht: 159, comorbid: ['Pregnancy'], invDone: ['CBC'], invTxt: 'US: appendix 11 mm; fetal heart rate 148', q: 'ตั้งครรภ์ 20 สัปดาห์ ขอประเมินและวางแผนการระงับความรู้สึก สูติแพทย์รับทราบแล้ว' },
    { by: 'surgeon', ans: A({ bw: '60', ht: '159', preg: 'yes', reflux: 'yes' }), obj: O(108, 64, { spo2: 99 }) });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (IPD) — ASA เบื้องต้น 2, วิสัญญีแพทย์', 'Sent to anesthesia (IPD) — preliminary ASA 2, anesthesiologist');
  /* IPD — infant under 1 year → anesthesiologist */
  c = mk('PC18', 'P49', 'ipd', 'นพ.กิตติ ศักดิ์สิทธิ์', 'pending', at(300), { service: 'Pediatric surgery', loc: 'กุมารเวช 6 เตียง 2', dx: 'Right inguinal hernia', op: 'Right herniotomy', proc: 'pedHernia', side: 'right', dur: 1, setting: 'inpatient', tDate: day(1), sRisk: 'low', bw: 8.6, ht: 71, invDone: ['CBC'], q: 'ทารก 9 เดือน คลอดครบกำหนด แข็งแรงดี' },
    { by: 'surgeon', ans: A({ bw: '8.6', ht: '71' }), obj: O(88, 50, { spo2: 100 }) });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (IPD) — ASA เบื้องต้น 1, วิสัญญีแพทย์', 'Sent to anesthesia (IPD) — preliminary ASA 1, anesthesiologist');
  /* OPD — dialysis patient: internist first */
  c = mk('PC19', 'P50', 'opd', 'surg04', 'med', `${day(-1)} 15:30`, { service: 'Vascular surgery', loc: 'OPD ศัลยกรรมหลอดเลือด', dx: 'ESRD, needs permanent vascular access', op: 'Left brachiocephalic AV fistula creation', proc: 'avf', side: 'left', dur: 1.5, setting: 'ods', tDate: day(6), sRisk: 'low', bw: 59, ht: 163, comorbid: ['ESRD — on regular dialysis', 'Hypertension — poorly controlled', 'Anemia'], invDone: ['CBC', 'BUN/Cr', 'Electrolytes', 'ECG'], invTxt: 'K 5.1, Hb 9.6', reason: ['Regional anesthesia / analgesia plan'], q: 'ฟอกไต จ-พ-ศ ขอทำภายใต้ brachial plexus block' },
    { by: 'surgeon', ans: A({ bw: '59', ht: '163', dz: ['ht', 'kidney', 'blood'], htCtl: 'no', dialysis: 'yes', admit6: 'yes', stairs: 'unk', ...ODS, dasi: dasiAll(i => i < 7) }), obj: O(156, 88, { labAbn: ['hct'], hb: 9.6, egfr: 7 }) },
    { med: { status: 'req', reqAt: `${day(-1)} 15:35`, reqBy: nm('surg04'), q: 'ขอประเมินและเตรียมความพร้อมก่อนผ่าตัด (AV fistula creation) — ฟอกไตอยู่; ผล Hct ผิดปกติ (Hb 9.6)', why: ['m_dial', 'm_lab'] } });
  lg(c, c.created, c.from, 'surgeon', 'บันทึกคำขอและส่งปรึกษาอายุรแพทย์ก่อน', 'Request saved; internist consulted first');
  /* OPD — a nurse anesthetist escalated after examining the airway */
  c = mk('PC20', 'P51', 'opd', 'พญ.อรอุมา ชัยประเสริฐ', 'pending', `${day(-1)} 10:00`, { service: 'Gynecology', loc: 'OPD นรีเวช', dx: 'Symptomatic uterine fibroids', op: 'Total laparoscopic hysterectomy', proc: 'hystLap', approach: 'lap', dur: 2.5, setting: 'inpatient', tDate: day(14), sRisk: 'intermediate', bw: 63, ht: 155, invDone: ['CBC'], invTxt: 'Hb 11.9', q: 'ผู้ป่วยแข็งแรง ขอประเมินก่อนผ่าตัด' },
    { by: 'surgeon', ans: A({ bw: '63', ht: '155', preg: 'no', prevAnes: 'no' }), obj: O(116, 74, { spo2: 99 }) },
    { tri: { ovr: { route: 'md', by: nm('na02'), at: `${TODAY} 08:50`, reason: 'ตรวจพบ Mallampati 4 อ้าปากได้ 2.5 ซม. คางสั้น คาดว่าใส่ท่อช่วยหายใจยาก', esc: true } }, rep: { recvAt: `${TODAY} 08:30`, responder: nm('na02'), mode: 'pac', aw: 'difficult', issues: 'Mallampati 4, interincisor gap 2.5 cm, thyromental distance < 6 cm' } });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (OPD) — ASA เบื้องต้น 1, วิสัญญีพยาบาลรับได้', 'Sent to anesthesia (OPD) — preliminary ASA 1, nurse anesthetist may take it'); lg(c, `${TODAY} 08:30`, nm('na02'), 'cnra', 'รับเรื่อง', 'Took the request'); lg(c, `${TODAY} 08:50`, nm('na02'), 'cnra', 'ส่งต่อวิสัญญีแพทย์: คาดว่าใส่ท่อช่วยหายใจยาก', 'Escalated to an anesthesiologist: predicted difficult airway');
  /* OPD — answered and closed */
  c = mk('PC21', 'P55', 'opd', 'surg01', 'closed', `${day(-6)} 13:15`, { service: 'General surgery', loc: 'OPD ศัลยกรรม', dx: 'Grade III internal hemorrhoids', op: 'Hemorrhoidectomy (ODS)', proc: 'hemorrhoid', dur: 0.75, setting: 'ods', tDate: day(-1), sRisk: 'low', bw: 57, ht: 156, invDone: ['CBC'], q: 'ผู้ป่วยแข็งแรง นัด ODS' },
    { by: 'patient', at: db.pq.P55.at, code: db.pq.P55.code, ans: pqOf('P55'), obj: O(120, 76) },
    { owner: nm('na02'), rep: { recvAt: `${day(-5)} 09:10`, responder: nm('na02'), mode: 'pac', asa: '1', aw: 'normal', fc: 'ge4', fit: 'fit', npo: 'rcat', icuPlan: 'none', tech: 'RA', techs: ['Spinal block'], painPlan: ['Oral analgesics'], risksTold: 'yes', answer: 'ASA 1 เหมาะกับ ODS แนะนำ spinal anesthesia (saddle block) ให้คำแนะนำและเอกสารแล้ว', fu: 'none', sentAt: `${day(-5)} 09:40`, by: nm('na02'), byU: 'na02', byLv: 'cnra' } });
  lg(c, c.created, c.from, 'surgeon', 'ส่งปรึกษาวิสัญญี (OPD)', 'Sent to anesthesia (OPD)'); lg(c, `${day(-5)} 09:40`, nm('na02'), 'cnra', 'ส่งคำตอบถึงศัลยแพทย์', 'Reply sent to the surgeon'); lg(c, `${day(-5)} 14:00`, c.from, 'surgeon', 'ศัลยแพทย์รับทราบและปิดเรื่อง', 'Surgeon acknowledged and closed');

  /* ---- clinic appointments: link to requests, add this afternoon's list ---- */
  const A0 = id => db.pac.find(a => a.id === id);
  db.pac = db.pac.filter(a => a.id !== 'A1');   // that patient is an inpatient: his request (PC1) now lives in the IPD list
  if (A0('A2')) A0('A2').cid = 'PC2';
  db.pac.push(
    { id: 'A7', pid: 'P38', time: '13:00', status: 'waiting', op: 'Laparoscopic cholecystectomy (ODS)', ods: 'yes', cid: 'PC7', rec: {} },
    { id: 'A8', pid: 'P42', time: '13:20', status: 'waiting', op: 'Total thyroidectomy with nerve monitoring', ods: 'no', cid: 'PC11', rec: {} },
    { id: 'A9', pid: 'P52', time: '13:40', status: 'waiting', op: 'Arthroscopic partial meniscectomy, right knee (ODS)', ods: 'yes', rec: {} },
    { id: 'A10', pid: 'P53', time: '14:00', status: 'waiting', op: 'Excision of left breast mass (ODS)', ods: 'yes', rec: {} },
    { id: 'A11', pid: 'P54', time: '14:20', status: 'waiting', op: 'Laparoscopic cholecystectomy', ods: 'no', obj: O(152, 90, { spo2: 96, hba1c: 8.4 }), rec: {} },
    { id: 'A12', pid: 'P44', time: '14:40', status: 'waiting', op: 'Left breast-conserving surgery', ods: 'no', cid: 'PC13', rec: {} });

  /* ---- more of everything else ---- */
  const an = n => `${String(n).padStart(5, '0')}/${y}`;
  mkCase(db, { id: 'C21', pid: 'P56', an: an(8871), anNo: an(4161), or: '505/4', ward: 'ศัลยกรรมชาย 1', status: 'booked', start: '14:00', surgeon: nm('surg01'), dx: 'Symptomatic gallstones', op: 'Laparoscopic cholecystectomy' });
  mkCase(db, { id: 'C22', pid: 'P57', an: an(8872), anNo: an(4162), or: '509/4', ward: 'ออร์โธปิดิกส์ 9A', status: 'booked', start: '13:30', surgeon: nm('surg03'), dx: 'Primary OA right knee', op: 'Right total knee arthroplasty' });
  mkCase(db, { id: 'C23', pid: 'P58', an: an(8873), anNo: an(4163), or: '501/3', ward: 'กุมารเวช 6', status: 'booked', start: '13:00', surgeon: nm('surg02'), dx: 'Chronic tonsillitis with adenoid hypertrophy', op: 'Tonsillectomy and adenoidectomy' });
  db.ward.push({ id: 'W5', pid: 'P50', created: at(35), status: 'pending', ward: 'อายุรกรรมชาย 3', bed: '9', by: 'พญ.ธิดารัตน์ วงศ์ไชย (Med R2)', urgency: 'urgent', req: { type: 'iv', reason: 'ผู้ป่วยฟอกไต เส้นเลือดเปราะ แทงเส้นไม่ได้ 4 ครั้ง ต้องการ IV สำหรับยาปฏิชีวนะ (เลี่ยงแขนซ้ายที่จะทำ AVF)', antico: 'no', plt: '188', inr: '1.1', consentDone: 'yes' }, rep: {} });
  db.chronic.push({ id: 'K6', pid: 'P40', dx: 'Chronic knee pain from osteoarthritis, awaiting TKA', next: day(14), type: 'nociceptive', visits: [{ date: day(-28), nrs: 7, note: 'New case' }, { date: TODAY, nrs: 5, note: 'Exercise program, topical NSAID' }],
    assess: { cc: 'ปวดเข่าขวาเรื้อรัง 3 ปี ขึ้นลงบันไดลำบาก', regions: ['Leg (R)'], dur: 36, chars: ['Aching'], worst: 8, least: 3, avg: 5, now: 5 }, meds: [{ drug: 'Paracetamol', dose: '1000 mg TID' }], plan: { inter: [], nonph: ['Exercise program', 'Physiotherapy'] } });
  /* v6: two day-surgery patients who went home yesterday — the first has answered the follow-up questions from her phone (in Vietnamese,
     with worrying answers), the second has not answered yet. Both still wait for their post-operative visit record. */
  pat('P59', '71630/69', 'น.ส.', 'เหงียน ถิ', 'ลาน', 'Ms. Nguyen Thi Lan', 'F', '1994-03-08', { vitals: V_(110, 68, 74, 99, 54, 158), right: 'ชำระเงินเอง (Self-pay)' });
  pat('P60', '71655/69', 'นาย', 'ธนากร', 'อินทร์แก้ว', 'Mr. Thanakorn Inkaew', 'M', '1986-11-21', { vitals: V_(122, 76, 68, 99, 72, 174), right: 'ประกันสังคม (SSS)' });
  const s24 = new Date(addDay(NOW, -1)); s24.setHours(9, 10, 0, 0); const s25 = new Date(addDay(NOW, -1)); s25.setHours(11, 0, 0, 0);
  mkCase(db, { id: 'C24', pid: 'P59', an: an(8874), anNo: an(4164), date: day(-1), or: '503/2', ward: 'ODS', status: 'ward', startDate: s24, dur: 60, dest: 'home', surgeon: nm('surg01'), dx: 'Symptomatic gallstones', op: 'Laparoscopic cholecystectomy (ODS)', proc: 'lapChole', svc: 'General surgery', asa: 1,
    plan: 'GA', tech: ['Oro-endotracheal tube'], pain: ['Oral analgesics'], site: ['Intra-abdomen (upper-laparoscopic)'], extra: { apfel: { f: 1, ns: 1, h: 0, op: 1 } }, base: { sbp: 110, dbp: 68, hr: 74 }, seed: 83 });
  mkCase(db, { id: 'C25', pid: 'P60', an: an(8875), anNo: an(4165), date: day(-1), or: '503/2', ward: 'ODS', status: 'ward', startDate: s25, dur: 65, dest: 'home', surgeon: nm('surg01'), dx: 'Right inguinal hernia', op: 'Open right inguinal hernia repair (ODS)', proc: 'inguinal', svc: 'General surgery', asa: 1,
    plan: 'GA combined RA', tech: ['Laryngeal mask airway', 'Ilioinguinal/iliohypogastric block', 'Ultrasound'], pain: ['Peripheral nerve block (single)', 'Oral analgesics'], site: ['Intra-abdomen (lower-open)'], base: { sbp: 122, dbp: 76, hr: 68 }, seed: 89 });
  if (typeof v6Seed === 'function') v6Seed(db);   /* v6: results repository, blood bank, alerts, quality data … */
  if (typeof v7Seed === 'function') v7Seed(db);   /* v7: sample values behind the new pictures and graphs */
  return db;
}
