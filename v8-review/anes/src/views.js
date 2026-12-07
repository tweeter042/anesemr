/* ===== Views ===== */
const V = {};
const STATUS = {
  booked: { th: 'รอประเมินก่อนผ่าตัด', en: 'Awaiting pre-op', tone: 'mute' },
  preop: { th: 'กำลังประเมิน', en: 'Pre-op in progress', tone: 'info' },
  ready: { th: 'พร้อมผ่าตัด', en: 'Ready for OR', tone: 'ok' },
  intraop: { th: 'กำลังผ่าตัด', en: 'In OR', tone: 'live' },
  pacu: { th: 'ห้องพักฟื้น', en: 'In recovery', tone: 'warn' },
  ward: { th: 'รอเยี่ยมหลังผ่าตัด', en: 'Post-op visit due', tone: 'info' },
  done: { th: 'เสร็จสิ้น', en: 'Completed', tone: 'mute' }
};
const CSTATUS = {
  pending: { th: 'รอตอบ', en: 'Awaiting reply', tone: 'warn' },
  ack: { th: 'รับเรื่องแล้ว', en: 'Acknowledged', tone: 'info' },
  answered: { th: 'ตอบแล้ว', en: 'Answered', tone: 'ok' },
  closed: { th: 'ปิดแล้ว', en: 'Closed', tone: 'mute' }
};
const chip = (st, map = STATUS) => `<span class="st ${map[st] ? map[st].tone : ''}">${tx(map[st])}</span>`;
const urgChip = u => `<span class="urg ${u}">${optLabel(LISTS.urgency, u)}</span>`;
const pName = (id, sub = true) => { const p = pt(id); return `<b>${esc(ptName(p))}</b>${sub ? `<span class="muted small"> HN ${p.hn} <span class="sep"></span>${sexL(p.sex)} ${ageYMD(p.dob).y} ${T('ปี', 'y')}</span>` : ''}`; };
const PHASES = [
  { k: 'preop', l: L('ก่อนผ่าตัด', 'Pre-op') },
  { k: 'intra', l: L('ระหว่างผ่าตัด', 'Intra-op') },
  { k: 'pacu', l: L('ห้องพักฟื้น', 'Recovery room') },
  { k: 'postop', l: L('หลังผ่าตัด', 'Post-op') },
  { k: 'summary', l: L('สรุปบันทึก', 'Summary') }
];
const relTime = s => {
  if (!s) return '';
  const d = new Date(s.replace(' ', 'T'));
  const m = Math.round((NOW - d) / 60000);
  if (m < 60) return T(`${m} นาทีที่แล้ว`, `${m} min ago`);
  if (m < 1440) return T(`${Math.round(m / 60)} ชม.ที่แล้ว`, `${Math.round(m / 60)} h ago`);
  return T(`${Math.round(m / 1440)} วันที่แล้ว`, `${Math.round(m / 1440)} d ago`);
};
const pageHead = (title, sub = '', right = '', icon) => { const ic = icon || PAGE_ICON[S.route.v]; return `<div class="phead"><div class="ix-pt">${ic ? `<span class="ix-ph" aria-hidden="true">${ico(ic)}</span>` : ''}<div><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div></div>${right ? `<div class="phead-r">${right}</div>` : ''}</div>`; };

/* ---------- Overview ---------- */
function tasks() {
  const t = [], db = S.db;
  db.cases.filter(c => c.date === TODAY && ['booked', 'preop'].includes(c.status)).forEach(c => t.push({ tone: 'info', txt: T(`ประเมินก่อนผ่าตัด: ${ptName(pt(c.pid))} (${c.or}, ${c.start})`, `Pre-op assessment: ${ptName(pt(c.pid))} (${c.or}, ${c.start})`), go: { go: 'case', id: c.id, tab: 'preop' } }));
  if (S.role === 'staff') db.cases.forEach(c => Object.entries(c.sign).forEach(([ph, s]) => { if (s && ['resident', 'student'].includes(s.role) && !s.cosign) t.push({ tone: 'warn', txt: T(`ลงนามรับรอง ${tx(PHASES.find(x => x.k === ph).l)}: ${ptName(pt(c.pid))} — บันทึกโดย ${s.by}`, `Co-sign ${tx(PHASES.find(x => x.k === ph).l)}: ${ptName(pt(c.pid))} — by ${s.by}`), go: { go: 'case', id: c.id, tab: ph } }); }));
  db.aps.filter(a => a.status === 'active' && roundAlert(a.rounds[a.rounds.length - 1])).forEach(a => t.push({ sys: 'aps', tone: 'bad', txt: T(`APS แจ้งเตือน: ${ptName(pt(a.pid))} ง่วงมาก/หายใจช้า`, `APS alert: ${ptName(pt(a.pid))} sedated / slow breathing`), go: { go: 'apsItem', id: a.id } }));
  db.ward.filter(w => w.status === 'pending').forEach(w => t.push({ sys: 'ward', tone: w.urgency === 'routine' ? 'info' : 'bad', txt: T(`ปรึกษาจาก ${w.ward}: ${optLabel(LISTS.wardConsultType, w.req.type)} (${relTime(w.created)})`, `Ward consult from ${w.ward}: ${optLabel(LISTS.wardConsultType, w.req.type)} (${relTime(w.created)})`), go: { go: 'wardItem', id: w.id } }));
  db.consults.filter(c => ['pending', 'ack', 'review'].includes(c.status) && myTurn(c)).forEach(c => t.push({ sys: 'pre', tone: c.req.urgency === 'routine' ? 'info' : 'warn', txt: T(`ตอบปรึกษาก่อนผ่าตัด: ${ptName(pt(c.pid))} — ${c.req.op}`, `Reply to pre-op consult: ${ptName(pt(c.pid))} — ${c.req.op}`), go: { go: 'consult', id: c.id } }));
  db.cases.filter(c => c.status === 'ward').forEach(c => t.push({ tone: 'info', txt: T(`เยี่ยมหลังผ่าตัด: ${ptName(pt(c.pid))} (${c.preop.op || c.surgeonOp})`, `Post-op visit: ${ptName(pt(c.pid))} (${c.preop.op || c.surgeonOp})`), go: { go: 'case', id: c.id, tab: 'postop' } }));
  return t;
}
const goAttrs = g => Object.entries(g).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');

V.dash = () => {
  const db = S.db, today = db.cases.filter(c => c.date === TODAY);
  const rooms = {};
  today.forEach(c => { const r = c.or.split('/')[0]; (rooms[r] = rooms[r] || []).push(c); });
  Object.values(rooms).forEach(l => l.sort((a, b) => a.or.localeCompare(b.or)));
  const counts = [
    [T('เคสวันนี้', 'Cases today'), today.length, { go: 'cases' }],
    [T('กำลังผ่าตัด', 'In OR'), today.filter(c => c.status === 'intraop').length, { go: 'cases', st: 'intraop' }],
    [T('ห้องพักฟื้น', 'In recovery'), db.cases.filter(c => c.status === 'pacu').length, { go: 'cases', st: 'pacu' }],
    [T('รอเยี่ยมหลังผ่าตัด', 'Post-op visits due'), db.cases.filter(c => c.status === 'ward').length, { go: 'cases', when: 'all', st: 'ward' }],
    [T('รอลงนามรับรอง', 'Awaiting co-sign'), db.cases.reduce((n, c) => n + Object.values(c.sign).filter(s => s && ['resident', 'student'].includes(s.role) && !s.cosign).length, 0), { go: 'cases', when: 'all' }]
  ];
  const tk = tasks().filter(x => !x.sys);
  const caseCard = c => {
    const p = pt(c.pid), last = c.status === 'intraop' ? (c.intra.vitals || []).slice(-1)[0] : null;
    return `<button class="orcase ${STATUS[c.status].tone}" data-go="case" data-id="${c.id}">
      <span class="oc-top"><span class="oc-or">${c.or}</span><span class="oc-t">${c.start}</span>${chip(c.status)}</span>
      <span class="oc-name">${esc(ptName(p))}${p.flags && p.flags.da ? ` <span class="dot-da" title="Difficult airway">DA</span>` : ''}${alDots(p)}</span>
      <span class="oc-op">${esc(c.preop.op || c.surgeonOp)}</span>
      <span class="oc-meta">${c.preop.asa ? `ASA ${c.preop.asa}${(c.preop.asaE || []).includes('E') ? 'E' : ''}` : 'ASA —'}${c.preop.plan ? ` <span class="sep"></span> ${c.preop.plan}` : ''}${last ? ` <span class="sep"></span> <span class="live-v">BP ${last.sbp}/${last.dbp} HR ${last.hr}</span>` : ''}${['booked', 'preop', 'ready'].includes(c.status) ? ' ' + bloodChip(c) : ''}</span>
    </button>`;
  };
  return `${pageHead(T(`สวัสดี ${me()}`, `Hello, ${me()}`), `${fmtDate(TODAY)} <span class="sep"></span> ${tx(ROLES[S.role])}`)}
    <div class="counts">${counts.map(([l, n, g]) => `<button class="count" ${goAttrs(g)}><b>${n}</b><span>${l}</span></button>`).join('')}</div>
    <div class="dash">
      <section class="board"><header class="sec-h"><h3>${T('ตารางห้องผ่าตัดวันนี้', 'Today\'s OR board')}</h3><button class="btn sm ghost" data-go="cases">${T('ดูรายการทั้งหมด', 'Open case list')}</button></header>
        ${typeof or7TimelineHTML === 'function' ? or7TimelineHTML(today) : ''}
        ${Object.keys(rooms).sort().map(r => `<div class="room"><div class="room-l">${r}</div><div class="room-cases">${rooms[r].map(caseCard).join('')}</div></div>`).join('')}
      </section>
      <section class="tasks"><header class="sec-h"><h3>${T('งานที่รอคุณ', 'Waiting for you')}</h3><span class="sec-count">${tk.length}</span></header>
        ${tk.length ? `<ul class="tasklist">${tk.map(x => `<li><button class="task ${x.tone}" ${goAttrs(x.go)}><i></i><span>${esc(x.txt)}</span></button></li>`).join('')}</ul>` : `<p class="muted">${T('ไม่มีงานค้าง', 'Nothing waiting.')}</p>`}
        ${S.guide ? `<div class="flow"><p class="small muted">${T('ลำดับการบันทึกงานบริการระงับความรู้สึก', 'Anesthesia record workflow')}</p><ol>${PHASES.slice(0, 4).map(p => `<li>${tx(p.l)}</li>`).join('')}</ol><p class="small muted">${T('แต่ละขั้นมีปุ่ม "ตรวจสอบและลงนาม" ระบบจะบอกช่องที่ยังขาด แพทย์ประจำบ้านและนักเรียนจะมีสถานะรอลงนามรับรองจากอาจารย์', 'Each step ends with "Check & sign". Missing fields are listed; residents\' and students\' entries wait for a supervisor co-sign.')}</p></div>` : ''}
      </section>
    </div>`;
};

/* ---------- Case list ---------- */
V.cases = p => {
  const st = p.st || '', when = p.when || 'today';
  let list = S.db.cases.slice();
  if (when === 'today') list = list.filter(c => c.date === TODAY); else if (when === 'yest') list = list.filter(c => c.date !== TODAY);
  if (st) list = list.filter(c => c.status === st);
  list.sort((a, b) => (a.date + a.or).localeCompare(b.date + b.or));
  const f = (k, v, l) => `<button class="seg-b ${p[k] === v || (!p[k] && v === (k === 'when' ? 'today' : '')) ? 'on' : ''}" data-go="cases" data-when="${k === 'when' ? v : when}" data-st="${k === 'st' ? v : st}">${l}</button>`;
  return `${pageHead(T('รายการผ่าตัด', 'Case list'), T('งานบริการระงับความรู้สึก — เลือกผู้ป่วยเพื่อเปิดบันทึก ก่อน/ระหว่าง/หลังผ่าตัด', 'Anesthesia service — open a case to record pre-op, intra-op, recovery and post-op.'))}
    <div class="filters"><div class="seg">${f('when', 'today', T('วันนี้', 'Today'))}${f('when', 'yest', T('ย้อนหลัง', 'Earlier'))}${f('when', 'all', T('ทั้งหมด', 'All'))}</div>
      <div class="seg">${f('st', '', T('ทุกสถานะ', 'Any status'))}${Object.keys(STATUS).map(k => f('st', k, tx(STATUS[k]))).join('')}</div></div>
    <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ห้อง/ลำดับ', 'OR')}</th><th>${T('เวลา', 'Time')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('การผ่าตัด', 'Operation')}</th><th>ASA</th><th>${T('วิธี', 'Plan')}</th><th>${T('สถานะ', 'Status')}</th></tr></thead>
    <tbody>${list.length ? list.map(c => `<tr class="click" data-go="case" data-id="${c.id}"><td><b>${c.or}</b>${c.date !== TODAY ? `<br><span class="muted small">${fmtDate(c.date)}</span>` : ''}</td><td>${c.start}</td><td>${pName(c.pid)}${pt(c.pid).flags && pt(c.pid).flags.da ? ' <span class="dot-da">DA</span>' : ''}</td><td>${esc(c.preop.op || c.surgeonOp)}<br><span class="muted small">${esc(c.surgeon)}</span></td><td>${c.preop.asa ? c.preop.asa + ((c.preop.asaE || []).includes('E') ? 'E' : '') : '—'}</td><td>${c.preop.plan || '—'}</td><td>${chip(c.status)}</td></tr>`).join('') : `<tr class="empty"><td colspan="7">${T('ไม่มีผู้ป่วยตามตัวกรองนี้', 'No cases match these filters.')}</td></tr>`}</tbody></table></div>`;
};

/* ---------- Case workspace ---------- */
function patientBanner(p, c) {
  const al = (p.allergies || []).concat(c && c.preop.allergyAdd === 'yes' ? (c.preop.allergies || []).filter(a => a.agent) : []);
  const sev = al.some(a => severeRx(a.reaction));
  const w = c ? (c.preop.bw || (p.vitals || {}).bw) : null, h = c ? (c.preop.ht || (p.vitals || {}).ht) : null;
  return `<section class="pbanner">
    <div class="pb-main"><h1>${esc(ptName(p))}</h1>
      <dl class="pb-ids"><div><dt>HN</dt><dd>${p.hn}</dd></div>${c ? `<div><dt>AN</dt><dd>${c.an}</dd></div><div><dt>Anes. no.</dt><dd>${c.anNo}</dd></div>` : ''}<div><dt>${T('เพศ / อายุ', 'Sex / age')}</dt><dd>${sexL(p.sex)} ${ageText(p.dob)}</dd></div>${c ? `<div><dt>${T('ห้องผ่าตัด', 'OR')}</dt><dd>${esc(c.preop.or || c.or)}</dd></div><div><dt>${T('หอผู้ป่วย', 'Ward')}</dt><dd>${esc(c.preop.ward || c.ward)}</dd></div>` : ''}${w ? `<div><dt>${T('น้ำหนัก / สูง', 'Wt / Ht')}</dt><dd>${w} kg / ${h || '—'} cm</dd></div>` : ''}<div><dt>${T('สิทธิ', 'Coverage')}</dt><dd>${esc(p.right)}</dd></div></dl>${bannerExtra(p, c)}</div>
    <div class="pb-flags">
      <div class="flag ${sev ? 'danger' : al.length ? 'warn' : ''}"><span class="fl-l">${T('แพ้', 'Allergy')}</span><span>${al.length ? al.map(a => `<span class="${severeRx(a.reaction) ? 'sevtxt' : ''}">${esc(a.agent)}${a.reaction ? ` (${esc(a.reaction)})` : ''}</span>`).join(', ') : T('ไม่มีประวัติแพ้', 'No known allergy')}</span></div>
      ${p.flags && p.flags.da ? `<div class="flag danger"><span class="fl-l">Airway</span><span class="sevtxt">${T('เคยใส่ท่อช่วยหายใจยาก', 'Difficult airway history')}</span></div>` : ''}${alFlags(p)}
      ${c && c.preop.asa ? `<div class="flag"><span class="fl-l">ASA</span><b>${c.preop.asa}${(c.preop.asaE || []).includes('E') ? 'E' : ''}</b></div>` : ''}
    </div></section>`;
}
function phaseState(c, k) {
  if (k === 'summary') return '';
  const s = c.sign[k];
  if (s) return s.cosign || !['resident', 'student'].includes(s.role) ? 'signed' : 'cosign';
  const act = { preop: ['booked', 'preop'], intra: ['ready', 'intraop'], pacu: ['pacu'], postop: ['ward'] }[k];
  if (act.includes(c.status)) return 'active';
  return isEmpty(c[k]) ? 'todo' : 'draft';
}
const PSTATE = { signed: L('ลงนามแล้ว', 'Signed'), cosign: L('รอลงนามรับรอง', 'Awaiting co-sign'), active: L('ขั้นปัจจุบัน', 'Current step'), draft: L('ร่าง', 'Draft'), todo: L('ยังไม่เริ่ม', 'Not started') };
function defaultTab(c) { return { booked: 'preop', preop: 'preop', ready: 'preop', intraop: 'intra', pacu: 'pacu', ward: 'postop', done: 'summary' }[c.status]; }

function prefill(c, tab) {
  const r = c[tab];
  if (tab === 'preop') {
    if (r.preDx == null) r.preDx = c.surgeonDx;
    if (r.op == null) r.op = c.surgeonOp;
    if (r.or == null) r.or = c.or;
    if (r.ward == null) r.ward = c.ward;
  }
  if (tab === 'intra') {
    if (r.opDone == null && c.preop.op) r.opDone = c.preop.op;
    if (r.mainTech == null && c.preop.plan) r.mainTech = c.preop.plan;
    if (r.tech == null && c.preop.tech) r.tech = [...c.preop.tech];
    r.vitals = r.vitals || []; r.events = r.events || []; r.druglog = r.druglog || [];
  }
  if (tab === 'postop') { if (r.vDate == null) r.vDate = TODAY; }
}

V.case = p => {
  const c = caseById(p.id); if (!c) return `<p>Not found</p>`;
  const pat = pt(c.pid), tab = p.tab || defaultTab(c);
  if (pat.flags && pat.flags.da && !S.daShown[pat.id]) { S.daShown[pat.id] = 1; setTimeout(() => daHistoryPopup(pat), 120); }
  const steps = `<nav class="steps" aria-label="${T('ขั้นตอน', 'Steps')}">${PHASES.map((ph, i) => { const st = phaseState(c, ph.k); return `<button class="step ${st} ${tab === ph.k ? 'cur' : ''}" data-go="case" data-id="${c.id}" data-tab="${ph.k}" ${tab === ph.k ? 'aria-current="page"' : ''}>${ph.k !== 'summary' ? `<span class="sn">${st === 'signed' ? '✓' : i + 1}</span>` : '<span class="sn">≡</span>'}<span class="sl">${tx(ph.l)}<small>${st ? tx(PSTATE[st]) : T('ดู / พิมพ์', 'View / print')}</small></span></button>`; }).join('')}</nav>`;
  let body;
  if (tab === 'summary') body = summaryView(c);
  else {
    prefill(c, tab);
    const ctx = { c, p: pat }, fid = `case-${c.id}-${tab}`;
    const formH = formHTML(SCHEMA[tab], c[tab], ctx, { id: fid, ro: !ROLES[S.role].anes, onChange: () => { if (tab === 'preop' && c.status === 'booked') c.status = 'preop'; } });
    body = `<div class="ws"><div class="ws-main">${signBanner(c, tab)}${tab === 'intra' ? liveRecord(c) : ''}${formH}</div><aside class="ws-side"><div id="toc-slot" data-for="${fid}">${tocHTML(FI[fid])}</div></aside></div>${actionBar(c, tab, fid)}`;
  }
  return `<div class="crumbs"><a href="#" data-go="cases">${T('รายการผ่าตัด', 'Case list')}</a><span>/</span>${esc(c.or)} ${chip(c.status)}</div>${patientBanner(pat, c)}${steps}${body}`;
};

function signBanner(c, tab) {
  const s = c.sign[tab];
  if (!s) return '';
  const roleL = tx(LISTS.providerRoles.map(opt).find(o => o.v === s.role) ? LISTS.providerRoles.find(o => o.v === s.role) : '');
  return `<div class="signed ${s.cosign || !['resident', 'student'].includes(s.role) ? '' : 'pend'}"><b>${T('ลงนามโดย', 'Signed by')} ${esc(s.by)}</b> ${roleL ? `(${roleL})` : ''} ${fmtDT(s.at.includes(' ') ? s.at : `${c.date} ${s.at}`)}${s.cosign ? ` <span class="sep"></span> ${T('รับรองโดย', 'Co-signed by')} ${esc(s.cosign)}` : ['resident', 'student'].includes(s.role) ? ` <span class="sep"></span> ${T('รออาจารย์ลงนามรับรอง', 'Awaiting supervisor co-sign')}` : ''}<span class="muted small"> ${T('การแก้ไขหลังลงนามจะบันทึกเป็นฉบับแก้ไข', 'Edits after signing are saved as an amendment')}</span></div>`;
}

function actionBar(c, tab, fid) {
  if (!ROLES[S.role].anes) return `<div class="abar"><span class="muted">${S.role === 'surgeon' ? T('มุมมองศัลยแพทย์: อ่านอย่างเดียว', 'Surgeon view: read only') : T('บัญชีนี้เปิดดูได้อย่างเดียว', 'This account is read-only here')}</span></div>`;
  const s = c.sign[tab];
  let phaseBtn = '';
  if (tab === 'intra' && ['booked', 'preop', 'ready'].includes(c.status)) phaseBtn = `<button class="btn pri" data-act="startAnes" data-id="${c.id}">${T('เริ่มระงับความรู้สึก', 'Start anesthesia')}</button>`;
  if (tab === 'intra' && c.status === 'intraop') phaseBtn = `<button class="btn pri" data-act="toPacu" data-id="${c.id}" data-fid="${fid}">${T('ย้ายไปห้องพักฟื้น', 'Transfer to recovery')}</button>`;
  const canCo = s && !s.cosign && ((s.role === 'resident' && S.role === 'staff') || (s.role === 'student' && ['staff', 'cnra'].includes(S.role)));
  const signL = tab === 'pacu' && c.status === 'pacu' ? T('ตรวจสอบและจำหน่าย', 'Check & discharge') : s ? T('ลงนามฉบับแก้ไข', 'Sign amendment') : T('ตรวจสอบและลงนาม', 'Check & sign');
  return `<div class="abar"><span id="savestate" class="savestate">${dirty ? T('ยังไม่บันทึก', 'Unsaved changes') : T('ข้อมูลอยู่ในเบราว์เซอร์นี้เท่านั้น', 'Data stays in this browser only')}</span>
    <div class="abar-r"><button class="btn ghost" data-act="saveDraft">${T('บันทึกร่าง', 'Save draft')}</button>${canCo ? `<button class="btn" data-act="cosign" data-id="${c.id}" data-phase="${tab}">${T('ลงนามรับรอง', 'Co-sign')}</button>` : ''}${phaseBtn}<button class="btn ${phaseBtn ? '' : 'pri'}" data-act="sign" data-id="${c.id}" data-phase="${tab}" data-fid="${fid}">${signL}</button></div></div>`;
}

/* ---------- Live intra-op record ---------- */
function liveRecord(c) {
  const i = c.intra, base = mapOf(c.preop), ro = !ROLES[S.role].anes;
  const last = (i.vitals || []).slice(-1)[0] || {};
  const inp = (n, ph, w = 64, type = 'number') => `<label class="qi"><span>${ph}</span><input class="in" name="${n}" type="${type}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} style="width:${w}px"></label>`;
  return `<section class="liverec" id="live">
    <header class="sec-h"><h3>${T('บันทึกสัญญาณชีพ ยา และเหตุการณ์', 'Vital signs, drugs & events')}</h3>${c.status === 'intraop' ? `<span class="pill live">LIVE</span>` : ''}${base ? `<span class="muted small">${T('MAP ก่อนผ่าตัด', 'Pre-op MAP')} ${base}</span>` : ''}</header>
    ${ro ? '' : `<div class="evbar" role="group" aria-label="${T('ลงเวลาเหตุการณ์', 'Stamp event')}">${['induction', 'intubation', 'incision', 'position', 'endop', 'extubation', 'out'].map(k => `<button class="btn sm" data-act="ev" data-ev="${k}" data-id="${c.id}">${tx(EVENTS[k])}</button>`).join('')}<button class="btn sm ghost" data-act="evOther" data-id="${c.id}">+ ${T('เหตุการณ์อื่น', 'Other event')}</button></div>`}
    <div class="chartwrap" id="chartwrap">${vitalsChart(i.vitals, i.events, i.druglog, base)}</div>
    ${chartLegend(i.events)}
    ${ro ? '' : `<div class="quick">
      <div class="qrow" id="q-vital"><span class="qh">${T('สัญญาณชีพ', 'Vitals')}</span>${inp('t', T('เวลา', 'Time'), 96, 'time')}${inp('sbp', 'SBP')}${inp('dbp', 'DBP')}${inp('hr', 'HR')}${inp('spo2', 'SpO₂')}${inp('etco2', 'EtCO₂')}${inp('temp', '°C')}
        <button class="btn sm pri" data-act="addVital" data-id="${c.id}">${T('บันทึก', 'Record')}</button><button class="btn sm ghost" data-act="simVital" data-id="${c.id}" title="${T('จำลองการเชื่อมต่อเครื่อง monitor', 'Simulates a monitor interface')}">${T('ดึงจาก monitor (จำลอง)', 'Pull from monitor (mock)')}</button></div>
      <div class="qrow" id="q-drug"><span class="qh">${T('ยา', 'Drug')}</span>${inp('t', T('เวลา', 'Time'), 96, 'time')}<label class="qi"><span>${T('ชื่อยา', 'Name')}</span><input class="in" name="drug" list="dl-drugs" style="width:170px"></label>${inp('dose', T('ขนาด', 'Dose'), 70, 'text')}${inp('unit', T('หน่วย', 'Unit'), 70, 'text')}${inp('route', T('ทาง', 'Route'), 70, 'text')}
        <button class="btn sm pri" data-act="addDrug" data-id="${c.id}">${T('บันทึกยา', 'Add drug')}</button></div>
    </div>`}
    <details class="druglog"${i.druglog.length && i.druglog.length <= 5 ? ' open' : ''}><summary>${T('บันทึกการให้ยา', 'Drug log')} (${i.druglog.length})</summary>
      ${i.druglog.length ? `<table class="tbl ro compact"><tbody>${i.druglog.map((d, k) => `<tr><td class="w-t">${d.t}</td><td><i class="swatch" style="background:${DRUG_CLASS[drugClass(d.drug)].c}" title="${tx(DRUG_CLASS[drugClass(d.drug)])}"></i>${esc(d.drug)}</td><td>${esc(d.dose)} ${esc(d.unit)}</td><td>${esc(d.route)}</td><td class="x">${ro ? '' : `<button class="icon-btn" data-act="delDrug" data-id="${c.id}" data-i="${k}" aria-label="${T('ลบ', 'Delete')}">×</button>`}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${T('ยังไม่มีการบันทึกยา', 'No drugs recorded yet.')}</p>`}
      <p class="small muted">${T('สีป้ายยาตามมาตรฐานฉลากกระบอกฉีดยา (ISO 26825)', 'Swatches follow syringe-label colours (ISO 26825).')} ${Object.values(DRUG_CLASS).filter(x => x.d.length).map(x => `<span class="nowrap"><i class="swatch" style="background:${x.c}"></i>${tx(x)}</span>`).join(' ')}</p></details>
    ${!ro && last.t ? `<p class="small muted">${T('ล่าสุด', 'Latest')} ${last.t}: BP ${last.sbp}/${last.dbp}, HR ${last.hr}, SpO₂ ${last.spo2}</p>` : ''}
  </section>`;
}
function rerenderLive(c) {
  const el = $('#live'); if (!el) return;
  el.outerHTML = liveRecord(c);
  const cw = $('#chartwrap'); if (cw) cw.scrollLeft = cw.scrollWidth;
  const fi = FI[`case-${c.id}-intra`]; if (fi) refreshCalcs(fi);
}

/* ---------- Summary / print ---------- */
function summaryView(c) {
  const p = pt(c.pid), r = c.preop, i = c.intra, a = c.pacu, po = c.postop;
  const kv = (k, v) => `<div><dt>${k}</dt><dd>${v || '<span class="muted">—</span>'}</dd></div>`;
  const ros = Object.keys(LISTS.ros).flatMap(k => (r['ros_' + k] || []).filter(x => x !== 'Normal').map(x => x === 'Other' ? r['ros_' + k + '_other'] : x)).filter(Boolean);
  const al = (p.allergies || []).concat(r.allergyAdd === 'yes' ? (r.allergies || []) : []);
  const lastObs = (a.obs || []).slice(-1)[0];
  const sigs = PHASES.slice(0, 4).map(ph => { const s = c.sign[ph.k]; return kv(tx(ph.l), s ? `${esc(s.by)}${s.cosign ? ` / ${esc(s.cosign)}` : ''}` : ''); }).join('');
  return `<div class="summary">
    <div class="sum-actions"><button class="btn" data-act="print">${T('พิมพ์ / บันทึก PDF', 'Print / save PDF')}</button></div>
    <header class="sum-h"><h2>${T('บันทึกการระงับความรู้สึก', 'Anesthesia record')}</h2><p>${esc(ptName(p))} <span class="sep"></span> HN ${p.hn} <span class="sep"></span> AN ${c.an} <span class="sep"></span> Anes. no. ${c.anNo} <span class="sep"></span> ${fmtDate(c.date)} <span class="sep"></span> ${esc(r.or || c.or)}</p></header>
    <section class="sum-s"><h3>${T('ก่อนผ่าตัด', 'Pre-operative')}</h3><dl class="kvgrid">
      ${kv(T('การวินิจฉัย', 'Diagnosis'), esc(r.preDx))}${kv(T('การผ่าตัด', 'Operation'), esc(r.op))}${kv('ASA', r.asa ? r.asa + ((r.asaE || []).includes('E') ? 'E' : '') : '')}${kv('Service time', optLabel(LISTS.serviceTime, r.serviceTime))}
      ${kv(T('แพ้', 'Allergy'), al.length ? al.map(x => `<span class="${severeRx(x.reaction) ? 'sevtxt' : ''}">${esc(x.agent)} (${esc(x.reaction)})</span>`).join(', ') : T('ไม่มี', 'None'))}${kv(T('ปัญหาที่พบ (ROS)', 'Problems (ROS)'), esc(ros.join(', ')))}
      ${kv('Vital signs', r.sbp ? `BP ${r.sbp}/${r.dbp} (MAP ${mapOf(r)}), HR ${r.hr}, RR ${r.rr}, SpO₂ ${r.spo2}%, BT ${r.bt}` : '')}${kv('BW / Ht / BMI', r.bw ? `${r.bw} kg / ${r.ht} cm / ${bmiOf(r) ? bmiOf(r).toFixed(1) : '—'}` : '')}
      ${kv('Airway', r.mallampati ? `MP ${r.mallampati}, IIG ${r.iig === 'lt3' ? '< 3' : '≥ 3'} cm, TMD ${r.tmd === 'lt6' ? '< 6' : '≥ 6'} cm, ${T('คาดว่ายาก', 'expected difficult')}: <b>${r.expDA === 'yes' ? T('ใช่', 'Yes') : T('ไม่', 'No')}</b>` : '')}
      ${kv(T('แผน', 'Plan'), r.plan ? `<b>${r.plan}</b>${(r.tech || []).length ? ' + ' + esc(r.tech.join(', ')) : ''}` : '')}${kv(T('ระงับปวดหลังผ่าตัด', 'Post-op analgesia'), esc((r.pain || []).join(', ')))}
    </dl></section>
    <section class="sum-s"><h3>${T('ระหว่างผ่าตัด', 'Intra-operative')}</h3><dl class="kvgrid">
      ${kv(T('เวลาระงับความรู้สึก', 'Anesthesia time'), i.anesStart ? `${i.anesStart}–${i.anesEnd || '…'} (${hmDur(minsBetween(i.anesStart, i.anesEnd))})` : '')}${kv(T('เวลาผ่าตัด', 'Surgery time'), i.opStart ? `${i.opStart}–${i.opEnd || '…'} (${hmDur(minsBetween(i.opStart, i.opEnd))})` : '')}
      ${kv(T('การวินิจฉัยหลังผ่าตัด', 'Post-op diagnosis'), esc(i.postDx))}${kv(T('เทคนิค', 'Technique'), i.mainTech ? `<b>${i.mainTech}</b>${(i.tech || []).length ? ' + ' + esc(i.tech.join(', ')) : ''}` : '')}
      ${kv('Airway', i.awDevice ? `${esc(i.awDevice)} ${esc(i.awSize || '')}${i.cl ? `, CL ${i.cl}` : ''}${i.da === 'yes' ? ` <b class="sevtxt">Difficult airway</b>` : ''}` : '')}${kv(T('ท่า / ตำแหน่ง', 'Position / site'), esc([...(i.position || []), ...(i.site || [])].join(', ')))}
      ${kv(T('ทีม', 'Providers'), (i.providers || []).map(x => `${esc(x.name)} <span class="muted">${x.start || ''}–${x.end || ''}</span>`).join('<br>'))}${kv(T('ยา', 'Agents'), (i.agents || []).map(x => `${esc(x.drug)} ${esc(x.amt)}`).join(', '))}
      ${kv('I/O', i.cryst != null ? `Crystalloid ${i.cryst || 0}, colloid ${i.colloid || 0}, blood ${i.blood || 0} / EBL ${i.ebl || 0}, urine ${i.urine || 0} mL` : '')}${kv(T('ภาวะแทรกซ้อน', 'Complications'), i.comp === 'yes' ? (i.comps || []).map(x => `${esc(x.name)} (${x.sev || '?'})`).join(', ') : i.comp === 'no' ? T('ไม่มี', 'None') : '')}
    </dl>
    <div class="chartwrap print-chart">${vitalsChart(i.vitals || [], i.events || [], i.druglog || [], mapOf(r))}</div>${chartLegend(i.events || [])}</section>
    <section class="sum-s"><h3>${T('ห้องพักฟื้น', 'Recovery room')}</h3><dl class="kvgrid">
      ${kv(T('เวลา', 'Time'), a.arrive ? `${a.arrive}–${a.dcTime || '…'} (${hmDur(minsBetween(a.arrive, a.dcTime || nowHM()))})` : '')}${kv(T('ค่าล่าสุด', 'Latest obs'), lastObs ? `${lastObs.t} BP ${lastObs.sbp}/${lastObs.dbp}, HR ${lastObs.hr}, SpO₂ ${lastObs.spo2}, pain ${lastObs.pain}` : '')}
      ${kv('Modified Aldrete', a.aldrete && Object.keys(a.aldrete).length ? `${scoreTotal(SCORES.aldrete, a.aldrete)} / 10` : '')}${isODS(c) ? kv('Modified PADSS', a.padss ? `${scoreTotal(SCORES.padss, a.padss)} / 10` : '') : ''}
      ${kv(T('ภาวะแทรกซ้อน', 'Complications'), a.comp === 'yes' ? (a.comps || []).map(x => esc(x.name)).join(', ') : a.comp === 'no' ? T('ไม่มี', 'None') : '')}${kv(T('จำหน่ายไป', 'Discharged to'), a.dest ? `${optLabel(SCHEMA.pacu.sections[5].f[2].o, a.dest)}${a.dcBy ? ` — ${esc(a.dcBy)}` : ''}` : '')}
    </dl></section>
    <section class="sum-s"><h3>${T('หลังผ่าตัด', 'Post-operative')}</h3><dl class="kvgrid">
      ${kv(T('เยี่ยม', 'Visit'), po.vType ? `${fmtDate(po.vDate)} ${po.vTime || ''} ${optLabel(SCHEMA.postop.sections[0].f[1].o, po.vType)}` : '')}${kv(T('ปวด', 'Pain'), po.nrsRest != null && po.nrsRest !== '' ? `NRS ${po.nrsRest} / ${po.nrsMove}` : '')}
      ${kv(T('ภาวะแทรกซ้อน', 'Complications'), (po.comps || []).map(x => x === 'None' ? T('ไม่พบ', 'None') : esc(x)).join(', '))}${kv(T('ความพึงพอใจ', 'Satisfaction'), po.sat ? po.sat + ' / 5' : '')}
    </dl></section>
    <section class="sum-s"><h3>${T('ลงนาม', 'Signatures')}</h3><dl class="kvgrid">${sigs}</dl></section>
  </div>`;
}

/* ---------- Pre-op consultation ---------- */
V.consults = p => {
  const tab = p.tab || (S.role === 'surgeon' ? 'all' : 'pending');
  let list = S.db.consults.slice().sort((a, b) => b.created.localeCompare(a.created));
  if (tab === 'pending') list = list.filter(c => ['pending', 'ack'].includes(c.status));
  if (tab === 'answered') list = list.filter(c => ['answered', 'closed'].includes(c.status));
  const t = (k, l) => `<button class="seg-b ${tab === k ? 'on' : ''}" data-go="consults" data-tab="${k}">${l}</button>`;
  return `${pageHead(T('ขอปรึกษาก่อนผ่าตัด', 'Pre-op anesthesia consultation'), T('ศัลยแพทย์ส่งข้อมูลการผ่าตัดและผู้ป่วย ทีมวิสัญญีตอบกลับพร้อมคำแนะนำ', 'Surgeons send surgery and patient details; the anesthesia team replies with recommendations.'), `<button class="btn pri" data-go="consultNew">${T('ส่งปรึกษาใหม่', 'New consultation')}</button>`)}
    <div class="filters"><div class="seg">${t('pending', T('รอตอบ', 'Awaiting reply'))}${t('answered', T('ตอบแล้ว', 'Answered'))}${t('all', T('ทั้งหมด', 'All'))}</div></div>
    <div class="cards">${list.length ? list.map(c => `<button class="item" data-go="consult" data-id="${c.id}"><span class="it-top">${urgChip(c.req.urgency)}${chip(c.status, CSTATUS)}<span class="muted small">${relTime(c.created)}</span></span>${pName(c.pid)}<span class="it-op">${esc(c.req.op)}</span><span class="muted small">${esc(c.service)} <span class="sep"></span> ${esc(c.from)}${c.req.tDate ? ` <span class="sep"></span> ${T('ผ่าตัด', 'surgery')} ${fmtDate(c.req.tDate)}` : ''}</span></button>`).join('') : `<p class="empty-msg">${T('ไม่มีรายการในหมวดนี้', 'Nothing here.')}</p>`}</div>`;
};
V.consult = p => {
  const c = S.db.consults.find(x => x.id === p.id); if (!c) return 'Not found';
  const pat = pt(c.pid), anes = ROLES[S.role].anes;
  if (!c.rep.responder && anes && c.status !== 'answered') c.rep.responder = me();
  if (!c.rep.recvAt) c.rep.recvAt = fmtDT(`${TODAY} ${nowHM()}`);
  if (!c.rep.asa && c.req) { /* hint from request */ }
  const reqF = formHTML(SCHEMA.consultReq, c.req, { p: pat, item: c }, { id: 'creq-' + c.id, ro: true });
  const repF = formHTML(SCHEMA.consultRep, c.rep, { p: pat, item: c }, { id: 'crep-' + c.id, ro: !anes || c.status === 'closed' });
  const acts = anes ? `${c.status === 'pending' ? `<button class="btn" data-act="consultAck" data-id="${c.id}">${T('รับเรื่อง', 'Acknowledge')}</button>` : ''}${c.status !== 'closed' ? `<button class="btn pri" data-act="consultSend" data-id="${c.id}">${c.status === 'answered' ? T('ส่งคำตอบฉบับแก้ไข', 'Send revised reply') : T('ส่งคำตอบ', 'Send reply')}</button>` : ''}`
    : c.status === 'answered' ? `<button class="btn pri" data-act="consultClose" data-id="${c.id}">${T('รับทราบและปิดเรื่อง', 'Acknowledge & close')}</button>` : `<span class="muted">${T('รอทีมวิสัญญีตอบ', 'Waiting for the anesthesia team')}</span>`;
  return `<div class="crumbs"><a href="#" data-go="consults">${T('ขอปรึกษาก่อนผ่าตัด', 'Pre-op consultation')}</a><span>/</span>${c.id} ${chip(c.status, CSTATUS)} ${urgChip(c.req.urgency)}</div>
    ${patientBanner(pat, null)}
    <div class="ws"><div class="ws-main">
      <details class="reqbox" ${anes ? '' : 'open'}><summary><span><b>${T('คำขอจากศัลยแพทย์', 'Surgeon\'s request')}</b> <span class="muted">${esc(c.from)} <span class="sep"></span> ${fmtDT(c.created)}</span></span><span class="muted small">${T('แตะเพื่อดูแบบฟอร์มเต็ม', 'Tap to expand the full form')}</span></summary>${reqF}</details>
      <div class="reqsum"><p><b>${esc(c.req.op)}</b> ${c.req.tDate ? `<span class="muted">${T('วันผ่าตัด', 'surgery date')} ${fmtDate(c.req.tDate)}</span>` : ''}</p><p class="q">${esc(c.req.q)}</p></div>
      <h2 class="formtitle">${T('การตอบปรึกษาโดยทีมวิสัญญี', 'Anesthesia team reply')}</h2>${repF}
    </div><aside class="ws-side"><div id="toc-slot" data-for="crep-${c.id}">${tocHTML(FI['crep-' + c.id])}</div></aside></div>
    <div class="abar"><span id="savestate" class="savestate">${c.rep.sentAt ? T('ส่งคำตอบเมื่อ ', 'Reply sent ') + fmtDT(c.rep.sentAt) : ''}</span><div class="abar-r">${acts}</div></div>`;
};
V.consultNew = p => {
  S.draftConsult = S.draftConsult || { pid: '', req: { surgeon: S.role === 'surgeon' ? me() : '', urgency: 'routine' } };
  const d = S.draftConsult;
  const opts = Object.values(S.db.P).filter(x => ageYMD(x.dob).y >= 0).map(x => `<option value="${x.id}" ${d.pid === x.id ? 'selected' : ''}>${esc(ptName(x))} — HN ${x.hn}</option>`).join('');
  const f = formHTML(SCHEMA.consultReq, d.req, { p: d.pid ? pt(d.pid) : null }, { id: 'cnew' });
  return `<div class="crumbs"><a href="#" data-go="consults">${T('ขอปรึกษาก่อนผ่าตัด', 'Pre-op consultation')}</a><span>/</span>${T('ส่งปรึกษาใหม่', 'New')}</div>
    ${pageHead(T('แบบส่งปรึกษาวิสัญญีก่อนผ่าตัด', 'Pre-op anesthesia consultation request'), T('สำหรับศัลยแพทย์ กรอกให้ครบเพื่อให้ทีมวิสัญญีวางแผนได้ทันที', 'For surgeons — complete it so the anesthesia team can plan straight away.'))}
    <div class="ws"><div class="ws-main"><section class="sec"><header class="sec-h"><h3>${T('ผู้ป่วย', 'Patient')} <span class="req">*</span></h3></header><div class="fields"><div class="fld"><label class="fl" for="cnew-pid">${T('เลือกผู้ป่วย (ค้นจาก HIS)', 'Select patient (from HIS)')}</label><div class="fc"><select class="in" id="cnew-pid" data-act-change="cnewPid"><option value="">${T('— เลือก —', '— Select —')}</option>${opts}</select></div></div></div></section>${f}</div>
    <aside class="ws-side"><div id="toc-slot" data-for="cnew">${tocHTML(FI.cnew)}</div></aside></div>
    <div class="abar"><span class="savestate"></span><div class="abar-r"><button class="btn ghost" data-go="consults">${T('ยกเลิก', 'Cancel')}</button><button class="btn pri" data-act="consultSubmit">${T('ส่งปรึกษา', 'Send consultation')}</button></div></div>`;
};

/* ---------- Pre-anesthesia clinic ---------- */
V.pac = () => `${pageHead(T('คลินิกประเมินก่อนระงับความรู้สึก', 'Pre-anesthesia clinic'), T('นัดวันนี้ — ประเมินตามแนวทาง RCAT 2021 สำหรับผู้ป่วย ODS และผ่าตัดแผลเล็ก', 'Today\'s appointments — RCAT 2021 pathway for ODS and minimally invasive surgery'))}
  <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('เวลา', 'Time')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('การผ่าตัด', 'Planned operation')}</th><th>ODS</th><th>${T('สถานะ', 'Status')}</th></tr></thead><tbody>
  ${S.db.pac.map(a => `<tr class="click" data-go="pacItem" data-id="${a.id}"><td><b>${a.time}</b></td><td>${pName(a.pid)}</td><td>${esc(a.op)}</td><td>${a.ods === 'yes' ? '<span class="pill">ODS</span>' : '—'}</td><td>${a.status === 'seen' ? `<span class="st ok">${T('ตรวจแล้ว', 'Seen')}</span>` : `<span class="st warn">${T('รอตรวจ', 'Waiting')}</span>`}${a.rec.ready ? ` <span class="muted small">${optLabel(SCHEMA.pac.sections[4].f[0].o, a.rec.ready)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
V.pacItem = p => {
  const a = S.db.pac.find(x => x.id === p.id), pat = pt(a.pid);
  if (a.rec.ods == null) a.rec.ods = a.ods;
  const cs = S.db.cases.find(c => c.pid === a.pid);
  const f = formHTML(SCHEMA.pac, a.rec, { p: pat }, { id: 'pac-' + a.id, ro: !ROLES[S.role].anes });
  return `<div class="crumbs"><a href="#" data-go="pac">${T('คลินิกประเมินก่อนระงับความรู้สึก', 'Pre-anesthesia clinic')}</a><span>/</span>${a.time}</div>${patientBanner(pat, null)}
    <div class="callout">${T('การผ่าตัดที่วางแผน', 'Planned operation')}: <b>${esc(a.op)}</b> ${cs ? `<button class="btn sm ghost" data-go="case" data-id="${cs.id}" data-tab="preop">${T('เปิดแบบประเมินก่อนผ่าตัดฉบับเต็ม', 'Open full pre-op form')}</button>` : `<span class="muted small">${T('ยังไม่มีการจองผ่าตัดในระบบ บันทึกรายละเอียดในแบบประเมินนี้', 'No OR booking yet — record findings here.')}</span>`}</div>
    <div class="ws"><div class="ws-main">${f}</div><aside class="ws-side"><div id="toc-slot" data-for="pac-${a.id}">${tocHTML(FI['pac-' + a.id])}</div></aside></div>
    <div class="abar"><span class="savestate"></span><div class="abar-r"><button class="btn pri" data-act="pacDone" data-id="${a.id}">${T('บันทึกผลการประเมิน', 'Save assessment')}</button></div></div>`;
};

/* ---------- Ward consultation ---------- */
V.ward = () => {
  const list = S.db.ward.slice().sort((a, b) => b.created.localeCompare(a.created));
  return `${pageHead(T('รับปรึกษาจากหอผู้ป่วย', 'Ward consultations'), T('เปิดเส้นเลือดยาก ใส่สายสวน ทางเดินหายใจ sedation นอกห้องผ่าตัด และระงับปวด', 'Difficult access, lines, airway, sedation outside the OR, and pain'), `<button class="btn pri" data-go="wardNew">${T('ขอปรึกษาใหม่', 'New request')}</button>`)}
    <div class="cards">${list.map(w => `<button class="item" data-go="wardItem" data-id="${w.id}"><span class="it-top">${urgChip(w.urgency)}${chip(w.status, CSTATUS)}<span class="muted small">${relTime(w.created)}</span></span>${pName(w.pid)}<span class="it-op">${optLabel(LISTS.wardConsultType, w.req.type)}</span><span class="muted small">${esc(w.ward)} ${T('เตียง', 'bed')} ${esc(w.bed)} <span class="sep"></span> ${esc(w.by)}</span></button>`).join('')}</div>`;
};
V.wardItem = p => {
  const w = S.db.ward.find(x => x.id === p.id), pat = pt(w.pid), anes = ROLES[S.role].anes;
  if (anes && !w.rep.responder && w.status !== 'answered') w.rep.responder = me();
  const reqF = formHTML(SCHEMA.wardReq, w.req, { p: pat, item: w }, { id: 'wreq-' + w.id, ro: true });
  const repF = formHTML(SCHEMA.wardRep, w.rep, { p: pat, item: w }, { id: 'wrep-' + w.id, ro: !anes });
  return `<div class="crumbs"><a href="#" data-go="ward">${T('รับปรึกษาจากหอผู้ป่วย', 'Ward consultations')}</a><span>/</span>${esc(w.ward)} ${chip(w.status, CSTATUS)} ${urgChip(w.urgency)}</div>${patientBanner(pat, null)}
    <div class="callout">${esc(w.ward)} ${T('เตียง', 'bed')} ${esc(w.bed)} <span class="sep"></span> ${esc(w.by)} <span class="sep"></span> ${fmtDT(w.created)}</div>
    <div class="ws"><div class="ws-main">${reqF}<h2 class="formtitle">${T('การตอบรับปรึกษา', 'Anesthesia response')}</h2>${repF}</div><aside class="ws-side"><div id="toc-slot" data-for="wrep-${w.id}">${tocHTML(FI['wrep-' + w.id])}</div></aside></div>
    <div class="abar"><span class="savestate"></span><div class="abar-r">${anes ? `${w.status === 'pending' ? `<button class="btn" data-act="wardAck" data-id="${w.id}">${T('รับเรื่อง กำลังไป', 'Acknowledge — on my way')}</button>` : ''}<button class="btn pri" data-act="wardSend" data-id="${w.id}">${T('บันทึกการตอบ', 'Save response')}</button>` : ''}</div></div>`;
};
V.wardNew = () => {
  S.draftWard = S.draftWard || { pid: '', ward: '', bed: '', urgency: 'routine', req: {} };
  const d = S.draftWard;
  const f = formHTML(SCHEMA.wardReq, d.req, { p: null }, { id: 'wnew' });
  return `<div class="crumbs"><a href="#" data-go="ward">${T('รับปรึกษาจากหอผู้ป่วย', 'Ward consultations')}</a><span>/</span>${T('ขอปรึกษาใหม่', 'New request')}</div>${pageHead(T('แบบขอปรึกษาวิสัญญีจากหอผู้ป่วย', 'Ward request to anesthesia'))}
    <section class="sec"><div class="fields">
      <div class="fld"><label class="fl" for="wn-pid">${T('ผู้ป่วย', 'Patient')} <span class="req">*</span></label><div class="fc"><select class="in" id="wn-pid" data-act-change="wnPid"><option value="">${T('— เลือก —', '— Select —')}</option>${Object.values(S.db.P).map(x => `<option value="${x.id}" ${d.pid === x.id ? 'selected' : ''}>${esc(ptName(x))} — HN ${x.hn}</option>`).join('')}</select></div></div>
      <div class="frow"><div class="fld"><label class="fl">${T('หอผู้ป่วย', 'Ward')}</label><div class="fc"><input class="in" id="wn-ward" value="${esc(d.ward)}"></div></div><div class="fld"><label class="fl">${T('เตียง', 'Bed')}</label><div class="fc"><input class="in" id="wn-bed" value="${esc(d.bed)}"></div></div></div>
      <div class="fld"><label class="fl">${T('ความเร่งด่วน', 'Urgency')}</label><div class="fc"><select class="in" id="wn-urg">${LISTS.urgency.map(opt).map(o => `<option value="${o.v}" ${d.urgency === o.v ? 'selected' : ''}>${o.l}</option>`).join('')}</select></div></div>
    </div></section>${f}
    <div class="abar"><span class="savestate"></span><div class="abar-r"><button class="btn ghost" data-go="ward">${T('ยกเลิก', 'Cancel')}</button><button class="btn pri" data-act="wardSubmit">${T('ส่งปรึกษา', 'Send request')}</button></div></div>`;
};

/* ---------- Acute pain service ---------- */
V.aps = () => {
  const list = S.db.aps.filter(a => a.status === 'active');
  return `${pageHead(T('Acute pain service', 'Acute pain service'), T('ผู้ป่วยที่ได้รับ IV-PCA, PCEA, epidural, continuous nerve block และ intrathecal morphine', 'Patients on IV-PCA, PCEA, epidural, continuous nerve blocks and intrathecal morphine'))}
  <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('วิธีระงับปวด', 'Modality')}</th><th>POD</th><th>NRS</th><th>${T('ง่วง', 'Sed.')}</th><th>RR</th><th>${T('แนวโน้มปวด', 'Pain trend')}</th><th>${T('เยี่ยมล่าสุด', 'Last round')}</th></tr></thead><tbody>
  ${list.map(a => { const r = a.rounds[a.rounds.length - 1] || {}; const al = roundAlert(r); return `<tr class="click ${al ? 'alert' : ''}" data-go="apsItem" data-id="${a.id}"><td>${pName(a.pid)}<br><span class="muted small">${esc(a.op)}</span></td><td><span class="pill">${esc(a.modality)}</span></td><td>${podOf(a)}</td><td>${r.nrsR ?? '—'} / ${r.nrsM ?? '—'}</td><td class="${al ? 'abn' : ''}">${r.sed ?? '—'}</td><td class="${num(r.rr) < 10 ? 'abn' : ''}">${r.rr ?? '—'}</td><td>${spark(a.rounds.map(x => +x.nrsM || +x.nrsR || 0), { w: 90, h: 24 })}</td><td class="small">${fmtDT(r.at)}${al ? `<br><span class="pill bad">${T('แจ้งเตือน', 'Alert')}</span>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
};
const podOf = a => Math.max(0, Math.round((new Date(TODAY) - new Date(a.start)) / 864e5));
SCHEMA.apsSet = { id: 'apsSet', sections: [{ id: 's', title: L('การตั้งค่า', 'Settings'), f: [
  { k: 'drug', t: 'text', l: L('ยา / ความเข้มข้น', 'Drug / concentration'), get: (r) => r.drug, set: (r, c, v) => { r.drug = v; } },
  { t: 'row', f: [{ k: 'bolus', t: 'text', l: 'Bolus' }, { k: 'lockout', t: 'text', l: 'Lockout' }, { k: 'basal', t: 'text', l: L('Basal / อัตรา', 'Basal / rate') }] },
  { t: 'row', f: [{ k: 'rate', t: 'text', l: L('อัตราต่อเนื่อง', 'Continuous rate') }, { k: 'limit', t: 'text', l: L('ขีดจำกัด 4 ชม.', '4-hour limit') }, { k: 'site', t: 'text', l: L('ตำแหน่งสาย', 'Catheter site') }] }
] }] };
V.apsItem = p => {
  const a = S.db.aps.find(x => x.id === p.id), pat = pt(a.pid), anes = ROLES[S.role].anes;
  S.apsDraft = S.apsDraft && S.apsDraft.id === a.id ? S.apsDraft : { id: a.id, r: {} };
  const setF = formHTML(SCHEMA.apsSet, a.settings, { p: pat }, { id: 'apsset-' + a.id, ro: !anes });
  const rF = formHTML(SCHEMA.apsRound, S.apsDraft.r, { p: pat }, { id: 'apsr-' + a.id, ro: !anes });
  const SED = { '0': '0', '1': '1', '2': '2', '3': '3', S: 'S' };
  return `<div class="crumbs"><a href="#" data-go="aps">Acute pain service</a><span>/</span>${esc(a.modality)} <span class="pill">POD ${podOf(a)}</span></div>${patientBanner(pat, null)}
    <div class="callout">${esc(a.op)} <span class="sep"></span> ${T('เริ่ม', 'Started')} ${fmtDate(a.start)} ${a.caseId ? `<button class="btn sm ghost" data-go="case" data-id="${a.caseId}" data-tab="summary">${T('ดูบันทึกการระงับความรู้สึก', 'View anesthesia record')}</button>` : ''}</div>
    <div class="ws"><div class="ws-main">${setF}
      <section class="sec"><header class="sec-h"><h3>${T('ประวัติการเยี่ยม', 'Round history')}</h3><span class="sec-count">${a.rounds.length}</span></header>
        ${typeof pain7ApsHTML === 'function' ? pain7ApsHTML(a) : `<div class="trendrow"><span class="small muted">${T('NRS ขณะเคลื่อนไหว', 'NRS on movement')}</span>${spark(a.rounds.map(x => +x.nrsM || +x.nrsR || 0), { w: 220, h: 40 })}</div>`}
        <div class="tblwrap"><table class="tbl ro compact"><thead><tr><th>${T('เวลา', 'Time')}</th><th>POD</th><th>NRS</th><th>${T('ง่วง', 'Sed.')}</th><th>RR</th><th>SpO₂</th><th>${T('ผลข้างเคียง', 'Side effects')}</th><th>${T('แผน', 'Plan')}</th><th>${T('ผู้บันทึก', 'By')}</th></tr></thead><tbody>
        ${a.rounds.slice().reverse().map(r => `<tr class="${roundAlert(r) ? 'alert' : ''}"><td>${fmtDT(r.at)}</td><td>${r.pod}</td><td>${r.nrsR}/${r.nrsM ?? '—'}</td><td class="${roundAlert(r) ? 'abn' : ''}">${SED[r.sed] ?? '—'}</td><td>${r.rr ?? '—'}</td><td>${r.spo2 ?? '—'}</td><td>${esc((r.se || []).filter(x => x !== 'Normal').join(', ')) || '—'}</td><td>${esc(optLabel(SCHEMA.apsRound.sections[0].f.find(f => f.k === 'plan').o, r.plan))}${r.note ? `<br><span class="muted small">${esc(r.note)}</span>` : ''}</td><td class="small">${esc(r.by)}</td></tr>`).join('')}</tbody></table></div></section>
      ${anes ? `<h2 class="formtitle">${T('บันทึกการเยี่ยมครั้งนี้', 'New round')}</h2>${rF}` : ''}
    </div><aside class="ws-side"><div id="toc-slot" data-for="apsr-${a.id}">${anes ? tocHTML(FI['apsr-' + a.id]) : ''}</div></aside></div>
    ${anes ? `<div class="abar"><span class="savestate"></span><div class="abar-r"><button class="btn ghost" data-act="apsStop" data-id="${a.id}">${T('ยุติการดูแล APS', 'Discharge from APS')}</button><button class="btn pri" data-act="apsAddRound" data-id="${a.id}">${T('บันทึกการเยี่ยม', 'Save round')}</button></div></div>` : ''}`;
};

/* ---------- Chronic pain ---------- */
V.chronic = () => `${pageHead(T('คลินิกระงับปวดเรื้อรัง', 'Chronic pain clinic'), T('ผู้ป่วยติดตามการรักษา', 'Patients under follow-up'))}
  <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('การวินิจฉัย', 'Diagnosis')}</th><th>${T('ปวดล่าสุด', 'Latest NRS')}</th><th>${T('แนวโน้ม', 'Trend')}</th><th>${T('MME/วัน', 'MME/day')}</th><th>${T('นัดถัดไป', 'Next visit')}</th></tr></thead><tbody>
  ${S.db.chronic.map(k => { const v = k.visits[k.visits.length - 1]; const m = mmeTotal(k.meds); return `<tr class="click" data-go="chronicItem" data-id="${k.id}"><td>${pName(k.pid)}</td><td>${esc(k.dx)}</td><td><b>${v.nrs}</b>/10</td><td>${spark(k.visits.map(x => x.nrs), { w: 90, h: 24 })}</td><td class="${m >= 90 ? 'abn' : ''}">${m ? Math.round(m) : '—'}</td><td>${fmtDate(k.next)}</td></tr>`; }).join('')}</tbody></table></div>`;
function mmeOf(m) { const f = MME[m.drug]; const d = num(m.dose), q = num(m.freq) || 1; if (f == null || d == null) return 0; return m.drug.includes('patch') ? d * f : d * q * f; }
const mmeTotal = meds => (meds || []).reduce((s, m) => s + mmeOf(m), 0);
SCHEMA.chronicMeds = { id: 'chronicMeds', sections: [{ id: 'm', title: L('ยาแก้ปวดและ MME', 'Analgesics & MME'), intro: L('ใส่ขนาดยาต่อครั้งและจำนวนครั้งต่อวันเพื่อคำนวณ MME (CDC 2022) ยาแผ่นแปะใส่เป็น mcg/h', 'Enter dose per administration and times per day to compute MME (CDC 2022). Enter patches as mcg/h.'), f: [
  { k: 'meds', t: 'table', addL: L('เพิ่มยา', 'Add drug'), cols: [{ k: 'drug', l: L('ยา', 'Drug'), list: 'chronicDrugs', w: '30%' }, { k: 'dose', l: L('ขนาด/ครั้ง', 'Dose'), w: '110px' }, { k: 'unit', l: L('หน่วย', 'Unit'), w: '80px' }, { k: 'freq', t: 'num', l: L('ครั้ง/วัน', 'Times/day'), w: '90px' }, { k: 'note', l: L('หมายเหตุ', 'Note') }] },
  { t: 'calc', k: 'mme', l: L('MME รวมต่อวัน', 'Total MME/day'), f: r => { const t = mmeTotal(r.meds); const rows = (r.meds || []).filter(m => mmeOf(m)).map(m => `${esc(m.drug)} ${Math.round(mmeOf(m))}`).join(', '); return `<b class="big">${Math.round(t)}</b> MME/day ${t >= 90 ? `<span class="pill bad">${T('≥ 90 เสี่ยงสูง — ทบทวนความจำเป็น เตรียม naloxone', '≥ 90 high risk — reassess, offer naloxone')}</span>` : t >= 50 ? `<span class="pill warn">${T('≥ 50 ระวัง', '≥ 50 caution')}</span>` : ''} <span class="muted small">${rows}</span>`; } }
] }] };
V.chronicItem = p => {
  const k = S.db.chronic.find(x => x.id === p.id), pat = pt(k.pid), tab = p.tab || 'assess', anes = ROLES[S.role].anes;
  k.assess.dx = k.assess.dx ?? k.dx; k.assess.type = k.assess.type ?? k.type;
  Object.assign(k.assess, { inter: k.assess.inter ?? k.plan.inter, nonph: k.assess.nonph ?? k.plan.nonph, fuDate: k.assess.fuDate ?? k.next });
  const tabs = [['assess', L('การประเมินและแผน', 'Assessment & plan')], ['meds', L('ยาและ MME', 'Medications & MME')], ['visits', L('ประวัติการติดตาม', 'Visit history')]];
  let body = '', fid = '';
  if (tab === 'assess') { fid = 'chr-' + k.id; body = formHTML(SCHEMA.chronic, k.assess, { p: pat }, { id: fid, ro: !anes }); }
  if (tab === 'meds') { fid = 'chrm-' + k.id; body = formHTML(SCHEMA.chronicMeds, k, { p: pat }, { id: fid, ro: !anes }); }
  if (tab === 'visits') body = `<section class="sec"><header class="sec-h"><h3>${T('ประวัติการติดตาม', 'Visit history')}</h3></header>${typeof pain7ChronicHTML === 'function' ? pain7ChronicHTML(k) : `<div class="trendrow">${spark(k.visits.map(x => x.nrs), { w: 260, h: 48 })}</div>`}
    <div class="tblwrap"><table class="tbl ro"><thead><tr><th>${T('วันที่', 'Date')}</th><th>NRS</th><th>${T('MME/วัน', 'MME/day')}</th><th>${T('บันทึก', 'Note')}</th></tr></thead><tbody>${k.visits.slice().reverse().map(v => `<tr><td>${fmtDate(v.date)}</td><td><b>${v.nrs}</b></td><td>${v.mme != null ? v.mme : '<span class="muted">—</span>'}</td><td>${esc(v.note)}</td></tr>`).join('')}</tbody></table></div>
    ${anes ? `<div class="qrow" id="q-visit"><label class="qi"><span>NRS</span><input class="in" name="nrs" type="number" min="0" max="10" style="width:70px"></label><label class="qi grow"><span>${T('บันทึก', 'Note')}</span><input class="in" name="note"></label><button class="btn sm pri" data-act="chronicVisit" data-id="${k.id}">${T('เพิ่มการติดตามวันนี้', 'Add today\'s visit')}</button></div>` : ''}</section>`;
  return `<div class="crumbs"><a href="#" data-go="chronic">${T('คลินิกระงับปวดเรื้อรัง', 'Chronic pain clinic')}</a><span>/</span>${esc(k.dx)}</div>${patientBanner(pat, null)}
    <nav class="tabs">${tabs.map(([t, l]) => `<button class="tab ${tab === t ? 'on' : ''}" data-go="chronicItem" data-id="${k.id}" data-tab="${t}">${tx(l)}</button>`).join('')}</nav>
    <div class="ws"><div class="ws-main">${body}</div><aside class="ws-side">${fid ? `<div id="toc-slot" data-for="${fid}">${tocHTML(FI[fid])}</div>` : ''}</aside></div>
    ${anes && tab !== 'visits' ? `<div class="abar"><span class="savestate" id="savestate"></span><div class="abar-r"><button class="btn pri" data-act="saveDraft">${T('บันทึก', 'Save')}</button></div></div>` : ''}`;
};

/* ---------- Reference ---------- */
V.ref = () => {
  const tbl = (h, rows) => `<table class="tbl ro ref"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const sc = s => tbl([T('หัวข้อ', 'Item'), T('คะแนน', 'Score')], s.items.map(it => [tx(it.l), it.o.map(o => `<b>${o.p}</b> ${tx(o.l)}`).join('<br>')]));
  const card = (title, body, src) => `<section class="sec"><header class="sec-h"><h3>${title}</h3>${src ? `<span class="src">${src}</span>` : ''}</header>${body}</section>`;
  const srcs = (title, arr, open) => arr && arr.length ? `<details class="srcgrp"${open ? ' open' : ''}><summary>${title} <span class="muted small">(${arr.length})</span></summary><ul class="small">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : '';
  const findField = (schema, k) => { let hit = null; const walk = fs => (fs || []).forEach(f => { if (!f || hit) return; if (f.k === k) hit = f; else { walk(f.f && Array.isArray(f.f) ? f.f : null); walk(f.d); } }); schema.sections.forEach(x => walk(x.f)); return hit; };
  const bromage = findField(SCHEMA.pacu, 'bromage');
  const asaGrp = { a: T('ผู้ใหญ่', 'Adult'), p: T('เด็ก', 'Pediatric'), o: T('สูติกรรม', 'Obstetric'), '*': T('ทุกกลุ่ม', 'All patients') };
  const asaRow = x => esc(x.p) + (x.calc && x.ex ? ` <span class="muted">(${esc(x.ex)})</span>` : '') + (x.local ? ` <span class="pill">${T('เกณฑ์ของระบบ', 'app rule')}</span>` : '');
  return `${pageHead(T('คู่มือและเกณฑ์ประเมิน', 'Reference & scores'), T('สรุปเกณฑ์ที่ใช้ในระบบ สำหรับผู้เริ่มต้นและใช้ทบทวน', 'Quick reference for the criteria used across the app'))}
  <div class="refgrid">
    ${card('ASA physical status', tbl(['ASA', T('นิยาม', 'Definition'), T('ตัวอย่าง (ผู้ใหญ่)', 'Adult examples')], [
      ['1', T('ผู้ป่วยแข็งแรงดี', 'Normal healthy patient'), T('ไม่สูบบุหรี่ ดื่มน้อย', 'Non-smoker, minimal alcohol')],
      ['2', T('โรคทางระบบเล็กน้อย', 'Mild systemic disease'), T('สูบบุหรี่, ตั้งครรภ์, BMI 30–40, DM/HT ควบคุมได้', 'Smoker, pregnancy, BMI 30–40, controlled DM/HT')],
      ['3', T('โรคทางระบบรุนแรง', 'Severe systemic disease'), T('DM/HT ควบคุมไม่ดี, COPD, BMI ≥ 40, ESRD on HD, MI/CVA > 3 เดือน', 'Poorly controlled DM/HT, COPD, BMI ≥ 40, ESRD on dialysis, MI/CVA > 3 months')],
      ['4', T('โรครุนแรงคุกคามชีวิตตลอดเวลา', 'Constant threat to life'), T('MI/CVA < 3 เดือน, sepsis, EF ต่ำมาก, DIC', 'MI/CVA < 3 months, sepsis, severely reduced EF, DIC')],
      ['5', T('คาดว่าจะไม่รอดหากไม่ผ่าตัด', 'Moribund'), T('ruptured AAA, massive trauma', 'Ruptured AAA, massive trauma')],
      ['6', T('สมองตาย บริจาคอวัยวะ', 'Brain-dead organ donor'), '—']]) + `<p class="small muted">${T('เติม E สำหรับการผ่าตัดฉุกเฉิน', 'Add E for emergency surgery')}</p>`)}
    ${card(T('ตัวอย่าง ASA PS ที่ระบบใช้กำหนดค่าขั้นต่ำ', 'ASA PS examples that set the floor'), `<p class="small muted" style="margin-bottom:8px">${T('เมื่อเลือกปัญหาใน review of systems ระบบจะไม่ให้เลือก ASA ต่ำกว่าตัวอย่างที่ ASA รับรอง ส่วนเกณฑ์ของระบบเอง (มีป้ายกำกับ) เป็นเพียงคำเตือน', 'When a problem is ticked in the review of systems, classes below its ASA-approved example are locked. The app\'s own rules (tagged) only advise.')}</p>`
      + ['a', 'p', 'o', '*'].map(g => { const rows = ASA_RULES.filter(x => x.g === g); return rows.length ? `<p class="ds-h" style="margin-top:10px">${asaGrp[g]}</p>${tbl(['ASA ≥', T('ปัญหา', 'Problem')], [2, 3, 4, 5, 6].map(m => [m, rows.filter(x => x.min === m).map(asaRow).join(' · ')]).filter(r => r[1]))}` : ''; }).join(''),
      T('ตัวอย่างที่ ASA รับรอง (แก้ไข 13 ธ.ค. 2563) + เกณฑ์ของระบบ', 'ASA-approved examples (amended 13 Dec 2020) + app rules'))}
    ${card(`${AHA_SRC} — ${T('ประเด็นสำคัญ', 'key points')}`, `<ul class="ds-list small">${AHA_KEY_POINTS.map(x => `<li>${tx(x)}</li>`).join('')}</ul><span class="ref">${esc(AHA_CITE)}</span>`, T('ยืนยันเนื้อหาเดิมของปี 2024', 'reaffirms 2024, unchanged'))}
    ${card(T('การงดน้ำและอาหาร (แนวทางราชวิทยาลัยวิสัญญีแพทย์ฯ 2564)', 'Fasting (RCAT fasting guideline 2021)'), `<div class="gnote">${tx(npoGuide)}</div>`)}
    ${card(`Cormack–Lehane ${T('และ', '&')} Mallampati`, `<div class="pics" style="margin-bottom:12px">${['1', '2a', '2b', '3a', '3b', '4'].map(v => `<span class="pic ro">${clSVG(v)}<b>CL ${v}</b><small>${esc(tx(CL_DESC[v]))}</small></span>`).join('')}</div>
      <div class="pics">${['1', '2', '3', '4'].map(v => `<span class="pic ro">${mpSVG(v)}<b>MP ${v}</b><small>${esc(tx(MP_DESC[v]))}</small></span>`).join('')}</div>`)}
    ${card(T('ยาที่ต้องหยุดล่วงหน้าก่อนผ่าตัด', 'Drugs stopped days before surgery'), tbl([T('ยา', 'Drug'), T('หยุดก่อน', 'Stop'), T('คำแนะนำ', 'Advice')], DRUGS.filter(d => d.ins === 'stop').map(d => [`<b>${esc(d.g)}</b><br><span class="muted small">${esc(d.c)}</span>`, `${d.days} ${T('วัน', 'd')}`, medAdvice({ g: d.g }, null)]))
      + `<p class="small muted">${T('ยาอื่น ๆ ดูคำแนะนำรายตัวในรายการยาของแบบประเมินก่อนผ่าตัด', 'For every other drug see the advice in the medication list of the pre-op form.')}</p>`)}
    ${card(T('เป้าหมายน้ำตาลก่อนผ่าตัด', 'Glycaemic targets before surgery'), `<ul class="ds-list small">${MED_GLYCEMIC_TARGETS.items.map(x => `<li>${tx(x)}</li>`).join('')}</ul><span class="ref">${esc(MED_GLYCEMIC_TARGETS.ref)} ${MED_GLYCEMIC_TARGETS.sec ? secMark() : ''}</span>`)}
    ${card('Modified Aldrete', sc(SCORES.aldrete) + `<p class="small muted">${T('≥ 9 จำหน่ายจากห้องพักฟื้นได้', '≥ 9 meets recovery discharge')}</p>`)}
    ${card('Modified PADSS (Chung 1995)', sc(SCORES.padss) + `<p class="small muted">${T('≥ 9 กลับบ้านได้ (ODS)', '≥ 9 home-ready (ODS)')}</p>`)}
    ${SCORES.povoc ? card(tx(SCORES.povoc.l), sc(SCORES.povoc)) : ''}
    ${SCORES.at4 ? card(tx(SCORES.at4.l), sc(SCORES.at4)) : ''}
    ${card(T('คะแนนความง่วง (RCAT/TASP 2562)', 'Sedation score (RCAT/TASP 2019)'), tbl([T('คะแนน', 'Score'), T('ความหมาย', 'Meaning')], [['0', T('ตื่นดี', 'Awake, alert')], ['1', T('ง่วงเล็กน้อย ปลุกตื่นง่าย', 'Mildly drowsy, easy to rouse')], ['2', T('ง่วงซึม หลับ แต่ปลุกตื่นง่าย — หยุด opioid', 'Sedated but easily rousable — stop opioid')], ['3', T('ง่วงมาก ปลุกยาก — หยุด opioid, naloxone', 'Hard to rouse — stop opioid, naloxone')], ['S', T('หลับปกติ ปลุกตื่นง่าย', 'Normal sleep, easy to rouse')]]))}
    ${bromage ? card('Bromage score', `<div class="pics big ref7-pics">${bromage.o.map(o => `<span class="pic ro">${o.svg || ''}<b>${o.v}</b><small>${tx(o).slice(2)}</small></span>`).join('')}</div>`) : ''}
    ${typeof ref7Cards === 'function' ? ref7Cards(card) : ''}
    ${card(T('ระดับความรุนแรง A–I (สรพ.)', 'Severity A–I (HA Thailand)'), tbl([T('ระดับ', 'Level'), T('ความหมาย', 'Meaning')], LISTS.severity.map(s => [s.v, tx(s).slice(4)])))}
    ${card(T('สีฉลากกระบอกฉีดยา', 'Syringe label colours'), tbl([T('กลุ่มยา', 'Class'), T('ตัวอย่าง', 'Examples')], Object.values(DRUG_CLASS).filter(x => x.d.length).map(x => [`<i class="swatch" style="background:${x.c}"></i>${tx(x)}`, x.d.join(', ')])))}
    ${card(T('ค่าแปลง MME (CDC 2022)', 'MME conversion (CDC 2022)'), tbl([T('ยา', 'Drug'), T('ตัวคูณ', 'Factor')], Object.entries(MME).filter(([, v]) => v).map(([k, v]) => [k, v])))}
  </div>
  <section class="sec sources"><header class="sec-h"><h3>${T('แหล่งอ้างอิง', 'Sources')}</h3><span class="src">${T('ตรวจล่าสุด', 'Last checked')} ${fmtDate(KB_CHECKED)}</span></header>
    <p class="small muted" style="margin-bottom:8px">${T('รายการที่มีป้าย "แหล่งทุติยภูมิ" หรือ "บทสรุป/abstract" ในระบบ หมายถึงยังไม่ได้ตรวจกับเอกสารฉบับเต็ม ดูรายละเอียดวิธีตรวจในหน้าบันทึกการเปลี่ยนแปลง', 'Items tagged "secondary source" or "summary/abstract" in the app were not checked against the full text. The change log page says how each area was checked.')} <a href="#" data-go="changelog">${T('เปิดบันทึกการเปลี่ยนแปลง', 'Open the change log')}</a></p>
    ${srcs(T('ราชวิทยาลัยวิสัญญีแพทย์ฯ การตรวจก่อนผ่าตัด การงดอาหาร และ ASA', 'RCAT, pre-operative tests, fasting and ASA'), SOURCES_RCAT, true)}
    ${srcs(T('ประเมินหัวใจและ CIED', 'Cardiac evaluation and CIED'), SOURCES_CV)}
    ${srcs(T('ยาก่อนผ่าตัด', 'Pre-operative medications'), SOURCES_MEDS)}
    ${srcs('PROSPECT', SOURCES_PROSPECT)}
    ${srcs('ERAS Society', SOURCES_ERAS)}
    ${srcs(T('การคัดกรองก่อนปรึกษาและการคัดแยกผู้รับปรึกษา', 'Screening before consultation and triage'), SOURCES_SCREEN)}
    ${srcs(T('แบบสอบถามผู้ป่วย 14 ภาษา: การเข้าถึง เสียงอ่าน และชื่อยา (v5)', 'Patient questionnaire in 14 languages: accessibility, speech and drug names (v5)'), SOURCES_PT)}
    ${typeof SOURCES_V6 !== 'undefined' ? Object.values(SOURCES_V6).map(g => srcs(tx(g.l), g.s)).join('') : ''}
    ${typeof SOURCES_V7 !== 'undefined' ? srcs(T('ภาพประกอบและกราฟ (v7)', 'Pictures and graphs (v7)'), SOURCES_V7) : ''}
    ${srcs(T('คะแนน การเฝ้าระวัง ทางเดินหายใจ และห้องพักฟื้น', 'Scores, monitoring, airway and recovery'), SOURCES_STANDARDS)}
    ${srcs(T('อื่น ๆ', 'Other'), [T('สถาบันรับรองคุณภาพสถานพยาบาล (สรพ.) — ระดับความรุนแรงความเสี่ยงทางคลินิก A–I', 'HA Thailand — clinical risk severity levels A–I'), 'CDC Clinical Practice Guideline for Prescribing Opioids for Pain (2022) — morphine milligram equivalent factors', 'ISO 26825 — user-applied labels for syringes containing drugs used during anesthesia (colours)'])}
  </section>`;
};

/* ---------- Change log ---------- */
V.changelog = () => {
  const h = [T('รุ่น', 'Version'), T('วันที่แก้ไข', 'Date of change'), 'AI model', T('รุ่นของ AI', 'AI version'), 'Model ID', T('Apps Script version', 'Apps Script version'), T('สรุป', 'Summary')];
  return `${pageHead(T('บันทึกการเปลี่ยนแปลง', 'Change log'), T('ทุกรุ่นของระบบ: วันที่แก้ไข AI model และรุ่นของ AI ที่ทำการแก้ไข และสิ่งที่เปลี่ยน', 'Every release: the date of change, the AI model and AI version that made it, and what changed'))}
  <div class="tblwrap"><table class="tbl list clog-t"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${CHANGELOG.map(e => `<tr class="click" data-toc="clog-${e.v}"><td><b>${esc(e.v)}</b>${e === APP_VER ? ` <span class="pill ok">${T('ปัจจุบัน', 'current')}</span>` : ''}</td><td>${fmtDate(e.date)}</td><td>${esc(e.model)}${(e.also || []).map(a => `<br><span class="muted small">+ ${esc(a.model)}</span>`).join('')}</td><td>${esc(e.ver)}${(e.also || []).map(a => `<br><span class="muted small">${esc(a.ver)}</span>`).join('')}</td><td><code>${esc(e.modelId)}</code>${(e.also || []).map(a => `<br><code class="muted small">${esc(a.modelId)}</code>`).join('')}</td><td>${e.gas}</td><td>${tx(e.sum)}</td></tr>`).join('')}</tbody></table></div>
  <p class="small muted clog-note">${T('AI model คือ model ที่ตั้งค่าไว้ในเซสชัน Claude ที่ทำการแก้ไขครั้งนั้น ทุกรุ่นเผยแพร่บนลิงก์เว็บแอปเดิม', 'The AI model is the one configured for the Claude session that made the change. Every release is published on the same web app link.')}</p>
  ${CHANGELOG.map(e => `<section class="sec clog" id="clog-${e.v}"><header class="sec-h"><h2>${esc(e.v)}</h2><span class="pill">${fmtDate(e.date)}</span><span class="pill ai">${esc(e.model)} ${esc(e.ver)}</span><code>${esc(e.modelId)}</code>${(e.also || []).map(a => `<span class="pill ai">${esc(a.model)} ${esc(a.ver)}</span><code>${esc(a.modelId)}</code>`).join('')}</header>
    ${(e.also || []).map(a => `<p class="small muted">${T('ส่วนที่ทำด้วย', 'Made with')} ${esc(a.model)} ${esc(a.ver)}: ${tx(a.did)} ${T(`(model ของเซสชันเปลี่ยนระหว่างงาน ส่วนที่เหลือทำด้วย ${e.model} ${e.ver})`, `(the session's model changed part-way; the rest was made with ${e.model} ${e.ver})`)}</p>`).join('')}
    <p class="clog-sum">${tx(e.sum)}</p>
    <p class="clog-req"><b>${T('คำขอ', 'Request')}:</b> ${tx(e.req)}</p>
    <div class="clog-grid">${e.groups.map(g => `<div><p class="ds-h">${tx(g.t)}</p>${ul(g.items)}</div>`).join('')}</div>
    ${e.limits.length ? `<div class="ds warn"><p class="ds-h">${T('ข้อจำกัดที่ทราบ', 'Known limits')}</p>${ul(e.limits)}</div>` : ''}</section>`).join('')}
  <section class="sec"><header class="sec-h"><h3>${T('ฐานความรู้อ้างอิงจากอะไร และตรวจอย่างไร', 'What the knowledge base rests on, and how it was checked')}</h3><span class="src">${T('ตรวจล่าสุด', 'Last checked')} ${fmtDate(KB_CHECKED)} · ${esc(APP_VER.model)} ${esc(APP_VER.ver)}</span></header>
    <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('หัวข้อ', 'Area')}</th><th>${T('อ้างอิง', 'Based on')}</th><th>${T('วิธีตรวจ', 'How it was checked')}</th></tr></thead><tbody>${KB_STATUS.map(k => `<tr><td><b>${tx(k.a)}</b></td><td>${esc(k.s)}</td><td>${tx(k.how)}</td></tr>`).join('')}</tbody></table></div>
    <p class="small muted" style="margin-top:8px">${T('เนื้อหาเป็นบทสรุปสำหรับระบบต้นแบบ ต้องตรวจกับแนวทางต้นฉบับและแนวปฏิบัติของโรงพยาบาลก่อนนำไปใช้จริง', 'The content is a summary for a prototype. Check it against the source guideline and hospital policy before any clinical use.')} <a href="#" data-go="ref">${T('ดูรายการแหล่งอ้างอิงทั้งหมด', 'See the full source list')}</a></p></section>`;
};
