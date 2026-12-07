/* Cardiac pathway (AHA/ACC 2026) and CIED checks. Run: python3 build.py && node tests/cv.test.js
   Records are small synthetic ones; the case date is fixed so every interval is deterministic. */
const { open } = require('./harness');
const D = '2026-06-15';                                   // surgery date used by every synthetic case
const text = h => String(h).replace(/<\/?[a-zA-Z][^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const RC = n => ({ hr: 0, ihd: n > 0 ? 1 : 0, chf: 0, cvd: n > 1 ? 1 : 0, ins: n > 2 ? 1 : 0, cr: n > 3 ? 1 : 0 });   // complete RCRI totalling n (0–4), surgery item not ticked

(async () => {
  const t = await open({ lang: 'en' });
  const ev = (fn, arg) => t.page.evaluate(fn, arg);
  const ctx = (dob, date) => ({ p: { dob: dob || '1980-01-01', sex: 'M' }, c: { date: date || D } });
  const cvH = (r, c) => ev(([r, c]) => window.AnesEMR.kb.cvRecHTML(r, c), [r, c || ctx()]);
  const ciedH = (r, c) => ev(([r, c]) => window.AnesEMR.kb.ciedRecHTML(r, c), [r, c || ctx()]);
  const cv = async (r, c) => text(await cvH(r, c));
  const cied = async (r, c) => text(await ciedH(r, c));
  const has = (name, s, re) => t.check(name, re.test(s), s.slice(0, 400));
  const not = (name, s, re) => t.check(name, !re.test(s), (s.match(re) || [''])[0] + ' … ' + s.slice(0, 300));

  // procedures by ESC tier (read from the table, which another agent may re-tier)
  const proc = await ev(() => { const k = window.AnesEMR.kb, pick = (tier, pref) => (k.PROC[pref] && k.PROC[pref].risk === tier ? pref : (k.PROCS.find(p => p.risk === tier && !p.cardiac && p.k !== 'other') || {}).k); return { low: pick('low', 'cataract'), int: pick('int', 'lapChole'), high: pick('high', 'whipple'), cardiac: (k.PROCS.find(p => p.cardiac) || {}).k }; });
  t.check('a low-, intermediate- and high-risk procedure exist', !!(proc.low && proc.int && proc.high), proc);
  const base = (o) => Object.assign({ proc: proc.int, urg: 'elective', active: ['Normal'], mods: ['Normal'] }, o);

  /* ---------- step 1: urgency ---------- */
  has('no urgency → start at step 1', await cv({ proc: proc.int }), /Start at step 1/);
  let s = await cv(base({ urg: 'emergency', rcri: RC(3), active: ['Acute coronary syndrome'] }));
  has('emergency → proceed', s, /Step 1: proceed to surgery/);
  has('emergency → MAP/SBP floor (COR 1)', s, /MAP ≥ 60–65 mmHg or SBP ≥ 90 mmHg \(COR 1\)/);
  has('emergency → focused cardiac ultrasound only for unexplained instability (2a)', s, /Focused cardiac ultrasound only for unexplained haemodynamic instability when expertise is available \(2a\)/);
  has('emergency, non-low-risk surgery → troponin at 24 h and 48 h (2b)', s, /troponin at 24 h and 48 h may be reasonable \(2b\)/);
  not('emergency → no step 5/6, no "POCUS", no defer', s, /Step 5|Step 6|POCUS|Defer/);
  not('emergency, low-risk procedure → no troponin line', await cv(base({ urg: 'emergency', proc: proc.low })), /troponin/i);

  /* ---------- step 2: acute cardiac conditions ---------- */
  s = await cv(base({ active: ['Acute coronary syndrome'], rcri: RC(3) }));
  has('active condition + elective → defer', s, /Defer surgery and stabilize first/);
  has('defer box names the condition', s, /Step 2: acute cardiac condition \(Acute coronary syndrome\) — defer surgery/);
  has('ACS → revascularise, no fixed waiting time', s, /revascularise as indicated and defer elective surgery \(COR 1\).*no fixed waiting time after MI or CABG/);
  not('defer box stops the pathway', s, /Step 3|Step 5|BNP/);
  has('active condition + time-sensitive → defer', await cv(base({ urg: 'timeSensitive', active: ['Decompensated heart failure'] })), /Defer surgery and stabilize first/);
  s = await cv(base({ active: ['Symptomatic severe valve disease'] }));
  has('valve item → own line with COR 1', s, /Severe symptomatic valve disease: evaluate for valve intervention before elective surgery \(COR 1\)/);
  not('valve item alone is not called an acute cardiac condition', s, /Step 2: acute cardiac condition/);
  s = await cv(base({ urg: 'urgent', active: ['Acute coronary syndrome'], rcri: RC(2) }));
  has('urgent + acute condition → treat in parallel, team decides timing', s, /Step 2: urgent surgery with an acute cardiac condition \(Acute coronary syndrome\) — treat the condition in parallel and decide timing in a multidisciplinary discussion/);
  has('urgent + acute condition → marked as secondary source', s, /secondary source/);
  has('urgent + acute condition → pathway continues', s, /Step 3/);
  not('urgent + acute condition → no defer box', s, /Defer surgery and stabilize first/);

  /* ---------- step 3: risk ---------- */
  s = await cv(base({ proc: proc.low, rcri: RC(3), mets: 'lt4', ntprobnp: 450, bnp: 500 }));
  has('low-risk procedure + RCRI 3 → proceed', s, /Step 3: low-risk procedure — proceed/);
  has('low-risk procedure → routine tests not recommended (COR 3)', s, /routine ECG, stress testing, coronary CTA and post-operative troponin screening are not recommended \(COR 3: no benefit\)/);
  not('low-risk procedure + RCRI 3 → no BNP prompt', s, /BNP|natriuretic/i);
  not('low-risk procedure + RCRI 3 → no stress-test or troponin prompt, no step 5/6', s, /Step 5|Step 6|stress test only|stress test or|may be reasonable|check /);
  not('low-risk procedure → box is not flagged elevated', await cvH(base({ proc: proc.low, rcri: RC(3) })), /class="ds (warn|bad)"/);
  s = await cv(base({ proc: proc.low, rcri: RC(0), cvCalc: 2 }));
  has('low-risk procedure + calculator ≥ 1% → conflict is flagged', s, /calculator 2% reaches the elevated-risk threshold/);

  s = await cv(base({ rcri: RC(2), mets: 'lt4', ntprobnp: 450 }));
  has('RCRI 2 → elevated by AHA/ACC criteria', s, /Step 3: elevated risk by AHA\/ACC criteria — RCRI 2 \(> 1\)/);
  has('tier is labelled ESC 2022', s, /ESC 2022 intermediate-risk surgery/);
  has('elevated + poor functional capacity → BNP/NT-proBNP (2a)', s, /Step 5: poor or unknown functional capacity \(< 4 METs or DASI ≤ 34\) — check BNP\/NT-proBNP \(2a\)/);
  has('NT-proBNP 450 → elevated-biomarker step', s, /Step 6: elevated natriuretic peptide \(NT-proBNP 450; threshold BNP > 92 or NT-proBNP ≥ 300 ng\/L\) — team discussion; stress test or coronary CTA only if it would change management \(2b\)/);
  has('elevated → post-op troponin at 24 h and 48 h (2b) with the population', s, /troponin at 24 h and 48 h may be reasonable \(2b\) with known CVD, CVD symptoms, or age ≥ 65 with CV risk factors/);
  has('MAP/SBP floor line', s, /During and after surgery: keep MAP ≥ 60–65 mmHg or SBP ≥ 90 mmHg \(COR 1\)/);
  not('AHA/ACC classes are not written in Roman numerals', s, /\(II[ab]\)|\(III|COR I\b|IIb\)|IIa\)/);
  has('BNP 92 is not elevated (threshold > 92)', await cv(base({ rcri: RC(2), mets: 'lt4', bnp: 92 })), /Step 6: normal BNP\/NT-proBNP \(BNP 92\) — proceed/);
  has('BNP 93 is elevated', await cv(base({ rcri: RC(2), mets: 'lt4', bnp: 93 })), /Step 6: elevated natriuretic peptide \(BNP 93/);
  has('NT-proBNP 299 is normal', await cv(base({ rcri: RC(2), mets: 'unk', ntprobnp: 299 })), /Step 6: normal/);
  has('NT-proBNP 300 is elevated (threshold ≥ 300)', await cv(base({ rcri: RC(2), mets: 'unk', ntprobnp: 300 })), /Step 6: elevated/);
  s = await cv(base({ rcri: RC(2), mets: 'lt4' }));
  has('no peptide entered → step 5 prompt only', s, /Step 5: poor or unknown/); not('no peptide entered → no step 6', s, /Step 6/);
  s = await cv(base({ rcri: RC(2), mets: 'ge4', ntprobnp: 900 }));
  has('adequate functional capacity → proceed without stress testing', s, /Step 5: adequate functional capacity \(≥ 4 METs or DASI > 34\) — proceed without stress testing \(COR 3: no benefit\)/);
  not('adequate functional capacity → no BNP step', s, /Step 6|check BNP/);
  has('DASI > 34 alone counts as adequate', await cv(base({ rcri: RC(2), dasi: { d3: 5.5, d4: 8, d7: 8, d8: 4.5, d10: 6, d11: 7.5 } })), /Step 5: adequate functional capacity \(≥ 4 METs or DASI > 34; DASI 39\.5\)/);
  has('DASI ≤ 34 with no METs → poor', await cv(base({ rcri: RC(2), dasi: { d0: 2.75, d1: 1.75 } })), /Step 5: poor or unknown functional capacity \(< 4 METs or DASI ≤ 34; DASI 4\.5\)/);

  s = await cv(base({ rcri: RC(1), mets: 'lt4' }));
  has('RCRI 1 + intermediate-risk surgery → app screening rule, not an AHA/ACC criterion', s, /Step 3: RCRI 1 with ESC 2022 intermediate-risk surgery — elevated by this app's screening rule \(AHA\/ACC criteria: RCRI > 1 or ≥ 1%\); confirm with a validated calculator/);
  has('app screening rule still opens step 5', s, /Step 5/);
  has('high-risk surgery alone → app screening rule', await cv(base({ proc: proc.high, rcri: RC(0) })), /Step 3: RCRI 0 with ESC 2022 high-risk surgery — elevated by this app's screening rule/);
  s = await cv(base({ rcri: RC(0), mets: 'lt4' }));
  has('RCRI 0 + intermediate-risk surgery → not elevated, proceed', s, /Step 3: not elevated by AHA\/ACC criteria \(RCRI 0 ≤ 1, not high-risk surgery\) — proceed/);
  not('not elevated → no event rate or "low risk (< 1%)" beside it, no step 5', s, /low MACE|< 1%|3\.9%|Step 5|BNP/);
  has('RCRI 1 + calculator 0.5% → not elevated', await cv(base({ rcri: RC(1), cvCalc: 0.5, mets: 'lt4' })), /Step 3: not elevated by AHA\/ACC criteria \(RCRI 1 ≤ 1, calculator 0\.5% < 1%\) — proceed/);
  has('calculator 1% → elevated by AHA/ACC criteria', await cv(base({ rcri: RC(0), cvCalc: 1 })), /Step 3: elevated risk by AHA\/ACC criteria — RCRI 0, calculator 1% \(≥ 1%\)/);
  has('AUB-HAS2 2 → elevated by AHA/ACC criteria', await cv(base({ cvAub: 2 })), /Step 3: elevated risk by AHA\/ACC criteria — AUB-HAS2 2 \(≥ 2\)/);
  has('no RCRI, no calculator → asks for one', await cv(base({})), /Step 3: complete RCRI or enter a validated calculator result/);
  has('procedure category not chosen → said so, taken as intermediate', await cv({ urg: 'elective', rcri: RC(2) }), /Step 3: elevated risk by AHA\/ACC criteria — RCRI 2 \(> 1\); procedure category not chosen \(taken as intermediate risk\)/);
  has('incomplete RCRI ≤ 1 is not called "not elevated"', await cv(base({ rcri: { ihd: 0, chf: 0 } })), /Step 3: complete RCRI/);
  has('cardiac surgery → outside the pathway', proc.cardiac ? await cv(base({ proc: proc.cardiac })) : 'applies to noncardiac surgery', /applies to noncardiac surgery/);

  /* ---------- step 4: modifiers ---------- */
  s = await cv(base({ rcri: RC(2), mods: ['Moderate–severe valve disease', 'Pulmonary hypertension', 'Recent stroke', 'CIED', 'Frailty'] }));
  has('step 4 wording: team discussion + echo (COR 1), no class on the discussion', s, /Step 4: risk modifier present \([^)]*\) — multidisciplinary team discussion; echo if moderate–severe valve stenosis or regurgitation is suspected, or with new dyspnoea or signs of heart failure \(COR 1\)/);
  has('ECG classes', s, /ECG: 2a with known CVD, significant arrhythmia or symptoms; 2b if asymptomatic without known CVD/);
  has('valve modifier → evaluate for valve intervention (COR 1)', s, /Valve: severe aortic or mitral stenosis — evaluate for valve intervention before elective surgery \(COR 1\)/);
  has('pulmonary hypertension line', s, /continue targeted PAH therapy \(COR 1\); severe PH with elevated-risk surgery — consult a PH centre and use invasive haemodynamic monitoring \(2a\)/);
  has('stroke timing', s, /Stroke or TIA: delaying elective surgery ≥ 3 months is reasonable \(2a\)/);
  has('CIED modifier points to the CIED section', s, /CIED: device management plan before surgery when EMI is expected \(COR 1\)/);
  has('frailty assessment (2a)', s, /Validated frailty assessment \(2a/);
  has('age ≥ 65 → frailty assessment', await cv(base({ rcri: RC(0) }), ctx('1950-01-01')), /Validated frailty assessment \(2a/);
  not('age < 65 without the modifier → no frailty line', await cv(base({ rcri: RC(0) })), /frailty/i);
  has('low-risk surgery + valve modifier → asymptomatic AS statement (2a)', await cv(base({ proc: proc.low, mods: ['Moderate–severe valve disease'] })), /asymptomatic moderate–severe AS with normal LV function on echo within 1 year may proceed with low-risk surgery \(2a\)/);
  has('compensated HF line when the RCRI heart-failure item is ticked', await cv(base({ rcri: { hr: 0, ihd: 0, chf: 1, cvd: 0, ins: 0, cr: 0 } })), /Compensated HF: continue guideline-directed therapy except SGLT2 inhibitors \(2a\)/);
  has('BP ≥ 180/110 before elective elevated-risk surgery → deferral may be considered (2b)', await cv(base({ rcri: RC(0), sbp: 184, dbp: 96 })), /BP 184\/96 mmHg: for elective elevated-risk surgery, deferral may be considered if SBP ≥ 180 or DBP ≥ 110 mmHg before the day of surgery \(2b\)/);
  not('BP 150/90 → no deferral line', await cv(base({ rcri: RC(0), sbp: 150, dbp: 90 })), /deferral/);
  not('BP line is for elective surgery only', await cv(base({ urg: 'urgent', rcri: RC(0), sbp: 190, dbp: 112 })), /deferral/);

  /* ---------- PCI timing: both sides of every threshold (surgery date 2026-06-15) ---------- */
  const pci = (type, ind, date, o) => cv(base(Object.assign({ rcri: RC(2), mods: ['Prior PCI / CABG'], pciType: type, pciInd: ind, pciDate: date }, o)));
  const early = /too early: defer elective surgery/, met = / — met; continue aspirin \(COR 1\)/;
  s = await pci('poba', 'ccs', '2026-06-02'); has('balloon 13 days → too early', s, early); has('balloon rule shows ≥ 14 days (COR 1)', s, /PCI 13 days ago[^:]*balloon only[^:]*: elective surgery after ≥ 14 days \(COR 1\)/);
  s = await pci('poba', 'ccs', '2026-06-01'); has('balloon 14 days → met', s, met); not('balloon 14 days → not early', s, early);
  s = await pci('bms', 'ccs', '2026-05-16'); has('BMS 30 days → too early (COR 3 window)', s, early); has('BMS ≤ 30 days → harmful (COR 3) + keep DAPT (COR 1)', s, /≤ 30 days after any stent is harmful \(COR 3\).*keep DAPT if BMS ≤ 30 days or DES < 3 months \(COR 1\)/);
  const past30 = / — the 30-day window has passed; continue aspirin \(COR 1\)/;
  s = await pci('bms', 'ccs', '2026-05-15'); has('BMS 31 days → the 30-day window has passed', s, past30); not('BMS 31 days → not early', s, early);
  s = await pci('bms', 'acs', '2025-12-15'); has('BMS for ACS at 6 months → not held to 12 months (that rule is written for DES)', s, past30); has('BMS for ACS → note about DES', s, /the 12-month recommendation after ACS is written for DES/);
  s = await pci('des', 'ccs', '2025-12-16'); has('DES chronic coronary disease, 6 months − 1 day → too early', s, early); has('DES chronic coronary disease rule (2a)', s, /DES for chronic coronary disease: elective surgery after ≥ 6 months \(2a\)/); has('too early → time-sensitive option (2b)', s, /time-sensitive surgery ≥ 3 months after DES if delay is riskier \(2b\)/);
  s = await pci('des', 'ccs', '2025-12-15'); has('DES chronic coronary disease, exactly 6 months → met', s, met); not('DES 6 months → not early', s, early);
  s = await pci('des', 'acs', '2025-06-16'); has('DES for ACS, 12 months − 1 day → too early', s, early); has('DES for ACS rule (COR 1)', s, /DES for ACS: elective surgery after ≥ 12 months \(COR 1\)/);
  s = await pci('des', 'acs', '2025-06-15'); has('DES for ACS, exactly 12 months → met', s, met);
  has('DES for ACS at 7 months → too early (12 months, not 6)', await pci('des', 'acs', '2025-11-15'), early);
  s = await pci('des', 'ccs', '2026-03-16', { urg: 'timeSensitive' }); has('time-sensitive, DES 3 months − 1 day → too early', s, /too early/); has('DES < 3 months → keep DAPT (COR 1)', s, /keep DAPT if BMS ≤ 30 days or DES < 3 months \(COR 1\)/);
  s = await pci('des', 'ccs', '2026-03-15', { urg: 'timeSensitive' }); has('time-sensitive, DES exactly 3 months → acceptable (2b)', s, /time-sensitive surgery ≥ 3 months after DES if delay is riskier \(2b\) — met/); not('time-sensitive, DES 3 months → not "too early"', s, /too early/);
  s = await pci('des', 'ccs', '2026-05-20'); has('DES 26 days → harmful (COR 3)', s, /surgery that interrupts antiplatelets ≤ 30 days after any stent is harmful \(COR 3\)/);
  has('month-end: DES 31 Aug + 6 months = 28 Feb → met on 28 Feb', text(await cvH(base({ rcri: RC(2), mods: ['Prior PCI / CABG'], pciType: 'des', pciInd: 'ccs', pciDate: '2025-08-31' }), ctx(null, '2026-02-28'))), met);
  has('month-end: 27 Feb → too early', text(await cvH(base({ rcri: RC(2), mods: ['Prior PCI / CABG'], pciType: 'des', pciInd: 'ccs', pciDate: '2025-08-31' }), ctx(null, '2026-02-27'))), early);
  s = await pci('des', '', '2025-10-15'); has('DES without indication at 8 months → asks for the indication', s, /6 months reached: enter the indication/); not('DES without indication at 8 months → not "met"', s, met);
  has('too-early PCI makes the box red', await cvH(base({ rcri: RC(2), mods: ['Prior PCI / CABG'], pciType: 'des', pciInd: 'acs', pciDate: '2026-01-15' })), /class="ds bad"/);
  s = await pci('des', 'acs', '2026-04-15', { urg: 'urgent' }); has('urgent surgery inside the window → not yet reached + keep DAPT, no "defer"', s, /not yet reached.*keep DAPT/); not('urgent → no defer wording', s, /defer elective surgery/);
  has('CABG → no fixed waiting time', await pci('cabg', '', '2026-05-01'), /After CABG \(or MI\): AHA\/ACC 2026 gives no fixed waiting time/);
  has('PCI ticked without details → prompt', await cv(base({ mods: ['Prior PCI / CABG'] })), /enter the type, indication and date/);
  has('PCI date after the surgery date → asks to check the dates', await pci('des', 'ccs', '2026-07-01'), /The PCI date is after the surgery date/);
  has('unknown PCI type → prompt, no timing verdict', await pci('none', '', '2026-01-01'), /enter the type, indication and date/);

  /* ---------- source label and citation ---------- */
  const raw = await cvH(base({ rcri: RC(2) }));
  has('label is exactly AHA/ACC 2026', raw, /AHA\/ACC 2026/);
  has('full citation: Circulation 2026;154(13):e413–e504 + DOI', raw, /2026 AHA\/ACC\/ACS\/ASNC\/HRS\/SCA\/SCCT\/SCMR\/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery\. Circulation 2026;154\(13\):e413–e504\. doi:10\.1161\/CIR\.0000000000001472/);
  has('says it reaffirms 2024 unchanged', raw, /reaffirms the 2024 guideline; recommendations unchanged/);
  not('old label and old volume are gone', raw + (await ciedH({ ciedType: 'CRT-D', emi: 'above' })), /AHA\/ACC 2024|reaffirmed 2026|2024;150:e351/);

  /* ---------- widgets and form ---------- */
  const w = await ev(() => {
    const k = window.AnesEMR.kb, secs = k.SCHEMA.preop.sections, cvS = secs.find(x => x.id === 'cv'), ci = secs.find(x => x.id === 'cied');
    const flat = fs => fs.flatMap(f => f.t === 'row' ? flat(f.f) : [f]), cvF = flat(cvS.f), ciF = flat(ci.f), by = (fs, key) => fs.find(f => f.k === key);
    const vals = f => (f.o || []).map(o => typeof o === 'string' ? o : o.v), lab = (f, v) => { const o = (f.o || []).find(o => (typeof o === 'string' ? o : o.v) === v); return typeof o === 'string' ? o : o && o.en; };
    const full = { hr: 0, ihd: 0, chf: 0, cvd: 0, ins: 0, cr: 0 }, dasi = by(cvF, 'dasi');
    return {
      rcri: [0, 1, 2, 3, 6].map(n => k.SCORES.rcri.interp(n, true, full)), rcriEmpty: k.SCORES.rcri.interp(0, false, {}), rcriPart: k.SCORES.rcri.interp(1, false, { ihd: 1 }), rcriHint: k.SCORES.rcri.h.en, rcriHintTh: k.SCORES.rcri.h.th,
      rcriItems: k.SCORES.rcri.items.map(i => i.k), dasiLow: dasi.interp(20, true), dasiHigh: dasi.interp(40.2, true), dasiPart: dasi.interp(4.5, false),
      cvKeys: cvF.map(f => f.k).filter(Boolean), ciKeys: ciF.map(f => f.k).filter(Boolean), req: cvF.concat(ciF).filter(f => f.req).map(f => f.k),
      mods: vals(by(cvF, 'mods')), active: vals(by(cvF, 'active')), urg: vals(by(cvF, 'urg')), pciType: vals(by(cvF, 'pciType')), pciInd: vals(by(cvF, 'pciInd')), mets: vals(by(cvF, 'mets')), metsGe4: lab(by(cvF, 'mets'), 'ge4'), metsLt4: lab(by(cvF, 'mets'), 'lt4'),
      ciedType: vals(by(ciF, 'ciedType')), ciedMaker: vals(by(ciF, 'ciedMaker')), ciedDep: vals(by(ciF, 'ciedDep')), ciedBatt: vals(by(ciF, 'ciedBatt')), emi: vals(by(ciF, 'emi')), ciedPlan: vals(by(ciF, 'ciedPlan')), planLast: lab(by(ciF, 'ciedPlan'), 'Post-op interrogation & restore settings before leaving monitored area'),
      title: cvS.title, intro: cvS.intro.en + ' ' + ci.intro.en, hints: cvF.concat(ciF).filter(f => f.h).map(f => [f.k || f.t, f.h.th, f.h.en]),
      kp: k.AHA_KEY_POINTS || cvS.keyPoints, src: k.SOURCES_CV || cvS.sources
    };
  });
  t.check('RCRI pill shows no event rate', w.rcri.every(x => !/%/.test(x.txt)), w.rcri.map(x => x.txt));
  t.check('RCRI 0 and 1 → not elevated; ≥ 2 → elevated (AHA/ACC 2026)', /RCRI 0 \(≤ 1\): not elevated by AHA\/ACC 2026/.test(w.rcri[0].txt) && /not elevated/.test(w.rcri[1].txt) && /RCRI 2 \(> 1\): elevated risk by AHA\/ACC 2026/.test(w.rcri[2].txt) && /elevated risk/.test(w.rcri[4].txt), w.rcri.map(x => x.txt));
  t.check('untouched or incomplete RCRI is not called "not elevated"', /Not scored yet/.test(w.rcriEmpty.txt) && /incomplete/.test(w.rcriPart.txt), [w.rcriEmpty, w.rcriPart]);
  t.check('RCRI hint attributes the rates to CCS 2017 / ESC 2022 and states the AHA/ACC rule', /pooled 30-day death, MI or cardiac arrest estimates used by CCS 2017 and ESC 2022 \(0: 3\.9%, 1: 6\.0%, 2: 10\.1%, ≥ 3: 15\.0%\); AHA\/ACC treats RCRI > 1 as elevated risk/.test(w.rcriHint) && /3\.9%/.test(w.rcriHintTh), w.rcriHint);
  t.check('RCRI item keys unchanged', w.rcriItems.join() === 'hr,ihd,chf,cvd,ins,cr', w.rcriItems);
  t.check('DASI 20 → decision by DASI, MET figure labelled as an estimate', /DASI 20 \(≤ 34\) — poor functional capacity \(estimated from DASI: 5\.2 METs\)/.test(w.dasiLow.txt), w.dasiLow);
  t.check('DASI 40.2 → adequate; partial entry → incomplete', /DASI 40\.2 \(> 34\) — adequate functional capacity/.test(w.dasiHigh.txt) && /incomplete/.test(w.dasiPart.txt), [w.dasiHigh, w.dasiPart]);
  t.check('METs options: alternative criteria, not "≈"', w.metsGe4 === '≥ 4 METs or DASI > 34' && w.metsLt4 === '< 4 METs or DASI ≤ 34', [w.metsGe4, w.metsLt4]);
  const incl = (name, arr, need) => t.check(name, need.every(x => arr.includes(x)), need.filter(x => !arr.includes(x)));
  incl('CV field keys kept', w.cvKeys, ['urg', 'active', 'rcri', 'mods', 'pciType', 'pciInd', 'pciDate', 'mets', 'dasi', 'bnp', 'ntprobnp', 'hsTn', 'cvRec']);
  incl('CIED field keys kept', w.ciKeys, ['ciedType', 'ciedMaker', 'ciedInd', 'ciedDep', 'ciedCheck', 'ciedBatt', 'emi', 'ciedRec', 'ciedPlan']);
  t.check('no new required fields', w.req.slice().sort().join() === ['ciedCheck', 'ciedDep', 'ciedType', 'emi', 'urg'].join(), w.req);
  incl('modifier option strings kept', w.mods, ['Moderate–severe valve disease', 'Pulmonary hypertension', 'Complex congenital heart disease', 'Prior PCI / CABG', 'Recent stroke', 'CIED', 'Frailty']);
  incl('step-2 option strings kept', w.active, ['Acute coronary syndrome', 'Decompensated heart failure', 'Unstable / uncontrolled arrhythmia', 'Symptomatic severe valve disease']);
  incl('urgency, PCI and METs option values kept', w.urg.concat(w.pciType, w.pciInd, w.mets), ['emergency', 'urgent', 'timeSensitive', 'elective', 'poba', 'bms', 'des', 'cabg', 'acs', 'ccs', 'ge4', 'lt4', 'unk']);
  incl('device type option strings kept (+ extravascular ICD)', w.ciedType, ['Pacemaker (single/dual chamber)', 'CRT-P', 'Leadless pacemaker', 'Transvenous ICD', 'CRT-D', 'Subcutaneous ICD', 'Implantable loop recorder', 'Extravascular ICD (substernal lead)']);
  incl('manufacturer, dependence, battery and EMI option values kept', w.ciedMaker.concat(w.ciedDep, w.ciedBatt, w.emi), ['Medtronic', 'Abbott', 'Boston Scientific', 'Biotronik', 'MicroPort', 'Other', 'yes', 'no', 'unk', 'ok', 'eri', 'above', 'below', 'bipolar', 'groin']);
  incl('plan option strings kept', w.ciedPlan, ['Reprogram to asynchronous pacing (DOO/VOO)', 'Magnet over device during cautery', 'Suspend tachytherapy (ICD)', 'External pacing/defibrillation pads applied', 'Bipolar cautery or short bursts', 'Return electrode placed so current path avoids device', 'Device team / EP notified', 'Post-op interrogation & restore settings before leaving monitored area']);
  t.check('post-op plan option now reads "interrogate if indicated"', /interrogate if indicated/.test(w.planLast || ''), w.planLast);
  t.check('section title and intros use the 2026 label', /\(AHA\/ACC 2026\)$/.test(w.title.en) && /\(AHA\/ACC 2026\)$/.test(w.title.th) && !/2024, reaffirmed|AHA\/ACC 2024/.test(w.intro), [w.title, w.intro]);
  const badHint = w.hints.filter(h => [h[1], h[2]].some(x => !x || /<(?!\/?span\b)/.test(x)));
  t.check('every hint is bilingual and has no stray "<"', badHint.length === 0, badHint.map(h => h[0]));
  const hintEn = w.hints.map(h => h[2]).join(' | ');
  has('hint: modifier names are marked as from a secondary source', hintEn, /lists the modifiers as severe valvular heart disease, severe pulmonary hypertension, elevated-risk congenital heart disease[^|]*secondary source/);
  has('hint: P2Y12 interruption ranges (AHA/ACC Table 12)', hintEn, /clopidogrel 5–7 d, ticagrelor 3–5 d, prasugrel 7–10 d \(AHA\/ACC Table 12\)/);
  has('hint: troponin guideline difference is stated', hintEn, /ESC 2022 measures hs-troponin before and at 24 h and 48 h \(Class I\); CCS 2017 measures daily for 48–72 h/);
  has('hint: BNP > 92 ng/L or NT-proBNP ≥ 300 ng/L with origin', hintEn, /BNP > 92 ng\/L or NT-proBNP ≥ 300 ng\/L[^|]*CCS 2017[^|]*optimal thresholds are not established/);
  has('hint: pacing dependence defined', hintEn, /Pacemaker-dependent = no life-sustaining rhythm without pacing \(HRS\/ASA 2011\)/);
  has('hint: magnet rates by manufacturer', hintEn, /Medtronic 85 \(65\), Boston Scientific 100 \(85\), Abbott 100 \(85\), MicroPort 96 \(80\), Biotronik 90 \(80/);
  has('hint: EMI field covers the 15 cm / abdominal generator / underbody pad cases', hintEn, /within 15 cm of the generator, the generator is abdominal, or an underbody return pad is used/);
  not('hints: no "DASI > 34 ≈"', hintEn, /DASI > 34 ≈|≈ ≥ 4 METs/);

  /* ---------- exports for the reference page ---------- */
  t.check('AHA_KEY_POINTS: 1–12 bilingual lines', Array.isArray(w.kp) && w.kp.length > 0 && w.kp.length <= 12 && w.kp.every(x => x && typeof x.th === 'string' && x.th.length > 20 && typeof x.en === 'string' && x.en.length > 20), w.kp && w.kp.length);
  const kpEn = (w.kp || []).map(x => x.en).join(' | '), kpAll = (w.kp || []).map(x => x.th + x.en).join(' | ');
  not('key points: no "<" or "&" (safe whether or not the page escapes them)', kpAll, /[<&]/);
  not('key points: old statements are gone', kpEn, /DASI > 34 ≈|BNP ≥ 92|24–48 h|\(IIb\)|\(IIa\)|\(III|\(I\)|prasugrel 7 d|clopidogrel 5 d,/);
  has('key points: elevated-risk definition', kpEn, /elevated = RCRI > 1 or ≥ 1% on a validated calculator/);
  has('key points: DASI and METs as alternative criteria', kpEn, /adequate = ≥ 4 METs or DASI > 34, alternative criteria/);
  has('key points: BNP > 92 ng/L', kpEn, /BNP > 92 ng\/L or NT-proBNP ≥ 300 ng\/L/);
  has('key points: troponin at 24 h and 48 h (2b)', kpEn, /troponin at 24 h and 48 h may be reasonable \(2b\)/);
  has('key points: P2Y12 ranges', kpEn, /clopidogrel 5–7 d, ticagrelor 3–5 d, prasugrel 7–10 d/);
  has('key points: PCI classes', kpEn, /balloon only ≥ 14 days \(COR 1\); DES for ACS ≥ 12 months \(COR 1\); DES for chronic coronary disease ≥ 6 months \(2a\)/);
  has('key points: stroke timing', kpEn, /After stroke or TIA: delaying elective surgery ≥ 3 months is reasonable \(2a\)/); has('key points: MAP/SBP floor', kpEn, /MAP ≥ 60–65 mmHg or SBP ≥ 90 mmHg/); has('key points: Stop-or-Not trial', kpEn, /Stop-or-Not trial \(JAMA 2024, 2222 patients\)[^|]*22% vs 22%[^|]*54% vs 41%/);
  has('key points: CIED intervals incl. CRT-P and magnet rule', kpEn, /6 months \(ICD or any CRT device, CRT-P included; HRS\/ASA 2011\)[^|]*a magnet on an ICD only suspends tachytherapy/);
  has('key points: ICD suspension by EMI site; post-op interrogation only when indicated', kpEn, /suspend tachytherapy for monopolar EMI above the umbilicus \(COR 1\), below it keep a magnet immediately available[^|]*interrogate only when indicated/);
  t.check('SOURCES_CV: plain-text citations, each ≤ 300 characters', Array.isArray(w.src) && w.src.length >= 5 && w.src.every(x => typeof x === 'string' && x.length > 40 && x.length <= 300 && !/[<>]/.test(x)), (w.src || []).map(x => x.length));
  has('SOURCES_CV: 2026 guideline citation', (w.src || [])[0] || '', /2026 AHA\/ACC\/ACS\/ASNC\/HRS\/SCA\/SCCT\/SCMR\/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery\. Circulation 2026;154\(13\):e413–e504\. doi:10\.1161\/CIR\.0000000000001472/);
  has('SOURCES_CV: newer CIED documents', (w.src || []).join(' | '), /Circulation 2024;150\(8\):e183–e196.*Europace 2022;24\(9\):1512–1537.*Anaesthesia 2022;77\(7\):808–817/);

  /* ---------- CIED ---------- */
  const dev = (type, o) => Object.assign({ ciedType: type, ciedDep: 'no', ciedCheck: '2026-05-15', ciedBatt: 'ok', emi: 'above', urg: 'elective', proc: proc.int }, o);
  s = await cied(dev('Pacemaker (single/dual chamber)', { ciedCheck: '2025-04-15' }));
  has('pacemaker interrogated 14 months ago → overdue', s, /Device check overdue: last interrogation 426 days ago \(≈ 14\.0 months\) — more than 12 months for a pacemaker \(HRS\/ASA 2011\); arrange a check before elective surgery/);
  has('overdue makes the box red', await ciedH(dev('Pacemaker (single/dual chamber)', { ciedCheck: '2025-04-15' })), /class="ds bad"/);
  not('interval is not tagged COR I', s, /COR I\b|\(IIa\)/);
  has('plan before surgery is the COR 1 statement', s, /Device management plan from the CIED team before surgery when EMI is expected \(AHA\/ACC 2026, COR 1\)/);
  has('pacemaker exactly 12 months → within', await cied(dev('Pacemaker (single/dual chamber)', { ciedCheck: '2025-06-15' })), /Last device check 365 days ago[^—]*— within 12 months for a pacemaker/);
  has('pacemaker 12 months + 1 day → overdue', await cied(dev('Pacemaker (single/dual chamber)', { ciedCheck: '2025-06-14' })), /overdue/);
  has('leadless pacemaker uses the 12-month interval', await cied(dev('Leadless pacemaker', { ciedCheck: '2025-08-15' })), /within 12 months for a pacemaker/);
  has('CRT-P at 7 months → overdue (6 months for any CRT device)', await cied(dev('CRT-P', { ciedCheck: '2025-11-15' })), /overdue[^•]*more than 6 months for an ICD or any CRT device \(HRS\/ASA 2011\)/);
  has('ICD exactly 6 months → within', await cied(dev('Transvenous ICD', { ciedCheck: '2025-12-15' })), /within 6 months for an ICD or any CRT device/);
  has('ICD 6 months + 1 day → overdue', await cied(dev('Transvenous ICD', { ciedCheck: '2025-12-14' })), /overdue/);
  has('subcutaneous ICD at 7 months → overdue', await cied(dev('Subcutaneous ICD', { ciedCheck: '2025-11-15' })), /overdue/);
  has('device-check date after the surgery date → asks to check the dates', await cied(dev('CRT-D', { ciedCheck: '2026-07-01' })), /The device-check date is after the surgery date/);
  has('no date → asks for a check within the interval', await cied(dev('CRT-D', { ciedCheck: '' })), /Device check \(interrogation\) needed within 6 months for an ICD or any CRT device \(HRS\/ASA 2011\)/);

  // a bullet "offers a magnet for asynchronous pacing" if it talks about asynchronous pacing and gives the magnet as an option, or says a magnet gives/produces it
  const bullets = h => String(h).split(/<li>/).slice(1).map(text);
  const offersMagnet = it => { const x = it.replace(/never makes pacing asynchronous|pacing does not become asynchronous/g, ''); return (/asynchronous/i.test(x) && /\bor (place )?(a )?magnet\b/i.test(x)) || /magnet[^.;]*\b(for|gives|produces|provides|makes pacing)\b[^.;]*asynchronous/i.test(x); };
  s = await cied(dev('Pacemaker (single/dual chamber)', { ciedDep: 'yes' }));
  has('pacemaker, dependent, EMI above umbilicus → reprogram or magnet (COR 1)', s, /Pacemaker-dependent with monopolar EMI above the umbilicus: reprogram to asynchronous mode \(DOO\/VOO\) or place a magnet \(COR 1\)/);
  has('CRT-P, dependent → reprogram or magnet', await cied(dev('CRT-P', { ciedDep: 'yes' })), /reprogram to asynchronous mode \(DOO\/VOO\) or place a magnet \(COR 1\)/);
  t.check('detector control: the pacemaker advice does offer a magnet', bullets(await ciedH(dev('Pacemaker (single/dual chamber)', { ciedDep: 'yes' }))).some(offersMagnet));
  for (const type of ['Transvenous ICD', 'CRT-D']) for (const maker of ['', 'Medtronic', 'Boston Scientific', 'Abbott', 'Biotronik', 'MicroPort']) {
    const h = await ciedH(dev(type, { ciedDep: 'yes', ciedMaker: maker })), offending = bullets(h).filter(offersMagnet);
    s = text(h);
    t.check(`${type}${maker ? ' (' + maker + ')' : ''}, dependent, EMI above → no magnet offered for asynchronous pacing`, bullets(h).length > 4 && offending.length === 0, offending);
    if (!maker) { has(`${type}, dependent → must be reprogrammed`, s, /Pacemaker-dependent with monopolar EMI above the umbilicus: reprogram to asynchronous pacing \(COR 1\) — on an ICD or CRT-D a magnet only suspends tachytherapy and never makes pacing asynchronous/); has(`${type}, EMI above → suspend tachytherapy (COR 1), pads on`, s, /suspend tachytherapy by reprogramming or magnet \(COR 1\); keep ECG monitoring and external defibrillation pads on until therapy is re-enabled/); }
  }
  s = await cied(dev('Leadless pacemaker', { ciedDep: 'yes', ciedMaker: 'Medtronic' }));
  has('leadless, dependent → reprogram to VOO (COR 1)', s, /reprogram the leadless pacemaker to VOO \(COR 1\)/);
  not('leadless, dependent → the dependent line does not offer a magnet', s, /or place a magnet/);
  has('leadless → Micra has no magnet response, Aveir unreliable', s, /Medtronic Micra has no magnet response; Abbott Aveir has one \(VOO 100\/min for 5 s, then a battery-dependent rate\) but body habitus can defeat it — test any planned magnet before theatre/);
  s = await cied(dev('Subcutaneous ICD', { ciedDep: 'yes', emi: 'below' }));
  not('S-ICD → no pacing-dependence line', s, /Pacemaker-dependent with/);
  has('S-ICD, EMI above the groin → suspend (2a), magnet on the generator, beep confirms', s, /S-ICD with EMI above the groin: suspend tachytherapy by reprogramming or magnet \(2a\); the magnet must sit on the generator and be taped — an R-wave-synchronous beep confirms suspension, no tone means reprogram/);
  has('S-ICD, EMI below the groin → suspension not required', await cied(dev('Subcutaneous ICD', { emi: 'groin' })), /S-ICD: EMI is below the groin/);
  s = await cied(dev('Transvenous ICD', { emi: 'below' }));
  has('ICD, EMI below umbilicus → no suspension, magnet available', s, /tachytherapy need not be suspended — keep a magnet immediately available; treat an underbody return pad or an abdominal generator as EMI risk/);
  not('ICD, EMI below umbilicus → no "suspend tachytherapy … (COR 1)" order', s, /suspend tachytherapy by/);
  not('ICD, bipolar / no EMI → no suspension line', await cied(dev('Transvenous ICD', { emi: 'bipolar' })), /suspend tachytherapy|need not be suspended/);
  has('EV-ICD → magnet leaves pause-prevention pacing on', await cied(dev('Extravascular ICD (substernal lead)')), /EV-ICD: a magnet suspends tachytherapy, but pause-prevention pacing at 40\/min stays active/);
  has('magnet rate by manufacturer (Medtronic pacemaker)', await cied(dev('Pacemaker (single/dual chamber)', { ciedMaker: 'Medtronic' })), /Magnet \(Medtronic pacemaker\): magnet rate 85\/min \(65 at ERI\); the response can be programmed off — confirm it before surgery/);
  has('magnet rate by manufacturer (Biotronik pacemaker)', await cied(dev('CRT-P', { ciedMaker: 'Biotronik' })), /magnet rate 90\/min \(80 at ERI\); the default 'auto' gives only 10 asynchronous beats/);
  has('ICD magnet confirmation (Boston Scientific)', await cied(dev('Transvenous ICD', { ciedMaker: 'Boston Scientific' })), /Magnet \(Boston Scientific ICD\): suspends tachytherapy only, pacing does not become asynchronous — a beep with each R wave/);
  not('no manufacturer line for "Other"', await cied(dev('Pacemaker (single/dual chamber)', { ciedMaker: 'Other' })), /Magnet \(Other/);

  s = await cied(dev('Pacemaker (single/dual chamber)'));
  has('return-pad position and burst length', s, /bursts under 5 s at the lowest energy, return pad more than 15 cm from the device with the current path away from the generator and leads; avoid underbody \(full-body\) return pads/);
  has('post-op: restore settings; interrogate only when indicated', s, /After surgery: restore original settings before the patient leaves a monitored area; interrogate if the device was reprogrammed, after emergency surgery without a pre-op check, a shock, cardioversion or defibrillation, cardiac arrest or suspected malfunction — otherwise routine follow-up within 30 days/);
  not('post-op: no unconditional interrogation', s, /interrogate and restore/);
  has('ICD post-op: re-enable tachytherapy first', await cied(dev('CRT-D')), /After surgery: re-enable tachytherapy and restore original settings before the patient leaves a monitored area/);
  has('other procedures note (collapsible)', await ciedH(dev('CRT-D')), /<details[^>]*><summary>Other procedures in patients with a CIED<\/summary>[\s\S]*MR-conditional[\s\S]*guidewire/);
  has('battery at ERI → consult the CIED team', await cied(dev('CRT-D', { ciedBatt: 'eri' })), /Battery at ERI: consult the CIED team \(EP\) before surgery/);
  has('dependence unknown → check rhythm, assume dependence if paced', await cied(dev('Pacemaker (single/dual chamber)', { ciedDep: 'unk' })), /Dependence unknown: check the underlying rhythm on interrogation\/ECG; assume dependence if pacing spikes precede most P waves or QRS complexes/);
  has('newer CIED sources are cited', s, /AHA\/ACC 2026; HRS\/ASA expert consensus 2011; ASA practice advisory 2020; AHA scientific statement 2024 \(Circulation 2024;150:e183–e196\); EHRA consensus 2022 \(Europace 2022;24:1512–1537\); BHRS guideline 2022 \(Anaesthesia 2022;77:808–817\)/);

  s = await cied(dev('Implantable loop recorder', { ciedDep: 'yes', ciedCheck: '2020-01-01' }));
  has('loop recorder → no reprogramming, download data first', s, /Loop recorder: no reprogramming; download stored data first if surgery is near the device, because EMI can overwrite or add false episodes; note the procedure date and time/);
  not('loop recorder → no reprogram / magnet / interval advice', s, /reprogram to|magnet|overdue|Device check|tachytherapy/i);
  not('loop recorder → box is not a warning', await ciedH(dev('Implantable loop recorder')), /class="ds (warn|bad)"/);

  const noData = /Emergency surgery without device data: identify the device from the card, records or chest X-ray; assume dependence if pacing spikes precede most P waves or QRS complexes; place a magnet on an ICD, use bursts under 5 s, apply anterior–posterior pacing\/defibrillation pads, and interrogate before the patient leaves monitoring/;
  has('emergency, device type unknown → no-device-data protocol', await cied({ urg: 'emergency' }), noData);
  has('emergency, dependence unknown → no-device-data protocol', await cied(dev('Pacemaker (single/dual chamber)', { urg: 'emergency', ciedDep: 'unk', ciedCheck: '' })), noData);
  not('emergency with full device data → normal advice', await cied(dev('Pacemaker (single/dual chamber)', { urg: 'emergency', ciedDep: 'yes' })), /without device data/);
  t.check('no device type, not an emergency → dash', /—/.test(await cied({ urg: 'elective' })) && !/identify the device/.test(await cied({ urg: 'elective' })));

  /* ---------- the three mock cases that exercise this ---------- */
  for (const lang of ['th', 'en']) {
    const m = await ev(lang => {
      const A = window.AnesEMR, k = A.kb; A.state.lang = lang;
      return ['C9', 'C11', 'C12'].map(id => { const c = A.state.db.cases.find(x => x.id === id), p = c && A.state.db.P[c.pid]; try { return { id, cv: k.cvRecHTML(c.preop, { p, c }), cied: k.ciedRecHTML(c.preop, { p, c }) }; } catch (e) { return { id, err: String(e) }; } });
    }, lang);
    const junk = /undefined|NaN|\[object Object\]|null/;
    m.forEach(x => t.check(`[${lang}] ${x.id} renders`, !x.err && x.cv.length > 100 && !junk.test(text(x.cv)) && !junk.test(text(x.cied)), x.err || text(x.cv + ' ' + x.cied).match(junk)));
    if (lang === 'en') {
      const c9 = text(m[0].cv), c11 = text(m[1].cv), c12 = text(m[2].cied);
      has('C9 (stent): RCRI 3 → elevated; DES for chronic coronary disease 425 days → met; NT-proBNP 450 → step 6', c9, /Step 3: elevated risk by AHA\/ACC criteria — RCRI 3 \(> 1\).*PCI 425 days ago.*DES for chronic coronary disease: elective surgery after ≥ 6 months \(2a\) — met.*Step 5: poor or unknown functional capacity.*Step 6: elevated natriuretic peptide \(NT-proBNP 450/);
      has('C11 (severe AS, urgent): screening rule, valve line, no defer box', c11, /elevated by this app's screening rule.*Valve: severe aortic or mitral stenosis — evaluate for valve intervention before elective surgery \(COR 1\)/); not('C11: urgent case is not deferred', c11, /Defer surgery and stabilize/);
      has('C12 (pacemaker): overdue check, reprogram or magnet, Medtronic magnet rate', c12, /Device check overdue.*more than 12 months for a pacemaker.*reprogram to asynchronous mode \(DOO\/VOO\) or place a magnet \(COR 1\).*magnet rate 85\/min \(65 at ERI\)/);
    }
  }
  for (const lang of ['th', 'en']) {
    await ev(lang => { window.AnesEMR.state.lang = lang; }, lang);
    for (const id of ['C9', 'C11', 'C12']) {
      await t.go('case', { id, tab: 'preop' });
      const ok = await ev(id => ({ cv: !!document.querySelector('[data-sec="cv"] [data-calc="cvRec"] .ds'), cied: id !== 'C12' || !!document.querySelector('[data-sec="cied"] [data-calc="ciedRec"] .ds') }), id);
      t.check(`[${lang}] ${id} pre-op form shows the cardiac${id === 'C12' ? ' and CIED' : ''} recommendation`, ok.cv && ok.cied, ok);
    }
  }
  // the new optional calculator field is wired into the live form: typing a result updates the recommendation
  await ev(() => { window.AnesEMR.state.lang = 'en'; });
  await t.go('case', { id: 'C12', tab: 'preop' });
  const before = text(await ev(() => document.querySelector('[data-calc="cvRec"]').innerHTML));
  await t.page.fill('[data-sec="cv"] input[data-k="cvCalc"]', '2.5');
  const after = text(await ev(() => document.querySelector('[data-calc="cvRec"]').innerHTML));
  t.check('[form] calculator 2.5% turns "complete RCRI" into "elevated by AHA/ACC criteria"', /Step 3: complete RCRI/.test(before) && /Step 3: elevated risk by AHA\/ACC criteria — calculator 2\.5% \(≥ 1%\)/.test(after), [before.slice(0, 120), after.slice(0, 120)]);
  await t.page.click('[data-sec="cv"] button[data-k="urg"][data-v="emergency"]');
  t.check('[form] choosing Emergency switches to the emergency box', /Step 1: proceed to surgery/.test(text(await ev(() => document.querySelector('[data-calc="cvRec"]').innerHTML))));
  await t.page.selectOption('[data-sec="cied"] select[data-k="ciedType"]', 'CRT-D');
  const crtd = text(await ev(() => document.querySelector('[data-calc="ciedRec"]').innerHTML));
  t.check('[form] switching the device to CRT-D changes the advice (6 months, reprogram, no magnet for pacing)', /more than 6 months for an ICD or any CRT device/.test(crtd) && /never makes pacing asynchronous/.test(crtd) && !/or place a magnet/.test(crtd), crtd.slice(0, 300));
  // read-only view (surgeon role) and guide mode off must render the same recommendations without errors
  await ev(() => { const S = window.AnesEMR.state; S.lang = 'en'; S.role = 'surgeon'; });
  for (const id of ['C9', 'C12']) {
    await t.go('case', { id, tab: 'preop' });
    const ok = await ev(id => ({ ro: !!document.querySelector('.form.ro'), cv: !!document.querySelector('[data-sec="cv"] .calc .ds'), cied: id !== 'C12' || !!document.querySelector('[data-sec="cied"] .calc .ds'), hints: document.querySelectorAll('[data-sec="cv"] .help, [data-sec="cied"] .help').length }), id);
    t.check(`[read-only] ${id} shows the recommendation and no hints`, ok.ro && ok.cv && ok.cied && ok.hints === 0, ok);
  }
  await ev(() => { const S = window.AnesEMR.state; S.role = 'staff'; S.guide = false; });
  await t.go('case', { id: 'C12', tab: 'preop' });
  t.check('[guide off] recommendation stays, hints are hidden', await ev(() => !!document.querySelector('[data-sec="cied"] [data-calc="ciedRec"] .ds') && !!document.querySelector('[data-sec="cv"] [data-calc="cvRec"] .ds') && document.querySelectorAll('[data-sec="cv"] .help, [data-sec="cied"] .help').length === 0));
  await ev(() => { window.AnesEMR.state.guide = true; });
  await t.go('case', { id: 'C12', tab: 'preop' });
  t.check('[guide on] hints are shown', await ev(() => document.querySelectorAll('[data-sec="cv"] .help').length >= 5 && document.querySelectorAll('[data-sec="cied"] .help').length >= 4));
  await t.done();
})();
