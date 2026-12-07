# Code Review Request — AnesEMR v8 (work in progress, not yet published)

AnesEMR is a mock-data anesthesia record prototype: one bundled page (vanilla JS, no framework, no build tool except `build.py`,
which concatenates `src/*.js` in a fixed order into `dist/Index.html`) served by Google Apps Script. All patients are fictitious.
The source tree is in this folder (`src/`, `tests/`, `build.py`, `gas/Code.gs`). Tests are Node + Playwright suites in `tests/`.

## Changed files
- `src/pt-pics8.js` (new) — 55 line pictograms (same 20x20 format as `src/icons.js`) and the tables that give a picture to every
  question, every part and every "list of things" answer of the two patient questionnaires (pre-operative questionnaire in
  `src/screening.js`, follow-up after surgery in `src/pt-fu.js`).
- `src/patient.js` — the patient page renderer: pictures in the question header, in answers, in the activity list, in the section
  heading and review headings; a row of steps instead of the progress bar; header landmark; tools as a named region.
- `src/styles.css` — styles for the pictograms and the step row; container queries that hide pictures at very large text on narrow
  screens; forced-colours and prefers-contrast rules; line spacing and scroll margins; the theatre timeline now has two lanes.
- `src/orfigs7.js` — theatre timeline: `or7Fit()` moves a bar that would start inside the previous bar of the same lane (measured in
  pixels after render and on resize). Fixes a defect of the published version where one case's button could cover another's.
- `src/app.js`, `build.py` — test hooks (`window.AnesEMR.v8`), build order.
- `tests/ptpics8.test.js` (new), `tests/or7.test.js`, `tests/wordwrap.test.js`, `tests/a11y.test.js` — tests.

## Intent
1. The patient questionnaire is read by the general public. Add icons / illustrations so that it is easier to understand.
2. Make it as accessible as possible: WCAG 2.2 AA fully, AAA where feasible. Rule of the design: a picture is decoration for words
   that say the same (aria-hidden, never part of a control's name, never read aloud); no tick or cross on yes / no answers.
3. Fix found on the way: overlapping buttons in the theatre timeline.

## What I would like you to look at
1. Bugs — logic errors, null/undefined, event or layout races (especially `or7Fit` / resize, container queries, `ptRender`).
2. Security — the page builds HTML with template strings; check that nothing new is injected unescaped (`esc()` is the escaper).
3. Accessibility — anything in the new markup or CSS that would hurt a screen-reader, keyboard, low-vision or cognitive user,
   or that contradicts WCAG 2.2 (A, AA, AAA). Also pictograms whose meaning could mislead.
4. Performance — anything costly on a low-end phone.
5. Readability / maintainability — and whether the tests really test what their names say.

For each issue: file and line (or function), severity CRITICAL / WARNING / SUGGESTION, what the problem is, how to fix it.
End with `VERDICT: APPROVED` or `VERDICT: REVISE`.

## Diff (against the published v7)
```diff
diff --git a/build.py b/build.py
index dabf75c..f38477b 100644
--- a/build.py
+++ b/build.py
@@ -3,7 +3,7 @@ root = pathlib.Path(__file__).parent
 src, dist = root/'src', root/'dist'
 order = ['lists.js','core.js','icons.js','kb-asa.js','kb-tech.js','kb-comp.js','kb-drugs.js','kb-procs.js','kb-eras.js','kb-prospect.js','kb-inv.js','kb-airway.js','pics7.js','regfigs7.js','data.js','data2.js',
          'schemas-base.js','schemas-cv.js','schemas-inv.js','schemas-prep.js','schemas.js','chart.js','helpers.js','helpers2.js','helpers-cv.js','helpers-inv.js','charts6.js','simimg.js','figs7.js','results.js','changelog.js','views.js',
-         'screening.js','flags.js','pt-i18n.js','i18n/pt-zh.js','i18n/pt-es.js','i18n/pt-ja.js','i18n/pt-my.js','i18n/pt-ms.js','i18n/pt-lo.js','i18n/pt-km.js','i18n/pt-vi.js','i18n/pt-ru.js','i18n/pt-fr.js','i18n/pt-ko.js','i18n/pt-id.js', 'i18n/pt6-zh.js', 'i18n/pt6-es.js', 'i18n/pt6-ja.js', 'i18n/pt6-my.js', 'i18n/pt6-ms.js', 'i18n/pt6-lo.js', 'i18n/pt6-km.js', 'i18n/pt6-vi.js', 'i18n/pt6-ru.js', 'i18n/pt6-fr.js', 'i18n/pt6-ko.js', 'i18n/pt6-id.js',
+         'screening.js','pt-pics8.js','flags.js','pt-i18n.js','i18n/pt-zh.js','i18n/pt-es.js','i18n/pt-ja.js','i18n/pt-my.js','i18n/pt-ms.js','i18n/pt-lo.js','i18n/pt-km.js','i18n/pt-vi.js','i18n/pt-ru.js','i18n/pt-fr.js','i18n/pt-ko.js','i18n/pt-id.js', 'i18n/pt6-zh.js', 'i18n/pt6-es.js', 'i18n/pt6-ja.js', 'i18n/pt6-my.js', 'i18n/pt6-ms.js', 'i18n/pt6-lo.js', 'i18n/pt6-km.js', 'i18n/pt6-vi.js', 'i18n/pt6-ru.js', 'i18n/pt6-fr.js', 'i18n/pt6-ko.js', 'i18n/pt6-id.js',
          'store.js','pt-speech.js','users.js','consultflow.js','worklists.js','patient.js','pt-ins.js','prepfigs7.js','pt-fu.js','data3.js','results-ui.js','blood.js','alerts.js','quality.js','readiness.js','logbook.js','crisis.js','crfigs7.js','riskfigs7.js','painfigs7.js','orfigs7.js','qfigs7.js','v6nav.js', 'v7nav.js','app.js']
 js = '\n'.join(f'/* ---- {f} ---- */\n' + (src/f).read_text() for f in order)
 js = "(function(){'use strict';\n" + js + "\n})();"
diff --git a/src/app.js b/src/app.js
index eb4cf6c..bf07eb5 100644
--- a/src/app.js
+++ b/src/app.js
@@ -285,6 +285,8 @@ window.AnesEMR = { go: go_, state: S,
   v6: V6_HOOKS(),
   /* test hooks (v7): the figure kit and the pictures built with it */
   v7: V7_HOOKS(),
+  /* test hooks (v8): the pictograms of the patient's questionnaires */
+  v8: { PPIC, PQ_PIC, PQ_OPT_PIC, PQ_SEC_PIC, DASI_PIC, ppic, ppicBody, pqOptPics, pqStepperHTML, names: () => Object.keys(PPIC) },
   /* test hook: read-only access to the knowledge base and renderers (used by tests/*.test.js) */
   kb: { LISTS, SCHEMA, SCORES, scoreTotal, ASA_RULES, asaFloor, TECH_GROUPS, COMP_GROUPS, PACU_COMP_GROUPS, POSTOP_COMP_GROUPS, INS, DRUGS, DRUG, medAdvice, drugOptgroups, MED_GLYCEMIC_TARGETS,
     PROCS, PROC, guessProc, procOf, RISK_SRC, RISK_NOTE, RISK_L, GRADE_L, ERAS, ERAS_COMMON, PROSPECT, invRequired, DASI_ITEMS, cvRecHTML, ciedRecHTML, invReqHTML, erasHTML, prospectHTML, medSummaryHTML,
diff --git a/src/orfigs7.js b/src/orfigs7.js
index 2d28d6a..b712cbe 100644
--- a/src/orfigs7.js
+++ b/src/orfigs7.js
@@ -36,7 +36,20 @@ function or7TimelineHTML(cases) {
     { ic: 'timer', kind: 'chart', note: T('เวลาเริ่มและระยะเวลาตามแผนเป็นข้อมูลตัวอย่าง — แตะแถบเพื่อเปิด case', 'planned start and duration are sample figures — touch a bar to open the case') + `<span class="or7-hint"> · ${T('เลื่อนด้านข้างเพื่อดูทั้งวัน', 'slide sideways to see the whole day')}</span>`, cls: 'or7-fig' });
 }
 /* on a narrow screen the timeline scrolls sideways (an hour keeps a usable width): bring the "now" line into view after each redraw */
-function or7Focus() { const o = document.querySelector('.or7'); if (!o || o.scrollWidth <= o.clientWidth + 4) return; const n = o.querySelector('.or7-now'); if (!n) return;
+/* after each redraw and when the window changes size: within a lane, a bar that would start inside the bar before it (two cases
+   booked at one time, or a short case widened to the 24 px a finger needs) is moved to start just after it. Measured in pixels,
+   because only the browser knows how wide a minute is. The dashed outline keeps showing where the plan really was. */
+function or7Fit() {
+  document.querySelectorAll('ol.or7-track').forEach(tr => [['.or7-bar.plan'], ['.or7-bar.live', '.or7-bar.done']].forEach(sel => {
+    const bars = [...tr.querySelectorAll(sel.join(','))], end = tr.getBoundingClientRect().right; bars.forEach(b => { b.style.marginLeft = ''; b.style.maxWidth = ''; });
+    let right = -Infinity; bars.map(b => [b, b.getBoundingClientRect().left]).sort((x, y) => x[1] - y[1]).forEach(([b, left]) => {
+      if (left < right + 2) { b.style.marginLeft = `${(right + 2 - left).toFixed(1)}px`; left = right + 2; }
+      if (b.getBoundingClientRect().right > end) b.style.maxWidth = `${Math.max(24, end - left).toFixed(1)}px`;   /* a moved bar stays inside the day */
+      right = b.getBoundingClientRect().right; });
+  }));
+}
+window.addEventListener('resize', () => { if (document.querySelector('.or7')) or7Fit(); });
+function or7Focus() { or7Fit(); const o = document.querySelector('.or7'); if (!o || o.scrollWidth <= o.clientWidth + 4) return; const n = o.querySelector('.or7-now'); if (!n) return;
   o.scrollLeft = Math.max(0, n.getBoundingClientRect().left - o.getBoundingClientRect().left + o.scrollLeft - o.clientWidth * 0.62); }
 
 /* ---------- recovery room: Aldrete, pain and nausea over the observations ---------- */
diff --git a/src/patient.js b/src/patient.js
index 39bf15f..f66afb5 100644
--- a/src/patient.js
+++ b/src/patient.js
@@ -48,24 +48,26 @@ function ptChoiceHTML(q, id, miss) {
   /* v6.1: a column is never narrower than the longest answer needs on one line, so on a phone the answers go one per line
      instead of a word being split ("satisfie-d"); two short answers (yes / no) still sit side by side */
   const ow = multi || long ? 0 : Math.max(0, ...opts.map(o => ptTextWidth(o.l)));
+  /* v8: pictures of the answers (all of them or none); each takes 2.6em beside its words, which the column width allows for */
+  const pics = pqOptPics(q, opts);
   return `<div class="pq-item${miss ? ' miss' : ''}" data-q="${q.k}" id="${id}" role="${multi ? 'group' : 'radiogroup'}" aria-labelledby="${id}-l"${miss ? ` aria-describedby="${id}-e"` : ''}${!multi && !q.opt ? ' aria-required="true"' : ''}>
-    <div class="pq-h"><p class="pq-q" id="${id}-l">${esc(tx(q.l))}${ptReq(q)}</p>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}
-    <div class="pq-opts${multi ? ' multi' : long ? ' long' : ''}"${ow ? ` style="--ow:${(ow * 0.68).toFixed(2)}em"` : ''}>${opts.map((o, j) => { const on = multi ? arr.includes(o.v) : v === o.v; return `<label class="pq-o${on ? ' on' : ''}${o.v === 'None' ? ' none' : ''}" data-v="${esc(o.v)}"><input type="${multi ? 'checkbox' : 'radio'}" name="${id}" id="${id}-${j}" value="${esc(o.v)}" data-ptq="${q.k}"${on ? ' checked' : ''}><span>${esc(o.l)}</span></label>`; }).join('')}</div>${q.warn && v === q.warn ? `<div class="fu-urg" role="alert">${PICON.warn}<div><p><b>${esc(pu('fuUrgT'))}</b></p><p>${esc(pu('fuUrg'))}</p></div></div>` : ''}</div>`;
+    <div class="pq-h">${pqPic(q)}<p class="pq-q" id="${id}-l">${esc(tx(q.l))}${ptReq(q)}</p>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}${pqFigHTML(q)}
+    <div class="pq-opts${multi ? ' multi' : long ? ' long' : ''}${pics ? ' pics' : ''}"${ow ? ` style="--ow:${(ow * 0.68 + (pics ? 2.6 : 0)).toFixed(2)}em"` : ''}>${opts.map((o, j) => { const on = multi ? arr.includes(o.v) : v === o.v; return `<label class="pq-o${on ? ' on' : ''}${o.v === 'None' ? ' none' : ''}" data-v="${esc(o.v)}"><input type="${multi ? 'checkbox' : 'radio'}" name="${id}" id="${id}-${j}" value="${esc(o.v)}" data-ptq="${q.k}"${on ? ' checked' : ''}>${pics ? pics[j] : ''}<span>${esc(o.l)}</span></label>`; }).join('')}</div>${q.warn && v === q.warn ? `<div class="fu-urg" role="alert">${PICON.warn}<div><p><b>${esc(pu('fuUrgT'))}</b></p><p>${esc(pu('fuUrg'))}</p></div></div>` : ''}</div>`;
 }
 function ptFieldHTML(q, id, miss) {
   const v = PT.ans[q.k] ?? '', at = `${miss ? ` aria-describedby="${id}-e" aria-invalid="true"` : ''}${q.opt ? '' : ' aria-required="true"'}`;
   const ctl = q.t === 'num' ? `<span class="unit"><input class="in num" id="${id}-in" type="text" inputmode="decimal" autocomplete="off" maxlength="6" data-ptk="${q.k}" value="${esc(v)}"${at}><span aria-hidden="true">${esc(ptUnit(q.unit))}</span></span>`
     : q.area ? `<textarea class="in" id="${id}-in" rows="3" maxlength="300" data-ptk="${q.k}"${at}>${esc(v)}</textarea>`
     : `<input class="in" id="${id}-in" maxlength="300" autocomplete="off" data-ptk="${q.k}" value="${esc(v)}"${at}>`;
-  return `<div class="pq-item${miss ? ' miss' : ''}" data-q="${q.k}" id="${id}"><div class="pq-h"><label class="pq-q" id="${id}-l" for="${id}-in">${esc(tx(q.l))}${ptReq(q)}</label>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}${ctl}</div>`;
+  return `<div class="pq-item${miss ? ' miss' : ''}" data-q="${q.k}" id="${id}"><div class="pq-h">${pqPic(q)}<label class="pq-q" id="${id}-l" for="${id}-in">${esc(tx(q.l))}${ptReq(q)}</label>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}${ctl}</div>`;
 }
 function ptDasiHTML(q, id, miss) {
   const d = PT.ans.dasi || {};
   return `<div class="pq-item${miss ? ' miss' : ''}" data-q="${q.k}" id="${id}" role="group" aria-labelledby="${id}-l"${miss ? ` aria-describedby="${id}-e"` : ''}>
-    <div class="pq-h"><p class="pq-q" id="${id}-l">${esc(tx(q.l))}${ptReq(q)}</p>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}
+    <div class="pq-h">${pqPic(q)}<p class="pq-q" id="${id}-l">${esc(tx(q.l))}${ptReq(q)}</p>${ptSayBtn(q.k, id + '-l')}</div>${ptErrP(id, miss)}
     <div class="pq-dasi">${DASI_ITEMS.map((x, i) => {
       const cur = d['d' + i], r = 'pq-d' + i, gap = miss && cur == null;
-      return `<div class="pq-drow${gap ? ' gap' : ''}" id="${r}" role="radiogroup" aria-labelledby="${r}-l"><span class="pq-dl" id="${r}-l">${gap ? PICON.warn : ''}${esc(tx(x[1]))}</span><span class="pq-opts sm">${[[1, PT_CAN[0]], [0, PT_CAN[1]]].map(([val, o]) => { const on = cur != null && (val ? +cur > 0 : +cur === 0); return `<label class="pq-o${on ? ' on' : ''}" data-i="${i}" data-v="${val}"><input type="radio" name="${r}" id="${r}-${val}" value="${val}" data-ptd="${i}"${on ? ' checked' : ''}><span>${esc(tx(o))}</span></label>`; }).join('')}</span></div>`;
+      return `<div class="pq-drow${gap ? ' gap' : ''}" id="${r}" role="radiogroup" aria-labelledby="${r}-l"><span class="pq-dl" id="${r}-l">${ppic(DASI_PIC[i], 'd')}${gap ? PICON.warn : ''}<span>${esc(tx(x[1]))}</span></span><span class="pq-opts sm">${[[1, PT_CAN[0]], [0, PT_CAN[1]]].map(([val, o]) => { const on = cur != null && (val ? +cur > 0 : +cur === 0); return `<label class="pq-o${on ? ' on' : ''}" data-i="${i}" data-v="${val}"><input type="radio" name="${r}" id="${r}-${val}" value="${val}" data-ptd="${i}"${on ? ' checked' : ''}><span>${esc(tx(o))}</span></label>`; }).join('')}</span></div>`;
     }).join('')}</div></div>`;
 }
 function ptQuestionHTML(q) { const id = 'pq-' + q.k, miss = PT.miss.includes(q.k); return q.t === 'dasi' ? ptDasiHTML(q, id, miss) : ['yn', 'pick', 'multi'].includes(q.t) ? ptChoiceHTML(q, id, miss) : ptFieldHTML(q, id, miss); }
@@ -109,14 +111,14 @@ function ptBodyHTML() {
     <button class="btn pri big wide" data-act="ptVerify">${esc(pu('start'))}${PICON.next}</button>
     <p class="demo-hint">${esc(pu('demoId', { y: ptShowYear(ptBirth(p), L) }))}</p>`;
   if (PT.step === 'sec') {
-    const s = secs[PT.i], qs = s.q.filter(ptVis), last = PT.i === secs.length - 1, pct = Math.round((PT.i + 1) / secs.length * 100);
-    return `<p class="pq-step">${esc(pu('part', { i: PT.i + 1, n: secs.length }))}</p><div class="pq-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
-    <h1 tabindex="-1">${esc(tx(s.t))}</h1>${qs.some(q => !q.opt) ? `<p class="pq-reqnote" aria-hidden="true">* = ${esc(pu('required'))}</p>` : ''}
+    const s = secs[PT.i], qs = s.q.filter(ptVis), last = PT.i === secs.length - 1;
+    return `<p class="pq-step">${esc(pu('part', { i: PT.i + 1, n: secs.length }))}</p>${pqStepperHTML(secs, PT.i)}
+    <h1 tabindex="-1" class="pq-h1">${ppic(PQ_SEC_PIC[s.id], 'h')}<span>${esc(tx(s.t))}</span></h1>${qs.some(q => !q.opt) ? `<p class="pq-reqnote" aria-hidden="true">* = ${esc(pu('required'))}</p>` : ''}
     ${ptErrSumHTML()}${qs.map(ptQuestionHTML).join('')}
     <div class="pq-nav"><button class="btn big ghost" data-act="ptBack">${PICON.prev}${esc(pu('back'))}</button><button class="btn pri big" data-act="ptNext">${esc(last ? pu('review') : pu('next'))}${PICON.next}</button></div>`;
   }
   if (PT.step === 'review') return `<h1 tabindex="-1">${esc(pu('reviewTitle'))}</h1><p class="muted">${esc(pu('reviewHelp'))}</p>
-    ${secs.map((s, i) => `<section class="pq-rev" aria-labelledby="rev-${s.id}"><div class="pq-revh"><h2 id="rev-${s.id}">${esc(tx(s.t))}</h2><button type="button" class="btn ghost" data-act="ptGo" data-i="${i}" aria-describedby="rev-${s.id}">${esc(pu('edit'))}</button></div>
+    ${secs.map((s, i) => `<section class="pq-rev" aria-labelledby="rev-${s.id}"><div class="pq-revh"><h2 id="rev-${s.id}">${ppic(PQ_SEC_PIC[s.id], 'r')}<span>${esc(tx(s.t))}</span></h2><button type="button" class="btn ghost" data-act="ptGo" data-i="${i}" aria-describedby="rev-${s.id}">${esc(pu('edit'))}</button></div>
       <dl>${s.q.filter(q => ptVis(q) && pqAnswered(q, PT.ans)).map(q => `<div><dt>${esc(tx(q.l))}</dt><dd>${ptAnsText(q, true)}</dd></div>`).join('')}</dl></section>`).join('')}
     ${err}<div class="pq-nav"><button class="btn big ghost" data-act="ptBack">${PICON.prev}${esc(pu('back'))}</button><button class="btn pri big" id="pt-send" data-act="ptSend"${PT.busy ? ' aria-disabled="true"' : ''}>${esc(PT.busy ? pu('sending') : pu('send'))}</button></div>`;
   if (fu) return fuDoneHTML();
@@ -126,7 +128,7 @@ function ptBodyHTML() {
 }
 function ptToolsHTML() {
   const i = PT_SCALES.indexOf(PT.scale);
-  return `<div class="pt-tools" role="group" aria-label="${esc(pu('toolsLabel'))}">
+  return `<div class="pt-tools" role="region" aria-label="${esc(pu('toolsLabel'))}">
     <div class="pt-size" role="group" aria-labelledby="pt-size-l"><span class="pt-tl" id="pt-size-l">${esc(pu('sizeLabel'))}</span><span class="pt-sbtns">
       <button type="button" class="pt-tb" data-act="ptSize" data-d="-1"${i <= 0 ? ' aria-disabled="true"' : ''}><span class="a-sm">A</span>−<span class="vh"> ${esc(pu('sizeDown'))}</span></button>
       <output class="pt-sizev" id="pt-sizev">${Math.round(PT.scale * 100)}%</output>
@@ -139,9 +141,9 @@ function patientShell() {
   const bk = PT.kind === 'ins' ? 'insTitle' : PT.kind === 'fu' ? 'fuTitle' : 'brandSub', sub = L ? esc(pu(bk)) : `<span lang="th">${PT_UI[bk].th}</span> · <span lang="en">${PT_UI[bk].en}</span>`;
   const mock = L ? esc(pu('mock')) : `<span lang="th">${PT_UI.mock.th}</span> <span lang="en">${PT_UI.mock.en}</span>`;
   return `<div class="ptapp${L && spState(L) === 'no' ? ' sp-no' : ''}" style="--pt-scale:${PT.scale}">
-    <header class="pt-top"><span class="brand">${LOGO}<span><b>AnesEMR</b><small>${sub}</small></span></span>
-      ${chosen ? `<button type="button" class="pt-langbtn" data-act="ptLangPick"><span class="ptic">${PICON.globe}</span>${flagSVG(Lg.flag)}<span><span class="vh">${esc(pu('langBtn'))}: </span>${Lg.own}</span></button>` : ''}</header>
-    <div class="mockbar pt-mock">${mock}</div>
+    <header class="pt-head"><div class="pt-top"><span class="brand">${LOGO}<span><b>AnesEMR</b><small>${sub}</small></span></span>
+      ${chosen ? `<button type="button" class="pt-langbtn" data-act="ptLangPick"><span class="ptic">${PICON.globe}</span>${flagSVG(Lg.flag)}<span><span class="vh">${esc(pu('langBtn'))}: </span>${Lg.own}</span></button>` : ''}</div>
+      <div class="mockbar pt-mock">${mock}</div></header>
     ${chosen ? ptToolsHTML() : ''}
     <main class="pt-main" id="main" tabindex="-1">${ptBodyHTML()}</main>
     ${PT.back && PT.step !== 'done' ? `<p class="pt-foot"><a href="#" data-act="ptExit">${esc(L ? pu('backStaff') : T(PT_UI.backStaff.th, PT_UI.backStaff.en))}</a></p>` : ''}</div>`;
diff --git a/src/pt-pics8.js b/src/pt-pics8.js
new file mode 100644
index 0000000..61327da
--- /dev/null
+++ b/src/pt-pics8.js
@@ -0,0 +1,119 @@
+/* ===== v8 — Pictograms for the patient's questionnaires =====
+   A small picture beside every question, every part of the questionnaire and every answer that names a thing (a disease, a medicine,
+   an activity), so that a reader who reads slowly, reads another language or cannot see small print can find the question by its picture.
+   Rules:
+   - A picture never replaces words and never carries an answer: every one is decoration for a sentence that says the same
+     (aria-hidden, not read aloud, not part of any control's name). Take every picture away and the questionnaire reads exactly as before.
+   - Same drawing style as the staff icons (src/icons.js): 20 × 20 box, one line weight, round ends; pictures already drawn there are
+     reused (PPIC first, then ICON).
+   - No tick or cross is drawn on a "yes" or "no" answer: a tick beside an answer reads as "chosen".
+   - Within one list of answers either every answer has a picture or none has (pqOptPics), so the words stay aligned. */
+const PPIC = {
+  /* conditions */
+  bp: '<circle cx="7.5" cy="7.5" r="4.5"/><path d="M7.5 7.5l2-2M7.5 12v2.2A2.3 2.3 0 0 0 9.8 16.500H12"/><ellipse cx="14.7" cy="16.2" rx="2.7" ry="1.8"/>',
+  sugar: '<rect x="3.5" y="3" width="8" height="14" rx="2"/><path d="M6 6.500h3M7.5 12.500v2M15 8.200c1.3 1.7 2.1 2.8 2.1 3.900a2.1 2.1 0 0 1-4.2 0c0-1.1.8-2.2 2.1-3.900z"/>',
+  brain: '<path d="M10 4.700c-1-1.4-3.3-1.3-4.1.2-1.7.2-2.6 1.9-1.9 3.3-1 1-.9 2.7.2 3.5-.2 1.6 1.1 2.9 2.6 2.7.8 1.3 2.5 1.3 3.2.2zM10 4.700c1-1.4 3.3-1.3 4.1.2 1.7.2 2.6 1.9 1.9 3.3 1 1 .9 2.7-.2 3.5.2 1.6-1.1 2.9-2.6 2.7-.8 1.3-2.5 1.3-3.2.2M10 14.600V17.5"/>',
+  inhaler: '<rect x="6.5" y="2.5" width="5" height="4.5" rx="1"/><path d="M5.5 7h7v6.500l-3.5 4H4l1.5-4.500zM15 9h2.500M15 11.500h2.500M15 14h1.5"/>',
+  kidney: '<path d="M7.2 3.500c-2.5 0-4.2 2.5-4.2 6s1.5 7 3.8 7c1.5 0 2.2-1 2.2-2.4 0-1.3-.9-1.8-.9-3.700s1-2.3 1-4.100c0-1.6-.7-2.8-1.9-2.800zM12.8 3.500c2.5 0 4.2 2.5 4.2 6s-1.5 7-3.8 7c-1.5 0-2.2-1-2.2-2.4 0-1.3.9-1.8.9-3.700s-1-2.3-1-4.100c0-1.6.7-2.8 1.9-2.800z"/>',
+  liver: '<path d="M2.8 8.800c0-2.6 2.6-4.3 6.2-4.300h5.500c1.8 0 2.8 1.1 2.8 2.7 0 2.9-3 4.1-5.6 5.1-2.2.9-3.5 2.9-5.4 2.9-2.3 0-3.5-3-3.5-6.400zM11.5 4.500v5"/>',
+  thyroid: '<path d="M4.5 2.5v15M15.5 2.5v15M10 8.5v4"/><ellipse cx="7.9" cy="10.5" rx="2.1" ry="3.3"/><ellipse cx="12.1" cy="10.5" rx="2.1" ry="3.3"/>',
+  drops: '<path d="M7.5 3c2.1 2.7 3.6 4.8 3.6 6.800a3.6 3.6 0 0 1-7.2 0c0-2 1.5-4.1 3.6-6.800zM14.5 10.500c1.2 1.6 2 2.7 2 3.800a2 2 0 0 1-4 0c0-1.1.8-2.2 2-3.800z"/>',
+  seizure: '<path d="M4 9a6 6 0 1 1 10.6 3.9V17h-6v-2.5H7.2a1.7 1.7 0 0 1-1.7-1.700v-1.300L4 11z"/><path d="M10.8 5.5 8.5 9.300h3L9.3 13"/>',
+  muscle: '<path d="M17 16.500H5.500c-1 0-1.5-.7-1.4-1.600L5 7.500h-.3c-.7 0-1.2-.5-1.2-1.200V4.700c0-.7.5-1.2 1.2-1.200h3.600c.7 0 1.2.5 1.2 1.200v1.600c0 .7-.5 1.2-1.2 1.200h-.1l.3 3.300c1-1.3 2.5-2 4.2-2 2.5 0 4.3 1.7 4.3 4.200z"/>',
+  ribbon: '<path d="M7 6.200C7 4.4 8.3 3 10 3s3 1.4 3 3.200c0 2.7-3.8 6-6 10.800M7 6.200c0 2.7 3.8 6 6 10.8"/>',
+  mind: '<path d="M4 9a6 6 0 1 1 10.6 3.900V17h-6v-2.500H7.200A1.7 1.7 0 0 1 5.5 12.800v-1.300L4 11z"/><path d="M10.3 11.300s-2.2-1.3-2.2-2.800a1.2 1.2 0 0 1 2.2-.6 1.2 1.2 0 0 1 2.2.600c0 1.5-2.2 2.8-2.2 2.800z"/>',
+  none: '<circle cx="10" cy="10" r="7"/><path d="M6.5 10h7"/>',
+  /* heart */
+  mi: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M10.8 7.8 9 10.600h2.200l-1.5 2.7"/>',
+  stent: '<path d="M2.5 7.500h15M2.5 12.500h15M5 7.500l2.5 5 2.5-5 2.5 5 2.5-5M5 12.500l2.5-5 2.5 5 2.5-5 2.5 5"/>',
+  cabg: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M10 8.200v5.600M8.7 9.500h2.600M8.7 11.200h2.600M8.7 12.900h2.6"/>',
+  hf: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M10 8.300c1 1.3 1.6 2.1 1.6 3a1.6 1.6 0 0 1-3.2 0c0-.9.6-1.7 1.6-3z"/>',
+  valve: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M6.5 9.5 10 12l3.5-2.5"/>',
+  pacer: '<rect x="2.5" y="3.5" width="9" height="7.5" rx="2.2"/><path d="M5 7.200h4M11.5 6.500h1.800c2.2 0 3.7 1.7 3.7 4 0 2.8-1.9 5-4.5 5.8"/><circle cx="11.3" cy="16.5" r="1"/>',
+  /* symptoms and activities */
+  chest: '<circle cx="10" cy="4" r="2.2"/><path d="M4 17.500v-5.200c0-2.3 2.2-3.8 6-3.800s6 1.5 6 3.800v5.200M10 11.200v3.600M8.2 13h3.600M8.7 11.700l2.6 2.600M11.3 11.700l-2.6 2.6"/>',
+  breath: '<circle cx="6" cy="6.5" r="2.8"/><path d="M2.5 17.500v-2.700c0-1.9 1.5-3.3 3.5-3.300s3.5 1.4 3.5 3.300v2.700M11.5 5.500H16M12 8.500h5.500M11.5 11.500H15"/>',
+  dizzy: '<path d="M10 10.300a1 1 0 1 0 1-1 2.7 2.7 0 0 0-2.7 2.7 4.3 4.3 0 0 0 4.3 4.3 6 6 0 0 0 6-6 7.5 7.5 0 0 0-7.5-7.500A8.3 8.3 0 0 0 2.8 11"/>',
+  shirt: '<path d="M7 3.5 2.8 6l1.8 3.200L6.5 8.200V16.500h7V8.200l1.9 1L17.2 6 13 3.500a3 3 0 0 1-6 0z"/>',
+  stairs: '<path d="M2.5 17h3.700v-3.700h3.700V9.600h3.700V5.900h3.900M4 9l3-3M7 6H4.700M7 6v2.3"/>',
+  walk: '<circle cx="11" cy="3.7" r="1.9"/><path d="M11 7.2 9.2 11.700l2.6 2.3.5 3.500M9.2 11.7 6.8 17.300M11 7.200l2.7 2.6 2.3-.300M10.4 8.500l-3 1L6.5 12"/>',
+  run: '<circle cx="13" cy="3.7" r="1.9"/><path d="M12.3 7.2 9 8 7.2 10.800M12.3 7.200l-1.8 4.3 3 2.3.3 3.700M10.5 11.5 8.3 14.3 4 14.800M12.3 7.200l2.5 2.6 2.7-.5"/>',
+  smoke: '<path d="M2.5 12.500h11v3h-11zM10.5 12.500v3M15.5 12.500v3M17.5 12.500v3M14.3 10c0-1.6 2-1.6 2-3.200s-1.5-1.6-1.5-3.3"/>',
+  zzz: '<path d="M3 6.500h4.800L3 12h4.800M10.2 9.800h3.600l-3.6 4.200h3.600M14.7 3.500h2.800l-2.8 3.300h2.8"/>',
+  yawn: '<circle cx="10" cy="10" r="7"/><path d="M6.2 8.500c.6.6 1.5.6 2.1 0M11.7 8.500c.6.6 1.5.6 2.1 0"/><ellipse cx="10" cy="13" rx="1.7" ry="2.1"/>',
+  bedpause: '<path d="M2 17V9M2 14h16v3M18 14v-2a2 2 0 0 0-2-2H8.500v4M5.3 11.700h.01M11 2.500v4.300M14 2.500v4.3"/>',
+  moon: '<path d="M16.3 12.300A7 7 0 0 1 7.7 3.700a7 7 0 1 0 8.6 8.600z"/>',
+  leaf: '<path d="M4 16.500c0-7.2 4.2-12 12.7-12.5.3 8.6-4.2 13-11.4 12.700M4 16.500l6.7-6.7"/>',
+  pilldrop: '<rect x="2" y="10" width="10.5" height="4.6" rx="2.3" transform="rotate(-35 7.2 12.3)"/><path d="M6.2 10.700l2.3 3.300M15 3.500c1.3 1.7 2.1 2.8 2.1 3.900a2.1 2.1 0 0 1-4.2 0c0-1.1.8-2.2 2.1-3.900z"/>',
+  rash: '<rect x="3" y="4.5" width="14" height="11" rx="3.5"/><path d="M6.8 8.300h.01M10 7.700h.01M13.2 8.700h.01M7.7 11.300h.01M11.3 11h.01M9.5 13.200h.01M13.3 12.700h.01" stroke-width="2.4"/>',
+  nausea: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8h.01M12.7 8h.01" stroke-width="2.2"/><path d="M6.5 13c1-1.3 2.3 1.3 3.5 0s2.5 1.3 3.5 0"/>',
+  tooth: '<path d="M6.5 3.500c-2 0-3 1.5-3 3.500s.8 3 1.2 5c.3 1.7.5 4.5 1.6 4.5 1.2 0 1-3.5 2.2-3.500h3c1.2 0 1 3.5 2.2 3.5 1.1 0 1.3-2.8 1.6-4.5.4-2 1.2-3 1.2-5s-1-3.5-3-3.500c-1.5 0-2 .8-3.5.8s-2-.8-3.5-.8z"/>',
+  toothloose: '<path d="M7.5 4.500c-1.6 0-2.4 1.2-2.4 2.800s.6 2.4 1 4c.2 1.4.4 3.7 1.3 3.7 1 0 .8-2.8 1.8-2.800h1.600c1 0 .8 2.8 1.8 2.8.9 0 1.1-2.3 1.3-3.7.4-1.6 1-2.4 1-4s-.8-2.8-2.4-2.800c-1.2 0-1.6.6-2.5.6s-1.3-.6-2.5-.6zM2 4.500l1.3 1.300M1.5 8h1.700M18 4.500l-1.3 1.300M18.5 8h-1.700M3.5 17.500c1.2-1 2.3 1 3.5 0M13 17.500c1.2-1 2.3 1 3.5 0"/>',
+  denture: '<path d="M3 7.500C3 12.8 6 16.5 10 16.500s7-3.7 7-9zM3 7.500h14M6.5 7.500v3.300M10 7.500v3.800M13.5 7.500v3.300M4 11h12"/>',
+  implant: '<path d="M6 3.500h8l-1.2 5H7.200zM10 8.500V17.500M7.7 10.700h4.600M8 13.200h4M8.5 15.700h3"/>',
+  glass: '<path d="M6 3h8c0 4.2-1.5 6.8-4 6.800S6 7.2 6 3zM10 9.800V16.500M7 16.800h6M6.3 5.500h7.4"/>',
+  ruler: '<rect x="7" y="2.5" width="6" height="15" rx="1"/><path d="M7 5.500h2.500M7 8.500h3.500M7 11.500h2.500M7 14.500h3.5"/>',
+  toilet: '<path d="M5 3h4v6.500H5zM5 9.500h10.500a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4zM8 14.3 7 17.500h6l-1-3"/>',
+  headache: '<circle cx="10" cy="11" r="6"/><path d="M7.7 10.500h.01M12.3 10.500h.01" stroke-width="2.2"/><path d="M7.5 14.200c1.5-1 3.5-1 5 0M10 1.500v2M6.2 2.500l.8 1.800M13.8 2.5 13 4.3"/>',
+  pain: '<path d="M10 2.500l1.8 4.3 4.5-1.3-2.3 4 3.5 3-4.5.8.3 4.5-3.3-3-3.3 3 .3-4.5-4.5-.8 3.5-3-2.3-4 4.5 1.300z"/>',
+  /* faces for "how much" scales — plain faces drawn for this app (not a published pain scale) */
+  face0: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8.200h.01M12.7 8.200h.01" stroke-width="2.2"/><path d="M6.7 11.700c1.8 2.2 4.8 2.2 6.6 0"/>',
+  face1: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8.200h.01M12.7 8.200h.01" stroke-width="2.2"/><path d="M7 12.700h6"/>',
+  face2: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8.200h.01M12.7 8.200h.01" stroke-width="2.2"/><path d="M6.7 13.500c1.8-1.8 4.8-1.8 6.6 0"/>',
+  face3: '<circle cx="10" cy="10" r="7"/><path d="M6.3 7.200l2 1.200M13.7 7.200l-2 1.200M6.7 14c1.8-2.6 4.8-2.6 6.6 0zM16.5 13.500c.6.8 1 1.4 1 1.900a1 1 0 0 1-2 0c0-.5.4-1.1 1-1.900z"/>',
+  /* housework, garden and sport (activity list) */
+  dish: '<circle cx="8.5" cy="11.5" r="5.5"/><circle cx="8.5" cy="11.5" r="2.3"/><path d="M15.8 2v1.300M15.8 6v1.300M13.2 4.700h1.300M17.1 4.700h1.3"/>',
+  broom: '<path d="M15 2.5 9.3 11M6.5 9.800l5 3.2-2.8 4.500H4.200L2.8 15z"/>',
+  box: '<path d="M3.5 9.500h13V17.500h-13zM8.5 9.500v3h3v-3M10 7V2.500M7.8 4.5 10 2.300l2.2 2.2"/>',
+  rake: '<path d="M10 2.500v9.300M4.5 11.800h11M4.5 11.800v3.700M7.3 11.800v3.700M10 11.800v3.700M12.7 11.800v3.700M15.5 11.800v3.7"/>',
+  hearts: '<path d="M7.2 13.700S2.5 10.9 2.5 7.700a2.4 2.4 0 0 1 4.7-.9 2.4 2.4 0 0 1 4.7.900c0 3.2-4.7 6-4.7 6zM14 16.500s-1.8-1.1-2.7-2.600M14 16.500s3.5-2.1 3.5-4.500a1.8 1.8 0 0 0-3.5-.7"/>',
+  ball: '<circle cx="10" cy="10" r="7"/><path d="M7.8 7.300h.01M10.5 6.300h.01M11.5 9h.01" stroke-width="2.2"/>',
+  racket: '<ellipse cx="8" cy="7.5" rx="4.7" ry="5.2"/><path d="M11 11.7 16.8 17.500M4.5 5.300l6.3 4.300M5.3 9.8 9.5 3.3"/><circle cx="15.8" cy="5" r="1.3"/>'
+};
+
+/* picture of each part of the questionnaire */
+const PQ_SEC_PIC = { gen: 'user', dz: 'steth', cv: 'heart', air: 'lungs', med: 'pill', anes: 'mask', oth: 'list', ods: 'home', end: 'chat', fa: 'thermo', fb: 'mask' };
+/* picture of each question */
+const PQ_PIC = {
+  who: 'users', bw: 'scale', ht: 'ruler',
+  dz: 'steth', dzOther: 'plus', htCtl: 'bp', dmTx: 'sugar', dmCtl: 'sugar', hrt: 'heart', hrtWhen: 'calendar', strokeWhen: 'calendar', lungEx: 'inhaler', homeO2: 'airway',
+  dialysis: 'kidney', thyCtl: 'thyroid', szWhen: 'calendar', admit6: 'bed',
+  cp: 'chest', sob: 'breath', syn: 'dizzy', adl: 'shirt', stairs: 'stairs', dasi: 'walk',
+  uri: 'thermo', smoke: 'smoke', snore: 'zzz', tired: 'yawn', apnea: 'bedpause', cpap: 'mask',
+  medGrp: 'pill', herbTxt: 'leaf', medsTxt: 'pill', allergy: 'rash', allergyTxt: 'rash',
+  prevAnes: 'mask', anesProb: 'alert', famAnes: 'users', neck: 'airway', teeth: 'tooth',
+  preg: 'baby', bleed: 'drops', reflux: 'flame', alcohol: 'glass', subs: 'leaf',
+  care24: 'home', phone: 'phone', near: 'car', ask: 'chat',
+  fPain: 'pain', fPainCtl: 'pill', fNv: 'nausea', fBleed: 'drops', fFever: 'thermo', fUrine: 'toilet', fDizzy: 'dizzy', fBreath: 'breath',
+  fThroat: 'airway', fHead: 'headache', fNumb: 'syringe', fSat: 'star', fCall: 'phone', fNote: 'chat'
+};
+/* pictures of answers that name a thing. Yes / no / not sure answers have none, on purpose (see the rules above). */
+const PQ_OPT_PIC = {
+  who: { self: 'user', proxy: 'users' },
+  dz: { ht: 'bp', dm: 'sugar', heart: 'heart', stroke: 'brain', asthma: 'inhaler', copd: 'lungs', kidney: 'kidney', liver: 'liver', thyroid: 'thyroid', blood: 'drops', seizure: 'seizure',
+    muscle: 'muscle', cancer: 'ribbon', psych: 'mind', other: 'plus', None: 'none' },
+  dmTx: { diet: 'meal', pills: 'pill', insulin: 'syringe' },
+  hrt: { mi: 'mi', stent: 'stent', cabg: 'cabg', hf: 'hf', valve: 'valve', af: 'ecg', pm: 'pacer', unk: 'help' },
+  medGrp: { anticoag: 'pilldrop', antiplt: 'pilldrop', glp1: 'syringe', sglt2: 'pill', steroid: 'pill', opioid: 'pill', sedative: 'moon', herb: 'leaf', unk: 'help', None: 'none' },
+  anesProb: { ponv: 'nausea', diffAirway: 'airway', slowWake: 'clock', mh: 'thermo', allergyAnes: 'rash', other: 'plus', None: 'none' },
+  teeth: { loose: 'toothloose', denture: 'denture', crown: 'implant', None: 'tooth' },
+  alcohol: { none: 'none', some: 'glass', daily: 'calendar' },
+  subs: { kratom: 'leaf', cannabis: 'leaf', other: 'vial', None: 'none' },
+  fPain: { none: 'face0', mild: 'face1', mod: 'face2', sev: 'face3' },
+  fSat: { good: 'face0', ok: 'face1', bad: 'face2' }
+};
+/* pictures of the twelve activities of the activity list (same order as DASI_ITEMS) */
+const DASI_PIC = ['shirt', 'home', 'walk', 'stairs', 'run', 'dish', 'broom', 'box', 'rake', 'hearts', 'ball', 'racket'];
+
+const ppicBody = k => PPIC[k] || ICON[k] || '';
+/* one pictogram in its tile; kind: 'q' (question), 'o' (answer), 's' (part), 'h' (heading), 'd' (activity row) */
+const ppic = (k, kind) => { const b = ppicBody(k); return b ? `<span class="pp-ic pp-${kind || 'q'}" aria-hidden="true"><svg class="ic" viewBox="0 0 20 20" focusable="false">${b}</svg></span>` : ''; };
+const pqPic = q => ppic(PQ_PIC[q.k], 'q');
+/* the pictures of a list of answers: all of them or none */
+const pqOptPics = (q, opts) => { const m = PQ_OPT_PIC[q.k]; return m && opts.every(o => m[o.v] && ppicBody(m[o.v])) ? opts.map(o => ppic(m[o.v], 'o')) : null; };
+/* the row of parts above a page of questions: where the reader is. Decoration for the sentence "part i of n" that stands beside it. */
+function pqStepperHTML(secs, i) {
+  return `<ol class="pq-steps" aria-hidden="true">${secs.map((s, j) => `<li class="${j < i ? 'done' : j === i ? 'now' : ''}">${ppic(j < i ? 'check' : PQ_SEC_PIC[s.id] || 'dot', 's')}</li>`).join('')}</ol>`;
+}
+/* picture strip under the question about the mouth and the neck: the same drawings the staff form uses (pics7.js) */
+const pqFigHTML = q => q.k === 'neck' && typeof iigSVG === 'function' ? `<div class="pq-fig" aria-hidden="true">${iigSVG('lt3')}${neckSVG('limited')}</div>` : '';
diff --git a/src/styles.css b/src/styles.css
index 7cf2c0e..2be19e7 100644
--- a/src/styles.css
+++ b/src/styles.css
@@ -1255,14 +1255,16 @@ summary.fg-cap{cursor:pointer;list-style:none} summary.fg-cap::-webkit-details-m
 .or7{display:grid;gap:6px;padding:2px 10px 0 0}
 .or7-row{display:grid;grid-template-columns:44px minmax(0,1fr);align-items:center;gap:8px}
 .or7-room{font-size:13px;font-weight:700;color:var(--ink2);text-align:right}
-.or7-track{position:relative;list-style:none;margin:0;padding:0;height:40px;background:var(--bg);border-radius:6px}
+/* v8: two lanes in every theatre's row — the plan above, what really happened below — so a bar never lies on top of another
+   (in v7 a waiting case's button could cover the bar of the case before it, and a tap opened the wrong case) */
+.or7-track{position:relative;list-style:none;margin:0;padding:0;height:58px;background:var(--bg);border-radius:6px}
 .or7-track>li{display:contents}
 .or7-ax{height:16px;background:none} .or7-ax span{position:absolute;top:0;transform:translateX(-50%);font-size:11px;color:var(--ink2)}
 .or7-grid{position:absolute;top:0;bottom:0;border-left:1px solid var(--line)}
-.or7-plan{position:absolute;top:3px;bottom:3px;border:1.5px dashed var(--ink3);border-radius:5px;background:rgba(255,255,255,.6)}
-.or7-bar{position:absolute;top:8px;bottom:8px;display:flex;align-items:center;gap:4px;min-width:0;padding:0 5px;border:1.5px solid var(--pri-d);border-radius:5px;background:var(--pri-d);color:#fff;font:inherit;font-size:12px;line-height:1;cursor:pointer;overflow:hidden;white-space:nowrap}
-.or7-bar{min-width:24px} .or7-bar b{flex:none;font-weight:700} .or7-bar span{min-width:0;overflow:hidden;text-overflow:ellipsis} .or7-bar .ic{flex:none;width:13px;height:13px}
-.or7-bar.plan{top:3px;bottom:3px;background:none;border:0;color:var(--ink);padding-left:7px}
+.or7-plan{position:absolute;top:3px;height:24px;box-sizing:border-box;pointer-events:none;border:1.5px dashed var(--ink3);border-radius:5px;background:rgba(255,255,255,.6)}
+.or7-bar{position:absolute;top:31px;height:24px;box-sizing:border-box;display:flex;align-items:center;gap:4px;min-width:0;padding:0 5px;border:1.5px solid var(--pri-d);border-radius:5px;background:var(--pri-d);color:#fff;font:inherit;font-size:12px;line-height:1;cursor:pointer;overflow:hidden;white-space:nowrap}
+.or7-bar{min-width:24px;z-index:1} .or7-now{z-index:2} .or7-bar b{flex:none;font-weight:700} .or7-bar span{min-width:0;overflow:hidden;text-overflow:ellipsis} .or7-bar .ic{flex:none;width:13px;height:13px}
+.or7-bar.plan{top:3px;height:24px;background:none;border:0;color:var(--ink);padding-left:7px}
 .or7-bar.live{background:repeating-linear-gradient(135deg,var(--pri) 0 8px,var(--pri-d) 8px 16px);border-right:0;border-radius:5px 0 0 5px}
 .or7-bar.done{background:#5E7B80;border-color:#4A6367}
 .or7-bar:hover,.or7-bar:focus-visible{outline:2.5px solid var(--ink);outline-offset:1px;z-index:2}
@@ -1294,3 +1296,44 @@ summary.fg-cap{cursor:pointer;list-style:none} summary.fg-cap::-webkit-details-m
 .qf7-g4{stroke:#B4481A;stroke-width:1.3;stroke-dasharray:3 3;fill:none}
 @media (max-width:700px){.qf7-epaw{grid-template-columns:minmax(0,1fr)} .qf7-m th[scope="row"]{min-width:104px;white-space:normal} .qf7-c{min-width:50px} .qf7-m th,.qf7-m td{padding-left:6px;padding-right:6px}
   .qf7-m.stick th:first-child{position:sticky;left:0;z-index:1;background:var(--surface);box-shadow:1px 0 0 var(--line)}}
+
+/* ===== v8 — pictograms in the patient's questionnaires (src/pt-pics8.js) =====
+   Every picture is decoration for words that say the same (aria-hidden). Sizes are in em, so they grow with the reader's text size.
+   Line colour on its tile: #08535B on #E2EEEF = 7.3:1 (the 3:1 of WCAG 1.4.11 is met with room to spare). */
+.pp-ic{flex:none;display:inline-grid;place-items:center;box-sizing:border-box;width:2.3em;height:2.3em;border-radius:.6em;background:var(--pp-w);color:var(--pp)}
+.pp-ic svg{width:1.55em;height:1.55em;stroke-width:1.5}
+.pp-o{width:2em;height:2em;border-radius:.5em} .pp-o svg{width:1.4em;height:1.4em} .pq-o.on .pp-o{background:#fff}
+.pp-d{width:1.9em;height:1.9em;border-radius:.5em;margin-top:-.15em} .pp-d svg{width:1.3em;height:1.3em}
+.pp-h{width:1.55em;height:1.55em;border-radius:.42em;background:var(--pp);color:#fff} .pp-h svg{width:1.05em;height:1.05em;stroke-width:1.7}
+.pp-r{width:1.7em;height:1.7em;border-radius:.45em} .pp-r svg{width:1.15em;height:1.15em}
+.pt-main h1.pq-h1,.pq-revh h2{display:flex;align-items:center;gap:.45em} .pq-h1>span:last-child,.pq-revh h2>span:last-child{min-width:0}
+.pq-dl>span:last-child{min-width:0}
+/* with a picture beside it the question keeps a readable width: on a phone the listen button goes to the line below, at the right */
+.pq-h>.pp-ic~.pq-q{flex-basis:14em}
+/* where the reader is: one mark per part. A part already answered shows a tick, the present one a thick ring; the sentence
+   "part 2 of 8" above it says the same in words. The marks shrink with the screen and never make the page wider. */
+.pq-steps{position:relative;list-style:none;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:.25em;align-items:center;margin:0 0 .9em;padding:0}
+.pq-steps::before{content:"";position:absolute;left:.9em;right:.9em;top:50%;border-top:2px solid var(--pline2)}
+.pq-steps li{position:relative;display:flex;justify-content:center;min-width:0}
+.pp-s{width:min(100%,1.9em);height:auto;aspect-ratio:1;border-radius:50%;background:#fff;border:2px solid var(--pline);color:var(--pk2)} .pp-s svg{width:58%;height:58%;stroke-width:1.7}
+.pq-steps li.done .pp-s{background:var(--pp);border-color:var(--pp);color:#fff} .pq-steps li.done .pp-s svg{stroke-width:2.4}
+.pq-steps li.now .pp-s{border-width:3px;border-color:var(--pp);color:var(--pp);box-shadow:0 0 0 3px var(--pp-w)}
+/* very large text on a narrow screen: the words get the room. Below 12.5em of card width the pictures of answers and of the
+   activity rows step aside, below 11em the question's picture too (320 px at 200 % is 8.6em). Nothing is lost: no picture carries
+   meaning of its own. A browser without container queries keeps the pictures. */
+.ptapp .pq-item{container-type:inline-size}
+@container (max-width:12.5em){ .pp-o,.pp-d{display:none} }
+@container (max-width:11em){ .pq-h>.pp-ic{display:none} .pq-fig svg{width:3.4em;height:3.4em} }
+/* the two drawings under the question about the mouth and the neck */
+.pq-fig{display:flex;flex-wrap:wrap;gap:.6em;margin:0 0 .65em} .pq-fig svg{width:4.4em;height:4.4em;border-radius:.6em}
+/* reading comfort (WCAG 1.4.8): answers that run over two lines get the same line spacing as paragraphs */
+.ptapp .pq-o{line-height:1.5}
+/* keyboard: when focus moves to an answer, the whole answer and its focus ring come into view, not only the small box inside it
+   (the browser scrolls the focused input; the margin makes room for the card around it) */
+.pq-o input{scroll-margin-block:2.6em} .ptapp .in,.ptapp .btn,.pt-say,.pt-tb{scroll-margin-block:1em}
+/* AAA contrast for the unit beside a number (was 6.6:1) */
+.ptapp .unit span{color:var(--pk2)}
+/* a reader who asks the system for more contrast gets darker outlines; in forced colours the tiles keep an outline of their own */
+@media (prefers-contrast:more){ .ptapp{--pline:#17262B;--pline2:#4E6066} .pp-ic{outline:1px solid var(--pp)} }
+@media (forced-colors:active){ .pp-ic{border:1px solid CanvasText} .pq-steps li.now .pp-s{border:3px solid Highlight;box-shadow:none} .pq-steps li.done .pp-s{forced-color-adjust:none;background:CanvasText;color:Canvas;border-color:CanvasText} }
+@media print{ .pq-steps{display:none} }
diff --git a/tests/a11y.test.js b/tests/a11y.test.js
index 6dc1488..ffd9135 100644
--- a/tests/a11y.test.js
+++ b/tests/a11y.test.js
@@ -86,7 +86,7 @@ const sim = (rgb, m) => { const l = rgb.map(lin); return m.map(row => unlin(Math
   ck('a chosen answer: thicker border, a tick mark, bold text and a checked box (not just a colour change)', on.onW === '3px' && on.offW === '2px' && on.tick && +on.weight >= 700 && on.input, on);
   await st.evaluate(() => window.AnesEMR.v5.spStop && document.querySelector('#pq-dz').classList.add('sp-now'));
   ck('the question being read aloud gets a dashed outline (a pattern, not a colour)', await st.evaluate(() => getComputedStyle(document.querySelector('#pq-dz')).outlineStyle === 'dashed'));
-  ck('progress is written as text ("ส่วนที่ 2 / 9"), the bar is decoration', await st.evaluate(() => /ส่วนที่ 2 \/ 9/.test(document.querySelector('.pq-step').innerText) && document.querySelector('.pq-bar').getAttribute('aria-hidden') === 'true'));
+  ck('progress is written as text ("ส่วนที่ 2 / 9"), the bar is decoration', await st.evaluate(() => /ส่วนที่ 2 \/ 9/.test(document.querySelector('.pq-step').innerText) && document.querySelector('.pq-steps').getAttribute('aria-hidden') === 'true'));
   await st.close();
 
   /* ---------- 4. keyboard only, with focus kept when the page updates ---------- */
diff --git a/tests/or7.test.js b/tests/or7.test.js
index 0e4090b..221856c 100644
--- a/tests/or7.test.js
+++ b/tests/or7.test.js
@@ -29,18 +29,37 @@ const { open } = require('./harness');
   const dv = await ev(() => { const V = window.AnesEMR.v7, S = window.AnesEMR.state, fig = document.querySelector('.or7-fig'), today = S.db.cases.filter(c => c.date === new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) && V.or7Min(c.start) != null);
     const bars = [...fig.querySelectorAll('.or7-bar')], tr = fig.querySelector('ol.or7-track'), W = tr.getBoundingClientRect(), hours = [...fig.querySelectorAll('.or7-ax span')].map(s => +s.textContent), t0 = hours[0] * 60, t1 = hours[hours.length - 1] * 60;
     const pos = b => { const r = b.getBoundingClientRect(), row = b.closest('ol').getBoundingClientRect(); return [(r.left - row.left) / row.width, (r.right - row.left) / row.width]; };
-    const chk = bars.map(b => { const c = S.db.cases.find(x => x.id === b.dataset.id), a0 = V.or7Min(c.intra && c.intra.anesStart), s = V.or7Min(c.sched7 || c.start), exp = ((a0 != null ? a0 : s) - t0) / (t1 - t0), [l] = pos(b); return Math.abs(l - exp) < 0.004; });
+    const chk = bars.map(b => { const c = S.db.cases.find(x => x.id === b.dataset.id), a0 = V.or7Min(c.intra && c.intra.anesStart), s = V.or7Min(c.sched7 || c.start), exp = ((a0 != null ? a0 : s) - t0) / (t1 - t0), [l] = pos(b); return Math.abs(l - exp) < 0.004 || (!!b.style.marginLeft && l > exp);   /* v8: a bar moved after the one before it starts later than its time, never earlier */ });
     const live = bars.filter(b => b.classList.contains('live')), now = fig.querySelector('.or7-now'), nowX = now ? (now.getBoundingClientRect().left - now.closest('ol').getBoundingClientRect().left) / now.closest('ol').getBoundingClientRect().width : null;
     return { has: !!fig, n: bars.length, today: today.length, rooms: fig.querySelectorAll('.or7-row:not(.or7-axrow):not(.or7-nowrow)').length, expRooms: new Set(today.map(c => String(c.or).split('/')[0])).size, placed: chk.every(Boolean), kinds: ['plan', 'live', 'done'].map(k => bars.filter(b => b.classList.contains(k)).length), st: ['intraop'].map(s => today.filter(c => c.status === s).length), plans: fig.querySelectorAll('.or7-plan').length,
       liveEndsNow: live.length && nowX != null ? live.every(b => Math.abs(pos(b)[1] - nowX) < 0.01) : null, nowL: (fig.querySelector('.or7-nowl') || {}).textContent, labels: bars.slice(0, 30).map(b => b.getAttribute('aria-label')), rows: fig.querySelectorAll('details tbody tr').length, key: fig.querySelector('.or7-key').innerText.replace(/\s+/g, ' '), foot: fig.querySelector('.fg-foot').textContent, above: !!(fig.compareDocumentPosition(document.querySelector('.room')) & 4), firstId: bars[0].dataset.id }; });
   check('dashboard: the timeline stands above the board, with one row per theatre in use today and one bar per timed case', dv.has && dv.n === dv.today && dv.rooms === dv.expRooms && dv.above && dv.rows === dv.n, [dv.n, dv.today, dv.rooms, dv.expRooms]);
-  check('every bar starts where its time says (actual start if the case has begun, planned start otherwise); cases in theatre are striped and end at the "now" line', dv.placed && dv.kinds[1] === dv.st[0] && (dv.liveEndsNow === null || dv.liveEndsNow) && dv.plans >= dv.kinds[0], [dv.placed, dv.kinds, dv.st, dv.liveEndsNow]);
+  check('every bar starts where its time says (actual start if the case has begun, planned start otherwise) unless it had to move after the bar before it; cases in theatre are striped and end at the "now" line', dv.placed && dv.kinds[1] === dv.st[0] && (dv.liveEndsNow === null || dv.liveEndsNow) && dv.plans >= dv.kinds[0], [dv.placed, dv.kinds, dv.st, dv.liveEndsNow]);
   check('each bar is a button that says the whole story in words (theatre, patient, operation, planned and actual times, state); the picture has a key in words and a table view; it says the plan figures are samples', dv.labels.every(l => /^(\d+ )?.+ · theatre [\w ]+\/?\d* · .+ · planned \d\d:\d\d(–\d\d:\d\d)?( · actual \d\d:\d\d–(\d\d:\d\d|…))? · (finished|in theatre now|not started)/.test(l)) && /planned window\s+in theatre \(up to now\)\s+finished \(actual time\)/.test(dv.key) && /sample figures/.test(dv.foot) && /^now \d\d:\d\d$/.test(dv.nowL || 'now 00:00'), dv.labels.slice(0, 3));
   const nm = await ev(() => [...document.querySelectorAll('.or7-bar')].map(b => { const vis = b.innerText.replace(/\s+/g, ' ').trim(), lab = b.getAttribute('aria-label'); return lab.startsWith(vis) && vis.length > 2 && b.title === lab; }));
   check('the spoken name of every bar starts with exactly what the bar shows (number and patient), so voice control and screen readers agree with the screen', nm.length > 5 && nm.every(Boolean), nm.filter(x => !x).length);
   await page.click(`.or7-bar[data-id="${dv.firstId}"]`); await page.waitForTimeout(120);
   check('touching a bar opens that case', await ev(id => window.AnesEMR.state.route.v === 'case' && window.AnesEMR.state.route.p.id === id, dv.firstId));
 
+  /* v8: no bar lies on another — whatever the time of day. Two lanes (plan above, actual below); within a lane a bar that would
+     start inside the one before it is moved after it. Checked on today's list, and on a list bent so that it must collide. */
+  const noOverlap = () => ev(() => { const bars = [...document.querySelectorAll('.or7-bar')], R = b => b.getBoundingClientRect(), hit = [], wrong = [], out = [];
+    bars.forEach((a, i) => { const ra = R(a), tr = R(a.closest('ol')); bars.slice(i + 1).forEach(b => { const rb = R(b); if (a.closest('ol') === b.closest('ol') && ra.left < rb.right - 0.5 && rb.left < ra.right - 0.5 && ra.top < rb.bottom - 0.5 && rb.top < ra.bottom - 0.5) hit.push(a.dataset.id + '/' + b.dataset.id); });
+      a.scrollIntoView({ block: 'center' }); const rc = R(a), top = document.elementFromPoint(rc.left + rc.width / 2, rc.top + rc.height / 2); if (!(top && (top === a || a.contains(top)))) wrong.push(a.dataset.id); if (ra.right > tr.right + 1 || ra.left < tr.left - 1) out.push(a.dataset.id); if (ra.width < 24 || ra.height < 24) out.push(a.dataset.id + ' small'); });
+    const lanes = [...document.querySelectorAll('ol.or7-track')].every(t => { const p = [...t.querySelectorAll('.or7-bar.plan')].map(b => Math.round(R(b).top - R(t).top)), a = [...t.querySelectorAll('.or7-bar.live,.or7-bar.done')].map(b => Math.round(R(b).top - R(t).top)); return p.every(y => y < 10) && a.every(y => y >= 27); });
+    return { n: bars.length, hit, wrong, out, lanes }; });
+  await t.go('dash'); await page.evaluate(() => window.scrollTo(0, 0)); const ov = await noOverlap();
+  check('today\'s list: plans sit in the upper lane and actual times in the lower one; no two bars of a theatre touch, each bar is what a tap on its middle reaches, and all stay inside the day', ov.n > 5 && ov.lanes && ov.hit.length === 0 && ov.wrong.length === 0 && ov.out.length === 0, ov);
+  const bent = await ev(() => { const S = window.AnesEMR.state, V = window.AnesEMR.v7, today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), cs = S.db.cases.filter(c => c.date === today && V.or7Min(c.start) != null).slice(0, 4); if (cs.length < 4) return null;
+    /* four cases in one theatre: one finished late, one in theatre, two waiting that are booked at the very same minute */
+    cs.forEach((c, i) => { c.or = 'T9/' + (i + 1); c.sched7 = ['09:00', '09:30', '10:00', '10:00'][i]; c.start = c.sched7; c.plan7 = 30; c.intra = c.intra || {}; });
+    Object.assign(cs[0].intra, { anesStart: '09:00', anesEnd: '10:20' }); cs[0].status = 'pacu'; Object.assign(cs[1].intra, { anesStart: '10:21', anesEnd: '' }); cs[1].status = 'intraop';
+    [2, 3].forEach(i => { cs[i].intra.anesStart = ''; cs[i].intra.anesEnd = ''; cs[i].status = 'ready'; }); window.AnesEMR.go('dash'); return cs.map(c => c.id); });
+  await page.waitForTimeout(150); const ov2 = await noOverlap();
+  const firstTap = bent ? await ev(id => { const b = document.querySelector(`.or7-bar[data-id="${id}"]`); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return (t.closest('.or7-bar') || {}).dataset.id; }, bent[0]) : null;
+  check('a list bent to collide (a case that ran 50 minutes over, the next one already in theatre, two waiting cases booked at the same minute): still no bar on another, and a tap on the finished case reaches the finished case', !!bent && ov2.hit.length === 0 && ov2.wrong.length === 0 && ov2.out.length === 0 && firstTap === bent[0], [ov2, firstTap]);
+  await page.reload(); await page.waitForFunction(() => window.AnesEMR); await page.evaluate(() => { window.AnesEMR.state.lang = 'en'; window.AnesEMR.login('anes01'); });
+
   /* narrow screen: the timeline scrolls inside its own box, an hour keeps a usable width, every bar is a big enough target */
   await page.setViewportSize({ width: 390, height: 844 }); await t.go('dash');
   const pn = await ev(() => { const o = document.querySelector('.or7'), tr = o.querySelector('ol.or7-track'), hrs = o.querySelectorAll('.or7-ax span').length - 1, bars = [...o.querySelectorAll('.or7-bar')].map(b => b.getBoundingClientRect()), now = o.querySelector('.or7-now'), ob = o.getBoundingClientRect(), room = o.querySelector('.or7-row:not(.or7-axrow) .or7-room').getBoundingClientRect();
diff --git a/tests/ptpics8.test.js b/tests/ptpics8.test.js
new file mode 100644
index 0000000..ba9a319
--- /dev/null
+++ b/tests/ptpics8.test.js
@@ -0,0 +1,129 @@
+/* v8 — pictograms in the patient's questionnaires, and the accessibility work that came with them.
+   The rule under test: a picture is decoration for words that say the same. Take every picture away and the questionnaire reads,
+   sounds and works exactly as before. So the checks are about what the pictures must NOT change (names of controls, spoken text,
+   width of the page) as much as about their being there. */
+const { chromium } = require('playwright');
+const path = require('path');
+const AXE = require.resolve('axe-core/axe.min.js');
+const URL0 = 'file://' + path.resolve(__dirname, '..', 'dist', 'Index.html');
+const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'wcag2aaa', 'best-practice'];
+(async () => {
+  const browser = await chromium.launch(); let n = 0, fails = 0; const errors = [];
+  const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail).slice(0, 600))); };
+  const open = async (q, vp, ctxOpts) => { const ctx = await browser.newContext({ viewport: vp || { width: 390, height: 844 }, ...(ctxOpts || {}) }); const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(e.message)); await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await pg.goto(URL0 + q); await pg.waitForFunction(() => window.AnesEMR && window.AnesEMR.v8); await pg.waitForTimeout(150); return pg; };
+  const start = async (pg, yob) => { await pg.fill('#pt-yob', yob || '1998'); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(150); };
+  const sec = async (pg, i, ans) => { await pg.evaluate(([i, ans]) => { const A = window.AnesEMR, P = A.v5.pt(); Object.assign(P.ans, ans || {}); P.step = 'sec'; P.i = i; P.miss = []; A.v5.ptRender(); }, [i, ans || {}]); await pg.waitForTimeout(120); };
+  const axe = async pg => { if (!(await pg.evaluate(() => !!window.axe))) await pg.addScriptTag({ path: AXE }); return pg.evaluate(async tags => (await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, n: x.nodes.length, at: x.nodes.slice(0, 2).map(y => y.target.join(' ').slice(0, 60)) })), TAGS); };
+  /* answers that open every follow-on question */
+  const ALL = { dz: ['ht', 'dm', 'heart', 'stroke', 'asthma', 'copd', 'kidney', 'thyroid', 'seizure', 'other'], hrt: ['mi'], stairs: 'no', snore: 'yes', medGrp: ['herb'], allergy: 'yes', prevAnes: 'yes' };
+
+  /* ---------- the tables ---------- */
+  const pg = await open('?q=PIC8A&p=P7&l=en'); await start(pg);
+  const tb = await pg.evaluate(() => { const A = window.AnesEMR, V = A.v8, qs = [...A.v4.PQ.flatMap(s => s.q.map(q => ({ ...q, sec: s.id }))), ...A.v6.FU_ALL.map(q => ({ ...q, sec: q.sec.id }))];
+    const secs = [...new Set(qs.map(q => q.sec))], has = k => !!k && V.ppicBody(k).length > 20, opts = q => (q.o || []).map(o => o.v);
+    return { nq: qs.length, noPic: qs.filter(q => !has(V.PQ_PIC[q.k])).map(q => q.k), noSec: secs.filter(s => !has(V.PQ_SEC_PIC[s])), extraQ: Object.keys(V.PQ_PIC).filter(k => !qs.some(q => q.k === k)),
+      dasi: V.DASI_PIC.length === A.kb.DASI_ITEMS.length && V.DASI_PIC.every(has),
+      optBad: Object.entries(V.PQ_OPT_PIC).flatMap(([k, m]) => { const q = qs.find(x => x.k === k); if (!q) return [k + ': no such question']; const o = opts(q); return [...o.filter(v => !has(m[v])).map(v => `${k}.${v}: no picture`), ...Object.keys(m).filter(v => !o.includes(v)).map(v => `${k}.${v}: no such answer`)]; }),
+      ticks: Object.values(V.PQ_OPT_PIC).flatMap(m => Object.values(m)).filter(x => x === 'check' || x === 'x'), ynPics: qs.filter(q => q.t === 'yn' && V.PQ_OPT_PIC[q.k]).map(q => q.k),
+      names: V.names().length, drawn: V.names().every(k => /^(<(path|circle|rect|ellipse)[^>]*\/>)+$/.test(V.PPIC[k])), noText: V.names().every(k => !/<text|<title|<image|href|url\(/.test(V.PPIC[k])),
+      tidy: V.names().filter(k => /\.\d00\b|NaN|undefined/.test(V.PPIC[k])) }; });
+  check(`every one of the ${tb.nq} questions of both questionnaires has a picture, and every part has one`, tb.nq >= 60 && tb.noPic.length === 0 && tb.noSec.length === 0 && tb.extraQ.length === 0, tb);
+  check('every activity of the activity list has a picture (12)', tb.dasi);
+  check('lists of answers: a picture for every answer of the list, none left over, none for an answer that does not exist', tb.optBad.length === 0, tb.optBad);
+  check('no tick or cross is ever the picture of an answer, and yes / no questions have no answer pictures (a tick beside "yes" would read as "chosen")', tb.ticks.length === 0 && tb.ynPics.length === 0, [tb.ticks, tb.ynPics]);
+  check(`the ${tb.names} new pictograms are plain line drawings: shapes only, no text, no outside file`, tb.names >= 55 && tb.drawn && tb.noText && tb.tidy.length === 0, tb.tidy);
+
+  /* ---------- on the page ---------- */
+  const nsec = await pg.evaluate(() => window.AnesEMR.v4.PQ.filter(s => !s.w).length);
+  let items = 0, bad = [], optPics = 0;
+  for (let i = 0; i < nsec; i++) {
+    await sec(pg, i, ALL);
+    const r = await pg.evaluate(() => { const A = window.AnesEMR, P = A.v5.pt(), out = { items: 0, bad: [], opt: 0 };
+      document.querySelectorAll('.pq-item').forEach(it => { out.items++; const k = it.dataset.q, pics = it.querySelectorAll(':scope > .pq-h > .pp-ic');
+        if (pics.length !== 1 || pics[0].getAttribute('aria-hidden') !== 'true' || !pics[0].querySelector('svg')) out.bad.push(k + ': question picture');
+        if (it.querySelectorAll('.pp-ic:not([aria-hidden="true"]), .pp-ic [tabindex], .pp-ic a, .pp-ic button, .pp-ic title').length) out.bad.push(k + ': a picture is exposed or focusable');
+        const os = [...it.querySelectorAll(':scope > .pq-opts > .pq-o')], withPic = os.filter(o => o.querySelector('.pp-o')).length; out.opt += withPic;
+        if (withPic && withPic !== os.length) out.bad.push(k + ': some answers have a picture and some do not');
+        /* the name of every control is its words and nothing else */
+        os.forEach(o => { const words = o.querySelector(':scope > span:last-of-type').textContent; if (o.textContent !== words) out.bad.push(k + ': answer text changed'); });
+        const lab = it.querySelector('.pq-q'), q = [...A.v4.PQ.flatMap(s => s.q)].find(x => x.k === k); if (q && !lab.textContent.startsWith(q.l.en.replace(/\{(\w+)\}/g, (m, d) => d))) { /* drug names are filled in — compare the start only */ if (!lab.textContent.startsWith(q.l.en.split('{')[0])) out.bad.push(k + ': question text changed'); } });
+      const st = document.querySelector('.pq-steps'), lis = [...st.children], h1 = document.querySelector('.pt-main h1');
+      out.step = { hidden: st.getAttribute('aria-hidden') === 'true', n: lis.length, now: lis.findIndex(l => l.classList.contains('now')), done: lis.filter(l => l.classList.contains('done')).length, i: P.i, words: /Part \d+ \/ \d+/.test(document.querySelector('.pq-step').textContent) };
+      out.h1 = { pic: !!h1.querySelector('.pp-ic[aria-hidden="true"]'), text: h1.textContent, focus: h1.getAttribute('tabindex') === '-1' }; out.wide = document.documentElement.scrollWidth - innerWidth; return out; });
+    items += r.items; optPics += r.opt; bad.push(...r.bad);
+    if (!(r.step.hidden && r.step.n >= nsec && r.step.now === r.step.i && r.step.done === r.step.i && r.step.words)) bad.push(`part ${i}: the row of parts ${JSON.stringify(r.step)}`);
+    if (!r.h1.pic || !r.h1.focus || r.wide > 0) bad.push(`part ${i}: heading or width ${JSON.stringify(r.h1)} ${r.wide}`);
+  }
+  check(`walking all ${nsec} parts with every follow-on question open (${items} question cards, ${optPics} answer pictures): each card has one hidden picture, lists have all or none, no control's words changed, the row of parts agrees with "Part i / n", nothing is wider than a phone`, items >= 40 && optPics >= 40 && bad.length === 0, bad.slice(0, 6));
+  await sec(pg, 5, ALL);
+  check('the question about the mouth and the neck shows the two drawings of the staff form, hidden from screen readers', await pg.evaluate(() => { const f = document.querySelector('#pq-neck .pq-fig'); return !!f && f.getAttribute('aria-hidden') === 'true' && f.querySelectorAll('svg').length === 2; }));
+  await sec(pg, 2, ALL);
+  check('activity list: a picture before each of the 12 activities; the name of each yes / no pair is still the activity', await pg.evaluate(() => { const rows = [...document.querySelectorAll('.pq-drow')]; return rows.length === 12 && rows.every(r => r.querySelector('.pq-dl > .pp-d[aria-hidden="true"]') && r.getAttribute('aria-labelledby') === r.querySelector('.pq-dl').id && r.querySelector('.pq-dl').textContent.trim().length > 5); }));
+  /* what is read aloud does not mention a picture */
+  const spoken = await pg.evaluate(() => window.AnesEMR.v5.speakPage().map(x => x.t).join(' | '));
+  check('reading the page aloud says the same sentences as before: no picture adds a word', spoken.length > 200 && !/svg|path|undefined|\[object/.test(spoken) && /Heart and exertion/.test(spoken), spoken.slice(0, 120));
+  /* review page */
+  await pg.evaluate(() => { const A = window.AnesEMR, P = A.v5.pt(); P.step = 'review'; A.v5.ptRender(); }); await pg.waitForTimeout(100);
+  check('review page: each part\'s heading carries its picture; the heading text is the part\'s name', await pg.evaluate(() => { const hs = [...document.querySelectorAll('.pq-rev h2')]; return hs.length >= 7 && hs.every(h => h.querySelector('.pp-ic[aria-hidden="true"]') && h.textContent.trim().length > 3); }));
+
+  /* ---------- sizes, contrast, text size ---------- */
+  await sec(pg, 1, ALL);
+  const sz = await pg.evaluate(() => { const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
+    const pairs = [...document.querySelectorAll('.pp-ic')].map(t => { const cs = getComputedStyle(t); let bg = cs.backgroundColor, p = t; while (/rgba\(0, 0, 0, 0\)|transparent/.test(bg) && (p = p.parentElement)) bg = getComputedStyle(p).backgroundColor; return cr(getComputedStyle(t.querySelector('svg')).stroke, bg); });
+    const q = document.querySelector('.pq-h > .pp-ic').getBoundingClientRect(), o = document.querySelector('.pq-o').getBoundingClientRect(), unit = null;
+    return { min: +Math.min(...pairs).toFixed(2), n: pairs.length, q: Math.round(q.width), oH: Math.round(o.height), lh: parseFloat(getComputedStyle(document.querySelector('.pq-o')).lineHeight) / parseFloat(getComputedStyle(document.querySelector('.pq-o')).fontSize) }; });
+  check(`contrast of every picture's lines against its own background: the lowest of ${sz.n} is ${sz.min}:1 (3:1 is asked for a graphic, WCAG 1.4.11; 7:1 is this project's own bar for text)`, sz.n > 30 && sz.min >= 7, sz);
+  check('an answer is still a target of 44 px or more, and answers that wrap have a line spacing of 1.5', sz.oH >= 44 && sz.lh >= 1.49, sz);
+  await pg.click('[data-act="ptSize"][data-d="1"]'); await pg.waitForTimeout(100);
+  const q2 = await pg.evaluate(() => Math.round(document.querySelector('.pq-h > .pp-ic').getBoundingClientRect().width));
+  check('pictures grow with the reader\'s text size', q2 > sz.q, [sz.q, q2]);
+  await sec(pg, 0, {});
+  check('the unit beside a number field (kg, cm) meets 7:1', await pg.evaluate(() => { const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const u = document.querySelector('#pq-bw .unit span'); return (1.05) / (lum(getComputedStyle(u).color) + 0.05) >= 7; }));
+  await pg.close();
+
+  /* ---------- very large text on the narrowest phone: words first ---------- */
+  const nar = await open('?q=PIC8B&p=P7&l=km', { width: 320, height: 700 }); await start(nar);
+  for (let i = 0; i < 6; i++) await nar.click('[data-act="ptSize"][data-d="1"]', { timeout: 300 }).catch(() => {});
+  await sec(nar, 4, ALL);
+  const big = await nar.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, optShown: [...document.querySelectorAll('.pp-o')].filter(e => getComputedStyle(e).display !== 'none').length, qShown: [...document.querySelectorAll('.pq-h > .pp-ic')].filter(e => getComputedStyle(e).display !== 'none').length, scale: document.querySelector('#pt-sizev').textContent, steps: Math.round(document.querySelector('.pq-steps').getBoundingClientRect().width) }));
+  check('320 px at the largest text size, Khmer, the medicines page: the pictures step aside and the page is not wider than the screen', big.wide <= 0 && big.optShown === 0 && big.qShown === 0 && big.steps <= 320, big);
+  await nar.close();
+  const nar2 = await open('?q=PIC8C&p=P7&l=th', { width: 320, height: 700 }); await start(nar2); await sec(nar2, 1, ALL);
+  check('320 px at the ordinary text size: all pictures are shown and the page fits', await nar2.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.pp-o, .pq-h > .pp-ic')].every(e => getComputedStyle(e).display !== 'none') && document.querySelectorAll('.pp-o').length > 15));
+  await nar2.close();
+
+  /* ---------- keyboard: the whole answer comes into view with its focus ring ---------- */
+  const kb = await open('?q=PIC8D&p=P7&l=en'); await start(kb); await sec(kb, 1, ALL);
+  const stops = []; for (let i = 0; i < 70; i++) { await kb.keyboard.press('Tab'); const r = await kb.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const t = e.closest('label.pq-o') || e, b = t.getBoundingClientRect(), top = document.elementFromPoint(b.left + b.width / 2, Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2))); return { id: e.id || e.className, inView: b.top >= 0 && b.bottom <= innerHeight, covered: !(top && (t.contains(top) || top.contains(t))), pic: !!e.closest('.pp-ic') }; }); if (!r) break; stops.push(r); }
+  check(`keyboard: ${stops.length} stops on the page, each one wholly in view and not covered when it has focus (WCAG 2.4.11 / 2.4.12); no picture is a stop`, stops.length > 25 && stops.every(s => s.inView && !s.covered && !s.pic), stops.filter(s => !s.inView || s.covered).slice(0, 4));
+  await kb.close();
+
+  /* ---------- forced colours (Windows high contrast) and "more contrast" ---------- */
+  const fc = await open('?q=PIC8E&p=P7&l=th', null, { forcedColors: 'active' }); await start(fc); await sec(fc, 1, { dz: ['dm'] });
+  const f = await fc.evaluate(() => { const g = (s, p) => getComputedStyle(document.querySelector(s))[p]; const on = document.querySelector('.pq-o.on .pp-o'), svg = on.querySelector('svg');
+    return { border: parseFloat(g('.pq-h > .pp-ic', 'borderTopWidth')), onBg: getComputedStyle(on).backgroundColor, onInk: getComputedStyle(svg).stroke, now: parseFloat(g('.pq-steps li.now .pp-s', 'borderTopWidth')), doneBg: g('.pq-steps li.done .pp-s', 'backgroundColor'), doneInk: getComputedStyle(document.querySelector('.pq-steps li.done svg')).stroke }; });
+  check('forced colours: every picture keeps an outline, a chosen answer\'s picture stays visible (ink differs from its background), the present part has a thick ring and an answered part is filled', f.border >= 1 && f.onBg !== f.onInk && f.now >= 3 && f.doneBg !== f.doneInk, f);
+  await fc.close();
+  const mc = await open('?q=PIC8F&p=P7&l=th', null, { contrast: 'more' }).catch(() => null);
+  if (mc) { await start(mc); await sec(mc, 1, {}); check('a reader who asks for more contrast gets darker outlines around answers', await mc.evaluate(() => getComputedStyle(document.querySelector('.pq-o')).borderTopColor === 'rgb(23, 38, 43)')); await mc.close(); }
+
+  /* ---------- the checker: A, AA, AAA and best practice, on every step ---------- */
+  for (const [lang, vp, grow] of [['th', { width: 390, height: 844 }, 0], ['en', { width: 1280, height: 900 }, 0], ['my', { width: 320, height: 700 }, 6]]) {
+    const a = await open(`?q=PIC8${lang.toUpperCase()}&p=P7&l=${lang}`, vp); const found = [];
+    found.push(...(await axe(a)).map(v => ({ page: 'identity', ...v }))); await start(a);
+    for (let i = 0; i < grow; i++) await a.click('[data-act="ptSize"][data-d="1"]', { timeout: 300 }).catch(() => {});
+    for (let i = 0; i < nsec; i++) { await sec(a, i, ALL); found.push(...(await axe(a)).map(v => ({ page: 'part ' + i, ...v }))); }
+    await a.evaluate(() => { const A = window.AnesEMR, P = A.v5.pt(); P.step = 'review'; A.v5.ptRender(); }); await a.waitForTimeout(100); found.push(...(await axe(a)).map(v => ({ page: 'review', ...v })));
+    check(`[${lang} ${vp.width}px${grow ? ', largest text' : ''}] axe-core at WCAG 2.2 A + AA + AAA and best practice: no finding on the identity page, the ${nsec} parts and the review page (every part of the page is in a landmark)`, found.length === 0, found.slice(0, 4));
+    await a.close();
+  }
+  /* the follow-up after surgery uses the same pictures */
+  const fu = await open('?q=PIC8FU&p=P7&f=1sbg&l=th'); const fv0 = await axe(fu); await start(fu);
+  const fr = await fu.evaluate(() => { const it = [...document.querySelectorAll('.pq-item')]; const pain = [...document.querySelectorAll('#pq-fPain .pq-o')]; return { n: it.length, pics: it.every(i => i.querySelector(':scope > .pq-h > .pp-ic[aria-hidden="true"]')), faces: pain.length === 4 && pain.every(o => o.querySelector('.pp-o')), ynNone: document.querySelectorAll('#pq-fFever .pp-o').length === 0, wide: document.documentElement.scrollWidth - innerWidth }; });
+  const fv = await axe(fu);
+  check('follow-up after surgery: every question has its picture, the four pain answers each have a face, yes / no answers have none; the checker finds nothing', fr.n >= 7 && fr.pics && fr.faces && fr.ynNone && fr.wide <= 0 && fv0.length === 0 && fv.length === 0, [fr, fv0, fv]);
+  await fu.close();
+
+  check('no page errors', errors.length === 0, errors.slice(0, 3));
+  await browser.close(); console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
+})();
diff --git a/tests/wordwrap.test.js b/tests/wordwrap.test.js
index 2fb1117..1f82ea9 100644
--- a/tests/wordwrap.test.js
+++ b/tests/wordwrap.test.js
@@ -63,7 +63,7 @@ const RUNS = [['en', 390], ['en', 320], ['th', 390], ['th', 320], ['es', 390], [
   { const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 } }), pg = await ctx.newPage(); await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
     await pg.goto(`${URL0}?q=WRAP03&p=P60&f=1sbg&l=en`); await pg.waitForFunction(() => window.AnesEMR && document.querySelector('#pt-yob')); await pg.fill('#pt-yob', '1986'); await pg.click('[data-act="ptVerify"]'); await pg.waitForTimeout(150);
     const t = await pg.evaluate(() => { const g = document.querySelector('.pq-item[data-q="fPain"] .pq-opts'), o = [...g.querySelectorAll('.pq-o')].map(x => Math.round(x.getBoundingClientRect().top)); return { n: o.length, rows: new Set(o).size, ow: g.style.getPropertyValue('--ow'), wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
-    check('[en 820px] on a tablet the four pain answers share rows (two columns), nothing wider than the screen', t.n === 4 && t.rows === 2 && /em$/.test(t.ow) && !t.wide, t);
+    check('[en 820px] on a tablet the four pain answers stand in whole rows (two columns, or one per line since v8 gave each answer a face), nothing wider than the screen', t.n === 4 && (t.rows === 2 || t.rows === 4) && /em$/.test(t.ow) && !t.wide, t);
     await ctx.close(); }
   check('no page errors', errors.length === 0, errors.slice(0, 5));
   await browser.close();

```
