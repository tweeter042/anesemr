# E. RCAT, pre-op tests, fasting, ASA PS

Research only — no project file was changed. Reviewed 12 Nov 2026 by sub-agent (Claude Fable 5.2, `claude-fable-5-2`).
Code read: `src/kb.js` 6–52 (ASA_RULES, asaFloor), 107–252 (R, DRUGS — only the RCAT attributions), 279–331 (PROCS), 393–418 (invRequired); `src/schemas.js` 14, 41–48, 105–114, 161–192, 400–445; `src/views.js` 398–439; `src/lists.js`.
Source keys `[S#]` are listed in section 6 with URL / PMID / DOI and whether the text opened was **primary (P)** or a **secondary summary (S)**. Literature metadata marked "PubMed" was retrieved from PubMed; DOIs are given as links in section 6.
Regex findings were checked by running the app's own patterns against `LISTS.ros` (read-only node script in the session scratchpad).
"Thai" = Royal College of Anesthesiologists of Thailand (RCAT, ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย).

---

## 1. RCAT documents (title | year | URL | what the record should capture)

Access note: `www.anesthai.org` / `anesthai.org` now answers with a 302 redirect to an unrelated domain (not followed). The college's current site is `rcat.org`; its guideline page `https://rcat.org/cpgs/` ("แนวทางปฏิบัติ") exists in search results but is robots-blocked for the fetch tool, so everything below was opened from the college's journal (Thai Journal of Anesthesiology, tci-thaijo.org).

| # | Title (TH / EN) | Year, citation | URL | Opened | What a pre-op form / anesthesia record should capture |
|---|---|---|---|---|---|
| R1 | แนวทางเวชปฏิบัติสำหรับคลินิกประเมินและเตรียมความพร้อมผู้ป่วยก่อนการระงับความรู้สึกที่ให้บริการผ่าตัดแบบวันเดียวกลับและการผ่าตัดแผลเล็ก / Pre-anesthesia Clinic Guideline for ODS and MIS | 2564/2021. Thai J Anesthesiol 2021;47(4):388–394 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/252825 | P, full text [S1] | Functional capacity; previous surgery/anesthesia and complications (difficult intubation, severe PONV); medicines, supplements, herbs; allergy; alcohol and smoking; family history of anesthetic complications (MH); disease severity and treatment; ASA class; STOP-BANG; airway; cardiovascular risk; recent URI. ODS eligibility (patient / surgical / social). Referral triggers (BP > 180/110, murmur, abnormal breath sounds, altered consciousness, uncontrolled disease or poor function, abnormal Hct / platelet / ECG / CXR). Education given (anesthesia choices and risks with leaflet, NPO, drugs, stop smoking/alcohol, report URI symptoms 2–4 wk before, caregiver, 24-h restrictions, warning signs, 3 phone numbers). **No laboratory table** — see E1. |
| R2 | แนวทางเวชปฏิบัติสำหรับการงดน้ำและอาหารก่อนได้รับการผ่าตัดและหัตถการ / Preoperative or Pre-procedural Fasting Guidelines (cited by Siriraj as ประกาศราชวิทยาลัยฯ ที่ 2/2564 [S12]) | 2564/2021. Thai J Anesthesiol 2021;47(4):380–387 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/252824 | P, full text [S2] | Time and type (and amount, if non-compliant) of last solid, milk and clear fluid; verification of fasting before induction; aspiration risk factors (GERD, dysphagia, diabetes, renal failure, obesity, pregnancy, hiatal hernia, bowel obstruction, emergency, opioids, difficult airway); decision and reason if proceeding despite non-compliance; aspiration prophylaxis given (H2 blocker / PPI / non-particulate antacid — only for at-risk patients). |
| R3 | แนวทางเวชปฏิบัติสำหรับการป้องกันและรักษาภาวะคลื่นไส้อาเจียนหลังการผ่าตัด / Prevention and Treatment Guideline for PONV | 2564/2021. Thai J Anesthesiol 2021;47(4):374–379 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/252823 | P, full text [S3] | Adult Apfel score (low 0–1, medium 2, high ≥ 3); child Eberhart score (age > 3 y, surgery > 30 min, personal/family PONV or motion sickness, strabismus surgery); number and names of prophylactic agents (adult: 1–2 factors → 2 agents, > 2 → 3–4; child: medium → ondansetron + dexamethasone, high → + TIVA); baseline risk reduction used (RA, TIVA, no N₂O); rescue drug of a different class; PONV preventing ODS discharge. |
| R4 | แนวทางเวชปฏิบัติสำหรับการระงับความปวดระหว่างผ่าตัดสำหรับการผ่าตัดแบบวันเดียวกลับและการผ่าตัดแผลเล็ก / Perioperative Pain Management for ODS and MIS | 2564/2021. Thai J Anesthesiol 2021;47(4):395–407 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/252826 | P, full text [S4] | Pain score at rest **and on movement** (NRS 0–10 or 4-level verbal scale); pre-emptive oral paracetamol ± NSAID 1–2 h before; block / wound infiltration used; IV opioid titration events (start when pain > 7; hold if sedation ≥ 2, RR ≤ 10/min, hypotension, or > 3 doses in 15 min); sedation score 0–3/S; discharge analgesic plan and written advice (start oral analgesic at pain > 3, before a block wears off; when to call). |
| R5 | แนวทางพัฒนาการระงับปวดเฉียบพลันหลังผ่าตัด ฉบับที่ 2 (ราชวิทยาลัยฯ ร่วมกับสมาคมการศึกษาเรื่องความปวดแห่งประเทศไทย) / Clinical Guidance for Acute Postoperative Pain Management 2019, RCAT and TASP, 2nd ed. | 2562/2019. Thai J Anesthesiol 2020;46(1):47–70 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/228095 | P, full text [S5] | Pre-op: expected surgical trauma, chronic pain / opioid or substance use, previous analgesic problems. Post-op: pain as the 5th vital sign; goal ≤ mild pain; sedation score 0–3/S and RR (danger RR < 10/min or sedation > 2); opioid adverse effects (PONV, pruritus, retention, constipation); function (sitting/walking, sleep) and satisfaction; epidural site check; chosen technique and goals documented for the team. |
| R6 | แนวทางเวชปฏิบัติเพื่อการป้องกันและรักษาภาวะอุณหภูมิกายต่ำ ในระยะก่อน ระหว่างและหลังผ่าตัด / Clinical guideline for prevention and management of perioperative hypothermia | 2567/2024. Thai J Anesthesiol 2024;50(4):287–300 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/269964 | P, text cut off in the intra-op fluid item; flow chart not read [S6] | Adults ≥ 18 y. Temperature within 1 h before leaving the ward; risk criteria (high risk = ≥ 2 of ASA II–V, pre-op temp < 36 °C, combined GA + RA, major/complex surgery, cardiovascular risk); temperature before induction then **every 30 min** for any anesthesia > 30 min; site of measurement; warming method (passive / active, fluid warmer when > 500 mL); PACU temperature on arrival and before discharge, every 15 min while < 36 °C; discharge criterion ≥ 36 °C. |
| R7 | (Thai title not seen) / "Clinical practice guideline for the care of patients at risk of malignant hyperthermia and patients with malignant hyperthermia crisis" — "Thailand Malignant Hyperthermia Guidelines 2026" | 2569/2026. RCAT, Bangkok. Presented in Thai J Anesthesiol 2026;52(5):357–363 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/285907 | S only (review of the guideline) [S7] | MH screening: personal/family anesthetic events, unexplained perioperative death in family, MH-associated myopathy (central core, multiminicore, King–Denborough, Duchenne/Becker), unexplained rhabdomyolysis / exertional heat illness / raised CK; susceptibility category (definite / probable); trigger-free plan, machine preparation, dantrolene availability (RCAT minimum 10 vials); capnography + continuous core temperature regardless of duration. |
| R8 | ประกาศราชวิทยาลัยฯ แนวทางปฏิบัติการดูแลผู้ป่วยที่ติดเชื้อหรือสงสัยว่าติดเชื้อไวรัส COVID-19 ในการระงับความรู้สึก | 2563/2020. Thai J Anesthesiol 2020;46(3 Suppl):113–118 | https://he02.tci-thaijo.org/index.php/anesthai/article/view/243844 | Title page only [S9] | Not extracted. |
| R9 | RCAT "Practice advisory for preanesthesia evaluation" (2019 Thai title not seen; an earlier RCAT announcement is cited in a 2021 Thai paper as แนวทางการประเมินผู้ป่วยก่อนให้ยาระงับความรู้สึก) | 2562/2019 (cited as ref. 2 of R1 for the initial laboratory tests) | presumably https://rcat.org/cpgs/ | **Not opened** | Baseline test list by age / disease — could not verify (section 5). |
| R10 | RCAT "Guidance for patient information about anesthesia" (แนวทางพัฒนาการให้ข้อมูลเกี่ยวกับการระงับความรู้สึก) | 2562/2019 (ref. 1 of R1) | presumably https://rcat.org/cpgs/ | **Not opened** | Consent / information content — could not verify. |

Not issued by RCAT, but in the college journal and relevant to 2023–2026 topics: GLP-1 receptor agonists — editorial, Thai J Anesthesiol 2026;52(5):297–306, states **no RCAT position** [S8]; cannabis — editorial 2022;48(3):177 [S10]; NORA — editorial 2022;48(2):83–86.
No RCAT document was found (journal search + issue tables of contents 47(4) and 52(1)–52(5) [S11]) for: monitoring standards, post-anesthesia care, anesthesia record, sedation/MAC, pediatric, obstetric, difficult airway, neuromuscular monitoring, anticoagulants with regional anesthesia, perioperative diabetes. These may exist only on rcat.org (section 5).

---

## 2. Corrections

### A. Pre-operative tests — `invRequired` (kb.js 393–418)

**E1 — "RCAT 2021" is credited with a test list it does not contain**
- Where: kb.js 393 comment; schemas.js 162 intro; helpers2.js 81; reason strings in kb.js 405–416.
- Current: section says "RCAT 2021: … Below is the minimum required".
- Finding: R1 has **no investigation table and no age thresholds**. It says only: choose tests by age, disease, drugs and type of surgery; most ODS cases are low-risk so test only when indicated; coagulogram for a history of abnormal bleeding; LFT when jaundice is found; abnormal Hct / platelet / ECG / CXR → refer. For the initial tests it defers to the RCAT 2019 advisory (R9, not opened).
- Fix (intro, ready to use):
  - TH: `ราชวิทยาลัยวิสัญญีแพทย์ฯ 2564: เลือกส่งตรวจตามอายุ โรค ยา และชนิดการผ่าตัด ไม่ตรวจเป็นกิจวัตร (ระบุเฉพาะ coagulogram เมื่อมีประวัติเลือดออกผิดปกติ และ LFT เมื่อตรวจพบตัวเหลือง) เกณฑ์ย่อยด้านล่างเป็นของ NICE NG45 (2016, ผู้ใหญ่อายุ > 16 ปี), AHA/ACC 2024 (ยืนยัน 2026), ASA 2012 และ ESAIC 2018/2025 — แต่ละข้อระบุที่มากำกับ`
  - EN: `RCAT 2021: order tests by age, disease, drugs and surgery — nothing routine (it names only a coagulogram for a bleeding history and LFT for jaundice). The detailed triggers below come from NICE NG45 (2016, adults > 16 y), AHA/ACC 2024 (reaffirmed 2026), ASA 2012 and ESAIC 2018/2025; each reason shows its source.`
  - Add a source tag to every reason: `[RCAT]`, `[NICE]`, `[AHA 2a]`, `[AHA 2b]`, `[ASA]`, `[ESAIC]`, `[local]`. Keep `[RCAT]` only on the two reasons that already carry it (coag–bleeding history, LFT–jaundice).
  - Add a fixed "not routine" line under the list — EN: `Not routine in any patient: chest X-ray, resting echocardiography, lung function tests, urine dipstick, HbA1c without diabetes, sickle-cell test, PT/aPTT without a bleeding history, ECG before low-risk surgery in asymptomatic patients, anti-HIV.` TH: `ไม่ส่งตรวจเป็นกิจวัตร: ภาพรังสีทรวงอก, echocardiography, สมรรถภาพปอด, urine dipstick, HbA1c ในผู้ไม่เป็นเบาหวาน, sickle cell, PT/aPTT เมื่อไม่มีประวัติเลือดออก, ECG ก่อนผ่าตัดความเสี่ยงต่ำในผู้ไม่มีอาการ, anti-HIV` (sources: E3, E6–E9, E30, E33–E35).
- Source: [S1] P. Confidence: high.

**E2 — ECG reason "cardiovascular disease or arrhythmia" fires on non-cardiac problems and misses real ones (regex bug)**
- Where: kb.js 411, first `has(/Hypertension|Heart|MI|…/i)`.
- Current: `MI` with the `i` flag matches any label containing "mi". Tested false positives: Anemia, Severe anemia, Thalassemia, Dyslipidemia, **Obesity (BMI 30–39.9), Morbid obesity (BMI ≥ 40)**, Mild lung disease, Hypovolemia, Hypoalbuminemia, Hypo-/Hyperglycemic items, all Na/K/Ca/PO₄/Mg "-emia" items, Hypo-/Hyperthermia, both MH items, Systemic sclerosis, DIC, Autism with severe limitations, Acute hypoxic-ischemic encephalopathy, Ischemic bowel, Peripartum hemorrhage with hemodynamic instability. Tested misses: CVA/TIA > 3 mo, CVA/TIA < 3 mo, Peripheral arterial disease, Aortic aneurysm, Aortic dissection, Premature ventricular complex, Another abnormal ECG, Cardiomegaly, Post-cardiac surgery, (Post-)cardiac arrest, Pericardial effusion, mechanical circulatory support, ECMO.
- Fix (tested; selects exactly the cardiovascular items, no false positives):
  ```js
  const CVD = /Coronary|\bMI [<>]|ischemia|[Hh]eart failure|[Cc]ardiomyopathy|Valvular|valve|Congenital heart|Pulmonary hypertension|Atrial fibrillation|arrhythmia|Premature ventricular|Tachycardia|Bradycardia|Atrioventricular block|abnormal ECG|CIED|Peripheral arterial|CVA\/TIA|[Aa]ortic (aneurysm|dissection)|Cardiomegaly|[Cc]ardiac arrest|Post-cardiac surgery|Pericardial effusion|mechanical circulatory|ECMO/;   // no i flag
  const HTN = /^Hypertension —|Malignant hypertension|Gestational hypertension/;
  const DM  = /^Diabetes —|^Insulin-dependent diabetes|^Gestational diabetes/;      // excludes Diabetes insipidus
  const RENAL = /kidney|ESRD|dialysis|Nephrotic/i;
  ```
- Source: code test; AHA list of conditions (CHD, significant arrhythmia, PAD, cerebrovascular disease, structural heart disease) [S18] P. Confidence: high.

**E3 — ECG indications are stricter than AHA/ACC and NICE (over-testing in low-risk surgery; "consider" items shown as required)**
- Where: kb.js 411.
- Current: any hypertension / diabetes / renal label → ECG required whatever the surgery; ASA 2 + intermediate → required; age ≥ 65 + major → required; "elevated-risk surgery (AHA IIb)" → required.
- Fix — two tiers (`opt` per reason instead of per test):

  | Tier | Rule | Reason text (EN / TH) | Source |
  |---|---|---|---|
  | Recommended | `elev && (has(CVD) \|\| cvSymptoms)` where `elev = pc.risk !== 'low'` | Known CV disease or symptoms + elevated-risk surgery / โรคหัวใจและหลอดเลือดหรือมีอาการ + ผ่าตัดความเสี่ยง ≥ 1% | AHA 2a |
  | Recommended | `asa >= 3 && grade !== 'minor'` | ASA ≥ 3 with intermediate/major surgery | NICE "yes" |
  | Recommended | `asa === 2 && grade === 'major'` | ASA 2 with major surgery | NICE "yes" |
  | Consider | `asa === 2 && grade === 'int' && (has(CVD) \|\| has(HTN) \|\| has(RENAL) \|\| has(DM))` | ASA 2, intermediate surgery, CV / renal / diabetes comorbidity | NICE "consider" |
  | Consider | `asa >= 3 && grade === 'minor' && noEcg12mo` | ASA ≥ 3, minor surgery, no ECG in 12 months | NICE "consider" |
  | Consider | `asa === 1 && grade === 'major' && age > 65 && noEcg12mo` | Age > 65, major surgery, no ECG in 12 months | NICE "consider" |
  | Consider | `elev && !has(CVD) && !cvSymptoms` | Asymptomatic, elevated-risk surgery (baseline) | AHA 2b |
  | Do not list | `pc.risk === 'low' && !cvSymptoms` and no NICE row applies | show note: "Routine ECG not recommended before low-risk surgery in asymptomatic patients (AHA COR 3: no benefit)" / ไม่แนะนำ ECG เป็นกิจวัตรในผู้ป่วยไม่มีอาการที่ผ่าตัดความเสี่ยงต่ำ | AHA 3 |

  `cvSymptoms` = chest pain, dyspnea, undiagnosed palpitations, syncope or murmur (new field or abnormal heart exam). Where the two sources disagree for a low-risk procedure in an ASA 3 patient, show it as "consider".
- Source: AHA/ACC 2024 §4.1 [S18] P (unchanged in the 2026 reaffirmation [S19]); NICE NG45 tables [S14] P (poster) + S (BJUI reprint). Confidence: high.

**E4 — CBC: "ASA ≥ 3 with intermediate+ surgery" is shown as required**
- Where: kb.js 405.
- Current: `asa >= 3 && grade !== 'minor'` → required.
- Fix: required = `grade === 'major'` (NICE: all ASA grades). Consider = `asa >= 3 && grade === 'int' && (has(CVD) || has(RENAL))` with text "CV or renal disease with symptoms not recently investigated" (NICE). Keep the clinical-indication reasons but tag them `[ASA]`: anemia / bleeding / hematologic disease, liver disease (add `Cirrhosis`), extremes of age, invasive procedure. Tag "expected blood loss ≥ 500 mL" and "cesarean delivery" `[local]`. Add `Cancer (oncologic state)|Advanced cancer` to the hematology regex (currently only `malignancy|chemotherapy`). Minor surgery: never from grade/ASA alone (NICE "not routinely" for all ASA grades).
- Source: [S14]; ASA advisory summary [S15] S. Confidence: high (NICE), medium (ASA, secondary).

**E5 — Kidney function: required for every hypertension / diabetes / heart-failure label regardless of surgery; intermediate + ASA ≥ 3 missing**
- Where: kb.js 406–407.
- Current: `has(/Diabetes|Hypertension|Heart failure/i)` → required (also matches Diabetes insipidus and gestational labels); drug classes → required; no rule for intermediate surgery with ASA ≥ 3; "major surgery with age ≥ 65" in an ASA 1 patient is the app's own threshold (NICE says "consider if at risk of AKI"; its only age cut-off is "over 65" for ECG).
- Fix (NICE grid; "kidney function" = eGFR, electrolytes, creatinine ± urea, so merge `renal` and `lyte` or trigger both together):

  | Surgery | ASA 1 | ASA 2 | ASA 3–4 |
  |---|---|---|---|
  | Minor | not routine | not routine | consider if at risk of AKI |
  | Intermediate | not routine | consider if at risk of AKI | **yes** |
  | Major / complex | consider if at risk of AKI | **yes** | **yes** |

  Always recommended: known kidney disease — label "eGFR + urine protein in known CKD" (ESAIC 2025 R7.1, 1C). `akiRisk` working definition for the "consider" cells (app definition, the NICE AKI guideline itself was not opened): CKD, heart failure, diabetes, liver disease, sepsis/hypovolemia, age ≥ 65, or ACEI/ARB/ARNI/diuretic/MRA/NSAID. Rename the row to `Creatinine + eGFR (± BUN)`; ESAIC prefers eGFR to creatinine alone (2B).
- Source: [S14]; ESAIC 2025 [S17] P; ESA 2018 [S16] (translation of primary). Confidence: high.

**E6 — Glucose / HbA1c: wrong match and one label for two different tests**
- Where: kb.js 408.
- Current: `/Diabetes|diabetes/i` also matches **Diabetes insipidus**; label "Glucose / HbA1c (≤ 3 months)" is also applied to steroid therapy and BMI ≥ 40, i.e. HbA1c in people without diabetes.
- Fix: split.
  - `hba1c` — "HbA1c (if none in the last 3 months)" when `has(DM)` only. Note text: "Do not test HbA1c in people without diagnosed diabetes (NICE)".
  - `glu` — "Plasma glucose", **consider**: steroid therapy / Cushing `[ASA]`; BMI ≥ 40 `[ESAIC 2018, 2C]`; major orthopaedic or vascular surgery `[ESAIC 2018, 2A]`; diabetes (day-of-surgery capillary glucose) `[local]`.
- Source: NICE 1.5–1.6 [S14] P; ESA 2018 [S16]. Confidence: high.

**E7 — Coagulation: regex bug and wrong test for LMWH / DOAC**
- Where: kb.js 409.
- Current: `/…|DIC|…/i` matches **Pediculosis** and **Jaundice** (tested), so head lice produce "bleeding history (RCAT 2021)". "On anticoagulants → PT/INR, aPTT" for every anticoagulant. Hepatitis B/C infection (carrier) counts as "liver disease".
- Fix:
  ```js
  const BLEED = /Coagulopathy|Hemophilia|Disseminated intravascular|Thrombocytopenia/;           // + new bleeding-history question (E36)
  const LIVER = /Cirrhosis|Active hepatitis|Jaundice|Abnormal LFT|Esophageal varices|Ascites/;
  ```
  - Bleeding history / known disorder → required `[RCAT]` `[ESAIC 1B: history first]`.
  - Chronic liver disease → **consider** when ASA ≥ 3 and surgery intermediate/major `[NICE]`.
  - Warfarin (`Vitamin K antagonist`) → "INR before surgery" required `[local/AHA row in DRUGS]`. Unfractionated heparin → aPTT.
  - LMWH / DOAC → **do not request PT/aPTT**; reason text: "Routine clotting tests do not measure DOAC effect — record time of last dose and creatinine clearance" / การตรวจ PT, aPTT ไม่บอกฤทธิ์ DOAC — บันทึกเวลายาครั้งสุดท้ายและ CrCl `[NICE]`.
  - Sepsis → keep, tag `[local]`.
- Source: [S1] P; [S14] P/S; [S16]. Confidence: high.

**E8 — Chest X-ray: stable disease triggers it; breast surgery is labelled "intrathoracic"**
- Where: kb.js 412.
- Current: COPD, Old TB, bronchiectasis, any heart-failure label → required; `pc.site === 'chest' && pc.k !== 'breastMinor'` → "intrathoracic surgery" — this is true for `breast` (mastectomy), whose site is also `'chest'`.
- Fix: all CXR reasons become **consider**, with the header note "Not routine (NICE; ESAIC 2018 1C). Stable COPD, stable cardiac disease, smoking, age or a resolved URI are not by themselves indications (ASA 2012)".
  ```js
  const CXR_ACUTE = /Pneumonia|Pleural effusion|Pulmonary edema|Pneumothorax|ARDS|Acute respiratory failure|Severe respiratory distress|Tuberculosis infection|Another abnormal chest imaging|Decompensated heart failure|Goiter with airway compression|Upper airway obstruction|Lower airway obstruction/;
  const intrathoracic = ['esophagectomy','vats','thoracotomy','cardiac'].includes(pc.k);
  ```
  Reasons: new/unstable cardiopulmonary symptoms or acute chest disease `[ASA]`; intrathoracic surgery `[local]`; airway compression `[local]`. "Old TB" / COPD only with new symptoms; a Thai TB-screening policy would be `[local]` (no RCAT statement found).
- Source: NICE 1.8 [S14] P; [S15] S; [S16]. Confidence: high.

**E9 — Echocardiography: misses moderate valve disease and murmurs; fires on stable heart failure**
- Where: kb.js 415.
- Current: `/Severe valve|valve|murmur/i` matches only "Severe valve dysfunction" (tested) — not "Valvular heart disease — mild/moderate", and there is no murmur item. "Heart failure — severely reduced EF" (stable) and "Pulmonary hypertension" trigger it.
- Fix (still `opt` unless COR 1):
  - COR 1: clinically suspected moderate or greater valve stenosis/regurgitation (murmur with symptoms, or `/Valvular|valve/` with no echo in the last 12 months or a change in symptoms) before elective elevated-risk surgery.
  - COR 1: new dyspnea, physical signs of heart failure, or suspected new/worsening ventricular dysfunction (`Decompensated heart failure`, `Peripartum cardiomyopathy`, CV step "Decompensated heart failure").
  - COR 2a: known heart failure with worsening dyspnea or other change in clinical status.
  - Do not list (COR 3: no benefit): asymptomatic, clinically stable patients — including stable reduced EF.
  - NICE wording for the hint: "Murmur + any cardiac symptom, or signs/symptoms of heart failure; do a resting ECG first and discuss with the anesthetist".
  - Pulmonary hypertension: keep as `[local]` (not in the AHA sections opened).
  - The 12-month window is taken from the AHA statement on asymptomatic moderate/severe AS with an echo "within the past year"; label it `[local reading]`.
- Source: AHA §4.2.1 [S18] P; valve recommendations from the AHA slide set [S18b] S; NICE 1.9 [S14] P. Confidence: high (LV function), medium (valve, secondary).

**E10 — BNP / NT-proBNP trigger does not match the AHA recommendation**
- Where: kb.js 416; views.js 412.
- Current: needs METs < 4 or unknown **and** (ASA ≥ 3 or age ≥ 65). ASA 3 is used as a proxy for cardiovascular disease; patients with known CVD and good functional capacity are missed; age ≥ 45 with symptoms is missed. Reference page says "BNP ≥ 92".
- Fix: `consider` when `elev && (has(CVD) || age >= 65 || (age >= 45 && cvSymptoms))` — reason "Known CVD, age ≥ 65, or age ≥ 45 with symptoms + elevated-risk surgery (AHA 2a)". Keep poor/unknown functional capacity as an added emphasis, not a condition. Thresholds: **BNP > 92 ng/L, NT-proBNP ≥ 300 ng/L**. Optional second line: "ESAIC 2025: RCRI > 2 + high-risk surgery — consider natriuretic peptide (2C), combine with DASI (1C)".
- Source: AHA §3.4 [S18] P; thresholds [S18b] S; [S17] P. Confidence: high.

**E11 — Pregnancy test is shown as a required test**
- Where: kb.js 413.
- Current: required for every female 12–50 y who is not pregnant/menopausal.
- Fix: `opt`; label "Pregnancy status — ask; test with consent if any doubt" / ถามโอกาสตั้งครรภ์ในวันผ่าตัด บันทึกการพูดคุย และตรวจเมื่อไม่แน่ใจโดยได้รับความยินยอม. Add two fields: `asked` (yes/no) and `consent` (yes/declined). Tag the 12–50 y window `[local]` (no source gives an age range).
- Source: NICE 1.3 [S14] P; ASA advisory [S15] S. Confidence: high.

**E12 — NICE triggers are applied outside the NICE population**
- Where: whole function.
- Current: grade × ASA rules run for children, pregnant women (cesarean), cardiac surgery and craniotomy.
- Fix: `const niceScope = age > 16 && !pregnant && !pc.cardiac && !['vats','thoracotomy','esophagectomy','craniotomy'].includes(pc.k);` Apply the NICE grade × ASA reasons only when `niceScope`; otherwise show only disease-, drug- and procedure-specific reasons and the note "NICE NG45 does not cover children ≤ 16 y, pregnancy, cardiothoracic surgery or neurosurgery — follow local protocol".
- Source: NICE NG45 overview [S14] P. Confidence: high.

**E13 — A result of any age satisfies a requirement**
- Where: `have` arguments in kb.js 405–416 (`lb.Hb != null`, `!!p.ekg`, …).
- Fix: store a date with each result and treat as available only if within: 6 months for blood tests when the history has not changed (ASA 2012); 12 months for ECG (NICE); 3 months for HbA1c (NICE); otherwise show "outdated — repeat?" (amber, not red).
- Source: [S15] S; [S14] P. Confidence: medium.

### B. Fasting — `npoGuide` (schemas.js 14) and NPO fields

**E14 — Hours are right; citation, scope and three items are missing**
- Where: schemas.js 13–15; views.js 420 heading; views.js 430 source list.
- Current: 2 / 4 / 6 / 8 h table labelled "RCAT 2021". The only RCAT item in the source list is the PAC guideline.
- Verified: 2 h clear fluids, 4 h breast milk, 6 h formula / non-human milk / light meal, 8 h heavy meal are exactly the RCAT fasting guideline (R2), which adapts ASA 2017 and applies to healthy patients of **all ages**. RCAT explicitly keeps 2 h for children while noting the European 1-h advice.
- Fix (ready to use):
  - TH: `<b>แนวทางงดน้ำและอาหาร (ราชวิทยาลัยวิสัญญีแพทย์ฯ 2564)</b> — ผู้ป่วยแข็งแรงทุกวัย ผ่าตัด/หัตถการแบบนัดล่วงหน้า<table class="mini"><tr><td>ของเหลวใส: น้ำเปล่า น้ำหวาน น้ำผลไม้ไม่มีกาก น้ำอัดลม ชา/กาแฟดำ (ไม่รวมแอลกอฮอล์และนม) ดื่มได้ไม่จำกัดปริมาณ</td><td>2 ชม.</td></tr><tr><td>นมแม่</td><td>4 ชม.</td></tr><tr><td>นมผสม นมวัว นมจากสัตว์หรือพืชอื่น</td><td>6 ชม.</td></tr><tr><td>อาหารมื้อเบา (ขนมปัง โจ๊ก/ข้าวต้มปลาหรือไก่สับ ไม่ทอด ไม่มัน)</td><td>6 ชม.</td></tr><tr><td>อาหารมื้อหนัก (เนื้อวัว เนื้อหมู ของทอด ไขมันสูง ปริมาณมาก)</td><td>8 ชม.</td></tr><tr><td>ลูกอม หมากฝรั่ง</td><td>2 ชม. — ถ้าเคี้ยว/อมจนถึงก่อนให้ยา ไม่ต้องเลื่อนผ่าตัด ให้คายออกก่อน</td></tr></table><p>แนะนำให้ดื่มของเหลวใสได้ถึง 2 ชม. ก่อนผ่าตัด และระบุเวลา/ชนิดอาหารให้ผู้ป่วยชัดเจน ไม่ครอบคลุม: โรคอ้วน เบาหวาน กรดไหลย้อน ตั้งครรภ์ ไส้เลื่อนกระบังลม ลำไส้อุดตัน ผ่าตัดฉุกเฉิน — พิจารณาเป็นราย ๆ</p><p class="muted">ต่างประเทศ: ASA 2023 — ผู้ใหญ่ดื่มน้ำใสที่มีคาร์โบไฮเดรตได้ถึง 2 ชม. (ราว 400 mL); เด็ก หลักฐานไม่พอจะเลือก 1 หรือ 2 ชม. • ESAIC 2022 (เด็ก) — น้ำใส 1 ชม. นมแม่ 3 ชม. นมผสม 4 ชม. อาหาร 6 ชม. • ฉันทามตินานาชาติ 2026 (ผู้ใหญ่) — สถานพยาบาลอาจมีระเบียบให้ดื่มน้ำใสได้ใกล้กว่า 2 ชม.</p>`
  - EN: `<b>Fasting guide (RCAT 2021)</b> — healthy patients of any age, elective surgery or procedures<table class="mini"><tr><td>Clear fluids: water, sweet drinks, pulp-free juice, carbonated drinks, black tea/coffee (no alcohol, no milk) — volume not limited</td><td>2 h</td></tr><tr><td>Breast milk</td><td>4 h</td></tr><tr><td>Infant formula, cow's and other animal or plant milks</td><td>6 h</td></tr><tr><td>Light meal (bread, plain rice porridge with fish or minced chicken; not fried or fatty)</td><td>6 h</td></tr><tr><td>Heavy meal (beef, pork, fried or fatty food, large portions)</td><td>8 h</td></tr><tr><td>Sweets, chewing gum</td><td>2 h — if used up to induction, do not postpone; remove first</td></tr></table><p>Encourage clear fluids until 2 h before surgery and give each patient the exact time and food type. Outside the scope: obesity, diabetes, GERD, pregnancy, hiatal hernia, bowel obstruction, emergency surgery — decide case by case.</p><p class="muted">International: ASA 2023 — adults should drink carbohydrate-containing clear liquids until 2 h (about 400 mL); children: evidence insufficient to choose 1 h over 2 h. ESAIC 2022 (children) — clear fluids 1 h, breast milk 3 h, formula 4 h, solids 6 h. International consensus 2026 (adults) — institutions may adopt protocols allowing clear fluids closer than 2 h.</p>`
  - Source list (views.js 430): add `ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย. แนวทางเวชปฏิบัติสำหรับการงดน้ำและอาหารก่อนได้รับการผ่าตัดและหัตถการ. Thai J Anesthesiol 2021;47(4):380–7.`
- Which rule is Thai: the whole table (2-4-6-6-8, gum 2 h) is RCAT; the grey line is international and differs only for children (ESAIC 1-3-4) and for liberal clear-fluid protocols.
- Comparison for the coordinator (hours before anesthesia):

  | Item | RCAT 2021 (Thai, all ages) | ASA 2017 + 2023 | ESA 2011 (adults and children) | ESAIC 2022 (children) | Consensus 2026 (adults, not a society guideline) |
  |---|---|---|---|---|---|
  | Clear fluids | 2 | 2; carbohydrate drinks recommended in adults; no 1-h recommendation for children (insufficient evidence) | 2; tea/coffee with milk up to one fifth counts as clear | **1** | 2, or less under an institutional protocol |
  | Breast milk | 4 | 4 | 4 | **3** (also fortified) | — |
  | Formula / non-human milk | 6 | 6 | 6 | **4** (secondary source) | 6 (non-clear liquids) |
  | Light meal / solids | 6 | 6 | 6 | 6 (light breakfast 4 h "may be tolerated") | ≥ 6 |
  | Heavy, fried, fatty, meat | 8 | 8 or more | — | — | 8 or more for large fatty meals |
  | Gum / sweets | 2 h cut-off; do not postpone if used later | do not delay; remove before sedation | no reason to cancel or delay | — | allowed until transfer |
- Source: [S2] P (two separate reads); ASA 2023 [S20] P; ESAIC 2022 abstract [S23] P, formula 4 h / solids 6 h from [S23b] S; ESA 2011 [S22] P; consensus 2026 [S24] P. Confidence: high (RCAT, ASA 2023), medium (ESAIC formula 4 h).

**E15 — Pre-op form offers only "AMN (after midnight)" or free text**
- Where: schemas.js 185–186 (pre-op); 404 (consult reply already has "Per RCAT").
- Finding: RCAT recommends clear fluids up to 2 h and a stated time/food type; "nothing after midnight" is not its recommendation.
- Fix: options `[{v:'rcat', th:'ตามแนวทางราชวิทยาลัยฯ (น้ำใส 2 / นมแม่ 4 / นม-อาหารเบา 6 / อาหารหนัก 8 ชม.)', en:'Per RCAT (clear 2 / breast milk 4 / milk or light meal 6 / heavy meal 8 h)'}, {v:'amn', th:'งดอาหารหลังเที่ยงคืน + น้ำใสได้ถึง 2 ชม. ก่อนผ่าตัด', en:'No solids after midnight + clear fluids until 2 h before'}, {v:'other', …}]`, default `rcat`; plus the time fields in E38.
- Source: [S2] P. Confidence: high.

### C. ASA Physical Status — `ASA_RULES` (kb.js 6–32) and `asaFloor` (35–52)

Reference text: ASA statement, approved 15 Oct 2014, last amended 13 Dec 2020 [S13]. All 80 rule labels exist in `LISTS.ros` (tested).

**E16 — Obstetric rules are skipped unless "Pregnancy" is also ticked**
- Where: kb.js 39, 42 (`x.g === 'o' && pregnant`).
- Current: ticking "Preeclampsia with severe features", "Eclampsia", "Uterine rupture" etc. without "Pregnancy" gives no floor; post-partum cases (hemorrhage, cardiomyopathy) are no longer "pregnant".
- Fix: `const ob = probs.has('Pregnancy') || probs.has('Multiple pregnancy') || [...probs].some(x => /Gestational|Preeclampsia|HELLP|Eclampsia|Peripartum|Placenta|Uterine rupture/.test(x)) || (procOf(r) || {}).k === 'cesarean' || !!r.pregW;` then `x.g === 'o' && ob`; when `ob` and "Pregnancy" is not ticked still add the ASA II "Normal pregnancy" floor for antepartum cases.
- Source: [S13]; code. Confidence: high.

**E17 — Ex-smokers are classed as current smokers**
- Where: kb.js 48; schemas.js 6 (`STOP` placeholder "e.g. 6 weeks / still using"), 107.
- Current: floor 2 unless the free text starts with `เลิก`, `quit` or `stopped`. Tested: "6 สัปดาห์", "6 weeks", "หยุดมา 10 ปี", "ex-smoker 5 y" → all treated as current smoker. Applies to children too; ROS item "Heavy smoker" has no rule.
- Fix: add `smokeStatus` radio (`never` / `current` / `ex` + quit date). Floor 2 ("Current smoker") only when `smokeStatus === 'current'` or "Heavy smoker" is ticked, adults only. The ASA table gives no example for ex-smokers — no automatic floor.
- Source: ASA adult II "current smoker"; ASA I "non-smoking" [S13]. Confidence: high.

**E18 — Any alcohol use forces ASA ≥ 2**
- Where: kb.js 49.
- Current: `r.alcohol === 'yes'` → "Social alcohol drinker" (2).
- Finding: ASA I example is "no or minimal alcohol use".
- Fix: `alcoholLevel` radio: `none/minimal` (no floor) / `social` (2) / `dependence or abuse` (3, same as the ROS item). Adults only; remove the duplicate when the ROS item "Social alcohol drinker" is also ticked.
- Source: [S13]. Confidence: high.

**E19 — Measured BMI is ignored when an obesity problem is ticked**
- Where: kb.js 43–47.
- Current: if "Obesity (BMI 30–39.9)" is ticked and the measured BMI is 42, the floor stays 2.
- Fix: always compute from height/weight (adults): `b >= 40 → 3`, `b > 30 → 2`; de-duplicate against the ticked item by keeping the higher; show a mismatch warning. Children: do not compute — ASA uses "abnormal BMI percentile for age" (II) and "morbid obesity" (III), which need growth charts.
- Source: ASA adult II "obesity (30<BMI<40)", III "morbid obesity (BMI ≥40)" [S13]. Confidence: high.

**E20 — Pediatric OSA is placed in ASA III whatever its severity**
- Where: kb.js 15 `['OSA/OHS', 3, 'p', 'OSA']`.
- ASA: pediatric II "mild/moderate OSA"; pediatric III "severe OSA". No adult OSA example.
- Fix: `['OSA/OHS', 2, 'p', 'Mild/moderate OSA']` and a new ROS item `['Severe OSA', 3, 'p', 'Severe OSA']`.
- Source: [S13]. Confidence: high.

**E21 — Heart failure in children and in pregnancy is under-classified**
- Where: kb.js 11, 21.
- Current: "Heart failure — moderately reduced EF" `'*'` → 3 (also for children); "Decompensated heart failure" `'a'` → 4 (children and pregnant adolescents get nothing); "Heart failure — EF > 40%" no rule.
- ASA: pediatric IV "congestive heart failure"; pediatric V "decompensated congestive heart failure"; obstetric IV "uncorrected/decompensated heart disease, acquired or congenital".
- Fix (rows):
  ```js
  ['Heart failure — moderately reduced EF (30–40%)', 3, 'a', 'Moderate reduction of EF'],
  ['Heart failure — EF > 40% (stable)', 4, 'p', 'Congestive heart failure'],
  ['Heart failure — moderately reduced EF (30–40%)', 4, 'p', 'Congestive heart failure'],
  ['Heart failure — severely reduced EF (< 30%)', 4, '*', 'Severe reduction of EF'],
  ['Decompensated heart failure', 4, 'a', 'Not an ASA example — local rule', 'app'],
  ['Decompensated heart failure', 5, 'p', 'Decompensated congestive heart failure'],
  ['Decompensated heart failure', 4, 'o', 'Uncorrected/decompensated heart disease, acquired or congenital'],
  ['Congenital heart disease — unrepaired, stable', 4, 'o', 'Uncorrected/decompensated heart disease, acquired or congenital'],
  ['Congenital heart disease — symptomatic', 4, 'o', 'Uncorrected/decompensated heart disease, acquired or congenital'],
  ```
  The EF ranges (30–40 %, < 30 %) are the app's own; ASA gives no numbers — say so in the example text.
- Source: [S13]. Confidence: high.

**E22 — "Presence of CIED" → ASA III for every device and age**
- Where: kb.js 11.
- ASA: adult III "implanted pacemaker"; pediatric IV "automatic implantable cardioverter-defibrillator". ICD/CRT in adults and loop recorders are not ASA examples.
- Fix: in `asaFloor`: adult + pacemaker/CRT-P/leadless → 3 (ASA example); adult + ICD/CRT-D → 3 flagged `app`; pediatric + ICD/CRT-D (`/ICD|CRT-D/.test(r.ciedType)`) → 4 (ASA example); "Implantable loop recorder" → no floor.
- Source: [S13]. Confidence: high.

**E23 — ASA examples missing from the app (ready-to-add rows)**
- Pediatric II: `['Epilepsy — well controlled', 2, 'p', 'Well controlled epilepsy']`, `['Diabetes — well controlled', 2, 'p', 'Non-insulin dependent diabetes mellitus']`, new ROS items `['Cancer in remission', 2, 'p', 'Oncologic state in remission']`, `['Autism with mild limitations', 2, 'p', 'Autism with mild limitations']`, `['Abnormal BMI percentile for age', 2, 'p', 'Abnormal BMI percentile for age']`; by interpretation (flag `app`): `['Congenital heart disease — repaired', 2, 'p', 'Asymptomatic congenital cardiac disease']`, arrhythmia items when controlled → "Well controlled dysrhythmias".
- Pediatric III: `['Morbid obesity (BMI ≥ 40)', 3, 'p', 'Morbid obesity']`, `['Malnutrition', 3, 'p', 'Malnutrition']`, `['Kidney transplant', 3, 'p', 'History of organ transplantation']`, `['Severe OSA', 3, 'p', 'Severe OSA']`; age rule: full-term infant < 6 weeks old → 3 ("Full term infants <6 weeks of age"): `if ((NOW - new Date(p.dob)) / 864e5 < 42) why.push({ p: T('ทารกอายุ < 6 สัปดาห์', 'Infant < 6 weeks old'), min: 3, ex: 'Full term infants <6 weeks of age' })`.
- Pediatric IV: congestive heart failure, automatic ICD (E21, E22). Pediatric V: decompensated congestive heart failure (E21).
- Obstetric IV: uncorrected/decompensated heart disease (E21).
- Adult: nothing missing ("current smoker" is handled in `asaFloor`).
- Source: [S13]. Confidence: high.

**E24 — Rows that are the app's extrapolation, not ASA examples (must be labelled)**
- Where: kb.js 6–32; views.js 403–405 (the reference page titles the whole list "ASA 2020").
- Rows: Asthma — well controlled (for adults); Mild lung disease, Active hepatitis, Alcohol dependence/abuse, CIED, MI / CVA / CAD rows, ESRD rows, Ruptured aortic aneurysm (when applied to children through `'*'`); On peritoneal dialysis; On irregular/continuous hemodialysis; Decompensated heart failure (adult); Septic shock (combination); ARDS (the ASA text prints "ARD"); Eclampsia; **Peripartum hemorrhage with hemodynamic instability** (not in the ASA table at all); Chronic kidney disease (not on dialysis) → "renal failure"; "myopathy" in Muscular dystrophy/myopathy; "Potential" difficult airway; the word "Severe" in Severe endocrinopathy (child); numeric EF ranges; the BMI, smoking and alcohol logic.
- Fix: add a fifth element `src: 'asa' | 'app'` to each rule; show `app` rows with a badge "เกณฑ์ของหน่วยงาน / local rule" and a separate sub-table on the reference page; header becomes "ASA-approved examples (amended 13 Dec 2020) + local rules".
- Source: [S13] (the statement itself allows institution-specific examples that supplement the ASA-approved ones). Confidence: high.

**E25 — Example text / label wording**
- `['Asthma — well controlled', 2, '*', 'Mild lung disease']` → example "Asthma without exacerbation (pediatric); mild lung disease (adult)".
- `['Preeclampsia without severe features', 2, 'o', …]` — ASA wording is "controlled preeclampsia without severe features" (the example text is right; add "controlled" to the label or hint).
- `'Gestational diabetes — insulin / complicated'` → label "Gestational diabetes — complications or high insulin requirement" (ASA III is not "any insulin").
- `['Chronic kidney disease (not on dialysis)', 3, 'p', 'Renal failure']` — keep, flag as interpretation.
- views.js 398–401 summary examples are correct.
- Source: [S13]. Confidence: high.

**E26 — The floor is a hard validation error**
- Where: schemas.js 16 (`valid`), views.js 404 ("classes below … are locked").
- Finding: the ASA examples are "including, but not limited to"; the final class is assigned by the anesthesiologist on the day of care.
- Fix: keep the floor as a warning; allow a lower class with a mandatory reason (`asaOverride` text) that prints on the record. TH: `ต่ำกว่าตัวอย่างของ ASA (≥ ${m}) — โปรดระบุเหตุผล`; EN: `Below the ASA example (≥ ${m}) — give a reason`.
- Source: [S13]. Confidence: medium (design choice supported by the statement's wording).

### D. Other RCAT attributions

**E27 — Medication intro wording**
- Where: schemas.js 112–113.
- Current: "hold … ACEI/ARB and diuretics that morning; decide antiplatelets/anticoagulants together with the surgeon and physician."
- Fix: "… ACEI/ARB **taken for hypertension** …; decide antiplatelets, anticoagulants **and antiarrhythmics** with the surgeon and physician; other drugs — ask the treating physician." TH: `… ACEI/ARB ที่ใช้รักษาความดันโลหิตสูง … ยาต้านเกล็ดเลือด ยาต้านการแข็งตัวของเลือด และยาควบคุมจังหวะหัวใจ พิจารณาร่วมกับศัลยแพทย์และอายุรแพทย์ ยาอื่นให้ปรึกษาแพทย์ผู้รักษา`.
- Source: [S1] P. Confidence: high.

**E28 — 60 of 128 formulary rows cite "RCAT 2021"; about 51 have no RCAT basis**
- Where: kb.js 108 (`R.rcat`) and every `D(…, R.rcat)`.
- Finding: R1 names only beta-blockers and calcium-channel blockers (continue) and sulfonylureas, metformin, ACEI/ARB for hypertension and diuretics (omit the morning dose). Rows for antiepileptics, antiparkinson drugs, psychotropics, analgesics/opioids, inhalers, thyroid drugs, PPIs, immunosuppressants, hormones, vitamins, laxatives, etc. are general practice, not RCAT.
- Fix: keep `R.rcat` for CCB, diuretic/MRA and sulfonylurea rows and add it to metformin (currently ADA only); create `R.std = 'Standard perioperative practice (no RCAT statement)'` for the rest, or cite ESAIC 2018 where it applies. Differences to flag for the medication reviewer (ESAIC 2018, read in translation): lithium — stop 72 h before surgery (app: 24 h); irreversible MAO inhibitors — stop ≥ 2 weeks and switch to a reversible one (app: selegiline "may continue"); herbal products — stop 2 weeks (matches); SSRIs / antipsychotics — continue (matches). ACEI/ARB: Thai rule = omit on the morning of surgery (RCAT); AHA 2b = omit 24 h before — show both.
- Source: [S1] P; [S16] (translation of primary). Confidence: high for the attribution; medium for the ESAIC details.

**E29 — PAC checklist and education list omit RCAT items**
- Where: schemas.js 423, 438.
- Fix: `checked` add `'Alcohol & smoking'`; `edu` add `'Anesthesia options, risks & complications (leaflet given)'`, `'Stop smoking 4–8 wk / alcohol 2–8 wk'`, `'Report fever, cough or runny nose within 2–4 weeks before surgery'`, `'No legal decisions, alcohol or smoking for 24 h (ODS)'`, `'Protect the numb limb after a nerve block'`, `'Diet, early mobilisation and breathing exercises'`; split phone numbers into operating facility / nearby hospital / PAC. Add hint on "Recent URI": "Children: postpone non-urgent surgery ≥ 4 weeks after a respiratory infection (RCAT 2021)".
- Source: [S1] P. Confidence: high.

---

## 3. Improvements worth adding

**E30 — Urinalysis row (consider only).** Rule: urologic procedure or prosthesis/implant surgery, or urinary symptoms → "Urine microscopy/culture if a UTI would change the decision to operate"; never routine dipstick. Source: NICE 1.7 [S14] P; ASA [S15] S. Confidence: high.

**E31 — Thyroid function row (consider).** Rule: `Hyperthyroid|Hypothyroid|Goiter` or thyroidectomy → "TFT to confirm euthyroid state (result within 6 months if stable)". Source: Thai teaching document [S28] S only — label `[local]`. Confidence: low.

**E32 — OSA work-up.** When STOP-BANG ≥ 3 or BMI ≥ 40: "consider oximetry / sleep study and CPAP planning"; in obese patients also ECG and glucose/HbA1c. Source: ESA 2018 (STOP-BANG 1B; obesity 2B/2C) [S16]; RCAT 2021 uses STOP-BANG [S1]. Confidence: medium.

**E33 — Lung function / blood gas note.** Not routine. Rule: ASA ≥ 3 because of respiratory disease + intermediate/major surgery → "discuss PFT / ABG with a senior anesthetist"; RCAT lists pulmonology referral for PFT when findings are abnormal; thoracic resection → follow the thoracic pathway (ESAIC 2025 text mentions CPET when predicted DLCO < 40 % or FEV₁ < 60 %). Source: [S14] P; [S16]; [S1]; [S17] P. Confidence: medium.

**E34 — Sickle cell / thalassemia.** Show "No routine sickle-cell test (NICE). Ask personal and family history; in Thailand consider thalassemia/Hb E when anemia is microcytic — hemoglobin typing only if it changes management." Source: NICE 1.4 [S14] P; no Thai guidance located — `[local]`. Confidence: medium/low.

**E35 — Anti-HIV must never appear as an automatic requirement.** Add a static line under the list: TH `การตรวจ anti-HIV ต้องเป็นความสมัครใจ ได้รับความยินยอม และมีการให้การปรึกษาก่อน–หลังตรวจทุกครั้ง ผู้ป่วยปฏิเสธได้ — ไม่ใช่การตรวจก่อนผ่าตัดเป็นกิจวัตร`; EN `Anti-HIV testing is voluntary, needs consent and pre-/post-test counselling, and may be declined — it is not a routine pre-operative test.` Source: Thai Department of Disease Control HIV testing guideline 2563/2020 [S26] P (it does not mention surgery specifically). Confidence: medium.

**E36 — Structured bleeding history** (feeds E7): easy bruising, prolonged bleeding after dental extraction/surgery/childbirth, heavy menses, family history, antithrombotic or herbal use. Source: ESA 2018 (history + examination is the best screen, 1B) [S16]; RCAT coagulogram trigger [S1]. Confidence: high.

**E37 — Frailty.** Clinical Frailty Scale for age ≥ 65 or perceived frailty before elevated-risk surgery. Source: AHA 2a [S18] P; ESAIC 2025 R9.1–9.3 (1C) [S17] P. Confidence: high.

**E38 — Fasting record fields** (pre-op "prep", WHO sign-in): last solid/milk (time, type), last clear fluid (time), carbohydrate drink given (yes/no, volume), gum/sweets removed, computed fasting hours at induction with flags (< guideline = red; clear-fluid fast > 6 h = amber "prolonged fasting"), aspiration-risk checklist from RCAT Table 1, decision if non-compliant. Source: [S2] P; ASA 2023 [S20] P; consensus 2026 [S24] P. Confidence: high.

**E39 — PONV per RCAT.** Add the pediatric Eberhart score (age > 3 y, surgery > 30 min, personal/family history, strabismus surgery; 0–4 ≈ 10/10/30/50/70 %) for patients < 18 y, and print the RCAT prophylaxis count next to the Apfel result (1–2 factors → 2 agents; > 2 → 3–4 agents; high-harm cases treated as high risk). Source: [S3] P. Confidence: high.

**E40 — Temperature per RCAT 2024.** Pre-op temperature (within 1 h) and hypothermia-risk tick list; intra-op prompt every 30 min when anesthesia > 30 min; PACU temperature on arrival and at discharge with the ≥ 36 °C criterion in `pacuReadiness`. Source: [S6] P. Confidence: high.

**E41 — MH screening block** in past history (items in R7) with an automatic "MH-susceptible — trigger-free anesthesia" banner. Source: [S7] S. Confidence: medium.

**E42 — GLP-1 RA documentation and conflicting guidance.** Record drug, dose, route/frequency, date-time of last dose, duration, recent dose escalation, indication, GI symptoms, gastroparesis. Show both positions: multisociety 2024 and UK 2025 (continue for most; liquid diet / gastric ultrasound / RSI when high risk) versus ESAIC 2025 clinical practice statements (hold weekly agents ≥ 1 week — 2 weeks for obesity — and daily agents on the day; treat as full stomach). RCAT has no position. New 2026 data: 80 % of adolescents on GLP-1 RA had solids on gastric ultrasound after > 12 h fasting. Source: [S8] S; [S17] P; [S29] (PubMed abstract). Confidence: medium.

**E43 — Timing of the pre-anesthesia visit.** Show "Assessed within 30 days; re-checked by the attending anesthetist within 48 h before surgery" and warn when the pre-op record is older. Source: ESAIC 2025 R1.3 (clinical practice statement) [S17] P. Confidence: medium.

**E44 — Citations to update on the reference page.** (a) AHA/ACC: "2026 AHA/ACC/ACS/ASNC/HRS/SCA/SCCT/SCMR/SVM Guideline … Circulation 2026;154(13):e413–e504 — reaffirmation of the 2024 guideline, recommendations unchanged". (b) Add RCAT R2–R7. (c) Add ASA 2023 fasting update, ESAIC 2022 pediatric fasting, ESAIC 2025 pre-operative assessment (replaces the 2018 edition for organisation, risk scores, frailty, GLP-1/SGLT2), Anaesthesia 2026 fasting consensus. (d) ESAIC adult fasting guideline: only the protocol is published (July 2026) — re-check in 2027. Source: [S19], [S17], [S20], [S23], [S24], [S25]. Confidence: high.

**E45 — Difficult-airway follow-through.** When "Expected difficult airway" = yes or a difficult airway occurred: record that the patient was informed, specific consent, and that an alert form/card was issued. Source: ESAIC 2025 R6.6 (1C) [S17] P. Confidence: high.

**E46 — Sedation score wording.** RCAT/TASP: 0 awake, 1 drowsy, 2 sedated but easily rousable, 3 difficult to rouse, S normal sleep; hold opioid at ≥ 2 or RR ≤ 10/min. The app's level-2 text ("falls asleep mid-conversation") is a different scale wording — align or cite its source. Source: [S4], [S5] P. Confidence: medium.

**E47 — Group & screen.** Tag "expected blood loss ≥ 500 mL" as `[local / MSBOS]`; none of the guidelines opened sets this threshold for cross-matching. Confidence: medium.

**E48 — Ask the user to open `https://rcat.org/cpgs/`** and send the 2019 pre-anesthesia advisory (baseline tests) and the monitoring / PACU / record / consent documents; E1 and section 5 should be revisited with them (Thai sources have first priority).

---

## 4. Verified correct (one line each)

- Fasting hours 2 / 4 / 6 / 8 in `npoGuide` and "Per RCAT (2-4-6-8 h)" = RCAT fasting guideline 2021 [S2] and ASA 2017 [S21].
- Smoking 4–8 weeks and alcohol 2–8 weeks hint (schemas.js 107, 434) = RCAT 2021 [S1].
- Continue beta-blockers and CCBs; omit sulfonylurea, metformin, ACEI/ARB, diuretics on the morning = RCAT 2021 [S1] (wording fix E27).
- STOP-BANG as the OSA screening tool = RCAT 2021 [S1]; also ESA 2018 1B [S16].
- ODS eligibility items (ASA 1–2 with BP < 180/110; no difficult airway / aspiration / OSA risk; no anesthetic allergy or MH family history; ex-preterm > 60 weeks PCA; low blood loss; pain controllable orally; caregiver, understanding, distance, telephone) = RCAT 2021 [S1].
- PAC "refer" triggers (schemas.js 435) = RCAT 2021 [S1].
- Coagulogram for bleeding history and LFT for jaundice labelled "RCAT 2021" = correct [S1].
- HbA1c within 3 months in diabetes = NICE 1.6 [S14].
- CBC for major surgery; kidney function for major surgery with ASA ≥ 2; ECG for ASA ≥ 3 with intermediate/major surgery and ASA 2 with major surgery = NICE "yes" cells [S14].
- "Elevated-risk surgery (AHA IIb)" class label for a baseline ECG without known CVD = COR 2b [S18] (should be optional, E3).
- Echo for suspected moderate–severe valve disease labelled COR I = correct [S18b]; echo and BNP shown as optional = appropriate.
- "AHA/ACC 2024 (reaffirmed 2026)" and DOI 10.1161/CIR.0000000000001472 = correct; recommendations identical [S19].
- ASA class definitions and the E modifier (schemas.js 93–94) = ASA statement [S13].
- ASA rows that match the ASA table exactly: adult II (controlled HTN, controlled DM, mild lung disease, social drinker, obesity 30–40); adult III (poorly controlled HTN/DM, COPD, BMI ≥ 40, active hepatitis, alcohol dependence/abuse, pacemaker, ESRD on regular dialysis, MI / CVA-TIA / CAD-stent > 3 months); adult IV (the same < 3 months, ongoing ischemia, severe valve dysfunction, severe EF reduction, shock, sepsis, DIC, ESRD not on regular dialysis); adult V (ruptured aneurysm, massive trauma, intracranial bleed with mass effect, ischemic bowel with cardiac disease/MODS); VI; pediatric III (PCA < 60 weeks, uncorrected stable CHD, asthma with exacerbation, poorly controlled epilepsy, insulin-dependent DM, oncologic state, muscular dystrophy, cystic fibrosis, organ transplant, brain/spinal cord malformation, symptomatic hydrocephalus, autism with severe limitations, metabolic disease, difficult airway, long-term parenteral nutrition); pediatric IV (symptomatic CHD, active sequelae of prematurity, acute HIE, ventilator dependence, endocrinopathy, severe trauma, severe respiratory distress, advanced oncologic state); pediatric V (ECMO, respiratory failure or arrest, malignant hypertension, hepatic encephalopathy); obstetric II (normal pregnancy, controlled gestational HTN, controlled preeclampsia without severe features, diet-controlled GDM); obstetric III (preeclampsia with severe features, GDM with complications or high insulin requirement, thrombophilia requiring anticoagulation); obstetric IV (HELLP/adverse event, peripartum cardiomyopathy EF < 40); obstetric V (uterine rupture) [S13].
- RCAT 2021's own appendix reproduces the same ASA 2020 table, so Thai and ASA examples do not differ [S1].
- Apfel items and risk bands (≥ 3 high) agree with RCAT PONV 2021 [S3].
- Asian BMI categories in `bmiText` are display-only and do not conflict with the ASA BMI cut-offs used for the floor.

---

## 5. Could not verify

- RCAT 2019 "Practice advisory for preanesthesia evaluation" (baseline laboratory list) and RCAT 2019 "Guidance for patient information about anesthesia" — hosted on rcat.org (robots-blocked); `anesthai.org` redirects to an unrelated site. A Thai hospital copy (prasathsp.com, SP-ANS-001-00) and gotoknow.org summaries could not be fetched.
- RCAT standards on intra-operative monitoring, post-anesthesia care, anesthesia record content, informed consent, sedation/MAC, pediatric, obstetric, difficult airway; any RCAT statement on neuromuscular monitoring, anticoagulants with regional anesthesia, perioperative diabetes, GLP-1 RA or cannabis. Only issues 47(4) and 52(1)–52(5) were read issue-by-issue; other years were searched by keyword only. A Ramathibodi-hosted "แนวทางพัฒนาการดูแลผู้ป่วย RA 2017" could not be opened (URL too long for the tool).
- RCAT MH guideline 2026 full text (only the review was read); RCAT COVID-19 2020 content; end of the RCAT hypothermia guideline (fluid warming, flow chart).
- ASA Physical Status statement on asahq.org: the reachable page shows the 2014 single-column version; the current URL was blocked. The 2020 text was read from a verbatim third-party copy and cross-checked against the Canadian Anesthesiologists' Society reproduction. Whether "ARD" means ARDS is not stated.
- NICE NG45 tables from the nice.org.uk HTML (garbled in extraction) — taken from the NICE poster and the BJU Int reprint, which agree. NICE definition of "at risk of AKI" (separate guideline) not opened. Whether NICE has scheduled an update: the page shows none.
- ASA 2012 pre-anesthesia advisory and ASA 2017 fasting guideline: secondary summaries only. ESA 2018: read in the ESAIC-hosted Portuguese translation. ESAIC 2022 pediatric: formula 4 h and solids 6 h from a secondary summary (abstract confirms 1 h and 3 h).
- AHA/ACC full text after section 4.4 (valve recommendations and the stepwise figure were taken from the AHA slide set); the 2026 reaffirmation was confirmed from PubMed and the ACC notice, not from the article itself.
- ESAIC 2025: last 7 % of the text not read. ESAIC adult fasting guideline 2026: protocol only.
- Thai Clinical Practice Guideline for Diabetes 2566 — perioperative section not found in the text retrieved. Thai Medical Council position on pre-operative anti-HIV testing. Thai policy on thalassemia screening before surgery. Thyroid-function timing. WHO checklist wording for the 500 mL threshold. Any Thai pediatric statement adopting 1-h clear fluids (none found; RCAT 2021 keeps 2 h).

---

## 6. Sources opened

| Key | Source | Type |
|---|---|---|
| S1 | RCAT. Pre-anesthesia Clinic Guideline for ODS and MIS. Thai J Anesthesiol 2021;47(4):388–394. https://he02.tci-thaijo.org/index.php/anesthai/article/view/252825 (PDF: /article/download/252825/171735) | P |
| S2 | RCAT. Preoperative or Pre-procedural Fasting Guidelines. Thai J Anesthesiol 2021;47(4):380–387. https://he02.tci-thaijo.org/index.php/anesthai/article/view/252824 (PDF: /article/download/252824/171734) | P |
| S3 | RCAT. Prevention and Treatment Guideline for PONV. Thai J Anesthesiol 2021;47(4):374–379. https://he02.tci-thaijo.org/index.php/anesthai/article/view/252823 (PDF: /download/252823/171733) | P |
| S4 | RCAT. Perioperative Pain Management for ODS and MIS. Thai J Anesthesiol 2021;47(4):395–407. https://he02.tci-thaijo.org/index.php/anesthai/article/view/252826 (PDF: /download/252826/171736) | P |
| S5 | RCAT and TASP. Clinical Guidance for Acute Postoperative Pain Management 2019, 2nd ed. Thai J Anesthesiol 2020;46(1):47–70. https://he02.tci-thaijo.org/index.php/anesthai/article/view/228095 (PDF: /download/228095/155237) | P |
| S6 | RCAT. Clinical guideline for prevention and management of perioperative hypothermia. Thai J Anesthesiol 2024;50(4):287–300. https://he02.tci-thaijo.org/index.php/anesthai/article/view/269964 (PDF: /download/269964/184010) | P (truncated) |
| S7 | Sereeyotin J, Bunchungmongkol N. From Susceptibility to Safety: Implementing Thailand Malignant Hyperthermia Guidelines 2026. Thai J Anesthesiol 2026;52(5):357–363. https://he02.tci-thaijo.org/index.php/anesthai/article/view/285907 | S (review of the RCAT guideline) |
| S8 | Amornyotin S. GLP-1 Receptor Agonists: What Anesthesiologists Need to Know? Thai J Anesthesiol 2026;52(5):297–306. https://he02.tci-thaijo.org/index.php/anesthai/article/view/285895 | S (editorial) |
| S9 | RCAT announcement on anesthesia for COVID-19 patients. Thai J Anesthesiol 2020;46(3 Suppl):113–118. https://he02.tci-thaijo.org/index.php/anesthai/article/view/243844 | metadata only |
| S10 | Amornyotin S. Cannabis: What Anesthesiologists Need to Know? Thai J Anesthesiol 2022;48(3). https://he02.tci-thaijo.org/index.php/anesthai/article/download/258554/176332/965840 | S (editorial) |
| S11 | Thai J Anesthesiol tables of contents: 47(4) 2021 (/issue/view/16679); 52(1)–52(4) 2026 (/issue/view/18959, 18960, 18961, 18962); 52(5) (/issue/current); archive (/issue/archive) | P (listings) |
| S12 | Siriraj Dept. of Anesthesiology, practice guideline AS-00-4-015-03 (pulmonary aspiration) — cites the RCAT fasting guideline as Announcement 2/2564. https://www2.si.mahidol.ac.th/department/anesthesiology/wp-content/uploads/2026/06/รวม-การสูดสำลักระหว่างการให้ยาระงับความรู้สึก-การป้องกัน-แก้ไข-และรักษา.pdf | S (institutional) |
| S13 | ASA Physical Status Classification System (Committee of Oversight: Economics; approved 15 Oct 2014, last amended 13 Dec 2020). Verbatim copy: https://dentistry.ky.gov/Documents/ASA_Classification_System.pdf ; reproduction with permission in CAS Guidelines 2025, Appendix 2: https://www.cas.ca/CASAssets/Documents/Practice-Resources/Guidelines/Appendix-2_2025.pdf ; asahq.org page (2014 version only): https://asahq.org/resources/clinical-information/asa-physical-status-classification-system | P text on third-party hosts |
| S14 | NICE NG45 Routine preoperative tests for elective surgery (April 2016). Overview https://www.nice.org.uk/guidance/ng45 ; recommendations https://www.nice.org.uk/guidance/ng45/chapter/recommendations ; poster https://nice.org.uk/guidance/ng45/resources/colour-poster-2423836189 ; reprint BJU Int 2018;121:12–16 https://www.baus.org.uk/_userfiles/pages/files/professionals/sections/PreopTests-Jan2018.pdf | P (+ S reprint) |
| S15 | ASA Practice Advisory for Preanesthesia Evaluation. Anesthesiology 2012;116(3):522–538 — summary at https://www.guidelinecentral.com/guideline/8964/ | S |
| S16 | De Hert S, et al. Pre-operative evaluation of adults undergoing elective noncardiac surgery: updated ESA guideline. Eur J Anaesthesiol 2018;35(6):407–465. PMID 29708905 (PubMed). [doi:10.1097/EJA.0000000000000817](https://doi.org/10.1097/EJA.0000000000000817). Text read in the ESAIC-hosted Portuguese translation: https://esaic.org/wp-content/uploads/2023/12/guidelines_esa_traduzido_e_publicado.pdf | P abstract + translation |
| S17 | Lamperti M, et al. Preoperative assessment of adults undergoing elective noncardiac surgery: updated ESAIC guidelines. Eur J Anaesthesiol 2025;42(1):1–35. PMID 39492705 (PubMed). [doi:10.1097/EJA.0000000000002069](https://doi.org/10.1097/EJA.0000000000002069). Full text: https://ricerca.unich.it/bitstream/11564/846855/1/preoperative_assessment_of_adults_undergoing.1.pdf | P (93 % read) |
| S18 | Thompson A, et al. 2024 AHA/ACC/ACS/ASNC/HRS/SCA/SCCT/SCMR/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery. Circulation 2024;150:e351–e442. Full-text copy (sections 1–4.4 read): https://www.portailvasculaire.fr/sites/default/files/docs/thompson-et-al-2024-2024-aha-acc-acs-asnc-hrs-sca-scct-scmr-svm-guideline-for-perioperative-cardiovascular-management.pdf | P (partial) |
| S18b | AHA slide set for the 2024 guideline: https://professional.heart.org/-/media/PHD-Files-2/Science-News/Clinical-Update-Slides/2024-Guideline-for-Perioperative-Cardiovascular-Management-slide-set.pdf?sc_lang=en | S (official summary) |
| S19 | 2026 AHA/ACC/… Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery (reaffirmation). Circulation 2026;154(13):e413–e504. PMID 42804570 (PubMed). [doi:10.1161/CIR.0000000000001472](https://doi.org/10.1161/CIR.0000000000001472). ACC notice 29 Sep 2026: https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2026/09/29/12/22/Joint-Guideline | P metadata + S |
| S20 | Joshi GP, et al. 2023 ASA Practice Guidelines for Preoperative Fasting (modular update). Anesthesiology 2023;138(2):132–151. PMID 36629465 (PubMed). [doi:10.1097/ALN.0000000000004381](https://doi.org/10.1097/ALN.0000000000004381). https://asa2.silverchair.com/anesthesiology/article-split/138/2/132/137508/2023-American-Society-of-Anesthesiologists | P |
| S21 | ASA Practice Guidelines for Preoperative Fasting. Anesthesiology 2017;126(3):376–393. PMID 28045707 (PubMed). [doi:10.1097/ALN.0000000000001452](https://doi.org/10.1097/ALN.0000000000001452). Summary: https://guidelinecentral.com/guideline/8706 | S |
| S22 | Smith I, et al. Perioperative fasting in adults and children: ESA guidelines. Eur J Anaesthesiol 2011;28:556–569. PMID 21712716. https://sfai.se/wp-content/uploads/files/21-4%20ESA_fasting_guideline.pdf | P |
| S23 | Frykholm P, et al. Pre-operative fasting in children: ESAIC guideline. Eur J Anaesthesiol 2022;39(1):4–25. PMID 34857683 (PubMed). [doi:10.1097/EJA.0000000000001599](https://doi.org/10.1097/EJA.0000000000001599). ESAIC page https://esaic.org/?p=3521 | P abstract |
| S23b | OpenAnesthesia, "NPO guidelines for infants and children" (updated 04/04/2023): https://www.openanesthesia.org/keywords/npo-guidelines-for-infants-and-children/ | S |
| S24 | Rüggeberg A, et al. Peri-operative fasting in adults: an international, multidisciplinary consensus statement. Anaesthesia 2026;81(6):840–851. PMID 41657234, PMC13161736 (PubMed Central). [doi:10.1111/anae.70130](https://doi.org/10.1111/anae.70130) | P |
| S25 | Dias Vaz M, et al. 2026 ESAIC Guidelines on preoperative fasting in adults: protocol. Eur J Anaesthesiol Intensive Care 2026;5(4):e0126. PMID 42730370 (PubMed). [doi:10.1097/EA9.0000000000000126](https://doi.org/10.1097/EA9.0000000000000126) | P abstract (protocol) |
| S26 | กรมควบคุมโรค. แนวทางการตรวจวินิจฉัยการติดเชื้อเอชไอวีและการตรวจติดตามการรักษา ปี 2563. https://ddc.moph.go.th/uploads/publish/1081020201215024617.pdf | P |
| S27 | Horvath B, et al. The Evolution, Current Value, and Future of the ASA Physical Status Classification System. Anesthesiology 2021;135(5):904–919. PMID 34491303 (PubMed). [doi:10.1097/ALN.0000000000003947](https://doi.org/10.1097/ALN.0000000000003947) | abstract (context) |
| S28 | Srinakharinwirot University teaching document, pre-anesthetic evaluation: https://elearning-anesswu.com/anesdept/wp-content/uploads/2017/05/Preanesthetic-evaluation-1.pdf | S |
| S29 | O'Brien EM, et al. Delayed gastric emptying in adolescent patients on GLP-1 receptor agonists. Br J Anaesth 2026;137(5):1507–1513. PMID 42711215 (PubMed). [doi:10.1016/j.bja.2026.07.016](https://doi.org/10.1016/j.bja.2026.07.016) | P abstract |

Opened but not used for a finding: Thai J Anesthesiol articles 244907 (alcohol, 2020), 257002 (NORA editorial, 2022), 58510, 58397, 147344, 59431; J Health Sci 2021;30(4):706–716; Maha Sarakham Hosp J 2023;20(1):122–133; Reg 11 Med J 2020;34(4); OpenAnesthesia ASA page; CPSBC ASA page; WFSA resource page; pedsanesthesia.org notice; Thai DM CPG 2566 (front matter only).
