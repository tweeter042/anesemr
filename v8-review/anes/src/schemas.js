/* ---------------- Pre-operative ---------------- */
SCHEMA.preop = { id: 'preop', sections: [
  { id: 'case', title: L('ข้อมูลผู้ป่วยและการผ่าตัด', 'Patient & case'),
    intro: L('ช่องที่มีป้าย "จาก HIS" ดึงจากระบบโรงพยาบาล ตรวจสอบความถูกต้องก่อนบันทึก ช่องที่มี * ต้องกรอกก่อนลงนาม', 'Fields tagged "from HIS" are pulled from the hospital system — check them before saving. Fields marked * are required before signing.'),
    f: [
      { t: 'info', l: L('ข้อมูลจากระบบ', 'From hospital system'), src: L('จาก HIS', 'from HIS'), f: (r, c) => hisBlock(c) },
      { t: 'calc', k: 'preTiming', l: L('ช่วงเวลาของการประเมิน', 'Timing of this assessment'), f: (r, c) => SC_preTiming(r, c) },
      { k: 'recheck48', t: 'yn', l: L('วิสัญญีแพทย์ผู้ดูแลตรวจซ้ำภายใน 48 ชม. ก่อนผ่าตัด', 'Re-checked by the attending anesthetist within 48 h before surgery'), o: YN(L('ยังไม่ได้ตรวจซ้ำ', 'Not yet'), L('ตรวจซ้ำแล้ว', 'Done')), w: (r, c) => SC_preOld(r, c),
        d: [{ k: 'recheckBy', t: 'text', l: L('ผู้ตรวจซ้ำ', 'Re-checked by'), list: 'staff' }] },
      { t: 'row', f: [{ k: 'or', t: 'text', l: L('ห้องผ่าตัด / ลำดับ', 'OR room / order'), ph: '505/1' }, { k: 'ward', t: 'select', l: L('หอผู้ป่วย', 'Ward'), o: LISTS.wards }] },
      { t: 'note', l: L('ผ่าตัดแบบ One Day Surgery ให้เลือกหอผู้ป่วย ODS หรือ มว. 7B', 'For one day surgery, choose ward ODS or มว. 7B.') },
      { k: 'serviceTime', t: 'radio', l: 'Service time', o: LISTS.serviceTime, req: true },
      { k: 'consent', t: 'radio', l: L('การยินยอม', 'Consent'), o: LISTS.consent, req: true },
      { k: 'services', t: 'checks', l: L('ทีมผ่าตัด / หัตถการ', 'Service'), o: LISTS.services, req: true, h: L('เลือกได้มากกว่า 1 ทีม', 'Select every team involved.') }
    ] },
  { id: 'dx', reactive: true, title: L('การวินิจฉัย การผ่าตัด และ ASA', 'Diagnosis, operation & ASA'), f: [
      { k: 'preDx', t: 'area', rows: 2, l: L('การวินิจฉัยก่อนผ่าตัด', 'Pre-operative diagnosis'), src: L('จากศัลยแพทย์', 'from surgeon'), req: true, h: L('ดึงจากที่ศัลยแพทย์บันทึก (ข้อความอิสระ ไม่ใช่ ICD-10) แก้ไขได้', 'Linked to the surgeon\'s entry (free text, not ICD-10). You can edit it.') },
      { k: 'op', t: 'area', rows: 2, l: L('การผ่าตัด', 'Operation'), src: L('จากศัลยแพทย์', 'from surgeon'), req: true },
      { t: 'row', f: [{ k: 'proc', t: 'select', l: L('กลุ่มการผ่าตัด', 'Procedure category'), o: LISTS.procs, req: true, get: r => r.proc != null ? r.proc : (r.proc = guessProc(r.op)), h: L('ระบบเดาจากชื่อการผ่าตัด ใช้กำหนดความเสี่ยงการผ่าตัด, ERAS, PROSPECT และผลตรวจที่ต้องมี', 'Auto-detected from the operation; drives surgical risk, ERAS, PROSPECT and required tests') },
        { k: 'grade', t: 'select', l: L('ขนาดการผ่าตัด', 'Surgical grade'), o: Object.entries(GRADE_L).map(([v, l]) => ({ v, th: l.th, en: l.en })), get: r => r.grade || (procOf(r) ? procOf(r).grade : '') , set: (r, c, v) => { r.grade = v; } }] },
      { t: 'calc', k: 'procInfo', l: L('ข้อมูลการผ่าตัด', 'Procedure profile'), f: (r) => procInfoHTML(r) },
      { t: 'calc', k: 'problems', l: L('รายการปัญหา (Problem list)', 'Problem list'), f: (r, c) => problemListHTML(r, c) },
      { t: 'row', f: [ASA_F('asa'), { k: 'asaE', t: 'checks', l: L('ผ่าตัดฉุกเฉิน', 'Emergency'), o: [{ v: 'E', th: 'E', en: 'E' }] }] },
      { t: 'note', l: L('<b>ASA 1</b> ผู้ป่วยแข็งแรงดี <b>ASA 2</b> มีโรคทางระบบเล็กน้อย ควบคุมได้ <b>ASA 3</b> มีโรคทางระบบรุนแรง <b>ASA 4</b> โรคทางระบบรุนแรงที่คุกคามชีวิตตลอดเวลา <b>ASA 5</b> คาดว่าจะเสียชีวิตหากไม่ผ่าตัด <b>ASA 6</b> สมองตาย เพื่อบริจาคอวัยวะ — เติม E เมื่อเป็นการผ่าตัดฉุกเฉิน',
        '<b>ASA 1</b> healthy <b>ASA 2</b> mild systemic disease <b>ASA 3</b> severe systemic disease <b>ASA 4</b> severe disease that is a constant threat to life <b>ASA 5</b> moribund, not expected to survive without the operation <b>ASA 6</b> brain-dead organ donor — add E for emergency surgery.') },
      { k: 'clinical', t: 'area', rows: 4, l: L('ข้อมูลทางคลินิก', 'Clinical data'), h: L('พิมพ์เอง หรือดึงจาก present illness ใน admission note ของศัลยแพทย์', 'Type it, or pull the present illness from the surgeon\'s admission note.') },
      { t: 'html', f: () => `<button type="button" class="btn sm ghost" data-act="pullAdm">${T('ดึงจาก admission note', 'Pull from admission note')}</button>` }
    ] },
  { id: 'hx', title: L('ประวัติในอดีต', 'Past history'), f: [
      { t: 'info', l: L('ประวัติแพ้ (จากระบบ)', 'Allergy (from HIS)'), src: L('จาก HIS', 'from HIS'), f: (r, c) => allergyTable(c.p.allergies) },
      { k: 'allergyAdd', t: 'yn', l: L('แพ้ยา/อาหาร/สาร เพิ่มเติม', 'Additional allergy'), h: L('อาการรุนแรง (anaphylaxis, SJS, TEN) จะแสดงเป็นตัวหนาสีแดง', 'Severe reactions (anaphylaxis, SJS, TEN) show in bold red.'),
        d: [{ k: 'allergies', t: 'table', addL: L('เพิ่มรายการแพ้', 'Add allergy'), cols: [{ k: 'agent', l: L('ชื่อยา/อาหาร/สาร', 'Drug / food / substance'), list: 'hosp' }, { k: 'reaction', l: L('อาการ', 'Reaction'), hl: severeRx, list: 'reactions' }] }] },
      { t: 'info', l: L('ผ่าตัด/ระงับความรู้สึกในอดีต (จากระบบ)', 'Previous surgery / anesthesia (from HIS)'), src: L('จาก HIS', 'from HIS'), f: (r, c) => prevTable(c.p.prevAnes) },
      { k: 'prevAdd', t: 'yn', l: L('ประวัติผ่าตัด/ระงับความรู้สึกเพิ่มเติม', 'Additional previous surgery / anesthesia'),
        d: [{ k: 'prevList', t: 'table', cols: [{ k: 'op', l: L('การผ่าตัด/หัตถการ', 'Operation / procedure') }, { k: 'date', t: 'date', l: L('วันที่', 'Date'), w: '150px' }, { k: 'anes', l: L('ชนิดการระงับความรู้สึก', 'Anesthesia') }, { k: 'comp', l: L('ภาวะแทรกซ้อน', 'Complication') }] }] },
      { k: 'famHx', t: 'yn', l: L('ประวัติครอบครัวมีภาวะแทรกซ้อนจากการระงับความรู้สึก', 'Family history of anesthetic complication'), d: [DET('famHxTxt', L('เช่น malignant hyperthermia, pseudocholinesterase deficiency', 'e.g. malignant hyperthermia, pseudocholinesterase deficiency'))] },
      { k: 'mhScreen', t: 'checks', l: L('คัดกรองความเสี่ยง malignant hyperthermia (MH)', 'Malignant hyperthermia (MH) screening'), o: [
        SC_o('None', 'ไม่มีข้อใด'), SC_o('Adverse anesthetic event (patient)', 'ผู้ป่วยเคยมีเหตุการณ์ผิดปกติระหว่างระงับความรู้สึก'), SC_o('Adverse anesthetic event (family)', 'คนในครอบครัวเคยมีเหตุการณ์ผิดปกติระหว่างระงับความรู้สึก'), SC_o('Unexplained perioperative death in family', 'ญาติเสียชีวิตช่วงผ่าตัดโดยไม่ทราบสาเหตุ'),
        SC_o('MH-associated myopathy', 'โรคกล้ามเนื้อที่สัมพันธ์กับ MH (central core, multiminicore, King–Denborough, Duchenne/Becker)', 'MH-associated myopathy (central core, multiminicore, King–Denborough, Duchenne/Becker)'), SC_o('Unexplained rhabdomyolysis / exertional heat illness / raised CK', 'Rhabdomyolysis, exertional heat illness หรือ CK สูง โดยไม่ทราบสาเหตุ', 'Unexplained rhabdomyolysis, exertional heat illness or raised CK')],
        h: L('หัวข้อคัดกรองตามบทความทบทวนแนวทาง MH ของราชวิทยาลัยวิสัญญีแพทย์ฯ พ.ศ. 2569 (ยังไม่ได้เปิดแนวทางฉบับเต็ม)', 'Screening items from a review of the RCAT Thailand MH Guidelines 2026 (the guideline itself was not opened).') },
      { k: 'mhCat', t: 'radio', l: L('ระดับความเสี่ยง MH (ตามแนวทางราชวิทยาลัยฯ)', 'MH susceptibility category (per the RCAT guideline)'), o: [SC_o('definite', 'Definite', 'Definite'), SC_o('probable', 'Probable', 'Probable')], w: r => SC_mhPos(r) },
      { t: 'calc', k: 'mhAlert', l: L('แจ้งเตือน MH', 'MH alert'), f: r => SC_mhAlert(r), w: r => SC_mhPos(r) },
      { k: 'bleedHx', t: 'checks', l: L('ประวัติเลือดออกผิดปกติ', 'Bleeding history'), o: [SC_o('None', 'ไม่มี'), SC_o('Easy bruising', 'ฟกช้ำง่าย'), SC_o('Prolonged bleeding after dental extraction / surgery / childbirth', 'เลือดออกนานหลังถอนฟัน ผ่าตัด หรือคลอดบุตร'), SC_o('Heavy menses', 'ประจำเดือนมามาก'), SC_o('Family history of bleeding', 'ครอบครัวมีประวัติเลือดออกง่าย'), SC_o('Antithrombotic or herbal use', 'ใช้ยาต้านลิ่มเลือดหรือสมุนไพร')],
        h: L('การซักประวัติและตรวจร่างกายเป็นการคัดกรองภาวะเลือดออกง่ายที่ดีที่สุด (ESA 2018, 1B); ราชวิทยาลัยฯ 2564 ให้ส่ง coagulogram เมื่อมีประวัติเลือดออกผิดปกติ', 'History and examination are the best screen for a bleeding tendency (ESA 2018, 1B); RCAT 2021 asks for a coagulogram when there is a bleeding history.') },
      { k: 'alcohol', t: 'yn', l: L('ดื่มแอลกอฮอล์', 'Alcohol'), d: [{ k: 'alcoholLevel', t: 'radio', l: L('ระดับการดื่ม', 'Level of use'), o: ASA_ALCOHOL_OPTS, h: L('ดื่มเล็กน้อยไม่เปลี่ยน ASA; ดื่มเข้าสังคม = ASA ≥ 2; ติดสุรา/ดื่มหนัก = ASA ≥ 3', 'Minimal use does not change the class; social drinker = ASA ≥ 2; dependence or abuse = ASA ≥ 3') }, DET('alcoholTxt', L('ชนิด ปริมาณ ความถี่', 'Type, amount, frequency'))] },
      { k: 'smoking', t: 'yn', l: L('สูบบุหรี่', 'Smoking'), h: L('RCAT แนะนำหยุดบุหรี่ 4–8 สัปดาห์ และหยุดสุรา 2–8 สัปดาห์ก่อนผ่าตัด', 'RCAT advises stopping smoking 4–8 weeks and alcohol 2–8 weeks before surgery.'), d: [{ k: 'smokeStatus', t: 'radio', l: L('สถานะ', 'Status'), o: ASA_SMOKE_OPTS.filter(o => o.v !== 'never'), h: L('ยังสูบอยู่ = ASA ≥ 2 (ตัวอย่างของ ASA); เลิกแล้วไม่กำหนด ASA ขั้นต่ำ', 'Current smoker = ASA ≥ 2 (ASA example); an ex-smoker sets no floor') }, DET('smokingTxt', L('มวน/วัน หรือ pack-year', 'Cigarettes/day or pack-years')), STOP('smokingStop')] },
      { k: 'herbal', t: 'yn', l: L('สมุนไพร / อาหารเสริม', 'Herbal / supplements'), d: [DET('herbalTxt'), STOP('herbalStop')] },
      { k: 'substance', t: 'checks', l: L('สารเสพติด', 'Substance use'), o: ['Kratom', 'Cannabis'], other: true, d: [{ ...STOP('substanceStop'), w: r => (r.substance || []).length > 0 }] }
    ] },
  { id: 'med', title: L('ยาที่ใช้ปัจจุบัน', 'Current medications'), src: L('จาก HIS / Med reconciliation', 'from HIS / med reconciliation'),
    intro: L('ข้อแนะนำ RCAT 2021: ทาน beta-blocker และ calcium channel blocker ต่อถึงเช้าวันผ่าตัด; งด sulfonylurea, metformin, ACEI/ARB ที่ใช้รักษาความดันโลหิตสูง และยาขับปัสสาวะเช้าวันผ่าตัด; ยาต้านเกล็ดเลือด ยาต้านการแข็งตัวของเลือด และยาควบคุมจังหวะหัวใจ พิจารณาร่วมกับศัลยแพทย์และอายุรแพทย์ ยาอื่นให้ปรึกษาแพทย์ผู้รักษา — คำแนะนำรายตัวยาด้านล่างระบุแหล่งอ้างอิงของแต่ละข้อ',
      'RCAT 2021: continue beta-blockers and calcium channel blockers through the morning of surgery; hold sulfonylureas, metformin, ACEI/ARB taken for hypertension and diuretics that morning; decide antiplatelets, anticoagulants and antiarrhythmics with the surgeon and physician; other drugs — ask the treating physician. The advice shown for each drug below names its own source.'),
    f: [MED_TABLE('meds', (r, c) => (c.p.meds || []).map(m => ({ ...m }))), { t: 'calc', k: 'medSum', l: L('สรุปคำแนะนำเรื่องยาสำหรับผู้ป่วย', 'Medication summary for the patient'), f: (r, c) => medSummaryHTML(r.meds, c) },
      { t: 'sub', l: L('GLP-1 receptor agonist: ข้อมูลเพิ่มเติม', 'GLP-1 receptor agonist: extra details'), w: (r, c) => SC_onGLP(r, c), h: L('บันทึกเพื่อประเมินความเสี่ยงสำลัก ร่วมกับชื่อยา ขนาด และเวลาที่ได้ครั้งสุดท้ายในตาราง คำแนะนำเรื่องการหยุดยาและการงดอาหารดูที่คอลัมน์ "หลักฐาน" ของยา (ราชวิทยาลัยวิสัญญีแพทย์ฯ ยังไม่มีแนวทางเรื่องนี้)', 'Recorded to judge aspiration risk, together with the drug, dose and last-dose time in the table. Advice on holding the drug and fasting is in the drug\'s "Evidence" column (RCAT has no position on this yet).') },
      { t: 'row', w: (r, c) => SC_onGLP(r, c), f: [{ k: 'glpInd', t: 'radio', l: L('ข้อบ่งชี้', 'Indication'), o: [SC_o('dm', 'เบาหวาน', 'Diabetes'), SC_o('obesity', 'ลดน้ำหนัก', 'Weight management')] }, { k: 'glpDur', t: 'text', l: L('ใช้มานาน', 'Duration of use'), ph: L('เช่น 3 เดือน', 'e.g. 3 months') }, { k: 'glpEsc', t: 'radio', l: L('เพิ่งปรับเพิ่มขนาดยา', 'Recent dose escalation'), o: YN(L('ไม่ใช่', 'No'), L('ใช่', 'Yes')) }] },
      { t: 'row', w: (r, c) => SC_onGLP(r, c), f: [{ k: 'glpGI', t: 'yn', l: L('มีอาการทางเดินอาหาร', 'GI symptoms'), d: [DET('glpGITxt')] }, { k: 'glpGastro', t: 'radio', l: 'Gastroparesis', o: YN(L('ไม่มี', 'No'), L('มี', 'Yes')) }] }] },
  { id: 'ros', title: 'Review of systems', intro: L('เลือก "ปกติ" ถ้าระบบนั้นไม่มีปัญหา เลือกได้หลายข้อ และเลือก "อื่น ๆ" เพื่อพิมพ์เพิ่ม', 'Pick "Normal" when the system has no problem. Several items can be selected; "Other" opens a text box.'),
    f: Object.entries(LISTS.ros).map(([k, s]) => ({ k: 'ros_' + k, t: 'checks', l: s.t, o: s.o, normal: true, other: true, w: s.female ? (r, c) => c.p.sex === 'F' : null,
      d: k === 'ob' ? [
        { t: 'row', w: r => (r.ros_ob || []).includes('LMP'), f: [{ k: 'lmpD', t: 'num', l: L('LMP วันที่', 'LMP day') }, { k: 'lmpM', t: 'select', l: L('เดือน', 'Month'), o: months }, { k: 'lmpY', t: 'num', l: L('ปี พ.ศ.', 'Year (BE)'), req: true }] },
        { k: 'meno', t: 'checks', l: '', o: [{ v: 'menopause', th: 'หมดประจำเดือนแล้ว (menopause)', en: 'Menopause' }], w: r => (r.ros_ob || []).includes('LMP') },
        { t: 'row', w: r => (r.ros_ob || []).includes('Pregnancy'), f: [{ k: 'pregW', t: 'num', l: L('อายุครรภ์', 'Gestational age'), unit: L('สัปดาห์', 'weeks'), req: true }, { k: 'pregD', t: 'num', l: L('และ', 'and'), unit: L('วัน', 'days') }] }
      ] : null })) },
  SEC_CIED,
  { id: 'vs', title: L('สัญญาณชีพและสัดส่วนร่างกาย', 'Vital signs & body measures'), src: L('ค่าล่าสุดจากหอผู้ป่วย / OPD', 'latest from ward / OPD'), f: [
      { t: 'info', l: L('แหล่งข้อมูล', 'Source'), f: (r, c) => `${c.p.vitals && c.p.vitals.src === 'opd' ? T('ผู้ป่วยนอก (OPD clinic)', 'Outpatient (OPD clinic)') : T('ผู้ป่วยใน (หอผู้ป่วย)', 'Inpatient (ward)')} ${c.p.vitals && c.p.vitals.at ? `<span class="muted">${T('บันทึกเมื่อ', 'recorded')} ${fmtDT(c.p.vitals.at)}</span>` : ''} <button type="button" class="btn sm ghost" data-act="pullVitals">${T('ดึงค่าล่าสุด', 'Pull latest')}</button>` },
      { t: 'row', f: [{ k: 'bt', t: 'num', l: 'BT', unit: '°C' }, { k: 'sbp', t: 'num', l: 'SBP', unit: 'mmHg' }, { k: 'dbp', t: 'num', l: 'DBP', unit: 'mmHg' }, { t: 'calc', k: 'mapc', l: 'MAP', f: r => mapOf(r) ? `<b class="big">${mapOf(r)}</b> mmHg` : '—' }] },
      { t: 'calc', k: 'maprange', l: L('ช่วง MAP ±20% (แนวปฏิบัติของหน่วยงาน)', 'MAP ±20% range (local convention)'), f: r => { const m = mapOf(r); return m ? `<b>${Math.round(m * 0.8)}–${Math.round(m * 1.2)}</b> mmHg <span class="muted">${T('ใช้เป็นเป้าหมายระหว่างผ่าตัด แสดงเป็นแถบบนกราฟ intra-op', 'used as the intra-op target band on the vital-sign chart')}</span>` : '—'; } },
      { t: 'row', f: [{ k: 'hr', t: 'num', l: 'HR', unit: '/min' }, { k: 'rr', t: 'num', l: 'RR', unit: '/min' }, { k: 'spo2', t: 'num', l: 'SpO₂', unit: '%' }] },
      { t: 'row', f: [{ k: 'bw', t: 'num', l: L('น้ำหนัก', 'Weight'), unit: 'kg' }, { k: 'ht', t: 'num', l: L('ส่วนสูง', 'Height'), unit: 'cm' }, { t: 'calc', k: 'bmi', l: 'BMI', f: r => bmiText(r) }] },
      { t: 'calc', k: 'wref', l: L('ค่าอ้างอิงสำหรับคำนวณยา', 'Dosing references'), f: (r, c) => weightRefs(r, c) },
      /* v7: blood pressure, capillary glucose and hemoglobin over the days before surgery (riskfigs7.js) */
      { t: 'calc', k: 'pre7', f: (r, c) => pre7TrendsHTML(r, c) }
    ] },
  { id: 'aw', title: L('การประเมินทางเดินหายใจ', 'Airway assessment'), f: [
      { k: 'artAirway', t: 'yn', l: 'Artificial airway', d: [DET('artAirwayTxt', L('เช่น Tracheostomy tube 7.5', 'e.g. Tracheostomy tube 7.5'))] },
      { k: 'dental', t: 'checks', l: L('ฟัน', 'Dental'), o: [{ v: 'Denture', th: 'ฟันปลอม', en: 'Denture' }, { v: 'Possible dental damage', th: 'เสี่ยงฟันหัก/โยก', en: 'Possible dental damage' }], normal: true },
      { k: 'dentalTxt', t: 'text', l: L('รายละเอียดฟัน', 'Dental details'), w: r => (r.dental || []).some(x => x !== 'Normal') },
      { k: 'teeth', t: 'html', l: L('แผนภูมิฟัน', 'Dental chart'), f: (fi, v) => dentalChart(fi, v), ro: (fi, v) => dentalChart(fi, v, true), h: L('แตะฟันเพื่อเปลี่ยนสถานะ: โยก → ไม่มี → ครอบ/ปลอม → ปกติ', 'Tap a tooth to cycle: loose → missing → crown/denture → normal.') },
      { k: 'mallampati', t: 'pics', l: 'Mallampati (modified)', o: ['1', '2', '3', '4'].map(v => ({ v, svg: mpSVG(v), d: MP_DESC[v] })), h: L('ผู้ป่วยนั่ง อ้าปากเต็มที่ แลบลิ้น ไม่ออกเสียง', 'Patient seated, mouth fully open, tongue protruded, no phonation.') },
      /* v7: the four bedside tests are chosen from pictures (same stored values as before: ge3 / lt3, 1–3, ge6 / lt6, normal / limited) */
      { k: 'iig', t: 'pics', big: true, l: 'Interincisor gap', o: AW7_IIG, h: L('ระยะระหว่างฟันหน้าบนและฟันหน้าล่างขณะอ้าปากเต็มที่', 'The distance between the upper and the lower incisors with the mouth fully open.') },
      { k: 'ulbt', t: 'pics', big: true, l: 'Upper lip bite test', o: AW7_ULBT, h: L('ให้ผู้ป่วยใช้ฟันหน้าล่างกัดริมฝีปากบน แล้วดูว่ากัดได้สูงถึงระดับใด', 'The patient bites the upper lip with the lower incisors; note how high they reach.') },
      { k: 'tmd', t: 'pics', big: true, l: 'Thyromental distance', o: AW7_TMD, h: L('วัดจากปลายคางถึง thyroid notch ขณะแหงนคอเต็มที่', 'Measured from the tip of the chin to the thyroid notch with the neck fully extended.') },
      { k: 'neck', t: 'pics', big: true, l: 'Neck motion', o: AW7_NECK },
      { t: 'calc', k: 'awpred', l: L('ตัวบ่งชี้ที่พบ', 'Predictors found'), f: (r, c) => SC_awPred(r, c) },
      { t: 'sub', l: L('วางแผนทางเดินหายใจ', 'Airway strategy'), h: L('DAS 2025 ให้ประเมินความยากของทั้ง 4 วิธี — facemask, SGA, tracheal intubation และ front-of-neck access — รวมถึงความเสี่ยงสำลักและภาวะทางสรีรวิทยา แล้วเขียน Plan A–D เมื่อคาดว่ายาก', 'DAS 2025 asks for an assessment of all four techniques — facemask, SGA, tracheal intubation and front-of-neck access — plus aspiration risk and physiological difficulty, and Plans A–D when difficulty is expected.') },
      { k: 'awDiff', t: 'checks', l: L('คาดว่ายากในวิธี', 'Predicted difficulty with'), o: [SC_o('None', 'ไม่คาดว่ายาก', 'None predicted'), SC_o('Facemask ventilation', 'Facemask ventilation'), SC_o('SGA', 'SGA (supraglottic airway)', 'SGA (supraglottic airway)'), SC_o('Tracheal intubation', 'Tracheal intubation'), SC_o('Front-of-neck access', 'Front-of-neck access')] },
      { t: 'row', f: [{ k: 'awCrico', t: 'radio', l: L('คลำ cricothyroid membrane ได้', 'Cricothyroid membrane palpable'), o: YN(L('คลำไม่ได้', 'No'), L('คลำได้', 'Yes')) },
        { k: 'awAsp', t: 'radio', l: L('เสี่ยงสำลัก (aspiration)', 'Aspiration risk'), o: YN(L('ไม่เสี่ยง', 'No'), L('เสี่ยง', 'Yes')), get: (r, c) => r.awAsp || (SC_has(r.ros_gi, /Full stomach|Risk of aspiration/) || (c && c.p && (NPO_found(r, c).length || NPO_glp(r, c).length)) ? 'yes' : '') }] },
      { k: 'awPhys', t: 'yn', l: L('Physiologically difficult airway (ภาวะทางสรีรวิทยาที่ทำให้การใส่ท่อเสี่ยง)', 'Physiological difficulty'), d: [DET('awPhysTxt')] },
      { k: 'expDA', t: 'yn', l: 'Expected difficult airway', o: YN(L('ไม่คาดว่ายาก', 'No'), L('คาดว่ายาก', 'Yes')), req: true, d: [
        { t: 'row', f: [{ k: 'awPlanA', t: 'text', l: 'Plan A', ph: L('เช่น Video laryngoscope + bougie', 'e.g. Video laryngoscope + bougie') }, { k: 'awPlanB', t: 'text', l: 'Plan B', ph: L('เช่น LMA (2nd generation)', 'e.g. LMA (2nd generation)') }] },
        { t: 'row', f: [{ k: 'awPlanC', t: 'text', l: 'Plan C' }, { k: 'awPlanD', t: 'text', l: 'Plan D' }] },
        { k: 'expDAInf', t: 'checks', l: L('การแจ้งผู้ป่วย (ESAIC 2025 R6.6)', 'Patient information (ESAIC 2025 R6.6)'), o: [SC_o('Patient informed', 'แจ้งผู้ป่วยแล้ว'), SC_o('Specific consent obtained', 'ได้รับความยินยอมเฉพาะเรื่องแล้ว'), SC_o('Alert form / card issued', 'ออกแบบ/บัตรแจ้งเตือนแล้ว')] }] }
    ] },
  { id: 'exam', title: L('ตรวจร่างกาย', 'Physical examination'), f: [
      abn('ga', L('ลักษณะทั่วไป', 'General appearance')),
      { k: 'neuro', t: 'yn', l: 'Neuro', o: NA, dv: 'abnormal', d: [
        { t: 'row', f: [{ k: 'gcsE', t: 'select', l: 'GCS E', o: nums(1, 4) }, { k: 'gcsV', t: 'select', l: 'V', o: [...nums(1, 5), 'NT'] }, { k: 'gcsM', t: 'select', l: 'M', o: nums(1, 6) }, { t: 'calc', k: 'gcs', l: L('รวม', 'Total'), f: r => gcsText(r) }] },
        { t: 'row', f: [{ k: 'mpLU', t: 'select', l: 'Motor LU', o: nums(0, 5) }, { k: 'mpRU', t: 'select', l: 'RU', o: nums(0, 5) }, { k: 'mpLL', t: 'select', l: 'LL', o: nums(0, 5) }, { k: 'mpRL', t: 'select', l: 'RL', o: nums(0, 5) }] },
        abn('sensory', 'Sensory'), { k: 'neuroTxt', t: 'text', l: L('รายละเอียดอื่น', 'Other findings') }] },
      abn('heart', 'Heart'), abn('lungs', 'Lungs'), abn('abd', 'Abdomen'), abn('ext', 'Extremities'), abn('othEx', L('อื่น ๆ', 'Other'))
    ] },
  SEC_INV,
  SEC_CV,
  { id: 'risk', reactive: true, title: L('ความเสี่ยงอื่น', 'Other risk tools'), f: [SCORES.stopbang, SCORES.apfel, SCORES.povoc,
      { k: 'cfs', t: 'select', l: 'Clinical Frailty Scale', o: nums(1, 9), w: (r, c) => SC_frail(r, c), h: L('ประเมินเมื่ออายุ ≥ 65 ปี หรือดูเปราะบาง ก่อนการผ่าตัดที่ความเสี่ยงสูงขึ้น (AHA/ACC 2026, COR 2a; ESAIC 2025 R9.1–9.3) — 1 แข็งแรงมาก ถึง 9 ระยะสุดท้าย; ≥ 5 ถือว่าเปราะบาง', 'Assess at age ≥ 65 or when frailty is suspected, before elevated-risk surgery (AHA/ACC 2026, COR 2a; ESAIC 2025 R9.1–9.3) — 1 very fit to 9 terminally ill; ≥ 5 indicates frailty.') },
      { k: 'hypoRisk', t: 'checks', l: L('ปัจจัยเสี่ยงภาวะอุณหภูมิกายต่ำ', 'Hypothermia risk factors'), o: FORM_HYPO, w: (r, c) => !SC_child(c), get: r => SC_hypoList(r), h: L('ระบบเลือกให้จาก ASA, อุณหภูมิ (BT), แผนการระงับความรู้สึก และขนาดการผ่าตัด จนกว่าจะแก้ไขเอง — ข้อ "ความเสี่ยงระบบหัวใจและหลอดเลือด" ต้องเลือกเอง', 'Pre-selected from ASA class, temperature (BT), anesthetic plan and surgical grade until you edit it — tick "Cardiovascular risk" yourself.') },
      { t: 'calc', k: 'hypoChk', l: L('ความเสี่ยงอุณหภูมิกายต่ำ', 'Hypothermia risk'), f: r => SC_hypoChk(r), w: (r, c) => !SC_child(c) }] },
  SEC_PREP,
  { id: 'plan', reactive: true, title: L('แผนการระงับความรู้สึก', 'Anesthetic plan'), f: [
      { t: 'calc', k: 'prospect', l: L('PROSPECT: แนวทางระงับปวดเฉพาะการผ่าตัด', 'PROSPECT procedure-specific analgesia'), f: (r, c) => prospectHTML(r), w: r => !!(procOf(r) && procOf(r).prospect) },
      { t: 'calc', k: 'eras', l: L('ERAS pathway', 'ERAS pathway'), f: (r, c) => erasHTML(r, c), w: r => !!(procOf(r) && procOf(r).eras) },
      { t: 'calc', k: 'mhPlan', l: L('แจ้งเตือน MH', 'MH alert'), f: r => SC_mhAlert(r), w: r => SC_mhPos(r) },
      { k: 'plan', t: 'radio', l: L('วิธีหลัก', 'Primary technique'), o: LISTS.anesMain, req: true, h: L('ต้องเลือก 1 วิธี', 'Choose exactly one.') },
      TECH_F('tech'),
      { k: 'pain', t: 'checks', l: L('การระงับปวดหลังผ่าตัด', 'Post-operative pain control'), o: LISTS.postopPain },
      { k: 'planNote', t: 'area', rows: 2, l: L('บันทึกแผนเพิ่มเติม', 'Plan notes') },
      { k: 'riskDiscussed', t: 'yn', l: L('อธิบายความเสี่ยงและทางเลือกแก่ผู้ป่วย/ญาติ', 'Risks & options explained to patient/family'), o: YN(L('ยังไม่ได้อธิบาย', 'Not yet'), L('อธิบายแล้ว', 'Done')) }
    ] }
] };

/* ---------------- Intra-operative ---------------- */
SCHEMA.intra = { id: 'intra', sections: [
  { id: 'time', title: L('เวลา', 'Times'), intro: L('กดปุ่ม "เวลานี้" เพื่อลงเวลาปัจจุบัน ระบบสรุปเวลาเป็น ชั่วโมง:นาที ให้อัตโนมัติ', 'Press "Now" to stamp the current time. Durations are calculated as hours:minutes.'), f: [
      { t: 'row', f: [{ k: 'anesStart', t: 'time', l: L('เริ่มระงับความรู้สึก', 'Anesthesia start'), req: true }, { k: 'anesEnd', t: 'time', l: L('สิ้นสุดระงับความรู้สึก', 'Anesthesia end'), req: true }, { t: 'calc', k: 'anesDur', l: L('รวม', 'Total'), f: r => `<b>${hmDur(minsBetween(r.anesStart, r.anesEnd))}</b>` }] },
      { t: 'row', f: [{ k: 'opStart', t: 'time', l: L('เริ่มผ่าตัด', 'Surgery start') }, { k: 'opEnd', t: 'time', l: L('สิ้นสุดผ่าตัด', 'Surgery end') }, { t: 'calc', k: 'opDur', l: L('รวม', 'Total'), f: r => `<b>${hmDur(minsBetween(r.opStart, r.opEnd))}</b>` }] }
    ] },
  { id: 'dx', title: L('การวินิจฉัยและการผ่าตัด', 'Diagnosis & operation'), f: [
      { k: 'postDx', t: 'area', rows: 2, l: L('การวินิจฉัยหลังผ่าตัด', 'Post-operative diagnosis'), req: true },
      { k: 'opDone', t: 'area', rows: 2, l: L('การผ่าตัดที่ทำ', 'Operation performed'), req: true },
      { t: 'row', f: [
        ASA_F('asaI', (r, c) => c.c.preop.asa, (r, c, v) => { c.c.preop.asa = v; }),
        { k: 'asaEI', t: 'checks', l: L('ฉุกเฉิน', 'Emergency'), o: [{ v: 'E', th: 'E', en: 'E' }], get: (r, c) => c.c.preop.asaE, set: (r, c, v) => { c.c.preop.asaE = v; } }] },
      { t: 'note', l: L('ASA ใช้ค่าเดียวกับ Pre-op แก้ไขที่นี่จะอัปเดตทั้งสองส่วน', 'ASA is shared with pre-op; editing it here updates both.') }
    ] },
  { id: 'pos', title: L('ท่าและตำแหน่งผ่าตัด', 'Position & site'), f: [
      { k: 'position', t: 'checks', l: L('ท่า', 'Position'), o: LISTS.positions, req: true },
      { k: 'site', t: 'checks', l: L('ตำแหน่งผ่าตัด', 'Site'), o: LISTS.sites, req: true }
    ] },
  { id: 'tech', title: L('เทคนิคการระงับความรู้สึก', 'Anesthetic technique'), f: [
      { k: 'mainTech', t: 'radio', l: L('วิธีหลัก', 'Primary technique'), o: LISTS.anesMainIntra, req: true },
      TECH_F('tech'),
      { k: 'techNote', t: 'text', l: L('รายละเอียดเพิ่มเติม', 'Further details'), ph: L('เช่น Spinal L3-4, 25G Quincke, 1 ครั้ง', 'e.g. Spinal L3-4, 25G Quincke, 1 attempt') },
      /* v7: height of a neuraxial block and side of a nerve block, each with its picture (regfigs7.js) */
      { k: 'blockLevel', t: 'select', l: L('ระดับการชาสูงสุดก่อนเริ่มผ่าตัด', 'Highest sensory level before the operation starts'), o: DERM7.order, w: r => rg7Nx(r.tech), h: L('ทดสอบการชาตามวิธีของหน่วยงาน แล้วเลือกระดับบนสุดที่ชา', 'Test the block by your unit\'s method, then choose the highest level that is blocked.') },
      { t: 'calc', k: 'blockLevelFig', f: r => derm7HTML({ level: r.blockLevel, ops: true }), w: r => rg7Nx(r.tech) },
      { k: 'blockSide', t: 'radio', l: L('ข้างที่ทำ nerve block', 'Side of the nerve block'), o: BLK7_SIDES, w: r => rg7Pnb(r.tech) },
      { t: 'calc', k: 'blockAreaFig', f: r => blk7HTML(r.tech, { side: r.blockSide }), w: r => rg7Pnb(r.tech) }
    ] },
  { id: 'air', title: L('การจัดการทางเดินหายใจ', 'Airway management'), f: [
      { t: 'row', f: [{ k: 'awDevice', t: 'select', l: L('อุปกรณ์', 'Device'), o: LISTS.airwayDevices }, { k: 'awSize', t: 'text', l: L('ขนาด', 'Size') }, { k: 'awDepth', t: 'num', l: L('ความลึกที่มุมปาก', 'Depth at lips'), unit: 'cm' }] },
      { t: 'row', f: [{ k: 'laryngo', t: 'select', l: 'Laryngoscopy', o: LISTS.laryngoscopy }, { k: 'attempts', t: 'num', l: L('จำนวนครั้ง', 'Attempts') }] },
      { k: 'tubeConfirm', t: 'checks', l: L('ยืนยันตำแหน่งท่อด้วย', 'Tube position confirmed by'), w: r => SC_isTube(r), o: [SC_o('Sustained waveform EtCO₂', 'Waveform EtCO₂ ต่อเนื่อง (≥ 7 ลมหายใจ, peak สูงกว่า baseline > 7.5 mmHg)', 'Sustained waveform EtCO₂ (≥ 7 breaths, peak > 7.5 mmHg above baseline)'), SC_o('Tube seen passing through the cords', 'เห็นท่อผ่านสายเสียง')],
        h: L('การใส่ท่อเข้าหลอดอาหารโดยไม่รู้ตัวเป็นเหตุให้เสียชีวิตและป้องกันได้ — ยืนยันด้วย waveform capnography ต่อเนื่องทุกครั้ง (PUMA 2022; DAS 2025)', 'Unrecognised oesophageal intubation is fatal and preventable — confirm with sustained waveform capnography every time (PUMA 2022; DAS 2025).') },
      { t: 'calc', k: 'awChk', l: L('ตรวจสอบการบันทึกทางเดินหายใจ', 'Airway checks'), f: r => SC_awChk(r) },
      { k: 'cl', t: 'pics', l: L('Cormack–Lehane (Cook modification)', 'Cormack–Lehane (Cook modification)'), o: ['1', '2a', '2b', '3a', '3b', '4'].map(v => ({ v, svg: clSVG(v), d: CL_DESC[v] })), h: L('มุมมองขณะส่องกล่องเสียง: ภาพจำลองเพื่อช่วยเลือก', 'View at laryngoscopy — schematic drawings to help choose.') },
      { k: 'da', t: 'yn', l: L('ใส่ท่อช่วยหายใจยาก (Difficult airway)', 'Difficult airway'), req: true, o: YN(), h: L('เมื่อบันทึก "มี" ระบบจะแจ้งเตือนทีมและติดธงในเวชระเบียนผู้ป่วย เพื่อแสดง pop-up ทุกครั้งที่เปิดเวชระเบียนครั้งต่อไป', 'Recording "Yes" alerts the team and flags the patient record so a pop-up appears whenever the chart is opened in future.'),
        onSet: (v, fi) => { if (v === 'yes') { fi.ctx.p.flags = { ...(fi.ctx.p.flags || {}), da: true }; S.daShown[fi.ctx.p.id] = 1; setTimeout(() => daRecordedPopup(fi.ctx), 50); } },
        d: [{ k: 'daVent', t: 'radio', l: 'Ventilation', o: LISTS.ease }, { k: 'daVentDev', t: 'text', l: 'Ventilation devices', ph: 'e.g. Oral airway, two-hand mask' }, { k: 'daIntub', t: 'radio', l: 'Intubation', o: LISTS.ease }, { k: 'daIntubDev', t: 'text', l: 'Intubation devices', ph: 'e.g. Video laryngoscope + bougie' }, { k: 'daBy', t: 'text', l: L('ผู้ทำ (staff หรือ resident)', 'Performer (staff or resident)'), list: 'staff' },
          { k: 'daTries', t: 'table', l: L('จำนวนครั้งที่พยายาม แยกตามอุปกรณ์', 'Attempts per device'), addL: L('เพิ่มอุปกรณ์', 'Add device'), cols: [{ k: 'dev', t: 'select', l: L('อุปกรณ์ / เทคนิค', 'Device / technique'), o: FORM_DA_DEVICES, w: '46%' }, { k: 'n', t: 'num', l: L('จำนวนครั้ง', 'Attempts'), w: '110px' }, { k: 'res', t: 'select', l: L('ผล', 'Result'), o: [SC_o('ok', 'สำเร็จ', 'Succeeded'), SC_o('fail', 'ไม่สำเร็จ', 'Failed')] }] },
          { k: 'daWorked', t: 'text', l: L('เทคนิคที่ทำสำเร็จ', 'Technique that succeeded'), ph: L('เช่น Video laryngoscope + bougie, ETT 7.0', 'e.g. Video laryngoscope + bougie, ETT 7.0') },
          { t: 'row', f: [{ k: 'efona', t: 'radio', l: L('ทำ eFONA (front-of-neck airway ฉุกเฉิน)', 'eFONA performed'), o: YN(L('ไม่ได้ทำ', 'No'), L('ทำ', 'Yes')) }, { k: 'extubPlan', t: 'radio', l: L('แผนการถอดท่อ', 'Extubation plan'), o: [SC_o('awake', 'ถอดท่อขณะตื่น', 'Awake'), SC_o('aec', 'ใช้ exchange catheter', 'Exchange catheter'), SC_o('sga', 'เปลี่ยนเป็น SGA', 'SGA exchange'), SC_o('delayed', 'เลื่อนการถอดท่อ', 'Delayed')] }] },
          { k: 'daFollow', t: 'checks', l: L('การติดตามหลังพบ difficult airway', 'Difficult-airway follow-through'), o: FORM_DA_FOLLOW, h: L('DAS 2025: บันทึกสิ่งที่ทำได้ผลจริง แจ้งผู้ป่วยด้วยวาจาและเป็นลายลักษณ์อักษร และลงรหัสแจ้งเตือนใน HIS; ESAIC 2025 R6.6: ออกแบบหรือบัตรแจ้งเตือนให้ผู้ป่วย', 'DAS 2025: document what actually worked, tell the patient verbally and in writing, and code an alert in the HIS; ESAIC 2025 R6.6: issue an alert form or card.') }] }
    ] },
  { id: 'prov', title: L('ทีมผู้ให้บริการวิสัญญี', 'Anesthesia providers'), f: [
      { k: 'providers', t: 'table', req: true, addL: L('เพิ่มผู้ให้บริการ', 'Add provider'), newRow: () => ({ start: nowHM() }), cols: [{ k: 'name', l: L('ชื่อ–นามสกุล', 'Name'), list: 'staff', w: '34%' }, { k: 'role', t: 'select', l: L('บทบาท', 'Role'), o: LISTS.providerRoles }, { k: 'start', t: 'time', l: L('เริ่ม', 'Start'), w: '120px' }, { k: 'end', t: 'time', l: L('สิ้นสุด', 'End'), w: '120px' }] }
    ] },
  { id: 'agents', title: L('สรุปยาระงับความรู้สึก', 'Summary of anesthetic agents'), f: [
      { t: 'html', f: () => `<button type="button" class="btn sm ghost" data-act="sumDrugs">${T('สรุปจากบันทึกยาด้านบน', 'Summarize from the drug log above')}</button>` },
      { k: 'agents', t: 'table', addL: L('เพิ่มยา', 'Add drug'), cols: [{ k: 'drug', l: L('ชื่อยา', 'Drug'), list: 'drugs', w: '45%' }, { k: 'amt', l: L('ปริมาณรวม', 'Total amount') }] },
      { t: 'sub', l: L('การป้องกัน PONV', 'PONV prophylaxis'), h: L('ระบบเลือกยาแก้อาเจียนที่พบในบันทึกยาให้ก่อน แก้ไขได้ จำนวนที่แนะนำมาจาก Apfel score (ผู้ใหญ่) หรือ POVOC score (เด็ก) ในแบบประเมินก่อนผ่าตัด', 'Antiemetics found in the drug log are pre-selected and can be edited. The recommended number comes from the pre-op Apfel (adults) or POVOC (children) score.') },
      { k: 'ponvRx', t: 'checks', l: L('ยาป้องกัน PONV ที่ให้', 'PONV prophylaxis given'), o: FORM_ANTIEMETICS, other: true, get: (r, c) => (Array.isArray(r.ponvRx) ? r.ponvRx : SC_ponvAuto(r, c)) },
      { k: 'ponvRisk', t: 'checks', l: L('การลดปัจจัยเสี่ยงพื้นฐาน', 'Baseline risk reduction used'), o: [SC_o('Regional anesthesia', 'ใช้ regional anesthesia', 'Regional anesthesia'), SC_o('TIVA', 'TIVA'), SC_o('No N₂O', 'ไม่ใช้ N₂O', 'No N₂O'), SC_o('Opioid-sparing analgesia', 'ลดการใช้ opioid', 'Opioid-sparing analgesia')] },
      { t: 'calc', k: 'ponvCmp', l: L('ที่แนะนำเทียบกับที่ให้', 'Recommended vs given'), f: (r, c) => SC_ponvCmp(r, c) }
    ] },
  { id: 'io', title: L('สารน้ำเข้า–ออก', 'Fluid input & output'), f: [
      { t: 'sub', l: 'Input' },
      { t: 'row', f: [{ k: 'cryst', t: 'num', l: 'Crystalloid', unit: 'mL' }, { k: 'colloid', t: 'num', l: 'Colloid', unit: 'mL' }, { k: 'blood', t: 'num', l: 'Blood components', unit: 'mL' }] },
      { k: 'bloodDetail', t: 'text', l: L('ชนิดส่วนประกอบเลือด', 'Blood component detail'), ph: 'e.g. PRC 2 U, FFP 4 U', w: r => num(r.blood) > 0 },
      { t: 'sub', l: 'Output' },
      { t: 'row', f: [{ k: 'ebl', t: 'num', l: 'Estimated blood loss', unit: 'mL' }, { k: 'urine', t: 'num', l: 'Urine output', unit: 'mL' }] },
      { t: 'row', f: [{ k: 'amnio', t: 'num', l: 'Amniotic fluid', unit: 'mL' }, { k: 'ascites', t: 'num', l: 'Ascites', unit: 'mL' }] },
      { t: 'calc', k: 'bal', l: L('สมดุลสารน้ำ', 'Net balance'), f: r => { const i = (num(r.cryst) || 0) + (num(r.colloid) || 0) + (num(r.blood) || 0), o = (num(r.ebl) || 0) + (num(r.urine) || 0) + (num(r.amnio) || 0) + (num(r.ascites) || 0); return `In ${i.toLocaleString()} − Out ${o.toLocaleString()} = <b>${(i - o >= 0 ? '+' : '') + (i - o).toLocaleString()} mL</b>`; } },
      { t: 'calc', k: 'mabl', l: 'MABL', f: (r, c) => mablText(c) }
    ] },
  { id: 'mon', reactive: true, title: L('การเฝ้าระวังและรายการตรวจสอบความปลอดภัย', 'Monitoring & safety checklist'), f: [
      { k: 'monitors', t: 'checks', l: L('การเฝ้าระวัง', 'Monitors'), o: FORM_MONITORS,
        h: L('มาตรฐานขั้นต่ำ (ASA Standards for Basic Anesthetic Monitoring แก้ไข 15 ต.ค. 2025; Association of Anaesthetists 2021): SpO₂ และ ECG ต่อเนื่อง, NIBP/HR อย่างน้อยทุก 5 นาที ทุกราย; วัด FiO₂ และ EtCO₂ แบบ waveform เมื่อ GA ใส่ท่อ/SGA จนถอดอุปกรณ์; เฝ้าระวัง CO₂ ลมหายใจออกเมื่อ sedation ระดับปานกลาง–ลึก; อุณหภูมิ — ASA ให้วัดเมื่อคาดหรือสงสัยว่าจะเปลี่ยนแปลง ส่วนราชวิทยาลัยวิสัญญีแพทย์ฯ 2567 และ Association of Anaesthetists 2021 ให้วัดก่อนเริ่มและทุก 30 นาที; ใช้ quantitative TOF ทุกครั้งที่ให้ยาหย่อนกล้ามเนื้อ (Association of Anaesthetists 2021 — มาตรฐาน ASA ไม่มีข้อนี้)',
          'Minimum standard (ASA Standards for Basic Anesthetic Monitoring, amended 15 Oct 2025; Association of Anaesthetists 2021): continuous SpO₂ and ECG, NIBP/HR at least every 5 min, for every anesthetic; FiO₂ analyzer and waveform EtCO₂ for GA with ETT/SGA until the airway is removed; exhaled CO₂ during moderate–deep sedation; temperature — ASA: when a change is intended, anticipated or suspected; RCAT 2024 and Association of Anaesthetists 2021: before induction then every 30 min; quantitative TOF whenever a neuromuscular blocker is given (Association of Anaesthetists 2021 — the ASA standards have no neuromuscular item).') },
      { t: 'calc', k: 'monGaps', l: L('ช่องว่างการเฝ้าระวัง', 'Monitoring gaps'), f: (r, c) => SC_monGaps(r, c) },
      { k: 'warming', t: 'checks', l: L('การให้ความอบอุ่นระหว่างผ่าตัด', 'Intra-operative warming'), o: FORM_WARMING, h: L('ราชวิทยาลัยวิสัญญีแพทย์ฯ 2567: บันทึกวิธีให้ความอบอุ่น (passive / active) และใช้ fluid warmer เมื่อให้สารน้ำ > 500 mL', 'RCAT 2024: record the warming method (passive / active) and use a fluid warmer when more than 500 mL is given.') },
      { k: 'tempSite', t: 'text', l: L('ตำแหน่งที่วัดอุณหภูมิ', 'Temperature measurement site') },
      { t: 'sub', l: L('ยาหย่อนกล้ามเนื้อ: การเฝ้าระวังและการแก้ฤทธิ์', 'Neuromuscular block: monitoring & reversal'), w: (r, c) => SC_nmShow(r, c), h: L('แสดงเมื่อมียาหย่อนกล้ามเนื้อในบันทึกยา ASA 2023 และ ESAIC 2023 ให้ยืนยัน TOF ratio ≥ 0.9 (ESAIC และ Association of Anaesthetists: > 0.9) ด้วยเครื่องวัดเชิงปริมาณที่ adductor pollicis ก่อนถอดท่อ ทั้งสองแนวทางเลือก sugammadex สำหรับ rocuronium/vecuronium ยกเว้นเมื่อเหลือ block น้อยมาก (minimal block) และ ESAIC ให้ใช้ neostigmine เมื่อ TOF ratio > 0.2 เท่านั้น — ช่วงค่า TOF ratio ของ minimal block และขนาด sugammadex ยังไม่ได้ยืนยันจากเอกสารต้นฉบับ', 'Shown when a neuromuscular blocker is in the drug log. ASA 2023 and ESAIC 2023 require a TOF ratio ≥ 0.9 (ESAIC and Association of Anaesthetists: > 0.9) on a quantitative monitor at the adductor pollicis before extubation. Both prefer sugammadex for rocuronium/vecuronium except at minimal block, and ESAIC limits neostigmine to a TOF ratio > 0.2 — the TOF-ratio range for "minimal block" and sugammadex doses were not confirmed from the primary texts.') },
      { t: 'row', w: (r, c) => SC_nmShow(r, c), f: [{ k: 'nmMonitor', t: 'radio', l: L('การเฝ้าระวังการหย่อนกล้ามเนื้อ', 'Neuromuscular monitoring'), o: [SC_o('quant', 'Quantitative (TOF ratio)', 'Quantitative (TOF ratio)'), SC_o('qual', 'Qualitative (TOF count)', 'Qualitative (TOF count)'), SC_o('none', 'ไม่ได้ใช้', 'None')], get: r => SC_nmMode(r) },
        { k: 'nmSite', t: 'text', l: L('ตำแหน่งที่วัด', 'Monitoring site'), get: r => (r.nmSite != null ? r.nmSite : ['quant', 'qual'].includes(SC_nmMode(r)) ? 'Adductor pollicis (ulnar nerve)' : '') }] },
      { t: 'row', w: (r, c) => SC_nmShow(r, c), f: [{ k: 'reversal', t: 'radio', l: L('ยาแก้ฤทธิ์', 'Reversal'), o: [SC_o('Sugammadex', 'Sugammadex'), SC_o('Neostigmine', 'Neostigmine'), SC_o('None', 'ไม่ได้ให้', 'None')], get: (r, c) => r.reversal || (SC_revOf(r, c) || {}).drug || '' },
        { k: 'reversalDose', t: 'text', l: L('ขนาดยาแก้ฤทธิ์', 'Reversal dose'), ph: 'e.g. 200 mg', get: (r, c) => (r.reversalDose != null ? r.reversalDose : (SC_revOf(r, c) || {}).dose || '') },
        { k: 'tofrExt', t: 'num', l: L('TOF ratio ก่อนถอดท่อ', 'TOF ratio before extubation'), ph: '0.90–1.00' }] },
      { t: 'calc', k: 'nmChk', l: L('ก่อนถอดท่อ', 'Before extubation'), f: r => SC_nmChk(r), w: (r, c) => SC_nmShow(r, c) },
      { k: 'whoIn', t: 'checks', l: 'WHO Sign in', o: SC_whoOpts('signIn') },
      { k: 'whoTime', t: 'checks', l: 'WHO Time out', o: SC_whoOpts('timeOut') },
      { k: 'whoOut', t: 'checks', l: 'WHO Sign out', o: SC_whoOpts('signOut') }
    ] },
  { id: 'comp', title: L('ภาวะแทรกซ้อน', 'Complications'), f: [
      { k: 'comp', t: 'yn', l: L('ภาวะแทรกซ้อนระหว่างระงับความรู้สึก', 'Intra-operative complications'), req: true, h: SEV_HELP, d: [compTable('comp'), { t: 'calc', k: 'crisis', l: L('การบันทึกและติดตามเหตุการณ์วิกฤต', 'Crisis documentation & follow-up'), f: (r, c) => SC_crisis(r, c) }] }
    ] },
  { id: 'note', title: L('บันทึกเพิ่มเติม', 'Notes'), f: [{ k: 'note', t: 'area', rows: 3, l: L('บันทึกระหว่างผ่าตัด', 'Intra-operative notes') }] }
] };

/* ---------------- Recovery room (PACU) ---------------- */
SCHEMA.pacu = { id: 'pacu', sections: [
  { id: 'arr', title: L('รับผู้ป่วยเข้าห้องพักฟื้น', 'Admission to recovery'), intro: L('ทีมวิสัญญีต้องนำส่งผู้ป่วยและส่งต่อข้อมูลด้วยวาจาแก่พยาบาลห้องพักฟื้น และอยู่จนพยาบาลรับผิดชอบผู้ป่วยแล้ว (ASA Standards for Postanesthesia Care)', 'An anesthesia team member escorts the patient and gives a verbal handover, staying until the recovery nurse accepts care (ASA Standards for Postanesthesia Care).'), f: [
      { t: 'row', f: [{ k: 'arrive', t: 'time', l: L('เวลาถึงห้องพักฟื้น', 'Arrival time'), req: true }, { k: 'handFrom', t: 'text', l: L('ส่งต่อโดย', 'Handed over by'), list: 'staff', req: true }] },
      { k: 'handover', t: 'checks', l: L('หัวข้อการส่งต่อ (ISBAR)', 'Handover items (ISBAR)'), groups: FORM_HANDOVER, o: FORM_HANDOVER.flatMap(g => g.o),
        h: L('จัดกลุ่มตาม ISBAR (ANZCA PS53 ฉบับ pilot 2026 และ PS04(A) 2020) อย่าลืมหัวข้อที่รายการเดิมไม่มี: ทางเดินหายใจ, regional block, การให้ O₂, เวลาให้ยา และผู้ที่ต้องติดต่อเมื่อมีปัญหา', 'Grouped by ISBAR (ANZCA PS53 2026 pilot and PS04(A) 2020). Do not skip what the old list lacked: airway, regional block, oxygen prescription, drug timing and the escalation contact.') },
      { k: 'handAccept', t: 'time', l: L('เวลาที่พยาบาลห้องพักฟื้นรับดูแลผู้ป่วย', 'Time the recovery nurse accepted care') },
      { k: 'awArr', t: 'radio', l: L('ทางเดินหายใจเมื่อมาถึง', 'Airway on arrival'), o: [{ v: 'none', th: 'หายใจเอง ไม่มีอุปกรณ์', en: 'Spontaneous, no device' }, { v: 'oral', th: 'Oral airway', en: 'Oral airway' }, { v: 'lma', th: 'LMA', en: 'LMA' }, { v: 'ett', th: 'ETT', en: 'ETT' }] },
      { k: 'o2', t: 'radio', l: L('ออกซิเจน', 'Oxygen'), o: [{ v: 'ra', th: 'Room air', en: 'Room air' }, { v: 'cannula', th: 'Cannula', en: 'Cannula' }, { v: 'mask', th: 'Mask', en: 'Mask' }, { v: 'bag', th: 'Mask with bag', en: 'Mask with bag' }, { v: 'tpiece', th: 'T-piece', en: 'T-piece' }, { v: 'vent', th: 'Ventilator', en: 'Ventilator' }] },
      { k: 'conscious', t: 'radio', l: L('ระดับความรู้สึกตัว', 'Consciousness'), o: [{ v: 'awake', th: 'ตื่นดี', en: 'Awake' }, { v: 'drowsy', th: 'ง่วง ปลุกตื่น', en: 'Drowsy, rousable' }, { v: 'pain', th: 'ตอบสนองต่อความเจ็บปวด', en: 'Responds to pain' }, { v: 'none', th: 'ไม่ตอบสนอง', en: 'Unresponsive' }] }
    ] },
  { id: 'obs', title: L('บันทึกสัญญาณชีพ', 'Observations'), intro: L('บันทึกทุก 5 นาทีใน 15 นาทีแรก จากนั้นทุก 15 นาที หรือถี่ขึ้นตามอาการ (ความถี่นี้เป็นตัวอย่างนโยบายของหน่วยงาน) วัดอุณหภูมิเมื่อแรกรับและก่อนจำหน่าย และทุก 15 นาทีขณะ < 36 °C (ราชวิทยาลัยวิสัญญีแพทย์ฯ 2567) คะแนนความง่วง (RCAT/TASP 2562): 0 ตื่นดี 1 ง่วงเล็กน้อย ปลุกง่าย 2 ง่วงซึม หลับ แต่ปลุกตื่นง่าย 3 ง่วงมาก ปลุกยาก S หลับปกติ',
    'Record every 5 min for the first 15 min, then every 15 min or more often as needed (this schedule is an example of local policy). Measure temperature on arrival and before discharge, and every 15 min while < 36 °C (RCAT 2024). Sedation (RCAT/TASP 2019): 0 awake, 1 mildly drowsy, 2 sedated but easily rousable, 3 hard to rouse, S normal sleep.'), f: [
      { t: 'html', f: fi => `<div class="pacu-trend">${obsTrend(fi.rec.obs || [], fi.ctx)}</div>` },
      /* v7: Aldrete, pain and nausea over the same observations (orfigs7.js) */
      { t: 'calc', k: 'rec7', f: (r, c) => rec7HTML(r, c) },
      { k: 'obs', t: 'table', addL: L('เพิ่มการบันทึก', 'Add observation'), newRow: () => ({ t: nowHM() }), cols: [{ k: 't', t: 'time', l: L('เวลา', 'Time'), w: '108px' }, { k: 'sbp', t: 'num', l: 'SBP' }, { k: 'dbp', t: 'num', l: 'DBP' }, { k: 'hr', t: 'num', l: 'HR' }, { k: 'rr', t: 'num', l: 'RR' }, { k: 'spo2', t: 'num', l: 'SpO₂' }, { k: 'temp', t: 'num', l: '°C' }, { k: 'pain', t: 'num', l: L('ปวด 0–10', 'Pain 0–10') }, { k: 'nv', t: 'select', l: L('คลื่นไส้', 'Nausea'), o: REC7_NV }, { k: 'sed', t: 'select', l: L('ง่วง', 'Sed.'), o: ['0', '1', '2', '3', 'S'] }, { k: 'ald', t: 'num', l: 'Aldrete' }] }
    ] },
  { id: 'score', title: L('คะแนนประเมินก่อนจำหน่าย', 'Discharge scores'), f: [
      SCORES.aldrete,
      { ...SCORES.padss, w: (r, c) => isODS(c.c) },
      /* v7: chosen from pictures; th / en are kept on each option because other screens read the wording from here */
      { k: 'bromage', t: 'pics', big: true, l: 'Bromage score', w: (r, c) => usedRA(c.c), o: [{ v: '0', th: '0 ขยับขาได้ปกติ', en: '0 Full movement' }, { v: '1', th: '1 งอเข่าได้เล็กน้อย', en: '1 Just flexes knees' }, { v: '2', th: '2 งอเข่าไม่ได้ ขยับเท้าได้', en: '2 Moves feet only' }, { v: '3', th: '3 ขยับขาและเท้าไม่ได้', en: '3 Complete block' }].map(o => ({ ...o, svg: bromageSVG(o.v), d: L(o.th.slice(2), o.en.slice(2)) })) },
      { k: 'sensLevel', t: 'text', l: L('ระดับการชา', 'Sensory level'), ph: 'e.g. T10', w: (r, c) => usedRA(c.c) },
      /* v7: the level typed above, drawn on the body, with the highest level recorded in theatre for comparison */
      { t: 'calc', k: 'sensLevelFig', f: (r, c) => derm7HTML({ level: derm7Parse(r.sensLevel), peak: c.c.intra.blockLevel, hint: (r.sensLevel || '').trim() ? T('อ่านระดับจากข้อความไม่ได้ — พิมพ์เป็นรูปแบบ เช่น T10 หรือ L1 เพื่อแสดงบนภาพ', 'The level could not be read from the text — type it like T10 or L1 to show it in the picture') : '' }), w: (r, c) => rg7Nx(c.c.intra.tech) },
      { k: 'blockTime', t: 'time', now: false, l: L('เวลาให้ยาชาทาง neuraxial ครั้งสุดท้าย', 'Time of the last neuraxial dose'), w: (r, c) => SC_neuraxial(c), get: (r, c) => SC_blockT(r, c), h: L('ระบบดึงจากบันทึกยาระหว่างผ่าตัด (ทาง IT/epidural) แก้ไขได้ block ที่ไม่ถอยภายใน 4 ชม. อาจเป็นอาการแรกของ vertebral canal haematoma', 'Taken from the intra-op drug log (IT / epidural route); edit if needed. A block that has not regressed by 4 h can be the first sign of a vertebral canal haematoma.') },
      { t: 'calc', k: 'blockReg', l: L('การฟื้นของ motor block', 'Motor-block recovery'), f: (r, c) => SC_blockReg(r, c), w: (r, c) => SC_neuraxial(c) },
      { k: 'confNew', t: 'yn', l: L('สับสนเกิดขึ้นใหม่ / พฤติกรรมเปลี่ยน', 'New confusion or change in behaviour'), h: L('เลือก "มี" เพื่อเปิดแบบคัดกรอง 4AT (แสดงอัตโนมัติเมื่ออายุ ≥ 65 ปี)', 'Choose "Yes" to open the 4AT screen (shown automatically at age ≥ 65).') },
      { ...SCORES.at4, w: (r, c) => SC_at4Show(r, c) }
    ] },
  { id: 'sym', title: L('ความปวด คลื่นไส้อาเจียน และอุณหภูมิ', 'Pain, PONV & temperature'), f: [
      { k: 'ponv', t: 'radio', l: 'PONV', o: [{ v: 'none', th: 'ไม่มี', en: 'None' }, { v: 'nausea', th: 'คลื่นไส้', en: 'Nausea' }, { v: 'vomit', th: 'อาเจียน', en: 'Vomiting' }] },
      { k: 'shiver', t: 'radio', l: L('หนาวสั่น', 'Shivering'), o: [{ v: 'none', th: 'ไม่มี', en: 'None' }, { v: 'mild', th: 'เล็กน้อย', en: 'Mild' }, { v: 'mod', th: 'ปานกลาง', en: 'Moderate' }, { v: 'severe', th: 'รุนแรง', en: 'Severe' }] },
      { k: 'warming', t: 'checks', l: L('การให้ความอบอุ่น', 'Warming'), o: ['Forced-air warmer', 'Warm blanket', 'Fluid warmer'] },
      { t: 'calc', k: 'tempChk', l: L('อุณหภูมิ (จากตารางสัญญาณชีพ)', 'Temperature (from the observations)'), f: r => SC_pacuTemp(r) },
      { k: 'meds', t: 'table', l: L('ยาที่ให้ในห้องพักฟื้น', 'Medications given'), addL: L('เพิ่มยา', 'Add drug'), newRow: () => ({ t: nowHM() }), cols: [{ k: 't', t: 'time', l: L('เวลา', 'Time'), w: '108px' }, { k: 'drug', l: L('ยา', 'Drug'), list: 'drugs' }, { k: 'dose', l: L('ขนาด', 'Dose') }, { k: 'route', l: L('ทาง', 'Route'), w: '90px' }] },
      { t: 'row', f: [{ k: 'ivIn', t: 'num', l: L('สารน้ำที่ได้รับ', 'IV fluid in'), unit: 'mL' }, { k: 'urineOut', t: 'num', l: L('ปัสสาวะ', 'Urine'), unit: 'mL' }, { k: 'drainOut', t: 'num', l: L('Drain / เลือดออก', 'Drain / blood'), unit: 'mL' }] }
    ] },
  { id: 'comp', title: L('ภาวะแทรกซ้อนในห้องพักฟื้น', 'Complications in recovery'), f: [
      { k: 'comp', t: 'yn', l: L('ภาวะแทรกซ้อน', 'Complications'), req: true, h: SEV_HELP, d: [compTable('pacucomp'), { t: 'calc', k: 'crisis', l: L('การบันทึกและติดตามเหตุการณ์วิกฤต', 'Crisis documentation & follow-up'), f: (r, c) => SC_crisis(r, c) }] }
    ] },
  { id: 'dc', title: L('จำหน่ายจากห้องพักฟื้น', 'Discharge from recovery'), intro: L('แพทย์เป็นผู้รับผิดชอบการจำหน่าย หากแพทย์ไม่อยู่ พยาบาลยืนยันตามเกณฑ์ที่ภาควิชาอนุมัติ และบันทึกชื่อแพทย์ผู้รับผิดชอบ', 'A physician is responsible for discharge. If none is present, the nurse confirms the department-approved criteria and records the responsible physician.'), f: [
      { t: 'calc', k: 'ready', l: L('ความพร้อมจำหน่าย', 'Discharge readiness'), f: (r, c) => SC_pacuReady(r, c) },
      { t: 'row', f: [{ k: 'dcTime', t: 'time', l: L('เวลาจำหน่าย', 'Discharge time'), req: true }, { t: 'calc', k: 'los', l: L('ระยะเวลาในห้องพักฟื้น', 'Time in recovery'), f: r => `<b>${hmDur(minsBetween(r.arrive, r.dcTime || nowHM()))}</b>${r.dcTime ? '' : ` <span class="muted">${T('(ถึงตอนนี้)', '(so far)')}</span>`}` }] },
      { k: 'dest', t: 'radio', l: L('ส่งต่อไปที่', 'Destination'), req: true, o: [{ v: 'ward', th: 'หอผู้ป่วย', en: 'Ward' }, { v: 'icu', th: 'ICU', en: 'ICU' }, { v: 'hdu', th: 'HDU', en: 'HDU' }, { v: 'home', th: 'กลับบ้าน (ODS)', en: 'Home (ODS)' }, { v: 'other', th: 'อื่น ๆ', en: 'Other' }] },
      { k: 'unplannedICU', t: 'yn', l: 'Unplanned ICU admission', w: r => ['icu', 'hdu'].includes(r.dest), o: YN(L('ไม่ใช่', 'No'), L('ใช่', 'Yes')) },
      { k: 'odsHome', t: 'checks', l: L('ก่อนกลับบ้าน (ODS)', 'Before going home (ODS)'), o: FORM_ODS_HOME, w: (r, c) => SC_home(r, c), h: L('ต้องมีผู้ใหญ่ที่รับผิดชอบพากลับ คำแนะนำเป็นลายลักษณ์อักษรพร้อมเบอร์ติดต่อ และนัดโทรติดตามวันรุ่งขึ้น (Association of Anaesthetists/BADS 2019; แนวทางคลินิก ODS ของราชวิทยาลัยวิสัญญีแพทย์ฯ 2564 กำหนดให้มีผู้ดูแลและเบอร์ติดต่อเช่นกัน) ผู้ป่วยความเสี่ยงต่ำไม่จำเป็นต้องปัสสาวะหรือดื่มน้ำได้ก่อนกลับบ้าน', 'A responsible adult escort, written instructions with a contact number and a next-day call are needed (Association of Anaesthetists/BADS 2019; the RCAT 2021 ODS guideline also requires a caregiver and contact numbers). Low-risk patients do not have to void or drink before discharge.') },
      { k: 'odsSpinal', t: 'checks', l: L('หลัง spinal แบบ ODS: ก่อนให้เดิน', 'After day-case spinal: before walking'), o: FORM_ODS_SPINAL, w: (r, c) => SC_home(r, c) && SC_neuraxial(c), h: L('ต้องครบทั้ง 3 ข้อก่อนให้ผู้ป่วยเดิน (Association of Anaesthetists/BADS 2019)', 'All three must be present before the patient walks (Association of Anaesthetists/BADS 2019).') },
      { t: 'calc', k: 'nxOrder', l: L('Opioid ทาง neuraxial: คำสั่งเฝ้าระวัง', 'Neuraxial opioid: monitoring order'), f: (r, c) => SC_nxOrder(r, c), w: (r, c) => !!SC_nxInfo(c) },
      { k: 'nxOrd', t: 'yn', l: L('เขียนคำสั่งเฝ้าระวังและส่งต่อหอผู้ป่วยแล้ว', 'Monitoring order written and handed to the ward'), o: YN(L('ยังไม่ได้เขียน', 'Not yet'), L('เขียนแล้ว', 'Done')), w: (r, c) => !!SC_nxInfo(c) },
      { k: 'dcBy', t: 'text', l: L('แพทย์ผู้อนุมัติจำหน่าย', 'Discharging physician'), list: 'staff', req: true },
      { k: 'recvNurse', t: 'text', l: L('พยาบาลผู้รับ', 'Receiving nurse') },
      { k: 'dcNote', t: 'area', rows: 2, l: L('หมายเหตุ', 'Notes') }
    ] }
] };

/* ---------------- Post-operative visit ---------------- */
SCHEMA.postop = { id: 'postop', sections: [
  { id: 'v', title: L('การเยี่ยมหลังผ่าตัด', 'Post-anesthetic visit'), intro: L('เยี่ยมภายใน 24–48 ชั่วโมง ผู้ป่วย ODS ติดตามทางโทรศัพท์ในวันถัดไป', 'Visit within 24–48 h. One-day-surgery patients get a phone follow-up the next day.'), f: [
      { t: 'row', f: [{ k: 'vDate', t: 'date', l: L('วันที่', 'Date'), req: true }, { k: 'vTime', t: 'time', l: L('เวลา', 'Time'), req: true }, { t: 'calc', k: 'pod', l: 'POD', f: (r, c) => podText(r, c) }] },
      { k: 'vType', t: 'radio', l: L('รูปแบบ', 'Method'), req: true, o: [{ v: 'bedside', th: 'เยี่ยมข้างเตียง', en: 'Bedside' }, { v: 'phone', th: 'โทรศัพท์ (ODS)', en: 'Phone call (ODS)' }, { v: 'not', th: 'ไม่ได้เยี่ยม', en: 'Not visited' }] },
      { k: 'notReason', t: 'text', l: L('เหตุผล', 'Reason'), w: r => r.vType === 'not', ph: L('เช่น จำหน่ายแล้ว ติดต่อไม่ได้', 'e.g. discharged, unreachable') },
      { k: 'visitor', t: 'text', l: L('ผู้เยี่ยม', 'Visited by'), list: 'staff', req: true }
    ] },
  { id: 'pain', title: L('ความปวด', 'Pain'), f: [
      { t: 'row', f: [{ k: 'nrsRest', t: 'num', l: L('NRS ขณะพัก', 'NRS at rest'), unit: '/10' }, { k: 'nrsMove', t: 'num', l: L('NRS ขณะเคลื่อนไหว', 'NRS on movement'), unit: '/10' }] },
      { k: 'painSat', t: 'radio', l: L('ความพึงพอใจต่อการระงับปวด', 'Satisfaction with pain control'), o: [{ v: 'good', th: 'ดี', en: 'Good' }, { v: 'fair', th: 'พอใช้', en: 'Fair' }, { v: 'poor', th: 'ไม่ดี', en: 'Poor' }] },
      { k: 'painMod', t: 'checks', l: L('วิธีระงับปวดที่ได้รับ', 'Current analgesia'), o: LISTS.postopPain }
    ] },
  { id: 'comp', title: L('ภาวะแทรกซ้อนหลังผ่าตัด', 'Post-operative complications'), f: [
      { k: 'comps', t: 'checks', l: L('ภาวะที่พบ', 'Findings'), groups: [{ l: L('ไม่พบภาวะแทรกซ้อน', 'No complication'), o: [{ v: 'None', th: 'ไม่พบ', en: 'None' }] }, ...POSTOP_COMP_GROUPS], o: [{ v: 'None', th: 'ไม่พบ', en: 'None' }, ...LISTS.postopComplications], other: true, req: true },
      { t: 'sub', l: L('Post-dural puncture headache (PDPH): การประเมิน', 'Post-dural puncture headache (PDPH): assessment'), w: r => SC_pdph(r), h: L('ตามฉันทามติระหว่างสมาคม พ.ศ. 2566 (Uppal 2023): คัดกรอง red flag ทุกราย ไม่แนะนำให้นอนพักบนเตียงเป็นการรักษา และติดตามจนกว่าจะหาย', 'Per the 2023 multisociety consensus (Uppal 2023): screen every patient for red flags, bed rest is discouraged as treatment, and follow up until the headache resolves.') },
      { t: 'row', w: r => SC_pdph(r), f: [{ k: 'pdphOnset', t: 'radio', l: L('เริ่มปวดหลังเจาะ', 'Onset after puncture'), o: [SC_o('le5', '≤ 5 วัน', '≤ 5 days'), SC_o('gt5', '> 5 วัน', '> 5 days')] }, { k: 'pdphPost', t: 'radio', l: L('ปวดสัมพันธ์กับท่าทาง (postural)', 'Postural component'), o: YN(L('ไม่ใช่', 'No'), L('ใช่', 'Yes')) }] },
      { k: 'pdphAssoc', t: 'checks', l: L('อาการร่วม', 'Associated symptoms'), o: [SC_o('None', 'ไม่มี'), SC_o('Neck stiffness', 'คอแข็ง'), SC_o('Hearing symptoms', 'อาการทางการได้ยิน')], w: r => SC_pdph(r) },
      { t: 'calc', k: 'pdphNeedle', l: L('เข็ม: ชนิด ขนาด จำนวนครั้ง', 'Needle: type, gauge, attempts'), f: (r, c) => SC_pdphNeedle(c), w: r => SC_pdph(r) },
      { k: 'pdphRed', t: 'checks', l: 'Red flags', o: FORM_PDPH_RED, w: r => SC_pdph(r) },
      { t: 'calc', k: 'pdphChk', l: L('ผลการคัดกรอง red flag', 'Red-flag screen'), f: r => SC_pdphChk(r), w: r => SC_pdph(r) },
      { k: 'pdphRx', t: 'checks', l: L('การรักษา', 'Treatment'), o: [SC_o('Paracetamol + NSAID', 'Paracetamol + NSAID'), SC_o('Caffeine', 'Caffeine (ไม่เกิน 900 mg/วัน; 200–300 mg ถ้าให้นมบุตร)', 'Caffeine (≤ 900 mg/day; 200–300 mg if breastfeeding)'), SC_o('Epidural blood patch', 'Epidural blood patch (เมื่อไม่ตอบสนองและรบกวนกิจวัตรประจำวัน)', 'Epidural blood patch (if refractory and limiting daily activity)')], w: r => SC_pdph(r) },
      { k: 'pdphFU', t: 'yn', l: L('นัดติดตามจนกว่าอาการจะหาย', 'Follow-up arranged until resolved'), o: YN(L('ยังไม่ได้นัด', 'Not yet'), L('นัดแล้ว', 'Yes')), w: r => SC_pdph(r) },
      { k: 'pdph', t: 'text', l: L('รายละเอียด PDPH', 'PDPH details'), w: r => (r.comps || []).includes('Post-dural puncture headache'), ph: L('ลักษณะ เวลาเริ่ม การรักษา (conservative / epidural blood patch)', 'Onset, character, treatment (conservative / epidural blood patch)') },
      { k: 'compSev', t: 'select', l: L('ความรุนแรงสูงสุด', 'Highest severity'), o: LISTS.severity, w: r => (r.comps || []).some(x => x !== 'None') },
      { k: 'confNew', t: 'yn', l: L('สับสนเกิดขึ้นใหม่ / พฤติกรรมเปลี่ยน', 'New confusion or change in behaviour'), h: L('เลือก "มี" เพื่อเปิดแบบคัดกรอง 4AT (แสดงอัตโนมัติเมื่ออายุ ≥ 65 ปี หรือเลือก Postoperative delirium)', 'Choose "Yes" to open the 4AT screen (shown automatically at age ≥ 65 or when postoperative delirium is ticked).') },
      { ...SCORES.at4, w: (r, c) => SC_at4Show(r, c) },
      { t: 'sub', l: L('สัมภาษณ์ภาวะรู้ตัวระหว่างดมยา (Modified Brice)', 'Awareness interview (modified Brice)'), h: L('ถามทุกรายที่ได้รับ GA และถามซ้ำเมื่อเยี่ยมที่ 24–48 ชม. — ในงานวิจัยที่ NAP5 อ้างถึง มีเพียง 6 จาก 18 รายที่พบตั้งแต่การสัมภาษณ์ครั้งแรกในห้องพักฟื้น ถ้าสงสัยรู้ตัว ให้รายงานวิสัญญีแพทย์และติดตามตามแนวทางของภาควิชา', 'Ask every GA patient, and ask again at the 24–48 h visit — in the study NAP5 cites, only 6 of 18 cases surfaced at the first recovery-room interview. If awareness is suspected, inform the attending and follow the department pathway.') },
      { k: 'brice1', t: 'text', l: L('1. สิ่งสุดท้ายที่จำได้ก่อนหลับ', '1. Last thing remembered before sleep') },
      { k: 'brice2', t: 'text', l: L('2. สิ่งแรกที่จำได้เมื่อตื่น', '2. First thing remembered on waking') },
      { k: 'brice3', t: 'text', l: L('3. จำอะไรได้ระหว่างนั้นหรือไม่', '3. Anything remembered in between') },
      { k: 'brice4', t: 'text', l: L('4. ฝันหรือไม่', '4. Any dreams') },
      { k: 'brice5', t: 'text', l: L('5. สิ่งที่ไม่สบายที่สุดเกี่ยวกับการผ่าตัด', '5. Most unpleasant thing about the operation') }
    ] },
  { id: 'sat', title: L('ความพึงพอใจ', 'Satisfaction'), f: [
      { k: 'sat', t: 'radio', l: L('ความพึงพอใจต่อบริการวิสัญญี', 'Satisfaction with anesthesia care'), o: [{ v: '1', th: '1 ไม่พอใจมาก', en: '1 Very dissatisfied' }, { v: '2', th: '2', en: '2' }, { v: '3', th: '3', en: '3' }, { v: '4', th: '4', en: '4' }, { v: '5', th: '5 พอใจมาก', en: '5 Very satisfied' }] },
      { k: 'satNote', t: 'area', rows: 2, l: L('ข้อเสนอแนะจากผู้ป่วย', 'Patient comments') }
    ] },
  { id: 'out', title: L('ผลลัพธ์และแผน', 'Outcome & plan'), f: [
      { k: 'unplanned', t: 'checks', l: L('เหตุการณ์ไม่พึงประสงค์ใน 24 ชม.', 'Adverse events within 24 h'), o: ['Unplanned ICU admission', 'Reintubation', 'Cardiac arrest', 'Unplanned return to OR', 'Unplanned admission after ODS', 'Death'] },
      { k: 'outcome', t: 'radio', l: L('สรุป', 'Disposition'), req: true, o: [{ v: 'close', th: 'ไม่มีปัญหา ปิดการติดตาม', en: 'No issues, close follow-up' }, { v: 'fu', th: 'ติดตามต่อวันถัดไป', en: 'Follow up tomorrow' }, { v: 'aps', th: 'ส่งต่อ Acute pain service', en: 'Refer to acute pain service' }, { v: 'refer', th: 'ส่งต่อแผนกอื่น', en: 'Refer to another service' }] },
      { k: 'planTxt', t: 'area', rows: 2, l: L('แผน', 'Plan') }
    ] }
] };

/* ---------------- Pre-op consultation: surgeon request ---------------- */
SCHEMA.consultReq = { id: 'consultReq', sections: [
  { id: 'req', title: L('ข้อมูลผู้ส่งปรึกษา', 'Requesting team'), intro: L('แบบฟอร์มนี้กรอกโดยศัลยแพทย์ ข้อมูลที่ครบถ้วนช่วยให้ทีมวิสัญญีตอบได้เร็วขึ้นและลดการเลื่อนผ่าตัด', 'Completed by the surgeon. Complete information helps the anesthesia team reply faster and avoids cancellations.'), f: [
      { t: 'row', f: [{ k: 'surgeon', t: 'text', l: L('ศัลยแพทย์ผู้ส่ง', 'Requesting surgeon'), req: true }, { k: 'phone', t: 'text', l: L('เบอร์ติดต่อ', 'Contact extension'), req: true }] },
      { k: 'service', t: 'select', l: L('ทีมผ่าตัด', 'Service'), o: LISTS.services, req: true },
      { k: 'loc', t: 'text', l: L('ตำแหน่งผู้ป่วย', 'Patient location'), ph: L('OPD / หอผู้ป่วย เตียง', 'OPD / ward, bed') },
      { k: 'urgency', t: 'radio', l: L('ความเร่งด่วน', 'Urgency'), o: LISTS.urgency, req: true, h: L('ตัวอย่างกรอบเวลาตอบ: ปกติ ภายใน 3 วันทำการ, ด่วน ภายใน 24 ชม., ด่วนมาก ทันที (ปรับตามนโยบายโรงพยาบาล)', 'Example reply targets: routine within 3 working days, urgent within 24 h, emergency immediately (adjust to hospital policy).') }
    ] },
  { id: 'op', title: L('การผ่าตัดที่วางแผน', 'Planned surgery'), f: [
      { k: 'dx', t: 'area', rows: 2, l: L('การวินิจฉัย', 'Diagnosis'), req: true },
      { k: 'op', t: 'area', rows: 2, l: L('การผ่าตัด', 'Operation'), req: true },
      { k: 'proc', t: 'select', l: L('กลุ่มการผ่าตัด', 'Procedure category'), o: LISTS.procs, req: true, get: r => r.proc != null ? r.proc : (r.proc = guessProc(r.op)) },
      { t: 'row', f: [{ k: 'side', t: 'select', l: L('ข้าง', 'Side'), o: [{ v: 'left', th: 'ซ้าย', en: 'Left' }, { v: 'right', th: 'ขวา', en: 'Right' }, { v: 'bilat', th: 'สองข้าง', en: 'Bilateral' }, { v: 'na', th: 'ไม่ระบุข้าง', en: 'Not applicable' }] }, { k: 'approach', t: 'select', l: L('วิธีผ่าตัด', 'Approach'), o: [{ v: 'open', th: 'Open', en: 'Open' }, { v: 'lap', th: 'Laparoscopic / thoracoscopic', en: 'Laparoscopic / thoracoscopic' }, { v: 'robot', th: 'Robotic', en: 'Robotic' }, { v: 'endo', th: 'Endoscopic', en: 'Endoscopic' }, { v: 'perc', th: 'Percutaneous', en: 'Percutaneous' }] }] },
      { t: 'row', f: [{ k: 'dur', t: 'num', l: L('ระยะเวลาโดยประมาณ', 'Expected duration'), unit: L('ชม.', 'h') }, { k: 'tDate', t: 'date', l: L('วันผ่าตัดที่คาด', 'Tentative date') }] },
      { k: 'ebl', t: 'radio', l: L('เสียเลือดโดยประมาณ', 'Expected blood loss'), o: [{ v: '<500', th: '< 500 mL', en: '< 500 mL' }, { v: '500-1000', th: '500–1,000 mL', en: '500–1,000 mL' }, { v: '>1000', th: '> 1,000 mL', en: '> 1,000 mL' }] },
      { k: 'pos', t: 'checks', l: L('ท่าผ่าตัด', 'Position'), o: LISTS.positions },
      { k: 'setting', t: 'radio', l: L('ประเภท', 'Setting'), o: [{ v: 'ods', th: 'One day surgery', en: 'One day surgery' }, { v: 'inpatient', th: 'ผู้ป่วยใน', en: 'Inpatient' }] },
      { k: 'sRisk', t: 'radio', l: L('ความเสี่ยงของการผ่าตัด', 'Surgical risk'), o: [{ v: 'low', th: 'ต่ำ (< 1%)', en: 'Low (< 1%)' }, { v: 'intermediate', th: 'ปานกลาง (1–5%)', en: 'Intermediate (1–5%)' }, { v: 'high', th: 'สูง (> 5%)', en: 'High (> 5%)' }], h: L('ความเสี่ยงเหตุการณ์หัวใจ/เสียชีวิตใน 30 วัน ตามชนิดการผ่าตัด (ESC 2022)', '30-day cardiovascular death/MI risk by surgery type (ESC 2022).') }
    ] },
  { id: 'pt', title: L('ข้อมูลผู้ป่วย', 'Patient condition'), f: [
      { k: 'comorbid', t: 'checks', l: L('รายการปัญหา / โรคประจำตัว', 'Problem list / comorbidities'), groups: ROS_GROUPS, o: ROS_GROUPS.flatMap(g => g.o), other: true, h: L('ใช้คำเดียวกับ review of systems ของวิสัญญี เพื่อกำหนด ASA ขั้นต่ำ', 'Same vocabulary as the anesthesia ROS, so the ASA floor carries over.') },
      { t: 'row', f: [{ k: 'bw', t: 'num', l: L('น้ำหนัก', 'Weight'), unit: 'kg' }, { k: 'ht', t: 'num', l: L('ส่วนสูง', 'Height'), unit: 'cm' }] },
      { k: 'fc', t: 'radio', l: 'Functional capacity', o: [{ v: 'ge4', th: '≥ 4 METs (ขึ้นบันได 2 ชั้นได้)', en: '≥ 4 METs (climbs 2 flights)' }, { v: 'lt4', th: '< 4 METs', en: '< 4 METs' }, { v: 'unk', th: 'ไม่ทราบ', en: 'Unknown' }] },
      MED_TABLE('meds'),
      { k: 'allergy', t: 'yn', l: L('ประวัติแพ้', 'Allergy'), d: [DET('allergyTxt')] },
      { k: 'prevProb', t: 'yn', l: L('เคยมีปัญหาจากการระงับความรู้สึก', 'Previous anesthetic problem'), d: [DET('prevProbTxt')] },
      { k: 'uri', t: 'yn', l: L('ไข้หวัด/ติดเชื้อทางเดินหายใจใน 2–4 สัปดาห์', 'URI within 2–4 weeks') },
      { k: 'smoke', t: 'yn', l: L('สูบบุหรี่', 'Smoking') }
    ] },
  { id: 'inv', title: L('ผลตรวจที่มีแล้ว', 'Investigations done'), f: [
      { k: 'invDone', t: 'checks', l: L('ส่งตรวจแล้ว', 'Done'), o: LISTS.investigations },
      { k: 'invTxt', t: 'area', rows: 3, l: L('ผลที่สำคัญ', 'Key results') },
      { k: 'consDone', t: 'checks', l: L('ส่งปรึกษาแผนกอื่นแล้ว', 'Other consultations sent'), o: LISTS.consultTo }
    ] },
  { id: 'q', title: L('เหตุผลและคำถาม', 'Reason & questions'), f: [
      { k: 'reason', t: 'checks', l: L('เหตุผลการส่งปรึกษา', 'Reason for consultation'), req: true, o: ['High-risk pre-anesthetic evaluation', 'Airway concern', 'Optimization advice', 'Peri-operative medication management', 'ICU / HDU planning', 'Regional anesthesia / analgesia plan'], other: true },
      { k: 'q', t: 'area', rows: 4, l: L('คำถามถึงทีมวิสัญญี', 'Questions for the anesthesia team'), req: true }
    ] }
] };

/* ---------------- Pre-op consultation: anesthesia reply ---------------- */
SCHEMA.consultRep = { id: 'consultRep', sections: [
  { id: 'ack', title: L('ผู้ตอบปรึกษา', 'Responder'), f: [
      { t: 'row', f: [{ k: 'recvAt', t: 'text', l: L('รับปรึกษาเมื่อ', 'Received at') }, { k: 'responder', t: 'text', l: L('ผู้ตอบ', 'Responder'), list: 'staff', req: true }] },
      { k: 'supervisor', t: 'text', l: L('อาจารย์ผู้ควบคุม', 'Supervising staff'), list: 'staff', w: () => ['resident', 'student'].includes(S.role), h: L('แพทย์ประจำบ้าน/นักเรียน ต้องระบุอาจารย์ผู้ควบคุม', 'Residents and students name their supervising staff.') },
      { k: 'mode', t: 'radio', l: L('วิธีประเมิน', 'Assessment mode'), o: [{ v: 'pac', th: 'ตรวจที่คลินิก PAC', en: 'Seen at PAC clinic' }, { v: 'ward', th: 'ตรวจที่หอผู้ป่วย', en: 'Seen on ward' }, { v: 'chart', th: 'ทบทวนเวชระเบียน', en: 'Chart review only' }] }
    ] },
  { id: 'ass', title: L('สรุปการประเมิน', 'Assessment summary'), f: [
      { t: 'calc', k: 'auto', l: L('ข้อมูลช่วยตัดสินใจจากคำขอ', 'Decision support from the request'), f: (r, c) => consultAutoHTML(c) },
      { t: 'row', f: [{ ...ASA_F('asa'), min: (r, c) => asaFloor(consultRec(c), c.p), valid: (r, c) => r.asa && +r.asa < asaFloor(consultRec(c), c.p).min ? T('ASA ต่ำกว่าเกณฑ์', 'ASA below floor') : '' }, { k: 'asaE', t: 'checks', l: L('ฉุกเฉิน', 'Emergency'), o: [{ v: 'E', th: 'E', en: 'E' }] }] },
      { k: 'aw', t: 'radio', l: L('ทางเดินหายใจ', 'Airway'), o: [{ v: 'normal', th: 'ไม่มีตัวบ่งชี้ยาก', en: 'No predictors' }, { v: 'difficult', th: 'คาดว่าใส่ท่อยาก', en: 'Predicted difficult' }], req: true },
      { k: 'fc', t: 'radio', l: 'Functional capacity', o: [{ v: 'ge4', th: '≥ 4 METs', en: '≥ 4 METs' }, { v: 'lt4', th: '< 4 METs', en: '< 4 METs' }, { v: 'unk', th: 'ประเมินไม่ได้', en: 'Unable to assess' }] },
      SCORES.rcri, SCORES.stopbang,
      { k: 'cfs', t: 'select', l: 'Clinical Frailty Scale', o: nums(1, 9), h: L('1 แข็งแรงมาก — 9 ระยะสุดท้าย; ≥ 5 ถือว่าเปราะบาง', '1 very fit — 9 terminally ill; ≥ 5 indicates frailty.') },
      { k: 'issues', t: 'area', rows: 3, l: L('ปัญหาสำคัญ', 'Key issues') }
    ] },
  { id: 'op', title: L('ความเห็น', 'Opinion'), f: [
      { k: 'fit', t: 'radio', l: L('ความพร้อมสำหรับการระงับความรู้สึก', 'Fitness for anesthesia'), req: true, o: [{ v: 'fit', th: 'พร้อม', en: 'Fit' }, { v: 'cond', th: 'พร้อม ภายใต้เงื่อนไข', en: 'Fit with conditions' }, { v: 'opt', th: 'ต้องเตรียมเพิ่ม / เลื่อนก่อน', en: 'Optimize first / postpone' }, { v: 'mdt', th: 'เสี่ยงสูง ขอประชุมร่วม', en: 'High risk — joint discussion' }] },
      { k: 'fitTxt', t: 'area', rows: 2, l: L('เงื่อนไข / เหตุผล', 'Conditions / reasons') }
    ] },
  { id: 'rec', title: L('คำแนะนำ', 'Recommendations'), f: [
      { k: 'addInv', t: 'checks', l: L('ส่งตรวจเพิ่ม', 'Further investigations'), o: LISTS.investigations, other: true },
      { k: 'addCons', t: 'checks', l: L('ส่งปรึกษาเพิ่ม', 'Further consultations'), o: LISTS.consultTo, other: true },
      { ...MED_TABLE('medRec', (r, c) => ((c.item && c.item.req.meds) || []).map(m => ({ ...m }))), l: L('คำแนะนำเรื่องยา (ดึงจากคำขอ)', 'Medication instructions (from the request)') },
      { k: 'npo', t: 'radio', l: 'NPO', o: NPO_OPTS },
      { k: 'npoTxt', t: 'text', l: L('รายละเอียด NPO', 'NPO details'), w: r => r.npo === 'other' },
      { k: 'bloodRec', t: 'text', l: L('การเตรียมเลือด', 'Blood preparation'), ph: 'e.g. PRC 2 units' },
      { k: 'icuPlan', t: 'radio', l: L('จองเตียงหลังผ่าตัด', 'Post-op bed'), o: [{ v: 'none', th: 'ไม่ต้อง', en: 'Not needed' }, { v: 'hdu', th: 'HDU', en: 'HDU' }, { v: 'icu', th: 'ICU', en: 'ICU' }, { v: 'vent', th: 'ICU + ventilator', en: 'ICU + ventilator' }] },
      { k: 'tech', t: 'radio', l: L('วิธีระงับความรู้สึกที่คาด', 'Anticipated technique'), o: LISTS.anesMain },
      TECH_F('techs'),
      { k: 'painPlan', t: 'checks', l: L('แผนระงับปวด', 'Analgesia plan'), o: LISTS.postopPain },
      { k: 'equip', t: 'checks', l: L('อุปกรณ์พิเศษ', 'Special equipment'), o: ['Video laryngoscope', 'Flexible bronchoscope', 'Awake intubation set-up', 'Ultrasound', 'Invasive monitoring', 'Cell saver', 'Active warming', 'ECMO standby'] },
      { k: 'risksTold', t: 'yn', l: L('แจ้งความเสี่ยงแก่ผู้ป่วยแล้ว', 'Risks explained to patient'), o: YN(L('ยังไม่ได้แจ้ง', 'Not yet'), L('แจ้งแล้ว', 'Done')) }
    ] },
  { id: 'ans', title: L('ตอบคำถามศัลยแพทย์', 'Reply to the surgeon'), f: [
      { k: 'answer', t: 'area', rows: 5, l: L('คำตอบ', 'Answer'), req: true },
      { k: 'fu', t: 'radio', l: L('การติดตาม', 'Follow-up'), o: [{ v: 'pac', th: 'นัดประเมินซ้ำที่ PAC', en: 'Re-evaluate at PAC' }, { v: 'dos', th: 'ประเมินซ้ำวันผ่าตัด', en: 'Re-evaluate on day of surgery' }, { v: 'none', th: 'ไม่ต้องติดตาม', en: 'No follow-up needed' }] }
    ] }
] };

/* ---------------- Pre-anesthesia clinic (RCAT 2021) ---------------- */
SCHEMA.pac = { id: 'pac', sections: [
  { id: 'eval', title: L('การประเมินตามแนวทาง RCAT 2021', 'Evaluation checklist (RCAT 2021)'), intro: L('ทำเครื่องหมายหัวข้อที่ประเมินแล้ว รายละเอียดบันทึกในแบบประเมินก่อนผ่าตัดฉบับเต็ม', 'Tick each item once assessed; record details in the full pre-op form.'), f: [
      { k: 'checked', t: 'checks', l: L('หัวข้อที่ประเมินแล้ว', 'Items assessed'), req: true, o: ['Functional capacity', 'Previous anesthesia & problems', 'Medications, herbs & supplements', 'Allergy', 'Family history (MH)', 'Comorbidities & control', 'ASA physical status', 'STOP-BANG', 'Airway', 'Cardiovascular risk', 'Recent URI', 'Alcohol & smoking'], h: L('เด็ก: เลื่อนการผ่าตัดที่ไม่เร่งด่วนอย่างน้อย 4 สัปดาห์หลังการติดเชื้อทางเดินหายใจ (ราชวิทยาลัยฯ 2564)', 'Children: postpone non-urgent surgery ≥ 4 weeks after a respiratory infection (RCAT 2021)') },
      SCORES.stopbang,
      { k: 'ods', t: 'yn', l: L('ผ่าตัดแบบ One Day Surgery', 'One day surgery'), o: YN(L('ไม่ใช่', 'No'), L('ใช่', 'Yes')) }
    ] },
  { id: 'ods', title: L('เกณฑ์คัดเลือก One Day Surgery', 'One-day-surgery eligibility'), w: r => r.ods === 'yes', f: [
      { k: 'odsPt', t: 'checks', l: L('ปัจจัยผู้ป่วย', 'Patient factors'), o: ['ASA 1, or ASA 2 well controlled (BP < 180/110)', 'No high risk of difficult airway / aspiration / OSA', 'No anesthetic allergy, no family history of MH', 'Ex-preterm infant > 60 weeks post-conception (if applicable)'] },
      { k: 'odsSx', t: 'checks', l: L('ปัจจัยการผ่าตัด', 'Surgical factors'), o: ['Minimal expected blood loss', 'Pain controllable with oral analgesics'] },
      { k: 'odsSoc', t: 'checks', l: L('ปัจจัยทางสังคม', 'Social factors'), o: ['Responsible adult caregiver for 24 h', 'Understands instructions', 'Lives within reach of a hospital', 'Has a contact telephone'] },
      { t: 'calc', k: 'odsOK', l: L('ผลการคัดกรอง', 'Result'), f: r => { const n = (r.odsPt || []).filter(x => !x.startsWith('Ex-preterm')).length + (r.odsSx || []).length + (r.odsSoc || []).length; return n >= 9 ? `<span class="pill ok">${T('ผ่านเกณฑ์ ODS', 'Eligible for ODS')}</span>` : `<span class="pill warn">${T(`ผ่าน ${n}/9 ข้อ`, `${n}/9 criteria met`)}</span>`; } }
    ] },
  { id: 'opt', title: L('การเตรียมความพร้อม', 'Optimization'), f: [
      { k: 'optim', t: 'checks', l: L('สิ่งที่ต้องปรับก่อนผ่าตัด', 'To optimize before surgery'), o: ['Stop smoking 4–8 weeks', 'Stop alcohol 2–8 weeks', 'Diabetes control', 'Blood pressure control', 'COPD / asthma control', 'Correct anemia', 'Correct electrolytes'], other: true },
      { k: 'refer', t: 'checks', l: L('ส่งพบแพทย์เฉพาะทางเมื่อพบ', 'Refer to specialist because of'), o: ['BP > 180/110 mmHg', 'Heart murmur', 'Abnormal breath sounds', 'Altered consciousness', 'Abnormal Hct / platelet / ECG / CXR', 'Poor functional status or uncontrolled disease'] }
    ] },
  { id: 'edu', title: L('ให้ความรู้ผู้ป่วยและญาติ', 'Patient & family education'), f: [
      { k: 'edu', t: 'checks', l: L('หัวข้อที่ให้ความรู้แล้ว', 'Topics covered'), req: true, o: ['NPO instructions (written)', 'Medication instructions', 'Caregiver for 24 h (ODS)', 'No driving / machinery for 24 h', 'Pain management at home', 'Warning signs to return', 'Hospital & PAC phone numbers', 'Anesthesia options, risks & complications (leaflet given)', 'Stop smoking 4–8 wk / alcohol 2–8 wk', 'Report fever, cough or runny nose within 2–4 weeks before surgery', 'No legal decisions, alcohol or smoking for 24 h (ODS)', 'Protect the numb limb after a nerve block', 'Diet, early mobilisation and breathing exercises'] },
      { t: 'note', l: npoGuide }
    ] },
  { id: 'dec', title: L('สรุปผล', 'Decision'), f: [
      { k: 'ready', t: 'radio', l: L('ความพร้อม', 'Readiness'), req: true, o: [{ v: 'ready', th: 'พร้อมผ่าตัด', en: 'Ready' }, { v: 'pending', th: 'รอผลตรวจ/ปรึกษา', en: 'Pending results / consult' }, { v: 'postpone', th: 'เลื่อนผ่าตัด', en: 'Postpone' }, { v: 'refer', th: 'ส่งต่อแพทย์เฉพาะทาง', en: 'Refer to specialist' }] },
      { k: 'pendTxt', t: 'text', l: L('รายการที่รอ', 'Pending items'), w: r => r.ready && r.ready !== 'ready' },
      { k: 'nextAppt', t: 'date', l: L('นัดครั้งต่อไป', 'Next appointment'), w: r => r.ready && r.ready !== 'ready' }
    ] }
] };

/* ---------------- Ward consultation ---------------- */
SCHEMA.wardReq = { id: 'wardReq', sections: [
  { id: 'r', title: L('รายละเอียดการขอปรึกษา', 'Request'), f: [
      { k: 'type', t: 'radio', l: L('ประเภท', 'Type'), o: LISTS.wardConsultType, req: true },
      { k: 'reason', t: 'area', rows: 3, l: L('เหตุผล / ข้อมูลทางคลินิก', 'Reason / clinical details'), req: true },
      { k: 'antico', t: 'yn', l: L('ได้รับยาต้านการแข็งตัวของเลือด/เกล็ดเลือด', 'On anticoagulant / antiplatelet'), d: [DET('anticoTxt')] },
      { t: 'row', f: [{ k: 'plt', t: 'num', l: 'Platelet', unit: '×10³/µL' }, { k: 'inr', t: 'num', l: 'INR' }] },
      { k: 'consentDone', t: 'yn', l: L('ผู้ป่วย/ญาติยินยอมแล้ว', 'Consent obtained'), o: YN(L('ยังไม่ได้', 'Not yet'), L('ยินยอมแล้ว', 'Yes')) }
    ] }
] };
SCHEMA.wardRep = { id: 'wardRep', sections: [
  { id: 'a', title: L('การตอบรับปรึกษา', 'Response'), f: [
      { t: 'row', f: [{ k: 'arrive', t: 'time', l: L('เวลาที่ไปถึง', 'Time arrived'), req: true }, { k: 'responder', t: 'text', l: L('ผู้ตอบ', 'Responder'), list: 'staff', req: true }, { t: 'calc', k: 'rt', l: L('ระยะเวลาตอบสนอง', 'Response time'), f: (r, c) => responseTime(r, c) }] },
      { k: 'assess', t: 'area', rows: 3, l: L('การประเมิน', 'Assessment'), req: true }
    ] },
  { id: 'p', title: L('หัตถการ', 'Procedure'), f: [
      { k: 'proc', t: 'yn', l: L('ทำหัตถการ', 'Procedure performed'), o: YN(L('ไม่ได้ทำ', 'No'), L('ทำ', 'Yes')), d: [
        { k: 'procType', t: 'text', l: L('หัตถการ', 'Procedure'), list: 'procs' },
        { k: 'procSite', t: 'text', l: L('ตำแหน่ง', 'Site') },
        { t: 'row', f: [{ k: 'us', t: 'yn', l: L('ใช้ ultrasound', 'Ultrasound-guided'), o: YN(L('ไม่ใช้', 'No'), L('ใช้', 'Yes')) }, { k: 'attempts', t: 'num', l: L('จำนวนครั้ง', 'Attempts') }, { k: 'device', t: 'text', l: L('ขนาด/ความยาวสาย', 'Device size / length') }] },
        { k: 'procComp', t: 'checks', l: L('ภาวะแทรกซ้อน', 'Complications'), o: ['None', 'Arterial puncture', 'Hematoma', 'Pneumothorax', 'Failed', 'Arrhythmia', 'Other'] },
        { k: 'cxr', t: 'yn', l: L('ต้องถ่ายภาพรังสียืนยัน', 'Confirmatory X-ray needed'), o: YN(L('ไม่ต้อง', 'No'), L('ต้อง', 'Yes')) }] }
    ] },
  { id: 'rec', title: L('คำแนะนำ', 'Recommendations'), f: [
      { k: 'recs', t: 'area', rows: 3, l: L('คำแนะนำ', 'Recommendations'), req: true },
      { k: 'fu', t: 'radio', l: L('การติดตาม', 'Follow-up'), o: [{ v: 'none', th: 'ไม่ต้องติดตาม', en: 'None' }, { v: 'fu', th: 'ติดตามต่อ', en: 'Follow up' }, { v: 'aps', th: 'รับเข้า Acute pain service', en: 'Transfer to acute pain service' }, { v: 'or', th: 'นัดทำในห้องผ่าตัด/นอกห้องผ่าตัด', en: 'Schedule in OR / remote site' }] }
    ] }
] };

/* ---------------- Acute pain service ---------------- */
SCHEMA.apsRound = { id: 'apsRound', sections: [
  { id: 'r', title: L('บันทึกการเยี่ยม', 'Round entry'), intro: L('หยุด opioid ทันทีเมื่อ sedation ≥ 2 หรือ RR < 10 ให้ O₂ และพิจารณา naloxone ตามแนวทางของหน่วย', 'Stop opioids immediately if sedation ≥ 2 or RR < 10; give O₂ and consider naloxone per unit protocol.'), f: [
      { t: 'row', f: [{ k: 'nrsR', t: 'num', l: L('NRS ขณะพัก', 'NRS rest'), unit: '/10', req: true }, { k: 'nrsM', t: 'num', l: L('NRS ขณะเคลื่อนไหว', 'NRS movement'), unit: '/10' }, { k: 'sed', t: 'select', l: L('คะแนนความง่วง', 'Sedation'), o: [{ v: '0', th: '0 ตื่นดี', en: '0 Awake' }, { v: '1', th: '1 ง่วงเล็กน้อย', en: '1 Mild' }, { v: '2', th: '2 ง่วงปานกลาง', en: '2 Moderate' }, { v: '3', th: '3 ง่วงมาก ปลุกยาก', en: '3 Severe' }, { v: 'S', th: 'S หลับปกติ', en: 'S Normal sleep' }], req: true }] },
      { t: 'row', f: [{ k: 'rr', t: 'num', l: 'RR', unit: '/min', req: true }, { k: 'spo2', t: 'num', l: 'SpO₂', unit: '%' }, { k: 'sbp', t: 'num', l: 'SBP', unit: 'mmHg' }, { k: 'dbp', t: 'num', l: 'DBP', unit: 'mmHg' }] },
      { t: 'calc', k: 'alert', l: L('การแจ้งเตือน', 'Alert'), f: r => apsAlert(r) },
      { k: 'use', t: 'text', l: L('การใช้ PCA (กด/ได้รับ/ปริมาณ)', 'PCA use (demands / delivered / total)'), ph: '24 / 20 / 20 mg' },
      { k: 'se', t: 'checks', l: L('ผลข้างเคียง', 'Side effects'), o: LISTS.apsSideEffects, normal: true },
      { k: 'bromage', t: 'select', l: 'Bromage', o: ['0', '1', '2', '3'] },
      { k: 'site', t: 'radio', l: L('ตำแหน่งสาย', 'Catheter site'), o: [{ v: 'clean', th: 'สะอาด', en: 'Clean' }, { v: 'red', th: 'แดง', en: 'Redness' }, { v: 'leak', th: 'รั่วซึม', en: 'Leakage' }, { v: 'out', th: 'หลุด', en: 'Dislodged' }, { v: 'na', th: 'ไม่มีสาย', en: 'No catheter' }] },
      { k: 'plan', t: 'radio', l: L('แผน', 'Plan'), req: true, o: [{ v: 'continue', th: 'คงเดิม', en: 'Continue' }, { v: 'adjust', th: 'ปรับการตั้งค่า', en: 'Adjust settings' }, { v: 'stop', th: 'หยุด เปลี่ยนเป็นยารับประทาน', en: 'Stop, convert to oral' }, { v: 'remove', th: 'ถอดสาย', en: 'Remove catheter' }] },
      { k: 'note', t: 'area', rows: 2, l: L('บันทึก', 'Note') }
    ] }
] };

/* ---------------- Chronic pain ---------------- */
SCHEMA.chronic = { id: 'chronic', sections: [
  { id: 'hx', title: L('ประวัติความปวด', 'Pain history'), f: [
      { k: 'cc', t: 'text', l: L('อาการสำคัญ', 'Chief complaint'), req: true },
      { k: 'regions', t: 'html', l: L('ตำแหน่งที่ปวด', 'Pain location'), f: (fi, v) => bodyMap(fi, v), ro: (fi, v) => bodyMap(fi, v, true), count: r => (r.regions || []).length > 0, h: L('แตะบนภาพหรือเลือกจากรายการ', 'Tap the figure or pick from the list.') },
      { t: 'row', f: [{ k: 'dur', t: 'num', l: L('ระยะเวลา', 'Duration'), unit: L('เดือน', 'months') }, { k: 'onset', t: 'select', l: L('การเริ่มต้น', 'Onset'), o: [{ v: 'sudden', th: 'ทันทีทันใด', en: 'Sudden' }, { v: 'gradual', th: 'ค่อยเป็นค่อยไป', en: 'Gradual' }, { v: 'post', th: 'หลังผ่าตัด/บาดเจ็บ', en: 'After surgery / injury' }] }] },
      { k: 'chars', t: 'checks', l: L('ลักษณะความปวด', 'Character'), o: LISTS.painChar },
      { t: 'sub', l: L('ความรุนแรง (Brief Pain Inventory)', 'Severity (Brief Pain Inventory)') },
      { t: 'row', f: [{ k: 'worst', t: 'num', l: L('มากที่สุด', 'Worst'), unit: '/10' }, { k: 'least', t: 'num', l: L('น้อยที่สุด', 'Least'), unit: '/10' }, { k: 'avg', t: 'num', l: L('โดยเฉลี่ย', 'Average'), unit: '/10' }, { k: 'now', t: 'num', l: L('ขณะนี้', 'Now'), unit: '/10' }] },
      { k: 'bpi', t: 'score', l: L('ผลกระทบต่อชีวิตประจำวัน (0 ไม่รบกวน – 10 รบกวนมาก)', 'Interference (0 none – 10 complete)'), hidePts: true, max: 70,
        items: [['ga', L('กิจกรรมทั่วไป', 'General activity')], ['mood', L('อารมณ์', 'Mood')], ['walk', L('การเดิน', 'Walking')], ['work', L('การทำงาน', 'Normal work')], ['rel', L('ความสัมพันธ์กับผู้อื่น', 'Relations with others')], ['sleep', L('การนอน', 'Sleep')], ['joy', L('ความสุขในชีวิต', 'Enjoyment of life')]].map(([k, l]) => ({ k, l, o: nums(0, 10).map(n => ({ p: +n, l: n })) })),
        interp: (t, done, v) => { const n = Object.keys(v || {}).length; return n ? { txt: T(`เฉลี่ย ${(t / n).toFixed(1)}`, `Mean ${(t / n).toFixed(1)}`), tone: t / n >= 7 ? 'bad' : t / n >= 4 ? 'warn' : 'ok' } : null; } }
    ] },
  { id: 'scr', title: L('แบบคัดกรอง', 'Screening'), f: [SCORES.dn4, SCORES.q2] },
  { id: 'dx', title: L('การวินิจฉัย', 'Diagnosis'), f: [
      { k: 'type', t: 'radio', l: L('ชนิดความปวด', 'Pain type'), o: [{ v: 'nociceptive', th: 'Nociceptive', en: 'Nociceptive' }, { v: 'neuropathic', th: 'Neuropathic', en: 'Neuropathic' }, { v: 'nociplastic', th: 'Nociplastic', en: 'Nociplastic' }, { v: 'mixed', th: 'Mixed', en: 'Mixed' }, { v: 'cancer', th: 'Cancer pain', en: 'Cancer pain' }], req: true },
      { k: 'dx', t: 'area', rows: 2, l: L('การวินิจฉัย', 'Diagnosis'), req: true }
    ] },
  { id: 'plan', title: L('แผนการรักษา', 'Management plan'), f: [
      { k: 'inter', t: 'checks', l: L('หัตถการระงับปวด', 'Interventions'), o: LISTS.chronicInterventions },
      { k: 'procDate', t: 'date', l: L('วันนัดทำหัตถการ', 'Procedure date'), w: r => (r.inter || []).length > 0 },
      { k: 'nonph', t: 'checks', l: L('การรักษาอื่น', 'Non-drug therapy'), o: ['Physiotherapy', 'Psychology / CBT', 'Exercise program', 'Mirror therapy / graded motor imagery', 'TENS', 'Palliative care team'] },
      { k: 'goal', t: 'area', rows: 2, l: L('เป้าหมายร่วมกับผู้ป่วย', 'Goals agreed with patient') },
      { k: 'fuDate', t: 'date', l: L('นัดติดตาม', 'Follow-up date') }
    ] }
] };
