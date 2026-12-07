/* ===== v6 — Crisis manual for the operating room =====
   Six cards: cardiac arrest, anaphylaxis, cannot intubate / cannot oxygenate, massive hemorrhage, LAST, malignant hyperthermia.
   Doses are worked out from the patient's weight; every step can be ticked (the time is kept), some steps carry a repeating
   timer, and the ticked steps can be written into the anesthetic record (events + a complication row, which the incident
   registry then picks up). Each card names its sources and says how far each was actually read:
     Siriraj anesthesiology practice guidelines (one Thai university hospital's guidelines — examples, not national rules):
       MH AS-00-4-022-03, LAST AS-01-4-001-03, anaphylaxis AS-00-4-008-05, massive transfusion AS-00-4-021-02 + MTP flow chart,
       difficult airway AS-00-4-017-02; Ramathibodi massive blood transfusion protocol;
     Sereeyotin J, Bunchungmongkol N. Thai J Anesthesiol 2026;52(5):357–363 (review of the RCAT MH guideline 2026);
     ASRA LAST checklist v1.1 (2020); AHA 2025 adult cardiac arrest algorithm;
     DAS 2025 (Br J Anaesth 2026;136:283–307 — abstract only) and DAS 2015 (abstract; procedural detail from earlier knowledge).
   This is a demonstration, not a medical device. */
const CR_ORDER = ['arrest', 'ana', 'cico', 'mth', 'last', 'mh'];
const crR = n => n >= 100 ? Math.round(n) : n >= 10 ? +n.toFixed(0) : +n.toFixed(1);
/* every number the cards show, in one place (so that one test can check them all) */
function crDoses(w, age) {
  if (!(w > 0)) return null;
  const cap = (x, m) => Math.min(x, m), child = age != null && age !== '' && +age <= 12;   /* the source's own bands for adrenaline IM: < 6, 6–12, > 12 years */
  return {
    child,
    mh: { first: [cap(2 * w, 300), cap(3 * w, 300)], vials: [Math.ceil(cap(2 * w, 300) / 20), Math.ceil(cap(3 * w, 300) / 20)], rep: cap(w, 300), repVials: Math.ceil(cap(w, 300) / 20), rethink: 10 * w, bicarb: [w, 2 * w], urine: 2 * w },
    last: w > 70 ? { big: true, bolus: 100, inf: 250, max: 12 * w, epi: w } : { big: false, bolus: 1.5 * w, inf: 0.25 * w, max: 12 * w, epi: w },
    ana: { inf: [0.05 * w, 0.1 * w], fluid: [10 * w, 20 * w], norepi: [0.05 * w, w], childIV: w, childIVmax: [5 * w, 10 * w], childInf: 0.1 * w, childFluid: 20 * w, childIM: age == null || age === '' ? null : +age < 6 ? 150 : +age <= 12 ? 300 : 500, childGlucagon: [cap(20 * w, 1000), cap(30 * w, 1000)] },
    mth: { bv: (child ? 80 : 70) * w, half: (child ? 80 : 70) * w / 2, ffp: [10 * w, 15 * w], cryo: w / 10, plt: [10 * w, 15 * w] },
    arrest: { lido1: [w, 1.5 * w], lido2: [0.5 * w, 0.75 * w] }
  };
}
const crRange = (a, unit) => `<b>${crR(a[0])}${a[1] !== a[0] ? '–' + crR(a[1]) : ''} ${unit}</b>`;
const crOne = (v, unit) => `<b>${crR(v)} ${unit}</b>`;
/* "x–y unit/kg = …" with the numbers when the weight is known */
const crKg = (txt, calc) => calc ? `${txt} = ${calc}` : txt;
const CR_DEF = {
  arrest: { ic: 'heart', alert: '', comp: 'Cardiac arrest', name: L('หัวใจหยุดเต้น (ผู้ใหญ่)', 'Cardiac arrest (adult)'), first: L('กดหน้าอกทันที เรียกทีม นำเครื่อง defibrillator มา', 'Start compressions, call the team, get the defibrillator'),
    signs: L('ไม่ตอบสนอง ไม่หายใจหรือหายใจเฮือก คลำชีพจรไม่ได้ — ในห้องผ่าตัด: EtCO₂ ลดลงฉับพลัน คลื่นความดันหลอดเลือดแดงหายไป', 'Unresponsive, not breathing or gasping, no pulse — in theatre: sudden fall of EtCO₂, loss of the arterial waveform'),
    src: [{ t: L('AHA 2025 adult cardiac arrest algorithm', 'AHA 2025 adult cardiac arrest algorithm'), st: 'V' }],
    note: L('การ์ดนี้เป็นขั้นตอนของผู้ใหญ่ ผู้ป่วยเด็กใช้แนวทาง PALS ของหน่วยงาน — การ์ดนี้ไม่มีขนาดยาสำหรับเด็ก', 'This card is the adult sequence. For children use your unit\'s PALS guideline — no children\'s doses are given here.'),
    secs: d => [
      { h: L('เริ่มทันที', 'At once'), steps: [
        { k: 'call', t: L('ประกาศ cardiac arrest ขอความช่วยเหลือ แจ้งศัลยแพทย์ จดเวลา', 'Declare cardiac arrest, call for help, tell the surgeon, note the time') },
        { k: 'cpr', t: L('กดหน้าอก: ลึกอย่างน้อย 5 cm อัตรา 100–120 ครั้ง/นาที ปล่อยให้หน้าอกคืนตัวเต็มที่', 'Chest compressions: at least 5 cm deep, 100–120 per minute, full recoil'), tm: { every: 120, l: L('ครบ 2 นาที — เปลี่ยนผู้กดหน้าอก และตรวจจังหวะหัวใจ', '2 minutes — change the compressor and check the rhythm') } },
        { k: 'vent', t: L('ออกซิเจน 100% — มีท่อช่วยหายใจ: ช่วยหายใจ 1 ครั้งทุก 6 วินาที · ยังไม่มี: กดหน้าอก 30 ต่อช่วยหายใจ 2', '100 % oxygen — advanced airway in place: 1 breath every 6 seconds · none yet: 30 compressions to 2 breaths') },
        { k: 'mon', t: L('ติดแผ่น defibrillator ดูจังหวะหัวใจ ใช้ waveform capnography — EtCO₂ ต่ำหรือลดลง: ทบทวนคุณภาพการกดหน้าอก', 'Attach the defibrillator, read the rhythm, use waveform capnography — low or falling EtCO₂: reassess the quality of CPR') }] },
      { h: L('จังหวะที่ช็อกได้ (VF / pulseless VT)', 'Shockable rhythm (VF / pulseless VT)'), steps: [
        { k: 'shock', t: L('ช็อกไฟฟ้า แล้วกดหน้าอกต่อทันที 2 นาที', 'Shock, then resume compressions at once for 2 minutes'), d: L('biphasic: ตามที่ผู้ผลิตแนะนำ (เช่น 120–200 J) หรือพลังงานสูงสุด · monophasic: 360 J', 'biphasic: as the manufacturer recommends (e.g. 120–200 J) or the maximum · monophasic: 360 J') },
        { k: 'epi', t: L('Epinephrine 1 mg IV/IO ทุก 3–5 นาที', 'Epinephrine 1 mg IV/IO every 3–5 minutes'), tm: { every: 180, l: L('ครบ 3 นาที — ให้ epinephrine ซ้ำได้ (ทุก 3–5 นาที)', '3 minutes — epinephrine may be repeated (every 3–5 minutes)') } },
        { k: 'amio', t: L('Amiodarone 300 mg แล้ว 150 mg หรือ lidocaine', 'Amiodarone 300 mg, then 150 mg — or lidocaine'), d: L(`lidocaine ครั้งแรก ${crKg('1–1.5 mg/kg', d && crRange(d.arrest.lido1, 'mg'))} · ครั้งต่อไป ${crKg('0.5–0.75 mg/kg', d && crRange(d.arrest.lido2, 'mg'))}`, `lidocaine first dose ${crKg('1–1.5 mg/kg', d && crRange(d.arrest.lido1, 'mg'))} · then ${crKg('0.5–0.75 mg/kg', d && crRange(d.arrest.lido2, 'mg'))}`) }] },
      { h: L('จังหวะที่ช็อกไม่ได้ (PEA / asystole)', 'Non-shockable rhythm (PEA / asystole)'), steps: [
        { k: 'nons', t: L('กดหน้าอกต่อ ให้ epinephrine 1 mg ทุก 3–5 นาที ตรวจจังหวะทุก 2 นาที', 'Continue compressions, epinephrine 1 mg every 3–5 minutes, rhythm check every 2 minutes') }] },
      { h: L('หาสาเหตุที่แก้ได้', 'Look for a reversible cause'), steps: [
        { k: 'hts', t: L('Hypovolemia · hypoxia · acidosis (H⁺) · hypo-/hyperkalemia · hypothermia · tension pneumothorax · tamponade · toxins · thrombosis (ปอด, หัวใจ)', 'Hypovolemia · hypoxia · acidosis (H⁺) · hypo-/hyperkalemia · hypothermia · tension pneumothorax · tamponade · toxins · thrombosis (pulmonary, coronary)'),
          links: ['mth', 'ana', 'last', 'mh'] }] }],
    after: [L('เมื่อกลับมามีชีพจร: ดูแลต่อเนื่องตามแนวทางของหน่วยงาน และบันทึกเหตุการณ์ตามลำดับเวลา', 'After return of circulation: continue care by your unit\'s guideline and write the events down in order')] },
  ana: { ic: 'alert', alert: 'anaph', comp: 'Anaphylaxis / allergic reaction', name: L('Anaphylaxis', 'Anaphylaxis'), first: L('หยุดสารที่สงสัย เรียกคนช่วย ให้ adrenaline', 'Stop the suspected agent, call for help, give adrenaline'),
    signs: L('ความดันโลหิตตก หัวใจเต้นเร็ว หลอดลมหดเกร็ง ผื่นหรือบวม หลังได้รับยา สารน้ำ เลือด หรือสัมผัส latex — แบ่งระดับ I–IV ตาม Ring และ Messmer (ฉบับปรับปรุง); ระดับ IV คือหัวใจหยุดเต้น', 'Hypotension, tachycardia, bronchospasm, rash or swelling after a drug, fluid, blood or latex — graded I–IV (modified Ring and Messmer); grade IV is cardiac arrest'),
    src: [{ t: L('แนวปฏิบัติภาควิชาวิสัญญีวิทยา ศิริราช AS-00-4-008-05 (3 ส.ค. 2569)', 'Siriraj anesthesiology practice guideline AS-00-4-008-05 (3 Aug 2026)'), st: 'V' }],
    note: L('ไม่แสดงขนาด vasopressin และ magnesium เพราะตัวเลขในเอกสารต้นทางที่อ่านได้ไม่ชัดเจน', 'No vasopressin or magnesium dose is shown: the figures in the source as read were unclear.'),
    secs: d => [
      { h: L('ทันที', 'At once'), steps: [
        { k: 'stop', t: L('หยุดยาหรือสารที่สงสัย เรียกคนช่วย แจ้งศัลยแพทย์', 'Stop the suspected drug or substance, call for help, tell the surgeon') },
        { k: 'time', t: L('จดเวลา ยาที่ให้ และลำดับเหตุการณ์', 'Note the time, the drugs given and the sequence of events') },
        { k: 'o2', t: L('ดูแลทางเดินหายใจ ให้ออกซิเจน 100%', 'Secure the airway, give 100 % oxygen') }] },
      { h: L('Adrenaline', 'Adrenaline'), steps: d && d.child ? [
        { k: 'adr', t: L('เด็ก: adrenaline IV', 'Child: adrenaline IV'), d: L(`${crKg('1 mcg/kg', crOne(d.ana.childIV, 'mcg'))} เพิ่มได้ถึง 5–10 mcg/kg (${crRange(d.ana.childIVmax, 'mcg')}) · หยดต่อเนื่องเริ่ม ${crKg('0.1 mcg/kg/min', crOne(d.ana.childInf, 'mcg/min'))}`, `${crKg('1 mcg/kg', crOne(d.ana.childIV, 'mcg'))}, up to 5–10 mcg/kg (${crRange(d.ana.childIVmax, 'mcg')}) · infusion from ${crKg('0.1 mcg/kg/min', crOne(d.ana.childInf, 'mcg/min'))}`), tm: { every: 120, l: L('ครบ 2 นาที — ประเมินซ้ำ ให้ adrenaline ซ้ำถ้ายังไม่ดีขึ้น', '2 minutes — reassess; repeat adrenaline if no better') } },
        { k: 'adrim', t: L('ถ้ายังไม่มีเส้น: adrenaline IM (1:1,000) 0.01 mL/kg ไม่เกิน 0.3 mL', 'No IV yet: adrenaline IM (1:1,000) 0.01 mL/kg, at most 0.3 mL'), d: L(`ตามอายุ: < 6 ปี 150 mcg · 6–12 ปี 300 mcg · > 12 ปี 500 mcg${d.ana.childIM ? ` → ผู้ป่วยรายนี้ <b>${d.ana.childIM} mcg</b>` : ''}`, `by age: < 6 years 150 mcg · 6–12 years 300 mcg · > 12 years 500 mcg${d.ana.childIM ? ` → this patient <b>${d.ana.childIM} mcg</b>` : ''}`) }]
        : [{ k: 'adr', t: L('Adrenaline IV ให้ซ้ำทุก 1–2 นาที', 'Adrenaline IV, repeated every 1–2 minutes'), d: L('ระดับ II: <b>10–50 mcg</b> · ระดับ III: <b>100–200 mcg</b>', 'grade II: <b>10–50 mcg</b> · grade III: <b>100–200 mcg</b>'), tm: { every: 120, l: L('ครบ 2 นาที — ประเมินซ้ำ ให้ adrenaline ซ้ำถ้ายังไม่ดีขึ้น', '2 minutes — reassess; repeat adrenaline if no better') } },
          { k: 'adrinf', t: L('ต้องให้ซ้ำหลายครั้ง: หยด adrenaline ต่อเนื่อง', 'Repeated doses needed: adrenaline infusion'), d: L(crKg('0.05–0.1 mcg/kg/min', d && crRange(d.ana.inf, 'mcg/min')), crKg('0.05–0.1 mcg/kg/min', d && crRange(d.ana.inf, 'mcg/min'))) },
          { k: 'adrim', t: L('ถ้ายังไม่มีเส้น: adrenaline IM 0.3–0.5 mg (1:1,000) ทุก 5–10 นาที', 'No IV yet: adrenaline IM 0.3–0.5 mg (1:1,000) every 5–10 minutes') }] },
      { h: L('ระดับ IV (หัวใจหยุดเต้น)', 'Grade IV (cardiac arrest)'), steps: [{ k: 'g4', t: L('เริ่ม CPR และใช้ขั้นตอนหัวใจหยุดเต้น', 'Start CPR and follow the cardiac arrest sequence'), links: ['arrest'] }] },
      { h: L('สารน้ำ', 'Fluid'), steps: [{ k: 'fluid', t: L('Crystalloid ให้เร็วใน 5–10 นาที', 'Crystalloid, fast, over 5–10 minutes'), d: d && d.child ? L(crKg('เด็ก 20 mL/kg', crOne(d.ana.childFluid, 'mL')), crKg('children 20 mL/kg', crOne(d.ana.childFluid, 'mL'))) : L(crKg('10–20 mL/kg', d && crRange(d.ana.fluid, 'mL')), crKg('10–20 mL/kg', d && crRange(d.ana.fluid, 'mL'))) }] },
      { h: L('ยังไม่ดีขึ้น', 'Not improving'), steps: [
        { k: 'ne', t: L('Norepinephrine หยดต่อเนื่อง', 'Norepinephrine infusion'), d: L(crKg('0.05–1 mcg/kg/min', d && crRange(d.ana.norepi, 'mcg/min')), crKg('0.05–1 mcg/kg/min', d && crRange(d.ana.norepi, 'mcg/min'))) },
        { k: 'gluc', t: L('ผู้ป่วยที่ได้ beta-blocker: glucagon IV ทุก 5 นาที', 'Patient on a beta-blocker: glucagon IV every 5 minutes'), d: d && d.child ? L(`เด็ก 20–30 mcg/kg ไม่เกิน 1 mg = ${crRange(d.ana.childGlucagon, 'mcg')}`, `children 20–30 mcg/kg, at most 1 mg = ${crRange(d.ana.childGlucagon, 'mcg')}`) : L('<b>1–2 mg</b>', '<b>1–2 mg</b>') },
        { k: 'salb', t: L('หลอดลมหดเกร็ง: พ่น salbutamol ผ่านวงจรช่วยหายใจ', 'Bronchospasm: salbutamol through the breathing circuit') }] },
      { h: L('เมื่ออาการคงที่', 'Once stable'), steps: [
        { k: 'second', t: L('Hydrocortisone 200 mg IV และ chlorpheniramine 10 mg IV (ขนาดผู้ใหญ่)', 'Hydrocortisone 200 mg IV and chlorpheniramine 10 mg IV (adult doses)') },
        { k: 'trypt', t: L('เจาะ serum tryptase: clotted blood 5 mL ภายใน 60 นาที และไม่ช้ากว่า 4 ชั่วโมง', 'Serum tryptase: 5 mL clotted blood within 60 minutes, and not later than 4 hours'), tm: { every: 3600, once: true, l: L('ครบ 60 นาที — เจาะ tryptase แล้วหรือยัง', '60 minutes — has the tryptase sample been taken?') } }] }],
    after: [L('ระดับ IV: สังเกตอาการ 8–24 ชั่วโมงในหอผู้ป่วยที่เฝ้าระวังใกล้ชิด', 'Grade IV: observe for 8–24 hours in a high-dependency area'), L('บันทึกยาและสารทุกชนิดที่ได้รับก่อนเกิดอาการ ส่งปรึกษาคลินิกภูมิแพ้ในการนอนโรงพยาบาลครั้งนี้', 'Record every agent given before the reaction; refer to the allergy clinic during this admission'),
      L('แจ้งผู้ป่วย บันทึกในเวชระเบียน และมอบจดหมายให้ผู้ป่วยถือไว้ — ลงทะเบียนการแจ้งเตือนทางวิสัญญี', 'Tell the patient, note it in the chart and give a letter to carry — register an anesthesia alert')] },
  cico: { ic: 'airway', alert: 'da', comp: 'Failed intubation / CICO', name: L('ใส่ท่อไม่ได้ / ให้ออกซิเจนไม่ได้ (CICO)', 'Cannot intubate / cannot oxygenate (CICO)'), first: L('ให้ออกซิเจนตลอดเวลา ประกาศว่าใส่ท่อไม่ได้ ขอความช่วยเหลือและรถทางเดินหายใจยาก', 'Keep giving oxygen, declare the failed intubation, call for help and the difficult-airway cart'),
    signs: L('ใส่ท่อช่วยหายใจไม่สำเร็จโดยไม่ได้คาดไว้ — เดินหน้าตามแผน A → B → C → D เมื่อแผนก่อนหน้าล้มเหลว และให้ออกซิเจนต่อเนื่องทุกขั้น', 'Unexpected failed intubation — move on through plans A → B → C → D as each fails, with oxygen delivered continuously throughout'),
    src: [{ t: L('DAS 2025: Ahmad I, et al. Br J Anaesth 2026;136(1):283–307 — ลำดับแผน A–D การให้ออกซิเจนต่อเนื่อง และ waveform capnography (อ่านบทคัดย่อครั้งนี้); จำนวนครั้งที่พยายาม (ใส่ท่อ 3 + 1 ครั้ง, supraglottic airway 3 ครั้ง) อ่านจากสำเนาที่สมาคมอื่นเผยแพร่เมื่อทบทวน v3 (พ.ย. 2569) ไม่ได้อ่านซ้ำครั้งนี้', 'DAS 2025: Ahmad I, et al. Br J Anaesth 2026;136(1):283–307 — the sequence of plans A–D, continuous oxygen and waveform capnography (abstract read this time); the numbers of attempts (intubation 3 + 1, supraglottic airway 3) were read from a copy published by another society during the v3 review (Nov 2026), not re-read now'), st: 'A' },
      { t: L('DAS 2015: Frerk C, et al. Br J Anaesth 2015;115(6):827–848 — ทางเลือก "หยุดและคิด" ของแผน B และขั้นตอน scalpel–bougie–tube', 'DAS 2015: Frerk C, et al. Br J Anaesth 2015;115(6):827–848 — the "stop and think" options of plan B and the scalpel–bougie–tube steps'), st: 'K' },
      { t: L('แนวปฏิบัติภาควิชาวิสัญญีวิทยา ศิริราช AS-00-4-017-02 — การดูแลหลังเหตุการณ์', 'Siriraj anesthesiology practice guideline AS-00-4-017-02 — care after the event'), st: 'V' }],
    note: L('ยังเปิดฉบับเต็มและแผนภูมิของ DAS 2025 จากสำนักพิมพ์ไม่ได้ — ทางเลือกของแผน B และขั้นตอนเปิดทางเดินหายใจทางหน้าคอมาจาก DAS 2015 ตามความรู้เดิม ให้ใช้แผนภูมิ DAS ฉบับเต็มที่ติดรถทางเดินหายใจยากประกอบเสมอ', 'The full text and charts of DAS 2025 could not be opened at the publisher — the plan B options and the front-of-neck steps are from DAS 2015 as previously known. Always use the full DAS chart on the difficult-airway cart alongside this card.'),
    secs: () => [
      { h: L('แผน A — ใส่ท่อช่วยหายใจ', 'Plan A — tracheal intubation'), steps: [
        { k: 'a', t: L('ทำให้ความพยายามครั้งแรกมีโอกาสสำเร็จสูงสุด ไม่เกิน 3 ครั้ง + 1 ครั้งโดยผู้ชำนาญกว่า ยืนยันด้วย waveform capnography', 'Make the first attempt the best attempt; at most 3 attempts + 1 by a more experienced colleague; confirm with waveform capnography') },
        { k: 'afail', t: L('ไม่สำเร็จ: ประกาศ "ใส่ท่อไม่ได้" ขอความช่วยเหลือ', 'Failed: declare "failed intubation" and call for help') }] },
      { h: L('แผน B — supraglottic airway', 'Plan B — supraglottic airway'), steps: [
        { k: 'b', t: L('ใส่ supraglottic airway รุ่นที่ 2 ไม่เกิน 3 ครั้ง', 'Insert a second-generation supraglottic airway, at most 3 attempts') },
        { k: 'bok', t: L('ให้ออกซิเจนได้: หยุดและคิด — ปลุกผู้ป่วย · ใส่ท่อผ่าน supraglottic airway · ผ่าตัดต่อโดยไม่ใส่ท่อ · เปิดทางเดินหายใจทางหน้าคอ', 'Oxygenating: stop and think — wake the patient · intubate through the device · proceed without intubation · front-of-neck airway') }] },
      { h: L('แผน C — หน้ากาก', 'Plan C — facemask'), steps: [
        { k: 'c', t: L('ช่วยหายใจด้วยหน้ากาก ให้ยาหย่อนกล้ามเนื้อเต็มที่ ถ้าให้ออกซิเจนได้: ปลุกผู้ป่วย', 'Facemask ventilation with full neuromuscular blockade; if oxygenation is possible, wake the patient') },
        { k: 'cico', t: L('ให้ออกซิเจนไม่ได้: ประกาศ "CICO" และเปิดทางเดินหายใจทางหน้าคอทันที', 'Cannot oxygenate: declare "CICO" and go to the front-of-neck airway at once') }] },
      { h: L('แผน D — เปิดทางเดินหายใจทางหน้าคอฉุกเฉิน (scalpel cricothyroidotomy)', 'Plan D — emergency front-of-neck airway (scalpel cricothyroidotomy)'), steps: [
        { k: 'd1', t: L('อุปกรณ์: มีด scalpel เบอร์ 10 · bougie · ท่อช่วยหายใจมี cuff เบอร์ 6.0', 'Equipment: no. 10 scalpel · bougie · cuffed 6.0 tube') },
        { k: 'd2', t: L('คลำ cricothyroid membrane ได้: แทงมีดตามขวาง หมุนคมมีด 90° ลงทางปลายเท้า สอด bougie เลียบใบมีด แล้วสวมท่อช่วยหายใจตาม bougie', 'Membrane palpable: transverse stab incision, turn the blade 90° with the sharp edge towards the feet, slide the bougie along the blade, railroad the tube') },
        { k: 'd3', t: L('คลำไม่ได้: กรีดผิวหนังแนวกลางตามยาว 8–10 cm แยกเนื้อเยื่อด้วยนิ้วจนคลำ membrane ได้ แล้วทำตามขั้นตอนเดิม', 'Not palpable: 8–10 cm vertical midline skin incision, blunt dissection with the fingers until the membrane is felt, then as above') },
        { k: 'd4', t: L('ยืนยันด้วย waveform capnography และให้ออกซิเจนต่อ', 'Confirm with waveform capnography and continue oxygen') }] }],
    after: [L('ส่งต่อข้อมูลให้ทีมที่ดูแลต่อ และบันทึกในเวชระเบียน: วิธีที่ล้มเหลว วิธีที่ได้ผล และ Cormack–Lehane', 'Hand over to the next team and record in the chart: what failed, what worked and the Cormack–Lehane grade'), L('ทางเดินหายใจยากมาก: พิจารณาติดป้ายข้อมือ และลงทะเบียนการแจ้งเตือนทางวิสัญญี พร้อมมอบบัตรเตือนให้ผู้ป่วย', 'Very difficult airway: consider a wrist tag, register an anesthesia alert and give the patient the alert card')] },
  mth: { ic: 'drop', alert: '', comp: 'Massive blood loss', name: L('เสียเลือดปริมาณมาก (massive transfusion)', 'Massive hemorrhage (massive transfusion)'), first: L('โทรธนาคารเลือดเพื่อเปิด MTP ระบุแพทย์และพยาบาลผู้ประสาน', 'Phone the blood bank to activate the MTP; name the coordinating doctor and nurse'),
    signs: d => L(`เสียเลือดมากกว่า 1 blood volume ใน 24 ชม. · มากกว่า 50% ของ blood volume ใน 3 ชม. · หรือเร็วกว่า 150 mL/นาที${d ? ` — ปริมาตรเลือดโดยประมาณของผู้ป่วยรายนี้ ${crOne(d.mth.bv, 'mL')} (${d.child ? 80 : 70} mL/kg เป็นค่าประมาณทั่วไป) ครึ่งหนึ่ง = ${crOne(d.mth.half, 'mL')}` : ''}`,
      `Loss of more than 1 blood volume in 24 h · more than 50 % of the blood volume in 3 h · or faster than 150 mL/min${d ? ` — this patient's estimated blood volume ${crOne(d.mth.bv, 'mL')} (${d.child ? 80 : 70} mL/kg, a general estimate); half = ${crOne(d.mth.half, 'mL')}` : ''}`),
    src: [{ t: L('แนวปฏิบัติภาควิชาวิสัญญีวิทยา ศิริราช AS-00-4-021-02 และแผนภูมิ MTP TM-IH-D-032-00', 'Siriraj anesthesiology practice guideline AS-00-4-021-02 and MTP flow chart TM-IH-D-032-00'), st: 'V' }, { t: L('แนวทางการรับเลือดปริมาณมาก (MBT protocol) โรงพยาบาลรามาธิบดี', 'Ramathibodi massive blood transfusion (MBT) protocol'), st: 'V' }],
    note: L('ชุดเลือดเป็นตัวอย่างของโรงพยาบาลศิริราช — ใช้ตามข้อตกลงกับธนาคารเลือดของหน่วยงานท่าน', 'The packs are the Siriraj example — follow the agreement with your own blood bank.'),
    secs: d => [
      { h: L('เปิดระบบ', 'Activate'), steps: [
        { k: 'call', t: L('เรียกคนช่วย แจ้งศัลยแพทย์ วิสัญญีแพทย์เจ้าของไข้ตัดสินใจเปิด MTP', 'Call for help, tell the surgeon; the attending anesthesiologist decides to activate the MTP') },
        { k: 'bank', t: L('โทรธนาคารเลือด: ชื่อ HN ผู้ใหญ่หรือเด็ก และชุดที่ต้องการ', 'Phone the blood bank: name, hospital number, adult or child, and the pack wanted'), bank: true },
        { k: 'team', t: L('ระบุแพทย์และพยาบาลผู้ประสาน MTP และผู้วิ่งรับเลือด ส่งใบขอเลือดพร้อม EDTA 6 mL', 'Name the MTP doctor, the MTP nurse and a runner; send the request form with 6 mL of EDTA blood') }] },
      { h: L('ชุดเลือด (ตัวอย่างของศิริราช)', 'Packs (Siriraj example)'), steps: [
        { k: 'p1', t: L('ชุดที่ 1: PRC 4 U + FFP 2 U', 'Pack 1: 4 U red cells + 2 U FFP') }, { k: 'p2', t: L('ชุดที่ 2: PRC 4 U + FFP 4 U + เกล็ดเลือด 6 U', 'Pack 2: 4 U red cells + 4 U FFP + 6 U platelets') },
        { k: 'p3', t: L('ชุดที่ 3: PRC 4 U + FFP 4 U + cryoprecipitate 10 U แล้วสลับชุดที่ 2 และ 3', 'Pack 3: 4 U red cells + 4 U FFP + 10 U cryoprecipitate, then alternate packs 2 and 3'), d: L('รามาธิบดี: PRC และเกล็ดเลือดพร้อมใน ~15 นาที · FFP และ cryoprecipitate ~40 นาที', 'Ramathibodi: red cells and platelets ready in ~15 minutes · FFP and cryoprecipitate ~40 minutes') }] },
      { h: L('ยา', 'Drugs'), steps: [
        { k: 'txa', t: L('Tranexamic acid 1 g IV ใน 10 นาที แล้ว 1 g ทุก 8 ชั่วโมง', 'Tranexamic acid 1 g IV over 10 minutes, then 1 g every 8 hours') },
        { k: 'ca', t: L('10% calcium gluconate 1–3 g IV เมื่อระบบไหลเวียนไม่คงที่หรือ QT ยาวโดยไม่ทราบสาเหตุ — ไม่ต้องรอผล lab', '10 % calcium gluconate 1–3 g IV for cardiovascular compromise or unexplained QT prolongation — do not wait for the laboratory') }] },
      { h: L('เป้าหมายและขนาดตามน้ำหนัก', 'Targets, and amounts by weight'), steps: [
        { k: 'tgt', t: L('Hb 7–9 g/dL · เกล็ดเลือด > 50,000 (> 100,000 ใน trauma รุนแรงหรือบาดเจ็บระบบประสาท) · PT/aPTT ratio < 1.5 · fibrinogen > 150 mg/dL · อุณหภูมิ 37 °C · ionized calcium > 1.13 mmol/L', 'Hb 7–9 g/dL · platelets > 50,000 (> 100,000 in severe trauma or CNS injury) · PT/aPTT ratio < 1.5 · fibrinogen > 150 mg/dL · temperature 37 °C · ionized calcium > 1.13 mmol/L') },
        { k: 'wt', t: L('ให้ส่วนประกอบของเลือดตามน้ำหนัก', 'Components by weight'), d: L(`FFP ${crKg('10–15 mL/kg', d && crRange(d.mth.ffp, 'mL'))} · cryoprecipitate ${crKg('1 U ต่อ 10 kg', d && crOne(d.mth.cryo, 'U'))} · เกล็ดเลือด ${crKg('10–15 mL/kg', d && crRange(d.mth.plt, 'mL'))}`, `FFP ${crKg('10–15 mL/kg', d && crRange(d.mth.ffp, 'mL'))} · cryoprecipitate ${crKg('1 U per 10 kg', d && crOne(d.mth.cryo, 'U'))} · platelets ${crKg('10–15 mL/kg', d && crRange(d.mth.plt, 'mL'))}`) }] },
      { h: L('ระหว่างนั้น', 'Meanwhile'), steps: [
        { k: 'lab', t: L('ส่ง CBC, PT, aPTT, fibrinogen (หรือ TEG/ROTEM), calcium, ABG, lactate, electrolytes', 'Send CBC, PT, aPTT, fibrinogen (or TEG/ROTEM), calcium, ABG, lactate, electrolytes') },
        { k: 'warm', t: L('อุ่นทุกอย่าง: เครื่องอุ่นสารน้ำ ผ้าห่มลมร้อน วัด core temperature · พิจารณา cell salvage', 'Warm everything: fluid warmer, warming blanket, core temperature · consider cell salvage') }] },
      { h: L('ยุติ', 'Stop'), steps: [{ k: 'stop', t: L('เลือดหยุดแล้ว: โทรแจ้งธนาคารเลือด และคืนกระติกเลือดภายใน 30 นาที', 'Bleeding controlled: phone the blood bank and return the cooler within 30 minutes') }] }],
    after: [L('บันทึกปริมาณเลือดที่เสียและส่วนประกอบของเลือดที่ให้ทั้งหมดในบันทึกการระงับความรู้สึก', 'Record the blood loss and every component given in the anesthetic record')] },
  last: { ic: 'syringe', alert: '', comp: 'LAST (local anesthetic systemic toxicity)', name: L('พิษจากยาชา (LAST)', 'Local anesthetic systemic toxicity (LAST)'), first: L('หยุดฉีดยาชา เรียกคนช่วย นำชุด LAST (lipid emulsion 20%) มา', 'Stop injecting, call for help, get the LAST kit (20 % lipid emulsion)'),
    signs: L('หลังฉีดยาชา: หมดสติ ชัก หัวใจเต้นผิดจังหวะรุนแรง (VT/VF) ความดันโลหิตตก หรือหัวใจหยุดเต้น — ให้ lipid emulsion ตั้งแต่เนิ่น ๆ', 'After a local anesthetic: loss of consciousness, seizure, severe arrhythmia (VT/VF), hypotension or cardiac arrest — give lipid emulsion early'),
    src: [{ t: L('ASRA LAST checklist v1.1 (2020) — ASRA แจ้งว่ากำลังทบทวน คาดว่าจะปรับปรุงต้นปี 2027', 'ASRA LAST checklist v1.1 (2020) — ASRA says it is under review, update expected early 2027'), st: 'V' }, { t: L('แนวปฏิบัติภาควิชาวิสัญญีวิทยา ศิริราช AS-01-4-001-03 (23 มิ.ย. 2569)', 'Siriraj anesthesiology practice guideline AS-01-4-001-03 (23 Jun 2026)'), st: 'V' }],
    note: L('อัตราหยด lipid ในการ์ดนี้ใช้ตาม ASRA', 'The lipid infusion rate on this card follows ASRA.'),
    secs: d => [
      { h: L('ทันที', 'At once'), steps: [
        { k: 'stop', t: L('หยุดฉีดยาชา เรียกคนช่วย นำชุด LAST มา', 'Stop the local anesthetic, call for help, get the LAST kit') },
        { k: 'o2', t: L('ดูแลทางเดินหายใจ ให้ออกซิเจน 100% · พิจารณาแจ้งทีม cardiopulmonary bypass', 'Manage the airway, give 100 % oxygen · consider alerting the cardiopulmonary bypass team') }] },
      { h: L('Lipid emulsion 20%', 'Lipid emulsion 20 %'), steps: [
        { k: 'bolus', t: L('Bolus ใน 2–3 นาที', 'Bolus over 2–3 minutes'), d: !d ? L('> 70 kg: ~100 mL · < 70 kg: ~1.5 mL/kg', '> 70 kg: ~100 mL · < 70 kg: ~1.5 mL/kg') : d.last.big ? L('น้ำหนัก > 70 kg: <b>100 mL</b>', 'weight > 70 kg: <b>100 mL</b>') : L(`1.5 mL/kg = ${crOne(d.last.bolus, 'mL')}`, `1.5 mL/kg = ${crOne(d.last.bolus, 'mL')}`) },
        { k: 'inf', t: L('ตามด้วยหยดต่อเนื่อง', 'Then the infusion'), d: !d ? L('> 70 kg: ~250 mL ใน 15–20 นาที · < 70 kg: ~0.25 mL/kg/min (ใช้ pump ถ้า < 40 kg)', '> 70 kg: ~250 mL over 15–20 minutes · < 70 kg: ~0.25 mL/kg/min (use a pump below 40 kg)') : d.last.big ? L('น้ำหนัก > 70 kg: <b>250 mL</b> ใน 15–20 นาที', 'weight > 70 kg: <b>250 mL</b> over 15–20 minutes') : L(`0.25 mL/kg/min = ${crOne(d.last.inf, 'mL/min')}`, `0.25 mL/kg/min = ${crOne(d.last.inf, 'mL/min')}`) },
        { k: 'again', t: L('ยังไม่คงที่: ให้ bolus ซ้ำ และเพิ่มอัตราหยดเป็น 2 เท่า', 'Still unstable: repeat the bolus and double the infusion'), d: L(`ขนาดสูงสุด ${crKg('12 mL/kg', d && crOne(d.last.max, 'mL'))} · ให้ต่ออย่างน้อย 15 นาทีหลังระบบไหลเวียนคงที่`, `maximum ${crKg('12 mL/kg', d && crOne(d.last.max, 'mL'))} · continue for at least 15 minutes after the circulation is stable`) }] },
      { h: L('ชัก', 'Seizure'), steps: [{ k: 'sz', t: L('ใช้ benzodiazepine เป็นหลัก · propofol ครั้งละ 20 mg เฉพาะเมื่อไม่มี benzodiazepine และหลีกเลี่ยงเมื่อระบบไหลเวียนไม่คงที่', 'Benzodiazepine preferred · propofol in 20 mg steps only if no benzodiazepine is at hand, and not when the circulation is unstable') }] },
      { h: L('หัวใจหยุดเต้นหรือระบบไหลเวียนไม่คงที่', 'Cardiac arrest or unstable circulation'), steps: [
        { k: 'epi', t: L('Epinephrine เริ่มไม่เกิน 1 mcg/kg (ไม่ใช่ 1 mg)', 'Epinephrine, start at no more than 1 mcg/kg (not 1 mg)'), d: d ? L(`≤ ${crOne(d.last.epi, 'mcg')}`, `≤ ${crOne(d.last.epi, 'mcg')}`) : '' },
        { k: 'avoid', t: L('หลีกเลี่ยง: vasopressin · calcium channel blocker · beta-blocker · ยาชาเพิ่ม', 'Avoid: vasopressin · calcium-channel blockers · beta-blockers · more local anesthetic'), links: ['arrest'] }] }],
    after: [L('เฝ้าสังเกต 2 ชั่วโมงหลังชัก และ 4–6 ชั่วโมงหลังระบบไหลเวียนไม่คงที่', 'Observe for 2 hours after a seizure and 4–6 hours after cardiovascular instability')] },
  mh: { ic: 'flame', alert: 'mh', comp: 'Suspected malignant hyperthermia', name: L('Malignant hyperthermia', 'Malignant hyperthermia'), first: L('หยุดยาดมสลบ เรียกคนช่วย นำ dantrolene มา', 'Stop the volatile agent, call for help, get the dantrolene'),
    signs: L('ระยะแรก: masseter spasm หลังให้ succinylcholine · EtCO₂ สูงขึ้นโดยไม่มีสาเหตุ · หัวใจเต้นเร็วหรือผิดจังหวะ · หายใจเร็ว · acidosis — ระยะหลัง: ไข้ขึ้นเร็ว (ถึง 43 °C) กล้ามเนื้อแข็งเกร็ง ปัสสาวะสีโคล่า hyperkalemia DIC ความดันตก', 'Early: masseter spasm after succinylcholine · unexplained rise of EtCO₂ · tachycardia or arrhythmia · tachypnea · acidosis — late: rapid fever (up to 43 °C), rigidity, cola-coloured urine, hyperkalemia, DIC, hypotension'),
    src: [{ t: L('แนวปฏิบัติภาควิชาวิสัญญีวิทยา ศิริราช AS-00-4-022-03 (5 มิ.ย. 2568)', 'Siriraj anesthesiology practice guideline AS-00-4-022-03 (5 Jun 2025)'), st: 'V' },
      { t: L('Sereeyotin J, Bunchungmongkol N. วิสัญญีสาร 2569;52(5):357–363 — บททบทวนแนวทาง MH ของราชวิทยาลัยวิสัญญีแพทย์ฯ พ.ศ. 2569 (ยังไม่ได้อ่านตัวแนวทางฉบับเต็ม)', 'Sereeyotin J, Bunchungmongkol N. Thai J Anesthesiol 2026;52(5):357–363 — review of the RCAT MH guideline 2026 (the guideline itself was not read)'), st: 'V' }],
    note: L('ขนาดยาแก้ hyperkalemia เป็นขนาดผู้ใหญ่ตามแนวปฏิบัติ ผู้ป่วยเด็กให้ปรับตามแนวทางของหน่วยงาน', 'The hyperkalemia doses are the adult doses of the guideline; for children follow your unit\'s guideline.'),
    secs: d => [
      { h: L('ทันที', 'At once'), steps: [
        { k: 'call', t: L('เรียกคนช่วย แจ้งศัลยแพทย์ให้จบการผ่าตัดเร็วที่สุด', 'Call for help; tell the surgeon to finish as fast as possible') },
        { k: 'stop', t: L('หยุดยาดมสลบ ถอด vaporizer ออก เปลี่ยนเป็น TIVA', 'Stop the volatile agent, remove the vaporizer, change to TIVA') },
        { k: 'o2', t: L('ออกซิเจน 100% อัตราไหลสูงสุด เพิ่ม minute ventilation เป็น 2–3 เท่า', '100 % oxygen at maximum flow; raise minute ventilation to 2–3 times normal'), d: L('เปลี่ยนวงจรช่วยหายใจ · ถ้าเปลี่ยนเครื่องไม่ได้ให้ flush ด้วยออกซิเจน ≥ 10 L/min · charcoal filter ยังไม่มีจำหน่ายในประเทศไทย', 'Change the breathing circuit · if the machine cannot be changed, flush with oxygen ≥ 10 L/min · charcoal filters are not available in Thailand') }] },
      { h: L('Dantrolene — ให้เร็วที่สุด', 'Dantrolene — as early as possible'), steps: [
        { k: 'dant', t: L('ครั้งแรก 2–3 mg/kg (น้ำหนักจริง ไม่เกิน 300 mg ต่อครั้ง)', 'First dose 2–3 mg/kg (actual body weight, at most 300 mg per dose)'), d: d ? L(`= ${crRange(d.mh.first, 'mg')} = <b>${d.mh.vials[0]}${d.mh.vials[1] !== d.mh.vials[0] ? '–' + d.mh.vials[1] : ''} ขวด</b> · ขวดละ 20 mg ผสม sterile water 60 mL เท่านั้น เขย่าอย่างน้อย 20 วินาที ให้ทางเส้นเลือดใหญ่`, `= ${crRange(d.mh.first, 'mg')} = <b>${d.mh.vials[0]}${d.mh.vials[1] !== d.mh.vials[0] ? '–' + d.mh.vials[1] : ''} vials</b> · each 20 mg vial in 60 mL of sterile water only, shaken for at least 20 seconds, into a large vein`) : L('ขวดละ 20 mg ผสม sterile water 60 mL เท่านั้น เขย่าอย่างน้อย 20 วินาที ให้ทางเส้นเลือดใหญ่', 'each 20 mg vial in 60 mL of sterile water only, shaken for at least 20 seconds, into a large vein') },
        { k: 'rep', t: L('ให้ซ้ำ 1 mg/kg ทุก 5 นาที จนอุณหภูมิ < 38.5 °C และ PaCO₂ < 6 kPa (45 mmHg)', 'Repeat 1 mg/kg every 5 minutes until temperature < 38.5 °C and PaCO₂ < 6 kPa (45 mmHg)'), d: d ? L(`= ${crOne(d.mh.rep, 'mg')} (${d.mh.repVials} ขวด) ต่อครั้ง`, `= ${crOne(d.mh.rep, 'mg')} (${d.mh.repVials} vials) each time`) : '', tm: { every: 300, l: L('ครบ 5 นาที — ให้ dantrolene 1 mg/kg ซ้ำถ้ายังไม่ถึงเป้าหมาย', '5 minutes — repeat dantrolene 1 mg/kg if the end-points are not reached') } },
        { k: 'rethink', t: L('ให้รวมถึง 10 mg/kg แล้วยังไม่ดีขึ้น: ทบทวนการวินิจฉัย (ให้ต่อได้)', 'No improvement by a total of 10 mg/kg: reconsider the diagnosis (it may be continued)'), d: d ? L(`10 mg/kg = ${crOne(d.mh.rethink, 'mg')}`, `10 mg/kg = ${crOne(d.mh.rethink, 'mg')}`) : '' }] },
      { h: L('ลดอุณหภูมิ', 'Cooling'), steps: [{ k: 'cool', t: L('สารน้ำเย็น 4–20 °C ทางหลอดเลือด · ล้างกระเพาะและกระเพาะปัสสาวะด้วยน้ำเย็น · ประคบเย็นที่คอ ขาหนีบ ศีรษะ · ลดอุณหภูมิห้อง — หยุดเมื่อถึง 38 °C', 'Cold IV fluid 4–20 °C · cold gastric and bladder lavage · surface cooling at the neck, groin and head · cool the room — stop at 38 °C') }] },
      { h: L('รักษาภาวะที่ตามมา', 'Treat what follows'), steps: [
        { k: 'acid', t: L('Acidosis: 7.5% sodium bicarbonate 1–2 mEq/kg เป้าหมาย pH ≥ 7.3', 'Acidosis: 7.5 % sodium bicarbonate 1–2 mEq/kg, aim for pH ≥ 7.3'), d: d ? L(`= ${crRange(d.mh.bicarb, 'mEq')}`, `= ${crRange(d.mh.bicarb, 'mEq')}`) : '' },
        { k: 'k', t: L('Hyperkalemia (ขนาดผู้ใหญ่): 50% glucose 50 mL + regular insulin 5–10 U IV · 7.5% sodium bicarbonate 50 mL · furosemide 20 mg', 'Hyperkalemia (adult doses): 50 % glucose 50 mL + regular insulin 5–10 U IV · 7.5 % sodium bicarbonate 50 mL · furosemide 20 mg'), d: L('10% calcium chloride หรือ calcium gluconate 5–10 mL เฉพาะเมื่อจำเป็น', '10 % calcium chloride or calcium gluconate 5–10 mL only if needed') },
        { k: 'arr', t: L('หัวใจเต้นผิดจังหวะ: มักดีขึ้นเมื่อแก้ acidosis และ potassium — ห้ามใช้ calcium channel blocker ร่วมกับ dantrolene', 'Arrhythmia: usually settles once acidosis and potassium are corrected — NO calcium-channel blockers with dantrolene') },
        { k: 'urine', t: L('รักษาปัสสาวะ ≥ 2 mL/kg/ชม.', 'Keep urine output ≥ 2 mL/kg/h'), d: d ? L(`= ≥ ${crOne(d.mh.urine, 'mL/ชม.')}`, `= ≥ ${crOne(d.mh.urine, 'mL/h')}`) : '' }] },
      { h: L('เฝ้าระวังและส่งตรวจ', 'Monitor and send'), steps: [{ k: 'lab', t: L('core temperature, arterial line, ECG, EtCO₂ · ส่ง ABG, potassium, BUN/Cr, CK, myoglobin (เลือดและปัสสาวะ), PT/PTT', 'Core temperature, arterial line, ECG, EtCO₂ · send ABG, potassium, BUN/Cr, CK, myoglobin (blood and urine), PT/PTT') }] }],
    after: [L('ดูแลใน ICU อย่างน้อย 24–48 ชั่วโมง · กลับเป็นซ้ำภายใน 6 ชม.: dantrolene 1 mg/kg · หลัง 6 ชม.: 2–3 mg/kg', 'ICU for at least 24–48 hours · recurrence within 6 h: dantrolene 1 mg/kg · after 6 h: 2–3 mg/kg'),
      L('ให้คำปรึกษาผู้ป่วยและครอบครัว (ความเสี่ยงของญาติสายตรงลำดับที่ 1: 50% ลำดับที่ 2: 25% ลำดับที่ 3: 12.5%) ส่งตรวจยีน RYR1/CACNA1S (EDTA 6 mL) และลงทะเบียนการแจ้งเตือนทางวิสัญญี', 'Counsel the patient and family (risk for first-degree relatives 50 %, second 25 %, third 12.5 %), send RYR1/CACNA1S testing (6 mL EDTA) and register an anesthesia alert')] }
};
const CR_SRC_ST = { V: L('อ่านจากเอกสารต้นทางแล้ว', 'read from the source'), A: L('อ่านได้เฉพาะบทคัดย่อ', 'abstract only'), K: L('จากความรู้เดิม ยังไม่ได้อ่านซ้ำ', 'from earlier knowledge, not re-read') };
/* ---------- state of the session ---------- */
function crState() { if (!S.cr) S.cr = { cid: '', w: '', age: '', ticks: {}, tm: {}, t0: {}, logged: {} }; return S.cr; }
function crUse(cid) {
  const st = crState(); if ((cid || '') === st.cid && st.init) return st;
  const c = cid ? caseById(cid) : null, p = c ? pt(c.pid) : null;
  Object.assign(st, { init: true, cid: c ? c.id : '', ticks: {}, tm: {}, t0: {}, logged: {} });
  if (c) { st.w = num(c.preop && c.preop.bw) || num(p.vitals && p.vitals.bw) || ''; st.age = ageYMD(p.dob).y; }
  return st;
}
const crClock = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const crMS = s => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;
const crStepsOf = (k, d) => CR_DEF[k].secs(d).flatMap(s => s.steps.map(x => ({ ...x, sec: s })));
function crCardHTML(k) {
  const st = crState(), def = CR_DEF[k], d = crDoses(+st.w, st.age), c = st.cid ? caseById(st.cid) : null, p = c ? pt(c.pid) : null, n = { i: 0 };
  const step = x => { const key = `${k}.${x.k}`, at = st.ticks[key], tm = st.tm[key]; return `<li class="cr-step${at ? ' done' : ''}" data-k="${key}"><label class="cr-ck"><input type="checkbox" data-cr="${key}"${at ? ' checked' : ''}><span class="cr-no">${++n.i}</span><span class="cr-tx"><b>${tx(x.t)}</b>${x.d && tx(x.d) ? `<span class="cr-d">${tx(x.d)}</span>` : ''}${x.bank && p ? `<span class="cr-d">${crBankLine(c, p)}</span>` : ''}</span></label>
      <span class="cr-side"><output class="cr-at" data-at="${key}">${at ? esc(at) : ''}</output>${x.tm ? `<button class="btn sm cr-tm${tm ? ' on' : ''}" data-act="crTimer" data-key="${key}" data-every="${x.tm.every}"${x.tm.once ? ' data-once="1"' : ''} data-msg="${esc(tx(x.tm.l))}">${ico('timer')}<span data-tm="${key}">${tm ? crMS(Math.max(0, x.tm.every - ((Date.now() - tm.start) / 1000) % x.tm.every)) : T(`จับเวลา ${x.tm.every / 60} นาที`, `${x.tm.every / 60}-minute timer`)}</span></button>` : ''}${x.links ? x.links.map(l => `<button class="btn sm" data-go="crisis" data-k="${l}"${st.cid ? ` data-cid="${st.cid}"` : ''}>${ico(CR_DEF[l].ic)}${esc(tx(CR_DEF[l].name).split(' (')[0])}</button>`).join('') : ''}</span></li>`; };
  const signs = typeof def.signs === 'function' ? def.signs(d) : def.signs, canLog = c && isAnes() && ['intraop', 'pacu'].includes(c.status), ticked = Object.keys(st.ticks).filter(x => x.startsWith(k + '.')).length;
  return `<article class="cr-card" data-card="${k}"><header class="cr-h"><span class="cr-ic" aria-hidden="true">${ico(def.ic)}</span><div><h2 tabindex="-1">${esc(tx(def.name))}</h2><p class="cr-first">${esc(tx(def.first))}</p></div><div class="cr-el"><span>${T('เวลาตั้งแต่ติ๊กข้อแรก', 'Since the first tick')}</span><output data-el="${k}">${st.t0[k] ? crMS((Date.now() - st.t0[k]) / 1000) : '--:--'}</output></div></header>
    <p class="cr-signs">${ico('eye')}<span>${tx(signs)}</span></p>
    ${typeof crFigHTML === 'function' ? crFigHTML(k, d) : ''}
    ${def.secs(d).map(s => `<section class="cr-sec"><h3>${esc(tx(s.h))}</h3><ol class="cr-steps">${s.steps.map(step).join('')}</ol></section>`).join('')}
    <section class="cr-sec after"><h3>${T('หลังเหตุการณ์', 'After the event')}</h3><ul>${def.after.map(a => `<li>${esc(tx(a))}</li>`).join('')}</ul></section>
    <div class="cr-acts">${c ? `<button class="btn pri" data-act="crLog" data-k="${k}"${canLog && ticked ? '' : ' disabled'}>${ico('clip')}${T('บันทึกลงบันทึกการระงับความรู้สึก', 'Write into the anesthetic record')}</button>${canLog ? '' : `<span class="muted small">${T('บันทึกได้เมื่อผู้ป่วยอยู่ระหว่างผ่าตัดหรือในห้องพักฟื้น', 'Possible while the patient is in theatre or in recovery')}</span>`}` : (canReport() ? `<button class="btn" data-act="incReport" data-ev="${esc(def.comp)}">${ico('alert')}${T('รายงานอุบัติการณ์', 'Report an incident')}</button>` : '')}
      ${p && def.alert && isAnes() ? `<button class="btn" data-act="${alertsOf(p.id).some(a => a.type === def.alert) ? 'alOpen' : 'alNew'}" data-pid="${p.id}" data-k="${def.alert}">${ico('card')}${alertsOf(p.id).some(a => a.type === def.alert) ? T('ดูบัตรเตือนของผู้ป่วย', 'See the patient\'s alert card') : T('ลงทะเบียนการแจ้งเตือนทางวิสัญญี', 'Register an anesthesia alert')}</button>` : ''}
      <button class="btn ghost" data-act="crReset" data-k="${k}">${ico('refresh')}${T('ล้างเครื่องหมายของการ์ดนี้', 'Clear this card\'s ticks')}</button></div>
    <footer class="cr-src"><p><b>${T('ที่มา', 'Sources')}</b></p><ul>${def.src.map(s => `<li>${esc(tx(s.t))} <span class="pill ${s.st === 'V' ? 'ok' : 'warn'}">${esc(tx(CR_SRC_ST[s.st]))}</span></li>`).join('')}</ul>${def.note ? `<p>${esc(tx(def.note))}</p>` : ''}
      <p>${T('แนวปฏิบัติของภาควิชาเป็นตัวอย่างจากโรงพยาบาลมหาวิทยาลัยไทย ไม่ใช่ข้อกำหนดระดับประเทศ — ใช้ตามแนวทางของหน่วยงานท่าน', 'Department guidelines are examples from Thai university hospitals, not national rules — follow your own unit\'s guideline.')}</p></footer></article>`;
}
const crBankLine = (c, p) => { const b = typeof bbOf === 'function' ? bbOf(p) : null, e = typeof bloodEval === 'function' ? bloodEval(c) : null; return `${esc(ptName(p))} · HN ${p.hn}${p.blood ? ` · ${T('หมู่เลือด', 'group')} ${esc(p.blood.abo || '?')} Rh ${esc(/neg/i.test(p.blood.rh || '') ? '−' : '+')}` : ''}${e && e.st ? ` · ${esc(tx(BL_ST[e.st].l))}` : ''}${b && b.units ? ` · ${T('เตรียมไว้', 'ready')} ${b.units} U` : ''}`; };
const crKindHTML = d => d ? (d.child ? `<span class="pill warn">${T('คำนวณแบบเด็ก (อายุไม่เกิน 12 ปี)', 'Child rules (12 years or younger)')}</span>` : `<span class="pill">${T('คำนวณแบบผู้ใหญ่', 'Adult rules')}</span>`) : `<span class="pill warn">${T('ยังไม่มีน้ำหนัก — แสดงเฉพาะขนาดต่อกิโลกรัม', 'No weight yet — only per-kilogram doses are shown')}</span>`;
/* a new weight or age redraws the card only: the two boxes keep the focus, ticks and timers stay */
function crRefresh() { const st = crState(), card = $('.cr-card'), kind = $('.cr-kind'); if (kind) kind.innerHTML = crKindHTML(crDoses(+st.w, st.age)); if (card) card.outerHTML = crCardHTML(card.dataset.card); }
V.crisis = q => {
  const st = crUse(q.cid != null ? q.cid : (q.k ? crState().cid : '')), k = CR_DEF[q.k] ? q.k : '', c = st.cid ? caseById(st.cid) : null, p = c ? pt(c.pid) : null, d = crDoses(+st.w, st.age);
  setTimeout(crTickStart, 30);
  return `${pageHead(T('คู่มือภาวะวิกฤตในห้องผ่าตัด', 'Crisis manual for the operating room'), T('เลือกเหตุการณ์ ติ๊กแต่ละขั้นเมื่อทำแล้ว (ระบบจดเวลาให้) ขนาดยาคิดจากน้ำหนักของผู้ป่วย', 'Choose the event, tick each step as it is done (the time is kept); doses are worked out from the patient\'s weight'))}
    <p class="cr-warn">${ico('info')}<span>${T('ระบบต้นแบบเพื่อการสาธิต ไม่ใช่เครื่องมือแพทย์ — ตรวจขนาดยากับแนวทางของหน่วยงานก่อนใช้จริง และใช้บัตรช่วยจำฉบับเต็มของหน่วยงานประกอบเสมอ', 'A prototype for demonstration, not a medical device — check every dose against your unit\'s guideline, and always use your unit\'s own full aide-memoire.')}</span></p>
    <div class="cr-bar"><div class="cr-pt">${p ? `${ico('user')}<span><b>${esc(ptName(p))}</b> <span class="muted small">HN ${p.hn} <span class="sep"></span> ${sexL(p.sex)} ${ageText(p.dob)} <span class="sep"></span> ${esc(c.or)}</span></span> <button class="btn sm ghost" data-go="case" data-id="${c.id}">${T('กลับไปบันทึกผู้ป่วย', 'Back to the record')}</button>` : `${ico('user')}<span class="muted">${T('ไม่ได้เปิดจากผู้ป่วย — พิมพ์น้ำหนักเพื่อคำนวณขนาดยา', 'Not opened from a patient — type the weight to work out doses')}</span>`}</div>
      <label class="cr-in"><span>${T('น้ำหนัก (kg)', 'Weight (kg)')}</span><input class="in" id="cr-w" type="number" inputmode="decimal" min="1" max="300" step="any" value="${st.w}"></label>
      <label class="cr-in"><span>${T('อายุ (ปี)', 'Age (years)')}</span><input class="in" id="cr-age" type="number" inputmode="numeric" min="0" max="120" step="1" value="${st.age}"></label>
      <span class="cr-kind" aria-live="polite">${crKindHTML(d)}</span></div>
    <nav class="cr-idx${k ? ' small' : ''}" aria-label="${T('เหตุการณ์วิกฤต', 'Crises')}">${CR_ORDER.map(x => `<button class="cr-tile${x === k ? ' on' : ''}" data-go="crisis" data-k="${x}"${st.cid ? ` data-cid="${st.cid}"` : ''} aria-pressed="${x === k}">${ico(CR_DEF[x].ic)}<b>${esc(tx(CR_DEF[x].name))}</b>${k ? '' : `<span>${esc(tx(CR_DEF[x].first))}</span>`}${Object.keys(st.ticks).some(t => t.startsWith(x + '.')) ? `<em class="pill ok">${ico('check')}${Object.keys(st.ticks).filter(t => t.startsWith(x + '.')).length}</em>` : ''}</button>`).join('')}</nav>
    <div id="cr-live" class="vh" aria-live="assertive"></div>
    ${k ? crCardHTML(k) : `<p class="muted small">${T('แต่ละการ์ดบอกที่มาและระดับการตรวจสอบของตัวเองไว้ท้ายการ์ด', 'Each card names its sources, and how far they were checked, at its foot.')}</p>`}`;
};
/* ticking a step keeps the time; nothing is re-drawn, so running timers are not disturbed */
document.addEventListener('change', e => {
  const el = e.target; if (!el || !el.dataset) return;
  if (el.dataset.cr) { const st = crState(), key = el.dataset.cr, k = key.split('.')[0], li = el.closest('.cr-step');
    if (el.checked) { st.ticks[key] = crClock(); if (!st.t0[k]) st.t0[k] = Date.now(); } else { delete st.ticks[key]; delete st.logged[key]; }
    li.classList.toggle('done', el.checked); li.querySelector('.cr-at').textContent = st.ticks[key] || '';
    const b = $('.cr-card [data-act="crLog"]'), c = st.cid ? caseById(st.cid) : null; if (b) b.disabled = !(c && isAnes() && ['intraop', 'pacu'].includes(c.status) && Object.keys(st.ticks).some(x => x.startsWith(k + '.'))); }
  if (el.id === 'cr-w' || el.id === 'cr-age') { const st = crState(); st.w = $('#cr-w').value; st.age = $('#cr-age').value; crRefresh(); }
});
let CR_INT = null;
function crTickStart() { if (CR_INT || !$('.cr-card')) return; CR_INT = setInterval(crTick, 1000); }
function crTick() {
  if (S.route.v !== 'crisis' || !$('.cr-card')) { clearInterval(CR_INT); CR_INT = null; return; }
  const st = crState(), now = Date.now();
  $$('[data-el]').forEach(o => { const t0 = st.t0[o.dataset.el]; if (t0) o.textContent = crMS((now - t0) / 1000); });
  Object.keys(st.tm).forEach(key => { const tm = st.tm[key], el = $(`[data-tm="${key}"]`), sec = (now - tm.start) / 1000, lap = Math.floor(sec / tm.every);
    if (lap > tm.lap) { tm.lap = lap; const live = $('#cr-live'); if (live) live.textContent = tm.msg; toast(tm.msg, 'warn'); const b = el && el.closest('.cr-tm'); if (b) { b.classList.add('due'); setTimeout(() => b.classList.remove('due'), 8000); } if (tm.once) { delete st.tm[key]; if (el) { el.textContent = T('ครบเวลาแล้ว', 'Time is up'); el.closest('.cr-tm').classList.remove('on'); } return; } }
    if (el) el.textContent = crMS(Math.max(0, tm.every - sec % tm.every)); });
}
function crLog(k) {
  const st = crState(), c = st.cid ? caseById(st.cid) : null, def = CR_DEF[k]; if (!c || !isAnes() || !['intraop', 'pacu'].includes(c.status)) return;
  const d = crDoses(+st.w, st.age), steps = crStepsOf(k, d), plain = h => String(h).replace(/<[^>]+>/g, ''), ticked = steps.filter(x => st.ticks[`${k}.${x.k}`]).sort((a, b) => st.ticks[`${k}.${a.k}`].localeCompare(st.ticks[`${k}.${b.k}`]));
  if (!ticked.length) return;
  const fresh = ticked.filter(x => !st.logged[`${k}.${x.k}`]), first = st.ticks[`${k}.${ticked[0].k}`].slice(0, 5), name = tx(def.name).split(' (')[0];
  const line = x => `${st.ticks[`${k}.${x.k}`].slice(0, 5)} ${plain(tx(x.t))}${x.d && tx(x.d) ? ' — ' + plain(tx(x.d)) : ''}`;
  if (c.status === 'intraop') { c.intra.events = c.intra.events || []; fresh.forEach(x => c.intra.events.push({ t: st.ticks[`${k}.${x.k}`].slice(0, 5), c: 'other', n: `${name}: ${plain(tx(x.t))}${x.d && tx(x.d) ? ' — ' + plain(tx(x.d)) : ''}`.slice(0, 220) })); c.intra.events.sort((a, b) => a.t.localeCompare(b.t)); }
  const rec = c.status === 'intraop' ? c.intra : c.pacu, list = c.status === 'intraop' ? COMP_GROUPS : PACU_COMP_GROUPS, ev = list.some(g => g.o.includes(def.comp)) ? def.comp : (list.flatMap(g => g.o).find(o => o.split(' ')[0] === def.comp.split(' ')[0]) || def.comp);
  rec.comp = 'yes'; rec.comps = (rec.comps || []).filter(x => x && x.name);
  let row = rec.comps.find(x => x.name === ev); if (!row) { row = { name: ev, time: first, sev: '', mgmt: '' }; rec.comps.push(row); }
  row.mgmt = `${T('ตามคู่มือภาวะวิกฤต', 'By the crisis manual')}: ${ticked.map(line).join('; ')}`.slice(0, 900);
  fresh.forEach(x => { st.logged[`${k}.${x.k}`] = true; });
  addLog('crisis', L(`บันทึกเหตุการณ์วิกฤต (${def.name.th}) ลงบันทึกของ ${c.id}: ${ticked.length} ขั้น`, `Crisis (${def.name.en}) written into the record of ${c.id}: ${ticked.length} steps`));
  toast(T(`บันทึกแล้ว ${ticked.length} ขั้น — เพิ่มในเหตุการณ์และภาวะแทรกซ้อนของบันทึก และจะเข้าทะเบียนอุบัติการณ์`, `${ticked.length} steps written — added to the events and complications of the record, and to the incident registry`), 'ok');
  if (typeof incSync === 'function') incSync(S.db);
}
Object.assign(ACTS, {
  crTimer: b => { const st = crState(), key = b.dataset.key; if (st.tm[key]) { delete st.tm[key]; b.classList.remove('on', 'due'); b.querySelector('[data-tm]').textContent = T(`จับเวลา ${b.dataset.every / 60} นาที`, `${b.dataset.every / 60}-minute timer`); return; }
    st.tm[key] = { start: Date.now(), every: +b.dataset.every, lap: 0, once: !!b.dataset.once, msg: b.dataset.msg }; b.classList.add('on'); b.querySelector('[data-tm]').textContent = crMS(+b.dataset.every); crTickStart(); },
  crLog: b => crLog(b.dataset.k),
  crReset: b => { const st = crState(), k = b.dataset.k; ['ticks', 'tm', 'logged'].forEach(f => Object.keys(st[f]).forEach(x => { if (x.startsWith(k + '.')) delete st[f][x]; })); delete st.t0[k]; S.keepScroll = true; render(); }
});
/* a button for the patient header while the patient is in theatre or in recovery */
const crBannerBtn = c => c && isAnes() && ['intraop', 'pacu'].includes(c.status) ? `<button class="btn sm cr-open" data-go="crisis" data-cid="${c.id}">${ico('bolt')}${T('คู่มือภาวะวิกฤต', 'Crisis manual')}</button>` : '';
