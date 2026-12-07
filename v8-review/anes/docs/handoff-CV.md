# Handoff — agent CV (cardiac evaluation pathway and CIED)

Report: `/home/claude/anes/research/A-cardiac-cied.md`. Files changed: `src/helpers-cv.js`, `src/schemas-cv.js`, new `tests/cv.test.js`. Nothing else was touched.
Last test run: `python3 build.py && node tests/sweep.test.js && node tests/cv.test.js` → `2/2 passed` and `237/237 passed`.

New top-level names (all in one scope): `AHA_SRC` (`'AHA/ACC 2026'`), `AHA_CITE` (full citation), `AHA_REAFFIRM` (`L(..)`), `AHA_KEY_POINTS`, `SOURCES_CV`, `CV_SEC`, `CV_ISO`, `CV_days`, `CV_addMonths`, `CV_ago`, `CV_TIER`, `CV_VALVE`, `CV_ref`, `CV_pciLine`, `CIED_kind`, `CIED_MAGNET`, `CIED_OTHER`, `CIED_REF`. `AHA_SRC` / `AHA_CITE` can be reused by other files (inside functions only — `schemas-cv.js` loads after the `kb-*.js` files).

## 1. Report items applied

| ID | What was done | Where |
|---|---|---|
| A1 | Label `AHA/ACC 2026`; full citation with Circulation 2026;154(13):e413–e504 and the DOI; "reaffirms the 2024 guideline; recommendations unchanged" | section titles, intros, ref lines under both boxes |
| A3 | Urgent surgery + acute cardiac condition: "treat in parallel, decide timing in a multidisciplinary discussion", marked *secondary source*; the pathway then continues as before | `cvRecHTML` |
| A5 | Elevated risk = RCRI > 1 or ≥ 1% on a validated calculator (or AUB-HAS2 ≥ 2). High-risk surgery alone / RCRI 1 + intermediate-risk surgery is now labelled "this app's screening rule — confirm with a calculator", and a calculator result overrides it | `cvRecHTML`, hint |
| A6 | Low-risk procedure: "proceed; routine ECG, stress testing, coronary CTA and post-op troponin not recommended (COR 3)". No BNP, stress-test or troponin prompt whatever the RCRI | `cvRecHTML` |
| A7 | ECG classes 2a / 2b / 3 as in the report (short line in the box, full rule in the hint) | `cvRecHTML`, hint under the box |
| A8 | Step 4 wording; no class on "team discussion"; echo COR 1 | `cvRecHTML` |
| A9 | "≥ 4 METs or DASI > 34" as alternative criteria; DASI is the decision value; MET figure labelled "estimated from DASI" | METs options, DASI pill, hint |
| A10 | BNP **> 92** ng/L (was ≥ 92), NT-proBNP ≥ 300 ng/L; origin of the cut-offs in the hint | `cvRecHTML`, hint |
| A11 | Troponin "at 24 h and 48 h (2b)" with the population; ESC 2022 / CCS 2017 difference stated in the hint (marked secondary) | `cvRecHTML`, hint |
| A13 | Emergency box: proceed; focused cardiac ultrasound only for unexplained instability (2a); MAP ≥ 60–65 or SBP ≥ 90 mmHg (COR 1) | `cvRecHTML` |
| A16 | RCRI pill no longer shows an event rate; it says "not elevated (≤ 1)" / "elevated (> 1)". Rates and their source moved to the hint. Step 3 low branch reworded | `SCORES.rcri`, `cvRecHTML` |
| A17 | Device check: pacemaker (incl. leadless) 12 months; ICD and every CRT device incl. CRT-P 6 months, tagged HRS/ASA 2011 (not COR I). The COR 1 statement is the plan before surgery. Other positions in the hint | `ciedRecHTML`, hint |
| A18 | Pacing-dependent + EMI above the umbilicus: pacemaker/CRT-P → reprogram or magnet; ICD/CRT-D → reprogram (magnet never makes pacing asynchronous); leadless → reprogram to VOO; S-ICD/EV-ICD → no such line. Device types are matched one by one (the old `/ICD|CRT-D/` also caught "Subcutaneous ICD") | `ciedRecHTML` |
| A19 | Transvenous ICD: suspend tachytherapy for monopolar EMI above the umbilicus (COR 1); below it keep a magnet available. After surgery: restore settings before leaving monitoring; interrogate only when indicated. Display label of the last plan option changed to match (value unchanged) | `ciedRecHTML`, `ciedPlan` |
| A20, A21 | PCI timing compared in days and calendar months, class shown for each rule; 30-day harm window; BMS no longer held to the 12-month ACS rule; ESC difference in the hint | `CV_pciLine`, hint |
| A22 | "No fixed waiting time after CABG or MI" (CABG line, ACS defer box, key point) | `cvRecHTML` |
| A23, A26, A28 | One line each when the modifier is ticked: stroke ≥ 3 months (2a); severe AS/MS → evaluate for valve intervention (COR 1) (+ the 2a low-risk statement only for low-risk surgery); pulmonary hypertension | `cvRecHTML` |
| A24 | Line appears only when surgery is elective, not low-risk and the recorded BP is ≥ 180 systolic or ≥ 110 diastolic (reads `sbp`, `dbp` of the same record) | `cvRecHTML` |
| A27 | Compensated-HF line when the RCRI heart-failure item or a ROS "Heart failure …" chip is ticked | `cvRecHTML` |
| A30, A37 | Myocardial injury follow-up (2a); baseline troponin (2b) | box, hint |
| A33 | ACEI/ARB key point with the Stop-or-Not figures | `AHA_KEY_POINTS` |
| A36 | Aspirin substitution when an anticoagulant is stopped after PCI | PCI hint |
| A39 | Frailty age 65 (AHA/ACC) vs 70 (ESC) | modifier hint |
| A40 | AHA/ACC classes written COR 1 / 2a / 2b / 3; Roman numerals only for ESC | both files |
| A41 | Definition of pacing dependence | hint |
| A42, A43 | Magnet rate / ICD magnet tone for the selected manufacturer in the box; full list in the hint | `CIED_MAGNET`, hint |
| A44, A45, A46 | Leadless (Micra / Aveir), S-ICD magnet details, new device type "Extravascular ICD (substernal lead)" | `ciedRecHTML`, `ciedType` |
| A47 | Rate response: hint + new plan option | `ciedPlan` |
| A48, A49 | Bursts under 5 s, return pad more than 15 cm away, no underbody pad; EMI hint; new EMI option "below the groin (for S-ICD)" | `ciedRecHTML`, `emi` |
| A50 | Emergency surgery without device data (also shown when no device type is chosen) | `ciedRecHTML` |
| A51 | Loop recorder: no reprogramming; download data first | `ciedRecHTML` |
| A52, A54 | Battery/lead hint; plan label now "CIED team", hint about industry representatives | `SEC_CIED` |
| A53 | One collapsible note "Other procedures in patients with a CIED" | `ciedRecHTML` |
| A55 | New references under the CIED box and in `SOURCES_CV` | both |

Partly applied:
- **A2** — the four options are unchanged. Field label is now "2. Acute cardiac conditions"; the hint says which three the guideline names (marked secondary) and that the valve item is kept by the app; the valve item gets its own line "evaluate for valve intervention before elective surgery (COR 1)".
- **A4** — chips not renamed (values must stay; the wording rests on one secondary summary). The guideline's wording is shown in the hint, marked secondary.
- **A12** — ranges 5–7 / 3–5 / 7–10 days and "IV antiplatelet bridging (2b)" are in the PCI hint and `AHA_KEY_POINTS`. Formulary rows belong to agent M.
- **A14** — my text now says "ESC 2022 intermediate-risk surgery" and no longer prints `RISK_L` (so no "1–5%" beside AHA wording). The table itself is agent P's.
- **A25** — fixed floor "MAP ≥ 60–65 or SBP ≥ 90 mmHg (COR 1)" is the last line of every pathway result and a key point. The chart band is not mine (request 3.6).
- **A29, A31, A32, A34** — only as `AHA_KEY_POINTS` lines (requests 3.7, 3.9).
- **A38** — two optional fields added (`cvCalc` %, `cvAub` score) and used by the pathway. The RCRI "high-risk surgery" pre-tick is not done (see below).

## 2. Not applied, and why
- **A15** — procedure table, agent P.
- **A35** (DOAC with CrCl < 30) — the report says the day counts came from a text extraction of a graphic and must be confirmed; also a formulary item.
- **A38 pre-tick** — `site` cannot tell intraperitoneal / intrathoracic / suprainguinal vascular surgery (breast is `chest`, endoscopy `upperAbd`, nephrectomy `abd`). Needs a per-procedure flag (request 3.8).
- **A17, one clause** — "the AHA 2024 statement reviews a check within 3 months": wording unclear, left out.
- **A1 / A9 / A12 in files I do not own** — see requests.

Decisions the coordinator may want to review (my reading where the report was silent):
1. Calculator threshold is **≥ 1%** (AHA Table 2 wording); A5 also prints "> 1%" for the same tools. Only the value exactly 1.0 is affected.
2. Low-risk procedure wins over RCRI (A6). If a calculator result ≥ 1% is entered for a low-risk procedure the box stays "proceed" but adds "conflicts with the low-risk tier: review the estimate".
3. Incomplete RCRI or DASI is shown as "incomplete", not as "not elevated" / "poor".
4. DES with no indication entered: ≥ 12 months = met; 6–12 months = "enter the indication".
5. Time-sensitive surgery keeps the old behaviour for acute conditions (defer box). Only *urgent* follows A3.
6. Emergency surgery without device data (no interrogation date, or dependence unknown): the HRS/ASA emergency line (A50) replaces the "plan from the CIED team" line.
7. The CIED intro says "No Thai guideline on this was found (searched Nov 2026), so international guidance is used" — from report A §5 (two web searches and PubMed; not proof that none exists).
8. `ciedPlan`: the value `'Post-op interrogation & restore settings before leaving monitored area'` is unchanged, but it is now displayed as "Post-op: restore settings / re-enable tachytherapy before leaving monitored area; interrogate if indicated" (A19).

## 3. Requests for files I do not own

**3.1 `views.js` reference page (lines 410–419)** — replace the hard-coded list with my export:
```js
<section class="sec"><header class="sec-h"><h3>${AHA_SRC} — ${T('ประเด็นสำคัญ', 'key points')}</h3><span class="src">${T('ยืนยันเนื้อหาเดิมของปี 2024', 'reaffirms 2024, unchanged')}</span></header><ul class="ds-list small">${AHA_KEY_POINTS.map(x => `<li>${tx(x)}</li>`).join('')}</ul></section>
```
The 12 lines contain no `<` or `&`, so they are safe with or without `esc()`.

**3.2 `views.js` sources (lines 434–435)** — replace the Thompson 2024 line and "Apfelbaum JL, et al. Practice advisory for CIEDs (Anesthesiology 2020); HRS/ASA expert consensus (2011)" with `${SOURCES_CV.map(x => `<li>${esc(x)}</li>`).join('')}`. The author "Apfelbaum JL" could not be verified (report §5); `SOURCES_CV` cites the ASA task force. `SOURCES_CV[2]` covers CCS 2017, which line 439 (Duceppe) also cites — keep one.

**3.3 `app.js` test hook (line 247)** — add `AHA_KEY_POINTS, SOURCES_CV, AHA_SRC, AHA_CITE` to `window.AnesEMR.kb`. Until then `tests/cv.test.js` reads them from `SEC_CV.keyPoints` / `SEC_CV.sources` (extra properties I put on the section for this purpose).

**3.4 `helpers2.js:77`** — `<p class="ds-h">AHA/ACC 2024</p>` → `<p class="ds-h">${AHA_SRC}</p>`. Suggested text: `'Elevated risk with poor/unknown functional capacity → BNP/NT-proBNP (2a); stress test or coronary CTA only if it would change management (2b)'` / `'ความเสี่ยงสูง + functional capacity ต่ำ/ไม่ทราบ → BNP/NT-proBNP (2a); stress test หรือ coronary CTA เฉพาะเมื่อผลจะเปลี่ยนการรักษา (2b)'`.

**3.5 `styles.css` — bug that also affects ERAS/PROSPECT.** `.form .sec{padding:22px 0;border-radius:0;…}` matches every element with class `sec` inside a form, including `<span class="pill sec">` from `secMark()`: inside the pre-op form the "secondary source" mark is drawn as a tall square box. Fix, e.g. `.form .pill.sec{padding:1px 9px;border-radius:999px}` (or scope the section rule to `section.sec`). My `CV_SEC` carries the same two values as an inline style so it already looks right; remove the inline style after the fix if you like. Optional: `details.ds>summary{cursor:pointer}` for the collapsible CIED note.

**3.6 `schemas.js:54` and `chart.js` (A25)** — the "MAP ±20%" band is a local convention, not an AHA/ACC target. Label: `L('ช่วง MAP ±20% (แนวปฏิบัติของหน่วยงาน)', 'MAP ±20% range (local convention)')`; add a fixed floor line on the chart labelled `AHA/ACC 2026 (COR 1): MAP ≥ 60–65 or SBP ≥ 90 mmHg`.

**3.7 Post-op complication "New atrial fibrillation" (A29; `kb-comp.js` agent F / `schemas.js`)** — show: `L('AF ที่เกิดใหม่ระหว่าง/หลังผ่าตัด: แก้สาเหตุกระตุ้นและคุม rate (2a), พิจารณา anticoagulation หลังชั่งความเสี่ยงเลือดออก (2a), นัดติดตามแบบผู้ป่วยนอก (COR 1) — AHA/ACC 2026', 'New AF during or after surgery: treat triggers and rate (2a), consider anticoagulation after weighing bleeding (2a), arrange outpatient follow-up (COR 1) — AHA/ACC 2026')`.

**3.8 `kb-procs.js` (agent P)** — optional flag `rcriHr: 1` on procedures that are intraperitoneal, intrathoracic or suprainguinal vascular, so the RCRI surgery item can be pre-ticked or checked (A38). I no longer read `RISK_L`.

**3.9 `kb-drugs.js` (agent M)** — `R.aha` (line 16) → `'AHA/ACC 2026'`; metformin `alt`: `L('AHA/ACC 2026: การทานต่อในช่วงผ่าตัดถือว่าสมเหตุสมผล (2a)', 'AHA/ACC 2026: continuing perioperatively is reasonable (2a)')` (A34); beta-blocker "start > 7 days before surgery (2b), never on the day (3: harm)" (A31); statin "statin-naive with an ASCVD indication: start perioperatively (COR 1)" (A32); P2Y12 ranges (A12); A35 only after checking AHA Table 13.

**3.10 `kb-inv.js`, `schemas-inv.js` (agent E)** — "AHA/ACC 2024", "AHA 2024", "AHA IIb", "AHA COR I" → `AHA/ACC 2026`, "2b", "COR 1" (A1, A40).

**3.11 Mock data** — nothing required. New optional fields a mock case could show: `cvCalc` (number, %), `cvAub` (number). New option values: `emi: 'groin'`; `ciedType: 'Extravascular ICD (substernal lead)'`; `ciedPlan`: `'Magnet immediately available'`, `'Rate response switched off'`. If the modifier chips are ever renamed (A4), the strings would be `'Severe valvular heart disease'`, `'Severe pulmonary hypertension'`, `'Elevated-risk congenital heart disease'` (C11 in `data2.js:153` uses the first one) — not recommended while the source is secondary.

**3.12 Tests** — `tests/cv.test.js` uses mock cases C9, C11, C12 (`pciDate` −425 days, `ntprobnp: 450`, RCRI values, `ciedCheck` −425 days, Medtronic) and needs at least one procedure in each tier `low` / `int` / `high`.

## 4. Change-log bullets (plain language)
1. The cardiac pathway now cites the 2026 AHA/ACC guideline correctly (Circulation 2026;154:e413–e504). It reaffirms the 2024 guideline with no change to the recommendations; the label is "AHA/ACC 2026".
2. "Elevated risk" now follows the guideline: RCRI above 1, or 1% or more on a validated calculator. Two optional boxes take a NSQIP or AUB-HAS2 result. The app's own shortcut (high-risk surgery, or RCRI 1 with intermediate-risk surgery) is labelled as a screening rule.
3. Low-risk procedures such as cataract surgery or endoscopy no longer ask for BNP, stress tests or troponin, whatever the RCRI.
4. The RCRI box no longer shows an event rate next to "low risk"; the rates and where they come from are in the hint.
5. Functional capacity: "4 METs or more" and "DASI above 34" are shown as two alternative criteria; the MET figure under DASI is labelled as an estimate.
6. Corrected numbers: BNP above 92 ng/L; troponin at 24 and 48 hours for the stated patient group; blood-pressure floor MAP 60–65 or systolic 90 mmHg; emergency advice reworded.
7. After a coronary stent the waiting time is checked in days and calendar months, with the strength of each rule (balloon 14 days; drug-eluting stent 6 or 12 months; 3 months for time-sensitive surgery; 30-day harm window). Stopping times for clopidogrel, ticagrelor and prasugrel are given as ranges.
8. New lines appear when relevant: recent stroke, severe valve disease, pulmonary hypertension, heart failure, blood pressure 180/110 or more, urgent surgery with an acute cardiac condition.
9. Devices: the check interval depends on the device (pacemaker 12 months; ICD and every CRT device, including CRT-P, 6 months).
10. Devices: a magnet is offered for asynchronous pacing only on ordinary pacemakers and CRT-P. ICD, CRT-D and leadless pacemakers must be reprogrammed.
11. Devices: switching off ICD shock therapy depends on where the diathermy is used; a device check after surgery is advised only when indicated. New advice for leadless, subcutaneous and extravascular ICDs, loop recorders, emergency surgery without device information, magnet response by manufacturer and return-pad position.
12. Statements taken from secondary summaries are marked "secondary source"; differences between guidelines (ESC, CCS, ASA, EHRA, BHRS, New Zealand) are shown in the hints; newer device references were added.

## 5. Sources actually used (as read by the research agent; keys from report A §6)
- Guideline identity: [S1] PubMed record of the 2026 guideline (primary record); [S3], [S4] reaffirmation reports (secondary).
- Guideline content: [S7] 2024 full text, Sections 1–4.4 (primary: risk definitions, ECG, DASI/METs, BNP population, frailty); [S8] AHA slide set (near-primary: every COR/LOE for PCI timing, Table 12, blood pressure, valve, HF, PH, AF, myocardial injury, troponin, CIED recommendations, figure footnotes); [S9], [S10], [S4] (secondary: step-2 list, urgent branch, modifier names — marked in the app).
- Other guidelines: [S13] ESC 2022 (primary: surgical tiers, RCRI rounding, frailty age); [S14] ACC summary of ESC 2022 (secondary: troponin Class I, time-sensitive surgery after PCI, P2Y12 days — marked); [S15] MDCalc review (secondary: CCS 2017 RCRI rates, troponin 48–72 h — marked where it stands alone).
- Trial: [S16] Stop-or-Not, JAMA 2024 (primary abstract).
- CIED: [S18] HRS/ASA 2011 (primary); [S20] AHA scientific statement 2024 (primary); [S21] EHRA 2022 (primary); [S25] Heart Rhythm New Zealand 2024 (primary); [S19] ASA 2020 via its official summary (secondary); [S23] Fernando 2026 review (secondary); [S24] NHS Greater Glasgow and Clyde 2025 (secondary, UK CRT-P interval); [S26] APSF 2024 (secondary, leadless); [S22] BHRS 2022 (abstract only — cited as a reference, content came through [S23]/[S24]).
- From report B: RCAT 2021 covers metformin ("hold on the morning of surgery") — used in key point 9 for the Thai default.
