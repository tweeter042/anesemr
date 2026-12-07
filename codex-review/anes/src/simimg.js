/* ===== v6 — Simulated pictures =====
   Every picture in the results database is DRAWN here as SVG from a handful of parameters. Nothing is a real film, scan or
   tracing, and each picture says so. They are teaching sketches: good enough to show what a finding looks like and how the
   viewer works, not for diagnosis. */
let SIM_SEQ = 0;
const SIM_TAG = () => T('ภาพจำลอง — ไม่ใช่ภาพผู้ป่วยจริง', 'Simulated image — not a real patient');
const simTag = (x, y, dark) => `<text x="${x}" y="${y}" font-size="11" font-family="inherit" fill="${dark ? '#17262B' : '#F2F4F6'}" ${dark ? '' : 'stroke="#000" stroke-width="3" paint-order="stroke"'} opacity=".92">${SIM_TAG()}</text>`;
const simGrain = (u, seed, a = '.07') => `<filter id="${u}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${a} 0"/></filter>`;
const simArrow = (x, y, dx, dy) => { const x2 = x + dx, y2 = y + dy, a = Math.atan2(-dy, -dx), h = 9; return `<g stroke="#FFE08A" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M${x2} ${y2}L${x} ${y}"/><path d="M${(x + h * Math.cos(a + 2.6)).toFixed(1)} ${(y + h * Math.sin(a + 2.6)).toFixed(1)}L${x} ${y}L${(x + h * Math.cos(a - 2.6)).toFixed(1)} ${(y + h * Math.sin(a - 2.6)).toFixed(1)}"/></g>`; };

/* ---------- chest X-ray (frontal). The patient's right is on the viewer's left. ---------- */
function simCXR(o = {}) {
  const u = 's' + (++SIM_SEQ), ctr = o.ctr || (o.hyper ? 0.37 : 0.46);
  const dR = (o.hyper ? 374 : 338) - (o.rElev ? 44 : 0), dL = o.hyper ? 382 : 350;
  const hw = 300 * ctr, hL = 200 - hw * 0.34, hR = 200 + hw * 0.66;
  const dome = `M0 470L0 ${dR + 62}L58 ${dR + 28}Q124 ${dR - 30} 190 ${dR + 14}L206 ${dL + 16}Q284 ${dL - 26} 342 ${dL + 28}L400 ${dL + 62}L400 470Z`;
  let ribs = '', vess = '';
  for (let i = 0; i < (o.hyper ? 11 : 10); i++) {
    const y = 76 + i * 29;
    [-1, 1].forEach(s => {
      const x0 = 200 + s * 17, x1 = 200 + s * (152 - i * 0.6);
      ribs += `<path d="M${x0} ${y}Q${200 + s * 92} ${y - 20} ${x1} ${y + 26}" stroke="#A9AFB7" stroke-opacity=".3" stroke-width="6.5" fill="none"/>`;
      if (i < 7) ribs += `<path d="M${x1} ${y + 26}Q${200 + s * 120} ${y + 62} ${200 + s * 58} ${y + 74}" stroke="#A9AFB7" stroke-opacity=".12" stroke-width="7" fill="none"/>`;
    });
  }
  [[-1, 172, 214], [1, 232, 208]].forEach(([s, hx, hy]) => { for (let k = 0; k < 8; k++) { const a = (-70 + k * 22) * Math.PI / 180, len = 62 + (k % 3) * 22; vess += `<path d="M${hx} ${hy}Q${(hx + s * len * 0.5 * Math.cos(a)).toFixed(0)} ${(hy + len * 0.42 * Math.sin(a)).toFixed(0)} ${(hx + s * len * Math.cos(a)).toFixed(0)} ${(hy + len * Math.sin(a)).toFixed(0)}" stroke="#8C939C" stroke-opacity=".26" stroke-width="${3.2 - (k % 3) * 0.8}" fill="none"/>`; } });
  const hb = Math.max(dR, dL - 12), heart = `M188 112L188 172Q${hL - 8} 214 ${hL} 288Q${hL + 2} ${hb} ${hL + 22} ${hb + 18}L${hR - 12} ${dL + 10}Q${hR + 9} ${dL - 10} ${hR - 2} ${dL - 44}Q${hR - 14} 250 236 208Q246 190 236 172Q250 150 232 132Q224 118 212 112Z`;
  let extra = '';
  if (o.eff) { const sd = o.eff === 'L' ? 1 : -1, d = sd < 0 ? dR : dL, k = o.effBig ? 2.2 : 1, xw = 200 + sd * 146, xm = 200 + sd * 52; extra += `<path d="M${xw} ${d - 26 * k}Q${200 + sd * 120} ${d + 14 - 4 * k} ${xm} ${d + 6 - 6 * k}L${xm} ${d + 60}L${xw} ${d + 60}Z" fill="#BFC4CB" opacity=".95" filter="url(#${u}h)"/>`; }
  if (o.freeAir) extra += `<path d="M64 ${dR + 26}Q124 ${dR - 30} 188 ${dR + 14}Q124 ${dR - 6} 64 ${dR + 26}Z" fill="#090A0C" opacity=".96"/><path d="M62 ${dR + 26}Q124 ${dR - 32} 190 ${dR + 13}" stroke="#E6E9ED" stroke-opacity=".75" stroke-width="1.5" fill="none"/>${simArrow(128, dR + 18, 18, 46)}`;
  if (o.nodule) extra += `<circle cx="118" cy="152" r="${o.noduleR || 9}" fill="#BCC1C9" opacity=".78" filter="url(#${u}s)"/>${simArrow(132, 164, 34, 30)}`;
  if (o.knob) extra += `<path d="M240 124Q254 142 240 162" stroke="#F4F5F7" stroke-opacity=".92" stroke-width="2.4" fill="none"/>`;
  if (o.infil) extra += `<ellipse cx="${o.infil === 'L' ? 286 : 112}" cy="268" rx="46" ry="38" fill="#B9BEC6" opacity=".42" filter="url(#${u}b)"/>`;
  if (o.pm) extra += `<rect x="284" y="92" width="46" height="36" rx="9" fill="#F1F3F6" opacity=".93"/><circle cx="296" cy="103" r="5" fill="#9AA0A8"/><path d="M288 108Q238 94 214 130Q203 186 ${(hL + 18).toFixed(0)} 258q10 -16 16 -4" stroke="#F5F6F8" stroke-width="1.7" fill="none"/><path d="M290 114Q236 102 212 138Q198 230 ${(200 + hw * 0.24).toFixed(0)} ${dL - 20}" stroke="#F5F6F8" stroke-width="1.7" fill="none"/>`;
  return `<svg class="sim sim-cxr" viewBox="0 0 400 470" role="img" aria-label="${esc(o.alt || 'Chest X-ray')}" preserveAspectRatio="xMidYMid meet"><defs>
    <filter id="${u}b"><feGaussianBlur stdDeviation="5"/></filter><filter id="${u}h"><feGaussianBlur stdDeviation="3"/></filter>
    <radialGradient id="${u}l" cx="50%" cy="48%" r="60%"><stop offset="0%" stop-color="#262A30"/><stop offset="100%" stop-color="#0F1114"/></radialGradient><linearGradient id="${u}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#C6CBD2"/><stop offset="100%" stop-color="#8E949C"/></linearGradient><filter id="${u}s"><feGaussianBlur stdDeviation="1.8"/></filter>${simGrain(u, o.seed || 7)}
    <radialGradient id="${u}v" cx="50%" cy="46%" r="70%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient>
    <clipPath id="${u}c"><path d="M150 66Q52 150 54 ${dR + 40}L200 ${dR + 40}L200 60ZM250 66Q348 150 346 ${dL + 40}L200 ${dL + 40}L200 60Z"/></clipPath></defs>
    <rect width="400" height="470" fill="#07080A"/>
    <path d="M168 0L232 0Q236 44 300 56Q372 66 380 130L392 470L8 470L20 130Q28 66 100 56Q164 44 168 0Z" fill="#3D4249" filter="url(#${u}b)"/>
    <path d="M150 68Q58 150 56 ${dR + 34}L196 ${dR + 34}L196 70ZM250 68Q342 150 344 ${dL + 34}L204 ${dL + 34}L204 70Z" fill="url(#${u}l)" filter="url(#${u}s)"/>
    <ellipse cx="170" cy="212" rx="26" ry="40" fill="#8C939C" opacity=".3" filter="url(#${u}b)"/><ellipse cx="234" cy="206" rx="24" ry="38" fill="#8C939C" opacity=".3" filter="url(#${u}b)"/>
    <g clip-path="url(#${u}c)">${vess}${ribs}</g>
    <rect x="178" y="0" width="44" height="470" fill="#AEB4BC" opacity=".5" filter="url(#${u}b)"/>
    <rect x="193" y="0" width="14" height="128" fill="#0B0C0F" opacity=".5" filter="url(#${u}s)"/>
    <path d="${heart}" fill="#A9AFB7" opacity=".9" filter="url(#${u}h)"/>
    <path d="${dome}" fill="url(#${u}d)" opacity=".96" filter="url(#${u}s)"/>
    <ellipse cx="270" cy="${dL + 36}" rx="25" ry="12" fill="#14161A" opacity=".8" filter="url(#${u}s)"/>
    ${[-1, 1].map(s => `<path d="M${200 + s * 14} 90Q${200 + s * 82} 72 ${200 + s * 160} 66" stroke="#C6CBD2" stroke-opacity=".5" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}
    ${extra}
    <rect width="400" height="470" filter="url(#${u}g)"/><rect width="400" height="470" fill="url(#${u}v)"/>
    <text x="16" y="34" font-size="22" font-weight="700" fill="#F2F4F6" font-family="inherit">R</text>
    <text x="384" y="30" font-size="11" fill="#D8DCE1" text-anchor="end" font-family="inherit">${o.ap ? 'AP PORTABLE' : 'PA UPRIGHT'}</text>
    ${simTag(14, 458)}</svg>`;
}

/* ---------- 12-lead EKG on graph paper: 25 mm/s, 10 mm/mV (1 mm = 4 px) ---------- */
const EKG_LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
const EKG_BASE = { I: [.08, .03, .7, .1, .2], II: [.12, .04, 1.1, .15, .3], III: [.05, .03, .45, .1, .1], aVR: [-.1, 0, .1, .9, -.25], aVL: [.03, .02, .3, .1, .08], aVF: [.09, .03, .75, .1, .2],
  V1: [.05, 0, .2, 1, -.05], V2: [.06, 0, .4, 1.4, .35], V3: [.07, 0, .8, .9, .4], V4: [.08, .03, 1.5, .4, .4], V5: [.08, .05, 1.3, .2, .3], V6: [.08, .05, 1, .1, .25] };
function ekgShape(lead, o) {
  let [p, q, r, s, t] = EKG_BASE[lead], st = 0, wide = 1, tw = 1;
  const set = (m) => { if (m[lead]) ({ p, q, r, s, t, st, tw } = { p, q, r, s, t, st, tw, ...m[lead] }); };
  if (o.lvh) { set({ V5: { r: 2.45 }, V6: { r: 1.85 }, V1: { s: 1.75 }, V2: { s: 2.1 }, aVL: { r: 1.15 }, I: { r: 1.25 } }); if (o.strain) set({ I: { st: -.09, t: -.22 }, aVL: { st: -.08, t: -.2 }, V5: { st: -.12, t: -.3 }, V6: { st: -.11, t: -.28 } }); }
  if (o.infMI) set({ II: { q: .34, r: .62, t: -.1 }, III: { q: .5, r: .3, t: -.14 }, aVF: { q: .42, r: .42, t: -.12 } });
  if (o.peakedT) set({ V2: { t: .85, tw: .6 }, V3: { t: .95, tw: .6 }, V4: { t: .9, tw: .6 }, V5: { t: .62, tw: .65 }, II: { t: .5, tw: .7 } });
  if (o.rad) set({ I: { r: .25, s: .72 }, aVL: { r: .08, s: .5 }, II: { r: .9 }, III: { r: 1.05, q: 0 }, aVF: { r: 1 }, aVR: { r: .35, s: .3 }, V1: { r: .62, s: .5, t: -.12 }, V5: { s: .5 }, V6: { s: .45, r: .7 } });
  if (o.rhythm === 'paced') { wide = 2.5; p *= .7; set({ I: { r: 1, s: 0, q: 0, t: -.24 }, aVL: { r: .8, s: 0, q: 0, t: -.2 }, II: { r: .08, s: 1.15, q: 0, t: .3 }, III: { r: .05, s: 1.3, q: 0, t: .32 }, aVF: { r: .06, s: 1.2, q: 0, t: .3 }, aVR: { r: .55, s: .15, t: -.12 },
    V1: { r: .06, s: 1.5, t: .38 }, V2: { r: .08, s: 1.9, t: .5 }, V3: { r: .1, s: 1.7, t: .46 }, V4: { r: .15, s: 1.4, t: .36, q: 0 }, V5: { r: .45, s: .9, t: .2, q: 0 }, V6: { r: .6, s: .4, t: -.12, q: 0 } }); }
  if (o.rhythm === 'af') p = 0;
  return { p, q, r, s, t, st, wide, tw };
}
function ekgBeats(o, dur) {
  const rr = 60 / (o.rate || 72), out = [], rnd = rng(o.seed || 11); let t = 0.42;
  while (t < dur + 1) { out.push(t); t += o.rhythm === 'af' ? rr * (0.7 + 0.6 * rnd()) : rr; }
  return out;
}
function ekgValue(sh, o, beats, t, lead) {
  const G = (x, sd) => Math.exp(-x * x / (2 * sd * sd)), pr = (o.pr || 160) / 1000 - 0.04, qt = (o.qt || 380) / 1000, tpk = qt - 0.085, w = sh.wide;
  let v = 0;
  for (let k = 0; k < beats.length; k++) {
    const d = t - beats[k]; if (d < -0.4 || d > 0.7) continue;
    v += sh.p * G(d + pr, 0.024) - sh.q * G(d + 0.028 * w, 0.0095 * w) + sh.r * G(d, 0.011 * w) - sh.s * G(d - 0.03 * w, 0.0125 * w)
      + sh.t * G(d - tpk, (d < tpk ? 0.062 : 0.04) * sh.tw);
    if (sh.st) v += sh.st * (1 / (1 + Math.exp(-(d - 0.055 * w) / 0.012)) - 1 / (1 + Math.exp(-(d - (tpk - 0.06)) / 0.02)));
  }
  if (o.rhythm === 'af') { const a = lead === 'V1' ? 1.7 : lead === 'II' || lead === 'III' || lead === 'aVF' ? 1 : .55; v += a * (.034 * Math.sin(2 * Math.PI * 6.3 * t + 1) + .02 * Math.sin(2 * Math.PI * 8.9 * t + 2.2) + .014 * Math.sin(2 * Math.PI * 4.7 * t)); }
  return v;
}
function ekgTrace(lead, o, beats, t0, dur, x0, yc, pxs = 100, mv = 40) {
  const sh = ekgShape(lead, o); let d = '';
  for (let x = 0; x <= dur * pxs; x += 0.5) { const t = t0 + x / pxs; d += `${x ? 'L' : 'M'}${(x0 + x).toFixed(1)} ${(yc - mv * ekgValue(sh, o, beats, t, lead)).toFixed(1)}`; }
  let sp = '';
  if (o.rhythm === 'paced') beats.forEach(b => { [b - (o.pr || 160) / 1000, b - 0.05].forEach(ts => { if (ts > t0 && ts < t0 + dur) { const x = x0 + (ts - t0) * pxs; sp += `M${x.toFixed(1)} ${yc + 2}V${yc - 20}`; } }); });
  return `<path d="${d}" fill="none" stroke="#111418" stroke-width="1.25" stroke-linejoin="round"/>${sp ? `<path d="${sp}" stroke="#111418" stroke-width="1.1" fill="none"/>` : ''}`;
}
const ekgPaper = u => `<pattern id="${u}m" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M4 0H0V4" fill="none" stroke="#F3C4C4" stroke-width=".5"/></pattern><pattern id="${u}M" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="url(#${u}m)"/><path d="M20 0H0V20" fill="none" stroke="#E89B9B" stroke-width=".9"/></pattern>`;
function simEKG(o = {}) {
  const u = 's' + (++SIM_SEQ), W = 1040, H = 640, x0 = 36, beats = ekgBeats(o, 10), rows = [150, 280, 410], grid = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
  const cal = y => `<path d="M6 ${y}h6v-40h14v40h6" fill="none" stroke="#111418" stroke-width="1.25"/>`;
  let g = '';
  grid.forEach((row, ri) => { g += cal(rows[ri]); row.forEach((ld, ci) => { const x = x0 + ci * 250; g += ekgTrace(ld, o, beats, ci * 2.5, 2.5, x, rows[ri]) + `<text x="${x + 6}" y="${rows[ri] - 50}" font-size="14" font-weight="600" fill="#111418" font-family="inherit">${ld}</text>` + (ci ? `<path d="M${x} ${rows[ri] - 14}v28" stroke="#111418" stroke-width="1"/>` : ''); }); });
  g += cal(556) + ekgTrace('II', o, beats, 0, 10, x0, 556) + `<text x="${x0 + 6}" y="510" font-size="15" font-weight="600" fill="#111418" font-family="inherit">II</text>`;
  const m = o.meas || {}, hdr = [`HR ${o.rate || 72}/min`, m.pr ? `PR ${m.pr} ms` : o.rhythm === 'af' ? 'PR —' : `PR ${o.pr || 160} ms`, `QRS ${m.qrs || (o.rhythm === 'paced' ? 160 : 92)} ms`, `QT/QTc ${o.qt || 380}/${m.qtc || 410} ms`, `Axis ${m.axis != null ? m.axis : o.rad ? 115 : 35}°`].map((x, i) => `<tspan${i ? ' dx="22"' : ''}>${esc(x)}</tspan>`).join('');
  return `<svg class="sim sim-ekg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.alt || '12-lead EKG')}" preserveAspectRatio="xMidYMid meet"><defs>${ekgPaper(u)}</defs>
    <rect width="${W}" height="${H}" fill="#FFF6F5"/><rect y="60" width="${W}" height="${H - 92}" fill="url(#${u}M)"/>
    <text x="14" y="24" font-size="15" font-weight="600" fill="#17262B" font-family="inherit">${hdr}</text>
    <text x="14" y="46" font-size="13.5" fill="#17262B" font-family="inherit">${esc(o.read || '')}</text>
    ${g}
    <text x="14" y="${H - 10}" font-size="12.5" fill="#17262B" font-family="inherit">25 mm/s<tspan dx="18">10 mm/mV</tspan><tspan dx="18">0.05–150 Hz</tspan></text>${simTag(W - 14, H - 10, true).replace('<text ', '<text text-anchor="end" ')}</svg>`;
}
/* a short single-lead strip for lists and cards */
function simEKGStrip(o = {}) {
  const u = 's' + (++SIM_SEQ), beats = ekgBeats(o, 3.2);
  return `<svg class="sim sim-strip" viewBox="0 0 320 96" role="img" aria-label="${esc(o.alt || 'EKG strip')}" preserveAspectRatio="xMidYMid slice"><defs>${ekgPaper(u)}</defs><rect width="320" height="96" fill="#FFF6F5"/><rect width="320" height="96" fill="url(#${u}M)"/>${ekgTrace('II', o, beats, 0, 3.2, 0, 60)}</svg>`;
}

/* ---------- echocardiogram: parasternal long-axis sketch ---------- */
function simEcho(o = {}) {
  const u = 's' + (++SIM_SEQ), sector = 'M240 26L24 300A345 345 0 0 0 456 300Z';
  const av = o.as ? `<path d="M303 158q-9 10 -3 20M306 196q-10 -8 -5 -19" stroke="#F7F8FA" stroke-width="7" stroke-linecap="round" fill="none"/>` : `<path d="M302 156L286 174M304 198L288 180" stroke="#D9DDE2" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  return `<svg class="sim sim-echo" viewBox="0 0 480 380" role="img" aria-label="${esc(o.alt || 'Echocardiogram')}" preserveAspectRatio="xMidYMid meet"><defs>
    <clipPath id="${u}c"><path d="${sector}"/></clipPath><filter id="${u}s"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="${u}n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5 .9" numOctaves="3" seed="${o.seed || 5}"/><feColorMatrix values="0 0 0 0 .86  0 0 0 0 .88  0 0 0 0 .9  1.3 0 0 0 -.42"/></filter></defs>
    <rect width="480" height="380" fill="#050607"/>
    <g clip-path="url(#${u}c)"><rect width="480" height="380" fill="#1B1E22"/>
      <g filter="url(#${u}s)" fill="#A7ADB5">
        <path d="M120 78Q240 52 372 86L366 104Q240 74 128 98Z"/>
        <path d="M118 150Q210 128 300 148L300 166Q210 148 124 170Z"/>
        <path d="M96 246Q210 300 322 268L326 286Q210 322 88 266Z"/>
        <path d="M300 148L392 140L392 152L300 162ZM304 198L396 198L396 210L304 212Z"/>
        <path d="M306 212Q286 232 300 262L288 268Q270 232 294 208Z"/>
      </g>
      <g fill="#060708" filter="url(#${u}s)"><path d="M130 100Q240 76 364 106Q352 132 300 142Q210 124 124 146Z"/><path d="M122 172Q210 150 298 168L300 206Q262 222 258 246Q200 286 100 242Q92 204 122 172Z"/><path d="M304 164L392 154L394 196L304 196Z"/><ellipse cx="352" cy="252" rx="56" ry="36"/></g>
      <path d="M298 208L256 222M300 262L262 244" stroke="#E3E6EA" stroke-width="2.6" stroke-linecap="round"/>${av}
      <path d="M84 270Q210 330 330 290" stroke="#F2F4F6" stroke-opacity=".8" stroke-width="2" fill="none"/>
      <rect width="480" height="380" filter="url(#${u}n)" opacity=".5"/></g>
    <g font-size="13" font-weight="600" fill="#FFE08A" font-family="inherit"><text x="226" y="118">RV</text><text x="188" y="214">LV</text><text x="336" y="182">Ao</text><text x="338" y="258">LA</text></g>
    <path d="M24 344h60l6-14 8 26 7-12h40l6-14 8 26 7-12h40l6-14 8 26 7-12h60" fill="none" stroke="#6FE39A" stroke-width="1.5"/>
    <text x="14" y="22" font-size="12" fill="#D8DCE1" font-family="inherit">PLAX · 2.5 MHz</text><text x="466" y="22" font-size="13" font-weight="600" fill="#F2F4F6" text-anchor="end" font-family="inherit">${esc(o.tag || '')}</text>
    ${simTag(14, 370)}</svg>`;
}

/* ---------- spirometry: flow–volume loop (predicted dashed, measured solid) ---------- */
function simPFT(o = {}) {
  const fvcP = o.fvcP || 3.8, fvc = o.fvc || 3.2, pefP = o.pefP || 8.4, pef = o.pef || 4.6, k = o.k || 2.3, W = 480, H = 340, ml = 52, mb = 40, mt = 18, mr = 18;
  const X = v => ml + (W - ml - mr) * v / (fvcP * 1.12), Y = f => mt + (H - mt - mb) * (1 - (f + 6) / 16);
  const loop = (F, P, kk) => { let d = `M${X(0)} ${Y(0)}`; for (let i = 1; i <= 40; i++) { const v = F * i / 40, r = v / F, f = r < 0.12 ? P * Math.sin(r / 0.12 * Math.PI / 2) : P * Math.pow((1 - r) / 0.88, kk); d += `L${X(v).toFixed(1)} ${Y(f).toFixed(1)}`; } for (let i = 40; i >= 0; i--) { const v = F * i / 40, r = v / F; d += `L${X(v).toFixed(1)} ${Y(-4.6 * (F / fvcP) * Math.sin(Math.PI * r)).toFixed(1)}`; } return d + 'Z'; };
  let ax = '';
  for (let f = -4; f <= 10; f += 2) ax += `<line x1="${ml}" x2="${W - mr}" y1="${Y(f)}" y2="${Y(f)}" stroke="${f === 0 ? '#C3CED1' : '#E7ECED'}"/><text x="${ml - 8}" y="${Y(f) + 4}" text-anchor="end" font-size="11.5" fill="#4E6066" font-family="inherit">${f}</text>`;
  for (let v = 0; v <= fvcP * 1.1; v += 1) ax += `<text x="${X(v)}" y="${H - mb + 16}" text-anchor="middle" font-size="11.5" fill="#4E6066" font-family="inherit">${v}</text>`;
  return `<svg class="sim sim-pft" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.alt || 'Flow–volume loop')}" preserveAspectRatio="xMidYMid meet"><rect width="${W}" height="${H}" fill="#fff"/>${ax}
    <path d="${loop(fvcP, pefP, 1)}" fill="none" stroke="#7A8A8F" stroke-width="1.6" stroke-dasharray="5 4"/><path d="${loop(fvc, pef, k)}" fill="#008A9B" fill-opacity=".08" stroke="#008A9B" stroke-width="2.2" stroke-linejoin="round"/>
    <text x="${ml}" y="12" font-size="11.5" fill="#4E6066" font-family="inherit">${T('อัตราการไหล (L/s)', 'Flow (L/s)')}</text><text x="${W - mr}" y="${H - 8}" text-anchor="end" font-size="11.5" fill="#4E6066" font-family="inherit">${T('ปริมาตร (L)', 'Volume (L)')}</text>
    <g font-size="12" fill="#17262B" font-family="inherit"><path d="M${W - 190} 30h22" stroke="#008A9B" stroke-width="2.2"/><text x="${W - 162}" y="34">${T('วัดได้', 'Measured')}</text><path d="M${W - 100} 30h22" stroke="#7A8A8F" stroke-width="1.6" stroke-dasharray="5 4"/><text x="${W - 72}" y="34">${T('ค่าคาดหมาย', 'Predicted')}</text></g>
    ${simTag(ml, H - 8, true)}</svg>`;
}

/* ---------- CT, one axial slice (sketch). The patient's right is on the viewer's left. ---------- */
function simCT(o = {}) {
  const u = 's' + (++SIM_SEQ), chest = o.region !== 'abd';
  let inner = '';
  if (chest) {
    let holes = ''; if (o.emph) { const r = rng(o.seed || 3); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = 240 + s * (70 + r() * 90), y = 110 + r() * 170; holes += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(4 + r() * 7).toFixed(1)}" fill="#020203"/>`; } }
    inner = `<path d="M222 96Q120 84 82 170Q60 250 120 312Q186 336 214 292Q196 214 222 96Z" fill="#101215"/><path d="M262 96Q360 84 398 170Q420 250 362 312Q300 336 286 300Q318 240 262 96Z" fill="#101215"/><g clip-path="url(#${u}L)">${holes}</g>
      <g stroke="#6F757D" stroke-opacity=".5" fill="none" stroke-width="1.6"><path d="M206 206Q160 190 118 150M206 214Q150 236 110 262M204 222Q170 262 150 296M290 210Q332 190 372 156M292 222Q340 240 380 270"/></g>
      <path d="M222 96Q244 86 262 96Q318 180 300 262Q282 300 240 300Q206 290 206 250Q200 170 222 96Z" fill="#878D95" filter="url(#${u}s)"/>
      <ellipse cx="262" cy="216" rx="50" ry="46" fill="#9BA1A9" filter="url(#${u}s)"/><circle cx="270" cy="278" r="14" fill="#B4BAC1"/><circle cx="232" cy="140" r="15" fill="#B4BAC1"/><circle cx="212" cy="176" r="8" fill="#0C0D0F"/>
      ${o.nodule ? `<circle cx="132" cy="156" r="${o.noduleR || 8}" fill="#D4D8DD"/><path d="M124 150l-6 -5M139 150l6 -6M132 166l1 7" stroke="#D4D8DD" stroke-width="1.4"/>${simArrow(146, 166, 34, 26)}` : ''}`;
  } else {
    inner = `<path d="M70 190Q78 110 190 104Q250 110 246 180Q236 250 150 262Q84 256 70 190Z" fill="#9AA0A8" filter="url(#${u}s)"/><path d="M356 150Q408 160 404 218Q386 258 350 244Q336 200 356 150Z" fill="#9AA0A8" filter="url(#${u}s)"/>
      <path d="M262 122Q330 104 352 150Q340 196 290 192Q256 170 262 122Z" fill="#70767E" filter="url(#${u}s)"/><ellipse cx="300" cy="140" rx="24" ry="9" fill="#0A0B0D"/>
      <ellipse cx="170" cy="280" rx="26" ry="34" fill="#A9AFB7" filter="url(#${u}s)"/><ellipse cx="322" cy="282" rx="26" ry="34" fill="#A9AFB7" filter="url(#${u}s)"/>
      <circle cx="252" cy="262" r="12" fill="#C4C9D0"/><ellipse cx="222" cy="258" rx="12" ry="9" fill="#8F959D"/>
      ${[[150, 168], [210, 208], [292, 226], [258, 214], [196, 150]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${16 - i}" ry="${11 - i}" fill="#5C6169"/><ellipse cx="${x + 2}" cy="${y - 2}" rx="${7 - i * .6}" ry="${4.5 - i * .4}" fill="#0B0C0E"/>`).join('')}
      ${o.freeAir ? `<path d="M150 98Q240 60 330 98Q240 84 150 98Z" fill="#020203"/><ellipse cx="216" cy="118" rx="12" ry="5" fill="#020203"/><ellipse cx="128" cy="132" rx="7" ry="4" fill="#020203"/>${simArrow(240, 86, 0, 54)}` : ''}`;
  }
  return `<svg class="sim sim-ct" viewBox="0 0 480 400" role="img" aria-label="${esc(o.alt || 'CT')}" preserveAspectRatio="xMidYMid meet"><defs><filter id="${u}s"><feGaussianBlur stdDeviation="1.6"/></filter>${simGrain(u, o.seed || 9, '.09')}<clipPath id="${u}L"><path d="M222 96Q120 84 82 170Q60 250 120 312Q186 336 214 292Q196 214 222 96ZM262 96Q360 84 398 170Q420 250 362 312Q300 336 286 300Q318 240 262 96Z"/></clipPath></defs>
    <rect width="480" height="400" fill="#000"/><ellipse cx="240" cy="205" rx="208" ry="158" fill="#33373D"/><ellipse cx="240" cy="205" rx="192" ry="142" fill="#6C7279"/>
    <ellipse cx="240" cy="205" rx="183" ry="133" fill="none" stroke="#E6E8EB" stroke-width="7" stroke-dasharray="${chest ? '26 30' : '0 1000'}"/>
    ${chest ? '<ellipse cx="240" cy="205" rx="172" ry="122" fill="#6C7279"/>' : '<ellipse cx="240" cy="205" rx="178" ry="128" fill="#4A4F56"/>'}
    ${inner}
    <path d="M240 ${chest ? 282 : 286}m-26 4q26 -28 52 0q4 26 -26 30q-30 -4 -26 -30z" fill="#ECEEF1"/><path d="M226 322l-22 26M254 322l22 26M240 318v34" stroke="#ECEEF1" stroke-width="8" stroke-linecap="round"/>
    ${chest ? '<rect x="224" y="62" width="32" height="12" rx="5" fill="#ECEEF1"/>' : ''}
    <rect width="480" height="400" filter="url(#${u}g)"/>
    <text x="14" y="30" font-size="20" font-weight="700" fill="#F2F4F6" font-family="inherit">R</text><text x="466" y="24" font-size="11.5" fill="#D8DCE1" text-anchor="end" font-family="inherit">${chest ? 'CT chest · axial · lung window' : 'CT abdomen · axial · portal phase'}</text>
    ${simTag(14, 390)}</svg>`;
}

/* ---------- ultrasound, right upper quadrant: gallbladder with stones and acoustic shadows ---------- */
function simUS(o = {}) {
  const u = 's' + (++SIM_SEQ), sector = 'M240 20L30 310A350 350 0 0 0 450 310Z', stones = o.stones == null ? 3 : o.stones;
  const st = [[214, 214, 15], [246, 222, 12], [274, 218, 10]].slice(0, stones);
  return `<svg class="sim sim-us" viewBox="0 0 480 380" role="img" aria-label="${esc(o.alt || 'Ultrasound')}" preserveAspectRatio="xMidYMid meet"><defs>
    <clipPath id="${u}c"><path d="${sector}"/></clipPath><filter id="${u}s"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="${u}n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7 1.1" numOctaves="3" seed="${o.seed || 4}"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .82  0 0 0 0 .84  1.5 0 0 0 -.5"/></filter></defs>
    <rect width="480" height="380" fill="#050607"/>
    <g clip-path="url(#${u}c)"><rect width="480" height="380" fill="#2A2E33"/><rect width="480" height="380" filter="url(#${u}n)" opacity=".75"/>
      <path d="M150 170Q190 126 268 140Q330 160 318 208Q290 244 228 238Q160 226 150 170Z" fill="#060708" filter="url(#${u}s)"/>
      <path d="M150 170Q190 126 268 140Q330 160 318 208Q290 244 228 238Q160 226 150 170Z" fill="none" stroke="#C9CED5" stroke-opacity=".7" stroke-width="1.6"/>
      ${st.map(([x, y, r]) => `<path d="M${x - r} ${y + 6}L${x - r * 1.9} 360L${x + r * 1.9} 360L${x + r} ${y + 6}Z" fill="#040506" opacity=".9" filter="url(#${u}s)"/><path d="M${x - r} ${y + 4}Q${x} ${y - r * .9} ${x + r} ${y + 4}" stroke="#FBFBFC" stroke-width="4.5" stroke-linecap="round" fill="none"/>`).join('')}
      <path d="M40 300Q240 250 440 300" stroke="#E6E9ED" stroke-opacity=".45" stroke-width="3" fill="none" filter="url(#${u}s)"/></g>
    <g font-size="13" font-weight="600" fill="#FFE08A" font-family="inherit"><text x="214" y="182">GB</text><text x="96" y="130">Liver</text></g>${st.length ? simArrow(st[0][0] - 4, st[0][1] - 12, -40, -34) : ''}
    ${[80, 140, 200, 260, 320].map((y, i) => `<path d="M462 ${y}h8" stroke="#D8DCE1" stroke-width="1.2"/><text x="458" y="${y + 4}" font-size="10" fill="#D8DCE1" text-anchor="end" font-family="inherit">${(i + 1) * 3}</text>`).join('')}
    <text x="14" y="22" font-size="12" fill="#D8DCE1" font-family="inherit">RUQ · 3.5 MHz curved</text>${simTag(14, 370)}</svg>`;
}
const SIM_DRAW = { cxr: simCXR, ekg: simEKG, echo: simEcho, pft: simPFT, ct: simCT, us: simUS };
const simImg = (t, o) => SIM_DRAW[t] ? SIM_DRAW[t](o || {}) : '';
/* small version for lists: the EKG becomes a short lead-II strip, the others are the same drawing scaled down */
const simThumb = (t, o) => t === 'ekg' ? simEKGStrip(o || {}) : simImg(t, o);
