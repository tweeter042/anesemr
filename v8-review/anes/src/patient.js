/* ===== v4 → v5 — Patient questionnaire: a separate, patient-facing system =====
   Opened from a QR code / link (…/exec?q=CODE&p=PID[&o=1][&l=LANG]), from "For patients" on the sign-in page, or on a clinic device.
   The patient sees plain-language questions only; nothing from the staff system is reachable from here.
   v5: 14 languages (picked first, from flags and each language's own name, changeable at any time), drug names in that language
   with the international name in brackets, text size in four steps, reading aloud with the device's voices, real radio buttons
   and check boxes grouped and labelled for screen readers, focus kept when the page updates, an error summary linking to each
   unanswered question, and states shown by shape and text as well as colour. S.plang exists only while this system is open. */
let PT = null;
function ptEnter(o = {}) {
  ptInstall();
  const pid = o.pid && S.db.P[o.pid] ? o.pid : '', lang = ptLangOk(o.lang) ? o.lang : '';
  /* v6: kind 'pq' = questionnaire before the visit · 'fu' = follow-up after surgery · 'ins' = the patient's instruction sheet */
  const kind = o.ins ? 'ins' : o.fu && pid ? 'fu' : 'pq';
  PT = { kind, ins: o.ins ? insDecode(o.ins) : null, fuf: kind === 'fu' ? String(o.fu).slice(1) : '', pid: kind === 'ins' ? '' : pid, code: o.code || pqCode(), ods: !!o.ods, kiosk: !!o.kiosk, back: !!o.back, ans: {}, step: 'lang', after: kind === 'ins' ? 'ins' : pid ? 'id' : 'find',
    i: 0, sent: false, busy: false, err: '', miss: [], hn: '', yob: '', scale: ptPrefs().scale };
  /* a clinic device starts from the patient's earlier answers if there are any */
  if (pid && o.kiosk && S.db.pq[pid]) PT.ans = JSON.parse(JSON.stringify(S.db.pq[pid].ans));
  S.plang = null;
  if (lang) { S.plang = lang; PT.step = PT.after; ptLoadFont(lang); } else ['my', 'lo', 'km'].forEach(ptLoadFont);
  MODE = 'patient'; ptRender({ top: true, focus: 'h1' });
}
function ptExit() { spStop(true); PT = null; S.plang = null; MODE = 'staff'; render(); window.scrollTo(0, 0); }
const ptCtx = () => ({ p: PT.pid ? pt(PT.pid) : null, ods: PT.ods, f: PT.fuf });
const ptSet = () => PT && PT.kind === 'fu' ? FU_Q : PQ, ptAll = () => PT && PT.kind === 'fu' ? FU_ALL : PQ_ALL;
const ptVis = q => !q.w || q.w(PT.ans, ptCtx());
const ptSecs = () => ptSet().filter(s => !s.w || s.w(PT.ans, ptCtx()));
/* which questions are on screen: when an answer changes this, the page is redrawn (follow-up questions appear or go) */
const ptSig = () => ptSecs().map(s => s.id + ':' + s.q.filter(ptVis).map(q => q.k + (q.warn && PT.ans[q.k] === q.warn ? '!' : '')).join(',')).join('|');
const ptMask = p => { const m = s => (s || '').slice(0, 1) + '•••'; return S.plang === 'th' ? `${p.prefix}${m(p.fname)} ${m(p.lname)}` : p.en.split(' ').map((w, i) => i === 0 ? w : m(w)).join(' '); };
const ptBirth = p => +p.dob.slice(0, 4);
/* digits typed on a Thai, Lao, Khmer, Burmese or full-width keyboard count as ordinary digits */
const ptDigits = s => String(s ?? '').replace(/[๐-๙໐-໙០-៩၀-၉０-９]/g, c => { const n = c.charCodeAt(0); for (const z of [0x0E50, 0x0ED0, 0x17E0, 0x1040, 0xFF10]) if (n >= z && n <= z + 9) return String(n - z); return c; });
const ptYearOk = (p, s) => { const n = +ptDigits(s).trim(), y = ptBirth(p); return n === y || n === y + 543; };
const PT_UNITS = { ru: { kg: 'кг', cm: 'см' } };
const ptUnit = u => (PT_UNITS[S.plang] || {})[u] || u || '';
/* rough width of a label in Latin-letter units: Chinese, Japanese and Korean characters count double; the marks that Thai, Lao, Khmer and Burmese stack above or below a letter count nothing */
const ptTextWidth = s => [...String(s)].reduce((n, c) => n + (/[\u0300-\u036F\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0EB1\u0EB4-\u0EBC\u0EC8-\u0ECD\u102B-\u103E\u1056-\u1059\u17B4-\u17D3\u17DD]/.test(c) ? 0 : /[\u1100-\u11FF\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFF60]/.test(c) ? 2 : 1), 0);
const ptMotion = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth';

/* ---------- questions ---------- */
const ptReq = q => q.opt ? '' : `<span class="req"><span aria-hidden="true"> *</span><span class="vh"> (${esc(pu('required'))})</span></span>`;
const ptSayBtn = (k, lab) => `<button type="button" class="pt-say" data-act="ptSay" data-say="${k}" aria-pressed="false" aria-describedby="${lab}"><span class="ptic">${PICON.spk}</span><span class="lbl">${esc(pu('listen'))}</span></button>`;
const ptErrP = (id, on) => on ? `<p class="pq-err" id="${id}-e">${PICON.warn}<span>${esc(pu('pleaseAnswer'))}</span></p>` : '';
function ptChoiceHTML(q, id, miss) {
  const multi = q.t === 'multi', v = PT.ans[q.k], arr = Array.isArray(v) ? v : [], opts = (q.t === 'yn' ? PQ_YN : q.o).map(opt);
  /* v5.1: answers longer than a few words go one per line, so a phone does not squeeze them into narrow columns */
  const long = !multi && opts.some(o => ptTextWidth(o.l) > 20);
  /* v6.1: a column is never narrower than the longest answer needs on one line, so on a phone the answers go one per line
     instead of a word being split ("satisfie-d"); two short answers (yes / no) still sit side by side */
  /* v8: an answer with a picture needs room for it too (about 2.6 units of ptTextWidth) */
  const icw = typeof pq8OIc === 'function' && opts.some(o => pq8OIc(q.k, o.v)) ? 2.6 : 0;
  const ow = multi || long ? 0 : Math.max(0, ...opts.map(o => ptTextWidth(o.l))) + icw;
  return `<div class="pq-item${miss ? ' miss' : ''}" data-q="${q.k}" id="${id}" role="${multi ? 'group' : 'radiogroup'}" aria-labelledby="${id}-l"${miss ? ` aria-describedby="${id}-e"` : ''}${!multi && !q.opt ? ' aria-required="true"' : ''}>
    <div class="pq-h">${typeof pq8QIc === 'function' ? pq8QIc(q.k) : ''}<p class="pq-q" id="${id}-l">${esc(tx(q.l))}${ptReq(q)}</p>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}
    <div class="pq-opts${multi ? ' multi' : long ? ' long' : ''}"${ow ? ` style="--ow:${(ow * 0.68).toFixed(2)}em"` : ''}>${opts.map((o, j) => { const on = multi ? arr.includes(o.v) : v === o.v; return `<label class="pq-o${on ? ' on' : ''}${o.v === 'None' ? ' none' : ''}" data-v="${esc(o.v)}"><input type="${multi ? 'checkbox' : 'radio'}" name="${id}" id="${id}-${j}" value="${esc(o.v)}" data-ptq="${q.k}"${on ? ' checked' : ''}>${typeof pq8OIc === 'function' ? pq8OIc(q.k, o.v) : ''}<span>${esc(o.l)}</span></label>`; }).join('')}</div>${q.warn && v === q.warn ? `<div class="fu-urg" role="alert">${PICON.warn}<div><p><b>${esc(pu('fuUrgT'))}</b></p><p>${esc(pu('fuUrg'))}</p></div></div>` : ''}</div>`;
}
function ptFieldHTML(q, id, miss) {
  const v = PT.ans[q.k] ?? '', at = `${miss ? ` aria-describedby="${id}-e" aria-invalid="true"` : ''}${q.opt ? '' : ' aria-required="true"'}`;
  const ctl = q.t === 'num' ? `<span class="unit"><input class="in num" id="${id}-in" type="text" inputmode="decimal" autocomplete="off" maxlength="6" data-ptk="${q.k}" value="${esc(v)}"${at}><span aria-hidden="true">${esc(ptUnit(q.unit))}</span></span>`
    : q.area ? `<textarea class="in" id="${id}-in" rows="3" maxlength="300" data-ptk="${q.k}"${at}>${esc(v)}</textarea>`
    : `<input class="in" id="${id}-in" maxlength="300" autocomplete="off" data-ptk="${q.k}" value="${esc(v)}"${at}>`;
  return `<div class="pq-item${miss ? ' miss' : ''}" data-q="${q.k}" id="${id}"><div class="pq-h">${typeof pq8QIc === 'function' ? pq8QIc(q.k) : ''}<label class="pq-q" id="${id}-l" for="${id}-in">${esc(tx(q.l))}${ptReq(q)}</label>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}${ctl}</div>`;
}
function ptDasiHTML(q, id, miss) {
  const d = PT.ans.dasi || {};
  return `<div class="pq-item${miss ? ' miss' : ''}" data-q="${q.k}" id="${id}" role="group" aria-labelledby="${id}-l"${miss ? ` aria-describedby="${id}-e"` : ''}>
    <div class="pq-h">${typeof pq8QIc === 'function' ? pq8QIc(q.k) : ''}<p class="pq-q" id="${id}-l">${esc(tx(q.l))}${ptReq(q)}</p>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}
    <div class="pq-dasi">${DASI_ITEMS.map((x, i) => {
      const cur = d['d' + i], r = 'pq-d' + i, gap = miss && cur == null;
      return `<div class="pq-drow${gap ? ' gap' : ''}" id="${r}" role="radiogroup" aria-labelledby="${r}-l"><span class="pq-dl" id="${r}-l">${gap ? PICON.warn : ''}${esc(tx(x[1]))}</span><span class="pq-opts sm">${[[1, PT_CAN[0]], [0, PT_CAN[1]]].map(([val, o]) => { const on = cur != null && (val ? +cur > 0 : +cur === 0); return `<label class="pq-o${on ? ' on' : ''}" data-i="${i}" data-v="${val}"><input type="radio" name="${r}" id="${r}-${val}" value="${val}" data-ptd="${i}"${on ? ' checked' : ''}><span>${esc(tx(o))}</span></label>`; }).join('')}</span></div>`;
    }).join('')}</div></div>`;
}
function ptQuestionHTML(q) { const id = 'pq-' + q.k, miss = PT.miss.includes(q.k); return q.t === 'dasi' ? ptDasiHTML(q, id, miss) : ['yn', 'pick', 'multi'].includes(q.t) ? ptChoiceHTML(q, id, miss) : ptFieldHTML(q, id, miss); }
function ptErrSumHTML() {
  if (!PT.miss.length) return '';
  return `<div class="pt-errsum" id="pt-errsum" tabindex="-1" role="alert"><p class="pt-errsum-h">${PICON.warn}<span>${esc(pu('missSummary', { n: PT.miss.length }))}</span></p>
    <ul>${PT.miss.map(k => { const q = ptAll().find(x => x.k === k); return `<li data-miss="${k}"><a href="#pq-${k}" data-act="ptJump" data-q="${k}">${esc(tx(q.l))}</a></li>`; }).join('')}</ul></div>`;
}
function ptAnsText(q, html) {
  const v = PT.ans[q.k], e = html ? esc : (s => String(s ?? ''));
  if (q.t === 'dasi') return e(pu('answered'));
  if (q.t === 'multi') { const o = q.o.map(opt), list = (Array.isArray(v) ? v : []).map(x => { const f = o.find(y => y.v === x); return f ? f.l : x; }); return html ? `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : list.join(', '); }
  if (q.t === 'yn' || q.t === 'pick') { const f = (q.t === 'yn' ? PQ_YN : q.o).map(opt).find(y => y.v === v); return e(f ? f.l : v); }
  return e(v) + (q.unit ? ' ' + e(ptUnit(q.unit)) : '');
}

/* ---------- pages ---------- */
function ptBodyHTML() {
  const p = PT.pid ? pt(PT.pid) : null, secs = ptSecs(), L = S.plang, fu = PT.kind === 'fu', ttl = pu(fu ? 'fuTitle' : 'title');
  if (PT.step === 'ins') return insBodyHTML();
  const err = `<p class="pt-err" id="pt-err" role="alert">${PT.err ? PICON.warn + `<span>${esc(pu(PT.err))}</span>` : ''}</p>`;
  const yobIn = `<input class="in yob" id="pt-yob" inputmode="numeric" value="${esc(PT.yob)}" autocomplete="off" maxlength="4" aria-describedby="pt-yob-h${PT.err ? ' pt-err' : ''}"${PT.err ? ' aria-invalid="true"' : ''}>`;
  const yobHint = `<p class="hint" id="pt-yob-h">${esc(pu('yobEx', { y: ptShowYear(1967, L) }))}</p>`;
  if (PT.step === 'lang') return `<h1 tabindex="-1"><span lang="th">เลือกภาษา</span> <span aria-hidden="true">·</span> <span lang="en">Choose your language</span></h1>
    <ul class="pt-langs">${PT_LANGS.map(l => {
      const sub = [l.c !== 'th' ? `<span lang="th">${l.th}</span>` : '', l.c !== 'en' ? `<span lang="en">${l.en}</span>` : ''].filter(Boolean).join(' · ');
      return `<li><button type="button" class="pt-lang${l.c === L ? ' on' : ''}" data-act="ptLang" data-l="${l.c}"${l.c === L ? ' aria-current="true"' : ''}>${flagSVG(l.flag)}<span class="pt-ln"><b lang="${l.tag}">${l.own}</b><small>${sub}</small></span></button></li>`;
    }).join('')}</ul>`;
  if (PT.step === 'find') {
    const ex = ['70482/68', '70011/68'].map(hn => Object.values(S.db.P).find(x => x.hn === hn)).map(x => x ? ptShowYear(ptBirth(x), L) : '');
    return `<h1 tabindex="-1">${esc(ttl)}</h1><p>${esc(pu('findIntro'))}</p>
    <label class="fl" for="pt-hn">${esc(pu('hn'))}</label><input class="in" id="pt-hn" value="${esc(PT.hn)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="70482/68"${PT.err ? ' aria-describedby="pt-err" aria-invalid="true"' : ''}>
    <label class="fl" for="pt-yob">${esc(pu('yob'))}</label>${yobHint}${yobIn}
    ${err}<button class="btn pri big wide" data-act="ptFind">${esc(pu('next'))}${PICON.next}</button>
    <p class="demo-hint">${esc(pu('demoFind', { a: ex[0], b: ex[1] }))}</p>`;
  }
  if (PT.step === 'id') return `<h1 tabindex="-1">${esc(ttl)}</h1>
    <div class="pq-who"><p class="small">${esc(pu('forWho'))}</p><p class="big"><b>${esc(ptMask(p))}</b></p><p class="small">HN ${esc(p.hn)}</p></div>
    <label class="fl" for="pt-yob">${esc(pu('confirmYob'))}</label>${yobHint}${yobIn}
    ${err}<p>${esc(pu(fu ? 'fuIntro' : 'intro'))}</p>${fu ? '' : `<p class="small">${esc(pu('proxyNote'))}</p>`}
    <button class="btn pri big wide" data-act="ptVerify">${esc(pu('start'))}${PICON.next}</button>
    <p class="demo-hint">${esc(pu('demoId', { y: ptShowYear(ptBirth(p), L) }))}</p>`;
  if (PT.step === 'sec') {
    const s = secs[PT.i], qs = s.q.filter(ptVis), last = PT.i === secs.length - 1, pct = Math.round((PT.i + 1) / secs.length * 100);
    return `<p class="pq-step">${esc(pu('part', { i: PT.i + 1, n: secs.length }))}</p><div class="pq-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <h1 tabindex="-1">${typeof pq8SIc === 'function' ? pq8SIc(s.id) : ''}${esc(tx(s.t))}</h1>${qs.some(q => !q.opt) ? `<p class="pq-reqnote" aria-hidden="true">* = ${esc(pu('required'))}</p>` : ''}
    ${ptErrSumHTML()}${qs.map(ptQuestionHTML).join('')}
    <div class="pq-nav"><button class="btn big ghost" data-act="ptBack">${PICON.prev}${esc(pu('back'))}</button><button class="btn pri big" data-act="ptNext">${esc(last ? pu('review') : pu('next'))}${PICON.next}</button></div>`;
  }
  if (PT.step === 'review') return `<h1 tabindex="-1">${esc(pu('reviewTitle'))}</h1><p class="muted">${esc(pu('reviewHelp'))}</p>
    ${secs.map((s, i) => `<section class="pq-rev" aria-labelledby="rev-${s.id}"><div class="pq-revh"><h2 id="rev-${s.id}">${esc(tx(s.t))}</h2><button type="button" class="btn ghost" data-act="ptGo" data-i="${i}" aria-describedby="rev-${s.id}">${esc(pu('edit'))}</button></div>
      <dl>${s.q.filter(q => ptVis(q) && pqAnswered(q, PT.ans)).map(q => `<div><dt>${esc(tx(q.l))}</dt><dd>${ptAnsText(q, true)}</dd></div>`).join('')}</dl></section>`).join('')}
    ${err}<div class="pq-nav"><button class="btn big ghost" data-act="ptBack">${PICON.prev}${esc(pu('back'))}</button><button class="btn pri big" id="pt-send" data-act="ptSend"${PT.busy ? ' aria-disabled="true"' : ''}>${esc(PT.busy ? pu('sending') : pu('send'))}</button></div>`;
  if (fu) return fuDoneHTML();
  return `<div class="pq-done"><div class="tick" aria-hidden="true">${PICON.ok}</div><h1 tabindex="-1">${esc(pu('doneTitle'))}</h1><p>${esc(pu('doneText'))}</p>
    <ul><li>${esc(pu('done1'))}</li><li>${esc(pu('done2'))}</li><li>${esc(pu('done3'))}</li></ul>
    ${PT.kiosk ? `<button class="btn pri big wide" data-act="ptExit">${esc(pu('handBack'))}</button>` : `<p class="muted">${esc(pu('closePage'))}</p>`}</div>`;
}
function ptToolsHTML() {
  const i = PT_SCALES.indexOf(PT.scale);
  return `<div class="pt-tools" role="group" aria-label="${esc(pu('toolsLabel'))}">
    <div class="pt-size" role="group" aria-labelledby="pt-size-l"><span class="pt-tl" id="pt-size-l">${esc(pu('sizeLabel'))}</span><span class="pt-sbtns">
      <button type="button" class="pt-tb" data-act="ptSize" data-d="-1"${i <= 0 ? ' aria-disabled="true"' : ''}><span class="a-sm">A</span>−<span class="vh"> ${esc(pu('sizeDown'))}</span></button>
      <output class="pt-sizev" id="pt-sizev">${Math.round(PT.scale * 100)}%</output>
      <button type="button" class="pt-tb" data-act="ptSize" data-d="1"${i >= PT_SCALES.length - 1 ? ' aria-disabled="true"' : ''}><span class="a-lg">A</span>+<span class="vh"> ${esc(pu('sizeUp'))}</span></button></span></div>
    <button type="button" class="pt-tb pt-sayall" data-act="ptSayAll" data-say="all" aria-pressed="false"><span class="ptic">${PICON.spk}</span><span class="lbl">${esc(pu('listenPage'))}</span></button>
    <p class="pt-novoice" id="pt-novoice">${esc(pu('noVoice'))}</p></div>`;
}
function patientShell() {
  const L = S.plang, Lg = L ? PT_LANG[L] : null, chosen = L && PT.step !== 'lang';
  const bk = PT.kind === 'ins' ? 'insTitle' : PT.kind === 'fu' ? 'fuTitle' : 'brandSub', sub = L ? esc(pu(bk)) : `<span lang="th">${PT_UI[bk].th}</span> · <span lang="en">${PT_UI[bk].en}</span>`;
  const mock = L ? esc(pu('mock')) : `<span lang="th">${PT_UI.mock.th}</span> <span lang="en">${PT_UI.mock.en}</span>`;
  return `<div class="ptapp${L && spState(L) === 'no' ? ' sp-no' : ''}" style="--pt-scale:${PT.scale}">
    <header class="pt-top"><span class="brand">${LOGO}<span><b>AnesEMR</b><small>${sub}</small></span></span>
      ${chosen ? `<button type="button" class="pt-langbtn" data-act="ptLangPick"><span class="ptic">${PICON.globe}</span>${flagSVG(Lg.flag)}<span><span class="vh">${esc(pu('langBtn'))}: </span>${Lg.own}</span></button>` : ''}</header>
    <div class="mockbar pt-mock">${mock}</div>
    ${chosen ? ptToolsHTML() : ''}
    <main class="pt-main" id="main" tabindex="-1">${ptBodyHTML()}</main>
    ${PT.back && PT.step !== 'done' ? `<p class="pt-foot"><a href="#" data-act="ptExit">${esc(L ? pu('backStaff') : T(PT_UI.backStaff.th, PT_UI.backStaff.en))}</a></p>` : ''}</div>`;
}
/* redraw, keeping the scroll position and the focused control unless told where focus goes next */
function ptRender(o = {}) {
  const ae = document.activeElement, keep = !o.focus && ae && ae.id && ae.closest && ae.closest('.ptapp') ? ae.id : null, y = window.scrollY;
  render();
  window.scrollTo(0, o.top ? 0 : y);
  const f = o.focus === 'h1' ? $('.pt-main h1') : o.focus ? document.getElementById(o.focus) : keep ? document.getElementById(keep) : null;
  if (f) f.focus({ preventScroll: !o.scroll });
  spUI();
}
function ptApplyScale() {
  const root = $('.ptapp'); if (!root) return;
  root.style.setProperty('--pt-scale', PT.scale);
  const i = PT_SCALES.indexOf(PT.scale), out = $('#pt-sizev');
  if (out) out.textContent = Math.round(PT.scale * 100) + '%';
  $$('.pt-size [data-d]').forEach(b => { const off = +b.dataset.d < 0 ? i <= 0 : i >= PT_SCALES.length - 1; if (off) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
}
/* answers change in place (no redraw) unless follow-up questions appear or go */
function ptSyncItem(k) {
  const box = document.getElementById('pq-' + k); if (!box) return;
  const v = PT.ans[k];
  if (k === 'dasi') {
    const d = v || {};
    $$('.pq-drow', box).forEach(r => { const cur = d['d' + r.id.slice(4)]; $$('label.pq-o', r).forEach(l => { const on = cur != null && (l.dataset.v === '1' ? +cur > 0 : +cur === 0); l.classList.toggle('on', on); const inp = l.querySelector('input'); if (inp.checked !== on) inp.checked = on; }); if (cur != null && r.classList.contains('gap')) { r.classList.remove('gap'); const w = r.querySelector('.pq-dl svg'); w && w.remove(); } });
    return;
  }
  $$('label.pq-o', box).forEach(l => { const on = Array.isArray(v) ? v.includes(l.dataset.v) : v === l.dataset.v; l.classList.toggle('on', on); const inp = l.querySelector('input'); if (inp.checked !== on) inp.checked = on; });
}
function ptClearMiss(k) {
  PT.miss = PT.miss.filter(x => x !== k);
  const box = document.getElementById('pq-' + k);
  if (box) {
    box.classList.remove('miss'); box.removeAttribute('aria-describedby');
    const e = box.querySelector('.pq-err'); e && e.remove();
    $$('[aria-invalid]', box).forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
  }
  const li = $(`#pt-errsum [data-miss="${k}"]`); li && li.remove();
  const sum = $('#pt-errsum'); if (sum) { if (!PT.miss.length) sum.remove(); else { const h = $('.pt-errsum-h span', sum); if (h) h.textContent = pu('missSummary', { n: PT.miss.length }); } }
}
function ptAfterChange(k, before) {
  const done = pqAnswered(ptAll().find(x => x.k === k), PT.ans);
  if (ptSig() !== before) { if (done) PT.miss = PT.miss.filter(x => x !== k); ptRender(); return; }
  ptSyncItem(k);
  if (done && PT.miss.includes(k)) ptClearMiss(k);
}

/* ---------- reading aloud: what each listen button says ---------- */
function ptSpeakQ(q) {
  if (!q) return [];
  const id = 'pq-' + q.k, it = [{ t: tx(q.l), el: id }];
  const opts = q.t === 'yn' ? PQ_YN : (q.t === 'pick' || q.t === 'multi') ? q.o : q.t === 'dasi' ? PT_CAN : null;
  if (opts) { it.push({ t: pu('options'), el: id }); opts.map(opt).forEach(o => it.push({ t: o.l, el: id })); }
  if (q.t === 'dasi') DASI_ITEMS.forEach((x, i) => it.push({ t: tx(x[1]), el: 'pq-d' + i }));
  return it;
}
function ptSpeakPage() {
  const it = [], add = (t, el) => { if (t) it.push({ t, el }); }, st = PT.step;
  const fu = PT.kind === 'fu';
  if (st === 'ins') return insSpeak();
  if (st === 'done' && fu) return fuDoneSpeak();
  if (st === 'find' || st === 'id') { add(pu('mock')); add(pu(fu ? 'fuTitle' : 'title')); }
  if (st === 'find') { add(pu('findIntro')); add(pu('hn')); add(pu('yob')); }
  else if (st === 'id') { add(pu('forWho')); add(pu('confirmYob')); add(pu(fu ? 'fuIntro' : 'intro')); if (!fu) add(pu('proxyNote')); }
  else if (st === 'sec') { const secs = ptSecs(), s = secs[PT.i]; add(pu('part', { i: PT.i + 1, n: secs.length })); add(tx(s.t)); s.q.filter(ptVis).forEach(q => it.push(...ptSpeakQ(q))); }
  else if (st === 'review') {
    const local = spLocal(S.plang);   /* answers are read back only with a voice on the device itself */
    add(pu('reviewTitle')); add(pu('reviewHelp'));
    ptSecs().forEach(s => { add(tx(s.t), 'rev-' + s.id); if (local) s.q.filter(q => ptVis(q) && pqAnswered(q, PT.ans)).forEach(q => { add(tx(q.l), 'rev-' + s.id); add(ptAnsText(q), 'rev-' + s.id); }); });
  } else if (st === 'done') { add(pu('doneTitle')); add(pu('doneText')); add(pu('done1')); add(pu('done2')); add(pu('done3')); add(PT.kiosk ? pu('handBack') : pu('closePage')); }
  return it;
}

/* ---------- actions ---------- */
Object.assign(ACTS, {
  ptOpen: () => ptEnter({ back: true }),
  ptExit: (b, e) => { if (e && e.preventDefault) e.preventDefault(); ptExit(); },
  ptLang: b => { const l = b.dataset.l; if (!ptLangOk(l)) return; spStop(true); S.plang = l; ptLoadFont(l); PT.step = PT.after || (PT.pid ? 'id' : 'find'); PT.err = ''; ptRender({ top: true, focus: 'h1' }); },
  ptLangPick: () => { spStop(true); if (PT.step !== 'lang') PT.after = PT.step; PT.step = 'lang'; ['my', 'lo', 'km'].forEach(ptLoadFont); ptRender({ top: true, focus: 'h1' }); },
  ptSize: b => {
    if (b.getAttribute('aria-disabled') === 'true') return;
    const i = PT_SCALES.indexOf(PT.scale), j = Math.max(0, Math.min(PT_SCALES.length - 1, i + (+b.dataset.d)));
    if (j === i) return;
    PT.scale = PT_SCALES[j]; ptSavePrefs({ scale: PT.scale }); ptApplyScale();
  },
  ptSay: b => { const k = b.dataset.say; if (SP.busy && SP.what === k) { spStop(); return; } spSay(ptSpeakQ(ptAll().find(x => x.k === k)), S.plang, k); },
  ptSayAll: () => { if (SP.busy && SP.what === 'all') { spStop(); return; } spSay(ptSpeakPage(), S.plang, 'all'); },
  ptJump: (b, e) => { if (e && e.preventDefault) e.preventDefault(); const el = $(`#pq-${b.dataset.q} input, #pq-${b.dataset.q} textarea`); if (el) { el.focus({ preventScroll: true }); el.closest('.pq-item').scrollIntoView({ block: 'center', behavior: ptMotion() }); } },
  ptFind: () => {
    PT.hn = ptDigits($('#pt-hn').value).trim(); PT.yob = $('#pt-yob').value.trim();
    const p = Object.values(S.db.P).find(x => x.hn === PT.hn);
    if (!p || !ptYearOk(p, PT.yob)) { PT.err = 'errNoMatch'; ptRender({ focus: 'pt-hn' }); return; }
    PT.pid = p.id; PT.err = ''; PT.step = 'sec'; PT.i = 0; ptRender({ top: true, focus: 'h1' });
  },
  ptVerify: () => {
    PT.yob = $('#pt-yob').value.trim();
    if (!ptYearOk(pt(PT.pid), PT.yob)) { PT.err = 'errYob'; ptRender({ focus: 'pt-yob' }); return; }
    PT.err = ''; PT.step = 'sec'; PT.i = 0; ptRender({ top: true, focus: 'h1' });
  },
  ptNext: () => {
    const secs = ptSecs(), s = secs[PT.i], miss = s.q.filter(q => !q.opt && ptVis(q) && !pqAnswered(q, PT.ans)).map(q => q.k);
    spStop(true);
    if (miss.length) { PT.miss = miss; ptRender({ focus: 'pt-errsum', scroll: true }); return; }
    PT.miss = []; if (PT.i < secs.length - 1) PT.i++; else PT.step = 'review'; ptRender({ top: true, focus: 'h1' });
  },
  ptBack: () => { spStop(true); PT.miss = []; PT.err = ''; if (PT.step === 'review') { PT.step = 'sec'; PT.i = ptSecs().length - 1; } else if (PT.i > 0) PT.i--; else PT.step = PT.pid && !PT.hn ? 'id' : 'find'; ptRender({ top: true, focus: 'h1' }); },
  ptGo: b => { spStop(true); PT.step = 'sec'; PT.i = +b.dataset.i; ptRender({ top: true, focus: 'h1' }); },
  ptSend: async () => {
    if (PT.busy) return;
    const left = PT.kind === 'fu' ? fuMissing(PT.ans, ptCtx()) : pqMissing(PT.ans, ptCtx());
    if (left.length) { const secs = ptSecs(), i = secs.findIndex(s => s.id === left[0].sec.id); PT.step = 'sec'; PT.i = Math.max(0, i); PT.miss = left.filter(q => q.sec.id === left[0].sec.id).map(q => q.k); ptRender({ top: true, focus: 'pt-errsum' }); return; }
    spStop(true); PT.busy = true; PT.err = ''; ptRender({ focus: 'pt-send' });
    const rec = { code: PT.code, pid: PT.pid, ods: PT.ods ? 1 : 0, lang: S.plang || 'th', via: PT.kiosk ? 'kiosk' : 'phone', ans: PT.ans };
    if (PT.kind === 'fu') rec.kind = 'fu';
    try {
      const r = await STORE.put(rec);
      if (PT.kiosk && PT.kind !== 'fu') { const lg = PT_LANG[rec.lang]; SYNC.seen[rec.code] = r.at; pqMerge({ ...rec, at: r.at }); addLog('pq', L(`ผู้ป่วย ${pt(rec.pid).hn} ตอบแบบสอบถามบนเครื่องของคลินิก (ภาษา${lg.th})`, `Patient ${pt(rec.pid).hn} answered on a clinic device (${lg.en})`)); }
      PT.busy = false; PT.sent = true; PT.step = 'done'; ptRender({ top: true, focus: 'h1' });
    } catch (e) { PT.busy = false; PT.err = e && e.message === 'size' ? 'errSize' : 'errSend'; ptRender({ focus: 'pt-send' }); }
  }
});
document.addEventListener('input', e => {
  const el = e.target; if (!PT || MODE !== 'patient' || !el.dataset || !el.dataset.ptk) return;
  const k = el.dataset.ptk, q = ptAll().find(x => x.k === k);
  PT.ans[k] = q && q.t === 'num' ? ptDigits(el.value).replace(',', '.').replace(/[^0-9.]/g, '') : el.value;
  if (PT.miss.includes(k) && String(PT.ans[k]).trim()) ptClearMiss(k);
});
document.addEventListener('change', e => {
  const el = e.target; if (!PT || MODE !== 'patient' || !el.dataset) return;
  if (el.dataset.ptq) {
    const k = el.dataset.ptq, q = ptAll().find(x => x.k === k), before = ptSig();
    if (q.t === 'multi') {
      let arr = Array.isArray(PT.ans[k]) ? [...PT.ans[k]] : []; const v = el.value;
      arr = el.checked ? (v === 'None' ? ['None'] : arr.filter(x => x !== 'None' && x !== v).concat(v)) : arr.filter(x => x !== v);
      PT.ans[k] = arr;
    } else PT.ans[k] = el.value;
    ptAfterChange(k, before);
  } else if (el.dataset.ptd != null) {
    const i = +el.dataset.ptd, d = { ...(PT.ans.dasi || {}) }, before = ptSig();
    d['d' + i] = el.value === '1' ? DASI_ITEMS[i][0] : 0; PT.ans.dasi = d;
    ptAfterChange('dasi', before);
  }
});
document.addEventListener('keydown', e => {
  if (!PT || MODE !== 'patient') return;
  if (e.key === 'Enter' && (e.target.id === 'pt-yob' || e.target.id === 'pt-hn')) { e.preventDefault(); (PT.step === 'find' ? ACTS.ptFind : ACTS.ptVerify)(); }
  else if (e.key === 'Escape' && SP.busy) spStop();
});
