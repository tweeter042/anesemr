# Handoff — agent E (ASA floor, pre-operative tests, fasting, RCAT attributions)

Written 12 Nov 2026 by Claude Fable 5.2 (`claude-fable-5-2`). Report applied: `/home/claude/anes/research/E-rcat-tests-asa.md` (plus item B1 of `B-medications.md` for the one GLP-1 fasting sentence, as instructed).

Files changed (only these): `src/kb-asa.js`, `src/kb-inv.js`, `src/helpers-inv.js`, `src/schemas-inv.js`, `src/schemas-prep.js`, `src/lists.js` (five new ROS strings, nothing renamed or removed), new `tests/asa-inv.test.js`.

Last test run (in this copy):
- `python3 build.py` → `Index.html 576 KB`
- `node tests/sweep.test.js` → `2/2 passed`
- `node tests/asa-inv.test.js` → `245/245 passed`

---

## 1. Report items applied

| ID | What was done | Where |
|---|---|---|
| E1 | Section title, intro and list label no longer say "RCAT minimum"; intro states what RCAT 2021 does specify. Every reason carries a source tag; every returned item has `src`. Fixed "not routine" line and source legend under the list. | `schemas-inv.js`, `kb-inv.js`, `helpers-inv.js` |
| E2 | `/MI/i` bug fixed with the report's patterns (`INV_CVD`, `INV_HTN`, `INV_DM`, `INV_RENAL`); tested against all 247 ROS strings. | `kb-inv.js` |
| E3 | ECG in two tiers per reason (recommended / consider) exactly as the report's table; AHA COR 3 note; NICE-yes vs AHA-low-risk shown as "consider". New field for cardiac symptoms. | `kb-inv.js`, `schemas-inv.js` |
| E4 | CBC: required only for major surgery (NICE); ASA ≥ 3 + intermediate + CV/renal disease = consider; clinical reasons tagged ASA 2012; blood loss and cesarean tagged local; cancer items and liver disease added. | `kb-inv.js` |
| E5 | Kidney function follows the NICE grade × ASA grid; "known kidney disease" (ESAIC 2025); AKI-risk list labelled as the app's definition; row renamed `Creatinine + eGFR (± BUN)`; NICE reasons trigger the electrolytes row too. | `kb-inv.js` |
| E6 | `hba1c` (diabetes only, 3-month window) split from `glu` (consider: steroid, BMI ≥ 40, major orthopaedic/vascular, day-of-surgery glucose). Diabetes insipidus no longer matches. | `kb-inv.js` |
| E7 | `/DIC/i` bug fixed (Pediculosis, Jaundice). Warfarin → `inr`; unfractionated heparin → `aptt`; DOAC / LMWH → no PT/aPTT, note instead; hepatitis carrier is not liver disease; sepsis kept as local. Class strings containing `Heparin` / `Fondaparinux` are matched (`INV_anticoag`: generic name first, then class). | `kb-inv.js` |
| E8 | Chest X-ray: all reasons are "consider"; stable COPD / old TB / heart failure no longer trigger it; "intrathoracic" is by procedure key, so mastectomy is out. | `kb-inv.js` |
| E9 | Echo: COR 1 valve rule (marked secondary source, 12-month window labelled as the app's reading), COR 1 LV-function rule, COR 2a worsening HF, pulmonary hypertension local, COR 3 note for stable patients, NICE hint. | `kb-inv.js` |
| E10 | BNP: consider when elevated-risk surgery + (CVD, age ≥ 65, or age ≥ 45 with symptoms); poor functional capacity is emphasis only; thresholds BNP > 92 / NT-proBNP ≥ 300 ng/L; ESAIC 2025 second line. | `kb-inv.js` |
| E11 | Pregnancy test → optional "Pregnancy status ± UPT"; fields `invPregAsked`, `invPregConsent`; 12–50 y window tagged local. | `kb-inv.js`, `schemas-inv.js` |
| E12 | NICE grade × ASA reasons only for age > 16, not pregnant, not cardiac / VATS / thoracotomy / esophagectomy / craniotomy; scope note otherwise. | `kb-inv.js` |
| E13 | Result dating: blood 6 months, HbA1c 3 months, ECG and echo 12 months; older = "Outdated — repeat?" in amber, not counted as missing. Uses `p.labsAt` today; reads `p.ekgAt`, `p.cxrAt`, `p.echoAt`, `p.hba1cAt` when present (see requests). | `kb-inv.js`, `helpers-inv.js` |
| E14 | `npoGuide` replaced by the report's text: RCAT fasting guideline 2021, scope, 2-4-6-6-8 h, gum/sweets, other guidance as a difference (ESAIC formula/solids figures marked secondary). | `schemas-prep.js` |
| E15 | NPO options `rcat` (new) / `amn` (relabelled: no solids after midnight + clear fluids until 2 h) / `other`. `rcat` is pre-selected only when the patient is inside the guideline scope. | `schemas-prep.js` |
| E16 | Obstetric rules apply from any obstetric item, cesarean procedure or gestational age; "Normal pregnancy" floor added for antepartum cases without the tick. | `kb-asa.js` |
| E17 | Ex-smokers no longer counted as current (Thai and English phrases); adults only; "Heavy smoker" has a rule; reads `smokeStatus` if the field exists. | `kb-asa.js` |
| E18 | Alcohol "yes" alone sets no floor; reads `alcoholLevel` (`none` / `social` / `dep`) if the field exists; adults only; no duplicate with the ROS items. | `kb-asa.js` |
| E19 | Measured BMI always counted in adults (> 30 → II, ≥ 40 → III), higher of chip/measurement kept, mismatch warning; no calculation in children. | `kb-asa.js` |
| E20 | Pediatric `OSA/OHS` → II; new ROS item `Severe OSA` → III. | `kb-asa.js`, `lists.js` |
| E21 | Heart-failure rows as in the report (child: any HF IV, decompensated V; obstetric IV; adult decompensated IV flagged local). EF-range note in the example text. | `kb-asa.js` |
| E22 | CIED by device and age: adult pacemaker / CRT-P III (ASA), adult ICD III (local), child ICD / CRT-D IV (ASA), loop recorder none. | `kb-asa.js` |
| E23 | Missing ASA examples added (pediatric II and III rows, infant < 6 weeks, obstetric IV). New ROS strings: `Cancer in remission`, `Autism with mild limitations`, `Abnormal BMI percentile for age`, `Arrhythmia — well controlled`. | `kb-asa.js`, `lists.js` |
| E24 | `local: true` on every row that is the app's reading (23 rows; adult examples applied to children are split into an adult row and a flagged pediatric row). `asaFloor` returns `local` on every entry. | `kb-asa.js` |
| E25 | Example texts corrected (asthma adult vs child, "controlled" preeclampsia, GDM "not any insulin use", CKD flagged as interpretation). Labels themselves not renamed — see section 2. | `kb-asa.js` |
| E30 | Urine microscopy / culture row (consider only). | `kb-inv.js` |
| E31 | Thyroid function row (consider, local). | `kb-inv.js` |
| E32 | OSA work-up row (STOP-BANG ≥ 3 or BMI ≥ 40; consider). | `kb-inv.js` |
| E33 | PFT / ABG row (consider): NICE senior-anesthetist advice, ESAIC 2025 for lung resection, RCAT referral when lung findings are abnormal. | `kb-inv.js` |
| E34 | Anemia / thalassemia note (local; "no routine sickle-cell test" from NICE). | `kb-inv.js` |
| E35 | Fixed anti-HIV line under every list. | `kb-inv.js`, `helpers-inv.js` |
| E36 | Structured bleeding history `invBleed` + read-out of antithrombotic / herbal use already recorded. | `schemas-inv.js` |
| E38 | Fasting record fields with computed interval and flags (too short = red, clear-fluid fast > 6 h = amber), aspiration-risk list, prophylaxis, decision if incomplete. | `schemas-prep.js` |
| E42 (fasting part) | GLP-1 note in the guide and a patient-specific warning when a GLP-1 drug is on the list; fasting interval also checked against the Siriraj rule. | `schemas-prep.js` |
| E44 (my part) | `SOURCES_RCAT` exported from `kb-inv.js` (21 citations, longest 249 characters). | `kb-inv.js` |
| E47 | Blood-loss threshold tagged local / MSBOS in CBC and group & screen. | `kb-inv.js` |

### Decisions I made where the report left room (please check)
1. AHA/ACC-tagged rules are skipped for cardiac surgery (the guideline is for noncardiac surgery). They are **not** restricted by age — the report gives no age scope.
2. ESAIC-tagged rules apply to adults ≥ 18 y, noncardiac (title of the guideline as quoted in the report).
3. NICE NG45 is titled "for elective surgery"; the report's `niceScope` formula does not exclude emergencies, so emergencies are still inside. Left as the report states.
4. Outside the NICE population, HbA1c for diabetes is shown as "consider" with a remark; the pregnancy-status question for girls ≤ 16 y cites ASA 2012 instead of NICE.
5. "NICE yes vs AHA COR 3 → consider" is applied to ASA 2 + major surgery as well as ASA ≥ 3 (same disagreement).
6. Fondaparinux is grouped with DOAC / LMWH (no PT/aPTT, record last dose and CrCl) and tagged local — the report does not mention the drug.
7. Existing reasons the report does not discuss are kept and tagged local: kidney disease → CBC; renal / endocrine / electrolyte disorder → electrolytes; ACEI / ARB / diuretic / digoxin → electrolytes (digoxin now matched by name, so ivabradine no longer triggers it); LFT for liver disease or malnutrition.
8. `rcat` is the NPO default only when no aspiration-risk factor, emergency or GLP-1 drug is found; otherwise the field stays empty and must be chosen (the guideline excludes those patients).
9. "Arrhythmia — well controlled" is a new ROS string; existing arrhythmia items are not mapped automatically (no control information).
10. `Heart failure — severely reduced EF` is split: adult "severe reduction of EF", child "congestive heart failure" (same class IV).
11. Secondary-source marking: reasons tagged `ASA 2012` and the AHA valve rule carry `sec: true` and print "· secondary source" inside the tag. I did not use `secMark()` because of the CSS collision in request C4.
12. ASA rows the report does not discuss for children stay as they were (`'*'`, not flagged): `Ongoing cardiac ischemia / unstable angina`, `Severe valve dysfunction`, `Shock`, `Sepsis`, `Disseminated intravascular coagulation`, `Massive trauma`, `Intracranial bleed with mass effect`, `Ischemic bowel with cardiac disease / MODS`. The first two look like adult-only examples; worth a check against the ASA pediatric column when the statement can be opened.
13. The RCAT "renal failure" aspiration-risk factor is detected from any kidney-disease item except transplant and nephrotic syndrome (so CKD stage 3 is flagged too) — deliberately inclusive.

Working note: the session scratchpad is shared by the parallel agents; two of my scratch scripts (`dump.js`, `shot.js`) were overwritten by another agent, so I may have overwritten same-named files of theirs before I moved to a private sub-folder. No project file was affected.

---

## 2. Not applied, and why

| ID | Status | Why |
|---|---|---|
| E4 (part) | "Extremes of age" as a CBC reason not added | The report gives no age numbers. |
| E13 (part) | ECG / CXR / echo / HbA1c windows work only when the dates exist | Mock patients have no `ekgAt`, `cxrAt`, `echoAt`, `hba1cAt`; no `labs.HbA1c`. Undated results count as available. Not my files. |
| E14 (part) | Reference-page heading and source list | `views.js`. Text in request C1. |
| E17, E18 (part) | The `smokeStatus` and `alcoholLevel` questions are not on the form | Past-history section is in `schemas.js`. `asaFloor` already reads both keys; option lists exported (`ASA_SMOKE_OPTS`, `ASA_ALCOHOL_OPTS`). Request F2. |
| E19 (part) | Mismatch warning is returned (`asaFloor(...).warn`) but only partly visible | The floor box is in `core.js`, the problem list in `helpers2.js`. Request C2, C3. |
| E24 (part) | Badge and separate sub-table on the reference page | `views.js`. Request C1. |
| E25 (part) | Label renames (`Preeclampsia without severe features` → add "controlled"; `Gestational diabetes — insulin / complicated` → "complications or high insulin requirement") | Existing strings must not be renamed. The example text shown beside the floor carries the correct wording. |
| E26 | Floor as a warning with an override reason | `schemas-base.js` (`ASA_F`) and `core.js`. Request F1. `asaFloor` now also returns `asaMin` (floor from ASA examples only). |
| E27 | Medication intro wording | `schemas.js`. Request F3. |
| E28 | RCAT attributions in the drug list | `kb-drugs.js` (agent M). Request M1. |
| E29 | PAC checklist and education items | `schemas.js`. Request F4. |
| E37, E39, E40, E41, E45, E46 | Frailty scale, Eberhart / RCAT PONV count, temperature prompts, MH screening block, difficult-airway follow-through, sedation-score wording | Other form sections and scores (agent F / coordinator). Section 3. |
| E42 (part) | GLP-1 documentation fields (dose escalation, GI symptoms, indication) | Medication section (`schemas.js`) / drug notes (`kb-drugs.js`). |
| E43 | Timing of the pre-anesthesia visit | Needs the sign date and case header (`views.js`). |
| E44 (part) | Rendering the citations; AHA citation line | `views.js`. Request C1. |
| E48 | Ask the user for the RCAT 2019 advisory and other rcat.org documents | For the coordinator to pass on. |

---

## 3. Requests for files I do not own

### For the coordinator

**C1 — `src/views.js` (reference page)**
- ASA rule table: replace the `<span class="src">ASA 2020</span>` label with `ASA-approved examples (amended 13 Dec 2020) + local rules` / `ตัวอย่างที่ ASA รับรอง (แก้ไข 13 ธ.ค. 2563) + เกณฑ์ของระบบ`, and mark app rules: `rows.filter(x => x.min === m).map(x => esc(x.p) + (x.local ? ` <span class="pill">${T('เกณฑ์ของระบบ', 'local rule')}</span>` : '')).join(' · ')`. The two `calc: true` rows (`Presence of CIED`) depend on the device; show their `x.ex`.
- The sentence "ASA classes below its ASA example are locked" should change with E26 (request F1).
- NPO card heading `NPO (RCAT 2021)` → `T('การงดน้ำและอาหาร (แนวทางราชวิทยาลัยวิสัญญีแพทย์ฯ 2564)', 'Fasting (RCAT fasting guideline 2021)')`.
- Sources list: add `${SOURCES_RCAT.map(s => `<li>${esc(s)}</li>`).join('')}` and remove the three lines it replaces (first RCAT line, the AHA/ACC "2024 … reaffirmed 2026" line, the NICE NG45 line).
- AHA key points: `BNP ≥ 92 หรือ NT-proBNP ≥ 300 pg/mL` → `BNP > 92 ng/L หรือ NT-proBNP ≥ 300 ng/L` (E10); card title `AHA/ACC 2024` → `AHA/ACC 2026` (contracts).

**C2 — `src/core.js` (ASA floor box, `case 'radio'`)**
- For app rules the suffix should not read "ASA example": use `${w.local ? T('หมายเหตุ', 'Note') : T('ตัวอย่าง ASA', 'ASA example')}: ${esc(w.ex)}`.
- Show warnings: after the `<ul>` add `${(m.warn || []).map(x => `<p class="small bad-t">${esc(x)}</p>`).join('')}`.
- Heading text: `ตามรายการปัญหา (ตัวอย่าง ASA PS 2020):` → `ตามรายการปัญหา (ตัวอย่างที่ ASA รับรอง แก้ไข 13 ธ.ค. 2563 และเกณฑ์ของระบบ):` / `from the problem list (ASA-approved examples, amended 13 Dec 2020, and local rules):`.

**C3 — `src/helpers2.js`**
- `consultAutoHTML` line 76 has the same `/MI/i` bug as E2 (matches Anemia, Thalassemia, Dyslipidemia, "BMI", and my new strings "remission", "limitations"). Replace with `const cvProbs = (q.comorbid || []).filter(x => INV_CVD.test(x) || INV_DM.test(x) || INV_RENAL.test(x));` (constants are in `kb-inv.js`, loaded earlier). Its heading `AHA/ACC 2024` should be `AHA/ACC 2026`.
- `problemListHTML`: append `${(fl.warn || []).map(x => `<p class="small bad-t">${esc(x)}</p>`).join('')}`.

**C4 — `src/styles.css`**
- **Bug:** `secMark()` uses `class="pill sec"`, and `.form .sec{padding:22px 0;border-radius:0;…}` (the form-section rule) wins over `.pill`, so inside any form the "secondary source" pill is a 60-px tall box. It affects ERAS and PROSPECT entries with `sec: true`. Fix: rename the class in `secMark()` and in the CSS rule to `pill src2` (or add `.form .pill.sec{padding:1px 9px;border-radius:999px;border:1px dashed var(--ink3);background:#fff;margin:0}`).
- Optional: `.tbl.ro.invreq tr{grid-template-columns:1fr}` (line 523) never applies because `.fc .tbl:not(.cardrows):not(.compact):not(.labs) tr` is more specific. I set `white-space:normal` inline on the first cell so nothing overlaps on a phone; no new class is needed.

**C5 — `src/app.js`**: add `SOURCES_RCAT` to the `kb` test hook (the test compares it with the source file when present).

**C6 — mock data (`src/data.js`, `src/data2.js`)** — nothing is wrong, these make the new logic visible:
- `labs.HbA1c`: P1 `6.9`, P22 `8.9`, P34 `10.2` (the values already written in their clinical text). Without them C1 and C9 show "HbA1c — missing". Also add an HbA1c row to `LABDEF` in `helpers.js` (unit `%`; I give no reference range).
- Result dates so the validity windows show: e.g. `ekgAt` / `cxrAt` = the patient's `labsAt` day for P1, P4, P5, P6, P22, P25, P28, P30; `echoAt` for P24.
- P33 (case C20, laparoscopic hysterectomy, ASA 2, signed): no creatinine or electrolytes on file, which NICE recommends for major surgery with ASA 2 → two "missing" rows. Either add `BUN, Cr, Na, K` or keep it as a demonstration.
- C2 ticks `Social alcohol drinker` while `alcoholTxt` says about 300 mL of spirits a day — `Alcohol dependence/abuse` would fit (floor 3; signed ASA is 4).
- If request F2 is accepted: `smokeStatus: 'ex'` for C1 and C17, `'current'` for C2.
- Check result: **no signed mock case has an ASA class below its floor.**

**C7 — `src/lists.js` `LISTS.who.signIn`** (my file, but I was limited to ROS strings): add `'Fasting status confirmed'` at the end (C1 uses `.slice(0, 7)`, so appending is safe) — RCAT fasting guideline: confirm fasting before induction.

**C8 — tell the user (E48):** `rcat.org/cpgs/` could not be opened by the research tool. The RCAT 2019 "Practice advisory for preanesthesia evaluation" (baseline tests) and the RCAT documents on monitoring, PACU, record and consent were not read; item E1 should be revisited when the user can supply them.

### For agent F (`schemas-base.js`, `schemas.js`)

**F1 — E26, `ASA_F`**: make the floor a warning. Messages: TH `ต่ำกว่าตัวอย่างของ ASA (≥ ${m}) — โปรดระบุเหตุผล`, EN `Below the ASA example (≥ ${m}) — give a reason`. Add text field `asaOverride`; `valid` returns the message only when the class is below the floor and `asaOverride` is empty. `core.js` must then stop disabling the lower buttons and stop raising the value (coordinator). If a hard stop is kept, hold only `asaFloor(...).asaMin` firm.

**F2 — past history (`schemas.js`, section `hx`)**: put the two questions inside the existing yes/no fields:
- alcohol: `d: [{ k: 'alcoholLevel', t: 'radio', l: L('ระดับการดื่ม', 'Level of use'), o: ASA_ALCOHOL_OPTS, h: L('ดื่มเล็กน้อยไม่เปลี่ยน ASA; ดื่มเข้าสังคม = ASA ≥ 2; ติดสุรา/ดื่มหนัก = ASA ≥ 3', 'Minimal use does not change the class; social drinker = ASA ≥ 2; dependence or abuse = ASA ≥ 3') }, DET('alcoholTxt', …)]`
- smoking: `d: [{ k: 'smokeStatus', t: 'radio', l: L('สถานะ', 'Status'), o: ASA_SMOKE_OPTS.filter(o => o.v !== 'never') }, DET('smokingTxt', …), STOP('smokingStop')]`
- `STOP` placeholder can stay; `asaFloor` reads it as "ex-smoker" unless it says still / ยัง.

**F3 — E27, medication intro (`schemas.js`, section `med`)**
- TH: `ข้อแนะนำ RCAT 2021: ทาน beta-blocker และ calcium channel blocker ต่อถึงเช้าวันผ่าตัด; งด sulfonylurea, metformin, ACEI/ARB ที่ใช้รักษาความดันโลหิตสูง และยาขับปัสสาวะเช้าวันผ่าตัด; ยาต้านเกล็ดเลือด ยาต้านการแข็งตัวของเลือด และยาควบคุมจังหวะหัวใจ พิจารณาร่วมกับศัลยแพทย์และอายุรแพทย์ ยาอื่นให้ปรึกษาแพทย์ผู้รักษา`
- EN: `RCAT 2021: continue beta-blockers and calcium channel blockers through the morning of surgery; hold sulfonylureas, metformin, ACEI/ARB taken for hypertension and diuretics that morning; decide antiplatelets, anticoagulants and antiarrhythmics with the surgeon and physician; other drugs — ask the treating physician.`

**F4 — E29, PAC (`SCHEMA.pac`)**
- `checked`: add `'Alcohol & smoking'`.
- `edu`: add `'Anesthesia options, risks & complications (leaflet given)'`, `'Stop smoking 4–8 wk / alcohol 2–8 wk'`, `'Report fever, cough or runny nose within 2–4 weeks before surgery'`, `'No legal decisions, alcohol or smoking for 24 h (ODS)'`, `'Protect the numb limb after a nerve block'`, `'Diet, early mobilisation and breathing exercises'`, and three phone items (`'Phone: operating facility'`, `'Phone: nearby hospital'`, `'Phone: PAC'`) beside the existing `'Hospital & PAC phone numbers'`.
- Hint on "Recent URI": TH `เด็ก: เลื่อนการผ่าตัดที่ไม่เร่งด่วนอย่างน้อย 4 สัปดาห์หลังการติดเชื้อทางเดินหายใจ (ราชวิทยาลัยฯ 2564)`, EN `Children: postpone non-urgent surgery ≥ 4 weeks after a respiratory infection (RCAT 2021)`.

**F5 — consult reply (`SCHEMA.consultRep`)**: `{ k: 'npo', … o: NPO_OPTS }` so the three options match the pre-op form (values `amn`, `rcat`, `other` unchanged).

**F6 — improvements from report E that belong to your sections**
- E37 Clinical Frailty Scale for age ≥ 65 or perceived frailty before elevated-risk surgery (AHA 2a; ESAIC 2025 R9.1–9.3, 1C).
- E39 Eberhart score for < 18 y (age > 3 y, surgery > 30 min, personal/family PONV or motion sickness, strabismus surgery; 0–4 ≈ 10/10/30/50/70 %) and the RCAT prophylaxis count beside Apfel (1–2 factors → 2 agents; > 2 → 3–4).
- E40 RCAT 2024 temperature: pre-op temperature within 1 h, risk list, every 30 min when anesthesia > 30 min, PACU arrival/discharge, ≥ 36 °C criterion.
- E41 MH screening block (RCAT 2026 guideline read only through a review — mark as secondary).
- E42 GLP-1 documentation: dose, last dose, duration, recent escalation, indication, GI symptoms.
- E45 difficult airway: patient informed, consent, alert card.
- E46 sedation score wording (RCAT/TASP: 0 awake, 1 drowsy, 2 sedated but easily rousable, 3 difficult to rouse, S normal sleep; hold opioid at ≥ 2 or RR ≤ 10/min).
- E43 visit timing (assessed within 30 days; re-checked within 48 h) — needs the sign date; coordinator or F.

### For agent M (`kb-drugs.js`)
**M1 — E28**: keep `R.rcat` only on CCB, diuretic / MRA and sulfonylurea rows and add it to metformin; the other ~51 rows need a non-RCAT label (the report suggests `R.std = 'Standard perioperative practice (no RCAT statement)'`). ACEI/ARB: Thai rule = omit on the morning (RCAT); AHA 2b = omit 24 h — show both.
**M2 — class strings my code reads** (please keep them recognisable): anticoagulants by generic name first (`Warfarin`, `Heparin…`, `Fondaparinux`, anything ending in `-parin`), then class containing `Vitamin K antagonist`, `DOAC`, `LMWH`, `Heparin`, `Fondaparinux`; `ACE`, `ARB`, `ARNI`, `diuretic`, `MRA`, `NSAID`, `COX-2`, `Glucocorticoid`, `GLP-1`, `Opioid` (not `antagonist`), `Antiplatelet`, `P2Y12`, `Herbal`; `Digoxin` by name.

### For agent P (`kb-procs.js`)
New procedure keys should be added to the lists at the top of `kb-inv.js` where they fit: `INV_NICE_EXCL` (cardiothoracic, neurosurgery), `INV_THORACIC`, `INV_LUNG_RESECT`, `INV_URO`, `INV_IMPLANT`, `INV_ORTHO_VASC`. The code also reads `risk`, `grade`, `bleed`, `cardiac` and the keys `cesarean` and `thyroid`.

### For agent CV (`schemas-cv.js`)
`invRequired` reads `r.heart`, `r.heartTxt`, `r.active`, `r.mods` (`'Pulmonary hypertension'`), `r.mets`, `r.rcri`, `r.bnp`, `r.ntprobnp`; `asaFloor` reads `r.ciedType` by the words `pacemaker`, `CRT-P`, `ICD`, `CRT-D`, `loop recorder`.

---

## 4. New data keys (for the merge)

- Pre-op record: `invSx`, `invBleed`, `invPregAsked`, `invPregConsent`; `npoSolidD`, `npoSolidT`, `npoSolidType`, `npoClearD`, `npoClearT`, `npoCarb`, `npoCarbMl`, `npoGum`, `npoGumOut`, `npoRisk`, `npoProph`, `npoVerified`, `npoDecision`, `npoDecisionTxt`. None is required. `npo` keeps `amn` and `other`, adds `rcat`.
- Read if present, not created by me: record `smokeStatus`, `alcoholLevel`; patient `ekgAt`, `cxrAt`, `echoAt`, `hba1cAt`, `labs.HbA1c`, `labs.UA`, `labs.TSH` / `FT4` / `TFT`.
- `invRequired(...)` items keep `{ k, l, why, have, opt, src }` and add `rs` (reasons with `src`, `opt`, `sec`), `old`, `at`, `hint`, `done`; the array carries `.notes = [{ t, src }]`. New item keys: `hba1c`, `inr`, `aptt`, `ua`, `tft`, `osa`, `pft` (existing `cbc`, `renal`, `lyte`, `glu`, `coag`, `lft`, `ecg`, `cxr`, `upt`, `gm`, `echo`, `bnp` kept).
- `asaFloor(...)` returns `{ min, why: [{ p, min, ex, local }], warn, asaMin }`. `ASA_RULES` rows are `{ p, min, g, ex, local }` plus optional `note` (Thai/English explanation of an app rule) and `calc` (worked out by `asaFloor`, documentation only).
- New ROS strings: `Autism with mild limitations` (neuro), `Arrhythmia — well controlled` (cvs), `Severe OSA` (resp), `Abnormal BMI percentile for age` (endo), `Cancer in remission` (other).
- No new CSS class is needed.

Test notes: `tests/asa-inv.test.js` adds temporary entries to `kb.PROC` (`__lowMinor`, `__elevInt`, …) and `kb.DRUG` (`Test drug H1`, …) inside the page and removes them afterwards, so its checks do not depend on the risk tier of any real procedure or on the final drug list. It needs `PROC` and `DRUG` to stay plain objects looked up by key. Real names it relies on: procedures `breast`, `vats`, `cesarean`, `craniotomy`, `cardiac`, `turp`; drugs `Warfarin`, `Enoxaparin`, `Apixaban`, `Aspirin`, and one drug whose class contains `GLP-1`. A random-record run (3,000 records per language, not part of the test file) raised no runtime error.

---

## 5. User-visible changes (for the change log)

- The pre-operative test list no longer claims to be an "RCAT minimum" table. The heading now says what RCAT 2021 really states (choose tests by age, disease, drugs and surgery; nothing routine), and every reason shows where it comes from: RCAT, NICE, AHA/ACC 2026, ASA 2012, ESAIC, or the app's own rule.
- False alarms removed: anemia, thalassemia, obesity and high cholesterol are no longer treated as heart disease, and head lice or jaundice no longer count as a bleeding history. Stroke/TIA, peripheral arterial disease and aortic disease now do prompt an ECG before higher-risk surgery.
- Fewer unnecessary tests: well-controlled blood pressure or diabetes before minor, low-risk surgery no longer triggers an ECG or kidney tests. Chest X-ray, echocardiography, BNP and the pregnancy test are shown as "consider", not as required.
- Tests for patients on blood thinners now depend on the drug: INR for warfarin, aPTT for unfractionated heparin, and no clotting test for DOACs, LMWH or fondaparinux (record the last dose and kidney function instead).
- Results show their date; a result that is too old (blood 6 months, ECG 12 months, HbA1c 3 months) is marked "outdated" in amber.
- New short questions in the test section: heart, lung and urinary symptoms, a structured bleeding history, and whether pregnancy was asked about (with consent recorded). A fixed line states that anti-HIV testing is voluntary and never routine.
- The NICE test rules are no longer applied to children, pregnant women, cardiothoracic surgery or neurosurgery; the list says so.
- Fasting guide now cites the RCAT fasting guideline 2021 with its scope, adds chewing gum and sweets, lists who is outside the guideline, and shows how other guidance differs (children, ASA 2023, 2026 consensus). GLP-1 users see the Siriraj Hospital rule (no solids for 24 h, clear liquids stop at 4 h).
- Fasting order: new "Per RCAT" choice (pre-selected only for patients the guideline covers); "after midnight" now allows clear fluids until 2 h before. Optional fields record the last food and drink, and the app calculates the fasting time and warns when it is too short or too long.
- ASA floor fixes: pregnancy problems count even when "Pregnancy" is not ticked; ex-smokers are no longer treated as smokers; an occasional drink no longer raises the class; measured BMI is always used; pacemakers and ICDs are handled separately.
- ASA examples corrected and completed for children and pregnancy (sleep apnea, heart failure, ICD, epilepsy, cancer in remission and others). Rules that are the app's own, not ASA's, are labelled.
- Five new problem-list items: Severe OSA, Cancer in remission, Autism with mild limitations, Abnormal BMI percentile for age, Arrhythmia — well controlled.

---

## 6. Sources actually used

All content comes from research report E (sources as listed there) and item B1 of report B; nothing was added from memory. P = primary text read by the report, S = secondary summary only.

- RCAT, pre-anesthesia clinic guideline for ODS / MIS, Thai J Anesthesiol 2021;47(4):388–394 (P) — tests by indication, coagulogram, LFT, STOP-BANG, referral triggers.
- RCAT, fasting guideline, Thai J Anesthesiol 2021;47(4):380–387 (P) — whole fasting table, gum, scope, risk factors, prophylaxis.
- NICE NG45 (2016), poster and BJU Int reprint (P) — grade × ASA grid, HbA1c, pregnancy, urine, chest X-ray, echo wording, scope.
- AHA/ACC 2024 guideline text §3.4, §4.1, §4.2.1 (P), reaffirmed as the 2026 guideline, Circulation 2026;154(13):e413–e504 — label `AHA/ACC 2026`. Valve recommendation and BNP thresholds from the AHA slide set (S) — marked secondary.
- ASA Practice Advisory for Preanesthesia Evaluation 2012 (S) — marked secondary wherever it is the source.
- ESA 2018 pre-operative evaluation guideline (ESAIC-hosted translation) and ESAIC 2025 update (P).
- ASA 2023 fasting update (P); ASA 2017 fasting guideline (S); ESA 2011 fasting guideline (P); ESAIC 2022 pediatric fasting — abstract (P), formula 4 h and solids 6 h (S, marked); international consensus, Anaesthesia 2026;81(6):840–851 (P).
- Siriraj Hospital, GLP-1 management before anesthesia, AS-00-4-027-00 (announcement 6/2569, 30 Jun 2026) (P, report B) — the GLP-1 fasting sentence; Thai J Anesthesiol 2026;52(5):297–306 editorial (S) — "RCAT has no position".
- ASA Physical Status Classification System, amended 13 Dec 2020 (verbatim copy cross-checked by the report) — all ASA rows.
- Thai Department of Disease Control, HIV testing guideline 2563 (P) — anti-HIV line.
- Srinakharinwirot teaching document (S) — thyroid function row, tagged local.
