/* ===== v7 — Theatre day as a timeline, and the recovery stay as graphs =====
   Timeline: one row per theatre; for each case the planned window (outline) and what actually happened (solid bar), with
   the present time as a line. Planned start and planned minutes are SAMPLE figures (v7Seed) — a real list would bring its own.
   Recovery: Aldrete score, pain and nausea over the observations, beside the existing blood-pressure chart. The Aldrete line at 9
   is the discharge level the score itself states. */
const or7Min = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
const or7HM = m => `${pad(Math.floor(m / 60) % 24)}:${pad(Math.round(m) % 60)}`;
function or7Model(cases, nowMin) {
  const rows = {}, list = [];
  cases.forEach(c => { const sched = or7Min(c.sched7 || c.start); if (sched == null) return;
    const i = c.intra || {}, a0 = or7Min(i.anesStart), a1 = or7Min(i.anesEnd), plan = c.plan7 || null, live = c.status === 'intraop' && a0 != null, done = a0 != null && a1 != null;
    const it = { c, room: String(c.or).split('/')[0], seq: String(c.or).split('/')[1] || '', sched, plan, pEnd: plan ? sched + plan : null, a0, a1: done ? a1 : live ? Math.max(a0 + 5, nowMin) : null, live, done, late: a0 != null ? a0 - sched : null, over: plan && (done || live) ? (done ? a1 : nowMin) - (a0 + plan) : null };
    (rows[it.room] = rows[it.room] || []).push(it); list.push(it); });
  Object.values(rows).forEach(l => l.sort((x, y) => x.sched - y.sched));
  const all = list.flatMap(x => [x.sched, x.pEnd, x.a0, x.a1]).filter(v => v != null);
  const t0 = Math.min(7 * 60, Math.floor((Math.min(...all, 7 * 60) - 20) / 60) * 60), t1 = Math.min(24 * 60, Math.max(17 * 60, Math.ceil((Math.max(...all, nowMin || 0) + 20) / 60) * 60));
  return { rows, list, t0, t1, rooms: Object.keys(rows).sort() };
}
function or7TimelineHTML(cases) {
  const nowMin = or7Min(nowHM()), M = or7Model(cases, nowMin); if (!M.list.length) return '';
  const span = M.t1 - M.t0, X = m => ((Math.max(M.t0, Math.min(M.t1, m)) - M.t0) / span * 100).toFixed(2), hours = []; for (let h = M.t0; h <= M.t1; h += 60) hours.push(h);
  const stL = it => it.done ? T('เสร็จแล้ว', 'finished') : it.live ? T('กำลังผ่าตัด', 'in theatre now') : T('ยังไม่เริ่ม', 'not started');
  /* the spoken name of a bar STARTS with what the bar shows (number in the theatre, patient) and then tells the rest — WCAG 2.5.3 */
  const say = it => { const p = pt(it.c.pid); return `${it.seq ? it.seq + ' ' : ''}${ptName(p)} · ${T('ห้อง', 'theatre')} ${it.c.or} · ${it.c.preop.op || it.c.surgeonOp || ''} · ${T('แผน', 'planned')} ${or7HM(it.sched)}${it.pEnd ? '–' + or7HM(it.pEnd) : ''}${it.a0 != null ? ` · ${T('จริง', 'actual')} ${or7HM(it.a0)}–${it.done ? or7HM(it.a1) : '…'}` : ''} · ${stL(it)}${it.late != null && it.late >= 15 ? ` · ${T(`เริ่มช้า ${it.late} นาที`, `started ${it.late} min late`)}` : ''}${it.over != null && it.over >= 15 ? ` · ${T(`เกินแผน ${Math.round(it.over)} นาที`, `${Math.round(it.over)} min over plan`)}` : ''}`; };
  const bar = it => { const p = pt(it.c.pid), nm = esc(ptName(p)), planned = it.pEnd ? `<span class="or7-plan" style="left:${X(it.sched)}%;width:${(X(it.pEnd) - X(it.sched)).toFixed(2)}%" aria-hidden="true"></span>` : '';
    const inner = `${it.seq ? `<b>${esc(it.seq)}</b> ` : ''}<span>${nm}</span>`;
    return `<li>${planned}${it.a0 != null ? `<button type="button" class="or7-bar ${it.done ? 'done' : 'live'}" style="left:${X(it.a0)}%;width:${Math.max(1.2, X(it.a1) - X(it.a0)).toFixed(2)}%" data-go="case" data-id="${it.c.id}" aria-label="${esc(say(it))}" title="${esc(say(it))}">${ico(it.done ? 'check' : 'pulse')}${inner}</button>`
      : `<button type="button" class="or7-bar plan" style="left:${X(it.sched)}%;width:${Math.max(1.2, (it.pEnd ? X(it.pEnd) : +X(it.sched) + 6) - X(it.sched)).toFixed(2)}%" data-go="case" data-id="${it.c.id}" aria-label="${esc(say(it))}" title="${esc(say(it))}">${inner}</button>`}</li>`; };
  const table = `<details class="ch6-tbl"><summary>${T('ดูเป็นตาราง', 'Show as a table')}</summary><div class="tblwrap"><table class="tbl compact"><thead><tr><th>${T('ห้อง/ลำดับ', 'Room / no.')}</th><th>${T('ผู้ป่วย', 'Patient')}</th><th>${T('แผน', 'Planned')}</th><th>${T('จริง', 'Actual')}</th><th>${T('สถานะ', 'Status')}</th></tr></thead><tbody>${M.rooms.flatMap(r => M.rows[r]).map(it => `<tr><td>${esc(it.c.or)}</td><td>${esc(ptName(pt(it.c.pid)))}<br><span class="muted small">${esc(it.c.preop.op || it.c.surgeonOp || '')}</span></td><td>${or7HM(it.sched)}${it.pEnd ? '–' + or7HM(it.pEnd) : ''}${it.plan ? ` <span class="muted small">(${it.plan} ${T('นาที', 'min')})</span>` : ''}</td><td>${it.a0 != null ? `${or7HM(it.a0)}–${it.done ? or7HM(it.a1) : '…'}` : '—'}</td><td>${stL(it)}${it.late != null && it.late >= 15 ? `<br><span class="small warn-t">${T(`เริ่มช้า ${it.late} นาที`, `started ${it.late} min late`)}</span>` : ''}${it.over != null && it.over >= 15 ? `<br><span class="small warn-t">${T(`เกินแผน ${Math.round(it.over)} นาที`, `${Math.round(it.over)} min over plan`)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div></details>`;
  const inRange = nowMin != null && nowMin >= M.t0 && nowMin <= M.t1;
  return fgBox(T('เส้นเวลาห้องผ่าตัดวันนี้', 'Today\'s theatres on a timeline'), `<div class="or7" style="--or7h:${hours.length - 1}" role="group" aria-label="${T('เส้นเวลาห้องผ่าตัด แยกตามห้อง', 'Theatre timeline, one row per room')}">
      <div class="or7-row or7-axrow" aria-hidden="true"><div class="or7-room"></div><div class="or7-track or7-ax">${hours.map(h => `<span style="left:${X(h)}%">${pad(h / 60)}</span>`).join('')}</div></div>
      ${M.rooms.map(r => `<div class="or7-row"><div class="or7-room">${esc(r)}</div><ol class="or7-track" aria-label="${T('ห้อง', 'Room')} ${esc(r)}">${hours.map(h => `<i class="or7-grid" style="left:${X(h)}%" aria-hidden="true"></i>`).join('')}${M.rows[r].map(bar).join('')}${inRange ? `<i class="or7-now" style="left:${X(nowMin)}%" aria-hidden="true"></i>` : ''}</ol></div>`).join('')}
      ${inRange ? `<div class="or7-row or7-nowrow" aria-hidden="true"><div class="or7-room"></div><div class="or7-track"><span class="or7-nowl" style="left:${X(nowMin)}%">${T('ขณะนี้', 'now')} ${or7HM(nowMin)}</span></div></div>` : ''}</div>
    <p class="or7-key"><span><i class="or7-k plan"></i>${T('ช่วงเวลาตามแผน', 'planned window')}</span><span><i class="or7-k live"></i>${ico('pulse')}${T('กำลังผ่าตัด (ถึงขณะนี้)', 'in theatre (up to now)')}</span><span><i class="or7-k done"></i>${ico('check')}${T('เสร็จแล้ว (เวลาจริง)', 'finished (actual time)')}</span></p>${table}`,
    { ic: 'timer', kind: 'chart', note: T('เวลาเริ่มและระยะเวลาตามแผนเป็นข้อมูลตัวอย่าง — แตะแถบเพื่อเปิด case', 'planned start and duration are sample figures — touch a bar to open the case') + `<span class="or7-hint"> · ${T('เลื่อนด้านข้างเพื่อดูทั้งวัน', 'slide sideways to see the whole day')}</span>`, cls: 'or7-fig' });
}
/* on a narrow screen the timeline scrolls sideways (an hour keeps a usable width): bring the "now" line into view after each redraw */
/* after each redraw and when the window changes size: within a lane, a bar that would start inside the bar before it (two cases
   booked at one time, or a short case widened to the 24 px a finger needs) is moved to start just after it. Measured in pixels,
   because only the browser knows how wide a minute is. The dashed outline keeps showing where the plan really was. */
function or7Fit() {
  document.querySelectorAll('ol.or7-track').forEach(tr => [['.or7-bar.plan'], ['.or7-bar.live', '.or7-bar.done']].forEach(sel => {
    const bars = [...tr.querySelectorAll(sel.join(','))], end = tr.getBoundingClientRect().right; bars.forEach(b => { b.style.marginLeft = ''; b.style.maxWidth = ''; });
    let right = -Infinity; bars.map(b => [b, b.getBoundingClientRect().left]).sort((x, y) => x[1] - y[1]).forEach(([b, left]) => {
      if (left < right + 2) { b.style.marginLeft = `${(right + 2 - left).toFixed(1)}px`; left = right + 2; }
      if (b.getBoundingClientRect().right > end) b.style.maxWidth = `${Math.max(24, end - left).toFixed(1)}px`;   /* a moved bar stays inside the day */
      right = b.getBoundingClientRect().right; });
  }));
}
window.addEventListener('resize', () => { if (document.querySelector('.or7')) or7Fit(); });
function or7Focus() { or7Fit(); const o = document.querySelector('.or7'); if (!o || o.scrollWidth <= o.clientWidth + 4) return; const n = o.querySelector('.or7-now'); if (!n) return;
  o.scrollLeft = Math.max(0, n.getBoundingClientRect().left - o.getBoundingClientRect().left + o.scrollLeft - o.clientWidth * 0.62); }

/* ---------- recovery room: Aldrete, pain and nausea over the observations ---------- */
function rec7HTML(r, c) {
  const obs = (r.obs || []).filter(o => o && or7Min(o.t) != null); if (obs.length < 2) return '';
  let prev = -1, add = 0; const xt = obs.map(o => { let m = or7Min(o.t); if (m + add < prev) add += 1440; prev = m + add; return (m + add) * 60000; });
  const xs = obs.map(o => o.t), n = v => (v === '' || v == null || isNaN(+v)) ? null : +v, w = 380, h = 190, p = c && c.p ? ptName(c.p) : '', out = [];
  const ald = obs.map(o => n(o.ald)), pain = obs.map(o => n(o.pain)), nv = obs.map(o => n(o.nv)), has = a => a.filter(v => v != null).length >= 2;
  if (has(ald)) out.push({ k: 'ald', t: 'Modified Aldrete (0–10)', html: ch6Line({ w, h, xs, xt, yMin: 0, yMax: 10, yTicks: 5, xLabel: T('เวลา', 'Time'), label: T(`คะแนน Aldrete ในห้องพักฟื้นของ ${p}`, `Aldrete score in recovery, ${p}`), series: [{ name: 'Aldrete', vals: ald }], refs: [{ v: 9, l: '≥ 9' }] }), note: T('เส้นประ = 9: ถึงเกณฑ์จำหน่ายจากห้องพักฟื้นเมื่อ ≥ 9', 'Dashed line = 9: the discharge level is a score of 9 or more') });
  if (has(pain)) out.push({ k: 'pain', t: T('ความปวด (0–10)', 'Pain (0–10)'), html: ch6Line({ w, h, xs, xt, yMin: 0, yMax: 10, yTicks: 5, xLabel: T('เวลา', 'Time'), label: T(`ความปวดในห้องพักฟื้นของ ${p}`, `Pain in recovery, ${p}`), series: [{ name: T('ความปวด', 'Pain'), vals: pain }] }) });
  if (has(nv)) out.push({ k: 'nv', t: T('คลื่นไส้อาเจียน', 'Nausea and vomiting'), html: ch6Line({ w, h, xs, xt, yMin: 0, yMax: 2, yTicks: 2, xLabel: T('เวลา', 'Time'), label: T(`คลื่นไส้อาเจียนในห้องพักฟื้นของ ${p}`, `Nausea and vomiting in recovery, ${p}`), series: [{ name: T('ระดับ', 'Level'), vals: nv, marks: nv.map(v => v != null && v >= 2 ? 'H' : '') }] }), note: T('0 = ไม่มี · 1 = คลื่นไส้ · 2 = อาเจียน', '0 = none · 1 = nausea · 2 = vomiting') });
  if (!out.length) return '';
  return fgBox(T('คะแนนและอาการในห้องพักฟื้น', 'Scores and symptoms in recovery'), `<div class="pre7-grid">${out.map(x => `<section class="pre7-c" data-rec7="${x.k}"><h4>${x.t}</h4>${x.html}${x.note ? `<p class="fgg-note">${x.note}</p>` : ''}</section>`).join('')}</div>`, { ic: 'chartl', kind: 'chart', note: T('ค่าเดียวกับตารางบันทึกด้านล่าง', 'the same values as the observation table below'), cls: 'rec7-fig' });
}
