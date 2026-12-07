/* ===== Pre-op form section: pre-operative tests ===== */
/* Symptoms / findings that decide ECG, echo, chest X-ray and urine tests (AHA/ACC 2026, NICE NG45, ASA 2012) */
const INV_SX = [
  { v: 'None', th: 'ไม่มีอาการเหล่านี้', en: 'None of these' },
  { v: 'Chest pain', th: 'เจ็บหน้าอก', en: 'Chest pain' },
  { v: 'Dyspnea — new or worsening', th: 'เหนื่อย/หายใจลำบากที่เป็นใหม่หรือแย่ลง', en: 'Dyspnea — new or worsening' },
  { v: 'Palpitations (undiagnosed)', th: 'ใจสั่นที่ยังไม่ทราบสาเหตุ', en: 'Palpitations (undiagnosed)' },
  { v: 'Syncope', th: 'เป็นลมหมดสติ', en: 'Syncope' },
  { v: 'Heart murmur', th: 'ตรวจพบเสียง murmur', en: 'Heart murmur' },
  { v: 'Physical signs of heart failure', th: 'มีอาการแสดงของหัวใจล้มเหลว', en: 'Physical signs of heart failure' },
  { v: 'New respiratory symptoms', th: 'อาการทางระบบหายใจที่เป็นใหม่', en: 'New respiratory symptoms' },
  { v: 'Urinary symptoms', th: 'อาการทางเดินปัสสาวะ', en: 'Urinary symptoms' }
];
/* Structured bleeding history (ESAIC 2018: history and examination are the best screen, 1B; RCAT 2021: coagulogram when the history is abnormal) */
const INV_BLEED_Q = [
  { v: 'None', th: 'ไม่มี', en: 'None' },
  { v: 'Easy bruising', th: 'ฟกช้ำง่าย', en: 'Easy bruising' },
  { v: 'Prolonged bleeding after dental extraction, surgery or childbirth', th: 'เลือดออกนานหลังถอนฟัน ผ่าตัด หรือคลอดบุตร', en: 'Prolonged bleeding after dental extraction, surgery or childbirth' },
  { v: 'Heavy menstrual bleeding', th: 'ประจำเดือนมามากผิดปกติ (ผู้หญิง)', en: 'Heavy menstrual bleeding (women)' },
  { v: 'Family history of a bleeding disorder', th: 'ประวัติครอบครัวเป็นโรคเลือดออกง่าย', en: 'Family history of a bleeding disorder' }
];
/* Antithrombotic and herbal use already recorded elsewhere in the form — the last part of the bleeding history */
function INV_bleedRxHTML(r, c) {
  const rx = INV_meds(r, c.p).filter(m => INV_anticoag(m) || /Antiplatelet|P2Y12|Herbal/i.test(m.c)).map(m => m.g);
  const herb = r.herbal === 'yes' ? T('สมุนไพร/อาหารเสริม', 'herbal / supplements') + (r.herbalTxt ? `: ${r.herbalTxt}` : '') : '';
  return rx.length || herb ? [...rx, herb].filter(Boolean).map(x => `<span class="pill warn">${esc(x)}</span>`).join(' ') : `<span class="muted">${T('ไม่มีในรายการยาและประวัติที่บันทึก', 'None in the medication list or recorded history')}</span>`;
}
/* Pregnancy-status questions apply to: female, 12–50 y (app window), not known to be pregnant, not menopausal */
const INV_uptAsk = (r, c) => !!c.p && c.p.sex === 'F' && ageYMD(c.p.dob).y >= 12 && ageYMD(c.p.dob).y <= 50 && !ASA_ob(r).ticked && !ASA_ob(r).ante && !(r.meno || []).length;

const SEC_INV = { id: 'inv', reactive: true, title: L('การส่งตรวจก่อนผ่าตัด', 'Pre-operative tests'), src: L('ผลตรวจดึงจาก HIS', 'results from HIS'),
    intro: L('ราชวิทยาลัยวิสัญญีแพทย์ฯ 2564: เลือกส่งตรวจตามอายุ โรค ยา และชนิดการผ่าตัด ไม่ตรวจเป็นกิจวัตร (ระบุเฉพาะ coagulogram เมื่อมีประวัติเลือดออกผิดปกติ และ LFT เมื่อตรวจพบตัวเหลือง) เกณฑ์ย่อยด้านล่างเป็นของ NICE NG45 (2016, ผู้ใหญ่อายุ > 16 ปี), AHA/ACC 2026, ASA 2012 และ ESAIC 2018/2025 — แต่ละข้อระบุที่มากำกับ',
      'RCAT 2021: order tests by age, disease, drugs and surgery — nothing routine (it names only a coagulogram for a bleeding history and LFT for jaundice). The detailed triggers below come from NICE NG45 (2016, adults > 16 y), AHA/ACC 2026, ASA 2012 and ESAIC 2018/2025; each reason shows its source.'), f: [
      { k: 'invSx', t: 'checks', l: L('อาการ/สิ่งตรวจพบที่มีผลต่อการส่งตรวจ', 'Symptoms and findings that change the tests indicated'), o: INV_SX, h: L('ใช้ตัดสิน ECG, echocardiography, ภาพรังสีทรวงอก และการตรวจปัสสาวะ — ผู้ป่วยไม่มีอาการที่ผ่าตัดความเสี่ยงต่ำไม่ต้องตรวจ ECG เป็นกิจวัตร (AHA/ACC 2026)', 'Drives ECG, echocardiography, chest X-ray and urine testing — asymptomatic patients having low-risk surgery need no routine ECG (AHA/ACC 2026).') },
      { k: 'invBleed', t: 'checks', l: L('ประวัติเลือดออกผิดปกติ', 'Bleeding history'), o: INV_BLEED_Q, h: L('การซักประวัติและตรวจร่างกายเป็นการคัดกรองที่ดีที่สุด (ESAIC 2018, 1B) — ราชวิทยาลัยฯ 2564 ให้ส่ง coagulogram เมื่อมีประวัติเลือดออกผิดปกติ', 'History and examination are the best screen (ESAIC 2018, 1B) — RCAT 2021 asks for a coagulogram when the bleeding history is abnormal.') },
      { t: 'calc', k: 'invBleedRx', l: L('ยาต้านเกล็ดเลือด ยาต้านการแข็งตัวของเลือด และสมุนไพรที่บันทึกไว้', 'Antithrombotic and herbal use on record'), f: (r, c) => INV_bleedRxHTML(r, c) },
      { k: 'invPregAsked', t: 'yn', l: L('ถามโอกาสตั้งครรภ์ (วันผ่าตัด)', 'Asked about possible pregnancy (day of surgery)'), o: YN(L('ยังไม่ได้ถาม', 'Not yet'), L('ถามและบันทึกแล้ว', 'Asked and documented')), w: INV_uptAsk,
        h: L('NICE NG45: ถามอย่างระมัดระวังในวันผ่าตัด บันทึกการพูดคุย และตรวจการตั้งครรภ์เมื่อไม่แน่ใจโดยได้รับความยินยอม — ไม่ใช่การตรวจบังคับ', 'NICE NG45: ask sensitively on the day of surgery, document the discussion, and test with consent if there is any doubt — not a mandatory test.'),
        d: [{ k: 'invPregConsent', t: 'radio', l: L('ถ้าเสนอตรวจการตั้งครรภ์', 'If a pregnancy test is offered'), o: [{ v: 'yes', th: 'ยินยอมตรวจ', en: 'Consented' }, { v: 'declined', th: 'ปฏิเสธการตรวจ', en: 'Declined' }] }] },
      { t: 'calc', k: 'invReq', l: L('การตรวจที่มีข้อบ่งชี้ในผู้ป่วยรายนี้', 'Tests indicated for this patient'), f: (r, c) => invReqHTML(r, c) },
      { t: 'info', l: L('ผลตรวจล่าสุด', 'Latest results'), f: (r, c) => labTable(c.p) },
      { t: 'info', l: 'Chest X-ray', f: (r, c) => esc(c.p.cxr || '—') + rsOpenBtn(c.p, 'cxr') },
      { t: 'info', l: 'EKG', f: (r, c) => esc(c.p.ekg || '—') + rsOpenBtn(c.p, 'ekg') },
      { t: 'info', l: 'Echocardiogram', f: (r, c) => esc(c.p.echo || '—') + rsOpenBtn(c.p, 'echo'), w: (r, c) => !!(c.p && c.p.echo) },
      { k: 'invOther', t: 'area', rows: 2, l: L('อื่น ๆ', 'Other'), ph: L('เช่น Echo, PFT, ABG', 'e.g. Echo, PFT, ABG') }
    ] };
