/* ===== App shell, routing & actions ===== */
const NAV = [
  { v: 'dash', l: L('หน้าหลัก', 'Overview'), ic: 'home' },
  { h: L('งานบริการระงับความรู้สึก', 'Anesthesia service') },
  { v: 'cases', l: L('รายการผ่าตัด', 'Case list'), ic: 'list', match: ['case'] },
  { v: 'consults', l: L('ขอปรึกษาก่อนผ่าตัด', 'Pre-op consultation'), ic: 'chat', match: ['consult', 'consultNew'], badge: () => S.db.consults.filter(c => c.status === 'pending').length },
  { v: 'pac', l: L('คลินิกประเมินก่อนระงับความรู้สึก', 'Pre-anesthesia clinic'), ic: 'clip', match: ['pacItem'] },
  { h: L('บริการอื่น', 'Other services') },
  { v: 'ward', l: L('รับปรึกษาจากหอผู้ป่วย', 'Ward consultations'), ic: 'bed', match: ['wardItem', 'wardNew'], badge: () => S.db.ward.filter(w => w.status === 'pending').length },
  { v: 'aps', l: L('ระงับปวดเฉียบพลัน (APS)', 'Acute pain service'), ic: 'pulse', match: ['apsItem'], badge: () => S.db.aps.filter(a => a.status === 'active' && roundAlert(a.rounds[a.rounds.length - 1])).length, bad: true },
  { v: 'chronic', l: L('ระงับปวดเรื้อรัง', 'Chronic pain clinic'), ic: 'wave', match: ['chronicItem'] },
  { h: L('ช่วยเหลือ', 'Help') },
  { v: 'ref', l: L('คู่มือและเกณฑ์ประเมิน', 'Reference & scores'), ic: 'book' },
  { v: 'changelog', l: L('บันทึกการเปลี่ยนแปลง', 'Change log'), ic: 'clock' }
];
/* v6: the icon set (ICON, ico) moved to icons.js */
const LOGO = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8"/><path d="M6 9l4 6 4-6" class="lg-l"/><path d="M6 23l4-6 4 6" class="lg-l"/><circle cx="22" cy="16" r="3.2" class="lg-d"/></svg>`;

function shell() {
  const r = !S.sys && !SHARED_VIEWS.includes(S.route.v) ? 'systems' : S.route.v;
  const multi = sysFor(S.role).length > 1, sysL = S.sys ? tx(SYSTEMS[S.sys].s) : T('เลือกระบบ', 'Choose system');
  const navH = sysNav().map(n => {
    if (n.h) return `<p class="nav-h">${tx(n.h)}</p>`;
    const on = r === n.v || (n.match || []).includes(r);
    const b = n.badge ? n.badge() : 0;
    return `<a href="#" class="nav-i ${on ? 'on' : ''}" data-go="${n.v}" title="${esc(tx(n.l))}" ${on ? 'aria-current="page"' : ''}>${ico(n.ic)}<span>${tx(n.l)}</span>${b ? `<em class="badge ${n.bad ? 'bad' : ''}">${b}</em>` : ''}</a>`;
  }).join('');
  return `<header class="top">
      <button class="icon-btn navtoggle" data-act="nav" aria-label="${T('เมนู', 'Menu')}">☰</button>
      <a href="#" class="brand" data-go="${S.sys ? SYSTEMS[S.sys].home : 'systems'}">${LOGO}<span><b>AnesEMR</b><small>${T('ต้นแบบเวชระเบียนวิสัญญี', 'Anesthesia record prototype')}</small></span></a>
      <a href="#" class="vertag" data-go="changelog" title="${T('บันทึกการเปลี่ยนแปลง', 'Change log')}: ${APP_VER.v} · ${fmtDate(APP_VER.date)} · ${APP_VER.model} ${APP_VER.ver}">${APP_VER.v}</a>
      <div class="gsearch"><input id="gsearch" class="in" type="search" placeholder="${T('ค้นหา HN หรือชื่อผู้ป่วย', 'Search HN or patient name')}" aria-label="${T('ค้นหาผู้ป่วย', 'Search patients')}" autocomplete="off"><div id="gresults" class="gresults" hidden></div></div>
      <div class="top-r">
        <button class="syschip" data-act="sysPick" title="${multi ? T('เปลี่ยนระบบ', 'Switch system') : ''}" ${multi ? '' : 'disabled'}>${ico('grid')}<span>${sysL}</span></button>
        <span class="userchip" title="${esc(me())} — ${S.user.u}">${ico('user')}<span><b>${esc(me())}</b><small>${tx(ROLES[S.role])}</small></span><code class="uc">${S.user.u}</code></span>
        <button class="btn sm ghost logout" data-act="logout" title="${T('ออกจากระบบ', 'Sign out')}">${ico('out')}<span>${T('ออกจากระบบ', 'Sign out')}</span></button>
        <button class="tog ${S.guide ? 'on' : ''}" data-act="guide" aria-pressed="${S.guide}" title="${T('แสดงคำอธิบายสำหรับผู้เริ่มต้น', 'Show explanations for beginners')}"><i></i>${T('โหมดแนะนำ', 'Guide mode')}</button>
        <div class="seg lang" role="group" aria-label="Language"><button class="${S.lang === 'th' ? 'on' : ''}" data-act="lang" data-v="th">ไทย</button><button class="${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">EN</button></div>
      </div></header>
    <div class="mockbar">${T('ระบบต้นแบบ — ข้อมูลผู้ป่วยทั้งหมดเป็นข้อมูลสมมติ ข้อมูลที่แก้ไขอยู่ในเบราว์เซอร์นี้เท่านั้นและจะหายเมื่อรีเฟรชหน้า ยกเว้นคำตอบแบบสอบถามผู้ป่วยซึ่งส่งผ่านที่เก็บกลางชั่วคราว 24 ชั่วโมง', 'Prototype — every patient record is fictitious. Edits stay in this browser and reset when the page reloads, except patient questionnaire answers, which pass through a shared store for 24 hours.')}</div>
    <div class="layout"><nav class="nav ${S.navOpen ? 'open' : ''}" aria-label="${T('เมนูหลัก', 'Main menu')}">${navH}
      <div class="nav-foot"><p class="small"><b>${esc(me())}</b> <code>${S.user.u}</code><br><span class="muted">${tx(ROLES[S.role])}</span></p>
        <div class="btnrow">${multi ? `<button class="btn sm" data-act="sysPick">${ico('grid')} ${T('เปลี่ยนระบบ', 'Switch system')}</button>` : ''}<button class="btn sm ghost" data-act="logout">${ico('out')} ${T('ออกจากระบบ', 'Sign out')}</button></div>
        <a href="#" class="small verline" data-go="changelog">${APP_VER.v} · ${fmtDate(APP_VER.date)}<br><span class="muted">${APP_VER.model} ${APP_VER.ver}</span></a>
        <button class="tog only-m ${S.guide ? 'on' : ''}" data-act="guide" aria-pressed="${S.guide}"><i></i>${T('โหมดแนะนำ', 'Guide mode')}</button><button class="btn sm ghost" data-act="reset">${T('รีเซ็ตข้อมูลตัวอย่าง', 'Reset demo data')}</button></div></nav><div class="scrim" data-act="nav" aria-hidden="true"></div>
      <main id="main" tabindex="-1">${V[r] ? V[r](S.route.p) : V.systems({})}</main></div>
    ${bottomNav(r)}${datalists()}`;
}
function bottomNav(r) {
  const items = (S.sys ? SYSTEMS[S.sys].nav : []).slice(0, 3).concat(sysFor(S.role).length > 1 ? [{ v: 'systems', l: L('เลือกระบบ', 'Systems'), ic: 'grid', act: 'sysPick' }] : []);
  return `<nav class="bnav" aria-label="${T('เมนูลัด', 'Quick menu')}">${items.map(n => { const on = r === n.v || (n.match || []).includes(r); const b = n.badge ? n.badge() : 0; return `<a href="#" class="${on ? 'on' : ''}" ${n.act ? `data-act="${n.act}"` : `data-go="${n.v}"`} ${on ? 'aria-current="page"' : ''}>${ico(n.ic)}<span>${tx(n.l)}</span>${b ? `<em class="badge ${n.bad ? 'bad' : ''}">${b}</em>` : ''}</a>`; }).join('')}
    <button type="button" data-act="nav" class="${S.navOpen ? 'on' : ''}"><svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg><span>${T('เมนูทั้งหมด', 'All menus')}</span></button></nav>`;
}
/* copy column headers into data-label so list tables can collapse into cards on phones */
function labelTables(root) {
  (root || document).querySelectorAll('table.tbl').forEach(t => {
    const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
    if (!hs.length) return;
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.hasAttribute('data-label') && hs[i]) td.setAttribute('data-label', hs[i]); }));
  });
}
/* v7: a box that scrolls sideways must be reachable from the keyboard (WCAG 2.1.1). A table wrapper that is wider than its box and
   holds nothing focusable becomes a named, focusable region; the mark is taken off again when it no longer scrolls. It runs after
   every change of the page (a MutationObserver, once per frame), when a folded part opens and when the window changes size. */
function scrollRegions() {
  if (MODE === 'patient') return;
  document.querySelectorAll('.tblwrap, #chartwrap, .pacu-trend').forEach(el => {
    const need = el.scrollWidth > el.clientWidth + 1 && !el.querySelector('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
    if (need && !el.dataset.sr) {
      const box = el.closest('section, figure, details, .card, .m-box'), h = box && box.querySelector('h2, h3, h4, figcaption, summary, .sec-h');
      el.tabIndex = 0; el.setAttribute('role', 'region'); el.dataset.sr = '1';
      el.setAttribute('aria-label', `${T('เลื่อนด้านข้างได้', 'Scrolls sideways')}${h ? ': ' + h.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) : ''}`);
    } else if (!need && el.dataset.sr) { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); delete el.dataset.sr; }
  });
}
let srFrame = 0;
const srQueue = () => { if (!srFrame) srFrame = requestAnimationFrame(() => { srFrame = 0; scrollRegions(); }); };
if (typeof MutationObserver === 'function') new MutationObserver(srQueue).observe(document.body, { childList: true, subtree: true });
window.addEventListener('resize', srQueue); document.addEventListener('toggle', srQueue, true);
function datalists() {
  const dl = (id, arr) => `<datalist id="dl-${id}">${arr.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
  return dl('drugs', LISTS.drugs) + dl('hosp', LISTS.hospitalDrugs) + dl('reactions', ['ผื่นลมพิษ', 'Urticaria', 'Maculopapular rash', 'Angioedema', 'Anaphylaxis', 'Stevens-Johnson syndrome (SJS)', 'Toxic epidermal necrolysis (TEN)', 'Bronchospasm', 'Nausea / vomiting'])
    + dl('staff', LISTS.staffNames) + dl('comp', LISTS.complications) + dl('pacucomp', LISTS.pacuComplications)
    + dl('procs', ['Peripheral IV (US-guided)', 'Internal jugular CVC', 'Subclavian CVC', 'Femoral CVC', 'PICC', 'Radial arterial line', 'Endotracheal intubation', 'Continuous serratus anterior plane block', 'Erector spinae plane catheter', 'Thoracic epidural catheter'])
    + dl('chronicDrugs', [...Object.keys(MME), 'Pregabalin', 'Gabapentin', 'Amitriptyline', 'Nortriptyline', 'Duloxetine', 'Paracetamol', 'Celecoxib', 'Etoricoxib', 'Senna']);
}
function render() {
  document.documentElement.lang = S.lang;
  if (MODE === 'patient' && PT) { document.documentElement.lang = S.plang ? ptTag(S.plang) : S.lang; $('#app').innerHTML = patientShell(); document.body.className = 'pt-mode'; return; }
  document.body.className = S.user ? '' : 'login-mode';
  if (!S.user) { $('#app').innerHTML = loginHTML(); return; }
  const y = S.keepScroll ? window.scrollY : 0;
  $('#app').innerHTML = shell();
  labelTables();
  document.documentElement.lang = S.lang;
  window.scrollTo(0, y); S.keepScroll = false;
  const cw = $('#chartwrap'); if (cw) cw.scrollLeft = cw.scrollWidth;
  if (typeof or7Focus === 'function') or7Focus();
  document.querySelectorAll('[data-scroll-end]').forEach(el => { el.scrollLeft = el.scrollWidth; });   /* v7: a table of months opens at the latest month */
}
function go_(v, p = {}) {
  if (!S.user) { render(); return; }
  const sys = sysOfRoute(v, p);
  if (sys && sys !== S.sys) {
    if (!sysFor(S.role).includes(sys)) { toast(T('บัญชีนี้ไม่มีสิทธิ์เข้าระบบดังกล่าว', 'This account cannot open that system'), 'warn'); return; }
    S.sys = sys; savePrefs();
  }
  if (v === 'case' && !p.tab) { const c = caseById(p.id); if (c) p.tab = defaultTab(c); }
  if (!$('#modal').hidden) closeModal();
  S.route = { v, p }; S.navOpen = false; dirty = false;
  render();
  const m = $('#main'); m && m.focus({ preventScroll: true });
}

/* ---------- global actions ---------- */
Object.assign(ACTS, {
  nav: () => { S.navOpen = !S.navOpen; $('.nav').classList.toggle('open', S.navOpen); const b = $('.bnav [data-act="nav"]'); b && b.classList.toggle('on', S.navOpen); },
  lang: b => { S.lang = b.dataset.v; savePrefs(); S.keepScroll = true; render(); },
  guide: () => { S.guide = !S.guide; savePrefs(); S.keepScroll = true; render(); },
  reset: () => modal({ title: T('รีเซ็ตข้อมูลตัวอย่าง', 'Reset demo data'), body: `<p>${T('ข้อมูลที่แก้ไขทั้งหมดจะกลับเป็นค่าเริ่มต้น', 'All edits return to the original mock data.')}</p>`, actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('รีเซ็ต', 'Reset'), kind: 'pri', fn: () => { const u = S.user ? S.user.u : null; S.db = buildDB3(); S.user = u ? (userByName(u) || null) : null; S.draftConsult = null; S.daShown = {}; if (!S.user) { S.sys = null; render(); } else go_(S.sys ? SYSTEMS[S.sys].home : 'systems'); toast(T('รีเซ็ตแล้ว', 'Demo data reset')); } }] }),
  print: () => window.print(),
  saveDraft: () => { markSaved(); toast(T('บันทึกร่างแล้ว', 'Draft saved')); },
  pullAdm: b => { const fi = fiOf(b); fi.rec.clinical = fi.ctx.p.admission || ''; markDirty(); rerenderSec(fi, b.closest('[data-sec]')); toast(T('ดึงข้อมูลจาก admission note แล้ว', 'Pulled from admission note')); },
  pullVitals: b => { const fi = fiOf(b); const v = fi.ctx.p.vitals || {}; ['bt', 'sbp', 'dbp', 'hr', 'rr', 'spo2', 'bw', 'ht'].forEach(k => { if (v[k] != null) fi.rec[k] = v[k]; }); markDirty(); rerenderSec(fi, b.closest('[data-sec]')); toast(T('ดึงสัญญาณชีพล่าสุดแล้ว', 'Latest vitals pulled')); },
  sumDrugs: b => {
    const fi = fiOf(b), c = fi.ctx.c, agg = {};
    (c.intra.druglog || []).forEach(d => { const k = d.drug + '|' + (d.unit || ''); agg[k] = agg[k] || { drug: d.drug, unit: d.unit, sum: 0, txt: [] }; const n = num(d.dose); if (n != null) agg[k].sum += n; else agg[k].txt.push(d.dose); });
    c.intra.agents = Object.values(agg).map(a => ({ drug: a.drug, amt: `${a.sum ? +a.sum.toFixed(2) : a.txt.join(', ')} ${a.unit || ''}`.trim() }));
    markDirty(); rerenderSec(fi, b.closest('[data-sec]')); toast(T('สรุปยาจากบันทึกแล้ว', 'Agents summarized from the drug log'));
  },
  sign: b => {
    const c = caseById(b.dataset.id), ph = b.dataset.phase, fi = FI[b.dataset.fid];
    const miss = formMissing(fi);
    if (miss.length) {
      modal({ title: T(`ยังขาดข้อมูล ${miss.length} รายการ`, `${miss.length} required field${miss.length > 1 ? 's' : ''} missing`), tone: 'warn',
        body: `<p>${T('กรอกช่องต่อไปนี้ก่อนลงนาม แตะเพื่อไปยังช่องนั้น', 'Complete these before signing. Tap one to jump to it.')}</p><ul class="misslist">${miss.map(m => `<li><a href="#" data-act="jump" data-sec="sec-${fi.id}-${m.s.id}" data-k="${m.f.k}">${tx(m.s.title)}: <b>${tx(m.f.l) || m.f.k}</b></a></li>`).join('')}</ul>`,
        actions: [{ label: T('กลับไปแก้ไข', 'Back to form'), kind: 'pri' }] });
      return;
    }
    c.sign[ph] = { by: me(), role: S.role, at: `${TODAY} ${nowHM()}` };
    if (ph === 'preop' && ['booked', 'preop'].includes(c.status)) c.status = 'ready';
    if (ph === 'pacu' && c.status === 'pacu') c.status = 'ward';
    if (ph === 'postop') c.status = 'done';
    markSaved();
    const msg = ph === 'pacu' ? T('จำหน่ายจากห้องพักฟื้นและลงนามแล้ว', 'Discharged from recovery and signed') : T('ลงนามแล้ว', 'Signed');
    toast(['resident', 'student'].includes(S.role) ? msg + T(' — รออาจารย์ลงนามรับรอง', ' — awaiting supervisor co-sign') : msg, 'ok');
    const next = { preop: 'preop', intra: 'intra', pacu: 'postop', postop: 'summary' }[ph];
    go_('case', { id: c.id, tab: next });
  },
  jump: b => { closeModal(); const s = document.getElementById(b.dataset.sec); if (s) { s.scrollIntoView({ behavior: 'smooth', block: 'start' }); const el = $(`[data-fk="${b.dataset.k}"]`, s); if (el) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); const i = $('input,select,textarea,button', el); i && i.focus({ preventScroll: true }); } } },
  cosign: b => { const c = caseById(b.dataset.id); c.sign[b.dataset.phase].cosign = me(); toast(T('ลงนามรับรองแล้ว', 'Co-signed'), 'ok'); S.keepScroll = true; render(); },
  startAnes: b => {
    const c = caseById(b.dataset.id), t = nowHM();
    c.status = 'intraop'; c.intra.anesStart = c.intra.anesStart || t;
    c.intra.events.push({ t, c: 'start' });
    const pr = c.intra.providers = c.intra.providers || [];
    if (!pr.some(x => x.name === me())) pr.push({ name: me(), role: ROLES[S.role].anes ? S.role : 'staff', start: t });
    toast(T('เริ่มบันทึกระหว่างผ่าตัด', 'Intra-op record started'), 'ok'); go_('case', { id: c.id, tab: 'intra' });
  },
  toPacu: b => {
    const c = caseById(b.dataset.id), t = nowHM();
    modal({ title: T('ย้ายผู้ป่วยไปห้องพักฟื้น', 'Transfer to recovery'), body: `<p>${T('ระบบจะลงเวลาสิ้นสุดระงับความรู้สึก (ถ้ายังไม่ได้ลง) และเปิดบันทึกห้องพักฟื้น อย่าลืมลงนามบันทึกระหว่างผ่าตัด', 'Anesthesia end time is stamped if empty and the recovery record opens. Remember to sign the intra-op record.')}</p>`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('ย้ายไปห้องพักฟื้น', 'Transfer'), kind: 'pri', fn: () => {
        c.intra.anesEnd = c.intra.anesEnd || t; c.intra.events.push({ t, c: 'out' });
        (c.intra.providers || []).forEach(p => { if (!p.end) p.end = t; });
        c.status = 'pacu'; c.pacu.arrive = c.pacu.arrive || t; c.pacu.handFrom = c.pacu.handFrom || me();
        c.pacu.obs = c.pacu.obs || []; const lv = (c.intra.vitals || []).slice(-1)[0] || {};
        c.pacu.obs.push({ t, sbp: lv.sbp, dbp: lv.dbp, hr: lv.hr, spo2: lv.spo2, temp: '', rr: '' });
        toast(T('ย้ายไปห้องพักฟื้นแล้ว', 'Transferred to recovery'), 'ok'); go_('case', { id: c.id, tab: 'pacu' });
      } }] });
  },
  ev: b => { const c = caseById(b.dataset.id), t = nowHM(); c.intra.events.push({ t, c: b.dataset.ev }); const map = { incision: 'opStart', endop: 'opEnd' }; if (map[b.dataset.ev] && !c.intra[map[b.dataset.ev]]) c.intra[map[b.dataset.ev]] = t; if (b.dataset.ev === 'out' && !c.intra.anesEnd) c.intra.anesEnd = t; markDirty(); rerenderLive(c); const fi = FI[`case-${c.id}-intra`]; if (fi && map[b.dataset.ev]) rerenderForm(fi); toast(`${t} ${tx(EVENTS[b.dataset.ev])}`); },
  evOther: b => {
    const c = caseById(b.dataset.id);
    modal({ title: T('บันทึกเหตุการณ์', 'Record event'), body: `<label class="fl" for="evtxt">${T('รายละเอียด', 'Description')}</label><input class="in" id="evtxt" placeholder="${T('เช่น จัดท่า prone, ใส่ A-line', 'e.g. turned prone, A-line inserted')}"><label class="fl" for="evt">${T('เวลา', 'Time')}</label><input class="in" id="evt" type="time" value="${nowHM()}">`,
      actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('บันทึก', 'Record'), kind: 'pri', fn: () => { const n = $('#evtxt').value.trim(); if (!n) return false; c.intra.events.push({ t: $('#evt').value || nowHM(), c: 'other', n }); c.intra.events.sort((a, b) => toMin(a.t) - toMin(b.t)); markDirty(); rerenderLive(c); } }] });
    setTimeout(() => $('#evtxt') && $('#evtxt').focus(), 40);
  },
  addVital: b => {
    const c = caseById(b.dataset.id), q = $('#q-vital'), g = n => $(`[name="${n}"]`, q).value;
    if (!g('sbp') && !g('hr')) { toast(T('ใส่ค่า BP หรือ HR อย่างน้อย 1 ค่า', 'Enter at least BP or HR'), 'warn'); return; }
    c.intra.vitals.push({ t: g('t') || nowHM(), sbp: g('sbp'), dbp: g('dbp'), hr: g('hr'), spo2: g('spo2'), etco2: g('etco2'), temp: g('temp') });
    c.intra.vitals.sort((a, b) => toMin(a.t) - toMin(b.t)); markDirty(); rerenderLive(c);
  },
  simVital: b => {
    const c = caseById(b.dataset.id), v = c.intra.vitals, last = v[v.length - 1] || { t: nowHM(), sbp: 120, dbp: 70, hr: 80, spo2: 99, etco2: 35, temp: 36.5 };
    const nt = v.length ? hm(addMin(new Date(`${TODAY}T${last.t}`), 5)) : nowHM();
    const j = a => Math.round((Math.random() - 0.5) * a);
    v.push({ t: nt, sbp: +last.sbp + j(12), dbp: +last.dbp + j(8), hr: +last.hr + j(8), spo2: Math.min(100, (+last.spo2 || 98) + j(2)), etco2: (+last.etco2 || 35) + j(3), temp: v.length % 3 === 0 ? +((+[...v].reverse().find(x => x.temp)?.temp || 36.4) - 0.05).toFixed(1) : '' });
    markDirty(); rerenderLive(c); toast(T(`รับค่าจาก monitor ${nt}`, `Monitor reading ${nt}`));
  },
  addDrug: b => {
    const c = caseById(b.dataset.id), q = $('#q-drug'), g = n => $(`[name="${n}"]`, q).value.trim();
    if (!g('drug')) { toast(T('ใส่ชื่อยา', 'Enter a drug name'), 'warn'); return; }
    c.intra.druglog.push({ t: g('t') || nowHM(), drug: g('drug'), dose: g('dose'), unit: g('unit'), route: g('route') || 'IV' });
    c.intra.druglog.sort((a, b) => toMin(a.t) - toMin(b.t)); markDirty(); rerenderLive(c);
  },
  delDrug: b => { const c = caseById(b.dataset.id); c.intra.druglog.splice(+b.dataset.i, 1); markDirty(); rerenderLive(c); },
  consultAck: b => { const c = S.db.consults.find(x => x.id === b.dataset.id); c.status = 'ack'; c.rep.recvAt = fmtDT(`${TODAY} ${nowHM()}`); toast(T('รับเรื่องแล้ว แจ้งศัลยแพทย์', 'Acknowledged — surgeon notified'), 'ok'); S.keepScroll = true; render(); },
  consultSend: b => {
    const c = S.db.consults.find(x => x.id === b.dataset.id), fi = FI['crep-' + c.id], miss = formMissing(fi);
    if (miss.length) { modal({ tone: 'warn', title: T(`ยังขาดข้อมูล ${miss.length} รายการ`, `${miss.length} required missing`), body: `<ul class="misslist">${miss.map(m => `<li><a href="#" data-act="jump" data-sec="sec-${fi.id}-${m.s.id}" data-k="${m.f.k}">${tx(m.s.title)}: <b>${tx(m.f.l)}</b></a></li>`).join('')}</ul>` }); return; }
    c.status = 'answered'; c.rep.sentAt = `${TODAY} ${nowHM()}`; toast(T('ส่งคำตอบถึงศัลยแพทย์แล้ว', 'Reply sent to the surgeon'), 'ok'); go_('consults', { tab: 'answered' });
  },
  consultClose: b => { const c = S.db.consults.find(x => x.id === b.dataset.id); c.status = 'closed'; toast(T('ปิดเรื่องแล้ว', 'Consultation closed'), 'ok'); go_('consults', { tab: 'all' }); },
  consultSubmit: () => {
    const d = S.draftConsult, fi = FI.cnew, miss = formMissing(fi);
    if (!d.pid) { toast(T('เลือกผู้ป่วยก่อน', 'Select a patient first'), 'warn'); $('#cnew-pid').focus(); return; }
    if (miss.length) { modal({ tone: 'warn', title: T(`ยังขาดข้อมูล ${miss.length} รายการ`, `${miss.length} required missing`), body: `<ul class="misslist">${miss.map(m => `<li><a href="#" data-act="jump" data-sec="sec-${fi.id}-${m.s.id}" data-k="${m.f.k}">${tx(m.s.title)}: <b>${tx(m.f.l)}</b></a></li>`).join('')}</ul>` }); return; }
    const id = 'PC' + (S.db.consults.length + 1 + Math.floor(Math.random() * 90));
    S.db.consults.push({ id, pid: d.pid, created: `${TODAY} ${nowHM()}`, status: 'pending', from: d.req.surgeon, service: d.req.service, req: d.req, rep: {} });
    S.draftConsult = null; toast(T('ส่งปรึกษาแล้ว ทีมวิสัญญีจะได้รับการแจ้งเตือน', 'Consultation sent — the anesthesia team is notified'), 'ok'); go_('consult', { id });
  },
  pacDone: b => { const a = S.db.pac.find(x => x.id === b.dataset.id), fi = FI['pac-' + a.id], miss = formMissing(fi); if (miss.length) { modal({ tone: 'warn', title: T(`ยังขาดข้อมูล ${miss.length} รายการ`, `${miss.length} required missing`), body: `<ul class="misslist">${miss.map(m => `<li><a href="#" data-act="jump" data-sec="sec-${fi.id}-${m.s.id}" data-k="${m.f.k}">${tx(m.s.title)}: <b>${tx(m.f.l)}</b></a></li>`).join('')}</ul>` }); return; } a.status = 'seen'; toast(T('บันทึกผลการประเมินแล้ว — พิมพ์ใบคำแนะนำการเตรียมตัวให้ผู้ป่วยได้เลย', 'Assessment saved — you can now print the preparation advice for the patient'), 'ok'); go_(isAnes() ? 'prepAdv' : 'pac', { pid: a.pid, a: a.id }); },
  wardAck: b => { const w = S.db.ward.find(x => x.id === b.dataset.id); w.status = 'ack'; w.rep.arrive = w.rep.arrive || ''; toast(T('แจ้งหอผู้ป่วยว่ากำลังไป', 'Ward notified you are on your way'), 'ok'); S.keepScroll = true; render(); },
  wardSend: b => { const w = S.db.ward.find(x => x.id === b.dataset.id), fi = FI['wrep-' + w.id], miss = formMissing(fi); if (miss.length) { modal({ tone: 'warn', title: T(`ยังขาดข้อมูล ${miss.length} รายการ`, `${miss.length} required missing`), body: `<ul class="misslist">${miss.map(m => `<li><a href="#" data-act="jump" data-sec="sec-${fi.id}-${m.s.id}" data-k="${m.f.k}">${tx(m.s.title)}: <b>${tx(m.f.l)}</b></a></li>`).join('')}</ul>` }); return; } w.status = 'answered'; toast(T('บันทึกการตอบปรึกษาแล้ว', 'Response saved'), 'ok'); go_('ward'); },
  wardSubmit: () => {
    const d = S.draftWard; d.ward = $('#wn-ward').value; d.bed = $('#wn-bed').value; d.urgency = $('#wn-urg').value;
    const fi = FI.wnew, miss = formMissing(fi);
    if (!d.pid || !d.ward) { toast(T('เลือกผู้ป่วยและระบุหอผู้ป่วย', 'Select a patient and ward'), 'warn'); return; }
    if (miss.length) { toast(T('กรอกประเภทและเหตุผล', 'Fill in type and reason'), 'warn'); return; }
    const id = 'W' + (S.db.ward.length + 1 + Math.floor(Math.random() * 90));
    S.db.ward.push({ id, pid: d.pid, created: `${TODAY} ${nowHM()}`, status: 'pending', ward: d.ward, bed: d.bed, by: me(), urgency: d.urgency, req: d.req, rep: {} });
    S.draftWard = null; toast(T('ส่งปรึกษาแล้ว', 'Request sent'), 'ok'); go_('wardItem', { id });
  },
  apsAddRound: b => {
    const a = S.db.aps.find(x => x.id === b.dataset.id), fi = FI['apsr-' + a.id], miss = formMissing(fi);
    if (miss.length) { modal({ tone: 'warn', title: T(`ยังขาดข้อมูล ${miss.length} รายการ`, `${miss.length} required missing`), body: `<ul class="misslist">${miss.map(m => `<li><a href="#" data-act="jump" data-sec="sec-${fi.id}-${m.s.id}" data-k="${m.f.k}">${tx(m.s.title)}: <b>${tx(m.f.l)}</b></a></li>`).join('')}</ul>` }); return; }
    const r = { ...S.apsDraft.r, at: `${TODAY} ${nowHM()}`, pod: podOf(a), by: me() };
    a.rounds.push(r); S.apsDraft = null;
    go_('apsItem', { id: a.id });
    if (roundAlert(r)) modal({ tone: 'danger', title: T('แจ้งเตือนความปลอดภัย', 'Safety alert'), body: `<p>${apsAlert(r)}</p><p>${T('หยุด opioid ทาง PCA/epidural ให้ O₂ เฝ้าระวัง SpO₂ ต่อเนื่อง naloxone 0.04–0.1 mg IV ทุก 2–3 นาทีจนตื่น/RR ≥ 10 และแจ้งวิสัญญีแพทย์', 'Stop PCA/epidural opioid, give O₂, continuous SpO₂, naloxone 0.04–0.1 mg IV every 2–3 min until rousable and RR ≥ 10, and inform the anesthesiologist.')}</p>` });
    else toast(T('บันทึกการเยี่ยมแล้ว', 'Round saved'), 'ok');
  },
  apsStop: b => { const a = S.db.aps.find(x => x.id === b.dataset.id); modal({ title: T('ยุติการดูแล APS', 'Discharge from APS'), body: `<p>${T('ยืนยันว่าหยุดวิธีระงับปวดพิเศษแล้วและเปลี่ยนเป็นยารับประทาน', 'Confirm the special analgesia has stopped and oral analgesia is in place.')}</p>`, actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('ยืนยัน', 'Confirm'), kind: 'pri', fn: () => { a.status = 'off'; toast(T('ยุติการดูแลแล้ว', 'Discharged from APS'), 'ok'); go_('aps'); } }] }); },
  chronicVisit: b => { const k = S.db.chronic.find(x => x.id === b.dataset.id), q = $('#q-visit'), n = $('[name="nrs"]', q).value; if (n === '') { toast(T('ใส่ค่า NRS', 'Enter NRS'), 'warn'); return; } k.visits.push({ date: TODAY, nrs: +n, mme: Math.round(mmeTotal(k.meds)), note: $('[name="note"]', q).value });   /* v7: the visit keeps the day's opioid dose for the graph */ toast(T('เพิ่มการติดตามแล้ว', 'Visit added'), 'ok'); S.keepScroll = true; render(); }
});

/* change handlers for non-form selects */
document.addEventListener('change', e => {
  const el = e.target, a = el.dataset.actChange;
  if (!a) return;
  if (a === 'cnewPid') { S.draftConsult.pid = el.value; const p = pt(el.value); if (p && !S.draftConsult.req.loc) S.draftConsult.req.loc = ''; S.keepScroll = true; render(); }
  if (a === 'wnPid') { S.draftWard.pid = el.value; S.draftWard.ward = $('#wn-ward').value; S.draftWard.bed = $('#wn-bed').value; }
});

/* global search */
document.addEventListener('input', e => {
  if (e.target.id !== 'gsearch') return;
  const q = e.target.value.trim().toLowerCase(), box = $('#gresults');
  if (q.length < 2) { box.hidden = true; return; }
  const hits = Object.values(S.db.P).filter(p => (p.hn + ' ' + p.fname + ' ' + p.lname + ' ' + p.en).toLowerCase().includes(q)).slice(0, 8);
  const where = p => {
    const c = S.db.cases.find(x => x.pid === p.id); if (c) return { go: 'case', id: c.id, l: T('บันทึกผ่าตัด', 'Case') + ' ' + c.or };
    const a = S.db.aps.find(x => x.pid === p.id); if (a) return { go: 'apsItem', id: a.id, l: 'APS' };
    const k = S.db.chronic.find(x => x.pid === p.id); if (k) return { go: 'chronicItem', id: k.id, l: T('ปวดเรื้อรัง', 'Chronic pain') };
    const pc = S.db.consults.find(x => x.pid === p.id); if (pc) return { go: 'consult', id: pc.id, l: T('ปรึกษา', 'Consult') };
    const w = S.db.ward.find(x => x.pid === p.id); if (w) return { go: 'wardItem', id: w.id, l: T('ปรึกษาจากหอผู้ป่วย', 'Ward consult') };
    const pa = S.db.pac.find(x => x.pid === p.id); if (pa) return { go: 'pacItem', id: pa.id, l: 'PAC' };
    return { go: 'resultsPt', id: '', pid: p.id, l: T('ผลตรวจ', 'Results') };
  };
  box.innerHTML = hits.length ? hits.map(p => { const w = where(p); return w ? `<button data-go="${w.go}" data-id="${w.id}"${w.pid ? ` data-pid="${w.pid}"` : ''}>${esc(ptName(p))} <span class="muted small">HN ${p.hn} — ${w.l}</span></button>` : ''; }).join('') : `<p class="muted small">${T('ไม่พบผู้ป่วย', 'No patient found')}</p>`;
  box.hidden = false;
});
document.addEventListener('click', e => { const b = $('#gresults'); if (b && !e.target.closest('.gsearch')) b.hidden = true; }, true);

/* init */
S.db = buildDB3();
restoreSession();
if (MODE === 'patient') ptEnter({ pid: BOOT.p, code: BOOT.q, ods: !!BOOT.o, lang: BOOT.l, ins: BOOT.i, fu: BOOT.f });
else {
  render(); if (S.user) pqSync();
  /* safety net on Apps Script: the server passes the link's parameters to the page (window.__BOOT__); if it did not, ask the host page for them */
  if (GAS && !window.__BOOT__ && GAS.url && GAS.url.getLocation) { try { GAS.url.getLocation(loc => { const b = cleanBoot((loc && loc.parameter) || {}); if (b.q || b.i || b.app === 'patient') { BOOT = b; ptEnter({ pid: b.p, code: b.q, ods: !!b.o, lang: b.l, ins: b.i, fu: b.f }); } }); } catch (e) {} }
}
window.AnesEMR = { go: go_, state: S,
  /* test hooks (v4): sign in without the form, sign out, open the patient system */
  login: (u, sys) => { const r = doLogin(u, DEMO_PW); if (r.ok) { if (sys && sysFor(S.role).includes(sys)) S.sys = sys; go_(S.sys ? SYSTEMS[S.sys].home : 'systems'); } return r; },
  logout: doLogout, patient: o => ptEnter(o || {}), mode: () => MODE,
  v4: { PQ, PQ_ALL, pqMissing, scrEval, prelimASA, triageEval, SCR_RULES, SCR_RULE, ruleLvl, SPECIAL_REQ, LEVELS, SYSTEMS, sysFor, sysOfRoute, consultTri, consultRoute, medGate, scrState, replyRight, canCosign, pacRoute, pacTri, STORE, SYNC, pqSync, pqMerge, pqLink, pqCode, qrMatrix, qrSVG, BOOT: () => BOOT, SOURCES_SCREEN, MED_PRIOR_DAYS, DEMO_PW },
  /* test hooks (v5): languages, dictionaries, drug names, speech and the patient state */
  v5: { PT_LANGS, PT_CODES, PT_LANG, PT_UI, PT_DICT, PT_SCALES, RX, rxName, rxFill, rxLocal, ptKeys, ptSlots, ptInstall, pu, ptTag, ptLangName, flagSVG, FLAG_ART,
    SP, spVoice, spState, spChunks, spStop, pt: () => PT, ptRender: o => ptRender(o || {}), sig: () => PT ? ptSig() : '', speakPage: () => PT ? ptSpeakPage() : [], WATCH: { WATCH_FAST, WATCH_SLOW, WATCH_FAST_FOR, WATCH_MAX } },
  /* test hooks (v6): icons, charts, simulated pictures and the new systems */
  v6: V6_HOOKS(),
  /* test hooks (v7): the figure kit and the pictures built with it */
  v7: V7_HOOKS(),
  /* test hooks (v8): the preparation advice sheet */
  v8: V8_HOOKS(),
  /* test hook: read-only access to the knowledge base and renderers (used by tests/*.test.js) */
  kb: { LISTS, SCHEMA, SCORES, scoreTotal, ASA_RULES, asaFloor, TECH_GROUPS, COMP_GROUPS, PACU_COMP_GROUPS, POSTOP_COMP_GROUPS, INS, DRUGS, DRUG, medAdvice, drugOptgroups, MED_GLYCEMIC_TARGETS,
    PROCS, PROC, guessProc, procOf, RISK_SRC, RISK_NOTE, RISK_L, GRADE_L, ERAS, ERAS_COMMON, PROSPECT, invRequired, DASI_ITEMS, cvRecHTML, ciedRecHTML, invReqHTML, erasHTML, prospectHTML, medSummaryHTML,
    AHA_KEY_POINTS, AHA_SRC, AHA_CITE, SOURCES_RCAT, SOURCES_CV, SOURCES_MEDS, SOURCES_PROSPECT, SOURCES_ERAS, SOURCES_STANDARDS, CHANGELOG, APP_VER, KB_STATUS, bmiOf, ageYMD, tx } };
