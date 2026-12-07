/* v6.1 — no word is split across lines in the patient system on a phone.
   Found in the live check of v6: with two answers side by side, a chosen answer such as "Very satisfied" was drawn as
   "Very satisfie / d" (the tick of the chosen answer takes room). Since v6.1 a column is at least as wide as the longest
   answer needs (--ow, set by the page), so long answers go one per line.
   Checked here: the follow-up form (every answer chosen once), the instruction sheet and the questionnaire before surgery
   (every answer chosen once), at 100 % text size.
   Languages: the seven written in Latin or Cyrillic letters (words are separated by spaces) and Thai (the browser's own
   Thai word list says where words end). Korean, Chinese, Japanese, Burmese, Lao and Khmer are left out on purpose:
   their lines may break between syllables or characters. At 200 % text size a long word cannot fit a phone at all, so
   that size is not checked here (the a11y suite checks that nothing overflows there). */
const { chromium } = require('playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
const SCAN = `(() => { const lang = document.documentElement.lang || 'en'; const seg = new Intl.Segmenter(lang, { granularity: 'word' }); const out = [];
  const root = document.querySelector('.ptapp'); if (!root) return ['NO PATIENT PAGE'];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue; if (!t.trim()) continue; const el = n.parentElement; if (!el || !el.getClientRects().length) continue;
    for (const s of seg.segment(t)) { if (!s.isWordLike || s.segment.length < 2) continue; const r = document.createRange(); r.setStart(n, s.index); r.setEnd(n, s.index + s.segment.length);
      const tops = [...new Set([...r.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top)))]; if (tops.length > 1) out.push(s.segment + (el.closest('.pq-o') ? ' [answer' + (el.closest('.pq-o.on') ? ', chosen]' : ']') : ' [' + (el.className || el.tagName) + ']')); } }
  return [...new Set(out)]; })()`;
/* [language, width, year of birth of P60, year of birth of P52] */
const RUNS = [['en', 390], ['en', 320], ['th', 390], ['th', 320], ['es', 390], ['fr', 390], ['ru', 390], ['id', 390], ['ms', 390], ['vi', 390]];
(async () => {
  const browser = await chromium.launch(); let n = 0, fails = 0; const errors = [];
  const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  for (const [lang, width] of RUNS) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 } }), pg = await ctx.newPage();
    await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    pg.on('pageerror', e => errors.push(`[${lang}] PAGEERROR ${e.message}`));
    const found = {}, scan = async where => { for (const x of await pg.evaluate(SCAN)) (found[x] = found[x] || []).push(where); };
    const yob = async (be, ad) => { await pg.fill('#pt-yob', lang === 'th' ? be : ad); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(120); };
    /* choose every answer once, looking at the page after each */
    const each = async where => { const qs = await pg.evaluate(() => [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q)); let side = 0;
      for (const q of qs) { const info = await pg.evaluate(q => { const it = document.querySelector(`.pq-item[data-q="${q}"]`); return it ? { n: it.querySelectorAll('.pq-o').length, multi: !!it.querySelector('.pq-opts.multi') } : { n: 0 }; }, q);
        for (let i = 0; i < info.n; i++) { const sel = `.pq-item[data-q="${q}"] .pq-o >> nth=${i}`; if (!(await pg.locator(sel).count())) break; await pg.click(sel, { timeout: 2000 }).catch(() => {}); await pg.waitForTimeout(15); await scan(`${where} ${q} #${i}`); if (info.multi) await pg.click(sel, { timeout: 2000 }).catch(() => {}); } }
      return pg.evaluate(() => [...document.querySelectorAll('.pq-opts:not(.multi):not(.long)')].map(g => { const o = [...g.querySelectorAll('.pq-o')].map(x => Math.round(x.getBoundingClientRect().top)); return { q: g.closest('.pq-item').dataset.q, n: o.length, rows: new Set(o).size }; })); };
    /* fill what a part needs so that "next" goes on */
    const settle = () => pg.evaluate(() => { for (const q of document.querySelectorAll('.pq-item')) { if (q.querySelector('.pq-opts.multi')) { const none = q.querySelector('.pq-o[data-v="None"]'); if (none && !none.classList.contains('on')) none.click(); continue; }
      const o = q.querySelector('.pq-o[data-v="no"], .pq-o[data-v="never"], .pq-o[data-v="none"], .pq-o[data-v="ok"], .pq-o[data-v="good"], .pq-o[data-v="self"], .pq-o[data-v="yes"]') || q.querySelector('.pq-o'); if (o && !o.classList.contains('on')) o.click(); } for (const i of document.querySelectorAll('.pq-item input[inputmode="decimal"]')) if (!i.value) { i.value = '70'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } });
    /* 1. follow-up after surgery (all technique letters, so every question shows) */
    await pg.goto(`${URL0}?q=WRAP01&p=P60&f=1sbg&l=${lang}`); await pg.waitForFunction(() => window.AnesEMR && document.querySelector('#pt-yob'), null, { timeout: 8000 });
    await scan('follow-up, first page'); await yob('2529', '1986');
    const g1 = await each('follow-up part 1'); await settle(); await pg.waitForTimeout(60); await pg.click('[data-act="ptNext"]'); await pg.waitForTimeout(150);
    const g2 = await each('follow-up part 2');
    /* 2. instruction sheet (GLP-1 rule, four medicines) */
    await pg.goto(`${URL0}?i=10973u36041fs505c00ah01ks1&l=${lang}`); await pg.waitForFunction(() => document.querySelector('.ins-sheet'), null, { timeout: 8000 }); await pg.waitForTimeout(150);
    await scan('instruction sheet');
    /* 3. questionnaire before surgery */
    await pg.goto(`${URL0}?q=WRAP02&p=P52&o=1&l=${lang}`); await pg.waitForFunction(() => window.AnesEMR && document.querySelector('#pt-yob'), null, { timeout: 8000 });
    await scan('questionnaire, first page'); await yob('2522', '1979');
    let parts = 0; const grids = [...g1, ...g2];
    for (; parts < 12 && await pg.$('.pq-item'); parts++) { grids.push(...await each(`questionnaire part ${parts + 1}`)); await settle(); await pg.waitForTimeout(60); if (!(await pg.$('[data-act="ptNext"]'))) break; await pg.click('[data-act="ptNext"]'); await pg.waitForTimeout(150); }
    await scan('questionnaire, review page');
    const list = Object.entries(found).map(([k, v]) => `${k} — ${v[0]}${v.length > 1 ? ` (+${v.length - 1})` : ''}`);
    check(`[${lang} ${width}px] no word is split across lines: follow-up, instruction sheet, questionnaire (${parts} parts, every answer chosen once)`, list.length === 0 && parts >= 8, list.slice(0, 8).concat(parts < 8 ? [`only ${parts} parts walked`] : []));
    if ((lang === 'en' || lang === 'th') && width === 390) {   /* at 320 px even two short answers have always been one per line */
      const yn = grids.filter(g => g.n === 2), stacked = grids.filter(g => g.rows === g.n && g.n > 1), wide = grids.filter(g => g.n > 2 && g.rows < g.n);
      check(`[${lang} ${width}px] two short answers (yes / no) still sit side by side; longer sets go one per line`, yn.length >= 8 && yn.filter(g => g.rows === 1).length >= yn.length - 2 && stacked.length >= 3, { yesNo: yn.length, sideBySide: yn.filter(g => g.rows === 1).length, onePerLine: stacked.length, mixed: wide.map(g => g.q) });
    }
    await ctx.close();
  }
  /* a tablet keeps answers in columns */
  { const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 } }), pg = await ctx.newPage(); await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await pg.goto(`${URL0}?q=WRAP03&p=P60&f=1sbg&l=en`); await pg.waitForFunction(() => window.AnesEMR && document.querySelector('#pt-yob')); await pg.fill('#pt-yob', '1986'); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(150);
    const t = await pg.evaluate(() => { const g = document.querySelector('.pq-item[data-q="fPain"] .pq-opts'), o = [...g.querySelectorAll('.pq-o')].map(x => Math.round(x.getBoundingClientRect().top)); return { n: o.length, rows: new Set(o).size, ow: g.style.getPropertyValue('--ow'), wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
    check('[en 820px] on a tablet the four pain answers stand in whole rows (two columns, or one per line since v8 gave each answer a face), nothing wider than the screen', t.n === 4 && (t.rows === 2 || t.rows === 4) && /em$/.test(t.ow) && !t.wide, t);
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
