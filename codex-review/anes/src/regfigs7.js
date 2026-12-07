/* ===== v7 — Regional anesthesia pictures: height of a neuraxial block on the body, and the area a nerve block covers =====
   Sources (research/J-v7.md, sections 2 and 3):
   - NYSORA, "Spinal Anesthesia" (read 29 Nov 2026): T4 = nipples, T6 = xiphoid, T10 = umbilicus; Table 5 = level by operation.
     Only these three levels are tied to a landmark by the source. L1 at the groin crease is general anatomy (not re-read).
     Every other level is drawn evenly spaced between its neighbours and the picture says "approximate".
   - Chang A, Dua A. Peripheral Nerve Blocks. StatPearls (NBK459210), 4 May 2025; and "Anesthesia Procedure Guide: Module I,
     Peripheral Nerve Blocks" (Texas Wesleyan University, open educational resource, 2025) — the regions named for each block.
     Blocks for which no readable source named a region get NO picture. */
const DERM7 = (() => {
  /* where each level crosses the front of the mannequin (FG_BODY, 200 × 420). Anchored: T4, T6, T10 (source) and L1 (general anatomy). */
  const y = { T1: 57, T2: 66, T3: 79, T4: 92, T5: 105, T6: 118, T7: 126.5, T8: 135, T9: 143.5, T10: 152, T11: 163.3, T12: 174.7, L1: 186 };
  const order = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3', 'S4', 'S5'];
  const mark = { T4: L('ระดับหัวนม', 'the nipple line'), T6: L('ลิ้นปี่ (xiphoid)', 'the xiphoid'), T10: L('สะดือ', 'the umbilicus'), L1: L('ขาหนีบ (โดยประมาณ)', 'the groin crease (approximate)') };
  /* NYSORA Table 5, in the source's order */
  const ops = [['T4', L('ผ่าตัดช่องท้องส่วนบน', 'Upper abdominal surgery')], ['T6', L('ผ่าตัดลำไส้ นรีเวช และระบบปัสสาวะ', 'Intestinal, gynecologic and urologic surgery')], ['T10', L('ตัดต่อมลูกหมากผ่านท่อปัสสาวะ (TURP)', 'Transurethral resection of the prostate')],
    ['T10', L('คลอดทางช่องคลอด และผ่าตัดสะโพก', 'Vaginal delivery, and hip surgery')], ['L1', L('ผ่าตัดต้นขา และตัดขาส่วนล่าง (lower leg amputation)', 'Thigh surgery, and lower leg amputations')], ['L2', L('ผ่าตัดเท้าและข้อเท้า', 'Foot and ankle surgery')], ['S2–S5', L('ผ่าตัดฝีเย็บและทวารหนัก (saddle block)', 'Perineal and anal surgery (saddle block)')]];
  const src = 'NYSORA, Spinal Anesthesia';
  return { y, order, mark, ops, src };
})();
/* reads a level out of free text ("T10", "t 10", "T10 both sides") → 'T10', or '' */
function derm7Parse(txt) { const m = String(txt == null ? '' : txt).match(/(?:^|[^A-Za-z])([TLS])\s*-?\s*(\d{1,2})(?!\d)/i); if (!m) return ''; const k = m[1].toUpperCase() + (+m[2]); return DERM7.order.includes(k) ? k : ''; }
const derm7Idx = k => DERM7.order.indexOf(k);
/* in words: where the level lies */
function derm7Where(k) {
  if (!k) return '';
  if (DERM7.mark[k]) return tx(DERM7.mark[k]);
  const i = derm7Idx(k);
  if (i < 0) return '';
  if (i > derm7Idx('L1')) return i >= derm7Idx('S2') ? T('บริเวณฝีเย็บ (saddle)', 'the perineum (saddle area)') : T('ต่ำกว่าขาหนีบ อยู่ที่ขา', 'below the groin, on the leg');
  if (i < derm7Idx('T4')) return T('เหนือระดับหัวนม (โดยประมาณ)', 'above the nipple line (approximate)');
  if (i < derm7Idx('T6')) return T('ระหว่างหัวนมกับลิ้นปี่ (โดยประมาณ)', 'between the nipples and the xiphoid (approximate)');
  if (i < derm7Idx('T10')) return T('ระหว่างลิ้นปี่กับสะดือ (โดยประมาณ)', 'between the xiphoid and the umbilicus (approximate)');
  return T('ระหว่างสะดือกับขาหนีบ (โดยประมาณ)', 'between the umbilicus and the groin (approximate)');
}
/* the drawing. level = the level to show as a solid line with the body below it hatched; peak = an earlier, higher level (dashed) */
function derm7SVG(level, peak) {
  const u = 'dm' + (++FG.seq), Y = DERM7.y, body = FG_BODY.front, low = ['chest', 'abdU', 'abdL', 'groin', 'hip', 'thigh', 'knee', 'legLat', 'legMed', 'ankle', 'foot'];
  /* one outline for the whole figure: every part is drawn twice — first as a dark, slightly fatter shape, then filled on top — so the lines between the parts disappear */
  const shapes = `<g class="rg-o">${body.map(p => `<path d="${p.d}"/>`).join('')}</g>` + body.map(p => `<path d="${p.d}" class="rg-b${low.includes(p.base) || p.k === 'perineum' ? '' : ' rg-b2'}"/>`).join('');
  const clip = body.filter(p => low.includes(p.base) || p.k === 'perineum').map(p => `<path d="${p.d}"/>`).join('');
  const i = derm7Idx(level), onTrunk = i >= 0 && i <= derm7Idx('L1'), saddle = i >= derm7Idx('S2');
  /* L1 follows the groin crease (a shallow V); the other levels are straight across */
  const line = (k, cls) => k === 'L1' ? `<path d="M73 172 L100 186 L127 172" class="${cls}"/>` : `<path d="M71 ${Y[k]} H129" class="${cls}"/>`;
  const hatch = !level ? '' : onTrunk ? `<g clip-path="url(#${u}c)">${level === 'L1' ? `<path d="M0 172 L73 172 L100 186 L127 172 L200 172 L200 420 L0 420 Z" fill="url(#${u}h)"/>` : `<rect x="0" y="${Y[level]}" width="200" height="${420 - Y[level]}" fill="url(#${u}h)"/>`}</g>`
    : saddle ? `<path d="${body.find(p => p.k === 'perineum').d}" fill="url(#${u}h)" stroke="#0B6E79" stroke-width="1.2"/>` : '';
  const anchors = ['T4', 'T6', 'T10', 'L1'];
  const ruler = `<path d="M171 ${Y.T1} V${Y.L1}" class="rg-ax"/>` + Object.keys(Y).map(k => { const a = anchors.includes(k), cur = k === level, pk = k === peak && peak !== level;
    return `<path d="M${a || cur || pk ? 166 : 168.5} ${Y[k]} H171" class="rg-ax${cur ? ' cur' : ''}"/>${a || cur || pk ? `<text x="174" y="${Y[k] + 3}" class="rg-lv${cur ? ' cur' : pk ? ' pk' : ''}">${k}</text>` : ''}${a ? `<path d="M131 ${k === 'L1' ? 172 : Y[k]} L164 ${Y[k]}" class="rg-lead"/>` : ''}`; }).join('');
  const marks = `<circle cx="86" cy="${Y.T4}" r="2.2" class="rg-mk"/><circle cx="114" cy="${Y.T4}" r="2.2" class="rg-mk"/><path d="M96.5 ${Y.T6 - 4} L100 ${Y.T6} L103.5 ${Y.T6 - 4}" class="rg-mk2"/><circle cx="100" cy="${Y.T10}" r="2.6" class="rg-mk2"/>`;
  const alt = level ? `${T('ระดับการชา', 'Sensory level')} ${level}: ${derm7Where(level)}${peak && peak !== level ? `. ${T('ระดับสูงสุดก่อนหน้า', 'Earlier highest level')} ${peak}: ${derm7Where(peak)}` : ''}` : T('ภาพลำตัวด้านหน้าพร้อมระดับ T4 หัวนม T6 ลิ้นปี่ T10 สะดือ และ L1 ขาหนีบ — ยังไม่ได้บันทึกระดับการชา', 'Front of the body with the levels T4 nipples, T6 xiphoid, T10 umbilicus and L1 groin — no sensory level recorded yet');
  return `<svg class="rg-derm-svg" viewBox="0 0 200 420" role="img" aria-label="${esc(alt)}"><defs><clipPath id="${u}c">${clip}</clipPath><pattern id="${u}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#BFE3E8"/><path d="M0 0V6" stroke="#0B6E79" stroke-width="2.2"/></pattern></defs>
    ${shapes}${hatch}${anchors.map(k => line(k, 'rg-an')).join('')}${marks}
    ${peak && peak !== level && Y[peak] ? line(peak, 'rg-pk') : ''}${onTrunk ? line(level, 'rg-cur') : ''}${ruler}</svg>`;
}
/* the whole figure. o = { level, peak, ops: show the table of levels by operation, compact } */
function derm7HTML(o = {}) {
  const level = o.level || '', peak = o.peak || '', below = level && derm7Idx(level) > derm7Idx('L1');
  const now = level ? `<p class="rg-now"><span class="rg-sw cur" aria-hidden="true"></span>${T('ระดับการชาที่บันทึก', 'Sensory level recorded')}: <b>${level}</b> — ${derm7Where(level)}</p>` : `<p class="rg-now muted">${o.hint || T('ยังไม่ได้บันทึกระดับการชา', 'No sensory level recorded yet')}</p>`;
  const pk = peak && peak !== level ? `<p class="rg-now"><span class="rg-sw pk" aria-hidden="true"></span>${o.peakLabel || T('ระดับสูงสุดที่บันทึกในห้องผ่าตัด', 'Highest level recorded in theatre')}: <b>${peak}</b> — ${derm7Where(peak)}</p>` : '';
  const key = `<ul class="rg-key" aria-label="${T('จุดสังเกตบนลำตัว', 'Landmarks on the trunk')}">${Object.entries(DERM7.mark).map(([k, v]) => `<li><b>${k}</b> ${tx(v)}</li>`).join('')}</ul>`;
  const note = `<p class="fgg-note">${level && !below ? T('แรเงา = ลำตัวและขาส่วนที่อยู่ต่ำกว่าระดับที่บันทึก ภาพไม่ได้แสดงขอบล่างของการชา (เช่นใน epidural) ', 'Hatched = the trunk and legs below the recorded level; the picture does not show a lower edge of the block (as with an epidural). ') : ''}${below ? T('ระดับที่ต่ำกว่า L1 อยู่ที่ขาหรือฝีเย็บ ภาพนี้ไม่ได้วาดขอบเขตบนขา ', 'A level below L1 lies on the leg or the perineum; this picture does not draw its edge on the leg. ') : ''}${T('ระดับ T4, T6 และ T10 ผูกกับจุดสังเกตตามแหล่งอ้างอิง ระดับอื่นวาดโดยแบ่งช่วงเท่า ๆ กัน จึงเป็นค่าประมาณ — ให้ยึดผลตรวจจริงที่ข้างเตียง', 'T4, T6 and T10 are tied to landmarks by the source; the other levels are drawn evenly spaced and are approximate — what is found at the bedside is what counts.')}</p>`;
  const ops = o.ops ? `<div class="rg-ops"><p class="fg-h">${T('ระดับการชาที่ใช้โดยทั่วไปตามชนิดการผ่าตัด', 'Level usually needed, by operation')}</p><table class="tbl ro rg-ops-t"><thead><tr><th>${T('ระดับ', 'Level')}</th><th>${T('การผ่าตัด', 'Operation')}</th></tr></thead><tbody>${DERM7.ops.map(([lv, n]) => `<tr${level && lv === level ? ' class="on"' : ''}><td><b>${lv}</b></td><td>${tx(n)}</td></tr>`).join('')}</tbody></table></div>` : '';
  return fgBox(T('ระดับการชาบนลำตัว', 'Height of the block on the body'), `<div class="rg-derm${o.ops ? ' with-ops' : ''}">${derm7SVG(level, peak)}<div class="rg-side">${now}${pk}${key}${ops}${note}</div></div>`, { ic: 'eye', src: `${DERM7.src} (${T('อ่าน 29 พ.ย. 2569', 'read 29 Nov 2026')})`, cls: 'rg-fig' });
}

/* ---------- nerve blocks: the area each one covers ----------
   regs = base region keys of FG_BODY (the side is added when drawn); w = the source's own words; s = which source says so (I9 StatPearls, I10 Texas Wesleyan guide) */
const BLK7 = {
  'Brachial plexus block (interscalene)': { regs: ['shoulder', 'arm', 'shoulderB', 'armB'], w: L('กระดูกไหปลาร้าส่วนปลาย ไหล่ และต้นแขนส่วนบน', 'distal clavicle, shoulder and proximal humerus'), s: 'I10' },
  'Brachial plexus block (supraclavicular)': { regs: ['shoulder', 'arm', 'elbow', 'forearm', 'hand', 'shoulderB', 'armB', 'elbowB', 'forearmB', 'handB'], w: L('ไหล่ด้านนอก ต้นแขน ข้อศอก ปลายแขน และมือ', 'lateral shoulder, upper arm, elbow, forearm and hand'), s: 'I10' },
  'Brachial plexus block (infraclavicular)': { regs: ['arm', 'elbow', 'forearm', 'hand', 'armB', 'elbowB', 'forearmB', 'handB'], w: L('ต้นแขน ข้อศอก ปลายแขน และมือ', 'upper arm, elbow, forearm and hand'), s: 'I10' },
  'Brachial plexus block (axillary)': { regs: ['elbow', 'forearm', 'hand', 'elbowB', 'forearmB', 'handB'], w: L('ข้อศอก ปลายแขน ข้อมือ และมือ', 'elbow, forearm, wrist and hand'), s: 'I10' },
  'PEC I/II block': { regs: ['chest'], w: L('ผนังทรวงอกด้านหน้าและด้านข้าง รักแร้ด้านหน้า และเต้านม', 'anterolateral chest wall, anterior axilla and breast'), s: 'I10' },
  'Serratus anterior plane block': { regs: ['chest'], w: L('ผนังทรวงอก — ใช้ในผ่าตัดเต้านม ซี่โครงหัก thoracoscopy และ thoracotomy', 'chest wall — used for breast surgery, rib fractures, thoracoscopy and thoracotomy'), s: 'I10' },
  'Paravertebral block': { regs: ['chest', 'abdU', 'backU', 'backM'], w: L('ลำตัวข้างที่ฉีด ตามระดับที่ฉีด — ใช้ในหัตถการทรวงอก (ซี่โครงหัก เต้านม sternotomy) ช่องท้อง และกระดูกสันหลัง', 'the side injected, at the level injected — used for thoracic procedures (rib fracture, breast, sternotomy), abdominal and spine surgery'), s: 'I10', lvl: true },
  'Erector spinae plane block': { regs: ['chest', 'abdU', 'backU', 'backM'], w: L('ลำตัวข้างที่ฉีด ตามระดับที่ฉีด — ใช้ในหัตถการทรวงอก (ซี่โครงหัก เต้านม sternotomy) ช่องท้อง และกระดูกสันหลัง', 'the side injected, at the level injected — used for thoracic procedures (rib fracture, breast, sternotomy), abdominal and spine surgery'), s: 'I10', lvl: true },
  'Transversus abdominis plane block': { regs: ['abdU', 'abdL'], w: L('ผนังหน้าท้อง — ใช้ในผ่าตัดช่องท้อง อุ้งเชิงกรานส่วนบน และผ่าคลอด (อาจระงับปวดได้เฉพาะผนังหน้าท้อง ไม่รวมอวัยวะภายใน)', 'anterior abdominal wall — used for abdominal, upper pelvic surgery and cesarean section (may be somatic only, not visceral)'), s: 'I10' },
  'Ilioinguinal/iliohypogastric block': { regs: ['groin'], w: L('ขาหนีบ — ใช้ในผ่าตัดไส้เลื่อนขาหนีบและแผลเหนือหัวหน่าว', 'groin — used for inguinal hernia repair and suprapubic incisions'), s: 'I10' },
  'Femoral nerve block': { regs: ['hip', 'thigh', 'knee'], w: L('สะโพกด้านหน้า กระดูกต้นขา ต้นขาด้านหน้า และเข่า — กล้ามเนื้อ quadriceps อ่อนแรง', 'anterior hip, femur, anterior thigh and knee — weakens the quadriceps'), s: 'I9 + I10' },
  'PENG block': { regs: ['hip'], w: L('ข้อสะโพก (แขนงประสาทที่เลี้ยงข้อ) — ไม่ทำให้กล้ามเนื้ออ่อนแรง แผลด้านข้างต้องเสริม lateral femoral cutaneous nerve block', 'the hip joint (its articular branches) — no muscle weakness; a lateral incision also needs a lateral femoral cutaneous nerve block'), s: 'I9 + I10' },
  'Adductor canal block': { regs: ['knee', 'legMed', 'ankle'], w: L('เข่าด้านหน้าและด้านใน หน้าแข้งด้านใน และข้อเท้าด้านใน (saphenous nerve)', 'anteromedial knee, medial lower leg and medial ankle (saphenous nerve)'), s: 'I10' },
  'iPACK block': { regs: ['kneeB'], w: L('เยื่อหุ้มข้อเข่าด้านหลัง — ไม่ทำให้เท้าตก', 'posterior capsule of the knee — muscle-sparing, no foot drop'), s: 'I9' },
  'Popliteal sciatic block': { regs: ['legLat', 'ankle', 'foot', 'calf', 'ankleB', 'heel'], w: L('ขาส่วนล่างด้านหน้า ด้านหลัง และด้านนอก เท้า และข้อเท้าด้านนอก', 'front, back and outer side of the lower leg, the foot and the lateral ankle'), s: 'I10' },
  'Subgluteal sciatic block': { regs: ['thighB', 'kneeB', 'calf', 'ankleB', 'heel', 'legLat', 'foot'], w: L('ต้นขาด้านหลัง เยื่อหุ้มข้อเข่าด้านหลังและด้านนอก และขาใต้เข่าลงไป (sciatic nerve ส่วนต้น)', 'posterior thigh, posterolateral capsule of the knee and the leg below the knee (proximal sciatic nerve)'), s: 'I10' },
  'Ankle block': { regs: ['foot', 'heel'], w: L('เท้าส่วนที่อยู่ต่ำกว่าตาตุ่ม', 'the foot distal to the malleoli'), s: 'I10' }
};
const BLK7_SRC = L('StatPearls: Peripheral Nerve Blocks (แก้ไข 4 พ.ค. 2568) และ Anesthesia Procedure Guide: Module I, Texas Wesleyan University (2568)', 'StatPearls: Peripheral Nerve Blocks (updated 4 May 2025) and Anesthesia Procedure Guide: Module I, Texas Wesleyan University (2025)');
const BLK7_SIDES = [{ v: 'R', th: 'ขวา', en: 'Right' }, { v: 'L', th: 'ซ้าย', en: 'Left' }, { v: 'B', th: 'สองข้าง', en: 'Both sides' }];
const blk7Known = names => (names || []).filter(n => BLK7[n]);
/* region keys with their side(s) */
function blk7Regs(names, side) {
  const sides = side === 'B' ? ['R', 'L'] : side === 'R' || side === 'L' ? [side] : [], out = new Set();
  blk7Known(names).forEach(n => BLK7[n].regs.forEach(r => sides.forEach(sd => out.add(r + sd))));
  return [...out].filter(k => FG_BODY.all.some(p => p.k === k));
}
/* the figure for the blocks chosen in a record. o = { side, title, hint } */
function blk7HTML(names, o = {}) {
  const known = blk7Known(names), other = (names || []).filter(n => !BLK7[n] && /block|plexus|\(LIA\)/i.test(n) && !/spinal|epidural|caudal|bronchial/i.test(n));
  if (!known.length) return other.length ? `<p class="fgg-note">${ico('info')} ${T('ไม่มีภาพบริเวณที่ครอบคลุมสำหรับ', 'No picture of the area covered for')}: ${other.map(esc).join(', ')} — ${T('ยังไม่พบแหล่งอ้างอิงที่เปิดอ่านได้ซึ่งระบุบริเวณไว้', 'no readable source naming the area was found')}</p>` : '';
  const side = o.side || '', regs = blk7Regs(known, side), sideWord = side ? tx(BLK7_SIDES.find(x => x.v === side)) : '';
  const list = `<ul class="rg-blk-l">${known.map(n => `<li><b>${esc(n)}</b> — ${tx(BLK7[n].w)}</li>`).join('')}</ul>`;
  const more = other.length ? `<p class="fgg-note">${T('ไม่มีภาพสำหรับ', 'No picture for')}: ${other.map(esc).join(', ')} — ${T('ยังไม่พบแหล่งอ้างอิงที่เปิดอ่านได้ซึ่งระบุบริเวณไว้', 'no readable source naming the area was found')}</p>` : '';
  const pic = side ? fgBody(regs, { label: `${T('บริเวณโดยประมาณที่ครอบคลุม', 'Approximate area covered')} (${sideWord})` }) : `<p class="rg-ask">${ico('help')}<span>${o.hint || T('ระบุข้างที่ทำ block เพื่อแสดงภาพบริเวณที่ครอบคลุม', 'Record the side of the block to see the area it covers')}</span></p>`;
  return fgBox(o.title || T('บริเวณที่ block ครอบคลุม (โดยประมาณ)', 'Area covered by the block (approximate)'), `<div class="rg-blk">${pic}<div class="rg-side">${side ? `<p class="rg-now">${T('ข้างที่ทำ', 'Side')}: <b>${sideWord}</b> — ${T('ขวาและซ้ายในภาพคือของผู้ป่วย', 'right and left in the picture are the patient\'s')}</p>` : ''}${list}${more}
    <p class="fgg-note">${T('ภาพหยาบเพื่อให้เห็นบริเวณ ไม่ใช่แผนที่ dermatome และไม่ได้บอกว่า block ได้ผลแล้ว — ต้องทดสอบการชาจริงทุกครั้ง', 'A rough picture of the region — not a dermatome map, and no proof that the block works: always test the block itself.')}</p></div></div>`, { ic: 'eye', src: tx(BLK7_SRC), cls: 'rg-fig' });
}
/* the reference page: pick any block that has a sourced area and see it (drawn on the patient's right as an example) */
function blk7RefHTML() {
  const st = S.ref7 || (S.ref7 = { blk: 'Femoral nerve block', side: 'R' }), names = Object.keys(BLK7);
  return `<div class="rg-ref" data-rg-ref><div class="chips" role="group" aria-label="${T('เลือก block', 'Choose a block')}">${names.map(n => `<button type="button" class="chip${st.blk === n ? ' on' : ''}" aria-pressed="${st.blk === n}" data-act="ref7Blk" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
    <div class="seg rg-ref-side" role="radiogroup" aria-label="${T('ข้าง', 'Side')}">${BLK7_SIDES.map(x => `<button type="button" role="radio" aria-checked="${st.side === x.v}" class="${st.side === x.v ? 'on' : ''}" data-act="ref7Side" data-v="${x.v}">${tx(x)}</button>`).join('')}</div>
    ${blk7HTML([st.blk], { side: st.side })}</div>`;
}
ACTS.ref7Blk = b => { (S.ref7 || (S.ref7 = { side: 'R' })).blk = b.dataset.n; const el = b.closest('[data-rg-ref]'); if (el) { el.outerHTML = blk7RefHTML(); const nb = [...document.querySelectorAll('[data-act="ref7Blk"]')].find(x => x.dataset.n === S.ref7.blk); if (nb) nb.focus(); } };
ACTS.ref7Side = b => { (S.ref7 || (S.ref7 = { blk: 'Femoral nerve block' })).side = b.dataset.v; const el = b.closest('[data-rg-ref]'); if (el) { el.outerHTML = blk7RefHTML(); const nb = document.querySelector(`[data-act="ref7Side"][data-v="${S.ref7.side}"]`); if (nb) nb.focus(); } };
/* cards added to the reference page */
function ref7Cards(card) {
  return card(T('ระดับการชาของ neuraxial block', 'Height of a neuraxial block'), derm7HTML({ ops: true, hint: T('ภาพอ้างอิง — เลือกผู้ป่วยและบันทึกระดับเพื่อดูระดับของผู้ป่วยรายนั้น', 'Reference picture — a patient\'s own level is shown in that patient\'s record') }))
    + card(T('บริเวณที่ nerve block ครอบคลุม', 'Area covered by a nerve block'), blk7RefHTML());
}

/* which records need the two pictures */
const rg7Nx = techs => (techs || []).some(t => ['Spinal block', 'Epidural analgesia', 'Combined spinal-epidural', 'Caudal block'].includes(t));
const rg7Pnb = techs => (techs || []).some(t => BLK7[t] || (/block|plexus/i.test(t) && !/spinal|epidural|caudal|bronchial/i.test(t)));
