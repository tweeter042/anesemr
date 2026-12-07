/* ===== v6 — Daily readiness checks and the controlled-drug register =====
   Readiness: the anesthesia machine checkout follows the ASA 2008 Recommendations for Pre-Anesthesia Checkout Procedures as
   summarised by Feldman, Olympio, Martin and Striker (APSF Newsletter 2008): 15 items every day, 8 of them again before each
   patient (items 2, 4, 7, 11, 12, 13, 14, 15). The emergency cart, difficult-airway cart, malignant hyperthermia kit and
   LAST kit lists are examples for a unit to edit; the MH kit list follows the Siriraj practice guideline and the
   2026 review in the Thai Journal of Anesthesiology (at least 10 vials of dantrolene).
   Controlled drugs: issue → given (read from the anesthetic record) → wasted with a witness / returned → count at the change of
   shift. Thai law: Narcotics Code B.E. 2564; ministerial regulation B.E. 2567 (licensed hospitals report every month).
   No official form code is named — the source documents could not be opened. */
const RD_EACH = [2, 4, 7, 11, 12, 13, 14, 15];
const RD_LISTS = {
  machine: { ic: 'monitor', l: L('เครื่องดมยาสลบ', 'Anesthesia machine'), s: L('ASA 2008 — 15 ข้อ', 'ASA 2008 — 15 items'), items: [
    [1, L('มีถังออกซิเจนสำรองและ self-inflating bag ที่เครื่อง พร้อมใช้', 'Auxiliary oxygen cylinder and self-inflating bag are at the machine and working')],
    [2, L('เครื่องดูดเสมหะพร้อมใช้ แรงดูดเพียงพอ', 'Suction is ready and strong enough to clear the airway')],
    [3, L('เปิดเครื่องแล้ว มีไฟฟ้า AC', 'Machine is on, mains power is available')],
    [4, L('เครื่องเฝ้าระวังครบ และตรวจสัญญาณเตือนแล้ว', 'Required monitors are present and alarms are checked')],
    [5, L('แรงดันในถังออกซิเจนสำรองที่ติดเครื่องเพียงพอ', 'Pressure is adequate in the spare oxygen cylinder on the machine')],
    [6, L('แรงดันก๊าซจากท่อจ่ายกลาง ≥ 50 psig', 'Piped gas pressures are ≥ 50 psig')],
    [7, L('vaporizer มียาเพียงพอ ฝาช่องเติมปิดแน่น', 'Vaporizers are filled enough and filler ports are tightly closed')],
    [8, L('ไม่มีการรั่วของก๊าซระหว่าง flowmeter กับ common gas outlet', 'No leak in the gas lines between the flowmeters and the common gas outlet')],
    [9, L('ระบบกำจัดก๊าซส่วนเกิน (scavenging) ทำงาน', 'Scavenging system works')],
    [10, L('ปรับเทียบ oxygen monitor และทดสอบสัญญาณเตือนออกซิเจนต่ำ', 'Oxygen monitor is calibrated and the low-oxygen alarm is checked')],
    [11, L('สารดูดซับ CO₂ ยังไม่หมดสภาพ', 'Carbon dioxide absorbent is not exhausted')],
    [12, L('ทดสอบแรงดันและการรั่วของ breathing system', 'Breathing system pressure and leak test done')],
    [13, L('ก๊าซไหลผ่านวงจรถูกต้องทั้งช่วงหายใจเข้าและหายใจออก', 'Gas flows properly through the circuit in inspiration and expiration')],
    [14, L('บันทึกผลการตรวจ', 'The checkout is documented')],
    [15, L('ยืนยันค่าตั้งเครื่องช่วยหายใจ และทำ anesthesia time-out', 'Ventilator settings confirmed; anesthesia time-out done')]] },
  ecart: { ic: 'heart', l: L('รถฉุกเฉิน', 'Emergency cart'), s: L('รายการตัวอย่าง', 'Example list'), items: [
    [1, L('เครื่อง defibrillator ทดสอบผ่าน แบตเตอรี่เต็ม มีแผ่น pads ผู้ใหญ่และเด็ก', 'Defibrillator self-test passed, battery full, adult and child pads present')],
    [2, L('ยาช่วยชีวิตครบตามรายการของหน่วยงาน และยังไม่หมดอายุ', 'Resuscitation drugs complete as on the unit\'s list, none expired')],
    [3, L('อุปกรณ์ทางเดินหายใจ: laryngoscope ไฟสว่าง ท่อช่วยหายใจ self-inflating bag และหน้ากากครบขนาด', 'Airway equipment: laryngoscope light works; tubes, self-inflating bag and masks in all sizes')],
    [4, L('ถังออกซิเจนเคลื่อนที่มีก๊าซมากกว่าครึ่งถัง พร้อม regulator', 'Portable oxygen cylinder more than half full, with a regulator')],
    [5, L('เครื่องดูดเสมหะเคลื่อนที่พร้อมใช้', 'Portable suction works')],
    [6, L('แผ่นรองกดหน้าอกและอุปกรณ์เปิดเส้นครบ', 'Backboard and IV access equipment present')],
    [7, L('ซีลรถไม่ถูกเปิด เลขซีลตรงกับที่บันทึกไว้', 'Seal intact; seal number matches the record')]] },
  dacart: { ic: 'airway', l: L('รถอุปกรณ์ทางเดินหายใจยาก', 'Difficult-airway cart'), s: L('รายการตัวอย่าง', 'Example list'), items: [
    [1, L('videolaryngoscope พร้อม blade ครบขนาด แบตเตอรี่เต็ม', 'Videolaryngoscope with all blade sizes, battery charged')],
    [2, L('bougie และ stylet', 'Bougie and stylet')],
    [3, L('supraglottic airway รุ่นที่ 2 ครบขนาด', 'Second-generation supraglottic airways in all sizes')],
    [4, L('กล้องส่องหลอดลมชนิดอ่อน (flexible bronchoscope) พร้อมใช้', 'Flexible bronchoscope ready')],
    [5, L('ชุดเปิดทางเดินหายใจทางหน้าคอฉุกเฉิน: มีด scalpel เบอร์ 10, bougie, ท่อช่วยหายใจมี cuff เบอร์ 6.0', 'Emergency front-of-neck set: no. 10 scalpel, bougie, cuffed 6.0 tube')],
    [6, L('oropharyngeal และ nasopharyngeal airway ครบขนาด', 'Oropharyngeal and nasopharyngeal airways in all sizes')],
    [7, L('แผนภูมิขั้นตอนทางเดินหายใจยากติดที่รถ', 'Difficult-airway flow chart fixed to the cart')]] },
  mh: { ic: 'flame', l: L('ชุดยา malignant hyperthermia', 'Malignant hyperthermia kit'), s: L('ตามแนวปฏิบัติศิริราชและบททบทวนวิสัญญีสาร 2569', 'After the Siriraj guideline and the 2026 review'), items: [
    [1, L('dantrolene อย่างน้อย 10 ขวด (ขวดละ 20 mg) ยังไม่หมดอายุ', 'At least 10 vials of dantrolene (20 mg each), not expired')],
    [2, L('sterile water for injection สำหรับผสม (60 mL ต่อขวด) อย่างน้อย 600 mL', 'Sterile water for injection to dissolve it (60 mL per vial), at least 600 mL')],
    [3, L('sodium bicarbonate 7.5%', 'Sodium bicarbonate 7.5 %')],
    [4, L('glucose 50% และ regular insulin', 'Glucose 50 % and regular insulin')],
    [5, L('calcium (chloride หรือ gluconate) และ furosemide', 'Calcium (chloride or gluconate) and furosemide')],
    [6, L('น้ำเกลือเย็นในตู้เย็น', 'Cold saline in the refrigerator')],
    [7, L('บัตรขั้นตอนและเบอร์โทรขอความช่วยเหลืออยู่ในชุด', 'Action card and help numbers are in the kit')]] },
  last: { ic: 'drop', l: L('ชุดยา LAST (lipid emulsion)', 'LAST kit (lipid emulsion)'), s: L('รายการตัวอย่าง', 'Example list'), items: [
    [1, L('lipid emulsion 20% พร้อมใช้ ยังไม่หมดอายุ ปริมาณพอสำหรับขนาดสูงสุด 12 mL/kg', 'Lipid emulsion 20 % ready and in date, enough for the maximum dose of 12 mL/kg')],
    [2, L('syringe 50 mL และชุดให้สารน้ำ', '50 mL syringes and a giving set')],
    [3, L('บัตรขั้นตอน LAST อยู่ในชุด', 'LAST checklist card is in the kit')]] }
};
const RD_FIXED = [{ k: 'ORZ', l: L('โถงห้องผ่าตัด', 'Theatre corridor'), lists: ['ecart', 'dacart', 'mh', 'last'] }, { k: 'PACU', l: L('ห้องพักฟื้น (PACU)', 'Recovery room (PACU)'), lists: ['ecart'] }];
const rdRooms = db => [...new Set((db || S.db).cases.map(c => c.or))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const rdLocL = k => { const f = RD_FIXED.find(x => x.k === k); return f ? tx(f.l) : `${T('ห้อง', 'OR')} ${k}`; };
const rdKey = (date, loc, list) => `${date}|${loc}|${list}`;
const rdGet = (loc, list, date) => S.db.rd.checks[rdKey(date || TODAY, loc, list)];
const rdSlots = db => [...rdRooms(db).map(r => [r, 'machine']), ...RD_FIXED.flatMap(f => f.lists.map(l => [f.k, l]))];
const rdOpenFaults = () => S.db.rd.faults.filter(f => f.status === 'open');
const canCheck = () => isAnes();
function rdSeed(db) {
  const nm = u => { const x = db.users.find(y => y.u === u); return x ? x.name.th : u; }, day = n => ymd(addDay(NOW, n)), rooms = rdRooms(db), slots = rdSlots(db);
  const late = new Set(db.cases.filter(c => c.date === TODAY && c.status === 'booked' && c.start >= '13:30').map(c => c.or));   /* rooms whose first patient comes in the afternoon: not checked yet */
  const all = list => Object.fromEntries(RD_LISTS[list].items.map(i => [i[0], 'ok']));
  db.rd = { checks: {}, faults: [], seq: 0, hist: [] };
  const who = ['na02', 'na01', 'res02', 'na03', 'res01'];
  slots.forEach(([loc, list], i) => {
    if (list === 'machine' && late.has(loc)) return;
    const items = all(list), by = nm(who[i % who.length]), at = `0${6 + (i % 2)}:${pad(35 + (i * 7) % 24)}`;
    db.rd.checks[rdKey(TODAY, loc, list)] = { by, at, items, note: '', pre: [] };
  });
  /* an open fault (MH kit short of dantrolene), and one found and fixed this morning */
  const mh = db.rd.checks[rdKey(TODAY, 'ORZ', 'mh')]; if (mh) mh.items[1] = 'fault';
  db.rd.faults.push({ id: 'RF' + (++db.rd.seq), date: day(-2), loc: 'ORZ', list: 'mh', item: 1, note: L('dantrolene เหลือ 8 ขวด (ใช้ไป 2 ขวดในการซ้อม ยังไม่ได้เบิกคืน) — แจ้งห้องยาแล้ว', 'Only 8 vials of dantrolene left (2 used in a drill, not yet replaced) — pharmacy told'), by: nm('na02'), status: 'open' });
  const r2 = rooms.find(r => !late.has(r) && db.rd.checks[rdKey(TODAY, r, 'machine')]);
  if (r2) db.rd.faults.push({ id: 'RF' + (++db.rd.seq), date: TODAY, loc: r2, list: 'machine', item: 11, note: L('สารดูดซับ CO₂ เปลี่ยนสีเกินครึ่ง', 'More than half of the carbon dioxide absorbent has changed colour'), by: db.rd.checks[rdKey(TODAY, r2, 'machine')].by, status: 'fixed', fixedBy: nm('na02'), fixedAt: `${TODAY} 07:10`, action: L('เปลี่ยนสารดูดซับและทดสอบการรั่วซ้ำ ผ่าน', 'Absorbent changed and the leak test repeated: passed') });
  /* the six days before: how many of the day's checks were done */
  const r = rng(77);
  for (let i = 6; i >= 1; i--) { const total = slots.length, miss = r() < 0.35 ? 1 + Math.floor(r() * 2) : 0; db.rd.hist.push({ date: day(-i), total, done: total - miss, faults: r() < 0.3 ? 1 : 0 }); }
  cdSeed(db);
}
const rdToday = () => { const s = rdSlots(), done = s.filter(([loc, list]) => rdGet(loc, list)).length; return { total: s.length, done }; };
function rdCell(loc, list) {
  const c = rdGet(loc, list), fault = rdOpenFaults().some(f => f.loc === loc && f.list === list);
  const st = fault ? ['bad', 'alert', T('มีข้อบกพร่องค้าง', 'Fault open')] : c ? ['ok', 'check', `${T('ตรวจแล้ว', 'Checked')} ${c.at}`] : ['', 'timer', T('ยังไม่ตรวจ', 'Not checked')];
  return `<button class="rd-cell ${st[0]}" data-act="rdOpen" data-loc="${esc(loc)}" data-list="${list}"><b>${esc(list === 'machine' ? loc : tx(RD_LISTS[list].l))}</b><span>${ico(st[1])}${esc(st[2])}</span>${c ? `<small>${esc(c.by)}${c.pre && c.pre.length ? ` <span class="sep"></span> ${T('ก่อนผู้ป่วย', 'pre-case')} ×${c.pre.length}` : ''}</small>` : `<small>${list === 'machine' ? esc(rdFirstCase(loc)) : '&nbsp;'}</small>`}</button>`;
}
const rdFirstCase = room => { const c = S.db.cases.filter(x => x.or === room && x.date === TODAY).sort((a, b) => a.start.localeCompare(b.start))[0]; return c ? T(`ผู้ป่วยรายแรก ${c.start}`, `first patient ${c.start}`) : ''; };
V.readiness = q => {
  const t = rdToday(), open = rdOpenFaults(), fixed = S.db.rd.faults.filter(f => f.status === 'fixed').slice(0, 5), rooms = rdRooms();
  const hist = [...S.db.rd.hist, { date: TODAY, total: t.total, done: t.done }];
  const frow = f => `<tr><td class="nowrap">${fmtDate(f.date)}</td><td><b>${esc(rdLocL(f.loc))}</b><br><span class="muted small">${esc(tx(RD_LISTS[f.list].l))}</span></td><td>${esc(tx(RD_LISTS[f.list].items.find(i => i[0] === f.item)[1]))}<br><span class="small">${esc(tx(f.note))}</span></td><td class="small">${esc(f.by)}</td>
    <td>${f.status === 'open' ? (canCheck() ? `<button class="btn sm" data-act="rdFix" data-id="${f.id}">${ico('wrench')}${T('บันทึกการแก้ไข', 'Record the fix')}</button>` : `<span class="pill bad">${T('ยังไม่แก้', 'Open')}</span>`) : `<span class="pill ok">${ico('check')}${T('แก้แล้ว', 'Fixed')}</span><br><span class="small">${esc(tx(f.action))}</span><br><span class="muted small">${esc(f.fixedBy)} ${fmtDT(f.fixedAt)}</span>`}</td></tr>`;
  return `${pageHead(T('ตรวจความพร้อมประจำวัน', 'Daily readiness checks'), T('เครื่องดมยาสลบทุกห้อง รถฉุกเฉิน รถอุปกรณ์ทางเดินหายใจยาก และชุดยาภาวะวิกฤต — ข้อที่ไม่ผ่านจะค้างอยู่จนกว่าจะบันทึกการแก้ไข', 'Every anesthesia machine, the emergency and difficult-airway carts and the crisis drug kits — a failed item stays open until its fix is recorded'), `<button class="btn" data-go="cdrugs">${ico('lock')}${T('บัญชียาเสพติด', 'Controlled-drug register')}</button>`)}
    <div class="rd-sum"><div><b>${t.done}/${t.total}</b><span>${T('ตรวจแล้ววันนี้', 'checked today')}</span>${ch6Meter(t.done, t.total, T('ตรวจแล้ววันนี้', 'Checked today'))}</div><div class="${open.length ? 'bad' : ''}"><b>${open.length}</b><span>${T('ข้อบกพร่องที่ยังไม่ได้แก้', 'faults still open')}</span></div><div><b>${t.total - t.done}</b><span>${T('ยังไม่ได้ตรวจ', 'not checked yet')}</span></div></div>
    <section class="card"><h2>${ico('monitor')}${T('เครื่องดมยาสลบ', 'Anesthesia machines')} <span class="muted small">${T('ตรวจประจำวัน 15 ข้อ และ 8 ข้อก่อนผู้ป่วยแต่ละราย', '15 items every day, 8 of them before each patient')}</span></h2><div class="rd-grid">${rooms.map(r => rdCell(r, 'machine')).join('')}</div></section>
    ${RD_FIXED.map(f => `<section class="card"><h2>${ico('box')}${esc(tx(f.l))}</h2><div class="rd-grid kit">${f.lists.map(l => rdCell(f.k, l)).join('')}</div></section>`).join('')}
    <section class="card"><h2>${ico('wrench')}${T('ข้อบกพร่อง', 'Faults')}</h2>${open.length || fixed.length ? `<div class="tblwrap"><table class="tbl rd-ftbl"><thead><tr><th>${T('วันที่', 'Date')}</th><th>${T('ที่ไหน', 'Where')}</th><th>${T('ข้อที่ไม่ผ่าน', 'Failed item')}</th><th>${T('ผู้ตรวจ', 'Found by')}</th><th>${T('การแก้ไข', 'Fix')}</th></tr></thead><tbody>${open.map(frow).join('')}${fixed.map(frow).join('')}</tbody></table></div>` : `<p class="muted">${T('ไม่มีข้อบกพร่อง', 'No faults')}</p>`}</section>
    <section class="card"><h2>${ico('history')}${T('7 วันล่าสุด', 'The last 7 days')}</h2>${ch6Bars(hist.map(h => ({ l: `${h.date === TODAY ? T('วันนี้', 'Today') : fmtDate(h.date)} (${h.done}/${h.total})`, v: Math.round(h.done / h.total * 100) })), { max: 100, unit: '%', label: T('ร้อยละของรายการที่ตรวจแล้วในแต่ละวัน', 'Share of the day\'s checks that were done') })}${typeof qf7RdHTML === 'function' ? qf7RdHTML([...(S.db.rd.hist7 || []), ...hist]) : ''}</section>
    <p class="muted small">${T('รายการตรวจเครื่องดมยาสลบ: ASA 2008 Recommendations for Pre-Anesthesia Checkout Procedures (สรุปใน APSF Newsletter 2008 โดย Feldman, Olympio, Martin, Striker) — ความรับผิดชอบในการตรวจอยู่ที่ผู้ให้การระงับความรู้สึก · ชุดยา MH: แนวปฏิบัติของศิริราชและบททบทวนในวิสัญญีสาร 2569;52(5):357–363 (dantrolene อย่างน้อย 10 ขวด) · รายการรถฉุกเฉิน รถทางเดินหายใจยาก และชุด LAST เป็นตัวอย่าง แต่ละหน่วยงานต้องกำหนดเอง',
      'Machine checkout: ASA 2008 Recommendations for Pre-Anesthesia Checkout Procedures (summarised in the APSF Newsletter 2008 by Feldman, Olympio, Martin and Striker) — the anesthesia provider remains responsible for the check · MH kit: Siriraj practice guideline and the review in Thai J Anesthesiol 2026;52(5):357–363 (at least 10 vials of dantrolene) · the emergency cart, difficult-airway cart and LAST kit lists are examples; each unit sets its own')}</p>`;
};
/* the checklist: every item gets pass / fail / not applicable */
function rdOpen(loc, list, pre) {
  const L_ = RD_LISTS[list], cur = rdGet(loc, list), items = L_.items.filter(i => !pre || RD_EACH.includes(i[0])), ro = !canCheck() || (cur && !pre && !S.rdRedo);
  const opt = (id, v, label, on) => `<label class="rd-o ${v}${on ? ' on' : ''}"><input type="radio" name="rd-${id}" value="${v}"${on ? ' checked' : ''}${ro ? ' disabled' : ''}> ${label}</label>`;
  const row = i => { const v = cur && !pre ? cur.items[i[0]] : ''; return `<li class="rd-item" data-item="${i[0]}"><span class="rd-n">${i[0]}</span><span class="rd-t">${esc(tx(i[1]))}${list === 'machine' && !pre && RD_EACH.includes(i[0]) ? ` <span class="pill">${T('ตรวจซ้ำก่อนผู้ป่วยทุกราย', 'again before each patient')}</span>` : ''}</span><span class="rd-os" role="radiogroup" aria-label="${esc(tx(i[1]))}">${opt(i[0], 'ok', T('ผ่าน', 'Pass'), v === 'ok')}${opt(i[0], 'fault', T('ไม่ผ่าน', 'Fail'), v === 'fault')}${opt(i[0], 'na', T('ไม่เกี่ยวข้อง', 'N/A'), v === 'na')}</span></li>`; };
  const title = `${esc(tx(L_.l))} — ${esc(rdLocL(loc))}${pre ? ` (${T('ก่อนผู้ป่วยรายถัดไป', 'before the next patient')})` : ''}`;
  const acts = ro ? [{ label: T('ปิด', 'Close'), kind: 'ghost' }] : [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึกการตรวจ', 'Save the check'), kind: 'pri', fn: () => rdSave(loc, list, pre) }];
  if (ro && cur && canCheck() && list === 'machine') acts.push({ label: T('ตรวจก่อนผู้ป่วยรายถัดไป (8 ข้อ)', 'Check before the next patient (8 items)'), kind: 'pri', fn: () => { setTimeout(() => rdOpen(loc, list, true), 20); } });
  if (ro && cur && canCheck()) acts.splice(1, 0, { label: T('ตรวจใหม่ทั้งรายการ', 'Repeat the whole check'), kind: '', fn: () => { S.rdRedo = true; setTimeout(() => { rdOpen(loc, list); S.rdRedo = false; }, 20); } });
  modal({ tone: 'wide', title, body: `${cur && !pre ? `<p class="rd-done">${ico('check')}${T('ตรวจวันนี้เมื่อ', 'Checked today at')} <b>${cur.at}</b> ${T('โดย', 'by')} ${esc(cur.by)}${cur.pre && cur.pre.length ? ` <span class="sep"></span> ${T('ตรวจก่อนผู้ป่วย', 'pre-case checks')}: ${cur.pre.map(p => `${p.at} ${esc(p.by)}`).join(', ')}` : ''}</p>` : ''}
      ${ro ? '' : `<p class="btnrow"><button class="btn sm" data-act="rdAllOk">${ico('check')}${T('ผ่านทุกข้อ', 'All pass')}</button><span class="muted small">${T('แล้วแก้เฉพาะข้อที่ไม่ผ่าน', 'then change only what failed')}</span></p>`}
      <ol class="rd-list" data-loc="${esc(loc)}" data-list="${list}">${items.map(row).join('')}</ol>
      ${ro ? (cur && cur.note ? `<p class="small">${esc(cur.note)}</p>` : '') : `<label class="rs-in wide"><span>${T('รายละเอียดของข้อที่ไม่ผ่าน / หมายเหตุ', 'What failed / note')}</span><textarea class="in" id="rd-note" rows="2"></textarea></label><p class="bad-t small" id="rd-err" role="alert" hidden></p>`}
      <p class="muted small">${esc(tx(L_.s))}</p>` , actions: acts });
  setTimeout(() => { const bx = $('#modal .m-box'); if (bx) bx.scrollTop = 0; }, 50);
}
function rdSave(loc, list, pre) {
  const rows = $$('#modal .rd-item'), items = {}, err = $('#rd-err'), note = $('#rd-note').value.trim();
  rows.forEach(r => { const x = r.querySelector('input:checked'); if (x) items[r.dataset.item] = x.value; });
  const missing = rows.length - Object.keys(items).length, fails = Object.keys(items).filter(k => items[k] === 'fault');
  if (missing) { err.hidden = false; err.textContent = T(`ยังไม่ได้ตอบ ${missing} ข้อ`, `${missing} item(s) not answered`); return false; }
  if (fails.length && !note) { err.hidden = false; err.textContent = T('มีข้อที่ไม่ผ่าน — เขียนรายละเอียดก่อนบันทึก', 'An item failed — describe it before saving'); return false; }
  const at = nowHM(), key = rdKey(TODAY, loc, list);
  if (pre) { const c = S.db.rd.checks[key]; c.pre = c.pre || []; c.pre.push({ at, by: me(), items }); }
  else S.db.rd.checks[key] = { by: me(), at, items, note, pre: (S.db.rd.checks[key] || {}).pre || [] };
  fails.forEach(k => { if (!rdOpenFaults().some(f => f.loc === loc && f.list === list && f.item === +k)) S.db.rd.faults.unshift({ id: 'RF' + (++S.db.rd.seq), date: TODAY, loc, list, item: +k, note: L(note, note), by: me(), status: 'open' }); });
  addLog('rd', L(`ตรวจความพร้อม ${tx(RD_LISTS[list].l)} ${rdLocL(loc)}${fails.length ? ` — ไม่ผ่าน ${fails.length} ข้อ` : ''}`, `Readiness check: ${RD_LISTS[list].l.en}, ${loc}${fails.length ? ` — ${fails.length} failed` : ''}`));
  toast(fails.length ? T(`บันทึกแล้ว — มีข้อบกพร่อง ${fails.length} ข้อ`, `Saved — ${fails.length} fault(s) opened`) : T('บันทึกการตรวจแล้ว', 'Check saved'), fails.length ? 'warn' : 'ok'); S.keepScroll = true; render();
}
Object.assign(ACTS, {
  rdOpen: b => rdOpen(b.dataset.loc, b.dataset.list),
  rdAllOk: () => $$('#modal .rd-item input[value="ok"]').forEach(x => { x.checked = true; x.dispatchEvent(new Event('change', { bubbles: true })); }),
  rdFix: b => { const f = S.db.rd.faults.find(x => x.id === b.dataset.id); if (!f) return;
    modal({ title: T('บันทึกการแก้ไขข้อบกพร่อง', 'Record the fix'), body: `<p><b>${esc(rdLocL(f.loc))}</b> — ${esc(tx(RD_LISTS[f.list].items.find(i => i[0] === f.item)[1]))}</p><p class="small">${esc(tx(f.note))}</p><label class="rs-in wide"><span>${T('แก้ไขอย่างไร', 'What was done')}</span><textarea class="in" id="rd-action" rows="2"></textarea></label><p class="bad-t small" id="rd-err" role="alert" hidden></p>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('แก้ไขแล้ว', 'Fixed'), kind: 'pri', fn: () => { const a = $('#rd-action').value.trim(); if (!a) { const e = $('#rd-err'); e.hidden = false; e.textContent = T('เขียนสิ่งที่ทำก่อนบันทึก', 'Say what was done'); return false; }
        Object.assign(f, { status: 'fixed', fixedBy: me(), fixedAt: `${TODAY} ${nowHM()}`, action: L(a, a) }); const c = rdGet(f.loc, f.list); if (c && c.items[f.item] === 'fault') c.items[f.item] = 'ok';
        addLog('rd', L(`แก้ไขข้อบกพร่อง ${f.id}`, `Fault ${f.id} fixed`)); toast(T('บันทึกการแก้ไขแล้ว', 'Fix recorded'), 'ok'); S.keepScroll = true; render(); } }] }); }
});
document.addEventListener('change', e => { const o = e.target.closest && e.target.closest('.rd-o'); if (!o) return; o.parentNode.querySelectorAll('.rd-o').forEach(x => x.classList.toggle('on', x.querySelector('input').checked)); });

/* ================= controlled drugs ================= */
const CD_CAT = { n2: L('ยาเสพติดให้โทษประเภท 2', 'Narcotic, category 2'), p2: L('วัตถุออกฤทธิ์ประเภท 2', 'Psychotropic substance, category 2') };
const CD_ITEMS = [
  { k: 'fentanyl', g: 'Fentanyl', form: L('100 mcg/2 mL แอมพูล', '100 mcg / 2 mL ampoule'), per: 100, unit: 'mcg', cat: 'n2' },
  { k: 'morphine', g: 'Morphine', form: L('10 mg/1 mL แอมพูล', '10 mg / 1 mL ampoule'), per: 10, unit: 'mg', cat: 'n2' },
  { k: 'pethidine', g: 'Pethidine', form: L('50 mg/1 mL แอมพูล', '50 mg / 1 mL ampoule'), per: 50, unit: 'mg', cat: 'n2' },
  { k: 'ketamine', g: 'Ketamine', form: L('500 mg/10 mL ขวด', '500 mg / 10 mL vial'), per: 500, unit: 'mg', cat: 'p2' },
  { k: 'midazolam', g: 'Midazolam', form: L('5 mg/1 mL แอมพูล', '5 mg / 1 mL ampoule'), per: 5, unit: 'mg', cat: 'p2' },
  { k: 'ephedrine', g: 'Ephedrine', form: L('30 mg/1 mL แอมพูล', '30 mg / 1 mL ampoule'), per: 30, unit: 'mg', cat: 'p2' }
];
const CD_ITEM = Object.fromEntries(CD_ITEMS.map(i => [i.k, i]));
const CD_TYPE = { open: L('ยอดยกมา', 'Opening balance'), receive: L('รับจากห้องยา', 'Received from pharmacy'), issue: L('เบิกให้ผู้ป่วย', 'Issued for a patient'), waste: L('ทิ้งยาที่เหลือ', 'Wasted'), ret: L('คืนยา', 'Returned'), count: L('นับยา', 'Count') };
const cdItemOf = name => CD_ITEMS.find(i => new RegExp('^' + i.g, 'i').test(String(name || '').trim()));
const cdNum = v => +(+v).toFixed(2);
const cdDose = (it, v) => `${cdNum(v)} ${it.unit}`;
const canCD = () => ['staff', 'resident', 'cnra'].includes(S.role);
/* dose given, read from the anesthetic record (intra-operative drug log + drugs given in recovery) */
const cdGiven = (c, it) => cdGivenRaw(c, it);
function cdGivenRaw(c, it) {
  const conv = (n, u) => { u = String(u || it.unit).toLowerCase(); return u === it.unit ? n : u === 'mg' && it.unit === 'mcg' ? n * 1000 : u === 'mcg' && it.unit === 'mg' ? n / 1000 : null; };
  let sum = 0;
  ((c.intra && c.intra.druglog) || []).forEach(d => { if (cdItemOf(d.drug) !== it) return; const n = parseFloat(d.dose), v = isNaN(n) ? null : conv(n, d.unit); if (v != null) sum += v; });
  ((c.pacu && c.pacu.meds) || []).forEach(d => { if (!d || cdItemOf(d.drug) !== it) return; const m = String(d.dose || '').match(/([\d.]+)\s*(mcg|µg|mg)?/i); if (!m) return; const v = conv(parseFloat(m[1]), (m[2] || it.unit).replace('µg', 'mcg')); if (v != null) sum += v; });
  return cdNum(sum);
}
const cdTx = (k, type) => S.db.cd.tx.filter(t => t.item === k && (!type || t.type === type));
const cdBook = k => cdTx(k).reduce((n, t) => t.type === 'open' || t.type === 'receive' || t.type === 'ret' ? n + t.qty : t.type === 'issue' ? n - t.qty : n, 0);
const cdLastCount = k => cdTx(k, 'count')[0];
/* one line per patient and drug: issued = given + wasted + returned ? */
function cdRecon() {
  const out = [];
  S.db.cases.filter(c => c.date >= ymd(addDay(NOW, -1))).forEach(c => CD_ITEMS.forEach(it => {
    const tx_ = S.db.cd.tx.filter(t => t.cid === c.id && t.item === it.k), issued = tx_.filter(t => t.type === 'issue').reduce((n, t) => n + t.qty, 0), given = cdGiven(c, it); if (!issued && !given) return;
    const wasted = cdNum(tx_.filter(t => t.type === 'waste').reduce((n, t) => n + t.dose, 0)), ret = tx_.filter(t => t.type === 'ret').reduce((n, t) => n + t.qty, 0), diff = cdNum(issued * it.per - given - wasted - ret * it.per);
    out.push({ c, it, issued, given, wasted, ret, diff, st: diff === 0 && !CD_OPEN.includes(c.status) ? 'ok' : CD_OPEN.includes(c.status) ? 'run' : diff > 0 ? 'left' : 'over' });
  }));
  return out.sort((a, b) => (b.c.date + b.c.start).localeCompare(a.c.date + a.c.start));
}
const CD_OPEN = ['booked', 'preop', 'ready', 'intraop'];   /* the account of a patient who is not out of theatre yet stays open */
const CD_ST = { ok: { l: L('ครบถ้วน', 'Balanced'), cls: 'ok', ic: 'check' }, run: { l: L('ยังไม่ออกจากห้องผ่าตัด — ยังไม่ปิดบัญชี', 'Not out of theatre yet — still open'), cls: '', ic: 'timer' }, left: { l: L('ยังไม่ได้ลงทิ้งยาหรือคืนยา', 'Waste or return not recorded'), cls: 'bad', ic: 'alert' }, over: { l: L('ให้ยามากกว่าที่เบิก', 'More given than issued'), cls: 'bad', ic: 'alert' } };
const cdOpenCount = () => cdRecon().filter(r => r.st === 'left' || r.st === 'over').length;
function cdSeed(db) {
  const nm = u => { const x = db.users.find(y => y.u === u); return x ? x.name.th : u; }, day = n => ymd(addDay(NOW, n));
  db.cd = { seq: 0, tx: [] };
  const add = o => db.cd.tx.unshift({ id: 'CD' + (++db.cd.seq), date: TODAY, time: '', item: '', type: '', qty: 0, dose: 0, cid: '', by: '', witness: '', note: '', ...o });
  const open = { fentanyl: 60, morphine: 30, pethidine: 20, ketamine: 12, midazolam: 40, ephedrine: 50 };
  CD_ITEMS.forEach(it => add({ date: day(-2), time: '16:00', item: it.k, type: 'open', qty: open[it.k], by: nm('na02'), witness: nm('na03') }));
  add({ date: day(-1), time: '07:30', item: 'fentanyl', type: 'receive', qty: 20, by: nm('na02'), witness: nm('na01'), note: L('ใบเบิกจากห้องยา', 'pharmacy requisition') });
  const cs = id => db.cases.find(c => c.id === id), iss = (id, item, qty, by) => { const c = cs(id); if (c) add({ date: c.date, time: c.start, item, type: 'issue', qty, cid: id, by: nm(by) }); };
  const waste = (id, item, dose, by, wit) => { const c = cs(id); if (c) add({ date: c.date, time: (c.intra && c.intra.anesEnd) || addHM(c.start, 90), item, type: 'waste', dose, cid: id, by: nm(by), witness: nm(wit) }); };
  const ret = (id, item, qty, by, wit) => { const c = cs(id); if (c) add({ date: c.date, time: (c.intra && c.intra.anesEnd) || addHM(c.start, 95), item, type: 'ret', qty, cid: id, by: nm(by), witness: nm(wit) }); };
  /* yesterday */
  iss('C6', 'morphine', 1, 'na01'); waste('C6', 'morphine', 9.9, 'na01', 'na02');
  iss('C16', 'fentanyl', 1, 'na02');
  iss('C24', 'fentanyl', 1, 'na02');
  iss('C7', 'fentanyl', 1, 'na02'); waste('C7', 'fentanyl', 25, 'na02', 'anes02');
  iss('C25', 'fentanyl', 2, 'na02');                                             /* 100 mcg given, the other ampoule never accounted for → shown as a discrepancy */
  CD_ITEMS.forEach(it => { const bal = db.cd.tx.filter(t => t.item === it.k).reduce((n, t) => ['open', 'receive', 'ret'].includes(t.type) ? n + t.qty : t.type === 'issue' ? n - t.qty : n, 0); add({ date: day(-1), time: '16:00', item: it.k, type: 'count', qty: bal, book: bal, by: nm('na02'), witness: nm('na03') }); });
  /* today */
  iss('C1', 'fentanyl', 2, 'na01'); waste('C1', 'fentanyl', 50, 'na01', 'res01'); iss('C1', 'ephedrine', 1, 'na01'); waste('C1', 'ephedrine', 24, 'na01', 'res01');
  { const c1 = cs('C1'), mo = c1 ? cdGivenRaw(c1, CD_ITEM.morphine) : 0; if (mo > 0) { iss('C1', 'morphine', Math.ceil(mo / 10), 'na02'); if (mo % 10) waste('C1', 'morphine', +(Math.ceil(mo / 10) * 10 - mo).toFixed(2), 'na02', 'res01'); } }   /* morphine given in recovery */
  iss('C2', 'fentanyl', 2, 'na02'); iss('C2', 'ketamine', 1, 'na02');
  iss('C17', 'fentanyl', 2, 'na02');
  iss('C20', 'fentanyl', 2, 'na02'); ret('C20', 'fentanyl', 1, 'na02', 'anes02');
}
const addHM = (t, m) => { const [h, mi] = String(t || '08:00').split(':').map(Number), x = h * 60 + mi + m; return `${pad(Math.floor(x / 60) % 24)}:${pad(x % 60)}`; };
const cdWitnessSel = id => `<select class="in" id="${id}"><option value="">${T('— เลือกพยาน —', '— choose the witness —')}</option>${S.db.users.filter(u => u.active && ['staff', 'resident', 'cnra'].includes(u.level) && (!S.user || u.u !== S.user.u)).map(u => `<option>${esc(tx(u.name))}</option>`).join('')}</select>`;
const cdCaseL = c => { const p = pt(c.pid); return `${c.or} · ${ptName(p)} (HN ${p.hn})`; };
function cdForm(type, o = {}) {
  const c = o.cid ? caseById(o.cid) : null, it = o.item ? CD_ITEM[o.item] : null, cases = S.db.cases.filter(x => x.date === TODAY && ['ready', 'intraop', 'pacu'].includes(x.status));
  const itemSel = `<label class="rs-in"><span>${T('ยา', 'Drug')}</span><select class="in" id="cd-item"${it ? ' disabled' : ''}>${CD_ITEMS.map(i => `<option value="${i.k}"${it && it.k === i.k ? ' selected' : ''}>${i.g} — ${esc(tx(i.form))}</option>`).join('')}</select></label>`;
  const qty = (label, v) => `<label class="rs-in"><span>${label}</span><input class="in" id="cd-qty" type="number" inputmode="decimal" min="0" step="any" value="${v == null ? '' : v}"></label>`;
  const wit = `<label class="rs-in"><span>${T('พยาน', 'Witness')}</span>${cdWitnessSel('cd-wit')}</label>`;
  const body = type === 'issue' ? `<div class="rs-ins cd-f"><label class="rs-in wide"><span>${T('ผู้ป่วย', 'Patient')}</span><select class="in" id="cd-case"${c ? ' disabled' : ''}>${(c ? [c] : cases).map(x => `<option value="${x.id}">${esc(cdCaseL(x))}</option>`).join('')}</select></label>${itemSel}${qty(T('จำนวน (แอมพูล/ขวด)', 'Number of ampoules / vials'), 1)}</div>`
    : type === 'waste' ? `<p class="ql-for">${ico('user')}<b>${esc(cdCaseL(c))}</b></p><div class="rs-ins cd-f">${itemSel}${qty(`${T('ปริมาณที่ทิ้ง', 'Amount wasted')} (${it.unit})`, o.diff > 0 ? o.diff : '')}${wit}</div><p class="small muted">${T('ทิ้งต่อหน้าพยาน พยานต้องเป็นคนละคนกับผู้บันทึก', 'Wasted in front of a witness, who must be someone other than the person recording')}</p>`
    : type === 'ret' ? `<p class="ql-for">${ico('user')}<b>${esc(cdCaseL(c))}</b></p><div class="rs-ins cd-f">${itemSel}${qty(T('จำนวนที่คืน (ยังไม่เปิดใช้)', 'Number returned (unopened)'), o.diff > 0 ? Math.floor(o.diff / it.per) || '' : '')}${wit}</div>`
    : type === 'receive' ? `<div class="rs-ins cd-f">${itemSel}${qty(T('จำนวนที่รับ', 'Number received'), '')}${wit}</div>`
    : `<p class="small">${T('นับยาทุกรายการพร้อมพยาน แล้วพิมพ์จำนวนที่นับได้', 'Count every item with a witness and type what you counted')}</p><div class="tblwrap"><table class="tbl compact"><thead><tr><th>${T('ยา', 'Drug')}</th><th>${T('ยอดตามบัญชี', 'Book balance')}</th><th>${T('นับได้', 'Counted')}</th></tr></thead><tbody>${CD_ITEMS.map(i => `<tr><td>${i.g} <span class="muted small">${esc(tx(i.form))}</span></td><td>${cdBook(i.k)}</td><td><input class="in cd-cnt" type="number" min="0" step="1" data-k="${i.k}" value="${cdBook(i.k)}" aria-label="${i.g}"></td></tr>`).join('')}</tbody></table></div><div class="rs-ins cd-f">${wit}</div>`;
  modal({ title: tx(CD_TYPE[type]), body: `${body}<p class="small muted">${T('ระบบต้นแบบ: เลือกชื่อพยานได้เลย — ระบบจริงต้องให้พยานยืนยันตัวตนด้วยตนเอง', 'Prototype: the witness is simply chosen — a real system must have the witness sign in themselves.')}</p><p class="bad-t small" id="cd-err" role="alert" hidden></p>`,
    actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึก', 'Save'), kind: 'pri', fn: () => {
      const err = m => { const e = $('#cd-err'); e.hidden = false; e.textContent = m; return false; }, w = $('#cd-wit') ? $('#cd-wit').value : '', now = { date: TODAY, time: nowHM(), by: me() };
      const push = x => { S.db.cd.tx.unshift({ id: 'CD' + (++S.db.cd.seq), item: '', type, qty: 0, dose: 0, cid: '', witness: '', note: '', ...now, ...x }); };
      if (type === 'count') { if (!w) return err(T('เลือกพยาน', 'Choose the witness')); const rows = $$('#modal .cd-cnt').map(x => ({ k: x.dataset.k, n: parseInt(x.value, 10) })); if (rows.some(r => isNaN(r.n) || r.n < 0)) return err(T('กรอกจำนวนที่นับได้ให้ครบ', 'Fill in every count'));
        rows.forEach(r => push({ item: r.k, qty: r.n, book: cdBook(r.k), witness: w })); const off = rows.filter(r => r.n !== cdBook(r.k)).length; addLog('cd', L(`นับยาเสพติด${off ? ` — ไม่ตรงบัญชี ${off} รายการ` : ' — ตรงบัญชี'}`, `Controlled-drug count${off ? ` — ${off} item(s) differ from the book` : ' — matches the book'}`)); toast(off ? T(`บันทึกแล้ว — ไม่ตรงบัญชี ${off} รายการ`, `Saved — ${off} item(s) differ from the book`) : T('นับยาตรงกับบัญชี', 'The count matches the book'), off ? 'warn' : 'ok'); }
      else { const k = $('#cd-item').value, item = CD_ITEM[k], n = parseFloat($('#cd-qty').value), cid = type === 'issue' ? $('#cd-case').value : (c ? c.id : '');
        if (!(n > 0)) return err(T('กรอกจำนวนที่มากกว่า 0', 'Enter an amount above 0')); if (type !== 'waste' && n !== Math.floor(n)) return err(T('จำนวนแอมพูล/ขวดต้องเป็นจำนวนเต็ม', 'Ampoules or vials must be a whole number'));
        if (type !== 'issue' && !w) return err(T('เลือกพยาน', 'Choose the witness')); if (type === 'issue' && n > cdBook(k)) return err(T(`ยอดคงเหลือมีเพียง ${cdBook(k)}`, `Only ${cdBook(k)} in stock`));
        if (type === 'waste' || type === 'ret') { const r = cdRecon().find(x => x.c.id === cid && x.it.k === k), left = r ? r.diff : 0, amt = type === 'ret' ? n * item.per : n; if (amt > left + 1e-9) return err(T(`เกินปริมาณที่ยังไม่ได้ลงบัญชี (${cdDose(item, Math.max(0, left))})`, `More than what is still unaccounted for (${cdDose(item, Math.max(0, left))})`)); }
        push(type === 'waste' ? { item: k, dose: n, cid, witness: w } : { item: k, qty: n, cid, witness: w });
        addLog('cd', L(`${tx(CD_TYPE[type])}: ${item.g} ${type === 'waste' ? cdDose(item, n) : n}${cid ? ' (' + cid + ')' : ''}`, `${CD_TYPE[type].en}: ${item.g} ${type === 'waste' ? cdDose(item, n) : n}${cid ? ' (' + cid + ')' : ''}`)); toast(T('บันทึกแล้ว', 'Saved'), 'ok'); }
      S.keepScroll = true; render();
    } }] });
}
V.cdrugs = q => {
  const tab = q.tab || 'cases', rec = cdRecon(), bad = rec.filter(r => r.st === 'left' || r.st === 'over').length, can = canCD();
  const tabs = [['cases', T('กระทบยอดรายผู้ป่วย', 'Reconciliation by patient'), bad, 'clipok'], ['stock', T('ยอดคงคลังและการนับ', 'Stock and counts'), 0, 'box'], ['tx', T('รายการเคลื่อนไหว', 'Transactions'), 0, 'history'], ['month', T('สรุปรายเดือน', 'Monthly summary'), 0, 'chartb']];
  const recRow = r => { const p = pt(r.c.pid), s = CD_ST[r.st]; return `<tr class="${s.cls === 'bad' ? 'alert' : ''}"><td class="nowrap"><b>${esc(r.c.or)}</b><br><span class="muted small">${r.c.date === TODAY ? T('วันนี้', 'today') : fmtDate(r.c.date)} ${esc(r.c.start)}</span></td><td><a href="#" data-go="case" data-id="${r.c.id}">${esc(ptName(p))}</a><br><span class="muted small">HN ${p.hn}</span></td>
      <td><b>${r.it.g}</b><br><span class="muted small">${esc(tx(r.it.form))}</span></td><td>${r.issued} <span class="muted small">= ${cdDose(r.it, r.issued * r.it.per)}</span></td><td>${cdDose(r.it, r.given)}</td><td>${r.wasted ? cdDose(r.it, r.wasted) : '—'}</td><td>${r.ret || '—'}</td>
      <td><span class="pill ${s.cls}">${ico(s.ic)}${esc(tx(s.l))}</span>${r.diff ? `<br><span class="small ${s.cls === 'bad' ? 'bad-t' : 'muted'}">${r.diff > 0 ? T('ยังขาดบัญชี', 'unaccounted') : T('เกิน', 'over by')} ${cdDose(r.it, Math.abs(r.diff))}</span>` : ''}</td>
      <td class="nowrap">${can && r.diff > 0 ? `<button class="btn sm" data-act="cdForm" data-type="waste" data-cid="${r.c.id}" data-item="${r.it.k}" data-diff="${r.diff}">${T('ลงทิ้งยา', 'Waste')}</button> ${r.diff >= r.it.per ? `<button class="btn sm" data-act="cdForm" data-type="ret" data-cid="${r.c.id}" data-item="${r.it.k}" data-diff="${r.diff}">${T('คืนยา', 'Return')}</button>` : ''}` : ''}${can && r.diff < 0 ? `<button class="btn sm" data-act="cdForm" data-type="issue" data-cid="${r.c.id}" data-item="${r.it.k}">${T('ลงเบิกเพิ่ม', 'Record the issue')}</button>` : ''}</td></tr>`; };
  const stockRow = it => { const book = cdBook(it.k), lc = cdLastCount(it.k), off = lc && lc.qty !== lc.book; return `<tr><td><b>${it.g}</b><br><span class="muted small">${esc(tx(it.form))}</span></td><td class="small">${esc(tx(CD_CAT[it.cat]))}</td><td><b>${book}</b></td><td>${lc ? `${lc.qty} ${off ? `<span class="pill bad">${T('ไม่ตรงบัญชี', 'differs')} (${lc.book})</span>` : `<span class="pill ok">${ico('check')}${T('ตรง', 'matches')}</span>`}<br><span class="muted small">${fmtDT(lc.date + ' ' + lc.time)} — ${esc(lc.by)} / ${esc(lc.witness)}</span>` : '—'}</td></tr>`; };
  const txRow = t => { const it = CD_ITEM[t.item], c = t.cid ? caseById(t.cid) : null; return `<tr><td class="nowrap">${fmtDT(t.date + ' ' + t.time)}</td><td><span class="pill ${t.type === 'issue' ? '' : t.type === 'waste' ? 'warn' : 'ok'}">${esc(tx(CD_TYPE[t.type]))}</span></td><td>${it.g}</td><td>${t.type === 'waste' ? cdDose(it, t.dose) : t.qty}${t.type === 'count' && t.qty !== t.book ? ` <span class="bad-t small">(${T('บัญชี', 'book')} ${t.book})</span>` : ''}</td><td class="small">${c ? esc(cdCaseL(c)) : '—'}</td><td class="small">${esc(t.by)}${t.witness ? `<br><span class="muted">${T('พยาน', 'witness')}: ${esc(t.witness)}</span>` : ''}</td></tr>`; };
  const ym = TODAY.slice(0, 7), mrow = it => { const tm = cdTx(it.k).filter(t => t.date.slice(0, 7) === ym), sum = (ty, f) => cdNum(tm.filter(t => t.type === ty).reduce((n, t) => n + t[f], 0)), given = cdNum(S.db.cases.filter(c => c.date.slice(0, 7) === ym).reduce((n, c) => n + cdGiven(c, it), 0));
    return `<tr><td><b>${it.g}</b><br><span class="muted small">${esc(tx(CD_CAT[it.cat]))}</span></td><td>${sum('receive', 'qty')}</td><td>${sum('issue', 'qty')}</td><td>${cdDose(it, given)}</td><td>${cdDose(it, sum('waste', 'dose'))}</td><td>${sum('ret', 'qty')}</td><td><b>${cdBook(it.k)}</b></td></tr>`; };
  return `${pageHead(T('บัญชียาเสพติดและวัตถุออกฤทธิ์', 'Controlled-drug register'), T('เบิก → ให้ผู้ป่วย (อ่านจากบันทึกการระงับความรู้สึก) → ทิ้งส่วนที่เหลือต่อหน้าพยานหรือคืนยา → นับยาเมื่อเปลี่ยนเวร', 'Issue → given (read from the anesthetic record) → waste the rest before a witness, or return → count at the change of shift'),
      can ? `<button class="btn pri" data-act="cdForm" data-type="issue">${ico('plus')}${T('เบิกยาให้ผู้ป่วย', 'Issue for a patient')}</button>` : '')}
    <div class="tabs" role="tablist">${tabs.map(([k, l, n, ic]) => `<button class="tab ${tab === k ? 'on' : ''}" role="tab" aria-selected="${tab === k}" data-go="cdrugs" data-tab="${k}">${ico(ic)}${esc(l)}${n ? ` <em class="rs-n bad">${n}</em>` : ''}</button>`).join('')}</div>
    ${tab === 'cases' ? `<div class="tblwrap"><table class="tbl list cd-tbl"><thead><tr><th>${T('ห้อง / เวลา', 'OR / time')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('ยา', 'Drug')}</th><th>${T('เบิก', 'Issued')}</th><th>${T('ให้ผู้ป่วย', 'Given')}</th><th>${T('ทิ้ง', 'Wasted')}</th><th>${T('คืน', 'Returned')}</th><th>${T('ผลกระทบยอด', 'Result')}</th><th></th></tr></thead><tbody>${rec.map(recRow).join('')}</tbody></table></div><p class="muted small">${T('ผู้ป่วยของวันนี้และเมื่อวาน · "ให้ผู้ป่วย" อ่านจากบันทึกยาระหว่างผ่าตัดและยาที่ให้ในห้องพักฟื้น — แก้ที่บันทึกนั้นถ้าตัวเลขไม่ถูก', 'Patients of today and yesterday · "given" is read from the intra-operative drug log and the drugs given in recovery — correct it there if it is wrong')}</p>`
      : tab === 'stock' ? `${can ? `<p class="btnrow"><button class="btn" data-act="cdForm" data-type="count">${ico('clipok')}${T('นับยา (เปลี่ยนเวร)', 'Count (change of shift)')}</button><button class="btn" data-act="cdForm" data-type="receive">${ico('download')}${T('รับยาจากห้องยา', 'Receive from pharmacy')}</button></p>` : ''}<div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ยา', 'Drug')}</th><th>${T('ประเภท', 'Category')}</th><th>${T('ยอดตามบัญชี', 'Book balance')}</th><th>${T('นับล่าสุด', 'Last count')}</th></tr></thead><tbody>${CD_ITEMS.map(stockRow).join('')}</tbody></table></div>`
      : tab === 'tx' ? `<div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('วันเวลา', 'When')}</th><th>${T('รายการ', 'Entry')}</th><th>${T('ยา', 'Drug')}</th><th>${T('จำนวน', 'Amount')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('ผู้บันทึก / พยาน', 'By / witness')}</th></tr></thead><tbody>${S.db.cd.tx.slice(0, 80).map(txRow).join('')}</tbody></table></div>`
      : `<div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ยา', 'Drug')}</th><th>${T('รับ', 'Received')}</th><th>${T('เบิก', 'Issued')}</th><th>${T('ให้ผู้ป่วย', 'Given')}</th><th>${T('ทิ้ง', 'Wasted')}</th><th>${T('คืน', 'Returned')}</th><th>${T('คงเหลือ', 'Balance')}</th></tr></thead><tbody>${CD_ITEMS.map(mrow).join('')}</tbody></table></div><p class="muted small">${T('ตัวอย่างสรุปยอดของเดือนนี้เพื่อใช้ประกอบการจัดทำรายงานประจำเดือน — ไม่ใช่แบบฟอร์มทางการ', 'An example summary of this month to support the monthly report — not an official form')}</p>${typeof qf7CdHTML === 'function' ? qf7CdHTML() : ''}`}
    <p class="muted small">${T('กฎหมาย: ประมวลกฎหมายยาเสพติด พ.ศ. 2564 และกฎกระทรวงการอนุญาตจำหน่ายยาเสพติดให้โทษในประเภท 2 หรือวัตถุออกฤทธิ์ในประเภท 2 พ.ศ. 2567 (สถานพยาบาลที่ได้รับอนุญาตรายงานต่อ อย. ทุกเดือน) · ระบบนี้ไม่อ้างรหัสแบบฟอร์มทางการเพราะยังเปิดเอกสารต้นทางไม่ได้ · การจัดประเภทยาในตารางควรตรวจกับประกาศฉบับปัจจุบัน · ขั้นตอนเป็นตัวอย่างระดับหน่วยงาน',
      'Law: Narcotics Code B.E. 2564 and the ministerial regulation of B.E. 2567 on category-2 narcotics and psychotropic substances (licensed hospitals report to the Thai FDA every month) · no official form code is named because the source documents could not be opened · check the drug categories against the current notification · the workflow is a unit-level example')}</p>`;
};
Object.assign(ACTS, { cdForm: b => cdForm(b.dataset.type, { cid: b.dataset.cid || '', item: b.dataset.item || '', diff: b.dataset.diff ? +b.dataset.diff : 0 }) });
