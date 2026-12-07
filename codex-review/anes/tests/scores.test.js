/* Agent F — scores, monitoring / airway / PACU / post-op prompts and complication lists.
   Run: python3 build.py && node tests/scores.test.js

   BASE is a snapshot recorded from the v2 bundle on 12 Nov 2026, before any v3 change: required field keys, every field key,
   option values written inline in the form files, score shapes, complication lists and the "missing required" list of every
   signed mock phase. Keys of sections owned by other agents (CIED, cardiovascular, investigations, preparation, RCRI) and
   option lists that come from src/lists.js are left out, so this file checks only what the form files themselves define. */
const { open } = require('./harness');
const fs = require('fs'), path = require('path');
const BASE = {"req":{"preop":["serviceTime","consent","services","preDx","op","proc","asa","lmpY","pregW","expDA","plan"],"intra":["anesStart","anesEnd","postDx","opDone","asaI","position","site","mainTech","da","providers","comp"],"pacu":["arrive","handFrom","comp","dcTime","dest","dcBy"],"postop":["vDate","vTime","vType","visitor","comps","outcome"],"consultReq":["surgeon","phone","service","urgency","dx","op","proc","reason","q"],"consultRep":["responder","asa","aw","fit","answer"],"pac":["checked","edu","ready"],"wardReq":["type","reason"],"wardRep":["arrive","responder","assess","recs"],"apsRound":["nrsR","sed","rr","plan"],"chronic":["cc","type","dx"]},"keys":{"preop":["or","ward","serviceTime","consent","services","preDx","op","proc","grade","procInfo","problems","asa","asaE","clinical","allergyAdd","allergies","prevAdd","prevList","famHx","famHxTxt","alcohol","alcoholTxt","smoking","smokingTxt","smokingStop","herbal","herbalTxt","herbalStop","substance","substanceStop","meds","medSum","ros_neuro","ros_cvs","ros_resp","ros_gi","ros_renal","ros_heme","ros_endo","ros_rheum","ros_msk","ros_ob","lmpD","lmpM","lmpY","meno","pregW","pregD","ros_id","ros_other","bt","sbp","dbp","mapc","maprange","hr","rr","spo2","bw","ht","bmi","wref","artAirway","artAirwayTxt","dental","dentalTxt","teeth","mallampati","iig","ulbt","tmd","neck","awpred","expDA","ga","gaTxt","neuro","gcsE","gcsV","gcsM","gcs","mpLU","mpRU","mpLL","mpRL","sensory","sensoryTxt","neuroTxt","heart","heartTxt","lungs","lungsTxt","abd","abdTxt","ext","extTxt","othEx","othExTxt","stopbang","apfel","prospect","eras","plan","tech","pain","planNote","riskDiscussed"],"intra":["anesStart","anesEnd","anesDur","opStart","opEnd","opDur","postDx","opDone","asaI","asaEI","position","site","mainTech","tech","techNote","awDevice","awSize","awDepth","laryngo","attempts","cl","da","daVent","daVentDev","daIntub","daIntubDev","daBy","providers","agents","cryst","colloid","blood","bloodDetail","ebl","urine","amnio","ascites","bal","mabl","monitors","whoIn","whoTime","whoOut","comp","comps","note"],"pacu":["arrive","handFrom","handover","awArr","o2","conscious","obs","aldrete","padss","bromage","sensLevel","ponv","shiver","warming","meds","ivIn","urineOut","drainOut","comp","comps","ready","dcTime","los","dest","unplannedICU","dcBy","recvNurse","dcNote"],"postop":["vDate","vTime","pod","vType","notReason","visitor","nrsRest","nrsMove","painSat","painMod","comps","pdph","compSev","brice1","brice2","brice3","brice4","brice5","sat","satNote","unplanned","outcome","planTxt"],"consultReq":["surgeon","phone","service","loc","urgency","dx","op","proc","side","approach","dur","tDate","ebl","pos","setting","sRisk","comorbid","bw","ht","fc","meds","allergy","allergyTxt","prevProb","prevProbTxt","uri","smoke","invDone","invTxt","consDone","reason","q"],"consultRep":["recvAt","responder","supervisor","mode","auto","asa","asaE","aw","fc","stopbang","cfs","issues","fit","fitTxt","addInv","addCons","medRec","npo","npoTxt","bloodRec","icuPlan","tech","techs","painPlan","equip","risksTold","answer","fu"],"pac":["checked","stopbang","ods","odsPt","odsSx","odsSoc","odsOK","optim","refer","edu","ready","pendTxt","nextAppt"],"wardReq":["type","reason","antico","anticoTxt","plt","inr","consentDone"],"wardRep":["arrive","responder","rt","assess","proc","procType","procSite","us","attempts","device","procComp","cxr","recs","fu"],"apsRound":["nrsR","nrsM","sed","rr","spo2","sbp","dbp","alert","use","se","bromage","site","plan","note"],"chronic":["cc","regions","dur","onset","chars","worst","least","avg","now","bpi","dn4","q2","type","dx","inter","procDate","nonph","goal","fuDate"]},"opts":{"preop":{"asaE":["E"],"allergies#cols":["agent","reaction"],"prevList#cols":["op","date","anes","comp"],"substance":["Kratom","Cannabis"],"meds#cols":["g","s","q","f","r","last","ins","adv"],"meno":["menopause"],"dental":["Denture","Possible dental damage"],"mallampati":["1","2","3","4"],"iig":["ge3","lt3"],"ulbt":["1","2","3"],"tmd":["ge6","lt6"],"neck":["normal","limited"],"expDA":["no","yes"],"ga":["normal","abnormal"],"neuro":["normal","abnormal"],"gcsE":["1","2","3","4"],"gcsV":["1","2","3","4","5","NT"],"gcsM":["1","2","3","4","5","6"],"mpLU":["0","1","2","3","4","5"],"mpRU":["0","1","2","3","4","5"],"mpLL":["0","1","2","3","4","5"],"mpRL":["0","1","2","3","4","5"],"sensory":["normal","abnormal"],"heart":["normal","abnormal"],"lungs":["normal","abnormal"],"abd":["normal","abnormal"],"ext":["normal","abnormal"],"othEx":["normal","abnormal"],"stopbang#items":["s","t","o","p","b","a","n","g"],"apfel#items":["f","ns","h","op"],"riskDiscussed":["no","yes"]},"intra":{"asaEI":["E"],"cl":["1","2a","2b","3a","3b","4"],"da":["no","yes"],"providers#cols":["name","role","start","end"],"agents#cols":["drug","amt"],"comps#cols":["name","time","sev","mgmt"]},"pacu":{"handover":["Identity & procedure","Anesthetic technique","Intra-op events","Allergy & drugs given","Fluid / blood balance","Analgesia plan","Specific concerns"],"awArr":["none","oral","lma","ett"],"o2":["ra","cannula","mask","bag","tpiece","vent"],"conscious":["awake","drowsy","pain","none"],"obs#cols":["t","sbp","dbp","hr","rr","spo2","temp","pain","sed","ald"],"aldrete#items":["act","resp","circ","cons","spo2"],"padss#items":["vs","act","nv","pain","bleed"],"bromage":["0","1","2","3"],"ponv":["none","nausea","vomit"],"shiver":["none","mild","mod","severe"],"warming":["Forced-air warmer","Warm blanket","Fluid warmer"],"meds#cols":["t","drug","dose","route"],"comps#cols":["name","time","sev","mgmt"],"dest":["ward","icu","hdu","home","other"],"unplannedICU":["no","yes"]},"postop":{"vType":["bedside","phone","not"],"painSat":["good","fair","poor"],"sat":["1","2","3","4","5"],"unplanned":["Unplanned ICU admission","Reintubation","Cardiac arrest","Unplanned return to OR","Unplanned admission after ODS","Death"],"outcome":["close","fu","aps","refer"]},"consultReq":{"side":["left","right","bilat","na"],"approach":["open","lap","robot","endo","perc"],"ebl":["<500","500-1000",">1000"],"setting":["ods","inpatient"],"sRisk":["low","intermediate","high"],"fc":["ge4","lt4","unk"],"meds#cols":["g","s","q","f","r","last","ins","adv"],"reason":["High-risk pre-anesthetic evaluation","Airway concern","Optimization advice","Peri-operative medication management","ICU / HDU planning","Regional anesthesia / analgesia plan"]},"consultRep":{"mode":["pac","ward","chart"],"asaE":["E"],"aw":["normal","difficult"],"fc":["ge4","lt4","unk"],"stopbang#items":["s","t","o","p","b","a","n","g"],"cfs":["1","2","3","4","5","6","7","8","9"],"fit":["fit","cond","opt","mdt"],"medRec#cols":["g","s","q","f","r","last","ins","adv"],"npo":["amn","rcat","other"],"icuPlan":["none","hdu","icu","vent"],"equip":["Video laryngoscope","Flexible bronchoscope","Awake intubation set-up","Ultrasound","Invasive monitoring","Cell saver","Active warming","ECMO standby"],"risksTold":["no","yes"],"fu":["pac","dos","none"]},"pac":{"checked":["Functional capacity","Previous anesthesia & problems","Medications, herbs & supplements","Allergy","Family history (MH)","Comorbidities & control","ASA physical status","STOP-BANG","Airway","Cardiovascular risk","Recent URI"],"stopbang#items":["s","t","o","p","b","a","n","g"],"ods":["no","yes"],"odsPt":["ASA 1, or ASA 2 well controlled (BP < 180/110)","No high risk of difficult airway / aspiration / OSA","No anesthetic allergy, no family history of MH","Ex-preterm infant > 60 weeks post-conception (if applicable)"],"odsSx":["Minimal expected blood loss","Pain controllable with oral analgesics"],"odsSoc":["Responsible adult caregiver for 24 h","Understands instructions","Lives within reach of a hospital","Has a contact telephone"],"optim":["Stop smoking 4–8 weeks","Stop alcohol 2–8 weeks","Diabetes control","Blood pressure control","COPD / asthma control","Correct anemia","Correct electrolytes"],"refer":["BP > 180/110 mmHg","Heart murmur","Abnormal breath sounds","Altered consciousness","Abnormal Hct / platelet / ECG / CXR","Poor functional status or uncontrolled disease"],"edu":["NPO instructions (written)","Medication instructions","Caregiver for 24 h (ODS)","No driving / machinery for 24 h","Pain management at home","Warning signs to return","Hospital & PAC phone numbers"],"ready":["ready","pending","postpone","refer"]},"wardReq":{"consentDone":["no","yes"]},"wardRep":{"us":["no","yes"],"procComp":["None","Arterial puncture","Hematoma","Pneumothorax","Failed","Arrhythmia","Other"],"cxr":["no","yes"],"fu":["none","fu","aps","or"]},"apsRound":{"sed":["0","1","2","3","S"],"bromage":["0","1","2","3"],"site":["clean","red","leak","out","na"],"plan":["continue","adjust","stop","remove"]},"chronic":{"onset":["sudden","gradual","post"],"bpi#items":["ga","mood","walk","work","rel","sleep","joy"],"dn4#items":["burn","cold","shock","ting","pin","numb","itch","htouch","hpin","brush"],"q2#items":["q1","q2"],"type":["nociceptive","neuropathic","nociplastic","mixed","cancer"],"nonph":["Physiotherapy","Psychology / CBT","Exercise program","Mirror therapy / graded motor imagery","TENS","Palliative care team"]}},"scores":{"stopbang":{"k":"stopbang","max":8,"items":[{"k":"s","p":[0,1]},{"k":"t","p":[0,1]},{"k":"o","p":[0,1]},{"k":"p","p":[0,1]},{"k":"b","p":[0,1]},{"k":"a","p":[0,1]},{"k":"n","p":[0,1]},{"k":"g","p":[0,1]}]},"apfel":{"k":"apfel","max":4,"items":[{"k":"f","p":[0,1]},{"k":"ns","p":[0,1]},{"k":"h","p":[0,1]},{"k":"op","p":[0,1]}]},"aldrete":{"k":"aldrete","max":10,"items":[{"k":"act","p":[2,1,0]},{"k":"resp","p":[2,1,0]},{"k":"circ","p":[2,1,0]},{"k":"cons","p":[2,1,0]},{"k":"spo2","p":[2,1,0]}]},"padss":{"k":"padss","max":10,"items":[{"k":"vs","p":[2,1,0]},{"k":"act","p":[2,1,0]},{"k":"nv","p":[2,1,0]},{"k":"pain","p":[2,1,0]},{"k":"bleed","p":[2,1,0]}]},"dn4":{"k":"dn4","max":10,"items":[{"k":"burn","p":[0,1]},{"k":"cold","p":[0,1]},{"k":"shock","p":[0,1]},{"k":"ting","p":[0,1]},{"k":"pin","p":[0,1]},{"k":"numb","p":[0,1]},{"k":"itch","p":[0,1]},{"k":"htouch","p":[0,1]},{"k":"hpin","p":[0,1]},{"k":"brush","p":[0,1]}]},"q2":{"k":"q2","max":2,"items":[{"k":"q1","p":[0,1]},{"k":"q2","p":[0,1]}]}},"comps":{"complications":["Desaturation (SpO₂ < 90%)","Difficult mask ventilation","Difficult intubation","Failed intubation / CICO","Esophageal intubation","Endobronchial intubation","Unplanned reintubation","Accidental extubation","Laryngospasm","Bronchospasm","Suspected pulmonary aspiration","Airway fire","Negative-pressure pulmonary edema","Pneumothorax","Hypercapnia","Residual neuromuscular blockade","Hypotension requiring treatment","Severe hypertension","Bradycardia","Tachyarrhythmia","New atrial fibrillation","Ventricular arrhythmia","Myocardial ischemia","Cardiac arrest","Pulmonary embolism","Venous air embolism","Massive blood loss","Bone cement implantation syndrome","Failed / inadequate RA","High / total spinal block","LAST (local anesthetic systemic toxicity)","Accidental dural puncture","Vascular puncture","Nerve injury","Epidural hematoma (suspected)","Drug error","Anaphylaxis / allergic reaction","Transfusion reaction / blood mismatch","TRALI / TACO","Suspected malignant hyperthermia","Hyperkalemia","Hypoglycemia","Hyperglycemia > 180 mg/dL","Awareness","Delayed emergence","Emergence delirium","Coma / CVA / convulsion","Postoperative visual loss","Hypothermia (< 36 °C)","Hyperthermia","Dental injury","Corneal abrasion","Pressure injury","Positioning nerve injury","Burn (diathermy/warmer)","IV infiltration / extravasation","Equipment malfunction","Wrong site / wrong patient","Unplanned ICU admission","Death"],"pacuComplications":["Hypoxemia","Upper airway obstruction","Laryngospasm","Bronchospasm","Reintubation","Residual neuromuscular blockade","Opioid-induced respiratory depression","Aspiration","Hypotension","Hypertension","Bradycardia","Tachycardia","Arrhythmia","Myocardial ischemia","Surgical bleeding","Emergence delirium","Delayed emergence","High spinal block","Prolonged motor block","Seizure","PONV","Severe pain","Shivering","Hypothermia","Urinary retention","Pruritus","Allergic reaction","Hypoglycemia","Hyperglycemia"],"postopComplications":["Sore throat","Hoarseness","Dental injury","Lip / tongue injury","Respiratory depression","Postoperative pneumonia","Post-dural puncture headache","Backache","Prolonged motor block","Nerve injury / paresthesia","Transient neurological symptoms","Catheter site infection","PONV","Urinary retention","Pruritus","Suspected awareness","Postoperative delirium","Postoperative cognitive dysfunction","Corneal abrasion","Pressure injury from positioning","Phlebitis / IV site problem","Myocardial injury (MINS / troponin rise)","Myocardial ischemia","New atrial fibrillation","Heart failure exacerbation","Stroke"]},"signedMissing":{"C1.preop":["urg"],"C1.intra":[],"C2.preop":["urg"],"C4.preop":["urg"],"C6.preop":["urg"],"C6.intra":[],"C6.pacu":[],"C7.preop":["lmpY","urg"],"C7.intra":[],"C7.pacu":[],"C7.postop":[],"C9.preop":[],"C15.preop":[],"C16.preop":["lmpY"],"C16.intra":[],"C16.pacu":[],"C17.preop":[],"C19.preop":[],"C20.preop":["lmpY"],"C20.intra":[]},"sections":{"preop":["case","dx","hx","med","ros","cied","vs","aw","exam","inv","cv","risk","prep","plan"],"intra":["time","dx","pos","tech","air","prov","agents","io","mon","comp","note"],"pacu":["arr","obs","score","sym","comp","dc"],"postop":["v","pain","comp","sat","out"],"consultReq":["req","op","pt","inv","q"],"consultRep":["ack","ass","op","rec","ans"],"pac":["eval","ods","opt","edu","dec"],"wardReq":["r"],"wardRep":["a","p","rec"],"apsRound":["r"],"chronic":["hx","scr","dx","plan"]}};
const OTHER_SECTIONS = ['cied', 'cv', 'inv', 'prep'];   // pre-op sections owned by other agents
const CASES = ['C1', 'C2', 'C4', 'C17'], TABS = ['preop', 'intra', 'pacu', 'postop'];
const BAD_TOKENS = ['undefined', 'NaN', '[object Object]'];

/* fields every form must show, and fields that depend on the patient or the case (decided from the mock data at run time) */
const ALWAYS = {
  preop: ['preTiming', 'mhScreen', 'bleedHx', 'awpred', 'awDiff', 'awCrico', 'awAsp', 'awPhys', 'expDA', 'stopbang'],
  intra: ['awChk', 'ponvRx', 'ponvRisk', 'ponvCmp', 'monitors', 'monGaps', 'warming', 'whoIn', 'whoTime', 'whoOut'],
  pacu: ['handover', 'handAccept', 'aldrete', 'tempChk', 'confNew', 'ready', 'dest'],
  postop: ['comps', 'confNew']
};
const LABELS = { monGaps: ['ช่องว่างการเฝ้าระวัง', 'Monitoring gaps'], awChk: ['ตรวจสอบการบันทึกทางเดินหายใจ', 'Airway checks'], handAccept: ['เวลาที่พยาบาลห้องพักฟื้นรับดูแลผู้ป่วย', 'Time the recovery nurse accepted care'], bleedHx: ['ประวัติเลือดออกผิดปกติ', 'Bleeding history'], confNew: ['สับสนเกิดขึ้นใหม่ / พฤติกรรมเปลี่ยน', 'New confusion or change in behaviour'] };

async function renderChecks(t, lang, ck) {
  const info = await t.page.evaluate(ids => { const kb = window.AnesEMR.kb, db = window.AnesEMR.state.db; return Object.fromEntries(ids.map(id => { const c = db.cases.find(x => x.id === id), p = db.P[c.pid], log = (c.intra.druglog || []).map(d => d.drug); const i = c.intra, conf = r => r.confNew === 'yes' || (r.at4 && Object.keys(r.at4).length > 0) || (r.comps || []).some(x => /delirium|confus/i.test(typeof x === 'string' ? x : (x && x.name) || ''));
      return [id, { age: kb.ageYMD(p.dob).y, nmb: log.some(d => /^(succinylcholine|rocuronium|cisatracurium|atracurium|vecuronium)/i.test(d)) || (i.agents || []).some(a => /^(succinylcholine|rocuronium|cisatracurium|atracurium|vecuronium)/i.test(a.drug || '')) || !!(i.nmMonitor || i.reversal || i.reversalDose || i.tofrExt),
        tube: /ETT|tube|tracheal/i.test(i.awDevice || ''), frail: /Frailty/.test(JSON.stringify([c.preop.ros_other, c.preop.mods])) || !!c.preop.cfs, conf: { pacu: conf(c.pacu), postop: conf(c.postop) } }]; })); }, CASES);
  for (const id of CASES) for (const tab of TABS) {
    let err = '';
    try { await t.go('case', { id, tab }); } catch (e) { err = String(e.message).split('\n')[0]; }
    const got = await t.page.evaluate(() => { const f = document.querySelector('.form'); return f ? { keys: [...f.querySelectorAll('[data-fk]')].map(e => e.dataset.fk).filter(Boolean), text: f.innerText, labels: Object.fromEntries([...f.querySelectorAll('[data-fk]')].map(e => [e.dataset.fk, (e.querySelector(':scope > .fl') || {}).innerText || ''])) } : null; });
    const i = info[id], want = [...ALWAYS[tab]], not = [];
    const child = i.age < 18, old = i.age >= 65;
    if (tab === 'preop') { (child ? want : not).push('povoc'); (child ? not : want).push('apfel', 'hypoRisk', 'hypoChk'); (old || i.frail ? want : not).push('cfs'); }
    if (tab === 'intra') { (i.nmb ? want : not).push('nmMonitor', 'nmSite', 'reversal', 'reversalDose', 'tofrExt', 'nmChk'); (i.tube ? want : not).push('tubeConfirm'); }
    if (tab === 'pacu' || tab === 'postop') (old || i.conf[tab] ? want : not).push('at4');
    const missing = got ? want.filter(k => !got.keys.includes(k)) : want, extra = got ? not.filter(k => got.keys.includes(k)) : [];
    const bad = got ? BAD_TOKENS.filter(s => got.text.includes(s)) : [];
    ck(`[${lang}] ${id} ${tab} renders with the new fields`, !err && !!got && !missing.length && !extra.length && !bad.length, { err, missing, shouldBeHidden: extra, badTokens: bad });
    if (got) { const wrong = Object.entries(LABELS).filter(([k, l]) => got.keys.includes(k) && got.labels[k].trim() !== l[lang === 'th' ? 0 : 1]).map(([k]) => `${k}: "${got.labels[k]}"`); ck(`[${lang}] ${id} ${tab} labels are in ${lang === 'th' ? 'Thai' : 'English'}`, !wrong.length, wrong); }
  }
}

(async () => {
  let thFails = 0;
  /* ================= Thai page: rendering, then the signed-phase check (it changes state, so it runs last) ================= */
  {
    const t = await open({ lang: 'th' });
    const ck = (n, ok, d) => { t.check(n, ok, d); if (!ok) thFails++; };
    await renderChecks(t, 'th', ck);
    const other = await t.page.evaluate(secs => { const out = ['rcri']; const walk = fs => fs.forEach(f => { if (f.k) out.push(f.k); if (Array.isArray(f.f)) walk(f.f); if (f.d) walk(f.d); }); window.AnesEMR.kb.SCHEMA.preop.sections.filter(s => secs.includes(s.id)).forEach(s => walk(s.f)); return out; }, OTHER_SECTIONS);
    const signed = await t.page.evaluate(() => window.AnesEMR.state.db.cases.flatMap(c => Object.keys(c.sign).map(ph => [c.id, ph])));
    const worse = [];
    for (const [id, ph] of signed) {
      const was = BASE.signedMissing[`${id}.${ph}`]; if (!was) continue;   // phase not in the v2 mock data
      await t.go('case', { id, tab: ph });
      await t.page.click('[data-act="sign"]'); await t.page.waitForTimeout(80);
      const miss = await t.page.evaluate(() => [...document.querySelectorAll('.misslist a')].map(a => a.dataset.k));
      if (await t.page.$('#modal:not([hidden])')) { await t.page.keyboard.press('Escape'); await t.page.waitForTimeout(40); }
      const added = miss.filter(k => !was.includes(k) && !other.includes(k));
      if (added.length) worse.push(`${id}.${ph}: ${added.join(',')}`);
    }
    ck('signed mock phases need no new required field', worse.length === 0, worse);
    ck('[th] no page errors', t.errors.length === 0, t.errors.slice(0, 5));
    await t.browser.close();
  }

  /* ================= English page: score logic, baseline comparison, rendering, behaviour ================= */
  const t = await open({ lang: 'en' });
  const { page, check } = t;
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const setCase = (id, patch) => ev(([id, patch]) => { const c = window.AnesEMR.state.db.cases.find(x => x.id === id); Object.entries(patch).forEach(([ph, o]) => Object.assign(c[ph], o)); }, [id, patch]);
  const fld = async (id, tab, k) => { await t.go('case', { id, tab }); return ev(k => { const e = document.querySelector(`.form [data-fk="${k}"]`); return e ? { text: e.innerText.replace(/\s+/g, ' '), html: e.innerHTML } : null; }, k); };

  /* ---------- 1. STOP-BANG: both sides of each rule ---------- */
  const sb = await ev(() => {
    const kb = window.AnesEMR.kb, f = kb.SCORES.stopbang, S = window.AnesEMR.state;
    const tone = on => { const v = Object.fromEntries(f.items.map(i => [i.k, on.includes(i.k) ? 1 : 0])); return f.interp(kb.scoreTotal(f, v), true, v).tone; };
    const c1 = S.db.cases.find(c => c.id === 'C1').preop.stopbang;
    S.lang = 'th'; const th = f.interp(3, true, { s: 1, t: 1, g: 1 }).txt; S.lang = 'en'; const en = f.interp(3, true, { s: 1, t: 1, g: 1 }).txt;
    return { cases: { 'total 0': tone(''), 'total 2 (S,T)': tone('st'), 'total 3: S,T + A': tone('sta'), 'total 3: S,T + G': tone('stg'), 'total 3: S,T + B': tone('stb'), 'total 3: S,T + N': tone('stn'), 'total 3: S + A,G': tone('sag'), 'total 3: A,N,G': tone('ang'),
      'total 4: S,T,O,P': tone('stop'), 'total 4: S + B,N,G': tone('sbng'), 'total 4: S,P + A,G': tone('spag'), 'total 4: O,P + A,N': tone('opan'), 'total 5: S + B,A,N,G': tone('sbang'), 'total 5: S,T,O,P + A': tone('stopa'), 'total 8': tone('stopbang') },
      noValues: f.interp(3, false).tone, c1: c1 ? f.interp(kb.scoreTotal(f, c1), true, c1).tone : '', c1v: c1 ? f.items.map(i => +c1[i.k] || 0).join('') : '', th, en, labels: f.items.map(i => kb.tx(i.l)), keys: f.items.map(i => i.k) };
  });
  const SB_WANT = { 'total 0': 'ok', 'total 2 (S,T)': 'ok', 'total 3: S,T + A': 'warn', 'total 3: S,T + G': 'bad', 'total 3: S,T + B': 'bad', 'total 3: S,T + N': 'bad', 'total 3: S + A,G': 'warn', 'total 3: A,N,G': 'warn',
    'total 4: S,T,O,P': 'warn', 'total 4: S + B,N,G': 'warn', 'total 4: S,P + A,G': 'bad', 'total 4: O,P + A,N': 'bad', 'total 5: S + B,A,N,G': 'bad', 'total 5: S,T,O,P + A': 'bad', 'total 8': 'bad' };
  Object.entries(SB_WANT).forEach(([k, want]) => check(`STOP-BANG ${k} → ${want === 'bad' ? 'high' : want === 'warn' ? 'intermediate' : 'low'}`, sb.cases[k] === want, sb.cases[k]));
  check('STOP-BANG interp works without item values', sb.noValues === 'warn', sb.noValues);
  if (sb.c1v === '10010101') check('STOP-BANG mock case C1 (4 points: S,P + age + male) is now high risk', sb.c1 === 'bad', sb.c1);   // skipped if the demo values change
  check('STOP-BANG result text is bilingual', sb.th && sb.en && sb.th !== sb.en && /[ก-๙]/.test(sb.th) && !/[ก-๙]/.test(sb.en), [sb.th, sb.en]);
  check('STOP-BANG labels: treated hypertension and neck ≥ 40 cm', /treated for high blood pressure/.test(sb.labels[3]) && /Neck ≥ 40 cm/.test(sb.labels[6]), sb.labels);

  /* ---------- 2. Apfel bands 0–4 and prophylaxis count; adult-only / child-only scores ---------- */
  const ap = await ev(() => {
    const kb = window.AnesEMR.kb, f = kb.SCORES.apfel, P = window.AnesEMR.state.db.P;
    const r = [0, 1, 2, 3, 4].map(n => { const v = Object.fromEntries(f.items.map((i, j) => [i.k, j < n ? 1 : 0])); return f.interp(kb.scoreTotal(f, v), true, v); });
    return { r, empty: f.interp(0, false, {}), partial: f.interp(1, false, { f: 1 }), adult: [f.w({}, { p: P.P1 }), kb.SCORES.povoc.w({}, { p: P.P1 })], child: [f.w({}, { p: P.P3 }), kb.SCORES.povoc.w({}, { p: P.P3 })], noPatient: [f.w({}, { p: null }), kb.SCORES.povoc.w({}, {})] };
  });
  check('Apfel tones 0–4 = low / medium / medium / high / high', JSON.stringify(ap.r.map(x => x.tone)) === JSON.stringify(['ok', 'warn', 'warn', 'bad', 'bad']), ap.r.map(x => x.tone));
  check('Apfel percentages 10 / 21 / 39 / 61 / 79', [10, 21, 39, 61, 79].every((p, i) => ap.r[i].txt.includes(`~${p}%`)), ap.r.map(x => x.txt));
  check('Apfel 0 = low risk, no agent count', /low risk/.test(ap.r[0].txt) && !/antiemetic/.test(ap.r[0].txt), ap.r[0].txt);
  check('Apfel 1 names both bands (RCAT low, Fifth Consensus medium) and 2 agents', /RCAT 2021: low risk/.test(ap.r[1].txt) && /Fifth Consensus 2025: medium risk/.test(ap.r[1].txt) && /2 antiemetics/.test(ap.r[1].txt), ap.r[1].txt);
  check('Apfel 2 = medium risk, 2 agents', /medium risk: 2 antiemetics/.test(ap.r[2].txt), ap.r[2].txt);
  check('Apfel 3 and 4 = high risk, 3–4 agents + risk reduction', ap.r.slice(3).every(x => /high risk: 3–4 antiemetics/.test(x.txt) && /TIVA/.test(x.txt)), ap.r.slice(3).map(x => x.txt));
  check('Apfel shows no result before any item is answered, and marks a partial score', ap.empty === null && /incomplete/.test(ap.partial.txt), [ap.empty, ap.partial]);
  check('Apfel is for adults, POVOC for children (no crash without a patient)', ap.adult[0] === true && ap.adult[1] === false && ap.child[0] === false && ap.child[1] === true && ap.noPatient[0] === true && ap.noPatient[1] === false, ap);
  const pv = await ev(() => { const kb = window.AnesEMR.kb, f = kb.SCORES.povoc; return { r: [0, 1, 2, 3, 4].map(n => f.interp(n, true, {})), inc: f.interp(1, false, {}), auto: f.get({ op: 'Strabismus surgery, left eye' }, { p: window.AnesEMR.state.db.P.P3 }), stored: f.get({ povoc: { dur: 1 } }, { p: window.AnesEMR.state.db.P.P3 }) }; });
  check('POVOC: 1 agent at 0, 2 agents at 1–2, ≥ 2 + TIVA at 3–4', /1 antiemetic/.test(pv.r[0].txt) && pv.r.slice(1, 3).every(x => /2 antiemetics/.test(x.txt)) && pv.r.slice(3).every(x => /at least 2 antiemetics/.test(x.txt) && /TIVA/.test(x.txt)) && JSON.stringify(pv.r.map(x => x.tone)) === JSON.stringify(['ok', 'warn', 'warn', 'bad', 'bad']), pv.r);
  check('POVOC incomplete until every item is answered; age and strabismus pre-selected, stored answers win', pv.inc.tone === '' && pv.auto.age === 1 && pv.auto.strab === 1 && pv.stored.dur === 1 && pv.stored.age === undefined, pv);

  /* ---------- 3. Aldrete and Modified PADSS thresholds unchanged; wording fixes ---------- */
  const th9 = await ev(() => { const S = window.AnesEMR.kb.SCORES, tx = window.AnesEMR.kb.tx, lab = (f, k, p) => tx(f.items.find(i => i.k === k).o.find(o => o.p === p).l);
    return { ald: [8, 9, 10].map(n => S.aldrete.interp(n, true).tone), aldInc: S.aldrete.interp(9, false).tone, pad: [8, 9, 10].map(n => S.padss.interp(n, true).tone), padInc: S.padss.interp(10, false).tone, max: [S.aldrete.max, S.padss.max],
      padL: tx(S.padss.l), circ: [lab(S.aldrete, 'circ', 1), lab(S.aldrete, 'circ', 0)], pain: lab(S.padss, 'pain', 2), bleed: lab(S.padss, 'bleed', 0) }; });
  check('Modified Aldrete: 8 not ready, ≥ 9 ready, incomplete is neutral', JSON.stringify(th9.ald) === '["warn","ok","ok"]' && th9.aldInc === '' && th9.max[0] === 10, th9);
  check('Modified PADSS: 8 not home-ready, ≥ 9 home-ready, incomplete is neutral', JSON.stringify(th9.pad) === '["warn","ok","ok"]' && th9.padInc === '' && th9.max[1] === 10, th9);
  check('PADSS is labelled Modified PADSS; pain 2 = NRS 0–3; bleeding 0 = ≥ 3 changes', /Modified PADSS/.test(th9.padL) && /NRS 0–3/.test(th9.pain) && /≥ 3/.test(th9.bleed), [th9.padL, th9.pain, th9.bleed]);
  check('Aldrete circulation wording: 20–49% and ≥ 50% from baseline', /20–49% from baseline/.test(th9.circ[0]) && /≥ 50% from baseline/.test(th9.circ[1]), th9.circ);
  const a4 = await ev(() => { const f = window.AnesEMR.kb.SCORES.at4; return { pts: f.items.map(i => i.o.map(o => o.p)), max: f.max, t: [f.interp(4, false, {}).tone, f.interp(12, true, {}).tone, f.interp(3, true, {}).tone, f.interp(1, true, {}).tone, f.interp(0, true, {}).tone, f.interp(2, false, {}).tone] }; });
  check('4AT: item points 0/4, 0/1/2, 0/1/2, 0/4; ≥ 4 possible delirium, 1–3 cognitive impairment, 0 negative', JSON.stringify(a4.pts) === '[[0,4],[0,1,2],[0,1,2],[0,4]]' && a4.max === 12 && JSON.stringify(a4.t) === '["bad","bad","warn","warn","ok",""]', a4);

  /* ---------- 4. Every score keeps its shape and has bilingual labels ---------- */
  const shapes = await ev(base => {
    const kb = window.AnesEMR.kb, S = kb.SCORES, problems = [];
    const bi = l => (typeof l === 'string' ? l.trim().length > 0 : !!l && typeof l.th === 'string' && typeof l.en === 'string' && l.th.trim().length > 0 && l.en.trim().length > 0);
    Object.entries(base).forEach(([k, b]) => { const s = S[k]; if (!s) return problems.push(`${k}: score removed`); if (s.k !== b.k || s.max !== b.max) problems.push(`${k}: key or max changed`);
      b.items.forEach(bi_ => { const it = s.items.find(i => i.k === bi_.k); if (!it) problems.push(`${k}.${bi_.k}: item removed`); else if (JSON.stringify(it.o.map(o => o.p)) !== JSON.stringify(bi_.p)) problems.push(`${k}.${bi_.k}: points changed`); });
      if (s.items.length !== b.items.length) problems.push(`${k}: item count changed`); });
    Object.entries(S).forEach(([k, s]) => { if (s.k !== k || s.t !== 'score') problems.push(`${k}: not a score field`); if (!bi(s.l)) problems.push(`${k}: label`); if (!Array.isArray(s.items) || !s.items.length) return problems.push(`${k}: no items`);
      s.items.forEach(it => { if (!it.k || !bi(it.l)) problems.push(`${k}.${it.k}: item label`); if (!Array.isArray(it.o) || it.o.length < 2) problems.push(`${k}.${it.k}: options`); else it.o.forEach(o => { if (typeof o.p !== 'number' || !bi(o.l)) problems.push(`${k}.${it.k}: option ${o.p}`); }); });
      if (typeof s.interp !== 'function') problems.push(`${k}: interp`); });
    return { problems, names: Object.keys(S) };
  }, BASE.scores);
  check(`all ${shapes.names.length} scores have items with bilingual labels; v2 score keys, items and points unchanged`, shapes.problems.length === 0, shapes.problems.slice(0, 8));
  check('new scores present: POVOC and 4AT', ['povoc', 'at4'].every(k => shapes.names.includes(k)), shapes.names);

  /* ---------- 5. Form baseline: required keys, field keys, option values, validators, positions ---------- */
  const sch = await ev(([base, otherSecs]) => {
    const kb = window.AnesEMR.kb, out = { lostReq: [], newReq: [], lostKeys: [], lostOpts: [], newValid: [], sections: [] };
    const val = o => (typeof o === 'string' ? o : o.v);
    Object.keys(base.keys).forEach(id => {
      const sc = kb.SCHEMA[id]; if (!sc) return out.lostKeys.push(`${id}: form removed`);
      const keys = new Set(), req = new Set(), opts = {}, mineReq = new Set(), valid = [];
      const walk = (fs, mine) => fs.forEach(f => {
        if (f.k) { keys.add(f.k); if (f.req) { req.add(f.k); if (mine) mineReq.add(f.k); } if (mine && f.valid) valid.push(f.k);
          if (Array.isArray(f.o)) opts[f.k] = (opts[f.k] || []).concat(f.o.map(val)); if (f.cols) opts[f.k + '#cols'] = f.cols.map(c => c.k); if (f.t === 'score') opts[f.k + '#items'] = f.items.map(i => i.k); }
        if (Array.isArray(f.f)) walk(f.f, mine); if (f.d) walk(f.d, mine); });
      sc.sections.forEach(s => walk(s.f, !(id === 'preop' && otherSecs.includes(s.id))));
      base.req[id].forEach(k => { if (!req.has(k)) out.lostReq.push(`${id}.${k}`); });
      mineReq.forEach(k => { if (!base.req[id].includes(k)) out.newReq.push(`${id}.${k}`); });
      base.keys[id].forEach(k => { if (!keys.has(k)) out.lostKeys.push(`${id}.${k}`); });
      Object.entries(base.opts[id]).forEach(([k, vs]) => vs.forEach(v => { if (!(opts[k] || []).includes(v)) out.lostOpts.push(`${id}.${k}: ${v}`); }));
      valid.forEach(k => { if (!['asa', 'asaI'].includes(k)) out.newValid.push(`${id}.${k}`); });
      const ids = sc.sections.map(s => s.id); if (!base.sections[id].every(s => ids.includes(s))) out.sections.push(`${id}: ${ids.join(',')}`);
    });
    const S = kb.SCHEMA;
    const at = (id, i, j) => { const s = S[id] && S[id].sections[i]; return [s ? s.id : null, s && s.f[j] ? s.f[j].k : null]; };
    out.positions = [...at('pacu', 5, 2), ...at('pacu', 2, 2), at('postop', 0, 1)[1], at('pac', 4, 0)[1]];
    return out;
  }, [BASE, OTHER_SECTIONS]);
  check('no v2 required field was removed or made optional', sch.lostReq.length === 0, sch.lostReq);
  /* v4 adds ONE required field on purpose: the surgeon's "special anesthesia requirements" (it decides who takes the consult).
     It is shown only on requests created in v4 (r._v4), so older records are not blocked by it. */
  const V4_REQ = ['consultReq.special'];
  const newReq = sch.newReq.filter(k => !V4_REQ.includes(k));
  check('no new required field (other than the v4 special-requirements field) and no new blocking validator', newReq.length === 0 && sch.newValid.length === 0, [newReq, sch.newValid]);
  const oldHidden = await ev(() => { const f = window.AnesEMR.kb.SCHEMA.consultReq.sections.find(x => x.id === 'spec').f[0]; return [f.w({}), f.w({ _v4: true })]; });
  check('the v4 required field is hidden on requests made before v4', oldHidden[0] === false && oldHidden[1] === true, oldHidden);
  check('every v2 field key still exists', sch.lostKeys.length === 0, sch.lostKeys.slice(0, 10));
  check('every v2 option value, table column and score item still exists', sch.lostOpts.length === 0, sch.lostOpts.slice(0, 10));
  check('every v2 form section still exists', sch.sections.length === 0, sch.sections);
  check('positions that views.js reads by index are unchanged (PACU dest and Bromage, post-op method, PAC readiness)', JSON.stringify(sch.positions) === JSON.stringify(['dc', 'dest', 'score', 'bromage', 'vType', 'ready']), sch.positions);

  /* ---------- 6. Lists: complications only gain entries; WHO wording; monitors split; sources ---------- */
  const li = await ev(base => {
    const kb = window.AnesEMR.kb, L = kb.LISTS, val = o => (typeof o === 'string' ? o : o.v), f = (tab, k) => { let hit; const walk = fs => fs.forEach(x => { if (x.k === k) hit = x; if (Array.isArray(x.f)) walk(x.f); if (x.d) walk(x.d); }); kb.SCHEMA[tab].sections.forEach(s => walk(s.f)); return hit; };
    const lost = []; Object.entries(base).forEach(([k, vs]) => vs.forEach(v => { if (!L[k].includes(v)) lost.push(`${k}: ${v}`); }));
    const who = k => f('intra', k).o, mon = f('intra', 'monitors').o, lbl = (list, v) => { const o = list.find(x => val(x) === v); return o ? kb.tx(o.l || o) : null; };
    return { lost, pacu: L.pacuComplications, whoKeep: ['signIn', 'timeOut', 'signOut'].every((k, i) => L.who[k].every(v => who(['whoIn', 'whoTime', 'whoOut'][i]).map(val).includes(val(v)))),
      blood: lbl(who('whoIn'), 'Blood loss risk > 500 mL planned'), abx: lbl(who('whoTime'), 'Antibiotic within 60 min'), sterile: who('whoTime').map(val).includes('Sterility confirmed, equipment issues reviewed'),
      monKeep: L.monitors.every(v => mon.map(val).includes(val(v))), monVals: mon.map(val), qual: lbl(mon, 'Neuromuscular monitoring (TOF)'), hint: kb.tx(f('intra', 'monitors').h), exposed: kb.SOURCES_STANDARDS || null };
  }, BASE.comps);
  check('complication lists kept every v2 entry', li.lost.length === 0, li.lost);
  check('PACU complication list gained Anaphylaxis and LAST', li.pacu.includes('Anaphylaxis') && li.pacu.includes('LAST (local anesthetic systemic toxicity)'), li.pacu);
  check('WHO checklist: stored values kept; blood-loss, antibiotic and sterility wording per WHO 2009', li.whoKeep && /7 mL\/kg in children/.test(li.blood) && /or not applicable/.test(li.abx) && li.sterile, [li.blood, li.abx, li.sterile]);
  check('monitors: every list value kept, TOF entry split into qualitative and quantitative', li.monKeep && li.monVals.some(v => /quantitative/i.test(v)) && /qualitative/i.test(li.qual), [li.monVals, li.qual]);
  check('monitoring hint cites the ASA standards amended 15 Oct 2025, exhaled CO₂ for sedation, temperature and quantitative TOF', /amended 15 Oct 2025/.test(li.hint) && /exhaled CO₂ during moderate–deep sedation/.test(li.hint) && /every 30 min/.test(li.hint) && /quantitative TOF/.test(li.hint), li.hint);
  const bundle = fs.readFileSync(path.resolve(__dirname, '..', 'dist', 'Index.html'), 'utf8'), m = bundle.match(/const SOURCES_STANDARDS = (\[[\s\S]*?\n\]);/);
  let src = null; try { src = m ? new Function('return ' + m[1])() : null; } catch (e) { src = null; }
  check('SOURCES_STANDARDS: plain-text citations, each ≤ 300 characters', Array.isArray(src) && src.length >= 20 && src.every(s => typeof s === 'string' && s.trim().length > 20 && s.length <= 300 && !/[<>]/.test(s)), src ? src.filter(s => typeof s !== 'string' || s.length > 300 || /[<>]/.test(s)) : 'not found in the bundle');
  check('SOURCES_STANDARDS notes texts read from a hosted or secondary copy', Array.isArray(src) && src.some(s => /Difficult Airway Society 2025/.test(s) && /hosted by/.test(s)) && src.filter(s => /secondary|abstract only|not opened/.test(s)).length >= 5, null);
  if (li.exposed) check('SOURCES_STANDARDS exposed on the test hook matches the bundle', JSON.stringify(li.exposed) === JSON.stringify(src), null);

  /* ---------- 7. Forms of C1, C2, C4 (child) and C17 render in English with the new fields ---------- */
  await renderChecks(t, 'en', check);

  /* ---------- 8. Behaviour of the prompts ----------
     Each block first writes the values it needs into the mock case (in memory), so the checks keep working when the demo data
     is later improved to show the prompts (docs/handoff-F.md suggests such data). */
  const LOG = [['08:04', 'Fentanyl', '100', 'mcg'], ['08:05', 'Propofol', '120', 'mg'], ['08:05', 'Rocuronium', '50', 'mg'], ['09:10', 'Ondansetron', '4', 'mg'], ['09:46', 'Sugammadex', '200', 'mg']].map(([t, drug, dose, unit]) => ({ t, drug, dose, unit, route: 'IV' }));
  const VIT = Array.from({ length: 24 }, (_, i) => ({ t: `${String(8 + Math.floor(i * 5 / 60)).padStart(2, '0')}:${String(i * 5 % 60).padStart(2, '0')}`, sbp: 120, dbp: 70, hr: 72, spo2: 99, etco2: 35, temp: i % 3 === 0 ? 36.4 : '' }));
  const GA = { anesStart: '08:00', anesEnd: '09:55', mainTech: 'GA', tech: ['Oro-endotracheal tube'], awDevice: 'Oral ETT', laryngo: 'Direct (Macintosh)', da: 'no', druglog: LOG, agents: [], vitals: VIT, comp: 'no', comps: [],
    monitors: ['ECG', 'NIBP', 'SpO₂', 'EtCO₂', 'Temperature', 'Gas analyzer', 'Neuromuscular monitoring (TOF)'], attempts: '1', tubeConfirm: [], nmMonitor: '', nmSite: null, reversal: '', reversalDose: null, tofrExt: '', warming: [], ponvRx: null, ponvRisk: [] };
  // airway: attempts warning and tube confirmation
  await setCase('C1', { intra: { ...GA, attempts: '4' }, preop: { apfel: null, bw: 72 } });
  let f = await fld('C1', 'intra', 'awChk');
  check('more than 3 intubation attempts shows the DAS 2025 limit', /4 intubation attempts \(> 3\)/.test(f.text) && /at most 3 attempts \+ 1/.test(f.text) && /advice bad/.test(f.html), f.text);
  check('an ETT without waveform capnography confirmation is flagged', /not yet confirmed by sustained waveform EtCO₂/.test(f.text), f.text);
  await setCase('C1', { intra: { attempts: '3', tubeConfirm: ['Sustained waveform EtCO₂', 'Tube seen passing through the cords'] } });
  f = await fld('C1', 'intra', 'awChk');
  check('3 attempts with capnography confirmation: nothing to flag', /Nothing to flag/.test(f.text) && !/advice/.test(f.html), f.text);
  // neuromuscular block
  f = await fld('C1', 'intra', 'nmChk');
  check('TOF ratio empty → reminder to confirm ≥ 0.9 before extubation', /not recorded/.test(f.text) && /≥ 0\.9/.test(f.text) && /advice warn/.test(f.html), f.text);
  const defaults = await ev(() => { const q = k => document.querySelector(`.form [data-fk="${k}"]`); return { rev: (q('reversal').querySelector('button.on') || {}).dataset, dose: q('reversalDose').querySelector('input').value, site: q('nmSite').querySelector('input').value, mode: (q('nmMonitor').querySelector('button.on') || {}).dataset }; });
  check('reversal, dose and monitoring site are pre-filled from the drug log and monitors', defaults.rev && defaults.rev.v === 'Sugammadex' && /200/.test(defaults.dose) && /Adductor pollicis/.test(defaults.site) && defaults.mode && defaults.mode.v === 'qual', defaults);
  for (const [v, re, cls] of [['0.8', /0\.80 < 0\.9/, 'advice bad'], ['0.95', /0\.95 — meets ≥ 0\.9/, 'pill ok'], ['95', /0\.95 — meets ≥ 0\.9/, 'pill ok'], ['0.9', /0\.90 — meets ≥ 0\.9/, 'pill ok']]) {
    await setCase('C1', { intra: { tofrExt: v } }); f = await fld('C1', 'intra', 'nmChk');
    check(`TOF ratio ${v} → ${cls.split(' ')[1] === 'bad' ? 'residual block' : 'meets the threshold'}`, re.test(f.text) && f.html.includes(cls), f.text);
  }
  await setCase('C1', { intra: { druglog: LOG.filter(d => !/Rocuronium|Sugammadex/.test(d.drug)), tofrExt: '' } });
  check('the neuromuscular block fields stay hidden when no blocker is in the drug log', (await fld('C1', 'intra', 'nmMonitor')) === null && (await fld('C1', 'intra', 'nmChk')) === null, null);
  // monitoring gaps
  await setCase('C1', { intra: { druglog: LOG } });
  f = await fld('C1', 'intra', 'monGaps');
  check('blocker without quantitative TOF and no warming are listed as gaps', /without quantitative TOF/.test(f.text) && /no active warming/.test(f.text) && !/EtCO₂/.test(f.text.split('Ref:')[0]) && !/[Tt]emperature/.test(f.text.split('Ref:')[0]), f.text);
  await setCase('C1', { intra: { nmMonitor: 'quant', warming: ['Forced-air warmer'] } });
  f = await fld('C1', 'intra', 'monGaps');
  check('gaps clear once quantitative TOF and warming are recorded', /No gaps against the minimum standard/.test(f.text) && /pill ok/.test(f.html), f.text);
  await setCase('C1', { intra: { nmMonitor: '', monitors: [...GA.monitors.filter(x => x !== 'Neuromuscular monitoring (TOF)'), 'Neuromuscular monitoring (quantitative TOF ratio)'] } });
  f = await fld('C1', 'intra', 'monGaps');
  check('the quantitative entry of the monitors list also counts as quantitative TOF', /No gaps against the minimum standard/.test(f.text), f.text);
  await setCase('C1', { intra: { vitals: VIT.map((v, i) => ({ ...v, temp: i === 0 ? 36.5 : i === 9 ? 35.7 : '' })) } });
  f = await fld('C1', 'intra', 'monGaps');
  check('gaps: temperature not recorded every 30 min, and a reading below 36 °C', /longest gap 70 min/.test(f.text) && /Lowest temperature 35\.7 °C/.test(f.text), f.text);
  await setCase('C1', { intra: { monitors: ['ECG', 'NIBP', 'SpO₂'], tech: ['Oro-endotracheal tube', 'TIVA / TCI propofol'], vitals: VIT.map(v => ({ ...v, temp: '' })) } });
  f = await fld('C1', 'intra', 'monGaps');
  check('gaps: GA without EtCO₂, TIVA + blocker without processed EEG, > 30 min without temperature', /without waveform EtCO₂/.test(f.text) && /no processed EEG/.test(f.text) && /without temperature monitoring/.test(f.text), f.text);
  await setCase('C19', { intra: { anesStart: '09:00', anesEnd: '09:20', mainTech: 'MAC', tech: [], awDevice: 'None', monitors: ['ECG', 'SpO₂'], druglog: [], agents: [], vitals: [], warming: [] } });
  f = await fld('C19', 'intra', 'monGaps');
  check('gaps: MAC without exhaled CO₂ and a basic monitor not ticked; no temperature prompt under 30 min', /MAC \/ sedation without exhaled CO₂/.test(f.text) && /not ticked: NIBP/.test(f.text) && !/30 min/.test(f.text), f.text);
  await setCase('C19', { intra: { anesStart: '' } });
  f = await fld('C19', 'intra', 'monGaps');
  check('no gap prompts before anesthesia has started', /Checked once the anesthesia start time is recorded/.test(f.text) && !/pill warn/.test(f.html), f.text);
  // PONV: recommended versus given
  await setCase('C1', { intra: { ...GA, ponvRx: null }, preop: { apfel: { f: 1, ns: 1, h: 1, op: 1 } } });
  f = await fld('C1', 'intra', 'ponvCmp');
  check('PONV: Apfel 4 with one antiemetic in the log → fewer than recommended, add risk reduction', /Recommended 3–4 agents \(Apfel 4\)/.test(f.text) && /Given 1 agent \(Ondansetron\)/.test(f.text) && /Fewer than recommended/.test(f.text) && /TIVA/.test(f.text), f.text);
  await setCase('C1', { preop: { apfel: { f: 0, ns: 1, h: 0, op: 1 } } });
  f = await fld('C1', 'intra', 'ponvCmp');
  check('PONV: Apfel 2 with one antiemetic → fewer than recommended', /Recommended 2 agents \(Apfel 2\)/.test(f.text) && /Given 1 agent \(Ondansetron\)/.test(f.text) && /Fewer than recommended/.test(f.text), f.text);
  await setCase('C1', { intra: { ponvRx: ['Ondansetron', 'Dexamethasone'] } });
  f = await fld('C1', 'intra', 'ponvCmp');
  check('PONV: two agents recorded → meets the recommendation', /Given 2 agents/.test(f.text) && /Meets the recommendation/.test(f.text), f.text);
  await setCase('C1', { preop: { apfel: null } });
  f = await fld('C1', 'intra', 'ponvCmp');
  check('PONV: no recommended number until the pre-op score is completed', /Apfel score not completed/.test(f.text) && !/pill/.test(f.html), f.text);
  await setCase('C4', { preop: { povoc: { dur: 1, age: 1, strab: 0, hx: 0 } }, intra: { ponvRx: null } });
  f = await fld('C4', 'intra', 'ponvCmp');
  check('PONV in a child uses the POVOC score', /Recommended 2 agents \(POVOC 2\)/.test(f.text), f.text);
  // crisis cards
  await setCase('C1', { intra: { comp: 'yes', comps: [{ name: 'LAST (local anesthetic systemic toxicity)', time: '09:00', sev: 'E' }, { name: 'Anaphylaxis / allergic reaction', time: '09:20' }] } });
  f = await fld('C1', 'intra', 'crisis');
  check('LAST card: fixed lipid dose above 70 kg', /recorded weight 72 kg/.test(f.text) && /100 mL bolus, then 250 mL over 15–20 min/.test(f.text) && /Maximum 12 mL\/kg = 864 mL/.test(f.text) && /avoid vasopressin/.test(f.text) && /2 h after a seizure and 4–6 h/.test(f.text), f.text);
  check('anaphylaxis card: tryptase times, and only agents given before the onset', /at 1 h \(≈ 10:20\)/.test(f.text) && /at 4 h \(≈ 13:20\)/.test(f.text) && /Fentanyl, Propofol, Rocuronium, Ondansetron/.test(f.text) && !/Sugammadex/.test(f.text) && /allergy clinic/.test(f.text), f.text);
  await setCase('C2', { preop: { bw: 64 }, intra: { comp: 'yes', comps: [{ name: 'LAST (local anesthetic systemic toxicity)' }, { name: 'Suspected malignant hyperthermia' }, { name: 'Residual neuromuscular blockade' }] } });
  f = await fld('C2', 'intra', 'crisis');
  check('LAST card: weight-based lipid dose below 70 kg', /1\.5 mL\/kg bolus = 96 mL, then 0\.25 mL\/kg\/min = 16 mL\/min/.test(f.text) && /= 768 mL/.test(f.text) && /< 64 mcg/.test(f.text), f.text);
  check('MH card: dantrolene from the recorded weight; residual block defined as TOF ratio < 0.9', /Dantrolene 2–3 mg\/kg = 128–192 mg, then 1 mg\/kg \(64 mg\) every 5 min/.test(f.text) && /38\.5 °C/.test(f.text) && /TOF ratio < 0\.9/.test(f.text), f.text);
  await setCase('C2', { preop: { bw: '' }, intra: { comps: [{ name: 'LAST (local anesthetic systemic toxicity)' }] } });
  f = await fld('C2', 'intra', 'crisis');
  check('LAST card without a recorded weight shows both dosing rules per kg', /> 70 kg: 100 mL bolus/.test(f.text) && /< 70 kg: 1\.5 mL\/kg bolus/.test(f.text) && !/NaN/.test(f.text), f.text);
  await setCase('C2', { intra: { comps: [{ name: 'Bronchospasm' }] } });
  f = await fld('C2', 'intra', 'crisis');
  check('other complications show no crisis card', !/class="ds/.test(f.html), f.text);
  await setCase('C1', { pacu: { comp: 'yes', comps: [{ name: 'Anaphylaxis', time: '' }] } });
  f = await fld('C1', 'pacu', 'crisis');
  check('crisis card is also available in recovery', /Serum tryptase: once stable, at 1 h, at 4 h/.test(f.text), f.text);
  // PACU: temperature, block regression, neuraxial opioid, day surgery, delirium
  const OBS = [{ t: '10:00', sbp: 130, dbp: 76, hr: 80, rr: 16, spo2: 98, temp: 36.1, pain: 3, sed: '1' }, { t: '10:15', sbp: 128, dbp: 74, hr: 78, rr: 16, spo2: 98, temp: 35.6, pain: 3, sed: '0' }];
  await setCase('C1', { pacu: { obs: OBS, dest: 'ward', odsHome: [] } });
  f = await fld('C1', 'pacu', 'ready');
  check('readiness: temperature < 36 °C is an unmet additional check', /Additional checks/.test(f.text) && /<li class="no"><i[^>]*>•<\/i><span>Temp ≥ 36\.0 °C/.test(f.html) && /Additional checks not met yet/.test(f.text), f.text);
  f = await fld('C1', 'pacu', 'tempChk');
  check('PACU temperature prompt: on arrival and latest, < 36 °C blocks discharge', /On arrival 36\.1 °C/.test(f.text) && /Latest 35\.6 °C/.test(f.text) && /do not discharge until ≥ 36 °C/.test(f.text), f.text);
  await setCase('C1', { pacu: { obs: OBS.map(o => ({ ...o, temp: 36.4 })) } });
  f = await fld('C1', 'pacu', 'ready');
  check('readiness: temperature ≥ 36 °C is met', /<li class="ok"><i[^>]*>✓<\/i><span>Temp ≥ 36\.0 °C/.test(f.html), f.text);
  await setCase('C6', { intra: { mainTech: 'RA', tech: ['Spinal block'], agents: [], druglog: [{ t: '09:15', drug: 'Bupivacaine 0.5% heavy', dose: '2.2', unit: 'mL', route: 'IT' }, { t: '09:15', drug: 'Morphine', dose: '0.1', unit: 'mg', route: 'IT' }, { t: '09:20', drug: 'Phenylephrine', dose: '100', unit: 'mcg', route: 'IV' }] }, pacu: { blockTime: null, bromage: '1', nxOrd: '', obs: OBS.map(o => ({ ...o, temp: 36.4 })) } });
  f = await fld('C6', 'pacu', 'blockReg');
  check('neuraxial block: straight-leg raise expected 4 h after the last intrathecal dose, marked as secondary source', /expected by 13:15 \(4 h after 09:15\)/.test(f.text) && /pill srcmark/.test(f.html), f.text);
  await setCase('C6', { pacu: { bromage: '3' } });
  f = await fld('C6', 'pacu', 'blockReg');
  check('Bromage 3 asks for anesthesiologist review', /Bromage 3: anesthesiologist review is required/.test(f.text), f.text);
  f = await fld('C6', 'pacu', 'nxOrder');
  check('intrathecal morphine: ward monitoring order with the morphine line highlighted', /<b>Single-shot neuraxial morphine: RR, sedation score and SpO₂ at least hourly for 12 h, then 2-hourly to 24 h<\/b>/.test(f.html) && !/<b>Single-shot fentanyl/.test(f.html) && /sedation score is ≥ 2 or RR < 10\/min/.test(f.text), f.text);
  f = await fld('C6', 'pacu', 'ready');
  check('readiness after intrathecal morphine: Bromage 3 and a missing monitoring order are unmet', /<li class="no"><i[^>]*>•<\/i><span>Bromage &lt; 3/.test(f.html) && /<li class="no"><i[^>]*>•<\/i><span>Neuraxial-opioid monitoring order written/.test(f.html), f.text);
  await setCase('C1', { preop: { pain: ['IV analgesics (as needed)'] }, postop: { painMod: [] } });
  check('no neuraxial opioid → no monitoring order', (await fld('C1', 'pacu', 'nxOrder')) === null, null);
  await setCase('C7', { pacu: { odsHome: [], dest: 'home' } });
  f = await fld('C7', 'pacu', 'ready');
  check('day surgery: escort, written instructions and next-day call are discharge checks', /Responsible adult escort/.test(f.text) && /Written instructions with contact number/.test(f.text) && /Next-day call booked/.test(f.text), f.text);
  check('day-surgery checks hidden for an inpatient, shown when the destination is home', (await fld('C1', 'pacu', 'odsHome')) === null && (await setCase('C1', { pacu: { dest: 'home' } }), await fld('C1', 'pacu', 'odsHome')) !== null, null);
  await setCase('C4', { pacu: { confNew: '', at4: null } });
  const a4hidden = (await fld('C4', 'pacu', 'at4')) === null;
  await setCase('C4', { pacu: { confNew: 'yes' } });
  check('4AT is hidden for a young patient and opens when new confusion is recorded', a4hidden && (await fld('C4', 'pacu', 'at4')) !== null, a4hidden);
  // post-op: PDPH and Brice
  await setCase('C6', { postop: { comps: ['None'], pdphOnset: '', pdphRed: [], pdphPost: '' } });
  check('PDPH fields hidden until the complication is ticked', (await fld('C6', 'postop', 'pdphRed')) === null, null);
  await setCase('C6', { intra: { techNote: 'Spinal L3-4, 25G pencil-point, 1 attempt' }, postop: { comps: ['Post-dural puncture headache'], pdphOnset: 'gt5', pdphRed: ['Visual change'] } });
  f = await fld('C6', 'postop', 'pdphChk');
  check('PDPH: red flags (ticked, late onset) point to imaging', /Red flag: Visual change, onset > 5 days after puncture → imaging/.test(f.text) && /advice bad/.test(f.html), f.text);
  f = await fld('C6', 'postop', 'pdphNeedle');
  check('PDPH: needle details are pulled from the intra-op record', /25G pencil-point/.test(f.text), f.text);
  const pd = await ev(() => ['pdphOnset', 'pdphPost', 'pdphAssoc', 'pdphRx', 'pdphFU', 'pdph'].filter(k => !document.querySelector(`.form [data-fk="${k}"]`)));
  check('PDPH: onset, postural, associated symptoms, treatment, follow-up and the v2 free-text box are shown', pd.length === 0, pd);
  await setCase('C6', { postop: { pdphOnset: 'le5', pdphPost: 'yes', pdphRed: ['None'] } });
  f = await fld('C6', 'postop', 'pdphChk');
  check('PDPH: no red flag → no imaging prompt', /No red flag recorded/.test(f.text) && !/imaging/.test(f.text), f.text);
  // pre-op: MH screen, GLP-1 details, timing, airway predictors
  await setCase('C1', { preop: { mhScreen: ['None'], ros_msk: ['Normal'] } });
  const mhHidden = (await fld('C1', 'preop', 'mhAlert')) === null;
  await setCase('C1', { preop: { mhScreen: ['Adverse anesthetic event (family)'] } });
  f = await fld('C1', 'preop', 'mhAlert');
  check('MH screen positive → trigger-free banner, marked as secondary source, repeated in the plan', mhHidden && !!f && /trigger-free anesthesia/.test(f.text) && /10 vials/.test(f.text) && /pill srcmark/.test(f.html) && !!(await ev(() => document.querySelector('.form [data-fk="mhPlan"]'))), f && f.text);
  await setCase('C10', { preop: { meds: [{ g: 'Semaglutide (weekly injection)', s: '2.4 mg', q: 1, f: 'Weekly', r: 'SC' }] } });
  await setCase('C1', { preop: { meds: [{ g: 'Amlodipine', s: '10 mg', q: 1, f: 'OD', r: 'PO' }] } });
  check('GLP-1 details appear only when a GLP-1 receptor agonist is in the medication list', (await fld('C10', 'preop', 'glpInd')) !== null && (await fld('C1', 'preop', 'glpInd')) === null, null);
  await ev(() => { const c = window.AnesEMR.state.db.cases.find(x => x.id === 'C7'), d = new Date(c.date + 'T00:00'); d.setDate(d.getDate() - 7); const p2 = n => String(n).padStart(2, '0'); c.sign.preop = { by: 'x', role: 'staff', at: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} 10:30` }; c.preop.recheck48 = ''; });
  f = await fld('C7', 'preop', 'preTiming');
  check('pre-op record older than 48 h asks for a re-check (ESAIC 2025)', /Older than 48 h/.test(f.text) && !!(await ev(() => document.querySelector('.form [data-fk="recheck48"]'))), f.text);
  await setCase('C7', { preop: { recheck48: 'yes' } });
  f = await fld('C7', 'preop', 'preTiming');
  check('a recorded re-check clears the timing warning', /Re-checked within 48 h/.test(f.text) && !/pill warn/.test(f.html), f.text);
  await setCase('C1', { preop: { ros_resp: ['Snoring'], stopbang: { s: 1, t: 0, o: 1, p: 1, b: 0, a: 1, n: 1, g: 1 } } });
  f = await fld('C1', 'preop', 'awpred');
  check('snoring, observed apnea and neck ≥ 40 cm are shown as airway predictors', /Loud snoring/.test(f.text) && /Observed apnea/.test(f.text) && /Neck ≥ 40 cm/.test(f.text), f.text);

  /* ---------- 9. Click-through: the form engine stores the new fields and refreshes the prompts ---------- */
  const rec = (id, ph) => ev(([id, ph]) => JSON.parse(JSON.stringify(window.AnesEMR.state.db.cases.find(c => c.id === id)[ph])), [id, ph]);
  const shown = k => ev(k => !!document.querySelector(`.form [data-fk="${k}"]`), k);
  const text = k => ev(k => { const e = document.querySelector(`.form [data-fk="${k}"]`); return e ? e.innerText.replace(/\s+/g, ' ') : ''; }, k);
  await setCase('C9', { intra: { awDevice: '', attempts: '', tubeConfirm: [], da: 'no' } });
  await t.go('case', { id: 'C9', tab: 'intra' });
  const before = await shown('tubeConfirm');
  await page.selectOption('#case-C9-intra-awDevice', 'Oral ETT');
  check('choosing a tracheal tube opens the tube-confirmation checks', before === false && (await shown('tubeConfirm')), before);
  await page.fill('#case-C9-intra-attempts', '5');
  check('typing 5 attempts updates the airway prompt without a reload', /5 intubation attempts \(> 3\)/.test(await text('awChk')), await text('awChk'));
  await page.click('[data-fk="tubeConfirm"] [data-chip][data-v="Sustained waveform EtCO₂"]');
  check('tube confirmation is stored and clears its reminder', JSON.stringify((await rec('C9', 'intra')).tubeConfirm) === '["Sustained waveform EtCO₂"]' && !/not yet confirmed/.test(await text('awChk')), await text('awChk'));
  await setCase('C20', { intra: { ...GA, druglog: [...LOG.slice(0, 3), { t: '08:15', drug: 'Dexamethasone', dose: '8', unit: 'mg', route: 'IV' }, ...LOG.slice(3)] }, pacu: { confNew: '', at4: null, handover: ['Analgesia plan'] } });
  await t.go('case', { id: 'C20', tab: 'intra' });
  await page.fill('#case-C20-intra-tofrExt', '0.7');
  check('typing a TOF ratio of 0.7 updates the extubation prompt', /0\.70 < 0\.9/.test(await text('nmChk')), await text('nmChk'));
  await page.click('[data-fk="nmMonitor"] [data-seg][data-v="quant"]');
  await page.click('[data-fk="ponvRx"] [data-chip][data-v="Metoclopramide"]');
  await page.click('[data-fk="warming"] [data-chip][data-v="Forced-air warmer"]');
  let r = await rec('C20', 'intra');
  check('pre-selected antiemetics from the drug log are kept when one more is ticked', r.nmMonitor === 'quant' && JSON.stringify(r.ponvRx) === '["Dexamethasone","Ondansetron","Metoclopramide"]' && r.warming[0] === 'Forced-air warmer' && r.tofrExt === '0.7', r.ponvRx);
  check('monitoring gaps for the blocker and warming clear after the clicks', !/without quantitative TOF/.test(await text('monGaps')) && !/no active warming/.test(await text('monGaps')), await text('monGaps'));
  await t.go('case', { id: 'C20', tab: 'pacu' });
  await page.click('[data-fk="confNew"] [data-seg][data-v="yes"]');
  await page.click('[data-score="at4"][data-item="alert"][data-p="4"]');
  await page.click('[data-fk="handover"] [data-chip][data-v="Escalation contact"]');
  r = await rec('C20', 'pacu');
  check('4AT opens on new confusion, scores ≥ 4 as possible delirium; new handover items are stored next to the v2 ones', r.confNew === 'yes' && r.at4.alert === 4 && /possible delirium/.test(await text('at4')) && r.handover.includes('Escalation contact') && r.handover.includes('Analgesia plan'), r);
  await setCase('C9', { preop: { asa: '3', plan: 'GA combined RA', grade: 'major', bt: 36.6, hypoRisk: null } });
  await t.go('case', { id: 'C9', tab: 'preop' });
  await page.click('[data-fk="hypoRisk"] [data-chip][data-v="Cardiovascular risk"]');
  r = await rec('C9', 'preop');
  check('hypothermia risk: factors derived from the record are kept when one is added, ≥ 2 = high risk', JSON.stringify(r.hypoRisk) === '["ASA II–V","Combined GA + RA","Major / complex surgery","Cardiovascular risk"]' && /High risk \(4 factors/.test(await text('hypoChk')), r.hypoRisk);
  await setCase('C13', { preop: { povoc: null } });
  await t.go('case', { id: 'C13', tab: 'preop' });
  await page.click('[data-score="povoc"][data-item="dur"][data-p="1"]');
  r = await rec('C13', 'preop');
  check('POVOC in an infant: the age item is pre-selected as "no" and kept with the first answer', r.povoc && r.povoc.age === 0 && r.povoc.dur === 1 && !(await shown('apfel')), r.povoc);

  // read-only view
  await ev(() => { window.AnesEMR.state.role = 'surgeon'; });
  const ro = []; for (const tab of TABS) { try { await t.go('case', { id: 'C1', tab }); const bad = await ev(toks => { const f = document.querySelector('.form'); return !f || !f.classList.contains('ro') ? ['not read-only'] : toks.filter(s => f.innerText.includes(s)); }, BAD_TOKENS); if (bad.length) ro.push(`${tab}: ${bad}`); } catch (e) { ro.push(`${tab}: ${String(e.message).split('\n')[0]}`); } }
  await ev(() => { window.AnesEMR.state.role = 'staff'; });
  check('read-only (surgeon) view of C1 renders all four forms', ro.length === 0, ro);

  check('Thai page checks all passed', thFails === 0, thFails);
  await t.done();
})();
