/* ===== Mock data (all names, numbers and results are fictitious) ===== */
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function genVitals(start, n, base, seed, shape = 'ga') {
  const r = rng(seed), out = [];
  let sbp = base.sbp, dbp = base.dbp, hr = base.hr, temp = 36.6;
  for (let i = 0; i < n; i++) {
    const t = addMin(start, i * 5);
    let dip = 0;
    if (shape === 'ga') dip = i === 2 ? -0.24 : i === 3 ? -0.18 : i === 4 ? -0.08 : i === 6 ? 0.08 : 0;
    if (shape === 'sepsis') dip = i < 2 ? -0.1 : i < 6 ? -0.28 + i * 0.02 : -0.12;
    if (shape === 'spinal') dip = i === 2 ? -0.26 : i === 3 ? -0.15 : 0;
    const j = (a) => (r() - 0.5) * a;
    sbp = Math.round(base.sbp * (1 + dip) + j(10));
    dbp = Math.round(base.dbp * (1 + dip * 0.9) + j(8));
    hr = Math.round(base.hr * (1 + (shape === 'sepsis' ? 0.12 : dip * -0.3)) + j(8));
    temp = +(Math.max(35.6, temp - (i > 2 ? 0.03 : 0) + j(0.05))).toFixed(1);
    out.push({ t: hm(t), sbp, dbp, hr, spo2: Math.min(100, Math.round(98 + j(3))), etco2: i < 1 && shape !== 'spinal' ? '' : Math.round(34 + j(4)), temp: i % 3 === 0 ? temp : '' });
  }
  return out;
}

function buildDB() {
  const T0 = new Date(NOW); T0.setSeconds(0, 0);
  const yest = ymd(addDay(NOW, -1));
  const y = beYear();

  const P = {
    P1: { hn: '23817/58', prefix: 'นาย', fname: 'ประเสริฐ', lname: 'วงศ์สวัสดิ์', en: 'Mr. Prasert Wongsawat', sex: 'M', dob: '1958-03-14', right: 'ข้าราชการ (CSMBS)',
      allergies: [{ agent: 'อาหารทะเล', reaction: 'ผื่นลมพิษ' }, { agent: 'Allopurinol', reaction: 'Stevens-Johnson syndrome (SJS)' }],
      prevAnes: [{ op: 'TURP', date: '2021-06-02', anes: 'Spinal block', comp: 'None' }],
      meds: [{ g: 'Amlodipine', s: '10 mg', q: 1, f: 'OD', r: 'PO', last: `${yest} 08:00`, ins: 'cont' }, { g: 'Losartan', s: '50 mg', q: 1, f: 'OD', r: 'PO', last: `${yest} 08:00`, ins: 'holdAM' }, { g: 'Metformin', s: '500 mg', q: 1, f: 'BID', r: 'PO', last: `${yest} 18:00`, ins: 'holdAM' }, { g: 'Aspirin', s: '81 mg', q: 1, f: 'OD', r: 'PO', last: '2026-10-28 08:00', ins: 'stop' }, { g: 'Simvastatin', s: '20 mg', q: 1, f: 'HS', r: 'PO', last: `${yest} 21:00`, ins: 'cont' }],
      vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.8, sbp: 148, dbp: 84, hr: 78, rr: 18, spo2: 97, bw: 72, ht: 168 },
      admission: 'ชายไทยอายุ 68 ปี ปวดท้องใต้ลิ้นปี่ขวาเป็น ๆ หาย ๆ 6 เดือน US พบ multiple gallstones ไม่มีไข้ ไม่มีตัวเหลือง โรคประจำตัว HT, DM type 2, CKD stage 3a',
      labsAt: `${yest} 10:42`, labs: { Hb: 12.4, Hct: 37.5, WBC: 7.2, Plt: 245, BUN: 24, Cr: 1.42, eGFR: 49, Glu: 142, Na: 138, K: 4.6, Cl: 102, HCO3: 24, PT: 12.1, INR: 1.02, aPTT: 28.4, AST: 28, ALT: 31, ALP: 92, TB: 0.8, Alb: 3.9, HIV: 'Negative', HBsAg: 'Negative', HCV: 'Negative' },
      cxr: 'No active pulmonary infiltration. Normal heart size.', ekg: 'Sinus rhythm 76/min, LVH by voltage criteria',
      blood: { abo: 'B', rh: 'Positive', ts: 'Type & screen: negative antibody', units: 'PRC 2 units reserved' } },
    P2: { hn: '41290/66', prefix: 'นาง', fname: 'กมลวรรณ', lname: 'ศรีสุข', en: 'Mrs. Kamonwan Srisuk', sex: 'F', dob: '1994-07-21', right: 'ประกันสังคม (SSS)',
      allergies: [], prevAnes: [{ op: 'Cesarean section', date: '2021-02-10', anes: 'Spinal block', comp: 'PDPH, resolved with conservative treatment' }],
      meds: [{ g: 'Ferrous fumarate', s: '200 mg', q: 1, f: 'OD', r: 'PO', last: `${ymd(addDay(NOW, -2))} 08:00`, ins: 'cont' }, { g: 'Prenatal multivitamin', s: '1 tab', q: 1, f: 'OD', r: 'PO', last: `${ymd(addDay(NOW, -2))} 08:00`, ins: 'cont' }],
      vitals: { src: 'ward', at: `${yest} 06:00`, bt: 36.9, sbp: 122, dbp: 76, hr: 88, rr: 18, spo2: 99, bw: 68, ht: 158 },
      admission: 'G2P1 GA 39+2 wks, previous cesarean section 1 ครั้ง นัดผ่าตัดคลอดตามกำหนด ไม่มีเจ็บครรภ์ ลูกดิ้นดี',
      labsAt: `${ymd(addDay(NOW, -3))} 09:15`, labs: { Hb: 11.2, Hct: 33.8, WBC: 9.8, Plt: 212, BUN: 8, Cr: 0.52, Glu: 88, Na: 136, K: 3.9, Cl: 104, HCO3: 22, HIV: 'Negative', HBsAg: 'Negative', HCV: 'Negative' },
      cxr: 'Not done', ekg: 'Not done', blood: { abo: 'O', rh: 'Positive', ts: 'Type & screen done', units: 'PRC 1 unit (G/M)' } },
    P3: { hn: '05531/63', prefix: 'ด.ช.', fname: 'ภูมิพัฒน์', lname: 'แก้วมณี', en: 'Master Phoomipat Kaewmanee', sex: 'M', dob: '2020-05-02', right: 'บัตรทอง (UC)',
      allergies: [], prevAnes: [], meds: [{ g: 'Cetirizine', s: 'syrup 5 mg/5 mL', q: 2.5, f: 'HS', r: 'PO', last: `${yest} 20:00`, ins: 'cont' }],
      vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.7, sbp: 98, dbp: 58, hr: 104, rr: 22, spo2: 98, bw: 21, ht: 116 },
      admission: 'เด็กชายอายุ 6 ปี นอนกรนเสียงดัง หยุดหายใจขณะหลับเป็นช่วง ๆ ต่อมทอนซิลโตระดับ 3+ ไม่มีไข้หรือหวัดใน 4 สัปดาห์',
      labsAt: `${yest} 11:02`, labs: { Hb: 12.1, Hct: 36.2, WBC: 8.1, Plt: 301, PT: 11.8, INR: 0.98, aPTT: 30.1 }, cxr: 'Not done', ekg: 'Not done', blood: { abo: 'A', rh: 'Positive', ts: 'Not required', units: '—' } },
    P4: { hn: '78812/61', prefix: 'นาย', fname: 'วีระ', lname: 'ทองคำ', en: 'Mr. Weera Thongkham', sex: 'M', dob: '1972-01-09', right: 'บัตรทอง (UC)',
      allergies: [{ agent: 'อาหารทะเล', reaction: 'ผื่นลมพิษ' }], prevAnes: [], meds: [{ g: 'Ibuprofen', s: '400 mg', q: 1, f: 'PRN', r: 'PO', last: `${ymd(addDay(NOW, -1))} 12:00`, ins: 'discuss' }],
      vitals: { src: 'ward', at: `${TODAY} ${hm(addMin(T0, -150))}`, bt: 38.4, sbp: 96, dbp: 58, hr: 118, rr: 26, spo2: 95, bw: 64, ht: 170 },
      admission: 'ปวดท้องทั่วท้องทันทีทันใด 10 ชั่วโมงก่อนมา ท้องแข็งเกร็ง film upright พบ free air ใต้กะบังลม สงสัย perforated peptic ulcer ดื่มสุราประจำ',
      labsAt: `${TODAY} ${hm(addMin(T0, -200))}`, labs: { Hb: 13.8, Hct: 41.0, WBC: 18.6, Plt: 188, BUN: 38, Cr: 1.86, Glu: 168, Na: 133, K: 3.3, Cl: 98, HCO3: 17, PT: 13.6, INR: 1.21, aPTT: 31.2, Lactate: 4.2, HIV: 'Pending', HBsAg: 'Pending', HCV: 'Pending' },
      cxr: 'Free air under right hemidiaphragm', ekg: 'Sinus tachycardia 120/min', blood: { abo: 'A', rh: 'Positive', ts: 'Crossmatch in progress', units: 'PRC 2 units, FFP 4 units requested' } },
    P5: { hn: '11208/55', prefix: 'นาง', fname: 'บุญเรือน', lname: 'มีสุข', en: 'Mrs. Boonruean Meesuk', sex: 'F', dob: '1952-09-30', right: 'ข้าราชการ (CSMBS)',
      allergies: [{ agent: 'Co-trimoxazole', reaction: 'Maculopapular rash' }], prevAnes: [{ op: 'Total abdominal hysterectomy', date: '2008-04-11', anes: 'GA', comp: 'Severe PONV' }],
      meds: [{ g: 'Warfarin', s: '3 mg', q: 1, f: 'OD', r: 'PO', last: `${ymd(addDay(NOW, -6))} 20:00`, ins: 'stop' }, { g: 'Bisoprolol', s: '2.5 mg', q: 1, f: 'OD', r: 'PO', last: `${TODAY} 06:00`, ins: 'cont' }, { g: 'Enalapril', s: '5 mg', q: 1, f: 'BID', r: 'PO', last: `${yest} 18:00`, ins: 'holdAM' }, { g: 'Enoxaparin', s: '60 mg', q: 1, f: 'q12h', r: 'SC', last: `${yest} 08:00`, ins: 'stop' }],
      vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.5, sbp: 152, dbp: 88, hr: 82, rr: 18, spo2: 96, bw: 66, ht: 152 },
      admission: 'หญิงอายุ 74 ปี ปวดเข่าซ้ายเรื้อรัง 5 ปี เดินได้ไม่เกิน 100 เมตร Dx OA knee left grade 4 โรคประจำตัว HT, AF on warfarin',
      labsAt: `${yest} 09:30`, labs: { Hb: 11.6, Hct: 35.1, WBC: 6.4, Plt: 198, BUN: 19, Cr: 0.96, eGFR: 58, Glu: 104, Na: 140, K: 4.2, Cl: 103, HCO3: 25, PT: 12.8, INR: 1.08, aPTT: 29.6 },
      cxr: 'Mild cardiomegaly, no infiltration', ekg: 'Atrial fibrillation, controlled ventricular rate 80/min', blood: { abo: 'O', rh: 'Positive', ts: 'Type & screen done', units: 'PRC 1 unit' } },
    P6: { hn: '60317/60', prefix: 'นาย', fname: 'ธนกร', lname: 'พิทักษ์', en: 'Mr. Thanakorn Pitak', sex: 'M', dob: '1981-11-18', right: 'ประกันสังคม (SSS)',
      allergies: [], prevAnes: [], meds: [{ g: 'Levetiracetam', s: '500 mg', q: 1, f: 'BID', r: 'PO', last: `${TODAY} 06:00`, ins: 'cont' }, { g: 'Dexamethasone (chronic)', s: '4 mg', q: 1, f: 'q6h', r: 'IV', last: `${TODAY} 06:00`, ins: 'cont' }],
      vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 36.6, sbp: 132, dbp: 80, hr: 70, rr: 16, spo2: 99, bw: 78, ht: 175 },
      admission: 'ปวดศีรษะเรื้อรัง 3 เดือน ชักเกร็งทั้งตัว 1 ครั้ง MRI พบ left frontal convexity meningioma 4.5 cm with perilesional edema',
      labsAt: `${yest} 14:12`, labs: { Hb: 14.6, Hct: 43.9, WBC: 11.2, Plt: 260, BUN: 14, Cr: 0.9, Glu: 156, Na: 139, K: 4.0, Cl: 101, HCO3: 25, PT: 11.6, INR: 0.97, aPTT: 27.8 },
      cxr: 'Normal', ekg: 'Normal sinus rhythm', blood: { abo: 'AB', rh: 'Positive', ts: 'Crossmatch done', units: 'PRC 2 units' } },
    P7: { hn: '72045/68', prefix: 'น.ส.', fname: 'พิมพ์ชนก', lname: 'อินทร์แก้ว', en: 'Ms. Pimchanok Inkaew', sex: 'F', dob: '1998-02-25', right: 'ชำระเงินเอง',
      allergies: [], prevAnes: [], meds: [], vitals: { src: 'opd', at: `${ymd(addDay(NOW, -8))} 10:20`, bt: 36.4, sbp: 112, dbp: 70, hr: 72, rr: 16, spo2: 99, bw: 52, ht: 160 },
      admission: 'คลำพบก้อนเต้านมขวา 2 cm US: BIRADS 3 fibroadenoma นัดผ่าตัดแบบ ODS',
      labsAt: `${ymd(addDay(NOW, -8))} 11:00`, labs: { Hb: 13.1, Hct: 39.0, WBC: 6.0, Plt: 280 }, cxr: 'Not done', ekg: 'Not done', blood: { abo: 'B', rh: 'Positive', ts: 'Not required', units: '—' } },
    P8: { hn: '33901/57', prefix: 'นาย', fname: 'สุรชัย', lname: 'บุญมา', en: 'Mr. Surachai Boonma', sex: 'M', dob: '1965-06-12', right: 'บัตรทอง (UC)', flags: { da: true },
      allergies: [{ agent: 'Iodinated contrast', reaction: 'Anaphylaxis' }], prevAnes: [{ op: 'Laparoscopic cholecystectomy', date: '2023-08-17', anes: 'GA', comp: 'Difficult intubation — CL grade 3b, video laryngoscope + bougie, 3 attempts' }],
      meds: [{ g: 'Propranolol', s: '10 mg', q: 1, f: 'BID', r: 'PO', last: `${TODAY} 06:00`, ins: 'cont' }, { g: 'Spironolactone', s: '100 mg', q: 1, f: 'OD', r: 'PO', last: `${yest} 08:00`, ins: 'holdAM' }, { g: 'Lactulose', s: '30 mL', q: 1, f: 'BID', r: 'PO', last: `${yest} 18:00`, ins: 'cont' }],
      vitals: { src: 'ward', at: `${TODAY} 06:00`, bt: 37.2, sbp: 108, dbp: 64, hr: 66, rr: 18, spo2: 96, bw: 88, ht: 166 },
      admission: 'Cirrhosis Child-Pugh B มาด้วยตัวเหลือง ไข้ ปวดท้องขวาบน US พบ CBD dilatation สงสัย choledocholithiasis with cholangitis',
      labsAt: `${TODAY} 05:40`, labs: { Hb: 10.2, Hct: 30.4, WBC: 13.4, Plt: 92, BUN: 18, Cr: 1.1, Glu: 120, Na: 131, K: 3.6, Cl: 99, HCO3: 22, PT: 15.8, INR: 1.42, aPTT: 34.0, AST: 112, ALT: 98, ALP: 386, TB: 6.4, Alb: 2.8 },
      cxr: 'Elevated right hemidiaphragm, small right pleural effusion', ekg: 'Sinus rhythm 68/min', blood: { abo: 'O', rh: 'Positive', ts: 'Type & screen done', units: 'Plt 6 units on call' } }
  };
  const extra = [
    ['P9', '19004/52', 'นาย', 'อำนาจ', 'ศักดิ์ดี', 'Mr. Amnat Sakdee', 'M', '1944-04-18'],
    ['P10', '52288/64', 'นาง', 'วิไล', 'รัตนพันธ์', 'Mrs. Wilai Rattanaphan', 'F', '1976-12-03'],
    ['P11', '66120/67', 'นาย', 'กิตติพงษ์', 'เจริญผล', 'Mr. Kittipong Charoenphon', 'M', '1988-08-08'],
    ['P12', '70011/68', 'น.ส.', 'ชุติมา', 'บุญประเสริฐ', 'Ms. Chutima Boonprasert', 'F', '1990-01-15'],
    ['P13', '70482/68', 'นาย', 'ณัฐพล', 'ศรีเมือง', 'Mr. Nattapon Srimuang', 'M', '1979-10-07'],
    ['P14', '28833/59', 'นาย', 'บุญชัย', 'ทองแท้', 'Mr. Boonchai Thongtae', 'M', '1956-02-20'],
    ['P15', '69044/68', 'ด.ญ.', 'ปุณณภา', 'วงศ์ไทย', 'Miss Punnapa Wongthai', 'F', '2023-03-11'],
    ['P16', '45670/62', 'นาย', 'ชาตรี', 'แสงอรุณ', 'Mr. Chatree Saengarun', 'M', '1969-05-29'],
    ['P17', '58209/63', 'นาย', 'เกรียงไกร', 'ศรีวงศ์', 'Mr. Kriangkrai Sriwong', 'M', '1950-09-09'],
    ['P18', '37714/58', 'นาง', 'สมใจ', 'พรหมมา', 'Mrs. Somjai Promma', 'F', '1961-07-04'],
    ['P19', '24410/56', 'นาง', 'มาลี', 'ชัยมงคล', 'Mrs. Malee Chaimongkol', 'F', '1968-11-22'],
    ['P20', '31877/57', 'นาย', 'สมศักดิ์', 'ประเสริฐวงศ์', 'Mr. Somsak Prasertwong', 'M', '1960-01-30'],
    ['P21', '62215/65', 'น.ส.', 'อรุณี', 'แสงทอง', 'Ms. Arunee Saengthong', 'F', '1984-06-17']
  ];
  extra.forEach(([id, hn, prefix, fname, lname, en, sex, dob]) => { P[id] = { hn, prefix, fname, lname, en, sex, dob, right: 'บัตรทอง (UC)', allergies: [], prevAnes: [], meds: [], labs: {}, vitals: {} }; });
  P.P9.allergies = []; P.P9.meds = [{ g: 'Aspirin', s: '81 mg', q: 1, f: 'OD', r: 'PO', last: `${yest} 08:00` }, { g: 'Clopidogrel', s: '75 mg', q: 1, f: 'OD', r: 'PO', last: `${yest} 08:00` }, { g: 'Furosemide', s: '40 mg', q: 1, f: 'OD', r: 'PO', last: `${yest} 08:00` }, { g: 'Carvedilol', s: '6.25 mg', q: 1, f: 'BID', r: 'PO', last: `${yest} 18:00` }];
  P.P10.allergies = [{ agent: 'Penicillin', reaction: 'Angioedema' }];
  P.P11.right = 'ประกันสังคม (SSS)';
  Object.values(P).forEach((p, i) => { p.id = Object.keys(P)[i]; });

  /* ---------- cases ---------- */
  const anNo = n => `${pad(0) + String(n).padStart(4, '0')}`.slice(-5) + '/' + y;
  const C = [];

  // C1: Lap chole — in PACU
  const c1Start = addMin(T0, -150);
  const c1v = genVitals(c1Start, 24, { sbp: 146, dbp: 82, hr: 76 }, 11, 'ga');
  C.push({
    id: 'C1', pid: 'P1', an: '08812/' + y, anNo: anNo(4127), date: TODAY, or: '505/1', ward: 'ศัลยกรรมชาย 1', status: 'pacu', start: hm(c1Start), surgeon: 'นพ.ชัยวัฒน์ รุ่งเรือง',
    surgeonDx: 'Symptomatic gallstones', surgeonOp: 'Laparoscopic cholecystectomy',
    preop: {
      or: '505/1', ward: 'ศัลยกรรมชาย 1', serviceTime: 'el_office', consent: 'written', services: ['General surgery'], preDx: 'Symptomatic gallstones', op: 'Laparoscopic cholecystectomy', asa: '3', asaE: [],
      clinical: 'ชายไทยอายุ 68 ปี ปวดท้องใต้ลิ้นปี่ขวาเป็น ๆ หาย ๆ 6 เดือน US: multiple gallstones. HT, DM type 2 (HbA1c 6.9%), CKD stage 3a (Cr 1.42)', allergyAdd: 'no', prevAdd: 'no', famHx: 'no', alcohol: 'no', smoking: 'yes', smokingTxt: '20 pack-years', smokingStop: 'เลิกแล้ว 2 ปี', herbal: 'no', substance: [],
      ros_neuro: ['Normal'], ros_cvs: ['Hypertension — well controlled'], ros_resp: ['Snoring'], ros_gi: ['Normal'], ros_renal: ['Chronic kidney disease (not on dialysis)'], ros_heme: ['On antiplatelets'], ros_endo: ['Diabetes — well controlled', 'Dyslipidemia'], ros_rheum: ['Normal'], ros_msk: ['Normal'], ros_id: ['Normal'], ros_other: ['Elderly'],
      bt: 36.8, sbp: 148, dbp: 84, hr: 78, rr: 18, spo2: 97, bw: 72, ht: 168, artAirway: 'no', dental: ['Normal'], mallampati: '2', iig: 'ge3', ulbt: '1', tmd: 'ge6', neck: 'normal', expDA: 'no',
      ga: 'normal', neuro: 'normal', heart: 'normal', lungs: 'normal', abd: 'normal', ext: 'normal',
      stopbang: { s: 1, s_l: 'Yes', t: 0, t_l: 'No', o: 0, o_l: 'No', p: 1, p_l: 'Yes', b: 0, b_l: 'No', a: 1, a_l: 'Yes', n: 0, n_l: 'No', g: 1, g_l: 'Yes' }, mets: 'ge4',
      npo: 'amn', icu: 'no', consult: 'yes', consultTxt: 'Med: DM/CKD optimization — OK for surgery', medsIns: [{ drug: 'Amlodipine 10 mg', ins: 'cont' }, { drug: 'Losartan 50 mg', ins: 'holdAM' }, { drug: 'Metformin 500 mg', ins: 'holdAM' }, { drug: 'Aspirin 81 mg', ins: 'stop', note: 'หยุด 7 วัน (ศัลยแพทย์)' }],
      plan: 'GA', tech: ['Oro-endotracheal tube', 'Low flow anesthesia', 'Transversus abdominis plane block', 'Ultrasound'], pain: ['IV analgesics (as needed)', 'Peripheral nerve block (single)'], riskDiscussed: 'yes'
    },
    intra: {
      postDx: 'Chronic calculous cholecystitis', opDone: 'Laparoscopic cholecystectomy', anesStart: hm(c1Start), opStart: hm(addMin(c1Start, 25)), opEnd: hm(addMin(c1Start, 100)), anesEnd: hm(addMin(c1Start, 115)),
      position: ['Supine', 'Reverse Trendelenburg'], site: ['Intra-abdomen (upper-laparoscopic)'], mainTech: 'GA', tech: ['Oro-endotracheal tube', 'Low flow anesthesia', 'Transversus abdominis plane block', 'Ultrasound'],
      awDevice: 'Oral ETT', awSize: '7.5', awDepth: '22', laryngo: 'Direct (Macintosh)', cl: '2a', attempts: '1', da: 'no',
      providers: [{ name: 'พญ.ศิริพร กิตติคุณ', role: 'staff', start: hm(c1Start), end: hm(addMin(c1Start, 115)) }, { name: 'พญ.ณิชา วัฒนกุล (R2)', role: 'resident', start: hm(c1Start), end: hm(addMin(c1Start, 115)) }, { name: 'คุณจันทร์เพ็ญ ทองดี (วพ.)', role: 'cnra', start: hm(c1Start), end: hm(addMin(c1Start, 115)) }],
      agents: [{ drug: 'Propofol', amt: '120 mg' }, { drug: 'Fentanyl', amt: '150 mcg' }, { drug: 'Rocuronium', amt: '50 mg' }, { drug: 'Sevoflurane', amt: '—' }, { drug: 'Sugammadex', amt: '200 mg' }, { drug: 'Levobupivacaine', amt: '0.25% 40 mL (TAP)' }],
      cryst: 1200, colloid: '', blood: '', ebl: 50, urine: 150, amnio: '', ascites: '',
      monitors: ['ECG', 'NIBP', 'SpO₂', 'EtCO₂', 'Temperature', 'Gas analyzer', 'Neuromuscular monitoring (TOF)'], whoIn: LISTS.who.signIn.slice(0, 7), whoOut: LISTS.who.signOut, whoTime: LISTS.who.timeOut,
      comp: 'no', vitals: c1v,
      events: [{ t: hm(c1Start), c: 'start' }, { t: hm(addMin(c1Start, 5)), c: 'induction' }, { t: hm(addMin(c1Start, 8)), c: 'intubation' }, { t: hm(addMin(c1Start, 25)), c: 'incision' }, { t: hm(addMin(c1Start, 100)), c: 'endop' }, { t: hm(addMin(c1Start, 110)), c: 'extubation' }, { t: hm(addMin(c1Start, 115)), c: 'out' }],
      druglog: [{ t: hm(addMin(c1Start, 4)), drug: 'Fentanyl', dose: '100', unit: 'mcg', route: 'IV' }, { t: hm(addMin(c1Start, 5)), drug: 'Propofol', dose: '120', unit: 'mg', route: 'IV' }, { t: hm(addMin(c1Start, 5)), drug: 'Rocuronium', dose: '50', unit: 'mg', route: 'IV' }, { t: hm(addMin(c1Start, 15)), drug: 'Ephedrine', dose: '6', unit: 'mg', route: 'IV' }, { t: hm(addMin(c1Start, 20)), drug: 'Cefazolin', dose: '2', unit: 'g', route: 'IV' }, { t: hm(addMin(c1Start, 60)), drug: 'Fentanyl', dose: '50', unit: 'mcg', route: 'IV' }, { t: hm(addMin(c1Start, 70)), drug: 'Ondansetron', dose: '4', unit: 'mg', route: 'IV' }, { t: hm(addMin(c1Start, 102)), drug: 'Levobupivacaine', dose: '40', unit: 'mL 0.25%', route: 'TAP' }, { t: hm(addMin(c1Start, 106)), drug: 'Sugammadex', dose: '200', unit: 'mg', route: 'IV' }]
    },
    pacu: {
      arrive: hm(addMin(c1Start, 120)), handFrom: 'พญ.ณิชา วัฒนกุล (R2)', handover: ['Identity & procedure', 'Anesthetic technique', 'Intra-op events', 'Allergy & drugs given', 'Fluid / blood balance', 'Analgesia plan'],
      awArr: 'none', o2: 'mask', conscious: 'drowsy',
      obs: [{ t: hm(addMin(c1Start, 120)), sbp: 156, dbp: 86, hr: 84, rr: 18, spo2: 98, temp: 36.1, pain: 6, sed: '1', ald: 8 }, { t: hm(addMin(c1Start, 135)), sbp: 150, dbp: 82, hr: 80, rr: 16, spo2: 98, temp: 36.3, pain: 3, sed: '1', ald: 9 }],
      aldrete: { act: 2, act_l: 'ขยับแขนขาได้ 4 ข้าง', resp: 2, resp_l: 'หายใจลึก ไอได้', circ: 2, circ_l: 'BP ±20% จากก่อนให้ยา', cons: 1, cons_l: 'ปลุกตื่น', spo2: 2, spo2_l: 'SpO₂ > 92% ใน room air' },
      ponv: 'none', shiver: 'mild', warming: ['Forced-air warmer'],
      meds: [{ t: hm(addMin(c1Start, 124)), drug: 'Morphine', dose: '2 mg', route: 'IV' }, { t: hm(addMin(c1Start, 130)), drug: 'Morphine', dose: '1 mg', route: 'IV' }], comp: 'no'
    },
    postop: {}, sign: { preop: { by: 'พญ.ณิชา วัฒนกุล (R2)', role: 'resident', at: `${yest} 15:20`, cosign: 'พญ.ศิริพร กิตติคุณ' }, intra: { by: 'พญ.ณิชา วัฒนกุล (R2)', role: 'resident', at: hm(addMin(c1Start, 118)), cosign: 'พญ.ศิริพร กิตติคุณ' } }
  });

  // C2: Emergency ex-lap — intra-op live
  const c2Start = addMin(T0, -70);
  C.push({
    id: 'C2', pid: 'P4', an: '08840/' + y, anNo: anNo(4131), date: TODAY, or: '501/1', ward: 'ER', status: 'intraop', start: hm(c2Start), surgeon: 'นพ.อนุชา ศรีสวัสดิ์',
    surgeonDx: 'Perforated peptic ulcer with generalized peritonitis', surgeonOp: 'Exploratory laparotomy, Graham patch repair',
    preop: {
      or: '501/1', ward: 'ER', serviceTime: 'em_office', consent: 'written', services: ['General surgery'], preDx: 'Perforated peptic ulcer with generalized peritonitis, sepsis', op: 'Exploratory laparotomy, Graham patch repair', asa: '4', asaE: ['E'],
      clinical: 'ปวดท้องทั่วท้อง 10 ชม. ท้องแข็ง free air under diaphragm, sepsis (lactate 4.2) ได้ IV fluid 2,000 mL + ceftriaxone + metronidazole ที่ ER', allergyAdd: 'no', prevAdd: 'no', famHx: 'no', alcohol: 'yes', alcoholTxt: 'เหล้าขาว ~ 300 mL/วัน', smoking: 'yes', smokingTxt: '10 มวน/วัน', smokingStop: 'ยังสูบ', herbal: 'no', substance: [],
      ros_neuro: ['Normal'], ros_cvs: ['Hypotension', 'Tachycardia', 'Hypovolemia'], ros_resp: ['Normal'], ros_gi: ['Full stomach', 'Risk of aspiration'], ros_renal: ['Acute kidney injury'], ros_heme: ['Normal'], ros_endo: ['Hypokalemia', 'Acidosis'], ros_id: ['Sepsis'], ros_other: ['Social alcohol drinker'],
      bt: 38.4, sbp: 96, dbp: 58, hr: 118, rr: 26, spo2: 95, bw: 64, ht: 170, artAirway: 'no', dental: ['Possible dental damage'], dentalTxt: 'ฟันหน้าบนโยก', teeth: { 11: 'loose', 21: 'loose', 36: 'missing' }, mallampati: '2', iig: 'ge3', ulbt: '2', tmd: 'ge6', neck: 'normal', expDA: 'no',
      ga: 'abnormal', gaTxt: 'Looks ill, dehydrated', neuro: 'normal', heart: 'normal', lungs: 'normal', abd: 'abnormal', abdTxt: 'Board-like rigidity, generalized guarding', ext: 'normal',
      npo: 'other', npoTxt: 'อาหารมื้อสุดท้าย 10 ชม. ก่อน — ถือว่า full stomach', icu: 'yes', icuTxt: 'SICU bed + ventilator booked', consult: 'no',
      plan: 'GA', tech: ['Oro-endotracheal tube', 'Arterial line', 'Central line', 'Ultrasound'], pain: ['IV-PCA'], riskDiscussed: 'yes'
    },
    intra: {
      postDx: '', opDone: 'Exploratory laparotomy, Graham patch repair', anesStart: hm(c2Start), opStart: hm(addMin(c2Start, 30)),
      position: ['Supine'], site: ['Intra-abdomen (upper-open)'], mainTech: 'GA', tech: ['Oro-endotracheal tube', 'Arterial line', 'Ultrasound'],
      awDevice: 'Oral ETT', awSize: '8.0', awDepth: '23', laryngo: 'Video laryngoscope', cl: '1', attempts: '1', da: 'no',
      providers: [{ name: 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', start: hm(c2Start), end: '' }, { name: 'นพ.ภาคิน ศรีอรุณ (R1)', role: 'resident', start: hm(c2Start), end: '' }, { name: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', role: 'cnra', start: hm(c2Start), end: '' }],
      agents: [], cryst: 1500, colloid: 500, blood: '', ebl: 300, urine: 80,
      monitors: ['ECG', 'NIBP', 'SpO₂', 'EtCO₂', 'Temperature', 'Arterial line', 'Urine catheter', 'Gas analyzer'], whoIn: LISTS.who.signIn, whoTime: LISTS.who.timeOut, comp: 'no',
      vitals: genVitals(c2Start, 15, { sbp: 102, dbp: 60, hr: 112 }, 29, 'sepsis'),
      events: [{ t: hm(c2Start), c: 'start' }, { t: hm(addMin(c2Start, 6)), c: 'induction', n: 'RSI with cricoid pressure' }, { t: hm(addMin(c2Start, 7)), c: 'intubation' }, { t: hm(addMin(c2Start, 18)), c: 'other', n: 'A-line left radial' }, { t: hm(addMin(c2Start, 30)), c: 'incision' }],
      druglog: [{ t: hm(addMin(c2Start, 5)), drug: 'Fentanyl', dose: '50', unit: 'mcg', route: 'IV' }, { t: hm(addMin(c2Start, 6)), drug: 'Ketamine', dose: '70', unit: 'mg', route: 'IV' }, { t: hm(addMin(c2Start, 6)), drug: 'Succinylcholine', dose: '100', unit: 'mg', route: 'IV' }, { t: hm(addMin(c2Start, 10)), drug: 'Norepinephrine', dose: '0.08', unit: 'mcg/kg/min', route: 'IV drip' }, { t: hm(addMin(c2Start, 12)), drug: 'Cisatracurium', dose: '10', unit: 'mg', route: 'IV' }, { t: hm(addMin(c2Start, 40)), drug: 'Fentanyl', dose: '50', unit: 'mcg', route: 'IV' }, { t: hm(addMin(c2Start, 45)), drug: 'Calcium gluconate', dose: '1', unit: 'g', route: 'IV' }]
    },
    pacu: {}, postop: {}, sign: { preop: { by: 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', at: `${TODAY} ${hm(addMin(c2Start, -20))}` } }
  });

  // C3: TKA — pre-op in progress
  C.push({
    id: 'C3', pid: 'P5', an: '08795/' + y, anNo: anNo(4133), date: TODAY, or: '505/2', ward: 'ออร์โธปิดิกส์ 9A', status: 'preop', start: '11:30', surgeon: 'พญ.รัชนี วงศ์ใหญ่',
    surgeonDx: 'Primary osteoarthritis of left knee', surgeonOp: 'Left total knee arthroplasty',
    preop: { or: '505/2', ward: 'ออร์โธปิดิกส์ 9A', serviceTime: 'el_office', services: ['Orthopedics'], preDx: 'Primary osteoarthritis of left knee', op: 'Left total knee arthroplasty', allergyAdd: 'no', prevAdd: 'no', ros_cvs: ['Hypertension — well controlled', 'Atrial fibrillation'], ros_heme: ['On anticoagulants'], bt: 36.5, sbp: 152, dbp: 88, hr: 82, rr: 18, spo2: 96, bw: 66, ht: 152 },
    intra: {}, pacu: {}, postop: {}, sign: {}
  });

  // C4: T&A — ready (resident signed, needs co-sign)
  C.push({
    id: 'C4', pid: 'P3', an: '08803/' + y, anNo: anNo(4135), date: TODAY, or: '503/1', ward: 'กุมารเวช 6', status: 'ready', start: '13:00', surgeon: 'นพ.อนันต์ ใจเย็น',
    surgeonDx: 'Obstructive sleep apnea with adenotonsillar hypertrophy', surgeonOp: 'Tonsillectomy and adenoidectomy',
    preop: {
      or: '503/1', ward: 'กุมารเวช 6', serviceTime: 'el_office', consent: 'written', services: ['Ear, nose & throat surgery'], preDx: 'OSA with adenotonsillar hypertrophy', op: 'Tonsillectomy and adenoidectomy', asa: '3', asaE: [], proc: 'tonsil',
      clinical: 'เด็กชาย 6 ปี นอนกรน หยุดหายใจขณะหลับ tonsil 3+ ไม่มี URI ใน 4 สัปดาห์', allergyAdd: 'no', prevAdd: 'no', famHx: 'no', alcohol: 'no', smoking: 'no', herbal: 'no', substance: [],
      ros_neuro: ['Normal'], ros_cvs: ['Normal'], ros_resp: ['Snoring', 'OSA/OHS', 'Allergic rhinitis'], ros_gi: ['Normal'], ros_renal: ['Normal'], ros_heme: ['Normal'], ros_endo: ['Normal'], ros_id: ['Normal'], ros_other: ['Normal'],
      bt: 36.7, sbp: 98, dbp: 58, hr: 104, rr: 22, spo2: 98, bw: 21, ht: 116, artAirway: 'no', dental: ['Possible dental damage'], dentalTxt: 'ฟันน้ำนมโยก', teeth: { 51: 'loose', 61: 'loose' }, mallampati: '3', iig: 'ge3', ulbt: '1', tmd: 'ge6', neck: 'normal', expDA: 'no',
      ga: 'normal', neuro: 'normal', heart: 'normal', lungs: 'normal', abd: 'normal', ext: 'normal', npo: 'other', npoTxt: 'นม/อาหาร 6 ชม., น้ำใส 2 ชม. ก่อนผ่าตัด (เด็ก)', icu: 'no', consult: 'no',
      plan: 'GA', tech: ['Oro-endotracheal tube', 'Low flow anesthesia'], pain: ['IV analgesics (as needed)', 'Oral analgesics'], riskDiscussed: 'yes'
    },
    intra: {}, pacu: {}, postop: {}, sign: { preop: { by: 'นพ.ภาคิน ศรีอรุณ (R1)', role: 'resident', at: `${yest} 16:05` } }
  });

  // C5: Craniotomy — booked, awaiting pre-op
  C.push({ id: 'C5', pid: 'P6', an: '08790/' + y, anNo: anNo(4136), date: TODAY, or: '509/1', ward: 'ประสาทศัลยศาสตร์ 10', status: 'booked', start: '09:00', surgeon: 'นพ.วรวุฒิ สายสุวรรณ',
    surgeonDx: 'Left frontal convexity meningioma', surgeonOp: 'Left frontal craniotomy with tumor removal', preop: {}, intra: {}, pacu: {}, postop: {}, sign: {} });

  // C6: C/S yesterday — post-op visit due
  const c6Start = new Date(addDay(T0, -1)); c6Start.setHours(9, 10, 0, 0);
  C.push({
    id: 'C6', pid: 'P2', an: '08711/' + y, anNo: anNo(4102), date: yest, or: '507/1', ward: 'สูติกรรม 5', status: 'ward', start: '09:10', surgeon: 'พญ.สุภาวดี มณีรัตน์',
    surgeonDx: 'Previous cesarean section, GA 39+2 wks', surgeonOp: 'Elective cesarean section',
    preop: { or: '507/1', ward: 'สูติกรรม 5', serviceTime: 'el_office', consent: 'written', services: ['Obstetrics'], preDx: 'G2P1 GA 39+2 wks, previous C/S', op: 'Elective cesarean section', asa: '2', asaE: [], allergyAdd: 'no', prevAdd: 'no', famHx: 'no', alcohol: 'no', smoking: 'no', herbal: 'no', substance: [], ros_ob: ['Pregnancy'], pregW: 39, pregD: 2, ros_other: ['Normal'], bt: 36.9, sbp: 122, dbp: 76, hr: 88, rr: 18, spo2: 99, bw: 68, ht: 158, mallampati: '2', iig: 'ge3', ulbt: '1', tmd: 'ge6', neck: 'normal', expDA: 'no', artAirway: 'no', dental: ['Normal'], npo: 'amn', icu: 'no', consult: 'no', plan: 'RA', tech: ['Spinal block'], pain: ['Intrathecal opioid', 'Oral analgesics'], riskDiscussed: 'yes' },
    intra: { postDx: 'Term pregnancy, delivered', opDone: 'Low transverse cesarean section', anesStart: '09:10', opStart: '09:28', opEnd: '10:15', anesEnd: '10:20', position: ['Supine'], site: ['Pelvic (open)'], mainTech: 'RA', tech: ['Spinal block'],
      providers: [{ name: 'คุณจันทร์เพ็ญ ทองดี (วพ.)', role: 'cnra', start: '09:10', end: '10:20' }, { name: 'นวพ.ปวีณา ใจงาม', role: 'student', start: '09:10', end: '10:20' }],
      agents: [{ drug: 'Bupivacaine 0.5% heavy', amt: '2.2 mL' }, { drug: 'Morphine', amt: '0.1 mg (IT)' }, { drug: 'Phenylephrine', amt: '300 mcg' }, { drug: 'Oxytocin', amt: '10 units' }],
      cryst: 1000, ebl: 600, urine: 100, amnio: 800, comp: 'no', da: 'no',
      vitals: genVitals(c6Start, 14, { sbp: 122, dbp: 76, hr: 88 }, 41, 'spinal'),
      events: [{ t: '09:10', c: 'start' }, { t: '09:15', c: 'induction', n: 'Spinal L3-4, 25G pencil-point' }, { t: '09:28', c: 'incision' }, { t: '09:34', c: 'other', n: 'Baby delivered' }, { t: '10:15', c: 'endop' }, { t: '10:20', c: 'out' }],
      druglog: [{ t: '09:15', drug: 'Bupivacaine 0.5% heavy', dose: '2.2', unit: 'mL', route: 'IT' }, { t: '09:15', drug: 'Morphine', dose: '0.1', unit: 'mg', route: 'IT' }, { t: '09:20', drug: 'Phenylephrine', dose: '100', unit: 'mcg', route: 'IV' }, { t: '09:22', drug: 'Phenylephrine', dose: '100', unit: 'mcg', route: 'IV' }, { t: '09:35', drug: 'Oxytocin', dose: '10', unit: 'units', route: 'IV drip' }, { t: '09:40', drug: 'Ondansetron', dose: '4', unit: 'mg', route: 'IV' }] },
    pacu: { arrive: '10:25', handFrom: 'คุณจันทร์เพ็ญ ทองดี (วพ.)', awArr: 'none', o2: 'cannula', conscious: 'awake', obs: [{ t: '10:25', sbp: 118, dbp: 70, hr: 86, rr: 18, spo2: 99, temp: 36.4, pain: 1, sed: '0', ald: 9 }, { t: '10:55', sbp: 116, dbp: 72, hr: 80, rr: 16, spo2: 99, temp: 36.6, pain: 2, sed: '0', ald: 10 }],
      aldrete: { act: 2, act_l: 'ขยับแขนขาได้ 4 ข้าง', resp: 2, resp_l: 'หายใจลึก ไอได้', circ: 2, circ_l: 'BP ±20% จากก่อนให้ยา', cons: 2, cons_l: 'ตื่นดี', spo2: 2, spo2_l: 'SpO₂ > 92% ใน room air' }, bromage: '1', ponv: 'none', comp: 'no', dcTime: '11:20', dest: 'ward', dcBy: 'พญ.ศิริพร กิตติคุณ', unplannedICU: 'no' },
    postop: {}, sign: { preop: { by: 'คุณจันทร์เพ็ญ ทองดี (วพ.)', role: 'cnra', at: `${ymd(addDay(NOW, -2))} 15:00` }, intra: { by: 'คุณจันทร์เพ็ญ ทองดี (วพ.)', role: 'cnra', at: '10:22' }, pacu: { by: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', role: 'cnra', at: '11:20' } }
  });

  // C7: ODS breast lump yesterday — completed incl. phone follow-up
  const c7Start = new Date(addDay(T0, -1)); c7Start.setHours(10, 40, 0, 0);
  C.push({
    id: 'C7', pid: 'P7', an: '08722/' + y, anNo: anNo(4106), date: yest, or: '503/3', ward: 'ODS', status: 'done', start: '10:40', surgeon: 'พญ.กนกพร ทิพย์มณี',
    surgeonDx: 'Fibroadenoma right breast', surgeonOp: 'Excision of right breast mass',
    preop: { or: '503/3', ward: 'ODS', serviceTime: 'el_office', consent: 'written', services: ['General surgery'], preDx: 'Fibroadenoma right breast', op: 'Excision of right breast mass', asa: '1', asaE: [], allergyAdd: 'no', prevAdd: 'no', famHx: 'no', alcohol: 'no', smoking: 'no', herbal: 'no', substance: [], ros_neuro: ['Normal'], ros_cvs: ['Normal'], ros_resp: ['Normal'], ros_ob: ['LMP'], lmp: `${ymd(addDay(NOW, -12))}`, bt: 36.4, sbp: 112, dbp: 70, hr: 72, rr: 16, spo2: 99, bw: 52, ht: 160, mallampati: '1', iig: 'ge3', ulbt: '1', tmd: 'ge6', neck: 'normal', expDA: 'no', artAirway: 'no', dental: ['Normal'], npo: 'amn', icu: 'no', consult: 'no', plan: 'GA', tech: ['Laryngeal mask airway'], pain: ['Oral analgesics'], riskDiscussed: 'yes' },
    intra: { postDx: 'Fibroadenoma right breast', opDone: 'Excision of right breast mass', anesStart: '10:40', opStart: '10:52', opEnd: '11:30', anesEnd: '11:38', position: ['Supine'], site: ['Breast'], mainTech: 'GA', tech: ['Laryngeal mask airway'], awDevice: 'LMA (2nd generation)', awSize: '3', da: 'no',
      providers: [{ name: 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', start: '10:40', end: '11:38' }, { name: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', role: 'cnra', start: '10:40', end: '11:38' }],
      agents: [{ drug: 'Propofol', amt: '150 mg' }, { drug: 'Fentanyl', amt: '75 mcg' }, { drug: 'Sevoflurane', amt: '—' }, { drug: 'Dexamethasone', amt: '8 mg' }, { drug: 'Ondansetron', amt: '4 mg' }],
      cryst: 600, ebl: 10, urine: '', comp: 'no', vitals: genVitals(c7Start, 12, { sbp: 112, dbp: 70, hr: 72 }, 53, 'ga'),
      events: [{ t: '10:40', c: 'start' }, { t: '10:44', c: 'induction' }, { t: '10:46', c: 'other', n: 'LMA inserted' }, { t: '10:52', c: 'incision' }, { t: '11:30', c: 'endop' }, { t: '11:35', c: 'other', n: 'LMA removed' }, { t: '11:38', c: 'out' }],
      druglog: [{ t: '10:43', drug: 'Fentanyl', dose: '75', unit: 'mcg', route: 'IV' }, { t: '10:44', drug: 'Propofol', dose: '150', unit: 'mg', route: 'IV' }, { t: '10:50', drug: 'Dexamethasone', dose: '8', unit: 'mg', route: 'IV' }, { t: '11:20', drug: 'Ondansetron', dose: '4', unit: 'mg', route: 'IV' }] },
    pacu: { arrive: '11:40', handFrom: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', awArr: 'none', o2: 'cannula', conscious: 'awake', obs: [{ t: '11:40', sbp: 110, dbp: 68, hr: 76, rr: 16, spo2: 99, temp: 36.5, pain: 2, sed: '0', ald: 9 }, { t: '12:10', sbp: 108, dbp: 66, hr: 72, rr: 16, spo2: 99, temp: 36.6, pain: 2, sed: '0', ald: 10 }],
      aldrete: { act: 2, act_l: 'ขยับแขนขาได้ 4 ข้าง', resp: 2, resp_l: 'หายใจลึก ไอได้', circ: 2, circ_l: 'BP ±20% จากก่อนให้ยา', cons: 2, cons_l: 'ตื่นดี', spo2: 2, spo2_l: 'SpO₂ > 92% ใน room air' },
      padss: { vs: 2, vs_l: 'ภายใน 20% ของค่าก่อนผ่าตัด', act: 2, act_l: 'เดินได้มั่นคง ไม่เวียนศีรษะ', nv: 2, nv_l: 'ไม่มี / เล็กน้อย', pain: 2, pain_l: 'ควบคุมได้ด้วยยารับประทาน ยอมรับได้', bleed: 2, bleed_l: 'เล็กน้อย ไม่ต้องเปลี่ยนผ้าปิดแผล' }, ponv: 'none', comp: 'no', dcTime: '13:05', dest: 'home', dcBy: 'นพ.ธีรวัฒน์ สุขเกษม', unplannedICU: 'no' },
    postop: { vDate: TODAY, vTime: '09:30', vType: 'phone', visitor: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', nrsRest: 1, nrsMove: 3, painSat: 'good', comps: ['None'], sat: '5', outcome: 'close', unplanned: [] },
    sign: { preop: { by: 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', at: `${ymd(addDay(NOW, -8))} 10:30` }, intra: { by: 'นพ.ธีรวัฒน์ สุขเกษม', role: 'staff', at: '11:40' }, pacu: { by: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', role: 'cnra', at: '13:05' }, postop: { by: 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', role: 'cnra', at: `${TODAY} 09:40` } }
  });

  // C8: ERCP in endoscopy — booked, difficult airway history
  C.push({ id: 'C8', pid: 'P8', an: '08844/' + y, anNo: anNo(4138), date: TODAY, or: 'ENDO/1', ward: 'มว. 7B', status: 'booked', start: '14:00', surgeon: 'นพ.ปิยะ อุดมสุข',
    surgeonDx: 'Choledocholithiasis with acute cholangitis', surgeonOp: 'ERCP with stone extraction', preop: {}, intra: {}, pacu: {}, postop: {}, sign: {} });

  /* ---------- pre-op consultations (surgeon → anesthesia) ---------- */
  const consults = [
    { id: 'PC1', pid: 'P9', created: `${yest} 14:22`, status: 'pending', from: 'นพ.ชัยวัฒน์ รุ่งเรือง', service: 'Colorectal surgery',
      req: { surgeon: 'นพ.ชัยวัฒน์ รุ่งเรือง', service: 'Colorectal surgery', phone: '4521', urgency: 'urgent', loc: 'ศัลยกรรมชาย 1 เตียง 12', dx: 'Adenocarcinoma of ascending colon', op: 'Laparoscopic right hemicolectomy', proc: 'lapColorectal', side: 'na', approach: 'lap', dur: 3, ebl: '<500', setting: 'inpatient', tDate: ymd(addDay(NOW, 7)), sRisk: 'intermediate',
        comorbid: ['Hypertension — well controlled', 'Coronary artery disease / stent > 3 mo', 'Heart failure — moderately reduced EF (30–40%)', 'Chronic kidney disease (not on dialysis)', 'Elderly'], bw: 58, ht: 162, fc: 'lt4', meds: [{ g: 'Aspirin', s: '81 mg', q: 1, f: 'OD', r: 'PO', last: '—' }, { g: 'Clopidogrel', s: '75 mg', q: 1, f: 'OD', r: 'PO', last: '—' }, { g: 'Furosemide', s: '40 mg', q: 1, f: 'OD', r: 'PO', last: '—' }, { g: 'Carvedilol', s: '6.25 mg', q: 1, f: 'BID', r: 'PO', last: '—' }, { g: 'Atorvastatin', s: '40 mg', q: 1, f: 'HS', r: 'PO', last: '—' }], pciNote: 'DES LAD 8 เดือนก่อน (ACS)', allergy: 'no', prevProb: 'no', uri: 'no', smoke: 'no',
        invDone: ['CBC', 'BUN/Cr', 'Electrolytes', 'Chest X-ray', 'ECG', 'Echocardiogram'], invTxt: 'Echo: LVEF 35%, hypokinesia anterior wall, mild MR. Cr 1.6, Hb 10.1', consDone: ['Cardiology'], reason: ['High-risk pre-anesthetic evaluation', 'Peri-operative medication management', 'ICU / HDU planning'],
        q: 'ผู้ป่วยมี CAD s/p PCI 8 เดือน on DAPT และ HFrEF ขอความเห็นเรื่องความพร้อมในการผ่าตัด การหยุดยาต้านเกล็ดเลือด และการจองเตียง ICU หลังผ่าตัด' }, rep: {} },
    { id: 'PC2', pid: 'P10', created: `${TODAY} 08:05`, status: 'pending', from: 'นพ.อนันต์ ใจเย็น', service: 'Ear, nose & throat surgery',
      req: { surgeon: 'นพ.อนันต์ ใจเย็น', service: 'Ear, nose & throat surgery', phone: '4610', urgency: 'routine', loc: 'OPD ENT', dx: 'Huge multinodular goiter with tracheal deviation', op: 'Total thyroidectomy', proc: 'thyroid', side: 'bilat', approach: 'open', dur: 3, ebl: '<500', setting: 'inpatient', tDate: ymd(addDay(NOW, 14)), sRisk: 'intermediate',
        comorbid: ['Goiter with airway compression', 'Hyperthyroid'], bw: 61, ht: 156, fc: 'ge4', meds: [], allergy: 'yes', allergyTxt: 'Penicillin — angioedema', prevProb: 'no', uri: 'no', smoke: 'no', invDone: ['CBC', 'Thyroid function', 'Chest X-ray', 'CT / MRI airway'], invTxt: 'CT neck: tracheal deviation to right, narrowest diameter 7 mm at C7. TFT normal',
        reason: ['Airway concern'], q: 'ก้อนคอโตกดเบียดหลอดลม ขอประเมินทางเดินหายใจและวางแผนการใส่ท่อช่วยหายใจ' }, rep: {} },
    { id: 'PC3', pid: 'P11', created: `${ymd(addDay(NOW, -2))} 10:40`, status: 'ack', from: 'พญ.ปิยนุช ศรีทอง', service: 'Plastic surgery',
      req: { surgeon: 'พญ.ปิยนุช ศรีทอง', service: 'Plastic surgery', phone: '4733', urgency: 'routine', loc: 'OPD Plastic', dx: 'Massive panniculus after weight loss', op: 'Panniculectomy', proc: 'other', side: 'na', approach: 'open', dur: 4, ebl: '500-1000', setting: 'inpatient', tDate: ymd(addDay(NOW, 21)), sRisk: 'intermediate',
        comorbid: ['OSA/OHS', 'Morbid obesity (BMI ≥ 40)', 'Hypertension — well controlled'], bw: 128, ht: 174, fc: 'unk', meds: [{ g: 'Losartan', s: '100 mg', q: 1, f: 'OD', r: 'PO', last: '—' }], allergy: 'no', prevProb: 'no', uri: 'no', smoke: 'yes', invDone: ['CBC', 'BUN/Cr', 'ECG'], invTxt: 'BMI 42. ยังไม่ได้ทำ sleep test', reason: ['High-risk pre-anesthetic evaluation', 'Airway concern'], q: 'ผู้ป่วยอ้วนมาก นอนกรน ขอความเห็นก่อนผ่าตัด' },
      rep: { recvAt: `${ymd(addDay(NOW, -1))} 09:10`, mode: 'pac' } },
    { id: 'PC4', pid: 'P5', created: `${ymd(addDay(NOW, -9))} 11:15`, status: 'answered', from: 'พญ.รัชนี วงศ์ใหญ่', service: 'Orthopedics',
      req: { surgeon: 'พญ.รัชนี วงศ์ใหญ่', service: 'Orthopedics', phone: '4402', urgency: 'routine', loc: 'OPD Ortho', dx: 'Primary OA left knee', op: 'Left total knee arthroplasty', proc: 'tka', side: 'left', approach: 'open', dur: 2, ebl: '<500', setting: 'inpatient', tDate: TODAY, sRisk: 'intermediate',
        comorbid: ['Hypertension — well controlled', 'Atrial fibrillation', 'On anticoagulants', 'Elderly'], bw: 66, ht: 152, fc: 'lt4', meds: [{ g: 'Warfarin', s: '3 mg', q: 1, f: 'OD', r: 'PO', last: '—' }, { g: 'Bisoprolol', s: '2.5 mg', q: 1, f: 'OD', r: 'PO', last: '—' }, { g: 'Enalapril', s: '5 mg', q: 1, f: 'BID', r: 'PO', last: '—' }], allergy: 'yes', allergyTxt: 'Co-trimoxazole — rash', prevProb: 'yes', prevProbTxt: 'Severe PONV after TAH (2008)', uri: 'no', smoke: 'no', invDone: ['CBC', 'BUN/Cr', 'Electrolytes', 'Coagulogram', 'Chest X-ray', 'ECG'], invTxt: 'ECG: AF rate 80. INR 2.4', consDone: ['Cardiology'],
        reason: ['Peri-operative medication management', 'Regional anesthesia / analgesia plan'], q: 'ผู้ป่วย AF on warfarin ขอความเห็นเรื่องการหยุดยาและการระงับความรู้สึกแบบ spinal' },
      rep: { recvAt: `${ymd(addDay(NOW, -8))} 10:00`, responder: 'พญ.ศิริพร กิตติคุณ', mode: 'pac', asa: '3', aw: 'normal', fit: 'cond', fitTxt: 'พร้อมผ่าตัดหาก INR < 1.4 ในวันก่อนผ่าตัด',
        addInv: ['Coagulogram'], addCons: [], medRec: [{ g: 'Warfarin', s: '3 mg', q: 1, f: 'OD', r: 'PO', last: '—', ins: 'stop' }, { g: 'Bisoprolol', s: '2.5 mg', q: 1, f: 'OD', r: 'PO', last: '—', ins: 'cont' }, { g: 'Enalapril', s: '5 mg', q: 1, f: 'BID', r: 'PO', last: '—', ins: 'holdAM' }], npo: 'amn', icuPlan: 'none',
        tech: 'RA', techs: ['Spinal block', 'Adductor canal block', 'Ultrasound'], painPlan: ['Intrathecal opioid', 'Peripheral nerve block (single)', 'Oral analgesics'], equip: ['Ultrasound'], risksTold: 'yes',
        answer: 'สามารถทำ spinal anesthesia ได้หาก INR < 1.4 และหยุด enoxaparin (therapeutic dose) อย่างน้อย 24 ชม. ก่อนเจาะหลัง แนะนำ adductor canal block ร่วมกับ multimodal analgesia ประวัติ PONV รุนแรง → ให้ dexamethasone + ondansetron prophylaxis', fu: 'dos' } }
  ];

  /* ---------- pre-anesthesia clinic ---------- */
  const pac = [
    { id: 'A1', pid: 'P9', time: '09:00', status: 'waiting', op: 'Laparoscopic right hemicolectomy', ods: 'no', rec: {} },
    { id: 'A2', pid: 'P10', time: '09:30', status: 'waiting', op: 'Total thyroidectomy', ods: 'no', rec: {} },
    { id: 'A3', pid: 'P12', time: '10:00', status: 'seen', op: 'Laparoscopic cholecystectomy (ODS)', ods: 'yes', rec: { ods: 'yes', checked: ['Functional capacity', 'Previous anesthesia & problems', 'Medications, herbs & supplements', 'Allergy', 'Family history (MH)', 'Comorbidities & control', 'ASA physical status', 'STOP-BANG', 'Airway', 'Cardiovascular risk', 'Recent URI'], odsPt: ['ASA 1, or ASA 2 well controlled (BP < 180/110)', 'No high risk of difficult airway / aspiration / OSA', 'No anesthetic allergy, no family history of MH'], odsSx: ['Minimal expected blood loss', 'Pain controllable with oral analgesics'], odsSoc: ['Responsible adult caregiver for 24 h', 'Understands instructions', 'Lives within reach of a hospital', 'Has a contact telephone'], edu: ['NPO instructions (written)', 'Medication instructions', 'Caregiver for 24 h (ODS)', 'No driving / machinery for 24 h', 'Pain management at home', 'Warning signs to return', 'Hospital & PAC phone numbers'], ready: 'ready' } },
    { id: 'A4', pid: 'P13', time: '10:30', status: 'waiting', op: 'Open inguinal hernia repair (ODS)', ods: 'yes', rec: {} }
  ];

  /* ---------- ward consultations ---------- */
  const ward = [
    { id: 'W1', pid: 'P14', created: `${TODAY} ${hm(addMin(T0, -35))}`, status: 'pending', ward: 'อายุรกรรมชาย 8A', bed: '8', by: 'พญ.อรวรรณ สุขใจ (Med R1)', urgency: 'urgent',
      req: { type: 'iv', reason: 'ผู้ป่วย ESRD on HD, sepsis ต้องให้ยาปฏิชีวนะ IV เปิดเส้นไม่ได้ (พยายาม 6 ครั้ง)', antico: 'no', plt: '145', inr: '1.1', consentDone: 'yes' }, rep: {} },
    { id: 'W2', pid: 'P15', created: `${TODAY} ${hm(addMin(T0, -120))}`, status: 'ack', ward: 'กุมารเวช 6', bed: '3', by: 'พญ.ธิดารัตน์ ยอดดี (Ped)', urgency: 'routine',
      req: { type: 'sedation', reason: 'เด็กหญิง 3 ปี นัด MRI brain พรุ่งนี้ 09:00 ขอ sedation/GA นอกห้องผ่าตัด', antico: 'no', consentDone: 'no' }, rep: { arrive: hm(addMin(T0, -60)), responder: 'นพ.ภาคิน ศรีอรุณ (R1)' } },
    { id: 'W3', pid: 'P16', created: `${ymd(addDay(NOW, -2))} 16:20`, status: 'answered', ward: 'ศัลยกรรมชาย 1', bed: '20', by: 'นพ.ธนพล ใจกล้า (Surgery R2)', urgency: 'urgent',
      req: { type: 'pain', reason: 'Multiple rib fractures right 4th–8th, pain score 9/10 หายใจตื้น SpO₂ 93%', antico: 'no', plt: '230', inr: '1.0', consentDone: 'yes' },
      rep: { arrive: '16:45', responder: 'พญ.ศิริพร กิตติคุณ', assess: 'Right rib fractures 4–8, NRS 9 on deep breath, incentive spirometry 500 mL', proc: 'yes', procType: 'Continuous serratus anterior plane block', procSite: 'Right mid-axillary line, 5th rib', us: 'yes', attempts: 1, procComp: ['None'], recs: 'Levobupivacaine 0.2% 8 mL/h ผ่าน catheter, paracetamol 1 g q6h, รับเข้า APS', fu: 'aps' } }
  ];

  /* ---------- acute pain service ---------- */
  const aps = [
    { id: 'S1', pid: 'P2', caseId: 'C6', modality: 'Intrathecal morphine', start: yest, status: 'active', op: 'Cesarean section', settings: { drug: 'Morphine 0.1 mg IT (single dose)' },
      rounds: [{ at: `${yest} 16:00`, pod: 0, nrsR: 2, nrsM: 4, sed: '0', rr: 18, spo2: 98, se: ['Pruritus'], site: '', plan: 'continue', note: 'Pruritus mild — chlorpheniramine prn', by: 'คุณจันทร์เพ็ญ ทองดี (วพ.)' }] },
    { id: 'S2', pid: 'P17', modality: 'IV-PCA', start: yest, status: 'active', op: 'Open right nephrectomy', settings: { drug: 'Morphine 1 mg/mL', bolus: '1 mg', lockout: '8 min', basal: '0', limit: '20 mg / 4 h' },
      rounds: [{ at: `${yest} 18:00`, pod: 0, nrsR: 4, nrsM: 7, sed: '1', rr: 14, spo2: 96, use: '12/10/10 mg', se: ['Nausea'], plan: 'continue', by: 'พญ.ณิชา วัฒนกุล (R2)' }, { at: `${TODAY} 07:30`, pod: 1, nrsR: 2, nrsM: 5, sed: '2', rr: 9, spo2: 92, use: '38/30/30 mg', se: ['Nausea', 'Respiratory depression'], plan: 'adjust', note: 'Sedation 2, RR 9 → หยุด PCA ชั่วคราว ให้ O₂ cannula 3 L/min เฝ้าระวังใกล้ชิด', by: 'พญ.ณิชา วัฒนกุล (R2)' }] },
    { id: 'S3', pid: 'P16', modality: 'Continuous peripheral nerve block', start: ymd(addDay(NOW, -2)), status: 'active', op: 'Multiple rib fractures (non-operative)', settings: { drug: 'Levobupivacaine 0.2%', rate: '8 mL/h', site: 'Right serratus anterior plane catheter' },
      rounds: [{ at: `${yest} 09:00`, pod: 1, nrsR: 3, nrsM: 5, sed: '0', rr: 18, spo2: 96, se: [], site: 'clean', plan: 'continue', by: 'พญ.ศิริพร กิตติคุณ' }, { at: `${TODAY} 08:10`, pod: 2, nrsR: 2, nrsM: 4, sed: '0', rr: 18, spo2: 97, se: [], site: 'clean', plan: 'continue', by: 'พญ.ศิริพร กิตติคุณ' }] },
    { id: 'S4', pid: 'P18', modality: 'PCEA', start: ymd(addDay(NOW, -2)), status: 'active', op: 'Right thoracotomy, lobectomy', settings: { drug: 'Bupivacaine 0.1% + Fentanyl 2 mcg/mL', rate: '6 mL/h', bolus: '3 mL', lockout: '20 min', site: 'Thoracic epidural T6-7' },
      rounds: [{ at: `${yest} 08:30`, pod: 1, nrsR: 3, nrsM: 6, sed: '0', rr: 20, spo2: 95, sbp: 104, dbp: 62, use: '6 demands / 4 good', se: ['Numbness'], bromage: '0', site: 'clean', plan: 'continue', by: 'นพ.ภาคิน ศรีอรุณ (R1)' }, { at: `${TODAY} 08:00`, pod: 2, nrsR: 5, nrsM: 8, sed: '0', rr: 22, spo2: 94, sbp: 96, dbp: 58, use: '14 demands / 6 good', se: ['Hypotension'], bromage: '0', site: 'leak', plan: 'adjust', note: 'Leak at catheter site, pain ↑ — reinforce dressing, check block level', by: 'นพ.ภาคิน ศรีอรุณ (R1)' }] }
  ];

  /* ---------- chronic pain clinic ---------- */
  const chronic = [
    { id: 'K1', pid: 'P19', dx: 'Chronic low back pain with left L5 radiculopathy', next: ymd(addDay(NOW, 14)), type: 'neuropathic',
      visits: [{ date: ymd(addDay(NOW, -90)), nrs: 8, note: 'New case' }, { date: ymd(addDay(NOW, -60)), nrs: 7, note: 'Pregabalin titrated' }, { date: ymd(addDay(NOW, -30)), nrs: 6, note: 'Left L5 TFESI' }, { date: TODAY, nrs: 4, note: 'Follow-up' }],
      assess: { cc: 'ปวดหลังร้าวลงขาซ้ายมา 1 ปี', regions: ['Low back', 'Leg (L)', 'Foot (L)'], dur: 12, chars: ['Burning', 'Shooting / electric', 'Numbness'], worst: 8, least: 3, avg: 5, now: 4 },
      meds: [{ drug: 'Pregabalin', dose: '75 mg bid' }, { drug: 'Tramadol', dose: '50', unit: 'mg', freq: 2 }, { drug: 'Paracetamol', dose: '500 mg prn' }], plan: { inter: ['Transforaminal epidural steroid injection'], nonph: ['Physiotherapy'] } },
    { id: 'K2', pid: 'P20', dx: 'Cancer pain — pancreatic adenocarcinoma', next: ymd(addDay(NOW, 7)), type: 'cancer',
      visits: [{ date: ymd(addDay(NOW, -21)), nrs: 8, note: 'Referred from oncology' }, { date: ymd(addDay(NOW, -7)), nrs: 7, note: 'MST increased' }],
      assess: { cc: 'ปวดท้องร้าวไปหลัง', regions: ['Abdomen', 'Upper back'], dur: 4, chars: ['Aching', 'Pressing'], worst: 9, least: 5, avg: 7, now: 7 },
      meds: [{ drug: 'Morphine (oral)', dose: '30', unit: 'mg', freq: 2 }, { drug: 'Morphine (oral)', dose: '10', unit: 'mg', freq: 3, note: 'IR breakthrough' }, { drug: 'Senna', dose: '2 tab hs' }], plan: { inter: ['Celiac plexus block / neurolysis'], nonph: [] } },
    { id: 'K3', pid: 'P21', dx: 'CRPS type 1, right hand', next: ymd(addDay(NOW, 3)), type: 'neuropathic',
      visits: [{ date: ymd(addDay(NOW, -45)), nrs: 7, note: 'SGB #1' }, { date: ymd(addDay(NOW, -31)), nrs: 6, note: 'SGB #2' }, { date: ymd(addDay(NOW, -17)), nrs: 5, note: 'SGB #3' }],
      assess: { cc: 'ปวดแสบร้อน บวม มือขวาหลังกระดูกข้อมือหัก', regions: ['Hand (R)', 'Arm (R)'], dur: 5, chars: ['Burning', 'Pins and needles'], worst: 8, least: 4, avg: 6, now: 5 },
      meds: [{ drug: 'Gabapentin', dose: '300 mg tid' }, { drug: 'Amitriptyline', dose: '10 mg hs' }], plan: { inter: ['Stellate ganglion block'], nonph: ['Physiotherapy', 'Mirror therapy / graded motor imagery'] } }
  ];

  return { P, cases: C, consults, pac, ward, aps, chronic, seq: 4140 };
}
