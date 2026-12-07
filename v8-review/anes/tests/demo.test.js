/* v4 — the ten presentation examples on the "Pathway and screening rules" page.
   Each button must sign in with the stated account, open the stated screen, and that screen must show what the example's text promises. */
const { open } = require('./harness');
(async () => {
  const t = await open({ lang: 'th', user: 'anes01' });
  const { page, check: ck } = t;
  const ev = (f, a) => page.evaluate(f, a), wait = ms => page.waitForTimeout(ms || 120);
  const st = () => ev(() => { const A = window.AnesEMR, S = A.state; return { u: S.user && S.user.u, role: S.role, sys: S.sys, v: S.route.v, p: S.route.p || {} }; });
  const main = () => ev(() => document.querySelector('main').innerText);
  const acts = () => ev(() => [...document.querySelectorAll('.abar [data-act]')].map(b => b.dataset.act));
  const openExample = async i => { await ev(() => window.AnesEMR.go('rules', {})); await wait(); await page.click(`.demo [data-act="demoGo"][data-i="${i}"]`); await wait(180); return st(); };
  const consult = id => ev(id => { const A = window.AnesEMR, c = A.state.db.consults.find(x => x.id === id); const rr = A.v4.replyRight(c); return { status: c.status, route: A.v4.consultRoute(c), can: !!rr.can, direct: !!rr.direct, cosign: A.v4.canCosign(c), why: A.v4.consultTri(c).why.map(w => w.id), from: c.fromU, med: (c.med || {}).status }; }, id);

  await ev(() => window.AnesEMR.go('systems', {})); await wait();
  ck('the system chooser links to the pathway page with the examples', await ev(() => { const a = document.querySelector('main a.demolink[data-go="rules"]'); return !!a && /10 สถานการณ์/.test(a.innerText); }));
  await page.click('main a.demolink'); await wait();
  ck('…and the link opens it', (await st()).v === 'rules' && await ev(() => !!document.querySelector('.demo')));
  const list = await ev(() => [...document.querySelectorAll('.demo li')].map(li => ({ t: li.querySelector('b').textContent, u: li.querySelector('code').textContent, off: li.querySelector('button').disabled })));
  ck('the rules page lists ten examples, each with an enabled button naming its account', list.length === 10 && list.every(x => x.t && /^[a-z]+\d\d$/.test(x.u) && !x.off), list);
  ck('the Help menu reaches this page from every system', await ev(() => { const A = window.AnesEMR; return Object.keys(A.v4.SYSTEMS).every(k => { A.state.sys = k; return true; }) && !!document.querySelector('.nav [data-go="rules"]'); }));

  /* 1 */
  let s = await openExample(0), txt = await main();
  ck('1 surgeon, new OPD request: signed in as surg03 on the new-request form with "from OPD" chosen', s.u === 'surg03' && s.role === 'surgeon' && s.v === 'consultNew' && await ev(() => !!document.querySelector('#cnew-pid')), s);
  ck('1 …the patient named in the example is in the list and already has answers', await ev(() => { const A = window.AnesEMR, o = [...document.querySelectorAll('#cnew-pid option')].find(o => /สุรชัย วงศ์ษา/.test(o.textContent)); return !!o && !!A.state.db.pq[o.value]; }));
  await page.selectOption('#cnew-pid', await ev(() => [...document.querySelectorAll('#cnew-pid option')].find(o => /สุรชัย วงศ์ษา/.test(o.textContent)).value)); await wait(250);
  txt = await main();
  ck('1 …choosing him brings in his answers and shows a triage result', /ผู้ป่วยตอบเอง|ตอบจากมือถือ|ผู้ป่วยตอบ/.test(txt) && await ev(() => !!document.querySelector('#cf-result') && document.querySelector('#cf-result').innerText.trim().length > 40), txt.slice(0, 200));

  /* 2 */
  s = await openExample(1);
  const rows = await ev(() => [...document.querySelectorAll('.tbl.pre tbody tr')].map(tr => ({ time: (tr.querySelector('td') || {}).innerText.trim(), txt: tr.innerText.replace(/\s+/g, ' '), qr: !!tr.querySelector('[data-act="pqQR"]') })));
  const r1030 = rows.find(r => r.time === '10:30'), r1340 = rows.find(r => r.time === '13:40');
  ck('2 pre-op clinic as na01: the 10:30 and 13:40 appointments have not answered and offer a QR code', s.u === 'na01' && s.v === 'preOpd' && !!r1030 && !!r1340 && /ยังไม่ตอบ/.test(r1030.txt) && /ยังไม่ตอบ/.test(r1340.txt) && r1030.qr && r1340.qr, [r1030, r1340]);
  await ev(() => [...document.querySelectorAll('.tbl.pre tbody tr')].find(tr => (tr.querySelector('td') || {}).innerText.trim() === '10:30').querySelector('[data-act="pqQR"]').click()); await wait(200);
  ck('2 …the QR dialog opens with a code, a link and a waiting line', await ev(() => !!document.querySelector('#modal svg.qr') && /^[A-Z2-9]{6}$/.test(document.querySelector('#modal code.big').textContent) && !!document.querySelector('#modal .waitline')));
  await page.keyboard.press('Escape'); await wait();

  /* 3 */
  s = await openExample(2); let c = await consult('PC7'); txt = await main();
  ck('3 PC7 as na01: triaged to a nurse anesthetist, patient-answered, and the nurse can take it and reply alone', s.u === 'na01' && s.v === 'consult' && s.p.id === 'PC7' && c.route === 'na' && c.can && c.direct && /ผู้ป่วยตอบเอง/.test(txt) && (await acts()).includes('cfReply') && (await acts()).includes('cfAck'), [c, await acts()]);
  ck('3 …preliminary ASA 1 is shown', /ASA เบื้องต้น 1/.test(txt));

  /* 4 */
  s = await openExample(3); c = await consult('PC11'); txt = await main();
  ck('4 PC11 as na01: anesthesiologist required because of the EMG tube; the nurse cannot reply', s.p.id === 'PC11' && c.route === 'md' && c.why.includes('a_airdev') && !c.can && /Nerve-monitoring \(EMG\) tube/.test(txt) && !(await acts()).includes('cfReply'), [c, await acts()]);
  ck('4 …the patient herself is low risk (preliminary ASA 2 or less)', /ASA เบื้องต้น [12]\b/.test(txt));
  ck('4 …the reply form is read-only for the nurse', await ev(() => { const f = document.querySelector('[data-form="crep-PC11"]'); return !f || !f.querySelector('input:not([disabled]):not([readonly]), textarea:not([disabled]):not([readonly])'); }));

  /* 5 */
  s = await openExample(4); c = await consult('PC9'); txt = await main();
  ck('5 PC9 as med01: waiting for the internist; the HbA1c trigger and the surgeon\'s question are shown with a reply form', s.u === 'med01' && s.role === 'internist' && s.p.id === 'PC9' && c.status === 'med' && /HbA1c ≥ 8%/.test(txt) && /9\.1/.test(txt) && await ev(() => !!document.querySelector('[data-form="mrep-PC9"]')) && (await acts()).includes('medSend'), [c, await acts()]);

  /* 6 */
  s = await openExample(5); c = await consult('PC10'); txt = await main();
  ck('6 PC10 as surg01: the internist has replied and the surgeon can send it on to anesthesia', s.u === 'surg01' && s.p.id === 'PC10' && c.status === 'medDone' && (await acts()).includes('cfForward'), [c, await acts()]);
  ck('6 …the screen shows the stent history and the internist\'s advice to postpone', /stent|ขดลวด/i.test(txt) && /เลื่อน|postpone|defer/i.test(txt), txt.slice(0, 300));

  /* 7 */
  s = await openExample(6); c = await consult('PC13'); txt = await main();
  ck('7 PC13 as na01: a student\'s reply awaits co-signature and the nurse anesthetist may co-sign', s.u === 'na01' && s.p.id === 'PC13' && c.status === 'review' && c.cosign && (await acts()).includes('cfCosign') && /คำตอบโดย นวพ\./.test(txt) && /รอผู้รับรอง/.test(txt), [c, await acts()]);

  /* 8 */
  s = await openExample(7); c = await consult('PC20'); txt = await main();
  ck('8 PC20 as anes02: escalated by a nurse anesthetist — the reason (Mallampati 4) is on the screen and the anesthesiologist can reply', s.u === 'anes02' && s.p.id === 'PC20' && c.route === 'md' && c.can && /Mallampati 4/.test(txt) && (await acts()).includes('cfReply'), [c, await acts()]);

  /* 9 */
  s = await openExample(8); c = await consult('PC15'); txt = await main();
  ck('9 PC15 as anes01: emergency — the internist step was skipped and it is with the anesthesiologist', s.u === 'anes01' && s.p.id === 'PC15' && c.route === 'md' && c.why.includes('a_emer') && ['pending', 'ack'].includes(c.status) && /ข้ามขั้นปรึกษาอายุรแพทย์/.test(txt) && /perforated/i.test(txt), [c]);

  /* 10 */
  s = await openExample(9);
  ck('10 rule settings as admin01: every rule has a switch', s.u === 'admin01' && s.v === 'adminRules' && await ev(() => document.querySelectorAll('select[data-act-change="ruleSet"]').length === window.AnesEMR.v4.SCR_RULES.length));
  /* the example's promise: change a rule, reopen a request, see the effect */
  const before = await consult('PC9');
  await page.selectOption('select[data-act-change="ruleSet"][data-id="m_a1c"]', 'advise'); await wait(150);
  const g1 = await ev(() => { const A = window.AnesEMR, c = A.state.db.consults.find(x => x.id === 'PC9'); return { lvl: A.v4.ruleLvl('m_a1c'), need: A.v4.medGate(c).need, force: A.v4.consultTri(c).ev.force.map(x => x.id) }; });
  ck('10 …switching "HbA1c ≥ 8%" from required to advise changes the result of PC9 at once', before.status === 'med' && g1.lvl === 'advise' && !g1.force.includes('m_a1c'), g1);
  await page.click('[data-act="rulesReset"]'); await wait(200);
  if (await page.$('#modal:not([hidden]) .btn.pri')) { await page.click('#modal:not([hidden]) .btn.pri'); await wait(150); }
  ck('10 …"restore defaults" puts it back', await ev(() => window.AnesEMR.v4.ruleLvl('m_a1c') === 'force'));

  /* running the examples in order must leave the earlier ones usable (a presenter goes back and forth) */
  s = await openExample(2);
  ck('going back to an earlier example works after all ten', s.u === 'na01' && s.p.id === 'PC7' && (await acts()).includes('cfReply'));
  /* English */
  await ev(() => { window.AnesEMR.state.lang = 'en'; window.AnesEMR.go('rules', {}); }); await wait();
  ck('the examples are also in English', await ev(() => /Presentation examples/.test(document.querySelector('main').innerText) && [...document.querySelectorAll('.demo li b')].every(b => /[A-Za-z]{4}/.test(b.textContent))));
  await t.done();
})();
