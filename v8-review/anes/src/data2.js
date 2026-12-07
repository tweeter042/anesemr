/* ===== More mock data (fictitious) ===== */
const Rx = (g, s, q, f, last, ins) => ({ g, s, q, f, r: DRUG[g] ? DRUG[g].r : 'PO', last, ins: ins || (DRUG[g] ? DRUG[g].ins : '') });
const ROS_KEYS = Object.keys(LISTS.ros);

function mkPreop(c, p, o) {
  const ros = {};
  ROS_KEYS.forEach(k => { if (k === 'ob' && p.sex !== 'F') return; ros['ros_' + k] = (o.ros && o.ros[k]) || ['Normal']; });
  if (p.sex === 'F' && !(o.ros && o.ros.ob)) ros.ros_ob = ['LMP'];
  const v = p.vitals || {};
  return Object.assign({
    or: c.or, ward: c.ward, serviceTime: o.st || 'el_office', consent: 'written', services: [o.svc], preDx: c.surgeonDx, op: c.surgeonOp, proc: o.proc, asa: String(o.asa), asaE: o.E ? ['E'] : [],
    clinical: p.admission, allergyAdd: 'no', prevAdd: 'no', famHx: 'no', alcohol: o.alcohol || 'no', smoking: o.smoking || 'no', smokingStop: o.smokingStop, herbal: 'no', substance: [],
    bt: v.bt, sbp: v.sbp, dbp: v.dbp, hr: v.hr, rr: v.rr, spo2: v.spo2, bw: v.bw, ht: v.ht,
    artAirway: 'no', dental: ['Normal'], mallampati: o.mp || '2', iig: 'ge3', ulbt: '1', tmd: 'ge6', neck: 'normal', expDA: o.expDA || 'no',
    ga: 'normal', neuro: 'normal', heart: o.heart || 'normal', heartTxt: o.heartTxt, lungs: 'normal', abd: 'normal', ext: 'normal',
    npo: 'amn', icu: o.icu ? 'yes' : 'no', icuTxt: o.icu, consult: 'no', plan: o.plan, tech: o.tech || [], pain: o.pain || [], riskDiscussed: 'yes',
    meds: (p.meds || []).map(m => ({ ...m })), urg: o.urg || 'elective', mets: o.mets, rcri: o.rcri, mods: o.mods || ['Normal'], active: ['Normal']
  }, ros, o.extra || {});
}
function mkIntra(c, o, start, dur) {
  const ga = /GA/.test(o.plan), t = m => hm(addMin(start, m));
  const ev = [{ t: t(0), c: 'start' }, { t: t(5), c: 'induction' }];
  if (ga) ev.push({ t: t(7), c: 'intubation' });
  ev.push({ t: t(20), c: 'incision' });
  const done = dur != null;
  if (done) { ev.push({ t: t(dur - 15), c: 'endop' }); if (ga) ev.push({ t: t(dur - 6), c: 'extubation' }); ev.push({ t: t(dur), c: 'out' }); }
  const dl = ga ? [{ t: t(4), drug: 'Fentanyl', dose: '100', unit: 'mcg', route: 'IV' }, { t: t(5), drug: 'Propofol', dose: '150', unit: 'mg', route: 'IV' }, { t: t(5), drug: 'Rocuronium', dose: '50', unit: 'mg', route: 'IV' }, { t: t(15), drug: 'Dexamethasone', dose: '8', unit: 'mg', route: 'IV' }, { t: t(18), drug: 'Cefazolin', dose: '2', unit: 'g', route: 'IV' }]
    : [{ t: t(5), drug: 'Bupivacaine 0.5% heavy', dose: '2.8', unit: 'mL', route: 'IT' }, { t: t(12), drug: 'Phenylephrine', dose: '100', unit: 'mcg', route: 'IV' }, { t: t(18), drug: 'Cefazolin', dose: '2', unit: 'g', route: 'IV' }];
  if (done && ga) dl.push({ t: t(dur - 25), drug: 'Ondansetron', dose: '4', unit: 'mg', route: 'IV' }, { t: t(dur - 8), drug: 'Sugammadex', dose: '200', unit: 'mg', route: 'IV' });
  const n = Math.max(3, Math.round((done ? dur : (NOW - start) / 60000) / 5));
  return {
    postDx: done ? c.surgeonDx : '', opDone: c.surgeonOp, anesStart: t(0), opStart: t(20), opEnd: done ? t(dur - 15) : '', anesEnd: done ? t(dur) : '',
    position: o.pos || ['Supine'], site: o.site || [], mainTech: o.plan, tech: o.tech || [], awDevice: ga ? (o.dlt ? 'Double-lumen tube' : 'Oral ETT') : 'None', awSize: ga ? (o.dlt ? '37 Fr L' : '7.0') : '', cl: ga ? (o.cl || '2a') : '', laryngo: ga ? 'Video laryngoscope' : 'Not applicable', attempts: ga ? '1' : '', da: 'no',
    providers: [{ name: o.staff || 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', start: t(0), end: done ? t(dur) : '' }, { name: o.second || 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', role: o.secondRole || 'cnra', start: t(0), end: done ? t(dur) : '' }],
    agents: [], cryst: Math.round(n * 60), ebl: o.ebl || 50, urine: done ? 150 : 40, monitors: ['ECG', 'NIBP', 'SpO₂', 'EtCO₂', 'Temperature', ...(o.mon || [])], whoIn: LISTS.who.signIn, whoTime: LISTS.who.timeOut, whoOut: done ? LISTS.who.signOut : [], comp: done ? 'no' : '',
    vitals: genVitals(start, n, o.base || { sbp: 130, dbp: 78, hr: 76 }, o.seed || 7, ga ? 'ga' : 'spinal'), events: ev, druglog: dl
  };
}
function mkPacu(c, start, o, discharged) {
  const t = m => hm(addMin(start, m));
  const r = { arrive: t(0), handFrom: o.second || 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', handover: ['Identity & procedure', 'Anesthetic technique', 'Intra-op events', 'Allergy & drugs given', 'Fluid / blood balance', 'Analgesia plan'], awArr: 'none', o2: 'cannula', conscious: 'awake',
    obs: [{ t: t(0), sbp: 128, dbp: 74, hr: 82, rr: 16, spo2: 98, temp: 36.3, pain: 4, sed: '1', ald: 9 }, { t: t(15), sbp: 124, dbp: 72, hr: 78, rr: 16, spo2: 98, temp: 36.5, pain: 3, sed: '0', ald: 10 }],
    aldrete: { act: 2, resp: 2, circ: 2, cons: 2, spo2: 2 }, ponv: 'none', shiver: 'none', comp: 'no' };
  if (discharged) Object.assign(r, { dcTime: t(55), dest: o.dest || 'ward', dcBy: o.staff || 'นพ.ธีรวัฒน์ สุขเกษม', unplannedICU: 'no' });
  return r;
}
function mkCase(db, o) {
  const p = db.P[o.pid];
  const date = o.date || TODAY;
  const c = { id: o.id, pid: o.pid, an: o.an, anNo: o.anNo, date, or: o.or, ward: o.ward, status: o.status, start: o.start, surgeon: o.surgeon, surgeonDx: o.dx, surgeonOp: o.op, preop: {}, intra: {}, pacu: {}, postop: {}, sign: {} };
  if (o.status !== 'booked') c.preop = mkPreop(c, p, o);
  if (o.status === 'preop') { ['plan', 'tech', 'pain', 'npo', 'riskDiscussed', 'consent', 'mallampati', 'expDA'].forEach(k => { delete c.preop[k]; }); }
  else if (o.status !== 'booked') c.sign.preop = { by: o.staff || 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', at: `${ymd(addDay(new Date(date + 'T00:00'), -1))} 15:30` };
  let start;
  if (o.startDate) start = o.startDate;
  if (['intraop', 'pacu', 'ward', 'done'].includes(o.status)) {
    const done = o.status !== 'intraop';
    c.intra = mkIntra(c, o, start, done ? o.dur : null);
    c.start = hm(start);
    if (done) c.sign.intra = { by: o.staff || 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', at: hm(addMin(start, o.dur + 3)) };
  }
  if (['pacu', 'ward', 'done'].includes(o.status)) {
    c.pacu = mkPacu(c, addMin(start, o.dur + 5), o, o.status !== 'pacu');
    if (o.status !== 'pacu') c.sign.pacu = { by: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', role: 'cnra', at: hm(addMin(start, o.dur + 60)) };
  }
  if (o.status === 'done') { c.postop = { vDate: TODAY, vTime: '08:30', vType: 'bedside', visitor: 'พญ.ณิชา วัฒนกุล (R2)', nrsRest: 2, nrsMove: 4, painSat: 'good', comps: ['None'], sat: '5', outcome: 'close', unplanned: [] }; c.sign.postop = { by: 'พญ.ณิชา วัฒนกุล (R2)', role: 'resident', at: `${TODAY} 08:45`, cosign: 'พญ.ศิริพร กิตติคุณ' }; }
  db.cases.push(c);
  return c;
}

function buildDB2() {
  const db = buildDB();
  const y = beYear(), yest = ymd(addDay(NOW, -1)), T0 = new Date(NOW); T0.setSeconds(0, 0);
  const P = db.P;
  const pat = (id, hn, prefix, fname, lname, en, sex, dob, extra) => { P[id] = Object.assign({ id, hn, prefix, fname, lname, en, sex, dob, right: 'บัตรทอง (UC)', allergies: [], prevAnes: [], meds: [], labs: {}, vitals: {}, cxr: 'Not done', ekg: 'Not done', blood: { abo: 'O', rh: 'Positive', ts: 'Not required', units: '—' } }, extra); };
  const lab = (o, at) => ({ labsAt: at || `${yest} 10:00`, labs: o });
  // existing PAC / consult patients get structured meds
  P.P11.meds = [Rx('Losartan', '100 mg', 1, 'OD', `${yest} 08:00`)];
  // ---- new patients ----
  pat('P22', '20511/54', 'นาย', 'สมพงษ์', 'ใจกล้า', 'Mr. Sompong Jaikla', 'M', '1955-04-02', { right: 'ข้าราชการ (CSMBS)',
    meds: [Rx('Aspirin', '81 mg', 1, 'OD', `${TODAY} 06:00`, 'cont'), Rx('Metformin', '1000 mg', 1, 'BID', `${yest} 18:00`), Rx('Empagliflozin', '25 mg', 1, 'OD', `${ymd(addDay(NOW, -4))} 08:00`), Rx('Insulin glargine', 'units', 18, 'HS', `${yest} 21:00`), Rx('Losartan', '50 mg', 1, 'OD', `${ymd(addDay(NOW, -1))} 08:00`), Rx('Atorvastatin', '40 mg', 1, 'HS', `${yest} 21:00`), Rx('Bisoprolol', '5 mg', 1, 'OD', `${TODAY} 06:00`)],
    vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.6, sbp: 138, dbp: 80, hr: 64, rr: 16, spo2: 97, bw: 74, ht: 167 },
    admission: 'มะเร็งลำไส้ใหญ่ ascending colon, CAD s/p DES RCA 14 เดือนก่อน (chronic coronary syndrome) เดินขึ้นบันได 1 ชั้นเหนื่อย, DM on insulin HbA1c 8.9%', ...lab({ Hb: 10.4, Hct: 31.8, WBC: 7.0, Plt: 256, BUN: 21, Cr: 1.3, eGFR: 56, Glu: 186, Na: 137, K: 4.4, Cl: 101, HCO3: 24, PT: 12.0, INR: 1.0, aPTT: 29, Alb: 3.4, NTproBNP: 450 }),
    ekg: 'Sinus rhythm 64/min, old inferior Q waves', cxr: 'Normal heart size, clear lungs', blood: { abo: 'A', rh: 'Positive', ts: 'Type & screen done', units: 'PRC 2 units' } });
  pat('P23', '61733/67', 'น.ส.', 'วรรณา', 'สุขสม', 'Ms. Wanna Suksom', 'F', '1981-02-14', { right: 'ประกันสังคม (SSS)',
    meds: [Rx('Semaglutide (weekly injection)', '2.4 mg', 1, 'Weekly', `${ymd(addDay(NOW, -3))} 08:00`), Rx('Amlodipine', '5 mg', 1, 'OD', `${TODAY} 06:00`), Rx('Omeprazole', '20 mg', 1, 'OD', `${TODAY} 06:00`)],
    vitals: { src: 'opd', at: `${ymd(addDay(NOW, -7))} 09:40`, bt: 36.7, sbp: 136, dbp: 84, hr: 88, rr: 18, spo2: 96, bw: 112, ht: 159 },
    admission: 'Morbid obesity BMI 44 ไม่ตอบสนองต่อการควบคุมอาหารและยา semaglutide 2.4 mg/สัปดาห์ (ขนาดเต็ม 3 เดือน) นอนกรน ง่วงกลางวัน', ...lab({ Hb: 12.8, Hct: 38.5, WBC: 8.2, Plt: 310, BUN: 12, Cr: 0.7, Glu: 104, Na: 139, K: 4.0, AST: 38, ALT: 52, Alb: 4.1 }, `${ymd(addDay(NOW, -7))} 10:30`), ekg: 'Normal sinus rhythm' });
  pat('P24', '09981/49', 'นาง', 'ทองใบ', 'ศรีเมือง', 'Mrs. Thongbai Srimuang', 'F', '1942-08-19', {
    allergies: [{ agent: 'Sulfa', reaction: 'Rash' }],
    meds: [Rx('Apixaban', '2.5 mg', 1, 'BID', `${yest} 20:00`), Rx('Furosemide', '20 mg', 1, 'OD', `${yest} 08:00`), Rx('Bisoprolol', '2.5 mg', 1, 'OD', `${TODAY} 06:00`), Rx('Calcium carbonate', '1000 mg', 1, 'OD', `${yest} 08:00`)],
    vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 37.0, sbp: 118, dbp: 64, hr: 86, rr: 20, spo2: 95, bw: 45, ht: 150 },
    admission: 'ล้มในบ้าน ปวดสะโพกขวา intertrochanteric fracture, AF on apixaban, severe aortic stenosis (AVA 0.8 cm², mean gradient 44) ไม่มีอาการเจ็บหน้าอก/เป็นลม, เดินด้วย walker', ...lab({ Hb: 10.1, Hct: 30.6, WBC: 9.4, Plt: 188, BUN: 28, Cr: 1.2, eGFR: 41, Glu: 118, Na: 134, K: 4.1, PT: 13.9, INR: 1.2, aPTT: 33 }, `${TODAY} 05:20`),
    ekg: 'Atrial fibrillation 86/min, LVH with strain', cxr: 'Cardiomegaly, aortic knob calcification', echo: 'Severe AS (AVA 0.8 cm², mean PG 44 mmHg), LVEF 60%', blood: { abo: 'B', rh: 'Positive', ts: 'Crossmatch done', units: 'PRC 2 units' } });
  pat('P25', '31220/57', 'นาย', 'วิชัย', 'คงเจริญ', 'Mr. Wichai Kongcharoen', 'M', '1960-03-27', {
    meds: [Rx('Aspirin', '81 mg', 1, 'OD', `${yest} 08:00`), Rx('Amlodipine', '10 mg', 1, 'OD', `${TODAY} 06:00`), Rx('Simvastatin', '20 mg', 1, 'HS', `${yest} 21:00`)],
    vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.6, sbp: 142, dbp: 82, hr: 70, rr: 16, spo2: 98, bw: 70, ht: 170 },
    admission: 'Symptomatic gallstones, complete heart block s/p dual-chamber pacemaker 2019 (pacemaker-dependent), interrogation ครั้งล่าสุด 14 เดือนก่อน', ...lab({ Hb: 13.6, Hct: 41, WBC: 6.8, Plt: 221, BUN: 15, Cr: 1.0, Glu: 98, Na: 140, K: 4.2 }),
    ekg: 'Paced rhythm 70/min (DDD)', cxr: 'Dual-chamber pacemaker in situ' });
  pat('P26', '70901/69', 'ด.ช.', 'นันทกร', 'บุญยืน', 'Master Nanthakorn Boonyuen', 'M', ymd(addDay(NOW, -62)), {
    vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.8, sbp: 76, dbp: 42, hr: 148, rr: 42, spo2: 98, bw: 3.1, ht: 50 },
    admission: 'อดีตทารกคลอดก่อนกำหนด GA 32 สัปดาห์ ปัจจุบันอายุ 2 เดือน (PCA ~41 สัปดาห์) ไส้เลื่อนขาหนีบขวา เคยมี apnea of prematurity', ...lab({ Hb: 10.2, Hct: 30.1, WBC: 9.1, Plt: 340 }) });
  pat('P27', '71455/69', 'นาง', 'สุนิสา', 'บุญมาก', 'Mrs. Sunisa Boonmak', 'F', '1995-01-30', { right: 'ประกันสังคม (SSS)',
    meds: [Rx('Prenatal multivitamin', '1 tab', 1, 'OD', `${yest} 08:00`)],
    vitals: { src: 'ward', at: `${TODAY} ${hm(addMin(T0, -40))}`, bt: 36.9, sbp: 168, dbp: 112, hr: 96, rr: 20, spo2: 98, bw: 72, ht: 160 },
    admission: 'G1P0 GA 36+1 wks, preeclampsia with severe features (BP 168/112, ปวดศีรษะ, ตามัว) ได้ MgSO4 + labetalol, plt 85,000 ทารก NST non-reactive', ...lab({ Hb: 11.8, Hct: 35.2, WBC: 12.1, Plt: 85, BUN: 14, Cr: 0.9, AST: 62, ALT: 58, PT: 12.4, INR: 1.04, aPTT: 31 }, `${TODAY} ${hm(addMin(T0, -60))}`),
    blood: { abo: 'O', rh: 'Positive', ts: 'Crossmatch done', units: 'PRC 2 units, Plt 6 units' } });
  pat('P28', '27765/56', 'นาย', 'ประยูร', 'ทองสุข', 'Mr. Prayoon Thongsuk', 'M', '1968-10-10', {
    meds: [Rx('Amlodipine', '10 mg', 1, 'OD', `${TODAY} 06:00`), Rx('Sevelamer', '800 mg', 2, 'TID', `${yest} 18:00`), Rx('Folic acid', '5 mg', 1, 'OD', `${yest} 08:00`)],
    vitals: { src: 'opd', at: `${TODAY} 07:00`, bt: 36.5, sbp: 152, dbp: 86, hr: 78, rr: 16, spo2: 98, bw: 61, ht: 165 },
    admission: 'ESRD on HD สัปดาห์ละ 3 ครั้ง (ฟอกล่าสุดเมื่อวาน) ผ่าน tunneled catheter นัดทำ AV fistula แขนซ้าย', ...lab({ Hb: 9.4, Hct: 28.5, WBC: 6.1, Plt: 190, BUN: 48, Cr: 8.9, Na: 136, K: 5.4, Cl: 100, HCO3: 20 }, `${TODAY} 06:30`), ekg: 'Sinus rhythm, peaked T waves (mild)' });
  pat('P29', '60104/67', 'น.ส.', 'ลลิตา', 'ใจดี', 'Ms. Lalita Jaidee', 'F', '1988-06-06', {
    meds: [], vitals: { src: 'opd', at: `${ymd(addDay(NOW, -9))} 09:00`, bt: 36.5, sbp: 112, dbp: 70, hr: 74, rr: 16, spo2: 99, bw: 54, ht: 162 },
    admission: 'มะเร็งเต้านมขวา T2N0 ไม่มีโรคประจำตัว เคยคลื่นไส้อาเจียนมากหลังผ่าตัดไส้ติ่ง เมารถง่าย', ...lab({ Hb: 12.9, Hct: 39, WBC: 6.6, Plt: 270, UPT: 'Negative' }, `${ymd(addDay(NOW, -9))} 10:00`) });
  pat('P30', '38846/58', 'นาย', 'อนันต์', 'วงศ์ใหญ่', 'Mr. Anan Wongyai', 'M', '1963-12-01', {
    meds: [Rx('Budesonide/formoterol', '160/4.5 mcg', 2, 'BID', `${TODAY} 06:00`), Rx('Tiotropium', '2.5 mcg', 2, 'OD', `${TODAY} 06:00`), Rx('Salbutamol inhaler', '100 mcg/puff', 2, 'PRN', `${yest} 22:00`)],
    vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.6, sbp: 128, dbp: 76, hr: 80, rr: 18, spo2: 95, bw: 66, ht: 171 },
    admission: 'ก้อนที่ปอดขวาบน 2.8 cm (adenocarcinoma) COPD GOLD 2 (FEV1 62%, DLCO 68%) อดีตสูบบุหรี่ 40 pack-years เลิก 1 ปี', ...lab({ Hb: 14.1, Hct: 42.5, WBC: 7.7, Plt: 240, BUN: 14, Cr: 0.9, Na: 139, K: 4.1 }),
    ekg: 'Sinus rhythm, right axis deviation', cxr: 'RUL nodule, hyperinflation', blood: { abo: 'A', rh: 'Positive', ts: 'Type & screen done', units: 'PRC 2 units' } });
  pat('P31', '44287/59', 'นาง', 'พรทิพย์', 'มณีวงศ์', 'Mrs. Pornthip Maneewong', 'F', '1970-07-15', {
    meds: [Rx('Rivaroxaban', '20 mg', 1, 'OD', `${yest} 20:00`), Rx('Pregabalin', '75 mg', 1, 'BID', `${yest} 20:00`), Rx('Tramadol', '50 mg', 1, 'PRN', `${yest} 22:00`), Rx('Combined oral contraceptive', '1 tab', 1, 'OD', `${yest} 21:00`)],
    vitals: { src: 'opd', at: `${ymd(addDay(NOW, -5))} 13:00`, bt: 36.4, sbp: 124, dbp: 78, hr: 72, rr: 16, spo2: 99, bw: 68, ht: 158 },
    admission: 'Degenerative spondylolisthesis L4-5 ปวดร้าวลงขา 2 ปี, DVT ขาซ้าย 4 เดือนก่อน on rivaroxaban', ...lab({ Hb: 12.6, Hct: 38, WBC: 6.9, Plt: 262, BUN: 12, Cr: 0.8, PT: 13.1, INR: 1.1 }, `${ymd(addDay(NOW, -5))} 14:00`) });
  pat('P32', '50972/65', 'นาย', 'ธีระ', 'สมบูรณ์', 'Mr. Teera Somboon', 'M', '1976-09-23', {
    meds: [Rx('Amlodipine', '5 mg', 1, 'OD', `${TODAY} 06:00`), Rx('Tamsulosin', '0.4 mg', 1, 'HS', `${yest} 21:00`)],
    vitals: { src: 'opd', at: `${TODAY} 07:30`, bt: 36.5, sbp: 134, dbp: 82, hr: 70, rr: 16, spo2: 99, bw: 76, ht: 172 },
    admission: 'ต้อกระจกตาซ้าย, HT ควบคุมได้, BPH on tamsulosin', ...lab({ Glu: 96 }) });
  pat('P33', '58830/66', 'นาง', 'นิภา', 'แก้วใส', 'Mrs. Nipa Kaewsai', 'F', '1984-03-08', {
    meds: [Rx('Ferrous fumarate', '200 mg', 1, 'OD', `${yest} 08:00`)], vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.6, sbp: 118, dbp: 72, hr: 76, rr: 16, spo2: 99, bw: 60, ht: 157 },
    admission: 'Myoma uteri ขนาดใหญ่ มีเลือดออกผิดปกติ ซีด', ...lab({ Hb: 10.8, Hct: 32.9, WBC: 7.2, Plt: 302, UPT: 'Negative' }) });
  pat('P34', '66028/67', 'นาย', 'จักรพันธ์', 'ศรีสวัสดิ์', 'Mr. Jakkaphan Srisawat', 'M', '1967-05-19', {
    meds: [Rx('Insulin glargine', 'units', 24, 'HS', `${yest} 21:00`), Rx('Insulin aspart', 'units', 8, 'TID', `${yest} 18:00`), Rx('Omeprazole', '20 mg', 1, 'OD', `${yest} 08:00`)],
    vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 37.4, sbp: 126, dbp: 74, hr: 92, rr: 18, spo2: 97, bw: 58, ht: 168 },
    admission: 'Pancreatic head mass with obstructive jaundice s/p ERCP stent, DM poorly controlled (HbA1c 10.2%), น้ำหนักลด 8 kg', ...lab({ Hb: 11.0, Hct: 33, WBC: 10.5, Plt: 210, BUN: 18, Cr: 0.9, Glu: 246, Na: 133, K: 3.8, AST: 88, ALT: 104, TB: 5.8, Alb: 2.9, PT: 14.6, INR: 1.3 }) });
  pat('P35', '15523/51', 'นาง', 'เพ็ญศรี', 'ทองดี', 'Mrs. Pensri Thongdee', 'F', '1959-11-11', {
    meds: [Rx('Tiotropium', '18 mcg', 1, 'OD', `${TODAY} 06:00`), Rx('Losartan', '50 mg', 1, 'OD', `${yest} 08:00`), Rx('Atorvastatin', '20 mg', 1, 'HS', `${yest} 21:00`), Rx('Aspirin', '81 mg', 1, 'OD', `${yest} 08:00`)],
    vitals: { src: 'opd', at: `${ymd(addDay(NOW, -3))} 10:00`, bt: 36.5, sbp: 146, dbp: 84, hr: 82, rr: 18, spo2: 95, bw: 52, ht: 155 },
    admission: 'Infrarenal AAA 6.2 cm, COPD, CKD stage 3b', ...lab({ Hb: 11.9, Hct: 36, Plt: 230, BUN: 26, Cr: 1.5, eGFR: 36, K: 4.6 }) });
  pat('P36', '47719/60', 'นาย', 'ประสิทธิ์', 'แสงดี', 'Mr. Prasit Saengdee', 'M', '1953-02-02', { meds: [Rx('Celecoxib', '200 mg', 1, 'OD', `${yest} 08:00`), Rx('Paracetamol', '500 mg', 2, 'QID', `${TODAY} 06:00`)] });
  pat('P37', '52266/61', 'นาง', 'วันดี', 'ศรีทอง', 'Mrs. Wandee Srithong', 'F', '1950-12-25', { meds: [Rx('Pregabalin', '75 mg', 1, 'BID', `${yest} 20:00`), Rx('Amitriptyline', '10 mg', 1, 'HS', `${yest} 21:00`)] });

  // ---- new cases ----
  const an = n => `${String(n).padStart(5, '0')}/${y}`;
  const S = (o) => mkCase(db, o);
  S({ id: 'C9', pid: 'P22', an: an(8851), anNo: an(4141), or: '507/2', ward: 'ศัลยกรรมชาย 1', status: 'ready', start: '12:30', surgeon: 'นพ.ชัยวัฒน์ รุ่งเรือง', dx: 'Adenocarcinoma of ascending colon', op: 'Laparoscopic right hemicolectomy', proc: 'lapColorectal', svc: 'Colorectal surgery', asa: 3,
    ros: { cvs: ['Hypertension — well controlled', 'Coronary artery disease / stent > 3 mo'], endo: ['Diabetes — poorly controlled', 'Dyslipidemia'], heme: ['Anemia', 'On antiplatelets'], other: ['Elderly', 'Cancer (oncologic state)'] },
    plan: 'GA combined RA', tech: ['Oro-endotracheal tube', 'Transversus abdominis plane block', 'Ultrasound', 'Low flow anesthesia'], pain: ['IV analgesics (as needed)', 'Peripheral nerve block (single)', 'Oral analgesics'],
    mets: 'lt4', rcri: { hr: 1, ihd: 1, chf: 0, cvd: 0, ins: 1, cr: 0 }, mods: ['Prior PCI / CABG'], extra: { pciType: 'des', pciInd: 'ccs', pciDate: ymd(addDay(NOW, -425)), ntprobnp: 450, dasi: { d0: 2.75, d1: 1.75, d2: 2.75, d3: 0, d4: 0, d5: 2.7, d6: 3.5, d7: 0, d8: 0, d9: 0, d10: 0, d11: 0 } } });
  S({ id: 'C10', pid: 'P23', an: an(8853), anNo: an(4142), or: '503/2', ward: 'ศัลยกรรมหญิง 2', status: 'preop', start: '10:30', surgeon: 'นพ.กิตติ ศักดิ์สิทธิ์', dx: 'Morbid obesity (BMI 44) with OSA', op: 'Laparoscopic sleeve gastrectomy', proc: 'bariatric', svc: 'General surgery', asa: 3,
    ros: { cvs: ['Hypertension — well controlled'], resp: ['Snoring', 'OSA/OHS'], gi: ['GERD', 'Delayed gastric emptying'], endo: ['Morbid obesity (BMI ≥ 40)'] }, mets: 'ge4', extra: { stopbang: { s: 1, t: 1, o: 1, p: 1, b: 1, a: 0, n: 0, g: 0 } } });
  S({ id: 'C11', pid: 'P24', an: an(8855), anNo: an(4143), or: '505/3', ward: 'ออร์โธปิดิกส์ 9A', status: 'preop', start: '15:00', surgeon: 'พญ.รัชนี วงศ์ใหญ่', dx: 'Right intertrochanteric fracture', op: 'Proximal femoral nail antirotation (PFNA), right hip', proc: 'hipFracture', svc: 'Orthopedics', asa: 4, st: 'el_ot', urg: 'urgent',
    ros: { cvs: ['Severe valve dysfunction', 'Atrial fibrillation', 'Heart failure — EF > 40% (stable)'], heme: ['Anemia', 'On anticoagulants'], renal: ['Chronic kidney disease (not on dialysis)'], msk: ['Hip fracture', 'Osteoporosis'], neuro: ['Dementia'], other: ['Elderly', 'Frailty'] },
    mods: ['Moderate–severe valve disease', 'Frailty'], mets: 'lt4', rcri: { hr: 0, ihd: 0, chf: 1, cvd: 0, ins: 0, cr: 0 }, heart: 'abnormal', heartTxt: 'Ejection systolic murmur grade 3/6 at RUSB radiating to carotids' });
  S({ id: 'C12', pid: 'P25', an: an(8857), anNo: an(4144), or: '509/2', ward: 'ศัลยกรรมชาย 1', status: 'preop', start: '13:30', surgeon: 'นพ.ชัยวัฒน์ รุ่งเรือง', dx: 'Symptomatic gallstones', op: 'Laparoscopic cholecystectomy', proc: 'lapChole', svc: 'General surgery', asa: 3,
    ros: { cvs: ['Hypertension — well controlled', 'Presence of CIED', 'Atrioventricular block'], endo: ['Dyslipidemia'] }, mods: ['CIED'], mets: 'ge4',
    extra: { ciedType: 'Pacemaker (single/dual chamber)', ciedMaker: 'Medtronic', ciedInd: 'Complete heart block (2019)', ciedDep: 'yes', ciedCheck: ymd(addDay(NOW, -425)), ciedBatt: 'ok', emi: 'above' } });
  S({ id: 'C13', pid: 'P26', an: an(8859), anNo: an(4145), or: '503/3', ward: 'กุมารเวช 6', status: 'booked', start: '14:30', surgeon: 'นพ.สุรเชษฐ์ ใจมั่น', dx: 'Right inguinal hernia, ex-preterm infant', op: 'Right herniotomy', proc: 'pedHernia', svc: 'Pediatric surgery', asa: 3 });
  S({ id: 'C14', pid: 'P27', an: an(8861), anNo: an(4146), or: '507/3', ward: 'สูติกรรม 5', status: 'preop', start: hm(addMin(T0, 40)), surgeon: 'พญ.สุภาวดี มณีรัตน์', dx: 'Preeclampsia with severe features, GA 36+1 wks, non-reassuring fetal status', op: 'Emergency cesarean section', proc: 'cesarean', svc: 'Obstetrics', asa: 3, E: 1, st: 'em_office', urg: 'urgent',
    ros: { ob: ['Pregnancy', 'Preeclampsia with severe features'], heme: ['Thrombocytopenia'], cvs: ['Hypertension — poorly controlled'] } });
  S({ id: 'C15', pid: 'P28', an: an(8863), anNo: an(4147), or: '501/2', ward: 'ODS', status: 'ready', start: '11:00', surgeon: 'นพ.ภูมิ พิพัฒน์', dx: 'ESRD on hemodialysis', op: 'Left brachiocephalic AV fistula creation', proc: 'avf', svc: 'Vascular surgery', asa: 3,
    ros: { renal: ['ESRD — on regular dialysis'], cvs: ['Hypertension — well controlled'], heme: ['Anemia'], endo: ['Hyperkalemia'] }, plan: 'RA', tech: ['Brachial plexus block (supraclavicular)', 'Ultrasound'], pain: ['Peripheral nerve block (single)', 'Oral analgesics'] });
  const s16 = new Date(addDay(T0, -1)); s16.setHours(8, 30, 0, 0);
  S({ id: 'C16', pid: 'P29', an: an(8812), anNo: an(4118), date: yest, or: '503/1', ward: 'ศัลยกรรมหญิง 2', status: 'ward', startDate: s16, dur: 110, surgeon: 'พญ.กนกพร ทิพย์มณี', dx: 'Carcinoma of right breast T2N0', op: 'Right modified radical mastectomy with sentinel lymph node biopsy', proc: 'breast', svc: 'General surgery', asa: 1,
    plan: 'GA combined RA', tech: ['Laryngeal mask airway', 'PEC I/II block', 'Ultrasound'], pain: ['Peripheral nerve block (single)', 'Oral analgesics'], site: ['Breast'], extra: { apfel: { f: 1, ns: 1, h: 1, op: 1 } }, base: { sbp: 112, dbp: 70, hr: 74 }, seed: 61 });
  S({ id: 'C17', pid: 'P30', an: an(8865), anNo: an(4148), or: '511/1', ward: 'ศัลยกรรมทรวงอก 12', status: 'intraop', startDate: addMin(T0, -45), surgeon: 'นพ.วิทยา ปอดดี', dx: 'Adenocarcinoma right upper lobe', op: 'VATS right upper lobectomy', proc: 'vats', svc: 'Cardiovascular thoracic surgery', asa: 3, smoking: 'yes', smokingStop: 'เลิกแล้ว 1 ปี',
    ros: { resp: ['COPD'] }, plan: 'GA combined RA', tech: ['Double-lumen tube', 'Erector spinae plane block', 'Arterial line', 'Ultrasound'], pain: ['Peripheral nerve block (single)', 'IV-PCA'], dlt: 1, pos: ['Lateral decubitus'], site: ['Intrathoracic (thoracoscopic)'], mon: ['Arterial line'], base: { sbp: 128, dbp: 76, hr: 80 }, seed: 17 });
  S({ id: 'C18', pid: 'P31', an: an(8867), anNo: an(4149), or: '509/3', ward: 'ประสาทศัลยศาสตร์ 10', status: 'booked', start: '15:30', surgeon: 'นพ.วรวุฒิ สายสุวรรณ', dx: 'Degenerative spondylolisthesis L4-5', op: 'L4-5 TLIF with posterior instrumentation', proc: 'spineFusion', svc: 'Neurosurgery', asa: 2 });
  S({ id: 'C19', pid: 'P32', an: an(8869), anNo: an(4150), or: 'EYE/1', ward: 'ODS', status: 'ready', start: '09:30', surgeon: 'พญ.ดวงตา แจ่มใส', dx: 'Senile cataract left eye', op: 'Phacoemulsification with IOL, left eye', proc: 'cataract', svc: 'Ophthalmology', asa: 2,
    ros: { cvs: ['Hypertension — well controlled'], renal: ['Urinary retention'] }, plan: 'MAC', tech: [], pain: ['Oral analgesics'] });
  const s20 = addMin(T0, -110);
  S({ id: 'C20', pid: 'P33', an: an(8871), anNo: an(4151), or: '507/4', ward: 'นรีเวช 4', status: 'pacu', startDate: s20, dur: 85, surgeon: 'พญ.สุภาวดี มณีรัตน์', dx: 'Myoma uteri with abnormal uterine bleeding', op: 'Total laparoscopic hysterectomy', proc: 'hystLap', svc: 'Gynecology', asa: 2,
    ros: { heme: ['Anemia'] }, plan: 'GA', tech: ['Oro-endotracheal tube', 'Low flow anesthesia'], pain: ['IV analgesics (as needed)', 'Oral analgesics'], pos: ['Lithotomy (low)', 'Trendelenburg'], site: ['Pelvic (laparoscopic)'], base: { sbp: 118, dbp: 72, hr: 76 }, seed: 33 });

  // ---- more consultations ----
  db.consults.push(
    { id: 'PC5', pid: 'P34', created: `${TODAY} 07:40`, status: 'pending', from: 'นพ.ชัยวัฒน์ รุ่งเรือง', service: 'General surgery',
      req: { surgeon: 'นพ.ชัยวัฒน์ รุ่งเรือง', service: 'General surgery', phone: '4521', urgency: 'urgent', loc: 'ศัลยกรรมชาย 1 เตียง 4', dx: 'Pancreatic head adenocarcinoma with obstructive jaundice', op: 'Pancreaticoduodenectomy (Whipple)', proc: 'whipple', side: 'na', approach: 'open', dur: 6, ebl: '500-1000', setting: 'inpatient', tDate: ymd(addDay(NOW, 5)), sRisk: 'high',
        comorbid: ['Diabetes — poorly controlled', 'Insulin-dependent diabetes', 'Jaundice', 'Malnutrition', 'Cancer (oncologic state)'], bw: 58, ht: 168, fc: 'ge4', meds: [Rx('Insulin glargine', 'units', 24, 'HS', '—'), Rx('Insulin aspart', 'units', 8, 'TID', '—')],
        allergy: 'no', prevProb: 'no', uri: 'no', smoke: 'no', invDone: ['CBC', 'BUN/Cr', 'Electrolytes', 'LFT', 'Coagulogram', 'ECG'], invTxt: 'TB 5.8, INR 1.3, Alb 2.9, HbA1c 10.2%', reason: ['High-risk pre-anesthetic evaluation', 'ICU / HDU planning', 'Regional anesthesia / analgesia plan'],
        q: 'ขอประเมินความพร้อม แผนระงับปวด (epidural?) และการควบคุมน้ำตาลก่อนผ่าตัด Whipple' }, rep: {} },
    { id: 'PC6', pid: 'P35', created: `${yest} 09:15`, status: 'ack', from: 'นพ.ภูมิ พิพัฒน์', service: 'Vascular surgery',
      req: { surgeon: 'นพ.ภูมิ พิพัฒน์', service: 'Vascular surgery', phone: '4880', urgency: 'routine', loc: 'OPD Vascular', dx: 'Infrarenal abdominal aortic aneurysm 6.2 cm', op: 'Open AAA repair with tube graft', proc: 'openAortic', side: 'na', approach: 'open', dur: 4, ebl: '>1000', setting: 'inpatient', tDate: ymd(addDay(NOW, 12)), sRisk: 'high',
        comorbid: ['COPD', 'Chronic kidney disease (not on dialysis)', 'Hypertension — well controlled', 'Peripheral arterial disease', 'Aortic aneurysm'], bw: 52, ht: 155, fc: 'unk', meds: [Rx('Tiotropium', '18 mcg', 1, 'OD', '—'), Rx('Losartan', '50 mg', 1, 'OD', '—'), Rx('Atorvastatin', '20 mg', 1, 'HS', '—'), Rx('Aspirin', '81 mg', 1, 'OD', '—')],
        allergy: 'no', prevProb: 'no', uri: 'no', smoke: 'yes', invDone: ['CBC', 'BUN/Cr', 'ECG', 'Chest X-ray', 'Pulmonary function test'], invTxt: 'FEV1 58%, Cr 1.5 (eGFR 36)', consDone: ['Pulmonology'], reason: ['High-risk pre-anesthetic evaluation', 'ICU / HDU planning'],
        q: 'ผู้ป่วย COPD + CKD นัดผ่าตัด open AAA repair ขอประเมินความเสี่ยงหัวใจและปอด และวางแผน ICU' }, rep: { recvAt: `${yest} 10:30`, mode: 'pac' } }
  );
  db.pac.push(
    { id: 'A5', pid: 'P23', time: '11:00', status: 'waiting', op: 'Laparoscopic sleeve gastrectomy', ods: 'no', rec: {} },
    { id: 'A6', pid: 'P32', time: '11:30', status: 'seen', op: 'Phacoemulsification (ODS)', ods: 'yes', rec: { ods: 'yes', checked: ['Functional capacity', 'Medications, herbs & supplements', 'Allergy', 'Comorbidities & control', 'ASA physical status', 'Airway'], odsPt: ['ASA 1, or ASA 2 well controlled (BP < 180/110)', 'No high risk of difficult airway / aspiration / OSA', 'No anesthetic allergy, no family history of MH'], odsSx: ['Minimal expected blood loss', 'Pain controllable with oral analgesics'], odsSoc: ['Responsible adult caregiver for 24 h', 'Understands instructions', 'Lives within reach of a hospital', 'Has a contact telephone'], edu: ['NPO instructions (written)', 'Medication instructions', 'Caregiver for 24 h (ODS)', 'No driving / machinery for 24 h', 'Warning signs to return', 'Hospital & PAC phone numbers'], ready: 'ready' } }
  );
  db.ward.push({ id: 'W4', pid: 'P24', created: `${TODAY} ${hm(addMin(T0, -180))}`, status: 'answered', ward: 'ออร์โธปิดิกส์ 9A', bed: '15', by: 'นพ.ศุภกร ใจเด็ด (Ortho R1)', urgency: 'urgent',
    req: { type: 'pain', reason: 'Intertrochanteric fracture ขวา ปวด NRS 8 ขยับไม่ได้ ผู้สูงอายุ severe AS ไม่อยากให้ opioid มาก', antico: 'yes', anticoTxt: 'Apixaban 2.5 mg bid (มื้อสุดท้ายเมื่อคืน)', plt: '188', inr: '1.2', consentDone: 'yes' },
    rep: { arrive: hm(addMin(T0, -150)), responder: 'พญ.ศิริพร กิตติคุณ', assess: 'NRS 8 at rest, cognitively impaired at baseline, AS severe', proc: 'yes', procType: 'Fascia iliaca block (suprainguinal, catheter)', procSite: 'Right groin', us: 'yes', attempts: 1, procComp: ['None'], recs: 'Levobupivacaine 0.2% 5 mL/h ผ่าน catheter, paracetamol 500 mg q6h, รับเข้า APS (PROSPECT hip fracture 2024)', fu: 'aps' } });
  db.aps.push({ id: 'S5', pid: 'P24', modality: 'Continuous peripheral nerve block', start: TODAY, status: 'active', op: 'Hip fracture — pre-op analgesia', settings: { drug: 'Levobupivacaine 0.2%', rate: '5 mL/h', site: 'Right suprainguinal fascia iliaca catheter' },
    rounds: [{ at: `${TODAY} ${hm(addMin(T0, -60))}`, pod: 0, nrsR: 2, nrsM: 4, sed: '0', rr: 18, spo2: 96, se: ['Normal'], site: 'clean', plan: 'continue', note: 'ปวดลดลงชัดเจน ขยับขาได้', by: 'พญ.ศิริพร กิตติคุณ' }] });
  db.chronic.push(
    { id: 'K4', pid: 'P36', dx: 'Knee osteoarthritis, chronic pain (not surgical candidate)', next: ymd(addDay(NOW, 21)), type: 'nociceptive', visits: [{ date: ymd(addDay(NOW, -60)), nrs: 7, note: 'Genicular nerve block (diagnostic)' }, { date: ymd(addDay(NOW, -30)), nrs: 6, note: 'Genicular RF ablation' }, { date: TODAY, nrs: 3, note: 'Follow-up' }],
      assess: { cc: 'ปวดเข่าทั้งสองข้าง เดินได้ไม่ไกล', regions: ['Leg (L)', 'Leg (R)'], dur: 60, chars: ['Aching'], worst: 7, least: 2, avg: 4, now: 3 }, meds: [{ drug: 'Celecoxib', dose: '200 mg OD' }, { drug: 'Paracetamol', dose: '1000 mg QID' }], plan: { inter: ['Radiofrequency ablation'], nonph: ['Exercise program', 'Physiotherapy'] } },
    { id: 'K5', pid: 'P37', dx: 'Post-herpetic neuralgia, left T6 dermatome', next: ymd(addDay(NOW, 10)), type: 'neuropathic', visits: [{ date: ymd(addDay(NOW, -40)), nrs: 8, note: 'New case' }, { date: ymd(addDay(NOW, -12)), nrs: 6, note: 'Pregabalin + amitriptyline' }],
      assess: { cc: 'ปวดแสบร้อนแปลบชายโครงซ้ายหลังงูสวัด 4 เดือน', regions: ['Chest', 'Upper back'], dur: 4, chars: ['Burning', 'Shooting / electric', 'Itching'], worst: 8, least: 4, avg: 6, now: 6 }, meds: [{ drug: 'Pregabalin', dose: '75 mg bid' }, { drug: 'Amitriptyline', dose: '10 mg hs' }], plan: { inter: ['Peripheral nerve block'], nonph: ['TENS'] } }
  );
  {
  /* ---- v3 demo values: let the new decision support and prompts show something on the mock cases ---- */
  const lab = (pid, o) => { const pt_ = db.P[pid]; if (pt_) pt_.labs = { ...(pt_.labs || {}), ...o }; };
  lab('P1', { HbA1c: 6.9 }); lab('P22', { HbA1c: 8.9 }); lab('P34', { HbA1c: 10.2 }); lab('P33', { BUN: 11, Cr: 0.7, Na: 139, K: 4.1 });
  Object.values(db.P).forEach(pt_ => { const d = pt_.labsAt ? String(pt_.labsAt).slice(0, 10) : ''; if (!d) return;
    if (pt_.ekg && pt_.ekg !== 'Not done') pt_.ekgAt = d; if (pt_.cxr && pt_.cxr !== 'Not done') pt_.cxrAt = d; if (pt_.echo) pt_.echoAt = d; if (pt_.labs && pt_.labs.HbA1c != null) pt_.hba1cAt = d; });
  const cs = id => db.cases.find(c => c.id === id), past = c => c && ['pacu', 'ward', 'done'].includes(c.status), begun = c => c && ['intraop', 'pacu', 'ward', 'done'].includes(c.status);
  const set = (c, part, o) => { if (c) c[part] = { ...(c[part] || {}), ...o }; };
  const c1 = cs('C1'), c2 = cs('C2'), c4 = cs('C4'), c6 = cs('C6'), c7 = cs('C7'), c10 = cs('C10'), c11 = cs('C11'), c17 = cs('C17');
  set(c1, 'preop', { smokeStatus: 'ex', apfel: { f: 0, ns: 1, h: 0, op: 1 } });
  if (begun(c1)) { set(c1, 'intra', { tubeConfirm: ['Sustained waveform EtCO₂', 'Tube seen passing through the cords'], nmMonitor: 'quant', tofrExt: '0.95', warming: ['Forced-air warmer'] });
    const dl = c1.intra.druglog || [], t0 = dl[0] && /^\d\d:\d\d$/.test(dl[0].t) ? dl[0].t : '';
    if (t0 && !dl.some(d => d.drug === 'Dexamethasone')) { const m = (+t0.slice(0, 2) * 60 + +t0.slice(3) + 12) % 1440; dl.push({ t: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), drug: 'Dexamethasone', dose: '8', unit: 'mg', route: 'IV' }); dl.sort((a, b) => a.t < b.t ? -1 : 1); } }
  if (past(c1)) set(c1, 'pacu', { handover: [...new Set([...((c1.pacu || {}).handover || []), 'Airway: device, grade, difficulty', 'Drug times: last opioid, antiemetic, next antibiotic, reversal + TOF ratio', 'O₂ device & flow', 'Escalation contact'])], at4: { alert: 0, amt4: 0, attn: 0, acute: 0 } });
  if (c2) { Object.keys(c2.preop).filter(k => k.startsWith('ros_') && Array.isArray(c2.preop[k])).forEach(k => { c2.preop[k] = c2.preop[k].map(x => x === 'Social alcohol drinker' ? 'Alcohol dependence/abuse' : x); }); set(c2, 'preop', { smokeStatus: 'current', alcoholLevel: 'dep' }); }
  set(c4, 'preop', { povoc: { dur: 1, age: 1, strab: 0, hx: 0 } });
  if (begun(c6)) set(c6, 'intra', { techNote: 'Spinal L3-4, 25G pencil-point, 1 attempt' });
  if (past(c6)) set(c6, 'pacu', { blockTime: '09:15', nxOrd: 'yes' });
  set(c7, 'preop', { recheck48: 'yes', recheckBy: 'นพ.ธีรวัฒน์ สุขเกษม' });
  if (past(c7)) set(c7, 'pacu', { odsHome: ['Responsible adult escort', 'Written instructions with contact number', 'Next-day call booked'] });
  set(c10, 'preop', { glpInd: 'obesity', glpDur: '3 เดือน', glpEsc: 'no', glpGI: 'no', glpGastro: 'no' });
  set(c11, 'preop', { cfs: '6' });
  set(c17, 'preop', { smokeStatus: 'ex' });
  }
  return db;
}
