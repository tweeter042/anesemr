/* ERAS pathways (src/kb-eras.js): data shape, corrections from research report D (D1–D36), sources, and rendering.
   Run: python3 build.py && node tests/eras.test.js */
const fs = require('fs');
const path = require('path');
const { open } = require('./harness');

const OLD = ['colorectal', 'emergLap', 'gastrectomy', 'pancreas', 'liver', 'esophagectomy', 'bariatric', 'hipKnee', 'spine', 'cesarean', 'gyn', 'cystectomy', 'lung', 'headNeck', 'vascular', 'cardiac'];
const NEW = ['leBypass', 'crsHipec', 'vulvar', 'breastRecon', 'liverTx', 'neonatal', 'trauma'];
// Entries the report could read only from an abstract / secondary review (full text blocked) → sec: true
const SEC = ['gastrectomy', 'pancreas', 'cesarean', 'cystectomy', 'headNeck', 'liverTx', 'neonatal'];
const DRUGS = ['alvimopan', 'tranexamic', 'morphine', 'lidocaine', 'ketamine', 'sugammadex', 'dexamethasone', 'methylprednisolone', 'paracetamol', 'nsaid', 'gabapentinoid', 'bupivacaine', 'phenylephrine', 'aspirin', 'lmwh', 'insulin', 'rocuronium', 'magnesium', 'eaca', 'benzodiazepine', 'propofol', 'opioid', 'iron'];

const root = path.resolve(__dirname, '..');
const srcText = fs.readFileSync(path.join(root, 'src', 'kb-eras.js'), 'utf8');
const bundle = fs.readFileSync(path.join(root, 'dist', 'Index.html'), 'utf8');
const L = (th, en) => ({ th, en: en == null ? th : en });
// kb-eras.js depends only on L(), so it can be evaluated on its own (this is how SOURCES_ERAS is read: the app does not expose it yet).
const file = new Function('L', srcText + '\nreturn { ERAS, ERAS_COMMON, SOURCES_ERAS };')(L);

const str = v => typeof v === 'string' && v.trim().length > 0;
const bil = o => !!o && str(o.th) && str(o.en);
const thai = s => /[฀-๿]/.test(s);
const unsafe = s => /<[A-Za-z\/!?]|&[A-Za-z#]/.test(s); // list items and notes are inserted as HTML by the renderer
const both = (o, re) => re.test(o.th) || re.test(o.en);

(async () => {
  const t = await open({ lang: 'en' });
  const kb = await t.page.evaluate(() => { const k = window.AnesEMR.kb; return JSON.parse(JSON.stringify({ ERAS: k.ERAS || null, COMMON: k.ERAS_COMMON || null, procs: k.PROCS.map(p => ({ k: p.k, eras: p.eras || null })) })); });
  const E = kb.ERAS || {}, C = kb.COMMON || {};
  const keys = Object.keys(E);
  const commonAll = ['pre', 'intra', 'post'].flatMap(g => Array.isArray(C[g]) ? C[g] : []);
  const ids = commonAll.map(x => x.id);
  const item = id => commonAll.find(x => x.id === id) || { l: { th: '', en: '' } };
  const xs = k => (E[k] && E[k].x) || [];
  const anyX = (k, re) => xs(k).some(l => both(l, re));

  /* ---- keys ---- */
  t.check('bundle exposes ERAS and ERAS_COMMON', !!kb.ERAS && !!kb.COMMON);
  t.check('bundle is built from the current src/kb-eras.js (run python3 build.py)', JSON.stringify(E) === JSON.stringify(file.ERAS) && JSON.stringify(C) === JSON.stringify(file.ERAS_COMMON));
  t.check('all 16 existing ERAS keys are kept', OLD.every(k => E[k]), OLD.filter(k => !E[k]));
  t.check('all 7 new ERAS keys exist (D30–D36)', NEW.every(k => E[k]), NEW.filter(k => !E[k]));
  t.check('no unexpected ERAS keys', keys.every(k => OLD.includes(k) || NEW.includes(k)), keys.filter(k => !OLD.includes(k) && !NEW.includes(k)));

  /* ---- shape (docs/v3-contracts.md) ---- */
  const bad = f => keys.filter(k => !f(E[k], k));
  t.check('every entry has a label that names a year', bad(e => str(e.l) && /\b(19|20)\d\d\b/.test(e.l)).length === 0, bad(e => str(e.l) && /\b(19|20)\d\d\b/.test(e.l)));
  const yOk = e => str(e.y) && (e.y.match(/\d{4}/g) || []).length > 0 && (e.y.match(/\d{4}/g) || []).every(y => e.l.includes(y));
  t.check('every entry has y (string) and each year in y appears in the label', bad(yOk).length === 0, bad(yOk));
  const xOk = e => Array.isArray(e.x) && e.x.length >= 3 && e.x.every(bil);
  t.check('every entry has a non-empty bilingual x (≥ 3 lines)', bad(xOk).length === 0, bad(xOk));
  t.check('every entry has a short citation (src)', bad(e => str(e.src) && e.src.length <= 200).length === 0, bad(e => str(e.src) && e.src.length <= 200));
  const doiOk = e => typeof e.doi === 'string' && /^10\.\d{4,9}\/\S+$/.test(e.doi);
  t.check('every entry has a well-formed doi', bad(doiOk).length === 0, bad(doiOk));
  t.check('every entry has a skip array', bad(e => Array.isArray(e.skip)).length === 0, bad(e => Array.isArray(e.skip)));
  const skipOk = e => (e.skip || []).every(s => ids.includes(s)) && new Set(e.skip || []).size === (e.skip || []).length;
  t.check('every skip id exists in ERAS_COMMON (no duplicates)', bad(skipOk).length === 0, bad(skipOk).map(k => k + ': ' + (E[k].skip || []).filter(s => !ids.includes(s)).join(',')));
  const noteOk = e => e.note === undefined || (bil(e.note) && thai(e.note.th) && !thai(e.note.en));
  t.check('every note is bilingual (Thai text in th, none in en)', bad(noteOk).length === 0, bad(noteOk));
  t.check('English lines contain no Thai characters', bad(e => (e.x || []).every(l => !thai(l.en))).length === 0, bad(e => (e.x || []).every(l => !thai(l.en))));
  t.check('ERAS_COMMON has pre / intra / post groups', ['pre', 'intra', 'post'].every(g => Array.isArray(C[g]) && C[g].length > 0));
  t.check('every ERAS_COMMON item has an id and bilingual text', commonAll.length > 0 && commonAll.every(x => typeof x.id === 'string' && /^[a-z][A-Za-z0-9]*$/.test(x.id) && bil(x.l)), commonAll.filter(x => !(typeof x.id === 'string' && bil(x.l))).map(x => x.id));
  t.check('ERAS_COMMON ids are unique', new Set(ids).size === ids.length, ids.filter((x, i) => ids.indexOf(x) !== i));
  t.check('ERAS_COMMON keeps the contract ids carb and gdft', ids.includes('carb') && ids.includes('gdft'));
  const allStrings = [...commonAll.flatMap(x => [x.l.th, x.l.en]), ...keys.flatMap(k => [...xs(k).flatMap(l => [l.th, l.en]), ...(E[k].note ? [E[k].note.th, E[k].note.en] : [])])];
  t.check('no text would be parsed as HTML markup or an entity', allStrings.filter(unsafe).length === 0, allStrings.filter(unsafe).slice(0, 3));
  const drugMismatch = [];
  [...commonAll.map(x => ['common.' + x.id, x.l]), ...keys.flatMap(k => xs(k).map((l, i) => [k + '.x[' + i + ']', l]))].forEach(([n, l]) => DRUGS.forEach(d => { const re = new RegExp(d === 'tranexamic' ? 'tranexamic|\\bTXA\\b' : d === 'opioid' ? 'opioid' : '\\b' + d, 'i'); if (re.test(l.th) !== re.test(l.en)) drugMismatch.push(n + ': ' + d); }));
  t.check('drug names match between the Thai and English text of every line', drugMismatch.length === 0, drugMismatch.slice(0, 5));

  /* ---- corrections from report D (regression checks) ---- */
  const lbl = k => (E[k] && E[k].l) || '';
  t.check('D1 colorectal label names 2025 (not 2018 / "preoperative")', lbl('colorectal').includes('2025') && !/2018|preoperative/i.test(lbl('colorectal')), lbl('colorectal'));
  t.check('D2 colorectal: TAP block and no epidural for minimally invasive surgery; NSAID caution after rectal resection', anyX('colorectal', /no thoracic epidural — TAP block/) && anyX('colorectal', /not after rectal resection/) && !anyX('colorectal', /spinal\/TAP\/IV lidocaine/));
  t.check('D3 emergency laparotomy: no carbohydrate loading; RSI doses; common carb item skipped', anyX('emergLap', /no carbohydrate loading/) && anyX('emergLap', /rocuronium 0\.9–1\.2/) && E.emergLap.skip.includes('carb') && lbl('emergLap').includes('2021–2023'));
  t.check('D4 gastrectomy label names 2014', lbl('gastrectomy').includes('2014'), lbl('gastrectomy'));
  t.check('D5 pancreas: drain rule has numbers (72 h; amylase < 5,000 U/L)', anyX('pancreas', /72 h.*5,000 U\/L/));
  t.check('D6 liver: NSAID line corrected; glucose < 8.3 mmol/L', anyX('liver', /post-op NSAIDs only with normal renal function/) && !anyX('liver', /Caution with NSAIDs in liver dysfunction/) && anyX('liver', /8\.3 mmol\/L/));
  t.check('D7 esophagectomy: NG decompression is recommended and the common "avoid NG" item is skipped', anyX('esophagectomy', /NG decompression at surgery/) && E.esophagectomy.skip.includes('ng'));
  t.check('D8 bariatric: no "ramped"; antiemetics from 3 classes; lean body weight; no routine carbohydrate loading', !anyX('bariatric', /ramped/i) && anyX('bariatric', /3 classes/) && anyX('bariatric', /lean body weight/) && E.bariatric.skip.includes('carb'));
  t.check('D9 hip & knee: LIA for knee only; no stand-alone dexamethasone line; carb skipped', anyX('hipKnee', /LIA for knee \(not hip\)/) && !anyX('hipKnee', /dexamethasone/i) && E.hipKnee.skip.includes('carb'));
  t.check('D10 spine: no tranexamic acid line', !anyX('spine', /tranexamic|\bTXA\b/i), xs('spine').map(l => l.en));
  t.check('D10 spine: no ketamine/ESP line; mobilize day 0; carb and prehab skipped', !anyX('spine', /ketamine|\bESP\b/i) && anyX('spine', /day 0/) && !anyX('spine', /day 1\b/) && ['carb', 'prehab'].every(s => E.spine.skip.includes(s)));
  t.check('D11 cesarean label names 2025 (not 2018–2019)', lbl('cesarean').includes('2025') && !/2018|2019/.test(lbl('cesarean')), lbl('cesarean'));
  t.check('D11 cesarean: delayed cord clamping no longer listed; no intrathecal morphine dose', !anyX('cesarean', /cord clamping/i) && !anyX('cesarean', /morphine\s*\d|\d+\s*(mcg|µg|mg)/i));
  t.check('D12 gyn label names 2026 (not a 2019–2026 range)', lbl('gyn').includes('2026') && !/2019/.test(lbl('gyn')), lbl('gyn'));
  t.check('D12 gyn: laparotomy for operable cervical cancer (line and note)', anyX('gyn', /laparotomy for operable cervical cancer/) && !!E.gyn.note && /cervical cancer/.test(E.gyn.note.en) && /มะเร็งปากมดลูก/.test(E.gyn.note.th) && !anyX('gyn', /Minimally invasive surgery when feasible/));
  t.check('D13 cystectomy label names 2013', lbl('cystectomy').includes('2013'), lbl('cystectomy'));
  t.check('D13 cystectomy: no alvimopan line (Thai or English); gum chewing in both languages', !anyX('cystectomy', /alvimopan/i) && xs('cystectomy').some(l => /หมากฝรั่ง/.test(l.th) && /gum chewing/i.test(l.en)), xs('cystectomy').map(l => l.th));
  t.check('D14 lung: no ESP block line', !anyX('lung', /\bESP\b|erector/i));
  t.check('D15 head & neck: no tracheostomy / vasopressor line', !anyX('headNeck', /tracheostomy|vasopressor/i));
  t.check('D16 open aortic: label names SVS; epidural level T6–T9', /SVS/.test(lbl('vascular')) && anyX('vascular', /T6–T9/));
  t.check('D17 cardiac label names 2019 and the 2024 consensus', /2019/.test(lbl('cardiac')) && /2024/.test(lbl('cardiac')), lbl('cardiac'));
  const carb = item('carb').l, gdft = item('gdft').l;
  t.check('D24 carbohydrate drink is optional, not for emergencies, with a diabetes caveat', /optional/.test(carb.en) && /emergency/.test(carb.en) && /diabetes only if well controlled/.test(carb.en) && /ฉุกเฉิน/.test(carb.th) && /เบาหวาน/.test(carb.th), carb.en);
  t.check('D24 fasting stays a separate common item (solids 6 h, clear fluids 2 h)', /6 h/.test(item('fast').l.en) && /2 h/.test(item('fast').l.en));
  t.check('D25 anemia: IV iron only if time is short or oral iron fails', /IV iron if time is short or oral iron fails/.test(item('anemia').l.en));
  t.check('D26 goal-directed therapy is for high-risk cases, not routine', /high-risk/.test(gdft.en) && /not routine/.test(gdft.en) && /เสี่ยงสูง/.test(gdft.th) && !commonAll.some(x => /Goal-directed \/ balanced fluid therapy/.test(x.l.en)), gdft.en);
  t.check('D27 PONV rule is explicit (2 agents for 1–2 risk factors, 3 for higher risk)', /2 agents for 1–2 risk factors, 3 for higher risk/.test(item('ponv').l.en));
  t.check('D28 neuromuscular monitoring (TOF ratio ≥ 0.9) and ventilation numbers (6–8 mL/kg)', /TOF ratio ≥ 0\.9/.test(item('nmt').l.en) && /TOF ratio ≥ 0\.9/.test(item('nmt').l.th) && /6–8 mL\/kg/.test(item('vent').l.en));
  t.check('D29 NG/drain exceptions and glucose target (> 180 mg/dL)', /exceptions/.test(item('ng').l.en) && /esophagectomy/.test(item('ng').l.en) && /180 mg\/dL/.test(item('glu').l.en) && /180/.test(item('glu').l.th));
  t.check('skip lists follow the report (carb: emergLap, bariatric, hipKnee, spine; gdft: colorectal, spine; not carb for colorectal)', ['emergLap', 'bariatric', 'hipKnee', 'spine'].every(k => E[k].skip.includes('carb')) && ['colorectal', 'spine'].every(k => E[k].skip.includes('gdft')) && !E.colorectal.skip.includes('carb'));
  const newYears = { leBypass: ['2023'], crsHipec: ['2020'], vulvar: ['2020'], breastRecon: ['2017'], liverTx: ['2022'], neonatal: ['2020', '2024'], trauma: ['2025'] };
  t.check('D30–D36 labels carry the guideline years', NEW.every(k => newYears[k].every(y => lbl(k).includes(y))), NEW.map(lbl));
  t.check('sec: true exactly on entries read from an abstract / secondary review', keys.every(k => (E[k].sec === true) === SEC.includes(k)), keys.filter(k => (E[k].sec === true) !== SEC.includes(k)));
  const cn = (E.colorectal.note || { th: '', en: '' });
  t.check('colorectal note states the TAP-block difference between ERAS and PROSPECT', /PROSPECT/.test(cn.en) && /ERAS/.test(cn.en) && /TAP/.test(cn.en) && /not recommended/.test(cn.en) && /PROSPECT/.test(cn.th) && /ไม่แนะนำ/.test(cn.th));

  /* ---- sources ---- */
  const SRC = file.SOURCES_ERAS;
  t.check('SOURCES_ERAS is an array of plain-text citations (each ≤ 300 characters)', Array.isArray(SRC) && SRC.length >= 23 && SRC.every(s => str(s) && s.length <= 300 && !/[<>]/.test(s)), Array.isArray(SRC) ? SRC.filter(s => !str(s) || s.length > 300 || /[<>]/.test(s)).map(s => String(s).slice(0, 40)) : 'not an array');
  t.check('SOURCES_ERAS has no duplicates', Array.isArray(SRC) && new Set(SRC).size === SRC.length);
  t.check('every entry doi is cited in SOURCES_ERAS', keys.every(k => SRC.some(s => s.includes(E[k].doi))), keys.filter(k => !SRC.some(s => s.includes(E[k].doi))));
  const top = [...srcText.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  t.check('top-level identifiers of kb-eras.js: ERAS, SOURCES_ERAS or ERAS_*', top.includes('ERAS') && top.includes('ERAS_COMMON') && top.includes('SOURCES_ERAS') && top.every(n => n === 'ERAS' || n === 'SOURCES_ERAS' || n.startsWith('ERAS_')), top);
  t.check('each of them is declared once in the bundle', top.every(n => (bundle.match(new RegExp('(?:const|let|var|function|class)\\s+' + n.replace(/\$/g, '\\$') + '\\b', 'g')) || []).length === 1), top.filter(n => (bundle.match(new RegExp('(?:const|let|var|function|class)\\s+' + n.replace(/\$/g, '\\$') + '\\b', 'g')) || []).length !== 1));

  /* ---- mapping (owned by kb-procs.js) ---- */
  const badMap = kb.procs.filter(p => p.eras && !E[p.eras]);
  t.check('every procedure row with an ERAS pathway points at an existing ERAS key', badMap.length === 0, badMap);
  const unmapped = keys.filter(k => !kb.procs.some(p => p.eras === k));
  if (unmapped.length) console.log('INFO ERAS keys with no procedure row yet (mappings live in kb-procs.js): ' + unmapped.join(', '));

  /* ---- rendering: mock case C9 (laparoscopic right hemicolectomy), pre-op tab, section "plan" ---- */
  const grab = () => { const c = document.querySelector('[data-sec="plan"] .ds-eras'); return c ? { n: document.querySelectorAll('[data-sec="plan"] .ds-eras').length, text: c.textContent, lis: [...c.querySelectorAll('li')].map(li => li.textContent) } : null; };
  for (const lang of ['en', 'th']) {
    await t.page.evaluate(l => { window.AnesEMR.state.lang = l; }, lang);
    await t.go('case', { id: 'C9', tab: 'preop' });
    const card = await t.page.evaluate(grab);
    const e = E.colorectal, skipped = commonAll.filter(x => e.skip.includes(x.id)), shown = commonAll.filter(x => !e.skip.includes(x.id));
    t.check(`[${lang}] C9 pre-op plan section renders one ERAS card`, !!card && card.n === 1);
    if (!card) continue;
    t.check(`[${lang}] C9 card: label, citation and doi`, card.text.includes(e.l) && card.text.includes(e.src) && card.text.includes(e.doi));
    t.check(`[${lang}] C9 card: all procedure-specific lines`, e.x.every(l => card.lis.includes(l[lang])), e.x.filter(l => !card.lis.includes(l[lang])).map(l => l[lang]));
    t.check(`[${lang}] C9 card: note (PROSPECT difference) is shown`, card.text.includes(e.note[lang]));
    t.check(`[${lang}] C9 card: common items that apply are shown`, shown.length > 0 && shown.every(x => card.lis.includes(x.l[lang])), shown.filter(x => !card.lis.includes(x.l[lang])).map(x => x.id));
    t.check(`[${lang}] C9 card: skipped common items do not appear`, skipped.length > 0 && skipped.every(x => !card.lis.includes(x.l[lang]) && !card.text.includes(x.l[lang])), skipped.filter(x => card.text.includes(x.l[lang])).map(x => x.id));
    t.check(`[${lang}] C9 card: no undefined text`, !/undefined|\[object Object\]/.test(card.text));
  }

  /* ---- rendering: every pathway through erasHTML (real procedure row if one exists, otherwise a temporary one) ---- */
  const rendered = await t.page.evaluate(() => {
    const A = window.AnesEMR, kb = A.kb, out = {};
    for (const lang of ['en', 'th']) {
      A.state.lang = lang; out[lang] = {};
      for (const k of Object.keys(kb.ERAS)) {
        const row = kb.PROCS.find(p => p.eras === k);
        if (!row) kb.PROC.__erasTest = { k: '__erasTest', l: { th: 'ทดสอบ', en: 'test' }, risk: 'int', grade: 'int', eras: k };
        const rec = { proc: row ? row.k : '__erasTest' }, e = kb.ERAS[k], had = Object.prototype.hasOwnProperty.call(e, 'sec'), orig = e.sec;
        const html = kb.erasHTML(rec);
        // secondary-source mark, detected without relying on a CSS class: render again with the flag forced on and off
        e.sec = true; const on = kb.erasHTML(rec); e.sec = false; const off = kb.erasHTML(rec);
        if (had) e.sec = orig; else delete e.sec;
        delete kb.PROC.__erasTest;
        const d = document.createElement('div'); d.innerHTML = html;
        out[lang][k] = { text: d.textContent, lis: [...d.querySelectorAll('li')].map(li => li.textContent), markWorks: on !== off, sec: html === on && on !== off };
      }
    }
    A.state.lang = 'en';
    return out;
  });
  for (const lang of ['en', 'th']) {
    const fails = [];
    keys.forEach(k => {
      const e = E[k], r = rendered[lang][k], why = [];
      if (!r.text.includes(e.l)) why.push('label');
      if (!e.x.every(l => r.lis.includes(l[lang]))) why.push('x');
      if (!commonAll.every(x => r.lis.includes(x.l[lang]) === !e.skip.includes(x.id))) why.push('common/skip');
      if (e.note && !r.text.includes(e.note[lang])) why.push('note');
      if (!r.text.includes(e.src) || !r.text.includes(e.doi)) why.push('src/doi');
      if (!r.markWorks || r.sec !== (e.sec === true)) why.push('sec mark');
      if (/undefined|\[object Object\]/.test(r.text)) why.push('undefined');
      if (why.length) fails.push(k + ': ' + why.join(', '));
    });
    t.check(`[${lang}] all ${keys.length} pathways render: label, lines, common items minus skip, note, citation, secondary mark`, fails.length === 0, fails);
  }
  await t.done();
})();
