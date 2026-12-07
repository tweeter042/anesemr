/* ===== v6 — Trainee logbook (residents and student nurse anesthetists) =====
   Experience is counted from the anesthetic records in which the trainee is named as a provider, added to a starting
   number (mock history). The ten EPAs and the five entrustment levels are those of the Ramathibodi anesthesiology
   residency curriculum B.E. 2566, which follows the criteria of the Royal College of Anesthesiologists of Thailand (2565).
   The minimum numbers are EXAMPLES for the demonstration: the College's table of minimum experience could not be opened,
   and no table for the nurse anesthetist course was found. An administrator can change them. */
const LB_GROUPS = { vol: L('ปริมาณงาน', 'Volume'), tech: L('เทคนิคการระงับความรู้สึก', 'Anesthetic technique'), proc: L('หัตถการ', 'Procedures'), pt: L('กลุ่มผู้ป่วย', 'Patient groups'), svc: L('สาขาการผ่าตัด', 'Surgical specialty') };
const LB_ITEMS = [
  { k: 'total', g: 'vol', l: L('ผู้ป่วยที่ให้การระงับความรู้สึกทั้งหมด', 'All anesthetics') },
  { k: 'ga', g: 'tech', l: L('General anesthesia', 'General anesthesia') }, { k: 'spinal', g: 'tech', l: L('Spinal anesthesia', 'Spinal anesthesia') },
  { k: 'epi', g: 'tech', l: L('Epidural / combined spinal–epidural', 'Epidural / combined spinal–epidural') }, { k: 'pnb', g: 'tech', l: L('Peripheral nerve block', 'Peripheral nerve block') },
  { k: 'ett', g: 'proc', l: L('ใส่ท่อช่วยหายใจ', 'Tracheal intubation') }, { k: 'sga', g: 'proc', l: L('ใส่ supraglottic airway', 'Supraglottic airway') }, { k: 'dlt', g: 'proc', l: L('Double-lumen tube / แยกปอด', 'Double-lumen tube / lung isolation') },
  { k: 'fob', g: 'proc', l: L('ใส่ท่อด้วยกล้องส่องหลอดลมชนิดอ่อน', 'Flexible bronchoscopic intubation') }, { k: 'art', g: 'proc', l: L('Arterial line', 'Arterial line') }, { k: 'cvc', g: 'proc', l: L('Central venous catheter', 'Central venous catheter') },
  { k: 'ped', g: 'pt', l: L('เด็กอายุต่ำกว่า 12 ปี', 'Children under 12 years') }, { k: 'ob', g: 'pt', l: L('สูติกรรม', 'Obstetric') }, { k: 'ger', g: 'pt', l: L('ผู้สูงอายุ 65 ปีขึ้นไป', 'Aged 65 years or more') },
  { k: 'asa3', g: 'pt', l: L('ASA physical status 3 ขึ้นไป', 'ASA physical status 3 or above') }, { k: 'emer', g: 'pt', l: L('ผ่าตัดฉุกเฉิน', 'Emergency surgery') },
  { k: 'cardiac', g: 'svc', l: L('ศัลยกรรมหัวใจ', 'Cardiac surgery') }, { k: 'thoracic', g: 'svc', l: L('ศัลยกรรมทรวงอก', 'Thoracic surgery') }, { k: 'neuro', g: 'svc', l: L('ประสาทศัลยกรรม', 'Neurosurgery') }
];
/* EXAMPLE minimums (see the note at the top) — residents: whole programme; students: whole course. 0 = no minimum */
const LB_MIN_EX = { resident: { total: 900, ga: 600, spinal: 120, epi: 50, pnb: 60, ett: 400, sga: 80, dlt: 20, fob: 10, art: 60, cvc: 30, ped: 100, ob: 80, ger: 0, asa3: 150, emer: 100, cardiac: 20, thoracic: 30, neuro: 40 },
  student: { total: 200, ga: 150, spinal: 30, epi: 0, pnb: 0, ett: 100, sga: 20, dlt: 0, fob: 0, art: 0, cvc: 0, ped: 15, ob: 20, ger: 0, asa3: 20, emer: 20, cardiac: 0, thoracic: 0, neuro: 0 } };
const LB_EPA = [
  L('ประเมินและเตรียมผู้ป่วยก่อนการระงับความรู้สึก', 'Provide preanesthetic evaluation and preparation'), L('วางแผนและดำเนินการดูแลผู้ป่วยระหว่างการระงับความรู้สึก', 'Provide plan and conduct of anesthesia'),
  L('ใช้และแปลผลอุปกรณ์ติดตามเฝ้าระวังผู้ป่วย', 'Use and interpret anesthetic monitoring and equipment'), L('ดูแลผู้ป่วยระหว่างและหลังการระงับความรู้สึก', 'Provide intra and post anesthetic care'),
  L('ดูแลทางเดินหายใจ', 'Manage airway'), L('มีทักษะทางเทคนิคทางวิสัญญีวิทยา', 'Demonstrate anesthetic technical skills'), L('จัดการภาวะวิกฤต', 'Manage crisis situation'),
  L('จัดการภาวะแทรกซ้อนระหว่างการระงับความรู้สึกหรือระหว่างการผ่าตัด', 'Manage peri-anesthetic / peri-procedural complications'), L('มีทักษะที่ไม่ใช่ทางเทคนิค รวมถึงทักษะระหว่างบุคคลและการสื่อสาร', 'Demonstrate non-technical skills including interpersonal and communication skills'),
  L('แสดงออกถึงความเป็นวิชาชีพนิยม', 'Demonstrate professionalism')];
const LB_LEVEL = [null, L('ให้เป็นผู้สังเกตการณ์เท่านั้น', 'Observes only'), L('ปฏิบัติงานได้ภายใต้การควบคุมของอาจารย์อย่างใกล้ชิด', 'Acts under close, direct supervision'), L('ปฏิบัติงานได้เอง ภายใต้การชี้แนะของอาจารย์', 'Acts alone with guidance from the supervisor'),
  L('ปฏิบัติงานได้เอง โดยมีอาจารย์ให้ความช่วยเหลือเมื่อต้องการ', 'Acts alone, with help from the supervisor when asked for'), L('ปฏิบัติงานได้เอง และควบคุมผู้ที่มีประสบการณ์น้อยกว่า', 'Acts alone and supervises those with less experience')];
const lbTrainees = () => S.db.users.filter(u => u.active && ['resident', 'student'].includes(u.level));
const lbUser = u => S.db.users.find(x => x.u === u);
/* what one anesthetic record counts towards */
function lbCount(c) {
  const i = c.intra || {}, p = S.db.P[c.pid], pre = c.preop || {}, all = [i.mainTech, i.awDevice, ...(i.tech || []), ...(i.monitors || [])].filter(Boolean).join(' | '), op = `${pre.op || ''} ${c.surgeonOp || ''}`, svc = (pre.services || []).join(' ');
  const age = p ? ageYMD(p.dob, new Date(c.date + 'T12:00:00')).y : null, k = ['total'];
  if (/\bGA\b|general/i.test(i.mainTech || '')) k.push('ga');
  if (/spinal/i.test(all)) k.push('spinal');
  if (/epidural|CSE\b/i.test(all)) k.push('epi');
  if (/block|plexus/i.test(all.replace(/spinal block/gi, ''))) k.push('pnb');
  if (/tube/i.test(all)) k.push('ett');
  if (/laryngeal mask|LMA|supraglottic/i.test(all)) k.push('sga');
  if (/double-lumen|bronchial blocker/i.test(all)) k.push('dlt');
  if (/fib(er|re)optic|bronchoscop/i.test(all)) k.push('fob');
  if (/arterial line/i.test(all)) k.push('art');
  if (/central line|CVP|central venous/i.test(all)) k.push('cvc');
  if (age != null && age < 12) k.push('ped');
  if (age != null && age >= 65) k.push('ger');
  if (/obstetric/i.test(svc) || /cesarean|caesarean/i.test(op)) k.push('ob');
  if (+pre.asa >= 3) k.push('asa3');
  if ((pre.asaE || []).includes('E') || /^em/.test(pre.serviceTime || '')) k.push('emer');
  if (/CABG|valve replacement|cardiopulmonary bypass/i.test(op)) k.push('cardiac');
  if (/VATS|lobectomy|thoracotomy|pneumonectomy/i.test(op) || /thoracic/i.test(svc) && !/CABG|valve/i.test(op)) k.push('thoracic');
  if (/neurosurg/i.test(svc) || /craniotomy/i.test(op)) k.push('neuro');
  return k;
}
/* anesthetic records in which this user is named as a provider */
function lbCases(u) {
  const usr = lbUser(u); if (!usr) return [];
  return S.db.cases.filter(c => c.intra && (c.intra.providers || []).some(p => p.name === usr.name.th || p.name === usr.name.en)).map(c => ({ c, role: (c.intra.providers.find(p => p.name === usr.name.th || p.name === usr.name.en) || {}), keys: lbCount(c), ok: (S.db.lb[u].ok || {})[c.id] })).sort((a, b) => (b.c.date + b.c.start).localeCompare(a.c.date + a.c.start));
}
function lbTotals(u) {
  const base = S.db.lb[u].base, live = {}, cases = lbCases(u);
  cases.forEach(x => x.keys.forEach(k => { live[k] = (live[k] || 0) + 1; }));
  return { cases, rows: LB_ITEMS.map(it => ({ it, base: base[it.k] || 0, live: live[it.k] || 0, n: (base[it.k] || 0) + (live[it.k] || 0), min: (S.db.lbMin[lbUser(u).level] || {})[it.k] || 0 })) };
}
function lbSeed(db) {
  db.lbMin = JSON.parse(JSON.stringify(LB_MIN_EX)); db.lb = {};
  const nm = u => db.users.find(x => x.u === u).name.th, day = n => ymd(addDay(NOW, n));
  /* share of the programme completed (fictitious): R1 early, R2 half-way, R3 near the end; students half-way through the course */
  const prog = { res02: [0.13, 2, 5], res01: [0.5, 3, 17], res03: [0.9, 4, 29], sna01: [0.52, 0, 6], sna02: [0.44, 0, 6] };
  db.users.filter(u => ['resident', 'student'].includes(u.level)).forEach((usr, ui) => {
    const [f, lv, months] = prog[usr.u] || [0.3, 2, 6], r = rng(900 + ui * 37), min = LB_MIN_EX[usr.level], base = {};
    LB_ITEMS.forEach(it => { const m = min[it.k] || (it.k === 'ger' ? min.total * 0.22 : 0); base[it.k] = Math.round(m * f * (0.8 + r() * 0.45)); });
    if (usr.level === 'resident' && f < 0.3) { base.cardiac = 0; base.thoracic = Math.min(base.thoracic, 2); base.fob = Math.min(base.fob, 1); base.dlt = Math.min(base.dlt, 1); }   /* first-year residents have not rotated yet */
    base.ga = Math.min(base.ga, Math.round(base.total * 0.72)); base.ett = Math.min(base.ett, Math.round(base.ga * 0.75)); base.sga = Math.min(base.sga, base.ga - base.ett);
    const start = new Date(NOW.getFullYear(), NOW.getMonth() - months, 1), epa = {};
    if (usr.level === 'resident') LB_EPA.forEach((_, i) => { const l = Math.max(1, Math.min(5, lv + (r() < 0.3 ? 1 : 0) - (r() < 0.2 ? 1 : 0))); epa[i + 1] = [{ lv: l, by: nm(i % 2 ? 'anes01' : 'anes02'), at: day(-20 - Math.floor(r() * 60)), note: '' }]; });
    db.lb[usr.u] = { base, epa, ok: {}, start: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-01` };
  });
  /* cases finished before today are already signed off by the supervising anesthesiologist */
  db.cases.forEach(c => { if (c.date >= TODAY || !c.intra || !c.sign || !c.sign.intra) return; (c.intra.providers || []).forEach(p => { const usr = db.users.find(x => x.name.th === p.name && db.lb[x.u]); if (usr) db.lb[usr.u].ok[c.id] = { by: c.sign.intra.by, at: `${c.date} 16:00` }; }); });
}
const canSignLB = lv => S.role === 'staff' || (S.role === 'cnra' && lv === 'student');
const canEPA = () => S.role === 'staff';
const lbEpaNow = (u, i) => ((S.db.lb[u].epa || {})[i] || [])[0];
const lbPips = lv => `<span class="lb-pips" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</span>`;
V.logbook = q => {
  const own = ['resident', 'student'].includes(S.role), list = lbTrainees(), u = own ? S.user.u : (list.find(x => x.u === q.u) || list[0] || {}).u;
  if (!u || !S.db.lb[u]) return `${pageHead(T('สมุดประสบการณ์ผู้ฝึกอบรม', 'Trainee logbook'))}<p class="empty-msg">${T('ยังไม่มีผู้ฝึกอบรมในระบบ', 'No trainees in the system')}</p>`;
  const usr = lbUser(u), lb = S.db.lb[u], t = lbTotals(u), pend = t.cases.filter(x => !x.ok && x.c.sign && x.c.sign.intra), res = usr.level === 'resident', total = t.rows[0];
  const withMin = t.rows.filter(r => r.min), met = withMin.filter(r => r.n >= r.min).length, epaHi = res ? LB_EPA.filter((_, i) => (lbEpaNow(u, i + 1) || {}).lv >= 4).length : 0;
  const row = r => `<tr><td>${esc(tx(r.it.l))}</td><td class="lb-n"><b>${r.n}</b>${r.live ? ` <span class="muted small" title="${T('จากบันทึกในระบบนี้', 'from records in this app')}">(+${r.live})</span>` : ''}</td><td class="lb-n">${r.min || '—'}</td>
      <td>${r.min ? `${ch6Meter(r.n, r.min, tx(r.it.l))}<span class="lb-st ${r.n >= r.min ? 'ok' : ''}">${r.n >= r.min ? `${ico('check')}${T('ครบแล้ว', 'Reached')}` : T(`ขาดอีก ${r.min - r.n}`, `${r.min - r.n} to go`)}</span>` : `<span class="muted small">${T('ไม่มีจำนวนขั้นต่ำ', 'No minimum')}</span>`}</td></tr>`;
  const epaRow = (l, i) => { const e = lbEpaNow(u, i + 1), n = i + 1; return `<tr><td class="lb-n">${n}</td><td>${esc(tx(l))}</td><td>${e ? `${lbPips(e.lv)}<b>${T('ระดับ', 'Level')} ${e.lv}</b> <span class="small">— ${esc(tx(LB_LEVEL[e.lv]))}</span><br><span class="muted small">${esc(e.by)} ${fmtDate(e.at)}${e.note ? ' — ' + esc(e.note) : ''}</span>` : `<span class="muted">${T('ยังไม่ได้ประเมิน', 'Not assessed yet')}</span>`}</td>
      <td>${canEPA() ? `<button class="btn sm" data-act="lbEpa" data-u="${u}" data-i="${n}">${ico('edit')}${T('ประเมิน', 'Assess')}</button>` : ''}</td></tr>`; };
  const caseRow = x => { const p = pt(x.c.pid), done = x.c.sign && x.c.sign.intra; return `<tr><td class="nowrap">${x.c.date === TODAY ? T('วันนี้', 'Today') : fmtDate(x.c.date)}<br><span class="muted small">${esc(x.c.or)} ${esc(x.role.start || x.c.start || '')}${x.role.end ? '–' + esc(x.role.end) : ''}</span></td>
      <td><a href="#" data-go="case" data-id="${x.c.id}">${esc(x.c.preop.op || x.c.surgeonOp || '')}</a><br><span class="muted small">HN ${p.hn} <span class="sep"></span> ${sexL(p.sex)} ${ageText(p.dob)} <span class="sep"></span> ASA ${esc(x.c.preop.asa || '—')}</span></td>
      <td>${x.keys.filter(k => k !== 'total').map(k => `<span class="pill">${esc(tx(LB_ITEMS.find(i => i.k === k).l))}</span>`).join(' ')}</td>
      <td>${x.ok ? `<span class="pill ok">${ico('check')}${T('รับรองแล้ว', 'Signed off')}</span><br><span class="muted small">${esc(x.ok.by)}</span>` : !done ? `<span class="pill">${ico('timer')}${T('ยังบันทึกไม่เสร็จ', 'Record not finished')}</span>` : canSignLB(usr.level) ? `<button class="btn sm pri" data-act="lbSign" data-u="${u}" data-cid="${x.c.id}">${ico('sign')}${T('รับรอง', 'Sign off')}</button>` : `<span class="pill warn">${ico('timer')}${T('รอรับรอง', 'Waiting for sign-off')}</span>`}</td></tr>`; };
  return `${pageHead(T('สมุดประสบการณ์ผู้ฝึกอบรม', 'Trainee logbook'), T('นับจากบันทึกการระงับความรู้สึกที่มีชื่อผู้ฝึกอบรมเป็นผู้ให้การระงับความรู้สึก รวมกับยอดยกมา', 'Counted from the anesthetic records that name the trainee as a provider, added to the number brought forward'), S.role === 'admin' ? `<button class="btn" data-act="lbMin">${ico('edit')}${T('แก้จำนวนขั้นต่ำ (ตัวอย่าง)', 'Edit the example minimums')}</button>` : '')}
    ${own ? '' : `<div class="chips lb-who" role="group" aria-label="${T('ผู้ฝึกอบรม', 'Trainee')}">${list.map(x => `<button class="seg-b ${x.u === u ? 'on' : ''}" data-go="logbook" data-u="${x.u}" aria-pressed="${x.u === u}">${ico(x.level === 'resident' ? 'steth' : 'cap')}${esc(tx(x.name))}</button>`).join('')}</div>`}
    <section class="card lb-head"><div><h2>${ico('cap')}${esc(tx(usr.name))}</h2><p class="muted">${esc(tx(usr.unit))} <span class="sep"></span> ${T('เริ่มฝึกอบรม', 'started')} ${fmtDate(lb.start)}</p></div>
      <div class="lb-tiles"><div><b>${total.n}</b><span>${T('ผู้ป่วยทั้งหมด', 'anesthetics in all')}</span></div><div><b>${met}/${withMin.length}</b><span>${T('หัวข้อที่ครบจำนวนขั้นต่ำ (ตัวอย่าง)', 'items at the example minimum')}</span></div>${res ? `<div><b>${epaHi}/10</b><span>${T('EPA ที่ได้ระดับ 4 ขึ้นไป', 'EPAs at level 4 or above')}</span></div>` : ''}<div class="${pend.length ? 'warn' : ''}"><b>${pend.length}</b><span>${T('ผู้ป่วยที่รอรับรอง', 'cases waiting for sign-off')}</span></div></div></section>
    <section class="card"><h2>${ico('list')}${T('ผู้ป่วยที่บันทึกในระบบนี้', 'Cases recorded in this app')} <span class="muted small">(${t.cases.length})</span></h2>${t.cases.length ? `<div class="tblwrap"><table class="tbl lb-cases"><thead><tr><th>${T('วันที่ / ห้อง', 'Date / OR')}</th><th>${T('การผ่าตัด', 'Operation')}</th><th>${T('นับเป็น', 'Counts as')}</th><th>${T('การรับรอง', 'Sign-off')}</th></tr></thead><tbody>${t.cases.map(caseRow).join('')}</tbody></table></div>${pend.length > 1 && canSignLB(usr.level) ? `<p class="btnrow"><button class="btn" data-act="lbSign" data-u="${u}" data-cid="*">${ico('sign')}${T(`รับรองทั้ง ${pend.length} ราย`, `Sign off all ${pend.length}`)}</button></p>` : ''}` : `<p class="muted">${T('ยังไม่มีบันทึกในระบบนี้ที่มีชื่อผู้ฝึกอบรมคนนี้', 'No record in this app names this trainee yet')}</p>`}</section>
    <section class="card"><h2>${ico('chartb')}${T('ประสบการณ์เทียบกับจำนวนขั้นต่ำ', 'Experience against the minimum numbers')} <span class="pill warn">${T('จำนวนขั้นต่ำเป็นตัวอย่าง', 'the minimums are examples')}</span></h2>
      <div class="tblwrap"><table class="tbl lb-tbl"><thead><tr><th>${T('หัวข้อ', 'Item')}</th><th>${T('ทำแล้ว', 'Done')}</th><th>${T('ขั้นต่ำ', 'Minimum')}</th><th>${T('ความก้าวหน้า', 'Progress')}</th></tr></thead>
      ${Object.entries(LB_GROUPS).map(([g, l]) => `<tbody><tr class="lb-g"><th colspan="4" scope="rowgroup">${esc(tx(l))}</th></tr>${t.rows.filter(r => r.it.g === g).map(row).join('')}</tbody>`).join('')}</table></div>
      <p class="muted small">${T('จำนวนขั้นต่ำในตารางนี้เป็นตัวเลขตัวอย่างเพื่อสาธิตระบบ ไม่ใช่เกณฑ์ของราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทยหรือของหลักสูตรใด — ผู้ดูแลระบบแก้ให้ตรงกับหลักสูตรของสถาบันได้', 'The minimums in this table are example numbers to demonstrate the system, not the criteria of the Royal College of Anesthesiologists of Thailand or of any course — an administrator can change them to match the institution\'s curriculum.')}</p></section>
    ${res ? `<section class="card"><h2>${ico('target')}EPA <span class="muted small">${T('ระดับความไว้วางใจ 1–5 ประเมินโดยอาจารย์', 'entrustment level 1–5, set by the supervisor')}</span></h2>${typeof qf7EpaHTML === 'function' ? qf7EpaHTML(u) : ''}<div class="tblwrap"><table class="tbl lb-epa"><thead><tr><th>EPA</th><th>${T('กิจกรรม', 'Activity')}</th><th>${T('ระดับล่าสุด', 'Latest level')}</th><th></th></tr></thead><tbody>${LB_EPA.map(epaRow).join('')}</tbody></table></div>
      <details class="lb-lv"><summary>${T('ความหมายของระดับ 1–5', 'What levels 1–5 mean')}</summary><ol>${LB_LEVEL.slice(1).map(l => `<li>${esc(tx(l))}</li>`).join('')}</ol></details></section>` : `<p class="muted small">${T('EPA ในระบบนี้เป็นของหลักสูตรแพทย์ประจำบ้าน จึงไม่แสดงสำหรับนักเรียนวิสัญญีพยาบาล', 'The EPAs in this app belong to the residency curriculum, so they are not shown for student nurse anesthetists.')}</p>`}
    <p class="muted small">${T('EPA 10 ข้อและระดับความไว้วางใจ 5 ระดับ: หลักสูตรแพทย์ประจำบ้านสาขาวิสัญญีวิทยา คณะแพทยศาสตร์โรงพยาบาลรามาธิบดี พ.ศ. 2566 ซึ่งจัดทำตามเกณฑ์ของราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย พ.ศ. 2565 · ตารางจำนวนประสบการณ์ขั้นต่ำของราชวิทยาลัยฯ และของหลักสูตรวิสัญญีพยาบาลยังเปิดอ่านไม่ได้ จึงใช้ตัวเลขตัวอย่าง',
      'The ten EPAs and five entrustment levels: Ramathibodi anesthesiology residency curriculum B.E. 2566, written to the criteria of the Royal College of Anesthesiologists of Thailand B.E. 2565 · the College\'s table of minimum experience and that of the nurse anesthetist course could not be opened, so example numbers are used')}</p>`;
};
Object.assign(ACTS, {
  lbSign: b => { const u = b.dataset.u, usr = lbUser(u), lb = S.db.lb[u]; if (!usr || !canSignLB(usr.level)) return;
    const ids = b.dataset.cid === '*' ? lbCases(u).filter(x => !x.ok && x.c.sign && x.c.sign.intra).map(x => x.c.id) : [b.dataset.cid];
    ids.forEach(id => { lb.ok[id] = { by: me(), at: `${TODAY} ${nowHM()}` }; });
    addLog('lb', L(`รับรองประสบการณ์ของ ${usr.name.th} ${ids.length} ราย`, `Signed off ${ids.length} case(s) for ${usr.name.en}`)); toast(T(`รับรองแล้ว ${ids.length} ราย`, `${ids.length} case(s) signed off`), 'ok'); S.keepScroll = true; render(); },
  lbEpa: b => { const u = b.dataset.u, i = +b.dataset.i, usr = lbUser(u), cur = lbEpaNow(u, i), hist = (S.db.lb[u].epa[i] || []);
    modal({ title: `EPA ${i} — ${esc(tx(usr.name))}`, body: `<p><b>${esc(tx(LB_EPA[i - 1]))}</b></p>
        <fieldset class="lb-lvs"><legend>${T('ระดับความไว้วางใจ', 'Entrustment level')}</legend>${LB_LEVEL.slice(1).map((l, k) => `<label class="al-ck"><input type="radio" name="lb-lv" value="${k + 1}"${cur && cur.lv === k + 1 ? ' checked' : ''}> <b>${k + 1}</b> — ${esc(tx(l))}</label>`).join('')}</fieldset>
        <label class="rs-in wide"><span>${T('ข้อสังเกต (ถ้ามี)', 'Note (optional)')}</span><input class="in" id="lb-note" autocomplete="off"></label>
        ${hist.length ? `<p class="small muted">${T('ประวัติ', 'History')}: ${hist.map(h => `${T('ระดับ', 'level')} ${h.lv} (${fmtDate(h.at)}, ${esc(h.by)})`).join(' · ')}</p>` : ''}<p class="bad-t small" id="lb-err" role="alert" hidden></p>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึกการประเมิน', 'Save the assessment'), kind: 'pri', fn: () => { const x = $('#modal input[name="lb-lv"]:checked'); if (!x) { const e = $('#lb-err'); e.hidden = false; e.textContent = T('เลือกระดับก่อน', 'Choose a level'); return false; }
        (S.db.lb[u].epa[i] = S.db.lb[u].epa[i] || []).unshift({ lv: +x.value, by: me(), at: TODAY, note: $('#lb-note').value.trim() });
        addLog('lb', L(`ประเมิน EPA ${i} ของ ${usr.name.th}: ระดับ ${x.value}`, `EPA ${i} of ${usr.name.en} assessed: level ${x.value}`)); toast(T('บันทึกการประเมินแล้ว', 'Assessment saved'), 'ok'); S.keepScroll = true; render(); } }] }); },
  lbMin: () => { if (S.role !== 'admin') return;
    modal({ tone: 'wide', title: T('จำนวนขั้นต่ำ (ตัวอย่าง)', 'Minimum numbers (examples)'), body: `<p class="small">${T('ใส่ 0 เมื่อไม่มีจำนวนขั้นต่ำสำหรับหัวข้อนั้น', 'Type 0 where an item has no minimum')}</p><div class="tblwrap"><table class="tbl compact"><thead><tr><th>${T('หัวข้อ', 'Item')}</th><th>${T('แพทย์ประจำบ้าน (ตลอดหลักสูตร)', 'Residents (whole programme)')}</th><th>${T('นักเรียนวิสัญญีพยาบาล (ตลอดหลักสูตร)', 'Student nurse anesthetists (whole course)')}</th></tr></thead><tbody>
        ${LB_ITEMS.map(it => `<tr><td>${esc(tx(it.l))}</td>${['resident', 'student'].map(lv => `<td><input class="in lb-min" type="number" min="0" step="1" data-lv="${lv}" data-k="${it.k}" value="${S.db.lbMin[lv][it.k] || 0}" aria-label="${esc(tx(it.l))}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึก', 'Save'), kind: 'pri', fn: () => { $$('#modal .lb-min').forEach(x => { S.db.lbMin[x.dataset.lv][x.dataset.k] = Math.max(0, parseInt(x.value, 10) || 0); }); addLog('lb', L('แก้จำนวนขั้นต่ำ (ตัวอย่าง) ของสมุดประสบการณ์', 'Logbook example minimums changed')); toast(T('บันทึกแล้ว', 'Saved'), 'ok'); render(); } }] }); }
});
