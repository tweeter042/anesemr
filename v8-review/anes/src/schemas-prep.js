/* ===== Pre-op form section: preparation and fasting ===== */
/* Fasting table = RCAT fasting guideline 2021 (แนวทางเวชปฏิบัติสำหรับการงดน้ำและอาหารก่อนได้รับการผ่าตัดและหัตถการ, Thai J Anesthesiol 2021;47(4):380–387):
   healthy patients of any age, elective surgery or procedures. The grey lines are other guidance and are stated as differences. */
const npoGuide = L(`<b>แนวทางงดน้ำและอาหาร (ราชวิทยาลัยวิสัญญีแพทย์ฯ 2564)</b> — ผู้ป่วยแข็งแรงทุกวัย ผ่าตัด/หัตถการแบบนัดล่วงหน้า<table class="mini"><tr><td>ของเหลวใส: น้ำเปล่า น้ำหวาน น้ำผลไม้ไม่มีกาก น้ำอัดลม ชา/กาแฟดำ (ไม่รวมแอลกอฮอล์และนม) ดื่มได้ไม่จำกัดปริมาณ</td><td>2 ชม.</td></tr><tr><td>นมแม่</td><td>4 ชม.</td></tr><tr><td>นมผสม นมวัว นมจากสัตว์หรือพืชอื่น</td><td>6 ชม.</td></tr><tr><td>อาหารมื้อเบา (ขนมปัง โจ๊ก/ข้าวต้มปลาหรือไก่สับ ไม่ทอด ไม่มัน)</td><td>6 ชม.</td></tr><tr><td>อาหารมื้อหนัก (เนื้อวัว เนื้อหมู ของทอด ไขมันสูง ปริมาณมาก)</td><td>8 ชม.</td></tr><tr><td>ลูกอม หมากฝรั่ง</td><td>2 ชม. — ถ้าเคี้ยว/อมจนถึงก่อนให้ยา ไม่ต้องเลื่อนผ่าตัด ให้คายออกก่อน</td></tr></table><p style="margin-top:6px">แนะนำให้ดื่มของเหลวใสได้ถึง 2 ชม. ก่อนผ่าตัด และระบุเวลา/ชนิดอาหารให้ผู้ป่วยชัดเจน ไม่ครอบคลุม: โรคอ้วน เบาหวาน กรดไหลย้อน ตั้งครรภ์ ไส้เลื่อนกระบังลม ลำไส้อุดตัน ผ่าตัดฉุกเฉิน — พิจารณาเป็นราย ๆ</p><p style="margin-top:6px">ผู้ใช้ยากลุ่ม GLP-1 RA: ราชวิทยาลัยฯ ยังไม่มีแนวทางเฉพาะ — โรงพยาบาลศิริราช (ประกาศ 6/2569, 30 มิ.ย. 2569) ให้ใช้ยาต่อ งดอาหารแข็ง 24 ชม. ก่อนระงับความรู้สึก และดื่มได้เฉพาะของเหลวใส: น้ำหวานถึง 8 ชม. ของเหลวใสอื่นถึง 4 ชม. (หยุดเร็วกว่าเกณฑ์ 2 ชม. ในตาราง)</p><p class="muted" style="margin-top:6px">แนวทางอื่นที่ต่างออกไป: ASA 2023 — ผู้ใหญ่ดื่มน้ำใสที่มีคาร์โบไฮเดรตได้ถึง 2 ชม. (ราว 400 mL); เด็ก หลักฐานไม่พอจะเลือก 1 หรือ 2 ชม. • ESAIC 2022 (เด็ก) — น้ำใส 1 ชม. นมแม่ 3 ชม. นมผสม 4 ชม. อาหาร 6 ชม. (ตัวเลขนมผสมและอาหารอ่านจากแหล่งทุติยภูมิ) • ฉันทามตินานาชาติ 2026 (ผู้ใหญ่) — สถานพยาบาลอาจมีระเบียบให้ดื่มน้ำใสได้ใกล้กว่า 2 ชม.</p>`,
  `<b>Fasting guide (RCAT 2021)</b> — healthy patients of any age, elective surgery or procedures<table class="mini"><tr><td>Clear fluids: water, sweet drinks, pulp-free juice, carbonated drinks, black tea/coffee (no alcohol, no milk) — volume not limited</td><td>2 h</td></tr><tr><td>Breast milk</td><td>4 h</td></tr><tr><td>Infant formula, cow's and other animal or plant milks</td><td>6 h</td></tr><tr><td>Light meal (bread, plain rice porridge with fish or minced chicken; not fried or fatty)</td><td>6 h</td></tr><tr><td>Heavy meal (beef, pork, fried or fatty food, large portions)</td><td>8 h</td></tr><tr><td>Sweets, chewing gum</td><td>2 h — if used up to induction, do not postpone; remove first</td></tr></table><p style="margin-top:6px">Encourage clear fluids until 2 h before surgery and give each patient the exact time and food type. Outside the scope: obesity, diabetes, GERD, pregnancy, hiatal hernia, bowel obstruction, emergency surgery — decide case by case.</p><p style="margin-top:6px">GLP-1 receptor agonist users: RCAT has no position — Siriraj Hospital (announcement 6/2569, 30 Jun 2026) continues the drug, allows no solid food for 24 h before anesthesia and clear liquids only: sugary drinks until 8 h, other clear liquids until 4 h (earlier than the 2 h in the table).</p><p class="muted" style="margin-top:6px">Other guidance that differs: ASA 2023 — adults should drink carbohydrate-containing clear liquids until 2 h (about 400 mL); children: evidence insufficient to choose 1 h over 2 h. ESAIC 2022 (children) — clear fluids 1 h, breast milk 3 h, formula 4 h, solids 6 h (formula and solids figures read from a secondary summary). International consensus 2026 (adults) — institutions may adopt protocols allowing clear fluids closer than 2 h.</p>`);

const NPO_OPTS = [
  { v: 'rcat', th: 'ตามแนวทางราชวิทยาลัยฯ (น้ำใส 2 / นมแม่ 4 / นม-อาหารเบา 6 / อาหารหนัก 8 ชม.)', en: 'Per RCAT (clear 2 / breast milk 4 / milk or light meal 6 / heavy meal 8 h)' },
  { v: 'amn', th: 'งดอาหารหลังเที่ยงคืน + น้ำใสได้ถึง 2 ชม. ก่อนผ่าตัด', en: 'No solids after midnight + clear fluids until 2 h before' },
  { v: 'other', th: 'ระบุเอง', en: 'Specify' }
];
/* Last food or milk: type → minimum fasting time in hours (RCAT 2021) */
const NPO_MIN = { breast: 4, formula: 6, light: 6, heavy: 8 };
const NPO_FOOD = [
  { v: 'breast', th: 'นมแม่ (4 ชม.)', en: 'Breast milk (4 h)' }, { v: 'formula', th: 'นมผสม / นมวัว / นมอื่น (6 ชม.)', en: 'Formula, cow\'s or other milk (6 h)' },
  { v: 'light', th: 'อาหารมื้อเบา (6 ชม.)', en: 'Light meal (6 h)' }, { v: 'heavy', th: 'อาหารมื้อหนัก ของทอด ไขมันสูง (8 ชม.)', en: 'Heavy, fried or fatty meal (8 h)' }
];
/* RCAT 2021: patients at risk of aspiration — the fasting table does not cover them */
const NPO_RISK = [
  { v: 'None', th: 'ไม่มี', en: 'None' }, { v: 'GERD', th: 'กรดไหลย้อน (GERD)', en: 'GERD' }, { v: 'Dysphagia', th: 'กลืนลำบาก', en: 'Dysphagia' }, { v: 'Diabetes', th: 'เบาหวาน', en: 'Diabetes' },
  { v: 'Renal failure', th: 'ไตวาย', en: 'Renal failure' }, { v: 'Obesity', th: 'โรคอ้วน', en: 'Obesity' }, { v: 'Pregnancy', th: 'ตั้งครรภ์', en: 'Pregnancy' }, { v: 'Hiatal hernia', th: 'ไส้เลื่อนกระบังลม', en: 'Hiatal hernia' },
  { v: 'Bowel obstruction', th: 'ลำไส้อุดตัน', en: 'Bowel obstruction' }, { v: 'Emergency surgery', th: 'ผ่าตัดฉุกเฉิน', en: 'Emergency surgery' }, { v: 'Opioid use', th: 'ใช้ยา opioid', en: 'Opioid use' }, { v: 'Difficult airway', th: 'ทางเดินหายใจยาก', en: 'Difficult airway' }
];
const NPO_probs = r => Object.keys(LISTS.ros).flatMap(k => r['ros_' + k] || []);
const NPO_glp = (r, c) => INV_meds(r, c && c.p).filter(m => /GLP-1/i.test(m.c)).map(m => m.g);
const NPO_rosAsp = r => NPO_probs(r).filter(x => /^(Full stomach|Risk of aspiration|Delayed gastric emptying)$/.test(x));
/* Risk factors of the RCAT list that the record already shows (values of NPO_RISK) */
function NPO_found(r, c) {
  const p = (c && c.p) || {}, probs = NPO_probs(r), has = re => probs.some(x => re.test(x)), age = p.dob ? ageYMD(p.dob).y : 30, b = bmiOf(r), ob = ASA_ob(r, probs);
  return [
    [has(/^GERD$/), 'GERD'], [has(INV_DM), 'Diabetes'], [has(/Acute kidney injury|Chronic kidney disease|ESRD|dialysis/), 'Renal failure'],
    [has(/^Obesity|^Morbid obesity/) || (age >= 18 && b != null && b > 30), 'Obesity'], [ob.ticked || ob.ante, 'Pregnancy'], [has(/^Bowel obstruction$/), 'Bowel obstruction'],
    [(r.asaE || []).includes('E') || /^em_/.test(r.serviceTime || '') || r.urg === 'emergency', 'Emergency surgery'],
    [INV_meds(r, p).some(m => /opioid/i.test(m.c) && !/antagonist/i.test(m.c)) || has(/chronic opioid use/), 'Opioid use'],
    [r.expDA === 'yes' || has(/difficult airway/i) || !!(p.flags && p.flags.da), 'Difficult airway']
  ].filter(x => x[0]).map(x => x[1]);
}
/* The table is pre-selected only for patients inside its scope; everyone else needs a deliberate choice */
const NPO_inScope = (r, c) => !NPO_found(r, c).length && !NPO_rosAsp(r).length && !NPO_glp(r, c).length;

/* Patient-specific points: outside the scope, child, GLP-1 receptor agonist */
function NPO_adviceHTML(r, c) {
  const p = (c && c.p) || {}, age = p.dob ? ageYMD(p.dob).y : 30, out = [];
  const found = [...new Set([...NPO_found(r, c), ...(r.npoRisk || []).filter(x => x !== 'None')])].map(v => optLabel(NPO_RISK, v)), ros = NPO_rosAsp(r), glp = NPO_glp(r, c);
  if (found.length || ros.length) out.push(box('warn', T('อยู่นอกขอบเขตของตารางงดน้ำและอาหาร — กำหนดเวลางดเป็นราย ๆ', 'Outside the scope of the fasting table — set the fasting times case by case'),
    `<p>${T('ปัจจัยเสี่ยงสำลักตามแนวทางราชวิทยาลัยฯ 2564 ที่พบในบันทึก', 'Aspiration risk factors (RCAT 2021) found in this record')}: ${[...found, ...ros].map(x => `<span class="pill warn">${esc(x)}</span>`).join(' ')}</p><p class="small muted">${T('ยาป้องกันการสำลัก (H2 blocker / PPI / non-particulate antacid) ให้เฉพาะผู้ป่วยที่มีความเสี่ยง', 'Aspiration prophylaxis (H2 blocker / PPI / non-particulate antacid) only for at-risk patients')}</p>`));
  if (age < 18) out.push(box('', T('ผู้ป่วยเด็ก', 'Child'), `<p>${T('ราชวิทยาลัยฯ 2564 ใช้เวลางดเดียวกันทุกวัย: ของเหลวใส 2 ชม. นมแม่ 4 ชม. นมผสม/นมอื่น 6 ชม. (และกล่าวถึงคำแนะนำ 1 ชม. ของยุโรป)', 'RCAT 2021 uses the same times at every age: clear fluids 2 h, breast milk 4 h, formula or other milk 6 h (it notes the European 1-h advice).')}</p><p class="small muted">${T('แนวทางอื่นที่ต่างออกไป: ESAIC 2022 — ของเหลวใส 1 ชม. นมแม่ 3 ชม. นมผสม 4 ชม. อาหาร 6 ชม. (ตัวเลขนมผสมและอาหารอ่านจากแหล่งทุติยภูมิ); ASA 2023 — หลักฐานไม่พอจะเลือกระหว่าง 1 กับ 2 ชม.', 'Other guidance that differs: ESAIC 2022 — clear fluids 1 h, breast milk 3 h, formula 4 h, solids 6 h (formula and solids figures read from a secondary summary); ASA 2023 — evidence insufficient to choose 1 h over 2 h.')}</p>`));
  if (glp.length) out.push(box('warn', `${T('ใช้ยากลุ่ม GLP-1 RA', 'On a GLP-1 receptor agonist')}: ${glp.map(esc).join(', ')}`, ul([
    L('ราชวิทยาลัยวิสัญญีแพทย์ฯ ยังไม่มีแนวทางเฉพาะสำหรับยากลุ่มนี้', 'RCAT has no position on these drugs'),
    L('โรงพยาบาลศิริราช (ประกาศ 6/2569, 30 มิ.ย. 2569): ใช้ยาต่อ งดอาหารแข็ง 24 ชม. ก่อนระงับความรู้สึก ดื่มได้เฉพาะของเหลวใส — น้ำหวานถึง 8 ชม. ของเหลวใสอื่นถึง 4 ชม. (หยุดของเหลวใสเร็วกว่าเกณฑ์ 2 ชม. ของตารางราชวิทยาลัยฯ)', 'Siriraj Hospital (announcement 6/2569, 30 Jun 2026): continue the drug; no solid food for 24 h before anesthesia, clear liquids only — sugary drinks until 8 h, other clear liquids until 4 h (clear liquids stop earlier than the 2 h of the RCAT table)'),
    L('มีอาการทางเดินอาหารชัดเจน: เลื่อนผ่าตัดที่ไม่เร่งด่วน; ไม่ได้งดตามนี้: gastric ultrasound หรือระวังแบบ full stomach', 'Significant GI symptoms: postpone elective surgery; diet not followed: gastric ultrasound or full-stomach precautions'),
    L('แนวทางอื่นที่ต่างออกไป: Multisociety 2024 — อาหารเหลว 24 ชม. เฉพาะผู้ป่วยเสี่ยงสูง; UK 2025 — งดตามปกติ ร่วมกับประเมินความเสี่ยงและ gastric ultrasound; ESAIC 2025 — หยุดยาชนิดรายสัปดาห์ ≥ 1 สัปดาห์ (2 สัปดาห์ถ้าใช้รักษาโรคอ้วน) และยารายวันในวันผ่าตัด ถือเป็น full stomach', 'Other guidance that differs: Multisociety 2024 — 24-h liquid diet only when high risk; UK 2025 — standard fasting with risk assessment and gastric ultrasound; ESAIC 2025 — hold weekly agents ≥ 1 week (2 weeks for obesity) and daily agents on the day, treat as a full stomach')
  ])));
  return out.length ? out.join('') : `<span class="muted">${T('ไม่พบปัจจัยที่อยู่นอกขอบเขตของแนวทาง — ใช้ตาราง 2-4-6-6-8 ชม. ได้', 'Nothing outside the guideline scope found — the 2-4-6-6-8 h table applies')}</span>`;
}

/* Minutes from the last intake to the start of anesthesia (actual if recorded, else the scheduled time). Without a date the intake is taken to be within the previous 24 h. */
function NPO_mins(d, t, c) {
  const cs = (c && c.c) || {}, at = (cs.intra && cs.intra.anesStart) || cs.start;
  if (!t || !/^\d{1,2}:\d{2}$/.test(at || '')) return null;
  if (d && cs.date) { const m = Math.round((new Date(`${cs.date}T${at.padStart(5, '0')}:00`) - new Date(`${d}T${t}:00`)) / 60000); return isNaN(m) || m < 0 ? null : m; }
  return minsBetween(t, at);
}
function NPO_calcHTML(r, c) {
  const cs = (c && c.c) || {}, at = (cs.intra && cs.intra.anesStart) || cs.start, glp = NPO_glp(r, c).length > 0, out = [];
  if (!r.npoSolidT && !r.npoClearT) return `<span class="muted">${T('กรอกเวลาอาหารและของเหลวใสครั้งสุดท้ายเพื่อคำนวณระยะเวลางด', 'Enter the last food and clear-fluid times to calculate the fasting interval')}</span>`;
  if (!at) return `<span class="muted">${T('ยังไม่มีเวลาเริ่มระงับความรู้สึก', 'No anesthesia start time yet')}</span>`;
  const pill = (tone, txt) => `<span class="pill ${tone}">${txt}</span>`;
  const s = NPO_mins(r.npoSolidD, r.npoSolidT, c), need = NPO_MIN[r.npoSolidType] || 6;
  if (s != null) {
    out.push(pill(s < need * 60 ? 'bad' : 'ok', `${T('อาหาร/นม', 'Food / milk')} ${hmDur(s)}${s < need * 60 ? T(` — น้อยกว่าเกณฑ์ ${need} ชม.`, ` — less than the ${need} h minimum`) : ''}`) + (r.npoSolidType ? '' : ` <span class="muted small">${T('ไม่ได้ระบุชนิด — ใช้ 6 ชม. (มื้อหนัก 8 ชม.)', 'type not given — 6 h used (heavy meal 8 h)')}</span>`));
    if (glp && s < 1440) out.push(pill('warn', T('ผู้ใช้ GLP-1 RA: น้อยกว่า 24 ชม. ที่ รพ.ศิริราชกำหนดให้งดอาหารแข็ง', 'GLP-1 RA user: less than the 24 h without solid food set by Siriraj Hospital')));
  }
  const f = NPO_mins(r.npoClearD, r.npoClearT, c);
  if (f != null) {
    out.push(pill(f < 120 ? 'bad' : f > 360 ? 'warn' : 'ok', `${T('ของเหลวใส', 'Clear fluids')} ${hmDur(f)}${f < 120 ? T(' — น้อยกว่าเกณฑ์ 2 ชม.', ' — less than the 2 h minimum') : f > 360 ? T(' — งดน้ำนานเกิน 6 ชม. (prolonged fasting)', ' — more than 6 h without fluids (prolonged fasting)') : ''}`));
    if (glp && f < 240) out.push(pill('warn', T('ผู้ใช้ GLP-1 RA: น้อยกว่า 4 ชม. ที่ รพ.ศิริราชกำหนดสำหรับของเหลวใส', 'GLP-1 RA user: less than the 4 h for clear liquids set by Siriraj Hospital')));
  }
  return (out.join(' ') || '—') + ` <span class="muted small">${T('นับถึงเวลาเริ่มระงับความรู้สึก', 'counted to the start of anesthesia')} ${esc(at)}${cs.intra && cs.intra.anesStart ? '' : T(' (ตามตารางผ่าตัด)', ' (scheduled)')}</span>`;
}

const SEC_PREP = { id: 'prep', title: L('การเตรียมผู้ป่วย', 'Preparation'), f: [
      { k: 'npo', t: 'radio', l: L('คำสั่งงดน้ำและอาหาร (NPO)', 'Fasting order (NPO)'), o: NPO_OPTS, req: true, get: (r, c) => r.npo || (NPO_inScope(r, c) ? (r.npo = 'rcat') : ''),
        h: L('ราชวิทยาลัยฯ 2564 แนะนำให้ดื่มของเหลวใสได้ถึง 2 ชม. ก่อนผ่าตัด — "งดทุกอย่างหลังเที่ยงคืน" ไม่ใช่คำแนะนำของราชวิทยาลัยฯ ระบบเลือก "ตามแนวทางราชวิทยาลัยฯ" ให้เฉพาะผู้ป่วยที่อยู่ในขอบเขตของแนวทาง', 'RCAT 2021 encourages clear fluids until 2 h before surgery — "nothing after midnight" is not its recommendation. "Per RCAT" is pre-selected only for patients inside the guideline scope.') },
      { k: 'npoTxt', t: 'text', l: L('รายละเอียด NPO', 'NPO details'), w: r => r.npo === 'other', ph: L('เช่น น้ำใสได้ถึง 06:00', 'e.g. clear fluids until 06:00') },
      { t: 'calc', k: 'npoAdvice', l: L('ข้อควรพิจารณาสำหรับผู้ป่วยรายนี้', 'Points for this patient'), f: (r, c) => NPO_adviceHTML(r, c) },
      /* v7: the order above as clock times for this case, drawn along the hours before surgery (prepfigs7.js) */
      { t: 'calc', k: 'npoPlanFig', f: (r, c) => fast7StaffHTML(r, c) },
      { t: 'note', l: npoGuide },
      { t: 'sub', l: L('บันทึกการงดน้ำและอาหาร (วันผ่าตัด)', 'Fasting record (day of surgery)'), h: L('ใช้กับแนวทางงดน้ำและอาหารของราชวิทยาลัยฯ 2564: เวลาและชนิดของอาหาร นม และของเหลวใสครั้งสุดท้าย และการยืนยันก่อนให้ยาระงับความรู้สึก — ไม่บังคับกรอก', 'For the RCAT 2021 fasting guideline: time and type of the last food, milk and clear fluid, and confirmation before induction — optional fields.') },
      { t: 'row', f: [{ k: 'npoSolidD', t: 'date', l: L('อาหาร/นมครั้งสุดท้าย — วันที่', 'Last food or milk — date') }, { k: 'npoSolidT', t: 'time', now: false, l: L('เวลา', 'Time') }, { k: 'npoSolidType', t: 'select', l: L('ชนิด', 'Type'), o: NPO_FOOD }] },
      { t: 'row', f: [{ k: 'npoClearD', t: 'date', l: L('ของเหลวใสครั้งสุดท้าย — วันที่', 'Last clear fluid — date') }, { k: 'npoClearT', t: 'time', now: false, l: L('เวลา', 'Time') }] },
      { t: 'calc', k: 'npoCalc', l: L('ระยะเวลางดจริง', 'Actual fasting interval'), f: (r, c) => NPO_calcHTML(r, c) },
      { k: 'npoCarb', t: 'yn', l: L('เครื่องดื่มคาร์โบไฮเดรตก่อนผ่าตัด', 'Carbohydrate drink before surgery'), o: YN(L('ไม่ได้ให้', 'Not given'), L('ให้', 'Given')), d: [{ k: 'npoCarbMl', t: 'num', l: L('ปริมาณ', 'Volume'), unit: 'mL' }],
        h: L('ASA 2023: ผู้ใหญ่ดื่มของเหลวใสที่มีคาร์โบไฮเดรตได้ถึง 2 ชม. ก่อนผ่าตัด (ราว 400 mL)', 'ASA 2023: adults should drink carbohydrate-containing clear liquids until 2 h before surgery (about 400 mL).') },
      { k: 'npoGum', t: 'yn', l: L('หมากฝรั่ง / ลูกอม ภายใน 2 ชม. ก่อนให้ยา', 'Chewing gum or sweets within 2 h of induction'), d: [{ k: 'npoGumOut', t: 'checks', l: '', o: [{ v: 'removed', th: 'คายออกแล้วก่อนให้ยาระงับความรู้สึก', en: 'Removed before induction' }] }],
        h: L('ราชวิทยาลัยฯ 2564: งดก่อน 2 ชม. — ถ้าเคี้ยว/อมจนถึงก่อนให้ยา ไม่ต้องเลื่อนผ่าตัด ให้คายออกก่อน', 'RCAT 2021: stop 2 h before — if used up to induction, do not postpone; remove it first.') },
      { k: 'npoRisk', t: 'checks', l: L('ปัจจัยเสี่ยงสำลักเพิ่มเติม (ราชวิทยาลัยฯ 2564)', 'Further aspiration risk factors (RCAT 2021)'), o: NPO_RISK, h: L('ปัจจัยที่ระบบพบจากบันทึกแสดงอยู่ด้านบนแล้ว เลือกเพิ่มเฉพาะที่ยังไม่ปรากฏ เช่น กลืนลำบาก ไส้เลื่อนกระบังลม', 'Factors found in the record are already shown above; tick only what is missing, e.g. dysphagia or hiatal hernia.') },
      { k: 'npoProph', t: 'checks', l: L('ยาป้องกันการสำลักที่ให้', 'Aspiration prophylaxis given'), o: [{ v: 'None', th: 'ไม่ได้ให้', en: 'None' }, 'H2 blocker', 'PPI', 'Non-particulate antacid'], h: L('ให้เฉพาะผู้ป่วยที่มีความเสี่ยง (ราชวิทยาลัยฯ 2564)', 'Only for at-risk patients (RCAT 2021).') },
      { k: 'npoVerified', t: 'yn', l: L('ยืนยันการงดน้ำและอาหารก่อนให้ยาระงับความรู้สึก', 'Fasting confirmed before induction'), o: YN(L('ยังไม่ได้ยืนยัน', 'Not yet'), L('ยืนยันแล้ว', 'Confirmed')) },
      { k: 'npoDecision', t: 'radio', l: L('ถ้างดไม่ครบตามกำหนด', 'If fasting is incomplete'), o: [{ v: 'proceed', th: 'ดำเนินการต่อ', en: 'Proceed' }, { v: 'delay', th: 'เลื่อนเวลา', en: 'Delay' }, { v: 'postpone', th: 'เลื่อน/งดผ่าตัด', en: 'Postpone surgery' }] },
      { k: 'npoDecisionTxt', t: 'text', l: L('เหตุผล และปริมาณที่รับประทาน', 'Reason, and amount taken'), w: r => !!r.npoDecision },
      { t: 'info', l: L('การเตรียมเลือด', 'Blood preparation'), src: 'Blood bank', f: (r, c) => bloodBlockV6(c) },
      { k: 'bloodTxt', t: 'text', l: L('ขอเตรียมเลือดเพิ่ม', 'Additional blood request'), ph: 'e.g. FFP 4 units' },
      { k: 'icu', t: 'yn', l: 'ICU / HDU / Ventilator booking', d: [DET('icuTxt')] },
      { k: 'consult', t: 'yn', l: L('ส่งปรึกษา', 'Consultation'), d: [DET('consultTxt', L('แผนก และคำตอบ', 'Service and reply'))] }
    ] };
