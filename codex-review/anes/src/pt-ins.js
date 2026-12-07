/* ===== v6 — Personal instructions before surgery, sent to the patient's phone =====
   The staff member builds the sheet from the case (date, time, the patient's own medicines and the instruction chosen for each),
   and gives the patient a QR code or link. The link carries the sheet itself as a short code (…/exec?i=CODE&l=LANG):
   no name, no hospital number, nothing is stored on a server. The patient reads it in any of the 14 languages, with the
   text-size control and reading aloud of the questionnaire.
   Content: fasting times of the Royal College of Anesthesiologists of Thailand (2021) worked out as clock times; medicine
   instructions from the app's own drug table; day-surgery advice and "when to call" from the RCAT day-surgery guideline. */
Object.assign(PT_UI, {
  insTitle: L('คำแนะนำก่อนผ่าตัดสำหรับท่าน', 'Your instructions before surgery'),
  insDate: L('วันผ่าตัด: {d}', 'Day of surgery: {d}'),
  insArrive: L('มาถึงโรงพยาบาลเวลา {t}', 'Arrive at the hospital at {t}'),
  insSched: L('เวลาผ่าตัดโดยประมาณ {t} (อาจเปลี่ยนได้ เจ้าหน้าที่จะแจ้งท่าน)', 'Surgery is planned for about {t} (this can change; staff will tell you)'),
  insPrev: L('{t} ของวันก่อนวันผ่าตัด', '{t} on the day before surgery'),
  insFastH: L('การงดอาหารและน้ำ', 'Food and drink'),
  insHeavy: L('อาหารมื้อหลัก อาหารทอด หรืออาหารมัน: รับประทานได้ถึง {t}', 'A full meal, fried or fatty food: you may eat until {t}'),
  insLight: L('อาหารเบา (เช่น ข้าวต้ม ขนมปัง) นม หรือนมผง: รับประทานได้ถึง {t}', 'A light meal (such as rice soup or toast), milk or formula: until {t}'),
  insBreast: L('นมแม่: ให้ได้ถึง {t}', 'Breast milk: until {t}'),
  insClear: L('น้ำเปล่า น้ำหวานใส น้ำผลไม้ไม่มีกาก ชาหรือกาแฟดำ: ดื่มได้ถึง {t}', 'Water, clear sweet drinks, juice without pulp, black tea or coffee: you may drink until {t}'),
  insNothing: L('หลังเวลา {t} งดทุกอย่างทางปาก', 'After {t}: nothing to eat or drink'),
  insDrinkOk: L('การอดน้ำนานเกินไปไม่ได้ทำให้ปลอดภัยขึ้น ดื่มน้ำใสได้จนถึงเวลาที่กำหนด', 'Going without drinks for longer does not make you safer. Keep drinking clear fluids until the time above.'),
  insGlpNote: L('ท่านใช้ยากลุ่ม GLP-1 (ยาเบาหวานหรือยาลดน้ำหนัก) อาหารจะค้างในกระเพาะนานกว่าปกติ จึงต้องงดอาหารนานขึ้น', 'You use a GLP-1 medicine (for diabetes or for weight). Food stays in the stomach longer, so you must stop eating earlier.'),
  insGlpSolid: L('อาหารทุกชนิดและนม: รับประทานได้ถึง {t}', 'All food, and milk: you may eat until {t}'),
  insGlpSweet: L('เครื่องดื่มใสที่มีน้ำตาล (น้ำหวานใส น้ำผลไม้ไม่มีกาก): ดื่มได้ถึง {t}', 'Clear drinks with sugar (clear sweet drinks, juice without pulp): you may drink until {t}'),
  insGlpClear: L('น้ำเปล่า ชาหรือกาแฟดำไม่ใส่น้ำตาล: ดื่มได้ถึง {t}', 'Water, tea or black coffee without sugar: you may drink until {t}'),
  insMedH: L('ยาของท่าน', 'Your medicines'),
  insMedCont: L('รับประทานตามปกติ รวมถึงเช้าวันผ่าตัด (กลืนกับน้ำเปล่าเล็กน้อย)', 'Take as usual, including on the morning of surgery (with a sip of water)'),
  insMedHold: L('ไม่ต้องใช้ในเช้าวันผ่าตัด', 'Do not take on the morning of surgery'),
  insMedStop: L('หยุดก่อนผ่าตัด', 'Stop before surgery'),
  insMedFrom: L('หยุดตั้งแต่{d}', 'stop from {d}'),
  insMedAsk: L('ทำตามที่แพทย์สั่งเป็นพิเศษ ถามแพทย์หรือพยาบาลหากไม่แน่ใจ', 'Follow the special instructions your doctor gave you. Ask if you are not sure.'),
  insMedNone: L('ไม่มียาประจำที่ต้องปรับ', 'No regular medicine needs changing'),
  insMedNote: L('อย่าหยุดยาอื่นเอง และนำยาทั้งหมดที่ใช้ประจำมาด้วยในวันผ่าตัด ชื่อยาเขียนตามชื่อบนฉลากยา', 'Do not stop any other medicine yourself, and bring all your regular medicines on the day. Medicine names are written as on the label.'),
  insBeforeH: L('ก่อนวันผ่าตัด', 'Before the day of surgery'),
  insSmoke: L('งดสูบบุหรี่และงดเครื่องดื่มแอลกอฮอล์ ยิ่งหยุดได้เร็วยิ่งดี', 'Stop smoking and drinking alcohol. The earlier you stop, the better.'),
  insSick: L('ถ้ามีไข้ ไอ มีน้ำมูก หรือไม่สบาย โทรแจ้งคลินิกก่อนวันผ่าตัด', 'If you get a fever, a cough, a runny nose or feel unwell, phone the clinic before the day of surgery.'),
  insCpap: L('นำเครื่อง CPAP ที่ใช้ประจำมาด้วย', 'Bring your CPAP machine with you.'),
  insInhaler: L('นำยาพ่นมาด้วย และพ่นตามปกติในเช้าวันผ่าตัด', 'Bring your inhalers and use them as usual on the morning of surgery.'),
  insHomeH: L('กลับบ้านในวันเดียวกัน', 'Going home the same day'),
  insEscort: L('ต้องมีผู้ใหญ่มารับท่านกลับบ้าน และอยู่ดูแลท่านในคืนแรก', 'An adult must take you home and stay with you for the first night.'),
  ins24h: L('ใน 24 ชั่วโมงหลังผ่าตัด: ห้ามขับรถ ห้ามใช้เครื่องจักร ห้ามเซ็นเอกสารสำคัญ งดแอลกอฮอล์และบุหรี่', 'For 24 hours after surgery: do not drive, use machinery or sign important papers, and do not drink alcohol or smoke.'),
  insNumb: L('ถ้าได้รับยาชาเฉพาะส่วน: ระวังส่วนที่ยังชา อย่าให้ถูกกดทับ ถูกของร้อนจัด หรือของเย็นจัด', 'If part of your body was numbed: protect the numb area from pressure and from very hot or very cold things.'),
  insCallH: L('หลังผ่าตัด โทรหาโรงพยาบาลเมื่อ', 'After surgery, phone the hospital if'),
  insCall1: L('ปวดมากขึ้นและยาแก้ปวดไม่ช่วย', 'the pain is getting worse and the pain medicine does not help'),
  insCall2: L('อาเจียนมากจนดื่มน้ำหรือรับประทานอาหารไม่ได้', 'you vomit so much that you cannot drink or eat'),
  insCall3: L('ปัสสาวะไม่ออก', 'you cannot pass urine'),
  insCall4: L('เลือดซึมจนชุ่มผ้าปิดแผล', 'blood soaks through the dressing'),
  insEmerg: L('หายใจลำบาก เจ็บแน่นหน้าอก หรือหมดสติ: โทร 1669 ทันที', 'Trouble breathing, chest pain or fainting: call 1669 at once.'),
  insPhone: L('คลินิกวิสัญญี โทร. {n} (หมายเลขตัวอย่าง)', 'Anesthesia clinic, tel. {n} (sample number)'),
  insFoot: L('คำแนะนำนี้จัดทำสำหรับท่านโดยเฉพาะ หากเวลาผ่าตัดเปลี่ยน เจ้าหน้าที่จะแจ้งเวลางดอาหารใหม่', 'These instructions were prepared for you. If the time of surgery changes, staff will give you new times.'),
  insBad: L('ลิงก์คำแนะนำไม่ถูกต้อง กรุณาขอลิงก์ใหม่จากเจ้าหน้าที่', 'This instruction link is not valid. Please ask staff for a new one.')
});
const INS_PHONE = '0-0000-0000';
const INS_ACT = { cont: 'c', holdAM: 'h', hold24: 'd', stop: 's', reduce: 'r', nil: 'n', bridge: 'b', discuss: 'x' };
const INS_ACT_R = Object.fromEntries(Object.entries(INS_ACT).map(([k, v]) => [v, k]));
const INS_FLAGS = ['ods', 'child', 'glp', 'cpap', 'inh', 'block'];
const INS_FLAG_L = { ods: L('ผ่าตัดแบบวันเดียวกลับ (ODS)', 'Day surgery (goes home the same day)'), child: L('ทารก/เด็กเล็กที่ยังกินนมแม่', 'Infant or small child on breast milk'), glp: L('ใช้ยากลุ่ม GLP-1 RA: งดอาหารและนม 24 ชม. เครื่องดื่มใสมีน้ำตาล 8 ชม. น้ำเปล่า 4 ชม. (ประกาศศิริราช 6/2569 ตรงกับ SPAQI 2025)', 'On a GLP-1 receptor agonist: no food or milk for 24 h, clear drinks with sugar until 8 h, water until 4 h (Siriraj announcement 6/2569, as SPAQI 2025)'),
  cpap: L('ใช้เครื่อง CPAP', 'Uses CPAP'), inh: L('ใช้ยาพ่น', 'Uses inhalers'), block: L('วางแผนให้ยาชาเฉพาะส่วน', 'A regional block is planned') };
const INS_EPOCH = Date.UTC(2026, 0, 1), INS_MAX_MEDS = 12;
const ins36 = (n, w) => Math.max(0, Math.round(n)).toString(36).padStart(w, '0').slice(-w);
const insMin = t => { const [h, m] = String(t || '').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const insHM = min => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
/* sheet → short code: version, day, time of surgery, time to arrive, flags, then four characters per medicine */
function insEncode(d) {
  const [y, m, dd] = d.date.split('-').map(Number), day = Math.round((Date.UTC(y, m - 1, dd) - INS_EPOCH) / 864e5);
  const fl = INS_FLAGS.reduce((n, k, i) => n + (d.f[k] ? 1 << i : 0), 0);
  return '1' + ins36(day, 3) + ins36(insMin(d.sched) / 5, 2) + ins36(insMin(d.arrive) / 5, 2) + ins36(fl, 2) + d.meds.slice(0, INS_MAX_MEDS).map(x => ins36(x.i, 2) + (INS_ACT[x.a] || 'x') + ins36(Math.min(35, x.d || 0), 1)).join('');
}
function insDecode(s) {
  if (!/^1[0-9a-z]{9}([0-9a-z]{4}){0,12}$/.test(String(s || ''))) return null;
  const n = (a, b) => parseInt(s.slice(a, b), 36), day = n(1, 4), sched = n(4, 6) * 5, arrive = n(6, 8) * 5, fl = n(8, 10), meds = [];
  if (sched >= 1440 || arrive >= 1440) return null;
  for (let i = 10; i < s.length; i += 4) { const ix = n(i, i + 2), a = INS_ACT_R[s[i + 2]]; if (!DRUGS[ix] || !a) return null; meds.push({ i: ix, a, d: n(i + 3, i + 4) }); }
  const dt = new Date(INS_EPOCH + day * 864e5), f = {}; INS_FLAGS.forEach((k, i) => { f[k] = !!(fl & (1 << i)); });
  return { date: `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`, sched: insHM(sched), arrive: insHM(arrive), f, meds };
}
const insLink = (code, lang) => `${baseURL()}?i=${code}${ptLangOk(lang) ? '&l=' + lang : ''}`;
/* fasting times as clock times (RCAT 2021: heavy or fatty meal 8 h, light meal / milk / formula 6 h, breast milk 4 h, clear fluids 2 h) */
function insTimes(d) {
  const base = new Date(`${d.date}T${d.sched}:00`), at = h => new Date(base.getTime() - h * 3600e3);
  /* GLP-1 receptor agonist (the rule the app's drug table already uses — Siriraj announcement 6/2569, as SPAQI 2025): no solid food
     or milk for 24 h; clear liquids with sugar until 8 h, other clear liquids until 4 h before anesthesia */
  if (d.f.glp) return { base, glp: true, solid: at(24), sweet: at(8), heavy: at(24), light: at(24), breast: at(24), clear: at(4) };
  return { base, heavy: at(8), light: at(6), breast: at(4), clear: at(2) };
}
const insClockStaff = (dt, d) => ymd(dt) === d.date ? hm(dt) : `${hm(dt)} ${T('(วันก่อน)', '(the day before)')}`;
const insClock = (dt, d) => ymd(dt) === d.date ? hm(dt) : pu('insPrev', { t: hm(dt) });
function insDateText(iso, lang) {
  try { return new Intl.DateTimeFormat(ptTag(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso + 'T12:00:00')); } catch (e) { return iso; }
}
function insMedName(m, lang) {
  const d = DRUGS[m.i], g = d.g, low = g.toLowerCase(), k = Object.keys(RX).find(x => low.startsWith(x)) || (/insulin/.test(low) ? 'insulin' : ''), loc = k ? rxLocal(k, lang) : '';
  return loc && loc.toLowerCase() !== k ? ((lang === 'zh' || lang === 'ja') ? `${loc}（${g}）` : `${loc} (${g})`) : g;
}
/* the sheet itself — used for the patient's page and for the printed copy; text comes from pu() in the language in force */
function insSheetHTML(d) {
  const lang = S.plang || S.lang, tm = insTimes(d); let n = 0;
  /* v7: the fasting lines carry the number of their part of the fasting bar; each medicine has its strip of days (prepfigs7.js) */
  const F7 = typeof fast7Model === 'function' ? fast7Model(d) : null, num = k => { const s = F7 && F7.stops.find(x => x.k === k); return s ? s.n : 0; };
  const M7 = typeof med7Model === 'function' && d.meds.length ? med7Model(d.meds, d.date) : null;
  /* the number is drawn by the style sheet from data-n, so it is not part of the line's text (reading aloud says the sentence only) */
  const li = (ic, txt, cls, no) => `<li class="ins-li${cls ? ' ' + cls : ''}" id="ins-${++n}" data-ins${no ? ` data-n="${no}"` : ''}>${ico(ic)}<span>${esc(txt)}</span></li>`;
  const sec = (ic, key, body) => `<section class="ins-sec"><h2 id="ins-${++n}" data-ins>${ico(ic)}${esc(pu(key))}</h2>${body}</section>`;
  const grp = { take: [], hold: [], stop: [], ask: [] };
  d.meds.forEach((m, ix) => { const nm = insMedName(m, lang), put = (g, t) => grp[g].push({ t, ix }); if (m.a === 'cont') put('take', nm); else if (m.a === 'holdAM' || m.a === 'nil') put('hold', nm); else if (m.a === 'stop' || m.a === 'hold24') put('stop', `${nm} — ${pu('insMedFrom', { d: insDateText(ymd(addDay(new Date(d.date + 'T12:00:00'), -(m.a === 'hold24' ? 1 : Math.max(1, m.d)))), lang) })}`); else put('ask', nm); });
  const strip = ix => M7 ? med7Strip(M7.rows[ix].cells, M7.days, { lang, early: M7.rows[ix].early, per: M7.rows[ix].per }) : '';
  const mg = (key, list, cls) => list.length ? `<div class="ins-mg ${cls}"><p class="ins-mgh" id="ins-${++n}" data-ins>${esc(pu(key))}</p>${M7 ? med7Strip([], M7.days, { head: true, lang }) : ''}<ul>${list.map(x => `<li><span id="ins-${++n}" data-ins>${esc(x.t)}</span>${strip(x.ix)}</li>`).join('')}</ul></div>` : '';
  return `<div class="ins-sheet"><h1 tabindex="-1" id="ins-${++n}" data-ins>${esc(pu('insTitle'))}</h1>
    <ul class="ins-when">${li('calendar', pu('insDate', { d: insDateText(d.date, lang) }), 'big')}${li('home', pu('insArrive', { t: d.arrive }), 'big')}${li('clock', pu('insSched', { t: d.sched }))}</ul>
    ${sec('cup', 'insFastH', `${tm.glp ? `<p class="ins-note" id="ins-${++n}" data-ins>${esc(pu('insGlpNote'))}</p>` : ''}${F7 ? `<div class="ins-fig">${fast7SVG(d, { lang })}</div>` : ''}<ul class="ins-ul">${tm.glp ? li('meal', pu('insGlpSolid', { t: insClock(tm.solid, d) }), '', num('solid')) + li('cup', pu('insGlpSweet', { t: insClock(tm.sweet, d) }), '', num('sweet')) + li('cup', pu('insGlpClear', { t: insClock(tm.clear, d) }), 'ok', num('clear'))
      : li('meal', pu('insHeavy', { t: insClock(tm.heavy, d) }), '', num('heavy')) + li(F7 ? 'bowl' : 'meal', pu('insLight', { t: insClock(tm.light, d) }), '', num('light')) + (d.f.child ? li('baby', pu('insBreast', { t: insClock(tm.breast, d) }), '', num('breast')) : '') + li('cup', pu('insClear', { t: insClock(tm.clear, d) }), 'ok', num('clear'))}${li('x', pu('insNothing', { t: insClock(tm.clear, d) }), 'stop')}</ul><p class="ins-note" id="ins-${++n}" data-ins>${esc(pu('insDrinkOk'))}</p>`)}
    ${sec('pill', 'insMedH', (d.meds.length ? mg('insMedCont', grp.take, 'take') + mg('insMedHold', grp.hold, 'hold') + mg('insMedStop', grp.stop, 'stop') + mg('insMedAsk', grp.ask, 'ask') : `<p id="ins-${++n}" data-ins>${esc(pu('insMedNone'))}</p>`) + `<p class="ins-note" id="ins-${++n}" data-ins>${esc(pu('insMedNote'))}</p>`)}
    ${sec('calendar', 'insBeforeH', `<ul class="ins-ul">${li('x', pu('insSmoke'))}${li('call', pu('insSick'))}${d.f.cpap ? li('mask', pu('insCpap')) : ''}${d.f.inh ? li('lungs', pu('insInhaler')) : ''}</ul>`)}
    ${d.f.ods ? sec('home', 'insHomeH', `<ul class="ins-ul">${li('users', pu('insEscort'))}${li('car', pu('ins24h'))}${d.f.block ? li('alert', pu('insNumb')) : ''}</ul>`) : ''}
    ${sec('call', 'insCallH', `<ul class="ins-ul">${['insCall1', 'insCall2', 'insCall3', 'insCall4'].map(k => li('dot', pu(k))).join('')}</ul><p class="ins-emerg" id="ins-${++n}" data-ins>${ico('alert')}<span>${esc(pu('insEmerg'))}</span></p><p class="ins-phone" id="ins-${++n}" data-ins>${ico('call')}<span>${esc(pu('insPhone', { n: INS_PHONE }))}</span></p>`)}
    <p class="ins-foot" id="ins-${++n}" data-ins>${esc(pu('insFoot'))}</p></div>`;
}
/* patient page (PT.kind === 'ins') */
const insBodyHTML = () => PT.ins ? insSheetHTML(PT.ins) : `<h1 tabindex="-1">${esc(pu('insTitle'))}</h1><p class="pt-err" role="alert">${PICON.warn}<span>${esc(pu('insBad'))}</span></p>`;
const insSpeak = () => $$('.ins-sheet [data-ins]').map(el => ({ t: el.textContent.trim(), el: el.id })).filter(x => x.t);

/* ---------- staff side: build the sheet ---------- */
const canGiveIns = () => !!(ROLES[S.role] && ROLES[S.role].anes);
function insDraft(pid, cid) {
  const p = pt(pid), c = cid ? caseById(cid) : S.db.cases.find(x => x.pid === pid && ['booked', 'preop', 'ready'].includes(x.status)), age = ageYMD(p.dob);
  const sched = c && /^\d\d:\d\d$/.test(c.start) ? c.start : '09:00', known = [], unknown = [];
  (p.meds || []).forEach(m => { const i = DRUGS.findIndex(x => x.g === m.g); if (i < 0) { if (m.g) unknown.push(m.g); return; } const d = DRUGS[i], a = INS[m.ins] ? m.ins : d.ins; known.push({ i, a, d: a === 'stop' ? (d.days || 1) : 0, s: m.s || '' }); });
  const cls = known.map(m => DRUGS[m.i].c).join(' | ');
  return { pid, cid: c ? c.id : '', date: c && c.date >= TODAY ? c.date : ymd(addDay(NOW, 1)), sched, arrive: insHM(Math.max(300, insMin(sched) - 120)), lang: '',
    f: { ods: !!(c && isODS(c)), child: age.y < 2, glp: /GLP-1/.test(cls), cpap: false, inh: /SABA|ICS|LAMA/.test(cls), block: !!(c && /RA/.test(c.preop.plan || '')) }, meds: known, unknown };
}
function insOutHTML(d) {
  const code = insEncode(d), url = insLink(code, d.lang), tm = insTimes(d), cut = known => known.length > INS_MAX_MEDS;
  /* v7: the sheet always gives the RCAT times (or the GLP-1 rule) — say so when the case itself carries another fasting order */
  const cs = d.cid ? caseById(d.cid) : null, npo = cs && cs.preop ? cs.preop.npo : '', odd = npo && npo !== 'rcat' && !tm.glp;
  return `<div class="qrwrap ins-qr"><div class="qrbox">${qrSVG(url)}</div><div>
      ${odd ? `<p class="small bad-t" role="note">${ico('alert')} ${T(`คำสั่งงดน้ำและอาหารของ case นี้ไม่ใช่ "ตามแนวทางราชวิทยาลัยฯ" (${esc(npo === 'other' ? (cs.preop.npoTxt || optLabel(NPO_OPTS, npo)) : optLabel(NPO_OPTS, npo))}) แต่ใบคำแนะนำแสดงเวลาตามแนวทางราชวิทยาลัยฯ เสมอ — ตรวจให้ตรงกันก่อนส่งให้ผู้ป่วย`, `The fasting order of this case is not "per RCAT" (${esc(npo === 'other' ? (cs.preop.npoTxt || optLabel(NPO_OPTS, npo)) : optLabel(NPO_OPTS, npo))}), but the sheet always gives the RCAT times — make the two agree before giving it to the patient`)}</p>` : ''}
      <p class="small"><b>${T('เวลางดอาหารที่ผู้ป่วยจะเห็น', 'Fasting times the patient will see')}</b><br>${tm.glp ? `${T('อาหารและนม (GLP-1)', 'food and milk (GLP-1)')} ${esc(insClockStaff(tm.solid, d))} <span class="sep"></span> ${T('น้ำหวานใส', 'clear drinks with sugar')} ${hm(tm.sweet)} <span class="sep"></span> ${T('น้ำเปล่า', 'water')} <b>${hm(tm.clear)}</b>` : `${T('อาหารมื้อหลัก', 'Full meal')} ${esc(insClockStaff(tm.heavy, d))} <span class="sep"></span> ${T('อาหารเบา/นม', 'light meal / milk')} ${hm(tm.light)} <span class="sep"></span> ${T('น้ำใส', 'clear fluids')} <b>${hm(tm.clear)}</b>`}</p>
      ${typeof fast7SVG === 'function' ? `<div class="ins-fig staff">${fast7SVG(d, { alt: T('แถบเวลางดอาหารที่ผู้ป่วยจะเห็น: ', 'The fasting bar the patient will see: ') + (tm.glp ? `${hm(tm.solid)}, ${hm(tm.sweet)}, ${hm(tm.clear)}` : `${hm(tm.heavy)}, ${hm(tm.light)}${d.f.child ? ', ' + hm(tm.breast) : ''}, ${hm(tm.clear)}`) + ` → ${d.sched}` })}</div>` : ''}
      ${cut(d.meds) ? `<p class="small bad-t">${T(`ลิงก์บรรจุยาได้ ${INS_MAX_MEDS} รายการ — รายการที่เหลือให้เขียนเพิ่มในใบพิมพ์`, `The link holds ${INS_MAX_MEDS} medicines — write the rest on the printed sheet`)}</p>` : ''}
      ${typeof med7InsHTML === 'function' ? med7InsHTML({ ...d, meds: d.meds.slice(0, INS_MAX_MEDS) }) : ''}
      <p class="small"><a id="ins-link" href="${esc(url)}" target="_blank" rel="noopener">${T('เปิดลิงก์นี้ในแท็บใหม่ (ทดลองบนเครื่องนี้)', 'Open this link in a new tab (try it on this device)')}</a></p>
      <p class="small muted">${T('ลิงก์นี้ไม่มีชื่อหรือ HN ของผู้ป่วย และไม่มีการเก็บข้อมูลบนเซิร์ฟเวอร์ — ตัวคำแนะนำอยู่ในลิงก์เอง', 'The link carries no name or hospital number and nothing is stored on a server — the instructions are inside the link itself.')} <code>${code.length}</code></p></div></div>`;
}
function insOpen(pid, cid) {
  const d = S.insD = insDraft(pid, cid), p = pt(pid);
  const medRow = m => { const dr = DRUGS[m.i]; return `<tr><td>${esc(dr.g)} <span class="muted small">${esc(m.s)}</span></td><td>${tx(INS[m.a])}${m.a === 'stop' ? ` <span class="muted small">(${m.d} ${T('วัน', 'd')})</span>` : ''}</td></tr>`; };
  modal({ tone: 'wide', title: `${T('คำแนะนำก่อนผ่าตัดส่งถึงผู้ป่วย', 'Pre-operative instructions for the patient')} — ${esc(ptName(p))}`,
    body: `<div class="ins-form"><div class="ins-cols">
      <div><div class="rs-ins"><label class="rs-in"><span>${T('วันผ่าตัด', 'Day of surgery')}</span><input class="in" type="date" id="insf-date" data-insf value="${d.date}" min="${TODAY}"></label><label class="rs-in"><span>${T('เวลาผ่าตัดโดยประมาณ', 'Planned time of surgery')}</span><input class="in" type="time" id="insf-sched" data-insf value="${d.sched}" step="300"></label><label class="rs-in"><span>${T('เวลามาถึงโรงพยาบาล', 'Time to arrive')}</span><input class="in" type="time" id="insf-arrive" data-insf value="${d.arrive}" step="300"></label></div>
        <fieldset class="ins-fl"><legend>${T('ข้อความที่จะแสดงเพิ่ม', 'Extra lines to show')}</legend>${INS_FLAGS.map(k => `<label class="al-ck"><input type="checkbox" data-insf data-flag="${k}"${d.f[k] ? ' checked' : ''}> ${tx(INS_FLAG_L[k])}</label>`).join('')}</fieldset>
        <h4>${ico('pill')}${T('ยาของผู้ป่วยและคำสั่งที่จะแสดง', 'The patient\'s medicines and the instruction shown')}</h4>
        ${d.meds.length ? `<table class="tbl compact"><tbody>${d.meds.map(medRow).join('')}</tbody></table>` : `<p class="muted small">${T('ไม่มีรายการยาประจำในระบบ', 'No regular medicine on file')}</p>`}
        ${d.unknown.length ? `<p class="small bad-t">${T('ไม่อยู่ในตารางยาของระบบ จึงไม่อยู่ในลิงก์', 'Not in the app\'s drug table, so not in the link')}: ${d.unknown.map(esc).join(', ')}</p>` : ''}
        <p class="small muted">${T('คำสั่งของยาแต่ละรายการมาจากตารางยาในแบบประเมินก่อนผ่าตัด — แก้ที่นั่นถ้าต้องการเปลี่ยน', 'Each instruction comes from the medication table of the pre-operative assessment — change it there if needed.')}</p></div>
      <div><label class="rs-in"><span>${T('ภาษาของผู้ป่วย', 'Patient\'s language')}</span><select class="in" id="insf-lang" data-insf><option value="">${T('ให้ผู้ป่วยเลือกเอง (14 ภาษา)', 'Patient chooses (14 languages)')}</option>${PT_LANGS.map(l => `<option value="${l.c}">${esc(l.own)}${l.c === 'th' || l.c === 'en' ? '' : ' — ' + esc(T(l.th, l.en))}</option>`).join('')}</select></label>
        <div id="ins-out">${insOutHTML(d)}</div></div></div></div>`,
    actions: [{ label: T('ดูหน้าที่ผู้ป่วยจะเห็น', 'See the patient\'s page'), kind: 'ghost', fn: () => { const dd = S.insD; setTimeout(() => ptEnter({ ins: insEncode(dd), lang: dd.lang || S.lang, back: true }), 20); } },
      { label: T('พิมพ์ใบคำแนะนำ (ตามภาษาที่เลือก)', 'Print the sheet (in the chosen language)'), kind: '', fn: () => { insPrint(); return false; } },
      { label: T('บันทึกว่าให้คำแนะนำแล้ว', 'Record as given'), kind: 'pri', fn: () => { const dd = S.insD; p.insGiven = { at: `${TODAY} ${nowHM()}`, by: me(), date: dd.date, sched: dd.sched, lang: dd.lang }; addLog('ins', L(`ให้คำแนะนำก่อนผ่าตัดแก่ผู้ป่วย HN ${p.hn} (ผ่าตัด ${dd.date} ${dd.sched})`, `Pre-operative instructions given to HN ${p.hn} (surgery ${dd.date} ${dd.sched})`)); toast(T('บันทึกแล้ว', 'Recorded'), 'ok'); setTimeout(() => { S.keepScroll = true; render(); }, 20); } }] });
  setTimeout(() => { const bx = $('#modal .m-box'); if (bx) bx.scrollTop = 0; }, 50);
}
function insRead() {
  const d = S.insD; if (!d || !$('#insf-date')) return d;
  d.date = $('#insf-date').value || d.date; d.sched = $('#insf-sched').value || d.sched; d.arrive = $('#insf-arrive').value || d.arrive; d.lang = $('#insf-lang').value;
  $$('#modal [data-flag]').forEach(el => { d.f[el.dataset.flag] = el.checked; });
  return d;
}
/* printed copy: the same sheet, in the patient's language when one is chosen in the dialog, otherwise in the language of the staff screen */
function insPrintHTML(d) {
  const keep = S.plang, lang = ptLangOk(d.lang) ? d.lang : S.lang;
  ptInstall(); if (lang !== S.lang) ptLoadFont(lang);
  S.plang = lang; try { return { lang, html: insSheetHTML(d) }; } finally { S.plang = keep; }
}
function insPrint() {
  const d = insRead(), box = $('#modal .ins-form'); if (!box) return;
  let pr = $('#modal .ins-pr'); if (!pr) { pr = document.createElement('div'); pr.className = 'ins-pr al-print'; box.parentNode.appendChild(pr); }
  const o = insPrintHTML(d); pr.lang = ptTag(o.lang); pr.innerHTML = o.html; printModal();
}
document.addEventListener('change', e => { if (!e.target.closest || !e.target.closest('[data-insf]') || !S.insD) return; const out = $('#ins-out'); if (out) out.innerHTML = insOutHTML(insRead()); });
Object.assign(ACTS, { insOpen: b => insOpen(b.dataset.pid, b.dataset.cid || '') });
const insBannerBtn = (p, c) => {
  /* offered while surgery is still ahead: the case in hand is not in theatre yet — or, on a page without a case, the patient has an operation ahead or none recorded at all (clinic patients) */
  const ahead = x => ['booked', 'preop', 'ready'].includes(x.status), mine = S.db.cases.filter(x => x.pid === p.id);
  if (!c && mine.length) c = mine.find(ahead) || mine[mine.length - 1];
  if (!canGiveIns() || (c && !ahead(c))) return ''; const g = p.insGiven; return `<button class="btn sm${g ? '' : ' ghost'}" data-act="insOpen" data-pid="${p.id}" data-cid="${c ? c.id : ''}">${ico(g ? 'check' : 'send')}${g ? T('ให้คำแนะนำก่อนผ่าตัดแล้ว', 'Instructions given') : T('คำแนะนำก่อนผ่าตัดถึงผู้ป่วย', 'Instructions for the patient')}</button>`; };
