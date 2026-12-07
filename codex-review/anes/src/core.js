/* ===== Core: state, i18n, utilities ===== */
const S = {
  lang: 'th',
  plang: null,  // v5: the patient's language while the patient questionnaire is open (never saved with the staff preferences)
  guide: true,
  role: 'staff',
  user: null,   // signed-in user (v4)
  sys: null,    // system chosen after sign-in (v4)
  route: { v: 'dash', p: {} },
  db: null,
  daShown: {},
  navOpen: false
};
try { const p = JSON.parse(localStorage.getItem('anesemr.prefs') || '{}'); Object.assign(S, { lang: p.lang || S.lang, guide: p.guide ?? S.guide, _uid: p.uid || null, _sys: p.sys || null }); } catch (e) {}
function savePrefs() { try { localStorage.setItem('anesemr.prefs', JSON.stringify({ lang: S.lang, guide: S.guide, uid: S.user ? S.user.u : null, sys: S.sys || null })); } catch (e) {} }

const ROLES = {
  staff: { th: 'วิสัญญีแพทย์', en: 'Anesthesiologist', user: L('พญ.ศิริพร กิตติคุณ', 'Dr. Siriporn Kittikhun'), anes: true, senior: true },
  resident: { th: 'แพทย์ประจำบ้าน', en: 'Resident', user: L('พญ.ณิชา วัฒนกุล (R2)', 'Dr. Nicha Wattanakul (R2)'), anes: true },
  cnra: { th: 'วิสัญญีพยาบาล', en: 'Nurse anesthetist', user: L('คุณจันทร์เพ็ญ ทองดี (วพ.)', 'Chanpen Thongdee, CRNA'), anes: true, senior: true },
  student: { th: 'นักเรียนวิสัญญีพยาบาล', en: 'Student nurse anesthetist', user: L('นวพ.ปวีณา ใจงาม', 'Paweena Jaingam (student)'), anes: true },
  surgeon: { th: 'ศัลยแพทย์', en: 'Surgeon', user: L('นพ.ชัยวัฒน์ รุ่งเรือง', 'Dr. Chaiwat Rungruang'), anes: false }
};
const me = () => S.user ? tx(S.user.name) : tx(ROLES[S.role].user);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tx = o => o == null ? '' : (typeof o === 'string' || typeof o === 'number') ? String(o) : (o[S.plang || S.lang] ?? o.en ?? o.th ?? '');
const T = (th, en) => (S.plang || S.lang) === 'th' ? th : en;
const opt = o => typeof o === 'string' ? { v: o, l: o } : { v: o.v, l: o.l ? tx(o.l) : tx(o) };
const optLabel = (list, v) => { const f = (list || []).map(opt).find(o => o.v === v); return f ? f.l : (v ?? ''); };
const isEmpty = v => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const pad = n => String(n).padStart(2, '0');
const uid = (p = 'x') => p + Math.random().toString(36).slice(2, 8);

/* ---- dates ---- */
const NOW = new Date();
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const nowHM = () => hm(new Date());
const addMin = (d, m) => new Date(d.getTime() + m * 60000);
const addDay = (d, n) => new Date(d.getTime() + n * 864e5);
const TODAY = ymd(NOW);
const TH_MONTH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const EN_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmtDate(s) {
  if (!s) return '';
  const [y, m, d] = s.split('-').map(Number);
  if (!y) return s;
  return S.lang === 'th' ? `${d} ${TH_MONTH[m - 1]} ${y + 543}` : `${d} ${EN_MONTH[m - 1]} ${y}`;
}
function ageYMD(dob, ref = NOW) {
  const b = new Date(dob + 'T00:00:00');
  let y = ref.getFullYear() - b.getFullYear(), m = ref.getMonth() - b.getMonth(), d = ref.getDate() - b.getDate();
  if (d < 0) { m--; d += new Date(ref.getFullYear(), ref.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d };
}
function ageText(dob) {
  const a = ageYMD(dob);
  return S.lang === 'th' ? `${a.y} ปี ${a.m} เดือน ${a.d} วัน` : `${a.y} y ${a.m} m ${a.d} d`;
}
function minsBetween(a, b) {
  if (!a || !b) return null;
  const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number);
  let x = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (x < 0) x += 1440;
  return x;
}
const hmDur = m => m == null ? '—' : `${Math.floor(m / 60)}:${pad(m % 60)} ${T('ชม.', 'h')}`;
const beYear = (d = NOW) => (d.getFullYear() + 543) % 100;

/* ---- tiny toast & modal ---- */
function toast(msg, tone = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + tone;
  el.setAttribute('role', 'status');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3000);
}
function modal({ title, body, tone = '', actions = [] }) {
  const wrap = $('#modal');
  wrap.innerHTML = `<div class="m-back" data-mclose></div>
    <div class="m-box ${tone}" role="dialog" aria-modal="true" aria-labelledby="m-title">
      <h2 id="m-title">${title}</h2>
      <div class="m-body">${body}</div>
      <div class="m-act">${(actions.length ? actions : [{ label: T('ปิด', 'Close') }]).map((a, i) => `<button class="btn ${a.kind || (i === actions.length - 1 ? 'pri' : '')}" data-mi="${i}">${a.label}</button>`).join('')}</div>
    </div>`;
  wrap.hidden = false;
  wrap._acts = actions;
  setTimeout(() => { const b = $('.m-act .btn:last-child', wrap); b && b.focus(); }, 30);
}
/* v5: a questionnaire that arrived while a dialog was open redraws the page once the dialog closes */
function closeModal() {
  const w = $('#modal'); w.hidden = true; w.innerHTML = '';
  if (S.pendingRender) { S.pendingRender = false; if (typeof MODE !== 'undefined' && MODE === 'staff' && S.user) { S.keepScroll = true; render(); } }
}

/* =====================================================================
   Schema-driven form engine
   field: { k, t, l, h, o, req, w(rec,ctx), unit, now, d(sub-fields), cols, get, set, f }
   types: text area num date time radio select checks yn table calc info html sub row score
   ===================================================================== */
const FI = {};
let fiSeq = 0;

function formHTML(schema, rec, ctx, o = {}) {
  const id = o.id || ('f' + (++fiSeq));
  const fi = FI[id] = { id, schema, rec, ctx, ro: !!o.ro, onChange: o.onChange, fmap: {} };
  const walk = fs => fs.forEach(f => { if (f.k) fi.fmap[f.k] = f; if (f.f && Array.isArray(f.f)) walk(f.f); if (f.d) walk(f.d); });
  schema.sections.forEach(s => walk(s.f));
  return `<div class="form${fi.ro ? ' ro' : ''}" data-form="${id}">${schema.sections.filter(s => !s.w || s.w(rec, ctx)).map(s => secHTML(fi, s)).join('')}</div>`;
}

function secHTML(fi, s) {
  const prog = fi.ro ? null : secProgress(fi, s);
  return `<section class="sec" id="sec-${fi.id}-${s.id}" data-sec="${s.id}">
    <header class="sec-h"><h3>${SEC_ICON[s.id] ? ico(SEC_ICON[s.id]) : ''}${tx(s.title)}</h3>${s.src ? `<span class="src">${tx(s.src)}</span>` : ''}${prog && prog.total ? `<span class="sec-count" title="${T('กรอกแล้ว', 'Filled')}">${prog.filled}/${prog.total}</span>` : ''}</header>
    ${S.guide && s.intro && !fi.ro ? `<p class="sec-intro">${tx(s.intro)}</p>` : ''}
    <div class="fields">${s.f.map(f => fieldHTML(fi, f)).join('')}</div>
  </section>`;
}

function getV(fi, f) { return f.get ? f.get(fi.rec, fi.ctx) : fi.rec[f.k]; }
function setV(fi, f, v) { if (f.set) f.set(fi.rec, fi.ctx, v); else fi.rec[f.k] = v; }
const visible = (fi, f) => !f.w || f.w(fi.rec, fi.ctx);

function fieldHTML(fi, f) {
  if (!visible(fi, f)) return '';
  if (f.t === 'sub') return `<h4 class="sub-h">${tx(f.l)}</h4>${S.guide && f.h && !fi.ro ? `<p class="help">${tx(f.h)}</p>` : ''}`;
  if (f.t === 'row') return `<div class="frow">${f.f.map(x => fieldHTML(fi, x)).join('')}</div>`;
  if (f.t === 'note') return S.guide && !fi.ro ? `<div class="gnote">${tx(f.l)}</div>` : '';
  const v = getV(fi, f);
  const lab = f.l ? `<label class="fl" ${f.k ? `for="${fi.id}-${f.k}"` : ''}>${tx(f.l)}${f.req && !fi.ro ? ' <span class="req" aria-label="required">*</span>' : ''}${f.src ? ` <span class="src">${tx(f.src)}</span>` : ''}</label>` : '';
  const help = S.guide && f.h && !fi.ro ? `<p class="help">${tx(f.h)}</p>` : '';
  const ctl = fi.ro ? roHTML(fi, f, v) : ctlHTML(fi, f, v);
  const wide = ['table', 'checks', 'score', 'html', 'pics'].includes(f.t) || f.wide;
  return `<div class="fld${wide ? ' wide' : ''}${f.cls ? ' ' + f.cls : ''}" data-fk="${f.k || ''}">${lab}<div class="fc">${ctl}${help}</div></div>`;
}

function ctlHTML(fi, f, v0) {
  let v = v0;
  const id = `${fi.id}-${f.k}`;
  const ph = f.ph ? ` placeholder="${esc(tx(f.ph))}"` : '';
  switch (f.t) {
    case 'text': return `<input class="in" id="${id}" data-k="${f.k}" value="${esc(v)}"${ph}${f.list ? ` list="dl-${f.list}"` : ''} autocomplete="off">`;
    case 'area': return `<textarea class="in" id="${id}" data-k="${f.k}" rows="${f.rows || 3}"${ph}>${esc(v)}</textarea>`;
    case 'num': return `<span class="unit"><input class="in num" id="${id}" data-k="${f.k}" type="number" inputmode="decimal" step="any" value="${esc(v)}"${ph}>${f.unit ? `<span>${tx(f.unit)}</span>` : ''}</span>`;
    case 'date': return `<input class="in" id="${id}" data-k="${f.k}" type="date" value="${esc(v)}">`;
    case 'time': return `<span class="tnow"><input class="in" id="${id}" data-k="${f.k}" type="time" value="${esc(v)}">${f.now !== false ? `<button type="button" class="btn sm ghost" data-now="${f.k}">${T('เวลานี้', 'Now')}</button>` : ''}</span>`;
    case 'select': return `<select class="in" id="${id}" data-k="${f.k}"><option value="">${T('— เลือก —', '— Select —')}</option>${(f.o || []).map(opt).map(o => `<option value="${esc(o.v)}"${o.v === v ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
    case 'radio': {
      if (f.min) {
        const m = f.min(fi.rec, fi.ctx);
        /* forced floor = ASA-approved examples only (m.asaMin); the app's own rules are advisory */
        const hard = m.asaMin != null ? m.asaMin : m.min, warn = m.warn || [];
        if (hard > 1 && !isEmpty(v) && +v < hard) { setV(fi, f, String(hard)); v = String(hard); }
        const dis = new Set((f.o || []).map(opt).filter(o => +o.v < hard).map(o => o.v));
        const li = w => `<li><span class="pill">≥ ${w.min}</span> ${esc(w.p)}${w.local ? ` <span class="pill">${T('เกณฑ์ของระบบ ไม่บังคับ', 'app rule, advisory')}</span>` : ''}${w.ex && w.ex.toLowerCase() !== String(w.p).toLowerCase() ? ` <span class="muted">— ${w.local ? T('หมายเหตุ', 'Note') : T('ตัวอย่าง ASA', 'ASA example')}: ${esc(w.ex)}</span>` : ''}</li>`;
        const head = hard > 1 ? `<b>${T(`ASA ต้องไม่ต่ำกว่า ${hard}`, `ASA must be at least ${hard}`)}</b> ${T('ตามรายการปัญหา (ตัวอย่างที่ ASA รับรอง แก้ไข 13 ธ.ค. 2563):', 'from the problem list (ASA-approved examples, amended 13 Dec 2020):')}` : `<b>${T('ข้อสังเกตจากรายการปัญหา', 'Notes from the problem list')}</b>`;
        const soft = m.min > hard ? `<p class="small">${T(`เกณฑ์ของระบบแนะนำ ASA ≥ ${m.min} (ไม่บังคับ วิสัญญีแพทย์เป็นผู้ตัดสิน)`, `App rules suggest ASA ≥ ${m.min} (advisory; the anesthesiologist decides)`)}</p>` : '';
        return segHTML(f.k, f.o, v, dis) + (m.why.length || warn.length ? `<div class="asafloor">${head}<ul>${m.why.map(li).join('')}</ul>${soft}${warn.map(x => `<p class="small bad-t">${esc(x)}</p>`).join('')}</div>` : '') + (f.extra ? f.extra(fi.rec, fi.ctx) : '');
      }
      return segHTML(f.k, f.o, v) + (f.extra ? f.extra(fi.rec, fi.ctx) : '');
    }
    /* a choice made from pictures: o.n = the words shown as the choice's name when the stored value is a code (v7); f.big = larger pictures */
    case 'pics': return `<div class="pics${f.big ? ' big' : ''}" role="radiogroup">${f.o.map(o => `<button type="button" role="radio" aria-checked="${o.v === v}" class="pic${o.v === v ? ' on' : ''}" data-seg data-k="${f.k}" data-v="${esc(o.v)}">${o.svg}<b>${esc(o.n ? tx(o.n) : o.v)}</b><small>${esc(tx(o.d))}</small></button>`).join('')}</div>`;
    case 'yn': {
      const o = f.o || [{ v: 'no', th: f.noL ? tx(f.noL) : 'ไม่มี', en: f.noL ? tx(f.noL) : 'No' }, { v: 'yes', th: f.yesL ? tx(f.yesL) : 'มี', en: f.yesL ? tx(f.yesL) : 'Yes' }];
      return segHTML(f.k, o, v) + (v === (f.dv || 'yes') && f.d ? `<div class="subf">${f.d.map(x => fieldHTML(fi, x)).join('')}</div>` : '');
    }
    case 'checks': {
      const arr = Array.isArray(v) ? v : [];
      if (f.groups) {
        const chip = o => `<button type="button" class="chip${arr.includes(o.v) ? ' on' : ''}" aria-pressed="${arr.includes(o.v)}" data-chip data-k="${f.k}" data-v="${esc(o.v)}">${esc(o.l)}</button>`;
        return `<input class="in chipfilter" type="search" placeholder="${T('พิมพ์เพื่อค้นหาในรายการ...', 'Type to filter this list...')}" aria-label="${T('ค้นหา', 'Filter')}"><div class="cgroups">${f.groups.map(g => `<div class="cgrp"><p class="cgrp-h">${tx(g.l)}<span>${g.o.filter(x => arr.includes(opt(x).v)).length || ''}</span></p><div class="chips" role="group">${g.o.map(opt).map(chip).join('')}</div></div>`).join('')}${f.other ? `<div class="cgrp"><div class="chips">${chip({ v: 'Other', l: T('อื่น ๆ', 'Other') })}</div></div>` : ''}</div>`
          + (f.other && arr.includes('Other') ? `<input class="in mt" data-k="${f.k}_other" value="${esc(fi.rec[f.k + '_other'])}" placeholder="${T('ระบุ...', 'Specify...')}">` : '');
      }
      const opts = (f.normal ? [{ v: 'Normal', th: 'ปกติ', en: 'Normal' }] : []).concat(f.o || []).concat(f.other ? [{ v: 'Other', th: 'อื่น ๆ', en: 'Other' }] : []);
      return (opts.length > 18 ? `<input class="in chipfilter" type="search" placeholder="${T('พิมพ์เพื่อค้นหาในรายการ...', 'Type to filter this list...')}" aria-label="${T('ค้นหา', 'Filter')}">` : '') + `<div class="chips" role="group">${opts.map(opt).map(o => `<button type="button" class="chip${arr.includes(o.v) ? ' on' : ''}${o.v === 'Normal' ? ' norm' : ''}" aria-pressed="${arr.includes(o.v)}" data-chip data-k="${f.k}" data-v="${esc(o.v)}">${esc(o.l)}</button>`).join('')}</div>`
        + (f.other && arr.includes('Other') ? `<input class="in mt" data-k="${f.k}_other" value="${esc(fi.rec[f.k + '_other'])}" placeholder="${T('ระบุ...', 'Specify...')}">` : '')
        + (f.d ? f.d.filter(x => !x.w || x.w(fi.rec, fi.ctx)).map(x => `<div class="subf">${fieldHTML(fi, x)}</div>`).join('') : '');
    }
    case 'table': return tableHTML(fi, f, Array.isArray(v) ? v : []);
    case 'score': return scoreHTML(fi, f, v || {});
    case 'calc': return `<div class="calc" data-calc="${f.k}">${f.f(fi.rec, fi.ctx)}</div>`;
    case 'info': return `<div class="info">${f.f(fi.rec, fi.ctx)}</div>`;
    case 'html': return f.f(fi, v);
    default: return '';
  }
}

function segHTML(k, opts, v, dis) {
  return `<div class="seg" role="radiogroup">${(opts || []).map(opt).map(o => `<button type="button" role="radio" aria-checked="${o.v === v}" class="${o.v === v ? 'on' : ''}" data-seg data-k="${k}" data-v="${esc(o.v)}"${dis && dis.has(o.v) ? ' disabled title="' + T('ต่ำกว่าเกณฑ์จากรายการปัญหา', 'Below the floor set by the problem list') + '"' : ''}>${esc(o.l)}</button>`).join('')}</div>`;
}

function tableHTML(fi, f, rows) {
  const cols = f.cols;
  const cell = (c, r, i) => {
    const val = r[c.k] ?? '';
    /* v7: every cell control is named for screen readers: column heading + row number (the visible heading is in <thead>, or in td[data-label] on phones) */
    const a = `data-tk="${f.k}" data-ti="${i}" data-tc="${c.k}" aria-label="${esc(tx(c.l))} · ${T('แถวที่', 'row')} ${i + 1}"`;
    if (c.t === 'ro') return `<div class="tcell-ro">${c.f(r, fi) || ''}</div>`;
    if (c.t === 'select' && c.groups) return `<select class="in" ${a}><option value="">${T('— เลือก —', '— Select —')}</option>${c.groups().map(g => `<optgroup label="${esc(tx(g.l))}">${g.o.map(opt).map(o => `<option value="${esc(o.v)}"${o.v === val ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</optgroup>`).join('')}</select>`;
    if (c.t === 'select') { const os = typeof c.o === 'function' ? c.o(r) : (c.o || []); return `<select class="in" ${a}><option value="">—</option>${os.map(opt).map(o => `<option value="${esc(o.v)}"${o.v === val ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}${val && !os.map(opt).some(o => o.v === val) ? `<option selected value="${esc(val)}">${esc(val)}</option>` : ''}</select>`; }
    if (c.t === 'time') return `<input class="in" type="time" ${a} value="${esc(val)}">`;
    if (c.t === 'date') return `<input class="in" type="date" ${a} value="${esc(val)}">`;
    if (c.t === 'num') return `<input class="in num" type="number" step="any" inputmode="decimal" ${a} value="${esc(val)}">`;
    const hl = c.hl && c.hl(val) ? ' hl' : '';
    return `<input class="in${hl}" ${a} value="${esc(val)}"${c.list ? ` list="dl-${c.list}"` : ''}${c.hl ? ' data-hlcheck' : ''} autocomplete="off">`;
  };
  return `<div class="tblwrap"><table class="tbl${f.cards ? ' cardrows' : ''}"><thead><tr>${cols.map(c => `<th style="${c.w ? 'width:' + c.w : ''}">${tx(c.l)}</th>`).join('')}<th class="x"></th></tr></thead>
    <tbody>${rows.length ? rows.map((r, i) => `<tr>${cols.map(c => `<td data-label="${esc(tx(c.l))}">${cell(c, r, i)}</td>`).join('')}<td class="x"><button type="button" class="icon-btn" data-tdel="${f.k}" data-ti="${i}" aria-label="${T('ลบแถว', 'Remove row')}">×</button></td></tr>`).join('')
      : `<tr class="empty"><td colspan="${cols.length + 1}">${tx(f.empty) || T('ยังไม่มีข้อมูล', 'No rows yet')}</td></tr>`}</tbody></table></div>
    <button type="button" class="btn sm ghost" data-tadd="${f.k}">+ ${tx(f.addL) || T('เพิ่มแถว', 'Add row')}</button>`;
}

function scoreTotal(f, v) { return f.items.reduce((s, it) => s + (v && v[it.k] != null ? +v[it.k] : 0), 0); }
function scoreDone(f, v) { return !!v && f.items.every(it => v[it.k] != null); }
function scoreHTML(fi, f, v) {
  const tot = scoreTotal(f, v), done = scoreDone(f, v);
  const ip = f.interp ? f.interp(tot, done, v) : null;
  return `<div class="score">${f.items.map(it => `<div class="sc-row"><span class="sc-l">${tx(it.l)}</span><div class="seg sc">${it.o.map(o => `<button type="button" class="${v[it.k] != null && +v[it.k] === o.p ? 'on' : ''}" aria-pressed="${v[it.k] != null && +v[it.k] === o.p}" data-score="${f.k}" data-item="${it.k}" data-p="${o.p}">${esc(tx(o.l))}${f.hidePts ? '' : ` <b>${o.p}</b>`}</button>`).join('')}</div></div>`).join('')}
    <div class="sc-tot"><span>${T('รวม', 'Total')} <b>${tot}</b>${f.max ? ` / ${f.max}` : ''}</span>${ip ? `<span class="pill ${ip.tone || ''}">${ip.txt}</span>` : ''}</div>${typeof sc7FigHTML === 'function' ? sc7FigHTML(f, v, tot, done, ip) : ''}</div>`;
}

function roHTML(fi, f, v) {
  const dash = '<span class="muted">—</span>';
  switch (f.t) {
    case 'calc': return `<div class="calc">${f.f(fi.rec, fi.ctx)}</div>`;
    case 'info': return `<div class="info">${f.f(fi.rec, fi.ctx)}</div>`;
    case 'html': return f.ro ? f.ro(fi, v) : f.f(fi, v);
    case 'pics': { const o = (f.o || []).find(x => x.v === v); return o ? `<span class="pic on ro">${o.svg}<b>${esc(o.n ? tx(o.n) : o.v)}</b><small>${esc(tx(o.d))}</small></span>` : dash; }
    case 'radio': case 'select': return isEmpty(v) ? dash : esc(optLabel(f.o, v)) + (f.extra ? f.extra(fi.rec, fi.ctx) : '');
    case 'yn': { if (isEmpty(v)) return dash; const lab = f.o ? esc(optLabel(f.o, v)) : (v === 'yes' ? T('มี / ใช่', 'Yes') : T('ไม่มี / ไม่ใช่', 'No')); return v === (f.dv || 'yes') ? `<b>${lab}</b>${f.d ? `<div class="subf">${f.d.map(x => fieldHTML(fi, x)).join('')}</div>` : ''}` : lab; }
    case 'checks': {
      const arr = Array.isArray(v) ? v : [];
      if (!arr.length) return dash;
      return `<div class="chips ro">${arr.map(x => `<span class="chip on">${esc(x === 'Other' ? (fi.rec[f.k + '_other'] || T('อื่น ๆ', 'Other')) : x === 'Normal' ? T('ปกติ', 'Normal') : optLabel(f.o || (f.groups ? f.groups.flatMap(g => g.o) : []), x))}</span>`).join('')}</div>` + (f.d ? f.d.filter(x => !x.w || x.w(fi.rec, fi.ctx)).map(x => fieldHTML(fi, x)).join('') : '');
    }
    case 'table': {
      const rows = Array.isArray(v) ? v : [];
      if (!rows.length) return dash;
      return `<div class="tblwrap"><table class="tbl ro"><thead><tr>${f.cols.map(c => `<th>${tx(c.l)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${f.cols.map(c => { if (c.t === 'ro') return `<td data-label="${esc(tx(c.l))}">${c.f(r, fi) || '—'}</td>`; const x = r[c.k]; const s = c.o && typeof c.o !== 'function' ? optLabel(c.o, x) : x; return `<td data-label="${esc(tx(c.l))}" class="${c.hl && c.hl(x) ? 'hl' : ''}">${esc(s) || '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    case 'score': { const val = v || {}; const tot = scoreTotal(f, val); const ip = f.interp ? f.interp(tot, scoreDone(f, val), val) : null; return Object.keys(val).length ? `<b>${tot}</b>${f.max ? ' / ' + f.max : ''} ${ip ? `<span class="pill ${ip.tone || ''}">${ip.txt}</span>` : ''}${typeof sc7FigHTML === 'function' ? sc7FigHTML(f, val, tot, scoreDone(f, val), ip) : ''}` : dash; }
    case 'num': return isEmpty(v) ? dash : `${esc(v)} ${tx(f.unit)}`;
    case 'date': return isEmpty(v) ? dash : fmtDate(v);
    default: return isEmpty(v) ? dash : `<span class="pre">${esc(v)}</span>`;
  }
}

/* ---- progress / validation ---- */
function flatFields(fi, fs) {
  const out = [];
  fs.forEach(f => {
    if (!visible(fi, f)) return;
    if (f.t === 'row') out.push(...flatFields(fi, f.f));
    else if (!['sub', 'calc', 'info', 'note'].includes(f.t) && !(f.t === 'html' && !f.count)) {
      out.push(f);
      if (f.t === 'yn' && getV(fi, f) === (f.dv || 'yes') && f.d) out.push(...flatFields(fi, f.d));
      if (f.t === 'checks' && f.d) out.push(...flatFields(fi, f.d));
    }
  });
  return out;
}
function filled(fi, f) {
  const v = getV(fi, f);
  if (f.t === 'score') return v && scoreDone(f, v);
  if (f.t === 'html' && f.count) return f.count(fi.rec, fi.ctx);
  return !isEmpty(v);
}
function secProgress(fi, s) {
  if (s.w && !s.w(fi.rec, fi.ctx)) return { filled: 0, total: 0, miss: [] };
  const fs = flatFields(fi, s.f);
  const miss = fs.filter(f => (f.req && !filled(fi, f)) || (f.valid && f.valid(fi.rec, fi.ctx)));
  return { filled: fs.filter(f => filled(fi, f)).length, total: fs.length, miss };
}
function formMissing(fi) {
  const out = [];
  fi.schema.sections.forEach(s => secProgress(fi, s).miss.forEach(f => out.push({ s, f })));
  return out;
}
function tocHTML(fi) {
  return `<nav class="toc" aria-label="${T('หัวข้อในแบบฟอร์ม', 'Form sections')}"><p class="toc-h">${T('หัวข้อ', 'Sections')}</p>${fi.schema.sections.filter(s => !s.w || s.w(fi.rec, fi.ctx)).map(s => {
    const p = secProgress(fi, s);
    const st = p.miss.length ? 'miss' : !p.total ? '' : p.filled === p.total ? 'full' : p.filled ? 'part' : '';
    return `<a href="#" data-toc="sec-${fi.id}-${s.id}" class="${st}"><i></i>${tx(s.title)}</a>`;
  }).join('')}</nav>`;
}

function rerenderSec(fi, secEl) {
  const s = fi.schema.sections.find(x => x.id === secEl.dataset.sec);
  if (!s) return;
  const y = window.scrollY;
  secEl.outerHTML = secHTML(fi, s);
  window.scrollTo(0, y);
  afterChange(fi, s.id);
}
function rerenderForm(fi) {
  const el = $(`[data-form="${fi.id}"]`);
  if (!el) return;
  const y = window.scrollY;
  el.outerHTML = formHTML(fi.schema, fi.rec, fi.ctx, { id: fi.id, ro: fi.ro, onChange: fi.onChange });
  window.scrollTo(0, y);
  afterChange(FI[fi.id]);
}
function refreshCalcs(fi) {
  const root = $(`[data-form="${fi.id}"]`);
  if (!root) return;
  $$('[data-calc]', root).forEach(el => { const f = fi.fmap[el.dataset.calc]; if (f) el.innerHTML = f.f(fi.rec, fi.ctx); });
}
let reacting = false;
function afterChange(fi, srcSec) {
  if (!reacting) {
    reacting = true;
    fi.schema.sections.filter(s => s.reactive && s.id !== srcSec).forEach(s => { const el = $(`[data-form="${fi.id}"] [data-sec="${s.id}"]`); if (el) { el.outerHTML = secHTML(fi, s); } });
    reacting = false;
  }
  const t = $('#toc-slot');
  if (t && t.dataset.for === fi.id) t.innerHTML = tocHTML(fi);
  $$(`[data-form="${fi.id}"] .sec`).forEach(secEl => {
    const s = fi.schema.sections.find(x => x.id === secEl.dataset.sec);
    const c = $('.sec-count', secEl); if (c && s) { const p = secProgress(fi, s); c.textContent = `${p.filled}/${p.total}`; }
  });
  refreshCalcs(fi);
  fi.onChange && fi.onChange(fi);
}

/* ---- delegated events ---- */
function fiOf(el) { const r = el.closest('[data-form]'); return r ? FI[r.dataset.form] : null; }

document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-mclose]')) { closeModal(); return; }
  const mi = t.closest('[data-mi]');
  if (mi) { const a = ($('#modal')._acts || [])[+mi.dataset.mi]; const keep = a && a.fn && a.fn() === false; if (!keep) closeModal(); return; }

  const go = t.closest('[data-go]');
  if (go) { e.preventDefault(); const p = { ...go.dataset }; delete p.go; go_(go.dataset.go, p); return; }
  const toc = t.closest('[data-toc]');
  if (toc) { e.preventDefault(); const s = document.getElementById(toc.dataset.toc); if (s) { s.scrollIntoView({ behavior: 'smooth', block: 'start' }); s.classList.add('flash'); setTimeout(() => s.classList.remove('flash'), 1200); } return; }

  const b = t.closest('[data-seg],[data-chip],[data-tadd],[data-tdel],[data-now],[data-score],[data-act]');
  if (!b) return;
  if (b.dataset.act) { const fn = ACTS[b.dataset.act]; fn && fn(b, e); return; }
  const fi = fiOf(b); if (!fi || fi.ro) return;
  const secEl = b.closest('[data-sec]');
  const k = b.dataset.k;
  if (b.hasAttribute('data-seg')) {
    const f = fi.fmap[k];
    const cur = getV(fi, f);
    const nv = cur === b.dataset.v && !f.req ? '' : b.dataset.v;
    setV(fi, f, nv);
    f.onSet && f.onSet(nv, fi);
  } else if (b.hasAttribute('data-chip')) {
    const f = fi.fmap[k];
    let arr = Array.isArray(getV(fi, f)) ? [...getV(fi, f)] : [];
    const v = b.dataset.v;
    if (arr.includes(v)) arr = arr.filter(x => x !== v);
    else { if (v === 'Normal' || v === 'None') arr = []; else arr = arr.filter(x => x !== 'Normal' && x !== 'None'); if (f.single) arr = []; arr.push(v); }
    setV(fi, f, arr);
    f.onSet && f.onSet(arr, fi);
  } else if (b.dataset.tadd) {
    const f = fi.fmap[b.dataset.tadd];
    const arr = Array.isArray(getV(fi, f)) ? getV(fi, f) : [];
    arr.push(f.newRow ? f.newRow(fi) : {});
    setV(fi, f, arr);
  } else if (b.dataset.tdel) {
    const f = fi.fmap[b.dataset.tdel];
    getV(fi, f).splice(+b.dataset.ti, 1);
  } else if (b.dataset.now) {
    const f = fi.fmap[b.dataset.now];
    setV(fi, f, nowHM());
    f.onSet && f.onSet(getV(fi, f), fi);
  } else if (b.dataset.score) {
    const f = fi.fmap[b.dataset.score];
    const v = { ...(getV(fi, f) || {}) };
    if (v[b.dataset.item] === +b.dataset.p) delete v[b.dataset.item]; else v[b.dataset.item] = +b.dataset.p;
    setV(fi, f, v);
    f.onSet && f.onSet(v, fi);
  }
  markDirty();
  if (secEl) rerenderSec(fi, secEl);
});

document.addEventListener('input', e => {
  const el = e.target;
  if (el.classList.contains('chipfilter')) {
    const q = el.value.trim().toLowerCase();
    $$('.chip', el.nextElementSibling).forEach(c => { c.hidden = !!q && !c.classList.contains('on') && !c.textContent.toLowerCase().includes(q); });
    return;
  }
  const fi = fiOf(el); if (!fi || fi.ro) return;
  if (el.dataset.tk) {
    const f = fi.fmap[el.dataset.tk];
    const rows = getV(fi, f);
    rows[+el.dataset.ti][el.dataset.tc] = el.value;
    const col = f.cols.find(c => c.k === el.dataset.tc);
    if (col && col.onSet) col.onSet(rows[+el.dataset.ti], el.value, fi);
    if (el.hasAttribute('data-hlcheck')) { const c = f.cols.find(c => c.k === el.dataset.tc); el.classList.toggle('hl', !!(c && c.hl && c.hl(el.value))); }
    f.onSet && f.onSet(rows, fi);
  } else if (el.dataset.k) {
    const f = fi.fmap[el.dataset.k];
    if (f) setV(fi, f, el.value); else fi.rec[el.dataset.k] = el.value;
    f && f.onSet && f.onSet(el.value, fi);
  } else return;
  markDirty();
  refreshCalcs(fi);
  fi.onChange && fi.onChange(fi);
});

document.addEventListener('change', e => {
  const el = e.target;
  if (el.tagName !== 'SELECT' && !['date', 'time', 'number'].includes(el.type)) return;
  const fi = fiOf(el); if (!fi || fi.ro) return;
  if (el.type === 'number') { const sec = el.closest('[data-sec]'); afterChange(fi, sec ? sec.dataset.sec : null); return; }
  if (el.dataset.k && el.tagName === 'SELECT') { const sec = el.closest('[data-sec]'); if (sec) rerenderSec(fi, sec); }
  else if (el.dataset.tk && el.tagName === 'SELECT') { const f = fi.fmap[el.dataset.tk]; const col = f && f.cols.find(c => c.k === el.dataset.tc); const sec = el.closest('[data-sec]'); if (col && col.rerender && sec) rerenderSec(fi, sec); else afterChange(fi); }
  else afterChange(fi);
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
});

let dirty = false;
function markDirty() { dirty = true; const s = $('#savestate'); if (s) { s.textContent = T('ยังไม่บันทึก', 'Unsaved changes'); s.className = 'savestate dirty'; } }
function markSaved() { dirty = false; const s = $('#savestate'); if (s) { s.textContent = T('บันทึกแล้ว ', 'Saved ') + nowHM(); s.className = 'savestate'; } }

const ACTS = {};
