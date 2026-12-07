/* ===== v7 — Pictures for the crisis manual =====
   One folding block per card, placed between the signs and the checklist. The checklist stays the thing to follow; the picture
   is an overview of it. To keep the two from disagreeing, the amounts shown are taken from the card's own steps (the same
   strings, or numbers read out of them) — nothing is typed in twice. tests/figs7.test.js checks that every number in a picture
   also stands in the card's text.
   Sources are the card's sources (crisis.js); the anaphylaxis grades come from Table 1 of the same Siriraj guideline. */
const crStepMap = (k, d) => Object.fromEntries(crStepsOf(k, d).map(x => [x.k, x]));
const crT = x => x ? tx(x.t) : '';                       /* a step's own words */
const crD = x => x && x.d ? tx(x.d) : '';                /* its amounts (may hold <b>) */
/* blood packs, read out of the card's own sentences ("Pack 2: 4 U red cells + 4 U FFP + 6 U platelets") */
function crPacks(S) {
  return ['p1', 'p2', 'p3'].map(k => { const en = S[k] ? S[k].t.en : '', g = re => { const m = en.match(re); return m ? +m[1] : 0; };
    return { red: g(/(\d+) U red cells/), ffp: g(/(\d+) U FFP/), plt: g(/(\d+) U platelets/), cryo: g(/(\d+) U cryoprecipitate/) }; });
}
/* the anterior neck, drawn four times for the scalpel–bougie–tube steps (schematic: thyroid cartilage, membrane, cricoid, tracheal rings) */
function crNeckSVG(stage, alt) {
  const mem = `<rect x="52" y="74" width="36" height="11" rx="2" fill="#BFE3E8" stroke="#0B6E79" stroke-width="1.6"/>`;
  const base = `<path d="M34 6 Q30 70 22 150 M106 6 Q110 70 118 150" fill="none" stroke="#7E8E94" stroke-width="1.6"/><path d="M40 8 Q70 26 100 8" fill="none" stroke="#7E8E94" stroke-width="1.6"/>
    <path d="M48 34 L62 30 L70 37 L78 30 L92 34 L90 72 L50 72 Z" fill="#EEF2F3" stroke="#4E6066" stroke-width="1.6" stroke-linejoin="round"/>${mem}
    <rect x="50" y="87" width="40" height="14" rx="6" fill="#EEF2F3" stroke="#4E6066" stroke-width="1.6"/>
    <path d="M52 110 Q70 118 88 110 M52 122 Q70 130 88 122 M52 134 Q70 142 88 134" fill="none" stroke="#4E6066" stroke-width="1.6" stroke-linecap="round"/>`;
  const blade = (rot) => `<g transform="translate(70 79.5) rotate(${rot})"><path d="M-17 -3 L9 -3 L16 0 L9 3 L-17 3 Z" fill="#fff" stroke="#17262B" stroke-width="1.5" stroke-linejoin="round"/><path d="M-17 -3 L-36 -3 L-36 3 L-17 3" fill="#DAE2E4" stroke="#17262B" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  let extra = '';
  if (stage === 1) extra = `<path d="M96 79 H124" stroke="#0B6E79" stroke-width="1.6"/><circle cx="96" cy="79.5" r="2.4" fill="#0B6E79"/>`;
  if (stage === 2) extra = blade(0);
  /* the bougie and the tube come from OUTSIDE the neck (drawn from the side of the picture) and enter at the membrane; inside the trachea they are dashed / cuffed */
  if (stage === 3) extra = blade(90) + `<path d="M132 40 Q104 50 73 79" fill="none" stroke="#D9622B" stroke-width="3" stroke-linecap="round"/><path d="M72 82 L70 128" fill="none" stroke="#D9622B" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4"/><circle cx="70" cy="130" r="2.6" fill="#D9622B"/>`;
  if (stage === 4) extra = `<path d="M132 38 Q104 49 73 79 L70 112" fill="none" stroke="#17262B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M132 38 Q104 49 73 79 L70 112" fill="none" stroke="#fff" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M132 38 Q104 49 73 79 L70 132" fill="none" stroke="#D9622B" stroke-width="1.8" stroke-dasharray="3 3"/><ellipse cx="70" cy="118" rx="11" ry="6.5" fill="#fff" fill-opacity=".85" stroke="#17262B" stroke-width="1.7"/>`;
  return `<svg class="cr-neck" viewBox="0 0 140 150" role="img" aria-label="${esc(alt)}">${base}${extra}</svg>`;
}
const CR_FIG = {
  arrest: (d, S) => {
    const strips = [['vf', 'Ventricular fibrillation (VF)', T('คลื่นไม่เป็นระเบียบ ไม่มี QRS ที่ชัดเจน', 'Chaotic waves, no recognisable QRS'), true], ['vt', 'Pulseless ventricular tachycardia', T('QRS กว้าง เร็ว สม่ำเสมอ และคลำชีพจรไม่ได้', 'Wide, fast, regular QRS — and no pulse'), true],
      ['asys', 'Asystole', T('เส้นเกือบราบ ไม่มีคลื่นไฟฟ้าของหัวใจ', 'A nearly flat line, no electrical activity'), false], ['pea', 'Pulseless electrical activity (PEA)', T('มีคลื่นไฟฟ้าเป็นจังหวะ แต่คลำชีพจรไม่ได้', 'An organised rhythm on the monitor — but no pulse'), false]];
    const shock = T('ช็อกได้', 'Shockable'), noShock = T('ช็อกไม่ได้', 'Not shockable');
    return `<p class="fg-h">${T('ลำดับการดูแล', 'The sequence')}</p>${fgFlow([
      { kind: 'start', t: T('กดหน้าอกทันที ให้ออกซิเจน 100% ติด defibrillator', 'Start compressions, give 100 % oxygen, attach the defibrillator'), d: crT(S.cpr) },
      { kind: 'ask', t: T('อ่านจังหวะ: ช็อกได้หรือไม่', 'Read the rhythm: shockable?') },
      { split: [
        { l: `${shock}: VF / pulseless VT`, nodes: [{ kind: 'warn', t: T('ช็อกไฟฟ้า', 'Shock'), d: crD(S.shock) }, { t: T('กดหน้าอกต่อทันที 2 นาที', 'Compressions again at once, 2 minutes') }, { t: crT(S.epi) }, { t: crT(S.amio), d: crD(S.amio) }] },
        { l: `${noShock}: PEA / asystole`, nodes: [{ t: T('กดหน้าอกต่อ 2 นาที', 'Continue compressions, 2 minutes') }, { t: T('Epinephrine 1 mg ทุก 3–5 นาที', 'Epinephrine 1 mg every 3–5 minutes') }] }] },
      { join: T('ตรวจจังหวะทุก 2 นาที และหาสาเหตุที่แก้ได้', 'Rhythm check every 2 minutes, and look for a reversible cause') },
      { kind: 'end', t: T('กลับมามีชีพจร: ดูแลต่อเนื่องตามแนวทางของหน่วยงาน', 'Circulation returns: continue care by your unit\'s guideline') }
    ], { label: T('ลำดับการดูแลหัวใจหยุดเต้น', 'Cardiac arrest sequence') })}
    <p class="fg-h" style="margin-top:14px">${T('จังหวะทั้งสี่บนจอ monitor', 'The four rhythms on the monitor')}</p>
    <div class="fg-strips">${strips.map(([k, n, desc, sh]) => `<figure>${fgStrip(k, `${n}: ${desc}`)}<figcaption><b>${n}</b>${esc(desc)} <span class="pill ${sh ? 'warn' : ''}">${ico(sh ? 'bolt' : 'x')}${sh ? shock : noShock}</span></figcaption></figure>`).join('')}</div>
    <p class="fgg-note">${T('ภาพคลื่นวาดขึ้นเพื่อให้แยกจังหวะทั้งสี่ออกจากกัน ไม่ใช่คลื่นจากผู้ป่วยจริงและไม่ใช้วินิจฉัย', 'The strips are drawn to tell the four rhythms apart; they are not real tracings and are not for diagnosis.')}</p>`;
  },
  ana: (d, S) => {
    const child = d && d.child, adr = crD(S.adr), m2 = adr.match(/II:\s*(?:<b>)?([\d–]+\s*mcg)/), m3 = adr.match(/III:\s*(?:<b>)?([\d–]+\s*mcg)/);
    const dose = (m) => child || !m ? T('adrenaline IV ตามขนาดเด็กในข้อ adrenaline ด้านล่าง', 'adrenaline IV at the children\'s dose in the adrenaline step below') : `adrenaline IV <b>${m[1]}</b>`;
    const rows = [['I', T('อาการทางผิวหนังหรือเยื่อบุเท่านั้น', 'Skin or mucosal signs only'), T('ผื่นแดงทั่วตัว ลมพิษกระจาย อาจมี angioedema', 'generalised erythema, extensive urticaria, with or without angioedema'), T('ดูแลทั่วไป ร่วมกับ H1 และ H2 blocker', 'General management with an H1 and an H2 blocker'), ''],
      ['II', T('อาการปานกลางจากหลายระบบ', 'Moderate signs from several organ systems'), T('อาการทางผิวหนังหรือเยื่อบุ ± ความดันตก หัวใจเต้นเร็ว ± หลอดลมหดเกร็ง ± อาการทางเดินอาหาร', 'skin or mucosal signs ± hypotension, tachycardia ± bronchospasm ± gastrointestinal signs'), dose(m2), 'warn'],
      ['III', T('อาการที่คุกคามชีวิตจากหนึ่งระบบขึ้นไป', 'Life-threatening signs from one or more organ systems'), T('ระบบไหลเวียนล้มเหลว หัวใจเต้นเร็วหรือช้า หัวใจเต้นผิดจังหวะ ± หลอดลมหดเกร็ง', 'cardiovascular collapse, tachycardia or bradycardia, arrhythmia ± bronchospasm'), dose(m3), 'bad'],
      ['IV', T('ระบบไหลเวียนหรือการหายใจหยุด', 'Circulatory and/or respiratory arrest'), '', crT(S.g4), 'bad']];
    return `<p class="fg-h">${T('ระดับความรุนแรง (modified Ring and Messmer) และการรักษาเฉพาะของแต่ละระดับ', 'Severity grade (modified Ring and Messmer) and what each grade needs')}</p>
    <ol class="cr-lad" aria-label="${T('ระดับความรุนแรงของ anaphylaxis', 'Anaphylaxis grades')}">${rows.map(([g, h, sub, rx, tone], i) => `<li class="cr-lad-r ${tone}" style="--i:${i}"><span class="cr-lad-g">${T('ระดับ', 'Grade')} <b>${g}</b></span><span class="cr-lad-s"><b>${h}</b>${sub ? `<span>${sub}</span>` : ''}</span><span class="cr-lad-x">${ico(i === 3 ? 'heart' : i ? 'syringe' : 'pill')}<span>${rx}</span></span></li>`).join('')}</ol>
    <p class="fg-h" style="margin-top:14px">${T('ลำดับการดูแล', 'The sequence')}</p>
    ${fgRail([{ l: T('หยุดสารที่สงสัย', 'Stop the agent'), d: T('เรียกคนช่วย ออกซิเจน 100%', 'call for help, 100 % oxygen') }, { l: 'Adrenaline', d: T('ตามระดับความรุนแรง ซ้ำได้ทุก 1–2 นาที', 'by grade, repeated every 1–2 minutes'), kind: 'warn' }, { l: T('สารน้ำ', 'Fluid'), d: T('crystalloid ให้เร็วใน 5–10 นาที', 'crystalloid, fast, over 5–10 minutes') },
      { l: T('ไม่ดีขึ้น', 'Not improving'), d: T('norepinephrine · glucagon ถ้าได้ beta-blocker · salbutamol ถ้าหลอดลมหดเกร็ง', 'norepinephrine · glucagon if on a beta-blocker · salbutamol for bronchospasm') }, { l: T('เมื่อคงที่', 'Once stable'), d: T('hydrocortisone, chlorpheniramine และเจาะ tryptase ภายใน 60 นาที', 'hydrocortisone, chlorpheniramine, and tryptase within 60 minutes'), kind: 'end' }], { label: T('ลำดับการดูแล anaphylaxis', 'Anaphylaxis sequence') })}`;
  },
  cico: (d, S) => {
    const steps = [[1, T('คลำหา cricothyroid membrane', 'Find the cricothyroid membrane'), T('อยู่ระหว่าง thyroid cartilage กับ cricoid cartilage', 'between the thyroid and the cricoid cartilage')], [2, T('แทงมีดแนวขวางผ่าน membrane', 'Transverse stab incision through the membrane'), ''],
      [3, T('หมุนใบมีด 90° ให้คมหันไปทางเท้า แล้วสอด bougie ตามใบมีด', 'Turn the blade 90° with the sharp edge towards the feet; slide the bougie along the blade'), ''], [4, T('สวมท่อขนาด 6.0 ที่มี cuff ตาม bougie', 'Railroad the cuffed 6.0 tube over the bougie'), T('ยืนยันด้วย waveform capnography', 'confirm with waveform capnography')]];
    return `<p class="fg-h">Plan A → D</p>${fgFlow([
      { kind: 'start', tag: 'Plan A', t: T('ใส่ท่อช่วยหายใจ', 'Tracheal intubation'), d: T('ไม่เกิน 3 ครั้ง + 1 ครั้งโดยผู้ชำนาญกว่า · ยืนยันด้วย waveform capnography', 'at most 3 attempts + 1 by a more experienced colleague · confirm with waveform capnography') },
      { tag: 'Plan B', t: T('Supraglottic airway รุ่นที่สอง', 'Second-generation supraglottic airway'), d: T('ไม่เกิน 3 ครั้ง — ก่อนหน้านี้ให้ประกาศ "ใส่ท่อไม่สำเร็จ" และเรียกคนช่วย', 'at most 3 attempts — first declare "failed intubation" and call for help') },
      { kind: 'ask', t: T('ให้ออกซิเจนได้หรือไม่', 'Is the patient being oxygenated?') },
      { split: [
        { l: T('ได้', 'Yes'), nodes: [{ kind: 'end', t: T('หยุดและคิด', 'Stop and think'), d: T('ปลุกผู้ป่วย · ใส่ท่อผ่านอุปกรณ์ · ทำต่อโดยไม่ใส่ท่อ · front-of-neck airway', 'wake the patient · intubate through the device · proceed without intubation · front-of-neck airway') }] },
        { l: T('ไม่ได้', 'No'), nodes: [{ tag: 'Plan C', t: T('Facemask ร่วมกับยาหย่อนกล้ามเนื้อเต็มที่', 'Facemask with full neuromuscular blockade'), d: T('ถ้าให้ออกซิเจนได้: ปลุกผู้ป่วย', 'if oxygenation is possible: wake the patient') },
          { kind: 'warn', t: T('ให้ออกซิเจนไม่ได้: ประกาศ "CICO"', 'Cannot oxygenate: declare "CICO"') }, { kind: 'warn', tag: 'Plan D', t: T('Front-of-neck airway ทันที', 'Front-of-neck airway at once'), d: 'scalpel cricothyroidotomy' }] }] }
    ], { label: 'Plan A–D' })}
    <p class="fg-h" style="margin-top:14px">Plan D: scalpel – bougie – tube</p>
    <p class="fgg-note" style="margin:0 0 8px">${crT(S.d1)}</p>
    <ol class="cr-fona">${steps.map(([n, t, sub]) => `<li>${crNeckSVG(n, t)}<span class="cr-fona-t"><b>${n}. ${t}</b>${sub ? `<span>${sub}</span>` : ''}</span></li>`).join('')}</ol>
    <p class="fgg-note">${ico('alert')} ${crT(S.d3)}</p>`;
  },
  mth: (d, S) => {
    const packs = crPacks(S), NAMES = [['red', 'R', T('เม็ดเลือดแดง', 'red cells')], ['ffp', 'F', 'FFP'], ['plt', 'P', T('เกล็ดเลือด', 'platelets')], ['cryo', 'C', 'cryoprecipitate']];
    const row = (p, i) => `<li><span class="cr-pk-n">${T('ชุดที่', 'Pack')} ${i + 1}</span><span class="cr-pk-u">${NAMES.filter(([k]) => p[k]).map(([k, code, nm]) => `<span class="cr-pk-g">${fgUnits(p[k], { code, cls: k })}<small>${p[k]} U ${esc(nm)}</small></span>`).join('<span class="cr-pk-plus" aria-hidden="true">+</span>')}</span></li>`;
    return `<p class="fg-h">${T('ชุดส่วนประกอบของเลือด (ตัวอย่างศิริราช)', 'Blood component packs (Siriraj example)')}</p>
    <ol class="cr-pk" aria-label="${T('ชุดเลือด MTP', 'MTP packs')}">${packs.map(row).join('')}<li class="cr-pk-loop">${ico('refresh')}<span>${T('จากนั้นสลับชุดที่ 2 และชุดที่ 3', 'then alternate packs 2 and 3')}</span></li></ol>
    ${d ? `<p class="fg-h" style="margin-top:14px">${T('ปริมาตรเลือดโดยประมาณของผู้ป่วยรายนี้', 'This patient\'s estimated blood volume')}</p>
    <div class="cr-bv" role="img" aria-label="${T(`ปริมาตรเลือดโดยประมาณ ${crR(d.mth.bv)} mL ครึ่งหนึ่งคือ ${crR(d.mth.half)} mL`, `Estimated blood volume ${crR(d.mth.bv)} mL; half is ${crR(d.mth.half)} mL`)}"><div class="cr-bv-bar"><span class="cr-bv-half"></span></div><div class="cr-bv-ax"><span>0</span><span><b>${crR(d.mth.half)} mL</b> ${T('= 50% (เสียเท่านี้ใน 3 ชม. คือเสียเลือดปริมาณมาก)', '= 50 % (this much lost in 3 h is massive hemorrhage)')}</span><span><b>${crR(d.mth.bv)} mL</b></span></div></div>` : ''}
    <p class="fg-h" style="margin-top:14px">${T('ลำดับการดูแล', 'The sequence')}</p>
    ${fgRail([{ l: T('เปิดใช้ MTP', 'Activate the MTP'), d: T('โทรธนาคารเลือด ระบุแพทย์ พยาบาล และผู้เดินเลือด', 'phone the blood bank; name the doctor, the nurse and a runner') }, { l: T('ชุดเลือดตามลำดับ', 'Packs in order'), d: T('tranexamic acid และ calcium ตามข้อด้านล่าง', 'tranexamic acid and calcium as in the steps below'), kind: 'warn' }, { l: T('ส่งตรวจและทำให้อุ่น', 'Send tests, keep warm'), d: T('ปรับตามเป้าหมายด้านล่าง', 'treat to the targets below') }, { l: T('หยุดเมื่อคุมเลือดได้', 'Stop when bleeding is controlled'), d: T('โทรธนาคารเลือด คืนกล่องภายใน 30 นาที', 'phone the blood bank; return the cooler within 30 minutes'), kind: 'end' }], { label: T('ลำดับการดูแลเสียเลือดปริมาณมาก', 'Massive hemorrhage sequence') })}`;
  },
  last: (d, S) => fgFlow([
    { kind: 'start', t: T('หยุดยาชา เรียกคนช่วย นำชุด LAST มา ออกซิเจน 100%', 'Stop the local anesthetic, call for help, get the LAST kit, 100 % oxygen') },
    { kind: 'warn', tag: T('Lipid emulsion 20%', 'Lipid emulsion 20 %'), t: crT(S.bolus), d: crD(S.bolus) },
    { t: crT(S.inf), d: crD(S.inf) },
    { kind: 'ask', t: T('ระบบไหลเวียนคงที่แล้วหรือไม่', 'Is the circulation stable?') },
    { split: [
      { l: T('ยังไม่คงที่', 'Not yet'), nodes: [{ kind: 'warn', t: T('ให้ bolus ซ้ำ และเพิ่มอัตราหยดเป็นสองเท่า', 'Repeat the bolus and double the infusion'), d: crD(S.again) }] },
      { l: T('คงที่แล้ว', 'Stable'), nodes: [{ kind: 'end', t: T('ให้ต่ออย่างน้อย 15 นาทีหลังคงที่', 'Continue for at least 15 minutes after it is stable') }] }] }
  ], { label: T('ลำดับการให้ lipid emulsion', 'Lipid emulsion sequence') }) + `<p class="fgg-note" style="margin-top:10px">${ico('alert')} ${crT(S.epi)}${crD(S.epi) ? ` (${crD(S.epi)})` : ''} · ${crT(S.avoid)}</p>`,
  mh: (d, S) => `${fgFlow([
    { kind: 'start', t: crT(S.stop), d: crT(S.o2) },
    { kind: 'warn', tag: 'Dantrolene', t: crT(S.dant), d: d ? `${crRange(d.mh.first, 'mg')} = <b>${d.mh.vials[0]}${d.mh.vials[1] !== d.mh.vials[0] ? '–' + d.mh.vials[1] : ''} ${T('ขวด', 'vials')}</b>` : '' },
    { kind: 'ask', t: T('อุณหภูมิ < 38.5 °C และ PaCO₂ < 6 kPa (45 mmHg) แล้วหรือไม่', 'Temperature < 38.5 °C and PaCO₂ < 6 kPa (45 mmHg)?') },
    { split: [
      { l: T('ยังไม่ถึง', 'Not yet'), nodes: [{ t: T('ให้ซ้ำ 1 mg/kg ทุก 5 นาที', 'Repeat 1 mg/kg every 5 minutes'), d: crD(S.rep) }, { t: crT(S.rethink), d: crD(S.rethink) }] },
      { l: T('ถึงแล้ว', 'Reached'), nodes: [{ kind: 'end', t: T('ดูแลใน ICU อย่างน้อย 24–48 ชั่วโมง', 'ICU for at least 24–48 hours') }] }] }
  ], { label: T('ลำดับการให้ dantrolene', 'Dantrolene sequence') })}
  ${d ? `<p class="fg-h" style="margin-top:14px">${T('Dantrolene ครั้งแรก: จำนวนขวดที่ต้องเตรียม', 'First dose of dantrolene: vials to prepare')}</p>
  <div class="cr-vials" role="img" aria-label="${T(`เตรียม ${d.mh.vials[0]} ถึง ${d.mh.vials[1]} ขวด`, `prepare ${d.mh.vials[0]} to ${d.mh.vials[1]} vials`)}">${fgUnits(d.mh.vials[1], { hi: d.mh.vials[0], cap: 16 })}<span><b>${d.mh.vials[0]}${d.mh.vials[1] !== d.mh.vials[0] ? '–' + d.mh.vials[1] : ''} ${T('ขวด', 'vials')}</b> — ${T('ขวดละ 20 mg ผสม sterile water 60 mL เท่านั้น เขย่าอย่างน้อย 20 วินาที', 'each 20 mg vial in 60 mL of sterile water only, shaken for at least 20 seconds')}${d.mh.vials[1] !== d.mh.vials[0] ? ` · ${T('กรอบทึบ = 2 mg/kg กรอบประ = ถึง 3 mg/kg', 'solid = 2 mg/kg, dashed = up to 3 mg/kg')}` : ''}</span></div>` : ''}
  <p class="fgg-note" style="margin-top:10px">${ico('thermo')} ${crT(S.cool)}</p>`
};
/* the folding block of a card. On a phone it starts closed, so the checklist is on the screen at once; the reader's choice is kept. */
function crFigHTML(k, d) {
  if (!CR_FIG[k]) return '';
  const st = crState(); st.fig = st.fig || {};
  const open = st.fig[k] != null ? st.fig[k] : window.innerWidth > 760;
  let body = ''; try { body = CR_FIG[k](d, crStepMap(k, d)); } catch (e) { return ''; }   /* a picture must never take the checklist down with it */
  return fgFold(T('แผนภาพสรุป', 'Overview in pictures'), body, { id: 'cr-' + k, open, ic: 'chartl', sub: T('— ให้ทำตามรายการด้านล่างเป็นหลัก', '— the checklist below is what to follow'), note: T('ตัวเลขในภาพมาจากขั้นตอนของการ์ดนี้', 'the amounts shown come from this card\'s own steps') });
}
document.addEventListener('toggle', e => { const el = e.target; if (!el || !el.matches || !el.matches('details[data-fold^="cr-"]')) return; const st = crState(); st.fig = st.fig || {}; st.fig[el.dataset.fold.slice(3)] = el.open; }, true);
