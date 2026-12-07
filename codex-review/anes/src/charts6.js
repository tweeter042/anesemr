/* ===== v6 — Small charts =====
   Rules followed (dataviz method): the form is chosen first (line = change over time, ranked bars = compare, meter = progress,
   tile + sparkline = one headline number); one colour per job; thin marks; a read-out on hover AND on keyboard focus; every
   chart also has a table. Series colours were checked with the palette validator on a white surface (all checks pass):
   teal #008A9B, orange #D9622B, violet #7A5AE0. Status colours (ok / warn / bad) are never used as series colours and always
   come with a shape and a word. Text is never drawn in a series colour. */
const CH6 = { c: ['#008A9B', '#D9622B', '#7A5AE0'], grid: '#E7ECED', axis: '#C3CED1', bad: '#B42318', seq: 0 };
function ch6Ticks(lo, hi, n = 4) {
  if (!(hi > lo)) { hi = lo + 1; }
  const raw = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag, out = [];
  for (let v = Math.floor(lo / step + 1e-9) * step; v <= hi + step * 0.999; v += step) out.push(+v.toFixed(6));
  return { ticks: out, lo: out[0], hi: out[out.length - 1] };
}
const ch6Num = (v, dp) => v == null || v === '' ? '—' : (typeof v === 'number' ? (dp != null ? v.toFixed(dp) : String(+v.toFixed(2))) : String(v));

/* Line chart. o = { xs:[labels], xt:[ms] (optional real time axis), series:[{ name, vals:[n|null], marks:['H'|'L'|…] , dash }],
   unit, dp, band:[lo,hi], bandLabel, refs:[{ v, l }], zero, w, h, label (accessible name) } */
function ch6Line(o) {
  const id = 'ch6-' + (++CH6.seq), W = o.w || 640, H = o.h || 230, ml = 46, mr = 54, mt = 14, mb = 30, n = o.xs.length;
  const all = []; o.series.forEach(s => s.vals.forEach(v => { if (typeof v === 'number') all.push(v); }));
  if (o.band) all.push(...o.band.filter(x => x != null)); (o.refs || []).forEach(r => all.push(r.v));
  if (!all.length) return `<p class="muted small">${T('ยังไม่มีข้อมูลพอสำหรับกราฟ', 'Not enough data for a chart')}</p>`;
  let lo = Math.min(...all), hi = Math.max(...all); const pad = (hi - lo || Math.abs(hi) || 1) * 0.12;
  lo = o.zero ? 0 : lo - pad; hi = hi + pad;
  if (o.yMin != null) lo = o.yMin; if (o.yMax != null) hi = Math.max(o.yMax, Math.max(...all));   /* v7: a fixed scale (0–10 for pain, 0–3 for sedation) */
  const tk = ch6Ticks(lo, hi, o.yTicks || 4); lo = tk.lo; hi = tk.hi;
  const X = i => { if (o.xt && n > 1) { const a = o.xt[0], b = o.xt[n - 1]; return ml + (W - ml - mr) * ((o.xt[i] - a) / ((b - a) || 1)); } return n === 1 ? ml + (W - ml - mr) / 2 : ml + (W - ml - mr) * i / (n - 1); };
  const Y = v => mt + (H - mt - mb) * (1 - (v - lo) / (hi - lo));
  const xsPos = o.xs.map((_, i) => X(i));
  let g = '';
  /* reference band (normal range) — a pale wash, labelled in words below the chart */
  if (o.band) { const b0 = o.band[0] == null ? lo : Math.max(lo, o.band[0]), b1 = o.band[1] == null ? hi : Math.min(hi, o.band[1]); g += `<rect x="${ml}" y="${Y(b1).toFixed(1)}" width="${W - ml - mr}" height="${Math.max(0, Y(b0) - Y(b1)).toFixed(1)}" fill="${CH6.c[0]}" opacity=".09"/>`; }
  tk.ticks.forEach(t => { g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" stroke="${CH6.grid}"/><text x="${ml - 8}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end" class="ch6-ax">${ch6Num(t)}</text>`; });
  /* v7: where a line ends on a reference line, the two labels would sit on top of each other at the right — the reference's name then moves inside, to the left end */
  const endsY = o.series.map(s => { for (let i = s.vals.length - 1; i >= 0; i--) if (typeof s.vals[i] === 'number') return Y(s.vals[i]); return null; }).filter(y => y != null);
  (o.refs || []).forEach(r => { const y = Y(r.v), clash = endsY.some(e => Math.abs(e - y) < 13); g += `<line x1="${ml}" x2="${W - mr}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${CH6.bad}" stroke-dasharray="2 4"/>${String(r.l).length <= 8 ? (clash ? `<text x="${ml + 5}" y="${(y - 5).toFixed(1)}" class="ch6-ax">${esc(r.l)}</text>` : `<text x="${W - mr + 6}" y="${(y + 4).toFixed(1)}" class="ch6-ax">${esc(r.l)}</text>`) : ''}`; });   /* a long name goes in the notes under the chart */
  /* x labels: thin out when crowded. Chosen from the right, so the latest point always has its label; the first is kept when there is room */
  const every = Math.ceil(n / Math.max(2, Math.floor((W - ml - mr) / 70))), show = [];
  let nextX = 1e9;
  /* v7: o.xa = what to write under the axis when it differs from the point's full name (e.g. the date at the first reading of each day, '' elsewhere) */
  const xl = o.xa || o.xs;
  for (let i = n - 1; i >= 0; i--) { const x = xsPos[i]; if (xl[i] !== '' && (o.xt || (n - 1 - i) % every === 0) && nextX - x > (show.length === 1 ? 84 : 58)) { show.push(i); nextX = x; } }
  if (show.length && !show.includes(0) && xl[0] !== '' && xsPos[show[show.length - 1]] - xsPos[0] > 84) show.push(0);
  show.forEach(i => { g += `<text x="${xsPos[i].toFixed(1)}" y="${H - 9}" text-anchor="${o.xa ? (xsPos[i] > W - mr - 44 ? 'end' : 'start') : i === 0 && n > 1 ? 'start' : i === n - 1 && n > 1 ? 'end' : 'middle'}" class="ch6-ax">${esc(xl[i])}</text>${o.xa ? `<line x1="${xsPos[i].toFixed(1)}" x2="${xsPos[i].toFixed(1)}" y1="${H - mb}" y2="${H - mb + 5}" stroke="${CH6.axis}"/>` : ''}`; });
  g += `<line x1="${ml}" x2="${W - mr}" y1="${H - mb}" y2="${H - mb}" stroke="${CH6.axis}"/>`;
  o.series.forEach((s, si) => {
    const col = CH6.c[si % 3]; let d = '', pen = false, lastI = -1;
    s.vals.forEach((v, i) => { if (typeof v !== 'number') { pen = false; return; } d += `${pen ? 'L' : 'M'}${xsPos[i].toFixed(1)} ${Y(v).toFixed(1)}`; pen = true; lastI = i; });
    g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
    s.vals.forEach((v, i) => {
      if (typeof v !== 'number') return; const x = xsPos[i], y = Y(v), m = (s.marks || [])[i] || '';
      /* out-of-range points change SHAPE (triangle up / down), not just colour */
      if (/H/.test(m)) g += `<path d="M${x} ${y - 6.5}l6 10.5h-12z" fill="${CH6.bad}" stroke="#fff" stroke-width="2"/>`;
      else if (/L/.test(m)) g += `<path d="M${x} ${y + 6.5}l6-10.5h-12z" fill="${CH6.bad}" stroke="#fff" stroke-width="2"/>`;
      else g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${col}" stroke="#fff" stroke-width="2"/>`;
    });
    if (lastI >= 0 && o.series.length <= 4) g += `<text x="${(xsPos[lastI] + 9).toFixed(1)}" y="${(Y(s.vals[lastI]) + 4).toFixed(1)}" class="ch6-end">${ch6Num(s.vals[lastI], o.dp)}</text>`;
  });
  /* one hit column per point: bigger than the mark, reachable by keyboard; the read-out lists every series */
  const colW = n > 1 ? (W - ml - mr) / (n - 1) : W - ml - mr;
  o.xs.forEach((l, i) => {
    const x0 = n > 1 ? (i === 0 ? ml : (xsPos[i - 1] + xsPos[i]) / 2) : ml, x1 = n > 1 ? (i === n - 1 ? W - mr : (xsPos[i] + xsPos[i + 1]) / 2) : W - mr;
    const tip = [l].concat(o.series.map(s => `${s.name}\t${ch6Num(s.vals[i], o.dp)}${o.unit && typeof s.vals[i] === 'number' ? ' ' + o.unit : ''}${(s.marks || [])[i] ? '\t' + s.marks[i] : ''}`)).join('\n');
    g += `<rect class="ch6-hit" x="${x0.toFixed(1)}" y="${mt}" width="${Math.max(8, x1 - x0).toFixed(1)}" height="${H - mt - mb}" fill="transparent" tabindex="0" role="img" aria-label="${esc(tip.replace(/\t/g, ' ').replace(/\n/g, ', '))}" data-x="${xsPos[i].toFixed(1)}" data-tip="${esc(tip)}"/>`;
  });
  void colW;
  const legend = o.series.length > 1 ? `<div class="ch6-leg">${o.series.map((s, si) => `<span><svg viewBox="0 0 22 8" aria-hidden="true"><path d="M1 4h20" stroke="${CH6.c[si % 3]}" stroke-width="2"${s.dash ? ' stroke-dasharray="5 4"' : ''}/></svg>${esc(s.name)}</span>`).join('')}</div>` : '';
  const refNotes = (o.refs || []).filter(r => String(r.l).length > 8).map(r => `<span><svg viewBox="0 0 22 8" aria-hidden="true"><path d="M1 4h20" stroke="${CH6.bad}" stroke-width="1.6" stroke-dasharray="2 4"/></svg>${esc(r.l)} ${ch6Num(r.v, o.dp)}${o.unit ? ' ' + esc(o.unit) : ''}</span>`).join('');
  const notes = refNotes + [o.band ? `<span><i class="ch6-band"></i>${esc(o.bandLabel || T('ช่วงอ้างอิง', 'Reference range'))}${o.band[0] != null && o.band[1] != null ? ` ${ch6Num(o.band[0])}–${ch6Num(o.band[1])}` : o.band[0] != null ? ` ≥ ${ch6Num(o.band[0])}` : ` ≤ ${ch6Num(o.band[1])}`}${o.unit ? ' ' + esc(o.unit) : ''}</span>` : '',
    o.series.some(s => (s.marks || []).some(m => m)) ? `<span><svg viewBox="0 0 14 12" aria-hidden="true"><path d="M7 1l6 10H1z" fill="${CH6.bad}"/></svg>${T('สูงกว่าช่วงอ้างอิง', 'Above range')}</span><span><svg viewBox="0 0 14 12" aria-hidden="true"><path d="M7 11l6-10H1z" fill="${CH6.bad}"/></svg>${T('ต่ำกว่าช่วงอ้างอิง', 'Below range')}</span>` : ''].join('');
  const table = `<details class="ch6-tbl"><summary>${T('ดูเป็นตาราง', 'Show as a table')}</summary><div class="tblwrap"><table class="tbl compact"><thead><tr><th>${esc(o.xLabel || T('วันที่', 'Date'))}</th>${o.series.map(s => `<th>${esc(s.name)}${o.unit ? ` (${esc(o.unit)})` : ''}</th>`).join('')}</tr></thead><tbody>${o.xs.map((l, i) => `<tr><td>${esc(l)}</td>${o.series.map(s => `<td>${ch6Num(s.vals[i], o.dp)}${(s.marks || [])[i] ? ` <span class="flagx">${esc(s.marks[i])}</span>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  return `<figure class="ch6" id="${id}">${legend}<div class="ch6-plot"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(o.label || '')}"><line class="ch6-cross" x1="0" x2="0" y1="${mt}" y2="${H - mb}" stroke="${CH6.axis}" visibility="hidden"/>${g}</svg><div class="ch6-tip" hidden></div></div>${notes ? `<div class="ch6-notes">${notes}</div>` : ''}${table}</figure>`;
}
/* read-out: built with textContent (labels may come from typed data) */
function ch6Show(hit) {
  const fig = hit.closest('.ch6'), tip = fig && fig.querySelector('.ch6-tip'), cross = fig && fig.querySelector('.ch6-cross'); if (!tip) return;
  const svg = hit.ownerSVGElement, vb = svg.viewBox.baseVal, x = +hit.dataset.x;
  tip.textContent = '';
  hit.dataset.tip.split('\n').forEach((ln, i) => {
    const row = document.createElement('div');
    if (i === 0) { row.className = 'ch6-tip-h'; row.textContent = ln; }
    else { const [nm, val, mark] = ln.split('\t'); const b = document.createElement('b'); b.textContent = val + (mark ? ' ' + mark : ''); const s = document.createElement('span'); s.textContent = nm; row.appendChild(b); row.appendChild(s); }
    tip.appendChild(row);
  });
  tip.hidden = false;
  const pct = x / vb.width * 100; tip.style.left = pct + '%'; tip.classList.toggle('r', pct > 62);
  if (cross) { cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('visibility', 'visible'); }
}
function ch6Hide(fig) { const tip = fig.querySelector('.ch6-tip'), cross = fig.querySelector('.ch6-cross'); if (tip) tip.hidden = true; if (cross) cross.setAttribute('visibility', 'hidden'); }
document.addEventListener('pointerover', e => { const h = e.target.closest && e.target.closest('.ch6-hit'); if (h) ch6Show(h); });
document.addEventListener('focusin', e => { const h = e.target.closest && e.target.closest('.ch6-hit'); if (h) ch6Show(h); });
document.addEventListener('pointerout', e => { const f = e.target.closest && e.target.closest('.ch6'); if (f && !(e.relatedTarget && f.contains(e.relatedTarget))) ch6Hide(f); });
document.addEventListener('focusout', e => { const f = e.target.closest && e.target.closest('.ch6'); if (f && !(e.relatedTarget && f.contains(e.relatedTarget))) ch6Hide(f); });

/* sparkline for a stat tile (the number beside it carries the value; the line only shows the direction) */
function ch6Spark(vals, w = 120, h = 30) {
  const v = vals.filter(x => typeof x === 'number'); if (v.length < 2) return '';
  const lo = Math.min(...v), hi = Math.max(...v), X = i => 3 + (w - 9) * i / (vals.length - 1), Y = x => 4 + (h - 8) * (1 - (x - lo) / ((hi - lo) || 1));
  let d = '', pen = false; vals.forEach((x, i) => { if (typeof x !== 'number') { pen = false; return; } d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x).toFixed(1)}`; pen = true; });
  const li = vals.length - 1;
  return `<svg class="ch6-spark" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="${CH6.c[0]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(li).toFixed(1)}" cy="${Y(vals[li]).toFixed(1)}" r="3.2" fill="${CH6.c[0]}" stroke="#fff" stroke-width="1.6"/></svg>`;
}
/* ranked horizontal bars: rows = [{ l, v, note }] — one series, so one colour and no legend */
function ch6Bars(rows, o = {}) {
  const max = o.max || Math.max(1, ...rows.map(r => r.v));
  return `<div class="ch6-bars" role="table" aria-label="${esc(o.label || '')}">${rows.map(r => `<div class="ch6-bar" role="row"><span role="cell" class="ch6-bl">${esc(r.l)}</span><span role="cell" class="ch6-bt"><i style="width:${Math.max(r.v ? 1.5 : 0, r.v / max * 100).toFixed(1)}%"></i></span><b role="cell">${ch6Num(r.v, o.dp)}${o.unit ? ` <small>${esc(o.unit)}</small>` : ''}</b>${r.note ? `<span role="cell" class="ch6-bn muted small">${esc(r.note)}</span>` : ''}</div>`).join('')}</div>`;
}
/* progress towards a number (logbook): the state is said in words next to it; the bar is the picture */
function ch6Meter(v, max, label) {
  const pct = max > 0 ? Math.min(100, v / max * 100) : 0, done = max > 0 && v >= max;
  return `<span class="ch6-meter${done ? ' done' : ''}" role="meter" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(v, max)}" aria-label="${esc(label || '')}"><i style="width:${pct.toFixed(1)}%"></i></span>`;
}
