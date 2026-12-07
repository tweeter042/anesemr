/* ===== v6 — Anesthesia alert registry and alert card =====
   One record per patient and problem (difficult airway, malignant hyperthermia, perioperative anaphylaxis …). Recorded once,
   it warns in every screen that shows the patient, and can be printed as a wallet card and a letter for the patient.
   db.alerts = [{ id, pid, type, date, by, src, status: 'active' | 'retired', what, ev, rec, told, card, d: {…} }]
   The older flag p.flags.da stays (other screens read it) and is kept in step with the registry. */
const AL_TYPES = {
  da: { ic: 'airway', s: 'DA', l: L('ทางเดินหายใจยาก (ช่วยหายใจหรือใส่ท่อยาก)', 'Difficult airway'), short: L('ทางเดินหายใจยาก', 'Difficult airway'),
    rec: L('เตรียม videolaryngoscope, bougie, supraglottic airway รุ่นที่ 2 และชุดเปิดทางเดินหายใจที่คอ วางแผน A–D ร่วมกับวิสัญญีแพทย์อาวุโสก่อนเริ่ม และพิจารณาใส่ท่อขณะรู้ตัว (awake intubation)', 'Have a videolaryngoscope, bougie, second-generation supraglottic airway and front-of-neck access kit ready. Agree Plans A–D with a senior anesthesiologist before starting, and consider awake intubation.') },
  mh: { ic: 'flame', s: 'MH', l: L('Malignant hyperthermia (เสี่ยงหรือเคยเกิด)', 'Malignant hyperthermia (susceptible or suspected)'), short: L('เสี่ยง MH', 'MH risk'),
    rec: L('ใช้เทคนิคที่ไม่มีตัวกระตุ้น: ห้ามยาดมสลบชนิดไอระเหยทุกชนิดและ succinylcholine ถอด vaporizer เปลี่ยนวงจร และไล่ก๊าซเครื่องดมยาสลบด้วย fresh gas flow อย่างน้อย 10 L/min ก่อนใช้ เตรียม dantrolene ให้พร้อม (อย่างน้อย 10 vial) วัดอุณหภูมิแกนกลางและ EtCO₂ ตลอดเวลา', 'Trigger-free anesthetic: no volatile agent and no succinylcholine. Remove vaporisers, change the circuit and flush the machine at 10 L/min or more before use. Have dantrolene available (at least 10 vials). Monitor core temperature and EtCO₂ throughout.') },
  anaph: { ic: 'alert', s: 'ANA', l: L('แพ้ยารุนแรงระหว่างระงับความรู้สึก (anaphylaxis)', 'Perioperative anaphylaxis'), short: L('Anaphylaxis ระหว่างดมยา', 'Perioperative anaphylaxis'),
    rec: L('หลีกเลี่ยงยาและสารทุกชนิดที่สงสัยจนกว่าจะมีผลทดสอบจากคลินิกภูมิแพ้ แจ้งทีมผ่าตัดเรื่องสารที่ต้องเลี่ยง (รวม chlorhexidine และ latex ถ้าเกี่ยวข้อง) และเตรียม adrenaline ให้พร้อม', 'Avoid every suspected drug and agent until the allergy clinic has tested them. Tell the surgical team what to avoid (including chlorhexidine and latex where relevant) and have adrenaline ready.') },
  sux: { ic: 'timer', s: 'SUX', l: L('หยุดหายใจนานหลังได้ succinylcholine (pseudocholinesterase deficiency)', 'Prolonged apnea after succinylcholine (pseudocholinesterase deficiency)'), short: L('ห้าม succinylcholine', 'No succinylcholine'),
    rec: L('ห้ามใช้ succinylcholine และ mivacurium ถ้าได้รับโดยไม่ตั้งใจ ให้ช่วยหายใจและให้ยาสลบต่อจนกว่ากำลังกล้ามเนื้อกลับมา โดยติดตามด้วยเครื่องกระตุ้นเส้นประสาท แนะนำให้ญาติสายตรงตรวจด้วย', 'Do not use succinylcholine or mivacurium. If given by mistake, keep the patient ventilated and asleep until strength returns, guided by a nerve stimulator. Advise first-degree relatives to be tested.') },
  aware: { ic: 'eye', s: 'AW', l: L('รู้สึกตัวระหว่างดมยาสลบ (awareness)', 'Awareness under general anesthesia'), short: L('เคยรู้สึกตัวระหว่างดมยา', 'Previous awareness'),
    rec: L('อธิบายแผนให้ผู้ป่วยก่อนผ่าตัด ใช้เครื่องวัดระดับความลึกของการสลบ (processed EEG) ตั้งสัญญาณเตือน end-tidal agent และใช้ยาหย่อนกล้ามเนื้อเท่าที่จำเป็นพร้อมการติดตาม', 'Explain the plan to the patient beforehand. Use a depth-of-anesthesia monitor (processed EEG), set an end-tidal agent alarm, and use muscle relaxants only as needed, with monitoring.') },
  other: { ic: 'flagi', s: '!', l: L('การแจ้งเตือนทางวิสัญญีอื่น ๆ', 'Other anesthesia alert'), short: L('แจ้งเตือนทางวิสัญญี', 'Anesthesia alert'), rec: L('', '') }
};
const AL_KEYS = Object.keys(AL_TYPES);
function alertSeed(db) {
  const A = (id, pid, type, daysAgo, o) => ({ id, pid, type, date: ymd(addDay(NOW, -daysAgo)), by: 'พญ.ศิริพร กิตติคุณ', status: 'active', told: true, card: true, rec: AL_TYPES[type].rec, ...o });
  db.alerts = [
    A('AL1', 'P8', 'da', 833, { src: L('ผ่าตัด Laparoscopic cholecystectomy', 'Laparoscopic cholecystectomy'), what: L('ใส่ท่อช่วยหายใจยาก: มองเห็นได้เพียงฝาปิดกล่องเสียง (Cormack–Lehane 3b) ช่วยหายใจทางหน้ากากได้ ใส่ท่อสำเร็จในครั้งที่ 3', 'Difficult intubation: only the epiglottis seen (Cormack–Lehane 3b). Mask ventilation was easy. Intubated at the third attempt.'),
      ev: L('Mallampati 3, ระยะคาง–กระดูกไทรอยด์ 5.5 ซม., คอสั้น', 'Mallampati 3, thyromental distance 5.5 cm, short neck'), d: { cl: '3b', worked: L('Video laryngoscope (ใบมีดโค้งมาก) ร่วมกับ bougie, ท่อเบอร์ 7.0', 'Videolaryngoscope (hyperangulated blade) with a bougie, 7.0 tube'), attempts: '3', mask: L('ง่าย', 'easy') } }),
    A('AL2', 'P58', 'mh', 410, { by: 'นพ.ธีรวัฒน์ สุขเกษม', src: L('ประวัติครอบครัว', 'Family history'), what: L('อาของผู้ป่วยเกิดภาวะ malignant hyperthermia ระหว่างดมยาสลบ (รักษาด้วย dantrolene รอดชีวิต) บิดาตรวจพบการกลายพันธุ์ของยีน RYR1 ผู้ป่วยยังไม่ได้ตรวจ ให้ถือว่าเสี่ยง', 'The patient\'s uncle had a malignant hyperthermia crisis under anesthesia (treated with dantrolene, survived). The father carries an RYR1 variant. The patient has not been tested and is treated as susceptible.'),
      ev: L('บิดา: RYR1 pathogenic variant (ตรวจที่ห้องปฏิบัติการอณูพันธุศาสตร์)', 'Father: RYR1 pathogenic variant (molecular genetics laboratory)'), d: { level: 'family' } }),
    A('AL3', 'P56', 'anaph', 620, { src: L('ผ่าตัดไส้ติ่งที่โรงพยาบาลอื่น', 'Appendicectomy at another hospital'), what: L('ความดันเลือดต่ำรุนแรงและหลอดลมหดเกร็งทันทีหลังนำสลบ (ระดับ III) ได้ adrenaline ทางหลอดเลือดดำ ฟื้นตัวดี เลื่อนผ่าตัด 1 วัน', 'Severe hypotension and bronchospasm straight after induction (grade III). Treated with intravenous adrenaline, full recovery; surgery postponed by a day.'),
      ev: L('Tryptase 38 ng/mL ที่ 1 ชม. (ค่าพื้นฐาน 4) · ทดสอบผิวหนัง: rocuronium และ vecuronium ให้ผลบวก, cisatracurium ให้ผลลบ', 'Tryptase 38 ng/mL at 1 h (baseline 4) · skin tests: rocuronium and vecuronium positive, cisatracurium negative'), d: { agents: 'Rocuronium, vecuronium', grade: 'III', safe: 'Cisatracurium' },
      rec: L('ห้ามใช้ rocuronium และ vecuronium ใช้ cisatracurium ได้ (ทดสอบผิวหนังให้ผลลบ) เตรียม adrenaline ให้พร้อมทุกครั้ง', 'Do not use rocuronium or vecuronium. Cisatracurium may be used (skin test negative). Have adrenaline ready every time.') }),
    A('AL4', 'P21', 'sux', 1500, { src: L('ผ่าตัดคลอด (ดมยาสลบ)', 'Cesarean section under general anesthesia'), what: L('หยุดหายใจนาน 3 ชั่วโมงหลังได้ succinylcholine 100 mg ต้องช่วยหายใจต่อในห้องพักฟื้น', 'Apnea for 3 hours after succinylcholine 100 mg; ventilated in recovery until strength returned.'), ev: L('Dibucaine number 22 (ต่ำมาก)', 'Dibucaine number 22 (very low)'), d: {} }),
    A('AL5', 'P36', 'aware', 2200, { src: L('ผ่าตัดไส้เลื่อน (ดมยาสลบ)', 'Hernia repair under general anesthesia'), what: L('ผู้ป่วยจำเสียงพูดและความรู้สึกถูกดึงระหว่างผ่าตัดได้ ไม่เจ็บ ได้รับการอธิบายและติดตามแล้ว', 'The patient recalled voices and a pulling sensation during surgery, without pain. Explained and followed up.'), ev: L('', ''), d: {} })
  ];
  db.alSeq = 5;
}
/* a difficult airway recorded in a case (p.flags.da) gets a registry entry the first time anyone looks */
function alEnsureDA(p) {
  if (!p || !p.flags || !p.flags.da || S.db.alerts.some(a => a.pid === p.id && a.type === 'da' && a.status === 'active')) return;
  const c = S.db.cases.find(x => x.pid === p.id && x.intra && x.intra.da === 'yes'), i = c ? c.intra : {};
  S.db.alerts.push({ id: 'AL' + (++S.db.alSeq), pid: p.id, type: 'da', date: c ? c.date : TODAY, by: me(), status: 'active', told: false, card: false, auto: true, src: L(c ? (c.preop.op || c.surgeonOp) : 'บันทึกในเวชระเบียน', c ? (c.preop.op || c.surgeonOp) : 'Chart flag'),
    what: L('บันทึกภาวะทางเดินหายใจยากระหว่างระงับความรู้สึก — กรอกรายละเอียดให้ครบ', 'Difficult airway recorded during anesthesia — details to be completed'), ev: L('', ''), rec: AL_TYPES.da.rec, d: { cl: i.cl || '', attempts: i.attempts || '', worked: L(i.awDevice || '', i.awDevice || '') } });
}
const alertsOf = pid => { const p = S.db.P[pid]; alEnsureDA(p); return S.db.alerts.filter(a => a.pid === pid && a.status === 'active'); };
const alChip = a => `<span class="al-chip" title="${esc(tx(AL_TYPES[a.type].l))}">${ico(AL_TYPES[a.type].ic)}${esc(tx(AL_TYPES[a.type].short))}</span>`;
/* marks on the operating board (difficult airway keeps its older "DA" dot) */
const alDots = p => alertsOf(p.id).filter(a => a.type !== 'da').map(a => ` <span class="dot-da al-dot" title="${esc(tx(AL_TYPES[a.type].l))}">${AL_TYPES[a.type].s}</span>`).join('');
/* lines in the patient header, one per alert other than difficult airway (which already has its line) */
const alFlags = p => alertsOf(p.id).filter(a => a.type !== 'da').map(a => `<div class="flag danger al-flag"><span class="fl-l">${T('เตือน', 'Alert')}</span><span class="sevtxt">${ico(AL_TYPES[a.type].ic)} ${esc(tx(AL_TYPES[a.type].short))}</span></div>`).join('');
const canEditAlerts = () => !!(ROLES[S.role] && ROLES[S.role].anes && S.role !== 'student');
function alBannerBtn(p) {
  const n = alertsOf(p.id).length;
  return n ? `<button class="btn sm ix-bad" data-act="alOpen" data-pid="${p.id}">${ico('card')}${T('บัตรเตือนทางวิสัญญี', 'Anesthesia alert')} <b>${n}</b></button>` : (canEditAlerts() ? `<button class="btn sm ghost" data-act="alNew" data-pid="${p.id}">${ico('card')}${T('ลงทะเบียนการแจ้งเตือน', 'Register an alert')}</button>` : '');
}
function alDetailHTML(a) {
  const t = AL_TYPES[a.type], d = a.d || {};
  const rows = [[T('สิ่งที่เกิดขึ้น', 'What happened'), esc(tx(a.what))], a.type === 'da' ? [T('ช่วยหายใจทางหน้ากาก', 'Mask ventilation'), esc(tx(d.mask || L('—', '—')))] : null, a.type === 'da' && d.cl ? ['Cormack–Lehane', esc(d.cl) + (d.attempts ? ` <span class="sep"></span> ${T('จำนวนครั้ง', 'attempts')} ${esc(d.attempts)}` : '')] : null,
    a.type === 'da' && d.worked && tx(d.worked) ? [T('วิธีที่ได้ผล', 'What worked'), `<b>${esc(tx(d.worked))}</b>`] : null,
    a.type === 'mh' ? [T('ระดับ', 'Category'), { confirmed: T('เคยเกิด / ยืนยันแล้ว', 'Confirmed'), suspected: T('สงสัยว่าเคยเกิด', 'Suspected episode'), family: T('ประวัติครอบครัว (ยังไม่ได้ตรวจ)', 'Family history (not tested)') }[d.level] || '—'] : null,
    a.type === 'anaph' ? [T('ยา/สารที่สงสัย', 'Suspected agents'), `<b class="bad-t">${esc(d.agents || '—')}</b>${d.grade ? ` <span class="sep"></span> ${T('ระดับ', 'grade')} ${esc(d.grade)}` : ''}`] : null, a.type === 'anaph' && d.safe ? [T('ใช้ได้ (ทดสอบแล้ว)', 'Tested safe'), esc(d.safe)] : null,
    tx(a.ev) ? [T('ผลตรวจ / หลักฐาน', 'Tests and evidence'), esc(tx(a.ev))] : null, [T('คำแนะนำสำหรับครั้งต่อไป', 'Advice for the next anesthetic'), `<b>${esc(tx(a.rec))}</b>`],
    a.type === 'mh' ? [T('ครอบครัว', 'Family'), T('ญาติสายตรง (บิดา มารดา พี่น้อง บุตร) มีโอกาสเสี่ยงร้อยละ 50 ญาติลำดับที่สองร้อยละ 25 ลำดับที่สามร้อยละ 12.5 — แนะนำให้แจ้งวิสัญญีแพทย์ทุกครั้งและรับคำปรึกษาเรื่องการตรวจ', 'First-degree relatives have a 50 % chance of being susceptible, second-degree 25 %, third-degree 12.5 % — they should tell their anesthesiologist every time and be offered testing.')] : null,
    [T('ที่มา', 'Source'), `${esc(tx(a.src))} <span class="sep"></span> ${fmtDate(a.date)} <span class="sep"></span> ${esc(a.by)}`],
    [T('แจ้งผู้ป่วยแล้ว', 'Patient informed'), `${a.told ? T('แจ้งด้วยวาจาและเป็นลายลักษณ์อักษร', 'Told verbally and in writing') : `<b class="bad-t">${T('ยังไม่ได้แจ้ง', 'Not yet')}</b>`} <span class="sep"></span> ${a.card ? T('มอบบัตรแล้ว', 'card given') : `<b class="bad-t">${T('ยังไม่ได้มอบบัตร', 'card not given yet')}</b>`}`]].filter(Boolean);
  return `<article class="al-item" data-al="${a.id}"><h3>${ico(t.ic)}${esc(tx(t.l))}${a.auto ? ` <span class="pill warn">${T('รอกรอกรายละเอียด', 'details needed')}</span>` : ''}</h3><dl class="rs-rep">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></article>`;
}
const alShort = s => { const i = s.indexOf('. '); return i > 20 && i < 130 ? s.slice(0, i + 1) : s.length > 120 ? s.slice(0, s.lastIndexOf(' ', 120)) + ' …' : s; };
/* the wallet card: Thai on the front for the patient, English on the back for any clinician */
function alCardHTML(p, list) {
  const side = (lang, cls) => { const keep = S.lang; S.lang = lang; const h = `<div class="al-card ${cls}" lang="${lang}"><div class="al-card-h">${ico('alert')}<b>${T('บัตรเตือนทางวิสัญญี', 'ANESTHESIA ALERT')}</b><span>${T('โปรดแสดงก่อนผ่าตัดหรือระงับความรู้สึกทุกครั้ง', 'Show before any operation or anesthetic')}</span></div>
      <div class="al-card-b"><p class="al-card-n"><b>${esc(ptName(p))}</b> <span>HN ${p.hn} · ${T('เกิด', 'born')} ${fmtDate(p.dob)}</span></p>
      ${list.map(a => `<div class="al-card-i"><b>${esc(tx(AL_TYPES[a.type].short))}</b><span>${esc(a.type === 'da' && a.d && tx(a.d.worked || L('', '')) ? `${T('วิธีที่ได้ผล', 'What worked')}: ${tx(a.d.worked)}` : a.type === 'anaph' && a.d && a.d.agents ? `${T('ห้ามใช้', 'Avoid')}: ${a.d.agents}${a.d.safe ? ` · ${T('ใช้ได้', 'safe')}: ${a.d.safe}` : ''}` : alShort(tx(a.rec)))}</span></div>`).join('')}
      <p class="al-card-f">${T('ภาควิชาวิสัญญีวิทยา โทร. 0-0000-0000 (หมายเลขตัวอย่าง)', 'Department of Anesthesiology, tel. 0-0000-0000 (sample number)')} · ${fmtDate(TODAY)}</p></div></div>`; S.lang = keep; return h; };
  return `<div class="al-cards">${side('th', 'front')}${side('en', 'back')}</div>`;
}
/* the letter (A4): what happened, what worked, what to do next time, and who gets a copy */
function alLetterHTML(p, list) {
  return `<div class="al-letter"><h3>${T('จดหมายแจ้งเตือนทางวิสัญญี', 'Anesthesia alert letter')}</h3><p>${T('เรียน ผู้ป่วยและแพทย์ผู้ดูแล', 'To the patient and the treating doctors')}</p>
    <p>${T(`จดหมายฉบับนี้ออกให้ <b>${esc(ptName(p))}</b> (HN ${p.hn} เกิด ${fmtDate(p.dob)}) เพื่อแจ้งข้อมูลสำคัญที่วิสัญญีแพทย์ต้องทราบก่อนการผ่าตัดหรือระงับความรู้สึกทุกครั้ง โปรดเก็บจดหมายนี้ไว้ พกบัตรเตือนติดตัว และแสดงแก่แพทย์ ทันตแพทย์ และพยาบาลทุกครั้งที่นัดผ่าตัดหรือทำหัตถการ`, `This letter is issued to <b>${esc(p.en)}</b> (HN ${p.hn}, born ${fmtDate(p.dob)}) with information every anesthesiologist needs before an operation or anesthetic. Please keep it, carry the alert card, and show both to any doctor, dentist or nurse whenever surgery or a procedure is planned.`)}</p>
    ${list.map(alDetailHTML).join('')}
    <p class="small">${T('สำเนา: ผู้ป่วย · ศัลยแพทย์เจ้าของไข้ · แพทย์ประจำตัว/หน่วยบริการปฐมภูมิ · เวชระเบียน', 'Copies: patient · surgeon · family doctor or primary-care unit · medical record')}</p>
    <p class="small muted">${T('ระบบต้นแบบ — ชื่อ หมายเลข และเหตุการณ์ทั้งหมดเป็นข้อมูลสมมติ', 'Prototype — every name, number and event here is fictitious')}</p></div>`;
}
function alPopupOnce(p) {
  if (!p || !p.id) return; S.alShown = S.alShown || {};
  const list = alertsOf(p.id); if (!list.length || S.alShown[p.id]) return;
  const onlyDA = list.every(a => a.type === 'da');
  S.alShown[p.id] = 1;
  if (onlyDA) { if (S.daShown[p.id]) return; S.daShown[p.id] = 1; setTimeout(() => daHistoryPopup(p), 120); return; }
  S.daShown[p.id] = 1;
  setTimeout(() => modal({ tone: 'danger', title: `${T('แจ้งเตือนทางวิสัญญี', 'Anesthesia alert')}: ${list.map(a => tx(AL_TYPES[a.type].short)).join(', ')}`,
    body: `<p><b>${esc(ptName(p))}</b> HN ${p.hn}</p>${list.map(a => `<div class="al-pop"><p><b class="danger-t">${ico(AL_TYPES[a.type].ic)} ${esc(tx(AL_TYPES[a.type].l))}</b></p><p>${esc(tx(a.what))}</p><p><b>${esc(tx(a.rec))}</b></p></div>`).join('')}`,
    actions: [{ label: T('ดูรายละเอียดและบัตรเตือน', 'Details and alert card'), kind: 'ghost', fn: () => { setTimeout(() => alOpen(p.id), 30); } }, { label: T('รับทราบ', 'Acknowledge'), kind: 'pri' }] }), 20);
}
function alOpen(pid) {
  const p = pt(pid), list = alertsOf(pid);
  modal({ tone: 'wide', title: `${T('บัตรเตือนทางวิสัญญี', 'Anesthesia alert')} — ${esc(ptName(p))}`,
    body: `<div class="al-print">${alCardHTML(p, list)}<p class="small muted al-noprint">${T('ด้านหน้าเป็นภาษาไทยสำหรับผู้ป่วย ด้านหลังเป็นภาษาอังกฤษสำหรับบุคลากรทุกแห่ง พิมพ์แล้วพับครึ่งได้ขนาดบัตรพกพา', 'Thai on the front for the patient, English on the back for any clinician. Print and fold in half for a wallet-size card.')}</p>${alLetterHTML(p, list)}</div>`,
    actions: [canEditAlerts() ? { label: T('เพิ่มการแจ้งเตือนอีกรายการ', 'Add another alert'), kind: 'ghost', fn: () => { setTimeout(() => alForm(pid), 30); } } : null, canEditAlerts() && list.some(a => !a.told || !a.card) ? { label: T('บันทึกว่าแจ้งผู้ป่วยและมอบบัตรแล้ว', 'Mark as told and card given'), kind: '', fn: () => { list.forEach(a => { a.told = true; a.card = true; }); addLog('alert', L(`มอบบัตรเตือนทางวิสัญญี: ${ptName(p)}`, `Alert card given: ${p.en}`)); toast(T('บันทึกแล้ว', 'Recorded'), 'ok'); setTimeout(() => alOpen(pid), 30); } } : null,
      { label: T('พิมพ์บัตรและจดหมาย', 'Print card and letter'), kind: '', fn: () => { printModal(); return false; } }, { label: T('ปิด', 'Close'), kind: 'pri' }].filter(Boolean) });
  setTimeout(() => { const bx = $('#modal .m-box'); if (bx) bx.scrollTop = 0; }, 50);   /* long dialog: start at the card, not at the buttons */
}
/* print what is in the dialog and nothing else */
function printModal() { document.documentElement.classList.add('pr-modal'); const done = () => { document.documentElement.classList.remove('pr-modal'); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done); window.print(); setTimeout(done, 1500); }
function alForm(pid, type) {
  const p = pid ? pt(pid) : null, ty = type || 'da', t = AL_TYPES[ty];
  const f = (id, label, val, area) => `<label class="rs-in wide"><span>${label}</span>${area ? `<textarea class="in" id="${id}" rows="${area}">${esc(val || '')}</textarea>` : `<input class="in" id="${id}" value="${esc(val || '')}" autocomplete="off">`}</label>`;
  const extra = { da: f('alf-cl', 'Cormack–Lehane', '') + f('alf-worked', T('วิธีและอุปกรณ์ที่ได้ผล', 'Technique and device that worked'), ''), mh: `<label class="rs-in wide"><span>${T('ระดับ', 'Category')}</span><select class="in" id="alf-level"><option value="family">${T('ประวัติครอบครัว (ยังไม่ได้ตรวจ)', 'Family history (not tested)')}</option><option value="suspected">${T('สงสัยว่าเคยเกิด', 'Suspected episode')}</option><option value="confirmed">${T('เคยเกิด / ยืนยันแล้ว', 'Confirmed')}</option></select></label>`,
    anaph: f('alf-agents', T('ยา/สารที่สงสัย', 'Suspected agents'), '') + f('alf-safe', T('ยาที่ทดสอบแล้วใช้ได้ (ถ้ามี)', 'Agents tested safe (if any)'), '') }[ty] || '';
  modal({ title: `${T('ลงทะเบียนการแจ้งเตือนทางวิสัญญี', 'Register an anesthesia alert')}${p ? ' — ' + esc(ptName(p)) : ''}`,
    body: `${p ? '' : `<label class="rs-in wide"><span>${T('ผู้ป่วย', 'Patient')}</span><select class="in" id="alf-pid">${Object.values(S.db.P).map(x => `<option value="${x.id}">${esc(ptName(x))} — HN ${x.hn}</option>`).join('')}</select></label>`}
      <div class="chips" role="group" aria-label="${T('ชนิดการแจ้งเตือน', 'Kind of alert')}">${AL_KEYS.map(k => `<button class="seg-b ${k === ty ? 'on' : ''}" data-act="alType" data-pid="${pid || ''}" data-k="${k}" aria-pressed="${k === ty}">${ico(AL_TYPES[k].ic)}${esc(tx(AL_TYPES[k].short))}</button>`).join('')}</div>
      ${f('alf-what', T('สิ่งที่เกิดขึ้น (วันที่ การผ่าตัด อาการ การรักษา)', 'What happened (date, operation, signs, treatment)'), '', 3)}${extra}${f('alf-ev', T('ผลตรวจ / หลักฐาน', 'Tests and evidence'), '')}${f('alf-rec', T('คำแนะนำสำหรับครั้งต่อไป', 'Advice for the next anesthetic'), tx(t.rec), 4)}
      <label class="al-ck"><input type="checkbox" id="alf-told"> ${T('แจ้งผู้ป่วยด้วยวาจาและเป็นลายลักษณ์อักษรแล้ว และมอบบัตรเตือนแล้ว', 'The patient has been told verbally and in writing and has the alert card')}</label>`,
    actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('ลงทะเบียน', 'Register'), kind: 'pri', fn: () => {
      const id = pid || $('#alf-pid').value, what = $('#alf-what').value.trim(), rec = $('#alf-rec').value.trim(), g = i => { const e = $('#' + i); return e ? e.value.trim() : ''; };
      if (!what || !rec) { toast(T('กรอกสิ่งที่เกิดขึ้นและคำแนะนำ', 'Fill in what happened and the advice'), 'warn'); return false; }
      const told = $('#alf-told').checked, pp = pt(id), old = S.db.alerts.find(a => a.pid === id && a.type === ty && a.status === 'active' && a.auto);
      const rec0 = { pid: id, type: ty, date: TODAY, by: me(), status: 'active', told, card: told, src: L('บันทึกโดยทีมวิสัญญี', 'Recorded by the anesthesia team'), what: L(what, what), ev: L(g('alf-ev'), g('alf-ev')), rec: L(rec, rec), d: { cl: g('alf-cl'), worked: L(g('alf-worked'), g('alf-worked')), level: g('alf-level'), agents: g('alf-agents'), safe: g('alf-safe') } };
      if (old) Object.assign(old, rec0, { auto: false }); else S.db.alerts.push({ id: 'AL' + (++S.db.alSeq), ...rec0 });
      if (ty === 'da') pp.flags = { ...(pp.flags || {}), da: true };
      S.alShown = S.alShown || {}; S.alShown[id] = 1; S.daShown[id] = 1;
      addLog('alert', L(`ลงทะเบียนการแจ้งเตือนทางวิสัญญี (${AL_TYPES[ty].short.th}): ${ptName(pp)}`, `Anesthesia alert registered (${AL_TYPES[ty].short.en}): ${pp.en}`));
      toast(T('ลงทะเบียนแล้ว — จะแจ้งเตือนในทุกระบบที่เปิดผู้ป่วยรายนี้', 'Registered — every system that opens this patient will show it'), 'ok');
      setTimeout(() => { S.keepScroll = true; render(); alOpen(id); }, 30);
    } }] });
}
/* ---------- registry page ---------- */
V.alerts = q => {
  const ty = q.type || 'all', list = S.db.alerts.slice().sort((a, b) => a.date < b.date ? 1 : -1).filter(a => ty === 'all' || a.type === ty);
  Object.values(S.db.P).forEach(alEnsureDA);
  const cnt = k => S.db.alerts.filter(a => a.status === 'active' && (k === 'all' || a.type === k)).length;
  return `${pageHead(T('ทะเบียนการแจ้งเตือนทางวิสัญญี', 'Anesthesia alert registry'), T('บันทึกครั้งเดียว เตือนในทุกระบบเมื่อผู้ป่วยกลับมา พร้อมบัตรและจดหมายให้ผู้ป่วยพกติดตัว', 'Recorded once; shown in every system when the patient returns, with a card and a letter for the patient to carry'), canEditAlerts() ? `<button class="btn pri" data-act="alNew">${ico('plus')}${T('ลงทะเบียนการแจ้งเตือน', 'Register an alert')}</button>` : '')}
    <div class="filters"><div class="chips" role="group" aria-label="${T('ชนิดการแจ้งเตือน', 'Kind of alert')}">${[['all', L('ทั้งหมด', 'All'), null], ...AL_KEYS.map(k => [k, AL_TYPES[k].short, AL_TYPES[k].ic])].map(([k, l, ic]) => `<button class="seg-b ${ty === k ? 'on' : ''}" data-go="alerts" data-type="${k}" aria-pressed="${ty === k}">${ic ? ico(ic) : ''}${esc(tx(l))} <em>${cnt(k)}</em></button>`).join('')}</div></div>
    <div class="tblwrap"><table class="tbl list al-tbl"><thead><tr><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('การแจ้งเตือน', 'Alert')}</th><th>${T('สิ่งที่เกิดขึ้น', 'What happened')}</th><th>${T('วันที่', 'Date')}</th><th>${T('ผู้ป่วยทราบ / ได้บัตร', 'Told / card')}</th><th></th></tr></thead><tbody>
    ${list.map(a => { const p = pt(a.pid), t = AL_TYPES[a.type]; return `<tr class="${a.status !== 'active' ? 'al-ret' : ''}"><td><b>${esc(ptName(p))}</b><br><span class="muted small">HN ${p.hn}</span></td><td><span class="al-chip">${ico(t.ic)}${esc(tx(t.short))}</span>${a.auto ? `<br><span class="pill warn">${T('รอกรอกรายละเอียด', 'details needed')}</span>` : ''}${a.status !== 'active' ? `<br><span class="pill">${T('ยกเลิกแล้ว', 'retired')}</span>` : ''}</td><td class="al-what">${esc(tx(a.what))}</td><td class="nowrap">${fmtDate(a.date)}</td>
      <td>${a.told && a.card ? `<span class="pill ok">${ico('check')}${T('ครบ', 'done')}</span>` : `<span class="pill bad">${ico('alert')}${T('ยังไม่ครบ', 'not yet')}</span>`}</td>
      <td class="nowrap"><button class="btn sm" data-act="alOpen" data-pid="${a.pid}">${ico('card')}${T('บัตรและจดหมาย', 'Card and letter')}</button>${canEditAlerts() && a.status === 'active' ? ` <button class="btn sm ghost" data-act="alRetire" data-id="${a.id}">${T('ยกเลิก', 'Retire')}</button>` : ''}</td></tr>`; }).join('') || `<tr class="empty"><td colspan="6">${T('ไม่มีรายการ', 'Nothing here')}</td></tr>`}</tbody></table></div>
    <p class="muted small">${T('ที่มาของแนวปฏิบัติ: จดหมายแจ้งผู้ป่วยหลังเกิดทางเดินหายใจยาก (APSF 2010; DAS Airway Alert Card) · จดหมายให้ผู้ป่วยพกหลัง anaphylaxis และคำแนะนำครอบครัวเรื่อง MH (แนวทางปฏิบัติของภาควิชาวิสัญญีวิทยา ศิริราช — ตัวอย่างจากโรงพยาบาลมหาวิทยาลัยไทย) ผู้ป่วยครึ่งหนึ่งที่ได้รับแจ้งด้วยวาจาอย่างเดียวจะลืมข้อมูล จึงต้องมีเอกสารให้พก', 'Practice sources: written notification after a difficult airway (APSF 2010; DAS Airway Alert Card) · letter to carry after anaphylaxis and family advice on MH (Siriraj anesthesiology practice guidelines — an example from a Thai university hospital). Half of patients told only by word of mouth forget, hence the paper to carry.')}</p>`;
};
Object.assign(ACTS, {
  alOpen: b => alOpen(b.dataset.pid),
  alNew: b => alForm(b.dataset.pid || '', b.dataset.k || 'da'),
  alType: b => { const keep = { what: ($('#alf-what') || {}).value, ev: ($('#alf-ev') || {}).value, pid: ($('#alf-pid') || {}).value }; alForm(b.dataset.pid || '', b.dataset.k); if (keep.what) $('#alf-what').value = keep.what; if (keep.ev) $('#alf-ev').value = keep.ev; if (keep.pid && $('#alf-pid')) $('#alf-pid').value = keep.pid; },
  alRetire: b => { const a = S.db.alerts.find(x => x.id === b.dataset.id); modal({ title: T('ยกเลิกการแจ้งเตือน', 'Retire this alert'), body: `<p>${T('ใช้เมื่อผลตรวจยืนยันว่าไม่ใช่ (เช่น ทดสอบแล้วไม่แพ้) การแจ้งเตือนจะยังอยู่ในทะเบียนพร้อมเหตุผล', 'Use this when testing has ruled it out (for example a negative allergy test). The entry stays in the registry with the reason.')}</p><label class="rs-in wide"><span>${T('เหตุผล', 'Reason')}</span><input class="in" id="alr-why" autocomplete="off"></label>`,
    actions: [{ label: T('ไม่ยกเลิก', 'Keep it'), kind: 'ghost' }, { label: T('ยกเลิกการแจ้งเตือน', 'Retire'), kind: 'pri', fn: () => { const why = $('#alr-why').value.trim(); if (!why) { toast(T('ระบุเหตุผล', 'Give a reason'), 'warn'); return false; } a.status = 'retired'; a.retired = { by: me(), at: TODAY, why }; if (a.type === 'da') { const p = pt(a.pid); if (p.flags) p.flags.da = false; } addLog('alert', L(`ยกเลิกการแจ้งเตือนทางวิสัญญี: ${ptName(pt(a.pid))} (${why})`, `Anesthesia alert retired: ${pt(a.pid).en} (${why})`)); setTimeout(() => { S.keepScroll = true; render(); }, 20); } }] }); }
});
/* a complication recorded in this case that belongs in the registry but is not there yet */
function alSuggest(p, c) {
  if (!c || !canEditAlerts()) return '';
  const names = [...((c.intra || {}).comps || []), ...((c.pacu || {}).comps || [])].map(x => x.name || '').concat((c.postop || {}).comps || []);
  const map = [[/Difficult intubation|Failed intubation|Difficult mask/i, 'da'], [/Anaphylaxis/i, 'anaph'], [/malignant hyperthermia/i, 'mh'], [/Awareness/i, 'aware']];
  const need = map.filter(([re, k]) => names.some(n => re.test(n)) && !S.db.alerts.some(a => a.pid === p.id && a.type === k && a.status === 'active' && !a.auto)).map(x => x[1]);
  return need.map(k => `<button class="btn sm ix-bad" data-act="alNew" data-pid="${p.id}" data-k="${k}">${ico('plus')}${T('ลงทะเบียนเตือน', 'Register alert')}: ${esc(tx(AL_TYPES[k].short))}</button>`).join('');
}
