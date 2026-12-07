/* v4 → v5 — the patient questionnaire as a separate system, and its link to the staff screens (v5: language picker first, real radio / check boxes).
   Two pages share one browser profile here; the store falls back to localStorage, standing in for the Apps Script store. */
const { chromium } = require('playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const errors = []; let n = 0, fails = 0;
  const ck = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const openPage = async (q, vp) => { const pg = await ctx.newPage(); if (vp) await pg.setViewportSize(vp); pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) errors.push('CONSOLE ' + m.text()); }); await pg.goto(URL0 + (q || '')); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v4); return pg; };
  const wait = (pg, ms) => pg.waitForTimeout(ms || 80);
  const txt = pg => pg.evaluate(() => document.body.innerText);
  const noOverflow = pg => pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  const PREF = { who: 'self', adl: 'yes', stairs: 'yes', smoke: 'never', alcohol: 'none', famAnes: 'no', preg: 'no', care24: 'yes', phone: 'yes', near: 'yes' };
  /* answer every question shown on the current part as a healthy patient would */
  const fillPart = async (pg, over = {}) => {
    const keys = await pg.evaluate(() => [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q));
    for (const k of keys) {
      const kind = await pg.evaluate(q => { const el = document.querySelector(`.pq-item[data-q="${q}"]`); if (!el) return 'gone'; if (el.querySelector('.pq-dasi')) return 'dasi'; if (el.querySelector('.pq-opts.multi')) return 'multi'; if (el.querySelector('.pq-opts')) return 'pick'; if (el.querySelector('input[inputmode="decimal"]')) return 'num'; return 'text'; }, k);
      if (kind === 'multi') await pg.click(`.pq-item[data-q="${k}"] [data-v="${over[k] || 'None'}"]`);
      else if (kind === 'pick') await pg.click(`.pq-item[data-q="${k}"] [data-v="${over[k] || PREF[k] || 'no'}"]`);
      else if (kind === 'num') await pg.fill(`.pq-item[data-q="${k}"] input`, k === 'bw' ? '76' : '173');
      else if (kind === 'text' && over[k]) await pg.fill(`.pq-item[data-q="${k}"] input, .pq-item[data-q="${k}"] textarea`, over[k]);
      else if (kind === 'dasi') for (let i = 0; i < 12; i++) await pg.click(`.pq-item[data-q="${k}"] .pq-drow label[data-i="${i}"][data-v="1"]`);
      await wait(pg, 25);
    }
  };
  const step = pg => pg.evaluate(() => { const s = document.querySelector('.pq-step'); return s ? s.textContent.replace(/\s+/g, ' ').trim() : document.querySelector('.pq-done') ? 'done' : document.querySelector('.pq-rev') ? 'review' : document.querySelector('#pt-hn') ? 'find' : document.querySelector('#pt-yob') ? 'id' : document.querySelector('.pt-langs') ? 'lang' : '?'; });
  const pick = async (pg, l) => { await pg.click(`.pt-langs [data-l="${l}"]`); await wait(pg); };
  const switchLang = async (pg, l) => { await pg.click('.pt-langbtn'); await wait(pg); await pick(pg, l); };
  const toReview = async (pg, over) => { const seen = []; for (let i = 0; i < 14; i++) { const s = await step(pg); if (s === 'review') break; seen.push(await pg.evaluate(() => [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q))); await fillPart(pg, over); await pg.click('[data-act="ptNext"]'); await wait(pg, 90); } return seen; };
  const store = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('anesemr.qstore') || '{}'));

  /* ================= 1. patient opens the link from a QR code ================= */
  const pt = await openPage('?q=TESTAA&p=P52&o=1');
  ck('the link opens the patient system, not the staff sign-in page', await pt.evaluate(() => window.AnesEMR.mode() === 'patient' && !!document.querySelector('.ptapp') && !document.querySelector('.login') && !document.querySelector('.nav') && !document.querySelector('#gsearch')));
  ck('v5: the first screen is the language picker: 14 languages, each with a flag and its own name (marked with its language)', (await step(pt)) === 'lang' && await pt.evaluate(() => { const b = [...document.querySelectorAll('.pt-langs .pt-lang')]; return b.length === 14 && b.every(x => x.querySelector('svg.ptflag[aria-hidden="true"]') && x.querySelector('b[lang]')) && b.map(x => x.dataset.l).join() === 'th,en,zh,es,ja,my,ms,lo,km,vi,ru,fr,ko,id'; }));
  ck('before a language is chosen, the heading and the prototype warning are in Thai and English', /เลือกภาษา/.test(await txt(pt)) && /Choose your language/.test(await txt(pt)) && /อย่ากรอกข้อมูลจริง/.test(await txt(pt)) && /do not enter your real information/.test(await txt(pt)));
  ck('phone layout: no sideways scrolling (language picker)', await noOverflow(pt));
  await pick(pt, 'th');
  let body = await txt(pt);
  ck('identity step: the name is masked, the HN is shown, the page says it is a prototype', /นายช•••/.test(body) && !/บุญเกิด/.test(body) && /64402\/66/.test(body) && /อย่ากรอกข้อมูลจริง/.test(body), body.slice(0, 200));
  ck('the demo hint gives the fictitious patient\'s year of birth', /2522/.test(body));
  ck('phone layout: no sideways scrolling (identity step)', await noOverflow(pt));
  await pt.fill('#pt-yob', '2500'); await pt.click('[data-act="ptVerify"]'); await wait(pt);
  ck('a wrong year of birth is refused', (await step(pt)) === 'id' && /ไม่ตรง/.test(await txt(pt)));
  await pt.fill('#pt-yob', '2522'); await pt.press('#pt-yob', 'Enter'); await wait(pt);
  ck('the right year (Buddhist era) starts the questionnaire: part 1 of 9', /1 \/ 9/.test(await step(pt)), await step(pt));
  await pt.click('[data-act="ptNext"]'); await wait(pt);
  ck('part 1 has only optional questions (weight, height)', /2 \/ 9/.test(await step(pt)));
  await pt.click('[data-act="ptNext"]'); await wait(pt);
  ck('an unanswered required question stops "next" and is highlighted', /2 \/ 9/.test(await step(pt)) && await pt.evaluate(() => document.querySelectorAll('.pq-item.miss').length === 1 && /กรุณาตอบ/.test(document.querySelector('.pq-item.miss').innerText)));
  ck('v5: an error summary at the top names the question, links to it and takes the focus', await pt.evaluate(() => { const s = document.querySelector('#pt-errsum'); return !!s && s.getAttribute('role') === 'alert' && document.activeElement === s && /ยังมีข้อที่ต้องตอบอีก 1 ข้อ/.test(s.innerText) && !!s.querySelector('a[href="#pq-dz"]') && !!document.querySelector('.pq-item.miss .pq-err svg'); }));
  await pt.click('.pq-item[data-q="dz"] [data-v="ht"]'); await wait(pt);
  ck('ticking high blood pressure asks the follow-up questions', await pt.evaluate(() => !!document.querySelector('.pq-item[data-q="htCtl"]') && !!document.querySelector('.pq-item[data-q="admit6"]') && !document.querySelector('.pq-item.miss')));
  await pt.click('.pq-item[data-q="dz"] [data-v="None"]'); await wait(pt);
  ck('"none of these" clears the other ticks and the follow-ups', await pt.evaluate(() => document.querySelectorAll('.pq-item[data-q="dz"] .pq-o.on').length === 1 && !document.querySelector('.pq-item[data-q="htCtl"]')));
  ck('v5: answers are real check boxes / radio buttons inside a labelled group, and the error summary is gone once answered', await pt.evaluate(() => { const g = document.querySelector('.pq-item[data-q="dz"]'), r = document.querySelector('.pq-item[data-q="admit6"], .pq-item[data-q="uri"]') || g; return g.getAttribute('role') === 'group' && document.getElementById(g.getAttribute('aria-labelledby')) && g.querySelectorAll('input[type=checkbox]').length >= 10 && g.querySelector('input[value="None"]').checked && !document.querySelector('#pt-errsum'); }));
  ck('phone layout: no sideways scrolling (question part)', await noOverflow(pt));
  await pt.click('[data-act="ptBack"]'); await wait(pt); await pt.fill('.pq-item[data-q="bw"] input', '76'); await pt.fill('.pq-item[data-q="ht"] input', '173'); await pt.click('[data-act="ptNext"]'); await wait(pt);
  ck('going back and forth keeps the answers', await pt.evaluate(() => document.querySelector('.pq-item[data-q="dz"] [data-v="None"]').classList.contains('on')));
  const seen = await toReview(pt, { allergy: 'yes', allergyTxt: 'Penicillin — rash', ask: 'จะเจ็บไหมคะ' });
  const flat = seen.flat();
  ck('a man is not asked about pregnancy; day-surgery questions are asked (o=1)', !flat.includes('preg') && flat.includes('care24') && flat.includes('near'), flat);
  ck('no clinician-only item (blood pressure, examination, lab results) is shown to the patient', !flat.some(k => ['sbp', 'dbp', 'exam', 'labAbn', 'hba1c'].includes(k)));
  ck('the activity questions are skipped for a patient who climbs two flights and has no heart or lung disease', !flat.includes('dasi'));
  ck('the allergy detail was asked because the patient said yes', flat.includes('allergyTxt'));
  body = await txt(pt);
  ck('review page lists the answers in the patient\'s words', (await step(pt)) === 'review' && /Penicillin — rash/.test(body) && /76 kg/.test(body) && /ไม่มีโรคประจำตัว/.test(body), body.slice(0, 160));
  ck('yes / no answers are shown in words, never as stored values', /ไม่ใช่/.test(body) && await pt.evaluate(() => ![...document.querySelectorAll('.pq-rev td, .pq-rev dd, .pq-rev span, .pq-rev b')].some(e => /^(yes|no|unk)$/.test(e.textContent.trim()))));
  ck('phone layout: no sideways scrolling (review)', await noOverflow(pt));
  await pt.click('.pq-revh [data-i="4"]'); await wait(pt);
  ck('"edit" on the review page jumps back to that part', /5 \/ 9/.test(await step(pt)));
  for (let i = 0; i < 6 && (await step(pt)) !== 'review'; i++) { await pt.click('[data-act="ptNext"]'); await wait(pt); }
  await switchLang(pt, 'en');
  ck('the patient can switch to English at any point (and comes back to the same page)', (await step(pt)) === 'review' && /Check your answers/.test(await txt(pt)) && /Send my answers/.test(await txt(pt)));
  await switchLang(pt, 'zh');
  ck('…or to Chinese: the review page and the answers in Chinese, the html language set', /检查/.test(await txt(pt)) && /提交答案/.test(await txt(pt)) && await pt.evaluate(() => document.documentElement.lang === 'zh-Hans'));
  await switchLang(pt, 'th');
  /* a failed send keeps the answers and can be retried */
  await pt.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'anesemr.qstore') throw new Error('offline'); return window.__set.call(this, k, v); }; });
  await pt.click('[data-act="ptSend"]'); await wait(pt, 150);
  ck('when sending fails the patient is told and stays on the review page', (await step(pt)) === 'review' && /ส่งคำตอบไม่สำเร็จ/.test(await txt(pt)));
  await pt.evaluate(() => { Storage.prototype.setItem = window.__set; });
  await pt.click('[data-act="ptSend"]'); await wait(pt, 150);
  body = await txt(pt);
  ck('sent: thank-you page with what to bring; no way into the staff system', (await step(pt)) === 'done' && /ส่งคำตอบเรียบร้อยแล้ว/.test(body) && /นำยาทั้งหมด/.test(body) && !(await pt.evaluate(() => !!document.querySelector('[data-act="ptExit"],[data-go],.nav'))));
  ck('phone layout: no sideways scrolling (thank-you page)', await noOverflow(pt));
  let st = await store(pt);
  ck('the answers are in the shared store under the code from the link, with the language', !!st.TESTAA && st.TESTAA.lang === 'th' && st.TESTAA.pid === 'P52' && st.TESTAA.ods === 1 && st.TESTAA.via === 'phone' && st.TESTAA.ans.allergyTxt === 'Penicillin — rash' && st.TESTAA.ans.stairs === 'yes' && Array.isArray(st.TESTAA.ans.dz), Object.keys(st));

  /* ================= 2. the staff screen on "another device" picks them up ================= */
  const staff = await openPage('', { width: 1280, height: 860 });
  await staff.evaluate(() => { window.AnesEMR.state.lang = 'en'; window.AnesEMR.login('na01'); window.AnesEMR.go('preOpd', {}); });
  ck('before syncing, the clinic row says "not answered / not screened"', await staff.evaluate(() => !window.AnesEMR.state.db.pq.P52 && window.AnesEMR.v4.pacRoute(window.AnesEMR.state.db.pac.find(a => a.id === 'A9')) === 'tbd'));
  const got = await staff.evaluate(() => window.AnesEMR.v4.pqSync()); await wait(staff, 120);
  let row = await staff.evaluate(() => [...document.querySelectorAll('.tbl.pre tbody tr')].find(tr => /Chaiyut/.test(tr.innerText)).innerText.replace(/\s+/g, ' '));
  ck('"fetch latest answers" brings the questionnaire to the staff screen', got === 1 && await staff.evaluate(() => { const q = window.AnesEMR.state.db.pq.P52; return !!q && q.by === 'patient' && q.via === 'phone' && q.code === 'TESTAA' && q.ans.allergy === 'yes'; }), got);
  ck('the worklist row now shows "answered" and the assessor (nurse anesthetist)', /Answered/.test(row) && /Nurse anesthetist/.test(row) && !/Not screened/.test(row), row);
  ck('the same questionnaire is not counted twice', (await staff.evaluate(() => window.AnesEMR.v4.pqSync())) === 0);
  await staff.evaluate(() => window.AnesEMR.go('pacItem', { id: 'A9' })); await wait(staff);
  body = await staff.evaluate(() => document.querySelector('.card.pq').innerText);
  ck('the clinic visit shows the patient\'s answers with flags and where they came from', /Allergy: Penicillin — rash/.test(body) && /patient's phone \(separate system\)/.test(body) && /TESTAA/.test(body) && /STOP-BANG/.test(body), body.slice(0, 200));
  ck('the activity log records the arrival', await staff.evaluate(() => window.AnesEMR.state.db.log.some(x => x.type === 'pq' && /64402\/66/.test(x.msg.en))));

  /* ================= 3. live: QR dialog open on the staff screen while the patient answers ================= */
  await staff.evaluate(() => window.AnesEMR.go('preOpd', {})); await wait(staff);
  await staff.click('[data-act="pqQR"][data-pid="P13"]'); await wait(staff, 120);
  const qr = await staff.evaluate(() => ({ svg: !!document.querySelector('#modal svg.qr path'), code: document.querySelector('#modal code.big').textContent, href: document.querySelector('#modal a[target="_blank"]').getAttribute('href'), waiting: !!document.querySelector('#modal .waitline') }));
  ck('QR dialog: code picture, 6-character code, link with code + patient + day-surgery flag, waiting indicator', qr.svg && /^[A-Z2-9]{6}$/.test(qr.code) && new RegExp(`\\?q=${qr.code}&p=P13&o=1$`).test(qr.href) && qr.waiting, qr);
  const svg0 = await staff.evaluate(() => document.querySelector('#qr-box').innerHTML);
  await staff.selectOption('#qr-lang', 'ru'); await wait(staff, 80);
  const qrRu = await staff.evaluate(() => ({ href: document.querySelector('#qr-link').getAttribute('href'), svg: document.querySelector('#qr-box').innerHTML, open: !document.querySelector('#modal').hidden }));
  ck('v5: choosing Russian in the QR dialog redraws the code with the language in the link (same answer code, dialog stays open)', new RegExp(`\\?q=${qr.code}&p=P13&o=1&l=ru$`).test(qrRu.href) && qrRu.svg !== svg0 && qrRu.open, qrRu.href);
  const pt2 = await openPage(qrRu.href.slice(qrRu.href.indexOf('?')));
  ck('a link with a language skips the picker and opens in that language', (await step(pt2)) === 'id' && await pt2.evaluate(() => document.documentElement.lang === 'ru' && /Анкета/.test(document.body.innerText)));
  await pt2.fill('#pt-yob', '1979'); await pt2.click('[data-act="ptVerify"]'); await wait(pt2);
  ck('the year of birth is also accepted in the Christian era', /1 \/ 9/.test(await step(pt2)));
  await toReview(pt2, { cp: 'yes' });
  await pt2.click('[data-act="ptSend"]'); await wait(pt2, 150);
  ck('second patient sent', (await step(pt2)) === 'done');
  await staff.waitForFunction(() => !!window.AnesEMR.state.db.pq.P13, null, { timeout: 9000 }).catch(() => {});
  await wait(staff, 200);
  ck('the answers arrive by themselves within seconds; the dialog closes', await staff.evaluate(() => !!window.AnesEMR.state.db.pq.P13 && document.querySelector('#modal').hidden && window.AnesEMR.v4.SYNC.watch === null));
  ck('v5: the staff side knows the answers came in Russian', await staff.evaluate(() => window.AnesEMR.state.db.pq.P13.lang === 'ru'));
  row = await staff.evaluate(() => [...document.querySelectorAll('.tbl.pre tbody tr')].find(tr => /Nattapon/.test(tr.innerText)).innerText.replace(/\s+/g, ' '));
  ck('chest pain reported by the patient: the row shows a trigger and the anesthesiologist route', /Answered/.test(row) && /Anesthesiologist/.test(row) && /\b1\b/.test(row), row);

  /* ================= 4. clinic device (kiosk) ================= */
  await staff.evaluate(() => window.AnesEMR.go('pacItem', { id: 'A5' })); await wait(staff);
  await staff.click('.card.pq.none [data-act="pqKiosk"]'); await wait(staff, 120);
  ck('"answer on this device" turns the screen into the patient system, starting with the language picker', await staff.evaluate(() => window.AnesEMR.mode() === 'patient' && !!document.querySelector('.ptapp') && !document.querySelector('.nav') && !document.querySelector('.top')) && (await step(staff)) === 'lang');
  await pick(staff, 'th');
  const yob = await staff.evaluate(() => +window.AnesEMR.state.db.P.P23.dob.slice(0, 4) + 543);
  await staff.fill('#pt-yob', String(yob)); await staff.click('[data-act="ptVerify"]'); await wait(staff);
  const seenK = (await toReview(staff, {})).flat();
  ck('a woman of child-bearing age is asked about pregnancy', seenK.includes('preg'), seenK.slice(-12));
  await staff.click('[data-act="ptSend"]'); await wait(staff, 150);
  ck('the thank-you page on a clinic device has "hand the device back"', await staff.evaluate(() => !!document.querySelector('[data-act="ptExit"]')));
  await staff.click('[data-act="ptExit"]'); await wait(staff, 120);
  body = await staff.evaluate(() => (document.querySelector('.card.pq') || {}).innerText || '');
  ck('back on the staff screen, same visit, answers marked as from a clinic device', await staff.evaluate(() => window.AnesEMR.mode() === 'staff' && window.AnesEMR.state.user.u === 'na01' && window.AnesEMR.state.route.v === 'pacItem' && window.AnesEMR.state.db.pq.P23.via === 'kiosk') && /clinic device/.test(body), body.slice(0, 160));
  ck('v5: the staff screen is back in the staff language (the patient\'s language is forgotten)', await staff.evaluate(() => window.AnesEMR.state.plang === null && document.documentElement.lang === 'en'));

  /* ================= 5. "For patients" on the sign-in page ================= */
  const pg3 = await openPage('');
  await pg3.evaluate(() => { window.AnesEMR.state.lang = 'th'; window.AnesEMR.logout(); }); await wait(pg3);   /* the staff page above left English as the saved language */
  ck('phone layout: sign-in page has no sideways scrolling', await noOverflow(pg3) && await pg3.evaluate(() => !!document.querySelector('.login')));
  await pg3.click('[data-act="ptOpen"]'); await wait(pg3);
  ck('"For patients" opens the patient system at the language picker, then the HN step', (await step(pg3)) === 'lang' && !!(await pick(pg3, 'th'), true) && (await step(pg3)) === 'find');
  await pg3.fill('#pt-hn', '70011/68'); await pg3.fill('#pt-yob', '2500'); await pg3.click('[data-act="ptFind"]'); await wait(pg3);
  ck('HN with the wrong year of birth finds nothing', (await step(pg3)) === 'find' && /ไม่พบ/.test(await txt(pg3)));
  await pg3.fill('#pt-yob', '2533'); await pg3.click('[data-act="ptFind"]'); await wait(pg3);
  ck('HN with the right year starts the questionnaire', /1 \/ /.test(await step(pg3)));
  await pg3.click('.pt-foot [data-act="ptExit"]'); await wait(pg3);
  ck('"back to the staff sign-in page" returns to sign-in', await pg3.evaluate(() => !!document.querySelector('.login') && window.AnesEMR.mode() === 'staff'));

  /* ================= 6. bad links ================= */
  const pg4 = await openPage('?q=ZZZZ99&p=P999');
  await pick(pg4, 'th');
  ck('a link for an unknown patient falls back to the HN step', (await step(pg4)) === 'find' && await pg4.evaluate(() => window.AnesEMR.mode() === 'patient'));
  const pg5 = await openPage('?q=%3Cscript%3Ealert(1)%3C/script%3E&p=abc&o=9');
  ck('a malformed link is ignored (staff sign-in page, nothing injected)', await pg5.evaluate(() => window.AnesEMR.mode() === 'staff' && JSON.stringify(window.AnesEMR.v4.BOOT()) === '{}' && !!document.querySelector('.login')));
  const pg6 = await openPage('?app=patient&l=xx');
  ck('?app=patient opens the patient system without a code; an unknown language is ignored (picker shown)', (await step(pg6)) === 'lang' && await pg6.evaluate(() => JSON.stringify(window.AnesEMR.v4.BOOT()) === '{"app":"patient"}'));
  await pick(pg6, 'th');
  ck('…then the HN step', (await step(pg6)) === 'find');

  /* ================= 7. staff phone layout for the new screens ================= */
  const m = await openPage('');
  await m.evaluate(() => { window.AnesEMR.state.lang = 'th'; window.AnesEMR.login('na01'); });
  const badL = [];
  for (const [v, p] of [['systems', {}], ['preOpd', {}], ['preIpd', {}], ['pqList', {}], ['rules', {}], ['consult', { id: 'PC11' }], ['consult', { id: 'PC9' }], ['pacItem', { id: 'A11' }], ['consultNew', { src: 'opd' }]]) { await m.evaluate(([a, b]) => window.AnesEMR.go(a, b), [v, p]); await wait(m, 70); if (!(await noOverflow(m))) badL.push(v + JSON.stringify(p) + ' ' + await m.evaluate(() => document.documentElement.scrollWidth)); }
  await m.evaluate(() => window.AnesEMR.login('admin01')); for (const v of ['adminUsers', 'adminRules', 'adminLog']) { await m.evaluate(a => window.AnesEMR.go(a, {}), v); await wait(m, 70); if (!(await noOverflow(m))) badL.push(v + ' ' + await m.evaluate(() => document.documentElement.scrollWidth)); }
  await m.evaluate(() => { window.AnesEMR.login('na01'); window.AnesEMR.go('preOpd', {}); }); await wait(m);
  await m.evaluate(() => document.querySelector('[data-act="pqQR"]').click()); await wait(m, 120);
  if (!(await m.evaluate(() => { const b = document.querySelector('.m-box').getBoundingClientRect(); return b.left >= 0 && b.right <= window.innerWidth + 1 && !!document.querySelector('#modal svg.qr'); }))) badL.push('QR dialog');
  ck('phone layout: the new staff screens and the QR dialog fit a 390 px screen', badL.length === 0, badL);

  ck('no page errors', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
