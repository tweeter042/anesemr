# B. Pre-operative medication management

Review of `src/kb.js` lines 93–272 (`INS`, `R`, `DRUGS`, `medAdvice`). Research only — no project file was changed. Searches run 12 Nov 2026.

**Evidence tags used below**
- **[P]** primary text opened in this session (guideline full text, official society slide set, or the institution's own document)
- **[A]** primary abstract only (PubMed) — full text could not be opened
- **[S]** secondary summary of the primary source
- Confidence: **H** = two or more concordant sources incl. one [P]; **M** = one [P] or concordant [S]; **L** = single [S], extrapolation, or guidelines conflict
- Source codes (S1 …) are listed in section 7. All notes are paraphrased.

**Headline findings**
1. The catalogue's instruction keys and day counts are almost all guideline-concordant. Real content errors are few: outdated Siriraj GLP-1 text (B1), fish oil (B3), naproxen days (B4), incomplete DOAC/neuraxial text (B2), and the society list "ISPOR" (section 2).
2. The biggest systematic problem is attribution: **51 of the 60 drugs labelled "RCAT 2021" are not covered by that guideline.** RCAT 2021 [P] gives instructions for six groups only (beta-blockers, CCB, sulfonylureas, metformin, ACEI/ARB for hypertension, diuretics) and no day counts.
3. Newer than the app cites: ADA Standards 2026; ASRA 5th ed. (2025); UK GLP-1/SGLT2i consensus (2025); SPAQI GLP-1 (2025) and SGLT2i (2026) statements; ANZ GLP-1 recommendations (2025); Korean consensus (2026); Siriraj GLP-1 policy revised 30 Jun 2026; AHA/ACC guideline reissued unchanged 28 Sep 2026.

---

## 1. Corrections

### B1 — GLP-1 RA and tirzepatide (Liraglutide, Semaglutide weekly, Semaglutide oral, Dulaglutide, Tirzepatide)
- **App now:** `cont`, 0 days. Notes say 24-h clear liquids only for "high risk" and end with "(Siriraj: hold AM)" / "(Siriraj: hold 7 days)".
- **Problem:** the Siriraj hold-7-days rule (hospital announcement 1 Nov 2567/2024) was **superseded by announcement 6/2569 of 30 Jun 2026**: default is now to continue the drug and modify diet instead (S21 [P], S23 [P]). The old rule is confirmed as historical (S22 [P]).
- **Change to:** key `cont`, days 0 (unchanged). Delete every "(Siriraj: …)" parenthesis. Notes:
  - Weekly agents (semaglutide SC, dulaglutide, tirzepatide): `Continue — stopping for 1 week does not normalise gastric emptying; no solid food for 24 h before anaesthesia (clear liquids only: sugary drinks until 8 h, other clear liquids until 4 h); significant GI symptoms: postpone elective surgery; diet not followed: gastric ultrasound or full-stomach precautions.`
  - Liraglutide and oral semaglutide: same sentence, starting `Continue (the dose on the morning of surgery may be omitted); no solid food for 24 h …`
- **Guidelines disagree on fasting, not on continuing** — pick one and say which:
  | Source | Drug | Diet / fasting |
  |---|---|---|
  | Multisociety 2024 (S16 [P partial], S29 [S]) | continue in most | 24-h liquid diet only if high risk (escalation phase, higher dose, weekly dosing, GI symptoms, other causes of delayed emptying) |
  | UK consensus 2025 (S17 [P]) | continue | standard fasting; risk assessment, consider regional, gastric ultrasound, tracheal tube/modified RSI; GI symptoms alone do not define gastric content |
  | ANZ 2025 (S19 [A]) | continue | 24-h clear-fluid diet then 6-h fast for all; erythromycin or gastric ultrasound if not done |
  | SPAQI 2025 (S18 [A] + [S]) | continue if asymptomatic | no solids 24 h; high-carbohydrate clear liquids stop at 8 h, all liquids at 4 h |
  | Siriraj 2026 (S21 [P]) | continue | as SPAQI 2025; day-of-surgery algorithm with gastric POCUS |
  | Korean Society of Anesthesiologists 2026 (S20 [A]) | continue in most | consider 24-h clear liquids; gastric ultrasound if delayed emptying suspected |
- **Side effect for the app:** for GLP-1 users the SPAQI/Siriraj rule stops clear liquids at 4 h, not the 2 h in the app's RCAT NPO table.
- **Source:** S16, S17, S18, S19, S20, S21, S22, S23, S27. **Confidence:** H for `cont`; M for the fasting wording.

### B2 — Apixaban, Rivaroxaban, Edoxaban
- **App now:** `stop`, 2. "Low/moderate bleeding: 1 day; high: 2 days; neuraxial ≥ 72 h; no bridging" (edoxaban has no neuraxial text).
- **Problem:** correct for surgery, but (a) no renal adjustment, (b) "neuraxial ≥ 72 h" is right only for treatment-dose regimens — ASRA 5th ed. gives shorter intervals for prophylactic doses, (c) no restart time.
- **Change to:** key `stop`, days 2 (unchanged). Notes:
  - Apixaban: `Omit 1 day before low/moderate-bleeding-risk surgery and 2 days before high-risk surgery (add 1 day if CrCl < 30); neuraxial or deep block: ≥ 72 h after treatment doses, ≥ 36 h after prophylactic 2.5 mg bid; no bridging; restart day +1 (low/moderate risk) or day +2–3 (high risk).`
  - Rivaroxaban: same, with `≥ 24 h after prophylactic ≤ 10 mg/day (30 h if CrCl < 30)`.
  - Edoxaban: same surgery text, with `neuraxial or deep block ≥ 72 h` (30/60 mg are treatment regimens).
- **Caveat:** a dose-reduced AF regimen (e.g. apixaban 2.5 mg bid by age/weight/creatinine criteria) counts as "high dose" → 72 h (S40 lecture summary [S]).
- **Source:** S1 Table 13 [P]; S38 [A]; S39 [A]+[S]; S40 [S ×3]. **Confidence:** H (surgery intervals), M (neuraxial low-dose intervals — ASRA primary text not opened).

### B3 — Fish oil (omega-3)
- **App now:** `stop`, 14 — "Stop 2 weeks", ref "Siriraj SiPAC 2024".
- **Change to:** `cont`, 0 — `Need not be stopped; consider stopping 14 days before surgery with high bleeding risk (e.g. intracranial or spinal).`
- **Source:** SPAQI supplements 2021 via S35 [S]; Siriraj Pharmacy herb list S25 [P]. **Confidence:** M–H.

### B4 — Naproxen (and wording for Ibuprofen)
- **App now:** Naproxen `discuss`, 3 — "High bleeding risk: stop 3 days". Ibuprofen `discuss`, 1.
- **Change to:** Naproxen `discuss`, **4** — `Low bleeding risk: continue; high bleeding risk or CKD: stop 4 days before surgery.` Ibuprofen `discuss`, 1 (unchanged) — `Low bleeding risk: continue; high bleeding risk or CKD: stop 1 day before surgery.`
- **Source:** S15 naproxen/ibuprofen monographs [P]; S48 [A]. **Confidence:** M (pharmacokinetic reasoning, no trial data).

### B5 — Lithium
- **App now:** `stop`, 1 — "Stop 24 h before major surgery; restart when renal function and intake normal", ref RCAT.
- **Finding:** text matches UKCPA [P]; SPAQI says 72 h for major surgery [S]. RCAT does not mention lithium.
- **Change to:** `stop`, 1 (unchanged; use 3 if the team prefers SPAQI) — `Minor surgery: continue; major surgery: last dose 24 h before (SPAQI: 72 h); check electrolytes, creatinine and lithium level, avoid dehydration and NSAIDs; restart at the next due dose once renal function is stable.`
- **Source:** S15 lithium [P] (modified 4 Aug 2023); S33 [S]. **Confidence:** M — guidelines conflict (24 h vs 72 h).

### B6 — SGLT2 inhibitors (Empagliflozin, Dapagliflozin, Canagliflozin, Ertugliflozin)
- **App now:** `stop`, 3 (ertugliflozin 4), "(COR I)"; only empagliflozin mentions restart.
- **Finding:** days are correct per AHA/ACC (COR 1, LOE C-LD), FDA labelling, ADA and Siriraj. Text is thin and other societies now differ.
- **Change to:** keys/days unchanged. One note for all four (ertugliflozin: "4 days"): `Stop 3 days before surgery (COR 1) to prevent euglycaemic ketoacidosis, and stop when a very-low-calorie or bariatric diet starts; if not stopped, postpone only when post-operative fasting > 48 h is expected, otherwise proceed with ketone/blood-gas vigilance; restart when eating and drinking normally.`
- **Guidelines disagree:**
  | Source | Hold |
  |---|---|
  | AHA/ACC 2024/2026 (S1 [P]), FDA label (S29 [S]), ADA (S30 [S]), SPAQI 2021–22 (S13 [P]), Siriraj (S23, S24 [P]) | 3 days (ertugliflozin 4); Siriraj: "at least 3 days" |
  | UK consensus 2025 (S17 [P]), UKCPA (S15 [P]) | day before and day of surgery only |
  | ANZ (ADS/ANZCA) (S30 Qatar review [S], S52 [S]) | 2 days before + day of surgery; day procedures: morning dose only |
  | SPAQI 2026 (S28 [A] + [S]) | individualised: continue for minor/short ambulatory procedures and most surgery in people without diabetes; stop 3 days (ertugliflozin 4) for diabetes with major surgery or prolonged fasting; bariatric: stop when the pre-operative diet starts |
- **Source:** as in table. **Confidence:** H that 3–4 days is defensible; the choice between regimens is a local policy decision.

### B7 — ACE inhibitors and ARBs (Enalapril, Lisinopril, Ramipril, Losartan, Valsartan, Telmisartan, Candesartan)
- **App now:** `hold24`, 1 — "HTN: hold 24 h (IIb); HFrEF: continue (IIa)".
- **Finding — keep the default.** AHA/ACC: omission 24 h before elevated-risk surgery in selected patients with controlled BP is COR 2b (LOE B-R); continue for HFrEF is 2a; restart antihypertensives as soon as clinically reasonable is COR 1. RCAT 2021, SPAQI 2022 and UKCPA say omit on the **morning** of surgery. Trials: STOP-or-NOT (n = 2222) — death/major complications 22% vs 22%, intra-operative hypotension 54% continued vs 41% stopped; SPACE (n = 262) — stopping did not reduce myocardial injury, more acute hypertension (12.4% vs 5.3%); POISE-3 (n = 7490) — no difference in vascular complications; 2026 meta-analysis of 5 RCTs (n = 10 773) — stopping probably reduces hypotension (RR 0.81) with no clear effect on AKI, heart failure, MI or stroke. Conclusion: holding prevents hypotension, not complications; a dose taken by mistake is not a reason to cancel.
- **Change to:** `hold24`, 1 (unchanged). Note for all seven: `Hypertension with controlled BP: omit the doses due in the 24 h before surgery (2b) — if taken, proceed and expect more intra-operative hypotension but no more complications; HFrEF: continue (2a); restart as soon as BP and volume are stable, ideally within 48 h.`
- **Source:** S1 [P]; S14 [P]; S13 [P]; S15 ramipril [P]; S6, S7, S8 [A]; S9, S10 [A]. **Confidence:** H.

### B8 — Warfarin
- **App now:** `stop`, 5 — "INR the day before (≤ 1.4 for neuraxial); bridge only very high thrombotic risk (IIa); routine bridging harmful (III)".
- **Problem:** ASRA 5th ed. requires a **normal** INR for neuraxial needle placement and INR < 1.5 for catheter removal; 1.4 is the UKCPA target for the day of operation, not a neuraxial threshold.
- **Change to:** `stop`, 5 (unchanged) — `Omit from day −5; INR ≤ 1.4 on the day of surgery, normal INR for neuraxial or deep block and < 1.5 to remove a catheter; bridge only high thrombotic risk — mechanical mitral valve, LV thrombus < 3 months, AF with recent stroke (2a); routine bridging is harmful (3); restart on the evening of surgery or day +1 when haemostasis is secure.`
- **Source:** S1 [P]; S3 [S]; S15 warfarin [P]; S40 [S ×2]. **Confidence:** H.

### B9 — Dabigatran
- **App now:** `stop`, 2 — CrCl-based 1/2 and 2/4 days (correct per AHA Table 13).
- **Change to:** unchanged key/days; add: `…; neuraxial or deep block: ≥ 72 h if CrCl ≥ 50, ≥ 120 h if CrCl 30–49, avoid if CrCl < 30; restart day +1 (low/moderate risk) or day +2–3 (high risk).`
- **Source:** S1 [P]; S40 [S ×3]. **Confidence:** M–H.

### B10 — Enoxaparin
- **App now:** `stop`, 1 — "Therapeutic: 24 h before; prophylactic: 12 h before neuraxial".
- **Change to:** unchanged key/days — `Prophylactic dose (40 mg od or 30 mg bid): last dose ≥ 12 h before neuraxial or deep block; treatment dose (1 mg/kg bid or 1.5 mg/kg od): ≥ 24 h before surgery or block; next dose ≥ 4 h after catheter removal; resume treatment dose 24–72 h after surgery by bleeding risk.`
- **Source:** S40 [S ×3]; S39 [S]. **Confidence:** M–H.

### B11 — Ticagrelor, Clopidogrel, Prasugrel
- **App now:** ticagrelor `stop` 3 "(ESC 3–5 days)"; clopidogrel `stop` 5; prasugrel `stop` 7. No neuraxial intervals.
- **Finding:** days agree with AHA Table 12 (minimum days to restore platelet function: aspirin 4, clopidogrel 5–7, prasugrel 7–10, ticagrelor 3–5) and CHEST 2022 (5 / 7 / 3–5). The ESC attribution was not opened — cite AHA/CHEST instead.
- **Change to (keys/days unchanged):**
  - Ticagrelor: `Stop 3–5 days before surgery; 5 days before neuraxial or deep block; keep aspirin if stented.`
  - Clopidogrel: `Stop 5 days before surgery (5–7 days before neuraxial or deep block); keep DAPT if BMS < 30 days or DES < 3 months and surgery cannot wait (COR 1).`
  - Prasugrel: `Stop 7 days before surgery (7–10 days before neuraxial or deep block).`
- Note for the team: UKCPA stops clopidogrel 7 days before non-minor surgery [P].
- **Source:** S1 [P]; S39 [S]; S40 [S ×2]; S15 clopidogrel [P]. **Confidence:** H.

### B12 — Glucocorticoids (Prednisolone, Hydrocortisone, Dexamethasone chronic)
- **App now:** `cont`; "if ≥ 5 mg/day > 4 weeks consider hydrocortisone stress dose"; "stress dose by surgical magnitude".
- **Change to (key unchanged):**
  - Prednisolone: `Continue; if ≥ 5 mg/day for ≥ 4 weeks (any route can suppress) give hydrocortisone 100 mg IV at induction then 200 mg/24 h by infusion (or 50 mg every 6 h), then double the usual oral dose for 48 h.`
  - Hydrocortisone (replacement): `Never omit; any surgery under anaesthesia: 100 mg IV at induction then 200 mg/24 h until eating, then double the oral dose for 48 h (up to 1 week after major surgery).`
  - Dexamethasone (chronic): `Continue; treat as adrenal suppression — dexamethasone 6–8 mg IV at induction covers 24 h as an alternative to hydrocortisone (not for primary adrenal insufficiency).`
- **Conflict:** ACR/AAHKS 2022 (arthroplasty in rheumatic disease) advises continuing the usual daily dose rather than giving stress doses (S43 [S]).
- **Source:** S42 [P]. **Confidence:** H.

### B13 — Metformin
- **App now:** `holdAM`, ref ADA; no restart.
- **Change to:** `holdAM` (unchanged) — `Hold on the day of surgery; restart when eating and renal function is at baseline (wait 48 h after iodinated contrast if eGFR 30–60).`
- **Conflict:** UKCPA/UK practice continues metformin on the day of surgery when no contrast is used and only one meal is missed (S15 [P]).
- **Source:** S14 [P]; S30 [S]; S31 [S]; S15 metformin [P]. **Confidence:** H.

### B14 — Diuretics and MRA (Furosemide, Hydrochlorothiazide, Spironolactone)
- **App now:** `holdAM`, ref RCAT — consistent with RCAT 2021 [P] ("diuretics: hold on the morning of surgery").
- **No key change.** Add the disagreement so users are not surprised: SPAQI 2022 [P] holds loop diuretics (continue if volume-overload risk or very-low-risk surgery) but **continues thiazides and potassium-sparing diuretics**; UKCPA [P] continues all three with electrolyte checks.
- Suggested notes: Furosemide `Hold on the morning of surgery (continue if volume overload is a risk); check K and Mg.` — HCTZ `Hold on the morning of surgery per RCAT (SPAQI/UKCPA would continue); check Na and K.` — Spironolactone `Hold on the morning of surgery per RCAT (SPAQI/UKCPA would continue; continue for HFrEF with cardiology); check K.`
- **Source:** S14 [P]; S13 [P]; S15 [P]. **Confidence:** M — guidelines conflict.

### B15 — Sacubitril/valsartan
- **App now:** `cont` — "HFrEF GDMT: continue (IIa)".
- **No key change;** AHA 2a supports continuing RAAS inhibitors in HFrEF. SPAQI 2022 instead holds ARNI on the morning of surgery and asks for cardiology input in severe HFrEF. Note: `HFrEF: continue (2a) and expect hypotension — SPAQI would omit the morning dose; decide with cardiology if BP is low.`
- **Source:** S1 [P]; S13 [P]. **Confidence:** M — guidelines conflict.

### B16 — Estrogen/SERM entries (Combined oral contraceptive, Estradiol HRT, Tamoxifen)
- **App now:** all `discuss`; COC 28 days; HRT and tamoxifen 0 days with generic text; ref RCAT.
- **Change to:**
  - COC: `discuss`, 28 — `Major surgery or prolonged immobilisation: consider stopping 4 weeks before and give alternative contraception; otherwise continue with VTE prophylaxis.`
  - Estradiol oral HRT: `discuss`, **28** — `Minor surgery: continue; major surgery with prolonged immobilisation: consider stopping 4 weeks before or switching to transdermal (which may continue); restart after full mobilisation.`
  - Tamoxifen: `discuss`, 0 — `Breast-cancer treatment: usually continue; if VTE or free-flap risk is high oncology may stop it 2–3 weeks before (minimum 7 days) and restart when fully mobile.`
- **Source:** S47 rec 1.3.13 [P]; S15 estradiol/tamoxifen [P]; S31 [S]. **Confidence:** M–H.

### B17 — Selegiline
- **App now:** `discuss`, ref RCAT.
- **Finding:** UKCPA [P] and SPAQI [S] continue MAO inhibitors with a warned anaesthetist. `discuss` is acceptable (it forces the alert); `cont` would also be guideline-concordant.
- **Note:** `Continue for Parkinson's and tell the anaesthetist; avoid pethidine, tramadol and indirect sympathomimetics (ephedrine); caution with fentanyl, ondansetron and methylene blue.`
- **Source:** S15 selegiline [P]; S33 [S]. **Confidence:** M–H.

### B18 — Sildenafil
- **App now:** `stop`, 1, ref AHA.
- **No key change.** Note: `Erectile dysfunction/BPH: omit the day before and the day of surgery (≥ 24 h); pulmonary hypertension: continue (COR 1).` AHA covers only the pulmonary-hypertension half; the 24-h rule is SPAQI/UKCPA.
- **Source:** S13 [P]; S15 sildenafil [P]; S1 [P]. **Confidence:** H.

### B19 — Naltrexone (oral)
- **App now:** `stop`, 3, ref "Multisociety buprenorphine guidance 2023".
- **No key change.** Wrong reference — the buprenorphine paper does not cover naltrexone. Note: `Stop 72 h before surgery that needs opioids (extended-release injection: 4 weeks); restart only after 3–7 opioid-free days.`
- **Source:** S46 [S]; S32 [S] (naltrexone–bupropion 72 h). **Confidence:** M (secondary only).

### B20 — Senna (laxatives)
- **App now:** `cont`.
- **Change to:** `holdAM` — `Take until the day before; omit on the morning of surgery.` Lactulose for hepatic encephalopathy: keep `cont` (clinical exception; not addressed specifically).
- **Source:** S32 [S]. **Confidence:** L–M (low clinical impact).

### B21 — Immunosuppressants (Tacrolimus, Mycophenolate, Adalimumab)
- **App now:** tacrolimus/MMF `cont` "(transplant)", ref RCAT; adalimumab `discuss`.
- **No key change.** Add indication split and restart:
  - Tacrolimus / MMF: `Transplant or severe SLE: continue (check tacrolimus level); SLE without severe organ disease before arthroplasty: withhold 1 week.`
  - Adalimumab: `Plan surgery in the week after the next dose would be due (skip one dose); restart about 14 days after surgery when the wound is healing and there is no infection.`
- **Source:** S43 [S ×3]; S15 azathioprine/secukinumab [P]. **Confidence:** M.

### B22 — Insulin rows and diabetes targets
- **App now:** glargine 75–80% evening before; NPH 50% morning; premixed 50% morning or convert; aspart omit while NPO; ref "ADA 2025".
- **Finding:** all concordant — ADA (half NPH, 75–80% long-acting analogue or pump basal), SPAQI (basal 60–80%; NPH 50% morning, consider 25% less the evening before; prandial held), UK (basal 80%; biphasic half the morning dose). Update the label to ADA 2026.
- **Optional additions (not in catalogue today):** `HbA1c < 8% before elective surgery whenever possible (ADA 2026 rec 16.14; alternatives 14-day GMI < 8% or time-in-range > 50%)` and `Peri-operative glucose target 100–180 mg/dL (rec 16.15)`. Other bodies use 8.5% (UK) and 9% (ANZ).
- **Source:** S30 [S — ADA 2026 primary text could not be opened]; S31 [S]. **Confidence:** M.

### B23 — Cilostazol
- **App now:** `stop`, 2 — "Stop 2–3 days".
- **Change to:** `stop`, 2 — `Stop 2 days before neuraxial or deep block or bleeding-risk surgery; first dose 6 h after catheter removal.`
- **Source:** S41 [S] — ASRA **4th** edition figures; 5th-edition value not verified. **Confidence:** L–M.

### B24 — Herbal products (Ginkgo, Garlic, Ginseng, Turmeric, Vitamin E)
- **App now:** `stop`, 14, ref "Siriraj SiPAC 2024".
- **No key change.** 14 days is the SPAQI default and the upper end of the Siriraj Pharmacy ranges (garlic 7–14, ginkgo 5–14, ginseng 7–14, turmeric 14, vitamin E 7–14). Fix the reference label (section 2). ASRA does not require stopping herbs for neuraxial block (4th ed., S41).
- **Source:** S35 [S]; S25 [P]. **Confidence:** M–H.

### B25 — Phentermine
- **App now:** `stop`, 4 — "(or 7 per local policy)", ref RCAT.
- **No key change.** SPAQI: withhold at least 4 days. Note: `Stop at least 4 days before surgery (sympathomimetic: hypertension, arrhythmia, refractory hypotension).` Reference → SPAQI 2021 (GI/pulmonary/weight-loss).
- **Source:** S32 [S]. **Confidence:** M.

### B26 — Strength lists (formulary check against Siriraj lists [P])
- Aspirin: add `100 mg`. Rivaroxaban: add `2.5 mg`. Dabigatran: add `75 mg`.
- Semaglutide weekly: add `1.7 mg`, `2 mg`. Dulaglutide: add `3 mg`, `4.5 mg`.
- Ertugliflozin does not appear in the Siriraj lists; **luseogliflozin** does (see section 3).
- **Source:** S21, S22, S23 [P]. **Confidence:** H for what Siriraj stocks (not a national formulary).

---

## 2. Reference labels to fix (the `R` object)

### 2a. Proposed labels
| Key | App now | Correct label | Why |
|---|---|---|---|
| `rcat` | RCAT 2021 | `RCAT pre-anesthesia clinic guideline 2021` | Thai J Anesthesiol 2021;47(4):388–394. Covers only beta-blockers, CCB, sulfonylureas, metformin, ACEI/ARB (hypertension), diuretics; antithrombotics and antiarrhythmics = decide with surgeon/treating physician; no day counts (S14 [P]) |
| `aha` | AHA/ACC 2024 (reaffirmed 2026) | keep, or `AHA/ACC 2024 (reissued unchanged 2026)` | Verified: 2026 guideline published 28 Sep 2026, Circulation 2026;154(13):e413–e504, doi:10.1161/CIR.0000000000001472; ACC states recommendations are identical (S2) |
| `ada` | ADA Standards of Care 2025 | `ADA Standards of Care 2026 (Sec. 16)` | Diabetes Care 2026;49(Suppl 1):S339–S355, doi:10.2337/dc26-S016 |
| `glp` | Multisociety GLP-1 RA guidance 2024 (ASA/AGA/ASMBS/**ISPOR**/SAGES) | `Multisociety GLP-1 RA guidance 2024 (ASA/AGA/ASMBS/ISPCOP/SAGES); UK consensus 2025; SPAQI 2025` | ISPOR is wrong. Fifth society = International Society of Perioperative Care of Patients with Obesity (ISPCOP) (S16) |
| `si` | Siriraj SiPAC 2024 | GLP-1: `Siriraj Hospital announcement 6/2569 (30 Jun 2026)`; herbs: use new key `herb` | The 2024 rule existed (hospital announcement 1 Nov 2567) but is superseded; no Siriraj anaesthesia document on herbs was found — the herb list is a Pharmacy document citing SPAQI |
| `pause` | PAUSE trial / ACCP 2022 | `PAUSE 2019 / CHEST 2022 / AHA/ACC 2024 Table 13` | PAUSE: JAMA Intern Med 2019;179:1469–78. CHEST guideline: Chest 2022;162:e207–e243 |
| `asra` | ASRA regional anticoagulation guideline | `ASRA Pain Medicine antithrombotic guideline, 5th ed. (2025)` | Kopp SL et al., online Jan 2025; print Reg Anesth Pain Med 2026;51(11):1233–1261, doi:10.1136/rapm-2024-105766 |
| `acr` | ACR/AAHKS 2022 | keep | Arthritis Care Res 2022;74:1399–1408 |
| `aagbi` | Association of Anaesthetists 2020 (glucocorticoids) | `Association of Anaesthetists/RCP/Society for Endocrinology 2020 (glucocorticoids)` | Anaesthesia 2020;75:654–663 |
| `bup` | Multisociety buprenorphine guidance **2023** | `Multisociety buprenorphine guidance 2021 (ASRA/ASA/AAPM/ASAM/ASHP)` | Kohan L et al., Reg Anesth Pain Med 2021;46(10):840–859. Year was wrong; applies to buprenorphine only |
| `spaqi` (new) | — | `SPAQI consensus statements 2021–2022` | Mayo Clin Proc series: cardiovascular, endocrine/urologic, GI/pulmonary, psychiatric, neurologic, analgesics, supplements, rheumatologic/HIV |
| `ukcpa` (new) | — | `UKCPA Handbook of Perioperative Medicines` | Online monographs, dated individually (2023–2026) |
| `nice` (new) | — | `NICE NG89 (2018, amended 2021)` | Estrogen-containing contraceptives and HRT |
| `herb` (new) | — | `SPAQI 2021 (supplements); Siriraj Pharmacy herb list` | |

### 2b. Drugs whose label must change
| Drugs | App label | Use |
|---|---|---|
| Amlodipine, Nifedipine, Diltiazem, Furosemide, Hydrochlorothiazide, Spironolactone, Glipizide, Gliclazide, Glimepiride | rcat | keep `rcat` (covered) |
| Levetiracetam, Valproate, Phenytoin, Carbamazepine, Levodopa/carbidopa, Pyridostigmine | rcat | `spaqi` (neurologic 2022) |
| Sertraline, Fluoxetine, Escitalopram, Amitriptyline, Quetiapine, Lorazepam | rcat | `spaqi` (psychiatric 2022) |
| Selegiline, Lithium | rcat | `ukcpa` (+ `spaqi`) |
| Gabapentin, Pregabalin, Paracetamol, Tramadol, Morphine SR, Fentanyl patch, Methadone | rcat | `spaqi` (analgesics 2021) |
| Ibuprofen, Naproxen, Celecoxib | rcat | `ukcpa` |
| Salbutamol, Budesonide/formoterol, Fluticasone/salmeterol, Tiotropium, Montelukast, Omeprazole, Pantoprazole, Famotidine, Lactulose, Senna, Phentermine | rcat | `spaqi` (GI/pulmonary 2021) |
| Levothyroxine, Methimazole, Tamsulosin | rcat | `spaqi` (endocrine/urologic 2021) |
| Combined oral contraceptive, Estradiol (HRT) | rcat | `nice` (+ `ukcpa`) |
| Tamoxifen | rcat | `ukcpa` (+ `spaqi`) |
| Tacrolimus, Mycophenolate | rcat | `acr` for SLE; transplant = unit protocol |
| Ferrous fumarate | rcat | `ukcpa` |
| Folic acid, Calcium carbonate, Prenatal multivitamin | rcat | `herb` (Siriraj list: may be used before surgery) |
| Tenofovir/emtricitabine | rcat | `spaqi` (rheumatologic/HIV 2022 — abstract only) |
| Allopurinol, Sevelamer, Cetirizine | rcat | no guideline opened — show "local practice" or leave blank |
| Isosorbide mononitrate, Digoxin, Amiodarone | aha | `spaqi` (cardiovascular 2022) |
| Ivabradine, Ezetimibe | aha | `ukcpa` |
| Sildenafil | aha | `spaqi` + `aha` (pulmonary hypertension only) |
| Hydralazine, Doxazosin, Clonidine | aha | may stay `aha` (continue antihypertensives, 2a; do not start clonidine, 3) or `spaqi` |
| Naltrexone (oral) | bup | `spaqi` (analgesics 2021) |
| Fish oil, Ginkgo, Garlic, Ginseng, Turmeric, Vitamin E | si | `herb` |
| Empagliflozin, Dapagliflozin, Canagliflozin, Ertugliflozin | aha | keep `aha` (correct, COR 1) |

### 2c. Text outside lines 93–272 that repeats these references (`src/views.js`)
- Line 430: RCAT citation — correct Thai title is "แนวทางเวชปฏิบัติสำหรับคลินิกประเมินและเตรียมความพร้อมผู้ป่วยก่อนการระงับความรู้สึกที่ให้บริการผ่าตัดแบบวันเดียวกลับและการผ่าตัดแผลเล็ก โดยราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย"; add pages 388–394.
- Line 436: "ADA Standards of Care 2025" → 2026; add year 2025 to "ASRA … (5th ed.)"; add UK consensus 2025 and SPAQI 2025.
- Lines 414–418 (AHA key points): all verified against the AHA slide set — no change.

### 2d. Thai society statements searched for
- RCAT: no statement on GLP-1 RA, SGLT2i or anticoagulants was found. The 2021 guideline is the only RCAT medication text located.
- Thai J Anesthesiol 2026;52(5):297–306 (editorial, Siriraj author) supports continuing GLP-1 RA with risk-based precautions (S27).
- Siriraj documents found and opened: GLP-1 (2024 table, Dec 2024 PharmLetter, 2026 revision), SGLT2i (27 Dec 2565), herbs, drug list, antiplatelet/anticoagulant protocol AS-11-4-001-01. The last one is built on 2012–2017 references (e.g. clopidogrel 10–14 days for primary prevention) — do not use it.

---

## 3. Missing drugs to add

Notes for whoever adds these:
- **Strengths** are usual market strengths from general formulary knowledge, not verified in this session, except those marked † (seen in Siriraj formulary lists). Check against the hospital formulary.
- Class names reuse the app's existing class strings where one exists, because `kb.js` matches on them (`/ACE|ARB|ARNI|Diuretic|MRA|SGLT2|NSAID|Biguanide/`, `/Vitamin K|DOAC|LMWH/`, `/Glucocorticoid/`). If unfractionated heparin and fondaparinux are added, extend the coagulation-test regex (e.g. add `Heparin|Fondaparinux`).
- Confidence is in the last column: H/M/L as defined at the top.

### 3a. Cardiovascular and antithrombotic
| Generic | Class | Strengths | Route | INS key | Days | One-sentence note | Source |
|---|---|---|---|---|---|---|---|
| Perindopril | ACE inhibitor | 4, 8 mg (erbumine); 5, 10 mg (arginine) | PO | hold24 | 1 | Same as other ACE inhibitors (B7). | S1, S14, S13 — H |
| Captopril | ACE inhibitor | 12.5, 25, 50 mg | PO | hold24 | 1 | Same as other ACE inhibitors (B7). | S1, S14, S13 — H |
| Irbesartan | ARB | 150, 300 mg | PO | hold24 | 1 | Same as other ARBs (B7). | S1, S14, S13 — H |
| Azilsartan | ARB | 40, 80 mg | PO | hold24 | 1 | Same as other ARBs (B7). | S1, S14, S13 — H |
| Olmesartan | ARB | 20, 40 mg | PO | hold24 | 1 | Same as other ARBs (B7). | S1, S14, S13 — H |
| Nebivolol | Beta-blocker | 5 mg | PO | cont | 0 | Continue beta-blocker (COR 1); never start on the day of surgery. | S1, S14 — H |
| Verapamil | CCB | 40, 80 mg; 240 mg SR | PO | cont | 0 | Continue; additive bradycardia and AV block with beta-blockers. | S14, S13 — H |
| Isosorbide dinitrate | Nitrate | 5 mg SL; 10, 20 mg | PO/SL | cont | 0 | Continue; recent or escalating angina means surgery should be deferred. | S13 — H |
| Nicorandil | Other CV | 5, 10 mg | PO | cont | 0 | Continue; restart at the next due dose. | S15 — M |
| Ranolazine | Other CV | 500, 1000 mg | PO | cont | 0 | Continue (QT prolongation — review other QT drugs). | S13 — M |
| Fenofibrate | Lipid-lowering | 145, 160, 200 mg | PO | cont | 0 | Continue; check renal and liver function after surgery. | S15 — M |
| Gemfibrozil | Lipid-lowering | 300, 600 mg | PO | cont | 0 | Continue (fibrate class rule). | S15 class — L–M |
| Evolocumab / Alirocumab | Lipid-lowering | 140 mg; 75, 150 mg | SC | cont | 0 | No peri-operative guidance found; keep the 2–4-weekly schedule. | none — L |
| Dipyridamole | Antiplatelet | 75 mg; 200 mg MR | PO | cont | 0 | Continue; consider omitting from the day before high-bleeding-risk surgery and 24 h before neuraxial block. | S15, S41 — M |
| Ticlopidine | P2Y12 inhibitor | 250 mg† | PO | stop | 10 | Stop 10 days before neuraxial block or bleeding-risk surgery (rarely used). | S41, S23 — L–M |
| Heparin (unfractionated) | Heparin | 5,000 U SC; IV infusion† | SC/IV | stop | 0 | SC 5,000 U bd/tds: last dose 4–6 h before neuraxial or deep block (12–24 h after higher SC doses); IV infusion: stop 4–6 h before and confirm a normal aPTT; IV heparin no sooner than 1 h after needle placement or catheter removal. | S40 — M |
| Fondaparinux | Fondaparinux (factor Xa inhibitor) | 2.5 mg/0.5 mL†; 7.5 mg | SC | discuss | 0 | Long-acting — interval before surgery or neuraxial block not verified here; decide with haematology; remove any catheter ≥ 6 h before the first post-operative dose. | S41 — L |
| Tinzaparin / Bemiparin | LMWH | 10,000 IU/mL† / 3,500–10,000 IU† | SC | stop | 1 | As enoxaparin: prophylactic dose 12 h, treatment dose 24 h before block or surgery. | S40, S23 — M |

### 3b. Diabetes
| Generic | Class | Strengths | Route | INS key | Days | One-sentence note | Source |
|---|---|---|---|---|---|---|---|
| Vildagliptin | DPP-4 inhibitor | 50 mg | PO | holdAM | 0 | Hold on the morning of surgery (low hypoglycaemia risk; UK practice continues). | S30, S31 — M |
| Alogliptin | DPP-4 inhibitor | 6.25, 12.5, 25 mg | PO | holdAM | 0 | As vildagliptin. | S30, S31 — M |
| Saxagliptin | DPP-4 inhibitor | 2.5, 5 mg | PO | holdAM | 0 | As vildagliptin. | S30, S31 — M |
| Acarbose | Alpha-glucosidase inhibitor | 50, 100 mg | PO | holdAM | 0 | Omit while fasting — works only with meals. | S31, S30 — M |
| Repaglinide | Meglitinide | 0.5, 1, 2 mg | PO | holdAM | 0 | Omit while fasting (hypoglycaemia). | S31, S30 — M |
| Luseogliflozin | SGLT2 inhibitor | 2.5, 5 mg† | PO | stop | 3 | Stop at least 3 days before surgery (euglycaemic ketoacidosis); restart when eating normally. | S23, S24 — M |
| Insulin detemir | Basal insulin | units | SC | reduce | 0 | Give 75–80% of the usual dose the evening before or morning of surgery. | S30, S31 — M |
| Insulin degludec | Basal insulin | units | SC | reduce | 0 | Give 75–80% of the usual dose; ultra-long action — watch for late hypoglycaemia. | S30, S31 — L–M |
| Insulin lispro / glulisine | Rapid-acting insulin | units | SC | nil | 0 | Omit while NPO; use for correction only. | S31 — M |
| Regular human insulin | Short-acting insulin | units | SC | nil | 0 | Omit while NPO; use for correction only. | S31 — M |
| Insulin pump (CSII) | Insulin pump | units/h | SC | reduce | 0 | Continue basal at about 75–80% with frequent glucose checks; plan with the diabetes team and switch to basal-bolus or IV insulin if the pump cannot be managed during surgery. | S30 — L–M |
| Insulin glargine + lixisenatide; insulin degludec + liraglutide | Basal insulin + GLP-1 RA | units† | SC | reduce | 0 | Apply the basal-insulin reduction and the GLP-1 RA fasting precautions (B1). | extrapolated from S21, S30 — L |

### 3c. Hormones, bone, urology
| Generic | Class | Strengths | Route | INS key | Days | One-sentence note | Source |
|---|---|---|---|---|---|---|---|
| Raloxifene | SERM | 60 mg | PO | stop | 7 | Stop before surgery that reduces mobility — ≥ 7 days (SPAQI; UKCPA says 3 days); restart when fully mobile. | S31, S15 — M (conflict) |
| Letrozole / Anastrozole | Aromatase inhibitor | 2.5 mg / 1 mg | PO | cont | 0 | Continue. | S31 — M |
| Estradiol (transdermal or vaginal) | Estrogen | patch, gel, vaginal | TD/PV | cont | 0 | Continue; place the patch away from the operative field. | S15 — M |
| Progestogen-only contraceptive | Progestogen | — | PO/IM | cont | 0 | Continue. | S31 — M |
| Alendronate | Bisphosphonate | 70 mg weekly | PO | holdAM | 0 | Omit on the day of surgery (needs 200 mL water and 30 min upright); take the day before or after. | S15, S31 — H |
| Denosumab | Antiresorptive | 60 mg every 6 months | SC | cont | 0 | Continue; no need to move the injection. | S31 — M |
| Finasteride / Dutasteride | 5-alpha-reductase inhibitor | 5 mg / 0.5 mg | PO | cont | 0 | Continue. | S31 — M |
| Mirabegron | Beta-3 agonist | 25, 50 mg | PO | cont | 0 | Continue (may reduce tramadol analgesia). | S15 — M |
| Solifenacin / Oxybutynin | Antimuscarinic | 5, 10 mg / 5 mg | PO | holdAM | 0 | Omit on the morning of surgery (anticholinergic load). | S31 — L–M |
| Tadalafil | PDE-5 inhibitor | 5, 20 mg | PO | stop | 1 | Erectile dysfunction/BPH: stop at least 24 h before (long half-life — not on the day before either); pulmonary hypertension: continue. | S13 — M |

### 3d. Neurology and psychiatry
| Generic | Class | Strengths | Route | INS key | Days | One-sentence note | Source |
|---|---|---|---|---|---|---|---|
| Donepezil | Cholinesterase inhibitor | 5, 10 mg | PO | cont | 0 | Continue; prolongs suxamethonium, may resist non-depolarising block and blunt neostigmine — monitor TOF, consider sugammadex. | S15 — M–H |
| Rivastigmine | Cholinesterase inhibitor | patch 4.6, 9.5 mg/24 h; 1.5–6 mg | TD/PO | cont | 0 | As donepezil. | S15 class, S34 — M |
| Memantine | NMDA antagonist | 10, 20 mg | PO | cont | 0 | Continue. | S34 — L–M |
| Moclobemide | MAO inhibitor | 150, 300 mg | PO | hold24 | 1 | Last dose 24 h before surgery; if taken within 24 h use MAOI-safe anaesthesia (no pethidine, no indirect sympathomimetics). | S15 — M |
| Rasagiline | MAO inhibitor | 1 mg | PO | discuss | 0 | Continue for Parkinson's and tell the anaesthetist; avoid pethidine and tramadol, caution with fentanyl and ondansetron. | S15 — M |
| Venlafaxine | SNRI | 37.5, 75, 150 mg XR | PO | cont | 0 | Continue (withdrawal); serotonin syndrome with tramadol or pethidine; check sodium. | S15, S33 — H |
| Duloxetine | SNRI | 30, 60 mg | PO | cont | 0 | Continue; serotonin syndrome with tramadol or pethidine. | S33 — M |
| Mirtazapine | Atypical antidepressant | 15, 30 mg | PO | cont | 0 | Continue. | S33 — M |
| Trazodone | Atypical antidepressant | 50, 100 mg | PO | cont | 0 | Continue. | S33 — M |
| Clozapine | Antipsychotic | 25, 100 mg | PO | discuss | 0 | Omit doses in the 12 h before surgery (UKCPA; SPAQI continues antipsychotics); restart at the next dose if BP is normal; if more than 48 h are missed psychiatry must re-titrate. | S15, S33 — M (conflict) |
| Risperidone | Antipsychotic | 1, 2 mg | PO | cont | 0 | Continue; QT prolongation and hypotension with anaesthetics. | S15, S33 — H |
| Olanzapine | Antipsychotic | 5, 10 mg | PO | cont | 0 | Continue. | S33 — M |
| Haloperidol | Antipsychotic | 0.5, 2, 5 mg | PO | cont | 0 | Continue; QT prolongation. | S33 — M |
| Aripiprazole | Antipsychotic | 5, 10, 15 mg | PO | cont | 0 | Continue. | S33 — M |
| Methylphenidate | CNS stimulant | 10 mg; 18, 27, 36 mg ER | PO | holdAM | 0 | Omit on the day of surgery (hypertension and arrhythmia with volatile agents); restart on post-operative day 1. | S15, S33 — M–H |
| Clonazepam | Benzodiazepine | 0.5, 2 mg | PO | cont | 0 | Continue (prevent withdrawal and seizures). | S33 — M |
| Diazepam | Benzodiazepine | 2, 5 mg | PO | cont | 0 | Continue (prevent withdrawal). | S33 — M |
| Alprazolam | Benzodiazepine | 0.25, 0.5, 1 mg | PO | cont | 0 | Continue (prevent withdrawal). | S33 — M |
| Zolpidem | Hypnotic | 10 mg | PO | cont | 0 | Continue. | S15 — M |
| Lamotrigine | Antiepileptic | 25, 50, 100 mg | PO | cont | 0 | Continue on time; oral only — plan with neurology if NBM is prolonged. | S15, S34 — H |
| Topiramate | Antiepileptic | 25, 50, 100 mg | PO | cont | 0 | Continue on time. | S34 — M |
| Baclofen | Muscle relaxant | 10 mg | PO | cont | 0 | Never stop abruptly — withdrawal can be fatal; intrathecal pumps must keep running. | S15 — H |
| Tizanidine | Muscle relaxant | 2, 4 mg | PO | cont | 0 | Continue (rebound hypertension if stopped); additive sedation and hypotension. | S36 — L–M |
| Sumatriptan | Triptan | 50, 100 mg | PO | cont | 0 | Continue as needed; serotonin syndrome with tramadol or pethidine. | S15 — M |
| Pramipexole | Antiparkinson | 0.25, 1 mg; ER 0.375–1.5 mg | PO | cont | 0 | Give up to induction with a sip of water; avoid prochlorperazine and droperidol; plan another route if NBM is prolonged. | S15 — M–H |
| Ropinirole | Antiparkinson | 0.25, 1, 2 mg | PO | cont | 0 | As pramipexole. | S15 class — M |
| Theophylline | Methylxanthine | 200 mg SR | PO | holdAM | 0 | Omit on the day of surgery (SPAQI; UKCPA continues); avoid ketamine; check potassium. | S32, S15 — L (conflict) |

### 3e. Immunology, infection, others
| Generic | Class | Strengths | Route | INS key | Days | One-sentence note | Source |
|---|---|---|---|---|---|---|---|
| Azathioprine | Antimetabolite | 50 mg | PO | cont | 0 | Transplant: continue; rheumatology/IBD: continue, individualise for high-infection-risk surgery; non-severe SLE before arthroplasty: withhold 1 week. | S15, S43 — M–H |
| Cyclosporine | Calcineurin inhibitor | 25, 100 mg | PO | cont | 0 | Transplant or severe SLE: continue and check level; non-severe SLE before arthroplasty: withhold 1 week. | S43 — M |
| Sirolimus / Everolimus | mTOR inhibitor | 1 mg / 0.25, 0.75 mg | PO | discuss | 0 | Impairs wound healing — agree a plan with the transplant or oncology team early; if stopped, restart only after wound healing. | S15 — M |
| Leflunomide | csDMARD | 20 mg | PO | cont | 0 | Continue; individualise for high-infection-risk surgery. | S15, S43 — H |
| Sulfasalazine | csDMARD | 500 mg | PO | cont | 0 | Continue. | S43 — M |
| Etanercept | Biologic | 25, 50 mg weekly | SC | discuss | 0 | Skip one dose and operate in the week after it was due (week 2); restart about 14 days after surgery when the wound is healing. | S43 — M |
| Infliximab | Biologic | IV every 4–8 weeks | IV | discuss | 0 | Operate in the week after the next infusion would be due; restart about 14 days after surgery. | S43 — M |
| Rituximab | Biologic | IV every 4–6 months | IV | discuss | 0 | Plan surgery at the end of the dosing cycle with rheumatology; severe SLE: continue. | S43 — M |
| Tocilizumab | Biologic | SC weekly/2-weekly; IV 4-weekly | SC/IV | discuss | 0 | Skip one dose and operate in the week after it was due; restart about 14 days after surgery. | S43 — M |
| Secukinumab | Biologic | 150 mg monthly | SC | discuss | 0 | Schedule surgery so one dose is missed (≥ 29 days after a monthly dose); minor low-risk procedures may continue. | S15, S43 — M–H |
| Baricitinib | JAK inhibitor | 2, 4 mg | PO | stop | 3 | Stop 3 days before surgery (operate on day 4). | S43 — M–H |
| Upadacitinib | JAK inhibitor | 15 mg | PO | stop | 3 | Stop 3 days before surgery (operate on day 4). | S43 — M–H |
| Colchicine | Antigout | 0.6 mg | PO | cont | 0 | Continue; check blood count; restart with oral intake. | S15 — M |
| Dolutegravir-based ART (e.g. tenofovir/lamivudine/dolutegravir) | Antiretroviral | fixed-dose | PO | cont | 0 | Continue without gaps; check interactions. | S37 abstract — L–M |
| Isoniazid / Rifampicin / Pyrazinamide / Ethambutol | Antituberculous | standard | PO | cont | 0 | Continue without gaps; rifampicin is a strong enzyme inducer. | no guideline opened — L |
| Potassium chloride | Electrolyte | per formulary | PO | cont | 0 | Continue; check potassium before surgery. | S25 — L–M |
| Cannabis / CBD | Cannabinoid | — | any | discuss | 0 | Ask every patient; no smoked cannabis on the day — postpone elective surgery if within 2 h of smoking; ASRA takes no position on tapering and abrupt stopping can cause withdrawal; expect more post-operative pain. | S45 [A], S36 [S], S25 — M |
| Kratom | Herbal | — | PO | stop | 14 | Stop before surgery (Siriraj list, citing SPAQI); opioid-like — ask about daily use. | S25 — L–M |
| Andrographis (ฟ้าทะลายโจร) | Herbal | capsule | PO | stop | 14 | Stop 2 weeks (bleeding, hypotension). | S25 — M |
| St John's wort | Herbal | capsule | PO | stop | 14 | Stop 2 weeks (enzyme induction; serotonin syndrome). | S35, S36 — M |
| Ginger (extract) | Herbal | capsule | PO | stop | 14 | Stop 2 weeks (bleeding). | S25, S35 — M |
| Cordyceps (ถั่งเช่า) | Herbal | capsule | PO | stop | 14 | Stop 1–2 weeks (possible antiplatelet effect). | S25 — L–M |
| Dong quai (ตังกุย) | Herbal | capsule | PO | stop | 14 | Stop 2 weeks (bleeding). | S25 — L–M |
| Evening primrose oil | Supplement | capsule | PO | stop | 14 | Stop 1–2 weeks (bleeding). | S25 — L–M |
| Glucosamine / Coenzyme Q10 / Saw palmetto | Supplement | capsule | PO | stop | 14 | Stop before surgery; Siriraj list is internally inconsistent (48 h vs 14 days) — 14 days is the safe default. | S25 — L |
| Melatonin; vitamins B, C, D; zinc; magnesium | Supplement | — | PO | cont | 0 | May be taken up to surgery. | S25 — L–M |

**Count:** 93 table rows covering about 110 named drugs/products (some rows group a class, e.g. vitamins).

---

## 4. Restart-after-surgery lines

| Drug/class | One-line restart text | Source |
|---|---|---|
| DOACs | `Restart day +1 after low/moderate-bleeding-risk surgery and day +2–3 after high-risk surgery, once haemostasis is secure; no bridging.` | S1 [P], S38 [A] |
| DOAC after neuraxial | `First dose ≥ 6 h (prophylactic dose) or ≥ 24 h (treatment dose) after needle placement or catheter removal.` | S40 [S ×2] |
| Warfarin | `Restart the usual dose on the evening of surgery or day +1 when haemostasis is secure; bridge after surgery only if high thrombotic risk.` | S1 [P], S15 [P] |
| LMWH | `Next dose ≥ 4 h after catheter removal; treatment dose 24 h after low-risk and 48–72 h after high-bleeding-risk surgery.` | S40 [S], S39 [S] |
| P2Y12 inhibitors | `Restart within 24 h when haemostasis allows; if a loading dose is given wait 6 h after catheter removal.` | S39 [S], S40 [S], S41 [S] |
| SGLT2 inhibitors | `Restart when eating and drinking normally (usually 24–48 h after surgery); in-patients: also medically stable with capillary ketones < 0.6 mmol/L.` | S17 [P], S23 [P], S15 [P] |
| ACEI / ARB | `Restart as soon as BP and volume are stable, ideally within 48 h; check creatinine and potassium.` | S1 [P] (COR 1), S13 [P], S10 [A] |
| Metformin | `Restart when eating and eGFR is at baseline; wait 48 h after iodinated contrast if eGFR 30–60; eGFR < 30: diabetes team.` | S15 [P], S30 [S] |
| GLP-1 RA | `Resume when back on the usual diet; if more than two weekly doses were missed re-titrate.` | S18 [S], S15 semaglutide [P] |
| Sulfonylureas / insulin | `Restart with the first proper meal; basal insulin is never stopped in type 1 diabetes.` | S31 [S] for continuing basal insulin; meal-timing wording is usual practice, not sourced |
| Diuretics | `Restart when euvolaemic and drinking; check electrolytes.` | S15 [P] |
| Steroids | `After the hydrocortisone cover, double the usual oral dose for 48 h (up to 1 week after major surgery), then return to baseline.` | S42 [P] |
| Lithium | `Restart at the next due dose when renal function is stable and the patient is drinking; check level and electrolytes.` | S15 [P] |
| Biologics / JAK inhibitors | `Restart about 14 days after surgery when the wound is healing, sutures are out and there is no infection.` | S43 [S], S15 [P] |
| Estrogens / SERMs | `Restart after full mobilisation.` | S15 [P] |
| Naltrexone | `Restart only after 3–7 opioid-free days.` | S46 [S] |
| Methylphenidate | `Restart on post-operative day 1.` | S15 [P] |
| Parkinson's drugs | `Give the first dose as soon as possible after surgery; if NBM persists arrange an alternative route with neurology.` | S15 [P] |

---

## 5. Verified correct (one line per class)

- **Beta-blockers** — `cont`; continue is COR 1, do not start on the day of surgery is COR 3 (harm). S1 [P], S14 [P].
- **Calcium-channel blockers** — `cont`. S14 [P], S13 [P].
- **Statins** — `cont` (COR 1). S1 [P]. Ezetimibe `cont` is right but belongs to UKCPA, not AHA.
- **ACEI/ARB** — `hold24` with HFrEF exception: wording matches AHA 2b/2a. S1 [P].
- **Alpha-blockers, clonidine, hydralazine, nitrates, digoxin, amiodarone, ivabradine** — `cont`. S13 [P], S15 ivabradine [P]; clonidine "do not start" is COR 3 (no benefit) S1 [P].
- **Aspirin** — stent: continue 75–100 mg (COR 1); chronic coronary disease without PCI: may continue (2b); do not start (3); aspirin needs ≥ 4 days for platelet recovery; 7 days for closed-space surgery is supported by Thrombosis Canada [S]; no interval needed for neuraxial block. S1 [P], S4 [S], S40 [S].
- **P2Y12 inhibitors** — clopidogrel 5, ticagrelor 3, prasugrel 7 days; DAPT continuation rule (COR 1). S1 [P].
- **Warfarin** — 5 days; bridging 2a (high risk) / 3 harm (routine). S1 [P], S3 [S].
- **DOACs** — 1 day / 2 days and dabigatran CrCl ≥ 50 vs < 50 (1/2 and 2/4 days) match AHA Table 13 and PAUSE. S1 [P], S38 [A].
- **Enoxaparin** — 12 h prophylactic, 24 h treatment. S40 [S ×3].
- **Metformin, sulfonylureas** — `holdAM`. S14 [P], S31 [S].
- **Pioglitazone, DPP-4 inhibitors** — `holdAM`; "CPOC allows continuing" is accurate. S30 [S], S31 [S].
- **SGLT2 inhibitors** — 3 days, ertugliflozin 4 days, COR 1. S1 [P].
- **Insulins** — glargine 75–80%, NPH 50% morning, premixed 50% morning, rapid-acting omitted while NPO. S30 [S], S31 [S].
- **Antiepileptics, levodopa** — `cont`, give on time. S34 [A], S15 [P].
- **SSRIs, TCA, antipsychotic, benzodiazepine** — `cont`. S33 [S].
- **Opioids, methadone** — `cont`. S36 [S], S46 [S].
- **Buprenorphine** — `cont`: do not routinely stop, at any dose. S44 [A], S15 [P].
- **Gabapentinoids, paracetamol, celecoxib** — `cont`. S15 celecoxib [P]; gabapentinoid caution in older adults S36 [S].
- **Inhalers, montelukast** — `cont`. S32 [S].
- **Levothyroxine, methimazole** — `cont`. S31 [S].
- **PPIs, H2 blockers** — `cont` including the day of surgery. S32 [S].
- **Tamsulosin** — `cont`, warn the ophthalmologist. S31 [S].
- **Methotrexate, hydroxychloroquine** — `cont`. S43 [S], S15 methotrexate [P].
- **Tofacitinib** — 3 days. S43 [S ×3].
- **Adalimumab** — operate after one skipped dose. S43 [S].
- **Ginkgo, garlic, ginseng, turmeric, vitamin E** — 14 days. S35 [S], S25 [P].
- **Iron, folic acid, calcium, multivitamins** — `cont`. S15 ferrous fumarate [P], S25 [P].
- **Phentermine** — 4 days. S32 [S].
- **Naltrexone oral** — 72 h. S46 [S].

---

## 6. Could not verify

- **ADA Standards of Care 2026, Section 16 — primary text.** Publisher site, PMC page and ADA slide deck were all blocked. Confirmed from secondary sources only: HbA1c < 8% (rec 16.14) and glucose 100–180 mg/dL (rec 16.15) in the 2026 edition; the medication figures (metformin day of surgery, SGLT2i 3–4 days, half NPH, 75–80% basal) come from a 2025 review of the earlier edition. Whether the 2026 edition changed the GLP-1 RA wording is unknown.
- **ASRA 5th edition — primary text.** Intervals taken from three concordant secondary sources. Not confirmed in the 5th edition: cilostazol, dipyridamole, fondaparinux, ticlopidine (4th-edition values used), the exact low-dose/high-dose definitions, and the residual-level thresholds (reported as < 30 ng/mL or anti-Xa ≤ 0.1 IU/mL).
- **AHA/ACC 2024 full text of Section 7.** The journal page delivered only sections 1–6.3. Recommendations were verified from the official AHA slide set instead; supportive text was not read.
- **SPAQI statements other than cardiovascular** (endocrine, GI/pulmonary, psychiatric, neurologic, analgesics, supplements, rheumatologic/HIV): abstracts plus secondary summaries only. Not confirmed drug by drug: pyridostigmine, memantine, topiramate, tizanidine, antiretrovirals, triptans.
- **SPAQI GLP-1 statement 2025:** one secondary source (S29) says it holds weekly agents for 1 week; three others (incl. the Siriraj protocol built on it) describe continuation with a 24-h no-solids rule. The latter was used.
- **SPAQI SGLT2i statement 2026:** abstract and one secondary summary; no ketone or anion-gap thresholds available.
- **ASA, ESAIC, SAMBA on GLP-1 RA:** no separate 2025–2026 statement from these bodies was located. ASA's own 2023 guidance (daily: hold on the day; weekly: hold 1 week) is described by later papers as superseded by the 2024 multisociety document that ASA co-authored; the ASA web page and the ESAIC 2024 pre-operative evaluation guideline (cited by Siriraj) were not opened.
- **ACR/AAHKS 2022 — primary text.** Rituximab timing in inflammatory arthritis and the steroid-dose ceiling for "no stress dose" not confirmed.
- **ESC 2022 non-cardiac surgery guideline** (cited in the app for ticagrelor) — not opened.
- **"Siriraj SiPAC 2024" as a source for herbal products** — no such SiPAC document found. A Siriraj Pharmacy herb list (undated, cites a 2023 Siriraj textbook and SPAQI) supports the day counts.
- **No guideline found:** PCSK9 inhibitors, anti-tuberculosis drugs, erythropoiesis-stimulating agents, sevelamer, cetirizine, allopurinol (a UKCPA monograph exists but was not opened), fondaparinux interval before surgery.
- **Naltrexone:** 72 h oral / 4 weeks injectable figures come from a secondary clinical review that does not cite its source; ASAM 2020 guideline not opened.
- **Thai national statements** on anticoagulant interruption (e.g. Thai cardiology/haematology societies) — not found.
- **Drug strengths in section 3** — not verified except those marked †.

---

## 7. Sources opened (title, year, URL/DOI)

According to PubMed: every item tagged [A] (abstract) and the PMC full texts (S5, S17, S29, the Qatar review in S30, the Cureus editorial in S40) were retrieved from PubMed/PMC in this session; DOIs are given as links. Numbers S11, S12, S49 and S50 are unused.

**Cardiac guideline and RAS-inhibitor trials**
- **S1** [P] AHA. 2024 Guideline for Perioperative Cardiovascular Management for Noncardiac Surgery — official slide set (2024). https://professional.heart.org/-/media/PHD-Files-2/Science-News/Clinical-Update-Slides/2024-Guideline-for-Perioperative-Cardiovascular-Management-slide-set.pdf?sc_lang=en — and guideline page, sections 1–6.3 only: Thompson A, et al. Circulation 2024;150(19):e351–e442. https://doi.org/10.1161/CIR.0000000000001285 (PubMed)
- **S2** 2026 reissue: Circulation 2026;154(13):e413–e504, https://doi.org/10.1161/CIR.0000000000001472; J Am Coll Cardiol 2026;88(13):1543–1643, https://doi.org/10.1016/j.jacc.2026.06.017 (PubMed records) + [S] ACC news 29 Sep 2026 https://www.acc.org/latest-in-cardiology/journal-scans/2026/09/29/12/22/joint-guideline
- **S3** [S] ACC. 2024 AHA/ACC Perioperative CV Management Guideline: Key Points (2024). https://www.acc.org/Latest-in-Cardiology/ten-points-to-remember/2024/09/23/04/15/2024-aha-acc-perioperative-guideline-gl
- **S4** [S] Cohn SL. 2024 ACC/AHA guideline … What's new? Cleve Clin J Med 2025;92(4):213–219. https://doi.org/10.3949/ccjm.92a.24125
- **S5** [S] Mangano N, et al. Update in Perioperative Ischemic Workup. J Cardiovasc Dev Dis 2026;13(7):309. https://doi.org/10.3390/jcdd13070309 (PMC full text)
- **S6** [A] Legrand M, et al. Stop-or-Not randomized trial. JAMA 2024;332(12):970–978. https://doi.org/10.1001/jama.2024.17123
- **S7** [A] Ackland GL, et al. SPACE trial. Eur Heart J 2024;45(13):1146–1155. https://doi.org/10.1093/eurheartj/ehad716
- **S8** [A] Marcucci M, et al. POISE-3 blood-pressure trial. Ann Intern Med 2023;176(5):605–614. https://doi.org/10.7326/M22-3157
- **S9** [A] Bena Nnang JY, et al. Discontinuation of RAS inhibitors before non-cardiac surgery: meta-analysis. Eur Heart J 2026;47(41):6145–6156. https://doi.org/10.1093/eurheartj/ehaf573
- **S10** [A] Giannas E, et al. Br J Anaesth 2025;135(4):861–869. https://doi.org/10.1016/j.bja.2025.06.026 — also Pirracchio R, et al. Br J Anaesth 2026;136(3):897–905. https://doi.org/10.1016/j.bja.2025.11.049; Saad M, et al. J Cardiothorac Vasc Anesth 2025;39(8):2057–2066. https://doi.org/10.1053/j.jvca.2025.04.012

**Thai and general medication guidance**
- **S13** [P] Sahai SK, et al. Preoperative Management of Cardiovascular Medications: SPAQI Consensus Statement. Mayo Clin Proc 2022;97(9):1734–1751. https://doi.org/10.1016/j.mayocp.2022.03.039 (full text https://www.mayoclinicproceedings.org/article/S0025-6196(22)00264-6/fulltext)
- **S14** [P] Royal College of Anesthesiologists of Thailand. Pre-anesthesia Clinic Guideline for One Day Surgery and Minimally Invasive Surgery. Thai J Anesthesiol 2021;47(4):388–394. https://he02.tci-thaijo.org/index.php/anesthai/article/view/252825
- **S15** [P] UK Clinical Pharmacy Association. Handbook of Perioperative Medicines (online). https://periop-handbook.ukclinicalpharmacy.org/drugs/ — monographs opened (last-modified date): lithium (4 Aug 2023), ramipril (23 Feb 2026), spironolactone, bendroflumethiazide, furosemide (3 Nov 2024), nicorandil, ezetimibe, ivabradine (5 Aug 2023), fenofibrate (13 May 2024), selegiline, rasagiline, sumatriptan (12 Oct 2023), moclobemide, donepezil (20 Oct 2024), methylphenidate (9 Dec 2024), clozapine (2 Mar 2025), tamoxifen (16 Apr 2024), raloxifene (26 Sep 2023), estradiol (3 Nov 2025), sildenafil (13 May 2024), alendronic acid (2 Nov 2024), theophylline (12 May 2024), dipyridamole (14 Apr 2025), ibuprofen (3 Nov 2024), naproxen (15 Oct 2025), celecoxib (31 Oct 2024), colchicine (2 Nov 2024), clopidogrel (23 Aug 2025), baclofen (13 Jul 2026), pramipexole (28 Oct 2024), buprenorphine (18 May 2024), mirabegron (2 Nov 2024), azathioprine (8 Jun 2026), sirolimus (8 Sep 2024), leflunomide (24 Apr 2025), methotrexate (21 Mar 2026), secukinumab (20 Oct 2025), ferrous fumarate (13 May 2024), venlafaxine (20 Jul 2023), zolpidem (27 Mar 2024), risperidone (21 Jun 2025), lamotrigine (1 Aug 2023), semaglutide (21 Oct 2025), empagliflozin (17 Dec 2024), warfarin (20 Oct 2024), metformin (16 Dec 2024)
- **S47** [P] NICE NG89 Venous thromboembolism in over 16s — recommendations (2018, amended 2021). https://www.nice.org.uk/guidance/ng89/chapter/Recommendations

**GLP-1 RA and SGLT2 inhibitors**
- **S16** [P partial] Kindel TL, et al. Multi-society clinical practice guidance for the safe use of GLP-1 RAs in the perioperative period. Surg Endosc 2025;39(1):180–183. https://doi.org/10.1007/s00464-024-11263-2 (also Clin Gastroenterol Hepatol https://doi.org/10.1016/j.cgh.2024.10.003) + [S] AGA news (society list) https://gastro.org/news/most-patients-can-continue-glp-1-anti-obesity-drugs-before-surgery
- **S17** [P] El-Boghdadly K, et al. Elective peri-operative management of adults taking GLP-1 RAs, GIP agonists and SGLT2 inhibitors: multidisciplinary consensus statement. Anaesthesia 2025;80(4):412–424. https://doi.org/10.1111/anae.16541
- **S18** [A] Oprea AD, et al. Perioperative management of patients taking GLP-1 RAs: SPAQI consensus statement. Br J Anaesth 2025;135(1):48–78. https://doi.org/10.1016/j.bja.2025.04.001 + [S] https://medicine.yale.edu/publication-details/guidelines-for-perioperative-glp-1-receptor-agonist-management/ and https://www.periopleader.com/briefs/new-glp-1-guidance-urges-longer-fasting-before-anesthesia/
- **S19** [A] Hocking SL, et al. 2025 ADS/ANZCA/GESA/NACOS clinical practice recommendations on peri-procedural use of GLP-1/GIP RAs. Anaesth Intensive Care 2025;53(5):300–306. https://doi.org/10.1177/0310057X251355288
- **S20** [A] Bang YJ, et al. Korean consensus-based recommendations for preanesthetic gastric ultrasound and GLP-1 RA-based therapy. Korean J Anesthesiol 2026;79(5):466–487. https://doi.org/10.4097/kja.26655
- **S21** [P] Dept of Anesthesiology, Siriraj Hospital. การจัดการผู้ป่วยที่ได้รับยากลุ่ม GLP-1 ก่อนการระงับความรู้สึก, code AS-00-4-027-00, dated 3 Jul 2569 (2026), based on hospital announcement 6/2569 of 30 Jun 2569. https://www2.si.mahidol.ac.th/department/anesthesiology/wp-content/uploads/2026/07/การจัดการผู้ป่วยที่ได้รับยากลุ่ม-GLP-1-ก่อนการระงับความรู้สึก.pdf
- **S22** [P] Siriraj GLP-1 hold table (data 15 Oct 2567). https://www2.si.mahidol.ac.th/department/anesthesiology/wp-content/uploads/2026/06/แนวทางการหยุดยารักษาเบาหวานกลุ่ม-GLP-1-receptor-agonist-ก่อนผ่าตัด.pdf — and Siriraj PharmLetter 24(03), Dec 2024 (announcement 1 Nov 2567). https://www2.si.mahidol.ac.th/km/download/24942
- **S23** [P] Siriraj Pharmacy, Medication Reconciliation Team. ยาที่อาจต้องหยุดก่อนผ่าตัด — edit 09/02/2024 https://www2.si.mahidol.ac.th/department/anesthesiology/wp-content/uploads/2026/06/SiPACยาที่อาจต้องหยุดก่อนผ่าตัด.pdf and edit 19/10/2026 https://www2.si.mahidol.ac.th/km/download/3958/
- **S24** [P] Dept of Anesthesiology, Siriraj Hospital. แนวทางปฏิบัติการหยุดยาเบาหวานกลุ่ม SGLT2 inhibitor ก่อนการผ่าตัด (update 27/12/2565). https://www2.si.mahidol.ac.th/department/anesthesiology/wp-content/uploads/2026/06/แนวทางปฏิบัติการหยุดยาเบาหวานกลุ่ม-SGLT2-inhibitor-ก่อนการผ่าตัด.pdf
- **S27** [A] Amornyotin S. GLP-1 Receptor Agonists: What Anesthesiologists Need to Know? Thai J Anesthesiol 2026;52(5):297–306. https://he02.tci-thaijo.org/index.php/anesthai/article/view/285895
- **S28** [A] Oprea AD, et al. Perioperative management of patients taking SGLT2 inhibitors: SPAQI consensus statement. Br J Anaesth 2026;136(6):1776–1799. https://doi.org/10.1016/j.bja.2026.02.031 + [S] https://nysora.com/education-news/perioperative-management-of-sglt2-inhibitors/
- **S29** [S] Perioperative management of GLP-1 RAs and SGLT2 inhibitors: an updated review for anesthesiologists. Saudi J Anaesth 2026. https://doi.org/10.4103/sja.sja_127_26 (PMC full text)
- **S52** [S] Deng B, et al. The SGLT2 inhibitor checklist. Front Endocrinol 2026;17:1777334. https://doi.org/10.3389/fendo.2026.1777334

**Diabetes**
- **S30** ADA. 16. Diabetes Care in the Hospital: Standards of Care in Diabetes—2026. Diabetes Care 2026;49(Suppl 1):S339–S355. https://doi.org/10.2337/dc26-S016 — **primary not opened.** [S] used: 2 Minute Medicine quick reference https://www.2minutemedicine.com/?p=83304; diaTribe guide https://diatribe.org/diabetes-management/your-guide-2026-ada-standards-care; Fahda M Jamiu F, et al. Qatar Med J 2025;2025(1):23 https://doi.org/10.5339/qmj.2025.23 (PMC full text; compares ADA, Association of Anaesthetists, ADS–ANZCA); NYSORA summary of Riesemann S, et al. Curr Opin Anaesthesiol 2026;39:381–389 https://nysora.com/education-news/perioperative-diabetes-care-in-2026/
- **S31** [A] Pfeifer KJ, et al. Preoperative Management of Endocrine, Hormonal, and Urologic Medications: SPAQI. Mayo Clin Proc 2021;96(6):1655–1669. https://doi.org/10.1016/j.mayocp.2020.10.002 + [S] https://medicaldialogues.in/anesthesia/guidelines/preoperative-management-of-endocrine-hormonal-and-urological-medication-spaqi-consensus-statement-75611

**Other SPAQI statements**
- **S32** [A] Pfeifer KJ, et al. Gastrointestinal and Pulmonary Medications: SPAQI. Mayo Clin Proc 2021;96(12):3158–3177. https://doi.org/10.1016/j.mayocp.2021.08.008 + [S] https://medicaldialogues.in/anesthesia/guidelines/preoperative-management-of-gastrointestinal-and-pulmonary-medications-spaqi-consensus-statement-83985
- **S33** [A] Oprea AD, et al. Medications for Psychiatric Diseases: SPAQI. Mayo Clin Proc 2022;97(2):397–416. https://doi.org/10.1016/j.mayocp.2021.11.011 + [S] https://medicaldialogues.in/psychiatry/guidelines/consensus-statement-on-preoperative-management-of-psychiatric-medications-88757
- **S34** [A] Oprea AD, et al. Medications for Neurologic Diseases: SPAQI. Mayo Clin Proc 2022;97(2):375–396. https://doi.org/10.1016/j.mayocp.2021.11.010
- **S35** [A] Cummings KC, et al. Surgical Patients Using Dietary Supplements: SPAQI. Mayo Clin Proc 2021;96(5):1342–1355. https://doi.org/10.1016/j.mayocp.2020.08.016 + [S] https://www.openanesthesia.org/keywords/herbal-supplements-and-anesthesia/
- **S25** [P] Siriraj (Pharmacy). สมุนไพรที่ต้องหยุดก่อนผ่าตัด (undated; cites Siriraj "Essentials in Preoperative Assessment" 2023 and SPAQI 2021). https://www2.si.mahidol.ac.th/km/download/24112
- **S36** [A] O'Rourke MJ, et al. Opioid and Nonopioid Analgesics: SPAQI. Mayo Clin Proc 2021;96(5):1325–1341. https://doi.org/10.1016/j.mayocp.2020.06.045 + [S] ACP Internist, Jan 2024 https://acpinternist.acponline.org/archives/2024/01/buprenorphine-cannabis-and-other-periop-challenges.htm
- **S37** [A] Russell LA, et al. Medications for Rheumatologic and HIV Diseases: SPAQI. Mayo Clin Proc 2022;97(8):1551–1571. https://doi.org/10.1016/j.mayocp.2022.05.002

**Antithrombotics and regional anaesthesia**
- **S38** [A] Douketis JD, et al. PAUSE. JAMA Intern Med 2019;179(11):1469–1478. https://doi.org/10.1001/jamainternmed.2019.2431
- **S39** [A] Douketis JD, et al. Perioperative Management of Antithrombotic Therapy: ACCP Clinical Practice Guideline. Chest 2022;162(5):e207–e243. https://doi.org/10.1016/j.chest.2022.07.025 + [S] comparison table in S40 editorial
- **S40** Kopp SL, et al. Regional anesthesia in the patient receiving antithrombotic or thrombolytic therapy: ASRA guidelines (fifth edition). Reg Anesth Pain Med 2026;51(11):1233–1261 (online 2025). https://doi.org/10.1136/rapm-2024-105766 — **primary not opened.** [S] used: Anticoagulation Pauses and Anesthetic Options (editorial with guideline comparison table), Cureus 2026 https://doi.org/10.7759/cureus.107704 (PMC full text); Boards Academy summary https://boardsacademy.com/anesthesiology/applied/neuraxial-anticoagulation-guidelines; Gist M, Regional Anesthesia Updates 2026 (lecture) https://medschool.cuanschutz.edu/docs/librariesprovider54/conferences-courses/regional-anesthesia-updates---gist.pdf?sfvrsn=8eaba5b4_0; ESRA newsletter https://esraeurope.org/newsletter/article-posts/block-and-load-the-asras-regional-anesthesia-in-the-patient-receiving-antithrombotic-or-thrombolytic-therapy-5th-edition/
- **S41** [S] OpenAnesthesia. Regional Anesthesia in Patients Receiving Antithrombotic or Thrombolytic Therapy, Part 2 (ASRA 4th ed. 2018; page updated 2023). https://openanesthesia.org/keywords/regional-anesthesia-in-patients-receiving-antithrombotic-or-thrombolytic-therapy-part-2
- **S51** [A] Kietaibl S, et al. Regional anaesthesia in patients on antithrombotic drugs: ESAIC/ESRA guidelines. Eur J Anaesthesiol 2022;39(2):100–132. https://doi.org/10.1097/EJA.0000000000001600
- **S26** [P, outdated] Siriraj SiPAC. การประเมินและการดูแลผู้ป่วยที่ได้รับยาต้านการทำงานของเกล็ดเลือด…, code AS-11-4-001-01. https://www2.si.mahidol.ac.th/department/anesthesiology/wp-content/uploads/2026/06/SiPACการประเมินและการดูแลผูป่วยที่ได้รับยาต้านการทำงานของเกล็ดเลือด.pdf
- **S48** [A] Epstein NE. When to stop anticoagulation, anti-platelet aggregates, and NSAIDs prior to spine surgery. Surg Neurol Int 2019;10:45. https://doi.org/10.25259/SNI-54-2019

**Steroids, rheumatology, opioid-use-disorder drugs, cannabis**
- **S42** [P] Woodcock T, et al. Guidelines for the management of glucocorticoids during the peri-operative period for patients with adrenal insufficiency (Association of Anaesthetists, RCP, Society for Endocrinology). Anaesthesia 2020;75(5):654–663. https://doi.org/10.1111/anae.14963 (accepted manuscript https://ora.ox.ac.uk/objects/uuid:19112d18-7211-47f8-b8b9-367198f0d993/files/rh415pb326)
- **S43** [A] Goodman SM, et al. 2022 ACR/AAHKS Guideline for the Perioperative Management of Antirheumatic Medication. Arthritis Care Res 2022;74(9):1399–1408. https://doi.org/10.1002/acr.24893 + [S] UIC Drug Information Group, Jan 2023 https://dig.pharmacy.uic.edu/faqs/2023-2/january-2023-faqs/what-recent-updates-are-available-to-guide-decisions-on-use-of-immunosuppressant-antirheumatic-drugs-perioperatively-for-orthopedic-procedures; https://medicaldialogues.in/amp/orthopaedics/guidelines/acraahks-guideline-for-antirheumatics-use-in-patients-undergoing-total-knee-or-hip-arthroplasty-89630; ACR press release https://rheumatology.org/press-releases/updated-guideline-introduces-new-recommendations-for-use-of-medications-around-total-hip-and-knee-replacement-/
- **S44** [A] Kohan L, et al. Buprenorphine management in the perioperative period: recommendations from a multisociety expert panel. Reg Anesth Pain Med 2021;46(10):840–859. https://doi.org/10.1136/rapm-2021-103007
- **S45** [A] Shah S, et al. ASRA Pain Medicine consensus guidelines on the management of the perioperative patient on cannabis and cannabinoids. Reg Anesth Pain Med 2023;48(3):97–117. https://doi.org/10.1136/rapm-2022-104013
- **S46** [S] Perioperative Pain Management in Opioid Use Disorder. The Carlat Addiction Treatment Report. https://www.thecarlatreport.com/articles/3406-perioperative-pain-management-in-opioid-use-disorder
