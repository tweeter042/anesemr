/* v8 — pictograms in the patient's questionnaires, and the accessibility work that came with them.
   The rule under test: a picture is decoration for words that say the same. Take every picture away and the questionnaire reads,
   sounds and works exactly as before. So the checks are about what the pictures must NOT change (names of controls, spoken text,
   width of the page) as much as about their being there. */
const { chromium } = require('playwright');
const path = require('path');
const AXE = require.resolve('axe-core/axe.min.js');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'wcag2aaa', 'best-practice'];
(async () => {
  const browser = await chromium.launch(); let n = 0, fails = 0; const errors = [];
  const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail).slice(0, 600))); };
  const open = async (q, vp, ctxOpts) => { const ctx = await browser.newContext({ viewport: vp || { width: 390, height: 844 }, ...(ctxOpts || {}) }); const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(e.message)); await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await pg.goto(URL0 + q); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v8); await pg.waitForTimeout(150); return pg; };
  const start = async (pg, yob) => { await pg.fill('#pt-yob', yob || '1998'); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(150); };
  const sec = async (pg, i, ans) => { await pg.evaluate(([i, ans]) => { const A = window.AnesEMR, P = A.v5.pt(); Object.assign(P.ans, ans || {}); P.step = 'sec'; P.i = i; P.miss = []; A.v5.ptRender(); }, [i, ans || {}]); await pg.waitForTimeout(120); };
  const axe = async pg => { if (!(await pg.evaluate(() => !!window.axe))) await pg.addScriptTag({ path: AXE }); return pg.evaluate(async tags => (await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, n: x.nodes.length, at: x.nodes.slice(0, 2).map(y => y.target.join(' ').slice(0, 60)) })), TAGS); };
  /* answers that open every follow-on question */
  const ALL = { dz: ['ht', 'dm', 'heart', 'stroke', 'asthma', 'copd', 'kidney', 'thyroid', 'seizure', 'other'], hrt: ['mi'], stairs: 'no', snore: 'yes', medGrp: ['herb'], allergy: 'yes', prevAnes: 'yes' };

  /* ---------- the tables ---------- */
  const pg = await open('?q=PIC8A&p=P7&l=en'); await start(pg);
  const tb = await pg.evaluate(() => { const A = window.AnesEMR, V = A.v8, qs = [...A.v4.PQ.flatMap(s => s.q.map(q => ({ ...q, sec: s.id }))), ...A.v6.FU_ALL.map(q => ({ ...q, sec: q.sec.id }))];
    const secs = [...new Set(qs.map(q => q.sec))], has = k => !!k && V.ppicBody(k).length > 20, opts = q => (q.o || []).map(o => o.v);
    return { nq: qs.length, noPic: qs.filter(q => !has(V.PQ_PIC[q.k])).map(q => q.k), noSec: secs.filter(s => !has(V.PQ_SEC_PIC[s])), extraQ: Object.keys(V.PQ_PIC).filter(k => !qs.some(q => q.k === k)),
      dasi: V.DASI_PIC.length === A.kb.DASI_ITEMS.length && V.DASI_PIC.every(has),
      optBad: Object.entries(V.PQ_OPT_PIC).flatMap(([k, m]) => { const q = qs.find(x => x.k === k); if (!q) return [k + ': no such question']; const o = opts(q); return [...o.filter(v => !has(m[v])).map(v => `${k}.${v}: no picture`), ...Object.keys(m).filter(v => !o.includes(v)).map(v => `${k}.${v}: no such answer`)]; }),
      ticks: Object.values(V.PQ_OPT_PIC).flatMap(m => Object.values(m)).filter(x => x === 'check' || x === 'x'), ynPics: qs.filter(q => q.t === 'yn' && V.PQ_OPT_PIC[q.k]).map(q => q.k),
      names: V.names().length, drawn: V.names().every(k => /^(<(path|circle|rect|ellipse)[^>]*\/>)+$/.test(V.PPIC[k])), noText: V.names().every(k => !/<text|<title|<image|href|url\(/.test(V.PPIC[k])),
      tidy: V.names().filter(k => /\.\d00\b|NaN|undefined/.test(V.PPIC[k])) }; });
  check(`every one of the ${tb.nq} questions of both questionnaires has a picture, and every part has one`, tb.nq >= 60 && tb.noPic.length === 0 && tb.noSec.length === 0 && tb.extraQ.length === 0, tb);
  check('every activity of the activity list has a picture (12)', tb.dasi);
  check('lists of answers: a picture for every answer of the list, none left over, none for an answer that does not exist', tb.optBad.length === 0, tb.optBad);
  check('no tick or cross is ever the picture of an answer, and yes / no questions have no answer pictures (a tick beside "yes" would read as "chosen")', tb.ticks.length === 0 && tb.ynPics.length === 0, [tb.ticks, tb.ynPics]);
  check(`the ${tb.names} new pictograms are plain line drawings: shapes only, no text, no outside file`, tb.names >= 55 && tb.drawn && tb.noText && tb.tidy.length === 0, tb.tidy);

  /* ---------- on the page ---------- */
  const nsec = await pg.evaluate(() => window.AnesEMR.v4.PQ.filter(s => !s.w).length);
  let items = 0, bad = [], optPics = 0;
  for (let i = 0; i < nsec; i++) {
    await sec(pg, i, ALL);
    const r = await pg.evaluate(() => { const A = window.AnesEMR, P = A.v5.pt(), out = { items: 0, bad: [], opt: 0 };
      document.querySelectorAll('.pq-item').forEach(it => { out.items++; const k = it.dataset.q, pics = it.querySelectorAll(':scope > .pq-h > .pp-ic');
        if (pics.length !== 1 || pics[0].getAttribute('aria-hidden') !== 'true' || !pics[0].querySelector('svg')) out.bad.push(k + ': question picture');
        if (it.querySelectorAll('.pp-ic:not([aria-hidden="true"]), .pp-ic [tabindex], .pp-ic a, .pp-ic button, .pp-ic title').length) out.bad.push(k + ': a picture is exposed or focusable');
        const os = [...it.querySelectorAll(':scope > .pq-opts > .pq-o')], withPic = os.filter(o => o.querySelector('.pp-o')).length; out.opt += withPic;
        if (withPic && withPic !== os.length) out.bad.push(k + ': some answers have a picture and some do not');
        /* the name of every control is its words and nothing else */
        os.forEach(o => { const words = o.querySelector(':scope > span:last-of-type').textContent; if (o.textContent !== words) out.bad.push(k + ': answer text changed'); });
        const lab = it.querySelector('.pq-q'), q = [...A.v4.PQ.flatMap(s => s.q)].find(x => x.k === k); if (q && !lab.textContent.startsWith(q.l.en.replace(/\{(\w+)\}/g, (m, d) => d))) { /* drug names are filled in — compare the start only */ if (!lab.textContent.startsWith(q.l.en.split('{')[0])) out.bad.push(k + ': question text changed'); } });
      const st = document.querySelector('.pq-steps'), lis = [...st.children], h1 = document.querySelector('.pt-main h1');
      out.step = { hidden: st.getAttribute('aria-hidden') === 'true', n: lis.length, now: lis.findIndex(l => l.classList.contains('now')), done: lis.filter(l => l.classList.contains('done')).length, i: P.i, words: /Part \d+ \/ \d+/.test(document.querySelector('.pq-step').textContent) };
      out.h1 = { pic: !!h1.querySelector('.pp-ic[aria-hidden="true"]'), text: h1.textContent, focus: h1.getAttribute('tabindex') === '-1' }; out.wide = document.documentElement.scrollWidth - innerWidth; return out; });
    items += r.items; optPics += r.opt; bad.push(...r.bad);
    if (!(r.step.hidden && r.step.n >= nsec && r.step.now === r.step.i && r.step.done === r.step.i && r.step.words)) bad.push(`part ${i}: the row of parts ${JSON.stringify(r.step)}`);
    if (!r.h1.pic || !r.h1.focus || r.wide > 0) bad.push(`part ${i}: heading or width ${JSON.stringify(r.h1)} ${r.wide}`);
  }
  check(`walking all ${nsec} parts with every follow-on question open (${items} question cards, ${optPics} answer pictures): each card has one hidden picture, lists have all or none, no control's words changed, the row of parts agrees with "Part i / n", nothing is wider than a phone`, items >= 40 && optPics >= 40 && bad.length === 0, bad.slice(0, 6));
  await sec(pg, 5, ALL);
  check('the question about the mouth and the neck shows the two drawings of the staff form, hidden from screen readers', await pg.evaluate(() => { const f = document.querySelector('#pq-neck .pq-fig'); return !!f && f.getAttribute('aria-hidden') === 'true' && f.querySelectorAll('svg').length === 2; }));
  await sec(pg, 2, ALL);
  check('activity list: a picture before each of the 12 activities; the name of each yes / no pair is still the activity', await pg.evaluate(() => { const rows = [...document.querySelectorAll('.pq-drow')]; return rows.length === 12 && rows.every(r => r.querySelector('.pq-dl > .pp-d[aria-hidden="true"]') && r.getAttribute('aria-labelledby') === r.querySelector('.pq-dl').id && r.querySelector('.pq-dl').textContent.trim().length > 5); }));
  /* what is read aloud does not mention a picture */
  const spoken = await pg.evaluate(() => window.AnesEMR.v5.speakPage().map(x => x.t).join(' | '));
  check('reading the page aloud says the same sentences as before: no picture adds a word', spoken.length > 200 && !/svg|path|undefined|\[object/.test(spoken) && /Heart and exertion/.test(spoken), spoken.slice(0, 120));
  /* review page */
  await pg.evaluate(() => { const A = window.AnesEMR, P = A.v5.pt(); P.step = 'review'; A.v5.ptRender(); }); await pg.waitForTimeout(100);
  check('review page: each part\'s heading carries its picture; the heading text is the part\'s name', await pg.evaluate(() => { const hs = [...document.querySelectorAll('.pq-rev h2')]; return hs.length >= 7 && hs.every(h => h.querySelector('.pp-ic[aria-hidden="true"]') && h.textContent.trim().length > 3); }));

  /* ---------- sizes, contrast, text size ---------- */
  await sec(pg, 1, ALL);
  const sz = await pg.evaluate(() => { const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const pairs = [...document.querySelectorAll('.pp-ic')].map(t => { const cs = getComputedStyle(t); let bg = cs.backgroundColor, p = t; while (/rgba\(0, 0, 0, 0\)|transparent/.test(bg) && (p = p.parentElement)) bg = getComputedStyle(p).backgroundColor; return cr(getComputedStyle(t.querySelector('svg')).stroke, bg); });
    const q = document.querySelector('.pq-h > .pp-ic').getBoundingClientRect(), o = document.querySelector('.pq-o').getBoundingClientRect(), unit = null;
    return { min: +Math.min(...pairs).toFixed(2), n: pairs.length, q: Math.round(q.width), oH: Math.round(o.height), lh: parseFloat(getComputedStyle(document.querySelector('.pq-o')).lineHeight) / parseFloat(getComputedStyle(document.querySelector('.pq-o')).fontSize) }; });
  check(`contrast of every picture's lines against its own background: the lowest of ${sz.n} is ${sz.min}:1 (3:1 is asked for a graphic, WCAG 1.4.11; 7:1 is this project's own bar for text)`, sz.n > 30 && sz.min >= 7, sz);
  check('an answer is still a target of 44 px or more, and answers that wrap have a line spacing of 1.5', sz.oH >= 44 && sz.lh >= 1.49, sz);
  await pg.click('[data-act="ptSize"][data-d="1"]'); await pg.waitForTimeout(100);
  const q2 = await pg.evaluate(() => Math.round(document.querySelector('.pq-h > .pp-ic').getBoundingClientRect().width));
  check('pictures grow with the reader\'s text size', q2 > sz.q, [sz.q, q2]);
  await sec(pg, 0, {});
  check('the unit beside a number field (kg, cm) meets 7:1', await pg.evaluate(() => { const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const u = document.querySelector('#pq-bw .unit span'); return (1.05) / (lum(getComputedStyle(u).color) + 0.05) >= 7; }));
  await pg.close();

  /* ---------- very large text on the narrowest phone: words first ---------- */
  const nar = await open('?q=PIC8B&p=P7&l=km', { width: 320, height: 700 }); await start(nar);
  for (let i = 0; i < 6; i++) await nar.click('[data-act="ptSize"][data-d="1"]', { timeout: 300 }).catch(() => {});
  await sec(nar, 4, ALL);
  const big = await nar.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, optShown: [...document.querySelectorAll('.pp-o')].filter(e => getComputedStyle(e).display !== 'none').length, qShown: [...document.querySelectorAll('.pq-h > .pp-ic')].filter(e => getComputedStyle(e).display !== 'none').length, scale: document.querySelector('#pt-sizev').textContent, steps: Math.round(document.querySelector('.pq-steps').getBoundingClientRect().width) }));
  check('320 px at the largest text size, Khmer, the medicines page: the pictures step aside and the page is not wider than the screen', big.wide <= 0 && big.optShown === 0 && big.qShown === 0 && big.steps <= 320, big);
  await nar.close();
  const nar2 = await open('?q=PIC8C&p=P7&l=th', { width: 320, height: 700 }); await start(nar2); await sec(nar2, 1, ALL);
  check('320 px at the ordinary text size: all pictures are shown and the page fits', await nar2.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.pp-o, .pq-h > .pp-ic')].every(e => getComputedStyle(e).display !== 'none') && document.querySelectorAll('.pp-o').length > 15));
  await nar2.close();

  /* ---------- keyboard: the whole answer comes into view with its focus ring ---------- */
  const kb = await open('?q=PIC8D&p=P7&l=en'); await start(kb); await sec(kb, 1, ALL);
  const stops = []; for (let i = 0; i < 70; i++) { await kb.keyboard.press('Tab'); const r = await kb.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const t = e.closest('label.pq-o') || e, b = t.getBoundingClientRect(), top = document.elementFromPoint(b.left + b.width / 2, Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2))); return { id: e.id || e.className, inView: b.top >= 0 && b.bottom <= innerHeight, covered: !(top && (t.contains(top) || top.contains(t))), pic: !!e.closest('.pp-ic') }; }); if (!r) break; stops.push(r); }
  check(`keyboard: ${stops.length} stops on the page, each one wholly in view and not covered when it has focus (WCAG 2.4.11 / 2.4.12); no picture is a stop`, stops.length > 25 && stops.every(s => s.inView && !s.covered && !s.pic), stops.filter(s => !s.inView || s.covered).slice(0, 4));
  await kb.close();

  /* ---------- forced colours (Windows high contrast) and "more contrast" ---------- */
  const fc = await open('?q=PIC8E&p=P7&l=th', null, { forcedColors: 'active' }); await start(fc); await sec(fc, 1, { dz: ['dm'] });
  const f = await fc.evaluate(() => { const g = (s, p) => getComputedStyle(document.querySelector(s))[p]; const on = document.querySelector('.pq-o.on .pp-o'), svg = on.querySelector('svg');
    return { border: parseFloat(g('.pq-h > .pp-ic', 'borderTopWidth')), onBg: getComputedStyle(on).backgroundColor, onInk: getComputedStyle(svg).stroke, now: parseFloat(g('.pq-steps li.now .pp-s', 'borderTopWidth')), doneBg: g('.pq-steps li.done .pp-s', 'backgroundColor'), doneInk: getComputedStyle(document.querySelector('.pq-steps li.done svg')).stroke }; });
  check('forced colours: every picture keeps an outline, a chosen answer\'s picture stays visible (ink differs from its background), the present part has a thick ring and an answered part is filled', f.border >= 1 && f.onBg !== f.onInk && f.now >= 3 && f.doneBg !== f.doneInk, f);
  await fc.close();
  const mc = await open('?q=PIC8F&p=P7&l=th', null, { contrast: 'more' }).catch(() => null);
  if (mc) { await start(mc); await sec(mc, 1, {}); check('a reader who asks for more contrast gets darker outlines around answers', await mc.evaluate(() => getComputedStyle(document.querySelector('.pq-o')).borderTopColor === 'rgb(23, 38, 43)')); await mc.close(); }

  /* ---------- the checker: A, AA, AAA and best practice, on every step ---------- */
  for (const [lang, vp, grow] of [['th', { width: 390, height: 844 }, 0], ['en', { width: 1280, height: 900 }, 0], ['my', { width: 320, height: 700 }, 6]]) {
    const a = await open(`?q=PIC8${lang.toUpperCase()}&p=P7&l=${lang}`, vp); const found = [];
    found.push(...(await axe(a)).map(v => ({ page: 'identity', ...v }))); await start(a);
    for (let i = 0; i < grow; i++) await a.click('[data-act="ptSize"][data-d="1"]', { timeout: 300 }).catch(() => {});
    for (let i = 0; i < nsec; i++) { await sec(a, i, ALL); found.push(...(await axe(a)).map(v => ({ page: 'part ' + i, ...v }))); }
    await a.evaluate(() => { const A = window.AnesEMR, P = A.v5.pt(); P.step = 'review'; A.v5.ptRender(); }); await a.waitForTimeout(100); found.push(...(await axe(a)).map(v => ({ page: 'review', ...v })));
    check(`[${lang} ${vp.width}px${grow ? ', largest text' : ''}] axe-core at WCAG 2.2 A + AA + AAA and best practice: no finding on the identity page, the ${nsec} parts and the review page (every part of the page is in a landmark)`, found.length === 0, found.slice(0, 4));
    await a.close();
  }
  /* the follow-up after surgery uses the same pictures */
  const fu = await open('?q=PIC8FU&p=P7&f=1sbg&l=th'); const fv0 = await axe(fu); await start(fu);
  const fr = await fu.evaluate(() => { const it = [...document.querySelectorAll('.pq-item')]; const pain = [...document.querySelectorAll('#pq-fPain .pq-o')]; return { n: it.length, pics: it.every(i => i.querySelector(':scope > .pq-h > .pp-ic[aria-hidden="true"]')), faces: pain.length === 4 && pain.every(o => o.querySelector('.pp-o')), ynNone: document.querySelectorAll('#pq-fFever .pp-o').length === 0, wide: document.documentElement.scrollWidth - innerWidth }; });
  const fv = await axe(fu);
  check('follow-up after surgery: every question has its picture, the four pain answers each have a face, yes / no answers have none; the checker finds nothing', fr.n >= 7 && fr.pics && fr.faces && fr.ynNone && fr.wide <= 0 && fv0.length === 0 && fv.length === 0, [fr, fv0, fv]);
  await fu.close();

  check('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close(); console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
})();
