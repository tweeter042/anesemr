/* v5 — reading aloud with the device's own voices. The browser's speech engine is replaced by a stand-in that records what
   would be spoken, so voice choice, wording, stopping, missing voices and late-loading voices can be checked. */
const { chromium } = require('playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
/* runs before the page: a fake speechSynthesis (opts.voices: the device's voices; opts.silent: an engine that never starts) */
const FAKE = opts => {
  window.__spoken = []; window.__cancels = 0; window.__voices = opts.voices;
  class Utter { constructor(t) { this.text = t; this.lang = ''; this.voice = null; this.rate = 1; } }
  const s = {
    speaking: false, pending: false, paused: false, q: [], vc: null,
    getVoices: () => window.__voices.slice(),
    speak(u) { window.__spoken.push({ t: u.text, lang: u.lang, voice: u.voice && u.voice.name, rate: u.rate }); this.q.push(u); if (!this.speaking && !opts.silent) this.next(); },
    next() { const u = this.q.shift(); if (!u) { this.speaking = false; return; } this.speaking = true; setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => { if (this.cur !== u) return; u.onend && u.onend(); this.next(); }, 25); }, 5); this.cur = u; },
    cancel() { window.__cancels++; const q = this.q; this.q = []; const c = this.cur; this.cur = null; this.speaking = false; [c, ...q].forEach(u => u && u.onerror && u.onerror({ error: 'interrupted' })); },
    pause() {}, resume() {},
    addEventListener(type, fn) { if (type === 'voiceschanged') this.vc = fn; }
  };
  Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true });
  window.SpeechSynthesisUtterance = Utter;
  window.__setVoices = v => { window.__voices = v; s.vc && s.vc(); };
};
const MAC = [{ name: 'Kanya', lang: 'th-TH', localService: true }, { name: 'Samantha', lang: 'en-US', localService: true, default: true }, { name: 'Daniel', lang: 'en-GB', localService: true },
  { name: 'Tingting', lang: 'zh-CN', localService: true }, { name: 'Sinji', lang: 'zh-HK', localService: true }, { name: 'Kyoko', lang: 'ja-JP', localService: true }, { name: 'Milena', lang: 'ru-RU', localService: true },
  { name: 'Google 日本語', lang: 'ja-JP', localService: false }];
(async () => {
  const browser = await chromium.launch(); let n = 0, fails = 0; const errors = [];
  const ck = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const openPt = async (q, opts) => {
    const pg = await browser.newPage({ viewport: { width: 390, height: 800 } });
    await pg.addInitScript(FAKE, opts); pg.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
    await pg.goto(URL0 + q); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v5); return pg;
  };
  const wait = (pg, ms) => pg.waitForTimeout(ms || 60);
  const spoken = pg => pg.evaluate(() => window.__spoken);
  const into = async (pg, yob) => { await pg.fill('#pt-yob', String(yob)); await pg.click('[data-act="ptVerify"]'); await wait(pg); };
  const shown = (pg, sel) => pg.evaluate(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; }, sel);

  /* ---- 1. Thai on a Mac-like device: a Thai voice exists ---- */
  const th = await openPt('?q=SPEAK1&p=P52&o=1&l=th', { voices: MAC });
  ck('voice choice: Thai → Kanya (th-TH); English → a British voice first; Chinese → Mandarin, never the Cantonese (zh-HK) voice; Japanese → the device voice before the network one',
    await th.evaluate(() => { const V = window.AnesEMR.v5; return V.spVoice('th').name === 'Kanya' && V.spVoice('en').name === 'Daniel' && V.spVoice('zh').name === 'Tingting' && V.spVoice('ja').name === 'Kyoko' && V.spVoice('my') === null; }));
  ck('with a voice, the page has "read page aloud" and no "no voice" note', await shown(th, '.pt-sayall') && !(await shown(th, '.pt-novoice')));
  await into(th, 2522);
  ck('each question has its own listen button, described by the question', await th.evaluate(() => { const b = [...document.querySelectorAll('.pq-item .pt-say')]; return b.length >= 3 && b.every(x => document.getElementById(x.getAttribute('aria-describedby')) && x.getAttribute('aria-pressed') === 'false'); }));
  await th.click('.pq-item[data-q="who"] .pt-say');
  const mid = await th.evaluate(() => { const b = document.querySelector('.pq-item[data-q="who"] .pt-say'); return { pressed: b.getAttribute('aria-pressed'), label: b.innerText.trim(), now: !!document.querySelector('#pq-who.sp-now') }; });
  await wait(th, 40);
  const now = await th.evaluate(() => !!document.querySelector('#pq-who.sp-now'));
  ck('while it reads, the button turns into "stop" (pressed) and the question is outlined', mid.pressed === 'true' && /หยุดอ่าน/.test(mid.label) && now, mid);
  await wait(th, 400);
  let sp = await spoken(th);
  ck('it reads the question, then "the choices are", then each choice — in Thai, with the Thai voice, a little slower than normal',
    sp.length === 4 && sp[0].t === 'ใครเป็นผู้ตอบแบบสอบถามนี้' && sp[1].t === 'ตัวเลือก' && sp[2].t === 'ผู้ป่วยตอบเอง' && sp.every(x => x.lang === 'th-TH' && x.voice === 'Kanya' && x.rate === 0.9), sp);
  ck('when it has finished, the button is back to "listen"', await th.evaluate(() => { const b = document.querySelector('.pq-item[data-q="who"] .pt-say'); return b.getAttribute('aria-pressed') === 'false' && /ฟัง/.test(b.innerText) && !document.querySelector('.sp-now'); }));
  await th.evaluate(() => { window.__spoken = []; }); await th.click('.pt-sayall'); await wait(th, 30);
  ck('"read page aloud" starts with the part and its title, then the questions', await th.evaluate(() => window.__spoken[0].t === 'ส่วนที่ 1 / 9' && window.__spoken[1].t === 'ข้อมูลทั่วไป' && window.__spoken.length > 6));
  const c0 = await th.evaluate(() => window.__cancels);
  await th.click('.pt-sayall'); await wait(th, 30);
  ck('pressing it again stops the voice at once', (await th.evaluate(() => window.__cancels)) > c0 && await th.evaluate(() => document.querySelector('.pt-sayall').getAttribute('aria-pressed') === 'false' && !document.querySelector('.sp-now')));
  await th.click('.pt-sayall'); await wait(th, 20); await th.keyboard.press('Escape'); await wait(th, 20);
  ck('Escape also stops it', await th.evaluate(() => !window.AnesEMR.v5.SP.busy));
  await th.click('.pt-sayall'); await wait(th, 20); await th.click('[data-act="ptNext"]'); await wait(th, 30);
  ck('moving to the next part stops the reading', await th.evaluate(() => !window.AnesEMR.v5.SP.busy));
  ck('long text is cut into short pieces at sentence or word breaks (some voices stop after ~15 s)', await th.evaluate(() => { const c = window.AnesEMR.v5.spChunks('สวัสดี '.repeat(60) + 'จบ'); return c.length >= 2 && c.every(x => x.length <= 180) && c.join(' ').replace(/\s+/g, ' ') === ('สวัสดี '.repeat(60) + 'จบ').replace(/\s+/g, ' '); }));
  await th.close();

  /* ---- 2. Burmese: no Burmese voice on the device ---- */
  const my = await openPt('?q=SPEAK2&p=P52&l=my', { voices: MAC });
  await into(my, 1979);
  ck('Burmese without a Burmese voice: every listen button is hidden', !(await shown(my, '.pt-sayall')) && await my.evaluate(() => [...document.querySelectorAll('.pt-say')].every(b => getComputedStyle(b).display === 'none')));
  ck('…and the patient is told so, in Burmese', await shown(my, '.pt-novoice') && await my.evaluate(() => /အသံမရှိ/.test(document.querySelector('.pt-novoice').innerText)));
  await my.click('.pt-langbtn'); await wait(my); await my.click('.pt-langs [data-l="en"]'); await wait(my);
  ck('switching to English brings the listen buttons back', await shown(my, '.pt-sayall') && !(await shown(my, '.pt-novoice')));
  await my.close();

  /* ---- 3. voices that arrive late (Chrome lists them after the page has loaded) ---- */
  const late = await openPt('?q=SPEAK3&p=P52&l=ru', { voices: [] });
  ck('no voices listed yet: the listen buttons stay (the browser may still speak)', await late.evaluate(() => window.AnesEMR.v5.spState('ru') === 'maybe') && await shown(late, '.pt-sayall'));
  await late.evaluate(() => window.__setVoices([{ name: 'Samantha', lang: 'en-US', localService: true }])); await wait(late);
  ck('when the list arrives without a Russian voice, the buttons go and the note appears — without redrawing the page', await late.evaluate(() => window.AnesEMR.v5.spState('ru') === 'no') && !(await shown(late, '.pt-sayall')) && await shown(late, '.pt-novoice'));
  await late.evaluate(() => window.__setVoices([{ name: 'Milena', lang: 'ru_RU', localService: true }])); await wait(late);
  ck('Android-style codes (ru_RU) are understood', await shown(late, '.pt-sayall') && await late.evaluate(() => window.AnesEMR.v5.spVoice('ru').name === 'Milena'));
  await late.close();
  const andr = await openPt('?app=patient', { voices: [{ name: 'id', lang: 'in_ID', localService: true }, { name: 'km', lang: 'km_KH', localService: true }] });
  ck('old Android Indonesian code (in_ID) and Khmer (km_KH) are matched', await andr.evaluate(() => window.AnesEMR.v5.spVoice('id').name === 'id' && window.AnesEMR.v5.spVoice('km').name === 'km'));
  await andr.close();

  /* ---- 4. an engine that never starts ---- */
  const dead = await openPt('?q=SPEAK4&p=P52&l=th', { voices: [], silent: true });
  await dead.click('.pt-sayall'); await wait(dead, 4400);
  ck('if nothing is heard within 4 seconds and the device lists no voice, the buttons go and the note explains', await dead.evaluate(() => window.AnesEMR.v5.SP.dead && !window.AnesEMR.v5.SP.busy) && !(await shown(dead, '.pt-sayall')) && await shown(dead, '.pt-novoice'));
  await dead.close();

  /* ---- 5. privacy on the review page: answers are read back only with a device voice ---- */
  const net = [{ name: 'Google 普通话', lang: 'zh-CN', localService: false }, { name: 'Kanya', lang: 'th-TH', localService: true }];
  for (const [l, yob, expect] of [['zh', 1979, false], ['th', 2522, true]]) {
    const pg = await openPt(`?q=SPEAK5${l.toUpperCase()}&p=P52&o=1&l=${l}`, { voices: net });
    await into(pg, yob);
    await pg.evaluate(() => { const P = window.AnesEMR.v5.pt(); Object.assign(P.ans, { who: 'self', dz: ['None'], uri: 'no', smoke: 'never', snore: 'no', tired: 'no', apnea: 'no', medGrp: ['None'], allergy: 'yes', allergyTxt: 'XYZPRIVATE', prevAnes: 'no', famAnes: 'no', neck: 'no', teeth: ['None'], bleed: 'no', reflux: 'no', alcohol: 'none', subs: ['None'], care24: 'yes', phone: 'yes', near: 'yes', adl: 'yes', stairs: 'yes', cp: 'no', sob: 'no', syn: 'no' }); P.step = 'review'; });
    await pg.evaluate(() => window.AnesEMR.go && document.querySelector('.ptapp') && window.AnesEMR.v5.pt()); await pg.evaluate(() => { const x = document.createElement('button'); x.dataset.act = 'ptGo'; x.dataset.i = 0; x.hidden = true; document.querySelector('.ptapp').appendChild(x); });
    const items = await pg.evaluate(() => window.AnesEMR.v5.speakPage().map(x => x.t));
    ck(`[${l}] review page read aloud with a ${expect ? 'device' : 'network'} voice: answers ${expect ? 'included' : 'left out'}`, items.includes('XYZPRIVATE') === expect && items.length > 3, items.slice(0, 5));
    await pg.close();
  }

  /* ---- 6. a clinic device: handing it back stops the voice ---- */
  const k = await openPt('', { voices: MAC });
  await k.evaluate(() => { window.AnesEMR.state.lang = 'th'; window.AnesEMR.login('na01'); window.AnesEMR.patient({ pid: 'P23', kiosk: true, lang: 'th' }); }); await wait(k);
  await k.click('.pt-sayall'); await wait(k, 20);
  const c1 = await k.evaluate(() => window.__cancels);
  await k.evaluate(() => { const x = document.createElement('button'); x.dataset.act = 'ptExit'; x.hidden = true; document.querySelector('.ptapp').appendChild(x); x.click(); }); await wait(k);
  ck('leaving the patient system stops the voice and returns to the staff screen', (await k.evaluate(() => window.__cancels)) > c1 && await k.evaluate(() => window.AnesEMR.mode() === 'staff' && !window.AnesEMR.v5.SP.busy));
  await k.close();

  ck('no page errors', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  console.log(`${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})();
