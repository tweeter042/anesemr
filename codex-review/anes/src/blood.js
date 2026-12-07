/* ===== v6 — Blood readiness and pre-operative anemia =====
   p.bb = what the blood bank has done for this patient (group, antibody screen, sample time, red cell units crossmatched).
   For the mock patients it is read from the older text fields (p.blood), which stay in step (kb-inv.js reads p.blood.ts).
   MSBOS_EX is an EXAMPLE schedule for the mock-up. A real schedule is derived by each hospital from its own figures —
   crossmatch-to-transfusion ratio, share of patients transfused, units per patient (see SOURCES_BLOOD). */
const MSBOS_EX = {
  none: ['cataract', 'vitreoretinal', 'breastMinor', 'breastConserving', 'superficial', 'avf', 'hemorrhoid', 'endoscopy', 'pedHernia', 'inguinal', 'herniaOther', 'hallux', 'rotatorCuff', 'lapChole', 'appendicectomy', 'tonsil', 'cleftPalate'],
  ts: ['openChole', 'thyroid', 'breast', 'breastRecon', 'lapColorectal', 'bariatric', 'hystLap', 'vulvarVaginal', 'turp', 'prostatectomy', 'laminectomy', 'cervicalSpine', 'tka', 'tha', 'tsa', 'cesarean', 'vats', 'carotid', 'evar', 'amputation', 'other'],
  xm: { openColorectal: 2, gastrectomy: 2, hystOpen: 2, prostatectomyOpen: 2, nephrectomy: 2, hipFracture: 2, spineFusion: 2, craniotomy: 2, headNeck: 2, thoracotomy: 2, pneumonectomy: 2, leBypass: 2, emergLap: 2, esophagectomy: 2, neonatal: 1,
    cystectomy: 3, whipple: 3, traumaLap: 4, liver: 4, spineDeformity: 4, openAortic: 4, cardiac: 4, crsHipec: 4, liverTx: 6 }
};
function msbosFor(k) {
  if (MSBOS_EX.xm[k]) return { o: 'xm', u: MSBOS_EX.xm[k] };
  if (MSBOS_EX.none.includes(k)) return { o: 'none', u: 0 };
  return { o: 'ts', u: 0 };
}
const MSBOS_L = { none: L('ไม่ต้องเตรียมเลือด', 'No blood test needed'), ts: L('Group & screen (ยังไม่ต้อง crossmatch)', 'Group and screen only'), xm: L('Crossmatch', 'Crossmatch') };
const msbosText = n => n.o === 'xm' ? T(`Crossmatch เม็ดเลือดแดง ${n.u} ยูนิต`, `Crossmatch ${n.u} red cell unit${n.u > 1 ? 's' : ''}`) : tx(MSBOS_L[n.o]);
const BB_VALID_H = 72;   /* hours a group-and-screen sample stays usable (example; the blood bank's own rule applies) */

/* ---------- blood bank record ---------- */
function bbParse(p) {
  const b = p.blood || {}, ts = String(b.ts || ''), un = String(b.units || ''), m = un.match(/PRC\s*(\d+)\s*unit/i);
  const none = !ts || /not required/i.test(ts);
  return { abo: b.abo || '', rh: b.rh || '', screen: none ? 'none' : 'neg', ab: '', sampleAt: none ? '' : (p.labsAt || ''), xm: m ? +m[1] : 0, xmState: /in progress/i.test(ts) ? 'prog' : m ? 'done' : '',
    other: un.replace(/PRC\s*\d+\s*units?(\s*reserved)?(\s*\(G\/M\))?/i, '').replace(/^[\s,—-]+|[\s,]+$/g, '') };
}
/* examples that the old text could not express */
const BB_SEED = { P5: { screen: 'pos', ab: 'anti-E', xm: 0, xmState: '', note: L('พบ antibody (anti-E): ต้องหาเลือดที่ไม่มี antigen E ใช้เวลานานกว่าปกติ', 'Antibody found (anti-E): antigen-negative units take longer to find') }, P23: { screen: 'none' }, P31: { screen: 'none' }, P57: { screen: 'pend', sampleAt: 'now' } };
function bloodSeed(db) {
  Object.values(db.P).forEach(p => { if (!p.blood && !BB_SEED[p.id]) return; p.bb = { ...bbParse(p), ...(BB_SEED[p.id] || {}) }; if (p.bb.sampleAt === 'now') p.bb.sampleAt = `${TODAY} ${hm(addMin(NOW, -40))}`; if (BB_SEED[p.id]) bbToText(p); });
}
/* keep the older text fields in step with the structured record */
function bbToText(p) {
  const b = p.bb; p.blood = p.blood || { abo: b.abo || 'O', rh: b.rh || 'Positive' };
  p.blood.ts = b.screen === 'none' ? 'Not required' : b.screen === 'pend' ? 'Type & screen in progress' : b.screen === 'pos' ? `Antibody screen positive${b.ab ? ' (' + b.ab + ')' : ''}` : b.xmState === 'prog' ? 'Crossmatch in progress' : b.xm ? 'Crossmatch done' : 'Type & screen done';
  p.blood.units = [b.xm ? `PRC ${b.xm} unit${b.xm > 1 ? 's' : ''}` : '', b.other || ''].filter(Boolean).join(', ') || '—';
}
const bbOf = p => p.bb || (p.bb = p.blood ? bbParse(p) : { abo: '', rh: '', screen: 'none', ab: '', sampleAt: '', xm: 0, xmState: '', other: '' });
const bbSampleOk = b => { if (!b.sampleAt) return false; const h = (NOW - new Date(b.sampleAt.replace(' ', 'T'))) / 3600e3; return h <= BB_VALID_H; };

/* ---------- anemia (WHO 2024 haemoglobin cut-offs, g/dL) ---------- */
function anemiaCut(p, preg) {
  const a = ageYMD(p.dob), y = a.y + a.m / 12;
  if (preg) return { cut: 11, mod: 10, sev: 7, who: T('หญิงตั้งครรภ์', 'pregnancy') };
  if (y < 0.5) return null;
  if (y < 2) return { cut: 10.5, mod: 9.5, sev: 7, who: T('เด็ก 6–23 เดือน', 'children 6–23 months') };
  if (y < 5) return { cut: 11, mod: 10, sev: 7, who: T('เด็ก 24–59 เดือน', 'children 24–59 months') };
  if (y < 12) return { cut: 11.5, mod: 11, sev: 8, who: T('เด็ก 5–11 ปี', 'children 5–11 years') };
  if (y < 15) return { cut: 12, mod: 11, sev: 8, who: T('เด็ก 12–14 ปี', 'children 12–14 years') };
  return p.sex === 'F' ? { cut: 12, mod: 11, sev: 8, who: T('หญิงไม่ตั้งครรภ์', 'non-pregnant women') } : { cut: 13, mod: 11, sev: 8, who: T('ชาย', 'men') };
}
/* { hb, cut, grade: '' | 'mild' | 'mod' | 'sev', who } or null when there is no haemoglobin */
function anemiaOf(p, preg) {
  const hb = num((p.labs || {}).Hb), c = anemiaCut(p, preg); if (hb == null || !c) return null;
  return { hb, cut: c.cut, who: c.who, grade: hb >= c.cut ? '' : hb < c.sev ? 'sev' : hb < c.mod ? 'mod' : 'mild' };
}
const ANEMIA_L = { mild: L('ซีดเล็กน้อย', 'Mild anemia'), mod: L('ซีดปานกลาง', 'Moderate anemia'), sev: L('ซีดรุนแรง', 'Severe anemia') };
const casePreg = c => !!c && (/cesarean|obstetric/i.test(c.preop.op || c.surgeonOp || '') || (c.preop.ros_ob || []).some(x => /pregnan/i.test(x)));

/* ---------- is the blood ready for this case? ---------- */
const BL_ST = { ok: { tone: 'ok', ic: 'check', l: L('เลือดพร้อม', 'Blood ready') }, na: { tone: '', ic: 'check', l: L('ไม่ต้องเตรียมเลือด', 'No blood needed') }, none: { tone: 'bad', ic: 'alert', l: L('ยังไม่ได้ส่ง group & screen', 'Group and screen not sent') },
  short: { tone: 'bad', ic: 'alert', l: L('เตรียมเลือดไม่ครบ', 'Fewer units than the schedule') }, wait: { tone: 'warn', ic: 'timer', l: L('รอผลจากธนาคารเลือด', 'Waiting for the blood bank') }, exp: { tone: 'warn', ic: 'timer', l: L('ตัวอย่างเลือดเกินกำหนด', 'Sample out of date') } };
function bloodEval(c) {
  const p = pt(c.pid), b = bbOf(p), pc = procOf({ proc: c.preop.proc, op: c.preop.op || c.surgeonOp }), need = msbosFor(pc ? pc.k : 'other'), msgs = [], an = anemiaOf(p, casePreg(c));
  let st;
  if (need.o === 'none') st = 'na';
  else if (b.screen === 'none') { st = 'none'; msgs.push(L('ยังไม่มีผลหมู่เลือดและ antibody screen', 'No blood group and antibody screen on file')); }
  else if (b.screen === 'pend') { st = 'wait'; msgs.push(L('ส่งตัวอย่างแล้ว รอผล group & screen', 'Sample sent, group and screen pending')); }
  else if (b.screen === 'pos' && !(b.xm >= Math.max(need.u, 2) && b.xmState === 'done')) { st = 'wait'; msgs.push(L(`พบ antibody${b.ab ? ' (' + b.ab + ')' : ''} — ต้อง crossmatch เลือดที่เข้ากันได้ไว้ล่วงหน้าอย่างน้อย ${Math.max(need.u, 2)} ยูนิต แม้ตารางจะแนะนำเพียง group & screen`, `Antibody found${b.ab ? ' (' + b.ab + ')' : ''} — crossmatch at least ${Math.max(need.u, 2)} compatible units in advance, even where the schedule says group and screen only`)); }
  else if (!bbSampleOk(b) && !(b.xm && b.xmState === 'done')) { st = 'exp'; msgs.push(L(`ตัวอย่างเลือดเก็บไว้เกิน ${BB_VALID_H} ชั่วโมง ต้องส่งใหม่`, `The sample is older than ${BB_VALID_H} hours and must be repeated`)); }
  else if (need.o === 'xm' && b.xmState === 'prog') { st = 'wait'; msgs.push(L('กำลัง crossmatch', 'Crossmatch in progress')); }
  else if (need.o === 'xm' && b.xm < need.u) { st = 'short'; msgs.push(L(`ตารางแนะนำ ${need.u} ยูนิต เตรียมไว้ ${b.xm} ยูนิต`, `Schedule suggests ${need.u} units; ${b.xm} crossmatched`)); }
  else st = 'ok';
  if (need.o !== 'xm' && b.xm > 0) msgs.push(L(`เตรียม crossmatch ไว้ ${b.xm} ยูนิต ทั้งที่ตารางแนะนำเพียง ${need.o === 'ts' ? 'group & screen' : 'ไม่ต้องเตรียม'} — เลือดที่จองไว้คนอื่นใช้ไม่ได้ (ดูอัตราส่วน C/T)`, `${b.xm} units crossmatched although the schedule says ${need.o === 'ts' ? 'group and screen only' : 'no test'} — reserved units are unavailable to others (watch the C/T ratio)`));
  if (need.o === 'xm' && b.xm > need.u + 1) msgs.push(L(`เตรียมไว้มากกว่าตาราง (${b.xm} จาก ${need.u} ยูนิต)`, `More units than the schedule (${b.xm} vs ${need.u})`));
  /* things that make transfusion more likely than the schedule assumes */
  const lb = p.labs || {}, more = [];
  if (an && (an.grade === 'mod' || an.grade === 'sev')) more.push(L(`Hb ${an.hb} g/dL`, `Hb ${an.hb} g/dL`));
  if (num(lb.Plt) != null && lb.Plt < 100) more.push(L(`เกล็ดเลือด ${lb.Plt} ×10³/µL`, `platelets ${lb.Plt} ×10³/µL`));
  if (num(lb.INR) != null && lb.INR > 1.5) more.push(L(`INR ${lb.INR}`, `INR ${lb.INR}`));
  if (more.length && need.o !== 'none') msgs.push(L(`มีปัจจัยที่เพิ่มโอกาสได้รับเลือด (${more.map(x => x.th).join(', ')}) — พิจารณาเตรียมมากกว่าตาราง`, `Factors that make transfusion more likely (${more.map(x => x.en).join(', ')}) — consider more than the schedule`));
  return { st, need, b, msgs, an, proc: pc, p };
}
const bloodChip = c => { const e = bloodEval(c), s = BL_ST[e.st]; return e.st === 'na' && !(e.an && e.an.grade) ? '' : `<span class="bl-chip ${s.tone}">${ico(e.st === 'ok' || e.st === 'na' ? 'drop' : s.ic)}${e.st === 'na' ? tx(ANEMIA_L[e.an.grade]) : tx(s.l)}</span>`; };

function anemiaHTML(p, an, c) {
  if (!an) return `<p class="muted small">${T('ยังไม่มีผล Hb — ประเมินภาวะซีดไม่ได้', 'No haemoglobin result — anemia cannot be assessed')}</p>`;
  const ser = labSeries(p.id, 'Hb'), mcv = num((resOf(p.id, 'lab').find(r => r.vals.MCV != null) || { vals: {} }).vals.MCV), pc = c ? procOf({ proc: c.preop.proc, op: c.preop.op || c.surgeonOp }) : null, major = pc && pc.grade === 'major', el = c && !(c.preop.asaE || []).includes('E');
  const below13 = an.hb < 13 && !an.grade && major;
  return `<div class="bl-an ${an.grade ? 'on' : ''}"><div class="bl-an-h">${ico(an.grade ? 'alert' : 'check')}<b>${an.grade ? tx(ANEMIA_L[an.grade]) : T('ไม่ซีดตามเกณฑ์ WHO', 'Not anemic by the WHO cut-off')}</b> <span>Hb ${an.hb} g/dL <span class="muted">(${T('เกณฑ์', 'cut-off')} &lt; ${an.cut} — ${an.who})</span></span>${ser.length > 1 ? `<span class="bl-sp" title="${T('แนวโน้ม Hb', 'Hb trend')}">${ch6Spark(ser.map(x => x.v), 96, 26)}<span class="muted small">${ser.map(x => x.v).join(' → ')}</span></span>` : ''}</div>
    ${an.grade || below13 ? `<ul class="bl-ul">${[
      an.grade && el && major ? T('ผ่าตัดใหญ่ที่เลื่อนได้: หาสาเหตุและแก้ไขภาวะซีดก่อนผ่าตัด (ฉันทามติสากล 2017; ERAS)', 'Major elective surgery: find the cause and correct the anemia before the operation (international consensus 2017; ERAS)') : an.grade ? T('หาสาเหตุของภาวะซีด และวางแผนการให้เลือดร่วมกับศัลยแพทย์', 'Look for the cause of the anemia and plan transfusion with the surgeon') : '',
      below13 ? T('Hb ต่ำกว่า 13 g/dL: ฉันทามติสากล 2017 แนะนำให้ตรวจหาสาเหตุในทั้งสองเพศก่อนผ่าตัดใหญ่', 'Hb below 13 g/dL: the 2017 international consensus advises investigation in both sexes before major surgery') : '',
      mcv != null && mcv < 80 ? T(`MCV ${mcv} fL (เม็ดเลือดแดงขนาดเล็ก): ตรวจ ferritin และ transferrin saturation; ในประเทศไทยนึกถึงธาลัสซีเมีย/Hb E ร่วมด้วย`, `MCV ${mcv} fL (microcytic): check ferritin and transferrin saturation; in Thailand also think of thalassemia / Hb E`) : an.grade ? T('ขั้นแรก: ferritin และ transferrin saturation เพื่อแยกภาวะขาดเหล็ก', 'First step: ferritin and transferrin saturation to look for iron deficiency') : '',
      an.grade === 'sev' ? T('Hb ต่ำกว่าเกณฑ์ซีดรุนแรง — ปรึกษาอายุรแพทย์/โลหิตแพทย์ก่อนผ่าตัดที่ไม่เร่งด่วน', 'Severe anemia — consult medicine / haematology before non-urgent surgery') : ''].filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
}
function bloodCardHTML(c) {
  const e = bloodEval(c), s = BL_ST[e.st], b = e.b, can = !!(ROLES[S.role] && ROLES[S.role].anes), p = e.p;
  const scr = { none: T('ยังไม่ได้ตรวจ', 'Not done'), pend: T('รอผล', 'Pending'), neg: T('ไม่พบ antibody', 'Negative'), pos: `${T('พบ antibody', 'Positive')}${b.ab ? ' (' + esc(b.ab) + ')' : ''}` }[b.screen];
  const rows = [[T('หมู่เลือด', 'Blood group'), b.abo ? `${esc(b.abo)} Rh ${esc(b.rh || '')}` : '—'], [T('Antibody screen', 'Antibody screen'), b.screen === 'pos' ? `<b class="bad-t">${scr}</b>` : scr], [T('ตัวอย่างเลือด', 'Sample'), b.sampleAt ? `${fmtDT(b.sampleAt)} ${bbSampleOk(b) ? `<span class="muted small">(${T(`ใช้ได้ ${BB_VALID_H} ชม.`, `valid ${BB_VALID_H} h`)})</span>` : `<span class="bad-t small">(${T('เกินกำหนด', 'out of date')})</span>`}` : '—'],
    [T('เม็ดเลือดแดงที่ crossmatch ไว้', 'Red cells crossmatched'), b.xm ? `<b>${b.xm} ${T('ยูนิต', b.xm > 1 ? 'units' : 'unit')}</b>${b.xmState === 'prog' ? ` <span class="muted small">(${T('กำลังทำ', 'in progress')})</span>` : ''}` : T('ยังไม่มี', 'None')], b.other ? [T('ส่วนประกอบอื่น', 'Other components'), esc(b.other)] : null].filter(Boolean);
  return `<div class="bl-card" data-bl="${c.id}"><div class="bl-st ${s.tone}">${ico(s.ic)}<b>${tx(s.l)}</b>${e.proc ? `<span class="muted">${esc(tx(e.proc.l))}</span>` : ''}</div>
    <div class="bl-grid"><div><h4>${ico('bag')}${T('ธนาคารเลือด', 'Blood bank')}</h4><dl class="bl-dl">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
      <div><h4>${ico('clipok')}${T('ตารางเตรียมเลือดตามชนิดผ่าตัด', 'Blood ordering schedule')} <span class="pill srcmark">${T('ตัวอย่าง', 'example')}</span></h4><p class="bl-need">${msbosText(e.need)}</p>
        <p class="small muted">${T('ตารางตัวอย่างสำหรับระบบต้นแบบ — โรงพยาบาลต้องคำนวณจากข้อมูลของตนเอง: ถ้าเฉลี่ยใช้เลือดน้อยกว่า 0.5 ยูนิตต่อราย ใช้ group & screen; ถ้ามากกว่า ให้ crossmatch ประมาณ 1.5 เท่าของค่าเฉลี่ย และให้ดุลยพินิจทางคลินิกอยู่เหนือตารางเสมอ', 'An example schedule for the mock-up — each hospital derives its own: under 0.5 units used per patient on average, group and screen; above that, crossmatch about 1.5 times the average. Clinical judgment always comes before the schedule.')}</p></div></div>
    ${e.msgs.length ? `<ul class="bl-ul">${e.msgs.map(m => `<li>${tx(m)}</li>`).join('')}</ul>` : ''}
    ${anemiaHTML(p, e.an, c)}
    ${can ? `<div class="bl-act">${['none', 'exp'].includes(e.st) ? `<button type="button" class="btn sm" data-act="bbSend" data-id="${c.id}">${ico('send')}${T('ส่งตรวจ group & screen', 'Send group and screen')}</button>` : ''}${e.need.o === 'xm' && b.screen !== 'none' && b.screen !== 'pend' && b.xm < e.need.u ? `<button type="button" class="btn sm" data-act="bbXm" data-id="${c.id}" data-u="${e.need.u}">${ico('bag')}${T(`ขอ crossmatch ให้ครบ ${e.need.u} ยูนิต`, `Request crossmatch up to ${e.need.u} units`)}</button>` : ''}${b.screen === 'pos' && b.xm < Math.max(e.need.u, 2) ? `<button type="button" class="btn sm" data-act="bbXm" data-id="${c.id}" data-u="${Math.max(e.need.u, 2)}">${ico('bag')}${T(`ขอ crossmatch เลือดที่เข้ากันได้ ${Math.max(e.need.u, 2)} ยูนิต`, `Request ${Math.max(e.need.u, 2)} compatible units`)}</button>` : ''}${b.screen === 'pend' ? `<button type="button" class="btn sm" data-act="bbResult" data-id="${c.id}">${ico('refresh')}${T('รับผลจากธนาคารเลือด (จำลอง)', 'Receive the blood bank result (simulated)')}</button>` : ''}</div>` : ''}</div>`;
}
/* the old text block is kept for patients shown without a case */
function bloodBlockV6(ctx) { return ctx && ctx.c ? bloodCardHTML(ctx.c) : bloodBlock(ctx.p); }

/* ---------- page: blood readiness for the operating list ---------- */
V.blood = q => {
  const when = q.when || 'today', list = S.db.cases.filter(c => (when === 'all' || c.date === TODAY) && ['booked', 'preop', 'ready', 'intraop'].includes(c.status)).sort((a, b) => a.or.localeCompare(b.or));
  const ev = list.map(c => ({ c, e: bloodEval(c) })), n = k => ev.filter(x => k(x.e)).length;
  const xm = ev.reduce((a, x) => a + (x.e.b.xm || 0), 0), need = ev.reduce((a, x) => a + x.e.need.u, 0);
  return `${pageHead(T('ความพร้อมของเลือด', 'Blood readiness'), T('เทียบสิ่งที่ธนาคารเลือดเตรียมไว้กับตารางเตรียมเลือดตามชนิดผ่าตัด และเตือนภาวะซีดก่อนผ่าตัด', 'What the blood bank has prepared against the ordering schedule for each operation, with a pre-operative anemia warning'))}
    <div class="counts lv">${[[n(e => ['ok', 'na'].includes(e.st)), T('พร้อม / ไม่ต้องเตรียม', 'ready / none needed'), 'check'], [n(e => ['none', 'short'].includes(e.st)), T('ยังไม่พร้อม', 'not ready'), 'alert'], [n(e => ['wait', 'exp'].includes(e.st)), T('รอธนาคารเลือด', 'waiting'), 'timer'], [n(e => e.an && e.an.grade), T('มีภาวะซีด', 'anemic'), 'drop'], [`${xm}/${need}`, T('ยูนิตที่ crossmatch / ตามตาราง', 'units crossmatched / scheduled'), 'bag']].map(([v, l, ic]) => `<div class="count ix-count">${ico(ic)}<b>${v}</b><span>${l}</span></div>`).join('')}</div>
    <div class="filters"><div class="chips">${[['today', T('ผ่าตัดวันนี้', 'Today\'s list')], ['all', T('ทุกวัน', 'Every day')]].map(([k, l]) => `<button class="seg-b ${when === k ? 'on' : ''}" data-go="blood" data-when="${k}" aria-pressed="${when === k}">${l}</button>`).join('')}</div></div>
    <div class="tblwrap"><table class="tbl list bl-tbl"><thead><tr><th>${T('ห้อง', 'OR')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('การผ่าตัด', 'Operation')}</th><th>Hb</th><th>${T('ตารางแนะนำ', 'Schedule')}</th><th>${T('ธนาคารเลือด', 'Blood bank')}</th><th>${T('สถานะ', 'Status')}</th></tr></thead><tbody>
    ${ev.map(({ c, e }) => { const s = BL_ST[e.st], b = e.b; return `<tr class="click ${['none', 'short'].includes(e.st) ? 'alert' : ''}" data-go="case" data-id="${c.id}" data-tab="preop"><td><b>${esc(c.or)}</b><br><span class="muted small">${c.start}</span></td><td>${esc(ptName(e.p))}<br><span class="muted small">HN ${e.p.hn}</span></td><td>${esc(c.preop.op || c.surgeonOp)}</td>
      <td>${e.an ? `<span class="${e.an.grade ? 'bad-t' : ''}">${e.an.hb}</span>${e.an.grade ? `<br><span class="small bad-t">${tx(ANEMIA_L[e.an.grade])}</span>` : ''}` : '<span class="muted">—</span>'}</td>
      <td>${msbosText(e.need)}</td><td><span class="nowrap">${b.abo ? `${esc(b.abo)}${/pos/i.test(b.rh) ? '+' : /neg/i.test(b.rh) ? '−' : ''}` : '—'} <span class="sep"></span> ${b.screen === 'none' ? T('ไม่มี G&S', 'no G&S') : b.screen === 'pend' ? T('รอ G&S', 'G&S pending') : b.screen === 'pos' ? `<b class="bad-t">${T('พบ antibody', 'antibody +')}</b>` : 'G&S'}</span>${b.xm ? `<br><b class="nowrap">PRC ${b.xm} ${T('ยูนิต', 'U')}</b>` : ''}${b.other ? `<br><span class="muted small">${esc(b.other)}</span>` : ''}</td>
      <td><span class="bl-chip ${s.tone}">${ico(s.ic)}${tx(s.l)}</span>${e.msgs.length ? `<br><span class="small muted">${esc(tx(e.msgs[0]))}</span>` : ''}</td></tr>`; }).join('') || `<tr class="empty"><td colspan="7">${T('ไม่มีเคส', 'No cases')}</td></tr>`}
    </tbody></table></div>
    <section class="card bl-how"><h2>${ico('info')}${T('ตัวเลขที่ใช้ดูว่าเตรียมเลือดเหมาะสมหรือไม่', 'Figures that show whether blood ordering is appropriate')}</h2>
      <dl class="rs-rep"><div><dt>C/T ratio</dt><dd>${T('ยูนิตที่ crossmatch ÷ ยูนิตที่ให้จริง — ไม่เกิน 2 ถือว่าเหมาะสม (ยอมรับได้ราว 2–3)', 'Units crossmatched ÷ units transfused — 2 or less is appropriate (about 2–3 is accepted)')}</dd></div>
      <div><dt>%T</dt><dd>${T('ร้อยละของผู้ป่วยที่ crossmatch แล้วได้รับเลือดจริง — ควรตั้งแต่ร้อยละ 30', 'Share of crossmatched patients who are transfused — should be 30 % or more')}</dd></div>
      <div><dt>Ti</dt><dd>${T('ยูนิตที่ให้ ÷ จำนวนผู้ป่วยที่ crossmatch — ตั้งแต่ 0.5 ถือว่าใช้เลือดคุ้มค่า', 'Units transfused ÷ patients crossmatched — 0.5 or more is efficient')}</dd></div>
      <div><dt>${T('ที่มา', 'Sources')}</dt><dd class="small">${T('โรงพยาบาลวชิรพยาบาล (J Med Urban Health 2026) · มหาวิทยาลัยเชียงใหม่ (Asian J Neurosurg 2018) · WHO 2024 (เกณฑ์ Hb) · ฉันทามติสากลเรื่องภาวะซีดก่อนผ่าตัด (Anaesthesia 2017)', 'Vajira Hospital (J Med Urban Health 2026) · Chiang Mai University (Asian J Neurosurg 2018) · WHO 2024 (haemoglobin cut-offs) · international consensus on peri-operative anemia (Anaesthesia 2017)')}</dd></div></dl></section>`;
};
Object.assign(ACTS, {
  bbSend: b => { const c = caseById(b.dataset.id), p = pt(c.pid), bb = bbOf(p); bb.screen = 'pend'; bb.sampleAt = `${TODAY} ${nowHM()}`; if (!bb.abo) { bb.abo = 'O'; bb.rh = 'Positive'; } bbToText(p); addLog('blood', L(`ส่งตรวจ group & screen: ${ptName(p)}`, `Group and screen sent: ${p.en}`)); toast(T('ส่งตัวอย่างไปธนาคารเลือดแล้ว', 'Sample sent to the blood bank'), 'ok'); blRedraw(b); },
  bbResult: b => { const c = caseById(b.dataset.id), p = pt(c.pid), bb = bbOf(p); bb.screen = 'neg'; bbToText(p); toast(T('ได้รับผล: ไม่พบ antibody', 'Result received: antibody screen negative'), 'ok'); blRedraw(b); },
  bbXm: b => { const c = caseById(b.dataset.id), p = pt(c.pid), bb = bbOf(p); bb.xm = +b.dataset.u; bb.xmState = 'done'; bbToText(p); addLog('blood', L(`ขอ crossmatch ${bb.xm} ยูนิต: ${ptName(p)}`, `Crossmatch of ${bb.xm} units requested: ${p.en}`)); toast(T(`ธนาคารเลือดเตรียมเลือด ${bb.xm} ยูนิตแล้ว (จำลอง)`, `${bb.xm} units crossmatched (simulated)`), 'ok'); blRedraw(b); }
});
/* redraw the card in place (inside a form section) or the whole page */
function blRedraw(b) { const card = b.closest('.bl-card'), fi = fiOf(b); if (card && fi) { card.outerHTML = bloodCardHTML(fi.ctx.c); refreshCalcs(fi); return; } S.keepScroll = true; render(); }
const SOURCES_BLOOD = [
  { th: 1, t: 'Homkajorn S, Thongkam S, Sivaunchaleekul P, et al. Impact of a Type and Screen Protocol on Surgical Blood Utilization Indices: A Retrospective Pre- and Post-Implementation Study at Vajira Hospital. J Med Urban Health 2026: e7482.', u: 'https://doi.org/10.62691/jmuh.2026.7482', n: L('นิยามและเกณฑ์ของ C/T ratio (≤ 2), %T (≥ 30 %) และ Ti (≥ 0.5)', 'Definitions and thresholds of the C/T ratio (≤ 2), %T (≥ 30 %) and Ti (≥ 0.5)') },
  { th: 1, t: 'Saringcarinkul A, Chuasuwan S. Maximum Surgical Blood Order Schedule for Elective Neurosurgery in a University Teaching Hospital in Northern Thailand. Asian J Neurosurg 2018;13(2):329–335.', u: 'https://doi.org/10.4103/ajns.AJNS_104_16', n: L('วิธีสร้างตารางเตรียมเลือด: group & screen เมื่อ Ti 0.3–0.5 หรือ %T 5–30; crossmatch = 1.5 × Ti; ดุลยพินิจทางคลินิกอยู่เหนือตาราง', 'How a schedule is derived: group and screen when Ti is 0.3–0.5 or %T 5–30; crossmatch = 1.5 × Ti; clinical judgment prevails') },
  { t: 'World Health Organization. Guideline on haemoglobin cutoffs to define anaemia in individuals and populations. Geneva: WHO; 2024.', u: 'https://www.who.int/publications/i/item/9789240088542', n: L('เกณฑ์ Hb ของภาวะซีดและระดับความรุนแรง ตามอายุ เพศ และการตั้งครรภ์', 'Haemoglobin cut-offs and severity by age, sex and pregnancy') },
  { t: 'Muñoz M, Acheson AG, Auerbach M, et al. International consensus statement on the peri-operative management of anaemia and iron deficiency. Anaesthesia 2017;72(2):233–247.', u: 'https://doi.org/10.1111/anae.13773', n: L('หาสาเหตุและแก้ไขภาวะซีดก่อนผ่าตัดใหญ่ (อ่านจากบทคัดย่อ; เกณฑ์ Hb 13 g/dL ทั้งสองเพศ และการตรวจ ferritin มาจากเนื้อหาของบทความซึ่งไม่ได้เปิดอ่านซ้ำในรอบนี้)', 'Investigate and correct anemia before major surgery (abstract read; the 13 g/dL target for both sexes and the ferritin step come from the article body, not re-read this time)') }
];
