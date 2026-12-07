/* ---------- Airway pictures (schematic, drawn for this app) ---------- */
function clSVG(g) {
  const s = 64;
  const tongue = `<path d="M0 64 Q32 30 64 64 Z" fill="#E7B7A8"/>`;
  const wall = `<rect width="${s}" height="${s}" rx="10" fill="#7A2E2A"/>`;
  const epi = (y, lifted) => `<path d="M14 ${y} Q32 ${y - 12} 50 ${y} Q32 ${y - 4} 14 ${y} Z" fill="#F2C9BC" stroke="#B06A5A" stroke-width="1"/>`;
  const cords = full => full ? `<path d="M32 14 L22 44 Q32 50 42 44 Z" fill="#2B1212"/><path d="M32 14 L22 44" stroke="#FFF7F2" stroke-width="2.5"/><path d="M32 14 L42 44" stroke="#FFF7F2" stroke-width="2.5"/>` : `<path d="M32 30 L25 44 Q32 48 39 44 Z" fill="#2B1212"/><path d="M32 30 L25 44" stroke="#FFF7F2" stroke-width="2"/><path d="M32 30 L39 44" stroke="#FFF7F2" stroke-width="2"/>`;
  const aryt = y => `<circle cx="25" cy="${y}" r="4" fill="#E7A99A"/><circle cx="39" cy="${y}" r="4" fill="#E7A99A"/>`;
  let body = '';
  if (g === '1') body = epi(14) + cords(true) + aryt(48);
  if (g === '2a') body = epi(24) + cords(false) + aryt(48);
  if (g === '2b') body = epi(30) + aryt(44) + `<path d="M25 44 Q32 40 39 44" stroke="#2B1212" stroke-width="3" fill="none"/>`;
  if (g === '3a') body = epi(40) + `<path d="M14 40 Q32 22 50 40" fill="none" stroke="#B06A5A" stroke-width="1"/>`;
  if (g === '3b') body = `<path d="M18 44 Q32 34 46 44 L44 54 Q32 50 20 54 Z" fill="#F2C9BC" stroke="#B06A5A"/>`;
  if (g === '4') body = '';
  return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">${wall}${body}${tongue}</svg>`;
}
const CL_DESC = {
  '1': L('เห็น glottis ทั้งหมด', 'Full view of glottis'), '2a': L('เห็น glottis บางส่วน', 'Partial view of glottis'), '2b': L('เห็นเฉพาะ arytenoids / posterior cords', 'Arytenoids / posterior cords only'),
  '3a': L('เห็นเฉพาะ epiglottis ยกได้', 'Epiglottis only, liftable'), '3b': L('Epiglottis ติด posterior pharynx ยกไม่ได้', 'Epiglottis adherent to pharynx'), '4': L('ไม่เห็นทั้ง glottis และ epiglottis', 'Neither glottis nor epiglottis')
};
function mpSVG(c) {
  const show = { '1': ['sp', 'fauces', 'uvula', 'pillars'], '2': ['sp', 'fauces', 'uvula'], '3': ['sp', 'base'], '4': [] }[c];
  const has = k => show.includes(k);
  return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect width="64" height="64" rx="10" fill="#FBE9E3"/><ellipse cx="32" cy="34" rx="26" ry="24" fill="#7A2E2A"/>
    <path d="M8 26 Q32 6 56 26 L56 18 Q32 2 8 18 Z" fill="#F2B8A8"/>${has('sp') ? '<path d="M10 28 Q32 14 54 28 Q32 22 10 28 Z" fill="#E9A090"/>' : ''}
    ${has('pillars') ? '<path d="M16 30 Q14 44 20 54" stroke="#F2B8A8" stroke-width="3" fill="none"/><path d="M48 30 Q50 44 44 54" stroke="#F2B8A8" stroke-width="3" fill="none"/>' : ''}
    ${has('uvula') ? '<path d="M29 24 Q32 40 35 24 Z" fill="#E9A090"/>' : has('base') ? '<path d="M29 24 Q32 30 35 24 Z" fill="#E9A090"/>' : ''}
    <path d="M6 64 Q32 ${c === '4' ? 14 : c === '3' ? 30 : c === '2' ? 40 : 46} 58 64 Z" fill="#D9897A"/></svg>`;
}
const MP_DESC = { '1': L('เห็น soft palate, uvula, pillars', 'Soft palate, uvula, pillars'), '2': L('เห็น soft palate, uvula', 'Soft palate, uvula'), '3': L('เห็น soft palate, โคน uvula', 'Soft palate, base of uvula'), '4': L('เห็นเฉพาะ hard palate', 'Hard palate only') };
