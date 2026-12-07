/* ===== Decision support: cardiac pathway and CIED ===== */
/* Source label AHA_SRC / citation AHA_CITE are defined in schemas-cv.js. AHA/ACC classes: COR 1, 2a, 2b, 3 (Roman numerals = ESC).
   The on-screen recommendation stays short and ordered by step; definitions, guideline differences and manufacturer detail live in the field hints. */
const CV_ISO = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const CV_days = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
const CV_addMonths = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1 + n, Math.min(d, new Date(y, m + n, 0).getDate()))); };
const CV_ago = d => T(`${d} วันก่อน (≈ ${(d / 30.44).toFixed(1)} เดือน)`, `${d} days ago (≈ ${(d / 30.44).toFixed(1)} months)`);
const CV_TIER = { low: L('ต่ำ', 'low'), int: L('ปานกลาง', 'intermediate'), high: L('สูง', 'high') };
const CV_VALVE = 'Symptomatic severe valve disease';
const CV_ref = () => `<p class="ref">${T('อ้างอิง', 'Ref')}: ${AHA_SRC} — ${AHA_CITE} (${tx(AHA_REAFFIRM)})</p>`;

/* ---- PCI timing: compared in days and calendar months (not 30.4-day months) ---- */
function CV_pciLine(r, surg, urg) {
  const type = r.pciType, des = type === 'des', acs = r.pciInd === 'acs', ccs = r.pciInd === 'ccs';
  if (type === 'cabg') return { html: T(`หลัง CABG (หรือ MI): ${AHA_SRC} ไม่กำหนดระยะรอที่ตายตัว; หากเป็น ACS ให้ revascularise ตามข้อบ่งชี้และเลื่อนผ่าตัด elective (COR 1)`, `After CABG (or MI): ${AHA_SRC} gives no fixed waiting time; with ACS, revascularise as indicated and defer elective surgery (COR 1)`) };
  if (!['poba', 'bms', 'des'].includes(type) || !CV_ISO(r.pciDate)) return { html: T('Prior PCI / CABG: ระบุชนิด ข้อบ่งชี้ และวันที่ทำ เพื่อตรวจระยะเวลา', 'Prior PCI / CABG: enter the type, indication and date to check the timing') };
  const days = CV_days(r.pciDate, surg), at = n => surg >= CV_addMonths(r.pciDate, n);
  if (!(days >= 0)) return { html: T('วันที่ทำ PCI อยู่หลังวันผ่าตัด — ตรวจสอบวันที่', 'The PCI date is after the surgery date — check the dates') };
  const what = (type === 'poba' ? T('balloon อย่างเดียว', 'balloon only') : type.toUpperCase()) + (acs ? T(' จาก ACS', ' for ACS') : ccs ? T(' จาก chronic coronary disease', ' for chronic coronary disease') : '');
  const head = `PCI ${CV_ago(days)} — ${what}: `, asa = T('; ให้ aspirin ต่อ (COR 1)', '; continue aspirin (COR 1)');
  const rule = type === 'poba' ? T('ผ่าตัด elective ได้หลัง ≥ 14 วัน (COR 1)', 'elective surgery after ≥ 14 days (COR 1)')
    : !des ? T('การผ่าตัดที่ต้องหยุดยาต้านเกล็ดเลือด ≤ 30 วันหลังใส่ stent เป็นอันตราย (COR 3)', 'surgery that interrupts antiplatelets ≤ 30 days after any stent is harmful (COR 3)') + (acs ? T(' (คำแนะนำ 12 เดือนหลัง ACS เขียนไว้สำหรับ DES)', ' (the 12-month recommendation after ACS is written for DES)') : '')
    : acs ? T('ผ่าตัด elective ได้หลัง ≥ 12 เดือน (COR 1)', 'elective surgery after ≥ 12 months (COR 1)')
    : ccs ? T('ผ่าตัด elective ได้หลัง ≥ 6 เดือน (2a)', 'elective surgery after ≥ 6 months (2a)')
    : T('ผ่าตัด elective ได้หลัง ≥ 6 เดือนหากใส่จาก chronic coronary disease (2a) หรือ ≥ 12 เดือนหากใส่จาก ACS (COR 1)', 'elective surgery after ≥ 6 months if placed for chronic coronary disease (2a) or ≥ 12 months if placed for ACS (COR 1)');
  const need = acs || !ccs ? 12 : 6, ok = type === 'poba' ? days >= 14 : !des ? days > 30 : at(need);
  if (ok) return { html: head + rule + (type === 'bms' ? T(' — พ้นช่วง 30 วันแล้ว', ' — the 30-day window has passed') : T(' — ครบแล้ว', ' — met')) + asa };
  if (des && !acs && !ccs && at(6)) return { warn: true, html: head + rule + T(' — ครบ 6 เดือนแล้ว: ระบุข้อบ่งชี้ของการใส่ stent', ' — 6 months reached: enter the indication for the stent') + asa };
  const dapt = type !== 'poba' && (des ? !at(3) : days <= 30) ? T('; คง DAPT ไว้หาก BMS ≤ 30 วัน หรือ DES &lt; 3 เดือน (COR 1)', '; keep DAPT if BMS ≤ 30 days or DES &lt; 3 months (COR 1)') : '';
  const harm = des && days <= 30 ? T('; การผ่าตัดที่ต้องหยุดยาต้านเกล็ดเลือด ≤ 30 วันหลังใส่ stent เป็นอันตราย (COR 3)', '; surgery that interrupts antiplatelets ≤ 30 days after any stent is harmful (COR 3)') : '';
  const ts2b = T('ผ่าตัด time-sensitive ทำได้หลัง DES ≥ 3 เดือนหากการรอเสี่ยงกว่า (2b)', 'time-sensitive surgery ≥ 3 months after DES if delay is riskier (2b)');
  if (urg === 'timeSensitive' && des && at(3)) return { warn: true, html: head + ts2b + T(` — ครบแล้ว; ยังไม่ครบเกณฑ์ elective (${need} เดือน)`, ` — met; the elective interval (${need} months) is not yet reached`) + asa };
  if (urg === 'urgent') return { warn: true, html: `<span class="bad-t">${head}${rule}${T(' — ยังไม่ครบ', ' — not yet reached')}${harm}${dapt}${asa}</span>` };
  const early = urg === 'timeSensitive' ? T(' — ยังไม่ครบ', ' — too early') : T(' — ยังไม่ครบ ควรเลื่อนผ่าตัด elective', ' — too early: defer elective surgery');
  return { bad: true, html: `<span class="bad-t">${head}${rule}${early}${des ? '; ' + ts2b : ''}${harm}${dapt}${asa}</span>` };
}

/* ---- AHA/ACC 2026 stepwise pathway ---- */
function cvRecHTML(r, c) {
  const pc = procOf(r) || {};
  if (pc.cardiac) return box('', '', T('การผ่าตัดหัวใจ: แนวทางนี้ใช้กับการผ่าตัดที่ไม่ใช่หัวใจ', 'Cardiac surgery: this pathway applies to noncardiac surgery.'));
  const urg = r.urg, active = (r.active || []).filter(x => x !== 'Normal'), mods = (r.mods || []).filter(x => x !== 'Normal');
  if (!urg) return `<span class="muted">${T('เริ่มจากขั้นที่ 1: เลือกความเร่งด่วน', 'Start at step 1: choose the timing of surgery')}</span>`;
  const low = pc.risk === 'low', surg = c && c.c && CV_ISO(c.c.date) ? c.c.date : TODAY, age = c && c.p && c.p.dob ? ageYMD(c.p.dob).y : null;
  const floor = L('ระหว่างและหลังผ่าตัด: รักษาระดับ MAP ≥ 60–65 mmHg หรือ SBP ≥ 90 mmHg (COR 1)', 'During and after surgery: keep MAP ≥ 60–65 mmHg or SBP ≥ 90 mmHg (COR 1)');
  const tn = L('หลังผ่าตัด: อาจตรวจ troponin ที่ 24 และ 48 ชม. (2b) ในผู้ที่มี CVD อยู่เดิม มีอาการของ CVD หรืออายุ ≥ 65 ปีที่มีปัจจัยเสี่ยง CV; myocardial injury → นัดติดตามด้าน CV แบบผู้ป่วยนอก (2a)', 'Post-op: troponin at 24 h and 48 h may be reasonable (2b) with known CVD, CVD symptoms, or age ≥ 65 with CV risk factors; myocardial injury → outpatient cardiovascular follow-up (2a)');
  // Step 1 — emergency
  if (urg === 'emergency') return box('warn', T('ผ่าตัดฉุกเฉิน', 'Emergency surgery'), ul([
    L('ขั้นที่ 1: ผ่าตัดได้เลยโดยไม่ต้องตรวจหัวใจเพิ่ม', 'Step 1: proceed to surgery without further cardiac testing'),
    L('Focused cardiac ultrasound เฉพาะเมื่อ hemodynamic ไม่คงที่โดยไม่ทราบสาเหตุ และมีผู้ชำนาญ (2a)', 'Focused cardiac ultrasound only for unexplained haemodynamic instability when expertise is available (2a)'),
    floor, ...(low ? [] : [tn])])) + CV_ref();
  // Step 2 — acute cardiac conditions (the valve item is kept by the app and labelled separately)
  const acute = active.filter(x => x !== CV_VALVE), valve = active.includes(CV_VALVE);
  const valveLine = L('Severe symptomatic valve disease: ประเมินเพื่อแก้ไขลิ้นหัวใจก่อนผ่าตัด elective (COR 1)', 'Severe symptomatic valve disease: evaluate for valve intervention before elective surgery (COR 1)');
  if (active.length && urg !== 'urgent') return box('bad', T('เลื่อนการผ่าตัดและแก้ไขภาวะหัวใจก่อน', 'Defer surgery and stabilize first'), ul([
    ...(acute.length ? [T(`ขั้นที่ 2: ภาวะหัวใจเฉียบพลัน (${acute.map(esc).join(', ')}) — เลื่อนผ่าตัด; ส่งปรึกษาอายุรแพทย์โรคหัวใจ ประเมินและรักษาตามแนวทางเดียวกับผู้ป่วยที่ไม่ผ่าตัด`, `Step 2: acute cardiac condition (${acute.map(esc).join(', ')}) — defer surgery; cardiology consult, evaluate and treat as for nonsurgical patients`)] : []),
    ...(acute.includes('Acute coronary syndrome') ? [T(`ACS: revascularise ตามข้อบ่งชี้และเลื่อนผ่าตัด elective (COR 1); ${AHA_SRC} ไม่กำหนดระยะรอที่ตายตัวหลัง MI หรือ CABG`, `ACS: revascularise as indicated and defer elective surgery (COR 1); ${AHA_SRC} gives no fixed waiting time after MI or CABG`)] : []),
    ...(valve ? [valveLine] : [])])) + CV_ref();
  const steps = [];
  let bad = false, warn = false;
  if (active.length) { warn = true; steps.push(T(`ขั้นที่ 2: ผ่าตัด urgent ร่วมกับภาวะหัวใจเฉียบพลัน (${active.map(esc).join(', ')}) — รักษาภาวะนั้นควบคู่กันไป และตัดสินใจเรื่องเวลาผ่าตัดในทีมสหสาขา (เลื่อน ทางเลือกที่ไม่ผ่าตัด หรือ palliative care)`, `Step 2: urgent surgery with an acute cardiac condition (${active.map(esc).join(', ')}) — treat the condition in parallel and decide timing in a multidisciplinary discussion (delay, non-surgical option or palliative care)`) + ' ' + tx(CV_SEC)); }
  // Step 3 — risk: elevated (AHA/ACC) = RCRI > 1 or ≥ 1% on a validated calculator; low-risk procedure → proceed
  const rv = r.rcri && Object.keys(r.rcri).length ? r.rcri : null, rcri = rv ? scoreTotal(SCORES.rcri, rv) : null, rDone = !!rv && scoreDone(SCORES.rcri, rv);
  const calc = num(r.cvCalc), aub = num(r.cvAub), tool = calc != null || aub != null;
  const vals = [rcri != null ? `RCRI ${rcri}${rcri > 1 ? ' (> 1)' : ''}` : '', calc != null ? `calculator ${calc}%${calc >= 1 ? ' (≥ 1%)' : ''}` : '', aub != null ? `AUB-HAS2 ${aub}${aub >= 2 ? ' (≥ 2)' : ''}` : ''].filter(Boolean).join(', ');
  const aha = (rcri != null && rcri > 1) || (calc != null && calc >= 1) || (aub != null && aub >= 2);
  const app = !aha && !tool && (pc.risk === 'high' || rcri === 1);
  const elevated = !low && (aha || app), tier = tx(CV_TIER[pc.risk] || CV_TIER.int);
  const surgTxt = pc.risk ? T(`การผ่าตัดความเสี่ยง${tier}ตาม ESC 2022`, `ESC 2022 ${tier}-risk surgery`) : T('ยังไม่ได้เลือกกลุ่มการผ่าตัด (คิดเป็นความเสี่ยงปานกลาง)', 'procedure category not chosen (taken as intermediate risk)');
  const toolHigh = (calc != null && calc >= 1) || (aub != null && aub >= 2), toolTxt = [calc != null && calc >= 1 ? `calculator ${calc}%` : '', aub != null && aub >= 2 ? `AUB-HAS2 ${aub}` : ''].filter(Boolean).join(', ');
  if (low && toolHigh) warn = true;
  if (low) steps.push(T('ขั้นที่ 3: การผ่าตัดความเสี่ยงต่ำ — ผ่าตัดได้; ไม่แนะนำให้ตรวจ ECG, stress test, coronary CTA หรือ troponin หลังผ่าตัดเป็นกิจวัตร (COR 3: no benefit); ประเมินเพิ่มเฉพาะเมื่อมีอาการใหม่หรือโรคไม่คงที่', 'Step 3: low-risk procedure — proceed; routine ECG, stress testing, coronary CTA and post-operative troponin screening are not recommended (COR 3: no benefit); evaluate only new symptoms or unstable disease') + (rcri != null && rcri > 1 ? T(` (RCRI ${rcri} ไม่เปลี่ยนคำแนะนำนี้สำหรับการผ่าตัดความเสี่ยงต่ำ)`, ` (RCRI ${rcri} does not change this for a low-risk procedure)`) : '')
    + (toolHigh ? T(` — ${toolTxt} ถึงเกณฑ์ elevated risk ซึ่งไม่ตรงกับระดับความเสี่ยงต่ำของการผ่าตัด ควรทบทวนการประเมิน`, ` — ${toolTxt} reaches the elevated-risk threshold, which conflicts with the low-risk tier: review the estimate`) : ''));
  else if (aha) steps.push(T(`ขั้นที่ 3: elevated risk ตามเกณฑ์ AHA/ACC — ${vals}; ${surgTxt}`, `Step 3: elevated risk by AHA/ACC criteria — ${vals}; ${surgTxt}`));
  else if (app) steps.push(T(`ขั้นที่ 3: ${rcri != null ? 'RCRI ' + rcri : 'ยังไม่ได้ทำ RCRI'} กับ${surgTxt} — จัดเป็น elevated risk ตามเกณฑ์คัดกรองของระบบ (เกณฑ์ AHA/ACC: RCRI > 1 หรือ ≥ 1%); ควรยืนยันด้วย calculator ที่ผ่านการ validate`, `Step 3: ${rcri != null ? 'RCRI ' + rcri : 'RCRI not done'} with ${surgTxt} — elevated by this app's screening rule (AHA/ACC criteria: RCRI > 1 or ≥ 1%); confirm with a validated calculator`));
  else if (!tool && !rDone) steps.push(L('ขั้นที่ 3: ทำ RCRI ให้ครบ หรือกรอกผลจาก calculator ที่ผ่านการ validate เพื่อประเมินความเสี่ยง (elevated = RCRI > 1 หรือ ≥ 1%)', 'Step 3: complete RCRI or enter a validated calculator result to estimate risk (elevated = RCRI > 1 or ≥ 1%)'));
  else { const lo = [rcri != null ? `RCRI ${rcri} ≤ 1` : '', calc != null ? `calculator ${calc}% &lt; 1%` : '', aub != null ? `AUB-HAS2 ${aub} &lt; 2` : '', tool ? '' : pc.risk ? T('ไม่ใช่การผ่าตัดความเสี่ยงสูง', 'not high-risk surgery') : T('ยังไม่ได้เลือกกลุ่มการผ่าตัด', 'procedure category not chosen')].filter(Boolean).join(', ');
    steps.push(T(`ขั้นที่ 3: ไม่เข้าเกณฑ์ elevated risk ของ AHA/ACC (${lo}) — ผ่าตัดได้`, `Step 3: not elevated by AHA/ACC criteria (${lo}) — proceed`)); }
  if (!low && (elevated || mods.length)) steps.push(L('ECG: 2a เมื่อมี CVD อยู่เดิม มี arrhythmia สำคัญ หรือมีอาการ; 2b ในผู้ไม่มีอาการและไม่มี CVD', 'ECG: 2a with known CVD, significant arrhythmia or symptoms; 2b if asymptomatic without known CVD'));
  // Step 4 — risk modifiers, one short line per ticked modifier
  if (mods.length) steps.push(T(`ขั้นที่ 4: มีปัจจัยเสริมความเสี่ยง (${mods.map(esc).join(', ')}) — ปรึกษาทีมสหสาขา; ตรวจ echo เมื่อสงสัย valve stenosis/regurgitation ระดับปานกลาง–รุนแรง หรือมี dyspnea ใหม่/อาการแสดงของ heart failure (COR 1)`, `Step 4: risk modifier present (${mods.map(esc).join(', ')}) — multidisciplinary team discussion; echo if moderate–severe valve stenosis or regurgitation is suspected, or with new dyspnoea or signs of heart failure (COR 1)`));
  if (mods.includes('Moderate–severe valve disease')) steps.push(T('ลิ้นหัวใจ: severe aortic/mitral stenosis ให้ประเมินเพื่อแก้ไขลิ้นหัวใจก่อนผ่าตัด elective (COR 1)', 'Valve: severe aortic or mitral stenosis — evaluate for valve intervention before elective surgery (COR 1)') + (low ? T('; AS ปานกลาง–รุนแรงที่ไม่มีอาการ LV function ปกติ และมี echo ภายใน 1 ปี ผ่าตัดความเสี่ยงต่ำได้ (2a)', '; asymptomatic moderate–severe AS with normal LV function on echo within 1 year may proceed with low-risk surgery (2a)') : ''));
  if (mods.includes('Pulmonary hypertension')) steps.push(L('Pulmonary hypertension: ให้ยารักษา PAH ต่อ (COR 1); severe PH กับ elevated-risk surgery — ปรึกษาศูนย์ PH และใช้ invasive hemodynamic monitoring (2a)', 'Pulmonary hypertension: continue targeted PAH therapy (COR 1); severe PH with elevated-risk surgery — consult a PH centre and use invasive haemodynamic monitoring (2a)'));
  if (mods.includes('Recent stroke')) steps.push(L('Stroke/TIA: การเลื่อนผ่าตัด elective ออกไป ≥ 3 เดือนถือว่าสมเหตุสมผล (2a)', 'Stroke or TIA: delaying elective surgery ≥ 3 months is reasonable (2a)'));
  if (mods.includes('Prior PCI / CABG')) { const p = CV_pciLine(r, surg, urg); bad = bad || !!p.bad; warn = warn || !!p.warn; steps.push(p.html); }
  if (mods.includes('CIED')) steps.push(L('CIED: ต้องมีแผนจัดการอุปกรณ์ก่อนผ่าตัดเมื่อคาดว่ามี EMI (COR 1) — ดูหัวข้อ CIED', 'CIED: device management plan before surgery when EMI is expected (COR 1) — see the CIED section'));
  if (mods.includes('Frailty') || (age != null && age >= 65)) steps.push(L('ประเมินความเปราะบางด้วยเครื่องมือมาตรฐาน (2a; AHA/ACC คัดกรองตั้งแต่อายุ 65 ปี)', 'Validated frailty assessment (2a; AHA/ACC screens from age 65)'));
  if (!acute.includes('Decompensated heart failure') && ((rv && rv.chf === 1) || (r.ros_cvs || []).some(x => /^Heart failure/.test(x)))) steps.push(L('Compensated HF: ให้ยา guideline-directed therapy ต่อ ยกเว้น SGLT2 inhibitor (2a); ประเมิน LV function เมื่อมี dyspnea ใหม่ อาการแสดงของ HF หรือสงสัยว่าแย่ลง (COR 1)', 'Compensated HF: continue guideline-directed therapy except SGLT2 inhibitors (2a); assess LV function if new dyspnoea, HF signs or suspected worsening (COR 1)'));
  // Steps 5–6 — functional capacity and natriuretic peptide (elevated risk only)
  if (elevated) {
    const dv = r.dasi && Object.keys(r.dasi).length ? Math.round(scoreTotal(SCORES_DASI, r.dasi) * 100) / 100 : null;
    const good = r.mets === 'ge4' || (dv != null && dv > 34), dTxt = dv != null ? `; DASI ${dv}` : '';
    if (good) steps.push(T(`ขั้นที่ 5: functional capacity เพียงพอ (≥ 4 METs หรือ DASI > 34${dTxt}) — ผ่าตัดได้ ไม่ต้องทำ stress test (COR 3: no benefit)`, `Step 5: adequate functional capacity (≥ 4 METs or DASI > 34${dTxt}) — proceed without stress testing (COR 3: no benefit)`));
    else {
      steps.push(T(`ขั้นที่ 5: functional capacity ต่ำหรือไม่ทราบ (&lt; 4 METs หรือ DASI ≤ 34${dTxt}) — ตรวจ BNP/NT-proBNP (2a)`, `Step 5: poor or unknown functional capacity (&lt; 4 METs or DASI ≤ 34${dTxt}) — check BNP/NT-proBNP (2a)`));
      const bnp = num(r.bnp), nt = num(r.ntprobnp);
      if (bnp != null || nt != null) {
        const high = (bnp != null && bnp > 92) || (nt != null && nt >= 300), v = [bnp != null ? `BNP ${bnp}` : '', nt != null ? `NT-proBNP ${nt}` : ''].filter(Boolean).join(', ');
        steps.push(high ? T(`ขั้นที่ 6: natriuretic peptide สูง (${v}; เกณฑ์ BNP > 92 หรือ NT-proBNP ≥ 300 ng/L) — ปรึกษาทีมสหสาขา; ทำ stress test หรือ coronary CTA เฉพาะเมื่อผลจะเปลี่ยนการรักษา (2b)`, `Step 6: elevated natriuretic peptide (${v}; threshold BNP > 92 or NT-proBNP ≥ 300 ng/L) — team discussion; stress test or coronary CTA only if it would change management (2b)`)
          : T(`ขั้นที่ 6: BNP/NT-proBNP ปกติ (${v}) — ผ่าตัดได้ ไม่ต้องตรวจหัวใจเพิ่ม`, `Step 6: normal BNP/NT-proBNP (${v}) — proceed without further cardiac testing`));
      }
    }
  }
  const sbp = num(r.sbp), dbp = num(r.dbp);
  if (urg === 'elective' && !low && ((sbp != null && sbp >= 180) || (dbp != null && dbp >= 110))) { warn = true; steps.push(T(`BP ${sbp ?? '—'}/${dbp ?? '—'} mmHg: ผ่าตัด elective ที่เป็น elevated-risk อาจพิจารณาเลื่อนเมื่อ SBP ≥ 180 หรือ DBP ≥ 110 mmHg ก่อนวันผ่าตัด (2b); นอกเหนือจากนี้ให้ยาลดความดันต่อ (2a)`, `BP ${sbp ?? '—'}/${dbp ?? '—'} mmHg: for elective elevated-risk surgery, deferral may be considered if SBP ≥ 180 or DBP ≥ 110 mmHg before the day of surgery (2b); otherwise continue antihypertensives (2a)`)); }
  if (elevated) steps.push(tn);
  steps.push(floor);
  return box(bad ? 'bad' : elevated || warn ? 'warn' : 'ok', '', ul(steps)) + CV_ref();
}

/* ---- CIED ---- */
const CIED_kind = t => /loop/i.test(t) ? 'ilr' : /Subcutaneous/i.test(t) ? 'sicd' : /Extravascular/i.test(t) ? 'evicd' : /Leadless/i.test(t) ? 'lead' : /CRT-D/i.test(t) ? 'crtd' : /CRT-P/i.test(t) ? 'crtp' : /ICD/.test(t) ? 'icd' : /Pacemaker/i.test(t) ? 'pm' : 'other';
/* Expected magnet response by manufacturer: pm = pacemaker magnet rate (at ERI), icd = how an ICD confirms the magnet (tachytherapy suspended; pacing never becomes asynchronous) */
const CIED_MAGNET = {
  'Medtronic': { pm: L('85/min (65 ที่ ERI)', '85/min (65 at ERI)'), icd: L('มีเสียงต่อเนื่องประมาณ 30 วินาที', 'a steady tone for about 30 s') },
  'Boston Scientific': { pm: L('100/min (85 ที่ ERI)', '100/min (85 at ERI)'), icd: L('มีเสียง beep ตามทุก R wave', 'a beep with each R wave') },
  'Abbott': { pm: L('100/min (85 ที่ ERI)', '100/min (85 at ERI)'), icd: L('ไม่มีเสียง (ยกเว้นรุ่น Gallant)', 'no tone (except the Gallant series)') },
  'MicroPort': { pm: L('96/min (80 ที่ ERI)', '96/min (80 at ERI)'), icd: L('ไม่มีเสียง; pacing rate เปลี่ยนเป็น 96/min แต่ยังเป็น synchronous', 'no tone; the pacing rate changes to 96/min but stays synchronous') },
  'Biotronik': { pm: L("90/min (80 ที่ ERI); ค่าเริ่มต้น 'auto' ให้ asynchronous เพียง 10 beat", "90/min (80 at ERI); the default 'auto' gives only 10 asynchronous beats"), icd: L('ไม่มีเสียง; การระงับสิ้นสุดหลัง 8 ชม.', 'no tone; inhibition ends after 8 h') }
};
const CIED_OTHER = [
  L('Cardioversion/defibrillation: วาง pad แบบ anterior–posterior ให้ห่างจาก generator และ interrogate หลังทำ', 'Cardioversion/defibrillation: anterior–posterior pads away from the generator; interrogate afterwards'),
  L('Lithotripsy: ให้จุด focus อยู่ห่างจาก generator', 'Lithotripsy: keep the focus away from the generator'),
  L('RF ablation: ให้ทางเดินกระแสอยู่ห่างจากอุปกรณ์และ lead', 'RF ablation: keep the current path away from the device and leads'),
  L('ECT: ตั้ง asynchronous pacing หาก dependent และปิด ICD therapy', 'ECT: asynchronous pacing if dependent; suspend ICD therapy'),
  L('MRI: ยืนยันว่าทั้งระบบเป็น MR-conditional, interrogate ก่อนและหลัง และปิด ICD therapy', 'MRI: confirm MR-conditional status of the whole system, interrogate before and after, suspend ICD therapy'),
  L('Central line: guidewire อาจกระตุ้นหรือทำให้ ICD lead ลัดวงจร', 'Central line: a guidewire can trigger or short an ICD lead')
];
const CIED_REF = 'HRS/ASA expert consensus 2011; ASA practice advisory 2020; AHA scientific statement 2024 (Circulation 2024;150:e183–e196); EHRA consensus 2022 (Europace 2022;24:1512–1537); BHRS guideline 2022 (Anaesthesia 2022;77:808–817); Heart Rhythm New Zealand consensus 2024';

function ciedRecHTML(r, c) {
  const t = r.ciedType || '', k = CIED_kind(t), emerg = r.urg === 'emergency', surg = c && c.c && CV_ISO(c.c.date) ? c.c.date : TODAY;
  const ref = `<p class="ref">${T('อ้างอิง', 'Ref')}: ${AHA_SRC}; ${CIED_REF}</p>`;
  const noData = L('ผ่าตัดฉุกเฉินโดยไม่มีข้อมูลอุปกรณ์: หาชนิดอุปกรณ์จาก device card ของผู้ป่วย เวชระเบียน หรือ chest X-ray; ให้ถือว่า dependent หากมี pacing spike นำหน้า P wave หรือ QRS เกือบทั้งหมด; วาง magnet บน ICD, จี้ครั้งละ &lt; 5 วินาที, ติด pacing/defibrillation pads แบบ anterior–posterior และ interrogate ก่อนผู้ป่วยออกจากพื้นที่ที่มีการ monitor', 'Emergency surgery without device data: identify the device from the card, records or chest X-ray; assume dependence if pacing spikes precede most P waves or QRS complexes; place a magnet on an ICD, use bursts under 5 s, apply anterior–posterior pacing/defibrillation pads, and interrogate before the patient leaves monitoring');
  if (!t) return emerg ? box('warn', '', ul([noData])) + ref : '<span class="muted">—</span>';
  if (k === 'ilr') return box('ok', '', T('Loop recorder: ไม่ต้อง reprogram; หากผ่าตัดใกล้อุปกรณ์ให้ download ข้อมูลที่บันทึกไว้ก่อน เพราะ EMI อาจเขียนทับหรือเพิ่ม episode ปลอม; บันทึกวันและเวลาที่ทำหัตถการ', 'Loop recorder: no reprogramming; download stored data first if surgery is near the device, because EMI can overwrite or add false episodes; note the procedure date and time')) + `<p class="ref">${T('อ้างอิง', 'Ref')}: AHA scientific statement 2024 (Circulation 2024;150:e183–e196); Heart Rhythm New Zealand consensus 2024</p>`;
  const items = [], mk = CIED_MAGNET[r.ciedMaker], icdTv = k === 'icd' || k === 'crtd', tachy = icdTv || k === 'sicd' || k === 'evicd', paces = k !== 'sicd' && k !== 'evicd';
  // 1. device check (HRS/ASA 2011: pacemaker 12 months; ICD or any CRT device 6 months) and plan (AHA/ACC COR 1)
  const lim = k === 'pm' || k === 'lead' ? 12 : 6, limTxt = lim === 12 ? T('12 เดือนสำหรับ pacemaker', '12 months for a pacemaker') : T('6 เดือนสำหรับ ICD หรือ CRT ทุกชนิด', '6 months for an ICD or any CRT device');
  const has = CV_ISO(r.ciedCheck), days = has ? CV_days(r.ciedCheck, surg) : null;
  const blind = emerg && (!has || !r.ciedDep || r.ciedDep === 'unk');          // emergency without device data: HRS/ASA 2011 emergency protocol replaces the pre-op plan
  if (blind) items.push(noData);
  if (has && !(days >= 0)) items.push(T('วันที่ตรวจเครื่องอยู่หลังวันผ่าตัด — ตรวจสอบวันที่', 'The device-check date is after the surgery date — check the dates'));
  else if (!has) { if (!emerg) items.push(T(`ต้องมีผลตรวจเครื่อง (interrogation) ภายใน ${limTxt} (HRS/ASA 2011)`, `Device check (interrogation) needed within ${limTxt} (HRS/ASA 2011)`)); }
  else if (surg <= CV_addMonths(r.ciedCheck, lim)) items.push(T(`ตรวจเครื่องล่าสุด ${CV_ago(days)} — อยู่ในเกณฑ์ ${limTxt} (HRS/ASA 2011)`, `Last device check ${CV_ago(days)} — within ${limTxt} (HRS/ASA 2011)`));
  else items.push(`<span class="bad-t">${T(`ตรวจเครื่องล่าสุด ${CV_ago(days)} — เกิน ${limTxt} (HRS/ASA 2011): ${emerg ? 'interrogate หลังผ่าตัด' : 'ส่งตรวจเครื่องก่อนผ่าตัด elective'}`, `Device check overdue: last interrogation ${CV_ago(days)} — more than ${limTxt} (HRS/ASA 2011); ${emerg ? 'interrogate after surgery' : 'arrange a check before elective surgery'}`)}</span>`);
  if (!blind) items.push(T(`แผนจัดการอุปกรณ์จากทีมดูแล CIED ก่อนผ่าตัดเมื่อคาดว่ามี EMI (${AHA_SRC}, COR 1)`, `Device management plan from the CIED team before surgery when EMI is expected (${AHA_SRC}, COR 1)`));
  if (r.ciedBatt === 'eri') items.push(`<span class="bad-t">${T('แบตเตอรี่ถึง ERI: ปรึกษาทีมดูแล CIED (EP) ก่อนผ่าตัด — อุปกรณ์ที่ถึงหรือใกล้ ERI ไวต่อ EMI มากขึ้น', 'Battery at ERI: consult the CIED team (EP) before surgery — a device at or near ERI is more vulnerable to EMI')}</span>`);
  // 2. pacing dependence — advice depends on device type (a magnet never makes an ICD or CRT-D pace asynchronously)
  const emiHigh = r.emi === 'above' || (!r.emi && ['head', 'neck', 'chest', 'upperAbd', 'upperLimb'].includes((procOf(r) || {}).site));
  const dep = T('Pacemaker-dependent + monopolar EMI เหนือสะดือ: ', 'Pacemaker-dependent with monopolar EMI above the umbilicus: ');
  if (r.ciedDep === 'yes' && emiHigh) {
    if (k === 'pm' || k === 'crtp') items.push(dep + T('reprogram เป็น asynchronous mode (DOO/VOO) หรือวาง magnet (COR 1)', 'reprogram to asynchronous mode (DOO/VOO) or place a magnet (COR 1)'));
    else if (icdTv) items.push(dep + T('ต้อง reprogram เป็น asynchronous pacing (COR 1) — magnet บน ICD/CRT-D ปิดได้เฉพาะ tachytherapy ไม่ทำให้ pacing เป็น asynchronous', 'reprogram to asynchronous pacing (COR 1) — on an ICD or CRT-D a magnet only suspends tachytherapy and never makes pacing asynchronous'));
    else if (k === 'lead') items.push(dep + T('reprogram leadless pacemaker เป็น VOO (COR 1)', 'reprogram the leadless pacemaker to VOO (COR 1)'));
  }
  if (r.ciedDep === 'unk' && paces && !emerg) items.push(L('ไม่ทราบ dependence: ดู underlying rhythm จากผลตรวจเครื่อง/ECG; ให้ถือว่า dependent หากมี pacing spike นำหน้า P wave หรือ QRS เกือบทั้งหมด', 'Dependence unknown: check the underlying rhythm on interrogation/ECG; assume dependence if pacing spikes precede most P waves or QRS complexes'));
  if (k === 'lead') items.push(L('Magnet กับ leadless pacemaker: Medtronic Micra ไม่ตอบสนอง; Abbott Aveir ตอบสนอง (VOO 100/min นาน 5 วินาที แล้วเป็นอัตราที่ขึ้นกับแบตเตอรี่) แต่รูปร่างผู้ป่วยอาจทำให้ไม่ได้ผล — ทดสอบ magnet ที่จะใช้ก่อนเข้าห้องผ่าตัด', 'Magnet and leadless pacemakers: Medtronic Micra has no magnet response; Abbott Aveir has one (VOO 100/min for 5 s, then a battery-dependent rate) but body habitus can defeat it — test any planned magnet before theatre'));
  if ((k === 'pm' || k === 'crtp') && mk) items.push(T(`Magnet (${esc(r.ciedMaker)} pacemaker): magnet rate ${tx(mk.pm)}; magnet response อาจถูกตั้งปิดไว้ — ยืนยันก่อนผ่าตัด`, `Magnet (${esc(r.ciedMaker)} pacemaker): magnet rate ${tx(mk.pm)}; the response can be programmed off — confirm it before surgery`));
  // 3. tachytherapy — depends on device and EMI site
  if (icdTv) {
    if (emiHigh) items.push(L('ICD/CRT-D + monopolar EMI เหนือสะดือ: ปิด tachytherapy ด้วย reprogramming หรือ magnet (COR 1); monitor ECG และติด external defibrillation pads ไว้จนกว่าจะเปิด therapy กลับ', 'ICD/CRT-D with monopolar EMI above the umbilicus: suspend tachytherapy by reprogramming or magnet (COR 1); keep ECG monitoring and external defibrillation pads on until therapy is re-enabled'));
    else if (r.emi === 'below' || r.emi === 'groin') items.push(L('ICD/CRT-D + monopolar EMI ใต้สะดือ: ไม่จำเป็นต้องปิด tachytherapy — เตรียม magnet ให้พร้อมใช้ทันที; หากใช้ underbody return pad หรือ generator อยู่ที่หน้าท้อง ให้ถือว่ามีความเสี่ยงจาก EMI', 'ICD/CRT-D with monopolar EMI below the umbilicus: tachytherapy need not be suspended — keep a magnet immediately available; treat an underbody return pad or an abdominal generator as EMI risk'));
    else if (!r.emi) items.push(L('ICD/CRT-D: ปิด tachytherapy เมื่อมี monopolar EMI เหนือสะดือ (COR 1); ใต้สะดือให้เตรียม magnet พร้อมใช้ทันที — เลือกตำแหน่ง EMI ด้านบน', 'ICD/CRT-D: suspend tachytherapy for monopolar EMI above the umbilicus (COR 1); below the umbilicus keep a magnet immediately available — choose the EMI site above'));
    if (mk) items.push(T(`Magnet (${esc(r.ciedMaker)} ICD): ปิดเฉพาะ tachytherapy และ pacing ไม่เป็น asynchronous — ${tx(mk.icd)}`, `Magnet (${esc(r.ciedMaker)} ICD): suspends tachytherapy only, pacing does not become asynchronous — ${tx(mk.icd)}`));
  }
  if (k === 'sicd') {
    if (r.emi === 'groin') items.push(L('S-ICD: EMI อยู่ใต้ขาหนีบ — คำแนะนำให้ปิด tachytherapy ใช้กับ EMI เหนือขาหนีบ (2a)', 'S-ICD: EMI is below the groin — the recommendation to suspend tachytherapy applies to EMI above the groin (2a)'));
    else if (r.emi !== 'bipolar') items.push(L('S-ICD + EMI เหนือขาหนีบ: ปิด tachytherapy ด้วย reprogramming หรือ magnet (2a); magnet ต้องวางบน generator และติดเทปไว้ — เสียง beep ตาม R wave ยืนยันว่าปิดแล้ว หากไม่มีเสียงให้ reprogram; ควรเลือก reprogram หากผู้ป่วยไม่ได้นอนหงายหรือคาดว่ามี EMI มากเหนือ diaphragm', 'S-ICD with EMI above the groin: suspend tachytherapy by reprogramming or magnet (2a); the magnet must sit on the generator and be taped — an R-wave-synchronous beep confirms suspension, no tone means reprogram; prefer reprogramming if the patient is not supine or heavy EMI is expected above the diaphragm'));
  }
  if (k === 'evicd') items.push(L('EV-ICD: magnet ปิด tachytherapy ได้ แต่ pause-prevention pacing ที่ 40/min ยังทำงานอยู่', 'EV-ICD: a magnet suspends tachytherapy, but pause-prevention pacing at 40/min stays active'));
  // 4. electrosurgery, backup, after surgery
  items.push(L('ใช้ bipolar หากทำได้; monopolar: จี้ครั้งละ &lt; 5 วินาทีด้วยพลังงานต่ำสุด วาง return pad ห่างจากอุปกรณ์ > 15 ซม. ให้ทางเดินกระแสไม่ผ่าน generator และ lead; หลีกเลี่ยง underbody (full-body) return pad', 'Bipolar where possible; monopolar: bursts under 5 s at the lowest energy, return pad more than 15 cm from the device with the current path away from the generator and leads; avoid underbody (full-body) return pads'));
  items.push(L('เตรียม transcutaneous pacing / defibrillator พร้อมใช้', 'Transcutaneous pacing/defibrillator immediately available'));
  items.push(T(`หลังผ่าตัด: ${tachy ? 'เปิด tachytherapy และ' : ''}คืนค่าการตั้งค่าเดิมก่อนผู้ป่วยออกจากพื้นที่ที่มีการ monitor; interrogate เมื่อมีการ reprogram, ผ่าตัดฉุกเฉินที่ไม่ได้ตรวจเครื่องก่อน, ได้รับ shock/cardioversion/defibrillation, cardiac arrest หรือสงสัยว่าเครื่องทำงานผิดปกติ — นอกเหนือจากนี้นัดตรวจตามปกติภายใน 30 วัน`, `After surgery: ${tachy ? 're-enable tachytherapy and ' : ''}restore original settings before the patient leaves a monitored area; interrogate if the device was reprogrammed, after emergency surgery without a pre-op check, a shock, cardioversion or defibrillation, cardiac arrest or suspected malfunction — otherwise routine follow-up within 30 days`));
  return box(items.some(x => typeof x === 'string' && /bad-t/.test(x)) ? 'bad' : 'warn', '', ul(items))
    + `<details class="ds"><summary>${T('หัตถการอื่นในผู้ป่วย CIED', 'Other procedures in patients with a CIED')}</summary>${ul(CIED_OTHER)}</details>` + ref;
}
