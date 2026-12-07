/* v4 — the consultation pathway driven through the screens: surgeon → screening → internist (when required) → nurse anesthetist / anesthesiologist. */
const { open } = require('./harness');
(async () => {
  const t = await open({ lang: 'en', user: 'surg01' });
  const { page, check: ck } = t;
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const wait = ms => page.waitForTimeout(ms || 90);
  const login = async u => { await ev(x => window.AnesEMR.login(x), u); await wait(40); };
  const go = async (v, p) => { await ev(([v2, p2]) => window.AnesEMR.go(v2, p2), [v, p || {}]); await wait(60); };
  const C = id => ev(i => { const c = window.AnesEMR.state.db.consults.find(x => x.id === i); if (!c) return null; const v4 = window.AnesEMR.v4; return { id: c.id, status: c.status, src: c.src, route: v4.consultRoute(c), med: c.med.status, owner: c.owner || null, by: c.scr.by, asa: v4.consultTri(c).asa, ovr: (c.tri || {}).ovr || null, rep: { by: c.rep.by, byLv: c.rep.byLv, cosign: c.rep.cosign, asa: c.rep.asa, sentAt: c.rep.sentAt }, log: c.log.length, fromU: c.fromU, special: c.req.special }; }, id);
  const newest = () => ev(() => { const cs = window.AnesEMR.state.db.consults; return cs[cs.length - 1].id; });
  const has = sel => ev(s => !!document.querySelector(s), sel);
  const seg = (f, k, v) => page.click(`[data-form="${f}"] [data-seg][data-k="${k}"][data-v="${v}"]`);
  const chip = (f, k, v) => page.click(`[data-form="${f}"] [data-chip][data-k="${k}"][data-v="${v}"]`);
  const modalOpen = () => ev(() => !document.querySelector('#modal').hidden);
  const modalText = () => ev(() => document.querySelector('#modal').innerText);
  const bar = () => ev(() => document.querySelector('#cf-bar').innerText);
  const fillRequest = async (o) => {
    await page.selectOption('#cnew-pid', o.pid); await wait(120);
    if (o.service) await page.selectOption('#cnew-service', o.service);
    if (o.urgency) await seg('cnew', 'urgency', o.urgency);
    await page.fill('#cnew-dx', o.dx); await page.fill('#cnew-op', o.op); await page.selectOption('#cnew-proc', o.proc); await wait(60);
    if (o.setting) await seg('cnew', 'setting', o.setting);
    for (const s of (o.special || ['None'])) await chip('cnew', 'special', s);
    await chip('cnew', 'reason', 'Optimization advice'); await page.fill('#cnew-q', o.q || 'Please assess before surgery'); await wait(60);
  };
  const fillObj = async (o = {}) => { if (o.sbp) { await page.fill('#cnobj-sbp', String(o.sbp)); await page.fill('#cnobj-dbp', String(o.dbp)); } await chip('cnobj', 'exam', 'None'); await chip('cnobj', 'labAbn', o.lab || 'None'); await wait(60); };
  const fillReply = async (id, o) => { const f = 'crep-' + id; await seg(f, 'asa', String(o.asa)); await seg(f, 'aw', o.aw || 'normal'); await seg(f, 'fit', 'fit'); await page.fill(`#${f}-answer`, o.answer || 'Fit for anesthesia; standard fasting.'); await wait(60); };

  /* ================= A. healthy outpatient: patient's own answers → nurse anesthetist ================= */
  ck('surgeon lands on "my requests" with buttons for OPD and IPD', await has('[data-go="consultNew"][data-src="opd"]') && await has('[data-go="consultNew"][data-src="ipd"]'));
  await page.click('[data-go="consultNew"][data-src="opd"]'); await wait();
  ck('new request: surgeon, extension and service are filled in from the account', await ev(() => { const d = window.AnesEMR.state.draftConsult; return d.src === 'opd' && /Chaiwat/.test(d.req.surgeon) && d.req.phone === '4521' && d.req.service === 'General surgery'; }));
  await page.click('[data-act="cfSubmit"]'); await wait();
  ck('before a patient is chosen there is no screening form and nothing can be sent', !(await has('[data-form="cnpq"]')) && /Screening incomplete/.test(await bar()) && (await ev(() => window.AnesEMR.state.db.consults.length)) === 21 && (await ev(() => window.AnesEMR.state.draftConsult)) !== null);
  await fillRequest({ pid: 'P53', dx: 'Left breast mass', op: 'Excision of left breast mass', proc: 'breastMinor', setting: 'ods' });
  ck('the patient\'s own questionnaire is loaded into the request', await ev(() => { const d = window.AnesEMR.state.draftConsult; return d.scr.by === 'patient' && d.scr.ans.allergy === 'yes' && d.scr.ans.care24 === 'yes'; }) && /Answered by the patient/.test(await ev(() => document.querySelector('#cf-scrby').innerText)));
  ck('day-surgery questions show because the request says one day surgery', await has('[data-form="cnpq"] [data-sec="pq_ods"]'));
  await seg('cnew', 'setting', 'inpatient'); await wait();
  ck('…and disappear when it is changed to inpatient', !(await has('[data-form="cnpq"] [data-sec="pq_ods"]')));
  await seg('cnew', 'setting', 'ods'); await wait();
  ck('clinician findings missing → "screening incomplete", send blocked', /Screening is incomplete/.test(await ev(() => document.querySelector('#cf-result').innerText)) && /Screening incomplete/.test(await bar()));
  await page.click('[data-act="cfSubmit"]'); await wait();
  ck('pressing send lists what is missing instead of sending', await modalOpen() && /Examination findings/.test(await modalText()) && (await ev(() => window.AnesEMR.state.db.consults.length)) === 21);
  await page.keyboard.press('Escape'); await wait();
  await fillObj();
  let res = await ev(() => document.querySelector('#cf-result').innerText);
  ck('complete and clean: no internist trigger, ASA 1, nurse anesthetist', /No trigger for an internist first/.test(res) && /preliminary 1/.test(res) && /Nurse anesthetist may take it/.test(res) && /Ready to send to anesthesia/.test(await bar()), res.slice(0, 300));
  ck('the allergy the patient reported is flagged for staff', /Allergy/.test(res));
  await page.click('[data-act="cfSubmit"]'); await wait(150);
  const A = await newest(); let c = await C(A);
  ck('sent: new request is pending, from OPD, routed to a nurse anesthetist, with a timeline entry', c.status === 'pending' && c.src === 'opd' && c.route === 'na' && c.fromU === 'surg01' && c.by === 'patient' && c.log === 1 && A === 'PC22', c);
  ck('the surgeon is taken to the request and sees the route', (await ev(() => window.AnesEMR.state.route)).v === 'consult' && /Nurse anesthetist/.test(await ev(() => document.querySelector('.crumbs').innerText)));
  await go('surgHome', { tab: 'wait' });
  ck('it is listed under "with anesthesia"', await has(`.item[data-id="${A}"]`));

  await login('na01'); await go('preOpd', { tab: 'mine' });
  ck('nurse anesthetist: the request is in "for me"', await has(`.item[data-id="${A}"]`));
  await page.click(`.item[data-id="${A}"]`); await wait();
  ck('nurse anesthetist sees the screening summary, the triage and can reply', await has('.card.scr') && await has('.ds.triage.na') && await has('[data-act="cfReply"]') && await has('[data-act="cfAck"]') && await has('[data-act="cfEscalate"]') && !(await has('[data-act="cfOverride"]')));
  ck('reply is pre-filled from the screening (functional capacity, STOP-BANG)', await ev(i => { const r = window.AnesEMR.state.db.consults.find(x => x.id === i).rep; return r.fc === 'ge4' && r.stopbang && r.stopbang.s === 0 && /Chanpen/.test(r.responder); }, A));
  await page.click('[data-act="cfAck"]'); await wait();
  c = await C(A); ck('"take this request" → acknowledged, owner recorded', c.status === 'ack' && /Chanpen/.test(c.owner), c);
  await page.click('[data-act="cfReply"]'); await wait();
  ck('an empty reply cannot be sent', await modalOpen() && /required/.test(await modalText())); await page.keyboard.press('Escape'); await wait();
  await fillReply(A, { asa: 1 }); await page.click('[data-act="cfReply"]'); await wait(150);
  c = await C(A); ck('nurse anesthetist\'s reply goes straight to the surgeon', c.status === 'answered' && c.rep.byLv === 'cnra' && !!c.rep.sentAt && !c.rep.cosign, c);
  await login('surg01'); await go('surgHome', { tab: 'todo' });
  ck('surgeon: the answered request needs action', await has(`.item[data-id="${A}"]`));
  await go('consult', { id: A });
  ck('surgeon reads the reply but cannot edit it', await has(`[data-form="crep-${A}"].ro`) && await has('[data-act="cfClose"]'));
  await page.click('[data-act="cfClose"]'); await wait();
  c = await C(A); ck('surgeon closes the request', c.status === 'closed' && c.log >= 4, c);

  /* ================= B. trigger present → internist first → anesthesiologist ================= */
  await login('surg03'); await go('consultNew', { src: 'opd', new: '1' });
  await fillRequest({ pid: 'P54', dx: 'Symptomatic gallstones', op: 'Laparoscopic cholecystectomy', proc: 'lapChole' });
  ck('HbA1c is taken from the patient\'s results', await ev(() => +window.AnesEMR.state.draftConsult.scr.obj.hba1c === 8.4));
  await fillObj();
  res = await ev(() => document.querySelector('#cf-result').innerText);
  ck('chest pain and HbA1c 8.4% → an internist must be consulted first', /An internist must be consulted before the anesthesia consultation/.test(res) && /Chest pain/.test(res) && /HbA1c ≥ 8%/.test(res) && /Required first/.test(res), res.slice(0, 400));
  ck('the only way forward is the internist (no "send to anesthesia" button)', !(await has('[data-act="cfSubmit"]')) && await has('[data-act="cfSendMed"]') && await has('[data-act="cfPrior"]') && /Internist first/.test(await bar()));
  ck('every trigger shows its source', await ev(() => [...document.querySelectorAll('#cf-result .rules li')].every(li => !!li.querySelector('.src'))));
  await page.click('[data-act="cfSendMed"]'); await wait();
  ck('the question to the internist is drafted from the triggers', await modalOpen() && /Chest pain/.test(await ev(() => document.querySelector('#mq').value)));
  await page.click('#modal .m-act .btn.pri'); await wait(150);
  const B = await newest(); c = await C(B);
  ck('saved as "waiting for the internist" — not yet with anesthesia', c.status === 'med' && c.med === 'req', c);
  await login('na01'); await go('preOpd', { tab: 'mine' });
  ck('anesthesia does not get it yet: not in "for me", listed under "with internist"', !(await has(`.item[data-id="${B}"]`)));
  await go('preOpd', { tab: 'wait' }); ck('…listed under "with internist"', await has(`.item[data-id="${B}"]`));
  await go('consult', { id: B });
  ck('…and there is no reply form or reply button', !(await has(`[data-form="crep-${B}"]`)) && !(await has('[data-act="cfReply"]')) && /has not reached anesthesia/.test(await ev(() => document.querySelector('.abar').innerText)));
  await login('med01');
  ck('internist: the request is on the worklist', await has(`.item[data-id="${B}"]`));
  await page.click(`.item[data-id="${B}"]`); await wait();
  ck('internist sees the screening findings, the triggers and a reply form (no anesthesia reply form)', await has('.card.scr details') && await has(`[data-form="mrep-${B}"]`) && /Chest pain/.test(await ev(() => document.querySelector('.card.scr').innerText)) && !(await has(`[data-form="crep-${B}"]`)));
  ck('internist: the long request form and the full answers start folded, so the question and reply form are near the top', !(await has('details.reqbox[open]')) && !(await has('.card.scr details[open]')) && await ev(() => document.querySelector('.card.med').getBoundingClientRect().top < 1400));
  await page.click('.card.scr details > summary'); await wait();
  ck('internist: "all answers" opens the full questionnaire in words', await ev(() => { const t = document.querySelector('.card.scr .pqans'); return !!t && t.offsetHeight > 100 && ![...t.querySelectorAll('td')].some(td => /^(yes|no|unk)$/.test(td.textContent.trim())); }));
  await page.click('[data-act="medSend"]'); await wait();
  ck('an empty internist reply cannot be sent', await modalOpen()); await page.keyboard.press('Escape'); await wait();
  await page.fill(`#mrep-${B}-findings`, 'Stable angina pattern; stress echo negative. HbA1c 8.4% — insulin adjusted.'); await seg('mrep-' + B, 'state', 'improve'); await page.fill(`#mrep-${B}-rec`, 'Continue aspirin and statin; recheck glucose on admission.'); await seg('mrep-' + B, 'fit', 'cond'); await wait();
  await page.click('[data-act="medSend"]'); await wait(150);
  c = await C(B); ck('internist reply → "internist replied — ready to send"', c.status === 'medDone' && c.med === 'done', c);
  await login('surg03'); await go('surgHome', { tab: 'todo' });
  ck('surgeon: it is back under "need your action"', await has(`.item[data-id="${B}"]`));
  await go('consult', { id: B });
  ck('surgeon sees the internist\'s conclusion and can now send to anesthesia', /Proceed with conditions/.test(await ev(() => document.querySelector('.card.med').innerText)) && await has('[data-act="cfForward"]'));
  await page.click('[data-act="cfForward"]'); await wait(150);
  c = await C(B); ck('sent on: pending, routed to an anesthesiologist', c.status === 'pending' && c.route === 'md' && c.asa >= 3, c);
  await login('na01'); await go('consult', { id: B });
  ck('nurse anesthetist: read-only, told an anesthesiologist must answer', !(await has('[data-act="cfReply"]')) && await has(`[data-form="crep-${B}"].ro`) && /must be answered by an anesthesiologist/.test(await ev(() => document.querySelector('.abar').innerText)));
  await go('preOpd', { tab: 'mine' }); ck('…and it is not in the nurse anesthetist\'s "for me" list', !(await has(`.item[data-id="${B}"]`)));
  await login('res01'); await go('consult', { id: B });
  ck('resident may draft the reply (submit for co-signature)', /Submit for co-signature/.test(await ev(() => document.querySelector('[data-act="cfReply"]').innerText)));
  await fillReply(B, { asa: 3 }); await page.click('[data-act="cfReply"]'); await wait(150);
  c = await C(B); ck('resident\'s reply waits for a co-signature', c.status === 'review' && c.rep.byLv === 'resident' && !c.rep.sentAt, c);
  await login('surg03'); await go('consult', { id: B });
  ck('the surgeon does not see a reply until it is co-signed', !(await has(`[data-form="crep-${B}"]`)) && /awaiting co-signature/.test(await ev(() => document.querySelector('.abar').innerText)));
  await login('na01'); await go('consult', { id: B });
  ck('a nurse anesthetist cannot co-sign a resident', !(await has('[data-act="cfCosign"]')));
  await login('anes01'); await go('preOpd', { tab: 'mine' });
  ck('anesthesiologist: the reply to co-sign is in "for me"', await has(`.item[data-id="${B}"]`));
  await go('consult', { id: B }); await page.click('[data-act="cfCosign"]'); await wait(150);
  c = await C(B); ck('co-signed → answered and sent', c.status === 'answered' && /Siriporn/.test(c.rep.cosign) && !!c.rep.sentAt, c);

  /* ================= C. an existing internist result ================= */
  await login('surg01'); await go('consultNew', { src: 'ipd', new: '1' });
  await fillRequest({ pid: 'P45', dx: 'Fracture neck of femur', op: 'Bipolar hemiarthroplasty', proc: 'hipFracture', urgency: 'urgent' });
  ck('an IPD request defaults to inpatient', await ev(() => window.AnesEMR.state.draftConsult.src === 'ipd' && window.AnesEMR.state.draftConsult.req.setting === 'inpatient'));
  await ev(() => { const d = window.AnesEMR.state.draftConsult; Object.assign(d.scr.ans, { dz: ['heart'], hrt: ['af'], admit6: 'no', cp: 'no', sob: 'no', syn: 'no', adl: 'yes', stairs: 'yes', uri: 'no', smoke: 'never', snore: 'no', tired: 'no', apnea: 'no', medGrp: ['anticoag'], allergy: 'no', prevAnes: 'no', famAnes: 'no', neck: 'no', teeth: ['None'], bleed: 'no', reflux: 'no', alcohol: 'none', subs: ['None'] }); d.scr.by = 'surgeon'; window.AnesEMR.go('consultNew', {}); });
  await wait(); await fillObj();
  ck('anticoagulant → internist first', /An internist must be consulted/.test(await ev(() => document.querySelector('#cf-result').innerText)) && await has('[data-act="cfPrior"]'));
  await page.click('[data-act="cfPrior"]'); await wait();
  const dAgo = n => ev(k => { const d = new Date(); d.setDate(d.getDate() - k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, n);
  await page.fill('#pr-date', await dAgo(120)); await page.fill('#pr-doc', 'Dr. Weerayut'); await page.fill('#pr-sum', 'Hold apixaban 48 h; no bridging.'); await page.click('#modal .m-act .btn.pri'); await wait();
  ck('a result older than 90 days is refused', await modalOpen() && /Older than 90 days/.test(await ev(() => document.querySelector('#pr-err').textContent)));
  await page.fill('#pr-date', await dAgo(10)); await page.click('#modal .m-act .btn.pri'); await wait();
  ck('a recent result opens the gate', !(await modalOpen()) && await has('[data-act="cfSubmit"]') && /An internist result exists/.test(await ev(() => document.querySelector('#cf-result').innerText)));
  await page.click('[data-act="cfSubmit"]'); await wait(150);
  const Cc = await newest(); c = await C(Cc);
  ck('sent with the existing result: pending, IPD, anesthesiologist', c.status === 'pending' && c.src === 'ipd' && c.med === 'prior' && c.route === 'md', c);
  await login('anes01'); await go('preIpd', { tab: 'mine' });
  ck('it appears in the IPD system worklist', await has(`.item[data-id="${Cc}"]`) && (await ev(() => window.AnesEMR.state.sys)) === 'preIpd');

  /* ================= D. emergency skips the internist ================= */
  await login('surg01'); await go('consultNew', { src: 'ipd', new: '1' });
  await fillRequest({ pid: 'P46', dx: 'Perforated viscus', op: 'Emergency laparotomy', proc: 'emergLap', urgency: 'emergency' });
  await ev(() => { const d = window.AnesEMR.state.draftConsult; Object.assign(d.scr.ans, { dz: ['None'], cp: 'yes', sob: 'no', syn: 'no', adl: 'yes', stairs: 'unk', uri: 'no', smoke: 'never', snore: 'no', tired: 'no', apnea: 'no', medGrp: ['None'], allergy: 'no', prevAnes: 'no', famAnes: 'no', neck: 'no', teeth: ['None'], bleed: 'no', reflux: 'no', alcohol: 'none', subs: ['None'] }); window.AnesEMR.go('consultNew', {}); });
  await wait(); await fillObj();
  res = await ev(() => document.querySelector('#cf-result').innerText);
  ck('emergency with a trigger: the internist step is skipped, send is allowed', /Emergency — the internist step is skipped/.test(res) && await has('[data-act="cfSubmit"]') && !(await has('[data-act="cfSendMed"]')), res.slice(0, 200));
  await page.click('[data-act="cfSubmit"]'); await wait(150);
  const D = await newest(); c = await C(D);
  ck('emergency request: pending, internist bypass recorded, anesthesiologist', c.status === 'pending' && c.med === 'bypass' && c.route === 'md', c);

  /* ================= E. nurse anesthetist must escalate ASA 3 ================= */
  await login('na01'); await go('consult', { id: 'PC7' });
  await fillReply('PC7', { asa: 3 }); await page.click('[data-act="cfReply"]'); await wait();
  ck('nurse anesthetist recording ASA 3 is stopped and offered escalation', await modalOpen() && /must go to an anesthesiologist/.test(await modalText()) && (await C('PC7')).status === 'pending');
  await page.click('#modal .m-act .btn.pri'); await wait(150);
  c = await C('PC7'); ck('escalated: pending again, route anesthesiologist, reason kept', c.status === 'pending' && c.route === 'md' && c.ovr && c.ovr.esc && /ASA 3/.test(c.ovr.reason) && c.owner === null, c);
  await go('consult', { id: 'PC7' });
  ck('after escalation the nurse anesthetist can no longer answer; the draft is kept', !(await has('[data-act="cfReply"]')) && (await C('PC7')).rep.asa === '3');
  await go('consult', { id: 'PC16' });
  await fillReply('PC16', { asa: 2, aw: 'difficult' }); await page.click('[data-act="cfReply"]'); await wait();
  ck('a predicted difficult airway also forces escalation', await modalOpen() && /must go to an anesthesiologist/.test(await modalText()));
  await page.keyboard.press('Escape'); await wait();
  await page.click('[data-act="cfEscalate"]'); await wait(); await page.click('#modal .m-act .btn.pri'); await wait();
  ck('voluntary escalation needs a reason', await modalOpen());
  await page.fill('#esc-r', 'Mallampati 4, limited neck extension'); await page.click('#modal .m-act .btn.pri'); await wait(150);
  c = await C('PC16'); ck('voluntary escalation recorded', c.route === 'md' && c.ovr.esc && /Mallampati/.test(c.ovr.reason), c);

  /* ================= F. student → co-signed by a nurse anesthetist ================= */
  await login('sna02'); await go('consult', { id: 'PC8' });
  ck('a student cannot revise a reply the surgeon already has', !(await has('[data-act="cfReply"]')) && await has('[data-form="crep-PC8"].ro'));
  await login('na02'); await go('consult', { id: 'PC8' });
  ck('…a nurse anesthetist can (send revised reply)', /Send revised reply/.test(await ev(() => document.querySelector('[data-act="cfReply"]').innerText)));
  await login('sna01'); await go('consult', { id: 'PC13' });
  ck('student who wrote the reply under review can still revise it', await has('[data-act="cfReply"]') && !(await has('[data-act="cfCosign"]')));
  await login('sna02'); await go('consult', { id: 'PC13' });
  ck('another student cannot touch or co-sign it', !(await has('[data-act="cfReply"]')) && !(await has('[data-act="cfCosign"]')));
  await login('na02'); await go('consult', { id: 'PC13' });
  ck('nurse anesthetist may co-sign a student\'s reply on a nurse-anesthetist request', await has('[data-act="cfCosign"]'));
  await page.click('[data-act="cfCosign"]'); await wait(150);
  c = await C('PC13'); ck('co-signed by the nurse anesthetist → answered', c.status === 'answered' && /Sudarat/.test(c.rep.cosign) && c.rep.byLv === 'student', c);

  /* ================= G. anesthesiologist changes the route ================= */
  await login('anes01'); await go('consult', { id: 'PC11' });
  ck('anesthesiologist sees why PC11 needs an anesthesiologist (airway device, the service\'s rule)', /Non-routine airway device/.test(await ev(() => document.querySelector('.ds.triage.md').innerText)) && /Nerve-monitoring/.test(await ev(() => document.querySelector('.ds.triage.md').innerText)) && await has('[data-act="cfOverride"]'));
  await page.click('[data-act="cfOverride"]'); await wait(); await page.click('#modal .m-act .btn.pri'); await wait();
  ck('changing the route needs a reason', await modalOpen());
  await page.fill('#ov-t', 'EMG tube is routine for this team'); await page.click('#modal .m-act .btn.pri'); await wait(150);
  c = await C('PC11'); ck('route changed to nurse anesthetist, with who and why', c.route === 'na' && c.ovr && !c.ovr.esc && /routine/.test(c.ovr.reason), c);
  await login('na01'); await go('consult', { id: 'PC11' });
  ck('…and the nurse anesthetist can now answer it', await has('[data-act="cfReply"]') && /Route changed by/.test(await ev(() => document.querySelector('.ds.triage').innerText)));

  /* ================= clinic visit ================= */
  await go('pacItem', { id: 'A11' });
  ck('clinic visit needing an anesthesiologist: read-only for the nurse anesthetist, patient\'s answers and triggers shown', await has('.form.ro') && !(await has('[data-act="pacDone"]')) && /must be assessed by an anesthesiologist/.test(await ev(() => document.querySelector('main').innerText)) && /Chest pain/.test(await ev(() => document.querySelector('.card.pq').innerText)));
  await go('pacItem', { id: 'A9' });
  ck('clinic visit not yet screened: says so and offers the QR code', /Not screened yet/.test(await ev(() => document.querySelector('main').innerText)) && await has('.card.pq.none [data-act="pqQR"]') && await has('[data-act="pacDone"]'));
  await go('pacItem', { id: 'A10' });
  ck('clinic visit for a healthy patient: nurse anesthetist may assess', !(await has('.form.ro')) && await has('.ds.triage.na') && await has('[data-act="pqReview"]') && await has('[data-act="pqImport"]') && await has('[data-act="pacEscalate"]'));
  await page.click('[data-act="pqReview"]'); await wait();
  ck('"answers reviewed with the patient" is stamped with who and when', await ev(() => { const r = window.AnesEMR.state.db.pq.P53.rev; return !!r && /Chanpen/.test(r.by); }) && !(await has('[data-act="pqReview"]')));
  await page.click('[data-act="pqImport"]'); await wait();
  ck('STOP-BANG answers are copied into the assessment', await ev(() => { const a = window.AnesEMR.state.db.pac.find(x => x.id === 'A10'); return a.rec.stopbang && a.rec.stopbang.s === 0 && a.rec.stopbang.g === 0 && a.rec.checked.includes('STOP-BANG'); }));
  await page.click('[data-act="pacEscalate"]'); await wait(); await page.fill('#esc-r', 'Patient asks to see the anesthesiologist'); await page.click('#modal .m-act .btn.pri'); await wait(150);
  ck('escalating a clinic visit makes it an anesthesiologist visit', await ev(() => window.AnesEMR.v4.pacRoute(window.AnesEMR.state.db.pac.find(x => x.id === 'A10')) === 'md'));
  await go('pacItem', { id: 'A10' }); ck('…read-only for the nurse anesthetist afterwards', await has('.form.ro'));
  await go('preOpd', {});
  const rows = await ev(() => [...document.querySelectorAll('.tbl.pre tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ')));
  ck('worklist shows questionnaire status and assessor for each appointment', rows.length === 11 && rows.filter(r => /Not answered/.test(r)).length >= 3 && rows.some(r => /Not screened/.test(r)) && rows.some(r => /Anesthesiologist/.test(r)) && rows.some(r => /Nurse anesthetist/.test(r)) && rows.some(r => /reviewed/.test(r)), rows.slice(0, 3));
  await go('pqList', {});
  ck('questionnaire list: view answers in a dialog', await has('[data-act="pqView"][data-pid="P54"]'));
  await page.click('[data-act="pqView"][data-pid="P54"]'); await wait();
  ck('…with the flagged answers', await modalOpen() && /Chest pain/.test(await modalText()) && /Patient asks/.test(await modalText()));
  await page.keyboard.press('Escape'); await wait();

  /* ================= surgeon sees only own requests ================= */
  await login('surg03'); await go('surgHome', { tab: 'all' });
  const mine = await ev(() => [...document.querySelectorAll('.item')].map(b => b.dataset.id));
  ck('a surgeon sees only their own requests', mine.includes('PC9') && mine.includes('PC14') && mine.includes(B) && !mine.includes('PC7') && !mine.includes('PC11'), mine);
  await go('consult', { id: 'PC9' });
  ck('surgeon waiting for the internist can record an existing result instead', await has('[data-act="cfPrior"]') && !(await has('[data-act="cfForward"]')));
  await t.done();
})();
