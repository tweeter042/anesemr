/* v5 — accessibility of the patient questionnaire (target: WCAG 2.2 level AA, the basis of the Thai TWCAG 2025; text contrast
   aimed at 7:1). axe-core checks every page in several languages and at the smallest and largest text size; on top of that:
   our own colour-contrast and colour-vision checks, states that do not rely on colour, keyboard use with focus kept, target
   sizes, language attributes, text spacing, and a layout matrix — 14 languages × 4 text sizes × 4 screen widths. */
const { chromium } = require('playwright');
const path = require('path');
const AXE = require.resolve('axe-core/axe.min.js');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
const ALL = ['th', 'en', 'zh', 'es', 'ja', 'my', 'ms', 'lo', 'km', 'vi', 'ru', 'fr', 'ko', 'id'];

/* ---- colour maths: WCAG relative luminance and Machado et al. (2009) colour-vision simulation, severity 1.0 ---- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const unlin = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
const lum = rgb => { const [r, g, b] = rgb.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const M = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]]
};
const sim = (rgb, m) => { const l = rgb.map(lin); return m.map(row => unlin(Math.min(1, Math.max(0, row[0] * l[0] + row[1] * l[1] + row[2] * l[2])))); };

(async () => {
  const browser = await chromium.launch(); let n = 0, fails = 0; const errors = [];
  const ck = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const openPt = async (q, vp, opts = {}) => {
    const pg = await browser.newPage({ viewport: vp || { width: 390, height: 800 }, reducedMotion: opts.reducedMotion || 'no-preference' });
    pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
    await pg.goto(URL0 + q); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v5); return pg;
  };
  const wait = (pg, ms) => pg.waitForTimeout(ms || 50);
  const goPart = (pg, i) => pg.evaluate(i => { const x = document.createElement('button'); x.dataset.act = 'ptGo'; x.dataset.i = i; x.hidden = true; document.querySelector('.ptapp').appendChild(x); x.click(); }, i);
  const openAll = pg => pg.evaluate(() => { for (let pass = 0; pass < 4; pass++) for (const q of [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q)) { const it = document.querySelector(`.pq-item[data-q="${q}"]`); if (!it) continue; if (it.querySelector('.pq-opts.multi')) { for (const v of [...it.querySelectorAll('.pq-o')].map(x => x.dataset.v)) { const lb = document.querySelector(`.pq-item[data-q="${q}"] .pq-o[data-v="${v}"]`); if (v !== 'None' && lb && !lb.classList.contains('on')) lb.click(); } } else { const lb = it.querySelector('.pq-opts:not(.multi):not(.sm) .pq-o[data-v="yes"]'); if (lb && !lb.classList.contains('on')) lb.click(); } } });
  const setScale = (pg, s) => pg.evaluate(s => { const P = window.AnesEMR.v5.pt(); P.scale = s; document.querySelector('.ptapp').style.setProperty('--pt-scale', s); }, s);
  const axe = async (pg, tag) => {
    if (!(await pg.evaluate(() => !!window.axe))) await pg.addScriptTag({ path: AXE });
    const v = await pg.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, n: x.nodes.length, at: x.nodes.slice(0, 2).map(y => y.target.join(' ')) })));
    return v.map(x => tag + ' ' + x.id + ' ×' + x.n + ' ' + x.at.join(' | '));
  };

  /* ---------- 1. axe-core (WCAG 2.2 A + AA) on every page: 5 languages × text size 100 % and 200 % ---------- */
  for (const l of ['th', 'en', 'my', 'zh', 'ru']) for (const s of [1, 2]) {
    const out = [];
    const pg = await openPt(`?q=AXE${l.toUpperCase()}${s}&p=P23&o=1`);
    if (s === 1) out.push(...await axe(pg, 'languages'));
    await pg.click(`.pt-langs [data-l="${l}"]`); await wait(pg); await setScale(pg, s);
    out.push(...await axe(pg, 'identity'));
    await pg.fill('#pt-yob', '1900'); await pg.click('[data-act="ptVerify"]'); await wait(pg); await setScale(pg, s);
    out.push(...await axe(pg, 'identity-error'));
    const y = await pg.evaluate(() => +window.AnesEMR.state.db.P.P23.dob.slice(0, 4));
    await pg.fill('#pt-yob', String(y)); await pg.click('[data-act="ptVerify"]'); await wait(pg); await setScale(pg, s);
    await goPart(pg, 1); await pg.click('[data-act="ptNext"]'); await wait(pg); await setScale(pg, s);
    out.push(...await axe(pg, 'part-with-errors'));
    for (let i = 0; i < 9; i++) { await goPart(pg, i); await wait(pg, 30); await openAll(pg); await wait(pg, 30); await setScale(pg, s); out.push(...await axe(pg, 'part' + (i + 1))); }
    await pg.evaluate(() => { const P = window.AnesEMR.v5.pt(); P.step = 'review'; P.miss = []; window.AnesEMR.v5.ptRender({ top: true }); }); await wait(pg); await setScale(pg, s);
    out.push(...await axe(pg, 'review'));
    await pg.evaluate(() => { window.AnesEMR.v5.pt().step = 'done'; window.AnesEMR.v5.ptRender({ top: true }); }); await wait(pg); await setScale(pg, s);
    out.push(...await axe(pg, 'thank-you'));
    ck(`axe-core, WCAG 2.2 A + AA: no violations on any page [${l}] at text size ${s * 100} %`, out.length === 0, out.slice(0, 6));
    await pg.close();
  }

  /* ---------- 2. colours (computed on the design palette, then checked on the live page) ---------- */
  const W = '#FFFFFF', PAGE = '#EEF3F3';
  const TEXT = [['ink', '#17262B', W], ['secondary text', '#3D4F55', W], ['secondary on page', '#3D4F55', PAGE], ['link / primary', '#08535B', W], ['white on primary button', W, '#08535B'],
    ['error text', '#8F1A11', W], ['error on error panel', '#8F1A11', '#FDEDEB'], ['chosen option text', '#17262B', '#E2EEEF'], ['prototype banner', '#5A3E00', '#FFF7E3'], ['demo hint', '#5A3E00', '#FFF9EA'], ['white on green tick', W, '#175C3A']];
  const lowT = TEXT.filter(([, f, b]) => ratio(hex(f), hex(b)) < 7).map(([k, f, b]) => k + ' ' + ratio(hex(f), hex(b)).toFixed(2));
  ck('every text colour pair reaches 7:1 (WCAG AAA) on the design palette', lowT.length === 0, lowT);
  const cvd = []; for (const [k, f, b] of TEXT) for (const [m, mx] of Object.entries(M)) { const r = ratio(sim(hex(f), mx), sim(hex(b), mx)); if (r < 4.5) cvd.push(`${k} ${m} ${r.toFixed(2)}`); }
  ck('…and stays above 4.5:1 under simulated red-blind, green-blind and blue-blind vision', cvd.length === 0, cvd);
  const NONTEXT = [['control border', '#5F7177', W], ['focus ring on page', '#08535B', PAGE], ['focus ring on white', '#08535B', W], ['error border', '#8F1A11', W], ['progress fill vs its track', '#08535B', W]];
  const lowN = NONTEXT.filter(([, f, b]) => ratio(hex(f), hex(b)) < 3).map(([k, f, b]) => k + ' ' + ratio(hex(f), hex(b)).toFixed(2));
  ck('borders, focus rings and the progress bar reach 3:1 (WCAG 1.4.11)', lowN.length === 0, lowN);
  const errVsOk = Object.values(M).map(mx => ratio(sim(hex('#8F1A11'), mx), sim(hex('#5F7177'), mx)));
  ck('a wrong answer is NOT told apart by colour alone: its border is similar to a normal border for colour-blind eyes (so shape and words carry it)', errVsOk.some(r => r < 2), errVsOk.map(r => r.toFixed(2)));

  /* ---------- 3. states carried by shape and words, not colour ---------- */
  const st = await openPt('?q=STATE1&p=P52&o=1&l=th');
  await st.fill('#pt-yob', '2522'); await st.click('[data-act="ptVerify"]'); await wait(st);
  await goPart(st, 1); await st.click('[data-act="ptNext"]'); await wait(st);
  const errS = await st.evaluate(() => { const it = document.querySelector('.pq-item.miss'), n = document.querySelector('.pq-item:not(.miss)') || document.createElement('div'); return { bw: getComputedStyle(it).borderTopWidth, icon: !!it.querySelector('.pq-err svg'), words: it.querySelector('.pq-err').innerText.trim(), sum: !!document.querySelector('#pt-errsum svg') }; });
  ck('a missing answer: thicker border (3 px), a warning icon and the words "please answer", plus the summary at the top', errS.bw === '3px' && errS.icon && /กรุณาตอบ/.test(errS.words) && errS.sum, errS);
  await st.click('.pq-item[data-q="dz"] .pq-o[data-v="ht"]'); await wait(st);
  const on = await st.evaluate(() => { const a = document.querySelector('.pq-item[data-q="dz"] .pq-o.on'), b = document.querySelector('.pq-item[data-q="dz"] .pq-o:not(.on)'), af = getComputedStyle(a, '::after'); return { onW: getComputedStyle(a).borderTopWidth, offW: getComputedStyle(b).borderTopWidth, tick: af.content !== 'none' && parseFloat(af.borderRightWidth) > 0, weight: getComputedStyle(a).fontWeight, input: a.querySelector('input').checked }; });
  ck('a chosen answer: thicker border, a tick mark, bold text and a checked box (not just a colour change)', on.onW === '3px' && on.offW === '2px' && on.tick && +on.weight >= 700 && on.input, on);
  await st.evaluate(() => window.AnesEMR.v5.spStop && document.querySelector('#pq-dz').classList.add('sp-now'));
  ck('the question being read aloud gets a dashed outline (a pattern, not a colour)', await st.evaluate(() => getComputedStyle(document.querySelector('#pq-dz')).outlineStyle === 'dashed'));
  ck('progress is written as text ("ส่วนที่ 2 / 9"), the bar is decoration', await st.evaluate(() => /ส่วนที่ 2 \/ 9/.test(document.querySelector('.pq-step').innerText) && document.querySelector('.pq-steps').getAttribute('aria-hidden') === 'true'));
  await st.close();

  /* ---------- 4. keyboard only, with focus kept when the page updates ---------- */
  const kb = await openPt('?q=KEYS01&p=P52&o=1');
  await kb.keyboard.press('Tab'); let guard = 0;
  while (guard++ < 30 && !(await kb.evaluate(() => document.activeElement && document.activeElement.dataset.l === 'en'))) await kb.keyboard.press('Tab');
  await kb.keyboard.press('Enter'); await wait(kb);
  ck('keyboard: Tab reaches each language, Enter chooses it; focus moves to the page heading', await kb.evaluate(() => document.documentElement.lang === 'en' && document.activeElement === document.querySelector('.pt-main h1')));
  await kb.focus('#pt-yob'); await kb.keyboard.type('1979'); await kb.keyboard.press('Enter'); await wait(kb);
  ck('Enter in the year-of-birth box confirms it', await kb.evaluate(() => /Part 1 \/ 9/.test(document.querySelector('.pq-step').innerText)));
  await kb.keyboard.press('Tab'); guard = 0;
  while (guard++ < 40 && !(await kb.evaluate(() => document.activeElement && document.activeElement.name === 'pq-who'))) await kb.keyboard.press('Tab');
  await kb.keyboard.press('Space'); await wait(kb); await kb.keyboard.press('ArrowDown'); await wait(kb);
  ck('a radio group: Space picks, the arrow keys move the choice, focus stays on the group', await kb.evaluate(() => window.AnesEMR.v5.pt().ans.who === 'proxy' && document.activeElement.name === 'pq-who' && document.activeElement.value === 'proxy'));
  const ring = await kb.evaluate(() => { const l = document.activeElement.closest('.pq-o'), s = getComputedStyle(l); return { style: s.outlineStyle, w: parseFloat(s.outlineWidth) }; });
  ck('the focused answer has a visible focus ring (3 px solid)', ring.style === 'solid' && ring.w >= 3, ring);
  await kb.click('[data-act="ptNext"]'); await wait(kb);
  await kb.keyboard.press('Tab'); guard = 0;
  while (guard++ < 60 && !(await kb.evaluate(() => document.activeElement && document.activeElement.name === 'pq-dz' && document.activeElement.value === 'ht'))) await kb.keyboard.press('Tab');
  await kb.keyboard.press('Space'); await wait(kb);
  ck('ticking a box that brings in follow-up questions redraws the part, and focus stays on that same box', await kb.evaluate(() => !!document.querySelector('.pq-item[data-q="htCtl"]') && document.activeElement.name === 'pq-dz' && document.activeElement.value === 'ht' && document.activeElement.checked));
  guard = 0; while (guard++ < 30 && !(await kb.evaluate(() => document.activeElement && document.activeElement.value === 'None'))) await kb.keyboard.press('Tab');
  await kb.keyboard.press('Space'); await wait(kb);
  ck('"none of these" by keyboard clears the follow-ups and keeps focus on it', await kb.evaluate(() => !document.querySelector('.pq-item[data-q="htCtl"]') && document.activeElement.value === 'None' && document.activeElement.checked));
  guard = 0; while (guard++ < 40 && !(await kb.evaluate(() => document.activeElement && document.activeElement.dataset.act === 'ptNext'))) await kb.keyboard.press('Tab');
  await kb.keyboard.press('Enter'); await wait(kb);
  ck('Tab reaches "Next" and Enter moves on (the remaining questions here were optional or answered)', await kb.evaluate(() => /Part 3 \/ 9/.test(document.querySelector('.pq-step').innerText)) || await kb.evaluate(() => !!document.querySelector('#pt-errsum') && document.activeElement.id === 'pt-errsum'));
  await kb.close();

  /* ---------- 5. target size, language attributes, text spacing, reduced motion ---------- */
  const tg = await openPt('?q=TARGET&p=P52&o=1&l=en', { width: 390, height: 800 });
  await tg.fill('#pt-yob', '1979'); await tg.click('[data-act="ptVerify"]'); await wait(tg);
  const small = [];
  for (const i of [0, 1, 2, 4, 5]) { await goPart(tg, i); await wait(tg, 30); await openAll(tg); await wait(tg, 30); await tg.click('[data-act="ptNext"]'); await wait(tg, 30); await goPart(tg, i); await wait(tg, 30);
    small.push(...await tg.evaluate(() => [...document.querySelectorAll('.ptapp button, .ptapp label.pq-o, .ptapp .in, .ptapp a, .ptapp select')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.closest('.pt-errsum') && (r.width < 44 || r.height < 44); }).map(e => (e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height)))); }
  ck('every button, answer and box is at least 44 × 44 px (WCAG 2.5.5 AAA; 2.5.8 asks 24)', small.length === 0, [...new Set(small)].slice(0, 6));
  ck('language attributes: the page carries the chosen language; the picker marks each language name', await tg.evaluate(() => document.documentElement.lang === 'en') && await (async () => { await tg.click('.pt-langbtn'); await wait(tg); return tg.evaluate(() => [...document.querySelectorAll('.pt-lang b')].every(b => b.lang) && [...document.querySelectorAll('.pt-lang small span')].every(s => s.lang === 'th' || s.lang === 'en')); })());
  await tg.click('.pt-langs [data-l="ru"]'); await wait(tg);
  await tg.addStyleTag({ content: '.ptapp *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} .ptapp p{margin-bottom:2em!important}' });
  await goPart(tg, 4); await wait(tg, 30); await openAll(tg); await wait(tg, 30);
  ck('text spacing (WCAG 1.4.12, Russian, medicines part): nothing overflows sideways or is cut off', await tg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && ![...document.querySelectorAll('.ptapp label.pq-o, .ptapp .pq-q, .ptapp .btn')].some(e => e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflow === 'hidden')));
  await tg.close();
  const rm = await openPt('?q=RMOT01&p=P52&o=1&l=th', null, { reducedMotion: 'reduce' });
  ck('with "reduce motion" switched on, nothing on the patient pages animates', await rm.evaluate(() => [...document.querySelectorAll('.ptapp *')].every(e => { const s = getComputedStyle(e); return s.animationName === 'none' && (s.transitionDuration === '0s' || s.transitionDuration === ''); })));
  await rm.close();

  /* ---------- 5b. v5.1: a pressed listen button stays readable under a mouse pointer and after a tap on a phone; long answers one per line ---------- */
  const SPK = { voices: [{ name: 'Kanya', lang: 'th-TH', localService: true }] };
  const fakeSpeech = o => { class U { constructor(t) { this.text = t; } } const s = { speaking: false, pending: false, paused: false, getVoices: () => o.voices, speak(u) { this.speaking = true; setTimeout(() => u.onstart && u.onstart(), 5); }, cancel() { this.speaking = false; }, pause() {}, resume() {}, addEventListener() {} }; Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true }); window.SpeechSynthesisUtterance = U; };
  const fg = async (pg, sel) => pg.evaluate(sel => { const e = document.querySelector(sel), s = getComputedStyle(e); return [s.color, s.backgroundColor]; }, sel);
  const rgb = c => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return '#' + m.slice(0, 3).map(x => x.toString(16).padStart(2, '0')).join(''); };
  for (const [kind, ctxOpts] of [['mouse', { viewport: { width: 1024, height: 800 } }], ['phone (touch)', { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }]]) {
    const cx = await browser.newContext(ctxOpts); const pg = await cx.newPage(); await pg.addInitScript(fakeSpeech, SPK);
    pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
    await pg.goto(URL0 + '?q=PRESS1&p=P52&o=1&l=th'); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v5);
    await pg.fill('#pt-yob', '2522'); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(60);
    if (kind === 'mouse') { await pg.click('.pq-item[data-q="who"] .pt-say'); await pg.hover('.pq-item[data-q="who"] .pt-say'); } else await pg.tap('.pq-item[data-q="who"] .pt-say');
    await pg.waitForTimeout(80);
    const [c, b] = await fg(pg, '.pq-item[data-q="who"] .pt-say');
    const r = ratio(hex(rgb(c)), hex(rgb(b)));
    ck(`v5.1 [${kind}] a pressed "stop reading" button keeps white text on a dark fill (${r.toFixed(1)}:1)`, await pg.evaluate(() => document.querySelector('.pq-item[data-q="who"] .pt-say').getAttribute('aria-pressed') === 'true') && r >= 7, [c, b]);
    if (kind !== 'mouse') ck('v5.1 [phone] long answers ("who is answering") are one per line, short ones (yes / no) side by side', await pg.evaluate(() => { const g = document.querySelector('.pq-item[data-q="who"] .pq-opts'), o = [...g.querySelectorAll('.pq-o')].map(x => x.getBoundingClientRect()); return g.classList.contains('long') && o[1].top > o[0].bottom - 1; }) && await (async () => { await goPart(pg, 2); await pg.waitForTimeout(40); return pg.evaluate(() => { const o = [...document.querySelectorAll('.pq-item[data-q="cp"] .pq-o')].map(x => x.getBoundingClientRect()); return Math.abs(o[0].top - o[1].top) < 2; }); })());
    await cx.close();
  }

  /* ---------- 6. layout matrix: 14 languages × text size 100 / 125 / 150 / 200 % × width 320 / 390 / 768 / 1024 px ---------- */
  const bad = []; let combos = 0;
  for (const l of ALL) {
    const pg = await openPt(`?q=GRID${l.toUpperCase()}&p=P23&o=1&l=${l}`, { width: 320, height: 700 });
    const y = await pg.evaluate(() => +window.AnesEMR.state.db.P.P23.dob.slice(0, 4));
    await pg.fill('#pt-yob', String(y)); await pg.click('[data-act="ptVerify"]'); await wait(pg);
    for (const part of [1, 2, 4, 5]) { await goPart(pg, part); await wait(pg, 20); await openAll(pg); }
    for (const [page, prep] of [['medicines', async () => { await goPart(pg, 4); await wait(pg, 20); }], ['activities', async () => { await goPart(pg, 2); await wait(pg, 20); }], ['languages', async () => { await pg.click('.pt-langbtn'); await wait(pg, 20); }]]) {
      await prep();
      for (const w of [320, 390, 768, 1024]) for (const s of [1, 1.25, 1.5, 2]) {
        combos++;
        await pg.setViewportSize({ width: w, height: 760 }); await setScale(pg, s); await wait(pg, 10);
        const r = await pg.evaluate(() => { const W = innerWidth; const out = [...document.querySelectorAll('.ptapp *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.right > W + 1 && !e.closest('svg'); }).slice(0, 2).map(e => (e.className.baseVal ?? e.className) + ':' + Math.round(e.getBoundingClientRect().right)); return { sw: document.documentElement.scrollWidth, out }; });
        if (r.sw > w + 1 || r.out.length) bad.push(`${l} ${page} ${w}px ${s * 100}% sw=${r.sw} ${r.out.join(' ')}`);
      }
      if (page === 'languages') await pg.click(`.pt-langs [data-l="${l}"]`);
    }
    await pg.close();
  }
  ck(`layout matrix: ${combos} combinations (14 languages × 3 pages × 4 widths × 4 text sizes) — nothing runs off the screen`, bad.length === 0 && combos === 672, bad.slice(0, 8));

  ck('no page errors', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
