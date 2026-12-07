/* ===== v4 — Pre-op clinic (OPD/ODS) worklist, clinic visit with the patient's own questionnaire, questionnaire list, QR dialog ===== */
const pacConsult = a => a.cid ? S.db.consults.find(x => x.id === a.cid) : null;
function pacCtx(a) {
  /* problems already recorded for this patient — in the linked request, or in an existing pre-op record — count towards the preliminary ASA */
  const c = pacConsult(a), q = c ? c.req || {} : {}, cs = S.db.cases.find(x => x.pid === a.pid), pre = (cs && cs.preop) || {};
  const fromCase = Object.keys(LISTS.ros).flatMap(k => pre['ros_' + k] || []).filter(x => !['Normal', 'LMP'].includes(x));
  return { p: pt(a.pid), proc: a.proc || q.proc || guessProc(a.op), sRisk: q.sRisk, special: q.special || a.special || [], urgency: q.urgency, ods: a.ods === 'yes', asaEst: q.asaEst, comorbid: [...new Set([...(q.comorbid || []), ...fromCase])], bw: q.bw || pre.bw, ht: q.ht || pre.ht };
}
const pacHasData = a => !isEmpty(pacAns(a)) || !!pacConsult(a) || pacCtx(a).comorbid.length > 0;
function pacAns(a) { const pq = S.db.pq[a.pid], c = pacConsult(a); return (pq ? pq.ans : c && c.scr ? c.scr.ans : null) || {}; }
function pacObj(a) { const c = pacConsult(a); return a.obj || (c && c.scr ? c.scr.obj : null) || {}; }
const pacTri = a => triageEval(pacAns(a), pacObj(a), pacCtx(a));
/* 'tbd' = nothing to triage on yet (no questionnaire, no request, no recorded problems) */
const pacRoute = a => (a.ovr && a.ovr.route) || (pacConsult(a) ? consultRoute(pacConsult(a)) : pacTri(a).route === 'md' ? 'md' : pacHasData(a) ? 'na' : 'tbd');
const pacCanEdit = a => S.role === 'staff' || S.role === 'resident' || (['cnra', 'student'].includes(S.role) && pacRoute(a) !== 'md');

function pqStatusHTML(pid, ctx) {
  const pq = S.db.pq[pid];
  if (!pq) return `<span class="st mute">${T('ยังไม่ตอบ', 'Not answered')}</span>`;
  const ev = scrEval(pq.ans, null, ctx || { p: pt(pid) });
  return `<span class="st ok">${T('ตอบแล้ว', 'Answered')}</span> <span class="muted small">${fmtDT(pq.at)}</span>${ev.force.length ? ` <span class="pill bad" title="${T('ข้อบ่งชี้ปรึกษาอายุรแพทย์', 'Internist triggers')}">${ev.force.length}</span>` : ''}${pq.rev ? ` <span class="pill ok">${T('ทบทวนแล้ว', 'reviewed')}</span>` : ''}`;
}
const pqBtns = (pid, ods, sm) => `<div class="btnrow"><button class="btn ${sm ? 'sm' : ''}" data-act="pqQR" data-pid="${pid}" data-ods="${ods ? 1 : 0}">${ico('qr')} ${T('QR code ให้ผู้ป่วยตอบเอง', 'QR code for the patient')}</button><button class="btn ghost ${sm ? 'sm' : ''}" data-act="pqKiosk" data-pid="${pid}" data-ods="${ods ? 1 : 0}">${ico('phone')} ${T('ตอบบนเครื่องนี้', 'Answer on this device')}</button><button class="btn ghost ${sm ? 'sm' : ''}" data-act="pqRefresh">${T('ดึงคำตอบล่าสุด', 'Fetch latest answers')}</button></div>`;
function pqPanelHTML(pid, ctx) {
  const pq = S.db.pq[pid], ods = !!(ctx && ctx.ods), staff = isAnes() || S.role === 'surgeon';
  if (!pq) return `<section class="card pq none"><header class="sec-h"><h3>${T('แบบสอบถามที่ผู้ป่วยตอบเอง', 'Patient\'s own questionnaire')}</h3><span class="st mute">${T('ยังไม่ตอบ', 'Not answered')}</span></header>
    <p class="muted">${T('ผู้ป่วยยังไม่ได้ตอบแบบสอบถาม ให้ผู้ป่วยสแกน QR code ด้วยมือถือของตนเอง หรือใช้เครื่องของคลินิก', 'The patient has not answered yet. Let them scan the QR code with their own phone, or use a clinic device.')}</p>${staff ? pqBtns(pid, ods) : ''}</section>`;
  const ev = scrEval(pq.ans, null, ctx || { p: pt(pid) });
  return `<section class="card pq"><header class="sec-h"><h3>${T('แบบสอบถามที่ผู้ป่วยตอบเอง', 'Patient\'s own questionnaire')}</h3><span class="st ok">${T('ตอบแล้ว', 'Answered')}</span></header>
    <p class="small muted">${fmtDT(pq.at)} <span class="sep"></span> ${pq.via === 'kiosk' ? T('ตอบบนเครื่องของคลินิก', 'answered on a clinic device') : T('ตอบจากมือถือของผู้ป่วย (ระบบแยก)', 'answered on the patient\'s phone (separate system)')} <span class="sep"></span> <span class="pqlang">${flagSVG((PT_LANG[pq.lang] || PT_LANG.th).flag)} ${T('ภาษา', 'Language')}: ${esc(ptLangName(pq.lang || 'th'))}</span>${pq.code ? ` <span class="sep"></span> ${T('รหัส', 'code')} ${esc(pq.code)}` : ''}${pq.rev ? ` <span class="sep"></span> <span class="ok-t">${T('ทบทวนกับผู้ป่วยแล้วโดย', 'reviewed with the patient by')} ${esc(pq.rev.by)} (${fmtDT(pq.rev.at)})</span>` : ''}</p>
    ${!ev.complete ? `<p class="bad-t small">${T(`ยังตอบไม่ครบ ${ev.missing.length} ข้อ`, `${ev.missing.length} question${ev.missing.length > 1 ? 's' : ''} not answered`)}</p>` : ''}
    ${notesHTML(ev)}
    <p class="small"><b>STOP-BANG</b> ${ev.stop.score}<span class="muted">/8 (${T('ยังไม่รวมรอบคอ', 'neck not yet measured')})</span>${ev.dasi.done ? ` <span class="sep"></span> <b>DASI</b> ${ev.dasi.score.toFixed(1)}` : ''}${ev.bmi ? ` <span class="sep"></span> <b>BMI</b> ${ev.bmi}` : ''}${pq.ans.stairs ? ` <span class="sep"></span> ${T('ขึ้นบันได 2 ชั้น', 'Two flights of stairs')}: ${esc(pqLabel(PQ_ALL.find(q => q.k === 'stairs'), pq.ans.stairs))}` : ''}</p>
    ${ev.med.length ? `<p class="ds-h">${T('ข้อบ่งชี้ปรึกษาอายุรแพทย์ (จากคำตอบของผู้ป่วย)', 'Internist triggers (from the patient\'s answers)')}</p>${medListHTML(ev.med)}` : ''}
    ${pq.lang && !['th', 'en'].includes(pq.lang) ? `<p class="small muted">${T(`ผู้ป่วยตอบเป็นภาษา${(PT_LANG[pq.lang] || PT_LANG.th).th}: คำตอบแบบเลือกแสดงเป็นภาษาไทย ส่วนข้อความที่ผู้ป่วยพิมพ์เองแสดงตามที่พิมพ์`, `Answered in ${(PT_LANG[pq.lang] || PT_LANG.th).en}: choices are shown in English; text the patient typed is shown as typed`)}</p>` : ''}
    <details><summary>${T('ดูคำตอบทั้งหมด', 'All answers')}</summary><div class="tblwrap"><table class="tbl ro pqans"><tbody>${pqAnswersHTML(pq.ans, ctx || { p: pt(pid) })}</tbody></table></div></details>
    ${isAnes() ? `<div class="btnrow">${pq.rev ? '' : `<button class="btn sm pri" data-act="pqReview" data-pid="${pid}">${T('ทบทวนคำตอบกับผู้ป่วยแล้ว', 'Answers reviewed with the patient')}</button>`}<button class="btn sm ghost" data-act="pqQR" data-pid="${pid}" data-ods="${ods ? 1 : 0}">${ico('qr')} ${T('ให้ตอบใหม่', 'Ask again')}</button></div>` : ''}</section>`;
}

/* ---------- pre-op clinic worklist ---------- */
V.preOpd = p => {
  const list = S.db.pac.slice().sort((a, b) => a.time.localeCompare(b.time));
  const row = a => {
    const route = pacRoute(a), c = pacConsult(a), ctx = pacCtx(a);
    return `<tr><td><b>${a.time}</b></td><td><a href="#" class="rowlink" data-go="pacItem" data-id="${a.id}">${pName(a.pid)}</a></td><td>${esc(a.op)}${a.ods === 'yes' ? ' <span class="pill">ODS</span>' : ''}${c ? `<br><span class="muted small">${T('จากคำขอ', 'from request')} ${c.id} · ${esc(c.from || '')}</span>` : ''}</td>
      <td>${pqStatusHTML(a.pid, ctx)}</td><td>${routePill(route, true)}</td><td>${a.status === 'seen' ? `<span class="st ok">${T('ตรวจแล้ว', 'Seen')}</span>` : `<span class="st warn">${T('รอตรวจ', 'Waiting')}</span>`}</td>
      <td class="acts"><button class="btn sm" data-go="pacItem" data-id="${a.id}">${T('เปิด', 'Open')}</button>${S.db.pq[a.pid] || !isAnes() ? '' : ` <button class="btn sm ghost" data-act="pqQR" data-pid="${a.pid}" data-ods="${a.ods === 'yes' ? 1 : 0}" aria-label="QR">${ico('qr')} QR</button>`}</td></tr>`;
  };
  return `${pageHead(T('คลินิกก่อนผ่าตัด — ผู้ป่วยนอก (OPD / ODS)', 'Pre-op clinic — outpatients (OPD / ODS)'), T('ผู้ป่วยตอบแบบสอบถามเองก่อนพบทีมวิสัญญี ระบบคัดแยกว่าวิสัญญีพยาบาลหรือวิสัญญีแพทย์เป็นผู้ประเมิน', 'Patients answer the questionnaire themselves before the visit; triage decides whether a nurse anesthetist or an anesthesiologist assesses.'), `<button class="btn" data-act="pqRefresh">${T('ดึงคำตอบล่าสุด', 'Fetch latest answers')}</button>`)}
    <section class="blk"><h2>${T('นัดคลินิกวันนี้', 'Today\'s clinic appointments')} <span class="sec-count">${list.length}</span></h2>
      <div class="tblwrap"><table class="tbl list pre"><thead><tr><th>${T('เวลา', 'Time')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('การผ่าตัด', 'Planned operation')}</th><th>${T('แบบสอบถามผู้ป่วย', 'Questionnaire')}</th><th>${T('ผู้ประเมิน', 'Assessor')}</th><th>${T('สถานะ', 'Status')}</th><th></th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div></section>
    <section class="blk"><h2>${T('คำขอปรึกษาจาก OPD', 'Consultation requests from OPD')}</h2>${anesList('opd', 'preOpd', p)}</section>`;
};
V.pac = p => V.preOpd(p || {});

/* ---------- clinic visit ---------- */
V.pacItem = p => {
  const a = S.db.pac.find(x => x.id === p.id); if (!a) return `<p class="empty-msg">${T('ไม่พบนัดนี้', 'Appointment not found')}</p>`;
  const pat = pt(a.pid), c = pacConsult(a), ctx = pacCtx(a), tr = pacTri(a), route = pacRoute(a), can = pacCanEdit(a);
  if (a.rec.ods == null) a.rec.ods = a.ods;
  const cs = S.db.cases.find(x => x.pid === a.pid);
  const f = formHTML(SCHEMA.pac, a.rec, { p: pat }, { id: 'pac-' + a.id, ro: !can });
  const ovr = a.ovr ? `${a.ovr.esc ? T('ส่งต่อวิสัญญีแพทย์โดย', 'Escalated to an anesthesiologist by') : T('ปรับเส้นทางโดย', 'Route changed by')} ${esc(a.ovr.by)} (${fmtDT(a.ovr.at)}) — ${esc(a.ovr.reason || '')}` : '';
  return `<div class="crumbs"><a href="#" data-go="preOpd">${T('คลินิกก่อนผ่าตัด (OPD/ODS)', 'Pre-op clinic (OPD/ODS)')}</a><span>/</span>${a.time} ${routePill(route, true)}</div>${patientBanner(pat, null)}
    <div class="callout">${T('การผ่าตัดที่วางแผน', 'Planned operation')}: <b>${esc(a.op)}</b> ${c ? `<button class="btn sm ghost" data-go="consult" data-id="${c.id}">${T('เปิดคำขอปรึกษา', 'Open the request')} ${c.id}</button>` : ''} ${cs ? `<button class="btn sm ghost" data-go="case" data-id="${cs.id}" data-tab="preop">${T('เปิดแบบประเมินก่อนผ่าตัดฉบับเต็ม', 'Open full pre-op form')}</button>` : `<span class="muted small">${T('ยังไม่มีการจองผ่าตัดในระบบ บันทึกรายละเอียดในแบบประเมินนี้', 'No OR booking yet — record findings here.')}</span>`}</div>
    <div class="ws"><div class="ws-main">
      ${pqPanelHTML(a.pid, ctx)}
      ${route === 'tbd' ? `<div class="ds warn"><p class="ds-h">${T('ยังไม่ได้คัดกรอง', 'Not screened yet')}</p><p class="small">${T('ให้ผู้ป่วยตอบแบบสอบถามก่อน ระบบจึงจะคัดแยกได้ว่าวิสัญญีพยาบาลหรือวิสัญญีแพทย์เป็นผู้ประเมิน', 'Let the patient answer the questionnaire first; the system can then decide whether a nurse anesthetist or an anesthesiologist assesses.')}</p></div>`
        : triageHTML({ ...tr, route, why: route === 'md' && !tr.why.length ? [{ id: 'ovr', l: L('ปรับเส้นทางด้วยดุลยพินิจ', 'Route changed by clinical judgement'), src: SRC.user }] : tr.why }, { note: ovr })}
      ${isAnes() && !can ? `<div class="ds bad"><p class="small"><b>${T('ผู้ป่วยรายนี้ต้องประเมินโดยวิสัญญีแพทย์', 'This patient must be assessed by an anesthesiologist')}</b> — ${T('บัญชีนี้เปิดดูได้อย่างเดียว', 'this account can only view')}</p></div>` : ''}
      ${isAnes() && S.db.pq[a.pid] && can ? `<p><button class="btn sm" data-act="pqImport" data-id="${a.id}">${T('นำคำตอบ STOP-BANG จากแบบสอบถามเข้าแบบประเมิน', 'Copy the STOP-BANG answers into the assessment')}</button></p>` : ''}
      ${f}</div><aside class="ws-side"><div id="toc-slot" data-for="pac-${a.id}">${tocHTML(FI['pac-' + a.id])}</div></aside></div>
    <div class="abar"><span class="savestate"></span><div class="abar-r">${can && ['cnra', 'student'].includes(S.role) ? `<button class="btn" data-act="pacEscalate" data-id="${a.id}">${T('ส่งต่อวิสัญญีแพทย์', 'Escalate to an anesthesiologist')}</button>` : ''}${S.role === 'staff' ? `<button class="btn ghost" data-act="pacOverride" data-id="${a.id}">${T('เปลี่ยนเส้นทาง', 'Change route')}</button>` : ''}${typeof adv8Btn === 'function' ? adv8Btn(a.pid, { a: a.id, cls: a.status === 'seen' ? 'pri' : 'ghost' }) : ''}${can ? `<button class="btn pri" data-act="pacDone" data-id="${a.id}">${T('บันทึกผลการประเมิน', 'Save assessment')}</button>` : ''}</div></div>`;
};

/* ---------- all patient questionnaires ---------- */
V.pqList = () => {
  const ids = [...new Set([...S.db.pac.map(a => a.pid), ...S.db.consults.filter(c => c.src === 'opd').map(c => c.pid), ...Object.keys(S.db.pq)])];
  const where = pid => { const a = S.db.pac.find(x => x.pid === pid), c = S.db.consults.find(x => x.pid === pid && x.src === 'opd'); return a ? `${T('นัดคลินิก', 'Clinic')} ${a.time}` : c ? `${T('คำขอ', 'Request')} ${c.id}` : '—'; };
  const rows = ids.map(pid => { const pq = S.db.pq[pid], a = S.db.pac.find(x => x.pid === pid), ods = a && a.ods === 'yes';
    return `<tr><td>${pName(pid)}</td><td>${where(pid)}</td><td>${pqStatusHTML(pid, a ? pacCtx(a) : null)}</td><td>${pq ? (pq.via === 'kiosk' ? T('เครื่องของคลินิก', 'Clinic device') : T('มือถือผู้ป่วย', 'Patient\'s phone')) : '—'}</td>
      <td class="acts">${pq ? `<button class="btn sm" data-act="pqView" data-pid="${pid}">${T('ดูคำตอบ', 'View answers')}</button>` : ''}${isAnes() ? ` <button class="btn sm ghost" data-act="pqQR" data-pid="${pid}" data-ods="${ods ? 1 : 0}">${ico('qr')} QR</button>` : ''}</td></tr>`; }).join('');
  return `${pageHead(T('แบบสอบถามที่ผู้ป่วยตอบเอง', 'Patient-completed questionnaires'), T('ผู้ป่วยตอบในระบบแยก (มือถือของผู้ป่วยหรือเครื่องของคลินิก) แล้วผลเชื่อมเข้าหน้าจอนี้', 'Patients answer in a separate system (their own phone or a clinic device); the result is linked into this screen.'), `<button class="btn" data-act="pqRefresh">${T('ดึงคำตอบล่าสุด', 'Fetch latest answers')}</button>`)}
    <div class="callout">${STORE.mode === 'server' ? T('เชื่อมต่อที่เก็บกลาง: คำตอบจากเครื่องอื่นจะเข้ามาเองภายในไม่กี่วินาทีเมื่อเปิดหน้าต่าง QR ค้างไว้ หรือภายในประมาณ 1 นาทีในหน้ารายการ (เก็บ 24 ชั่วโมง ห้ามใช้ข้อมูลจริง)', 'Connected to the shared store: answers from another device arrive within seconds while the QR dialog is open, or within about a minute on list pages (kept 24 hours; never use real data).') : T('โหมดทดสอบในเครื่อง: คำตอบเก็บในเบราว์เซอร์นี้', 'Local test mode: answers stay in this browser.')}</div>
    <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('ที่มา', 'From')}</th><th>${T('สถานะ', 'Status')}</th><th>${T('ช่องทาง', 'Channel')}</th><th></th></tr></thead><tbody>${rows || `<tr class="empty"><td colspan="5">${T('ยังไม่มีรายการ', 'Nothing yet')}</td></tr>`}</tbody></table></div>`;
};

/* on a new request the day-surgery flag follows what the surgeon has ticked so far */
const pqOds = b => S.route.v === 'consultNew' && S.draftConsult ? S.draftConsult.req.setting === 'ods' : b.dataset.ods === '1';
Object.assign(ACTS, {
  pqQR: b => {
    const pid = b.dataset.pid, ods = pqOds(b), p = pt(pid), code = pqCode(), url = pqLink(pid, code, ods);
    modal({ title: T('QR code สำหรับผู้ป่วย', 'QR code for the patient'),
      body: `<div class="qrwrap" data-qr-pid="${pid}"><div class="qrbox" id="qr-box">${qrSVG(url)}</div><div><p><b>${esc(ptName(p))}</b> <span class="muted small">HN ${p.hn}</span></p>
        <label class="fl" for="qr-lang">${T('ภาษาของแบบสอบถาม', 'Questionnaire language')}</label>
        <select class="in" id="qr-lang" data-pid="${pid}" data-code="${code}" data-ods="${ods ? 1 : 0}"><option value="">${T('ให้ผู้ป่วยเลือกเอง (14 ภาษา พร้อมธงชาติ)', 'Patient chooses (14 languages, with flags)')}</option>${PT_LANGS.map(l => `<option value="${l.c}">${esc(l.own)}${l.c === 'th' || l.c === 'en' ? '' : ' — ' + esc(T(l.th, l.en))}</option>`).join('')}</select>
        <ol class="small"><li>${T('ให้ผู้ป่วยสแกนด้วยกล้องมือถือ', 'The patient scans it with the phone camera')}</li><li>${T('ผู้ป่วยยืนยันปีเกิด แล้วตอบแบบสอบถาม', 'They confirm the year of birth and answer')}</li><li>${T('เมื่อกดส่ง คำตอบจะขึ้นที่หน้าจอนี้เอง', 'When they press send, the answers appear here')}</li></ol>
        <p class="small">${T('รหัส', 'Code')}: <code class="big">${code}</code></p>
        <p class="small"><a id="qr-link" href="${esc(url)}" target="_blank" rel="noopener">${T('เปิดลิงก์นี้ในแท็บใหม่ (ทดลองบนเครื่องนี้)', 'Open this link in a new tab (try it on this device)')}</a></p>
        <p id="pq-wait" class="waitline" role="status"><i></i>${T('กำลังรอคำตอบจากผู้ป่วย…', 'Waiting for the patient\'s answers…')}</p>
        <p class="small muted">${STORE.mode === 'server' ? T('ระบบทดลอง: คำตอบเก็บบนเซิร์ฟเวอร์ทดลอง 24 ชั่วโมง — ห้ามกรอกข้อมูลจริง', 'Prototype: answers stay on a test server for 24 hours — never enter real data.') : T('โหมดทดสอบในเครื่อง', 'Local test mode')}</p></div></div>`,
      actions: [{ label: T('ปิด', 'Close') }] });
    startWatch(pid, code);
    addLog('pq', L(`ออก QR แบบสอบถามให้ ${p.hn}`, `Issued a questionnaire QR for ${p.hn}`));
  },
  pqKiosk: b => { if (!$('#modal').hidden) closeModal(); ptEnter({ pid: b.dataset.pid, ods: pqOds(b), kiosk: true, code: pqCode() }); },
  pqReview: b => { const pq = S.db.pq[b.dataset.pid]; if (!pq || !isAnes()) return; pq.rev = { by: me(), at: nowStamp() }; addLog('pq', L(`ทบทวนแบบสอบถามของ ${pt(b.dataset.pid).hn} กับผู้ป่วยแล้ว`, `Reviewed the questionnaire of ${pt(b.dataset.pid).hn} with the patient`)); toast(T('บันทึกการทบทวนแล้ว', 'Review recorded'), 'ok'); S.keepScroll = true; render(); },
  pqView: b => { const pid = b.dataset.pid, a = S.db.pac.find(x => x.pid === pid); modal({ title: T('คำตอบของผู้ป่วย', 'Patient\'s answers') + ' — ' + esc(ptName(pt(pid))), body: `<div class="pqmodal">${pqPanelHTML(pid, a ? pacCtx(a) : { p: pt(pid) })}</div>`, actions: [{ label: T('ปิด', 'Close') }] }); },
  pqImport: b => { const a = S.db.pac.find(x => x.id === b.dataset.id), ev = scrEval(pacAns(a), null, pacCtx(a)); a.rec.stopbang = { ...(a.rec.stopbang || {}), ...ev.stop.items }; if (!(a.rec.checked || []).includes('STOP-BANG')) a.rec.checked = [...(a.rec.checked || []), 'STOP-BANG']; toast(T('นำเข้าแล้ว — วัดรอบคอเพื่อให้ครบ 8 ข้อ', 'Copied — measure the neck to complete all 8 items'), 'ok'); S.keepScroll = true; render(); },
  pacEscalate: b => {
    const a = S.db.pac.find(x => x.id === b.dataset.id);
    modal({ title: T('ส่งต่อวิสัญญีแพทย์', 'Escalate to an anesthesiologist'), body: `<label class="fl" for="esc-r">${T('เหตุผล', 'Reason')}</label><textarea class="in" id="esc-r" rows="3"></textarea>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('ส่งต่อ', 'Escalate'), kind: 'pri', fn: () => { const r = $('#esc-r').value.trim(); if (!r) return false; a.ovr = { route: 'md', by: me(), at: nowStamp(), reason: r, esc: true }; addLog('consult', L(`นัด ${a.id}: ส่งต่อวิสัญญีแพทย์ — ${r}`, `Appointment ${a.id}: escalated — ${r}`)); toast(T('ส่งต่อวิสัญญีแพทย์แล้ว', 'Escalated to an anesthesiologist'), 'ok'); go_('preOpd'); } }] });
  },
  pacOverride: b => {
    const a = S.db.pac.find(x => x.id === b.dataset.id), cur = pacRoute(a);
    modal({ title: T('เปลี่ยนเส้นทางผู้ประเมิน', 'Change who assesses'), body: `<p>${T('ปัจจุบัน', 'Now')}: ${routePill(cur)}</p><label class="fl" for="ov-t">${T('เหตุผล', 'Reason')}</label><textarea class="in" id="ov-t" rows="2"></textarea>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: cur === 'md' ? T('ให้วิสัญญีพยาบาลประเมินได้', 'Allow a nurse anesthetist') : T('ต้องเป็นวิสัญญีแพทย์', 'Require an anesthesiologist'), kind: 'pri', fn: () => { const r = $('#ov-t').value.trim(); if (!r) return false; a.ovr = { route: cur === 'md' ? 'na' : 'md', by: me(), at: nowStamp(), reason: r }; addLog('consult', L(`นัด ${a.id}: เปลี่ยนเส้นทาง — ${r}`, `Appointment ${a.id}: route changed — ${r}`)); S.keepScroll = true; render(); } }] });
  }
});

/* v5: choosing a language in the QR dialog redraws the code with that language preset (same answer code, so the wait goes on) */
document.addEventListener('change', e => {
  const el = e.target; if (!el || el.id !== 'qr-lang') return;
  const url = pqLink(el.dataset.pid, el.dataset.code, el.dataset.ods === '1', el.value), box = $('#qr-box'), a = $('#qr-link');
  if (box) box.innerHTML = qrSVG(url); if (a) a.href = url;
});
