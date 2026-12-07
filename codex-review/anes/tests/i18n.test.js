/* v5 — the patient questionnaire in 14 languages: every text present, in the right script, drug names by the agreed rule
   (the language's own name first, the international name in brackets), and every page of the questionnaire shown in the
   chosen language only. */
const { open } = require('./harness');
const TH = /[฀-๿]/, LAO = /[຀-໿]/, KM = /[ក-៿]/, MY = /[က-႟]/, HAN = /[一-鿿]/, KANA = /[぀-ヿ]/, HANGUL = /[가-힯]/, CYR = /[Ѐ-ӿ]/;
const NONLATIN = /[฀-໿က-႟ក-៿぀-ヿ一-鿿가-힯Ѐ-ӿ]/;
const SCRIPT = { th: TH, lo: LAO, km: KM, my: MY, zh: HAN, ja: /[぀-ヿ一-鿿]/, ko: HANGUL, ru: CYR };
(async () => {
  const t = await open({ noLogin: true, query: '?app=patient' });
  const { check, page } = t;
  const d = await page.evaluate(() => {
    const V = window.AnesEMR.v5; V.ptInstall();
    const slots = V.ptSlots().map(([k, o]) => [k, Object.fromEntries(V.PT_CODES.map(l => [l, o[l]]))]);
    return { codes: V.PT_CODES, langs: V.PT_LANGS, flags: Object.keys(V.FLAG_ART), keys: V.ptKeys(), slots, RX: V.RX, dictKeys: Object.fromEntries(Object.entries(V.PT_DICT).map(([l, x]) => [l, Object.keys(x)])) };
  });
  check('14 languages in the agreed order, each with a flag that exists', d.codes.join() === 'th,en,zh,es,ja,my,ms,lo,km,vi,ru,fr,ko,id' && d.langs.every(l => d.flags.includes(l.flag)), d.codes);
  check('each language names itself in its own script, and has Thai and English names for staff', d.langs.every(l => l.own && l.th && l.en) && d.langs.filter(l => SCRIPT[l.c]).every(l => SCRIPT[l.c].test(l.own)), d.langs.map(l => l.own));
  check('the twelve dictionaries carry exactly the keys the questionnaire uses (no missing, no stray keys)', Object.entries(d.dictKeys).length === 12 && Object.values(d.dictKeys).every(k => k.length === d.keys.length && d.keys.every(x => k.includes(x))), Object.fromEntries(Object.entries(d.dictKeys).map(([l, k]) => [l, d.keys.filter(x => !k.includes(x)).concat(k.filter(x => !d.keys.includes(x)))])));
  const mk = s => (String(s).match(/\{[a-z]+\}/g) || []).sort().join();
  const VARS = ['u.part', 'u.missSummary', 'u.yobEx', 'u.demoFind', 'u.demoId', 'u.insDate', 'u.insArrive', 'u.insSched', 'u.insPrev', 'u.insHeavy', 'u.insLight', 'u.insBreast', 'u.insClear', 'u.insNothing', 'u.insMedFrom', 'u.insPhone', 'u.insGlpSolid', 'u.insGlpSweet', 'u.insGlpClear', 'u.fuDoneOk', 'u.fuDoneCall'];
  for (const l of d.codes) {
    const empty = d.slots.filter(([k, o]) => typeof o[l] !== 'string' || !o[l].trim()).map(x => x[0]);
    /* a text may keep a {mark} only where it is a variable filled in at run time (a date, a clock time, a number): the same marks as the English text, and only in the known texts */
    const marks = d.slots.filter(([k, o]) => typeof o[l] === 'string' && (mk(o[l]) !== mk(o.en) || (mk(o[l]) && !VARS.includes(k)))).map(x => x[0] + ': ' + x[1][l]);
    check(`[${l}] every one of the ${d.keys.length} texts is there, with no drug-name placeholder left over`, empty.length === 0 && marks.length === 0, empty.concat(marks).slice(0, 6));
    if (SCRIPT[l]) {
      const off = d.slots.filter(([k, o]) => !SCRIPT[l].test(o[l] || '')).map(x => x[0] + ': ' + x[1][l]);
      check(`[${l}] every text is written in the language's own script`, off.length === 0, off.slice(0, 6));
    } else {
      const off = d.slots.filter(([k, o]) => NONLATIN.test(o[l] || '')).map(x => x[0] + ': ' + x[1][l]);
      check(`[${l}] Latin-script language: no Thai, Cyrillic or Asian-script text has slipped in`, off.length === 0, off.slice(0, 6));
    }
  }
  check('[zh] Simplified Chinese, not Japanese: no kana', d.slots.every(([k, o]) => !KANA.test(o.zh)));
  check('[vi] Vietnamese diacritics are used (the text is not unaccented)', d.slots.filter(([k, o]) => /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(o.vi)).length > d.keys.length * 0.8);
  const zaw = d.slots.filter(([k, o]) => /[ၠ-႟]/.test(o.my) || /(^|[\s(/—])ေ/.test(o.my)).map(x => x[0]);
  check('[my] Burmese is Unicode, not Zawgyi (no Zawgyi-only code points, no vowel sign typed before its consonant)', zaw.length === 0, zaw);
  check('[fr] a non-breaking space before ? and :', d.slots.some(([k, o]) => / \?/.test(o.fr)) && !d.slots.some(([k, o]) => / [?!:;]/.test(o.fr)));

  /* drug names: wherever English names a drug, every language names the same drug — its own name first, the international name in brackets */
  const drugs = Object.keys(d.RX), bad = [];
  for (const [k, o] of d.slots) for (const g of drugs) {
    if (!new RegExp('\\b' + g + '\\b', 'i').test(o.en)) continue;
    for (const l of d.codes) {
      const loc = d.RX[g][l], s = o[l];
      const ok = loc && loc.toLowerCase() !== g ? s.includes(loc) && (s.includes(`(${g})`) || s.includes(`（${g}）`)) : s.toLowerCase().includes(g);
      if (!ok) bad.push(`${k} [${l}] ${g}: ${s}`);
    }
  }
  check('drug names follow the rule in all 14 languages (e.g. วาร์ฟาริน (warfarin), 华法林（warfarin）, варфарин (warfarin))', bad.length === 0 && d.slots.filter(([k, o]) => /warfarin/i.test(o.en)).length >= 1, bad.slice(0, 6));
  const ex = d.slots.find(([k]) => k === 'o.medGrp.anticoag')[1];
  check('examples: Thai, Chinese, Japanese, Burmese, Khmer, Russian show the local name, then warfarin', /วาร์ฟาริน \(warfarin\)/.test(ex.th) && /华法林（warfarin）/.test(ex.zh) && /ワルファリン（warfarin）/.test(ex.ja) && /ဝါဖာရင် \(warfarin\)/.test(ex.my) && /វ៉ាហ្វារីន \(warfarin\)/.test(ex.km) && /варфарин \(warfarin\)/.test(ex.ru), ex);
  check('a language whose own name is the international one shows it once (Malay / Indonesian: warfarin, not "warfarin (warfarin)")', /warfarin/.test(ex.ms) && !/\(warfarin\)/.test(ex.ms) && !/\(warfarin\)/.test(ex.id), [ex.ms, ex.id]);

  /* every page of the questionnaire, in every language, with every follow-up question open */
  const { chromium } = require('playwright'), path = require('path');
  const b = await chromium.launch(), URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
  const errors = [];
  for (const l of d.codes) {
    const pg = await b.newPage({ viewport: { width: 390, height: 800 } });
    pg.on('pageerror', e => errors.push(l + ' ' + e.message));
    await pg.goto(URL0 + `?q=LANG${l.toUpperCase()}1&p=P23&o=1&l=${l}`); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v5);
    const texts = [];
    const grab = async () => texts.push(await pg.evaluate(() => document.querySelector('.ptapp').innerText));
    const ui = await pg.evaluate(() => { const U = window.AnesEMR.v5.PT_UI; return { th: Object.values(U).map(x => x.th), en: Object.values(U).map(x => x.en) }; });
    check(`[${l}] the link opens straight in the language: html lang = ${d.langs.find(x => x.c === l).tag}, header button shows ${d.langs.find(x => x.c === l).own}`, await pg.evaluate(([l, tag, own]) => document.documentElement.lang === tag && document.querySelector('.pt-langbtn').innerText.includes(own) && !!document.querySelector('#pt-yob'), [l, d.langs.find(x => x.c === l).tag, d.langs.find(x => x.c === l).own]));
    await grab();
    /* the year of birth typed with the language's own digits counts (Burmese ၁၉၈၅, Thai ๒๕๒๘ …) */
    const y = await pg.evaluate(() => +window.AnesEMR.state.db.P.P23.dob.slice(0, 4));
    const own = { my: 0x1040, lo: 0x0ED0, km: 0x17E0, th: 0x0E50 }[l];
    const typed = own ? String(l === 'th' ? y + 543 : y).replace(/\d/g, c => String.fromCharCode(own + +c)) : String(y);
    await pg.fill('#pt-yob', typed); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(60);
    check(`[${l}] identity confirmed with the year typed as "${typed}"`, await pg.evaluate(() => !!document.querySelector('.pq-step')));
    for (let i = 0; i < 9; i++) {
      await pg.evaluate(i => { const x = document.createElement('button'); x.dataset.act = 'ptGo'; x.dataset.i = i; x.hidden = true; document.querySelector('.ptapp').appendChild(x); x.click(); }, i); await pg.waitForTimeout(30);
      await pg.evaluate(() => { for (let pass = 0; pass < 4; pass++) for (const q of [...document.querySelectorAll('.pq-item')].map(e => e.dataset.q)) { const it = document.querySelector(`.pq-item[data-q="${q}"]`); if (!it) continue; if (it.querySelector('.pq-opts.multi')) { for (const v of [...it.querySelectorAll('.pq-o')].map(x => x.dataset.v)) { const lb = document.querySelector(`.pq-item[data-q="${q}"] .pq-o[data-v="${v}"]`); if (v !== 'None' && lb && !lb.classList.contains('on')) lb.click(); } } else { const lb = it.querySelector('.pq-opts:not(.multi):not(.sm) .pq-o[data-v="yes"]'); if (lb && !lb.classList.contains('on')) lb.click(); } } });
      await pg.waitForTimeout(30); await grab();
    }
    await pg.click('[data-act="ptNext"]').catch(() => {}); await pg.waitForTimeout(40);
    await pg.evaluate(() => { const x = document.createElement('button'); x.dataset.act = 'ptGo'; x.dataset.i = 0; x.hidden = true; document.querySelector('.ptapp').appendChild(x); });
    const all = texts.join('\n');
    if (l !== 'th') { const th = ui.th.filter(s => all.includes(s)); check(`[${l}] no Thai interface text on any page`, !TH.test(all.replace(/HN [\d/]+/g, '')) && th.length === 0, th.slice(0, 3).concat((all.match(/[฀-๿]+/g) || []).slice(0, 5))); }
    if (l !== 'en') { const en = ui.en.filter(s => s.length >= 8 && all.includes(s)); check(`[${l}] no English interface text on any page`, en.length === 0, en.slice(0, 4)); }
    if (SCRIPT[l]) check(`[${l}] the questions are in the language's script`, SCRIPT[l].test(all) && (all.match(SCRIPT[l === 'ja' ? 'ja' : l]) || []).length > 0);
    await pg.close();
  }
  /* staff side: how the language of an answer is named */
  const names = await page.evaluate(() => { const V = window.AnesEMR.v5, S = window.AnesEMR.state; S.lang = 'th'; const th = ['ru', 'my', 'th'].map(V.ptLangName); S.lang = 'en'; const en = ['ru', 'en'].map(V.ptLangName); S.lang = 'th'; return th.concat(en); });
  check('staff screens name the language in its own script with the staff language in brackets', names.join('|') === 'Русский (รัสเซีย)|မြန်မာ (เมียนมา)|ไทย|Русский (Russian)|English', names);
  check('no page errors in the 14 language walk-throughs', errors.length === 0, errors.slice(0, 4));
  await b.close();
  await t.done();
})();
