# A. Cardiac pathway and CIED

Reviewed 12 Nov 2026. Read-only review; no project file was changed. Source keys like [S8] are listed in section 6, each marked primary or secondary. COR labels are written the AHA/ACC way (1, 2a, 2b, 3). Bibliographic facts marked "PubMed" are according to PubMed records opened in this session.

Reading limits that affect confidence:
- The publisher pages for the 2026 and 2024 guideline (ahajournals.org, jacc.org, professional.heart.org HTML) refused WebFetch. The 2024 full text was read only for Sections 1–4.4 [S7]; Sections 5–9 (algorithm, disease-specific, drugs, CIED, anaesthesia, post-op) were read through the official AHA slide set, which reproduces every recommendation with COR/LOE and the table/figure footnotes but not the flow-chart box text [S8].
- The 2026 full text itself was not readable; "identical to 2024" rests on two secondary reports plus identical PubMed abstracts.

---

## 1. What DOI 10.1161/CIR.0000000000001472 is

| Item | Fact | Source |
|---|---|---|
| Title | "2026 AHA/ACC/ACS/ASNC/HRS/SCA/SCCT/SCMR/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines" | [S1] PubMed PMID 42804570 |
| Authors | Thompson A (chair), Fleischmann KE, Smilowitz NR (vice-chairs), de las Fuentes L, Mukherjee D, … Williams KA — the same writing committee as 2024 | [S1][S6] |
| Journal | Circulation 2026;154(13):e413–e504; published 28 Sep 2026. Co-published in J Am Coll Cardiol 2026;88(13):1543–1643, doi:10.1016/j.jacc.2026.06.017 | [S1][S2] |
| Document type | Full clinical practice guideline (PubMed type "Practice Guideline"). It is NOT a focused update, performance-measure set, correction or guideline-at-a-glance | [S1] |
| Relation to 2024 | A reaffirmation re-issued under a 2026 title. The ACC/AHA Joint Committee reviewed two more years of evidence and judged the 2024 guideline (doi:10.1161/CIR.0000000000001285, Circulation 2024;150(19):e351–e442) still valid and current. A five-member surveillance committee chaired by Thompson reviewed evidence to March 2026 and found nothing that changed a recommendation; the 2026 guideline replaces the 2024 one | [S3] secondary; [S4] secondary |
| What differs from 2024 | Reported as nothing: recommendations, supporting text, figures, tables and references are the same; only the year in the title and the citation change. The PubMed abstracts are word-for-word the same apart from the year, and still give the literature search as Aug 2022–Mar 2023 | [S3][S4]; abstracts [S1][S6] |
| Companion | Editorial: Walsh MN, "The End of 'Cardiac Clearance'", JACC 2026;88(13):1644–1646, doi:10.1016/j.jacc.2026.08.024 | [S5] metadata only |
| Process note | ACC/AHA will revise sections as evidence appears and drop the labels "full revision" and "focused update" | [S4] secondary only |
| Newer trials opened | Stop-or-Not (ACEI/ARB continue vs stop, JAMA 2024) and an ivabradine trial (Circulation 2025; no reduction in myocardial injury, 17.0% vs 15.1%). Neither conflicts with a recommendation; see A33 | [S16][S17] primary abstracts |

Correct citation for the app:
> Thompson A, Fleischmann KE, Smilowitz NR, et al. 2026 AHA/ACC/ACS/ASNC/HRS/SCA/SCCT/SCMR/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery. Circulation. 2026;154(13):e413–e504. doi:10.1161/CIR.0000000000001472. (Reaffirms, without changes, the 2024 guideline: Circulation 2024;150(19):e351–e442, doi:10.1161/CIR.0000000000001285.)

Correct short label: **"AHA/ACC 2026"**; where space allows, "AHA/ACC 2026 (reaffirms 2024, unchanged)". Thai: "AHA/ACC 2026 (ยืนยันเนื้อหาเดิมของปี 2024)".

What is wrong now: the app pairs the 2024 volume and page ("Circulation 2024;150:e351") with the 2026 DOI. Each DOI has its own volume/pages (see A1).

Practical consequence: every COR/LOE in the 2024 slide set [S8] applies unchanged to the 2026 guideline, so this review checks the app against that text.

---

## 2. Corrections

**A1 — Source label and citation**
- Where: helpers2.js:38, :75, :106, :142; schemas.js:123, :162, :169; views.js:410, :434; kb.js:108, :393, :416.
- Current: "AHA/ACC 2024 (reaffirmed 2026)"; "Circulation 2024;150:e351, reaffirmed 2026 (doi:10.1161/CIR.0000000000001472)".
- Corrected: "2026 AHA/ACC/ACS/ASNC/HRS/SCA/SCCT/SCMR/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery. Circulation 2026;154(13):e413–e504. doi:10.1161/CIR.0000000000001472 (reaffirms the 2024 guideline without changes)." Short label "AHA/ACC 2026".
- Source: [S1] primary record; [S3][S4] secondary. Confidence: high (citation), medium-high ("unchanged").

**A2 — Step 2 list contains an item that is not in the AHA step**
- Where: schemas.js:172 ("2. Active cardiac conditions": ACS, decompensated HF, unstable arrhythmia, "Symptomatic severe valve disease").
- Current: four conditions that all trigger "defer and stabilize".
- Corrected: "2. Acute cardiac conditions (AHA/ACC step): acute coronary syndrome, unstable arrhythmia, decompensated heart failure." Keep the valve item but label it separately: "Severe symptomatic valve disease: evaluate for valve intervention before elective surgery (COR 1)."
- Source: three secondary summaries name only the three conditions [S9][S10][S4]; valve recommendations [S8]. Flow-chart text itself not readable. Confidence: medium.

**A3 — Urgent surgery with an acute cardiac condition shows no advice**
- Where: helpers2.js:48 (`active.length && urg !== 'urgent'`).
- Current: for urgent cases the pathway skips the active condition and continues to risk scoring.
- Corrected: "Urgent surgery with an acute cardiac condition: treat the condition in parallel and decide timing in a multidisciplinary discussion (delay, non-surgical option or palliative care)."
- Source: [S10][S4] secondary. Confidence: medium.

**A4 — Risk-modifier names are broader than the guideline's**
- Where: schemas.js:174 (also mock data data2.js:153 and any `mods.includes(...)`).
- Current: "Moderate–severe valve disease", "Pulmonary hypertension", "Complex congenital heart disease".
- Corrected: "Severe valvular heart disease", "Severe pulmonary hypertension", "Elevated-risk congenital heart disease"; keep "Prior PCI / CABG", "Recent stroke", "CIED", "Frailty".
- Source: [S4] lists all seven; [S9][S10] partial; CHD risk classes in AHA Table 10 [S8]. Confidence: medium.

**A5 — "Elevated risk" is defined differently from AHA/ACC**
- Where: helpers2.js:49–50.
- Current: elevated if RCRI ≥ 2, or high-risk surgery, or RCRI 1 with non-low-risk surgery; otherwise "low MACE risk (< 1%)".
- Corrected: "Elevated risk (AHA/ACC): RCRI > 1, or ≥ 1% predicted MACE on a validated calculator (NSQIP-MICA or ACS-NSQIP > 1%, AUB-HAS2 ≥ 2); high-risk surgery alone or RCRI 1 with intermediate-risk surgery is an app screening rule — confirm with a calculator."
- Source: AHA Table 2 and Table 4 [S7] primary, [S8]. Confidence: high.

**A6 — Low-risk procedures still receive biomarker / stress-test / troponin advice**
- Where: helpers2.js:49 and :60–73 (e.g. cataract or endoscopy with RCRI ≥ 2 becomes "elevated").
- Current: BNP, stress-test and post-op troponin steps appear for any patient flagged elevated.
- Corrected: "Low-risk procedure: proceed — routine ECG, stress testing, coronary CTA and post-operative troponin screening are not recommended (COR 3: no benefit); evaluate only new symptoms or unstable disease."
- Note: the BNP recommendation applies only to elevated-risk surgery, so BNP should not be prompted either.
- Source: ECG and stress-test recommendations [S7] primary; CCTA and troponin recommendations [S8]. Confidence: high (recommendations), medium (exact flow-chart branch).

**A7 — ECG class of recommendation**
- Where: helpers2.js:50 ("consider ECG (IIb)") and :51 ("ECG (IIa)").
- Current: 2b tied to elevated risk, 2a tied to risk modifiers.
- Corrected: "ECG: reasonable with known coronary, structural, cerebrovascular or peripheral arterial disease, significant arrhythmia or symptoms (2a); may be considered if asymptomatic without known CVD (2b); not for asymptomatic patients having low-risk surgery (3)."
- Source: [S7] §4.1 primary; [S8]. Confidence: high.

**A8 — Step 4 wording and its "(IIa)" tag**
- Where: helpers2.js:51.
- Current: "multidisciplinary discussion (IIa), ECG (IIa), echo if valve/LV dysfunction suspected".
- Corrected: "Step 4: risk modifier present — multidisciplinary team discussion; echocardiography if moderate–severe valve stenosis or regurgitation is suspected, or there is new dyspnoea or signs of heart failure (COR 1)."
- Source: LV-function recommendation [S7] primary; valve echo recommendations [S8]. The 2a tag on team discussion could not be confirmed (see section 5). Confidence: medium.

**A9 — "DASI > 34 ≈ ≥ 4 METs"**
- Where: views.js:411; schemas.js:176, :178.
- Current: the two thresholds are shown as equivalent.
- Corrected: "Adequate functional capacity = ≥ 4 METs or DASI > 34 (alternative criteria; poor = < 4 METs or DASI ≤ 34)."
- Why: by the app's own formula (0.43 × DASI + 9.6) / 3.5, DASI 34 equals 6.9 METs and any DASI above about 10 prints ≥ 4 METs, so a score of 20 currently reads "5.2 METs — poor functional capacity". Show the DASI score as the decision value and label the MET figure "estimated from DASI".
- Source: [S7] §3.2 and §4.3 footnote, primary; formula [S13] primary; [S12] secondary. Confidence: high.

**A10 — Natriuretic-peptide threshold sign, unit and attribution**
- Where: helpers2.js:68–69; views.js:412.
- Current: "BNP ≥ 92 or NT-proBNP ≥ 300 pg/mL".
- Corrected: "Abnormal: BNP > 92 ng/L or NT-proBNP ≥ 300 ng/L (AHA/ACC Figure 1 footnote; cut-offs originate from CCS 2017, and the guideline text says optimal thresholds are not established)."
- Source: Figure 1 footnote [S8]; §3.4 text [S7] primary; CCS values [S15] secondary. Confidence: high. Importance: low (ng/L = pg/mL; only the value 92 itself changes side).

**A11 — Post-operative troponin: timing and population**
- Where: helpers2.js:47, :69, :72; views.js:413.
- Current: "troponin 24–48 h" in "high-risk patients (IIb)".
- Corrected: "Post-op troponin at 24 h and 48 h may be reasonable (2b) in patients with known CVD, CVD symptoms, or age ≥ 65 with CV risk factors having elevated-risk surgery; not indicated after low-risk surgery (3)."
- Guidelines disagree: ESC 2022 recommends hs-troponin before and at 24 h and 48 h (Class I) [S14]; CCS 2017 recommends daily troponin for 48–72 h when BNP/NT-proBNP is raised [S15]. Say so in the hint rather than choosing silently.
- Source: [S8]; [S14][S15] secondary. Confidence: high.

**A12 — P2Y12 stop days and "bridging"**
- Where: views.js:418; kb.js:146–148.
- Current: "Stop clopidogrel 5 d, ticagrelor 3–5 d, prasugrel 7 d; bridge only for high thrombotic risk"; ticagrelor note "Stop 3 days (ESC 3–5 days)".
- Corrected: "If a P2Y12 inhibitor must be stopped: clopidogrel 5–7 d, ticagrelor 3–5 d, prasugrel 7–10 d (AHA/ACC Table 12; ESC 2022: 5 / 3–5 / 7 d); intravenous antiplatelet bridging only in selected high-thrombotic-risk patients (2b)."
- Note: "bridging" in this line must not be confused with heparin bridging for warfarin (2a for high thrombotic risk, 3: harm if routine), which the warfarin entry already states correctly.
- Source: Table 12 and antiplatelet recommendations [S8]; ESC days [S14] secondary. Confidence: high.

**A13 — Emergency box**
- Where: helpers2.js:47.
- Current: "Consider POCUS if it does not delay; keep MAP ≥ 60–65".
- Corrected: "Emergency: proceed to surgery; use focused cardiac ultrasound only for unexplained haemodynamic instability when expertise is available (2a); keep MAP ≥ 60–65 mmHg or SBP ≥ 90 mmHg (COR 1)."
- Source: take-home message and Table 2 [S7] primary; FoCUS and blood-pressure recommendations [S8]. Confidence: high.

**A14 — The three-tier surgical risk is ESC 2022, not AHA**
- Where: kb.js:277 (comment "AHA/ESC surgical risk"), :332 (RISK_L); helpers2.js:9; schemas.js:357.
- Current: presented as AHA/ESC; hint says "30-day cardiovascular death/MI risk by surgery type (ESC 2022)".
- Corrected: "Surgical risk (ESC 2022 Table 5): 30-day CV death, MI or stroke from the procedure alone, patient comorbidity not included — low < 1%, intermediate 1–5%, high > 5%."
- Add beside it: "AHA/ACC 2026 uses two categories for combined patient + surgical risk: low (< 1%) and elevated (≥ 1%, which includes intermediate- and high-risk surgery)."
- Source: ESC Table 5 and footnote [S13] primary; AHA Table 2 [S7] primary. Confidence: high.

**A15 — Three tier assignments differ from ESC Table 5**
- Where: kb.js:304, :311, :284.

| Key (line) | App tier | ESC 2022 Table 5 | Suggested |
|---|---|---|---|
| hystLap (304) | low | "Urological or gynaecological: major" = intermediate | intermediate |
| thoracotomy "Thoracotomy / lobectomy" (311) | high | high only for pneumonectomy; other intrathoracic "non-major" = intermediate | split: lobectomy = intermediate, pneumonectomy = high (or keep high and mark "local upgrade") |
| gastrectomy (284) | high | not listed; intraperitoneal examples are intermediate; high tier names duodeno-pancreatic, liver/bile duct, oesophagectomy | intermediate, or keep high and mark "not in ESC table — local judgement" |

- All other procedures, checked one by one against the table:
  - Listed and matching: lapChole (int), emergLap (high, "repair of perforated bowel"), whipple, liver, esophagectomy (high), thyroid, breast, breastMinor (low), tha, hipFracture, laminectomy, spineFusion (int, "major hip and spine"), rotatorCuff, hallux (low, "orthopaedic minor"), prostatectomy, nephrectomy, hystOpen (int), cystectomy (high), turp (low), craniotomy (int), headNeck (int), cataract, vitreoretinal (low, "eye"), carotid (int, endarterectomy), openAortic (high), evar (int), amputation (high), superficial, inguinal, pedHernia, hemorrhoid (low, "superficial").
  - Not listed, mapping reasonable: lapColorectal, openColorectal, bariatric (intraperitoneal → int), tka, tsa (major orthopaedic → int), vats (ESC: minor VATS resection low, other non-major intrathoracic int), avf (low), endoscopy (not surgery, low), cesarean (low is a judgement), tonsil and cleftPalate (ESC puts "head or neck surgery" at intermediate; low for minor paediatric ENT is a judgement), other (int default).
  - cardiac: outside the guideline's scope (already excluded by the pathway).
- Source: [S13] primary. Confidence: medium (ESC categories are broad).

**A16 — RCRI percentage contradicts the "< 1%" message**
- Where: schemas.js:44–45 (RCRI 0 shows "~3.9%"); helpers2.js:50 ("low MACE risk (< 1%) — proceed").
- Current: a patient with RCRI 0 sees "30-day MACE ~3.9%" and "low risk < 1%" on the same screen.
- Corrected (RCRI hint): "Rates are pooled 30-day death, MI or cardiac arrest estimates used by CCS 2017 and ESC 2022 (0: 3.9%, 1: 6.0%, 2: 10.1%, ≥ 3: 15.0%); AHA/ACC treats RCRI > 1 as elevated risk."
- Corrected (step 3, low branch): "Step 3: not elevated by AHA/ACC criteria (RCRI ≤ 1, not high-risk surgery) — proceed."
- Source: CCS table [S15] secondary; ESC rounds the same figures to 4/6/10/15% [S13] primary; AHA threshold [S7]. Confidence: high.

**A17 — CIED: interrogation interval for CRT, and the "(COR I)" tag**
- Where: helpers2.js:93–97; views.js:419.
- Current: 6 months only for ICD, CRT-D and S-ICD; CRT-P gets 12 months; the interval is tagged "(COR I)".
- Corrected: "Device check within 12 months for a pacemaker and within 6 months for an ICD or any CRT device, CRT-P included (HRS/ASA 2011); the AHA/ACC COR 1 recommendation is for a device management plan before surgery whenever EMI is expected."
- Guidelines disagree: HRS/ASA 2011 and Heart Rhythm New Zealand 2024 put CRT-P with ICDs at 6 months [S18][S25]; UK practice based on BHRS groups CRT-P with pacemakers at 12 months [S24]; ASA 2020 prefers 3–6 months for all devices [S19]; the AHA 2024 statement reviews a check within 3 months [S20]; the AHA/ACC guideline text is summarised as 12 months pacemaker / 6 months ICD [S23] and its CIED recommendations contain no interval [S8].
- Confidence: high for HRS/ASA 2011 (primary); the choice between 6 and 12 months for CRT-P is a local decision.

**A18 — Pacemaker-dependent advice must depend on device type**
- Where: helpers2.js:100 (shown for every device type), :89 (`/ICD|CRT-D/` also matches "Subcutaneous ICD"); views.js:419.
- Current: "Pacemaker-dependent with EMI above the umbilicus: asynchronous pacing (DOO/VOO) or magnet (COR I)".
- Corrected: "Pacemaker-dependent with EMI above the umbilicus: transvenous pacemaker or CRT-P — reprogram to asynchronous mode or place a magnet; ICD or CRT-D — reprogram, because a magnet only suspends tachytherapy and never makes pacing asynchronous; leadless pacemaker — reprogram to VOO (COR 1)."
- Also: hide this line for S-ICD, which provides no bradycardia pacing.
- Source: AHA/ACC CIED recommendations 2, 3, 5 and Figure 4 footnote [S8]; HRS/ASA Table 3 [S18] primary; [S19][S20][S23]. Confidence: high.

**A19 — ICD suspension by EMI site, and the post-operative line**
- Where: helpers2.js:102, :105; schemas.js:130 (last plan option).
- Current: tachytherapy suspension advised for any non-bipolar EMI; "After surgery: interrogate and restore settings before leaving a monitored area" for every patient.
- Corrected (ICD): "Transvenous ICD: suspend tachytherapy for monopolar EMI above the umbilicus (COR 1); below the umbilicus keep a magnet immediately available, but treat an underbody return pad or abdominal generator as EMI risk; keep ECG monitoring and external defibrillation pads on until therapy is re-enabled."
- Corrected (post-op): "After surgery: re-enable tachytherapy and restore original settings before the patient leaves a monitored area; interrogate if the device was reprogrammed, after emergency surgery without a pre-op check, a shock, cardioversion or defibrillation, cardiac arrest or suspected malfunction — otherwise routine follow-up within 30 days."
- Guidelines disagree on two points: (1) below the umbilicus — AHA/ACC and HRS/ASA do not require suspension, ASA consultants lean to suspending, EHRA and New Zealand use the iliac crest / 15 cm instead [S23][S18][S19][S21][S25]; (2) timing of restoration — AHA/ACC wording is "before hospital discharge" [S8], whereas ASA 2020, the AHA 2024 statement and HRS/ASA require it before leaving a monitored setting [S19][S20][S18], and ESC 2022 says immediately after the procedure [S14]. Keep the stricter rule.
- Confidence: high.

---

## 3. Improvements worth adding

Cardiac pathway

- **A20** — PCI block: show the class and compare in days. "After PCI: balloon only ≥ 14 days (COR 1); DES for ACS ≥ 12 months (COR 1); DES for chronic coronary disease ≥ 6 months (2a); time-sensitive surgery ≥ 3 months after DES if delay is riskier (2b); surgery that interrupts antiplatelets ≤ 30 days after any stent is harmful (COR 3)." Source [S8][S9][S12]. Why: helpers2.js:56 tests 0.5 month (15.2 days) for a 14-day rule, and applies 12 months to BMS for ACS although the recommendation is written for DES.
- **A21** — Time-sensitive surgery after PCI, guideline difference: "ESC 2022 allows time-sensitive surgery after ≥ 1 month of DAPT following elective PCI (Class I) and ≥ 3 months after ACS (IIa); AHA/ACC asks for ≥ 3 months after DES (2b)." Source [S14][S8]. Why: the two guidelines give different minimums.
- **A22** — After CABG or MI: "AHA/ACC gives no fixed waiting time after CABG or MI: with ACS, revascularise as indicated and defer elective surgery (COR 1)." Source [S8]. Why: the 60-day rule of the 2014 guideline is no longer there, and users will look for it.
- **A23** — Recent stroke: "After stroke or TIA, delaying elective surgery ≥ 3 months is reasonable (2a)." Source [S8]. Why: the modifier is ticked but no timing is shown.
- **A24** — Blood pressure before surgery: "Elective elevated-risk surgery: deferral may be considered if SBP ≥ 180 or DBP ≥ 110 mmHg before the day of surgery (2b); otherwise continue antihypertensives (2a)." Source [S8]. Why: the app uses 180/110 only in the day-surgery checklist.
- **A25** — Intra- and post-operative pressure floor: "Keep MAP ≥ 60–65 mmHg or SBP ≥ 90 mmHg during surgery and treat post-operative hypotension below these values (COR 1)." Source [S8]. Why: the chart band is pre-op MAP ± 20%, which is not an AHA/ACC target; add a fixed floor line and label the band "local convention".
- **A26** — Valve disease: "Severe aortic or mitral stenosis: evaluate for valve intervention before elective surgery (COR 1); asymptomatic moderate–severe AS with normal LV function on echo within 1 year may proceed with low-risk surgery (2a)." Source [S8]. Why: the mock case with severe AS gets only "defer".
- **A27** — Heart failure: "Compensated HF: continue guideline-directed therapy except SGLT2 inhibitors (2a); assess LV function if new dyspnoea, HF signs or suspected worsening function (COR 1)." Source [S7][S8]. Why: matches the HF items in the review of systems.
- **A28** — Pulmonary hypertension: "Continue targeted PAH therapy (COR 1); severe PH with elevated-risk surgery — consult a PH centre and use invasive haemodynamic monitoring (2a)." Source [S8]. Why: PH is a modifier with no advice attached.
- **A29** — New perioperative AF: "New AF during or after surgery: treat triggers and rate (2a), consider post-op anticoagulation after weighing bleeding (2a), arrange outpatient follow-up (COR 1)." Source [S8][S11]. Why: "New atrial fibrillation" is already a complication option.
- **A30** — MINS: "Myocardial injury after surgery: arrange outpatient cardiovascular follow-up (2a); antithrombotic therapy may be considered (2b)." Source [S8][S11]. Why: the pathway says "follow up MINS" without saying how.
- **A31** — Beta-blocker start: "New indication for a beta-blocker: start more than 7 days before surgery to allow titration (2b), never on the day of surgery (3: harm)." Source [S8]. Why: the app gives only the "do not start" half.
- **A32** — Statin start: "Statin-naive patient with an ASCVD indication: start a statin perioperatively for long-term use (COR 1)." Source [S8]. Why: only continuation is shown.
- **A33** — ACEI/ARB nuance: "Holding ACEI/ARB for 24 h is a 2b option for controlled hypertension before elevated-risk surgery; a 2024 trial of 2222 patients found no difference in death or major complications between continuing and stopping 48 h before surgery (22% vs 22%), with more intra-operative hypotension when continued (54% vs 41%)." Source [S8]; Stop-or-Not trial [S16] primary abstract. Why: the formulary default "hold 24 h" for every ACEI/ARB reads stronger than the evidence.
- **A34** — Metformin, guideline difference: "AHA/ACC 2026 considers continuing metformin perioperatively reasonable (2a); ADA and RCAT advise holding it on the day of surgery." Source [S8]. Why: kb.js:157 shows only the ADA rule; flag the disagreement.
- **A35** — DOAC with poor renal function: "Apixaban, rivaroxaban or edoxaban with CrCl < 30 mL/min: hold 2 days before low/moderate-bleeding-risk and 3 days before high-bleeding-risk surgery (AHA/ACC Table 13)." Source [S8] (read from a text extraction of a graphical table — confirm the day counts against the table before use). Why: only dabigatran has a renal rule now.
- **A36** — Anticoagulant stopped in a stented patient: "Prior PCI on oral anticoagulant monotherapy that must be stopped: substitute aspirin until the anticoagulant can be restarted (COR 1)." Source [S8]. Why: common in AF patients with stents.
- **A37** — Baseline troponin: "A pre-operative troponin may be reasonable (2b) when post-operative surveillance is planned, to tell new injury from chronic elevation." Source [S7][S8]. Why: the form already has an hs-troponin field.
- **A38** — Calculator input: add a field for NSQIP-MICA / ACS-NSQIP percentage or AUB-HAS2 score, and pre-tick the RCRI "high-risk surgery" item from the procedure site (intraperitoneal, intrathoracic, suprainguinal vascular). Source: AHA Table 4 [S7][S8]. Why: the guideline accepts any validated tool and warns that predicted risk varies between tools; a laparoscopic cholecystectomy is ESC-intermediate yet scores the RCRI surgery point.
- **A39** — Frailty age, guideline difference: "AHA/ACC screens for frailty from age 65 (2a); ESC 2022 from age 70 (IIa)." Source [S7][S13]. Why: transparency.
- **A40** — Notation: write AHA/ACC classes as "COR 1, 2a, 2b, 3" and keep Roman numerals for ESC. Source [S8]. Why: the app mixes the two styles, which hides which guideline a class comes from.

CIED

- **A41** — Define dependence in the form hint: "Pacemaker-dependent = no life-sustaining rhythm without pacing (HRS/ASA 2011); in practice no escape rhythm or symptomatic rate < 50/min, and dependence can appear under anaesthesia." Source [S18] primary; [S21] primary. Why: the yes/no/unknown field has no definition.
- **A42** — Expected magnet response by manufacturer (pacemakers): "Magnet rate: Medtronic 85 (65 at ERI), Boston Scientific 100 (85), Abbott 100 (85), MicroPort 96 (80), Biotronik 90 (80) — Biotronik default 'auto' gives only 10 asynchronous beats, and magnet response can be programmed off in several makes, so confirm it before surgery." Source [S23] secondary; [S25] primary. Why: the manufacturer field is already collected.
- **A43** — ICD magnet behaviour: "ICD magnet: Boston Scientific beeps with each R wave, Medtronic gives a steady tone for about 30 s, Abbott (except the Gallant series), Biotronik and MicroPort give no tone; Biotronik inhibition ends after 8 h; MicroPort changes pacing rate to 96/min but stays synchronous." Source [S23] secondary; [S21] primary. Why: lets the team confirm that the magnet has taken effect.
- **A44** — Leadless pacemakers: "Leadless: Medtronic Micra has no magnet response; Abbott Aveir has one (VOO 100/min for 5 s, then a battery-dependent rate) but body habitus can defeat it — reprogram dependent patients to VOO and test any planned magnet before theatre." Source [S20] primary; [S26]; AHA/ACC recommendation 5 [S8]. Why: the type exists in the form with no specific advice.
- **A45** — Subcutaneous ICD: "S-ICD magnet must sit on the generator and be taped; an R-wave-synchronous beep confirms suspension — no tone means reprogram; prefer reprogramming if the patient is not supine or heavy EMI is expected above the diaphragm." Source: AHA/ACC Figure 4 footnote [S8]; [S23]. Why: completes the existing S-ICD line.
- **A46** — Add device type "Extravascular ICD (substernal lead)": "EV-ICD: a magnet suspends tachytherapy but pause-prevention pacing at 40/min stays active." Source [S20] primary; [S23]. Why: a device class missing from the list.
- **A47** — Rate response: "Switch off rate-response, especially minute-ventilation sensors, when ventilation or impedance monitoring could drive the paced rate up." Source [S18] primary; [S19][S21]. Why: not mentioned anywhere in the app.
- **A48** — Electrosurgery technique: "Monopolar: bursts under 5 s at the lowest energy, return pad more than 15 cm from the device with the current path away from generator and leads; avoid underbody (full-body) return pads, which can cause inhibition or shocks even below the umbilicus." Source [S18][S21][S25] primary; [S23]. Why: turns "short bursts" and "avoid the device" into numbers.
- **A49** — EMI field hint: "Choose 'above umbilicus' also when the EMI source is within 15 cm of the generator, the generator is abdominal, or an underbody return pad is used; add a 'below the groin' option for S-ICD." Source: AHA/ACC Figure 3 footnote [S8]; [S20][S23]. Why: the umbilicus rule fails in these three situations.
- **A50** — Emergency surgery without device information: "No device data: identify the device from the card, records or chest X-ray; assume dependence if pacing spikes precede most P waves or QRS complexes; place a magnet on an ICD, use bursts under 5 s, apply anterior–posterior pacing/defibrillation pads, and interrogate before the patient leaves monitoring." Source [S18] Table 6 primary; [S25]. Why: the unknown-dependence line gives no action.
- **A51** — Loop recorder: "Loop recorder: no reprogramming; download stored data first if surgery is near the device, because EMI can overwrite or add false episodes; note the procedure date and time." Source [S20][S25] primary; [S24]. Why: the current line mentions artefact but not data loss.
- **A52** — Battery and leads: "Battery should have at least 3 months of life; a device at or near ERI is more vulnerable to EMI, and magnet behaviour is unpredictable below end-of-life voltage; leads under 3 months old dislodge more easily." Source [S18][S20] primary. Why: sharpens "Battery at ERI: consult EP".
- **A53** — Other procedures (one collapsible note): "Cardioversion/defibrillation: anterior–posterior pads away from the generator, interrogate afterwards. Lithotripsy: keep the focus away from the generator. RF ablation: keep the current path away from device and leads. ECT: asynchronous pacing if dependent, suspend ICD therapy. MRI: confirm MR-conditional status of the whole system, interrogate before and after, suspend ICD therapy. Central line: a guidewire can trigger or short an ICD lead." Source [S19][S18][S20][S23]. Why: requested checks with no content in the app.
- **A54** — Who writes the plan: "The device prescription comes from the patient's CIED team; an industry representative may assist technically but should not be responsible for the recommendation." Source [S18][S20] primary. Why: the plan label reads "EP / device team / company".
- **A55** — References to add under the CIED box: Wan EY et al., AHA scientific statement, Circulation 2024;150:e183–e196; EHRA consensus, Europace 2022;24:1512–1537; BHRS guideline, Anaesthesia 2022;77:808–817. Source [S20][S21][S22]. Why: all three are newer than the two documents now cited; no Thai Heart Rhythm Society perioperative document was found, only a Thai review that follows HRS/ASA 2011 and EHRA 2022 [S27].

---

## 4. Verified correct

- Urgency categories and times (emergency < 2 h; urgent ≥ 2 to < 24 h; time-sensitive up to 3 months; elective) — AHA Table 2 [S7].
- RCRI items; creatinine printed as "≥ 2.0 mg/dL" in AHA Table 4, "> 2" in the original index [S8][S15].
- RCRI event rates 3.9 / 6.0 / 10.1 / 15.0% are the CCS 2017 pooled figures [S15].
- DASI item weights, range 0–58.2, cut-off > 34, and the VO₂ formula [S7][S13].
- Good functional capacity → proceed without stress testing (COR 3: no benefit for routine testing) [S7].
- BNP/NT-proBNP before elevated-risk surgery is 2a; population is known CVD, age ≥ 65, or age ≥ 45 with symptoms [S7].
- Normal peptide → proceed; raised → team discussion; stress test or CCTA only if it would change management (2b) [S7][S8][S9].
- Frailty assessment 2a from age 65 [S7].
- Post-operative troponin is 2b [S8].
- PCI intervals: balloon 14 days; DES for chronic coronary disease 6 months; ACS 12 months; time-sensitive 3 months; keep DAPT if BMS ≤ 30 days or DES < 3 months (COR 1) [S8].
- Aspirin: continue with prior PCI (COR 1); without PCI continue only if cardiac risk outweighs bleeding (2b) [S8].
- Beta-blockers: continue (COR 1); do not start on the day of surgery (3: harm) [S8].
- Statins: continue (COR 1) [S8].
- ACEI/ARB: continue in HFrEF (2a); 24-hour hold for controlled hypertension (2b) [S8].
- SGLT2 inhibitors: stop 3–4 days (COR 1); ertugliflozin 4 days [S8].
- Clonidine: do not start (3: no benefit); continue if already taken [S8][S9].
- Warfarin and DOAC hold times match AHA Table 13; heparin bridging only for high thrombotic risk (2a), routine bridging harmful (3) [S8].
- Echo for suspected moderate–severe valve disease is COR 1; ECG 2b for asymptomatic patients before elevated-risk surgery [S8][S7].
- OSA screening by questionnaire is 2a (STOP-BANG already present) [S8].
- BP 180/110 used in the day-surgery checklist agrees with the AHA deferral threshold [S8].
- CIED: 12 months pacemaker / 6 months ICD [S18][S23]; plan before surgery (COR 1) [S8].
- CIED: transvenous pacemaker, dependent, EMI above the umbilicus → reprogram or magnet (COR 1, B-NR) [S8].
- CIED: S-ICD with EMI above the groin → reprogram or magnet (2a, C-LD) [S8].
- CIED: bipolar or short bursts, return electrode away from the device, pacing/defibrillation available, magnet on an ICD does not change pacing [S18][S19][S20].
- CIED: loop recorder needs no reprogramming [S20][S24].

---

## 5. Could not verify

- The 2026 full text (Circulation and JACC pages refused WebFetch): "identical to 2024" is from [S3][S4] and matching abstracts only.
- What the Nov 2024 correction (Circulation 2024;150:e466, doi:10.1161/CIR.0000000000001298) changed, and whether the 2026 text incorporates it; the frailty recommendation prints "< 64 years", probably one such typo.
- The box wording and colours of AHA/ACC Figure 1, hence the exact step-2 list (A2), the urgent branch (A3), the modifier list (A4) and any class on "team discussion" (A8).
- AHA/ACC Sections 5–9 in the primary text; read through the slide set only.
- The AHA/ACC supporting text on interrogation intervals; taken from [S23].
- BHRS 2022 primary text (Wiley refused WebFetch); content from [S23][S24].
- HRS/ASA 2011 after Table 8 (the full post-operative interrogation list); the PDF text stops at about 100 000 characters.
- ESC 2022 intra-operative blood-pressure recommendation and the ESC CIED section in the primary text (page text stops in Section 4.5); ESC CIED and antiplatelet points are from [S14].
- CCS 2017 primary text; figures are from [S15].
- Names of the intravenous antiplatelet agents for bridging.
- The author attribution "Apfelbaum JL, et al." for the ASA 2020 advisory in views.js:435; the summary page gives a task-force title without personal authors [S19].
- Absence of a Thai Heart Rhythm Society guideline: two web searches (Thai and English) and PubMed found none; this is not proof that none exists.
- A newer ESC or CCS perioperative guideline: a limited PubMed search to Nov 2026 found none; not exhaustive.

---

## 6. Sources opened

Guideline identity
- [S1] PubMed record PMID 42804570 — 2026 AHA/ACC/ACS/ASNC/HRS/SCA/SCCT/SCMR/SVM Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery. Circulation 2026;154(13):e413–e504. [doi:10.1161/CIR.0000000000001472](https://doi.org/10.1161/CIR.0000000000001472). Metadata and abstract (primary record; full text not readable).
- [S2] PubMed record PMID 42813718 — same guideline, J Am Coll Cardiol 2026;88(13):1543–1643. [doi:10.1016/j.jacc.2026.06.017](https://doi.org/10.1016/j.jacc.2026.06.017). Metadata and abstract.
- [S3] ACC Journal Scan, "ACC/AHA Joint Guideline Committee Reaffirms Perioperative Guideline", 29 Sep 2026. https://www.acc.org/latest-in-cardiology/journal-scans/2026/09/29/12/22/joint-guideline — secondary.
- [S4] Bover R. "Guía AHA/ACC 2026 cirugía no cardiaca…", CardioTeca, 10 Oct 2026. https://www.cardioteca.com/cardiologia-clinica/8747-guia-aha-acc-2026-cirugia-no-cardiaca-autorizacion-cardiologica.html — secondary (Spanish).
- [S5] PubMed record PMID 42813719 — Walsh MN. The End of "Cardiac Clearance". J Am Coll Cardiol 2026;88(13):1644–1646. [doi:10.1016/j.jacc.2026.08.024](https://doi.org/10.1016/j.jacc.2026.08.024). Metadata only.
- [S6] PubMed records PMID 39316661 (2024 guideline, Circulation 2024;150(19):e351–e442, [doi:10.1161/CIR.0000000000001285](https://doi.org/10.1161/CIR.0000000000001285)) and PMID 39556658 (Correction, Circulation 2024;150(21):e466, [doi:10.1161/CIR.0000000000001298](https://doi.org/10.1161/CIR.0000000000001298)). Metadata/abstract.

Guideline content
- [S7] 2024 guideline full-text PDF, ahead-of-print copy hosted by Portail Vasculaire (not the publisher's site). https://www.portailvasculaire.fr/sites/default/files/docs/thompson-et-al-2024-2024-aha-acc-acs-asnc-hrs-sca-scct-scmr-svm-guideline-for-perioperative-cardiovascular-management.pdf — PRIMARY text, readable for Sections 1–4.4 only.
- [S8] American Heart Association. "2024 Guideline for Perioperative Cardiovascular Management" clinical-update slide set (110 slides). https://professional.heart.org/-/media/PHD-Files-2/Science-News/Clinical-Update-Slides/2024-Guideline-for-Perioperative-Cardiovascular-Management-slide-set.pdf?sc_lang=en — official AHA reproduction of all recommendations, tables and figure footnotes (near-primary).
- [S9] Cohn SL. 2024 ACC/AHA guideline on perioperative cardiovascular management before noncardiac surgery: What's new? Cleve Clin J Med 2025;92(4):213–219. doi:10.3949/ccjm.92a.24125. https://www.ccjm.org/content/92/4/213 — secondary.
- [S10] The Hospitalist (Society of Hospital Medicine), "The 2024 ACC/AHA Perioperative Cardiac Guidelines: What's New?", 2 Jul 2025. https://www.the-hospitalist.org/hospitalist/article/39231/cardiology/the-2024-acc-aha-perioperative-cardiac-guidelines-whats-new/ — secondary.
- [S11] ACC, "2024 AHA/ACC Perioperative CV Management Guideline: Key Points", 23 Sep 2024. https://www.acc.org/latest-in-cardiology/ten-points-to-remember/2024/09/23/04/15/2024-aha-acc-perioperative-guideline-gl — secondary.
- [S12] "Update in Perioperative Ischemic Workup: Integrating 2024 AHA/ACC Guidelines and Contemporary Evidence". J Cardiovasc Dev Dis 2026;13(7):309. [doi:10.3390/jcdd13070309](https://doi.org/10.3390/jcdd13070309) (PMID 42505886, PMC13411747) — secondary; full text read.
- [S13] 2022 ESC Guidelines on cardiovascular assessment and management of patients undergoing non-cardiac surgery. Eur Heart J 2022;43(39):3826–3924. doi:10.1093/eurheartj/ehac270. https://academic.oup.com/eurheartj/article/43/39/3826/6675076 — PRIMARY, readable to Section 4.5.
- [S14] ACC, "2022 ESC Guidelines for CV Assessment of Noncardiac Surgery: Key Points", 1 Sep 2022. https://www.acc.org/latest-in-cardiology/ten-points-to-remember/2022/09/01/13/18/2022-esc-guidelines-on-noncardiac-surgery-esc-2022 — secondary.
- [S15] Chan J. Updated Review of Revised Cardiac Risk Index. MDCalc Journal, 16 Oct 2025. https://mdcalc.scholasticahq.com/article/154409-updated-review-of-revised-cardiac-risk-index — secondary (CCS 2017 table and thresholds).
- [S16] Legrand M, et al. Continuation vs Discontinuation of Renin-Angiotensin System Inhibitors Before Major Noncardiac Surgery: the Stop-or-Not Randomized Clinical Trial. JAMA 2024;332(12):970–978. [doi:10.1001/jama.2024.17123](https://doi.org/10.1001/jama.2024.17123) (PMID 39212270) — primary, abstract.
- [S17] Szczeklik W, et al. Ivabradine in Patients Undergoing Noncardiac Surgery: A Randomized Controlled Trial. Circulation 2025;152(16):1126–1135. [doi:10.1161/CIRCULATIONAHA.125.076704](https://doi.org/10.1161/CIRCULATIONAHA.125.076704) (PMID 40884771) — primary, abstract.

CIED
- [S18] Crossley GH, et al. HRS/ASA Expert Consensus Statement on the perioperative management of patients with implantable defibrillators, pacemakers and arrhythmia monitors. Heart Rhythm 2011;8(7):1114–1154. [doi:10.1016/j.hrthm.2010.12.023](https://doi.org/10.1016/j.hrthm.2010.12.023). Full text hosted by HRS: https://www.hrsonline.org/wp-content/uploads/2025/02/2011-HRS_ASA-Perioperative-Management_FullText.pdf — PRIMARY, readable to Table 8.
- [S19] ASA Task Force. Practice Advisory for the Perioperative Management of Patients with Cardiac Implantable Electronic Devices 2020. Anesthesiology 2020;132(2):225–252. doi:10.1097/ALN.0000000000002821. Read as the Guideline Central summary produced with ASA: https://guidelinecentral.com/guideline/9064 — secondary (official summary).
- [S20] Wan EY, et al. Periprocedural Management and Multidisciplinary Care Pathways for Patients With Cardiac Implantable Electronic Devices: A Scientific Statement From the American Heart Association. Circulation 2024;150(8):e183–e196. [doi:10.1161/CIR.0000000000001264](https://doi.org/10.1161/CIR.0000000000001264) (PMID 38984417, PMC12068544) — PRIMARY, full text read.
- [S21] Stühlinger M, et al. EHRA consensus on prevention and management of interference due to medical procedures in patients with cardiac implantable electronic devices. Europace 2022;24(9):1512–1537. [doi:10.1093/europace/euac040](https://doi.org/10.1093/europace/euac040) (PMID 36228183). https://academic.oup.com/europace/article/24/9/1512/6562768 — PRIMARY, readable into the electrocautery section.
- [S22] Thomas H, et al. Guidelines for the peri-operative management of people with cardiac implantable electronic devices: Guidelines from the British Heart Rhythm Society. Anaesthesia 2022;77(7):808–817. [doi:10.1111/anae.15728](https://doi.org/10.1111/anae.15728) (PMID 35429334) — abstract only.
- [S23] Fernando RJ, et al. Perioperative management of cardiac implantable electronic devices: a state of the art narrative review. J Thorac Dis 2026;18(5):536. [doi:10.21037/jtd-2026-1-0434](https://doi.org/10.21037/jtd-2026-1-0434) (PMID 42306726, PMC13266869) — secondary; full text read; compares ASA 2020, EHRA 2022, BHRS 2022, AHA/ACC 2024 and the AHA 2024 statement.
- [S24] NHS Greater Glasgow and Clyde. Guidelines for the Perioperative Management of Patients with Cardiac Implantable Electronic Devices, version 4, approved 1 Sep 2025. https://www.rightdecisions.scot.nhs.uk/media/coqh50o3/556-perioperative-cied-v4.pdf — secondary (local guideline based on BHRS).
- [S25] Guglietta E, et al. Heart Rhythm New Zealand consensus statement on the practical management of cardiac implanted electronic devices in the perioperative environment. N Z Med J 2024;137(1590):77–92. https://www.nzmj.org.nz/media/pages/journal/vol-137-no-1590/heart-rhythm-new-zealand-consensus-statement-on-the-practical-management-of-cardiac-implanted-electronic-devices-in-the-peri-ope/b087c9cbec-1708562312/6363.pdf — PRIMARY.
- [S26] Disque A, Oliver AP, Neelankavil JP. Keeping Pace: 2023 Update on the Perioperative Management of CIEDs. APSF Newsletter, 1 Feb 2024. https://www.apsf.org/article/keeping-pace-2023-update-on-the-perioperative-management-of-cardiovascular-implantable-electronic-devices-cieds/ — secondary.
- [S27] Methavigul K. Practical Guide on the Perioperative Management in Patients with CIEDs. J Dept Med Serv (Thailand) 2023;48(1):140–145. https://he02.tci-thaijo.org/index.php/JDMS/article/view/258091 — abstract page; Thai review.
- Also opened: ACC key points for the AHA 2024 CIED statement (https://acc.org/latest-in-cardiology/ten-points-to-remember/2024/07/17/14/48/periprocedural-management-and); HRS resource page for the 2011 statement (https://www.hrsonline.org/resource/2011-expert-consensus-statement-perioperative-management-patients-implantable-defibrillators/), which shows no replacement document; PubMed record PMID 42034327 (2026 HRS lead-management consensus, [doi:10.1016/j.hrthm.2026.04.015](https://doi.org/10.1016/j.hrthm.2026.04.015)), not a perioperative document.
