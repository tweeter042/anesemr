/* ASA physical-status floor, pre-operative tests and fasting — regression checks for research report E (E1–E29).
   Run: python3 build.py && node tests/asa-inv.test.js
   Synthetic procedures (__lowMinor, __elevInt, …) are injected into kb.PROC so the checks do not depend on the risk tier of any real procedure. */
const { open } = require('./harness');
const fs = require('fs'), path = require('path');

(async () => {
  const t = await open({ lang: 'en' });
  const { check } = t;

  /* ---- run scenarios inside the page ---- */
  const run = (scs, lang) => t.page.evaluate(([scs, lang]) => {
    const A = window.AnesEMR, kb = A.kb, ROS = kb.LISTS.ros;
    if (lang) A.state.lang = lang;
    Object.assign(kb.PROC, {
      __lowMinor: { k: '__lowMinor', risk: 'low', grade: 'minor' }, __lowInt: { k: '__lowInt', risk: 'low', grade: 'int' }, __lowMajor: { k: '__lowMajor', risk: 'low', grade: 'major' },
      __elevInt: { k: '__elevInt', risk: 'int', grade: 'int' }, __elevMajor: { k: '__elevMajor', risk: 'int', grade: 'major' }, __highBleed: { k: '__highBleed', risk: 'high', grade: 'major', bleed: 1 }
    });
    Object.assign(kb.DRUG, {
      'Test drug H1': { g: 'Test drug H1', c: 'Heparin' }, 'Test drug H2': { g: 'Test drug H2', c: 'Anticoagulant (unfractionated heparin)' },
      'Test drug F1': { g: 'Test drug F1', c: 'Fondaparinux' }, 'Test drug F2': { g: 'Test drug F2', c: 'Anticoagulant (fondaparinux, indirect Xa inhibitor)' },
      'Test drug L1': { g: 'Test drug L1', c: 'Low-molecular-weight heparin' }
    });
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const ago = days => { const d = new Date(); d.setDate(d.getDate() - days); return iso(d); };
    const dob = y => { const d = new Date(); d.setFullYear(d.getFullYear() - y); d.setMonth(d.getMonth() - 1); return iso(d); };
    const out = scs.map(s => {
      const p = Object.assign({ sex: 'M', labs: {}, meds: [] }, s.p || {});
      p.dob = s.days != null ? ago(s.days) : dob(s.age == null ? 40 : s.age);
      ['labsAt', 'ekgAt', 'echoAt'].forEach(k => { if (typeof p[k] === 'number') p[k] = ago(p[k]) + ' 09:00'; });
      const r = Object.assign({}, s.r || {});
      (s.probs || []).forEach(x => { const g = Object.keys(ROS).find(k => ROS[k].o.includes(x)); if (!g) throw new Error('not a LISTS.ros string: ' + x); (r['ros_' + g] = r['ros_' + g] || []).push(x); });
      const c = { date: ago(0), start: '10:00' };
      const res = { name: s.name };
      try {
        const f = kb.asaFloor(r, p); res.floor = { min: f.min, why: f.why, warn: f.warn || [], asaMin: f.asaMin };
        const x = kb.invRequired(r, { p, c });
        res.items = x.map(i => ({ k: i.k, l: i.l, opt: i.opt, have: i.have, old: i.old, src: i.src, why: i.why, rs: i.rs }));
        res.notes = x.notes || [];
        res.html = kb.invReqHTML(r, { p, c });
      } catch (e) { res.err = String(e && e.stack || e); }
      return res;
    });
    ['__lowMinor', '__lowInt', '__lowMajor', '__elevInt', '__elevMajor', '__highBleed'].forEach(k => delete kb.PROC[k]);
    ['Test drug H1', 'Test drug H2', 'Test drug F1', 'Test drug F2', 'Test drug L1'].forEach(k => delete kb.DRUG[k]);
    return out;
  }, [scs, lang || 'en']);
  const one = async s => (await run([s]))[0];
  const item = (res, k) => (res.items || []).find(i => i.k === k);
  const keys = res => (res.items || []).map(i => i.k);
  const srcOf = (res, k) => (item(res, k) || {}).src || '';
  const hasSrc = (res, k, re) => !!item(res, k) && item(res, k).rs.some(q => re.test(q.src));
  const fl = (res, p) => ((res.floor || {}).why || []).find(w => w.p === p);

  const lists = await t.page.evaluate(() => { const kb = window.AnesEMR.kb; return { ros: Object.values(kb.LISTS.ros).flatMap(s => s.o), rules: kb.ASA_RULES.map(x => ({ p: x.p, min: x.min, g: x.g, ex: x.ex, local: x.local })) }; });

  /* ================= 1. Matching bugs: both directions ================= */
  // 1a. "MI" used to match anemia, thalassemia, obesity ("BMI"), dyslipidemia … → "cardiovascular disease" ECG
  const notCvd = ['Anemia', 'Severe anemia (Hb < 8 g/dL)', 'Thalassemia', 'Dyslipidemia', 'Obesity (BMI 30–39.9)', 'Morbid obesity (BMI ≥ 40)', 'Mild lung disease', 'Hypovolemia', 'Hypoalbuminemia', 'Hypokalemia', 'Hyperthermia', 'Systemic sclerosis', 'Autism with severe limitations', 'Abnormal BMI percentile for age', 'Cancer in remission', 'Autism with mild limitations'];
  const r1 = await run(notCvd.map(x => ({ name: x, probs: [x], r: { proc: '__elevInt', asa: '2' } })));
  r1.forEach(res => check(`ECG: "${res.name}" is not cardiovascular disease`, !res.err && !hasSrc(res, 'ecg', /COR 2a/) && !item(res, 'bnp') && !item(res, 'echo'), res.err || (item(res, 'ecg') || {}).why));
  const r1b = await run(['Anemia', 'Thalassemia', 'Dyslipidemia', 'Obesity (BMI 30–39.9)'].map(x => ({ name: x, probs: [x], r: { proc: '__lowMinor' } })));
  r1b.forEach(res => check(`ECG: "${res.name}" + minor low-risk surgery → no ECG at all`, !item(res, 'ecg'), keys(res)));
  // 1b. … and missed CVA/TIA, peripheral arterial disease, aortic disease
  const isCvd = ['CVA/TIA > 3 mo', 'CVA/TIA < 3 mo', 'Peripheral arterial disease', 'Aortic aneurysm', 'Aortic dissection', 'Premature ventricular complex', 'Another abnormal ECG', 'Cardiomegaly', 'Post-cardiac surgery', 'Pericardial effusion', 'MI > 3 mo', 'Atrial fibrillation', 'Presence of CIED', 'Arrhythmia — well controlled'];
  const r2 = await run(isCvd.map(x => ({ name: x, probs: [x], r: { proc: '__elevInt' } })));
  r2.forEach(res => check(`ECG: "${res.name}" + elevated-risk surgery → recommended (AHA/ACC 2026 COR 2a)`, !!item(res, 'ecg') && !item(res, 'ecg').opt && hasSrc(res, 'ecg', /^AHA\/ACC 2026 COR 2a$/), res.err || keys(res)));
  // 1c. whole problem list: exactly the cardiovascular items trigger the COR 2a reason
  const cvdExpected = ['CVA/TIA > 3 mo', 'CVA/TIA < 3 mo', 'Heart failure — EF > 40% (stable)', 'Heart failure — moderately reduced EF (30–40%)', 'Heart failure — severely reduced EF (< 30%)', 'Decompensated heart failure', 'MI > 3 mo', 'MI < 3 mo', 'Coronary artery disease / stent > 3 mo', 'Coronary stent < 3 mo', 'Ongoing cardiac ischemia / unstable angina', 'Cardiomyopathy', 'Hypertrophic cardiomyopathy', 'Valvular heart disease — mild/moderate', 'Severe valve dysfunction', 'Congenital heart disease — repaired', 'Congenital heart disease — unrepaired, stable', 'Congenital heart disease — symptomatic', 'Aortic aneurysm', 'Ruptured aortic aneurysm', 'Aortic dissection', 'Peripheral arterial disease', 'Pericardial effusion', 'Pulmonary hypertension', 'Atrial fibrillation', 'Premature ventricular complex', 'Tachycardia', 'Bradycardia', 'Atrioventricular block', 'Another arrhythmia', 'Arrhythmia — well controlled', 'Another abnormal ECG', 'Cardiomegaly', 'Presence of CIED', 'On mechanical circulatory support', 'On ECMO', 'Cardiac arrest', 'Post-cardiac arrest', 'Post-cardiac surgery', 'Peripartum cardiomyopathy (EF < 40%)'];
  const all = await run(lists.ros.filter(x => x !== 'LMP').map(x => ({ name: x, probs: [x], r: { proc: '__elevInt' }, p: { sex: 'F' }, age: 60 })));
  const cvdGot = all.filter(res => hasSrc(res, 'ecg', /COR 2a/)).map(res => res.name);
  check('ECG COR 2a fires for exactly the cardiovascular problems', JSON.stringify(cvdGot.slice().sort()) === JSON.stringify(cvdExpected.slice().sort()), { extra: cvdGot.filter(x => !cvdExpected.includes(x)), missing: cvdExpected.filter(x => !cvdGot.includes(x)) });
  check('every problem string computes without error', all.every(res => !res.err), all.filter(res => res.err).map(res => res.name + ': ' + res.err).slice(0, 3));
  // 1d. "DIC" used to match Pediculosis and Jaundice → "bleeding history (RCAT 2021)"
  const coagGot = all.filter(res => hasSrc(res, 'coag', /^RCAT 2021$/)).map(res => res.name).sort();
  check('Coagulogram [RCAT 2021] fires for exactly the bleeding disorders', JSON.stringify(coagGot) === JSON.stringify(['Coagulopathy', 'Disseminated intravascular coagulation', 'Hemophilia / von Willebrand disease', 'Thrombocytopenia']), coagGot);
  const ped = await one({ probs: ['Pediculosis'], r: { proc: '__lowMinor' } }), jau = await one({ probs: ['Jaundice'], r: { proc: '__lowMinor' } }), hemo = await one({ probs: ['Hemophilia / von Willebrand disease'], r: { proc: '__lowMinor' } });
  check('Pediculosis → no test at all', !ped.err && ped.items.length === 0, keys(ped));
  check('Jaundice → no coagulogram, but LFT [RCAT 2021]', !item(jau, 'coag') && !!item(jau, 'lft') && !item(jau, 'lft').opt && /RCAT 2021/.test(srcOf(jau, 'lft')), keys(jau));
  check('Hemophilia → coagulogram recommended [RCAT 2021]', !!item(hemo, 'coag') && !item(hemo, 'coag').opt && srcOf(hemo, 'coag') === 'RCAT 2021', item(hemo, 'coag'));
  // 1e. diabetes pattern: not Diabetes insipidus
  const dmGot = all.filter(res => !!item(res, 'hba1c')).map(res => res.name).sort();
  check('HbA1c fires for exactly the diabetes mellitus items', JSON.stringify(dmGot) === JSON.stringify(['Diabetes — poorly controlled', 'Diabetes — well controlled', 'Gestational diabetes — diet controlled', 'Gestational diabetes — insulin / complicated', 'Insulin-dependent diabetes']), dmGot);
  const di = await one({ probs: ['Diabetes insipidus'], r: { proc: '__lowMinor' } });
  check('Diabetes insipidus → no HbA1c, no glucose', !item(di, 'hba1c') && !item(di, 'glu'), keys(di));
  // 1f. hepatitis carrier is not "liver disease" for clotting tests; breast surgery is not intrathoracic
  const hbv = await one({ probs: ['Hepatitis B infection', 'COPD'], r: { proc: '__elevMajor' } }), cir = await one({ probs: ['Cirrhosis — Child-Pugh B/C', 'COPD'], r: { proc: '__elevMajor' } });
  check('Hepatitis B carrier (ASA 3, major) → no coagulogram', !item(hbv, 'coag'), keys(hbv));
  check('Cirrhosis (ASA 3, major) → coagulogram to consider [NICE NG45]', !!item(cir, 'coag') && item(cir, 'coag').opt && srcOf(cir, 'coag') === 'NICE NG45', item(cir, 'coag'));
  const breast = await one({ r: { proc: 'breast' }, p: { sex: 'F' }, age: 60 }), vats = await one({ r: { proc: 'vats' } });
  check('Mastectomy → no chest X-ray ("intrathoracic")', !item(breast, 'cxr'), keys(breast));
  check('VATS → chest X-ray only to consider, tagged Local rule', !!item(vats, 'cxr') && item(vats, 'cxr').opt && srcOf(vats, 'cxr') === 'Local rule', item(vats, 'cxr'));

  /* ================= 2. Healthy patients ================= */
  const hm = await one({ age: 25, r: { proc: '__lowMinor' } }), hf = await one({ age: 25, p: { sex: 'F' }, r: { proc: '__lowMinor' } });
  check('Healthy young man, minor surgery → no tests', !hm.err && hm.items.length === 0 && /No test is indicated/.test(hm.html), hm.err || keys(hm));
  check('Healthy young woman, minor surgery → only the pregnancy-status question (optional)', keys(hf).join() === 'upt' && item(hf, 'upt').opt && /NICE NG45/.test(srcOf(hf, 'upt')) && /Local rule/.test(srcOf(hf, 'upt')), hf.items);
  const f14 = await one({ age: 14, p: { sex: 'F' }, r: { proc: '__lowMinor' } });
  check('Girl of 14 (outside NICE NG45) → pregnancy-status question cites the ASA 2012 advisory instead', keys(f14).join() === 'upt' && item(f14, 'upt').opt && /ASA 2012/.test(srcOf(f14, 'upt')) && !/NICE/.test(srcOf(f14, 'upt')), f14.items);
  const f60 = await one({ age: 60, p: { sex: 'F' }, r: { proc: '__lowMinor' } }), fPreg = await one({ age: 30, p: { sex: 'F' }, probs: ['Pregnancy'], r: { proc: '__lowMinor' } }), fMeno = await one({ age: 48, p: { sex: 'F' }, r: { proc: '__lowMinor', meno: ['menopause'] } });
  check('Pregnancy-status question: not after 50, not when pregnant, not after menopause', !item(f60, 'upt') && !item(fPreg, 'upt') && !item(fMeno, 'upt'), [keys(f60), keys(fPreg), keys(fMeno)]);
  const htnCat = await one({ age: 55, probs: ['Hypertension — well controlled', 'Diabetes — well controlled'], r: { proc: '__lowMinor' } });
  check('Controlled HTN + DM, minor low-risk surgery → no ECG, no kidney tests; HbA1c only', !item(htnCat, 'ecg') && !item(htnCat, 'renal') && !item(htnCat, 'lyte') && !item(htnCat, 'cbc') && !!item(htnCat, 'hba1c'), keys(htnCat));
  check('… with the AHA/ACC 2026 COR 3 note about routine ECG', htnCat.notes.some(n => n.src === 'AHA/ACC 2026 COR 3' && /ECG/.test(n.t)), htnCat.notes);

  /* ================= 3. Main triggers → right test, right source ================= */
  const maj = await one({ age: 40, r: { proc: '__elevMajor' } });
  check('Major surgery, ASA 1 → CBC recommended [NICE NG45]', !!item(maj, 'cbc') && !item(maj, 'cbc').opt && srcOf(maj, 'cbc') === 'NICE NG45', item(maj, 'cbc'));
  check('Major surgery, ASA 1, no AKI risk → no kidney tests; ECG only to consider (AHA/ACC 2026 COR 2b)', !item(maj, 'renal') && !!item(maj, 'ecg') && item(maj, 'ecg').opt && srcOf(maj, 'ecg') === 'AHA/ACC 2026 COR 2b', keys(maj));
  const maj70 = await one({ age: 70, r: { proc: '__elevMajor' } });
  check('Major surgery, ASA 1, age 70 → kidney tests to consider (AKI risk) [NICE NG45]', !!item(maj70, 'renal') && item(maj70, 'renal').opt && !!item(maj70, 'lyte') && srcOf(maj70, 'renal') === 'NICE NG45', item(maj70, 'renal'));
  const a3int = await one({ probs: ['COPD'], r: { proc: '__elevInt' } });
  check('ASA 3 + intermediate surgery → kidney function (creatinine/eGFR + electrolytes) recommended [NICE NG45]', ['renal', 'lyte'].every(k => !!item(a3int, k) && !item(a3int, k).opt && /NICE NG45/.test(srcOf(a3int, k))), keys(a3int));
  check('ASA 3 + intermediate surgery → ECG recommended [NICE NG45]; no CBC without CV/renal disease', !!item(a3int, 'ecg') && !item(a3int, 'ecg').opt && hasSrc(a3int, 'ecg', /^NICE NG45$/) && !item(a3int, 'cbc'), keys(a3int));
  check('ASA 3 respiratory disease + intermediate surgery → PFT/ABG to discuss (optional) [NICE NG45]', !!item(a3int, 'pft') && item(a3int, 'pft').opt && /NICE NG45/.test(srcOf(a3int, 'pft')), item(a3int, 'pft'));
  const a2maj = await one({ probs: ['Hypertension — well controlled'], r: { proc: '__elevMajor' } }), a2int = await one({ probs: ['Hypertension — well controlled'], r: { proc: '__elevInt' } }), a2min = await one({ probs: ['Hypertension — well controlled'], r: { proc: '__lowMinor' } });
  check('ASA 2 + major surgery → kidney function and ECG recommended [NICE NG45]', !item(a2maj, 'renal').opt && !item(a2maj, 'ecg').opt && hasSrc(a2maj, 'ecg', /^NICE NG45$/), keys(a2maj));
  check('ASA 2 + intermediate surgery + hypertension → ECG only to consider; kidney tests only with AKI risk', !!item(a2int, 'ecg') && item(a2int, 'ecg').opt && !item(a2int, 'renal'), keys(a2int));
  check('ASA 2 + minor surgery + hypertension → nothing', a2min.items.length === 0, keys(a2min));
  const ckd = await one({ probs: ['Chronic kidney disease (not on dialysis)'], r: { proc: '__lowMinor' } });
  check('Known kidney disease → creatinine + eGFR recommended [ESAIC 2025]', !!item(ckd, 'renal') && !item(ckd, 'renal').opt && /ESAIC 2025/.test(srcOf(ckd, 'renal')), item(ckd, 'renal'));
  const dm = await one({ probs: ['Diabetes — well controlled'], r: { proc: '__lowMinor' } }), dmKid = await one({ age: 8, probs: ['Insulin-dependent diabetes'], r: { proc: '__lowMinor' } });
  check('Diabetes → HbA1c recommended [NICE NG45]; glucose only to consider', !!item(dm, 'hba1c') && !item(dm, 'hba1c').opt && srcOf(dm, 'hba1c') === 'NICE NG45' && item(dm, 'glu').opt, [item(dm, 'hba1c'), item(dm, 'glu')]);
  check('Diabetic child (outside NICE NG45) → HbA1c only to consider + scope note', !!item(dmKid, 'hba1c') && item(dmKid, 'hba1c').opt && dmKid.notes.some(n => /NICE NG45 does not cover/.test(n.t)), [item(dmKid, 'hba1c'), dmKid.notes]);
  const hba = await one({ probs: ['Diabetes — well controlled'], r: { proc: '__lowMinor' }, p: { labs: { HbA1c: 7.1 }, labsAt: 30 } }), hbaOld = await one({ probs: ['Diabetes — well controlled'], r: { proc: '__lowMinor' }, p: { labs: { HbA1c: 7.1 }, labsAt: 150 } });
  check('HbA1c from 1 month ago counts; from 5 months ago is flagged as outdated', item(hba, 'hba1c').have && !item(hba, 'hba1c').old && !item(hbaOld, 'hba1c').have && item(hbaOld, 'hba1c').old, [item(hba, 'hba1c'), item(hbaOld, 'hba1c')]);
  // anticoagulants: the test depends on the drug
  const rx = g => ({ r: { proc: '__lowMinor', meds: [{ g }] } });
  const war = await one(rx('Warfarin')), enox = await one(rx('Enoxaparin')), apix = await one(rx('Apixaban'));
  check('Warfarin → INR recommended (not PT/aPTT)', !!item(war, 'inr') && !item(war, 'inr').opt && !!srcOf(war, 'inr') && !item(war, 'coag') && !item(war, 'aptt'), keys(war));
  check('LMWH → no clotting test; note says why [NICE NG45]', !item(enox, 'coag') && !item(enox, 'inr') && !item(enox, 'aptt') && enox.notes.some(n => /Enoxaparin/.test(n.t) && /PT\/aPTT/.test(n.t) && n.src === 'NICE NG45'), [keys(enox), enox.notes]);
  check('DOAC → no clotting test; note says why [NICE NG45]', !item(apix, 'coag') && !item(apix, 'inr') && apix.notes.some(n => /Apixaban/.test(n.t) && /last dose/.test(n.t)), [keys(apix), apix.notes]);
  for (const g of ['Test drug H1', 'Test drug H2', 'Heparin', 'Heparin sodium', 'Unfractionated heparin']) { const h = await one(rx(g)); check(`"${g}" (class or name contains Heparin) → aPTT`, !!item(h, 'aptt') && !item(h, 'aptt').opt && !item(h, 'inr') && !item(h, 'coag'), keys(h)); }
  for (const g of ['Test drug F1', 'Test drug F2', 'Fondaparinux']) { const h = await one(rx(g)); check(`"${g}" (class or name contains Fondaparinux) → recognised: no PT/aPTT, note tagged Local rule`, !item(h, 'coag') && !item(h, 'aptt') && !item(h, 'inr') && h.notes.some(n => n.t.includes(g) && n.src === 'Local rule'), [keys(h), h.notes]); }
  for (const g of ['Dalteparin', 'Tinzaparin', 'Test drug L1']) { const h = await one(rx(g)); check(`"${g}" (low-molecular-weight heparin) is not mistaken for unfractionated heparin`, !item(h, 'aptt') && !item(h, 'coag') && h.notes.some(n => n.t.includes(g) && n.src === 'NICE NG45'), [keys(h), h.notes]); }
  const asp = await one(rx('Aspirin'));
  check('Aspirin is not an anticoagulant for this rule', asp.items.length === 0 && asp.notes.length === 0, [keys(asp), asp.notes]);
  const chip = await one({ probs: ['On anticoagulants'], r: { proc: '__lowMinor', meds: [] } });
  check('"On anticoagulants" without a drug in the list → clotting test only to consider, with the rule per drug', !!item(chip, 'coag') && item(chip, 'coag').opt && /warfarin: INR/.test(item(chip, 'coag').why.join(' ')), item(chip, 'coag'));
  const bleedQ = await one({ r: { proc: '__lowMinor', invBleed: ['Easy bruising'] } }), bleedNo = await one({ r: { proc: '__lowMinor', invBleed: ['None'] } });
  check('Positive bleeding history → coagulogram [RCAT 2021]; "None" → nothing', !!item(bleedQ, 'coag') && srcOf(bleedQ, 'coag') === 'RCAT 2021' && bleedNo.items.length === 0, [keys(bleedQ), keys(bleedNo)]);
  const inrOld = await one({ r: { proc: '__lowMinor', meds: [{ g: 'Warfarin' }] }, p: { labs: { INR: 1.1 }, labsAt: 240 } }), inrNew = await one({ r: { proc: '__lowMinor', meds: [{ g: 'Warfarin' }] }, p: { labs: { INR: 1.1 }, labsAt: 1 } });
  check('A blood result older than 6 months is "outdated", a fresh one is available', item(inrOld, 'inr').old && !item(inrOld, 'inr').have && item(inrNew, 'inr').have && /Outdated/.test(inrOld.html) && /Available/.test(inrNew.html), [item(inrOld, 'inr'), item(inrNew, 'inr')]);
  // blood bank
  const bl = await one({ r: { proc: '__highBleed' } });
  check('Expected blood loss ≥ 500 mL → group & screen and CBC, tagged Local rule', !!item(bl, 'gm') && srcOf(bl, 'gm') === 'Local rule' && hasSrc(bl, 'cbc', /^Local rule$/), [item(bl, 'gm'), item(bl, 'cbc')]);
  // ECG tiers
  const lowA3 = await one({ probs: ['COPD'], r: { proc: '__lowInt' } }), lowA2maj = await one({ probs: ['Hypertension — well controlled'], r: { proc: '__lowMajor' } });
  check('ASA 3, low-risk intermediate surgery, no symptoms → ECG shown as "consider" (NICE yes vs AHA COR 3)', !!item(lowA3, 'ecg') && item(lowA3, 'ecg').opt && /COR 3/.test(item(lowA3, 'ecg').why.join(' ')), item(lowA3, 'ecg'));
  check('ASA 2, low-risk major surgery, no symptoms → ECG shown as "consider"', !!item(lowA2maj, 'ecg') && item(lowA2maj, 'ecg').opt, item(lowA2maj, 'ecg'));
  const sxEcg = await one({ r: { proc: '__elevInt', invSx: ['Chest pain'] } }), exam = await one({ r: { proc: '__elevInt', heart: 'abnormal' } });
  check('Cardiac symptoms or an abnormal heart examination + elevated-risk surgery → ECG recommended (COR 2a)', [sxEcg, exam].every(x => !!item(x, 'ecg') && !item(x, 'ecg').opt && hasSrc(x, 'ecg', /COR 2a/)), [item(sxEcg, 'ecg'), item(exam, 'ecg')]);
  const a3min = await one({ probs: ['COPD'], r: { proc: '__lowMinor' } }), a3minEcg = await one({ probs: ['COPD'], r: { proc: '__lowMinor' }, p: { ekg: 'Sinus rhythm', ekgAt: 60 } }), a3minOld = await one({ probs: ['COPD'], r: { proc: '__lowMinor' }, p: { ekg: 'Sinus rhythm', ekgAt: 500 } });
  check('ASA 3 + minor surgery: ECG to consider only when none in 12 months', !!item(a3min, 'ecg') && item(a3min, 'ecg').opt && !item(a3minEcg, 'ecg') && !!item(a3minOld, 'ecg') && item(a3minOld, 'ecg').old, [keys(a3min), keys(a3minEcg), item(a3minOld, 'ecg')]);
  // chest X-ray is never a required test
  const copd = await one({ probs: ['COPD', 'Old TB'], r: { proc: '__elevInt' } }), pneu = await one({ probs: ['Pneumonia'], r: { proc: '__elevInt' } });
  check('Stable COPD / old TB → no chest X-ray, with a note [ASA 2012]', !item(copd, 'cxr') && copd.notes.some(n => /chest X-ray/.test(n.t) && n.src === 'ASA 2012'), [keys(copd), copd.notes]);
  check('Pneumonia → chest X-ray to consider [ASA 2012], marked as a secondary source', !!item(pneu, 'cxr') && item(pneu, 'cxr').opt && srcOf(pneu, 'cxr') === 'ASA 2012' && item(pneu, 'cxr').rs[0].sec === true && /secondary source/.test(pneu.html), item(pneu, 'cxr'));
  check('No scenario ever lists a chest X-ray as required', all.every(res => !item(res, 'cxr') || item(res, 'cxr').opt), all.filter(res => item(res, 'cxr') && !item(res, 'cxr').opt).map(res => res.name));
  // echocardiography and BNP
  const valve = await one({ probs: ['Valvular heart disease — mild/moderate'], r: { proc: '__elevInt', invSx: ['Dyspnea — new or worsening'] } }), valveOk = await one({ probs: ['Severe valve dysfunction'], r: { proc: '__elevInt' }, p: { echo: 'Severe AS', echoAt: 90 } });
  check('Valve disease + symptoms + elevated-risk surgery → echo recommended (AHA/ACC 2026 COR 1, secondary source)', !!item(valve, 'echo') && !item(valve, 'echo').opt && hasSrc(valve, 'echo', /COR 1/) && item(valve, 'echo').rs.some(q => q.sec), item(valve, 'echo'));
  check('Valve disease, no symptoms, echo 3 months ago → no repeat echo; COR 3 note', !item(valveOk, 'echo') && valveOk.notes.some(n => n.src === 'AHA/ACC 2026 COR 3' && /echocardiography/i.test(n.t)), [keys(valveOk), valveOk.notes]);
  const valveEm = await one({ probs: ['Severe valve dysfunction'], r: { proc: '__elevInt', asaE: ['E'], invSx: ['Syncope'] } });
  check('Symptomatic valve disease, emergency surgery → echo must not delay surgery, and no "not recommended" note either', !item(valveEm, 'echo') && !valveEm.notes.some(n => /echocardiography/i.test(n.t)), [keys(valveEm), valveEm.notes]);
  const hfSt = await one({ probs: ['Heart failure — severely reduced EF (< 30%)'], r: { proc: '__elevInt' } }), hfDec = await one({ probs: ['Decompensated heart failure'], r: { proc: '__elevInt' } }), hfWorse = await one({ probs: ['Heart failure — EF > 40% (stable)'], r: { proc: '__elevInt', invSx: ['Dyspnea — new or worsening'] } });
  check('Stable heart failure with low EF → no echo', !item(hfSt, 'echo'), keys(hfSt));
  check('Decompensated heart failure → echo recommended (COR 1)', !!item(hfDec, 'echo') && !item(hfDec, 'echo').opt, item(hfDec, 'echo'));
  check('Known heart failure with worsening dyspnea → echo to consider (COR 2a)', !!item(hfWorse, 'echo') && item(hfWorse, 'echo').opt && hasSrc(hfWorse, 'echo', /COR 2a/), item(hfWorse, 'echo'));
  const bnp1 = await one({ probs: ['MI > 3 mo'], r: { proc: '__elevInt', mets: 'ge4' } }), bnp2 = await one({ probs: ['MI > 3 mo'], r: { proc: '__lowInt' } }), bnp3 = await one({ age: 70, r: { proc: '__elevInt' } }), bnp4 = await one({ age: 50, r: { proc: '__elevInt', mets: 'lt4' } });
  check('BNP: known CVD + elevated-risk surgery → consider (COR 2a) even with good functional capacity', !!item(bnp1, 'bnp') && item(bnp1, 'bnp').opt && srcOf(bnp1, 'bnp') === 'AHA/ACC 2026 COR 2a', item(bnp1, 'bnp'));
  check('BNP: not before low-risk surgery; yes at age ≥ 65; not for a 50-year-old without disease or symptoms', !item(bnp2, 'bnp') && !!item(bnp3, 'bnp') && !item(bnp4, 'bnp'), [keys(bnp2), keys(bnp3), keys(bnp4)]);
  // other rows
  const thy = await one({ probs: ['Hyperthyroid'], r: { proc: '__lowMinor' } }), uro = await one({ r: { proc: 'turp' } }), osa = await one({ r: { proc: '__lowMinor', stopbang: { s: 1, t: 1, o: 1, p: 0, b: 0, a: 0, n: 0, g: 0 } } });
  check('Thyroid disease → thyroid function to consider (Local rule)', !!item(thy, 'tft') && item(thy, 'tft').opt && srcOf(thy, 'tft') === 'Local rule', item(thy, 'tft'));
  check('Urologic procedure → urine microscopy/culture to consider, never required', !!item(uro, 'ua') && item(uro, 'ua').opt && /NICE NG45/.test(srcOf(uro, 'ua')), item(uro, 'ua'));
  check('STOP-BANG ≥ 3 → OSA work-up to consider [ESAIC 2018]', !!item(osa, 'osa') && item(osa, 'osa').opt && srcOf(osa, 'osa') === 'ESAIC 2018', item(osa, 'osa'));

  /* ================= 4. Scope of NICE NG45 / AHA ================= */
  const noNice = (res, label) => check(`${label} → no NICE grade × ASA reason; scope note shown`, !res.err && res.items.every(i => i.k === 'hba1c' || !/NICE NG45/.test(i.src)) && res.notes.some(n => /NICE NG45 does not cover/.test(n.t)), res.err || res.items.map(i => i.k + ':' + i.src));
  noNice(await one({ age: 8, probs: ['Asthma with exacerbation'], r: { proc: '__elevMajor' } }), 'Child of 8, major surgery');
  noNice(await one({ age: 16, r: { proc: '__elevMajor' } }), 'Age 16 (NICE NG45 is for > 16 y)');
  noNice(await one({ age: 30, p: { sex: 'F' }, probs: ['Pregnancy', 'Preeclampsia with severe features'], r: { proc: 'cesarean' } }), 'Pregnant woman, cesarean');
  noNice(await one({ age: 30, p: { sex: 'F' }, probs: ['Preeclampsia with severe features'], r: { proc: 'cesarean' } }), 'Cesarean without the Pregnancy tick');
  noNice(await one({ age: 60, probs: ['COPD'], r: { proc: 'craniotomy' } }), 'Craniotomy');
  noNice(await one({ age: 60, probs: ['COPD'], r: { proc: 'vats' } }), 'VATS');
  const card = await one({ age: 60, probs: ['Coronary artery disease / stent > 3 mo'], r: { proc: 'cardiac' } });
  noNice(card, 'Cardiac surgery');
  check('Cardiac surgery → no AHA/ACC (noncardiac surgery) reason either', card.items.every(i => !/AHA\/ACC/.test(i.src)), card.items.map(i => i.k + ':' + i.src));
  const a17 = await one({ age: 17, r: { proc: '__elevMajor' } });
  check('Age 17 is inside NICE NG45 → CBC for major surgery', !!item(a17, 'cbc') && /NICE NG45/.test(srcOf(a17, 'cbc')), keys(a17));

  /* ================= 5. Every item carries a source; renderer shows it ================= */
  const pools = [...all, ...r1, ...r2, maj, a3int, a2maj, ckd, dm, war, bl, valve, bnp1, thy, uro, osa, card, hf];
  const bad = pools.flatMap(res => (res.items || []).filter(i => !i.src || !i.rs.length || i.rs.some(q => !q.src) || i.why.some(s => !/\[[^\]]+\]$/.test(s)) || typeof i.opt !== 'boolean' || typeof i.have !== 'boolean').map(i => res.name + '/' + i.k));
  check('Every returned item has a source label, and every reason ends with its [source]', bad.length === 0, bad.slice(0, 5));
  const known = /^(RCAT 2021|NICE NG45|AHA\/ACC 2026 COR (1|2a|2b)|ASA 2012|ESAIC 2018|ESAIC 2025|Local rule)$/;
  const odd = [...new Set(pools.flatMap(res => (res.items || []).flatMap(i => i.rs.map(q => q.src))))].filter(s => !known.test(s));
  check('Source labels are the agreed set (AHA label is exactly "AHA/ACC 2026 …")', odd.length === 0, odd);
  const rcatOnly = [...new Set(pools.flatMap(res => (res.items || []).filter(i => i.rs.some(q => q.src === 'RCAT 2021')).map(i => i.k)))].sort();
  check('"RCAT 2021" appears only on coagulogram, LFT and the PFT referral', rcatOnly.every(k => ['coag', 'lft', 'pft'].includes(k)), rcatOnly);
  check('Renderer shows the source of each reason and the fixed "not routine" and anti-HIV lines', /\[NICE NG45\]/.test(a3int.html) && /Not routine in any patient/.test(a3int.html) && /Anti-HIV testing is voluntary/.test(a3int.html) && /Local rule/.test(bl.html), a3int.html.slice(0, 200));
  const th = await run([{ probs: ['COPD'], r: { proc: '__elevInt' } }, { age: 25, r: { proc: '__lowMinor' } }], 'th');
  check('Thai rendering: sources shown, healthy patient box, no "ขั้นต่ำ" wording', !th[0].err && /\[NICE NG45\]/.test(th[0].html) && /ไม่มีการตรวจที่มีข้อบ่งชี้/.test(th[1].html) && !/ขั้นต่ำ/.test(th[0].html + th[1].html), th[0].err);
  await run([], 'en');

  /* ================= 6. ASA floor ================= */
  const F = async s => (await one(s)).floor;
  const min = async s => { const r = await one(s); return r.err ? 'ERR ' + r.err : r.floor.min; };
  const W = { p: { sex: 'F' }, age: 30 };
  // 6a. obstetric rules without the "Pregnancy" tick (E16)
  check('Preeclampsia with severe features, no Pregnancy tick → ASA ≥ 3', await min({ ...W, probs: ['Preeclampsia with severe features'] }) === 3);
  check('Uterine rupture, no Pregnancy tick → ASA ≥ 5', await min({ ...W, probs: ['Uterine rupture'] }) === 5);
  check('Eclampsia, no Pregnancy tick → ASA ≥ 4', await min({ ...W, probs: ['Eclampsia'] }) === 4);
  check('Post-partum hemorrhage with instability (no longer pregnant) → ASA ≥ 4', await min({ ...W, probs: ['Peripartum hemorrhage with hemodynamic instability'] }) === 4);
  check('Peripartum cardiomyopathy alone → ASA ≥ 4', await min({ ...W, probs: ['Peripartum cardiomyopathy (EF < 40%)'] }) === 4);
  const cs = await F({ ...W, r: { proc: 'cesarean' } }), gw = await F({ ...W, r: { pregW: 30 } }), pt = await F({ ...W, probs: ['Pregnancy'] }), plac = await F({ ...W, probs: ['Placenta previa / accreta spectrum'] });
  check('Cesarean / gestational age / placenta previa without the tick → "Normal pregnancy" floor 2', [cs, gw, plac].every(f => f.min === 2 && f.why.some(w => w.ex === 'Normal pregnancy')), [cs, gw, plac]);
  check('Pregnancy ticked → floor 2 with a single pregnancy entry', pt.min === 2 && pt.why.length === 1, pt);
  check('Thrombophilia on anticoagulation: ASA ≥ 3 only in an obstetric patient', await min({ ...W, probs: ['Thrombophilia on anticoagulation'] }) === 1 && await min({ ...W, probs: ['Thrombophilia on anticoagulation'], r: { pregW: 20 } }) === 3);
  check('No obstetric item, not pregnant → floor 1', await min({ ...W }) === 1);
  // 6b. ex-smokers are not current smokers (E17)
  for (const s of ['เลิกแล้ว 2 ปี', '6 สัปดาห์', '6 weeks', 'หยุดมา 10 ปี', 'ex-smoker 5 y', 'quit 3 months ago', 'stopped in 2019', 'no longer smokes', 'ไม่สูบแล้ว 1 ปี', 'หยุดมายังไม่ถึง 1 ปี', 'not currently smoking, 2 y']) check(`Smoking yes, stopped for "${s}" → ex-smoker, no floor`, await min({ r: { smoking: 'yes', smokingStop: s } }) === 1);
  for (const s of ['', 'ยังสูบ', 'ยังใช้อยู่', 'ยังคงสูบ', 'still using', 'still smoking', 'ยังไม่เลิก', 'ไม่ได้หยุด', 'current', 'active smoker', 'เลิกไม่ได้']) { const f = await F({ r: { smoking: 'yes', smokingStop: s } }); check(`Smoking yes, "${s}" → current smoker, ASA ≥ 2`, f.min === 2 && f.why[0].ex === 'Current smoker' && f.why[0].local === false, f); }
  check('smokeStatus field: current → 2, ex → 1, never → 1', await min({ r: { smokeStatus: 'current' } }) === 2 && await min({ r: { smokeStatus: 'ex', smoking: 'yes' } }) === 1 && await min({ r: { smokeStatus: 'never' } }) === 1);
  check('Smoking does not set a floor in a child', await min({ age: 12, r: { smoking: 'yes' } }) === 1);
  const hs = await F({ probs: ['Heavy smoker'], r: { smoking: 'yes' } });
  check('"Heavy smoker" ticked → ASA ≥ 2, one entry only', hs.min === 2 && hs.why.length === 1 && hs.why[0].p === 'Heavy smoker', hs);
  // 6c. alcohol (E18)
  const al = await F({ r: { alcohol: 'yes', alcoholTxt: '1 beer a month' } });
  check('Alcohol "yes" alone → no floor (ASA I allows minimal alcohol use), with a prompt to record the level', al.min === 1 && al.warn.length === 1, al);
  check('alcoholLevel: none → 1, social → 2, dependence → 3', await min({ r: { alcohol: 'yes', alcoholLevel: 'none' } }) === 1 && await min({ r: { alcohol: 'yes', alcoholLevel: 'social' } }) === 2 && await min({ r: { alcohol: 'yes', alcoholLevel: 'dep' } }) === 3);
  const al2 = await F({ probs: ['Social alcohol drinker'], r: { alcohol: 'yes', alcoholLevel: 'social' } }), al3 = await F({ probs: ['Alcohol dependence/abuse'], r: { alcohol: 'yes', alcoholLevel: 'dep' } });
  check('Alcohol level + the same ROS item → no duplicate entry', al2.min === 2 && al2.why.length === 1 && al3.min === 3 && al3.why.length === 1, [al2, al3]);
  check('Alcohol sets no automatic floor in a child', await min({ age: 15, r: { alcohol: 'yes', alcoholLevel: 'social' } }) === 1);
  // 6d. measured BMI (E19)
  const bmi = (bw, ht, probs, age) => F({ age, probs: probs || [], r: { bw, ht } });
  const b1 = await bmi(107.5, 160, ['Obesity (BMI 30–39.9)']);
  check('Obesity (30–39.9) ticked but measured BMI 42 → ASA ≥ 3, with a mismatch warning', b1.min === 3 && b1.warn.length === 1 && b1.why[0].ex === 'Morbid obesity (BMI ≥ 40)', b1);
  const b2 = await bmi(89.6, 160), b3 = await bmi(76.8, 160), b4 = await bmi(84.5, 160, ['Morbid obesity (BMI ≥ 40)']), b5 = await bmi(89.6, 160, ['Obesity (BMI 30–39.9)']), b6 = await bmi(64, 160, ['Obesity (BMI 30–39.9)']);
  check('No chip, BMI 35 → ASA ≥ 2; BMI exactly 30.0 → no floor (ASA: 30 < BMI < 40)', b2.min === 2 && b2.why[0].ex === 'Obesity (30 < BMI < 40)' && b3.min === 1, [b2, b3]);
  check('Morbid obesity ticked, measured BMI 33 → keeps the higher (3) and warns', b4.min === 3 && b4.warn.length === 1, b4);
  check('Chip and measurement agree → one entry, no warning', b5.min === 2 && b5.why.length === 1 && b5.warn.length === 0, b5);
  check('Obesity ticked, measured BMI 25 → floor from the chip, mismatch warning', b6.min === 2 && b6.warn.length === 1, b6);
  check('Children: BMI is not computed (growth charts needed)', (await bmi(107.5, 160, [], 12)).min === 1);
  // 6e. rows moved to the right class or population (E20–E22)
  const K = { age: 8 };
  check('Pediatric OSA/OHS → ASA ≥ 2 (mild/moderate OSA); Severe OSA → 3; adult OSA → no ASA example', await min({ ...K, probs: ['OSA/OHS'] }) === 2 && await min({ ...K, probs: ['Severe OSA'] }) === 3 && await min({ probs: ['OSA/OHS'] }) === 1 && await min({ probs: ['Severe OSA'] }) === 1);
  check('Heart failure in a child: any stable HF → 4, decompensated → 5', await min({ ...K, probs: ['Heart failure — EF > 40% (stable)'] }) === 4 && await min({ ...K, probs: ['Heart failure — moderately reduced EF (30–40%)'] }) === 4 && await min({ ...K, probs: ['Heart failure — severely reduced EF (< 30%)'] }) === 4 && await min({ ...K, probs: ['Decompensated heart failure'] }) === 5);
  check('Heart failure in an adult: EF > 40% → no example, moderate → 3, severe → 4', await min({ probs: ['Heart failure — EF > 40% (stable)'] }) === 1 && await min({ probs: ['Heart failure — moderately reduced EF (30–40%)'] }) === 3 && await min({ probs: ['Heart failure — severely reduced EF (< 30%)'] }) === 4);
  const dA = await F({ probs: ['Decompensated heart failure'] }), dO = await F({ ...W, probs: ['Decompensated heart failure', 'Pregnancy'] });
  check('Decompensated heart failure, adult → 4 flagged local; in pregnancy → 4 as the ASA obstetric example', fl({ floor: dA }, 'Decompensated heart failure').local === true && dA.min === 4 && fl({ floor: dO }, 'Decompensated heart failure').local === false && dO.min === 4, [dA, dO]);
  check('Uncorrected congenital heart disease: child 3, pregnant woman 4, other adults no example', await min({ ...K, probs: ['Congenital heart disease — unrepaired, stable'] }) === 3 && await min({ ...W, probs: ['Congenital heart disease — unrepaired, stable'], r: { pregW: 28 } }) === 4 && await min({ probs: ['Congenital heart disease — unrepaired, stable'] }) === 1);
  const cied = (type, age) => F({ age, probs: ['Presence of CIED'], r: type ? { ciedType: type } : {} });
  const c1 = await cied('Pacemaker (single/dual chamber)'), c2 = await cied('Transvenous ICD'), c3 = await cied('CRT-D', 10), c4 = await cied('Leadless pacemaker', 10), c5 = await cied('Implantable loop recorder'), c6 = await cied(''), c7 = await cied('CRT-P'), c8 = await cied('Subcutaneous ICD', 10);
  check('CIED: adult pacemaker / CRT-P → 3 (ASA example)', [c1, c7].every(f => f.min === 3 && f.why[0].local === false && f.why[0].ex === 'Implanted pacemaker'), [c1, c7]);
  check('CIED: adult ICD → 3 flagged local (asaMin stays 1: no ASA example behind it)', c2.min === 3 && c2.why[0].local === true && c2.asaMin === 1 && c1.asaMin === 3, c2);
  check('CIED: child with ICD / CRT-D → 4 (ASA example)', [c3, c8].every(f => f.min === 4 && f.why[0].local === false), [c3, c8]);
  check('CIED: child with pacemaker → 3 flagged local; loop recorder → no floor; type not recorded → 3 flagged local', c4.min === 3 && c4.why[0].local === true && c5.min === 1 && c6.min === 3 && c6.why[0].local === true, [c4, c5, c6]);
  // 6f. ASA examples that were missing (E23)
  for (const [p, m] of [['Epilepsy — well controlled', 2], ['Diabetes — well controlled', 2], ['Cancer in remission', 2], ['Autism with mild limitations', 2], ['Abnormal BMI percentile for age', 2], ['Arrhythmia — well controlled', 2], ['Asthma — well controlled', 2], ['Morbid obesity (BMI ≥ 40)', 3], ['Malnutrition', 3], ['Kidney transplant', 3], ['Post organ transplantation', 3]]) { const f = await F({ ...K, probs: [p] }); check(`Pediatric example: ${p} → ASA ≥ ${m}, not flagged local`, f.min === m && f.why[0].local === false, f); }
  const inf = await F({ days: 20 }), inf2 = await F({ days: 60 });
  check('Infant younger than 6 weeks → ASA ≥ 3; at 2 months → no age rule', inf.min === 3 && /6 weeks/.test(inf.why[0].ex) && inf2.min === 1, [inf, inf2]);
  // 6g. app rules carry local: true (E24)
  for (const [p, age, m] of [['Active hepatitis', 8, 3], ['Alcohol dependence/abuse', 8, 3], ['MI > 3 mo', 8, 3], ['MI < 3 mo', 8, 4], ['CVA/TIA > 3 mo', 8, 3], ['ESRD — on regular dialysis', 8, 3], ['ESRD — not on regular dialysis', 8, 4], ['Ruptured aortic aneurysm', 8, 5], ['Mild lung disease', 8, 2], ['Chronic kidney disease (not on dialysis)', 8, 3], ['Potential difficult airway', 8, 3], ['Congenital heart disease — repaired', 8, 2],
    ['On peritoneal dialysis', 40, 3], ['On irregular/continuous hemodialysis', 40, 4], ['Septic shock', 40, 4], ['ARDS', 40, 4], ['Asthma — well controlled', 40, 2], ['Decompensated heart failure', 40, 4]]) { const f = await F({ age, probs: [p] }); check(`App rule flagged local: ${p} (age ${age}) → ASA ≥ ${m}`, f.min === m && f.why[0].local === true && !!f.why[0].ex, f); }
  for (const [p, m] of [['Eclampsia', 4], ['Peripartum hemorrhage with hemodynamic instability', 4]]) { const f = await F({ ...W, probs: [p] }); check(`App rule flagged local: ${p} → ASA ≥ ${m}`, f.min === m && fl({ floor: f }, p).local === true, f); }
  for (const [p, age, m] of [['Active hepatitis', 40, 3], ['MI < 3 mo', 40, 4], ['Ruptured aortic aneurysm', 40, 5], ['Sepsis', 8, 4], ['Shock', 40, 4], ['History of difficult airway', 8, 3], ['Hypertension — well controlled', 40, 2], ['COPD', 40, 3], ['Brain death — organ donor', 40, 6]]) { const f = await F({ age, probs: [p] }); check(`ASA example not flagged: ${p} (age ${age}) → ASA ≥ ${m}`, f.min === m && f.why[0].local === false, f); }
  check('Adult-only examples set no floor in children where the report gives none (hypertension, COPD)', await min({ ...K, probs: ['Hypertension — poorly controlled', 'COPD'] }) === 1);
  // 6h. rule table
  const ros = new Set(lists.ros);
  const missing = [...new Set(lists.rules.filter(x => !ros.has(x.p)).map(x => x.p))];
  check(`Every ASA_RULES problem (${lists.rules.length} rows) exists in LISTS.ros`, missing.length === 0, missing);
  check('ASA_RULES rows have the agreed shape { p, min, g, ex, local }', lists.rules.every(x => ['a', 'p', 'o', '*'].includes(x.g) && x.min >= 2 && x.min <= 6 && typeof x.ex === 'string' && x.ex && typeof x.local === 'boolean'), lists.rules.filter(x => !(typeof x.ex === 'string' && x.ex && typeof x.local === 'boolean')).slice(0, 3));
  check('ASA_RULES has app rules flagged local and ASA examples not flagged', lists.rules.filter(x => x.local).length >= 20 && lists.rules.filter(x => !x.local).length >= 80, [lists.rules.filter(x => x.local).length, lists.rules.length]);
  check('LISTS.ros has no duplicate strings; the new strings are present', new Set(lists.ros).size === lists.ros.length && ['Severe OSA', 'Cancer in remission', 'Autism with mild limitations', 'Abnormal BMI percentile for age', 'Arrhythmia — well controlled'].every(x => ros.has(x)), lists.ros.filter((x, i) => lists.ros.indexOf(x) !== i));
  for (const x of ['OSA/OHS', 'Heavy smoker', 'Gestational diabetes — insulin / complicated', 'Preeclampsia without severe features', 'Presence of CIED', 'Hypertension — well controlled']) check(`Existing ROS string kept: ${x}`, ros.has(x));

  /* ================= 7. Mock cases ================= */
  const mock = await t.page.evaluate(() => {
    const A = window.AnesEMR, kb = A.kb, db = A.state.db;
    return db.cases.map(c => { const p = db.P[c.pid]; try { const f = kb.asaFloor(c.preop, p); const inv = kb.invRequired(c.preop, { p, c }); kb.invReqHTML(c.preop, { p, c }); return { id: c.id, asa: c.preop.asa, signed: !!(c.sign && c.sign.preop), min: f.min, n: inv.length, noSrc: inv.filter(i => !i.src).length, npo: c.preop.npo }; } catch (e) { return { id: c.id, err: String(e && e.stack || e) }; } });
  });
  check(`All ${mock.length} mock cases compute a floor and a test list without error`, mock.length > 0 && mock.every(m => !m.err && m.noSrc === 0), mock.filter(m => m.err || m.noSrc));
  const below = mock.filter(m => m.signed && m.asa && +m.asa < m.min);
  check('No signed mock case has an ASA class below its floor', below.length === 0, below);
  check('Mock NPO values are still valid options', mock.every(m => m.npo == null || ['rcat', 'amn', 'other'].includes(m.npo)), mock.map(m => m.npo));

  /* ================= 8. Fasting section ================= */
  const prep = await t.page.evaluate(() => {
    const A = window.AnesEMR, kb = A.kb, sec = id => kb.SCHEMA.preop.sections.find(s => s.id === id), flat = fs => fs.flatMap(f => [f, ...(f.f && Array.isArray(f.f) ? flat(f.f) : []), ...(f.d ? flat(f.d) : [])]);
    const P = flat(sec('prep').f), I = flat(sec('inv').f), npo = P.find(f => f.k === 'npo'), calc = P.find(f => f.k === 'npoCalc'), adv = P.find(f => f.k === 'npoAdvice'), note = P.find(f => f.t === 'note');
    const p = { sex: 'M', dob: '1980-01-01', labs: {}, meds: [] }, c = { date: '2026-11-12', start: '10:00', intra: {} }, ctx = { p, c };
    const glp = Object.values(kb.DRUG).find(d => /GLP-1/.test(d.c));
    const txt = h => h.replace(/<[^>]+>/g, ' ');
    return {
      opts: npo.o.map(o => o.v), req: P.filter(f => f.req).map(f => f.k), invReq: I.filter(f => f.req).map(f => f.k), keys: P.filter(f => f.k).map(f => f.k), invKeys: I.filter(f => f.k).map(f => f.k),
      guideTh: note.l.th, guideEn: note.l.en, invTitle: sec('inv').title, invIntro: sec('inv').intro, invCalc: I.find(f => f.k === 'invReq').l,
      dflt: npo.get({}, ctx), dfltDm: npo.get({ ros_endo: ['Diabetes — well controlled'] }, ctx), dfltEm: npo.get({ asaE: ['E'] }, ctx), dfltKeep: npo.get({ npo: 'amn', asaE: ['E'] }, ctx), dfltGlp: glp ? npo.get({ meds: [{ g: glp.g }] }, ctx) : '',
      short: txt(calc.f({ npoSolidT: '05:00', npoSolidType: 'light', npoClearT: '09:00' }, ctx)), ok: txt(calc.f({ npoSolidT: '02:00', npoSolidType: 'light', npoClearT: '07:30' }, ctx)), long: txt(calc.f({ npoSolidD: '2026-11-11', npoSolidT: '20:00', npoSolidType: 'heavy', npoClearD: '2026-11-11', npoClearT: '22:00' }, ctx)),
      glpCalc: glp ? txt(calc.f({ meds: [{ g: glp.g }], npoSolidD: '2026-11-11', npoSolidT: '20:00', npoSolidType: 'light', npoClearT: '07:00' }, ctx)) : '', glpAdv: glp ? txt(adv.f({ meds: [{ g: glp.g }] }, ctx)) : '', glpName: glp ? glp.g : '',
      advPlain: txt(adv.f({}, ctx)), advRisk: txt(adv.f({ ros_gi: ['GERD'], asaE: ['E'] }, ctx)), advKid: txt(adv.f({}, { p: { sex: 'M', dob: '2020-01-01' }, c }))
    };
  });
  check('NPO options: existing values amn and other kept, rcat added', ['amn', 'other', 'rcat'].every(v => prep.opts.includes(v)), prep.opts);
  check('No new required fields in the preparation and test sections', prep.req.join() === 'npo' && prep.invReq.length === 0, [prep.req, prep.invReq]);
  check('"Per RCAT" is the default for a patient inside the guideline scope only', prep.dflt === 'rcat' && prep.dfltDm === '' && prep.dfltEm === '' && prep.dfltKeep === 'amn' && (!prep.glpName || prep.dfltGlp === ''), [prep.dflt, prep.dfltDm, prep.dfltEm, prep.dfltKeep, prep.dfltGlp]);
  check('"AMN" option no longer means nothing by mouth after midnight', /clear fluids until 2 h/.test(await t.page.evaluate(() => { const f = window.AnesEMR.kb.SCHEMA.preop.sections.find(s => s.id === 'prep').f.find(x => x.k === 'npo'); return f.o.find(o => o.v === 'amn').en; })));
  check('Fasting guide cites the RCAT fasting guideline with its scope, 2-4-6-6-8 h and gum', /RCAT 2021/.test(prep.guideEn) && /healthy patients of any age/.test(prep.guideEn) && /chewing gum/i.test(prep.guideEn) && /Breast milk<\/td><td>4 h/.test(prep.guideEn) && /Heavy meal[^<]*<\/td><td>8 h/.test(prep.guideEn) && /Outside the scope/.test(prep.guideEn), prep.guideEn.slice(0, 120));
  check('Fasting guide (Thai) has the same content', /ราชวิทยาลัยวิสัญญีแพทย์ฯ 2564/.test(prep.guideTh) && /หมากฝรั่ง/.test(prep.guideTh) && /นมแม่<\/td><td>4 ชม\./.test(prep.guideTh) && /ไม่ครอบคลุม/.test(prep.guideTh), prep.guideTh.slice(0, 120));
  check('Other guidance is shown as a difference (ESAIC 2022 children 1 h; ASA 2023; consensus 2026)', /Other guidance that differs/.test(prep.guideEn) && /ESAIC 2022 \(children\) — clear fluids 1 h/.test(prep.guideEn) && /ASA 2023/.test(prep.guideEn) && /consensus 2026/i.test(prep.guideEn) && /secondary summary/.test(prep.guideEn));
  check('GLP-1 note: RCAT has no position; Siriraj stops clear liquids at 4 h (sugary drinks 8 h), no solids 24 h', /RCAT has no position/.test(prep.guideEn) && /Siriraj Hospital \(announcement 6\/2569, 30 Jun 2026\)/.test(prep.guideEn) && /other clear liquids until 4 h/.test(prep.guideEn) && /24 h/.test(prep.guideEn) && /ศิริราช/.test(prep.guideTh));
  check('GLP-1 user: patient-specific warning names the drug and the Siriraj rule', !prep.glpName || (prep.glpAdv.includes(prep.glpName) && /Siriraj/.test(prep.glpAdv) && /4 h/.test(prep.glpAdv) && /RCAT has no position/.test(prep.glpAdv)), prep.glpAdv);
  check('Patient-specific points: none → table applies; GERD + emergency → outside the scope; child → pediatric note', /table applies/.test(prep.advPlain) && /Outside the scope/.test(prep.advRisk) && /GERD/.test(prep.advRisk) && /Emergency surgery/.test(prep.advRisk) && /same times at every age/.test(prep.advKid) && /ESAIC 2022/.test(prep.advKid), [prep.advPlain, prep.advRisk, prep.advKid]);
  check('Recorded fasting times: too short is flagged against the minimum', /Food \/ milk 5:00 h — less than the 6 h minimum/.test(prep.short) && /Clear fluids 1:00 h — less than the 2 h minimum/.test(prep.short), prep.short);
  check('Recorded fasting times: adequate is not flagged; clear-fluid fast > 6 h is "prolonged fasting"', /Food \/ milk 8:00 h/.test(prep.ok) && !/less than/.test(prep.ok) && /Clear fluids 2:30 h/.test(prep.ok) && /Food \/ milk 14:00 h/.test(prep.long) && /Clear fluids 12:00 h — more than 6 h/.test(prep.long), [prep.ok, prep.long]);
  check('Recorded fasting times, GLP-1 user: under 24 h without solids is flagged with the Siriraj rule', !prep.glpName || (/less than the 24 h/.test(prep.glpCalc) && /less than the 4 h/.test(prep.glpCalc)), prep.glpCalc);
  check('Fasting record fields exist (times, type, carbohydrate drink, gum, risk factors, decision)', ['npoSolidT', 'npoSolidType', 'npoClearT', 'npoCarb', 'npoGum', 'npoRisk', 'npoDecision', 'npoVerified'].every(k => prep.keys.includes(k)), prep.keys);
  check('Test section: nothing is called an RCAT minimum table; intro says what RCAT 2021 does specify', !/minimum/i.test(prep.invIntro.en + prep.invTitle.en + prep.invCalc.en) && !/ขั้นต่ำ/.test(prep.invIntro.th + prep.invTitle.th + prep.invCalc.th) && /names only a coagulogram for a bleeding history and LFT for jaundice/.test(prep.invIntro.en) && /AHA\/ACC 2026/.test(prep.invIntro.en) && !/AHA\/ACC 2024/.test(prep.invIntro.en), prep.invIntro.en);
  check('Test section has the symptom, bleeding-history and pregnancy-status questions', ['invSx', 'invBleed', 'invPregAsked', 'invPregConsent'].every(k => prep.invKeys.includes(k)), prep.invKeys);

  /* ================= 9. Sources for the reference page ================= */
  const srcText = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'kb-inv.js'), 'utf8');
  const m = srcText.match(/const SOURCES_RCAT = (\[[\s\S]*?\n\]);/);
  let sources = [];
  try { sources = m ? new Function('return ' + m[1])() : []; } catch (e) { sources = []; }
  check('SOURCES_RCAT is exported as an array of plain-text citations', Array.isArray(sources) && sources.length >= 15 && sources.every(s => typeof s === 'string' && !/[<>]/.test(s)), sources.length);
  check('Every SOURCES_RCAT citation is at most 300 characters', sources.every(s => s.length <= 300), sources.filter(s => s.length > 300).map(s => s.length + ': ' + s.slice(0, 50)));
  check('SOURCES_RCAT starts with the RCAT documents (Thai title, year, journal)', sources.slice(0, 7).every(s => /^ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย/.test(s) && /Thai J Anesthesiol 20\d\d;/.test(s) && /\(25\d\d\)/.test(s)), sources.slice(0, 7).map(s => s.slice(0, 60)));
  check('SOURCES_RCAT then lists the international sources for tests, fasting and ASA', [/NG45/, /10\.1161\/CIR\.0000000000001472/, /Practice Advisory for Preanesthesia Evaluation/, /ESAIC guidelines/, /2023 ASA Practice Guidelines for Preoperative Fasting/, /Pre-operative fasting in children/, /anae\.70130/, /ASA Physical Status Classification System/].every(re => sources.slice(7).some(s => re.test(s))), sources.slice(7).map(s => s.slice(0, 40)));
  const exposed = await t.page.evaluate(() => window.AnesEMR.kb.SOURCES_RCAT || null);
  if (exposed) check('SOURCES_RCAT exposed by the app matches the source file', JSON.stringify(exposed) === JSON.stringify(sources));

  await t.done();
})();
