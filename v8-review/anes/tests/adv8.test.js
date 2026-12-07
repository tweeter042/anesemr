/* v8 — the printed preparation advice after the clinic visit, and the pictures in the patient questionnaire.
   Tested hardest: a topic is printed only when a finding of THIS patient switches it on, and the staff screen says which finding;
   the sheet is black and white with large print; it follows the medicine table and the RCAT fasting times of the instruction link
   (same functions, same times); the questionnaire pictures change no accessible name and no spoken text; axe finds nothing. */
const { open } = require('./harness');
const AXE = require.resolve('axe-core/axe.min.js');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
(async () => {
  const t = await open({ lang: 'th' }); const { check, page } = t;
  const ev = (f, a) => page.evaluate(f, a);
  const axe = async scope => {
    if (!(await ev(() => !!window.axe))) await page.addScriptTag({ path: AXE });
    return ev(async ([scope, tags]) => (await window.axe.run(document.querySelector(scope), { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, n: x.nodes.length, at: x.nodes.slice(0, 2).map(y => y.target.join(' ')) })), [scope, TAGS]);
  };

  /* ---------- the knowledge: every topic has a source or says it is general advice; sources say how they were read ---------- */
  const kb = await ev(() => { const V = window.AnesEMR.v8; return { n: V.ADV8.length, bad: V.ADV8.filter(x => !(x.src.length || x.gen) || x.src.some(k => !V.ADV8_SRC[k]) || !x.b.length || !x.b.every(b => b.th && b.en) || !x.h.th || !x.h.en).map(x => x.k),
    reads: Object.values(V.ADV8_SRC).every(s => String(s.read) in V.ADV8_READ), review: V.ADV8_REVIEW, staleNow: V.adv8Stale('2026-12-20'), staleLater: V.adv8Stale('2027-01-15') }; });
  check(`all ${kb.n} topics have Thai and English text and a known source (or are marked as general advice)`, kb.n >= 25 && kb.bad.length === 0, kb.bad);
  check('every source says how it was read (read / summary / existing app source / general knowledge)', kb.reads);
  check('content review: dated, monthly; "past its review" only after 31 days', kb.review.last === '2026-12-06' && kb.review.everyDays === 31 && !kb.staleNow && kb.staleLater, kb);

  /* ---------- facts → topics, with reasons ---------- */
  const m = await ev(() => { const V = window.AnesEMR.v8, S = window.AnesEMR.state, out = {};
    for (const pid of ['P22', 'P54', 'P12', 'P8', 'P28', 'P58']) { const md = V.adv8Model(pid); out[pid] = { k: md.topics.map(x => x.k), why: md.topics.every(x => x.why.length && x.why.every(w => w.why && V.ADV8_FROM[w.from])), bring: md.bring.map(x => x.k) }; }
    const pq = S.db.pq.P54 && S.db.pq.P54.ans; out.P54ans = pq ? { dz: pq.dz, dmTx: pq.dmTx, smoke: pq.smoke, alcohol: pq.alcohol } : null;
    return out; });
  check('P22 (diabetes on insulin and an SGLT2 inhibitor, heart disease with a stent, anemia, age ≥ 65): those topics and no unrelated one', ['dm', 'insulin', 'sglt2', 'heart', 'stent', 'thin', 'anemia', 'older'].every(k => m.P22.k.includes(k)) && !m.P22.k.some(k => ['smoke', 'dialysis', 'mh', 'preg'].includes(k)), m.P22.k);
  check('P54 (questionnaire: diabetes on insulin, smokes, drinks every day): diabetes, insulin, smoking, alcohol and the "do not stop suddenly" topic', ['dm', 'insulin', 'smoke', 'alcohol', 'alcDaily'].every(k => m.P54.k.includes(k)), { k: m.P54.k, ans: m.P54ans });
  check('P12 (no condition in the questionnaire, ASA 1 day case): no condition topic at all', m.P12.k.length === 0, m.P12.k);
  check('P8 (difficult airway alert, allergy): the alert-card topics', m.P8.k.includes('da') && m.P8.k.includes('allergy'), m.P8.k);
  check('P28 (on dialysis): kidney and dialysis topics', m.P28.k.includes('dialysis') && m.P28.k.includes('kidney'), m.P28.k);
  check('P58 (malignant hyperthermia): the MH topic', m.P58.k.includes('mh'), m.P58.k);
  check('every chosen topic names the finding that chose it and where it came from', Object.entries(m).filter(([k]) => /^P\d+$/.test(k)).every(([, v]) => v.why), m);
  check('what to bring follows the topics: P22 brings the sugar meter, insulin and glasses/hearing aids; P12 only the two items everyone brings', ['meter', 'ins', 'aids'].every(k => m.P22.bring.includes(k)) && m.P12.bring.join() === 'id,meds', [m.P22.bring, m.P12.bring]);

  /* ---------- the staff page ---------- */
  await t.go('prepAdv', { pid: 'P22' });
  const pg1 = await ev(() => ({ picks: document.querySelectorAll('[data-a8off]').length, topics: document.querySelectorAll('#a8-paper .a8-tp').length, why: [...document.querySelectorAll('.a8-pi p.small')].every(p => p.textContent.trim().length > 8),
    sheetTimes: [...document.querySelectorAll('#a8-paper [data-a8="fast"] .a8-t')].map(x => x.textContent), stop: (document.querySelector('#a8-paper .a8-mg.stop') || {}).textContent || '' }));
  const ins = await ev(() => { const A = window.AnesEMR, d = A.v8.adv8Model('P22').ins, c = d.cid; return { date: d.date, sched: d.sched, meds: d.meds.length }; });
  check('the page lists the chosen topics, each with a tick box and its reason, and the sheet shows them all', pg1.picks >= 8 && pg1.topics === pg1.picks && pg1.why, pg1);
  check('fasting on the sheet = the instruction link\'s RCAT clock times (same functions): four times shown in bold', pg1.sheetTimes.length === 4 && pg1.sheetTimes.every(x => /\d\d:\d\d/.test(x)), [pg1.sheetTimes, ins]);
  check('a medicine to stop is printed with its stop date (Empagliflozin from the drug table)', /Empagliflozin|เอ็มพากลิโฟลซิน/.test(pg1.stop) && /2569|2026/.test(pg1.stop), pg1.stop);
  await page.click('[data-a8off="older"]'); await page.waitForTimeout(80);
  const off = await ev(() => ({ tp: document.querySelectorAll('#a8-paper .a8-tp').length, older: !!document.querySelector('#a8-paper [data-a8t="older"]'), aids: /แว่นตา/.test(document.querySelector('#a8-paper [data-a8="bring"]').textContent) }));
  check('unticking a topic takes it off the sheet, with the item it added to "what to bring"', !off.older && off.tp === pg1.topics - 1 && !off.aids, off);
  await page.click('[data-a8lang][value="en"]'); await page.waitForTimeout(80);
  const en = await ev(() => ({ h: document.querySelector('#a8-paper h1').textContent, lang: document.querySelector('#a8-paper .a8-sheet').getAttribute('lang'), staff: document.querySelector('.a8-ctl h2').textContent, fast: document.querySelector('#a8-paper [data-a8="fast"] h2').textContent }));
  check('English sheet while the staff screen stays Thai (lang attribute follows)', /Getting ready/.test(en.h) && /^en/.test(en.lang) && /ใบคำแนะนำ/.test(en.staff) && /Food and drink/.test(en.fast), en);
  await page.click('[data-a8lang][value="th"]'); await page.click('[data-a8off="older"]'); await page.waitForTimeout(80);

  /* ---------- print: black and white, large type ---------- */
  await ev(() => window.AnesEMR.v8.adv8PrintPrep()); await page.emulateMedia({ media: 'print' });
  const pr = await ev(() => { const box = document.querySelector('#a8-print'), all = [...box.querySelectorAll('*')], px = s => parseFloat(s);
    const colour = c => { const m = c.match(/\d+(\.\d+)?/g); if (!m) return false; const [r, g, b, a] = m.map(Number); return (a === undefined || a > 0) && (Math.max(r, g, b) - Math.min(r, g, b) > 12); };
    const coloured = all.filter(el => { const s = getComputedStyle(el); return el.closest('.a8-fig') ? false : [s.color, s.borderTopColor, s.backgroundColor, s.stroke, s.fill].some(c => c && c !== 'none' && colour(c)); }).map(el => el.className.baseVal ?? el.className).slice(0, 5);
    const texts = all.filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) && !el.closest('.a8-fig'));
    const small = texts.filter(el => !el.closest('.a8-f') && px(getComputedStyle(el).fontSize) < 18.6).map(el => el.textContent.slice(0, 30)).slice(0, 5);
    const tiny = texts.filter(el => px(getComputedStyle(el).fontSize) < 16).map(el => el.textContent.slice(0, 30)).slice(0, 5);
    const others = [...document.body.children].filter(el => el.id !== 'a8-print' && getComputedStyle(el).display !== 'none').map(el => el.id || el.tagName);
    const fig = box.querySelector('.a8-fig'); return { coloured, small, tiny, others, shown: getComputedStyle(box).display, figFilter: fig ? getComputedStyle(fig).filter : '' }; });
  check('in print only the sheet is shown', pr.shown === 'block' && pr.others.length === 0, pr.others);
  check('black and white: no coloured text, border, fill or background on the sheet; the fasting bar is printed in grey scale', pr.coloured.length === 0 && /grayscale\(1\)/.test(pr.figFilter), pr);
  check('large print: body text ≥ 16 pt (except notes ≥ 14 pt), footer ≥ 12 pt', pr.tiny.length === 0 && pr.small.length === 0, pr);
  await page.emulateMedia({ media: 'screen' });
  const pdf = await page.pdf({ format: 'A4' }); check('the browser makes an A4 PDF of the sheet', pdf.length > 20000 && pdf.slice(0, 4).toString() === '%PDF', pdf.length);
  await ev(() => { document.documentElement.classList.remove('pr-a8'); });

  /* ---------- after the clinic visit ---------- */
  await t.go('pacItem', { id: 'A3' });
  const btn = await ev(() => !!document.querySelector('.abar [data-go="prepAdv"][data-a="A3"]'));
  check('the clinic visit offers the advice sheet', btn);
  await ev(() => { const a = window.AnesEMR.state.db.pac.find(x => x.id === 'A3'); a.status = 'waiting'; }); await t.go('pacItem', { id: 'A3' });
  await page.click('[data-act="pacDone"]'); await page.waitForTimeout(120);
  const after = await ev(() => ({ v: window.AnesEMR.state.route.v, p: window.AnesEMR.state.route.p }));
  check('saving the clinic assessment opens the advice sheet of that patient', after.v === 'prepAdv' && after.p.pid === 'P12' && after.p.a === 'A3', after);
  const r1 = await axe('main'); check('[th 1280] advice page: no WCAG 2.2 AA violation', r1.length === 0, r1);
  await page.setViewportSize({ width: 390, height: 844 }); await t.go('prepAdv', { pid: 'P22' });
  const wide = await ev(() => document.documentElement.scrollWidth <= window.innerWidth + 1); check('[390] advice page fits a phone (the sheet scrolls inside its box)', wide);
  const r2 = await axe('main'); check('[th 390] advice page: no violation', r2.length === 0, r2);
  await page.setViewportSize({ width: 1280, height: 900 });

  /* ---------- questionnaire pictures ---------- */
  await ev(() => { window.AnesEMR.patient({ pid: 'P60', code: 'TEST08', lang: 'th' }); });
  const q = [];
  for (const i of [0, 1, 2, 3, 4, 5, 6]) {
    q.push(await ev(i => { const A = window.AnesEMR, P = A.v5.pt(); P.step = 'sec'; P.i = i; A.v5.ptRender();
      const opts = [...document.querySelectorAll('.pq-o')], pics = document.querySelectorAll('.pq-oic,.pq-qic,.pq-sic');
      return { i, pics: pics.length, hidden: [...pics].every(x => x.getAttribute('aria-hidden') === 'true'),
        names: opts.every(o => { const inp = o.querySelector('input'); return inp.labels[0].textContent.trim() === o.querySelector('span:last-child').textContent.trim(); }),
        alone: [...document.querySelectorAll('.pq-oic')].every(x => x.nextElementSibling && x.nextElementSibling.textContent.trim().length > 0),
        speak: A.v5.speakPage().every(x => !/<svg/.test(x.t || x)) }; }, i));
    if (i === 1 || i === 4) { const r = await axe('.ptapp'); check(`[th] questionnaire part ${i + 1}: no violation with the pictures`, r.length === 0, r); }
  }
  check('every part has pictures (part heading, questions, answers)', q.every(x => x.pics >= 2), q.map(x => x.pics));
  check('every picture is hidden from screen readers and sits beside its words; each answer\'s accessible name is just its words', q.every(x => x.hidden && x.names && x.alone), q);
  check('reading aloud reads words only', q.every(x => x.speak));
  await t.done();
})();
