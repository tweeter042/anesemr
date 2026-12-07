/* ===== v7 — Graphs for the pain services, and the pain body map redrawn =====
   Acute pain service: pain at rest and on movement, sedation and respiratory rate over the rounds (three small charts, one
   measure each). The reference lines are the app's own alert rule (roundAlert in helpers.js: sedation ≥ 2, or RR < 10).
   Chronic pain clinic: pain score and opioid dose (MME per day) over the visits; the 50 and 90 MME lines are the thresholds
   the medication tab already states (CDC 2022). */
const pain7Ms = at => new Date(String(at).replace(' ', 'T')).getTime();
const pain7Days = list => list.map((x, i) => i && String(x.at).slice(0, 10) === String(list[i - 1].at).slice(0, 10) ? '' : rsShort(x.at));
function pain7ApsHTML(a) {
  const rs = (a.rounds || []).filter(r => r && r.at); if (rs.length < 2) return `<p class="muted small">${T('จะแสดงกราฟเมื่อมีการเยี่ยมอย่างน้อย 2 ครั้ง', 'A graph appears once there are at least two rounds')}</p>`;
  const p = pt(a.pid), xs = rs.map(r => rsShort(r.at, true)), xa = pain7Days(rs), xt = rs.map(r => pain7Ms(r.at)), w = 400, h = 200, n = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
  const sed = rs.map(r => r.sed === 'S' ? null : n(r.sed)), anyS = rs.some(r => r.sed === 'S'), rr = rs.map(r => n(r.rr));
  const charts = [
    { k: 'nrs', t: T('ความปวด (NRS 0–10)', 'Pain (NRS 0–10)'), html: ch6Line({ w, h, xs, xa, xt, yMin: 0, yMax: 10, yTicks: 5, label: T(`ความปวดของ ${ptName(p)} ในแต่ละครั้งที่เยี่ยม`, `Pain at each round, ${ptName(p)}`), series: [{ name: T('ขณะพัก', 'At rest'), vals: rs.map(r => n(r.nrsR)) }, { name: T('ขณะเคลื่อนไหว', 'On movement'), vals: rs.map(r => n(r.nrsM)) }] }) },
    { k: 'sed', t: T('ระดับความง่วง (0–3)', 'Sedation score (0–3)'), html: ch6Line({ w, h, xs, xa, xt, yMin: 0, yMax: 3, yTicks: 3, label: T(`ระดับความง่วงของ ${ptName(p)}`, `Sedation score, ${ptName(p)}`), series: [{ name: T('ความง่วง', 'Sedation'), vals: sed, marks: sed.map(v => v != null && v >= 2 ? 'H' : '') }], refs: [{ v: 2, l: '≥ 2' }] }),
      note: T('เส้นประ = ระดับ 2: ระบบแจ้งเตือนเมื่อความง่วง ≥ 2', 'Dashed line = score 2: the app raises an alert at a sedation score of 2 or more') + (anyS ? T(' · S (หลับปกติ) ไม่ได้ลงจุด ดูในตาราง', ' · S (normal sleep) is not plotted; see the table') : '') },
    { k: 'rr', t: T('อัตราการหายใจ (ครั้ง/นาที)', 'Respiratory rate (/min)'), html: ch6Line({ w, h, xs, xa, xt, unit: T('/นาที', '/min'), label: T(`อัตราการหายใจของ ${ptName(p)}`, `Respiratory rate, ${ptName(p)}`), series: [{ name: 'RR', vals: rr, marks: rr.map(v => v != null && v < 10 ? 'L' : '') }], refs: [{ v: 10, l: '< 10' }] }),
      note: T('เส้นประ = 10 ครั้ง/นาที: ระบบแจ้งเตือนเมื่อ RR < 10', 'Dashed line = 10 /min: the app raises an alert when RR is below 10') }];
  return fgBox(T('แนวโน้มตลอดการดูแลของ APS', 'Trends over the APS rounds'), `<div class="pre7-grid">${charts.map(c => `<section class="pre7-c" data-pn7="${c.k}"><h4>${c.t}</h4>${c.html}${c.note ? `<p class="fgg-note">${c.note}</p>` : ''}</section>`).join('')}</div>`, { ic: 'chartl', kind: 'chart', note: T(`${rs.length} ครั้งที่เยี่ยม — ค่าเดียวกับตารางด้านล่าง`, `${rs.length} rounds — the same values as the table below`), cls: 'pn7-fig' });
}
/* opioid dose over time: what each visit recorded, then today's total from the medication list (so the graph ends on what the tab says) */
function pain7MmeSeries(k) {
  const v = (k.visits || []).filter(x => x.mme != null).map(x => ({ at: x.date, v: +x.mme })), now = Math.round(mmeTotal(k.meds));
  if (!v.length && !now) return [];
  if (v.length && v[v.length - 1].at === TODAY) v[v.length - 1] = { at: TODAY, v: now, now: true }; else v.push({ at: TODAY, v: now, now: true });
  return v;
}
function pain7ChronicHTML(k) {
  const vs = (k.visits || []).filter(x => x && x.date), p = pt(k.pid), w = 400, h = 200, out = [];
  if (vs.length >= 2) out.push({ k: 'nrs', t: T('ความปวด (NRS 0–10)', 'Pain (NRS 0–10)'), html: ch6Line({ w, h, yMin: 0, yMax: 10, yTicks: 5, xs: vs.map(x => rsShort(x.date)), xt: vs.map(x => pain7Ms(x.date + ' 12:00')), label: T(`ความปวดของ ${ptName(p)} ในแต่ละครั้งที่มาติดตาม`, `Pain at each visit, ${ptName(p)}`), series: [{ name: 'NRS', vals: vs.map(x => +x.nrs) }] }) });
  const mm = pain7MmeSeries(k);
  if (mm.length >= 2 && mm.some(x => x.v > 0)) { const near = mm.some(x => x.v >= 35);
    out.push({ k: 'mme', t: T('ขนาด opioid (MME ต่อวัน)', 'Opioid dose (MME per day)'), html: ch6Line({ w, h, zero: true, unit: 'MME', xs: mm.map(x => rsShort(x.at)), xt: mm.map(x => pain7Ms(x.at + ' 12:00')), label: T(`ขนาด opioid ต่อวันของ ${ptName(p)}`, `Daily opioid dose, ${ptName(p)}`), series: [{ name: 'MME', vals: mm.map(x => x.v), marks: mm.map(x => x.v >= 90 ? 'H' : '') }], refs: near ? [{ v: 50, l: '≥ 50' }, { v: 90, l: '≥ 90' }] : [] }),
      note: T('จุดสุดท้าย = ผลรวมจากรายการยาปัจจุบัน', 'Last point = today\'s total from the medication list') + (near ? T(' · เส้นประ 50 และ 90 MME/วัน: ระดับ "ระวัง" และ "เสี่ยงสูง" ที่แท็บยาใช้ (CDC 2022)', ' · dashed lines at 50 and 90 MME/day: the "caution" and "high risk" levels the medication tab uses (CDC 2022)') : '') }); }
  if (!out.length) return `<p class="muted small">${T('จะแสดงกราฟเมื่อมีการติดตามอย่างน้อย 2 ครั้ง', 'A graph appears once there are at least two visits')}</p>`;
  return fgBox(T('แนวโน้มตลอดการติดตาม', 'Trends over the visits'), `<div class="pre7-grid">${out.map(c => `<section class="pre7-c" data-pn7="${c.k}"><h4>${c.t}</h4>${c.html}${c.note ? `<p class="fgg-note">${c.note}</p>` : ''}</section>`).join('')}</div>`, { ic: 'chartl', kind: 'chart', cls: 'pn7-fig' });
}

/* ---------- pain body map, redrawn on the v7 outline ----------
   What is stored does not change (the names in LISTS.painRegions). Each part of the outline belongs to one of those names;
   touching any part of a region switches the whole region. The list of names beside the picture stays the control for the keyboard
   and for screen readers; the picture is a shortcut for the pointer and a summary for the eye. */
const BM7 = (() => {
  const m = { head: 'Face', neck: 'Neck', headB: 'Head', neckB: 'Neck', perineum: 'Pelvis / perineum' };
  const sided = { shoulder: 'Shoulder', shoulderB: 'Shoulder', arm: 'Arm', elbow: 'Arm', forearm: 'Arm', armB: 'Arm', elbowB: 'Arm', forearmB: 'Arm', hand: 'Hand', handB: 'Hand', hip: 'Hip', buttock: 'Hip',
    thigh: 'Leg', knee: 'Leg', legLat: 'Leg', legMed: 'Leg', thighB: 'Leg', kneeB: 'Leg', calf: 'Leg', ankle: 'Foot', foot: 'Foot', ankleB: 'Foot', heel: 'Foot' };
  const mid = { chest: 'Chest', abdU: 'Abdomen', abdL: 'Abdomen', groin: 'Pelvis / perineum', backU: 'Upper back', backM: 'Upper back', backL: 'Low back' };
  return k => { if (m[k]) return m[k]; const side = k.slice(-1), base = k.slice(0, -1); return sided[base] ? `${sided[base]} (${side})` : mid[base] || ''; };
})();
function bm7View(view, v, ro) {
  const u = 'bm' + (++FG.seq), all = v.includes('Whole body'), groups = {};
  FG_BODY[view].forEach(p => { const name = BM7(p.k); if (name) (groups[name] = groups[name] || []).push(p); });
  const g = Object.entries(groups).map(([name, parts]) => { const on = all || v.includes(name); return `<g class="bm7-r${on ? ' on' : ''}"${ro ? '' : ` data-act="region" data-r="${esc(name)}"`}><title>${esc(name)}</title>${parts.map(p => `<path d="${p.d}"${on ? ` style="fill:url(#${u}h)"` : ''}/>`).join('')}</g>`; }).join('');
  return `<svg class="bm7${ro ? '' : ' pick'}" viewBox="0 0 200 436" aria-hidden="true" focusable="false"><defs><pattern id="${u}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#F6D5D1"/><path d="M0 0V6" stroke="#B42318" stroke-width="2.2"/></pattern></defs>${g}
    <text x="100" y="430" text-anchor="middle" class="fgb-cap">${view === 'front' ? T('ด้านหน้า', 'Front') : T('ด้านหลัง', 'Back')}</text><text x="${view === 'front' ? 22 : 178}" y="64" text-anchor="middle" class="fgb-side">${T('ขวา', 'R')}</text><text x="${view === 'front' ? 178 : 22}" y="64" text-anchor="middle" class="fgb-side">${T('ซ้าย', 'L')}</text></svg>`;
}
function bodyMap7(fi, v, ro) {
  v = Array.isArray(v) ? v : [];
  return `<div class="bodymap bm7-wrap"><div class="bm7-pics" role="img" aria-label="${esc(T('ตำแหน่งที่ปวด', 'Pain location') + ': ' + (v.length ? v.join(', ') : T('ยังไม่ได้ระบุ', 'none marked')))}">${bm7View('front', v, ro)}${bm7View('back', v, ro)}</div>
    <div class="bm7-side"><div class="chips${ro ? ' ro' : ''}"${ro ? '' : ` role="group" aria-label="${T('ตำแหน่งที่ปวด', 'Pain location')}"`}>${ro ? v.map(x => `<span class="chip on">${esc(x)}</span>`).join('') || '—' : LISTS.painRegions.map(x => `<button type="button" class="chip${v.includes(x) ? ' on' : ''}" aria-pressed="${v.includes(x)}" data-act="region" data-r="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <p class="fgg-note">${T('ขวาและซ้ายในภาพคือของผู้ป่วย', 'Right and left in the picture are the patient\'s')}${ro ? '' : T(' · แตะบนภาพหรือเลือกจากรายการ ทั้งสองทางให้ผลเดียวกัน', ' · touch the picture or choose from the list — both do the same')}</p></div></div>`;
}
