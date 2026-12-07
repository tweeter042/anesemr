/* v7 — pictures and diagrams.
   Part 1: the figure kit (flow diagram, gauge, columns, body outline, rhythm strip).
   Part 2: the crisis manual. The rule tested hardest: a picture may not state an amount that the card's own text does not state —
   every number found in a picture must also stand in the checklist, the signs or the "after the event" list of the same card,
   for an adult, a heavy adult, a child and with no weight, in Thai and in English. */
const { open } = require('./harness');
const nums = s => [...new Set((String(s).replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?/g) || []))];
(async () => {
  const t = await open({ user: 'anes01', lang: 'en' });
  const { check, page } = t;

  /* ---------- 1. kit ---------- */
  const kit = await page.evaluate(() => {
    const V = window.AnesEMR.v7, box = document.createElement('div'); document.body.appendChild(box);
    const out = {};
    box.innerHTML = V.fgFlow([{ kind: 'start', t: 'A' }, { kind: 'ask', t: 'Q?' }, { split: [{ l: 'Yes', nodes: [{ t: 'B' }, { kind: 'end', t: 'C' }] }, { l: 'No', nodes: [{ kind: 'warn', t: 'D' }] }] }, { join: 'J' }], { label: 'demo flow' });
    out.flow = { top: box.querySelectorAll('.fgf-top > li').length, cols: box.querySelectorAll('.fgf-col').length, labs: [...box.querySelectorAll('.fgf-lab')].map(x => x.textContent).join(), kinds: [...box.querySelectorAll('.fgf-n')].map(x => x.className.replace('fgf-n ', '')).join(), list: box.querySelector('.fgf-top').tagName, label: box.querySelector('.fgf-top').getAttribute('aria-label'), clash: [...box.querySelectorAll('.fgf-n')].some(x => /(^| )(step|ask|warn|start|end)( |$)/.test(x.className)) };
    box.innerHTML = V.fgGauge({ min: 0, max: 8, int: true, v: 3, label: 'STOP-BANG', segs: [{ to: 2, l: 'Low', tone: 'ok' }, { to: 4, l: 'Intermediate', tone: 'warn' }, { to: 8, l: 'High', tone: 'bad' }] });
    const g = box.querySelector('.fgg'), segs = [...g.querySelectorAll('.fgg-seg')], mark = g.querySelector('.fgg-mark'), bar = g.querySelector('.fgg-bar').getBoundingClientRect();
    out.gauge = { alt: g.getAttribute('aria-label'), role: g.getAttribute('role'), on: segs.findIndex(s => s.classList.contains('on')), w: segs.map(s => Math.round(s.getBoundingClientRect().width / bar.width * 1000) / 10), markPct: Math.round((mark.getBoundingClientRect().left + mark.getBoundingClientRect().width / 2 - bar.left) / bar.width * 1000) / 10, ticks: g.querySelectorAll('.fgg-ax span').length };
    box.innerHTML = V.fgGauge({ min: 0, max: 58.2, v: 34, label: 'DASI', segs: [{ to: 34, l: 'Poor', tone: 'bad' }, { to: 58.2, l: 'Good', tone: 'ok' }] }) + V.fgGauge({ min: 0, max: 10, label: 'none', segs: [{ to: 10, l: 'x' }] });
    out.gauge2 = { on: [...box.querySelectorAll('.fgg')[0].querySelectorAll('.fgg-seg')].findIndex(s => s.classList.contains('on')), noMark: !box.querySelectorAll('.fgg')[1].querySelector('.fgg-mark'), noAlt: box.querySelectorAll('.fgg')[1].getAttribute('aria-label') };
    box.innerHTML = V.fgCols([{ l: '0', v: 10 }, { l: '1', v: 21 }, { l: '2', v: 39 }, { l: '3', v: 61 }, { l: '4', v: 79 }], 2, { unit: '%', label: 'PONV risk' });
    const cols = [...box.querySelectorAll('.fgc-col')];
    out.cols = { n: cols.length, on: cols.findIndex(c => c.classList.contains('on')), h: cols.map(c => Math.round(c.querySelector('.fgc-bar i').getBoundingClientRect().height)), alt: box.querySelector('.fgc').getAttribute('aria-label'), cur: !!cols[2].querySelector('.fgc-cur') };
    box.innerHTML = V.fgBody(['shoulderR', 'armR', 'calfL'], { label: 'demo' });
    const f = box.querySelectorAll('svg.fgb');
    out.body = { views: f.length, onFront: [...f[0].querySelectorAll('.fgb-p.on')].map(p => p.querySelector('title').textContent), onBack: [...f[1].querySelectorAll('.fgb-p.on')].map(p => p.querySelector('title').textContent), alt: box.querySelector('.fgb-wrap').getAttribute('aria-label'), parts: [f[0].querySelectorAll('.fgb-p').length, f[1].querySelectorAll('.fgb-p').length],
      rightIsViewerLeft: (() => { const r = [...f[0].querySelectorAll('.fgb-p')].find(p => /Shoulder \(right\)/.test(p.querySelector('title').textContent)).getBBox(), l = [...f[0].querySelectorAll('.fgb-p')].find(p => /Shoulder \(left\)/.test(p.querySelector('title').textContent)).getBBox(); return r.x < l.x; })(),
      backRightIsViewerRight: (() => { const r = [...f[1].querySelectorAll('.fgb-p')].find(p => /Calf \(right\)/.test(p.querySelector('title').textContent)).getBBox(), l = [...f[1].querySelectorAll('.fgb-p')].find(p => /Calf \(left\)/.test(p.querySelector('title').textContent)).getBBox(); return r.x > l.x; })(),
      uniq: new Set(V.FG_BODY.all.map(p => p.k)).size === V.FG_BODY.all.length, named: V.FG_BODY.all.every(p => p.n && p.n.th && p.n.en) };
    box.innerHTML = ['vf', 'vt', 'asys', 'pea'].map(k => V.fgStrip(k, 'alt ' + k)).join('');
    const amp = svg => { const d = svg.querySelector('path[stroke="#111418"]').getAttribute('d'), ys = (d.match(/[ML][\d.]+ ([\d.]+)/g) || []).map(x => +x.split(' ')[1]); return Math.round(Math.max(...ys) - Math.min(...ys)); };
    out.strips = { n: box.querySelectorAll('svg.fg-strip').length, alt: [...box.querySelectorAll('svg.fg-strip')].map(s => s.getAttribute('aria-label')).join(), amp: [...box.querySelectorAll('svg.fg-strip')].map(amp) };
    box.innerHTML = V.fgBox('Title', '<p>x</p>', { src: 'Somewhere 2026' }) + V.fgBox('Chart', '<p>y</p>', { kind: 'chart' }) + V.fgFold('Fold', '<p>z</p>', { id: 'demo', open: false });
    out.box = { fig: box.querySelectorAll('figure.fg').length, foot: box.querySelector('figure.fg .fg-foot').textContent, chartFoot: box.querySelectorAll('figure.fg')[1].querySelector('.fg-foot'), fold: !box.querySelector('details.fg').open && box.querySelector('details.fg').dataset.fold === 'demo' && box.querySelector('details.fg > summary') !== null };
    box.remove(); return out;
  });
  check('flow diagram: an ordered list of boxes; a split gives one column per answer; node classes do not collide with the app\'s other styles', kit.flow.top === 4 && kit.flow.cols === 2 && kit.flow.labs === 'Yes,No' && kit.flow.kinds === 'k-start,k-ask,k-step,k-end,k-warn' && kit.flow.list === 'OL' && kit.flow.label === 'demo flow' && !kit.flow.clash, kit.flow);
  check('gauge for a whole-number score: every number has its own cell, the patient\'s band is marked and named in the text alternative', kit.gauge.role === 'img' && /STOP-BANG: 3 — Intermediate\. Low 0–2, Intermediate 3–4, High 5–8/.test(kit.gauge.alt) && kit.gauge.on === 1 && Math.abs(kit.gauge.w[0] - 33.3) < 0.2 && Math.abs(kit.gauge.w[1] - 22.2) < 0.2 && Math.abs(kit.gauge.markPct - 38.9) < 0.6 && kit.gauge.ticks === 9, kit.gauge);
  check('gauge for a continuous score: a value on the cut-off belongs to the lower band; no value → no marker and the text says so', kit.gauge2.on === 0 && kit.gauge2.noMark && /no value yet/.test(kit.gauge2.noAlt), kit.gauge2);
  check('columns: heights follow the values, the patient\'s column is marked in words, and the text alternative lists every value', kit.cols.n === 5 && kit.cols.on === 2 && kit.cols.cur && kit.cols.h.every((h, i, a) => !i || h > a[i - 1]) && /0 = 10%, 1 = 21%, 2 = 39% \(this patient\), 3 = 61%, 4 = 79%/.test(kit.cols.alt), kit.cols);
  check('body outline: front and back, regions named in both languages, sides are the PATIENT\'s (front: right on the viewer\'s left; back: right on the viewer\'s right)', kit.body.views === 2 && kit.body.onFront.join() === 'Shoulder (right),Upper arm (right)' && kit.body.onBack.join() === 'Calf (left)' && /demo: Shoulder \(right\), Upper arm \(right\), Calf \(left\)/.test(kit.body.alt) && kit.body.rightIsViewerLeft && kit.body.backRightIsViewerRight && kit.body.uniq && kit.body.named && kit.body.parts[0] >= 30 && kit.body.parts[1] >= 26, kit.body);
  check('rhythm strips: four drawings with a text alternative; asystole is nearly flat, the others are not', kit.strips.n === 4 && kit.strips.alt === 'alt vf,alt vt,alt asys,alt pea' && kit.strips.amp[2] <= 4 && kit.strips.amp[0] > 20 && kit.strips.amp[1] > 30 && kit.strips.amp[3] > 20, kit.strips);
  check('figure frame: a drawing says "drawn by the app" and names its source; a chart does not claim to be a drawing; a fold can start closed', kit.box.fig === 2 && /Illustration drawn by the app · Source: Somewhere 2026/.test(kit.box.foot) && kit.box.chartFoot === null && kit.box.fold, kit.box);

  /* ---------- 2. crisis manual ---------- */
  const cards = ['arrest', 'ana', 'cico', 'mth', 'last', 'mh'];
  const read = async () => page.evaluate(() => { const card = document.querySelector('.cr-card'), fig = card.querySelector('details.fg'); if (!fig) return null; const was = fig.open; fig.open = true;
    const figText = fig.querySelector('.fg-body').innerText + ' ' + [...fig.querySelectorAll('[aria-label]')].map(x => x.getAttribute('aria-label')).join(' ');
    const clone = card.cloneNode(true); clone.querySelector('details.fg').remove(); document.body.appendChild(clone); const cardText = clone.innerText; clone.remove(); fig.open = was;
    return { figText, cardText, steps: card.querySelectorAll('.cr-step').length, open: was, strips: fig.querySelectorAll('svg.fg-strip').length, lad: fig.querySelectorAll('.cr-lad-r').length, necks: fig.querySelectorAll('svg.cr-neck').length, packs: [...fig.querySelectorAll('.cr-pk > li:not(.cr-pk-loop)')].map(li => [...li.querySelectorAll('.fgu')].map(u => u.querySelectorAll('i').length).join('+')), vials: fig.querySelectorAll('.cr-vials .fgu i').length, vialsSolid: fig.querySelectorAll('.cr-vials .fgu i.a').length, flow: fig.querySelectorAll('.fgf-n').length, foot: fig.querySelector('.fg-foot').textContent, wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
  const setWA = async (w, a) => { await page.fill('#cr-w', String(w)); await page.dispatchEvent('#cr-w', 'change'); await page.fill('#cr-age', String(a)); await page.dispatchEvent('#cr-age', 'change'); await page.waitForTimeout(60); };
  const bad = [], seen = {};
  for (const lang of ['en', 'th']) {
    await page.evaluate(l => { window.AnesEMR.state.lang = l; }, lang);
    for (const k of cards) {
      await t.go('crisis', { k, cid: '' });
      for (const [name, w, a] of [['no weight', '', ''], ['70 kg adult', 70, 40], ['120 kg adult', 120, 55], ['20 kg child', 20, 5]]) {
        await setWA(w, a);
        const r = await read();
        if (!r) { bad.push(`${lang} ${k} ${name}: no picture`); continue; }
        const inCard = new Set(nums(r.cardText)), extra = nums(r.figText).filter(n => !inCard.has(n) && n !== '0');
        if (extra.length) bad.push(`${lang} ${k} ${name}: ${extra.join(' ')}`);
        if (r.wide) bad.push(`${lang} ${k} ${name}: wider than the screen`);
        if (lang === 'en' && name === '70 kg adult') seen[k] = r;
        if (lang === 'en' && name === 'no weight') seen[k + '0'] = r;
        if (lang === 'en' && name === '20 kg child') seen[k + 'c'] = r;
      }
    }
  }
  check('every card has its overview picture, and no picture states a number that the card\'s own text does not (6 cards × 4 patients × 2 languages)', bad.length === 0 && cards.every(k => seen[k]), bad.slice(0, 8));
  check('the checklists are unchanged by the pictures (same number of steps as in v6: 9, 13, 10, 13, 8, 12)', cards.map(k => seen[k].steps).join() === '9,13,10,13,8,12', cards.map(k => seen[k].steps));
  check('cardiac arrest: a flow with both branches and the four rhythm strips, each named and marked shockable or not in words', seen.arrest.flow >= 9 && seen.arrest.strips === 4 && /Ventricular fibrillation[\s\S]*Shockable[\s\S]*Asystole[\s\S]*Not shockable/.test(seen.arrest.figText) && /not real tracings/.test(seen.arrest.figText), seen.arrest.flow);
  check('anaphylaxis: the four grades with what each needs (grade I: H1 and H2 blocker; II 10–50 mcg; III 100–200 mcg; IV: CPR)', seen.ana.lad === 4 && /Grade\s*I\s[\s\S]*Skin or mucosal signs only[\s\S]*H1 and an H2 blocker/.test(seen.ana.figText) && /adrenaline IV 10–50 mcg[\s\S]*adrenaline IV 100–200 mcg[\s\S]*Start CPR/.test(seen.ana.figText), seen.ana.figText.slice(0, 300));
  check('anaphylaxis in a child: the grade ladder points to the children\'s dose instead of showing the adult amounts', seen.anac.lad === 4 && /children's dose/.test(seen.anac.figText) && !/10–50 mcg/.test(seen.anac.figText), seen.anac.figText.slice(0, 200));
  check('CICO: plans A to D as a flow and four drawings of the scalpel – bougie – tube steps, each with a text alternative', seen.cico.flow >= 6 && seen.cico.necks === 4 && /Plan A[\s\S]*Plan B[\s\S]*Plan C[\s\S]*Plan D/.test(seen.cico.figText) && /Turn the blade 90°/.test(seen.cico.figText) && /Not palpable: 8–10 cm/.test(seen.cico.figText));
  check('massive hemorrhage: the three packs are drawn from the card\'s own sentences (4+2, 4+4+6, 4+4+10 units) and the blood volume bar appears only with a weight', seen.mth.packs.join(' | ') === '4+2 | 4+4+6 | 4+4+10' && /4900 mL/.test(seen.mth.figText.replace(/,/g, '')) && !/blood volume/.test(seen.mth0.figText), [seen.mth.packs, seen.mth0.figText.slice(0, 80)]);
  check('LAST: bolus → infusion → "stable?" with the card\'s own amounts (105 mL, 18 mL/min, maximum 840 mL at 70 kg)', /105 mL[\s\S]*18 mL\/min[\s\S]*840 mL/.test(seen.last.figText) && seen.last.flow >= 5, seen.last.figText.slice(0, 200));
  check('malignant hyperthermia: the vials of the first dose are drawn — 7 solid (2 mg/kg) and up to 11 (3 mg/kg) at 70 kg; none without a weight', seen.mh.vials === 11 && seen.mh.vialsSolid === 7 && /7–11 vials/.test(seen.mh.figText) && seen.mh0.vials === 0, [seen.mh.vials, seen.mh.vialsSolid, seen.mh0.vials]);
  check('each picture says it is drawn by the app and that its amounts come from the card', cards.every(k => /Illustration drawn by the app/.test(seen[k].foot) && /this card's own steps/.test(seen[k].foot)));
  /* fold: open on a wide screen, the reader's choice survives a new weight; closed at first on a phone */
  await page.evaluate(() => { window.AnesEMR.state.lang = 'en'; }); await t.go('crisis', { k: 'mh', cid: '' });
  const f0 = await page.evaluate(() => document.querySelector('.cr-card details.fg').open);
  await page.click('.cr-card details.fg > summary'); await page.waitForTimeout(60); await setWA(80, 30);
  const f1 = await page.evaluate(() => document.querySelector('.cr-card details.fg').open);
  check('the picture is open on a wide screen; folding it away is remembered when the card is redrawn', f0 === true && f1 === false, [f0, f1]);
  await page.setViewportSize({ width: 390, height: 800 }); await page.evaluate(() => { delete window.AnesEMR.state.cr.fig; }); await t.go('crisis', { k: 'arrest', cid: '' });
  const ph = await page.evaluate(() => { const d = document.querySelector('.cr-card details.fg'), was = d.open; d.open = true; const cols = d.querySelector('.fgf-cols'), a = cols.children[0].getBoundingClientRect(), b = cols.children[1].getBoundingClientRect(); return { was, stacked: b.top >= a.bottom - 1, wide: document.documentElement.scrollWidth > innerWidth + 1, firstStepVisible: document.querySelector('.cr-step').getBoundingClientRect().top }; });
  check('on a phone the picture starts folded (the checklist is on the screen at once); opened, its branches follow one another and nothing is wider than the screen', ph.was === false && ph.stacked && !ph.wide, ph);
  await page.setViewportSize({ width: 1280, height: 900 });
  await t.done();
})();
