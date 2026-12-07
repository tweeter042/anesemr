/* ===== Anesthesia-record style vital sign chart (SVG) ===== */
const EVENTS = {
  start: L('เริ่มระงับความรู้สึก', 'Anesthesia start'),
  induction: L('Induction', 'Induction'),
  intubation: L('ใส่ท่อช่วยหายใจ', 'Intubation'),
  incision: L('เริ่มผ่าตัด', 'Incision'),
  position: L('จัดท่า', 'Positioning'),
  endop: L('สิ้นสุดผ่าตัด', 'End of surgery'),
  extubation: L('ถอดท่อช่วยหายใจ', 'Extubation'),
  out: L('ออกจากห้องผ่าตัด', 'Out of OR'),
  other: L('เหตุการณ์อื่น', 'Other event')
};
const toMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };

function vitalsChart(vit, events = [], drugs = [], baseMap = null, o = {}) {
  const v = (vit || []).filter(x => x && x.t);
  const allT = [...v.map(x => x.t), ...events.map(e => e.t), ...drugs.map(d => d.t)].filter(Boolean).map(toMin);
  if (!allT.length) return `<div class="empty-chart">${T('ยังไม่มีข้อมูลสัญญาณชีพ กด "บันทึกสัญญาณชีพ" หรือ "ดึงจาก monitor"', 'No vital signs yet. Use "Record vitals" or "Pull from monitor".')}</div>`;
  let t0 = Math.min(...allT); t0 = t0 - (t0 % 5);
  let tEnd = Math.max(...allT);
  if (tEnd < t0) tEnd += 1440;
  const span = Math.max(o.minSpan || 120, Math.ceil((tEnd - t0 + 15) / 15) * 15);
  const ppm = o.ppm || 4.6, L0 = 44, R0 = 16, top = o.compact ? 8 : 48, ph = o.compact ? 150 : 250, ymax = o.compact ? 200 : 220;
  const W = L0 + span * ppm + R0;
  const rows = o.compact ? [['spo2', 'SpO₂']] : [['spo2', 'SpO₂'], ['etco2', 'EtCO₂'], ['temp', '°C']];
  const rowH = 18, maxLane = o.compact ? 0 : 4;
  const X = t => { let m = toMin(t); if (m < t0) m += 1440; return L0 + (m - t0) * ppm; };
  const lanes = [], placed = (maxLane ? drugs : []).map(d => {
    const x = X(d.t), w = Math.max(30, Math.min(d.drug.length, 9) * 5.6 + 8);
    let li = lanes.findIndex(end => end <= x - 2);
    if (li < 0) li = lanes.length < maxLane ? lanes.length : lanes.indexOf(Math.min(...lanes));
    lanes[li] = x + w; return { d, x, w, li };
  });
  const drugLane = maxLane ? Math.max(1, lanes.length) : 0;
  const H = top + ph + 22 + rows.length * rowH + (drugLane ? drugLane * 20 + 10 : 0) + 6;
  const Y = val => top + ph - (val / ymax) * ph;
  const g = [];
  // MAP ±20% band
  if (baseMap) {
    const lo = baseMap * 0.8, hi = baseMap * 1.2;
    g.push(`<rect x="${L0}" y="${Y(hi)}" width="${span * ppm}" height="${Y(lo) - Y(hi)}" class="c-band"/><line x1="${L0}" x2="${L0 + span * ppm}" y1="${Y(baseMap)}" y2="${Y(baseMap)}" class="c-base"/>`);
    g.push(`<text x="${L0 + span * ppm - 4}" y="${Y(hi) - 4}" class="c-bandlab" text-anchor="end">MAP ${Math.round(lo)}–${Math.round(hi)}</text>`);
  }
  // fixed floor from AHA/ACC 2026 (MAP >= 60-65 or SBP >= 90 mmHg); the +/-20% band above is a local convention
  g.push(`<line x1="${L0}" x2="${L0 + span * ppm}" y1="${Y(65)}" y2="${Y(65)}" class="c-floor"/><text x="${L0 + 4}" y="${Y(65) + 11}" class="c-floorlab">MAP 65</text>`);
  // grid
  for (let m = 0; m <= span; m += 5) {
    const x = L0 + m * ppm, major = m % 15 === 0;
    g.push(`<line x1="${x}" x2="${x}" y1="${top}" y2="${top + ph}" class="${major ? 'c-gM' : 'c-g'}"/>`);
    if (major) { const tm = t0 + m; g.push(`<text x="${x}" y="${top + ph + 15}" class="c-tl" text-anchor="middle">${pad(Math.floor(tm / 60) % 24)}:${pad(tm % 60)}</text>`); }
  }
  for (let y = 0; y <= ymax; y += 20) {
    g.push(`<line x1="${L0}" x2="${L0 + span * ppm}" y1="${Y(y)}" y2="${Y(y)}" class="${y % 40 === 0 ? 'c-gM' : 'c-g'}"/>`);
    if (y % 40 === 0) g.push(`<text x="${L0 - 8}" y="${Y(y) + 4}" class="c-yl" text-anchor="end">${y}</text>`);
  }
  // HR line
  const hrPts = v.filter(x => num(x.hr) != null).map(x => `${X(x.t)},${Y(+x.hr)}`);
  if (hrPts.length > 1) g.push(`<polyline points="${hrPts.join(' ')}" class="c-hrl"/>`);
  // BP + HR markers
  v.forEach(x => {
    const cx = X(x.t), s = num(x.sbp), d = num(x.dbp);
    if (s != null && d != null) {
      const map = (s + 2 * d) / 3, low = baseMap && map < baseMap * 0.8, high = baseMap && map > baseMap * 1.2;
      const cls = low ? ' lo' : high ? ' hi' : '';
      g.push(`<line x1="${cx}" x2="${cx}" y1="${Y(s)}" y2="${Y(d)}" class="c-bpl${cls}"/>`);
      g.push(`<path d="M${cx - 4.5},${Y(s) - 7} L${cx},${Y(s)} L${cx + 4.5},${Y(s) - 7}" class="c-bp${cls}"><title>${x.t} BP ${s}/${d} (MAP ${Math.round(map)})</title></path>`);
      g.push(`<path d="M${cx - 4.5},${Y(d) + 7} L${cx},${Y(d)} L${cx + 4.5},${Y(d) + 7}" class="c-bp${cls}"/>`);
    }
    if (num(x.hr) != null) g.push(`<circle cx="${cx}" cy="${Y(+x.hr)}" r="2.8" class="c-hr"><title>${x.t} HR ${x.hr}</title></circle>`);
  });
  // event flags
  if (!o.compact) { let px = -99, lift = 0; events.forEach((e, i) => {
    const x = X(e.t); lift = x - px < 19 ? (lift ? 0 : 1) : 0; px = x;
    const cy = top - 14 - (lift ? 19 : 0), cx = x;
    g.push(`<g><line x1="${x}" x2="${x}" y1="${cy + 8}" y2="${top + ph}" class="c-ev"/><circle cx="${cx}" cy="${cy}" r="8.5" class="c-evc"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" class="c-evt">${i + 1}</text><title>${e.t} ${tx(EVENTS[e.c] || EVENTS.other)}${e.n ? ' — ' + esc(e.n) : ''}</title></g>`);
  }); }
  // numeric rows
  let ry = top + ph + 22;
  rows.forEach(([k, lab]) => {
    g.push(`<text x="${L0 - 8}" y="${ry + 13}" class="c-rl" text-anchor="end">${lab}</text><line x1="${L0}" x2="${L0 + span * ppm}" y1="${ry + rowH}" y2="${ry + rowH}" class="c-g"/>`);
    v.forEach(x => { if (x[k] !== '' && x[k] != null) { const low = (k === 'spo2' && +x[k] < 92) || (k === 'temp' && +x[k] < 36); g.push(`<text x="${X(x.t)}" y="${ry + 13}" text-anchor="middle" class="c-rv${low ? ' lo' : ''}">${x[k]}</text>`); } });
    ry += rowH;
  });
  // drug lane (syringe-label colours)
  if (drugLane) {
    g.push(`<text x="${L0 - 8}" y="${ry + 18}" class="c-rl" text-anchor="end">${T('ยา', 'Drugs')}</text>`);
    placed.forEach(({ d, x, w, li }) => {
      const cl = DRUG_CLASS[drugClass(d.drug)];
      const fill = cl.c.startsWith('repeating') ? `url(#pat-${drugClass(d.drug)})` : cl.c;
      g.push(`<g class="c-drug"><rect x="${x}" y="${ry + 6 + li * 20}" width="${w}" height="16" rx="3" fill="${fill}" class="c-dr"/><text x="${x + 4}" y="${ry + 18 + li * 20}" class="c-dt">${esc(d.drug.slice(0, 9))}</text><title>${d.t} ${esc(d.drug)} ${esc(d.dose || '')} ${esc(d.unit || '')} ${esc(d.route || '')}</title></g>`);
    });
  }
  const defs = `<defs><pattern id="pat-reversal" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="#FF6B5B"/></pattern><pattern id="pat-hypotensive" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="#CDA5D8"/></pattern></defs>`;
  const last = v[v.length - 1];
  const aria = last ? T(`กราฟสัญญาณชีพ ${v.length} จุด ล่าสุด ${last.t} BP ${last.sbp}/${last.dbp} HR ${last.hr}`, `Vital sign chart, ${v.length} points, latest ${last.t} BP ${last.sbp}/${last.dbp} HR ${last.hr}`) : '';
  return `<svg class="vchart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">${defs}${g.join('')}</svg>`;
}

function chartLegend(events) {
  return `<div class="legend"><span><svg width="14" height="12" aria-hidden="true"><path d="M2,1 L7,9 L12,1" class="c-bp"/></svg> SBP</span><span><svg width="14" height="12" aria-hidden="true"><path d="M2,11 L7,3 L12,11" class="c-bp"/></svg> DBP</span><span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="3" class="c-hr"/></svg> HR</span><span><i class="sw band"></i> ${T('ช่วง MAP ±20% ของค่าก่อนผ่าตัด (แนวปฏิบัติของหน่วยงาน)', 'Pre-op MAP ±20% (local convention)')}</span><span><i class="sw floor"></i> ${T('AHA/ACC 2026: รักษา MAP ≥ 60–65 หรือ SBP ≥ 90 mmHg', 'AHA/ACC 2026: keep MAP ≥ 60–65 or SBP ≥ 90 mmHg')}</span><span><i class="sw lo"></i> ${T('ต่ำกว่าช่วง', 'Below band')}</span></div>`
    + (events && events.length ? `<ol class="evlist">${events.map(e => `<li><b>${e.t}</b> ${tx(EVENTS[e.c] || EVENTS.other)}${e.n ? ` <span class="muted">${esc(e.n)}</span>` : ''}</li>`).join('')}</ol>` : '');
}

/* PACU trend: compact version */
function obsTrend(obs, ctx) {
  const pre = ctx && ctx.c ? mapOf(ctx.c.preop) : null;
  return vitalsChart(obs.map(o => ({ t: o.t, sbp: o.sbp, dbp: o.dbp, hr: o.hr, spo2: o.spo2 })), [], [], pre, { compact: true, minSpan: 60, ppm: 6 });
}

/* Sparkline for 0–10 scores */
function spark(vals, o = {}) {
  const w = o.w || 120, h = o.h || 30, max = o.max || 10;
  if (!vals.length) return '';
  const step = vals.length > 1 ? (w - 8) / (vals.length - 1) : 0;
  const pts = vals.map((v, i) => [4 + i * step, h - 4 - (v / max) * (h - 8)]);
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.map(p => p.join(',')).join(' ')}"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === pts.length - 1 ? 3 : 2}"/>`).join('')}</svg>`;
}
