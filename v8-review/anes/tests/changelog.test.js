/* Change log: every release carries its date, AI model, AI version and model ID; the page and version tag render in both languages. */
const { open } = require('./harness');
(async () => {
  const t = await open({ lang: 'en' });
  const log = await t.page.evaluate(() => JSON.parse(JSON.stringify(window.AnesEMR.kb.CHANGELOG)));
  const cur = await t.page.evaluate(() => window.AnesEMR.kb.APP_VER.v);
  t.check('at least three releases, newest first', log.length >= 3 && log.every((e, i) => i === 0 || e.date <= log[i - 1].date), log.map(e => e.v + ' ' + e.date));
  t.check('current version is the first entry', cur === log[0].v, cur);
  for (const e of log) {
    t.check(`${e.v}: date, AI model, AI version, model ID, Apps Script version`, /^\d{4}-\d{2}-\d{2}$/.test(e.date) && !isNaN(new Date(e.date)) && /^Claude \w+$/.test(e.model) && /^\d+\.\d+$/.test(e.ver) && /^claude-[a-z]+-\d+-\d+$/.test(e.modelId) && Number.isInteger(e.gas), e);
    t.check(`${e.v}: model ID agrees with model and version`, e.modelId === ('claude-' + e.model.split(' ')[1] + '-' + e.ver.replace('.', '-')).toLowerCase(), e.modelId);
    t.check(`${e.v}: bilingual request, summary and change items`, [e.req, e.sum, ...e.groups.map(g => g.t), ...e.groups.flatMap(g => g.items), ...e.limits].every(x => x && x.th && x.en) && e.groups.length > 0 && e.groups.every(g => g.items.length > 0));
  }
  t.check('known history: v1 and v2 by Claude Opus 5.5, v3 and v4 by Claude Fable 5.2', log.find(e => e.v === 'v1').modelId === 'claude-opus-5-5' && log.find(e => e.v === 'v2').modelId === 'claude-opus-5-5' && log.find(e => e.v === 'v3').modelId === 'claude-fable-5-2' && log.find(e => e.v === 'v4').modelId === 'claude-fable-5-2' && log.find(e => e.v === 'v1').date === '2026-11-04' && log.find(e => e.v === 'v2').date === '2026-11-05');
  const v5 = log.find(e => e.v === 'v5'), v51 = log.find(e => e.v === 'v5.1');
  t.check('v5 by Claude Opus 5.5 on 22 Nov 2026 (Apps Script version 5), with the part made by Claude Fable 5.2 recorded', v5 && v5.modelId === 'claude-opus-5-5' && v5.date === '2026-11-22' && v5.gas === 5 && v5.also.length === 1 && v5.also[0].modelId === 'claude-fable-5-2' && v5.also[0].did.th && v5.also[0].did.en, v5);
  const v6 = log.find(e => e.v === 'v6');
  t.check('v6 (results database, icons, eight new systems) by Claude Fable 5.2 on 28 Nov 2026, Apps Script version 7', v6 && log[3] === v6 && v6.model === 'Claude Fable' && v6.ver === '5.2' && v6.modelId === 'claude-fable-5-2' && v6.date === '2026-11-28' && v6.gas === 7 && v6.groups.length >= 5 && v6.limits.length >= 5, v6 && [v6.v, v6.gas, v6.date]);
  t.check('v6 says plainly what could not be opened (DAS 2025 full text, PAAd tables, minimum-number tables, FDA form codes) and that the translations are unreviewed', v6 && /DAS 2025/.test(v6.limits[0].en) && /PAAd/.test(v6.limits[0].en) && /minimum experience/.test(v6.limits[0].en) && /form codes/.test(v6.limits[0].en) && v6.limits.some(l => /native/.test(l.en)) && v6.limits.some(l => /not a medical device/.test(l.en)));
  const v61 = log.find(e => e.v === 'v6.1');
  t.check('v6.1 (fixes from the live check of v6) by Claude Fable 5.2 on 29 Nov 2026, Apps Script version 8', v61 && log[2] === v61 && v61.modelId === 'claude-fable-5-2' && v61.date === '2026-11-29' && v61.gas === 8 && /split a word/.test(v61.sum.en) && /Three fixes/.test(v61.sum.en) && v61.groups.length === 2, v61 && [v61.v, v61.gas]);
  const v8 = log.find(e => e.v === 'v8');
  t.check('v8 (preparation advice sheet, questionnaire pictures) by Claude Opus 5.5 is the current release, Apps Script version 10', v8 && log[0] === v8 && v8.modelId === 'claude-opus-5-5' && v8.gas === 10 && /^2026-12-\d\d$/.test(v8.date) && v8.groups.length >= 3 && v8.limits.length >= 4, v8 && [v8.v, v8.gas, v8.date]);
  t.check('v8 quotes both requests (printed advice in large black-and-white print; monthly content review)', v8 && /monochrome|black-and-white/i.test(v8.req.en) && /every month/.test(v8.req.en) && /ขาวดำ/.test(v8.req.th) && /1 เดือน/.test(v8.req.th));
  { const nS = require('fs').readdirSync(__dirname).filter(f => /\.test\.js$/.test(f)).length, it = v8 && v8.groups.flatMap(g => g.items).find(x => /in all/.test(x.en)), m = it && it.en.match(/(\d+) in all/), th = it && it.th.match(/รวมเป็น (\d+) ชุด/);
    t.check('v8: the number of test suites the entry states is the number in the project', !!m && !!th && +m[1] === nS && +th[1] === nS, [nS, m && m[1]]); }
  const v7 = log.find(e => e.v === 'v7');
  t.check('v7 (pictures and graphs) by Claude Fable 5.2, Apps Script version 9, is the release before v8', v7 && log[1] === v7 && v7.model === 'Claude Fable' && v7.ver === '5.2' && v7.modelId === 'claude-fable-5-2' && /^2026-11-(29|30)$/.test(v7.date) && v7.gas === 9 && v7.groups.length === 4 && v7.limits.length >= 5, v7 && [v7.v, v7.gas, v7.date]);
  t.check('v7 quotes the request and names the eight chosen groups', v7 && /pictures or graphs/.test(v7.req.en) && /รูปหรือกราฟ/.test(v7.req.th) && ['crisis manual', 'airway and regional', 'preparation before surgery', 'pathways and risk scores', 'pain services', 'theatres and recovery', 'each patient before surgery', 'quality and training'].every(w => v7.req.en.includes(w)), v7 && v7.req.en);
  t.check('v7 says plainly what is approximate, what has no picture, what is sample data and what was not read from a source', v7 && /approximate/.test(v7.limits[0].en) && /not for diagnosis/.test(v7.limits[0].en) && /Eighteen nerve blocks have no picture/.test(v7.limits[1].en) && /no Thai source/i.test(v7.limits[1].en) && /no ERAS timeline for patients/.test(v7.limits[2].en) && /fictitious/.test(v7.limits[3].en) && /general knowledge/.test(v7.limits[4].en), v7 && v7.limits.map(l => l.en.slice(0, 40)));
  const n7 = await t.page.evaluate(() => { const A = window.AnesEMR; const all = A.kb.TECH_GROUPS.flatMap(g => g.o).filter(n => A.v7.BLK7[n] || (/block|plexus|\(LIA\)/i.test(n) && !/spinal|epidural|caudal|bronchial/i.test(n))); const w = all.filter(n => A.v7.BLK7[n]).length; return { w, wo: all.length - w, cards: A.v6.CR_ORDER.length, src: A.v7.SOURCES_V7.length }; });
  t.check('v7: the counts the entry states agree with the app (17 blocks with a picture, 18 without, six crisis cards)', n7.w === 17 && n7.wo === 18 && n7.cards === 6 && /17 blocks/.test(v7.groups[1].items[2].en) && /Eighteen nerve blocks/.test(v7.limits[1].en) && /six cards/.test(v7.groups[1].items[0].en) && /17 block/.test(v7.groups[1].items[2].th) && /18 ชนิด/.test(v7.limits[1].th), n7);
  const nSuites = require('fs').readdirSync(__dirname).filter(f => /\.test\.js$/.test(f)).length;
  t.check('v7: states the 39 suites it had', (() => { const it = v7.groups[3].items.find(x => /in all/.test(x.en)), m = it && it.en.match(/(\d+) in all/), th = it && it.th.match(/รวมเป็น (\d+) ชุด/); return !!m && !!th && +m[1] === 39 && +th[1] === 39; })(), nSuites);
  t.check('v5.1 (fixes from the live check) by Claude Opus 5.5 on 22 Nov 2026, Apps Script version 6', v51 && v51.modelId === 'claude-opus-5-5' && v51.date === '2026-11-22' && v51.gas === 6, v51 && [v51.v, v51.gas]);
  t.check('Apps Script versions increase by one per release', log.every((e, i) => e.gas === log.length - i), log.map(e => e.gas));
  const kb = await t.page.evaluate(() => JSON.parse(JSON.stringify(window.AnesEMR.kb.KB_STATUS)));
  t.check('knowledge-base status rows are complete', kb.length >= 8 && kb.every(k => k.a.th && k.a.en && k.s && k.how.th && k.how.en));
  for (const lang of ['en', 'th']) {
    await t.page.evaluate(l => { window.AnesEMR.state.lang = l; }, lang);
    await t.go('changelog');
    const txt = await t.page.evaluate(() => document.querySelector('#main').innerText);
    t.check(`[${lang}] page lists every release with its model and ID`, log.every(e => txt.includes(e.v) && txt.includes(e.model) && txt.includes(e.modelId)), txt.slice(0, 200));
    t.check(`[${lang}] page shows the dates of change`, lang === 'en' ? /13 Nov 2026/.test(txt) && /5 Nov 2026/.test(txt) && /4 Nov 2026/.test(txt) : /13 พ\.ย\. 2569/.test(txt) && /5 พ\.ย\. 2569/.test(txt) && /4 พ\.ย\. 2569/.test(txt), txt.slice(0, 300));
    t.check(`[${lang}] v6.1: each release section opens with its one-line summary`, await t.page.evaluate(l => { const L = window.AnesEMR.kb.CHANGELOG; const ps = [...document.querySelectorAll('#main section.clog .clog-sum')].map(p => p.textContent.trim()); return ps.length === L.length && ps.every((p, i) => p === L[i].sum[l]); }, lang));
    t.check(`[${lang}] one section per release and the knowledge-base table`, await t.page.evaluate(n => document.querySelectorAll('#main section.clog').length === n && document.querySelectorAll('#main table.tbl').length === 2, log.length));
    t.check(`[${lang}] version tag in the top bar and menu entry`, await t.page.evaluate(v => { const tag = document.querySelector('.top .vertag'); return !!tag && tag.textContent.trim() === v && !!document.querySelector('.nav [data-go="changelog"]'); }, cur));
  }
  await t.page.click('.top .vertag'); await t.page.waitForTimeout(80);
  t.check('clicking the version tag opens the change log', await t.page.evaluate(() => window.AnesEMR.state.route.v === 'changelog'));
  await t.go('ref');
  t.check('reference page links to the change log and lists six source groups', await t.page.evaluate(() => !!document.querySelector('#main [data-go="changelog"]') && document.querySelectorAll('#main details.srcgrp').length >= 6));
  t.check('v7: the reference page lists what was read for the pictures, each line saying how it was read', await t.page.evaluate(() => { const g = [...document.querySelectorAll('#main details.srcgrp')].find(d => /\(v7\)/.test(d.querySelector('summary').textContent)); const S7 = window.AnesEMR.v7.SOURCES_V7; return !!g && S7.every(x => g.textContent.includes(x.slice(0, 40))) && S7.slice(0, 7).every(x => /\[(full text|abstract|อ่านข้อความที่อ้าง)[^\]]*\]$/.test(x)) && /ความรู้ทั่วไป/.test(S7[7]); }));
  await t.done();
})();
