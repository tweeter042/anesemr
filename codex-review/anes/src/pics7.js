/* ===== v7 — small choice pictures (schematic, drawn for this app; same 64 × 64 frame as the Mallampati and Cormack–Lehane pictures) =====
   Each picture shows only what the option's own words say; the words stay under the picture. */
const P7 = { bg: '#FBE9E3', skin: '#F2C9BC', skinD: '#B06A5A', lip: '#D9897A', dark: '#7A2E2A', ink: '#17262B', mark: '#0B6E79', tooth: '#FFFFFF', bed: '#C9D3D6' };
const p7Wrap = body => `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect width="64" height="64" rx="10" fill="${P7.bg}"/>${body}</svg>`;
/* a row of n teeth between x0 and x1; y = the edge that bites, h = height (negative h draws upwards) */
const p7Teeth = (x0, x1, y, h, n) => { const w = (x1 - x0) / n, top = Math.min(y, y + h), hh = Math.abs(h); return Array.from({ length: n }, (_, i) => `<rect x="${(x0 + i * w + 0.4).toFixed(1)}" y="${top}" width="${(w - 0.8).toFixed(1)}" height="${hh}" rx="1.3" fill="${P7.tooth}" stroke="#C9B8B0" stroke-width=".5"/>`).join(''); };
/* a measuring line with end ticks */
const p7Rule = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len * 2.6, ny = dx / len * 2.6;
  return `<path d="M${x1} ${y1} L${x2} ${y2} M${(x1 - nx).toFixed(1)} ${(y1 - ny).toFixed(1)} L${(x1 + nx).toFixed(1)} ${(y1 + ny).toFixed(1)} M${(x2 - nx).toFixed(1)} ${(y2 - ny).toFixed(1)} L${(x2 + nx).toFixed(1)} ${(y2 + ny).toFixed(1)}" fill="none" stroke="${P7.mark}" stroke-width="1.8" stroke-linecap="round"/>`; };

/* mouth opening (interincisor gap): the open mouth from the front, with the gap between the incisors measured */
function iigSVG(v) {
  const wide = v === 'ge3', ry = wide ? 17 : 8.5, top = 33 - ry, bot = 33 + ry, th = wide ? 5 : 3.6;
  return p7Wrap(`<ellipse cx="29" cy="33" rx="21" ry="${ry + 5}" fill="${P7.lip}"/><ellipse cx="29" cy="33" rx="16" ry="${ry}" fill="${P7.dark}"/>
    ${wide ? `<ellipse cx="29" cy="42" rx="10" ry="5.5" fill="#C9756A"/>` : ''}
    ${p7Teeth(19, 39, top + 1.2, th, 4)}${p7Teeth(20, 38, bot - 1.2, -th, 4)}
    ${p7Rule(56, top + 1.2 + th, 56, bot - 1.2 - th)}`);
}
/* upper lip bite test: the mouth from the front; how far the lower incisors climb over the upper lip.
   The upper lip is drawn first; the lower jaw (incisors, lower lip, chin) is one unit drawn over it, higher or lower by class. */
function ulbtSVG(c) {
  const y = { '1': 18, '2': 27, '3': 36.5 }[c] || 36.5, b = y + 12.5;       /* y = biting edge of the lower incisors, b = where the lower lip starts */
  return p7Wrap(`<path d="M25 8 Q22.5 13.5 27.5 14 M39 8 Q41.5 13.5 36.5 14" fill="none" stroke="${P7.skinD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="29.6" cy="12.6" r="1" fill="${P7.skinD}"/><circle cx="34.4" cy="12.6" r="1" fill="${P7.skinD}"/>
    <path d="M12 30 Q21 19.5 32 25 Q43 19.5 52 30 Q32 35 12 30 Z" fill="${P7.lip}" stroke="${P7.skinD}" stroke-width=".8" stroke-linejoin="round"/>
    ${c === '3' ? `<path d="M15 31.2 Q32 35.4 49 31.2 L47 ${y + 1} L17 ${y + 1} Z" fill="${P7.dark}"/>` : ''}
    ${p7Teeth(19, 45, y, 12.5, 4)}
    <path d="M14 ${b} Q32 ${b + 1.6} 50 ${b} Q32 ${b + 11} 14 ${b} Z" fill="${P7.lip}" stroke="${P7.skinD}" stroke-width=".8" stroke-linejoin="round"/>
    ${b + 12 < 62 ? `<path d="M23 ${b + 10.5} Q32 ${b + 13.5} 41 ${b + 10.5}" fill="none" stroke="${P7.skinD}" stroke-width="1" stroke-linecap="round" opacity=".6"/>` : ''}
    <path d="M58 ${Math.min(57, y + 15)} L58 ${y + 1} M55.4 ${y + 4.2} L58 ${y + 1} L60.6 ${y + 4.2} M55 ${y - 1.6} L61 ${y - 1.6}" fill="none" stroke="${P7.mark}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`);
}
/* thyromental distance: the face from the side with the head extended (looking up), from the nose down to the base of the neck;
   the line measured runs from the tip of the chin to the thyroid notch */
function tmdSVG(v) {
  const long = v === 'ge6';
  const face = [[31, 0], [40, 3], [37, 7], [40, 10], [37.5, 12.5], [41, 15]];           /* bridge, nose tip, under the nose, upper lip, mouth, lower lip */
  const jaw = long ? [[39, 19], [45, 24], [43, 29], [28, 39], [30, 45], [33, 49], [31, 54], [30, 64]]   /* fold, chin, under the chin, angle, notch, prominence, cricoid, base */
    : [[38, 18.5], [38.5, 22], [36, 25.5], [28, 32], [30, 36.5], [33, 40.5], [31, 46], [30, 64]];
  const pts = face.concat(jaw), chin = long ? [44, 27] : [37, 24.5], notch = long ? [30, 45] : [30, 36.5];
  const off = (p, d) => [+(p[0] + d * 0.79).toFixed(1), +(p[1] + d * 0.61).toFixed(1)], a = off(chin, 8), b = off(notch, 8);   /* the ruler sits beside the skin, not on it */
  return p7Wrap(`<path d="M0 0 L${pts.map(p => p.join(' ')).join(' L')} L0 64 Z" fill="${P7.skin}" stroke="${P7.skinD}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M37.5 12.5 L32.5 13.4" stroke="${P7.skinD}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M${chin[0]} ${chin[1]} L${a[0]} ${a[1]} M${notch[0]} ${notch[1]} L${b[0]} ${b[1]}" stroke="${P7.mark}" stroke-width="1" stroke-dasharray="2 1.6"/>
    ${p7Rule(a[0], a[1], b[0], b[1])}
    <circle cx="${chin[0]}" cy="${chin[1]}" r="2" fill="${P7.mark}"/><circle cx="${notch[0]}" cy="${notch[1]}" r="2" fill="${P7.mark}"/>`);
}
/* neck movement: the head from the side with how far it bends forwards and backwards */
function neckSVG(v) {
  const full = v === 'normal', fwd = full ? 32 : 9, back = full ? 42 : 11;   /* degrees shown, schematic only */
  const head = (deg, ghost) => `<g transform="rotate(${deg} 28 47)"${ghost ? ` opacity=".6"` : ''}>${ghost ? '' : `<path d="M23.5 48 L24 36 L33 37.5 L32.5 48 Z" fill="${P7.skin}" stroke="${P7.skinD}" stroke-width="1.2" stroke-linejoin="round"/>`}<ellipse cx="29" cy="25" rx="11" ry="13" fill="${ghost ? 'none' : P7.skin}" stroke="${P7.skinD}" stroke-width="1.2"${ghost ? ' stroke-dasharray="2.4 2"' : ''}/><path d="M39.5 22 L44 27 L39.6 28.5" fill="${ghost ? 'none' : P7.skin}" stroke="${P7.skinD}" stroke-width="1.2" stroke-linejoin="round"${ghost ? ' stroke-dasharray="2.4 2"' : ''}/></g>`;
  const pol = deg => { const r = 39, a = (deg - 90) * Math.PI / 180; return [28 + r * Math.cos(a), 47 + r * Math.sin(a)]; };
  const p1 = pol(-back + 4), p2 = pol(fwd + 4), tip = (p, deg, dir) => { const a = (deg) * Math.PI / 180, tx = Math.cos(a) * dir, ty = Math.sin(a) * dir; return `M${(p[0] - tx * 4 - ty * 2.6).toFixed(1)} ${(p[1] - ty * 4 + tx * 2.6).toFixed(1)} L${p[0].toFixed(1)} ${p[1].toFixed(1)} L${(p[0] - tx * 4 + ty * 2.6).toFixed(1)} ${(p[1] - ty * 4 - tx * 2.6).toFixed(1)}`; };
  return p7Wrap(`<path d="M10 64 Q12 50 22 49 L34 49 Q46 50 48 64 Z" fill="${P7.skin}" stroke="${P7.skinD}" stroke-width="1.2" stroke-linejoin="round"/>
    ${head(-back, true)}${head(fwd, true)}${head(0, false)}
    <path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A39 39 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" fill="none" stroke="${P7.mark}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="${tip(p1, -back + 4, -1)} ${tip(p2, fwd + 4, 1)}" fill="none" stroke="${P7.mark}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`);
}
/* Bromage score: one leg from the side, patient lying on the back (hip at the left, foot at the right) */
function bromageSVG(s) {
  const P = { '0': { k: [30, 24], a: [45, 48.4], foot: 90 }, '1': { k: [32, 39], a: [53, 47.5], foot: 0 }, '2': { k: [32, 46], a: [53, 46], foot: 0 }, '3': { k: [32, 46], a: [53, 46], foot: 0 } }[s] || {};
  const h = [11, 46], k = P.k, a = P.a, limb = (p, q, w) => `<path d="M${p[0]} ${p[1]} L${q[0]} ${q[1]}" stroke="${P7.skinD}" stroke-width="${w + 2.2}" stroke-linecap="round"/><path d="M${p[0]} ${p[1]} L${q[0]} ${q[1]}" stroke="${P7.skin}" stroke-width="${w}" stroke-linecap="round"/>`;
  const foot = (ang) => `<g transform="rotate(${ang} ${a[0]} ${a[1]})"><path d="M${a[0] - 2.5} ${a[1] + 2} L${a[0] - 1.5} ${a[1] - 12} Q${a[0] + 2.5} ${a[1] - 14} ${a[0] + 3.5} ${a[1] - 10} L${a[0] + 3.5} ${a[1] + 2} Z" fill="${P7.skin}" stroke="${P7.skinD}" stroke-width="1.1" stroke-linejoin="round"/></g>`;
  const arc = (cx, cy, r, a0, a1) => { const p = d => [cx + r * Math.cos(d * Math.PI / 180), cy + r * Math.sin(d * Math.PI / 180)], s0 = p(a0), s1 = p(a1); return `<path d="M${s0[0].toFixed(1)} ${s0[1].toFixed(1)} A${r} ${r} 0 0 1 ${s1[0].toFixed(1)} ${s1[1].toFixed(1)}" fill="none" stroke="${P7.mark}" stroke-width="1.7" stroke-linecap="round"/>`; };
  const move = s === '0' ? arc(k[0], k[1], 9.5, 200, 320) + arc(a[0] + 9, a[1] - 2, 9, 255, 345)
    : s === '1' ? arc(k[0], k[1], 8.5, 225, 315)
    : s === '2' ? arc(a[0] + 1, a[1] - 9, 8.5, 215, 268) + arc(a[0] + 1, a[1] - 9, 8.5, 285, 338) : '';
  const ghost = s === '2' ? `<g opacity=".5" transform="rotate(-24 ${a[0]} ${a[1]})"><path d="M${a[0] - 2.5} ${a[1] + 2} L${a[0] - 1.5} ${a[1] - 12} Q${a[0] + 2.5} ${a[1] - 14} ${a[0] + 3.5} ${a[1] - 10} L${a[0] + 3.5} ${a[1] + 2} Z" fill="none" stroke="${P7.skinD}" stroke-width="1" stroke-dasharray="2.2 1.8"/></g>` : '';
  return p7Wrap(`<rect x="3" y="52" width="58" height="4" rx="2" fill="${P7.bed}"/><path d="M0 40 L11 40 L11 52 L0 52 Z" fill="${P7.skin}" stroke="${P7.skinD}" stroke-width="1.1"/>
    ${limb(h, k, 9)}${limb(k, a, 7)}${ghost}${foot(P.foot || 0)}${move}`);
}

/* the options of the four bedside airway tests (the stored values are those used since v1) */
const AW7_IIG = [{ v: 'ge3', n: L('≥ 3 cm', '≥ 3 cm'), d: L('3 cm ขึ้นไป', '3 cm or more') }, { v: 'lt3', n: L('< 3 cm', '< 3 cm'), d: L('น้อยกว่า 3 cm', 'Less than 3 cm') }].map(o => ({ ...o, svg: iigSVG(o.v) }));
const AW7_ULBT = [{ v: '1', d: L('ฟันล่างกัดเลยขอบริมฝีปากบนได้', 'Lower incisors bite above the vermilion line') }, { v: '2', d: L('กัดได้ไม่ถึงขอบริมฝีปากบน', 'Lower incisors bite below the vermilion line') }, { v: '3', d: L('กัดริมฝีปากบนไม่ได้', 'Cannot bite the upper lip') }].map(o => ({ ...o, svg: ulbtSVG(o.v) }));
const AW7_TMD = [{ v: 'ge6', n: L('≥ 6 cm', '≥ 6 cm'), d: L('6 cm ขึ้นไป', '6 cm or more') }, { v: 'lt6', n: L('< 6 cm', '< 6 cm'), d: L('น้อยกว่า 6 cm', 'Less than 6 cm') }].map(o => ({ ...o, svg: tmdSVG(o.v) }));
const AW7_NECK = [{ v: 'normal', n: L('ปกติ', 'Normal'), d: L('ก้มและแหงนคอได้เต็มที่', 'Bends fully forwards and backwards') }, { v: 'limited', n: L('จำกัด', 'Limited'), d: L('ก้มหรือแหงนคอได้น้อยกว่าปกติ', 'Bends forwards or backwards less than normal') }].map(o => ({ ...o, svg: neckSVG(o.v) }));
/* recovery observations: nausea level of each observation (the same three words as the PONV field of the stay) */
const REC7_NV = [{ v: '0', th: 'ไม่มี', en: 'None' }, { v: '1', th: 'คลื่นไส้', en: 'Nausea' }, { v: '2', th: 'อาเจียน', en: 'Vomiting' }];
