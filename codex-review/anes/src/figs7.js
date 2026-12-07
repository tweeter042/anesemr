/* ===== v7 — Figure kit: the building blocks of every picture and diagram added in v7 =====
   Rules (docs/v7-plan.md):
   - the text stays the source of truth: a figure shows only what the text beside it states, and where it can, it is drawn from
     the same data as that text;
   - flowcharts, timelines and gauges are HTML + CSS, so their words wrap, grow with the text size and are read by screen readers;
     drawings are SVG with role="img" and a text alternative;
   - nothing is said by colour alone: shapes, words and patterns carry the meaning; status colours always come with a word;
   - every drawing is original and schematic (nothing copied from a textbook) and says so under it. */
const FG = { seq: 0 };
const fgNote = () => T('ภาพประกอบ วาดโดยระบบ', 'Illustration drawn by the app');
/* frame of a figure: caption on top, the picture, then where it comes from. o = { ic, sub, src, note, kind:'chart'|'drawing', cls } */
function fgBox(title, body, o = {}) {
  const foot = [o.kind === 'chart' ? '' : fgNote(), o.src ? `${T('ที่มา', 'Source')}: ${o.src}` : '', o.note || ''].filter(Boolean).join(' · ');
  return `<figure class="fg${o.cls ? ' ' + o.cls : ''}"><figcaption class="fg-cap">${ico(o.ic || 'eye')}<span><b>${title}</b>${o.sub ? ` <span class="fg-sub">${o.sub}</span>` : ''}</span></figcaption><div class="fg-body">${body}</div>${foot ? `<p class="fg-foot">${foot}</p>` : ''}</figure>`;
}
/* the same, but folding: the reader decides whether the picture takes room (state kept by the browser while the page lives) */
function fgFold(title, body, o = {}) {
  const foot = [o.kind === 'chart' ? '' : fgNote(), o.src ? `${T('ที่มา', 'Source')}: ${o.src}` : '', o.note || ''].filter(Boolean).join(' · ');
  return `<details class="fg fg-fold${o.cls ? ' ' + o.cls : ''}"${o.open === false ? '' : ' open'}${o.id ? ` data-fold="${o.id}"` : ''}><summary class="fg-cap">${ico(o.ic || 'eye')}<span><b>${title}</b>${o.sub ? ` <span class="fg-sub">${o.sub}</span>` : ''}</span><span class="fg-tog" aria-hidden="true">${ico('chevd')}</span></summary><div class="fg-body">${body}</div>${foot ? `<p class="fg-foot">${foot}</p>` : ''}</details>`;
}

/* ---------- flow diagram ----------
   nodes: a list read from top to bottom. A node is
     { t, d, kind, tag }        one box — kind: 'start' | 'step' | 'ask' (a question) | 'warn' | 'end'; tag = small label above the text
     { split: [{ l, nodes }] }  the path divides: one column per branch, l = the answer that leads there
     { join: text }             the branches meet again (a thin bar with words)
   Arrows are drawn by CSS between consecutive boxes. */
function fgFlow(nodes, o = {}) {
  const KIND_IC = { ask: 'help', warn: 'alert', end: 'check', start: 'bolt' };
  const node = n => n.split ? `<li class="fgf-split"><div class="fgf-cols" style="--n:${n.split.length}">${n.split.map(b => `<div class="fgf-col"><span class="fgf-lab">${b.l}</span><ol class="fgf">${b.nodes.map(node).join('')}</ol></div>`).join('')}</div></li>`
    : n.join ? `<li class="fgf-join"><span>${n.join}</span></li>`
    : `<li class="fgf-n k-${n.kind || 'step'}">${KIND_IC[n.kind] ? ico(KIND_IC[n.kind]) : ''}<span class="fgf-t">${n.tag ? `<span class="fgf-tag">${n.tag}</span>` : ''}<b>${n.t}</b>${n.d ? `<span class="fgf-d">${n.d}</span>` : ''}</span></li>`;
  return `<ol class="fgf fgf-top"${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${nodes.map(node).join('')}</ol>`;
}

/* ---------- stepwise path: questions down the page, each with a way out (or a detour) to the side ----------
   steps: [{ q, v, side: { a, t, d, kind: 'exit' | 'detour' | 'alt' }, go, st }] and, last, { end, d, st }
     q = the question, v = this patient's value in words, side.a = the answer that leads to the side box, go = the answer that leads on
     st = where this patient's path went: 'go' (on, by the "go" answer) · 'side' (into the side box) · 'now' (waiting here) · 'off' (not reached)
          — leave st out for a diagram that is about no patient in particular
   The path is told in words and marks (a tick on the answer taken, "now at this step"), never by colour alone. */
function fgSteps(steps, o = {}) {
  const tick = on => on ? ico('check') : '', here = `<span class="fgs-here">${ico('user')}${o.hereText || T('อยู่ที่ขั้นนี้', 'now at this step')}</span>`, off = `<span class="vh"> (${T('ยังไม่ถึงขั้นนี้', 'not reached')})</span>`;
  const KIND = { exit: 'check', detour: 'refresh', alt: 'chevr' };
  let n = 0;
  const item = x => {
    if (x.end) return `<li class="fgs-i fgs-end${x.st ? ' st-' + x.st : ''}${x.kind ? ' k-' + x.kind : ''}"><div class="fgs-q">${ico(x.kind === 'warn' ? 'alert' : 'check')}<span class="fgs-qt"><b>${x.end}</b>${x.d ? `<span class="fgs-v">${x.d}</span>` : ''}${x.st === 'now' ? here : ''}${x.st === 'off' ? off : ''}</span></div></li>`;
    const sd = x.side, sOn = x.st === 'side', gOn = x.st === 'go';
    return `<li class="fgs-i${x.st ? ' st-' + x.st : ''}${sd ? '' : ' no-side'}"><div class="fgs-q"><span class="fgs-n" aria-hidden="true">${x.n || ++n}</span><span class="fgs-qt"><b>${x.q}</b>${x.v ? `<span class="fgs-v">${x.v}</span>` : ''}${x.st === 'now' ? here : ''}${x.st === 'off' ? off : ''}</span></div>
      ${sd ? `<div class="fgs-s k-${sd.kind || 'exit'}${sOn ? ' on' : ''}"><span class="fgs-a">${tick(sOn)}${sd.a}</span><span class="fgs-st">${ico(KIND[sd.kind || 'exit'])}<span><b>${sd.t}</b>${sd.d ? `<span class="fgs-v">${sd.d}</span>` : ''}${sd.kind === 'detour' ? `<span class="fgs-v">${T('แล้วกลับเข้าสู่ขั้นถัดไป', 'then back to the next step')}</span>` : ''}${sOn && x.sideNow ? here : ''}</span></span></div>` : ''}
      <div class="fgs-g${gOn ? ' on' : ''}">${x.go && String(x.go).trim() ? `<span class="fgs-a">${tick(gOn)}${x.go}</span>` : ''}</div></li>`;
  };
  return `<ol class="fgs"${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${steps.map(item).join('')}</ol>`;
}

/* ---------- gauge: a scale cut into named bands, with the patient's value marked ----------
   o = { min, max, v, int, segs:[{ to, l, tone:'ok'|'warn'|'bad'|'' }], unit, label, dp, note }
   int: the scale is whole numbers (a score) — every number gets its own cell, so "3" sits in the middle of its band, not on an edge.
   The band is named in words on the bar and in the text alternative; the tone only repeats it. */
function fgGauge(o) {
  const h = o.int ? 0.5 : 0, lo = (o.min || 0) - h, hi = o.max + h, span = hi - lo, has = o.v != null && o.v !== '' && !isNaN(+o.v), v = has ? Math.max(o.min || 0, Math.min(o.max, +o.v)) : null;
  let from = o.min || 0; const segs = o.segs.map(s => { const r = { ...s, from, a: (o.int && from !== (o.min || 0) ? from - h : from === (o.min || 0) ? lo : from), b: s.to + h }; from = o.int ? s.to + 1 : s.to; return r; });
  const cur = has ? segs.find((s, i) => v <= s.to || i === segs.length - 1) : null;
  const pct = x => ((x - lo) / span * 100).toFixed(2), rangeOf = s => s.from === s.to ? ch6Num(s.from) : `${ch6Num(s.from)}–${ch6Num(s.to)}`;
  /* o.says: the patient's band in other words, when a second rule moves the patient out of the band the number falls in */
  const alt = `${o.label || ''}: ${has ? `${ch6Num(+o.v, o.dp)}${o.unit ? ' ' + o.unit : ''}${o.says ? ' — ' + o.says : cur ? ' — ' + cur.l : ''}` : T('ยังไม่มีค่า', 'no value yet')}. ${segs.map(s => `${s.l} ${rangeOf(s)}`).join(', ')}`;
  const ticks = o.int ? Array.from({ length: o.max - (o.min || 0) + 1 }, (_, i) => (o.min || 0) + i) : [lo, ...segs.map(s => s.to)];
  return `<div class="fgg${o.int ? ' int' : ''}" role="img" aria-label="${esc(alt)}"><div class="fgg-bar">${segs.map(s => `<span class="fgg-seg ${s.tone || ''}${cur === s ? ' on' : ''}" style="width:${((s.b - s.a) / span * 100).toFixed(2)}%"><i>${esc(s.l)}</i></span>`).join('')}${has ? `<span class="fgg-mark" style="left:${pct(v)}%"><b>${ch6Num(+o.v, o.dp)}</b></span>` : ''}</div>
    <div class="fgg-ax" aria-hidden="true">${ticks.map(x => `<span style="left:${pct(x)}%">${ch6Num(x)}</span>`).join('')}</div>${o.note ? `<p class="fgg-note">${o.note}</p>` : ''}</div>`;
}
/* ---------- columns: one value per score (e.g. the risk in % for each number of risk factors), the patient's column marked ----------
   rows = [{ l, v }], cur = index of the patient's column or -1; o = { unit, label, max, curLabel, dp, xLabel,
   groups: [{ from, to, l, tone }] — named brackets under the columns (e.g. "elevated risk" under scores 2 and ≥ 3) } */
function fgCols(rows, cur, o = {}) {
  const max = o.max || Math.max(1, ...rows.map(r => r.v));
  const num = x => ch6Num(x, o.dp), grp = o.groups || [];
  const alt = `${o.label || ''}: ${rows.map((r, i) => `${r.l} = ${num(r.v)}${o.unit || ''}${i === cur ? ` (${o.curLabel || T('ผู้ป่วยรายนี้', 'this patient')})` : ''}`).join(', ')}${grp.length ? '. ' + grp.map(g => `${rows[g.from].l}${g.to > g.from ? '–' + rows[g.to].l : ''}: ${g.l}`).join('; ') : ''}`;
  return `<div class="fgc" role="img" aria-label="${esc(alt)}" style="--n:${rows.length}">${rows.map((r, i) => `<div class="fgc-col${i === cur ? ' on' : ''}"><span class="fgc-v">${num(r.v)}${o.unit ? `<small>${esc(o.unit)}</small>` : ''}</span><span class="fgc-bar"><i style="height:${Math.max(3, r.v / max * 100).toFixed(1)}%"></i></span><span class="fgc-l">${esc(r.l)}</span>${i === cur ? `<span class="fgc-cur">${ico('up')}${esc(o.curLabel || T('ผู้ป่วยรายนี้', 'this patient'))}</span>` : ''}</div>`).join('')}${grp.map(g => `<span class="fgc-g ${g.tone || ''}" style="grid-column:${g.from + 1} / ${g.to + 2}">${esc(g.l)}</span>`).join('')}${o.xLabel ? `<span class="fgc-x" style="grid-column:1 / -1">${esc(o.xLabel)}</span>` : ''}</div>`;
}

/* ---------- body outline with named regions (front and back) ----------
   A plain mannequin made of simple shapes, 200 × 420. Sides are the PATIENT's: in the front view the patient's right is on the
   viewer's left; in the back view it is on the viewer's right. Region keys end in R or L when they have a side. */
const FG_BODY = (() => {
  const mir = d => d.replace(/([MLHVZ])\s*([\d.\s,-]*)/g, (m, c, nums) => { if (c === 'Z') return 'Z'; const a = nums.trim().split(/[\s,]+/).filter(Boolean).map(Number); if (c === 'V') return c + a.join(' '); if (c === 'H') return c + a.map(x => 200 - x).join(' '); return c + a.map((x, i) => i % 2 ? x : 200 - x).join(' '); });
  /* one side only (the left half of the picture, x < 100); the other side is its mirror image */
  const side = {
    shoulder: 'M50 62 L72 56 L72 74 L50 76 Z', arm: 'M49 76 L68 76 L63 128 L47 126 Z', elbow: 'M47 126 L63 128 L61 142 L45 140 Z', forearm: 'M45 140 L61 142 L55 190 L41 188 Z', hand: 'M41 188 L55 190 L54 214 L39 212 Z',
    chest: 'M72 56 L100 56 L100 118 L72 118 Z', abdU: 'M72 118 L100 118 L100 150 L76 150 Z', abdL: 'M76 150 L100 150 L100 186 L73 172 Z', groin: 'M73 172 L100 186 L100 196 L74 182 Z',
    hip: 'M72 182 L88 190 L86 206 L71 202 Z', thigh: 'M71 202 L86 206 L88 190 L99 196 L95 268 L77 268 Z', knee: 'M77 268 L95 268 L94 292 L78 292 Z',
    legLat: 'M78 292 L88 292 L88 366 L81 366 Z', legMed: 'M88 292 L94 292 L91 366 L88 366 Z', ankle: 'M81 366 L91 366 L91 378 L81 378 Z', foot: 'M80 378 L92 378 L95 402 L77 402 Z'
  };
  const mid = { head: 'M100 9 L112 14 L117 26 L112 38 L100 43 L88 38 L83 26 L88 14 Z', neck: 'M92 43 L108 43 L108 56 L92 56 Z', perineum: 'M94 192 L106 192 L100 204 Z' };
  const NAME = {
    head: L('ศีรษะและใบหน้า', 'Head and face'), neck: L('คอ', 'Neck'), perineum: L('ฝีเย็บ', 'Perineum'), shoulder: L('ไหล่', 'Shoulder'), arm: L('ต้นแขน', 'Upper arm'), elbow: L('ข้อศอก', 'Elbow'), forearm: L('ปลายแขน', 'Forearm'), hand: L('ข้อมือและมือ', 'Wrist and hand'),
    chest: L('ผนังทรวงอก', 'Chest wall'), abdU: L('ท้องส่วนบน', 'Upper abdomen'), abdL: L('ท้องส่วนล่าง', 'Lower abdomen'), groin: L('ขาหนีบ', 'Groin'), hip: L('สะโพก', 'Hip'), thigh: L('ต้นขา', 'Thigh'), knee: L('เข่า', 'Knee'),
    legLat: L('หน้าแข้งด้านหน้าและด้านนอก', 'Front and outer lower leg'), legMed: L('หน้าแข้งด้านใน', 'Inner lower leg'), ankle: L('ข้อเท้า', 'Ankle'), foot: L('เท้า', 'Foot'),
    /* back view */
    headB: L('ท้ายทอย', 'Back of the head'), neckB: L('ต้นคอ', 'Back of the neck'), backU: L('หลังส่วนบน', 'Upper back'), backM: L('หลังส่วนกลาง', 'Middle back'), backL: L('หลังส่วนล่าง (เอว)', 'Lower back'), buttock: L('สะโพกด้านหลัง (ก้น)', 'Buttock'),
    thighB: L('ต้นขาด้านหลัง', 'Back of the thigh'), kneeB: L('ข้อพับเข่า', 'Back of the knee'), calf: L('น่อง', 'Calf'), heel: L('ส้นเท้าและฝ่าเท้า', 'Heel and sole'), shoulderB: L('ไหล่ด้านหลัง', 'Back of the shoulder'), armB: L('ต้นแขนด้านหลัง', 'Back of the upper arm'), elbowB: L('ข้อศอกด้านหลัง', 'Back of the elbow'), forearmB: L('ปลายแขนด้านหลัง', 'Back of the forearm'), handB: L('หลังมือ', 'Back of the hand'), ankleB: L('ข้อเท้าด้านหลัง', 'Back of the ankle')
  };
  const front = [], back = [];
  ['head', 'neck'].forEach(k => front.push({ k, d: mid[k], n: NAME[k] }));
  Object.entries(side).forEach(([k, d]) => { front.push({ k: k + 'R', base: k, side: 'R', d, n: NAME[k] }); front.push({ k: k + 'L', base: k, side: 'L', d: mir(d), n: NAME[k] }); });
  front.push({ k: 'perineum', d: mid.perineum, n: NAME.perineum });
  /* back: the same outline; the trunk is cut into upper / middle / lower back and buttock */
  const sideB = { shoulderB: side.shoulder, armB: side.arm, elbowB: side.elbow, forearmB: side.forearm, handB: side.hand, backU: 'M72 56 L100 56 L100 100 L72 100 Z', backM: 'M72 100 L100 100 L100 140 L75 140 Z', backL: 'M75 140 L100 140 L100 168 L74 168 Z',
    buttock: 'M74 168 L100 168 L100 204 L71 202 Z', thighB: 'M71 202 L100 204 L95 268 L77 268 Z', kneeB: side.knee, calf: 'M78 292 L94 292 L91 366 L81 366 Z', ankleB: side.ankle, heel: side.foot };
  back.push({ k: 'headB', d: mid.head, n: NAME.headB }, { k: 'neckB', d: mid.neck, n: NAME.neckB });
  /* in the back view the picture's left half is the patient's LEFT */
  Object.entries(sideB).forEach(([k, d]) => { back.push({ k: k + 'L', base: k, side: 'L', d, n: NAME[k] }); back.push({ k: k + 'R', base: k, side: 'R', d: mir(d), n: NAME[k] }); });
  return { front, back, NAME, all: front.concat(back) };
})();
const fgSideWord = s => s === 'R' ? T('ขวา', 'right') : s === 'L' ? T('ซ้าย', 'left') : '';
const fgRegionName = k => { const r = FG_BODY.all.find(x => x.k === k); return r ? `${tx(r.n)}${r.side ? ' ' + T(r.side === 'R' ? 'ขวา' : 'ซ้าย', r.side === 'R' ? '(right)' : '(left)') : ''}` : k; };
/* one view. on = keys to fill; o = { pick: true → each region is a button (data-reg), lines: extra SVG drawn on top, w } */
function fgBodyView(view, on, o = {}) {
  const parts = FG_BODY[view], set = new Set(on || []), u = 'fb' + (++FG.seq);
  const shapes = parts.map(p => { const isOn = set.has(p.k), nm = fgRegionName(p.k);
    return `<path d="${p.d}" class="fgb-p${isOn ? ' on' : ''}"${isOn ? ` style="fill:url(#${u}h)"` : ''}${o.pick ? ` data-reg="${p.k}" role="checkbox" aria-checked="${isOn}" tabindex="0" aria-label="${esc(nm)}"` : ''}><title>${esc(nm)}</title></path>`; }).join('');
  return `<svg class="fgb${o.pick ? ' pick' : ''}" viewBox="0 0 200 436" ${o.pick ? `role="group" aria-label="${esc(view === 'front' ? T('ด้านหน้า', 'Front') : T('ด้านหลัง', 'Back'))}"` : 'aria-hidden="true" focusable="false"'}>
    <defs><pattern id="${u}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#BFE3E8"/><path d="M0 0V6" stroke="#0B6E79" stroke-width="2.2"/></pattern></defs>
    ${shapes}${o.lines || ''}
    <text x="100" y="430" text-anchor="middle" class="fgb-cap">${view === 'front' ? T('ด้านหน้า', 'Front') : T('ด้านหลัง', 'Back')}</text>
    <text x="${view === 'front' ? 22 : 178}" y="64" text-anchor="middle" class="fgb-side">${T('ขวา', 'R')}</text><text x="${view === 'front' ? 178 : 22}" y="64" text-anchor="middle" class="fgb-side">${T('ซ้าย', 'L')}</text></svg>`;
}
/* front + back side by side with the list of filled regions in words (the text alternative of the picture) */
function fgBody(on, o = {}) {
  const list = (on || []).map(fgRegionName);
  return `<div class="fgb-wrap"${o.pick ? '' : ` role="img" aria-label="${esc((o.label ? o.label + ': ' : '') + (list.length ? list.join(', ') : T('ยังไม่ได้ระบุบริเวณ', 'no area marked')))}"`}>${o.views === 'front' ? fgBodyView('front', on, o) : o.views === 'back' ? fgBodyView('back', on, o) : fgBodyView('front', on, o) + fgBodyView('back', on, o)}</div>`;
}

/* ---------- rhythm strip: what the monitor shows in the four arrest rhythms (a drawing to tell them apart, not a tracing) ---------- */
function fgStrip(kind, alt) {
  const u = 'fs' + (++FG.seq), W = 320, H = 96, yc = 54, rnd = rng({ vf: 71, vt: 5, asys: 9, pea: 3 }[kind] || 1);
  let d = '';
  if (kind === 'pea') return `<svg class="sim fg-strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt || '')}" preserveAspectRatio="xMidYMid slice"><defs>${ekgPaper(u)}</defs><rect width="${W}" height="${H}" fill="#FFF6F5"/><rect width="${W}" height="${H}" fill="url(#${u}M)"/>${ekgTrace('II', { rate: 54, seed: 4 }, ekgBeats({ rate: 54, seed: 4 }, 3.2), 0, 3.2, 0, 60)}</svg>`;
  /* VF: no repeating shape — amplitude and rate wander; VT: wide, regular, fast; asystole: a nearly flat line */
  let ph = 0, amp = 0.5, f = 5.2;
  for (let x = 0; x <= W; x += 0.5) {
    const t = x / 100; let v = 0;
    if (kind === 'vf') { if (x % 9 === 0) { amp = Math.max(0.12, Math.min(0.85, amp + (rnd() - 0.5) * 0.42)); f = Math.max(3.6, Math.min(7.4, f + (rnd() - 0.5) * 1.7)); } ph += 2 * Math.PI * f * 0.005; v = amp * Math.sin(ph) + 0.12 * amp * Math.sin(2.7 * ph + 1); }
    else if (kind === 'vt') { const p = 2 * Math.PI * 3.05 * t; v = 0.82 * Math.sin(p) + 0.3 * Math.sin(2 * p + 0.7) + 0.08 * Math.sin(3 * p); }
    else v = 0.025 * Math.sin(2 * Math.PI * 0.45 * t) + 0.012 * Math.sin(2 * Math.PI * 1.3 * t + 1);
    d += `${x ? 'L' : 'M'}${x.toFixed(1)} ${(yc - 34 * v).toFixed(1)}`;
  }
  return `<svg class="sim fg-strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt || '')}" preserveAspectRatio="xMidYMid slice"><defs>${ekgPaper(u)}</defs><rect width="${W}" height="${H}" fill="#FFF6F5"/><rect width="${W}" height="${H}" fill="url(#${u}M)"/><path d="${d}" fill="none" stroke="#111418" stroke-width="1.25" stroke-linejoin="round"/></svg>`;
}

/* ---------- small pictograms ---------- */
/* n things in a row (vials, blood units): each is a small labelled tile, so the count can be seen AND read. o = { hi: how many are "at least", code, cls } */
function fgUnits(n, o = {}) {
  const max = Math.min(n, o.cap || 24), hi = o.hi == null ? n : o.hi;
  return `<span class="fgu ${o.cls || ''}" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < hi ? 'a' : 'b'}">${esc(o.code || '')}</i>`).join('')}${n > max ? `<em>+${n - max}</em>` : ''}</span>`;
}
/* a horizontal strip with marks at given places — used for time lines. items = [{ at:0..1, l, d, kind }] */
function fgRail(items, o = {}) {
  return `<ol class="fgr"${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${items.map(x => `<li class="fgr-i ${x.kind || ''}"><span class="fgr-dot" aria-hidden="true"></span><span class="fgr-t"><b>${x.l}</b>${x.d ? `<span>${x.d}</span>` : ''}</span></li>`).join('')}</ol>`;
}
