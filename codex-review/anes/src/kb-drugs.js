/* ---------- Drug catalogue (generic names) with evidence-based pre-op instruction ----------
   v3 (research report B, 12 Nov 2026): corrections B1–B26, reference labels, 111 added drugs, restart and other-guidance lines.
   D(g, c, s, r, ins, days, th, en, ref, x) → { g, c, s, r, ins, days, n, ref, ...x }. Optional x = { re: restart-after-surgery line,
   alt: other guidance, stated as a difference between named sources, sec: true when the default advice rests only on secondary
   summaries (primary text not opened) }. Where a Thai source exists (RCAT, Siriraj) its position is the default note. */
const INS = {
  cont: L('ทานต่อ รวมเช้าวันผ่าตัด', 'Continue incl. morning of surgery'),
  holdAM: L('งดเช้าวันผ่าตัด', 'Hold on morning of surgery'),
  hold24: L('งด 24 ชม. ก่อนผ่าตัด', 'Hold 24 h before surgery'),
  stop: L('หยุดก่อนผ่าตัด (ดูจำนวนวัน)', 'Stop before surgery (see days)'),
  reduce: L('ลดขนาด', 'Reduce dose'),
  nil: L('งดขณะ NPO', 'Omit while NPO'),
  bridge: L('Bridging ตามแพทย์ผู้รักษา', 'Bridge per treating physician'),
  discuss: L('ปรึกษาแพทย์เจ้าของไข้/สหสาขา', 'Discuss with treating team')
};
LISTS.medInstr = Object.entries(INS).map(([v, o]) => ({ v, th: o.th, en: o.en }));
LISTS.freq = ['OD', 'BID', 'TID', 'QID', 'HS', 'q4h', 'q6h', 'q8h', 'q12h', 'Weekly', 'Every 2 weeks', 'Monthly', 'Every 8 weeks', 'Every 6 months', 'PRN', 'Continuous'];
LISTS.route = ['PO', 'SL', 'SC', 'IM', 'IV', 'Inhaled', 'Transdermal', 'Topical', 'PR', 'Vaginal', 'Intranasal'];

/* Reference labels. A label names the source that really says it; ASRA 5th ed., ADA 2026 and most SPAQI statements were read through secondary summaries (rows marked sec). */
const R = {
  rcat: 'RCAT pre-anesthesia clinic guideline 2021', aha: 'AHA/ACC 2026', ada: 'ADA Standards of Care 2026 (Sec. 16)',
  glp: 'Multisociety GLP-1 RA guidance 2024 (ASA/AGA/ASMBS/ISPCOP/SAGES); UK consensus 2025; SPAQI 2025', si: 'Siriraj Hospital announcement 6/2569 (30 Jun 2026)',
  pause: 'PAUSE 2019 / CHEST 2022 / AHA/ACC 2026', asra: 'ASRA Pain Medicine antithrombotic guideline, 5th ed. (2025)', acr: 'ACR/AAHKS 2022',
  aagbi: 'Association of Anaesthetists/RCP/Society for Endocrinology 2020 (glucocorticoids)', bup: 'Multisociety buprenorphine guidance 2021 (ASRA/ASA/AAPM/ASAM/ASHP)',
  spaqi: 'SPAQI consensus statements 2021–2022', ukcpa: 'UKCPA Handbook of Perioperative Medicines', nice: 'NICE NG89 (2018, amended 2021)', herb: 'SPAQI 2021 (supplements); Siriraj Pharmacy herb list',
  chest: 'CHEST 2022', asra4: 'ASRA antithrombotic guideline, 4th ed. (2018; 5th-ed. value not verified)', canna: 'ASRA Pain Medicine cannabis guideline 2023',
  sisg: 'Siriraj SGLT2 inhibitor guideline (27 Dec 2022)', sirx: 'Siriraj Pharmacy list of drugs to stop before surgery (ed. 19 Oct 2026)', sih: 'Siriraj Pharmacy herb list',
  local: 'Local practice — no guideline opened'
};
const MED_SP = part => `${R.spaqi} (${part})`;
Object.assign(R, {
  spcv: MED_SP('cardiovascular 2022'), spen: MED_SP('endocrine/urologic 2021'), spgi: MED_SP('GI/pulmonary 2021'), sppsy: MED_SP('psychiatric 2022'), spneu: MED_SP('neurologic 2022'),
  sppain: MED_SP('analgesics 2021'), sprh: MED_SP('rheumatologic/HIV 2022'), spsup: MED_SP('supplements 2021'),
  bb: `${R.aha}; ${R.rcat}`, ras: `${R.rcat}; ${R.aha}`, asra2: `${R.asra} — block intervals from secondary summaries`, tx: `${R.acr} (SLE); transplant: unit protocol`
});
const D = (g, c, s, r, ins, days, th, en, ref, x) => ({ g, c, s, r, ins, days, n: L(th, en), ref, ...x });
const MED_SEC = { sec: true };

/* Restart-after-surgery lines (report section 4) */
const MED_RE = {
  doac: L('เริ่มยากลับวันที่ 1 หลังผ่าตัดที่เสี่ยงเลือดออกต่ำ/ปานกลาง หรือวันที่ 2–3 หลังผ่าตัดที่เสี่ยงสูง เมื่อห้ามเลือดได้ดีแล้ว ไม่ต้อง bridging; หลัง neuraxial: ยามื้อแรก ≥ 6 ชม. (prophylactic dose) หรือ ≥ 24 ชม. (treatment dose) หลังแทงเข็มหรือถอด catheter',
    'Restart on day +1 after low/moderate-bleeding-risk surgery and day +2–3 after high-risk surgery, once hemostasis is secure; no bridging; after a neuraxial block: first dose ≥ 6 h (prophylactic dose) or ≥ 24 h (treatment dose) after needle placement or catheter removal'),
  warf: L('เริ่มขนาดเดิมเย็นวันผ่าตัดหรือวันที่ 1 หลังผ่าตัด เมื่อห้ามเลือดได้ดีแล้ว; bridging หลังผ่าตัดเฉพาะผู้ที่เสี่ยงลิ่มเลือดสูง', 'Restart the usual dose on the evening of surgery or day +1 when hemostasis is secure; bridge after surgery only if thrombotic risk is high'),
  lmwh: L('เข็มถัดไป ≥ 4 ชม. หลังถอด catheter; treatment dose: 24 ชม. หลังผ่าตัดที่เสี่ยงเลือดออกต่ำ และ 48–72 ชม. หลังผ่าตัดที่เสี่ยงเลือดออกสูง', 'Next dose ≥ 4 h after catheter removal; treatment dose 24 h after low-bleeding-risk and 48–72 h after high-bleeding-risk surgery'),
  p2y: L('เริ่มยากลับภายใน 24 ชม. เมื่อห้ามเลือดได้ดี; หากให้ loading dose ให้รอ 6 ชม. หลังถอด catheter', 'Restart within 24 h when hemostasis allows; if a loading dose is given, wait 6 h after catheter removal'),
  sglt: L('เริ่มยากลับเมื่อกินและดื่มได้ตามปกติ (มักเป็น 24–48 ชม. หลังผ่าตัด); ผู้ป่วยใน: ต้องอาการคงที่และ capillary ketone < 0.6 mmol/L ด้วย', 'Restart when eating and drinking normally (usually 24–48 h after surgery); in-patients: also medically stable with capillary ketones < 0.6 mmol/L'),
  ras: L('เริ่มยากลับทันทีที่ความดันและปริมาณสารน้ำคงที่ ควรภายใน 48 ชม.; ตรวจ creatinine และ potassium', 'Restart as soon as BP and volume status are stable, ideally within 48 h; check creatinine and potassium'),
  metf: L('เริ่มยากลับเมื่อกินได้และ eGFR กลับเท่าเดิม; หลังได้ iodinated contrast ให้รอ 48 ชม. หาก eGFR 30–60; eGFR < 30: ปรึกษาทีมเบาหวาน', 'Restart when eating and eGFR is at baseline; wait 48 h after iodinated contrast if eGFR 30–60; eGFR < 30: diabetes team'),
  glpW: L('เริ่มยากลับเมื่อกินอาหารได้ตามปกติ; หากขาดยาเกิน 2 ครั้ง (2 สัปดาห์) ต้องปรับขนาดยาขึ้นใหม่', 'Resume when back on the usual diet; if more than two weekly doses were missed, re-titrate'),
  glpD: L('เริ่มยากลับเมื่อกินอาหารได้ตามปกติ', 'Resume when back on the usual diet'),
  su: L('เริ่มยากลับพร้อมอาหารมื้อแรกที่กินได้เต็มมื้อ (แนวปฏิบัติทั่วไป ไม่ได้มาจากแนวทางฉบับใด)', 'Restart with the first proper meal (usual practice, not from a guideline)'),
  basal: L('ผู้ป่วยเบาหวานชนิดที่ 1 ห้ามหยุด basal insulin; กลับไปใช้ขนาดเดิมเมื่อกินอาหารได้เต็มมื้อ (แนวปฏิบัติทั่วไป)', 'Basal insulin is never stopped in type 1 diabetes; return to the usual dose with the first proper meal (usual practice)'),
  bolus: L('เริ่มฉีดก่อนอาหารอีกครั้งเมื่อกินอาหารได้เต็มมื้อ (แนวปฏิบัติทั่วไป)', 'Restart with the first proper meal (usual practice)'),
  diur: L('เริ่มยากลับเมื่อสารน้ำในร่างกายสมดุลและดื่มน้ำได้; ตรวจ electrolyte', 'Restart when euvolemic and drinking; check electrolytes'),
  ster: L('หลังให้ hydrocortisone ครอบคลุมแล้ว ให้ยากินเดิมขนาด 2 เท่านาน 48 ชม. (ได้ถึง 1 สัปดาห์หลังผ่าตัดใหญ่) แล้วกลับสู่ขนาดเดิม', 'After the hydrocortisone cover, double the usual oral dose for 48 h (up to 1 week after major surgery), then return to baseline'),
  li: L('เริ่มยากลับในมื้อถัดไปตามกำหนด เมื่อการทำงานของไตคงที่และดื่มน้ำได้; ตรวจระดับยาและ electrolyte', 'Restart at the next due dose when renal function is stable and the patient is drinking; check level and electrolytes'),
  bio: L('เริ่มยากลับประมาณ 14 วันหลังผ่าตัด เมื่อแผลกำลังหาย ตัดไหมแล้ว และไม่มีการติดเชื้อ', 'Restart about 14 days after surgery when the wound is healing, sutures are out and there is no infection'),
  estro: L('เริ่มยากลับเมื่อเคลื่อนไหวได้เต็มที่แล้ว', 'Restart after full mobilization'),
  nalt: L('เริ่มยากลับได้เมื่อไม่ได้รับ opioid ครบ 3–7 วันแล้วเท่านั้น', 'Restart only after 3–7 opioid-free days'),
  mph: L('เริ่มยากลับวันที่ 1 หลังผ่าตัด', 'Restart on post-operative day 1'),
  pd: L('ให้ยามื้อแรกเร็วที่สุดหลังผ่าตัด; หากยังต้อง NPO ให้จัดหาทางให้ยาอื่นร่วมกับอายุรแพทย์ระบบประสาท', 'Give the first dose as soon as possible after surgery; if NPO persists, arrange an alternative route with neurology'),
  next: L('เริ่มยากลับในมื้อถัดไปตามกำหนด', 'Restart at the next due dose'),
  cath6: L('ให้ยามื้อแรก 6 ชม. หลังถอด catheter', 'First dose 6 h after catheter removal'),
  ufh: L('ให้ IV heparin ได้ไม่เร็วกว่า 1 ชม. หลังแทงเข็มหรือถอด catheter', 'IV heparin no sooner than 1 h after needle placement or catheter removal'),
  fonda: L('ถอด catheter ≥ 6 ชม. ก่อนให้ยาเข็มแรกหลังผ่าตัด', 'Remove any catheter ≥ 6 h before the first post-operative dose'),
  cloz: L('เริ่มยากลับในมื้อถัดไปหากความดันปกติ; หากขาดยาเกิน 48 ชม. ต้องให้จิตแพทย์ปรับขนาดยาขึ้นใหม่', 'Restart at the next dose if BP is normal; if more than 48 h are missed, psychiatry must re-titrate'),
  mtor: L('หากหยุดยา ให้เริ่มกลับเมื่อแผลหายดีแล้วเท่านั้น', 'If stopped, restart only after wound healing'),
  oral: L('เริ่มยากลับเมื่อกินทางปากได้', 'Restart with oral intake')
};

/* Other-guidance lines: the default note keeps the Thai position (or the report's default); these state how other named sources differ */
const MED_ALT = {
  glp: L('ให้ใช้ยาต่อแต่งดอาหารต่างกัน — Multisociety 2024 (ASA/AGA/ASMBS/ISPCOP/SAGES): liquid diet 24 ชม. เฉพาะกลุ่มเสี่ยงสูง (ช่วงปรับขนาดยา ขนาดยาสูง ยารายสัปดาห์ มีอาการทางเดินอาหาร); UK consensus 2025: งดอาหารตามมาตรฐาน ร่วมกับประเมินความเสี่ยงและ gastric ultrasound; ANZ 2025: clear fluid 24 ชม. แล้วงด 6 ชม. ทุกราย; สมาคมวิสัญญีแพทย์เกาหลี 2026: พิจารณา clear liquid 24 ชม. ส่วนแนวทางที่ให้หยุดยา — ESAIC 2025: ยารายสัปดาห์ ≥ 1 สัปดาห์ (2 สัปดาห์หากใช้รักษาโรคอ้วน) ยารายวันงดวันผ่าตัด; ERAS gynecologic oncology 2026: 1 สัปดาห์ (รายสัปดาห์) หรืองดวันผ่าตัด (รายวัน) แล้วเริ่มยากลับวันที่ 1 หลังผ่าตัด',
    'Continue the drug but fast differently — Multisociety 2024 (ASA/AGA/ASMBS/ISPCOP/SAGES): 24-h liquid diet only if high risk (dose escalation, higher dose, weekly dosing, GI symptoms); UK consensus 2025: standard fasting plus risk assessment and gastric ultrasound; ANZ 2025: 24-h clear fluids then a 6-h fast for everyone; Korean Society of Anesthesiologists 2026: consider 24-h clear liquids. Hold the drug instead — ESAIC 2025: weekly agents ≥ 1 week (2 weeks when used for obesity), daily agents on the day; ERAS gynecologic oncology 2026: 1 week (weekly) or the day of surgery (daily), restart on post-operative day 1'),
  sglt: L('UK consensus 2025 และ UKCPA: งดเฉพาะวันก่อนผ่าตัดและวันผ่าตัด; ANZ (ADS/ANZCA): งด 2 วันก่อนผ่าตัดและวันผ่าตัด (ผ่าตัดแบบวันเดียวกลับ: งดเฉพาะมื้อเช้า); SPAQI 2026: พิจารณาเป็นรายบุคคล — ทานต่อได้ในหัตถการเล็ก/สั้นแบบผู้ป่วยนอก และการผ่าตัดส่วนใหญ่ในผู้ที่ไม่เป็นเบาหวาน, หยุด 3 วัน (ertugliflozin 4 วัน) ในผู้ป่วยเบาหวานที่ผ่าตัดใหญ่หรือต้องงดอาหารนาน',
    'UK consensus 2025 and UKCPA: omit only the day before and the day of surgery; ANZ (ADS/ANZCA): 2 days before plus the day of surgery (day procedures: morning dose only); SPAQI 2026: individualize — continue for minor or short ambulatory procedures and for most surgery in people without diabetes, stop 3 days (ertugliflozin 4) for diabetes with major surgery or prolonged fasting'),
  ras: L('AHA/ACC 2026: HT ที่คุมได้ อาจงดยาทุกมื้อที่ถึงกำหนดใน 24 ชม. ก่อนผ่าตัด (2b) — ต่างจาก RCAT เฉพาะผู้ที่ทานยามื้อเย็น; SPAQI 2022 และ UKCPA: งดเฉพาะมื้อเช้าเช่นเดียวกับ RCAT', 'AHA/ACC 2026: for controlled hypertension, every dose due in the 24 h before surgery may be omitted (2b) — differs from RCAT only for evening dosing; SPAQI 2022 and UKCPA: morning dose only, as RCAT'),
  arni: L('SPAQI 2022: ให้งดมื้อเช้าวันผ่าตัด และปรึกษาแพทย์โรคหัวใจใน HFrEF ที่รุนแรง (AHA/ACC 2026: ทานต่อ)', 'SPAQI 2022: omit the dose on the morning of surgery and seek cardiology input in severe HFrEF (AHA/ACC 2026: continue)'),
  loop: L('UKCPA: ให้ทานต่อและตรวจ electrolyte; SPAQI 2022: งดเช่นเดียวกับ RCAT แต่ทานต่อได้ในผ่าตัดความเสี่ยงต่ำมากหรือเมื่อเสี่ยง volume overload', 'UKCPA: continue with electrolyte checks; SPAQI 2022: hold, as RCAT does, but continue for very-low-risk surgery or when volume overload is a risk'),
  thz: L('SPAQI 2022 และ UKCPA: ให้ทาน thiazide ต่อ (RCAT 2021: งดเช้าวันผ่าตัด)', 'SPAQI 2022 and UKCPA: continue thiazides (RCAT 2021: hold on the morning of surgery)'),
  mra: L('SPAQI 2022 และ UKCPA: ให้ทาน potassium-sparing diuretic ต่อ (RCAT 2021: งดเช้าวันผ่าตัด)', 'SPAQI 2022 and UKCPA: continue potassium-sparing diuretics (RCAT 2021: hold on the morning of surgery)'),
  metf: L('AHA/ACC 2026: การทาน metformin ต่อช่วงผ่าตัดถือว่าสมเหตุสมผล (2a); UKCPA (แนวปฏิบัติสหราชอาณาจักร): ทานต่อได้ในวันผ่าตัดหากไม่ได้ใช้สารทึบรังสีและงดอาหารเพียงมื้อเดียว (RCAT 2021 และ ADA: งดวันผ่าตัด)',
    'AHA/ACC 2026: continuing metformin peri-operatively is reasonable (2a); UKCPA (UK practice): continue on the day of surgery when no contrast is used and only one meal is missed (RCAT 2021 and ADA: hold on the day of surgery)'),
  li: L('SPAQI 2022: ให้หยุด 72 ชม. ก่อนผ่าตัดใหญ่; ESAIC 2018: ให้หยุด 72 ชม. ก่อนผ่าตัด (UKCPA: 24 ชม. ก่อนผ่าตัดใหญ่)', 'SPAQI 2022: stop 72 h before major surgery; ESAIC 2018: stop 72 h before surgery (UKCPA: 24 h before major surgery)'),
  maob: L('ESAIC 2018: ให้หยุด irreversible MAO inhibitor ≥ 2 สัปดาห์ก่อนผ่าตัดและเปลี่ยนเป็นชนิด reversible (UKCPA และ SPAQI: ทานต่อโดยมีข้อควรระวัง)', 'ESAIC 2018: stop irreversible MAO inhibitors ≥ 2 weeks before surgery and switch to a reversible one (UKCPA and SPAQI: continue with precautions)'),
  clopi: L('UKCPA: หยุด 7 วันก่อนผ่าตัดที่ไม่ใช่ผ่าตัดเล็ก (AHA/ACC 2026 และ CHEST 2022: 5 วัน)', 'UKCPA: stop 7 days before non-minor surgery (AHA/ACC 2026 and CHEST 2022: 5 days)'),
  ster: L('ACR/AAHKS 2022 (ผ่าตัดเปลี่ยนข้อในผู้ป่วยโรคข้อรูมาติก): ให้ยาขนาดประจำวันเดิมต่อ โดยไม่ให้ stress dose', 'ACR/AAHKS 2022 (arthroplasty in rheumatic disease): continue the usual daily dose rather than giving stress doses'),
  dpp4: L('แนวปฏิบัติสหราชอาณาจักร (CPOC): ทาน DPP-4 inhibitor ต่อได้ในวันผ่าตัด', 'UK practice (CPOC): DPP-4 inhibitors may be continued on the day of surgery'),
  ralox: L('UKCPA: หยุด 3 วันก่อนผ่าตัด (SPAQI 2021: ≥ 7 วัน)', 'UKCPA: stop 3 days before surgery (SPAQI 2021: ≥ 7 days)'),
  cloz: L('SPAQI 2022: ให้ทานยา antipsychotic ต่อ', 'SPAQI 2022: continue antipsychotics'),
  theo: L('UKCPA: ให้ทานต่อ (SPAQI 2021: งดวันผ่าตัด)', 'UKCPA: continue (SPAQI 2021: omit on the day of surgery)'),
  herb: L('ASRA ฉบับที่ 4 (2018): ไม่จำเป็นต้องหยุดสมุนไพรก่อนทำ neuraxial block', 'ASRA 4th ed. (2018): herbal products need not be stopped before neuraxial block')
};

/* Notes shared by a class: [th, en] */
const MED_GLP = L('งดอาหารตามประกาศศิริราช 6/2569 (ตรงกับ SPAQI 2025): งดอาหารแข็ง 24 ชม. ก่อนระงับความรู้สึก ดื่มได้เฉพาะ clear liquid (ชนิดมีน้ำตาลได้ถึง 8 ชม. ชนิดอื่นได้ถึง 4 ชม. ก่อนระงับความรู้สึก); มีอาการทางเดินอาหารชัดเจน: เลื่อนผ่าตัด elective; ไม่ได้งดอาหารตามนี้: ตรวจ gastric ultrasound หรือดูแลแบบ full stomach',
  'fasting per Siriraj announcement 6/2569 (same as SPAQI 2025): no solid food for 24 h before anesthesia, clear liquids only (sugary drinks until 8 h, other clear liquids until 4 h before); significant GI symptoms: postpone elective surgery; diet not followed: gastric ultrasound or full-stomach precautions');
const MED_N = {
  ras: ['HT ที่คุมความดันได้: งดยามื้อเช้าวันผ่าตัด (RCAT 2021) — หากทานมาแล้วผ่าตัดได้ ความดันต่ำระหว่างผ่าตัดพบมากขึ้นแต่ภาวะแทรกซ้อนไม่เพิ่ม; HFrEF: ทานต่อ (AHA/ACC 2026, 2a)',
    'Hypertension with controlled BP: omit the dose on the morning of surgery (RCAT 2021) — if taken, proceed and expect more intra-operative hypotension but no more complications; HFrEF: continue (AHA/ACC 2026, 2a)'],
  sglt: n => [`หยุด ${n} วันก่อนผ่าตัด (COR 1) เพื่อป้องกัน euglycemic ketoacidosis และหยุดเมื่อเริ่มอาหารพลังงานต่ำมากหรืออาหารเตรียมผ่าตัด bariatric; หากไม่ได้หยุดยา: เลื่อนผ่าตัดเฉพาะเมื่อคาดว่าหลังผ่าตัดต้องงดอาหาร > 48 ชม. กรณีอื่นผ่าตัดได้โดยเฝ้าระวัง ketone/blood gas`,
    `Stop ${n} days before surgery (COR 1) to prevent euglycemic ketoacidosis, and stop when a very-low-calorie or bariatric diet starts; if not stopped, postpone only when post-operative fasting > 48 h is expected, otherwise proceed with ketone/blood-gas vigilance`],
  glpW: [`ใช้ยาต่อ — การหยุดยา 1 สัปดาห์ไม่ทำให้ gastric emptying กลับเป็นปกติ; ${MED_GLP.th}`, `Continue — stopping for 1 week does not normalize gastric emptying; ${MED_GLP.en}`],
  glpD: [`ใช้ยาต่อ (งดมื้อเช้าวันผ่าตัดได้); ${MED_GLP.th}`, `Continue (the dose on the morning of surgery may be omitted); ${MED_GLP.en}`],
  doac: (th, en) => [`หยุด 1 วันก่อนผ่าตัดที่เสี่ยงเลือดออกต่ำ/ปานกลาง และ 2 วันก่อนผ่าตัดที่เสี่ยงสูง (เพิ่มอีก 1 วันหาก CrCl < 30); neuraxial หรือ deep block: ${th}; ไม่ต้อง bridging`,
    `Omit 1 day before low/moderate-bleeding-risk surgery and 2 days before high-risk surgery (add 1 day if CrCl < 30); neuraxial or deep block: ${en}; no bridging`],
  dpp4: ['งดเช้าวันผ่าตัด (ความเสี่ยง hypoglycemia ต่ำ)', 'Hold on the morning of surgery (low hypoglycemia risk)'],
  combo: ['ลดขนาดแบบ basal insulin (75–80%) ร่วมกับข้อควรระวังเรื่องการงดอาหารของ GLP-1 RA (งดอาหารแข็ง 24 ชม.) — ประยุกต์จากคำแนะนำของยาแต่ละชนิด ยังไม่มีแนวทางเฉพาะสำหรับยาผสม',
    'Apply the basal-insulin reduction (75–80%) and the GLP-1 RA fasting precautions (no solid food for 24 h) — extrapolated from the two component rules; no guidance specific to the combination'],
  bolus: ['งดขณะ NPO ใช้เฉพาะเป็น correction dose', 'Omit while NPO; use for correction only'],
  lmwh: ['เช่นเดียวกับ enoxaparin: prophylactic dose เข็มสุดท้าย 12 ชม. และ treatment dose 24 ชม. ก่อนทำ block หรือผ่าตัด', 'As enoxaparin: prophylactic dose 12 h, treatment dose 24 h before block or surgery'],
  chei: ['ทานต่อ; ยืดฤทธิ์ suxamethonium อาจดื้อต่อ non-depolarizing NMB และลดผลของ neostigmine — ติดตาม TOF และพิจารณา sugammadex', 'Continue; prolongs suxamethonium, may resist non-depolarizing block and blunt neostigmine — monitor TOF, consider sugammadex'],
  da: ['ให้ยาได้จนถึงก่อน induction โดยจิบน้ำเล็กน้อย; หลีกเลี่ยง prochlorperazine และ droperidol; หากต้อง NPO นานให้วางแผนให้ยาทางอื่น', 'Give up to induction with a sip of water; avoid prochlorperazine and droperidol; plan another route if NPO is prolonged'],
  mtor: ['ยารบกวนการหายของแผล — วางแผนร่วมกับทีมปลูกถ่ายอวัยวะหรือทีมมะเร็งตั้งแต่เนิ่น ๆ', 'Impairs wound healing — agree a plan with the transplant or oncology team early'],
  jak: ['หยุด 3 วันก่อนผ่าตัด (ผ่าตัดในวันที่ 4)', 'Stop 3 days before surgery (operate on day 4)'],
  pcsk9: ['ไม่พบแนวทางช่วงผ่าตัดสำหรับยานี้; ฉีดตามกำหนดเดิมทุก 2–4 สัปดาห์', 'No peri-operative guidance found; keep the usual 2–4-weekly schedule'],
  tb: ['ทานต่ออย่าให้ขาดยา', 'Continue without gaps'],
  supp14: ['หยุดก่อนผ่าตัด; รายการของศิริราชระบุไม่ตรงกัน (48 ชม. กับ 14 วัน) — ใช้ 14 วันเป็นค่าที่ปลอดภัย', 'Stop before surgery; the Siriraj list is internally inconsistent (48 h vs 14 days) — 14 days is the safe default'],
  suppOk: ['ทานได้จนถึงวันผ่าตัด', 'May be taken up to surgery']
};
const MED_RAS = ['holdAM', 0];                                  // default key for ACEI/ARB: Thai-first (RCAT 2021 morning-of-surgery rule); the AHA/ACC 24-h option is shown as other guidance
const MED_X = {
  ras: { re: MED_RE.ras, alt: MED_ALT.ras }, sglt: { re: MED_RE.sglt, alt: MED_ALT.sglt }, glpW: { re: MED_RE.glpW, alt: MED_ALT.glp }, glpD: { re: MED_RE.glpD, alt: MED_ALT.glp },
  dpp4: { sec: true, alt: MED_ALT.dpp4 }, basal: { sec: true, re: MED_RE.basal }, bolus: { sec: true, re: MED_RE.bolus }, bio: { sec: true, re: MED_RE.bio }, herb: { alt: MED_ALT.herb }
};

const DRUGS = [
  // Cardiovascular — blood pressure and heart failure
  D('Amlodipine', 'CCB', ['5 mg', '10 mg'], 'PO', 'cont', 0, 'CCB ทานต่อถึงเช้าวันผ่าตัด', 'Continue CCB through the morning of surgery', R.rcat),
  D('Nifedipine (SR)', 'CCB', ['20 mg', '30 mg', '60 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.rcat),
  D('Diltiazem', 'CCB', ['60 mg', '120 mg'], 'PO', 'cont', 0, 'ทานต่อ ระวัง bradycardia ร่วมกับ beta-blocker', 'Continue; watch bradycardia with beta-blockers', R.rcat),
  D('Verapamil', 'CCB', ['40 mg', '80 mg', '240 mg SR'], 'PO', 'cont', 0, 'ทานต่อ; เสริมฤทธิ์ bradycardia และ AV block กับ beta-blocker', 'Continue; additive bradycardia and AV block with beta-blockers', `${R.rcat}; ${R.spcv}`),
  D('Atenolol', 'Beta-blocker', ['25 mg', '50 mg', '100 mg'], 'PO', 'cont', 0, 'ห้ามหยุด beta-blocker (COR 1); ห้ามเริ่มยาใหม่ในวันผ่าตัด (COR 3: harm)', 'Do not stop (COR 1); never start on the day of surgery (COR 3: harm)', R.bb),
  D('Bisoprolol', 'Beta-blocker', ['1.25 mg', '2.5 mg', '5 mg', '10 mg'], 'PO', 'cont', 0, 'ห้ามหยุด beta-blocker (COR 1)', 'Continue beta-blocker (COR 1)', R.bb),
  D('Metoprolol', 'Beta-blocker', ['25 mg', '50 mg', '100 mg'], 'PO', 'cont', 0, 'ห้ามหยุด beta-blocker (COR 1)', 'Continue beta-blocker (COR 1)', R.bb),
  D('Carvedilol', 'Beta-blocker', ['3.125 mg', '6.25 mg', '12.5 mg', '25 mg'], 'PO', 'cont', 0, 'ทานต่อ (GDMT ของ HFrEF)', 'Continue (HFrEF GDMT)', R.bb),
  D('Propranolol', 'Beta-blocker', ['10 mg', '40 mg'], 'PO', 'cont', 0, 'ทานต่อ (รวม portal hypertension)', 'Continue (incl. portal hypertension)', R.bb),
  D('Nebivolol', 'Beta-blocker', ['5 mg'], 'PO', 'cont', 0, 'ทานต่อ beta-blocker (COR 1); ห้ามเริ่มยาใหม่ในวันผ่าตัด', 'Continue beta-blocker (COR 1); never start on the day of surgery', R.bb),
  D('Enalapril', 'ACE inhibitor', ['5 mg', '10 mg', '20 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Lisinopril', 'ACE inhibitor', ['5 mg', '10 mg', '20 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Ramipril', 'ACE inhibitor', ['2.5 mg', '5 mg', '10 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Perindopril', 'ACE inhibitor', ['4 mg (erbumine)', '8 mg (erbumine)', '5 mg (arginine)', '10 mg (arginine)'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Captopril', 'ACE inhibitor', ['12.5 mg', '25 mg', '50 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Losartan', 'ARB', ['25 mg', '50 mg', '100 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Valsartan', 'ARB', ['80 mg', '160 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Telmisartan', 'ARB', ['40 mg', '80 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Candesartan', 'ARB', ['8 mg', '16 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Irbesartan', 'ARB', ['150 mg', '300 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Azilsartan', 'ARB', ['40 mg', '80 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Olmesartan', 'ARB', ['20 mg', '40 mg'], 'PO', ...MED_RAS, ...MED_N.ras, R.ras, MED_X.ras),
  D('Sacubitril/valsartan', 'ARNI', ['50 mg', '100 mg', '200 mg'], 'PO', 'cont', 0, 'HFrEF: ทานต่อ (2a) และเตรียมรับมือความดันต่ำ; หากความดันต่ำอยู่เดิมให้ตัดสินใจร่วมกับแพทย์โรคหัวใจ', 'HFrEF: continue (2a) and expect hypotension; decide with cardiology if BP is low', R.aha, { alt: MED_ALT.arni }),
  D('Furosemide', 'Diuretic', ['20 mg', '40 mg', '500 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด (ทานต่อหากเสี่ยง volume overload); ตรวจ K และ Mg', 'Hold on the morning of surgery (continue if volume overload is a risk); check K and Mg', R.rcat, { re: MED_RE.diur, alt: MED_ALT.loop }),
  D('Hydrochlorothiazide', 'Diuretic', ['12.5 mg', '25 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด (RCAT 2021); ตรวจ Na และ K', 'Hold on the morning of surgery (RCAT 2021); check Na and K', R.rcat, { re: MED_RE.diur, alt: MED_ALT.thz }),
  D('Spironolactone', 'MRA', ['25 mg', '50 mg', '100 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด (RCAT 2021); HFrEF: พิจารณาทานต่อร่วมกับแพทย์โรคหัวใจ; ตรวจ K', 'Hold on the morning of surgery (RCAT 2021); HFrEF: consider continuing with cardiology; check K', R.rcat, { re: MED_RE.diur, alt: MED_ALT.mra }),
  D('Hydralazine', 'Vasodilator', ['25 mg', '50 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', `${R.aha}; ${R.spcv}`),
  D('Doxazosin', 'Alpha-blocker', ['2 mg', '4 mg'], 'PO', 'cont', 0, 'ทานต่อ ระวังความดันต่ำท่ายืน', 'Continue; orthostatic hypotension', `${R.aha}; ${R.spcv}`),
  D('Clonidine', 'Alpha-2 agonist', ['0.15 mg'], 'PO', 'cont', 0, 'ห้ามหยุด (rebound hypertension); ห้ามเริ่มยาใหม่ก่อนผ่าตัด (COR 3: no benefit)', 'Do not stop (rebound HTN); do not start pre-op (COR 3: no benefit)', `${R.aha}; ${R.spcv}`),
  // Cardiovascular — angina, rhythm, lipids
  D('Isosorbide mononitrate', 'Nitrate', ['20 mg', '60 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spcv),
  D('Isosorbide dinitrate', 'Nitrate', ['5 mg SL', '10 mg', '20 mg'], 'PO', 'cont', 0, 'ทานต่อ; หาก angina เพิ่งเกิดหรือถี่ขึ้น/รุนแรงขึ้น ควรเลื่อนผ่าตัด', 'Continue; recent or escalating angina means surgery should be deferred', R.spcv),
  D('Nicorandil', 'Antianginal', ['5 mg', '10 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.ukcpa, { re: MED_RE.next }),
  D('Ranolazine', 'Antianginal', ['500 mg', '1000 mg'], 'PO', 'cont', 0, 'ทานต่อ (ทำให้ QT ยาว — ทบทวนยาอื่นที่ทำให้ QT ยาว)', 'Continue (QT prolongation — review other QT-prolonging drugs)', R.spcv),
  D('Ivabradine', 'Other CV', ['5 mg', '7.5 mg'], 'PO', 'cont', 0, 'ทานต่อ (GDMT)', 'Continue (GDMT)', R.ukcpa),
  D('Digoxin', 'Other CV', ['0.125 mg', '0.25 mg'], 'PO', 'cont', 0, 'ทานต่อ ตรวจ K และระดับยาหากสงสัยพิษ', 'Continue; check K', R.spcv),
  D('Amiodarone', 'Antiarrhythmic', ['200 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spcv),
  D('Atorvastatin', 'Statin', ['10 mg', '20 mg', '40 mg', '80 mg'], 'PO', 'cont', 0, 'ทานต่อ (COR 1)', 'Continue (COR 1)', R.aha),
  D('Simvastatin', 'Statin', ['10 mg', '20 mg', '40 mg'], 'PO', 'cont', 0, 'ทานต่อ (COR 1)', 'Continue (COR 1)', R.aha),
  D('Rosuvastatin', 'Statin', ['5 mg', '10 mg', '20 mg'], 'PO', 'cont', 0, 'ทานต่อ (COR 1)', 'Continue (COR 1)', R.aha),
  D('Ezetimibe', 'Lipid-lowering', ['10 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.ukcpa),
  D('Fenofibrate', 'Lipid-lowering', ['145 mg', '160 mg', '200 mg'], 'PO', 'cont', 0, 'ทานต่อ; ตรวจการทำงานของไตและตับหลังผ่าตัด', 'Continue; check renal and liver function after surgery', R.ukcpa),
  D('Gemfibrozil', 'Lipid-lowering', ['300 mg', '600 mg'], 'PO', 'cont', 0, 'ทานต่อ (ใช้หลักเดียวกับยากลุ่ม fibrate)', 'Continue (fibrate class rule)', `${R.ukcpa} (fibrate class rule)`),
  D('Evolocumab', 'Lipid-lowering', ['140 mg'], 'SC', 'cont', 0, ...MED_N.pcsk9, R.local),
  D('Alirocumab', 'Lipid-lowering', ['75 mg', '150 mg'], 'SC', 'cont', 0, ...MED_N.pcsk9, R.local),
  // Antithrombotics
  D('Aspirin', 'Antiplatelet', ['81 mg', '100 mg', '300 mg'], 'PO', 'discuss', 7, 'มี stent: ทานต่อ (COR 1); secondary prevention: ทานต่อหากความเสี่ยงหัวใจ > เลือดออก (2b); primary prevention: หยุด 4–5 วัน (ยกเว้น carotid surgery); closed-space (สมอง ไขสันหลัง ตาส่วนหลัง): หยุด 7 วัน', 'Stent: continue (COR 1); secondary prevention: continue if cardiac > bleeding risk (2b); primary prevention: stop 4–5 days (except carotid surgery); closed-space surgery: stop 7 days', R.aha),
  D('Clopidogrel', 'P2Y12 inhibitor', ['75 mg'], 'PO', 'stop', 5, 'หยุด 5 วันก่อนผ่าตัด (5–7 วันก่อน neuraxial หรือ deep block); ถ้า BMS < 30 วัน หรือ DES < 3 เดือน และเลื่อนผ่าตัดไม่ได้ ให้คง DAPT (COR 1)', 'Stop 5 days before surgery (5–7 days before neuraxial or deep block); keep DAPT if BMS < 30 days or DES < 3 months and surgery cannot wait (COR 1)', `${R.aha}; ${R.chest}; ${R.asra2}`, { re: MED_RE.p2y, alt: MED_ALT.clopi }),
  D('Ticagrelor', 'P2Y12 inhibitor', ['60 mg', '90 mg'], 'PO', 'stop', 3, 'หยุด 3–5 วันก่อนผ่าตัด; 5 วันก่อน neuraxial หรือ deep block; ถ้ามี stent ให้คง aspirin ไว้', 'Stop 3–5 days before surgery; 5 days before neuraxial or deep block; keep aspirin if stented', `${R.aha}; ${R.chest}; ${R.asra2}`, { re: MED_RE.p2y }),
  D('Prasugrel', 'P2Y12 inhibitor', ['5 mg', '10 mg'], 'PO', 'stop', 7, 'หยุด 7 วันก่อนผ่าตัด (7–10 วันก่อน neuraxial หรือ deep block)', 'Stop 7 days before surgery (7–10 days before neuraxial or deep block)', `${R.aha}; ${R.chest}; ${R.asra2}`, { re: MED_RE.p2y }),
  D('Ticlopidine', 'P2Y12 inhibitor', ['250 mg'], 'PO', 'stop', 10, 'หยุด 10 วันก่อน neuraxial block หรือผ่าตัดที่เสี่ยงเลือดออก (ปัจจุบันใช้น้อย)', 'Stop 10 days before neuraxial block or bleeding-risk surgery (rarely used now)', R.asra4, { sec: true, re: MED_RE.p2y }),
  D('Cilostazol', 'Antiplatelet', ['50 mg', '100 mg'], 'PO', 'stop', 2, 'หยุด 2 วันก่อน neuraxial หรือ deep block หรือผ่าตัดที่เสี่ยงเลือดออก', 'Stop 2 days before neuraxial or deep block or bleeding-risk surgery', R.asra4, { sec: true, re: MED_RE.cath6 }),
  D('Dipyridamole', 'Antiplatelet', ['75 mg', '200 mg MR'], 'PO', 'cont', 0, 'ทานต่อ; พิจารณางดตั้งแต่วันก่อนผ่าตัดที่เสี่ยงเลือดออกสูง และงด 24 ชม. ก่อน neuraxial block', 'Continue; consider omitting from the day before high-bleeding-risk surgery and 24 h before neuraxial block', `${R.ukcpa}; ${R.asra4}`),
  D('Warfarin', 'Vitamin K antagonist', ['1 mg', '2 mg', '3 mg', '5 mg'], 'PO', 'stop', 5, 'หยุดตั้งแต่ 5 วันก่อนผ่าตัด; INR ≤ 1.4 ในวันผ่าตัด, neuraxial หรือ deep block ต้อง INR ปกติ และ INR < 1.5 ก่อนถอด catheter; bridging เฉพาะผู้ที่เสี่ยงลิ่มเลือดสูง — mechanical mitral valve, LV thrombus < 3 เดือน, AF ที่เพิ่งมี stroke (2a); bridging เป็นกิจวัตรเป็นอันตราย (3)', 'Omit from day −5; INR ≤ 1.4 on the day of surgery, normal INR for neuraxial or deep block and < 1.5 to remove a catheter; bridge only for high thrombotic risk — mechanical mitral valve, LV thrombus < 3 months, AF with recent stroke (2a); routine bridging is harmful (3)', `${R.aha}; ${R.ukcpa}; ${R.asra2}`, { re: MED_RE.warf }),
  D('Apixaban', 'DOAC (Xa inhibitor)', ['2.5 mg', '5 mg'], 'PO', 'stop', 2, ...MED_N.doac('≥ 72 ชม. หลัง treatment dose, ≥ 36 ชม. หลัง prophylactic dose 2.5 mg bid (2.5 mg bid ที่ลดขนาดเพื่อรักษา AF นับเป็น treatment dose: 72 ชม.)', '≥ 72 h after treatment doses, ≥ 36 h after prophylactic 2.5 mg bid (2.5 mg bid as a dose-reduced AF regimen counts as a treatment dose: 72 h)'), `${R.pause}; ${R.asra2}`, { re: MED_RE.doac }),
  D('Rivaroxaban', 'DOAC (Xa inhibitor)', ['2.5 mg', '10 mg', '15 mg', '20 mg'], 'PO', 'stop', 2, ...MED_N.doac('≥ 72 ชม. หลัง treatment dose, ≥ 24 ชม. หลัง prophylactic dose ≤ 10 mg/วัน (30 ชม. หาก CrCl < 30)', '≥ 72 h after treatment doses, ≥ 24 h after prophylactic ≤ 10 mg/day (30 h if CrCl < 30)'), `${R.pause}; ${R.asra2}`, { re: MED_RE.doac }),
  D('Edoxaban', 'DOAC (Xa inhibitor)', ['30 mg', '60 mg'], 'PO', 'stop', 2, ...MED_N.doac('≥ 72 ชม. (ขนาด 30 และ 60 mg เป็น treatment regimen)', '≥ 72 h (30 mg and 60 mg are treatment regimens)'), `${R.pause}; ${R.asra2}`, { re: MED_RE.doac }),
  D('Dabigatran', 'DOAC (thrombin inhibitor)', ['75 mg', '110 mg', '150 mg'], 'PO', 'stop', 2, 'CrCl ≥ 50: หยุด 1 วัน (เสี่ยงเลือดออกต่ำ/ปานกลาง) หรือ 2 วัน (เสี่ยงสูง); CrCl < 50: 2 วัน หรือ 4 วัน; neuraxial หรือ deep block: ≥ 72 ชม. หาก CrCl ≥ 50, ≥ 120 ชม. หาก CrCl 30–49, หลีกเลี่ยงหาก CrCl < 30', 'CrCl ≥ 50: 1 day (low/moderate bleeding risk) or 2 days (high); CrCl < 50: 2 or 4 days; neuraxial or deep block: ≥ 72 h if CrCl ≥ 50, ≥ 120 h if CrCl 30–49, avoid if CrCl < 30', `${R.pause}; ${R.asra2}`, { re: MED_RE.doac }),
  D('Enoxaparin', 'LMWH', ['40 mg', '60 mg', '80 mg'], 'SC', 'stop', 1, 'Prophylactic dose (40 mg วันละครั้ง หรือ 30 mg วันละ 2 ครั้ง): เข็มสุดท้าย ≥ 12 ชม. ก่อน neuraxial หรือ deep block; treatment dose (1 mg/kg วันละ 2 ครั้ง หรือ 1.5 mg/kg วันละครั้ง): ≥ 24 ชม. ก่อนผ่าตัดหรือทำ block', 'Prophylactic dose (40 mg od or 30 mg bid): last dose ≥ 12 h before neuraxial or deep block; treatment dose (1 mg/kg bid or 1.5 mg/kg od): ≥ 24 h before surgery or block', `${R.asra}; ${R.chest}`, { sec: true, re: MED_RE.lmwh }),
  D('Tinzaparin', 'LMWH', ['10,000 IU/mL'], 'SC', 'stop', 1, ...MED_N.lmwh, R.asra, { sec: true, re: MED_RE.lmwh }),
  D('Bemiparin', 'LMWH', ['3,500–10,000 IU'], 'SC', 'stop', 1, ...MED_N.lmwh, R.asra, { sec: true, re: MED_RE.lmwh }),
  D('Heparin (unfractionated)', 'Heparin', ['5,000 U', 'IV infusion'], 'SC', 'discuss', 0, 'SC 5,000 U วันละ 2–3 ครั้ง: เข็มสุดท้าย 4–6 ชม. ก่อน neuraxial หรือ deep block (12–24 ชม. หากใช้ขนาด SC สูงกว่านี้); IV infusion: หยุด 4–6 ชม. ก่อนทำ และยืนยันว่า aPTT ปกติ', 'SC 5,000 U bid/tid: last dose 4–6 h before neuraxial or deep block (12–24 h after higher SC doses); IV infusion: stop 4–6 h before and confirm a normal aPTT', R.asra, { sec: true, re: MED_RE.ufh }),
  D('Fondaparinux', 'Fondaparinux (factor Xa inhibitor)', ['2.5 mg/0.5 mL', '7.5 mg'], 'SC', 'discuss', 0, 'ยาออกฤทธิ์นาน — ระยะห่างก่อนผ่าตัดหรือ neuraxial block ยังไม่ได้ตรวจสอบกับแนวทางในการทบทวนครั้งนี้; ตัดสินใจร่วมกับอายุรแพทย์โรคเลือด', 'Long-acting — the interval before surgery or neuraxial block was not verified in this review; decide with hematology', R.asra4, { sec: true, re: MED_RE.fonda }),
  // Diabetes
  D('Metformin', 'Biguanide', ['500 mg', '850 mg', '1000 mg'], 'PO', 'holdAM', 0, 'งดยาวันผ่าตัด', 'Hold on the day of surgery', `${R.rcat}; ${R.ada}`, { re: MED_RE.metf, alt: MED_ALT.metf }),
  D('Glipizide', 'Sulfonylurea', ['5 mg', '10 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด (เสี่ยง hypoglycemia)', 'Hold on morning of surgery (hypoglycemia)', R.rcat, { re: MED_RE.su }),
  D('Gliclazide', 'Sulfonylurea', ['30 mg MR', '60 mg MR', '80 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด', 'Hold on morning of surgery', R.rcat, { re: MED_RE.su }),
  D('Glimepiride', 'Sulfonylurea', ['1 mg', '2 mg', '4 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด', 'Hold on morning of surgery', R.rcat, { re: MED_RE.su }),
  D('Pioglitazone', 'Thiazolidinedione', ['15 mg', '30 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด', 'Hold on morning of surgery', R.ada, MED_SEC),
  D('Sitagliptin', 'DPP-4 inhibitor', ['50 mg', '100 mg'], 'PO', 'holdAM', 0, ...MED_N.dpp4, R.ada, MED_X.dpp4),
  D('Linagliptin', 'DPP-4 inhibitor', ['5 mg'], 'PO', 'holdAM', 0, ...MED_N.dpp4, R.ada, MED_X.dpp4),
  D('Vildagliptin', 'DPP-4 inhibitor', ['50 mg'], 'PO', 'holdAM', 0, ...MED_N.dpp4, R.ada, MED_X.dpp4),
  D('Alogliptin', 'DPP-4 inhibitor', ['6.25 mg', '12.5 mg', '25 mg'], 'PO', 'holdAM', 0, ...MED_N.dpp4, R.ada, MED_X.dpp4),
  D('Saxagliptin', 'DPP-4 inhibitor', ['2.5 mg', '5 mg'], 'PO', 'holdAM', 0, ...MED_N.dpp4, R.ada, MED_X.dpp4),
  D('Acarbose', 'Alpha-glucosidase inhibitor', ['50 mg', '100 mg'], 'PO', 'holdAM', 0, 'งดขณะงดอาหาร — ยาออกฤทธิ์เฉพาะเมื่อทานพร้อมอาหาร', 'Omit while fasting — works only with meals', `${R.spen}; ${R.ada}`, MED_SEC),
  D('Repaglinide', 'Meglitinide', ['0.5 mg', '1 mg', '2 mg'], 'PO', 'holdAM', 0, 'งดขณะงดอาหาร (เสี่ยง hypoglycemia)', 'Omit while fasting (hypoglycemia)', `${R.spen}; ${R.ada}`, MED_SEC),
  D('Empagliflozin', 'SGLT2 inhibitor', ['10 mg', '25 mg'], 'PO', 'stop', 3, ...MED_N.sglt(3), `${R.aha}; ${R.sisg}`, MED_X.sglt),
  D('Dapagliflozin', 'SGLT2 inhibitor', ['5 mg', '10 mg'], 'PO', 'stop', 3, ...MED_N.sglt(3), `${R.aha}; ${R.sisg}`, MED_X.sglt),
  D('Canagliflozin', 'SGLT2 inhibitor', ['100 mg', '300 mg'], 'PO', 'stop', 3, ...MED_N.sglt(3), `${R.aha}; ${R.sisg}`, MED_X.sglt),
  D('Ertugliflozin', 'SGLT2 inhibitor', ['5 mg', '15 mg'], 'PO', 'stop', 4, ...MED_N.sglt(4), R.aha, MED_X.sglt),
  D('Luseogliflozin', 'SGLT2 inhibitor', ['2.5 mg', '5 mg'], 'PO', 'stop', 3, 'หยุดอย่างน้อย 3 วันก่อนผ่าตัด (ป้องกัน euglycemic ketoacidosis)', 'Stop at least 3 days before surgery (euglycemic ketoacidosis)', `${R.sisg}; ${R.sirx}`, MED_X.sglt),
  D('Liraglutide', 'GLP-1 RA (daily)', ['0.6 mg', '1.2 mg', '1.8 mg', '3 mg'], 'SC', 'cont', 0, ...MED_N.glpD, `${R.si}; ${R.glp}`, MED_X.glpD),
  D('Semaglutide (weekly injection)', 'GLP-1 RA (weekly)', ['0.25 mg', '0.5 mg', '1 mg', '1.7 mg', '2 mg', '2.4 mg'], 'SC', 'cont', 0, ...MED_N.glpW, `${R.si}; ${R.glp}`, MED_X.glpW),
  D('Semaglutide (oral)', 'GLP-1 RA (daily)', ['3 mg', '7 mg', '14 mg'], 'PO', 'cont', 0, ...MED_N.glpD, `${R.si}; ${R.glp}`, MED_X.glpD),
  D('Dulaglutide', 'GLP-1 RA (weekly)', ['0.75 mg', '1.5 mg', '3 mg', '4.5 mg'], 'SC', 'cont', 0, ...MED_N.glpW, `${R.si}; ${R.glp}`, MED_X.glpW),
  D('Tirzepatide', 'GIP/GLP-1 RA (weekly)', ['2.5 mg', '5 mg', '10 mg', '15 mg'], 'SC', 'cont', 0, ...MED_N.glpW, `${R.si}; ${R.glp}`, MED_X.glpW),
  D('Insulin glargine', 'Basal insulin', ['units'], 'SC', 'reduce', 0, 'ให้ 75–80% ของขนาดปกติในคืนก่อนผ่าตัด', 'Give 75–80% of usual dose the evening before', R.ada, MED_X.basal),
  D('Insulin detemir', 'Basal insulin', ['units'], 'SC', 'reduce', 0, 'ให้ 75–80% ของขนาดปกติ ในคืนก่อนผ่าตัดหรือเช้าวันผ่าตัด', 'Give 75–80% of the usual dose the evening before or the morning of surgery', `${R.ada}; ${R.spen}`, MED_X.basal),
  D('Insulin degludec', 'Basal insulin', ['units'], 'SC', 'reduce', 0, 'ให้ 75–80% ของขนาดปกติ; ยาออกฤทธิ์ยาวมาก — เฝ้าระวัง hypoglycemia ที่เกิดช้า', 'Give 75–80% of the usual dose; ultra-long action — watch for late hypoglycemia', `${R.ada}; ${R.spen}`, MED_X.basal),
  D('Insulin NPH', 'Intermediate insulin', ['units'], 'SC', 'reduce', 0, 'ให้ 50% ของขนาดเช้า วันผ่าตัด + เจาะ DTX', '50% of morning dose on day of surgery with glucose checks', R.ada, MED_X.basal),
  D('Premixed insulin 70/30', 'Premixed insulin', ['units'], 'SC', 'reduce', 0, 'ให้ 50% ของขนาดเช้า (ส่วน NPH) หรือเปลี่ยนเป็น basal ร่วมกับทีมเบาหวาน', '50% of morning dose or convert to basal with diabetes team', R.ada, MED_X.basal),
  D('Insulin aspart', 'Rapid-acting insulin', ['units'], 'SC', 'nil', 0, 'งดขณะ NPO ใช้ correction scale', 'Omit while NPO; use correction scale', R.ada, MED_X.bolus),
  D('Insulin lispro', 'Rapid-acting insulin', ['units'], 'SC', 'nil', 0, ...MED_N.bolus, R.spen, MED_X.bolus),
  D('Insulin glulisine', 'Rapid-acting insulin', ['units'], 'SC', 'nil', 0, ...MED_N.bolus, R.spen, MED_X.bolus),
  D('Regular human insulin', 'Short-acting insulin', ['units'], 'SC', 'nil', 0, ...MED_N.bolus, R.spen, MED_X.bolus),
  D('Insulin pump (CSII)', 'Insulin pump', ['units/h'], 'SC', 'reduce', 0, 'ให้ basal ต่อที่ประมาณ 75–80% และตรวจน้ำตาลบ่อย ๆ; วางแผนร่วมกับทีมเบาหวาน และเปลี่ยนเป็น basal-bolus หรือ IV insulin หากดูแล pump ระหว่างผ่าตัดไม่ได้', 'Continue basal at about 75–80% with frequent glucose checks; plan with the diabetes team and switch to basal-bolus or IV insulin if the pump cannot be managed during surgery', R.ada, MED_SEC),
  D('Insulin glargine + lixisenatide', 'Basal insulin + GLP-1 RA', ['units'], 'SC', 'reduce', 0, ...MED_N.combo, `${R.ada}; ${R.si}`, MED_SEC),
  D('Insulin degludec + liraglutide', 'Basal insulin + GLP-1 RA', ['units'], 'SC', 'reduce', 0, ...MED_N.combo, `${R.ada}; ${R.si}`, MED_SEC),
  // Neurology
  D('Levetiracetam', 'Antiepileptic', ['250 mg', '500 mg', '1000 mg'], 'PO', 'cont', 0, 'ทานต่อ ให้ตรงเวลา (มี IV)', 'Continue on time (IV available)', R.spneu),
  D('Sodium valproate', 'Antiepileptic', ['200 mg', '500 mg'], 'PO', 'cont', 0, 'ทานต่อ ตรวจเกล็ดเลือดหากผ่าตัดใหญ่', 'Continue; check platelets for major surgery', R.spneu),
  D('Phenytoin', 'Antiepileptic', ['100 mg'], 'PO', 'cont', 0, 'ทานต่อ (เพิ่มความต้องการ NMB)', 'Continue (increases NMB requirement)', R.spneu),
  D('Carbamazepine', 'Antiepileptic', ['200 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spneu),
  D('Lamotrigine', 'Antiepileptic', ['25 mg', '50 mg', '100 mg'], 'PO', 'cont', 0, 'ทานต่อ ให้ตรงเวลา; มีเฉพาะยากิน — หากต้อง NPO นานให้วางแผนร่วมกับอายุรแพทย์ระบบประสาท', 'Continue on time; oral only — plan with neurology if NPO is prolonged', `${R.ukcpa}; ${R.spneu}`),
  D('Topiramate', 'Antiepileptic', ['25 mg', '50 mg', '100 mg'], 'PO', 'cont', 0, 'ทานต่อ ให้ตรงเวลา', 'Continue on time', R.spneu, MED_SEC),
  D('Levodopa/carbidopa', 'Antiparkinson', ['100/25 mg', '250/25 mg'], 'PO', 'cont', 0, 'ทานต่อ ให้ตรงเวลาแม้ NPO; หลีกเลี่ยง metoclopramide/haloperidol', 'Continue on time even when NPO; avoid metoclopramide/haloperidol', R.spneu, { re: MED_RE.pd }),
  D('Pramipexole', 'Antiparkinson', ['0.25 mg', '1 mg', 'ER 0.375–1.5 mg'], 'PO', 'cont', 0, ...MED_N.da, R.ukcpa, { re: MED_RE.pd }),
  D('Ropinirole', 'Antiparkinson', ['0.25 mg', '1 mg', '2 mg'], 'PO', 'cont', 0, ...MED_N.da, `${R.ukcpa} (dopamine-agonist class rule)`, { re: MED_RE.pd }),
  D('Selegiline', 'MAO inhibitor', ['5 mg'], 'PO', 'discuss', 0, 'ทานต่อเพื่อรักษา Parkinson และแจ้งวิสัญญีแพทย์; หลีกเลี่ยง pethidine, tramadol และ indirect sympathomimetic (ephedrine); ระวังการใช้ fentanyl, ondansetron และ methylene blue', "Continue for Parkinson's disease and inform the anesthesiologist; avoid pethidine, tramadol and indirect sympathomimetics (ephedrine); caution with fentanyl, ondansetron and methylene blue", `${R.ukcpa}; ${R.sppsy}`, { re: MED_RE.pd, alt: MED_ALT.maob }),
  D('Rasagiline', 'MAO inhibitor', ['1 mg'], 'PO', 'discuss', 0, 'ทานต่อเพื่อรักษา Parkinson และแจ้งวิสัญญีแพทย์; หลีกเลี่ยง pethidine และ tramadol ระวังการใช้ fentanyl และ ondansetron', "Continue for Parkinson's disease and inform the anesthesiologist; avoid pethidine and tramadol, caution with fentanyl and ondansetron", R.ukcpa, { re: MED_RE.pd }),
  D('Pyridostigmine', 'Cholinesterase inhibitor', ['60 mg'], 'PO', 'cont', 0, 'ทานต่อ (myasthenia) ปรับ NMB, ใช้ quantitative TOF', 'Continue (myasthenia); adjust NMB, quantitative TOF', R.spneu, MED_SEC),
  D('Donepezil', 'Cholinesterase inhibitor', ['5 mg', '10 mg'], 'PO', 'cont', 0, ...MED_N.chei, R.ukcpa),
  D('Rivastigmine', 'Cholinesterase inhibitor', ['patch 4.6 mg/24 h', 'patch 9.5 mg/24 h', 'oral 1.5–6 mg'], 'Transdermal', 'cont', 0, MED_N.chei[0].replace('ทานต่อ', 'ใช้ยาต่อ'), MED_N.chei[1], `${R.ukcpa} (cholinesterase-inhibitor class rule); ${R.spneu}`),
  D('Memantine', 'NMDA antagonist', ['10 mg', '20 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spneu, MED_SEC),
  D('Baclofen', 'Muscle relaxant', ['10 mg'], 'PO', 'cont', 0, 'ห้ามหยุดยากะทันหัน — withdrawal อาจถึงแก่ชีวิต; intrathecal pump ต้องทำงานต่อเนื่อง', 'Never stop abruptly — withdrawal can be fatal; intrathecal pumps must keep running', R.ukcpa),
  D('Tizanidine', 'Muscle relaxant', ['2 mg', '4 mg'], 'PO', 'cont', 0, 'ทานต่อ (หยุดแล้วเกิด rebound hypertension ได้); เสริมฤทธิ์ง่วงซึมและความดันต่ำ', 'Continue (rebound hypertension if stopped); additive sedation and hypotension', R.sppain, MED_SEC),
  D('Sumatriptan', 'Triptan', ['50 mg', '100 mg'], 'PO', 'cont', 0, 'ใช้ต่อได้เมื่อมีอาการ; ระวัง serotonin syndrome กับ tramadol หรือ pethidine', 'Continue as needed; serotonin syndrome with tramadol or pethidine', R.ukcpa),
  // Psychiatry and sleep
  D('Sertraline', 'SSRI', ['50 mg', '100 mg'], 'PO', 'cont', 0, 'ทานต่อ ระวัง serotonin syndrome กับ tramadol/pethidine', 'Continue; serotonin syndrome risk with tramadol/pethidine', R.sppsy, MED_SEC),
  D('Fluoxetine', 'SSRI', ['20 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppsy, MED_SEC),
  D('Escitalopram', 'SSRI', ['10 mg', '20 mg'], 'PO', 'cont', 0, 'ทานต่อ (QT)', 'Continue (QT)', R.sppsy, MED_SEC),
  D('Venlafaxine', 'SNRI', ['37.5 mg XR', '75 mg XR', '150 mg XR'], 'PO', 'cont', 0, 'ทานต่อ (ป้องกัน withdrawal); ระวัง serotonin syndrome กับ tramadol หรือ pethidine; ตรวจ sodium', 'Continue (withdrawal); serotonin syndrome with tramadol or pethidine; check sodium', `${R.ukcpa}; ${R.sppsy}`),
  D('Duloxetine', 'SNRI', ['30 mg', '60 mg'], 'PO', 'cont', 0, 'ทานต่อ; ระวัง serotonin syndrome กับ tramadol หรือ pethidine', 'Continue; serotonin syndrome with tramadol or pethidine', R.sppsy, MED_SEC),
  D('Amitriptyline', 'TCA', ['10 mg', '25 mg'], 'PO', 'cont', 0, 'ทานต่อ ระวัง arrhythmia กับ adrenaline', 'Continue; arrhythmia with epinephrine', R.sppsy, MED_SEC),
  D('Mirtazapine', 'Atypical antidepressant', ['15 mg', '30 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppsy, MED_SEC),
  D('Trazodone', 'Atypical antidepressant', ['50 mg', '100 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppsy, MED_SEC),
  D('Moclobemide', 'MAO inhibitor', ['150 mg', '300 mg'], 'PO', 'hold24', 1, 'ทานมื้อสุดท้าย 24 ชม. ก่อนผ่าตัด; หากทานภายใน 24 ชม. ให้ใช้เทคนิคที่ปลอดภัยกับ MAOI (ไม่ใช้ pethidine และ indirect sympathomimetic)', 'Last dose 24 h before surgery; if taken within 24 h use MAOI-safe anesthesia (no pethidine, no indirect sympathomimetics)', R.ukcpa),
  D('Lithium', 'Mood stabilizer', ['300 mg'], 'PO', 'stop', 1, 'ผ่าตัดเล็ก: ทานต่อ; ผ่าตัดใหญ่: มื้อสุดท้าย 24 ชม. ก่อนผ่าตัด; ตรวจ electrolyte, creatinine และระดับ lithium; หลีกเลี่ยงภาวะขาดน้ำและ NSAIDs', 'Minor surgery: continue; major surgery: last dose 24 h before; check electrolytes, creatinine and lithium level; avoid dehydration and NSAIDs', `${R.ukcpa}; ${R.sppsy}`, { re: MED_RE.li, alt: MED_ALT.li }),
  D('Quetiapine', 'Antipsychotic', ['25 mg', '100 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppsy, MED_SEC),
  D('Clozapine', 'Antipsychotic', ['25 mg', '100 mg'], 'PO', 'discuss', 0, 'งดยามื้อที่อยู่ในช่วง 12 ชม. ก่อนผ่าตัด (UKCPA)', 'Omit doses in the 12 h before surgery (UKCPA)', `${R.ukcpa}; ${R.sppsy}`, { re: MED_RE.cloz, alt: MED_ALT.cloz }),
  D('Risperidone', 'Antipsychotic', ['1 mg', '2 mg'], 'PO', 'cont', 0, 'ทานต่อ; ระวัง QT ยาวและความดันต่ำเมื่อใช้ร่วมกับยาระงับความรู้สึก', 'Continue; QT prolongation and hypotension with anesthetics', `${R.ukcpa}; ${R.sppsy}`),
  D('Olanzapine', 'Antipsychotic', ['5 mg', '10 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppsy, MED_SEC),
  D('Haloperidol', 'Antipsychotic', ['0.5 mg', '2 mg', '5 mg'], 'PO', 'cont', 0, 'ทานต่อ; ระวัง QT ยาว', 'Continue; QT prolongation', R.sppsy, MED_SEC),
  D('Aripiprazole', 'Antipsychotic', ['5 mg', '10 mg', '15 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppsy, MED_SEC),
  D('Lorazepam', 'Benzodiazepine', ['0.5 mg', '1 mg'], 'PO', 'cont', 0, 'ทานต่อ (ป้องกัน withdrawal)', 'Continue (prevent withdrawal)', R.sppsy, MED_SEC),
  D('Clonazepam', 'Benzodiazepine', ['0.5 mg', '2 mg'], 'PO', 'cont', 0, 'ทานต่อ (ป้องกัน withdrawal และอาการชัก)', 'Continue (prevent withdrawal and seizures)', R.sppsy, MED_SEC),
  D('Diazepam', 'Benzodiazepine', ['2 mg', '5 mg'], 'PO', 'cont', 0, 'ทานต่อ (ป้องกัน withdrawal)', 'Continue (prevent withdrawal)', R.sppsy, MED_SEC),
  D('Alprazolam', 'Benzodiazepine', ['0.25 mg', '0.5 mg', '1 mg'], 'PO', 'cont', 0, 'ทานต่อ (ป้องกัน withdrawal)', 'Continue (prevent withdrawal)', R.sppsy, MED_SEC),
  D('Zolpidem', 'Hypnotic', ['10 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.ukcpa),
  D('Methylphenidate', 'CNS stimulant', ['10 mg', '18 mg ER', '27 mg ER', '36 mg ER'], 'PO', 'holdAM', 0, 'งดในวันผ่าตัด (เสี่ยงความดันสูงและหัวใจเต้นผิดจังหวะเมื่อใช้ร่วมกับ volatile agent)', 'Omit on the day of surgery (hypertension and arrhythmia with volatile agents)', `${R.ukcpa}; ${R.sppsy}`, { re: MED_RE.mph }),
  // Analgesics / opioids
  D('Gabapentin', 'Gabapentinoid', ['100 mg', '300 mg'], 'PO', 'cont', 0, 'ทานต่อ ระวังง่วงร่วมกับ opioid', 'Continue; additive sedation with opioids', R.sppain, MED_SEC),
  D('Pregabalin', 'Gabapentinoid', ['25 mg', '75 mg', '150 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppain, MED_SEC),
  D('Paracetamol', 'Analgesic', ['500 mg', '650 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.sppain, MED_SEC),
  D('Ibuprofen', 'NSAID', ['200 mg', '400 mg'], 'PO', 'discuss', 1, 'ผ่าตัดเสี่ยงเลือดออกต่ำ: ทานต่อได้; เสี่ยงเลือดออกสูงหรือมี CKD: หยุด 1 วันก่อนผ่าตัด', 'Low bleeding risk: continue; high bleeding risk or CKD: stop 1 day before surgery', R.ukcpa),
  D('Naproxen', 'NSAID', ['250 mg', '500 mg'], 'PO', 'discuss', 4, 'ผ่าตัดเสี่ยงเลือดออกต่ำ: ทานต่อได้; เสี่ยงเลือดออกสูงหรือมี CKD: หยุด 4 วันก่อนผ่าตัด', 'Low bleeding risk: continue; high bleeding risk or CKD: stop 4 days before surgery', R.ukcpa),
  D('Celecoxib', 'COX-2 inhibitor', ['200 mg'], 'PO', 'cont', 0, 'ทานต่อ (ไม่มีผลต่อเกล็ดเลือด)', 'Continue (no platelet effect)', R.ukcpa),
  D('Tramadol', 'Opioid', ['50 mg'], 'PO', 'cont', 0, 'ทานต่อ ระวัง serotonin syndrome', 'Continue; serotonin syndrome risk', R.sppain, MED_SEC),
  D('Morphine sulfate (SR)', 'Opioid', ['10 mg', '30 mg'], 'PO', 'cont', 0, 'ทานต่อขนาดพื้นฐาน วางแผน opioid-tolerant analgesia', 'Continue baseline dose; plan opioid-tolerant analgesia', R.sppain, MED_SEC),
  D('Fentanyl (transdermal)', 'Opioid', ['12 mcg/h', '25 mcg/h', '50 mcg/h'], 'Transdermal', 'cont', 0, 'ใช้ต่อ หลีกเลี่ยงความร้อนบริเวณแผ่นแปะ', 'Continue; avoid heating the patch', R.sppain, MED_SEC),
  D('Methadone', 'Opioid', ['5 mg', '10 mg'], 'PO', 'cont', 0, 'ทานต่อ (QT)', 'Continue (QT)', R.sppain, MED_SEC),
  D('Buprenorphine', 'Partial opioid agonist', ['SL 2 mg', 'SL 8 mg', 'Patch 5 mcg/h'], 'SL', 'cont', 0, 'ใช้ต่อในผู้ป่วยส่วนใหญ่ เพิ่ม multimodal analgesia', 'Continue in most patients; add multimodal analgesia', `${R.bup}; ${R.ukcpa}`),
  D('Naltrexone (oral)', 'Opioid antagonist', ['50 mg'], 'PO', 'stop', 3, 'หยุด 72 ชม. ก่อนผ่าตัดที่ต้องใช้ opioid (ชนิดฉีดออกฤทธิ์นาน: 4 สัปดาห์)', 'Stop 72 h before surgery that needs opioids (extended-release injection: 4 weeks)', `${R.sppain}; day counts from a secondary clinical review (Carlat Addiction Treatment Report)`, { sec: true, re: MED_RE.nalt }),
  // Respiratory / allergy
  D('Salbutamol inhaler', 'SABA', ['100 mcg/puff'], 'Inhaled', 'cont', 0, 'ใช้ต่อ นำยามาด้วย', 'Continue; bring inhaler', R.spgi, MED_SEC),
  D('Budesonide/formoterol', 'ICS/LABA', ['160/4.5 mcg'], 'Inhaled', 'cont', 0, 'ใช้ต่อ', 'Continue', R.spgi, MED_SEC),
  D('Fluticasone/salmeterol', 'ICS/LABA', ['250/50 mcg'], 'Inhaled', 'cont', 0, 'ใช้ต่อ', 'Continue', R.spgi, MED_SEC),
  D('Tiotropium', 'LAMA', ['2.5 mcg', '18 mcg'], 'Inhaled', 'cont', 0, 'ใช้ต่อ', 'Continue', R.spgi, MED_SEC),
  D('Montelukast', 'Leukotriene antagonist', ['10 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spgi, MED_SEC),
  D('Theophylline', 'Methylxanthine', ['200 mg SR'], 'PO', 'holdAM', 0, 'งดในวันผ่าตัด (SPAQI); หลีกเลี่ยง ketamine; ตรวจ potassium', 'Omit on the day of surgery (SPAQI); avoid ketamine; check potassium', `${R.spgi}; ${R.ukcpa}`, { sec: true, alt: MED_ALT.theo }),
  D('Cetirizine', 'Antihistamine', ['10 mg', 'syrup 5 mg/5 mL'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.local),
  // Endocrine / steroids / hormones / bone
  D('Levothyroxine', 'Thyroid', ['25 mcg', '50 mcg', '100 mcg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spen, MED_SEC),
  D('Methimazole', 'Antithyroid', ['5 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spen, MED_SEC),
  D('Prednisolone', 'Glucocorticoid', ['5 mg', '20 mg'], 'PO', 'cont', 0, 'ทานต่อ; ถ้าได้ ≥ 5 mg/วัน นาน ≥ 4 สัปดาห์ (ทุกทางบริหารยากดต่อมหมวกไตได้) ให้ hydrocortisone 100 mg IV ตอน induction แล้วต่อด้วย 200 mg/24 ชม. แบบ infusion (หรือ 50 mg ทุก 6 ชม.)', 'Continue; if ≥ 5 mg/day for ≥ 4 weeks (any route can suppress) give hydrocortisone 100 mg IV at induction, then 200 mg/24 h by infusion (or 50 mg every 6 h)', R.aagbi, { re: MED_RE.ster, alt: MED_ALT.ster }),
  D('Hydrocortisone', 'Glucocorticoid', ['10 mg', '20 mg'], 'PO', 'cont', 0, 'ห้ามงดยา; ผ่าตัดทุกชนิดที่ได้รับการระงับความรู้สึก: 100 mg IV ตอน induction แล้วต่อด้วย 200 mg/24 ชม. จนกว่าจะกินได้', 'Never omit; any surgery under anesthesia: 100 mg IV at induction, then 200 mg/24 h until eating', R.aagbi, { re: MED_RE.ster }),
  D('Dexamethasone (chronic)', 'Glucocorticoid', ['0.5 mg', '4 mg'], 'PO', 'cont', 0, 'ทานต่อ; ถือว่ามี adrenal suppression — dexamethasone 6–8 mg IV ตอน induction ครอบคลุมได้ 24 ชม. ใช้แทน hydrocortisone ได้ (ยกเว้น primary adrenal insufficiency)', 'Continue; treat as adrenal suppression — dexamethasone 6–8 mg IV at induction covers 24 h as an alternative to hydrocortisone (not for primary adrenal insufficiency)', R.aagbi),
  D('Combined oral contraceptive', 'Estrogen', ['1 tab'], 'PO', 'discuss', 28, 'ผ่าตัดใหญ่หรือต้องนอนนิ่งนาน: พิจารณาหยุด 4 สัปดาห์ก่อนผ่าตัดและใช้วิธีคุมกำเนิดอื่น; กรณีอื่นทานต่อร่วมกับ VTE prophylaxis', 'Major surgery or prolonged immobilization: consider stopping 4 weeks before and give alternative contraception; otherwise continue with VTE prophylaxis', `${R.nice}; ${R.ukcpa}`, { re: MED_RE.estro }),
  D('Estradiol (HRT)', 'Estrogen', ['1 mg', '2 mg'], 'PO', 'discuss', 28, 'ผ่าตัดเล็ก: ทานต่อ; ผ่าตัดใหญ่ที่ต้องนอนนิ่งนาน: พิจารณาหยุด 4 สัปดาห์ก่อนผ่าตัดหรือเปลี่ยนเป็นชนิด transdermal (ซึ่งใช้ต่อได้)', 'Minor surgery: continue; major surgery with prolonged immobilization: consider stopping 4 weeks before or switching to transdermal (which may continue)', `${R.nice}; ${R.ukcpa}`, { re: MED_RE.estro }),
  D('Estradiol (transdermal or vaginal)', 'Estrogen', ['patch', 'gel', 'vaginal'], 'Transdermal', 'cont', 0, 'ใช้ต่อ; ติดแผ่นแปะให้ห่างจากบริเวณผ่าตัด', 'Continue; place the patch away from the operative field', R.ukcpa),
  D('Progestogen-only contraceptive', 'Progestogen', [], 'PO', 'cont', 0, 'ใช้ต่อ', 'Continue', R.spen, MED_SEC),
  D('Tamoxifen', 'SERM', ['20 mg'], 'PO', 'discuss', 0, 'รักษามะเร็งเต้านม: โดยทั่วไปทานต่อ; หากเสี่ยง VTE สูงหรือผ่าตัด free flap แพทย์มะเร็งวิทยาอาจให้หยุด 2–3 สัปดาห์ก่อนผ่าตัด (อย่างน้อย 7 วัน)', 'Breast-cancer treatment: usually continue; if VTE or free-flap risk is high, oncology may stop it 2–3 weeks before (minimum 7 days)', `${R.ukcpa}; ${R.spen}`, { re: MED_RE.estro }),
  D('Raloxifene', 'SERM', ['60 mg'], 'PO', 'stop', 7, 'หยุดก่อนผ่าตัดที่ทำให้เคลื่อนไหวได้น้อยลง อย่างน้อย 7 วัน (SPAQI)', 'Stop before surgery that reduces mobility — at least 7 days (SPAQI)', `${R.spen}; ${R.ukcpa}`, { sec: true, re: MED_RE.estro, alt: MED_ALT.ralox }),
  D('Letrozole', 'Aromatase inhibitor', ['2.5 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spen, MED_SEC),
  D('Anastrozole', 'Aromatase inhibitor', ['1 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spen, MED_SEC),
  D('Alendronate', 'Bisphosphonate', ['70 mg'], 'PO', 'holdAM', 0, 'งดในวันผ่าตัด (ต้องดื่มน้ำ 200 mL และนั่งหรือยืนตัวตรง 30 นาทีหลังทานยา); เลื่อนไปทานวันก่อนหรือวันหลังผ่าตัด', 'Omit on the day of surgery (needs 200 mL of water and 30 min upright); take it the day before or after instead', `${R.ukcpa}; ${R.spen}`),
  D('Denosumab', 'Antiresorptive', ['60 mg'], 'SC', 'cont', 0, 'ใช้ต่อ; ไม่ต้องเลื่อนกำหนดฉีด', 'Continue; no need to move the injection', R.spen, MED_SEC),
  // GI / renal / urology
  D('Omeprazole', 'PPI', ['20 mg', '40 mg'], 'PO', 'cont', 0, 'ทานต่อ ให้เช้าวันผ่าตัด', 'Continue; give morning of surgery', R.spgi, MED_SEC),
  D('Pantoprazole', 'PPI', ['40 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spgi, MED_SEC),
  D('Famotidine', 'H2 blocker', ['20 mg', '40 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spgi, MED_SEC),
  D('Lactulose', 'Laxative', ['15 mL', '30 mL'], 'PO', 'cont', 0, 'ใช้รักษา hepatic encephalopathy: ทานต่อ (ข้อยกเว้นทางคลินิก แนวทางไม่ได้ระบุเฉพาะ); ใช้เป็นยาระบายเท่านั้น: ทานได้ถึงวันก่อนผ่าตัด งดเช้าวันผ่าตัด', 'Hepatic encephalopathy: continue (clinical exception, not specifically addressed by the guidance); laxative use only: take until the day before and omit on the morning of surgery', R.spgi, MED_SEC),
  D('Senna', 'Laxative', ['7.5 mg'], 'PO', 'holdAM', 0, 'ทานได้ถึงวันก่อนผ่าตัด งดเช้าวันผ่าตัด', 'Take until the day before; omit on the morning of surgery', R.spgi, MED_SEC),
  D('Sevelamer', 'Phosphate binder', ['800 mg'], 'PO', 'nil', 0, 'งดขณะ NPO', 'Omit while NPO', R.local),
  D('Tamsulosin', 'Alpha-1 blocker', ['0.4 mg'], 'PO', 'cont', 0, 'ทานต่อ แจ้งจักษุแพทย์ (floppy iris ในผ่าตัดต้อกระจก)', 'Continue; inform ophthalmologist (floppy iris in cataract surgery)', R.spen, MED_SEC),
  D('Finasteride', '5-alpha-reductase inhibitor', ['5 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spen, MED_SEC),
  D('Dutasteride', '5-alpha-reductase inhibitor', ['0.5 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.spen, MED_SEC),
  D('Mirabegron', 'Beta-3 agonist', ['25 mg', '50 mg'], 'PO', 'cont', 0, 'ทานต่อ (อาจลดฤทธิ์แก้ปวดของ tramadol)', 'Continue (may reduce tramadol analgesia)', R.ukcpa),
  D('Solifenacin', 'Antimuscarinic', ['5 mg', '10 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด (ลด anticholinergic load)', 'Omit on the morning of surgery (anticholinergic load)', R.spen, MED_SEC),
  D('Oxybutynin', 'Antimuscarinic', ['5 mg'], 'PO', 'holdAM', 0, 'งดเช้าวันผ่าตัด (ลด anticholinergic load)', 'Omit on the morning of surgery (anticholinergic load)', R.spen, MED_SEC),
  D('Sildenafil', 'PDE-5 inhibitor', ['20 mg', '50 mg'], 'PO', 'stop', 1, 'ใช้รักษา ED/BPH: งดวันก่อนผ่าตัดและวันผ่าตัด (≥ 24 ชม.); ใช้รักษา pulmonary hypertension: ทานต่อ (COR 1)', 'Erectile dysfunction/BPH: omit the day before and the day of surgery (≥ 24 h); pulmonary hypertension: continue (COR 1)', `${R.spcv}; ${R.ukcpa}; ${R.aha} (pulmonary hypertension only)`),
  D('Tadalafil', 'PDE-5 inhibitor', ['5 mg', '20 mg'], 'PO', 'stop', 1, 'ใช้รักษา ED/BPH: หยุดอย่างน้อย 24 ชม. ก่อนผ่าตัด (half-life ยาว — วันก่อนผ่าตัดก็ไม่ควรทาน); ใช้รักษา pulmonary hypertension: ทานต่อ', 'Erectile dysfunction/BPH: stop at least 24 h before (long half-life — not on the day before either); pulmonary hypertension: continue', R.spcv),
  D('Phentermine', 'Anti-obesity', ['15 mg', '30 mg'], 'PO', 'stop', 4, 'หยุดอย่างน้อย 4 วันก่อนผ่าตัด (ยากลุ่ม sympathomimetic: ความดันสูง หัวใจเต้นผิดจังหวะ ความดันต่ำที่ไม่ตอบสนองต่อการรักษา)', 'Stop at least 4 days before surgery (sympathomimetic: hypertension, arrhythmia, refractory hypotension)', R.spgi, MED_SEC),
  // Rheumatology / immunology / transplant
  D('Methotrexate', 'csDMARD', ['2.5 mg'], 'PO', 'cont', 0, 'ทานต่อ (ACR 2022)', 'Continue (ACR 2022)', `${R.acr}; ${R.ukcpa}`),
  D('Hydroxychloroquine', 'csDMARD', ['200 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.acr, MED_SEC),
  D('Leflunomide', 'csDMARD', ['20 mg'], 'PO', 'cont', 0, 'ทานต่อ; พิจารณาเป็นรายบุคคลหากผ่าตัดเสี่ยงติดเชื้อสูง', 'Continue; individualize for high-infection-risk surgery', `${R.ukcpa}; ${R.acr}`),
  D('Sulfasalazine', 'csDMARD', ['500 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.acr, MED_SEC),
  D('Tofacitinib', 'JAK inhibitor', ['5 mg'], 'PO', 'stop', 3, 'หยุด 3 วันก่อนผ่าตัด (ACR 2022)', 'Stop 3 days before surgery (ACR 2022)', R.acr, MED_X.bio),
  D('Baricitinib', 'JAK inhibitor', ['2 mg', '4 mg'], 'PO', 'stop', 3, ...MED_N.jak, R.acr, MED_X.bio),
  D('Upadacitinib', 'JAK inhibitor', ['15 mg'], 'PO', 'stop', 3, ...MED_N.jak, R.acr, MED_X.bio),
  D('Adalimumab', 'Biologic', ['40 mg'], 'SC', 'discuss', 0, 'นัดผ่าตัดในสัปดาห์ถัดจากวันครบกำหนดยาเข็มถัดไป (เว้นยา 1 เข็ม)', 'Plan surgery in the week after the next dose would be due (skip one dose)', R.acr, MED_X.bio),
  D('Etanercept', 'Biologic', ['25 mg', '50 mg'], 'SC', 'discuss', 0, 'เว้นยา 1 เข็ม แล้วผ่าตัดในสัปดาห์ถัดจากวันครบกำหนดเข็มนั้น (สัปดาห์ที่ 2)', 'Skip one dose and operate in the week after it was due (week 2)', R.acr, MED_X.bio),
  D('Infliximab', 'Biologic', ['IV infusion'], 'IV', 'discuss', 0, 'ผ่าตัดในสัปดาห์ถัดจากวันครบกำหนดให้ยาครั้งถัดไป', 'Operate in the week after the next infusion would be due', R.acr, MED_X.bio),
  D('Rituximab', 'Biologic', ['IV infusion'], 'IV', 'discuss', 0, 'วางแผนผ่าตัดช่วงท้ายรอบยาร่วมกับอายุรแพทย์โรคข้อ; severe SLE: ให้ยาต่อ', 'Plan surgery at the end of the dosing cycle with rheumatology; severe SLE: continue', R.acr, MED_X.bio),
  D('Tocilizumab', 'Biologic', ['SC injection', 'IV infusion'], 'SC', 'discuss', 0, 'เว้นยา 1 ครั้ง แล้วผ่าตัดในสัปดาห์ถัดจากวันครบกำหนดยาครั้งนั้น', 'Skip one dose and operate in the week after it was due', R.acr, MED_X.bio),
  D('Secukinumab', 'Biologic', ['150 mg'], 'SC', 'discuss', 0, 'นัดผ่าตัดให้เว้นยา 1 เข็ม (≥ 29 วันหลังเข็มรายเดือน); หัตถการเล็กความเสี่ยงต่ำใช้ยาต่อได้', 'Schedule surgery so one dose is missed (≥ 29 days after a monthly dose); minor low-risk procedures may continue', `${R.ukcpa}; ${R.acr}`, { re: MED_RE.bio }),
  D('Tacrolimus', 'Calcineurin inhibitor', ['0.5 mg', '1 mg'], 'PO', 'cont', 0, 'Transplant หรือ severe SLE: ทานต่อ (ตรวจระดับยา tacrolimus); SLE ที่ไม่มีอวัยวะสำคัญผิดปกติรุนแรง ก่อนผ่าตัดเปลี่ยนข้อ: งด 1 สัปดาห์', 'Transplant or severe SLE: continue (check tacrolimus level); SLE without severe organ disease before arthroplasty: withhold 1 week', R.tx, MED_SEC),
  D('Cyclosporine', 'Calcineurin inhibitor', ['25 mg', '100 mg'], 'PO', 'cont', 0, 'Transplant หรือ severe SLE: ทานต่อและตรวจระดับยา; SLE ที่ไม่รุนแรง ก่อนผ่าตัดเปลี่ยนข้อ: งด 1 สัปดาห์', 'Transplant or severe SLE: continue and check the level; non-severe SLE before arthroplasty: withhold 1 week', R.tx, MED_SEC),
  D('Mycophenolate mofetil', 'Antimetabolite', ['250 mg', '500 mg'], 'PO', 'cont', 0, 'Transplant หรือ severe SLE: ทานต่อ; SLE ที่ไม่มีอวัยวะสำคัญผิดปกติรุนแรง ก่อนผ่าตัดเปลี่ยนข้อ: งด 1 สัปดาห์', 'Transplant or severe SLE: continue; SLE without severe organ disease before arthroplasty: withhold 1 week', R.tx, MED_SEC),
  D('Azathioprine', 'Antimetabolite', ['50 mg'], 'PO', 'cont', 0, 'Transplant: ทานต่อ; โรคข้อรูมาติก/IBD: ทานต่อ พิจารณาเป็นรายบุคคลหากผ่าตัดเสี่ยงติดเชื้อสูง; SLE ที่ไม่รุนแรง ก่อนผ่าตัดเปลี่ยนข้อ: งด 1 สัปดาห์', 'Transplant: continue; rheumatology/IBD: continue, individualize for high-infection-risk surgery; non-severe SLE before arthroplasty: withhold 1 week', `${R.ukcpa}; ${R.acr}`),
  D('Sirolimus', 'mTOR inhibitor', ['1 mg'], 'PO', 'discuss', 0, ...MED_N.mtor, R.ukcpa, { re: MED_RE.mtor }),
  D('Everolimus', 'mTOR inhibitor', ['0.25 mg', '0.75 mg'], 'PO', 'discuss', 0, ...MED_N.mtor, `${R.ukcpa} (sirolimus monograph, class rule)`, { re: MED_RE.mtor }),
  D('Allopurinol', 'Antigout', ['100 mg', '300 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.local),
  D('Colchicine', 'Antigout', ['0.6 mg'], 'PO', 'cont', 0, 'ทานต่อ; ตรวจ CBC', 'Continue; check blood count', R.ukcpa, { re: MED_RE.oral }),
  // Infection
  D('Tenofovir/emtricitabine', 'Antiretroviral', ['300/200 mg'], 'PO', 'cont', 0, 'ทานต่อ ตรวจ drug interaction', 'Continue; check interactions', R.sprh, MED_SEC),
  D('Dolutegravir-based ART', 'Antiretroviral', ['fixed-dose combination'], 'PO', 'cont', 0, 'ทานต่ออย่าให้ขาดยา; ตรวจ drug interaction', 'Continue without gaps; check interactions', R.sprh, MED_SEC),
  D('Isoniazid', 'Antituberculous', ['standard dose'], 'PO', 'cont', 0, ...MED_N.tb, R.local),
  D('Rifampicin', 'Antituberculous', ['standard dose'], 'PO', 'cont', 0, 'ทานต่ออย่าให้ขาดยา; เป็น enzyme inducer ที่แรง', 'Continue without gaps; strong enzyme inducer', R.local),
  D('Pyrazinamide', 'Antituberculous', ['standard dose'], 'PO', 'cont', 0, ...MED_N.tb, R.local),
  D('Ethambutol', 'Antituberculous', ['standard dose'], 'PO', 'cont', 0, ...MED_N.tb, R.local),
  // Vitamins, minerals, supplements
  D('Fish oil (omega-3)', 'Supplement', ['1000 mg'], 'PO', 'cont', 0, 'ไม่จำเป็นต้องหยุด; พิจารณาหยุด 14 วันก่อนผ่าตัดที่เสี่ยงเลือดออกสูง (เช่น ผ่าตัดในกะโหลกศีรษะหรือไขสันหลัง)', 'Need not be stopped; consider stopping 14 days before surgery with high bleeding risk (e.g. intracranial or spinal)', R.herb),
  D('Vitamin E', 'Supplement', ['400 IU'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (รายการของฝ่ายเภสัชกรรมศิริราช: 7–14 วัน)', 'Stop 2 weeks (Siriraj Pharmacy list: 7–14 days)', R.herb),
  D('Evening primrose oil', 'Supplement', ['capsule'], 'PO', 'stop', 14, 'หยุด 1–2 สัปดาห์ (เลือดออก)', 'Stop 1–2 weeks (bleeding)', R.sih),
  D('Glucosamine', 'Supplement', ['capsule'], 'PO', 'stop', 14, ...MED_N.supp14, R.sih),
  D('Coenzyme Q10', 'Supplement', ['capsule'], 'PO', 'stop', 14, ...MED_N.supp14, R.sih),
  D('Saw palmetto', 'Supplement', ['capsule'], 'PO', 'stop', 14, ...MED_N.supp14, R.sih),
  D('Ferrous fumarate', 'Iron', ['200 mg'], 'PO', 'cont', 0, 'ทานต่อ (งดเช้าวันผ่าตัดได้)', 'Continue (may omit morning of surgery)', R.ukcpa),
  D('Folic acid', 'Vitamin', ['5 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.herb),
  D('Calcium carbonate', 'Supplement', ['1000 mg'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.herb),
  D('Prenatal multivitamin', 'Vitamin', ['1 tab'], 'PO', 'cont', 0, 'ทานต่อ', 'Continue', R.herb),
  D('Potassium chloride', 'Electrolyte', ['per formulary'], 'PO', 'cont', 0, 'ทานต่อ; ตรวจ potassium ก่อนผ่าตัด', 'Continue; check potassium before surgery', R.sih),
  D('Melatonin', 'Supplement', [], 'PO', 'cont', 0, ...MED_N.suppOk, R.sih),
  D('Vitamin B complex', 'Supplement', [], 'PO', 'cont', 0, ...MED_N.suppOk, R.sih),
  D('Vitamin C', 'Supplement', [], 'PO', 'cont', 0, ...MED_N.suppOk, R.sih),
  D('Vitamin D', 'Supplement', [], 'PO', 'cont', 0, ...MED_N.suppOk, R.sih),
  D('Zinc', 'Supplement', [], 'PO', 'cont', 0, ...MED_N.suppOk, R.sih),
  D('Magnesium', 'Supplement', [], 'PO', 'cont', 0, ...MED_N.suppOk, R.sih),
  // Herbal products, kratom, cannabis
  D('Ginkgo biloba', 'Herbal', ['40 mg', '120 mg'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (เลือดออก; รายการของฝ่ายเภสัชกรรมศิริราช: 5–14 วัน)', 'Stop 2 weeks (bleeding; Siriraj Pharmacy list: 5–14 days)', R.herb, MED_X.herb),
  D('Garlic extract', 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (รายการของฝ่ายเภสัชกรรมศิริราช: 7–14 วัน)', 'Stop 2 weeks (Siriraj Pharmacy list: 7–14 days)', R.herb, MED_X.herb),
  D('Ginseng', 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (hypoglycemia, เลือดออก; รายการของฝ่ายเภสัชกรรมศิริราช: 7–14 วัน)', 'Stop 2 weeks (hypoglycemia, bleeding; Siriraj Pharmacy list: 7–14 days)', R.herb, MED_X.herb),
  D('Turmeric (curcumin)', 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์', 'Stop 2 weeks', R.herb, MED_X.herb),
  D('Ginger (extract)', 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (เลือดออก)', 'Stop 2 weeks (bleeding)', R.herb),
  D('Andrographis (ฟ้าทะลายโจร)', 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (เลือดออก ความดันต่ำ)', 'Stop 2 weeks (bleeding, hypotension)', R.sih),
  D('Cordyceps (ถั่งเช่า)', 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 1–2 สัปดาห์ (อาจมีฤทธิ์ต้านเกล็ดเลือด)', 'Stop 1–2 weeks (possible antiplatelet effect)', R.sih),
  D('Dong quai (ตังกุย)', 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (เลือดออก)', 'Stop 2 weeks (bleeding)', R.sih),
  D("St John's wort", 'Herbal', ['capsule'], 'PO', 'stop', 14, 'หยุด 2 สัปดาห์ (enzyme induction; serotonin syndrome)', 'Stop 2 weeks (enzyme induction; serotonin syndrome)', `${R.spsup}; ${R.sppain}`, MED_SEC),
  D('Kratom', 'Herbal', [], 'PO', 'stop', 14, 'หยุดก่อนผ่าตัด (รายการของฝ่ายเภสัชกรรมศิริราช อ้างอิง SPAQI); ออกฤทธิ์คล้าย opioid — ซักประวัติการใช้เป็นประจำทุกวัน', 'Stop before surgery (Siriraj Pharmacy list, citing SPAQI); opioid-like — ask about daily use', R.herb),
  D('Cannabis / CBD', 'Cannabinoid', [], '', 'discuss', 0, 'ซักประวัติการใช้ทุกราย; ห้ามสูบกัญชาในวันผ่าตัด — หากสูบภายใน 2 ชม. ให้เลื่อนผ่าตัด elective; ASRA ไม่มีข้อสรุปเรื่องการลดขนาดก่อนผ่าตัด และการหยุดทันทีอาจเกิด withdrawal; คาดว่าปวดหลังผ่าตัดมากขึ้น', 'Ask every patient; no smoked cannabis on the day — postpone elective surgery if within 2 h of smoking; ASRA takes no position on tapering and abrupt stopping can cause withdrawal; expect more post-operative pain', `${R.canna}; ${R.sppain}; ${R.sih}`)
];
const DRUG = Object.fromEntries(DRUGS.map(d => [d.g, d]));
const DRUG_CLASSES = [...new Set(DRUGS.map(d => d.c))];

/* ---------- Select box: therapeutic areas (bilingual), alphabetical inside each area ---------- */
const DRUG_AREAS = [
  { k: 'bp', l: L('หัวใจและหลอดเลือด: ความดันโลหิต / หัวใจล้มเหลว', 'Cardiovascular: blood pressure & heart failure'), c: ['CCB', 'Beta-blocker', 'ACE inhibitor', 'ARB', 'ARNI', 'Diuretic', 'MRA', 'Vasodilator', 'Alpha-blocker', 'Alpha-2 agonist'] },
  { k: 'cv', l: L('หัวใจและหลอดเลือด: เจ็บหน้าอก / จังหวะหัวใจ / ไขมัน', 'Cardiovascular: angina, rhythm & lipids'), c: ['Nitrate', 'Antianginal', 'Other CV', 'Antiarrhythmic', 'Statin', 'Lipid-lowering'] },
  { k: 'at', l: L('ยาต้านเกล็ดเลือดและยาต้านการแข็งตัวของเลือด', 'Antiplatelets & anticoagulants'), c: ['Antiplatelet', 'P2Y12 inhibitor', 'Vitamin K antagonist', 'DOAC (Xa inhibitor)', 'DOAC (thrombin inhibitor)', 'LMWH', 'Heparin', 'Fondaparinux (factor Xa inhibitor)'] },
  { k: 'dm', l: L('เบาหวานและควบคุมน้ำหนัก (ไม่รวม insulin)', 'Diabetes & weight management (non-insulin)'), c: ['Biguanide', 'Sulfonylurea', 'Thiazolidinedione', 'DPP-4 inhibitor', 'Alpha-glucosidase inhibitor', 'Meglitinide', 'SGLT2 inhibitor', 'GLP-1 RA (daily)', 'GLP-1 RA (weekly)', 'GIP/GLP-1 RA (weekly)', 'Anti-obesity'] },
  { k: 'ins', l: L('Insulin', 'Insulin'), c: ['Basal insulin', 'Intermediate insulin', 'Premixed insulin', 'Rapid-acting insulin', 'Short-acting insulin', 'Insulin pump', 'Basal insulin + GLP-1 RA'] },
  { k: 'neuro', l: L('ระบบประสาท', 'Neurology'), c: ['Antiepileptic', 'Antiparkinson', 'Cholinesterase inhibitor', 'MAO inhibitor', 'NMDA antagonist', 'Muscle relaxant', 'Triptan'] },
  { k: 'psy', l: L('จิตเวชและการนอนหลับ', 'Psychiatry & sleep'), c: ['SSRI', 'SNRI', 'TCA', 'Atypical antidepressant', 'Mood stabilizer', 'Antipsychotic', 'Benzodiazepine', 'Hypnotic', 'CNS stimulant'] },
  { k: 'pain', l: L('ยาแก้ปวดและ opioid', 'Pain & opioids'), c: ['Analgesic', 'NSAID', 'COX-2 inhibitor', 'Gabapentinoid', 'Opioid', 'Partial opioid agonist', 'Opioid antagonist'] },
  { k: 'resp', l: L('ระบบหายใจและภูมิแพ้', 'Respiratory & allergy'), c: ['SABA', 'ICS/LABA', 'LAMA', 'Leukotriene antagonist', 'Methylxanthine', 'Antihistamine'] },
  { k: 'endo', l: L('ไทรอยด์ สเตียรอยด์ ฮอร์โมน และกระดูก', 'Thyroid, steroids, hormones & bone'), c: ['Thyroid', 'Antithyroid', 'Glucocorticoid', 'Estrogen', 'Progestogen', 'SERM', 'Aromatase inhibitor', 'Bisphosphonate', 'Antiresorptive'] },
  { k: 'gi', l: L('ทางเดินอาหาร ไต และทางเดินปัสสาวะ', 'GI, kidney & urology'), c: ['PPI', 'H2 blocker', 'Laxative', 'Phosphate binder', 'Alpha-1 blocker', '5-alpha-reductase inhibitor', 'Beta-3 agonist', 'Antimuscarinic', 'PDE-5 inhibitor'] },
  { k: 'imm', l: L('โรคข้อ ภูมิคุ้มกัน และปลูกถ่ายอวัยวะ', 'Rheumatology, immunology & transplant'), c: ['csDMARD', 'JAK inhibitor', 'Biologic', 'Calcineurin inhibitor', 'Antimetabolite', 'mTOR inhibitor', 'Antigout'] },
  { k: 'inf', l: L('HIV และวัณโรค', 'HIV & tuberculosis'), c: ['Antiretroviral', 'Antituberculous'] },
  { k: 'sup', l: L('วิตามิน แร่ธาตุ และผลิตภัณฑ์เสริมอาหาร', 'Vitamins, minerals & supplements'), c: ['Vitamin', 'Iron', 'Electrolyte', 'Supplement'] },
  { k: 'herb', l: L('สมุนไพร กระท่อม และกัญชา', 'Herbal products, kratom & cannabis'), c: ['Herbal', 'Cannabinoid'] }
];
const DRUG_AREA_X = { Moclobemide: 'psy' };                     // class "MAO inhibitor" sits under neurology (selegiline, rasagiline); moclobemide is an antidepressant
const DRUG_AREA_OF = Object.fromEntries(DRUG_AREAS.flatMap(a => a.c.map(c => [c, a.k])));
const DRUG_OPTGROUPS = [...DRUG_AREAS, { k: 'other', l: L('อื่น ๆ', 'Other') }]
  .map(a => ({ l: a.l, o: DRUGS.filter(d => (DRUG_AREA_X[d.g] || DRUG_AREA_OF[d.c] || 'other') === a.k).map(d => d.g).sort((x, y) => x.localeCompare(y, 'en', { sensitivity: 'base' })) }))
  .filter(g => g.o.length);
function drugOptgroups() { return DRUG_OPTGROUPS; }

/* ---------- Advice shown in the medication table: main advice, other guidance, restart, reference (+ secondary-source marker) ---------- */
/* Secondary-source marker: reuses secMark() (helpers2.js) when it exists. The inline padding/radius guard is needed because class "sec" is also the
   form-section class (.sec / .form .sec set padding and border-radius); it can go once styles.css resets those on .pill.sec. */
const MED_SECMARK = () => secMark();
function medAdvice(row, ctx) {
  const d = DRUG[row.g]; if (!d) return '';
  let note = tx(d.n);
  const r = ctx && ctx.c ? ctx.c.preop : null;
  if (d.g === 'Aspirin' && r) {
    const stent = (r.ros_cvs || []).some(x => /stent/i.test(x)) || (r.pciDate && r.pciType && r.pciType !== 'none');
    const pc = procOf(r);
    if (pc && pc.closed) note = T('ผ่าตัด closed-space: หยุด 7 วัน (ร่วมกับแพทย์เจ้าของไข้/โรคหัวใจ หากมี stent)', 'Closed-space surgery: stop 7 days (with cardiology if stented)');
    else if (stent) note = T('มี coronary stent: ทานต่อ (COR 1)', 'Coronary stent: continue (COR 1)');
  }
  const ins = row.ins || d.ins;
  const tone = ins === 'cont' ? 'ok' : ['stop', 'hold24'].includes(ins) ? 'bad' : 'warn';
  const differs = row.ins && row.ins !== d.ins && !(d.g === 'Aspirin');
  const line = (cls, th, en, o) => o ? `<span class="${cls}"><b>${T(th, en)}:</b> ${esc(tx(o))}</span>` : '';
  return `<span class="advice ${tone}"><b>${tx(INS[d.ins])}:</b> ${esc(note)}${differs ? `<br><span class="bad-t">${T(`คำสั่งที่เลือก (${tx(INS[row.ins])}) ต่างจากคำแนะนำ — ระบุเหตุผลในบันทึก`, `Chosen instruction (${tx(INS[row.ins])}) differs from the recommendation — document the reason`)}</span>` : ''}</span>`
    + line('alt', 'แนวทางอื่น', 'Other guidance', d.alt) + line('restart', 'หลังผ่าตัด', 'After surgery', d.re)
    + `<span class="ref">${esc(d.ref)}${d.sec ? ' ' + MED_SECMARK() : ''}</span>`;
}

/* ---------- Glycemic targets (report B22, optional; not a drug row — for the reference page) ---------- */
const MED_GLYCEMIC_TARGETS = { ref: R.ada, sec: true, items: [
  L('HbA1c < 8% ก่อนผ่าตัด elective เมื่อทำได้ (ADA 2026 ข้อ 16.14; ทางเลือก: GMI 14 วัน < 8% หรือ time-in-range > 50%) — แนวทางของสหราชอาณาจักรใช้ 8.5% และ ANZ ใช้ 9%', 'HbA1c < 8% before elective surgery whenever possible (ADA 2026 rec 16.14; alternatives: 14-day GMI < 8% or time-in-range > 50%) — UK guidance uses 8.5% and ANZ 9%'),
  L('เป้าหมายน้ำตาลในเลือดช่วงผ่าตัด 100–180 mg/dL (ADA 2026 ข้อ 16.15)', 'Peri-operative glucose target 100–180 mg/dL (ADA 2026 rec 16.15)')] };

/* ---------- Sources opened for the medication review (plain text, most important first; the note in brackets says how each was read) ---------- */
const SOURCES_MEDS = [
  'ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับคลินิกประเมินและเตรียมความพร้อมผู้ป่วยก่อนการระงับความรู้สึกที่ให้บริการผ่าตัดแบบวันเดียวกลับและการผ่าตัดแผลเล็ก. Thai J Anesthesiol 2021;47(4):388–394. [full text]',
  'ภาควิชาวิสัญญีวิทยา โรงพยาบาลศิริราช. การจัดการผู้ป่วยที่ได้รับยากลุ่ม GLP-1 ก่อนการระงับความรู้สึก (AS-00-4-027-00, 3 ก.ค. 2569; ตามประกาศโรงพยาบาลที่ 6/2569 ลงวันที่ 30 มิ.ย. 2569 ซึ่งแทนแนวทางหยุดยา 7 วันของปี 2567). [full text]',
  'ภาควิชาวิสัญญีวิทยา โรงพยาบาลศิริราช. แนวทางปฏิบัติการหยุดยาเบาหวานกลุ่ม SGLT2 inhibitor ก่อนการผ่าตัด (ปรับปรุง 27 ธ.ค. 2565). [full text]',
  'ฝ่ายเภสัชกรรม โรงพยาบาลศิริราช (Medication Reconciliation Team). ยาที่อาจต้องหยุดก่อนผ่าตัด (ฉบับแก้ไข 9 ก.พ. 2567 และ 19 ต.ค. 2569); สมุนไพรที่ต้องหยุดก่อนผ่าตัด (ไม่ระบุปี อ้างอิง SPAQI 2021). [full text]',
  'Amornyotin S. GLP-1 Receptor Agonists: What Anesthesiologists Need to Know? Thai J Anesthesiol 2026;52(5):297–306. [abstract]',
  '2026 AHA/ACC Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery. Circulation 2026;154(13):e413–e504. doi:10.1161/CIR.0000000000001472 — reaffirms the 2024 guideline (Circulation 2024;150(19):e351–e442) without changes. [official AHA slide set; full text sections 1–6.3 only]',
  'Sahai SK, et al. Preoperative Management of Cardiovascular Medications: SPAQI Consensus Statement. Mayo Clin Proc 2022;97(9):1734–1751. doi:10.1016/j.mayocp.2022.03.039. [full text]',
  'UK Clinical Pharmacy Association. Handbook of Perioperative Medicines (online drug monographs, last modified 2023–2026). periop-handbook.ukclinicalpharmacy.org. [46 monographs read in full]',
  'El-Boghdadly K, et al. Elective peri-operative management of adults taking GLP-1 receptor agonists, GIP agonists and SGLT2 inhibitors: multidisciplinary consensus statement. Anaesthesia 2025;80(4):412–424. doi:10.1111/anae.16541. [full text]',
  'Kindel TL, et al. Multi-society clinical practice guidance for the safe use of GLP-1 receptor agonists in the perioperative period (ASA, AGA, ASMBS, ISPCOP, SAGES). Surg Endosc 2025;39(1):180–183. doi:10.1007/s00464-024-11263-2. [partial full text]',
  'Oprea AD, et al. Perioperative management of patients taking GLP-1 receptor agonists: SPAQI consensus statement. Br J Anaesth 2025;135(1):48–78. doi:10.1016/j.bja.2025.04.001. [abstract and secondary summaries]',
  'Oprea AD, et al. Perioperative management of patients taking SGLT2 inhibitors: SPAQI consensus statement. Br J Anaesth 2026;136(6):1776–1799. doi:10.1016/j.bja.2026.02.031. [abstract and a secondary summary]',
  'Hocking SL, et al. 2025 ADS/ANZCA/GESA/NACOS clinical practice recommendations on peri-procedural use of GLP-1/GIP receptor agonists. Anaesth Intensive Care 2025;53(5):300–306. doi:10.1177/0310057X251355288. [abstract]',
  'Bang YJ, et al. Korean consensus-based recommendations for preanesthetic gastric ultrasound and GLP-1 RA-based therapy. Korean J Anesthesiol 2026;79(5):466–487. doi:10.4097/kja.26655. [abstract]',
  'Woodcock T, et al. Guidelines for the management of glucocorticoids during the peri-operative period for patients with adrenal insufficiency (Association of Anaesthetists, RCP, Society for Endocrinology). Anaesthesia 2020;75(5):654–663. doi:10.1111/anae.14963. [full text]',
  'NICE NG89. Venous thromboembolism in over 16s — recommendations (2018, amended 2021); rec. 1.3.13 on estrogen-containing contraceptives and HRT. nice.org.uk/guidance/ng89. [full text]',
  'Douketis JD, et al. PAUSE study. JAMA Intern Med 2019;179(11):1469–1478. doi:10.1001/jamainternmed.2019.2431. [abstract]',
  'Douketis JD, et al. Perioperative Management of Antithrombotic Therapy: ACCP Clinical Practice Guideline. Chest 2022;162(5):e207–e243. doi:10.1016/j.chest.2022.07.025. [abstract and a secondary comparison table]',
  'Kopp SL, et al. Regional anesthesia in the patient receiving antithrombotic or thrombolytic therapy: ASRA guidelines (fifth edition). Reg Anesth Pain Med 2026;51(11):1233–1261. doi:10.1136/rapm-2024-105766. [primary text not opened — secondary summaries only, e.g. doi:10.7759/cureus.107704]',
  'OpenAnesthesia. Regional Anesthesia in Patients Receiving Antithrombotic or Thrombolytic Therapy, Part 2 (summary of the ASRA 4th edition, 2018; page updated 2023). openanesthesia.org. [secondary summary; used for cilostazol, dipyridamole, ticlopidine, fondaparinux]',
  'American Diabetes Association. 16. Diabetes Care in the Hospital: Standards of Care in Diabetes—2026. Diabetes Care 2026;49(Suppl 1):S339–S355. doi:10.2337/dc26-S016. [primary text not opened — secondary summaries only, e.g. doi:10.5339/qmj.2025.23]',
  'Goodman SM, et al. 2022 ACR/AAHKS Guideline for the Perioperative Management of Antirheumatic Medication. Arthritis Care Res 2022;74(9):1399–1408. doi:10.1002/acr.24893. [abstract and secondary summaries]',
  'Pfeifer KJ, et al. Preoperative Management of Endocrine, Hormonal, and Urologic Medications: SPAQI Consensus Statement. Mayo Clin Proc 2021;96(6):1655–1669. doi:10.1016/j.mayocp.2020.10.002. [abstract and a secondary summary]',
  'Pfeifer KJ, et al. Gastrointestinal and Pulmonary Medications: SPAQI consensus statement. Mayo Clin Proc 2021;96(12):3158–3177. doi:10.1016/j.mayocp.2021.08.008. [abstract and a secondary summary]',
  'Oprea AD, et al. Medications for Psychiatric Diseases: SPAQI consensus statement. Mayo Clin Proc 2022;97(2):397–416. doi:10.1016/j.mayocp.2021.11.011. [abstract and a secondary summary]',
  'Oprea AD, et al. Medications for Neurologic Diseases: SPAQI consensus statement. Mayo Clin Proc 2022;97(2):375–396. doi:10.1016/j.mayocp.2021.11.010. [abstract]',
  'O\'Rourke MJ, et al. Opioid and Nonopioid Analgesics: SPAQI consensus statement. Mayo Clin Proc 2021;96(5):1325–1341. doi:10.1016/j.mayocp.2020.06.045. [abstract and a secondary summary]',
  'Cummings KC, et al. Surgical Patients Using Dietary Supplements: SPAQI consensus statement. Mayo Clin Proc 2021;96(5):1342–1355. doi:10.1016/j.mayocp.2020.08.016. [abstract and a secondary summary]',
  'Russell LA, et al. Medications for Rheumatologic and HIV Diseases: SPAQI consensus statement. Mayo Clin Proc 2022;97(8):1551–1571. doi:10.1016/j.mayocp.2022.05.002. [abstract]',
  'Kohan L, et al. Buprenorphine management in the perioperative period: recommendations from a multisociety expert panel. Reg Anesth Pain Med 2021;46(10):840–859. doi:10.1136/rapm-2021-103007. [abstract]',
  'Shah S, et al. ASRA Pain Medicine consensus guidelines on the management of the perioperative patient on cannabis and cannabinoids. Reg Anesth Pain Med 2023;48(3):97–117. doi:10.1136/rapm-2022-104013. [abstract]',
  'Legrand M, et al. Stop-or-Not randomized trial (continuing vs stopping renin–angiotensin system inhibitors before surgery). JAMA 2024;332(12):970–978. doi:10.1001/jama.2024.17123. [abstract]',
  'Ackland GL, et al. SPACE trial. Eur Heart J 2024;45(13):1146–1155. doi:10.1093/eurheartj/ehad716; Marcucci M, et al. POISE-3 blood-pressure trial. Ann Intern Med 2023;176(5):605–614. doi:10.7326/M22-3157. [abstracts]',
  'Bena Nnang JY, et al. Discontinuation of RAS inhibitors before non-cardiac surgery: meta-analysis. Eur Heart J 2026;47(41):6145–6156. doi:10.1093/eurheartj/ehaf573. [abstract]',
  'Perioperative Pain Management in Opioid Use Disorder. The Carlat Addiction Treatment Report. thecarlatreport.com/articles/3406. [secondary review; source of the naltrexone day counts]',
  'Epstein NE. When to stop anticoagulation, anti-platelet aggregates, and NSAIDs prior to spine surgery. Surg Neurol Int 2019;10:45. doi:10.25259/SNI-54-2019. [abstract]'
];
