/* ===== v6 — Follow-up after surgery, reported by the patient =====
   A day-surgery patient gets a QR code or link at discharge (…/exec?q=CODE&p=PID&f=1[sbg]&l=LANG; s = spinal or epidural,
   b = nerve block, g = airway device used). Next day the patient answers a short set of questions on the phone, in any of the
   14 languages. Answers travel through the same small store as the questionnaire, marked kind 'fu'. Worrying answers put
   the patient on the "call back" list; the nurse records the call and can copy the answers into the post-operative visit.
   What counts as worrying follows the "when to call the hospital" list of the RCAT day-surgery guideline (pain not relieved,
   vomiting, no urine, bleeding through the dressing) plus anesthesia-specific points (breathing, postural headache, numbness). */
Object.assign(PT_UI, {
  fuTitle: L('ติดตามอาการหลังผ่าตัด', 'How are you after your surgery?'),
  fuIntro: L('คำถามสั้น ๆ ใช้เวลาประมาณ 2 นาที คำตอบของท่านจะส่งถึงพยาบาลวิสัญญี', 'A few short questions, about 2 minutes. Your answers go to the anesthesia nurses.'),
  fuDoneOk: L('ขอบคุณค่ะ/ครับ ทีมวิสัญญีได้รับคำตอบแล้ว หากมีอาการผิดปกติภายหลัง โทร {n}', 'Thank you. The anesthesia team has your answers. If anything worries you later, phone {n}.'),
  fuDoneCall: L('ขอบคุณค่ะ/ครับ พยาบาลจะโทรกลับหาท่าน หากอาการมากขึ้นระหว่างรอ โทร {n} หรือ 1669', 'Thank you. A nurse will phone you back. If you feel worse while waiting, phone {n} or 1669.'),
  fuUrgT: L('ต้องการความช่วยเหลือเร่งด่วน', 'You need help now'),
  fuUrg: L('อาการนี้อาจเป็นอันตราย โทร 1669 หรือไปโรงพยาบาลที่ใกล้ที่สุดทันที ไม่ต้องรอให้พยาบาลโทรกลับ', 'This can be dangerous. Call 1669 or go to the nearest hospital now. Do not wait for a nurse to call back.')
});
const fuO = (v, th, en) => ({ v, th, en });
const fuHas = (c, x) => !!(c && c.f && c.f.includes(x));
const FU_Q = [
  { id: 'fa', t: L('อาการของท่านวันนี้', 'How you are today'), q: [
    { k: 'fPain', t: 'pick', l: L('ตอนนี้ท่านปวดแผลหรือบริเวณที่ผ่าตัดมากแค่ไหน', 'How much pain do you have now at the wound or where you were operated on?'), o: [fuO('none', 'ไม่ปวด', 'No pain'), fuO('mild', 'ปวดเล็กน้อย พอทนได้', 'Mild, easy to bear'), fuO('mod', 'ปวดปานกลาง', 'Moderate'), fuO('sev', 'ปวดมาก', 'Severe')] },
    { k: 'fPainCtl', t: 'yn', l: L('ยาแก้ปวดที่ได้รับช่วยให้ปวดลดลงจนพอทนได้หรือไม่', 'Does the pain medicine you were given bring the pain down to a level you can bear?'), w: a => ['mod', 'sev'].includes(a.fPain) },
    { k: 'fNv', t: 'pick', l: L('ท่านมีอาการคลื่นไส้หรืออาเจียนหรือไม่', 'Have you felt sick or vomited?'), o: [fuO('none', 'ไม่มี', 'No'), fuO('some', 'คลื่นไส้ หรืออาเจียน 1–2 ครั้ง', 'Felt sick, or vomited once or twice'), fuO('cant', 'อาเจียนหลายครั้ง ดื่มน้ำไม่ได้', 'Vomited many times, cannot keep drinks down')] },
    { k: 'fBleed', t: 'pick', l: L('มีเลือดออกที่แผลหรือไม่', 'Is the wound bleeding?'), o: [fuO('none', 'ไม่มี', 'No'), fuO('spot', 'ซึมเล็กน้อยที่ผ้าปิดแผล', 'A small stain on the dressing'), fuO('soak', 'เลือดซึมจนชุ่มผ้าปิดแผล', 'Blood soaks through the dressing')] },
    { k: 'fFever', t: 'yn', l: L('ท่านมีไข้ (ตัวร้อน หนาวสั่น หรือวัดได้ 38 องศาเซลเซียสขึ้นไป) หรือไม่', 'Do you have a fever (feeling hot, shivering, or a temperature of 38 °C or more)?') },
    { k: 'fUrine', t: 'pick', l: L('ท่านปัสสาวะได้ตามปกติหรือไม่', 'Are you passing urine normally?'), o: [fuO('ok', 'ปกติ', 'Normally'), fuO('hard', 'ปัสสาวะลำบาก', 'With difficulty'), fuO('none', 'ยังปัสสาวะไม่ออกเลยตั้งแต่ผ่าตัด', 'Not at all since the surgery')] },
    { k: 'fDizzy', t: 'pick', l: L('ท่านง่วงซึมหรือเวียนศีรษะหรือไม่', 'Are you drowsy or dizzy?'), o: [fuO('none', 'ไม่มี', 'No'), fuO('some', 'เล็กน้อย', 'A little'), fuO('cant', 'มากจนลุกยืนไม่ได้', 'So much that I cannot stand up')] },
    { k: 'fBreath', t: 'yn', warn: 'yes', l: L('ท่านหายใจลำบาก เจ็บแน่นหน้าอก หรือหน้าและปากบวมหรือไม่', 'Do you have trouble breathing, chest pain, or swelling of the face or lips?') }] },
  { id: 'fb', t: L('หลังการระงับความรู้สึก', 'After the anesthetic'), q: [
    { k: 'fThroat', t: 'yn', l: L('ท่านเจ็บคอมากจนกลืนลำบาก หรือเสียงแหบมากหรือไม่', 'Is your throat so sore that swallowing is hard, or is your voice very hoarse?'), w: (a, c) => fuHas(c, 'g') },
    { k: 'fHead', t: 'yn', l: L('ท่านปวดศีรษะที่เป็นมากขึ้นเมื่อนั่งหรือยืน และดีขึ้นเมื่อนอนราบหรือไม่', 'Do you have a headache that gets worse when you sit or stand and better when you lie flat?'), w: (a, c) => fuHas(c, 's') },
    { k: 'fNumb', t: 'yn', l: L('บริเวณที่ได้รับยาชา (ขา แขน หรือส่วนอื่น) ยังชาหรืออ่อนแรงอยู่หรือไม่', 'Is the part that was numbed (leg, arm or elsewhere) still numb or weak?'), w: (a, c) => fuHas(c, 's') || fuHas(c, 'b') },
    { k: 'fSat', t: 'pick', l: L('ท่านพึงพอใจกับการดูแลด้านวิสัญญีมากน้อยเพียงใด', 'How satisfied are you with your anesthesia care?'), o: [fuO('good', 'พึงพอใจมาก', 'Very satisfied'), fuO('ok', 'พึงพอใจ', 'Satisfied'), fuO('bad', 'ไม่พึงพอใจ', 'Not satisfied')] },
    { k: 'fCall', t: 'yn', l: L('ท่านต้องการให้พยาบาลโทรกลับหาท่านหรือไม่', 'Would you like a nurse to phone you?') },
    { k: 'fNote', t: 'text', area: 1, opt: 1, l: L('มีเรื่องอื่นที่อยากบอกทีมวิสัญญีหรือไม่ (ไม่ตอบก็ได้)', 'Is there anything else you want to tell the anesthesia team? (optional)') }] }
];
const FU_ALL = FU_Q.flatMap(s => s.q.map(q => ({ ...q, sec: s })));
const fuVisible = (q, a, ctx) => !q.w || q.w(a, ctx);
const fuMissing = (a, ctx) => FU_ALL.filter(q => !q.opt && fuVisible(q, a, ctx) && !pqAnswered(q, a));
/* answers that need a telephone call: lv 'urgent' = tell the patient to call 1669 as well */
const FU_RULES = [
  ['fBreath', 'yes', 'urgent', L('หายใจลำบาก เจ็บหน้าอก หรือหน้าบวม', 'Trouble breathing, chest pain or facial swelling')],
  ['fPain', 'sev', 'call', L('ปวดมาก', 'Severe pain')], ['fPainCtl', 'no', 'call', L('ยาแก้ปวดไม่ช่วย', 'Pain medicine not helping')],
  ['fNv', 'cant', 'call', L('อาเจียนจนดื่มน้ำไม่ได้', 'Vomiting, cannot keep drinks down')], ['fBleed', 'soak', 'call', L('เลือดซึมชุ่มผ้าปิดแผล', 'Blood soaking through the dressing')],
  ['fFever', 'yes', 'call', L('มีไข้', 'Fever')], ['fUrine', 'none', 'call', L('ปัสสาวะไม่ออก', 'No urine since surgery')], ['fDizzy', 'cant', 'call', L('ง่วงซึม/เวียนศีรษะจนยืนไม่ได้', 'Too drowsy or dizzy to stand')],
  ['fThroat', 'yes', 'call', L('เจ็บคอมากหรือเสียงแหบมาก', 'Severe sore throat or hoarseness')], ['fHead', 'yes', 'call', L('ปวดศีรษะตามท่าทาง (สงสัย PDPH)', 'Postural headache (possible PDPH)')],
  ['fNumb', 'yes', 'call', L('ยังชาหรืออ่อนแรงบริเวณที่ได้รับยาชา', 'Still numb or weak where the block was')], ['fSat', 'bad', 'call', L('ไม่พึงพอใจ', 'Not satisfied')], ['fCall', 'yes', 'call', L('ผู้ป่วยขอให้โทรกลับ', 'Asked for a call')]
];
const fuFlags = a => FU_RULES.filter(([k, v]) => a && a[k] === v).map(([k, v, lv, l]) => ({ k, lv, l }));
const fuLevel = a => { const f = fuFlags(a); return f.some(x => x.lv === 'urgent') ? 'urgent' : f.length ? 'call' : 'ok'; };
/* patient's last page */
function fuDoneHTML() {
  const lv = fuLevel(PT.ans);
  return `<div class="pq-done${lv === 'urgent' ? ' urg' : ''}">${lv === 'urgent' ? `<div class="fu-urg" role="alert">${PICON.warn}<div><h1 tabindex="-1">${esc(pu('fuUrgT'))}</h1><p>${esc(pu('fuUrg'))}</p></div></div>` : `<div class="tick" aria-hidden="true">${PICON.ok}</div><h1 tabindex="-1">${esc(pu('doneTitle'))}</h1>`}
    <p>${esc(pu(lv === 'ok' ? 'fuDoneOk' : 'fuDoneCall', { n: INS_PHONE }))}</p>${PT.kiosk || PT.back ? '' : `<p class="muted">${esc(pu('closePage'))}</p>`}</div>`;
}
const fuDoneSpeak = () => { const lv = fuLevel(PT.ans); return (lv === 'urgent' ? [pu('fuUrgT'), pu('fuUrg')] : [pu('doneTitle')]).concat(pu(lv === 'ok' ? 'fuDoneOk' : 'fuDoneCall', { n: INS_PHONE })).map(t => ({ t })); };

/* ---------- staff side ---------- */
const fuTechFlags = c => { const i = c.intra || {}, tech = [...(i.tech || c.preop.tech || []), i.mainTech || c.preop.plan || '', i.awDevice || ''].join(' | ');
  return (/spinal|epidural|CSE/i.test(tech) ? 's' : '') + (/block|plexus|PNB/i.test(tech.replace(/spinal block/gi, '')) ? 'b' : '') + (/tube|LMA|laryngeal mask|\bGA\b/i.test(tech) ? 'g' : ''); };
const fuLink = (pid, code, f, lang) => `${baseURL()}?q=${code}&p=${pid}&f=1${f}${ptLangOk(lang) ? '&l=' + lang : ''}`;
function fuSeed(db) {
  const y = ymd(addDay(NOW, -1)), ans = o => ({ fPain: 'mild', fNv: 'none', fBleed: 'none', fFever: 'no', fUrine: 'ok', fDizzy: 'none', fBreath: 'no', fThroat: 'no', fSat: 'good', fCall: 'no', ...o });
  db.fu = {
    P7: { pid: 'P7', code: 'FUDEMO7', at: `${TODAY} 08:12`, iso: new Date(NOW.getTime() - 3600e3).toISOString(), lang: 'th', via: 'phone', cid: 'C7', f: 'g', ans: ans({}) },
    P59: { pid: 'P59', code: 'FUDEMO59', at: `${TODAY} 07:40`, iso: new Date(NOW.getTime() - 5400e3).toISOString(), lang: 'vi', via: 'phone', cid: 'C24', f: 'g',
      ans: ans({ fPain: 'sev', fPainCtl: 'no', fNv: 'cant', fSat: 'ok', fCall: 'yes', fNote: 'Đau nhiều ở vai phải, nôn 4 lần từ tối qua' }) }
  };
}
function fuMerge(rec) {
  if (!rec || !S.db || !S.db.P[rec.pid] || typeof rec.ans !== 'object') return false;
  const cur = S.db.fu[rec.pid]; if (cur && cur.iso && cur.iso >= rec.at) return false;
  const c = S.db.cases.filter(x => x.pid === rec.pid && ['ward', 'done', 'pacu'].includes(x.status)).slice(-1)[0];
  S.db.fu[rec.pid] = { pid: rec.pid, code: rec.code, iso: rec.at, at: isoLocal(rec.at), lang: ptLangOk(rec.lang) ? rec.lang : 'th', via: 'phone', cid: c ? c.id : '', f: c ? fuTechFlags(c) : '', ans: rec.ans };
  return true;
}
function onFuArrived(rec) {
  const p = S.db.P[rec.pid], lv = fuLevel(rec.ans);
  addLog('fu', L(`ได้รับแบบติดตามหลังผ่าตัดจากผู้ป่วย: ${ptName(p)} (HN ${p.hn})${lv === 'ok' ? '' : ' — ต้องโทรกลับ'}`, `Post-operative follow-up received: ${p.en} (HN ${p.hn})${lv === 'ok' ? '' : ' — call back needed'}`));
  if (MODE !== 'staff' || !S.user) return;
  toast(lv === 'ok' ? T(`ผู้ป่วยตอบแบบติดตามแล้ว: ${ptName(p)}`, `Follow-up answered: ${ptName(p)}`) : T(`ต้องโทรกลับ: ${ptName(p)}`, `Call back needed: ${ptName(p)}`), lv === 'ok' ? 'ok' : 'warn');
  if (!$('#modal').hidden && $(`#modal [data-fu-pid="${rec.pid}"]`)) closeModal();
  if ($('#modal').hidden && ['followup', 'dash'].includes(S.route.v)) { S.keepScroll = true; render(); }
}
const fuCaseOf = f => f.cid ? caseById(f.cid) : null;
const fuOpText = f => { const c = fuCaseOf(f); return c ? `${c.preop.op || c.surgeonOp} · ${fmtDate(c.date)}` : f.op ? `${f.op} · ${fmtDate(f.date)}` : ''; };
/* day-surgery cases that went home and have not answered yet */
const fuPending = () => S.db.cases.filter(c => isODS(c) && ['ward', 'done'].includes(c.status) && !S.db.fu[c.pid] && c.date >= ymd(addDay(NOW, -3)));
const fuNeedCall = () => Object.values(S.db.fu).filter(f => fuLevel(f.ans) !== 'ok' && !f.call);
function fuAnswersHTML(f) {
  const ctx = { f: f.f || '' };
  return `<table class="tbl ro pqans"><tbody>${FU_ALL.filter(q => fuVisible(q, f.ans, ctx) && pqAnswered(q, f.ans)).map(q => { const v = f.ans[q.k], o = (q.t === 'yn' ? PQ_YN : q.o || []).find(x => x.v === v), bad = FU_RULES.some(([k, vv]) => k === q.k && vv === v); return `<tr><td>${esc(T(q.l.th, q.l.en))}</td><td class="${bad ? 'abn' : ''}">${esc(o ? T(o.th, o.en) : v)}</td></tr>`; }).join('')}</tbody></table>`;
}
function fuCardHTML(f) {
  const p = pt(f.pid), fl = fuFlags(f.ans), lv = fuLevel(f.ans), c = fuCaseOf(f), can = isAnes();
  return `<article class="fu-card ${lv}${f.call ? ' called' : ''}" data-fu="${f.pid}"><header><div><b>${esc(ptName(p))}</b> <span class="muted small">HN ${p.hn} <span class="sep"></span> ${sexL(p.sex)} ${ageText(p.dob)}</span><br><span class="small">${esc(fuOpText(f))}</span></div>
      <span class="fu-st ${lv}">${ico(lv === 'ok' ? 'check' : lv === 'urgent' ? 'alert' : 'call')}${f.call ? T('โทรแล้ว', 'Called') : lv === 'ok' ? T('ไม่มีอาการน่ากังวล', 'Nothing worrying') : lv === 'urgent' ? T('ด่วน — โทรทันที', 'Urgent — call now') : T('ต้องโทรกลับ', 'Call back')}</span></header>
    ${fl.length ? `<ul class="fu-flags">${fl.map(x => `<li class="${x.lv}">${ico(x.lv === 'urgent' ? 'alert' : 'dot')}${esc(tx(x.l))}</li>`).join('')}</ul>` : ''}
    ${f.ans.fNote ? `<p class="fu-note"><span class="muted small">${T('ผู้ป่วยเขียนว่า', 'The patient wrote')}:</span> <span lang="${ptTag(f.lang)}">${esc(f.ans.fNote)}</span></p>` : ''}
    <p class="small muted">${T('ตอบเมื่อ', 'Answered')} ${fmtDT(f.at)} <span class="sep"></span> <span class="pqlang">${flagSVG((PT_LANG[f.lang] || PT_LANG.th).flag)} ${esc(ptLangName(f.lang))}</span></p>
    ${f.call ? `<p class="fu-call">${ico('call')}<span><b>${fmtDT(f.call.at)}</b> ${esc(f.call.by)} — ${esc(tx(FU_OUT[f.call.out]))}${f.call.note ? `: ${esc(f.call.note)}` : ''}</span></p>` : ''}
    <details><summary>${T('ดูคำตอบทั้งหมด', 'All answers')}</summary><div class="tblwrap">${fuAnswersHTML(f)}</div></details>
    ${can ? `<div class="btnrow">${f.call ? '' : `<button class="btn sm ${lv === 'ok' ? '' : 'pri'}" data-act="fuCall" data-pid="${f.pid}">${ico('call')}${T('บันทึกการโทร', 'Record the call')}</button>`}${c && !c.sign.postop && !f.imp ? `<button class="btn sm" data-act="fuImport" data-pid="${f.pid}">${ico('download')}${T('คัดลอกลงบันทึกเยี่ยมหลังผ่าตัด', 'Copy into the post-operative visit')}</button>` : ''}${f.imp ? `<span class="pill ok">${ico('check')}${T('คัดลอกลงบันทึกเยี่ยมแล้ว', 'Copied to the visit record')}</span>` : ''}${c ? `<button class="btn sm ghost" data-go="case" data-id="${c.id}" data-tab="postop">${ico('eye')}${T('เปิดบันทึกผู้ป่วย', 'Open the record')}</button>` : ''}</div>` : ''}</article>`;
}
const FU_OUT = { advice: L('ให้คำแนะนำทางโทรศัพท์ อาการดีขึ้น/ดูแลต่อที่บ้านได้', 'Advice by phone; can stay at home'), come: L('นัดให้มาตรวจที่โรงพยาบาล', 'Asked to come to the hospital'), er: L('ให้ไปห้องฉุกเฉินทันที', 'Sent to the emergency department'), none: L('โทรไม่ติด — จะโทรซ้ำ', 'No answer — will call again') };
V.followup = q => {
  const all = Object.values(S.db.fu).sort((a, b) => a.iso < b.iso ? 1 : -1), need = all.filter(f => fuLevel(f.ans) !== 'ok' && !f.call).sort((a, b) => (fuLevel(b.ans) === 'urgent') - (fuLevel(a.ans) === 'urgent')), okl = all.filter(f => fuLevel(f.ans) === 'ok' && !f.call), called = all.filter(f => f.call), pend = fuPending();
  const tabs = [['need', T('ต้องโทรกลับ', 'Call back'), need.length, 'call'], ['ok', T('ตอบแล้ว ไม่มีอาการน่ากังวล', 'Answered, nothing worrying'), okl.length, 'check'], ['called', T('โทรแล้ว', 'Called'), called.length, 'history'], ['pend', T('ยังไม่ตอบ', 'Not answered yet'), pend.length, 'timer']], tab = q.tab || (need.length ? 'need' : okl.length ? 'ok' : 'pend');
  const list = tab === 'need' ? need : tab === 'ok' ? okl : tab === 'called' ? called : [];
  return `${pageHead(T('ติดตามอาการหลังผ่าตัดโดยผู้ป่วย', 'Post-operative follow-up by the patient'), T('ผู้ป่วยผ่าตัดแบบวันเดียวกลับตอบคำถามสั้น ๆ จากโทรศัพท์ในวันรุ่งขึ้น คำตอบที่น่ากังวลจะขึ้นรายการ "ต้องโทรกลับ"', 'Day-surgery patients answer a few questions on their phone the next day. Worrying answers go to the "call back" list.'), `<button class="btn" data-act="fuRefresh">${ico('refresh')} ${T('ดึงคำตอบล่าสุด', 'Fetch latest answers')}</button>`)}
    <div class="tabs" role="tablist">${tabs.map(([k, l, n, ic]) => `<button class="tab ${tab === k ? 'on' : ''}" role="tab" aria-selected="${tab === k}" data-go="followup" data-tab="${k}">${ico(ic)}${l} <em class="rs-n${k === 'need' && n ? ' bad' : ''}">${n}</em></button>`).join('')}</div>
    ${tab === 'pend' ? (pend.length ? `<div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('การผ่าตัด', 'Operation')}</th><th>${T('กลับบ้าน', 'Went home')}</th><th></th></tr></thead><tbody>${pend.map(c => { const p = pt(c.pid); return `<tr><td><b>${esc(ptName(p))}</b><br><span class="muted small">HN ${p.hn}</span></td><td>${esc(c.preop.op || c.surgeonOp)}</td><td>${fmtDate(c.date)} ${esc(c.pacu.dcTime || '')}</td><td class="nowrap">${isAnes() ? `<button class="btn sm" data-act="fuQR" data-pid="${p.id}" data-cid="${c.id}">${ico('qr')}${T('QR / ลิงก์ติดตามอาการ', 'Follow-up QR / link')}</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="empty-msg">${T('ไม่มีผู้ป่วยผ่าตัดแบบวันเดียวกลับที่ยังไม่ตอบ', 'No day-surgery patient is waiting to answer')}</p>`)
      : list.length ? `<div class="fu-list">${list.map(fuCardHTML).join('')}</div>` : `<p class="empty-msg">${T('ไม่มีรายการ', 'Nothing here')}</p>`}
    <p class="muted small">${T('ตรวจคำตอบใหม่ล่าสุด', 'Last checked for new answers')}: ${SYNC.last || '—'}${SYNC.err ? ` <span class="bad-t">${ico('alert')} ${T('เชื่อมต่อที่เก็บคำตอบไม่ได้', 'Could not reach the answer store')}</span>` : ''} <span class="sep"></span> ${T('ระบบต้นแบบ: คำตอบเดินทางผ่านที่เก็บกลางชั่วคราวเดียวกับแบบสอบถามก่อนผ่าตัด (เก็บ 24 ชั่วโมง) — ห้ามใช้กับข้อมูลผู้ป่วยจริง เกณฑ์ "ต้องโทรกลับ" อิงรายการอาการที่ต้องติดต่อโรงพยาบาลของแนวทาง ODS ราชวิทยาลัยวิสัญญีแพทย์ฯ พ.ศ. 2564 และอาการเฉพาะทางวิสัญญี', 'Prototype: answers travel through the same temporary store as the pre-operative questionnaire (kept 24 hours) — never use real patient data. "Call back" follows the when-to-contact list of the RCAT day-surgery guideline (2021) plus anesthesia-specific symptoms.')}</p>`;
};
Object.assign(ACTS, {
  /* the page also checks by itself every 45 seconds; this button is for "the patient says they have just sent it" */
  fuRefresh: async b => { b.disabled = true; const n = await pqSync(); toast(SYNC.err ? T('เชื่อมต่อที่เก็บคำตอบไม่ได้', 'Could not reach the answer store') : n ? T(`ได้รับคำตอบใหม่ ${n} ชุด`, `${n} new answer${n > 1 ? 's' : ''} received`) : T('ไม่มีคำตอบใหม่', 'No new answers'), SYNC.err ? 'warn' : ''); S.keepScroll = true; render(); },
  fuQR: b => {
    const pid = b.dataset.pid, c = caseById(b.dataset.cid), p = pt(pid), code = pqCode(), f = c ? fuTechFlags(c) : '', url = fuLink(pid, code, f);
    modal({ title: T('QR ติดตามอาการหลังผ่าตัด', 'Follow-up QR code'), body: `<div class="qrwrap" data-fu-pid="${pid}"><div class="qrbox" id="fu-qr">${qrSVG(url)}</div><div><p><b>${esc(ptName(p))}</b> <span class="muted small">HN ${p.hn}</span></p>
        <label class="fl" for="fu-lang">${T('ภาษาของผู้ป่วย', 'Patient\'s language')}</label><select class="in" id="fu-lang" data-pid="${pid}" data-code="${code}" data-f="${f}"><option value="">${T('ให้ผู้ป่วยเลือกเอง (14 ภาษา)', 'Patient chooses (14 languages)')}</option>${PT_LANGS.map(l => `<option value="${l.c}">${esc(l.own)}${l.c === 'th' || l.c === 'en' ? '' : ' — ' + esc(T(l.th, l.en))}</option>`).join('')}</select>
        <ol class="small"><li>${T('ให้ผู้ป่วยสแกนหรือบันทึกลิงก์ไว้ก่อนกลับบ้าน', 'The patient scans it or saves the link before going home')}</li><li>${T('วันรุ่งขึ้น ผู้ป่วยยืนยันปีเกิดแล้วตอบคำถาม (ประมาณ 2 นาที)', 'Next day they confirm the year of birth and answer (about 2 minutes)')}</li><li>${T('คำตอบที่น่ากังวลจะขึ้นรายการ "ต้องโทรกลับ"', 'Worrying answers go to the "call back" list')}</li></ol>
        <p class="small"><a id="fu-link" href="${esc(url)}" target="_blank" rel="noopener">${T('เปิดลิงก์นี้ในแท็บใหม่ (ทดลองบนเครื่องนี้)', 'Open this link in a new tab (try it on this device)')}</a></p></div></div>`, actions: [{ label: T('ปิด', 'Close') }] });
    addLog('fu', L(`ออก QR ติดตามอาการหลังผ่าตัดให้ ${p.hn}`, `Issued a follow-up QR for ${p.hn}`));
  },
  fuCall: b => { const f = S.db.fu[b.dataset.pid], p = pt(f.pid);
    modal({ title: `${T('บันทึกการโทรกลับ', 'Record the call')} — ${esc(ptName(p))}`, body: `<label class="rs-in wide"><span>${T('ผลการโทร', 'Outcome')}</span><select class="in" id="fuc-out">${Object.entries(FU_OUT).map(([k, l]) => `<option value="${k}">${esc(tx(l))}</option>`).join('')}</select></label><label class="rs-in wide"><span>${T('บันทึก', 'Note')}</span><textarea class="in" id="fuc-note" rows="3"></textarea></label>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึกการโทร', 'Save the call'), kind: 'pri', fn: () => { const out = $('#fuc-out').value; if (out === 'none') { f.tries = (f.tries || 0) + 1; toast(T('บันทึกแล้ว — ยังอยู่ในรายการต้องโทรกลับ', 'Saved — still on the call-back list'), 'warn'); } else { f.call = { at: `${TODAY} ${nowHM()}`, by: me(), out, note: $('#fuc-note').value.trim() }; toast(T('บันทึกการโทรแล้ว', 'Call recorded'), 'ok'); } addLog('fu', L(`โทรติดตามผู้ป่วย HN ${p.hn}: ${FU_OUT[out].th}`, `Follow-up call to HN ${p.hn}: ${FU_OUT[out].en}`)); setTimeout(() => { S.keepScroll = true; render(); }, 20); } }] }); },
  /* answers → post-operative visit record of the case (left unsigned for the nurse to check and sign) */
  fuImport: b => { const f = S.db.fu[b.dataset.pid], c = fuCaseOf(f); if (!c) return; const a = f.ans, po = c.postop = c.postop || {}, nrs = { none: 0, mild: 2, mod: 5, sev: 8 }[a.fPain];
    const comps = [a.fNv && a.fNv !== 'none' ? 'PONV' : '', a.fUrine === 'none' ? 'Urinary retention' : '', a.fThroat === 'yes' ? 'Sore throat' : '', a.fHead === 'yes' ? 'Post-dural puncture headache' : '', a.fNumb === 'yes' ? 'Prolonged motor block' : ''].filter(Boolean);
    Object.assign(po, { vDate: TODAY, vTime: nowHM(), vType: 'phone', visitor: me(), nrsRest: nrs, nrsMove: nrs == null ? undefined : Math.min(10, nrs + 2), painSat: a.fPainCtl === 'no' ? 'poor' : 'good', comps: comps.length ? comps : ['None'], sat: { good: '5', ok: '4', bad: '2' }[a.fSat] });
    f.imp = { at: `${TODAY} ${nowHM()}`, by: me() }; addLog('fu', L(`คัดลอกคำตอบติดตามอาการลงบันทึกเยี่ยมหลังผ่าตัด ${c.id}`, `Follow-up answers copied to the post-operative visit of ${c.id}`)); toast(T('คัดลอกแล้ว — ตรวจสอบและลงนามในบันทึกเยี่ยมหลังผ่าตัด', 'Copied — check and sign the post-operative visit'), 'ok'); go_('case', { id: c.id, tab: 'postop' }); }
});
document.addEventListener('change', e => { const el = e.target; if (el.id !== 'fu-lang') return; const url = fuLink(el.dataset.pid, el.dataset.code, el.dataset.f, el.value); $('#fu-qr').innerHTML = qrSVG(url); $('#fu-link').href = url; });
PQ_POLL_VIEWS.push('followup', 'dash');
