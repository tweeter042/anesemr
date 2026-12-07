/* ===== v4 — Users, levels, mock sign-in, system chooser, administration =====
   Sign-in is a simulation: every account uses the demo password shown on the sign-in page. Nothing here is real authentication. */
const DEMO_PW = 'demo';
const LEVELS = [
  { k: 'admin', n: 1, th: 'ผู้ดูแลระบบ (admin)', en: 'Administrator' },
  { k: 'staff', n: 2, th: 'วิสัญญีแพทย์', en: 'Anesthesiologist' },
  { k: 'resident', n: 3, th: 'แพทย์ประจำบ้านสาขาวิสัญญีวิทยา', en: 'Anesthesiology resident' },
  { k: 'cnra', n: 4, th: 'วิสัญญีพยาบาล', en: 'Nurse anesthetist' },
  { k: 'student', n: 5, th: 'นักเรียนวิสัญญีพยาบาล', en: 'Student nurse anesthetist' },
  { k: 'surgeon', ext: true, th: 'ศัลยแพทย์ (ผู้ใช้จำลองนอกวิสัญญี)', en: 'Surgeon (simulated user outside anesthesia)' },
  { k: 'internist', ext: true, th: 'อายุรแพทย์ (ผู้ใช้จำลองนอกวิสัญญี)', en: 'Internist (simulated user outside anesthesia)' }
];
const LEVEL = Object.fromEntries(LEVELS.map(x => [x.k, x]));
ROLES.admin = { th: 'ผู้ดูแลระบบ', en: 'Administrator', user: L('ผู้ดูแลระบบ', 'Administrator'), anes: false, admin: true };
ROLES.internist = { th: 'อายุรแพทย์', en: 'Internist', user: L('อายุรแพทย์', 'Internist'), anes: false };
ROLES.resident.th = 'แพทย์ประจำบ้านสาขาวิสัญญีวิทยา'; ROLES.resident.en = 'Anesthesiology resident';
const ANES_LV = ['staff', 'resident', 'cnra', 'student'];
const isAnes = () => !!(ROLES[S.role] && ROLES[S.role].anes);

function seedUsers() {
  const U = (u, th, en, level, uth, uen, x) => ({ id: 'U-' + u, u, name: L(th, en), level, unit: L(uth, uen), active: true, last: null, ...(x || {}) });
  return [
    U('admin01', 'คุณวรรณา ศรีสุข', 'Wanna Srisuk', 'admin', 'งานสารสนเทศ ภาควิชาวิสัญญีวิทยา', 'Informatics unit, Dept. of Anesthesiology'),
    U('admin02', 'นพ.ธนากร วัฒนชัย', 'Dr. Thanakorn Wattanachai', 'admin', 'ผู้ดูแลระบบ (วิสัญญีแพทย์)', 'System administrator (anesthesiologist)'),
    U('anes01', 'พญ.ศิริพร กิตติคุณ', 'Dr. Siriporn Kittikhun', 'staff', 'ภาควิชาวิสัญญีวิทยา', 'Dept. of Anesthesiology'),
    U('anes02', 'นพ.ธีรวัฒน์ สุขเกษม', 'Dr. Teerawat Sukkasem', 'staff', 'ภาควิชาวิสัญญีวิทยา', 'Dept. of Anesthesiology'),
    U('anes03', 'พญ.กมลชนก อินทรวงศ์', 'Dr. Kamonchanok Intarawong', 'staff', 'หน่วยระงับปวด', 'Pain unit'),
    U('res01', 'พญ.ณิชา วัฒนกุล (R2)', 'Dr. Nicha Wattanakul (R2)', 'resident', 'แพทย์ประจำบ้านปีที่ 2', 'Second-year resident'),
    U('res02', 'นพ.ภาคิน ศรีอรุณ (R1)', 'Dr. Pakin Sriarun (R1)', 'resident', 'แพทย์ประจำบ้านปีที่ 1', 'First-year resident'),
    U('res03', 'พญ.ปาริชาติ มณีรัตน์ (R3)', 'Dr. Parichat Maneerat (R3)', 'resident', 'แพทย์ประจำบ้านปีที่ 3', 'Third-year resident'),
    U('na01', 'คุณจันทร์เพ็ญ ทองดี (วพ.)', 'Chanpen Thongdee, CRNA', 'cnra', 'คลินิกประเมินก่อนระงับความรู้สึก', 'Pre-anesthesia clinic'),
    U('na02', 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', 'Sudarat Saengchan, CRNA', 'cnra', 'ห้องผ่าตัดและห้องพักฟื้น', 'Operating rooms and recovery'),
    U('na03', 'คุณอรทัย บุญมา (วพ.)', 'Orathai Boonma, CRNA', 'cnra', 'หน่วยระงับปวดเฉียบพลัน', 'Acute pain service'),
    U('sna01', 'นวพ.ปวีณา ใจงาม', 'Paweena Jaingam (student)', 'student', 'หลักสูตรวิสัญญีพยาบาล รุ่นที่ 41', 'Nurse anesthetist course, class 41'),
    U('sna02', 'นวพ.ธนพล แก้วมณี', 'Thanapon Kaewmanee (student)', 'student', 'หลักสูตรวิสัญญีพยาบาล รุ่นที่ 41', 'Nurse anesthetist course, class 41'),
    U('surg01', 'นพ.ชัยวัฒน์ รุ่งเรือง', 'Dr. Chaiwat Rungruang', 'surgeon', 'ศัลยศาสตร์ทั่วไป / ลำไส้ใหญ่', 'General and colorectal surgery', { svc: 'General surgery', phone: '4521' }),
    U('surg02', 'นพ.อนันต์ ใจเย็น', 'Dr. Anan Jaiyen', 'surgeon', 'โสต ศอ นาสิก', 'Ear, nose and throat', { svc: 'Ear, nose & throat surgery', phone: '4610' }),
    U('surg03', 'พญ.รัชนี วงศ์ใหญ่', 'Dr. Ratchanee Wongyai', 'surgeon', 'ออร์โธปิดิกส์', 'Orthopedics', { svc: 'Orthopedics', phone: '4402' }),
    U('surg04', 'นพ.ภูมิ พิพัฒน์', 'Dr. Poom Pipat', 'surgeon', 'ศัลยศาสตร์หลอดเลือดและทรวงอก', 'Vascular and thoracic surgery', { svc: 'Vascular surgery', phone: '4488' }),
    U('med01', 'พญ.สุภาวดี ธรรมรักษ์', 'Dr. Supawadee Thammarak', 'internist', 'อายุรศาสตร์ทั่วไป', 'General internal medicine'),
    U('med02', 'นพ.วีรยุทธ จันทร์แก้ว', 'Dr. Weerayut Chankaew', 'internist', 'อายุรศาสตร์โรคหัวใจ', 'Cardiology')
  ];
}
const userByName = u => (S.db.users || []).find(x => x.u === String(u || '').trim().toLowerCase());
const userLabel = usr => usr ? tx(usr.name) : '—';
function addLog(type, msg) {
  if (!S.db) return;
  (S.db.log = S.db.log || []).unshift({ at: `${TODAY} ${nowHM()}`, by: S.user ? S.user.u : '—', lv: S.user ? S.user.level : '', type, msg });
  if (S.db.log.length > 250) S.db.log.length = 250;
}

/* ---------- systems ---------- */
const SYSTEMS = {
  or: { grp: 'or', ic: 'list', home: 'dash', lv: [...ANES_LV, 'admin'], l: L('ห้องผ่าตัด (OR)', 'Operating room (OR)'), s: L('OR', 'OR'),
    d: L('งานบริการระงับความรู้สึก — ประเมินก่อนผ่าตัด บันทึกระหว่างผ่าตัด ห้องพักฟื้น และเยี่ยมหลังผ่าตัด', 'Anesthesia service — pre-op assessment, intra-op record, recovery room and post-op visit'),
    nav: [{ v: 'dash', l: L('ภาพรวมห้องผ่าตัด', 'OR overview'), ic: 'home' }, { v: 'cases', l: L('รายการผ่าตัด', 'Case list'), ic: 'list', match: ['case'] }],
    stat: db => [[db.cases.filter(c => c.date === TODAY).length, L('เคสวันนี้', 'cases today')], [db.cases.filter(c => c.status === 'intraop').length, L('กำลังผ่าตัด', 'in OR')]] },
  preOpd: { grp: 'pre', ic: 'clip', home: 'preOpd', lv: [...ANES_LV, 'admin'], l: L('ผู้ป่วยนอก (OPD / ODS)', 'Outpatients (OPD / ODS)'), s: L('Pre-op OPD', 'Pre-op OPD'),
    d: L('คลินิกประเมินก่อนระงับความรู้สึก — นัดวันนี้ คำขอปรึกษาจาก OPD และแบบสอบถามที่ผู้ป่วยตอบเอง', 'Pre-anesthesia clinic — today\'s appointments, consultations from OPD and patient-completed questionnaires'),
    nav: [{ v: 'preOpd', l: L('คลินิกก่อนผ่าตัด (OPD/ODS)', 'Pre-op clinic (OPD/ODS)'), ic: 'clip', match: ['pacItem', 'pac', 'consult', 'consults'] }, { v: 'pqList', l: L('แบบสอบถามผู้ป่วย', 'Patient questionnaires'), ic: 'phone' }],
    stat: db => [[db.pac.filter(a => a.status !== 'seen').length, L('รอตรวจ', 'waiting')], [db.consults.filter(c => c.src === 'opd' && ['pending', 'ack', 'review'].includes(c.status)).length, L('คำขอรอตอบ', 'requests open')]] },
  preIpd: { grp: 'pre', ic: 'bed', home: 'preIpd', lv: [...ANES_LV, 'admin'], l: L('ผู้ป่วยใน (IPD)', 'Inpatients (IPD)'), s: L('Pre-op IPD', 'Pre-op IPD'),
    d: L('คำขอปรึกษาก่อนผ่าตัดจากหอผู้ป่วย — ประเมินที่ข้างเตียง', 'Pre-op consultations from the wards — assessed at the bedside'),
    nav: [{ v: 'preIpd', l: L('ปรึกษาก่อนผ่าตัด (IPD)', 'Pre-op consultations (IPD)'), ic: 'bed', match: ['consult', 'consults'] }],
    stat: db => [[db.consults.filter(c => c.src === 'ipd' && ['pending', 'ack', 'review'].includes(c.status)).length, L('คำขอรอตอบ', 'requests open')]] },
  aps: { grp: 'pain', ic: 'pulse', home: 'aps', lv: [...ANES_LV, 'admin'], l: L('ระงับปวดเฉียบพลัน (Acute pain)', 'Acute pain service'), s: L('Acute pain', 'Acute pain'),
    d: L('เยี่ยมผู้ป่วย PCA, epidural และ nerve block หลังผ่าตัด', 'Rounds for PCA, epidural and nerve-block patients after surgery'),
    nav: [{ v: 'aps', l: L('ระงับปวดเฉียบพลัน (APS)', 'Acute pain service'), ic: 'pulse', match: ['apsItem'] }],
    stat: db => [[db.aps.filter(a => a.status === 'active').length, L('ผู้ป่วยที่ดูแลอยู่', 'active patients')]] },
  chronic: { grp: 'pain', ic: 'wave', home: 'chronic', lv: [...ANES_LV, 'admin'], l: L('ระงับปวดเรื้อรัง (Chronic pain)', 'Chronic pain clinic'), s: L('Chronic pain', 'Chronic pain'),
    d: L('คลินิกระงับปวดเรื้อรัง — ประเมิน ยา หัตถการ และการติดตาม', 'Chronic pain clinic — assessment, medication, interventions and follow-up'),
    nav: [{ v: 'chronic', l: L('คลินิกระงับปวดเรื้อรัง', 'Chronic pain clinic'), ic: 'wave', match: ['chronicItem'] }],
    stat: db => [[db.chronic.length, L('ผู้ป่วยในคลินิก', 'clinic patients')]] },
  ward: { grp: 'other', ic: 'bed', home: 'ward', lv: [...ANES_LV, 'admin'], l: L('รับปรึกษาจากหอผู้ป่วย', 'Ward consultations'), s: L('Ward consult', 'Ward consult'),
    d: L('เปิดเส้นเลือดยาก ใส่สายสวน ทางเดินหายใจ และ sedation นอกห้องผ่าตัด', 'Difficult access, lines, airway and sedation outside the OR'),
    nav: [{ v: 'ward', l: L('รับปรึกษาจากหอผู้ป่วย', 'Ward consultations'), ic: 'bed', match: ['wardItem', 'wardNew'] }],
    stat: db => [[db.ward.filter(w => w.status === 'pending').length, L('รอรับเรื่อง', 'waiting')]] },
  surg: { grp: 'ext', ic: 'chat', home: 'surgHome', lv: ['surgeon'], l: L('ขอปรึกษาวิสัญญีก่อนผ่าตัด', 'Request a pre-op anesthesia consultation'), s: L('ศัลยแพทย์', 'Surgeon'),
    d: L('ส่งคำขอจาก OPD หรือ IPD ทำแบบคัดกรอง ส่งปรึกษาอายุรแพทย์เมื่อจำเป็น และติดตามคำตอบ', 'Send requests from OPD or IPD, complete the screening, consult an internist when needed, and follow the replies'),
    nav: [{ v: 'surgHome', l: L('คำขอปรึกษาของฉัน', 'My consultation requests'), ic: 'chat', match: ['consult', 'consultNew', 'consults'] }],
    stat: db => [[db.consults.filter(c => myConsult(c) && ['med', 'medDone', 'answered'].includes(c.status)).length, L('รอท่านดำเนินการ', 'need your action')]] },
  med: { grp: 'ext', ic: 'steth', home: 'medHome', lv: ['internist'], l: L('รับปรึกษาอายุรกรรมก่อนผ่าตัด', 'Pre-op medicine consultations'), s: L('อายุรแพทย์', 'Internist'),
    d: L('ตอบคำขอปรึกษาที่แบบคัดกรองกำหนดให้พบอายุรแพทย์ก่อนส่งปรึกษาวิสัญญี', 'Answer the consultations that screening sent to an internist before anesthesia'),
    nav: [{ v: 'medHome', l: L('คำขอปรึกษาอายุรกรรม', 'Medicine consultations'), ic: 'steth', match: ['consult'] }],
    stat: db => [[db.consults.filter(c => c.status === 'med').length, L('รอตอบ', 'waiting')]] },
  admin: { grp: 'admin', ic: 'users', home: 'adminUsers', lv: ['admin'], l: L('ผู้ดูแลระบบ', 'Administration'), s: L('Admin', 'Admin'),
    d: L('จัดการผู้ใช้และระดับสิทธิ์ เกณฑ์คัดกรอง/คัดแยก และบันทึกการใช้งาน', 'Users and levels, screening and triage rules, and the activity log'),
    nav: [{ v: 'adminUsers', l: L('ผู้ใช้และระดับสิทธิ์', 'Users and levels'), ic: 'users' }, { v: 'adminRules', l: L('ตั้งค่าเกณฑ์คัดกรอง/คัดแยก', 'Screening and triage rules'), ic: 'shield' }, { v: 'adminLog', l: L('บันทึกการใช้งาน', 'Activity log'), ic: 'log' }],
    stat: db => [[db.users.filter(u => u.active).length, L('บัญชีที่ใช้งาน', 'active accounts')]] }
};
const SYS_GROUPS = [
  { k: 'or', l: L('ห้องผ่าตัด', 'Operating room') }, { k: 'pre', l: L('คลินิกก่อนผ่าตัด (Pre-op clinic)', 'Pre-op clinic') }, { k: 'pain', l: L('คลินิกระงับปวด (Pain clinic)', 'Pain clinic') },
  { k: 'other', l: L('บริการอื่น', 'Other services') }, { k: 'ext', l: L('สำหรับแพทย์ผู้ส่งและผู้รับปรึกษา', 'For referring and consulted physicians') }, { k: 'admin', l: L('ผู้ดูแลระบบ', 'Administration') }
];
const HELP_NAV = [{ h: L('ช่วยเหลือ', 'Help') }, { v: 'rules', l: L('ขั้นตอนและเกณฑ์คัดกรอง', 'Pathway and screening rules'), ic: 'shield' }, { v: 'ref', l: L('คู่มือและเกณฑ์ประเมิน', 'Reference & scores'), ic: 'book' }, { v: 'changelog', l: L('บันทึกการเปลี่ยนแปลง', 'Change log'), ic: 'clock' }];
const SHARED_VIEWS = ['systems', 'rules', 'ref', 'changelog'];
const sysFor = lv => Object.keys(SYSTEMS).filter(k => SYSTEMS[k].lv.includes(lv));
const myConsult = c => !!S.user && (c.fromU === S.user.u || [S.user.name.th, S.user.name.en].includes(c.from));
function sysOfRoute(v, p) {
  /* v6 systems; '*' = the page stays in whatever system is open (or opens in its own system when none is) */
  if (v in V6_ROUTE_SYS) { const s6 = V6_ROUTE_SYS[v]; return typeof s6 === 'string' && s6[0] === '*' ? (S.sys ? null : (sysFor(S.role).includes(s6.slice(1)) ? s6.slice(1) : null)) : s6; }
  if (['dash', 'cases', 'case'].includes(v)) return 'or';
  if (['preOpd', 'pac', 'pacItem', 'pqList'].includes(v)) return 'preOpd';
  if (v === 'preIpd') return 'preIpd';
  if (['aps', 'apsItem'].includes(v)) return 'aps';
  if (['chronic', 'chronicItem'].includes(v)) return 'chronic';
  if (['ward', 'wardItem', 'wardNew'].includes(v)) return 'ward';
  if (['adminUsers', 'adminRules', 'adminLog'].includes(v)) return 'admin';
  if (v === 'surgHome') return 'surg';
  if (v === 'medHome') return 'med';
  if (['consult', 'consults', 'consultNew'].includes(v)) {
    if (S.role === 'surgeon') return 'surg';
    if (S.role === 'internist') return 'med';
    const c = p && p.id ? S.db.consults.find(x => x.id === p.id) : null, src = c ? c.src : (p && p.src);
    return src === 'ipd' ? 'preIpd' : src === 'opd' ? 'preOpd' : (['preOpd', 'preIpd'].includes(S.sys) ? S.sys : 'preOpd');
  }
  return null;
}
function sysNav() { return (S.sys && SYSTEMS[S.sys] ? [{ h: SYSTEMS[S.sys].l }, ...SYSTEMS[S.sys].nav] : []).concat(HELP_NAV); }

/* ---------- sign-in / sign-out ---------- */
function doLogin(u, pw, o = {}) {
  const usr = userByName(u);
  if (!usr) return { ok: false, err: T('ไม่พบชื่อผู้ใช้นี้', 'Unknown username') };
  if (!usr.active) return { ok: false, err: T('บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ', 'This account is deactivated — contact an administrator') };
  if (!o.skipPw && pw !== DEMO_PW) return { ok: false, err: T('รหัสผ่านไม่ถูกต้อง (รหัสผ่านทดลองคือ demo)', 'Wrong password (the demo password is "demo")') };
  S.user = usr; S.role = usr.level; usr.last = `${TODAY} ${nowHM()}`;
  const mine = sysFor(usr.level); S.sys = mine.length === 1 ? mine[0] : null;
  addLog('login', L('เข้าสู่ระบบ', 'Signed in'));
  savePrefs();
  return { ok: true };
}
function doLogout() {
  addLog('logout', L('ออกจากระบบ', 'Signed out'));
  S.user = null; S.sys = null; S.route = { v: 'systems', p: {} }; S.draftConsult = null; S.navOpen = false;
  savePrefs(); render();
}
function restoreSession() {
  const usr = S._uid ? userByName(S._uid) : null;
  if (!usr || !usr.active) return;
  S.user = usr; S.role = usr.level;
  const mine = sysFor(usr.level);
  S.sys = mine.includes(S._sys) ? S._sys : (mine.length === 1 ? mine[0] : null);
  S.route = { v: S.sys ? SYSTEMS[S.sys].home : 'systems', p: {} };
}
function loginHTML() {
  const grp = LEVELS.map(lv => { const us = S.db.users.filter(u => u.level === lv.k && u.active); return us.length ? `<div class="lg-grp"><p class="lg-lv">${lv.n ? `<span class="lvn">${lv.n}</span>` : ''}${tx(lv)}</p>${us.map(u => `<button class="lg-u" data-act="loginAs" data-u="${u.u}"><b>${u.u}</b><span>${esc(tx(u.name))}</span><small>${esc(tx(u.unit))}</small></button>`).join('')}</div>` : ''; }).join('');
  return `<div class="login">
    <header class="login-top"><span class="brand">${LOGO}<span><b>AnesEMR</b><small>${T('ต้นแบบเวชระเบียนวิสัญญี', 'Anesthesia record prototype')}</small></span></span><span class="vertag">${APP_VER.v}</span>
      <div class="seg lang" role="group" aria-label="Language"><button class="${S.lang === 'th' ? 'on' : ''}" data-act="lang" data-v="th">ไทย</button><button class="${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">EN</button></div></header>
    <div class="mockbar">${T('ระบบต้นแบบ — การเข้าสู่ระบบเป็นการจำลอง ไม่ใช่การยืนยันตัวตนจริง และข้อมูลผู้ป่วยทั้งหมดเป็นข้อมูลสมมติ', 'Prototype — sign-in is simulated, not real authentication, and every patient record is fictitious.')}</div>
    <main class="login-grid" id="main" tabindex="-1">
      <section class="login-card"><h1>${T('เข้าสู่ระบบ', 'Sign in')}</h1>
        <label class="fl" for="li-u">${T('ชื่อผู้ใช้ (username)', 'Username')}</label><input class="in" id="li-u" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="anes01">
        <label class="fl" for="li-pw">${T('รหัสผ่าน', 'Password')}</label><input class="in" id="li-pw" type="password" autocomplete="off" placeholder="demo">
        <p id="li-err" class="bad-t small" role="alert"></p>
        <button class="btn pri wide" data-act="login">${T('เข้าสู่ระบบ', 'Sign in')}</button>
        <p class="small muted">${T('รหัสผ่านทดลองของทุกบัญชีคือ', 'The demo password for every account is')} <code>${DEMO_PW}</code> ${T('— หรือแตะบัญชีตัวอย่างทางขวาเพื่อเข้าใช้งานทันที', '— or tap a sample account to sign in straight away.')}</p>
        <div class="login-pt"><h2>${T('สำหรับผู้ป่วย', 'For patients')}</h2><p class="small">${T('ตอบแบบสอบถามสุขภาพก่อนพบทีมวิสัญญี (ระบบแยกจากระบบของเจ้าหน้าที่) — ปกติผู้ป่วยจะเปิดจาก QR code ที่ได้รับ', 'Answer the health questionnaire before meeting the anesthesia team (a separate system from the staff one) — patients normally open it from the QR code they are given.')}</p>
          <button class="btn" data-act="ptOpen">${ico('phone')} ${T('เปิดระบบแบบสอบถามผู้ป่วย', 'Open the patient questionnaire')}</button></div>
      </section>
      <section class="login-demo"><h2>${T('บัญชีตัวอย่าง', 'Sample accounts')}</h2><p class="small muted">${T('5 ระดับผู้ใช้ของงานวิสัญญี และผู้ใช้จำลองนอกวิสัญญี (ศัลยแพทย์ อายุรแพทย์)', 'Five anesthesia user levels, plus simulated users outside anesthesia (surgeons, internists)')}</p>${grp}</section>
    </main></div>`;
}

/* ---------- system chooser ---------- */
V.systems = () => {
  const mine = sysFor(S.role), db = S.db;
  const tile = k => { const s = SYSTEMS[k], st = s.stat ? s.stat(db) : []; return `<button class="systile" data-act="sysEnter" data-sys="${k}">${ico(s.ic)}<span class="st-t">${tx(s.l)}</span><span class="st-d">${tx(s.d)}</span><span class="st-n">${st.map(([n, l]) => `<em class="${n ? 'has' : ''}"><b>${n}</b> ${tx(l)}</em>`).join('')}</span></button>`; };
  return `${pageHead(T(`สวัสดี ${me()}`, `Hello, ${me()}`), `${tx(LEVEL[S.role])} <span class="sep"></span> ${fmtDate(TODAY)}`)}
    <p class="lead">${T('เลือกระบบที่ต้องการเข้าใช้งาน', 'Choose the system you want to work in')}</p>
    ${SYS_GROUPS.map(g => { const ks = mine.filter(k => SYSTEMS[k].grp === g.k); return ks.length ? `<section class="sysgrp"><h2>${tx(g.l)}</h2><div class="systiles">${ks.map(tile).join('')}</div></section>` : ''; }).join('')}
    ${S.role === 'admin' ? `<p class="small muted">${T('ผู้ดูแลระบบเปิดดูระบบทางคลินิกได้แบบอ่านอย่างเดียว', 'Administrators can open the clinical systems read-only.')}</p>` : ''}
    <a href="#" class="demolink" data-go="rules">${ico('shield')}<span><b>${T('ขั้นตอน เกณฑ์คัดกรอง และตัวอย่างสำหรับนำเสนอ', 'Pathway, screening rules and presentation examples')}</b><small>${T(`ดูลำดับการขอปรึกษาก่อนผ่าตัด เกณฑ์ทุกข้อพร้อมที่มา และ ${DEMO_STEPS.length} สถานการณ์ตัวอย่างที่กดเปิดด้วยบัญชีที่เกี่ยวข้องได้ทันที`, `The consultation pathway, every rule with its source, and ${DEMO_STEPS.length} example situations that open with the right account in one tap`)}</small></span><i aria-hidden="true">→</i></a>`;
};

/* ---------- pathway and rules (read-only for everyone; editable in the admin system) ---------- */
/* ---------- presentation examples: one tap signs in with the right account and opens the screen ---------- */
const DEMO_STEPS = [
  { u: 'surg03', v: 'consultNew', p: { src: 'opd', new: '1' }, t: L('ศัลยแพทย์ส่งคำขอใหม่จาก OPD', 'A surgeon starts a new request from OPD'), d: L('เลือกผู้ป่วย กรอกคำขอ ออก QR ให้ผู้ป่วยตอบแบบคัดกรอง แล้วดูผลคัดแยก — ลองเลือกผู้ป่วย "สุรชัย วงศ์ษา" ซึ่งตอบแบบสอบถามไว้แล้ว', 'Pick a patient, fill in the request, issue the QR code, then watch the triage — try "Surachai Wongsa", who has already answered') },
  { u: 'na01', v: 'preOpd', p: {}, t: L('คลินิกก่อนผ่าตัด: ออก QR ให้ผู้ป่วยตอบแบบสอบถามเอง', 'Pre-op clinic: issue a QR code for the patient\'s own questionnaire'), d: L('นัด 10:30 และ 13:40 ยังไม่ตอบ — กด QR แล้วสแกนด้วยมือถือ คำตอบจะขึ้นที่จอนี้เอง', 'The 10:30 and 13:40 appointments have not answered — press QR, scan with a phone, and the answers appear on this screen') },
  { u: 'na01', v: 'consult', p: { id: 'PC7' }, t: L('ผู้ป่วยแข็งแรง ASA 1 → วิสัญญีพยาบาลรับปรึกษาได้', 'Healthy patient, ASA 1 → a nurse anesthetist may take it'), d: L('คำขอ PC7: ผู้ป่วยตอบแบบสอบถามจากมือถือ วิสัญญีพยาบาลรับเรื่องและตอบได้เอง', 'Request PC7: the patient answered on her phone; the nurse anesthetist takes and answers it') },
  { u: 'na01', v: 'consult', p: { id: 'PC11' }, t: L('ผู้ป่วยแข็งแรงแต่ต้องใช้ EMG tube → ต้องเป็นวิสัญญีแพทย์', 'Healthy patient but an EMG tube is needed → anesthesiologist required'), d: L('คำขอ PC11: วิสัญญีพยาบาลเปิดดูได้อย่างเดียว (เข้าด้วย anes01 เพื่อตอบ)', 'Request PC11: read-only for the nurse anesthetist (sign in as anes01 to answer)') },
  { u: 'med01', v: 'consult', p: { id: 'PC9' }, t: L('HbA1c 9.1% → ต้องปรึกษาอายุรแพทย์ก่อน', 'HbA1c 9.1% → an internist first'), d: L('คำขอ PC9: อายุรแพทย์เห็นเหตุผลจากแบบคัดกรองและตอบปรึกษา', 'Request PC9: the internist sees why screening sent it and replies') },
  { u: 'surg01', v: 'consult', p: { id: 'PC10' }, t: L('อายุรแพทย์ตอบแล้ว → ศัลยแพทย์ส่งปรึกษาวิสัญญีต่อ', 'The internist has replied → the surgeon sends it on'), d: L('คำขอ PC10: ใส่ขดลวดหลอดเลือดหัวใจ 5 เดือนก่อน อายุรแพทย์แนะนำให้เลื่อนผ่าตัด', 'Request PC10: coronary stent 5 months ago; the internist advises postponing') },
  { u: 'na01', v: 'consult', p: { id: 'PC13' }, t: L('นักเรียนวิสัญญีพยาบาลตอบ → รอผู้รับรอง', 'A student nurse anesthetist replied → awaiting co-signature'), d: L('คำขอ PC13: วิสัญญีพยาบาลตรวจคำตอบแล้วกด "รับรองและส่งคำตอบ"', 'Request PC13: the nurse anesthetist checks the reply and presses "Co-sign and send"') },
  { u: 'anes02', v: 'consult', p: { id: 'PC20' }, t: L('วิสัญญีพยาบาลส่งต่อวิสัญญีแพทย์หลังตรวจทางเดินหายใจ', 'A nurse anesthetist escalated after examining the airway'), d: L('คำขอ PC20: แบบคัดกรองปกติ แต่ตรวจพบ Mallampati 4 จึงส่งต่อ', 'Request PC20: clean screening, but Mallampati 4 on examination, so it was escalated') },
  { u: 'anes01', v: 'consult', p: { id: 'PC15' }, t: L('คำขอด่วนมาก → ข้ามขั้นอายุรแพทย์ ถึงวิสัญญีแพทย์ทันที', 'Emergency request → internist step skipped, straight to the anesthesiologist'), d: L('คำขอ PC15: perforated peptic ulcer', 'Request PC15: perforated peptic ulcer') },
  { u: 'admin01', v: 'adminRules', p: {}, t: L('ผู้ดูแลระบบปรับเกณฑ์ระหว่างประชุม', 'An administrator changes a rule during the meeting'), d: L('ปรับระดับของเกณฑ์ (บังคับ / แนะนำ / ปิด) แล้วเปิดคำขอเดิมเพื่อดูผลที่เปลี่ยน', 'Change a rule\'s level (required / advise / off), then reopen a request to see the effect') }
];
function demoHTML() {
  return `<section class="card"><h2>${T('ตัวอย่างสำหรับนำเสนอ', 'Presentation examples')}</h2><p class="small muted">${T('กดปุ่มเพื่อเข้าด้วยบัญชีที่เกี่ยวข้องและเปิดหน้าจอนั้นทันที (เป็นการสลับผู้ใช้ — ใช้ได้เพราะเป็นระบบจำลอง)', 'Each button signs in with the account concerned and opens that screen (it switches user — possible only because this is a mock-up).')}</p>
    <ol class="demo">${DEMO_STEPS.map((x, i) => { const usr = userByName(x.u); return `<li><div><b>${tx(x.t)}</b><p class="small muted">${tx(x.d)}</p></div><button class="btn sm" data-act="demoGo" data-i="${i}" ${usr && usr.active ? '' : 'disabled'}>${T('เปิดด้วย', 'Open as')} <code>${x.u}</code></button></li>`; }).join('')}</ol></section>`;
}
function rulesBody(edit) {
  const opts = g => g === 'med' ? [['force', T('บังคับปรึกษาก่อน', 'Required first')], ['advise', T('แนะนำ (ไม่บังคับ)', 'Advise only')], ['off', T('ปิด', 'Off')]] : [['on', T('ใช้', 'On')], ['off', T('ปิด', 'Off')]];
  const cell = r => { const lvl = ruleLvl(r.id); return edit ? `<select class="in sm" data-act-change="ruleSet" data-id="${r.id}" aria-label="${esc(tx(r.l))}">${opts(r.g).map(([v, l]) => `<option value="${v}" ${v === lvl ? 'selected' : ''}>${l}</option>`).join('')}</select>${lvl !== r.def ? ` <span class="pill warn">${T('แก้ไขแล้ว', 'changed')}</span>` : ''}`
    : `<span class="pill ${lvl === 'force' ? 'bad' : lvl === 'advise' ? 'warn' : lvl === 'on' ? 'ok' : ''}">${opts(r.g).find(o => o[0] === lvl)[1]}</span>`; };
  const tbl = g => `<div class="tblwrap"><table class="tbl ro rulestbl"><thead><tr><th>${T('เกณฑ์', 'Rule')}</th><th>${T('ที่มา', 'Source')}</th><th>${T('ระดับ', 'Level')}</th></tr></thead><tbody>${SCR_RULES.filter(r => r.g === g).map(r => `<tr><td><b>${tx(r.l)}</b>${r.user ? ` <span class="pill ok">${T('ผู้ใช้ระบบกำหนด', 'set by the service')}</span>` : ''}${r.n ? `<br><span class="muted small">${tx(r.n)}</span>` : ''}</td><td>${srcTag(r.src)}${r.sec ? secMark() : ''}</td><td>${cell(r)}</td></tr>`).join('')}</tbody></table></div>`;
  const step = (n, t, d) => `<li><span class="fl-n">${n}</span><div><b>${t}</b><p class="small muted">${d}</p></div></li>`;
  return `<section class="card"><h2>${T('ขั้นตอนการขอปรึกษาก่อนผ่าตัด', 'Pre-op consultation pathway')}</h2>${typeof cf7FlowHTML === 'function' ? cf7FlowHTML(null) : ''}<ol class="pathway">
      ${step(1, T('ศัลยแพทย์ส่งคำขอ (OPD หรือ IPD)', 'Surgeon sends the request (OPD or IPD)'), T('ระบุการผ่าตัด รายการปัญหา และความต้องการพิเศษด้านวิสัญญี', 'States the operation, the problem list and any special anesthesia requirement'))}
      ${step(2, T('แบบคัดกรองต้องครบก่อนส่ง', 'Screening must be complete first'), T('ผู้ป่วยตอบเองผ่าน QR code (ระบบแยก) หรือศัลยแพทย์กรอกแทน แล้วบันทึกความดันโลหิต ผลตรวจร่างกาย และผลตรวจที่ผิดปกติ', 'The patient answers through the QR code (separate system) or the surgeon fills it in; then blood pressure, examination and abnormal results are recorded'))}
      ${step(3, T('ถ้ามีข้อบ่งชี้ระดับ "บังคับ" — ต้องปรึกษาอายุรแพทย์ก่อน', 'If a "required" trigger is present — an internist comes first'), T(`ส่งปรึกษาในระบบ หรือบันทึกผลปรึกษาที่มีอยู่แล้ว (ไม่เกิน ${MED_PRIOR_DAYS} วัน) จึงส่งปรึกษาวิสัญญีได้ คำขอด่วนมาก (emergency) ข้ามขั้นนี้ได้`, `Send it in the system, or record an existing result (no older than ${MED_PRIOR_DAYS} days); then the anesthesia consult can go. Emergency requests skip this step.`))}
      ${step(4, T('ระบบคัดแยกผู้รับปรึกษา', 'The system triages who takes it'), T('ASA เบื้องต้น 1–2 และไม่มีความต้องการพิเศษ → วิสัญญีพยาบาลรับได้; ASA ≥ 3 หรือมีความต้องการพิเศษ → วิสัญญีแพทย์', 'Preliminary ASA 1–2 with no special requirement → a nurse anesthetist may take it; ASA ≥ 3 or a special requirement → an anesthesiologist'))}
      ${step(5, T('ทีมวิสัญญีตอบปรึกษา', 'The anesthesia team replies'), T('วิสัญญีพยาบาลส่งต่อวิสัญญีแพทย์ได้ทุกเมื่อ และต้องส่งต่อเมื่อประเมินได้ ASA ≥ 3 หรือคาดว่าใส่ท่อยาก คำตอบของแพทย์ประจำบ้านและนักเรียนต้องมีผู้รับรองก่อนถึงศัลยแพทย์', 'A nurse anesthetist can escalate at any time and must do so when the assessment gives ASA ≥ 3 or a difficult airway. Replies by residents and students need a co-signature before they reach the surgeon.'))}
    </ol></section>
    ${edit ? '' : demoHTML()}
    <section class="card"><h2>${T('เกณฑ์ "ต้องปรึกษาอายุรแพทย์ก่อน"', '"Internist first" rules')}</h2>
      <p class="small muted">${T('ร่างจากแนวทางราชวิทยาลัยวิสัญญีแพทย์ฯ 2564 (ขั้นที่ 4 ของแผนภูมิ) และ AHA/ACC 2026 เป็นหลัก โรคเรื้อรังที่คุมได้ดีไม่ต้องปรึกษาอายุรแพทย์เป็นกิจวัตร เกณฑ์ที่ระบุว่า "เกณฑ์ตัวอย่างของระบบ" ไม่มีแนวทางใดกำหนดตัวเลข หน่วยงานควรกำหนดเอง', 'Drafted mainly from the RCAT 2021 guideline (flowchart step 4) and AHA/ACC 2026. Stable, well-controlled disease does not need a routine internist visit. Rules tagged "App example (local)" have no guideline number behind them — the hospital should set its own.')}</p>${tbl('med')}</section>
    <section class="card"><h2>${T('เกณฑ์ "ต้องปรึกษาวิสัญญีแพทย์"', '"Anesthesiologist required" rules')}</h2>
      <p class="small muted">${T('สามข้อแรกเป็นเกณฑ์ที่ผู้ใช้ระบบกำหนด ข้อที่เหลือเป็นข้อเสนอของระบบให้พิจารณา', 'The first three were set by the service; the others are proposals to review.')}</p>${tbl('anes')}
      <p class="small"><b>${T('อุปกรณ์/วิธีจัดการทางเดินหายใจที่ไม่ใช่ routine', 'Non-routine airway devices and techniques')}:</b> ${SPECIAL_REQ.filter(x => x.g === 'air').map(x => esc(tx(x))).join(' · ')}</p></section>
    ${edit ? '' : ptRulesCardHTML()}
    <section class="card"><h2>${T('แหล่งอ้างอิง', 'Sources')}</h2><ul class="srclist">${SOURCES_SCREEN.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>`;
}
V.rules = () => `${pageHead(T('ขั้นตอนและเกณฑ์คัดกรอง', 'Pathway and screening rules'), T('ลำดับการขอปรึกษาก่อนผ่าตัด เกณฑ์ส่งปรึกษาอายุรแพทย์ และเกณฑ์คัดแยกผู้รับปรึกษา', 'How a pre-op consultation flows, when an internist comes first, and who takes the anesthesia consult'))}${rulesBody(false)}`;

/* ---------- administration ---------- */
const adminOnly = html => S.role === 'admin' ? html : `<p class="empty-msg">${T('เฉพาะผู้ดูแลระบบ', 'Administrators only')}</p>`;
V.adminUsers = () => adminOnly((() => {
  const us = S.db.users, cnt = k => us.filter(u => u.level === k && u.active).length;
  const lvSel = u => `<select class="in sm" data-act-change="userLevel" data-id="${u.id}" aria-label="${T('ระดับ', 'Level')}" ${u.id === S.user.id ? 'disabled' : ''}>${LEVELS.map(l => `<option value="${l.k}" ${l.k === u.level ? 'selected' : ''}>${l.n ? l.n + '. ' : ''}${tx(l)}</option>`).join('')}</select>`;
  return `${pageHead(T('ผู้ใช้และระดับสิทธิ์', 'Users and levels'), T('เพิ่มผู้ใช้ เปลี่ยนระดับ หรือระงับการใช้งาน — การเปลี่ยนแปลงอยู่ในเบราว์เซอร์นี้เท่านั้น', 'Add users, change levels or deactivate accounts — changes stay in this browser.'), `<button class="btn pri" data-act="userAdd">+ ${T('เพิ่มผู้ใช้', 'Add user')}</button>`)}
    <div class="counts lv">${LEVELS.map(l => `<div class="count"><b>${cnt(l.k)}</b><span>${l.n ? l.n + '. ' : ''}${tx(l)}</span></div>`).join('')}</div>
    <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('ชื่อผู้ใช้', 'Username')}</th><th>${T('ชื่อ', 'Name')}</th><th>${T('ระดับ', 'Level')}</th><th>${T('หน่วยงาน', 'Unit')}</th><th>${T('สถานะ', 'Status')}</th><th>${T('เข้าใช้ล่าสุด', 'Last sign-in')}</th><th>${T('จัดการ', 'Actions')}</th></tr></thead><tbody>
      ${us.map(u => `<tr><td><code>${u.u}</code></td><td><b>${esc(tx(u.name))}</b>${u.id === S.user.id ? ` <span class="pill">${T('คุณ', 'you')}</span>` : ''}</td><td>${lvSel(u)}</td><td>${esc(tx(u.unit))}</td><td>${u.active ? `<span class="st ok">${T('ใช้งาน', 'Active')}</span>` : `<span class="st mute">${T('ระงับ', 'Deactivated')}</span>`}</td><td>${u.last ? fmtDT(u.last) : '—'}</td>
        <td><button class="btn sm ghost" data-act="userToggle" data-id="${u.id}" ${u.id === S.user.id ? 'disabled' : ''}>${u.active ? T('ระงับ', 'Deactivate') : T('เปิดใช้', 'Activate')}</button> <button class="btn sm ghost" data-act="userPw" data-id="${u.id}">${T('รีเซ็ตรหัสผ่าน', 'Reset password')}</button></td></tr>`).join('')}</tbody></table></div>`;
})());
V.adminRules = () => adminOnly(`${pageHead(T('ตั้งค่าเกณฑ์คัดกรอง/คัดแยก', 'Screening and triage rules'), T('ปรับระดับของแต่ละเกณฑ์ ผลจะมีผลกับคำขอที่ยังไม่ได้ส่งทันที', 'Set the level of each rule; it applies at once to requests not yet sent.'), `<button class="btn ghost" data-act="rulesReset">${T('คืนค่าเริ่มต้น', 'Restore defaults')}</button>`)}${rulesBody(true)}`);
V.adminLog = () => adminOnly((() => {
  const log = S.db.log || [], st = STORE.mode === 'server';
  return `${pageHead(T('บันทึกการใช้งาน', 'Activity log'), T('การเข้า-ออกระบบ การจัดการผู้ใช้ และเหตุการณ์ในเส้นทางขอปรึกษา (ในเบราว์เซอร์นี้)', 'Sign-ins, user management and consultation pathway events (in this browser)'))}
    <section class="card"><h2>${T('ที่เก็บคำตอบแบบสอบถามผู้ป่วย', 'Patient questionnaire store')}</h2>
      <p>${st ? T('เชื่อมต่อกับที่เก็บกลางบน Google Apps Script — คำตอบจากมือถือผู้ป่วยส่งมาถึงจอนี้ได้ (เก็บ 24 ชั่วโมง สูงสุด 60 ชุด)', 'Connected to the shared store on Google Apps Script — answers from a patient\'s phone reach this screen (kept 24 hours, at most 60).') : T('โหมดทดสอบในเครื่อง — คำตอบเก็บในเบราว์เซอร์นี้เท่านั้น', 'Local test mode — answers are kept in this browser only.')}</p>
      <p class="small muted">${T('ซิงก์ล่าสุด', 'Last sync')}: ${SYNC.last || '—'} <span class="sep"></span> ${T('ได้รับในรอบนี้', 'received this session')}: ${SYNC.n}${SYNC.err ? ` <span class="sep"></span> <span class="bad-t">${esc(SYNC.err)}</span>` : ''}</p>
      <button class="btn" data-act="pqRefresh">${T('ดึงคำตอบล่าสุด', 'Fetch latest answers')}</button></section>
    <div class="tblwrap"><table class="tbl list"><thead><tr><th>${T('เวลา', 'Time')}</th><th>${T('ผู้ใช้', 'User')}</th><th>${T('ระดับ', 'Level')}</th><th>${T('เหตุการณ์', 'Event')}</th></tr></thead><tbody>
      ${log.length ? log.slice(0, 120).map(x => `<tr><td>${fmtDT(x.at)}</td><td><code>${esc(x.by)}</code></td><td>${x.lv ? tx(ROLES[x.lv]) : '—'}</td><td>${esc(tx(x.msg))}</td></tr>`).join('') : `<tr class="empty"><td colspan="4">${T('ยังไม่มีเหตุการณ์', 'Nothing yet')}</td></tr>`}</tbody></table></div>`;
})());

Object.assign(ACTS, {
  login: () => { const r = doLogin($('#li-u').value, $('#li-pw').value); if (!r.ok) { $('#li-err').textContent = r.err; return; } go_(S.sys ? SYSTEMS[S.sys].home : 'systems'); },
  loginAs: b => { const r = doLogin(b.dataset.u, DEMO_PW); if (!r.ok) { toast(r.err, 'warn'); return; } go_(S.sys ? SYSTEMS[S.sys].home : 'systems'); },
  logout: () => doLogout(),
  demoGo: b => { const x = DEMO_STEPS[+b.dataset.i]; if (!x) return; if (!S.user || S.user.u !== x.u) { const r = doLogin(x.u, DEMO_PW); if (!r.ok) { toast(r.err, 'warn'); return; } toast(T(`เข้าสู่ระบบเป็น ${me()}`, `Signed in as ${me()}`)); } go_(x.v, { ...x.p }); window.scrollTo(0, 0); },
  sysPick: () => { if (sysFor(S.role).length > 1) S.sys = null; savePrefs(); go_('systems'); },
  sysEnter: b => { const k = b.dataset.sys; if (!sysFor(S.role).includes(k)) return; S.sys = k; savePrefs(); addLog('sys', L(`เข้าระบบ: ${SYSTEMS[k].l.th}`, `Entered: ${SYSTEMS[k].l.en}`)); go_(SYSTEMS[k].home); },
  pqRefresh: async b => { b.disabled = true; const n = await pqSync(); toast(SYNC.err ? T('เชื่อมต่อที่เก็บคำตอบไม่ได้', 'Could not reach the answer store') : n ? T(`ได้รับคำตอบใหม่ ${n} ชุด`, `${n} new questionnaire${n > 1 ? 's' : ''}`) : T('ไม่มีคำตอบใหม่', 'No new answers'), SYNC.err ? 'warn' : ''); S.keepScroll = true; render(); },
  userAdd: () => modal({ title: T('เพิ่มผู้ใช้', 'Add user'), body: `<label class="fl" for="nu-u">${T('ชื่อผู้ใช้ (a-z, 0-9, 3–20 ตัว)', 'Username (a-z, 0-9, 3–20 characters)')}</label><input class="in" id="nu-u" autocomplete="off" autocapitalize="none">
      <label class="fl" for="nu-n">${T('ชื่อ-สกุล', 'Full name')}</label><input class="in" id="nu-n" autocomplete="off">
      <label class="fl" for="nu-l">${T('ระดับ', 'Level')}</label><select class="in" id="nu-l">${LEVELS.map(l => `<option value="${l.k}">${l.n ? l.n + '. ' : ''}${tx(l)}</option>`).join('')}</select>
      <label class="fl" for="nu-d">${T('หน่วยงาน', 'Unit')}</label><input class="in" id="nu-d" autocomplete="off"><p id="nu-err" class="bad-t small" role="alert"></p>
      <p class="small muted">${T('บัญชีใหม่ใช้รหัสผ่านทดลอง demo', 'New accounts use the demo password "demo".')}</p>`,
    actions: [{ label: T('ยกเลิก', 'Cancel'), kind: 'ghost' }, { label: T('เพิ่มผู้ใช้', 'Add user'), kind: 'pri', fn: () => {
      const u = $('#nu-u').value.trim().toLowerCase(), n = $('#nu-n').value.trim(), lv = $('#nu-l').value, d = $('#nu-d').value.trim(), err = m => { $('#nu-err').textContent = m; return false; };
      if (!/^[a-z0-9._-]{3,20}$/.test(u)) return err(T('ชื่อผู้ใช้ต้องเป็น a-z, 0-9 ยาว 3–20 ตัว', 'Username must be 3–20 characters: a-z, 0-9'));
      if (userByName(u)) return err(T('ชื่อผู้ใช้นี้มีอยู่แล้ว', 'That username already exists'));
      if (!n) return err(T('กรุณาใส่ชื่อ-สกุล', 'Enter a full name'));
      S.db.users.push({ id: 'U-' + u, u, name: L(n, n), level: lv, unit: L(d || '—', d || '—'), active: true, last: null, added: true });
      addLog('user', L(`เพิ่มผู้ใช้ ${u} (${LEVEL[lv].th})`, `Added user ${u} (${LEVEL[lv].en})`)); toast(T('เพิ่มผู้ใช้แล้ว', 'User added'), 'ok'); S.keepScroll = true; render();
    } }] }),
  userToggle: b => { const u = S.db.users.find(x => x.id === b.dataset.id); if (!u || u.id === S.user.id) return;
    if (u.active && u.level === 'admin' && S.db.users.filter(x => x.level === 'admin' && x.active).length <= 1) { toast(T('ต้องมีผู้ดูแลระบบที่ใช้งานอย่างน้อย 1 คน', 'At least one active administrator is required'), 'warn'); return; }
    u.active = !u.active; addLog('user', L(`${u.active ? 'เปิดใช้' : 'ระงับ'}บัญชี ${u.u}`, `${u.active ? 'Activated' : 'Deactivated'} ${u.u}`)); S.keepScroll = true; render(); },
  userPw: b => { const u = S.db.users.find(x => x.id === b.dataset.id); addLog('user', L(`รีเซ็ตรหัสผ่านของ ${u.u}`, `Reset the password of ${u.u}`)); toast(T(`รีเซ็ตรหัสผ่านของ ${u.u} เป็นรหัสทดลองแล้ว (จำลอง)`, `Password of ${u.u} reset to the demo password (simulated)`), 'ok'); },
  rulesReset: () => { S.db.rules = {}; addLog('rule', L('คืนค่าเกณฑ์เริ่มต้นทั้งหมด', 'Restored all default rules')); toast(T('คืนค่าเริ่มต้นแล้ว', 'Defaults restored'), 'ok'); S.keepScroll = true; render(); }
});
document.addEventListener('change', e => {
  const el = e.target, a = el.dataset.actChange;
  if (a === 'userLevel' && S.role === 'admin') {
    const u = S.db.users.find(x => x.id === el.dataset.id); if (!u) return;
    if (u.level === 'admin' && el.value !== 'admin' && S.db.users.filter(x => x.level === 'admin' && x.active).length <= 1) { toast(T('ต้องมีผู้ดูแลระบบอย่างน้อย 1 คน', 'At least one administrator is required'), 'warn'); S.keepScroll = true; render(); return; }
    addLog('user', L(`เปลี่ยนระดับของ ${u.u}: ${LEVEL[u.level].th} → ${LEVEL[el.value].th}`, `Changed the level of ${u.u}: ${LEVEL[u.level].en} → ${LEVEL[el.value].en}`));
    u.level = el.value; toast(T('เปลี่ยนระดับแล้ว', 'Level changed'), 'ok'); S.keepScroll = true; render();
  }
  if (a === 'ruleSet' && S.role === 'admin') {
    const r = SCR_RULE[el.dataset.id]; if (!r) return;
    if (el.value === r.def) delete S.db.rules[r.id]; else S.db.rules[r.id] = el.value;
    addLog('rule', L(`ตั้งเกณฑ์ "${r.l.th}" เป็น ${el.value}`, `Set rule "${r.l.en}" to ${el.value}`)); S.keepScroll = true; render();
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'li-u' || e.target.id === 'li-pw')) { e.preventDefault(); ACTS.login(); } });

/* v5: what staff should know about the patient questionnaire's languages before showing it to patients */
function ptRulesCardHTML() {
  return `<section class="card ptrules"><h2>${T('แบบสอบถามผู้ป่วย 14 ภาษา', 'The patient questionnaire in 14 languages')}</h2>
    <p class="small">${PT_LANGS.map(l => `<span class="pqlang">${flagSVG(l.flag)} <span lang="${l.tag}">${esc(l.own)}</span></span>`).join(' · ')}</p>
    <ul class="small">
      <li>${T('ภาษาไทยและอังกฤษเขียนโดยทีม ส่วนอีก 12 ภาษาเป็นคำแปลโดย AI ที่ยังไม่ได้ตรวจโดยเจ้าของภาษาหรือผู้แปลทางการแพทย์ — เมียนมา ลาว และเขมร มีความมั่นใจต่ำที่สุด ต้องให้ผู้แปลที่มีคุณสมบัติตรวจก่อนใช้กับผู้ป่วยจริง', 'Thai and English are written by the team; the other 12 are AI translations not yet reviewed by native speakers or medical translators — Burmese, Lao and Khmer are the least certain. Have them checked by qualified translators before use with real patients.')}</li>
      <li>${T('ชื่อยาเขียนเป็นภาษานั้นแล้วตามด้วยชื่อสากลในวงเล็บ เช่น วาร์ฟาริน (warfarin) — ชื่อยาภาษาเมียนมา ลาว เขมร เป็นการถอดเสียง จึงต้องมีชื่อสากลกำกับเสมอ', 'Drug names are written in the language with the international name in brackets, e.g. วาร์ฟาริน (warfarin) — Burmese, Lao and Khmer names are transliterations, so the international name always follows.')}</li>
      <li>${T('เสียงอ่านใช้เสียงในเครื่องของผู้ป่วย: iPhone iPad Mac และ Android ส่วนใหญ่ไม่มีเสียงภาษาเมียนมาและลาว (เขมรมีบน Android บางรุ่น) ระบบจะซ่อนปุ่มฟังและบอกผู้ป่วยเป็นภาษานั้น — ควรให้เจ้าหน้าที่หรือล่ามช่วยอ่าน', 'Reading aloud uses the patient\'s device voices: iPhone, iPad, Mac and most Android phones have no Burmese or Lao voice (Khmer only on some Android phones); the listen buttons are then hidden and the patient is told — offer staff or an interpreter to read.')}</li>
      <li>${T('คำตอบแบบเลือกแสดงให้เจ้าหน้าที่เป็นภาษาของเจ้าหน้าที่ ข้อความที่ผู้ป่วยพิมพ์แสดงตามที่พิมพ์ และระบุภาษาที่ผู้ป่วยใช้ — ทบทวนคำตอบกับผู้ป่วยทุกครั้งในวันนัด', 'Choices are shown to staff in the staff language, typed text as typed, with the patient\'s language named — always go through the answers with the patient at the visit.')}</li>
      <li>${T('ออกแบบตาม WCAG 2.2 ระดับ AA (= TWCAG 2025): ปรับขนาดตัวอักษร 4 ระดับ ใช้แป้นพิมพ์และโปรแกรมอ่านหน้าจอได้ ไม่ใช้สีอย่างเดียวในการสื่อความหมาย ตัวอักษร contrast ≥ 7:1 ปุ่ม ≥ 44 × 44 px', 'Designed to WCAG 2.2 level AA (= TWCAG 2025): 4 text sizes, keyboard and screen-reader use, nothing told by colour alone, text contrast ≥ 7:1, targets ≥ 44 × 44 px.')}</li>
    </ul></section>`;
}
