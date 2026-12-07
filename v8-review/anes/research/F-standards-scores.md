# F. Intra-op, PACU, post-op standards and scores

Reviewed 12 Nov 2026 (research only, no project file changed).
Read: `src/schemas.js` 33–75, 140–190, 215–262, 264–338; `src/kb.js` 66–91; supporting code `src/lists.js` 61–68 (monitors, WHO lists), `src/helpers.js` 39–51 and 93–108 (`airwayPredictors`, `pacuReadiness`), `src/core.js` 208–212 (score engine calls `interp(total, done, values)`, so an `interp` can read individual items).

Evidence labels: **P** = primary text opened this session, **PA** = primary abstract only, **S** = secondary summary. Full citations, URLs, PMIDs and DOIs are in section 5. Bibliographic records marked [PubMed] were retrieved from PubMed.

Top picks: corrections F1, F2, F5; improvements F30–F33.

## 1. Corrections

**F1 — STOP-BANG: the official second "high risk" rule is missing**
- Where: `src/schemas.js:39–41` (`SCORES.stopbang`).
- Current: total ≥ 5 high, 3–4 intermediate, 0–2 low. N = "Neck > 40 cm", P = "High blood pressure".
- Corrected: keep the 0–2 / 3–4 / 5–8 bands and ALSO return high risk when ≥ 2 of the four STOP items are yes together with male sex, or BMI > 35, or neck ≥ 40 cm.
  ```js
  interp: (t, done, v = {}) => {
    const stop = ['s', 't', 'o', 'p'].reduce((n, k) => n + (+v[k] || 0), 0);
    const high = t >= 5 || (stop >= 2 && (+v.g === 1 || +v.b === 1 || +v.n === 1));
    return high ? { txt: T('เสี่ยง OSA สูง', 'High OSA risk'), tone: 'bad' }
      : t >= 3 ? { txt: T('เสี่ยงปานกลาง', 'Intermediate risk'), tone: 'warn' }
      : { txt: T('เสี่ยงต่ำ', 'Low risk'), tone: 'ok' };
  },
  ```
  Labels: `L('P — เป็นหรือกำลังรักษาความดันโลหิตสูง', 'P — Has or is being treated for high blood pressure')`; `L('N — รอบคอ ≥ 40 ซม. (คอเสื้อ 16 นิ้ว)', 'N — Neck ≥ 40 cm (16 in collar)')`.
  Help text to append: `L('0–2 ต่ำ, 3–4 ปานกลาง, 5–8 สูง; ถือว่าเสี่ยงสูงด้วยถ้าตอบใช่ ≥ 2 ข้อใน S-T-O-P ร่วมกับเพศชาย หรือ BMI > 35 หรือรอบคอ ≥ 40 ซม.', '0–2 low, 3–4 intermediate, 5–8 high; also high if ≥ 2 STOP items plus male sex, BMI > 35 or neck ≥ 40 cm.')`
- Source: official STOP-Bang site, screening page (P); Chung 2016, Chest (PA) — scores of 3–4 need further criteria before classification.
- Confidence: high.
- Optional (not a default change): in Thai patients a BMI cut-off of > 30 gave slightly higher sensitivity and the authors suggest it may suit Thais and Asians better (Banhiran 2014, PA). Could be offered as a footnote; RCAT 2021 names the standard tool.

**F2 — Apfel: risk bands are one step too lenient, and the score is shown for children**
- Where: `src/schemas.js:46–48` (`SCORES.apfel`), used at `schemas.js:183` with no age condition.
- Current: 0–1 = ok, 2 = warn, ≥ 3 = bad; no advice on prophylaxis; shown at any age.
- Corrected: low = 0, medium = 1–2, high = ≥ 3 (percentages 10/21/39/61/79 stay). Show the number of prophylactic agents. Hide for age < 18 (use F33).
  ```js
  interp: t => { const p = [10, 21, 39, 61, 79][t];
    const rx = t >= 3 ? T('เสี่ยงสูง: ยาป้องกัน 3–4 ชนิดต่างกลุ่ม + ลดปัจจัยเสี่ยง (TIVA, ลด opioid)', 'high risk: 3–4 antiemetics of different classes + risk reduction (TIVA, opioid-sparing)')
      : t >= 1 ? T('เสี่ยงปานกลาง: ยาป้องกัน 2 ชนิดต่างกลุ่ม', 'medium risk: 2 antiemetics of different classes')
      : T('เสี่ยงต่ำ', 'low risk');
    return { txt: T(`โอกาส PONV ~${p}% — ${rx}`, `PONV risk ~${p}% — ${rx}`), tone: t >= 3 ? 'bad' : t >= 1 ? 'warn' : 'ok' }; },
  h: L('Fifth Consensus Guidelines 2025: 0 = ต่ำ, 1–2 = ปานกลาง, ≥ 3 = สูง ใช้กับผู้ใหญ่', 'Fifth Consensus Guidelines 2025: 0 = low, 1–2 = medium, ≥ 3 = high. Adults only.'),
  w: (r, c) => ageYMD(c.p.dob).y >= 18
  ```
- Source: Fifth Consensus Guidelines for PONV, Appendix 1 full report, 2025 (P) — risk groups 0 / 1–2 / ≥ 3; two agents for adults with 1–2 risk factors; Guideline 3 heading extends two interventions to adults at any risk. "3–4 agents for ≥ 3 factors" comes from the guideline figure as reported by NYSORA (S); the text itself says more research is needed on a third or fourth agent. Percentages: Apfel 1999 (PA).
- Confidence: high for the bands; medium for "3–4 agents".

**F3 — PADSS is the Modified PADSS; pain and bleeding levels are ambiguous**
- Where: `src/schemas.js:57`, `:62`, `:63`; label reused in `helpers.js:104` and `views.js:235`.
- Current: label "PADSS (Post-Anesthetic Discharge Scoring System)"; pain 2 = "Controlled with oral analgesics", 1 = "NRS 4–6", 0 = "NRS 7–10"; bleeding 1 = "≤ 2 dressing changes", 0 = "> 3 changes" (exactly 3 changes has no score).
- Corrected: label `'Modified PADSS (Chung 1995)'`; pain `{ p: 2, l: L('NRS 0–3 ยอมรับได้ คุมได้ด้วยยารับประทาน', 'NRS 0–3, acceptable, oral analgesics') }` (1 and 0 unchanged); bleeding `{ p: 0, l: L('มาก เปลี่ยนผ้าปิดแผล ≥ 3 ครั้ง', 'Severe, ≥ 3 dressing changes') }`. Items, points and ≥ 9 threshold stay.
- Source: Chung 1995, Can J Anaesth (P) — the original PADSS has an intake/output item; the five items in the app are the Modified PADSS (nausea/vomiting, pain and bleeding each graded minimal/moderate/severe), fit for discharge at ≥ 9. StatPearls "Aldrete Scoring System" 2023 (S) — pain VAS 0–3 / 4–6 / 7–10 and the dressing-change wording (which carries the same gap at 3).
- Confidence: medium-high (labelling fix; scoring unchanged).

**F4 — Modified Aldrete, circulation wording**
- Where: `src/schemas.js:53`.
- Current: 1 = "BP ±20–49%", 0 = "BP ±50%".
- Corrected: `{ p: 1, l: L('BP เปลี่ยน 20–49% จากก่อนให้ยา', 'BP deviates 20–49% from baseline') }`, `{ p: 0, l: L('BP เปลี่ยน ≥ 50% จากก่อนให้ยา', 'BP deviates ≥ 50% from baseline') }`.
- Source: StatPearls "Aldrete Scoring System" 2023 (S). The 1995 letter itself has no abstract and was not readable.
- Confidence: medium (wording only; low clinical impact).

**F5 — "Minimum standard" monitoring hint is too narrow**
- Where: `src/schemas.js:253` (help text of `monitors`).
- Current: "Minimum standard: ECG, NIBP, SpO₂, EtCO₂ (with ETT/LMA) and temperature."
- Corrected:
  `L('มาตรฐานขั้นต่ำ (ASA แก้ไข ต.ค. 2025; AoA 2021): SpO₂ และ ECG ต่อเนื่อง, NIBP/HR อย่างน้อยทุก 5 นาที ทุกราย; วัด FiO₂ และ EtCO₂ แบบ waveform เมื่อ GA ใส่ท่อ/SGA จนถอดอุปกรณ์; เฝ้าระวัง CO₂ ลมหายใจออกเมื่อ sedation ระดับปานกลาง–ลึก; วัดอุณหภูมิก่อนเริ่มและทุก 30 นาที; ใช้ quantitative TOF ทุกครั้งที่ให้ยาหย่อนกล้ามเนื้อ', 'Minimum standard (ASA amended Oct 2025; AoA 2021): continuous SpO₂ and ECG, NIBP/HR at least every 5 min, for every anesthetic; FiO₂ analyzer and waveform EtCO₂ for GA with ETT/SGA until the airway is removed; exhaled CO₂ during moderate–deep sedation; temperature before induction then every 30 min; quantitative TOF whenever a neuromuscular blocker is given.')`
- Source: ASA Standards for Basic Anesthetic Monitoring, last amended 15 Oct 2025 (P) — end-tidal CO₂ from airway placement to removal or transfer; for moderate/deep sedation "every effort" at continual exhaled-CO₂ monitoring; temperature when a change is intended, anticipated or suspected; no neuromuscular item. Association of Anaesthetists 2021 monitoring standards (P) — capnography whenever verbal contact is lost, temperature every 30 min, quantitative neuromuscular monitoring whenever a blocker is used.
- Confidence: high.

**F6 — WHO checklist: three small omissions (optional)**
- Where: `src/lists.js:63–65`.
- Current: sign-in "Blood loss risk > 500 mL planned"; time-out has no nursing sterility/equipment item; antibiotic item has no "not applicable".
- Corrected: `'Blood loss risk > 500 mL (7 mL/kg in children): IV access and fluids planned'`; add `'Sterility confirmed, equipment issues reviewed'` to `timeOut`; `'Antibiotic within 60 min (or not applicable)'`.
- Source: WHO Surgical Safety Checklist, 2009 revision (P).
- Confidence: high (low priority; the 19 core items are otherwise represented).

## 2. Improvements worth adding (ranked by value)

**F30 — Tube-position confirmation and attempt limit** | Intra-op › Airway management (`schemas.js:228–233`) | Add a `tubeConfirm` check group — "Sustained waveform EtCO₂ (≥ 7 breaths, peak > 7.5 mmHg above baseline)" and "Tube seen passing through the cords" — and warn when `attempts` > 3 ("DAS 2025: at most 3 attempts + 1 by a more experienced colleague, then SGA, at most 3 attempts"). | DAS 2025 (P, see access note in section 4); PUMA 2022 (P). | Unrecognised oesophageal intubation is fatal and preventable; clinical signs (auscultation, misting, chest rise) do not exclude it; repeated attempts cause the "cannot oxygenate" spiral.

**F31 — Neuromuscular monitoring and reversal record** | Intra-op › Monitoring (or Agents), shown when a neuromuscular blocker is in the drug log | Add `nmMonitor` (Quantitative TOF ratio / Qualitative count / None), site (default adductor pollicis–ulnar nerve), `reversal` (Sugammadex / Neostigmine / None) with dose, and `tofrExt` "TOF ratio before extubation" that warns when < 0.9 or empty; also split the monitors list entry into quantitative and qualitative, and relabel the complication as "Residual neuromuscular blockade (TOF ratio < 0.9)". | ASA 2023 guideline (PA + S: APSF, SAA summary); ESAIC 2023 (PA, R6–R8); Association of Anaesthetists 2021 (P). | Clinical tests miss residual block; both guidelines require quantitative confirmation of TOF ratio ≥ 0.9 (> 0.9 ESAIC/AoA) at the adductor pollicis, prefer sugammadex for rocuronium/vecuronium except at minimal block, and ESAIC limits neostigmine to TOF ratio > 0.2.

**F32 — Monitoring-gap prompts** | Intra-op › Monitoring (one `calc` field under `monitors`) | Show a warning pill for each gap: blocker given without quantitative TOF; TIVA/TCI plus blocker without processed EEG; MAC/sedation without EtCO₂; anesthesia > 30 min without temperature or active warming. | ASA Standards 2025 (P); Association of Anaesthetists 2021 (P); NICE CG65, updated 2016 (P); ESAIC delirium guideline 2023, rec. 5.1–5.2, weak (P). | Converts the standards in F5 into case-specific reminders using data the form already holds.

**F33 — PONV prophylaxis by risk, and a pediatric score** | Pre-op › Other risk tools; Intra-op › Agents | Add a POVOC score for age < 18 and a "PONV prophylaxis given" field so the record shows recommended versus given agents.
  - POVOC items (1 point each): `L('ผ่าตัดนาน ≥ 30 นาที', 'Surgery ≥ 30 min')`, `L('อายุ ≥ 3 ปี', 'Age ≥ 3 years')`, `L('ผ่าตัดตาเหล่', 'Strabismus surgery')`, `L('เด็กเคยอาเจียนหลังผ่าตัด หรือพ่อแม่/พี่น้องเคย PONV', 'Previous POV in the child, or PONV in parents/siblings')`; risk `[9, 10, 30, 55, 70]` %.
  - Children: no risk factor → 1 agent; 1–2 → 2 agents (usually ondansetron + dexamethasone); ≥ 3 → at least 2 agents plus risk reduction (TIVA). Adults: see F2.
  | Eberhart 2004 (PA); Fifth Consensus Guidelines 2025, Appendix 1 (P). | The 2025 consensus moved to combination prophylaxis by default; Apfel is not valid in children.

**F34 — PACU handover checklist content** | PACU › Admission (`schemas.js:268`) | Replace the 7 items with an ISBAR-grouped list: I — identity, allergies; S — procedure, anesthetic technique, airway (device, grade, difficulty); B — relevant comorbidity/pre-op status, intra-op events; A — drugs with times (last opioid, antiemetic, next antibiotic, reversal + TOF ratio), fluids/blood loss/urine, lines-drains-catheters, regional block (type, time, expected regression), current vitals/pain/temperature; R — analgesia and PONV plan, O₂ device and flow, monitoring orders, escalation contact, expected discharge criteria, "nurse accepts care" time. | ANZCA PS04(A) 2020 (P); ANZCA PS53 2026 pilot (P); ASA Standards for Postanesthesia Care, amended 23 Oct 2024 (P). | Current list omits airway, block, oxygen prescription, drug timing and escalation contact — the items most often lost at handover.

**F35 — PACU readiness: temperature and block regression** | PACU › Discharge (`helpers.js:95–108`) | Add `[T('อุณหภูมิ ≥ 36.0 °C', 'Temp ≥ 36.0 °C'), num(last.temp) != null && +last.temp >= 36]`, and for neuraxial cases add `blockTime` with a computed line "ยกขาเหยียดตรงได้ภายใน HH:MM (4 ชม.) — ถ้าไม่ได้ แจ้งวิสัญญีแพทย์ / Straight-leg raise expected by HH:MM (4 h) — if not, call the anesthesiologist", with Bromage 3 at discharge requiring anesthesiologist review. | NICE CG65 (P); ANZCA PS04(A) 2020 (P); Association of Anaesthetists/OAA 2020 (PA) with SALG 2025 update (S); SESLHD PACU guideline 2023 (S, institutional example). | Hypothermic patients should not leave recovery; a block that has not regressed by 4 h can be the first sign of vertebral canal haematoma. (Reviewer's note, not from a source: the Aldrete activity item cannot reach 2 while the legs are blocked, so block-specific criteria are needed anyway.)

**F36 — Neuraxial opioid monitoring order** | PACU › Discharge, shown when `tech` includes "Intrathecal morphine" or an epidural opioid | Print a ward order: RR, sedation score and SpO₂ at least hourly for 12 h, then 2-hourly to 24 h (single-shot neuraxial morphine); for fentanyl single shot continuous for 20 min then hourly to 2 h; for infusions/PCEA for the whole infusion (hourly for 12 h, 2-hourly to 24 h, then 4-hourly); flag higher-risk patients (OSA, obesity, extremes of age, concurrent sedatives; PRODIGY variables: age ≥ 60, sex, opioid-naivety, sleep disorders, chronic heart failure). | ASA/ASRA 2016 (P); Khanna 2020 (PA); RCAT/TASP 2019 (P) for the sedation score and actions. | Late respiratory depression after intrathecal morphine occurs on the ward, after the anesthesia record is closed.

**F37 — Delirium screen (4AT)** | PACU › Discharge scores and Post-op visit › Complications, for age ≥ 65 or any new confusion | Add a 4AT block, repeated at each visit for at least 3 days starting in PACU; ≥ 4 = possible delirium (notify team), 1–3 = possible cognitive impairment.
  - Alertness: normal 0, clearly abnormal 4. AMT4 (age, date of birth, place, year): no error 0, one error 1, ≥ 2 errors or untestable 2. Months backwards: ≥ 7 months correct 0, fewer or refuses 1, untestable 2. Acute change or fluctuating course: no 0, yes 4.
  - Use the validated Thai wording (4AT-T) rather than a new translation.
  | 4AT guide (P); Kuladee 2016, Thai validation, cut-off ≥ 4, sensitivity 83%, specificity 86% (PA); ESAIC 2023 delirium update (P, partial); ASA 2025 older-adult advisory (S). | Hypoactive delirium is missed without a tool; the form currently has only a free complication tick.

**F38 — Crisis prompts tied to three complications** | Intra-op and PACU › Complications (`kb.js:67–81`), one `calc` card per selected item | (a) Anaphylaxis: grade, tryptase times (once stable, 1 h, 4 h, > 24 h baseline), list every agent given before onset, patient letter, allergy referral, HIS allergy flag; (b) LAST: 20% lipid from recorded weight — > 70 kg 100 mL bolus then 250 mL over 15–20 min, < 70 kg 1.5 mL/kg then 0.25 mL/kg/min, max 12 mL/kg, epinephrine < 1 mcg/kg, avoid vasopressin/CCB/β-blocker, observe 2 h after seizure and 4–6 h after cardiovascular instability; (c) suspected MH: dantrolene 2–3 mg/kg then 1 mg/kg every 5 min until EtCO₂ < 6 kPa (45 mmHg) and temperature < 38.5 °C, record peak EtCO₂/temperature, ABG, K⁺, CK (peaks 12–24 h), myoglobinuria, then patient and family counselling, MH referral and HIS flag. Also add "LAST" and "Anaphylaxis" to `PACU_COMP_GROUPS`. | ANZAAG–ANZCA 2022 card 6 (P); NAP6 chapter 14 (P); ASRA LAST checklist v1.1, 2020 (P; ASRA lists an update for early 2027); Association of Anaesthetists QRH 3-8 v2, 2021 (P). | Rare events where the record must capture time-critical samples and follow-up that are otherwise forgotten.

**F39 — Difficult airway: strategy before, documentation after** | Pre-op › Airway assessment (`schemas.js:140–152`) and Intra-op › Airway `da` details (`:231–233`) | Pre-op: add predicted difficulty per technique (facemask / SGA / intubation / front-of-neck with "cricothyroid membrane palpable?"), aspiration risk, physiological difficulty, and Plan A–D text; feed snoring/observed apnea (STOP-BANG S, O) and neck ≥ 40 cm into `airwayPredictors`. Intra-op: add attempts per device, technique that succeeded, eFONA yes/no, extubation plan (awake / exchange catheter / SGA exchange / delayed), "patient told verbally and in writing" and "alert coded in HIS". | DAS 2025 (P); ASA 2022 via APSF (S); DAS extubation 2012 (PA). | DAS 2025 ranks previous difficulty, OSA and snoring above obesity as predictors and asks for assessment of all four techniques; the current `da` block cannot reproduce what actually worked.

**F40 — Structured PDPH assessment** | Post-op visit › Complications (`schemas.js:320`) | Replace the single text box with: onset (≤ 5 days after puncture), postural component, neck stiffness / hearing symptoms, needle type-gauge-attempts (pulled from intra-op), red flags (focal deficit, visual change, altered consciousness, seizure, non-postural or onset > 5 days → imaging), treatment (paracetamol + NSAID; caffeine ≤ 900 mg/day, 200–300 mg if breastfeeding; epidural blood patch if refractory and limiting daily activity), and "follow up until resolved". | Uppal 2023, JAMA Netw Open (P). | The 2023 consensus discourages bed rest and makes red-flag screening and follow-up explicit.

**F41 — One-day-surgery home discharge** | PACU › Discharge, ODS only | Add three checks — responsible adult escort, written instructions with contact number, next-day call booked — plus a note that voiding and oral intake are not required in low-risk patients, and after day-case spinal require return of perianal (S4–5) sensation, plantar flexion at pre-op strength and big-toe proprioception before walking. | Association of Anaesthetists/BADS 2019 (P); Chung 1995 (P); RCAT 2021 ODS guideline (P). | Modified PADSS deliberately dropped the voiding/drinking item; the form should say so and capture the escort requirement.

## 3. Verified correct (one line each)

- Apfel items and 10/21/39/61/79 % — Apfel 1999 (PA).
- RCRI six items incl. insulin therapy and creatinine > 2 mg/dL — Lee 1999 (PA); quoted 3.9 / 6.0 / 10.1 / 15.0 % for MI, cardiac arrest or death at 30 days — CCS 2017 figures in slides by the guideline's first author (S).
- STOP-BANG eight items, BMI > 35, age > 50, bands 0–2 / 3–4 / 5–8 — official site (P); RCAT 2021 does recommend STOP-BANG (P).
- Modified Aldrete five items, 2/1/0 points, SpO₂ thresholds 92 % / 90 % — StatPearls 2023 (S). Threshold ≥ 9 is conventional; StatPearls quotes ≥ 8 for the original score, so this stays a department decision (ASA Standard V).
- Modified PADSS five items and "≥ 9 = home-ready" — Chung 1995 (P, PA).
- DASI threshold 34 — Wijeysundera 2020 (PA).
- Modified Mallampati I–IV descriptors and thyromental distance < 6 cm — OpenAnesthesia, updated Feb 2026 (S); upper-lip-bite classes 1–3 — Khan 2003 (PA).
- Cormack–Lehane 2a/2b/3a/3b descriptors — consistent with Cook 2000 (PA).
- Bromage 0–3 — matches the scale in the WFSA tutorial (S).
- PACU sedation score 0–3/S and the APS alerts (sedation ≥ 2, RR < 10) — RCAT/TASP 2019 (P).
- PACU intro texts (escort, verbal report, stay until nurse accepts; physician responsible for discharge, nurse applies approved criteria, name recorded) — ASA Standards for Postanesthesia Care, amended 23 Oct 2024 (P).
- Readiness "NRS ≤ 4" — consistent with RCAT/TASP 2019 action threshold of > 4 (P).
- WHO sign-in / time-out / sign-out core content — WHO 2009 (P).
- Modified Brice five questions — Bischoff 2011 (S). Note: only 6 of 18 cases surfaced at the first PACU interview in the study NAP5 cites, so repeat the questions at the 24–48 h visit — NAP5 chapter 7 (P).
- "Hypothermia (< 36 °C)" — NICE CG65 (P); "Hyperglycemia > 180 mg/dL" — equals the 10 mmol/L upper target in AoA 2021 (P).
- Difficult-airway pop-up (video laryngoscope, bougie, SGA, front-of-neck kit; inform patient) — consistent with DAS 2025 Plans A–D and documentation section (P).
- ODS phone follow-up next day — AoA/BADS 2019 (P).
- DN4 has 10 items — Bouhassira 2005 (PA).

## 4. Could not verify

- **RCAT (Thai) intra-operative monitoring standard** — not found; only RCAT 2021 ODS clinic guideline, RCAT 2020 COVID guidance and RCAT/TASP 2019 pain guidance were retrievable. Thai Patient Safety Goals "S2 Safe Anesthesia" page showed a definition only.
- **DAS 2025 access** — publisher PDF and HTML were blocked to WebFetch. The full text was read with WebFetch from a copy of the BJA PDF hosted by the Ecuadorian Society of Anesthesiology (sea.org.ec). If that is not acceptable, the "3 + 1" limit and the documentation list rest on a secondary summary (Morton blog) plus the PubMed abstract, which confirms Plans A–D and capnography confirmation only.
- **ASA 2023 neuromuscular guideline and ASA 2022 difficult airway guideline, full text** — pubs.asahq.org failed; recommendations taken from APSF pages and one educational summary. The TOF-ratio range that defines "minimal block" and sugammadex doses by depth were not confirmed.
- **Aldrete 1995 letter** — no abstract, not readable; circulation wording (% versus mmHg) and the original threshold not confirmed at source.
- **Fifth Consensus figures** — adult algorithm figure and the POVOC/VPOP figure were not readable; only text was read.
- **ESAIC 2023 delirium update** — page text ended in chapter 6; recommendations on post-operative screening tools and treatment not read.
- **ASA 2025 older-adult advisory and ACS/AGS brain-health guidance** — primary texts not opened (NYSORA summary only for ASA).
- **Association of Anaesthetists/OAA 2020 and MH 2020 full texts** — abstracts only; the 4-hour straight-leg-raise threshold comes from SALG 2025, MH details from the QRH card.
- **"Every 5 min for 15 min, then every 15 min" (PACU intro, `schemas.js:273`)** — no standard found with this exact schedule (ANZCA: clinically indicated intervals; NICE: temperature every 15 min). Treat as local policy.
- **"Bromage ≤ 1" as a PACU discharge criterion (`helpers.js:105`)** — no standard found; see F35.
- **"Visit within 24–48 h" (`schemas.js:307`)** — not checked against a standard.
- **Thai 2Q wording, DASI item weights, DN4 cut-off ≥ 4, interincisor gap < 3 cm** — not re-verified (OpenAnesthesia quotes < 3.8 cm for mouth opening).
- **PRODIGY point weights** — abstract lists the five variables only.
- **POSS and RASS** — not used by the app and not opened.

## 5. Sources opened

Standards and guideline web pages
- ASA. Standards for Basic Anesthetic Monitoring. Approved 1986, last amended 15 Oct 2025. https://www.asahq.org/standards-and-practice-parameters/standards-for-basic-anesthetic-monitoring (P)
- ASA. Standards for Postanesthesia Care. Approved 2004, last amended 23 Oct 2024. https://www.asahq.org/standards-and-practice-parameters/standards-for-postanesthesia-care (P)
- ASA/ASRA. Practice guidelines: respiratory depression with neuraxial opioids. Anesthesiology 2016;124:535–52. https://www.asahq.org/~/media/sites/asahq/files/public/resources/standards-guidelines/practice-guidelines-for-the-prevention-detection-and-management-of-respiratory-depression.pdf (P) [PubMed PMID 26655725, https://doi.org/10.1097/ALN.0000000000000975]
- Ahmad I, et al. Difficult Airway Society 2025 guidelines for unanticipated difficult tracheal intubation in adults. Br J Anaesth 2026;136:283–307. [PubMed PMID 41203471, https://doi.org/10.1016/j.bja.2025.10.006] (PA); full text via https://sea.org.ec/wp-content/uploads/2026/05/Guias-DAS-2025-Manejo-de-la-Via-Aerea-Dificil-en-Adultos.pdf (P, hosted copy); DAS pages https://das.uk.com/guidelines/das_intubation_guidelines and https://das.uk.com/algorithms (algorithm PDFs are images, unreadable); summary https://www.morton.coffee/en/blog/difficult-airway-das-2025/ (S); https://www.nysora.com/education-news/difficult-airway-society-das-2025-update/ (S)
- Chrimes N, et al. Preventing unrecognised oesophageal intubation (PUMA). Anaesthesia 2022;77:1395–415. https://pmc.ncbi.nlm.nih.gov/articles/PMC9804892/ (P) [PubMed PMID 35977431, https://doi.org/10.1111/anae.15817]
- APSF. Update: 2022 ASA Practice Guidelines for Management of the Difficult Airway (Anesthesiology 2022;136:31–81). https://www.apsf.org/article/anesthesia-patient-safety-foundation-update-2022-american-society-of-anesthesiologists-practice-guidelines-for-management-of-the-difficult-airway/ (S)
- Popat M, et al. DAS guidelines for tracheal extubation. Anaesthesia 2012;67:318–40. [PubMed PMID 22321104, https://doi.org/10.1111/j.1365-2044.2012.07075.x] (PA)
- Thilen SR, et al. 2023 ASA practice guidelines for monitoring and antagonism of neuromuscular blockade. Anesthesiology 2023;138:13–41. [PubMed PMID 36520073, https://doi.org/10.1097/ALN.0000000000004379] (PA); APSF podcast 166 https://www.apsf.org/podcast/166-keeping-patients-safe-with-the-brand-new-practice-guidelines-for-neuromuscular-blockade/ (S); https://www.anesthetist.org/_files/ugd/b88fea_c4d2fb4646ff458c8fd0fed6828bb79d.pdf (S)
- Fuchs-Buder T, et al. ESAIC guideline, peri-operative management of neuromuscular blockade. Eur J Anaesthesiol 2023;40:82–94. [PubMed PMID 36377554, https://doi.org/10.1097/EJA.0000000000001769] (PA, lists R1–R8)
- Klein AA, et al. Recommendations for standards of monitoring during anaesthesia and recovery 2021. Anaesthesia 2021;76:1212–23. https://discovery.dundee.ac.uk/ws/files/58767375/anae.15501.pdf (P) [PubMed PMID 34013531, https://doi.org/10.1111/anae.15501]
- NICE CG65. Hypothermia: prevention and management in adults having surgery. 2008, updated 14 Dec 2016. https://www.nice.org.uk/guidance/cg65/resources/hypothermia-prevention-and-management-in-adults-having-surgery-pdf-975569636293 (P)
- Gan TJ, et al. Fifth Consensus Guidelines for the Management of PONV: Executive Summary. Anesth Analg 2026;143:497–513 (online Nov 2025). [PubMed PMID 41237407, https://doi.org/10.1213/ANE.0000000000007816]; Appendix 1 full report https://cdn-links.lww.com/permalink/aa/f/aa_1_1_2025_09_14_gan_aa-d-25-00465_sdc1.pdf (P); https://nysora.com/?p=68145 (S)
- Gan TJ, et al. Fourth Consensus Guidelines for PONV. Anesth Analg 2020;131:411–48. [PubMed PMID 32467512, https://doi.org/10.1213/ANE.0000000000004833] (PA)
- Aldecoa C, et al. ESAIC update, postoperative delirium guideline. Eur J Anaesthesiol 2024;41:81–108. https://pmc.ncbi.nlm.nih.gov/articles/PMC10763721/ (P, partial) [PubMed PMID 37599617, https://doi.org/10.1097/EJA.0000000000001876]
- Sieber F, et al. 2025 ASA practice advisory, older adults scheduled for inpatient surgery. Anesthesiology 2025;142:22–51. [PubMed PMID 39655991, https://doi.org/10.1097/ALN.0000000000005172]; https://nysora.com/education-news/asas-2025-advisory-perioperative-anesthesia-care-for-older-adults/ (S)
- 4AT guide. https://the4at.com/4atguide (P)
- Uppal V, et al. Consensus practice guidelines on postdural puncture headache: summary report. JAMA Netw Open 2023;6:e2325387. https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2808365 (P) [PubMed PMID 37581893, https://doi.org/10.1001/jamanetworkopen.2023.25387; full report PMID 37582578, https://doi.org/10.1136/rapm-2023-104817]
- ASRA. LAST checklist v1.1 (2020). https://asra.com/docs/default-source/guidelines-articles/local-anesthetic-systemic-toxicity-rgb.pdf?sfvrsn=33b348e_2 (P); page noting update due early 2027 https://asra.com/news-publications/asra-updates/blog-landing/guidelines/2020/11/01/checklist-for-treatment-of-local-anesthetic-systemic-toxicity [PubMed PMID 33148630, https://doi.org/10.1136/rapm-2020-101986]
- Mulroy MF, et al. A checklist for performing regional nerve blocks. Reg Anesth Pain Med 2014;39:195–9. https://asra.com/docs/default-source/guidelines-articles/195-full.pdf?sfvrsn=ee6a1d4e_2 (P; background only)
- ANZAAG–ANZCA. Perioperative anaphylaxis management guidelines 2022, card 6. https://anzca.edu.au/getattachment/1f4cae5e-0069-493f-8a04-35d81220ea24/Card-6-Post-crisis-management (P)
- RCoA. NAP6 report, chapter 14 "Investigation" (2018). https://rcoa.ac.uk/media/33476 (P)
- UK peri-operative anaphylaxis algorithm. https://www.resus.org.uk/sites/default/files/2024-01/2526%20AAP%20RCUK%20periop%20anaphylaxis-8C.pdf (P; title/year not shown)
- Association of Anaesthetists. Quick Reference Handbook 3-8 Malignant hyperthermia crisis v2 (2021). https://wuth.nhs.uk/media/21631/qrh-mh.pdf (P); Hopkins PM, et al. Malignant hyperthermia 2020. Anaesthesia 2021;76:655–64 [PubMed PMID 33399225, https://doi.org/10.1111/anae.15317] (PA)
- RCoA. NAP5 report, chapter 7 (2014). https://rcoa.ac.uk/media/32846 (P); Bischoff P, Rundshagen I. Awareness under general anesthesia. Dtsch Arztebl Int 2011;108:1–7. https://pmc.ncbi.nlm.nih.gov/articles/PMC3026393 (S)
- ANZCA PS04(A) Position statement on the post-anaesthesia care unit, 2020. https://www.anzca.edu.au/getattachment/7045495a-0f12-4464-852c-b93c0453e1ed/PS04-Statement-on-the-post-anaesthesia-care-unit (P)
- ANZCA PS53 Position statement on clinical handover responsibilities, 2026 pilot. https://www.anzca.edu.au/getattachment/74eae67f-3d96-4a81-a737-5b2cc9c1b261/PS53(A)-Position-statement-on-the-handover-responsibilities-of-the-anaesthetist (P)
- WHO Surgical Safety Checklist, 2009. https://www.who.int/docs/default-source/patient-safety/9789241598590-eng-checklist.pdf (P)
- Bailey CR, et al. Guidelines for day-case surgery 2019. Anaesthesia 2019;74:778–92. https://core.ac.uk/download/199214128.pdf (P) [PubMed PMID 30963557, https://doi.org/10.1111/anae.14639]
- Yentis SM, et al. Neurological monitoring associated with obstetric neuraxial block 2020. Anaesthesia 2020;75:913–9. [PubMed PMID 32115697, https://doi.org/10.1111/anae.14993] (PA); SALG patient safety updates https://www.salg.ac.uk/salg-publications/patient-safety-update/patient-safety-update-march-june-2025/prolonged-block/ and https://www.salg.ac.uk/salg-publications/patient-safety-update/patient-safety-update-july-september-2023/neurological-monitoring-associated-with-spinal-epidural-anaesthesia/ (S)
- SESLHD GL/049 PACU discharge guidelines v2.1, Aug 2023 (institutional example). https://www.seslhd.health.nsw.gov.au/sites/default/files/documents/SESLHDGL%20049%20-%20SESLHD%20Post%20Anaesthetic%20Care%20Unit%20%28PACU%29%20Discharge%20Guidelines%2C%20Post-Operative%20Adult%20and%20Maternity%20Patients.pdf (S)

Thai sources
- RCAT/TASP. Clinical guidance for acute postoperative pain management 2019, 2nd ed. Thai J Anesthesiol 2020;46(1):47–70. https://he02.tci-thaijo.org/index.php/anesthai/article/view/228095 (P)
- RCAT. Pre-anesthesia clinic guideline for one day surgery and minimally invasive surgery. Thai J Anesthesiol 2021;47(4):388–94. https://he02.tci-thaijo.org/index.php/anesthai/article/download/252825/171735/908147 (P)
- Pongjanyakul S, et al. Revised PACU pain guideline, Khon Kaen. Thai J Anesthesiol 2020;46(4):227–33. https://he02.tci-thaijo.org/index.php/anesthai/article/download/244898/166478/849684 (P)
- RCAT. Anesthetic management of COVID-19 patients, 2020. https://he02.tci-thaijo.org/index.php/anesthai/article/download/243844/165748/845373 (P; no monitoring standard inside)
- Banhiran W, et al. STOP-Bang and modified version in Thai patients. J Med Assoc Thai 2014;97:644–54. [PubMed PMID 25137882] (PA)
- Kuladee S, Prachason T. Thai version of the 4AT. Neuropsychiatr Dis Treat 2016;12:437–43. [PubMed PMID 26966365, https://doi.org/10.2147/NDT.S97228] (PA)

Score papers and tools
- STOP-Bang official site. http://www.stopbang.ca/osa/screening.php (P); Chung F, et al. Chest 2016;149:631–8 [PubMed PMID 26378880, https://doi.org/10.1378/chest.15-0903] (PA)
- Apfel CC, et al. Anesthesiology 1999;91:693–700 [PubMed PMID 10485781, https://doi.org/10.1097/00000542-199909000-00022] (PA)
- Eberhart LHJ, et al. Anesth Analg 2004;99:1630–7 [PubMed PMID 15562045, https://doi.org/10.1213/01.ANE.0000135639.57715.6C] (PA)
- Lee TH, et al. Circulation 1999;100:1043–9 [PubMed PMID 10477528, https://doi.org/10.1161/01.cir.100.10.1043] (PA); Duceppe E, slides on the Canadian perioperative guideline https://cdn.wp.ssvq.org/wp-content/uploads/DUCEPPE25nov2017.pdf (S)
- Aldrete JA. J Clin Anesth 1995;7:89–91 [PubMed PMID 7772368, https://doi.org/10.1016/0952-8180(94)00001-k] (record only); StatPearls, Aldrete Scoring System, updated July 2023 https://www.statpearls.com/point-of-care/155763 (S)
- Chung F. Discharge criteria — a new trend. Can J Anaesth 1995;42:1056–8 https://link.springer.com/content/pdf/10.1007/BF03011083.pdf (P); Chung F, et al. J Clin Anesth 1995;7:500–6 [PubMed PMID 8534468, https://doi.org/10.1016/0952-8180(95)00130-a] (PA)
- Wijeysundera DN, et al. Br J Anaesth 2020;124:261–70 [PubMed PMID 31864719, https://doi.org/10.1016/j.bja.2019.11.025] (PA)
- Khan ZH, et al. Anesth Analg 2003;96:595–9 [PubMed PMID 12538218, https://doi.org/10.1097/00000539-200302000-00053] (PA); Cook TM. Anaesthesia 2000;55:274–9 [PubMed PMID 10671848, https://doi.org/10.1046/j.1365-2044.2000.01270.x] (PA)
- OpenAnesthesia. Prediction and identification of a difficult airway in adults, updated 18 Feb 2026. https://www.openanesthesia.org/keywords/prediction-and-identification-of-a-difficult-airway-in-adults/ (S)
- Hocking G. Assessment of spinal anaesthetic block (WFSA tutorial 36). https://e-safe-anaesthesia.org/e_library/09/Assessment_of_spinal_anaesthetic_spread_TOTW_036_2006.pdf (S)
- Khanna AK, et al. PRODIGY. Anesth Analg 2020;131:1012–24 [PubMed PMID 32925318, https://doi.org/10.1213/ANE.0000000000004788] (PA)
- Bouhassira D, et al. Pain 2005;114:29–36 [PubMed PMID 15733628, https://doi.org/10.1016/j.pain.2004.12.010] (PA)
