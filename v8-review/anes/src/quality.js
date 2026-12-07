/* ===== v6 — Incident registry and quality indicators =====
   Registry (S.db.inc): every complication written into a case record (intra-operative, recovery room, post-operative visit)
   becomes an incident "waiting for review"; staff can also report an event directly. The review follows the way the Thai
   PAAd study classified its reports (Punjasawadwong et al., Asian Biomed 2017; Akavipat et al., Int J Risk Saf Med 2021):
   related factor groups (anesthesia, patient, surgery, system), contributing factors, factors that limited the harm, and
   corrective strategies. Severity uses the A–I scale the app already uses (HA Thailand).
   Indicators: my selection from data this app records, grouped as in Noitasaeng et al., Thai J Anesthesiol 2024;50(6):436–444.
   No national benchmark is shown: the PAAd incidence tables could not be opened. Twelve months of mock aggregates stand in
   for history; the current month adds what is recorded in the app. */
const INC_PHASE = { pre: L('ก่อนผ่าตัด', 'Before surgery'), intra: L('ระหว่างระงับความรู้สึก', 'During anesthesia'), pacu: L('ห้องพักฟื้น', 'Recovery room'), post: L('หลังผ่าตัด 24–48 ชม.', 'After surgery (24–48 h)') };
const INC_ST = { new: { l: L('รอทบทวน', 'Waiting for review'), ic: 'timer', cls: 'warn' }, review: { l: L('ทบทวนแล้ว', 'Reviewed'), ic: 'check', cls: 'ok' },
  mm: { l: L('เข้าประชุม M&M', 'For the M&M conference'), ic: 'users', cls: 'info' }, closed: { l: L('ปิดเรื่อง', 'Closed'), ic: 'lock', cls: '' } };
const INC_SRC = { case: L('จากบันทึกผู้ป่วย', 'From a case record'), report: L('รายงานโดยตรง', 'Reported directly'), mock: L('ข้อมูลตัวอย่าง', 'Sample data') };
const INC_FACTORS = [['anes', L('เกี่ยวกับการระงับความรู้สึก', 'Anesthesia-related')], ['patient', L('เกี่ยวกับผู้ป่วย', 'Patient-related')], ['surgery', L('เกี่ยวกับการผ่าตัด', 'Surgery-related')], ['system', L('เกี่ยวกับระบบ', 'System-related')]];
const INC_CONTRIB = [['inexp', L('ขาดประสบการณ์', 'Inexperience')], ['preop', L('การประเมินหรือเตรียมผู้ป่วยก่อนผ่าตัดไม่เหมาะสม', 'Inappropriate pre-operative evaluation or preparation')], ['decision', L('การตัดสินใจไม่เหมาะสม', 'Inappropriate decision')],
  ['know', L('ขาดความรู้', 'Lack of knowledge')], ['haste', L('รีบเร่ง', 'Haste')], ['comm', L('การสื่อสารบกพร่อง', 'Communication failure')], ['superv', L('การกำกับดูแลไม่เพียงพอ', 'Inadequate supervision')],
  ['equip', L('อุปกรณ์ไม่พร้อมหรือชำรุด', 'Equipment unavailable or faulty')], ['emerg', L('ภาวะฉุกเฉิน', 'Emergency condition')], ['fatigue', L('ความเหนื่อยล้าหรือภาระงานมาก', 'Fatigue or heavy workload')]];
const INC_MITIG = [['vigil', L('การเฝ้าระวังอย่างใกล้ชิด', 'Vigilance')], ['exp', L('มีประสบการณ์', 'Experience')], ['assist', L('มีผู้ช่วยที่มีประสบการณ์', 'Experienced assistance')], ['guide', L('ปฏิบัติตามแนวทาง', 'Compliance with guidelines')],
  ['equip', L('อุปกรณ์พร้อมใช้', 'Equipment at hand')], ['comm', L('การสื่อสารที่ดี', 'Good communication')], ['superv', L('การกำกับดูแลที่ดี', 'Effective supervision')]];
const INC_STRAT = [['qa', L('กิจกรรมพัฒนาคุณภาพ', 'Quality-assurance activity')], ['superv', L('ปรับปรุงการกำกับดูแล', 'Improved supervision')], ['guide', L('จัดทำหรือทบทวนแนวทางปฏิบัติ', 'Guidelines (new or revised)')], ['train', L('ฝึกอบรมเพิ่มเติม', 'Additional training')],
  ['equip', L('จัดหาหรือบำรุงรักษาอุปกรณ์', 'Equipment (more, or better maintained)')], ['comm', L('ปรับปรุงการสื่อสาร', 'Improved communication')], ['staff', L('เพิ่มกำลังคน', 'More manpower')]];
const INC_PREV = { yes: L('ป้องกันได้', 'Preventable'), partly: L('ป้องกันได้บางส่วน', 'Partly preventable'), no: L('ป้องกันไม่ได้', 'Not preventable') };
const INC_OTHER = 'Other';
const incLabel = (list, k) => { const x = list.find(y => y[0] === k); return x ? tx(x[1]) : k; };
const incGroups = () => [...COMP_GROUPS, ...PACU_COMP_GROUPS, ...POSTOP_COMP_GROUPS];
const incGroupOf = name => { const g = incGroups().find(g => g.o.includes(name)); return g ? g.l : L('อื่น ๆ', 'Other'); };
/* one option list for the report form: the intra-operative groups, then anything the recovery and post-operative lists add */
function incEventGroups() {
  const seen = new Set(), out = [];
  [[COMP_GROUPS, null], [PACU_COMP_GROUPS, L('ห้องพักฟื้น', 'Recovery room')], [POSTOP_COMP_GROUPS, L('หลังผ่าตัด', 'After surgery')]].forEach(([groups, tag]) => groups.forEach(g => {
    const o = g.o.filter(x => !seen.has(x)); o.forEach(x => seen.add(x)); if (o.length) out.push({ l: tag ? L(`${tag.th}: ${g.l.th}`, `${tag.en}: ${g.l.en}`) : g.l, o });
  }));
  return out;
}
const sevRank = s => 'ABCDEFGHI'.indexOf(s || '');
const sevText = s => { const o = LISTS.severity.find(x => x.v === s); return o ? T(o.th, o.en) : (s || '—'); };
const sevPill = s => `<span class="pill ql-sev ${sevRank(s) >= 6 ? 'bad' : sevRank(s) >= 4 ? 'warn' : ''}" title="${esc(sevText(s))}">${esc(sevText(s).split(' — ')[0])}</span>`;
const incById = id => (S.db.inc || []).find(x => x.id === id);
const canReport = () => isAnes();
const canReviewInc = () => ['staff', 'admin'].includes(S.role);
function incAdd(db, o) {
  const id = 'IR' + String(++db.incSeq).padStart(3, '0');
  const rec = { id, date: TODAY, time: '', phase: 'intra', ev: INC_OTHER, sev: 'C', desc: '', done: '', by: '', anon: false, src: 'report', status: 'new', pid: '', cid: '', review: null, ...o };
  db.inc.unshift(rec); return rec;
}
/* complications in case records → incidents waiting for review (run at seed time and whenever the registry is opened) */
function incSync(db) {
  let n = 0;
  const have = (cid, phase, ev) => db.inc.some(x => x.cid === cid && x.phase === phase && x.ev === ev);
  db.cases.forEach(c => {
    const put = (phase, ev, time, sev, done) => { if (!ev || ev === 'None' || have(c.id, phase, ev)) return; incAdd(db, { date: phase === 'post' ? (c.postop.vDate || c.date) : c.date, time: time || '', phase, ev, sev: sev || 'D', done: done || '', src: 'case', cid: c.id, pid: c.pid, by: '', desc: '' }); n++; };
    if (c.intra && c.intra.comp === 'yes') (c.intra.comps || []).forEach(x => x && put('intra', x.name, x.time, x.sev, x.mgmt));
    if (c.pacu && c.pacu.comp === 'yes') (c.pacu.comps || []).forEach(x => x && put('pacu', x.name, x.time, x.sev, x.mgmt));
    if (c.postop && Array.isArray(c.postop.comps)) c.postop.comps.forEach(x => put('post', x, c.postop.vTime, c.postop.compSev));
  });
  return n;
}
function incSeed(db) {
  db.inc = []; db.incSeq = 0;
  const day = n => ymd(addDay(NOW, n)), nm = u => { const x = db.users.find(y => y.u === u); return x ? x.name.th : u; };
  const rv = (o, n) => ({ factors: [], contrib: [], mitig: [], strat: [], prevent: 'partly', note: '', by: nm('anes01'), with: nm('anes02') + ', ' + nm('na02'), at: day(n) + ' 15:00', ...o });
  /* history (fictitious) — oldest first, so that the newest gets the highest number */
  [
    { d: -75, time: '11:20', phase: 'post', ev: 'Awareness', sev: 'F', pid: 'P36', status: 'closed', desc: L('ผู้ป่วยเล่าว่าได้ยินเสียงและรู้สึกถูกดึงระหว่างผ่าตัดฉุกเฉิน (TIVA) — สัมภาษณ์ด้วย Brice questionnaire ยืนยัน', 'The patient reported hearing voices and feeling pulling during emergency surgery under TIVA — confirmed with the Brice interview'),
      review: rv({ factors: ['anes', 'system'], contrib: ['emerg', 'equip'], mitig: ['comm'], strat: ['equip', 'guide'], prevent: 'partly', note: L('ไม่มี processed EEG ในห้องฉุกเฉิน สายน้ำเกลือหักงอช่วงเปลี่ยนท่า — จัดหา pEEG สำหรับ TIVA ทุกราย ลงทะเบียนการแจ้งเตือนและนัดติดตามผู้ป่วย', 'No processed EEG in the emergency theatre; the infusion line kinked during positioning — pEEG for every TIVA, alert registered, follow-up arranged') }, -68) },
    { d: -60, time: '09:42', phase: 'intra', ev: 'Anaphylaxis / allergic reaction', sev: 'H', pid: 'P56', status: 'closed', desc: L('ความดันโลหิตตกรุนแรง หลอดลมหดเกร็ง และผื่นทั่วตัว 3 นาทีหลังให้ rocuronium (grade III)', 'Severe hypotension, bronchospasm and generalised rash 3 minutes after rocuronium (grade III)'), done: L('Adrenaline IV ซ้ำ 3 ครั้งแล้วหยดต่อเนื่อง สารน้ำ 2 L เลื่อนผ่าตัด ส่ง tryptase 3 เวลา', 'Repeated IV adrenaline then infusion, 2 L of fluid, surgery postponed, tryptase at three times'),
      review: rv({ factors: ['patient'], contrib: [], mitig: ['vigil', 'guide', 'assist'], strat: ['qa'], prevent: 'no', note: L('วินิจฉัยและรักษาเร็วตามแนวทาง ส่งคลินิกภูมิแพ้ ออกบัตรเตือนให้ผู้ป่วยแล้ว', 'Recognised and treated early as in the guideline; referred to the allergy clinic; alert card issued') }, -55) },
    { d: -52, time: '14:05', phase: 'intra', ev: 'Unplanned ICU admission', sev: 'F', status: 'mm', mmDate: day(5), desc: L('ผู้ป่วยสูงอายุ ผ่าตัดลำไส้ฉุกเฉิน เสียเลือดมากกว่าที่คาด ต้องใช้ยาเพิ่มความดันและคาท่อช่วยหายใจไป ICU', 'Elderly patient, emergency bowel surgery, more blood loss than expected; needed vasopressors and went to ICU intubated'),
      review: rv({ factors: ['patient', 'surgery', 'system'], contrib: ['emerg', 'comm'], mitig: ['exp', 'assist'], strat: ['comm', 'guide'], prevent: 'partly', note: L('ไม่ได้จองเตียง ICU ล่วงหน้า และไม่ได้เตรียมเลือดตามความเสี่ยง — เสนอทบทวนเกณฑ์จอง ICU ร่วมกับศัลยแพทย์ในที่ประชุม', 'No ICU bed was booked and blood was not prepared for the risk — proposed joint review of ICU-booking criteria with the surgeons') }, -45) },
    { d: -45, time: '10:30', phase: 'post', ev: 'Post-dural puncture headache', sev: 'E', status: 'closed', desc: L('ปวดศีรษะตามท่าทาง 2 วันหลัง spinal anesthesia ด้วยเข็ม 25G Quincke', 'Postural headache 2 days after spinal anesthesia with a 25G Quincke needle'),
      review: rv({ factors: ['anes'], contrib: ['equip'], mitig: ['comm'], strat: ['equip'], prevent: 'partly', note: L('ดีขึ้นด้วยการรักษาประคับประคอง — จัดเข็ม pencil-point 25–27G เป็นมาตรฐานของห้องคลอด', 'Settled with conservative treatment — pencil-point 25–27G needles made standard in the labour suite') }, -40) },
    { d: -38, time: '08:55', phase: 'intra', ev: 'Equipment malfunction', sev: 'C', status: 'closed', desc: L('เครื่องช่วยหายใจของเครื่องดมยาสลบหยุดทำงานระหว่างผ่าตัด เปลี่ยนเป็นบีบถุงด้วยมือทันที ไม่มี desaturation', 'The ventilator of the anesthesia machine stopped during surgery; switched to manual ventilation at once, no desaturation'),
      review: rv({ factors: ['system'], contrib: ['equip'], mitig: ['vigil', 'equip'], strat: ['equip', 'qa'], prevent: 'yes', note: L('เครื่องเลยกำหนดบำรุงรักษา 2 เดือน — เพิ่มวันครบกำหนดบำรุงรักษาในแบบตรวจเครื่องประจำวัน', 'Maintenance was 2 months overdue — the due date is now part of the daily machine check') }, -33) },
    { d: -31, time: '13:15', phase: 'intra', ev: 'Dental injury', sev: 'E', status: 'closed', desc: L('ฟันหน้าบนโยกหลุด 1 ซี่ขณะใส่ท่อช่วยหายใจ (ฟันโยกอยู่เดิม บันทึกไว้ในแบบประเมิน)', 'An upper incisor came out during intubation (already loose and noted at assessment)'),
      review: rv({ factors: ['patient', 'anes'], contrib: ['decision'], mitig: ['comm'], strat: ['guide'], prevent: 'partly', note: L('เก็บฟันได้ครบ แจ้งผู้ป่วยและญาติ ส่งทันตกรรม — ฟันโยกระดับ 3 ให้ปรึกษาทันตกรรมก่อนผ่าตัดนัดล่วงหน้า', 'Tooth retrieved, patient and family informed, dental referral — grade 3 mobility now goes to the dentist before elective surgery') }, -27) },
    { d: -24, time: '12:40', phase: 'pacu', ev: 'Residual neuromuscular blockade', sev: 'E', status: 'review', desc: L('หายใจตื้น ยกศีรษะไม่ได้ที่ห้องพักฟื้น TOF ratio 0.7 ให้ sugammadex แล้วดีขึ้น', 'Shallow breathing and unable to lift the head in recovery; TOF ratio 0.7; improved after sugammadex'),
      review: rv({ factors: ['anes'], contrib: ['decision', 'equip'], mitig: ['vigil'], strat: ['equip', 'guide'], prevent: 'yes', note: L('ไม่ได้วัด TOF เชิงปริมาณก่อนถอดท่อ — เสนอให้วัด TOF ratio ≥ 0.9 ก่อนถอดท่อทุกราย', 'No quantitative TOF before extubation — proposed: TOF ratio ≥ 0.9 before every extubation') }, -20) },
    { d: -20, time: '03:10', phase: 'intra', ev: 'Accidental dural puncture', sev: 'E', status: 'review', desc: L('เข็ม Tuohy ทะลุ dura ขณะใส่ epidural สำหรับระงับปวดคลอด ใส่ใหม่อีกระดับสำเร็จ', 'Dural puncture with the Tuohy needle during a labour epidural; resited one level higher'),
      review: rv({ factors: ['anes'], contrib: ['inexp', 'fatigue'], mitig: ['superv', 'comm'], strat: ['train', 'superv'], prevent: 'partly', note: L('เวรดึก ผู้ทำหัตถการปีที่ 1 — แจ้งผู้ป่วย ติดตามอาการปวดศีรษะทุกวันจนกลับบ้าน', 'Night shift, first-year trainee — patient informed, daily review for headache until discharge') }, -15) },
    { d: -14, time: '21:30', phase: 'intra', ev: 'Suspected pulmonary aspiration', sev: 'F', status: 'mm', mmDate: day(5), desc: L('ผู้ป่วยลำไส้อุดตัน สำลักน้ำย่อยขณะนำสลบ SpO₂ ต่ำสุด 82% ดูดเสมหะและใส่ท่อได้ ส่ง ICU หลังผ่าตัด', 'Bowel obstruction; aspirated gastric contents at induction, lowest SpO₂ 82 %; suctioned and intubated; ICU afterwards'),
      review: rv({ factors: ['patient', 'anes'], contrib: ['emerg', 'preop', 'decision'], mitig: ['exp', 'equip'], strat: ['guide', 'train'], prevent: 'partly', note: L('ไม่ได้ใส่ NG tube ดูดก่อนนำสลบ — ทบทวนแนวทาง rapid sequence induction และการใช้ gastric ultrasound', 'No gastric tube drainage before induction — review of the rapid-sequence induction guideline and of gastric ultrasound') }, -9) },
    { d: -9, time: '10:12', phase: 'intra', ev: 'Drug error', sev: 'D', status: 'review', desc: L('ให้ยาผิดชนิดจาก syringe ที่ไม่ได้ติดฉลาก (ephedrine แทน ondansetron) ความดันโลหิตสูงขึ้นชั่วคราว', 'Wrong drug from an unlabelled syringe (ephedrine instead of ondansetron); transient rise in blood pressure'),
      review: rv({ factors: ['anes', 'system'], contrib: ['haste', 'comm'], mitig: ['vigil'], strat: ['guide', 'qa'], prevent: 'yes', note: L('ติดฉลากสีมาตรฐานทุก syringe และอ่านฉลากซ้ำก่อนให้ยา — ตรวจการติดฉลากเป็นกิจกรรมคุณภาพประจำเดือน', 'Standard colour labels on every syringe and reading the label again before giving — labelling audited monthly') }, -6) },
    { d: -6, time: '15:48', phase: 'pacu', ev: 'Hypoxemia', sev: 'E', status: 'new', desc: L('SpO₂ 86% นาน 2 นาทีหลังถึงห้องพักฟื้น จากทางเดินหายใจอุดกั้น — jaw thrust และออกซิเจน ดีขึ้น', 'SpO₂ 86 % for 2 minutes on arrival in recovery from airway obstruction — jaw thrust and oxygen, resolved') },
    { d: -3, time: '09:20', phase: 'intra', ev: 'Difficult intubation', sev: 'D', status: 'new', anon: true, desc: L('Cormack–Lehane 3 โดยไม่ได้คาดไว้ ใส่ท่อสำเร็จครั้งที่ 2 ด้วย videolaryngoscope ไม่มี desaturation', 'Unexpected Cormack–Lehane 3; intubated at the second attempt with a videolaryngoscope; no desaturation') },
    { d: -2, time: '11:05', phase: 'intra', ev: 'Laryngospasm', sev: 'E', status: 'new', desc: L('เด็ก 4 ปี laryngospasm หลังถอดท่อ SpO₂ ต่ำสุด 80% — CPAP และ propofol ขนาดต่ำ ดีขึ้น', 'Four-year-old child; laryngospasm after extubation, lowest SpO₂ 80 % — CPAP and a small dose of propofol, resolved') }
  ].forEach(x => { const { d, ...o } = x; incAdd(db, { date: day(d), by: o.anon ? '' : nm(o.phase === 'pacu' ? 'na02' : 'res01'), src: 'mock', ...o }); });
  /* one live example: today's recovery-room patient had hypotension at induction, treated with the ephedrine in the drug log */
  const c1 = db.cases.find(c => c.id === 'C1');
  if (c1 && c1.intra && c1.intra.druglog) { const e = c1.intra.druglog.find(d => /ephedrine/i.test(d.drug)); if (e) { c1.intra.comp = 'yes'; c1.intra.comps = [{ name: 'Hypotension requiring treatment', time: e.t, sev: 'E', mgmt: `Ephedrine ${e.dose} ${e.unit} IV` }]; } }
  incSync(db);
  qiSeed(db);
}

/* ---------- report ---------- */
function incReport(o = {}) {
  const c = o.cid ? caseById(o.cid) : null, p = c ? pt(c.pid) : null, groups = incEventGroups();
  modal({ tone: 'wide', title: T('รายงานอุบัติการณ์', 'Report an incident'),
    body: `${p ? `<p class="ql-for">${ico('user')}<b>${esc(ptName(p))}</b> <span class="muted small">HN ${p.hn} <span class="sep"></span> ${esc(c.preop.op || c.surgeonOp || '')}</span></p>` : ''}
      <div class="rs-ins"><label class="rs-in"><span>${T('วันที่', 'Date')}</span><input class="in" type="date" id="inc-date" value="${TODAY}" max="${TODAY}"></label>
        <label class="rs-in"><span>${T('เวลา', 'Time')}</span><input class="in" type="time" id="inc-time" value="${nowHM()}"></label>
        <label class="rs-in"><span>${T('ช่วงที่เกิด', 'When')}</span><select class="in" id="inc-phase">${Object.entries(INC_PHASE).map(([k, l]) => `<option value="${k}"${k === (o.phase || 'intra') ? ' selected' : ''}>${esc(tx(l))}</option>`).join('')}</select></label></div>
      <label class="rs-in wide"><span>${T('เหตุการณ์', 'Event')}</span><select class="in" id="inc-ev"><option value="">${T('— เลือก —', '— choose —')}</option>${groups.map(g => `<optgroup label="${esc(tx(g.l))}">${g.o.map(x => `<option${x === o.ev ? ' selected' : ''}>${esc(x)}</option>`).join('')}</optgroup>`).join('')}<option value="${INC_OTHER}">${T('อื่น ๆ (ระบุในรายละเอียด)', 'Other (describe below)')}</option></select></label>
      <label class="rs-in wide"><span>${T('ระดับความรุนแรง (A–I)', 'Severity (A–I)')}</span><select class="in" id="inc-sev">${LISTS.severity.map(s => `<option value="${s.v}"${s.v === 'C' ? ' selected' : ''}>${esc(T(s.th, s.en))}</option>`).join('')}</select></label>
      <label class="rs-in wide"><span>${T('เกิดอะไรขึ้น', 'What happened')}</span><textarea class="in" id="inc-desc" rows="3" placeholder="${T('เล่าเหตุการณ์ตามลำดับ โดยไม่ระบุชื่อบุคคล', 'Tell it in order, without naming people')}"></textarea></label>
      <label class="rs-in wide"><span>${T('การแก้ไขที่ทำไปแล้ว', 'What was done')}</span><textarea class="in" id="inc-done" rows="2"></textarea></label>
      <label class="al-ck"><input type="checkbox" id="inc-anon"> ${T('รายงานโดยไม่ระบุชื่อผู้รายงาน', 'Report without my name')}</label>
      <p class="small muted">${T('ทะเบียนนี้ใช้เพื่อการเรียนรู้และปรับปรุงระบบ ไม่ใช้เพื่อการลงโทษ — ระบบต้นแบบ ห้ามใส่ข้อมูลผู้ป่วยจริง', 'This registry is for learning and for improving the system, not for blame — prototype: do not enter real patient data.')}</p>
      <p class="bad-t small" id="inc-err" role="alert" hidden></p>`,
    actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('ส่งรายงาน', 'Send the report'), kind: 'pri', fn: () => {
      const ev = $('#inc-ev').value, desc = $('#inc-desc').value.trim(), err = $('#inc-err');
      if (!ev || (ev === INC_OTHER && !desc)) { err.hidden = false; err.textContent = !ev ? T('เลือกเหตุการณ์ก่อน', 'Choose the event first') : T('เหตุการณ์ "อื่น ๆ" ต้องมีรายละเอียด', '"Other" needs a description'); return false; }
      const anon = $('#inc-anon').checked;
      const rec = incAdd(S.db, { date: $('#inc-date').value || TODAY, time: $('#inc-time').value, phase: $('#inc-phase').value, ev, sev: $('#inc-sev').value, desc: L(desc, desc), done: L($('#inc-done').value.trim(), $('#inc-done').value.trim()), anon, by: anon ? '' : me(), cid: c ? c.id : '', pid: p ? p.id : '' });
      addLog('inc', L(`รายงานอุบัติการณ์ ${rec.id}: ${ev}`, `Incident ${rec.id} reported: ${ev}`)); toast(T(`ส่งรายงาน ${rec.id} แล้ว — รอทบทวน`, `Report ${rec.id} sent — waiting for review`), 'ok');
      go_('incident', { id: rec.id });
    } }] });
}

/* ---------- registry ---------- */
const incWho = x => x.pid && S.db.P[x.pid] ? `HN ${pt(x.pid).hn}` : '—';
const incStPill = x => `<span class="pill ${INC_ST[x.status].cls}">${ico(INC_ST[x.status].ic)}${esc(tx(INC_ST[x.status].l))}</span>`;
V.incidents = q => {
  incSync(S.db);
  const all = S.db.inc.slice().sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || ''))), cnt = k => all.filter(x => x.status === k).length;
  const tabs = [['new', tx(INC_ST.new.l), cnt('new'), 'timer'], ['review', tx(INC_ST.review.l), cnt('review'), 'check'], ['mm', 'M&M', cnt('mm'), 'users'], ['closed', tx(INC_ST.closed.l), cnt('closed'), 'lock'], ['all', T('ทั้งหมด', 'All'), all.length, 'list']];
  const tab = q.tab || (cnt('new') ? 'new' : 'all'), list = tab === 'all' ? all : all.filter(x => x.status === tab);
  const mmDate = (all.find(x => x.status === 'mm' && x.mmDate) || {}).mmDate;
  const row = x => `<tr class="click" data-go="incident" data-id="${x.id}"><td class="nowrap"><a href="#" data-go="incident" data-id="${x.id}"><b>${x.id}</b></a><br><span class="muted small">${fmtDate(x.date)} ${esc(x.time || '')}</span></td>
      <td><b>${esc(x.ev)}</b><br><span class="muted small">${esc(tx(incGroupOf(x.ev)))} <span class="sep"></span> ${esc(tx(INC_PHASE[x.phase]))}</span></td><td>${sevPill(x.sev)}</td>
      <td class="nowrap">${incWho(x)}${x.cid ? `<br><span class="muted small">${esc(x.cid)}</span>` : ''}</td><td><span class="muted small">${esc(tx(INC_SRC[x.src]))}</span></td><td>${incStPill(x)}</td></tr>`;
  const mmCard = x => `<article class="ql-mm"><header><b>${x.id} <span class="sep"></span> ${esc(x.ev)}</b> ${sevPill(x.sev)}</header><p>${esc(tx(x.desc))}</p>${x.review ? `<p class="small"><b>${T('ข้อสรุปจากการทบทวน', 'From the review')}:</b> ${esc(tx(x.review.note))}</p><p class="small muted">${x.review.contrib.map(k => incLabel(INC_CONTRIB, k)).join(' · ')}</p>` : ''}<p><a href="#" data-go="incident" data-id="${x.id}">${T('เปิดรายงาน', 'Open the report')}</a></p></article>`;
  return `${pageHead(T('ทะเบียนอุบัติการณ์ทางวิสัญญี', 'Anesthesia incident registry'), T('ภาวะแทรกซ้อนที่บันทึกในเวชระเบียนเข้าทะเบียนเองโดยอัตโนมัติ รายงานเพิ่มได้โดยตรง และทบทวนตามแนวของ PAAd Thai', 'Complications written in the record enter the registry by themselves; events can also be reported directly, and are reviewed the way the PAAd Thai study did'),
      `${canReport() ? `<button class="btn pri" data-act="incReport">${ico('plus')}${T('รายงานอุบัติการณ์', 'Report an incident')}</button>` : ''}<button class="btn" data-go="indicators">${ico('chartl')}${T('ตัวชี้วัดคุณภาพ', 'Quality indicators')}</button>`)}
    <div class="tabs" role="tablist">${tabs.map(([k, l, n, ic]) => `<button class="tab ${tab === k ? 'on' : ''}" role="tab" aria-selected="${tab === k}" data-go="incidents" data-tab="${k}">${ico(ic)}${esc(l)} <em class="rs-n${k === 'new' && n ? ' bad' : ''}">${n}</em></button>`).join('')}</div>
    ${tab !== 'mm' && typeof qf7IncHTML === 'function' ? qf7IncHTML(all) : ''}
    ${tab === 'mm' ? `<p class="ql-mmh">${ico('calendar')}${mmDate ? T(`การประชุม M&M ครั้งถัดไป: ${fmtDate(mmDate)}`, `Next M&M conference: ${fmtDate(mmDate)}`) : T('ยังไม่ได้กำหนดวันประชุม', 'No conference date set')} <span class="sep"></span> ${list.length} ${T('เรื่อง', 'cases')}</p>${list.length ? `<div class="ql-mms">${list.map(mmCard).join('')}</div>` : `<p class="empty-msg">${T('ยังไม่มีเรื่องที่เลือกเข้าประชุม', 'Nothing selected for the conference yet')}</p>`}`
      : list.length ? `<div class="tblwrap"><table class="tbl list ql-tbl"><thead><tr><th>${T('เลขที่ / วันเวลา', 'No. / date')}</th><th>${T('เหตุการณ์', 'Event')}</th><th>${T('ระดับ', 'Level')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('ที่มา', 'Source')}</th><th>${T('สถานะ', 'Status')}</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>` : `<p class="empty-msg">${T('ไม่มีรายการ', 'Nothing here')}</p>`}
    <p class="muted small">${T('ระดับความรุนแรง A–I ตามที่ใช้ในระบบคุณภาพโรงพยาบาลของไทย (HA) · หัวข้อการทบทวนตามแนวของ PAAd Thai (Asian Biomed 2017;11:33–39; Int J Risk Saf Med 2021;32:123–132) — รายการตัวเลือกบางข้อเป็นตัวอย่างของระบบนี้ · ข้อมูลทั้งหมดเป็นข้อมูลสมมติ',
      'Severity A–I as used in Thai hospital quality systems (HA) · review headings after the PAAd Thai study (Asian Biomed 2017;11:33–39; Int J Risk Saf Med 2021;32:123–132) — some of the options are this app\'s own examples · all data are fictitious')}</p>`;
};
const incChecks = (id, list, sel) => `<div class="ql-cks" id="${id}">${list.map(([k, l]) => `<label class="al-ck"><input type="checkbox" value="${k}"${(sel || []).includes(k) ? ' checked' : ''}> ${esc(tx(l))}</label>`).join('')}</div>`;
const incRead = id => $$(`#${id} input:checked`).map(x => x.value);
V.incident = q => {
  const x = incById(q.id); if (!x) return `<p class="empty-msg">${T('ไม่พบรายงานนี้', 'Report not found')}</p>`;
  const c = x.cid ? caseById(x.cid) : null, p = x.pid && S.db.P[x.pid] ? pt(x.pid) : null, r = x.review, can = canReviewInc() && x.status !== 'closed';
  const alType = /difficult intubation|failed intubation/i.test(x.ev) ? 'da' : /malignant hyperthermia/i.test(x.ev) ? 'mh' : /anaphyla/i.test(x.ev) ? 'anaph' : /awareness/i.test(x.ev) ? 'aware' : '';
  const hasAl = p && alType && alertsOf(p.id).some(a => a.type === alType);
  const dl = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  const ro = r ? `<dl class="ql-dl">${dl(T('กลุ่มปัจจัยที่เกี่ยวข้อง', 'Related factor groups'), r.factors.map(k => incLabel(INC_FACTORS, k)).join(' · '))}${dl(T('ปัจจัยส่งเสริม', 'Contributing factors'), r.contrib.map(k => incLabel(INC_CONTRIB, k)).join(' · '))}${dl(T('ปัจจัยที่ช่วยลดความรุนแรง', 'Factors that limited the harm'), r.mitig.map(k => incLabel(INC_MITIG, k)).join(' · '))}${dl(T('แนวทางแก้ไข', 'Corrective strategies'), r.strat.map(k => incLabel(INC_STRAT, k)).join(' · '))}${dl(T('การป้องกัน', 'Preventability'), esc(tx(INC_PREV[r.prevent])))}${dl(T('ข้อสรุป', 'Conclusion'), esc(tx(r.note)))}${dl(T('ผู้ทบทวน', 'Reviewed by'), `${esc(r.by)}${r.with ? ', ' + esc(r.with) : ''} <span class="muted small">${fmtDT(r.at)}</span>`)}</dl>` : '';
  const form = `<div class="ql-form"><h4>${T('กลุ่มปัจจัยที่เกี่ยวข้อง', 'Related factor groups')}</h4>${incChecks('rv-factors', INC_FACTORS, r && r.factors)}
      <h4>${T('ปัจจัยส่งเสริม', 'Contributing factors')}</h4>${incChecks('rv-contrib', INC_CONTRIB, r && r.contrib)}
      <h4>${T('ปัจจัยที่ช่วยลดความรุนแรง', 'Factors that limited the harm')}</h4>${incChecks('rv-mitig', INC_MITIG, r && r.mitig)}
      <h4>${T('แนวทางแก้ไข', 'Corrective strategies')}</h4>${incChecks('rv-strat', INC_STRAT, r && r.strat)}
      <div class="rs-ins"><label class="rs-in"><span>${T('การป้องกัน', 'Preventability')}</span><select class="in" id="rv-prev">${Object.entries(INC_PREV).map(([k, l]) => `<option value="${k}"${r && r.prevent === k ? ' selected' : (!r && k === 'partly' ? ' selected' : '')}>${esc(tx(l))}</option>`).join('')}</select></label>
        <label class="rs-in"><span>${T('ระดับความรุนแรงหลังทบทวน', 'Severity after review')}</span><select class="in" id="rv-sev">${LISTS.severity.map(s => `<option value="${s.v}"${s.v === x.sev ? ' selected' : ''}>${esc(T(s.th, s.en))}</option>`).join('')}</select></label>
        <label class="rs-in"><span>${T('ผู้ทบทวนร่วม', 'Reviewed together with')}</span><input class="in" id="rv-with" value="${esc(r ? r.with || '' : '')}" autocomplete="off"></label></div>
      <label class="rs-in wide"><span>${T('ข้อสรุปและบทเรียน', 'Conclusion and lessons')}</span><textarea class="in" id="rv-note" rows="3">${esc(r ? tx(r.note) : '')}</textarea></label>
      <p class="small muted">${T('PAAd Thai ให้ผู้ทบทวน 3 คนหาข้อสรุปร่วมกัน — ระบุชื่อผู้ทบทวนร่วมในช่องด้านบน', 'In the PAAd Thai study three reviewers reached a consensus — name the co-reviewers above.')}</p>
      <p class="bad-t small" id="rv-err" role="alert" hidden></p>
      <div class="btnrow"><button class="btn pri" data-act="incSave" data-id="${x.id}" data-st="review">${ico('check')}${T('บันทึกการทบทวน', 'Save the review')}</button><button class="btn" data-act="incSave" data-id="${x.id}" data-st="mm">${ico('users')}${T('บันทึกและส่งเข้าประชุม M&M', 'Save and send to the M&M conference')}</button>${r ? `<button class="btn" data-act="incSave" data-id="${x.id}" data-st="closed">${ico('lock')}${T('บันทึกและปิดเรื่อง', 'Save and close')}</button>` : ''}</div></div>`;
  return `<div class="crumbs"><a href="#" data-go="incidents">${T('ทะเบียนอุบัติการณ์', 'Incident registry')}</a><span>/</span>${x.id} ${incStPill(x)}</div>
    <section class="card ql-rep"><header class="ql-reph"><div><h1>${esc(x.ev)}</h1><p class="muted">${esc(tx(incGroupOf(x.ev)))} <span class="sep"></span> ${esc(tx(INC_PHASE[x.phase]))} <span class="sep"></span> ${fmtDate(x.date)} ${esc(x.time || '')}</p></div><div>${sevPill(x.sev)}<p class="small muted">${esc(sevText(x.sev).split(' — ')[1] || '')}</p></div></header>
      <dl class="ql-dl">${dl(T('เกิดอะไรขึ้น', 'What happened'), esc(tx(x.desc)) || `<span class="muted">${T('ยังไม่มีรายละเอียด — ดูในบันทึกผู้ป่วย', 'No description yet — see the case record')}</span>`)}${dl(T('การแก้ไขที่ทำไปแล้ว', 'What was done'), esc(tx(x.done)))}
        ${dl(T('ผู้ป่วย', 'Patient'), p ? `${esc(ptName(p))} <span class="muted small">HN ${p.hn}</span>${c ? ` <a href="#" data-go="case" data-id="${c.id}">${T('เปิดบันทึกผู้ป่วย', 'Open the case record')}</a>` : ''}` : '')}
        ${dl(T('ผู้รายงาน', 'Reported by'), x.anon ? T('ไม่ระบุชื่อ', 'Not named') : esc(x.by) || (x.src === 'case' ? T('ระบบ (จากบันทึกผู้ป่วย)', 'The system (from the case record)') : ''))}${dl(T('ที่มา', 'Source'), esc(tx(INC_SRC[x.src])))}</dl>
      ${p && alType && isAnes() ? `<p class="ql-link">${ico('card')}${hasAl ? T('ผู้ป่วยมีการแจ้งเตือนทางวิสัญญีเรื่องนี้ในทะเบียนแล้ว', 'This patient already has an anesthesia alert for this') : T('เหตุการณ์นี้ควรลงทะเบียนการแจ้งเตือนทางวิสัญญีให้ผู้ป่วย', 'This event should be registered as an anesthesia alert for the patient')} <button class="btn sm" data-act="${hasAl ? 'alOpen' : 'alNew'}" data-pid="${p.id}" data-k="${alType}">${hasAl ? T('ดูบัตรเตือน', 'See the alert card') : T('ลงทะเบียน', 'Register')}</button></p>` : ''}</section>
    <section class="card ql-rev"><h2>${ico('search')}${T('การทบทวน', 'Review')}</h2>${can ? form : ro || `<p class="muted">${T('ยังไม่ได้ทบทวน — วิสัญญีแพทย์หรือผู้ดูแลระบบเป็นผู้ทบทวน', 'Not reviewed yet — an anesthesiologist or administrator reviews it')}</p>`}${can && x.status === 'mm' && x.mmDate ? `<p class="small muted">${T('กำหนดเข้าประชุม M&M', 'Set for the M&M conference of')} ${fmtDate(x.mmDate)}</p>` : ''}</section>`;
};
Object.assign(ACTS, {
  incReport: b => incReport({ cid: b.dataset.cid || '', ev: b.dataset.ev || '', phase: b.dataset.phase || '' }),
  incSave: b => {
    const x = incById(b.dataset.id), st = b.dataset.st, err = $('#rv-err'); if (!x || !canReviewInc()) return;
    const factors = incRead('rv-factors'), note = $('#rv-note').value.trim();
    if (!factors.length || !note) { err.hidden = false; err.textContent = T('เลือกกลุ่มปัจจัยอย่างน้อย 1 กลุ่ม และเขียนข้อสรุป', 'Choose at least one factor group and write the conclusion'); return; }
    x.review = { factors, contrib: incRead('rv-contrib'), mitig: incRead('rv-mitig'), strat: incRead('rv-strat'), prevent: $('#rv-prev').value, note: L(note, note), by: me(), with: $('#rv-with').value.trim(), at: `${TODAY} ${nowHM()}` };
    x.sev = $('#rv-sev').value; x.status = st; if (st === 'mm' && !x.mmDate) x.mmDate = qiNextMM();
    addLog('inc', L(`ทบทวนอุบัติการณ์ ${x.id} (${tx(INC_ST[st].l)})`, `Incident ${x.id} reviewed (${INC_ST[st].l.en})`)); toast(T('บันทึกการทบทวนแล้ว', 'Review saved'), 'ok'); S.keepScroll = true; render();
  }
});
/* the M&M conference is held on the first Thursday of the month in this mock-up */
function qiNextMM() { const set = (S.db.inc.find(x => x.status === 'mm' && x.mmDate && x.mmDate >= TODAY) || {}).mmDate; if (set) return set; let d = new Date(NOW.getFullYear(), NOW.getMonth(), 1); const first = () => { while (d.getDay() !== 4) d = addDay(d, 1); return d; }; first(); if (ymd(d) < TODAY) { d = new Date(NOW.getFullYear(), NOW.getMonth() + 1, 1); first(); } return ymd(d); }

/* ---------- indicators ---------- */
const QI_FAM = { safety: L('ความปลอดภัยของผู้ป่วย', 'Patient safety'), care: L('คุณภาพการดูแล', 'Quality of care'), outcome: L('ผลลัพธ์และความพึงพอใจ', 'Outcomes and satisfaction'), eff: L('ประสิทธิภาพและการบันทึก', 'Efficiency and documentation') };
/* num / den are keys of the monthly counts; per = 1000 (rate per 1,000) or 100 (per cent); dir = which way is better */
const QI_DEFS = [
  { k: 'ae', fam: 'safety', per: 1000, dir: 'low', num: 'ae', den: 'cases', l: L('เหตุการณ์ไม่พึงประสงค์ทางวิสัญญี', 'Anesthesia adverse events'), how: L('อุบัติการณ์ในทะเบียน ÷ ผู้ป่วยที่ได้รับการระงับความรู้สึก', 'incidents in the registry ÷ anesthetics given') },
  { k: 'sae', fam: 'safety', per: 1000, dir: 'low', num: 'sae', den: 'cases', l: L('เหตุการณ์ระดับ E ขึ้นไป (เกิดอันตราย)', 'Events of level E or above (harm)'), how: L('อุบัติการณ์ระดับ E–I ÷ ผู้ป่วยที่ได้รับการระงับความรู้สึก', 'incidents of level E–I ÷ anesthetics given') },
  { k: 'icu', fam: 'safety', per: 1000, dir: 'low', num: 'icu', den: 'cases', l: L('เข้า ICU โดยไม่ได้วางแผน', 'Unplanned ICU admission'), how: L('ผู้ป่วยที่เข้า ICU โดยไม่ได้วางแผน ÷ ผู้ป่วยทั้งหมด', 'unplanned ICU admissions ÷ anesthetics given') },
  { k: 'reint', fam: 'safety', per: 1000, dir: 'low', num: 'reint', den: 'ga', l: L('ใส่ท่อช่วยหายใจซ้ำใน 24 ชม.', 'Reintubation within 24 h'), how: L('ผู้ป่วยที่ใส่ท่อซ้ำ ÷ ผู้ป่วย general anesthesia', 'reintubations ÷ general anesthetics') },
  { k: 'ponv', fam: 'care', per: 100, dir: 'low', num: 'ponv', den: 'ga', l: L('คลื่นไส้อาเจียนในห้องพักฟื้น', 'Nausea or vomiting in recovery'), how: L('ผู้ป่วยที่มี PONV ในห้องพักฟื้น ÷ ผู้ป่วย general anesthesia', 'patients with PONV in recovery ÷ general anesthetics') },
  { k: 'pain', fam: 'care', per: 100, dir: 'low', num: 'pain', den: 'pacu', l: L('ปวดรุนแรงในห้องพักฟื้น (คะแนน ≥ 7)', 'Severe pain in recovery (score ≥ 7)'), how: L('ผู้ป่วยที่มีคะแนนปวด ≥ 7 ÷ ผู้ป่วยที่ผ่านห้องพักฟื้น', 'patients with a pain score ≥ 7 ÷ patients through recovery') },
  { k: 'hypo', fam: 'care', per: 100, dir: 'low', num: 'hypo', den: 'pacu', l: L('อุณหภูมิแรกรับที่ห้องพักฟื้น < 36 °C', 'Temperature < 36 °C on arrival in recovery'), how: L('ผู้ป่วยที่อุณหภูมิแรกรับ < 36 °C ÷ ผู้ป่วยที่ผ่านห้องพักฟื้น', 'patients below 36 °C on arrival ÷ patients through recovery') },
  { k: 'sat', fam: 'outcome', per: 100, dir: 'high', num: 'sat', den: 'visited', l: L('ผู้ป่วยพึงพอใจ (4–5 จาก 5)', 'Patients satisfied (4–5 of 5)'), how: L('ผู้ป่วยที่ให้คะแนน 4–5 ÷ ผู้ป่วยที่ได้รับการเยี่ยมหลังผ่าตัด', 'patients scoring 4–5 ÷ patients visited after surgery') },
  { k: 'visit', fam: 'outcome', per: 100, dir: 'high', num: 'visited', den: 'cases', l: L('เยี่ยมหลังผ่าตัดภายใน 48 ชม.', 'Post-operative visit within 48 h'), how: L('ผู้ป่วยที่ได้รับการเยี่ยม ÷ ผู้ป่วยทั้งหมด', 'patients visited ÷ anesthetics given') },
  { k: 'preop', fam: 'eff', per: 100, dir: 'high', num: 'preop', den: 'elective', l: L('ประเมินก่อนวันผ่าตัด (ผู้ป่วยนัดล่วงหน้า)', 'Assessed before the day of surgery (elective)'), how: L('ผู้ป่วยนัดล่วงหน้าที่ประเมินเสร็จก่อนวันผ่าตัด ÷ ผู้ป่วยนัดล่วงหน้า', 'elective patients assessed before the day ÷ elective patients') },
  { k: 'start', fam: 'eff', per: 100, dir: 'high', num: 'ontime', den: 'first', l: L('ผู้ป่วยรายแรกเริ่มตรงเวลา', 'First case started on time'), how: L('ห้องที่ผู้ป่วยรายแรกเริ่มไม่เกิน 15 นาทีจากเวลานัด ÷ ห้องที่เปิด', 'first cases starting within 15 minutes of the plan ÷ theatre days') },
  { k: 'cancel', fam: 'eff', per: 100, dir: 'low', num: 'cancel', den: 'sched', l: L('งดผ่าตัดในวันผ่าตัด', 'Cancelled on the day of surgery'), how: L('ผู้ป่วยที่งดในวันผ่าตัด ÷ ผู้ป่วยที่อยู่ในตารางผ่าตัด', 'cancellations on the day ÷ patients on the list') },
  { k: 'rev7', fam: 'eff', per: 100, dir: 'high', num: 'rev7', den: 'ae', l: L('อุบัติการณ์ได้รับการทบทวนภายใน 7 วัน', 'Incidents reviewed within 7 days'), how: L('อุบัติการณ์ที่ทบทวนภายใน 7 วัน ÷ อุบัติการณ์ทั้งหมด', 'incidents reviewed within 7 days ÷ all incidents') }
];
const QI_MONTH_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'], QI_MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const qiMonL = ym => { const [y, m] = ym.split('-').map(Number); return T(`${QI_MONTH_TH[m - 1]} ${String(y + 543).slice(2)}`, `${QI_MONTH_EN[m - 1]} ${String(y).slice(2)}`); };
/* twelve months of fictitious monthly counts; the last one is the month in progress */
function qiSeed(db) {
  const r = rng(20261), out = [], frac = Math.max(0.2, NOW.getDate() / 30), bin = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (r() < p) k++; return k; };
  for (let i = 11; i >= 0; i--) {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() - i, 1), ym = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, part = i === 0 ? frac : 1, t = (11 - i) / 11;   /* t: slow improvement over the year */
    const cases = Math.round((1080 + r() * 160) * part), ga = Math.round(cases * (0.62 + r() * 0.04)), pacu = Math.round(cases * 0.9), elective = Math.round(cases * 0.72), sched = Math.round(elective * 1.04), first = Math.round(196 * part);
    const ae = bin(cases, 0.019 - 0.004 * t), sae = Math.min(ae, bin(cases, 0.0085 - 0.002 * t)), visited = Math.round(cases * (0.78 + 0.1 * t + r() * 0.03));
    out.push({ ym, n: { cases, ga, pacu, elective, sched, first, ae, sae, icu: bin(cases, 0.0042), reint: bin(ga, 0.0021), ponv: bin(ga, 0.115 - 0.03 * t), pain: bin(pacu, 0.082 - 0.02 * t), hypo: bin(pacu, 0.14 - 0.05 * t),
      visited, sat: Math.round(visited * (0.9 + r() * 0.05)), preop: Math.round(elective * (0.74 + 0.12 * t + r() * 0.03)), ontime: Math.round(first * (0.6 + 0.12 * t + r() * 0.05)), cancel: bin(sched, 0.038 - 0.008 * t), rev7: Math.round(ae * (0.55 + 0.3 * t)) } });
  }
  db.qi = out;
}
/* this month = the mock counts so far + what the app itself holds (cases with an anesthetic this month, incidents not from the sample history) */
function qiMonths() {
  const ym = TODAY.slice(0, 7), live = S.db.cases.filter(c => c.date.slice(0, 7) === ym && ['intraop', 'pacu', 'ward', 'done'].includes(c.status)), inc = S.db.inc.filter(x => x.src !== 'mock' && x.date.slice(0, 7) === ym);
  return S.db.qi.map(m => m.ym !== ym ? m : { ym, live: { cases: live.length, inc: inc.length }, n: { ...m.n, cases: m.n.cases + live.length, ga: m.n.ga + live.filter(c => /GA/.test(c.intra.mainTech || '')).length, ae: m.n.ae + inc.length, sae: m.n.sae + inc.filter(x => sevRank(x.sev) >= 4).length,
    rev7: m.n.rev7 + inc.filter(x => x.review).length } });
}
const qiVal = (def, m) => m.n[def.den] ? m.n[def.num] / m.n[def.den] * def.per : null;
const qiFmt = (def, v) => v == null ? '—' : def.per === 1000 ? v.toFixed(1) : v.toFixed(1) + ' %';
const qiUnit = def => def.per === 1000 ? T('ต่อ 1,000 ราย', 'per 1,000') : '';
function qiTile(def, months, on) {
  const vals = months.map(m => qiVal(def, m)), cur = vals[vals.length - 1], prev = vals.slice(0, -1).filter(v => v != null), mean = prev.reduce((a, b) => a + b, 0) / (prev.length || 1), diff = cur - mean;
  const same = Math.abs(diff) < (def.per === 1000 ? 0.5 : 1), better = !same && (def.dir === 'low' ? diff < 0 : diff > 0), last = months[months.length - 1];
  return `<button class="ql-tile${on ? ' on' : ''}" data-go="indicators" data-k="${def.k}" aria-pressed="${on}"><span class="ql-tl">${esc(tx(def.l))}</span><span class="ql-tv"><b>${qiFmt(def, cur)}</b> <small>${esc(qiUnit(def))}</small></span>${ch6Spark(vals, 150, 34)}
    <span class="ql-td ${same ? '' : better ? 'ok' : 'warn'}">${ico(same ? 'dot' : diff > 0 ? 'up' : 'down')}${same ? T('ใกล้เคียงค่าเฉลี่ย 11 เดือนก่อน', 'About the same as the 11 months before') : T(`${better ? 'ดีกว่า' : 'แย่กว่า'}ค่าเฉลี่ย 11 เดือนก่อน (${qiFmt(def, mean)})`, `${better ? 'Better' : 'Worse'} than the 11 months before (${qiFmt(def, mean)})`)}</span>
    <span class="muted small">${last.n[def.num]} / ${last.n[def.den]} ${T('เดือนนี้', 'this month')}</span></button>`;
}
V.indicators = q => {
  incSync(S.db);
  const months = qiMonths(), sel = QI_DEFS.find(d => d.k === q.k) || QI_DEFS[0], vals = months.map(m => qiVal(sel, m)), prev = vals.slice(0, -1).filter(v => v != null), mean = prev.reduce((a, b) => a + b, 0) / (prev.length || 1), cur = months[months.length - 1];
  const since = ymd(addDay(NOW, -90)), recent = S.db.inc.filter(x => x.date >= since), tally = (keyOf) => { const m = new Map(); recent.forEach(x => [].concat(keyOf(x)).forEach(k => m.set(k, (m.get(k) || 0) + 1))); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const byGroup = tally(x => tx(incGroupOf(x.ev))).map(([l, v]) => ({ l, v })), byContrib = tally(x => x.review ? x.review.contrib.map(k => incLabel(INC_CONTRIB, k)) : []).slice(0, 7).map(([l, v]) => ({ l, v }));
  const bySev = 'ABCDEFGHI'.split('').map(s => ({ l: sevText(s).split(' — ')[0] + ' — ' + (sevText(s).split(' — ')[1] || ''), v: recent.filter(x => x.sev === s).length })).filter(x => x.v);
  return `${pageHead(T('ตัวชี้วัดคุณภาพงานวิสัญญี', 'Anesthesia quality indicators'), T('ย้อนหลัง 12 เดือน — เลือกตัวชี้วัดเพื่อดูกราฟ ตัวเลข และวิธีคิด', 'The last 12 months — choose an indicator to see its chart, its numbers and how it is worked out'), `<button class="btn" data-go="incidents">${ico('alert')}${T('ทะเบียนอุบัติการณ์', 'Incident registry')}</button>`)}
    <p class="ql-note">${ico('info')}<span>${T('ตัวเลขย้อนหลังเป็นข้อมูลสมมติของระบบต้นแบบ เดือนนี้รวมรายการที่บันทึกในระบบด้วย', 'Past numbers are fictitious. This month also counts what is recorded in the app')} (${cur.live ? `${cur.live.cases} ${T('ราย', cur.live.cases === 1 ? 'case' : 'cases')}, ${cur.live.inc} ${T('อุบัติการณ์', cur.live.inc === 1 ? 'incident' : 'incidents')}` : '—'}). ${T('ไม่แสดงค่าเป้าหมายหรือค่าเทียบระดับประเทศ เพราะยังไม่ได้ตรวจสอบตัวเลขจากแหล่งต้นทาง', 'No target or national benchmark is shown, because none could be checked against its source.')}</span></p>
    ${Object.entries(QI_FAM).map(([f, l]) => `<h2 class="ql-fam">${esc(tx(l))}</h2><div class="ql-tiles">${QI_DEFS.filter(d => d.fam === f).map(d => qiTile(d, months, d.k === sel.k)).join('')}</div>`).join('')}
    <section class="card ql-detail" id="ql-detail"><h2>${ico('chartl')}${esc(tx(sel.l))}</h2><p class="muted">${T('วิธีคิด', 'How it is worked out')}: ${esc(tx(sel.how))}${sel.per === 1000 ? ` × 1,000` : ' × 100'} <span class="sep"></span> ${sel.dir === 'low' ? T('ยิ่งต่ำยิ่งดี', 'lower is better') : T('ยิ่งสูงยิ่งดี', 'higher is better')}</p>
      ${ch6Line({ xs: months.map(m => qiMonL(m.ym)), series: [{ name: tx(sel.l), vals: vals.map(v => v == null ? null : +v.toFixed(2)) }], unit: sel.per === 1000 ? T('ต่อ 1,000', 'per 1,000') : '%', dp: 1, zero: true, refs: [{ v: +mean.toFixed(2), l: T('เฉลี่ย 11 เดือนก่อน', 'mean, 11 months before') }], h: 250, label: tx(sel.l) })}
      <details class="ch6-tbl"><summary>${T('ตัวตั้งและตัวหารรายเดือน', 'Numerator and denominator by month')}</summary><div class="tblwrap"><table class="tbl compact"><thead><tr><th>${T('เดือน', 'Month')}</th><th>${T('ตัวตั้ง', 'Numerator')}</th><th>${T('ตัวหาร', 'Denominator')}</th><th>${T('ค่า', 'Value')}</th></tr></thead><tbody>${months.map((m, i) => `<tr><td>${qiMonL(m.ym)}</td><td>${m.n[sel.num]}</td><td>${m.n[sel.den]}</td><td>${qiFmt(sel, vals[i])}</td></tr>`).join('')}</tbody></table></div></details></section>
    <h2 class="ql-fam">${T('อุบัติการณ์ในทะเบียน 90 วันล่าสุด', 'Incidents in the registry, last 90 days')} <span class="muted small">(${recent.length})</span></h2>
    <div class="ql-cols"><section class="card"><h3>${T('ตามกลุ่มเหตุการณ์', 'By kind of event')}</h3>${ch6Bars(byGroup, { label: T('อุบัติการณ์ตามกลุ่มเหตุการณ์', 'Incidents by kind of event') })}</section>
      <section class="card"><h3>${T('ตามระดับความรุนแรง', 'By severity')}</h3>${ch6Bars(bySev, { label: T('อุบัติการณ์ตามระดับความรุนแรง', 'Incidents by severity') })}</section>
      <section class="card"><h3>${T('ปัจจัยส่งเสริมที่พบบ่อย (จากการทบทวน)', 'Most frequent contributing factors (from reviews)')}</h3>${byContrib.length ? ch6Bars(byContrib, { label: T('ปัจจัยส่งเสริม', 'Contributing factors') }) : `<p class="muted small">${T('ยังไม่มีการทบทวน', 'No reviews yet')}</p>`}</section></div>
    <p class="muted small">${T('กลุ่มตัวชี้วัดตาม Noitasaeng P, Vorasanon K, Vichitvejpaisal P. วิสัญญีสาร 2567;50(6):436–444 (ความปลอดภัย คุณภาพการดูแล ผลลัพธ์และความพึงพอใจ ประสิทธิภาพ การบันทึก) — รายการตัวชี้วัดและวิธีคิดเป็นการเลือกของระบบนี้จากข้อมูลที่ระบบบันทึกอยู่แล้ว',
      'Indicator families after Noitasaeng P, Vorasanon K, Vichitvejpaisal P. Thai J Anesthesiol 2024;50(6):436–444 (safety, quality of care, outcomes and satisfaction, efficiency, documentation) — the list and the formulas are this app\'s own selection from data it already records.')}</p>`;
};
