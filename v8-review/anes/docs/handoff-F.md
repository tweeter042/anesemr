# Handoff — agent F (scores, monitoring / airway / PACU / post-op prompts, complication lists)

Written 12 Nov 2026. Files changed: `src/schemas-base.js`, `src/schemas.js`, `src/kb-comp.js`, new `tests/scores.test.js`, this note.
Reports applied: `research/F-standards-scores.md` (F1–F6 and F30–F41; the parts left out are in section 2) and section 3 of `research/E-rcat-tests-asa.md` (the items that are form fields or scores).

Last line of each run:
- `python3 build.py` → `Index.html 594 KB` (v2 bundle in this copy was 496 KB; my changes add about 98 KB, mostly bilingual prompt text)
- `node tests/sweep.test.js` → `2/2 passed`
- `node tests/scores.test.js` → `143/143 passed`

About `tests/scores.test.js`: it embeds a snapshot of the v2 forms taken before any change (required keys, field keys, inline option values, score shapes, complication lists, missing fields of signed phases). Behaviour checks write their own values into the mock cases, so improving the demo data does not break them. One check guards the positions `views.js` reads by index; drop it if `views.js` moves to lookups by key.

## Three decisions to confirm

1. **Apfel bands: the two reports disagree, so both are shown.** F2 asks for the Fifth Consensus 2025 bands (0 low, 1–2 medium, ≥ 3 high). Report E (row R3, E39, "verified correct") says the Thai RCAT 2021 PONV guideline keeps 0–1 low, 2 medium, ≥ 3 high. They differ only at a score of 1, and both give the same number of agents (1–2 risk factors → 2 agents; ≥ 3 → 3–4). Result text at 1: "RCAT 2021: low risk · Fifth Consensus 2025: medium risk — 2 antiemetics of different classes". The colour follows the number of agents (0 green, 1–2 amber, 3–4 red), which equals the Fifth Consensus bands. If you want the Thai band to drive the colour, change `t >= 1 ? 'warn'` to `t >= 2 ? 'warn'` in `SCORES.apfel.interp` and the matching line in `tests/scores.test.js`.
2. **POVOC percentages.** The result shows the RCAT 2021 figures (≈ 10/10/30/50/70 %, report E39). The original Eberhart 2004 figures from report F33 (9/10/30/55/70 %) are given in the hint.
3. **4AT Thai wording.** F37 asks for the validated Thai wording (4AT-T). The report had only the abstract, so the wording was not available. The Thai text in the app describes the scoring categories and says so; the user should supply the 4AT-T form (Kuladee & Prachason, Neuropsychiatr Dis Treat 2016;12:437–43) if the exact wording is wanted.

## 1. Report items applied

Corrections
- **F1** STOP-BANG second rule (high at 3–4 with ≥ 2 STOP items plus male sex, BMI > 35 or neck ≥ 40 cm), P and N labels, hint; Thai BMI > 30 footnote. Mock case C1 (4 points) now reads "high".
- **F2** Apfel: prophylaxis count in the result, hint, hidden under 18 (see decision 1). An untouched Apfel score no longer shows a result.
- **F3** `Modified PADSS (Chung 1995)`, pain 2 = NRS 0–3, bleeding 0 = ≥ 3 dressing changes. Points and the ≥ 9 threshold unchanged.
- **F4** Aldrete circulation wording. Added a hint that ≥ 9 is conventional and the department sets the criteria (report section 3).
- **F5** Monitoring hint rewritten. Each item is attributed to its own source (ASA amended 15 Oct 2025; Association of Anaesthetists 2021; RCAT 2024 for temperature).
- **F6** WHO wording — done at field level because `src/lists.js` is not mine: `FORM_WHO_TXT` relabels two stored values and `SC_whoOpts` adds the missing time-out item. Stored values are unchanged.

Improvements
- **F30** `tubeConfirm` checks (shown for a tracheal tube) and `awChk` prompt: > 3 attempts (DAS 2025 "3 + 1, then SGA ≤ 3") and tube not confirmed by waveform EtCO₂.
- **F31** `nmMonitor`, `nmSite` (default adductor pollicis – ulnar nerve), `reversal`, `reversalDose` (both pre-filled from the drug log), `tofrExt`, `nmChk` prompt (empty or < 0.9; accepts 0.95 or 95). Monitors list split into qualitative (old value, relabelled) and quantitative (new value). Shown when a blocker is in the drug log or agents table.
- **F32** `monGaps`: blocker without quantitative TOF; TIVA/TCI + blocker without processed EEG; MAC without EtCO₂; > 30 min without temperature or without warming. Added from the F5 standard and E40: GA with tube/SGA without EtCO₂, a basic monitor (ECG, NIBP, SpO₂) not ticked, temperature not recorded every 30 min, a reading < 36 °C. New `warming` and `tempSite` fields.
- **F33** `SCORES.povoc` for under 18 (age item pre-selected from the date of birth); `ponvRx` (pre-selected from antiemetics in the drug log), `ponvRisk`, `ponvCmp` "recommended vs given".
- **F34** Handover grouped by ISBAR: the 7 v2 values kept, 11 added; `handAccept` time.
- **F35** `ready` now calls `SC_pacuReady`, which adds "Additional checks" under `pacuReadiness()` (temperature ≥ 36.0 °C; Bromage < 3; neuraxial-opioid order; day-surgery items). `blockTime` (pre-filled from the IT/epidural entry in the drug log) and `blockReg` "straight-leg raise by HH:MM (4 h)", marked as secondary source. `tempChk` prompt in PACU.
- **F36** `nxOrder` ward monitoring order with the applicable line in bold and risk flags found in the record; `nxOrd` yes/no.
- **F37** `SCORES.at4` in PACU and post-op, shown at age ≥ 65, when `confNew` = yes, or when a delirium complication is recorded.
- **F38** `crisis` card under the intra-op and PACU complication tables: anaphylaxis (tryptase clock times from the onset time, agents given before onset from the drug log), LAST (lipid, maximum and epinephrine from the recorded weight), suspected MH (dantrolene from weight), plus a one-line definition for residual neuromuscular blockade. `PACU_COMP_GROUPS` gained `Anaphylaxis` and `LAST (local anesthetic systemic toxicity)`.
- **F39** Pre-op: `awDiff`, `awCrico`, `awAsp` (pre-selected from "Full stomach" / "Risk of aspiration"), `awPhys`, Plans A–D and `expDAInf` under "Expected difficult airway = yes"; snoring, observed apnea and neck ≥ 40 cm added to the predictors by `SC_awPred`. Intra-op (difficult airway = yes): `daTries` table, `daWorked`, `efona`, `extubPlan`, `daFollow`.
- **F40** Structured PDPH block (onset, postural, associated symptoms, needle details pulled from the intra-op record, red flags → imaging, treatment, follow-up). The v2 `pdph` text box is kept.
- **F41** `odsHome`, `odsSpinal`, and the "no need to void or drink" note (also in the PADSS hint).
- Report F section 3 note: the Brice hint now says to repeat the questions at 24–48 h (NAP5).

From report E, section 3
- **E36** `bleedHx` (pre-op past history). Values: `None`, `Easy bruising`, `Prolonged bleeding after dental extraction / surgery / childbirth`, `Heavy menses`, `Family history of bleeding`, `Antithrombotic or herbal use`. Positive when `(r.bleedHx || []).some(x => x !== 'None')` — this is the input E7 needs in `invRequired`.
- **E37** `cfs` (Clinical Frailty Scale) in pre-op "Other risk tools", shown at age ≥ 65, when Frailty is ticked, or when filled.
- **E39** with F2 / F33.
- **E40** `hypoRisk` + `hypoChk` in pre-op (adults; ≥ 2 factors = high risk), intra-op temperature prompts, PACU temperature prompt and readiness check.
- **E41** `mhScreen`, `mhCat`, `mhAlert` banner (also `mhPlan` in the plan section), all marked as secondary source.
- **E42 (documentation half only)** `glpInd`, `glpDur`, `glpEsc`, `glpGI`, `glpGastro`, shown when the medication list contains a GLP-1 receptor agonist.
- **E43** `preTiming` (signed date versus surgery date) and `recheck48` / `recheckBy`.
- **E45** `expDAInf` (pre-op) and `daFollow` (intra-op).
- **E46 (my file only)** PACU observations intro: level 2 now reads "sedated but easily rousable", cited RCAT/TASP 2019. The observation schedule is labelled as an example of local policy.

## 2. Not applied, and why

- **F31, complication rename** `Residual neuromuscular blockade` → `Residual neuromuscular blockade (TOF ratio < 0.9)`: not done because existing option strings must not be renamed. The definition appears in the crisis card when that complication is recorded. No mock case stores the old string, so the rename is safe if you want it (two places in `src/kb-comp.js`).
- **F3, F35, F39 in `helpers.js`** and **F3, E46 in `views.js`**: not my files — see section 3.
- **F37** validated Thai wording, and "repeat at each visit" (the record holds one post-op visit, so it is a hint only).
- **F38** HIS flags for anaphylaxis and MH: the cards say to flag; a real flag needs `patientBanner` and mock data.
- **E42 guidance text** ("show both positions"): belongs to the drug rows in `kb-drugs.js`.
- **E30–E35, E38, E44, E47, E48**: tests, fasting, reference-page citations and option lists — agent E / coordinator. E32 (OSA work-up) and the intra-op half of E38 (fasting hours at induction) are therefore not in the forms.
- **E15, E26, E27, E29** are corrections in section 2 of report E that sit in my files but were outside my brief; untouched. Locations now: E15 `schemas.js:365` (consult reply `npo`), E26 `schemas-base.js:14` (`ASA_F`, plus the radio floor in `core.js`), E27 `schemas.js:50–52` (medication intro), E29 `schemas.js:384` and `:399` (PAC `checked`, `edu`).
- Left as they were (report could not verify): "visit within 24–48 h", interincisor gap < 3 cm, DN4 cut-off, 2Q wording. STOP-BANG is still shown for children.

## 3. Requests for files I do not own

`src/helpers.js`
- Line 104: `T('PADSS ≥ 9 (กลับบ้าน)', 'PADSS ≥ 9 (home)')` → `T('Modified PADSS ≥ 9 (กลับบ้าน)', 'Modified PADSS ≥ 9 (home)')`.
- Line 105: "Bromage ≤ 1" has no standard behind it (report F section 4). Suggested: `T('Bromage ≤ 1 / ระดับชาลดลง (เกณฑ์ของหน่วยงาน)', 'Bromage ≤ 1 / block regressing (local policy)')`.
- Optional: add `[T('อุณหภูมิ ≥ 36.0 °C', 'Temp ≥ 36.0 °C'), num(last.temp) != null && +last.temp >= 36],` to `items` in `pacuReadiness`. `SC_pacuReady` drops its own temperature line when the base output already contains "36 °C", so nothing is duplicated.
- Optional: add snoring, observed apnea and neck ≥ 40 cm to `airwayPredictors`. `SC_awPred` skips any it finds in the base output.

`src/views.js`
- Line 235: `kv('PADSS', …)` → `kv('Modified PADSS', …)`. Line 422: `<h3>PADSS</h3>` → `<h3>Modified PADSS (Chung 1995)</h3>`.
- Line 423, row `'2'`: `T('ง่วงซึม หลับ แต่ปลุกตื่นง่าย — หยุด opioid', 'Sedated but easily rousable — stop opioid')`; heading `T('คะแนนความง่วง (RCAT/TASP 2562)', 'Sedation score (RCAT/TASP 2019)')`.
- Reference page: add `sc(SCORES.povoc)` and `sc(SCORES.at4)`; render `SOURCES_STANDARDS`; lines 431–432 of the old source list are covered by it.
- `SCHEMA.pacu.sections[5].f[2]`, `SCHEMA.pacu.sections[2].f[2]`, `SCHEMA.postop.sections[0].f[1]` and `SCHEMA.pac.sections[4].f[0]` are read by position. I kept those positions (a test guards them). A lookup by key would be safer.
- Optional summary lines: tube confirmation (`i.tubeConfirm`), TOF ratio and reversal (`i.tofrExt`, `i.reversal`, `i.reversalDose`), 4AT total (`a.at4`).

`src/app.js`
- Add `SOURCES_STANDARDS, PACU_COMP_GROUPS, POSTOP_COMP_GROUPS` to `window.AnesEMR.kb`. My test reads `SOURCES_STANDARDS` from the bundle and compares when it is exposed.

`src/lists.js` (optional; the forms already behave this way)
- `who.timeOut`: add `'Sterility confirmed, equipment issues reviewed'` after `'Critical events reviewed'`.
- `monitors`: add `'Neuromuscular monitoring (quantitative TOF ratio)'` after `'Neuromuscular monitoring (TOF)'`.
- WHO wording, if you prefer it in the list (this renames two stored values, used by `data.js` through the list itself): `'Blood loss risk > 500 mL (7 mL/kg in children): IV access and fluids planned'`, `'Antibiotic within 60 min (or not applicable)'`; then delete `FORM_WHO_TXT`.
- "PONV prophylaxis given" uses `DRUG_CLASS.antiemetic.d` as its options.

`src/styles.css`: nothing needed. I used two inline styles (`SC_gap`, a 6 px spacer between stacked `advice` blocks, and `margin-top:10px` on one `ds-h`). Optional: `.advice + .advice { margin-top: 6px }`.

`src/core.js`: no change. Note that `w` is evaluated only when a section is drawn, so I set `reactive: true` on pre-op `risk` and intra-op `mon`. Several new fields use a `get` that shows a derived default until the user edits (`povoc`, `hypoRisk`, `awAsp`, `ponvRx`, `nmMonitor`, `nmSite`, `reversal`, `reversalDose`, `blockTime`); nothing is written to the record until then.

New field keys (check for collisions with other agents' new keys)
- Pre-op: `preTiming`, `recheck48`, `recheckBy`, `mhScreen`, `mhCat`, `mhAlert`, `mhPlan`, `bleedHx`, `glpInd`, `glpDur`, `glpEsc`, `glpGI`, `glpGITxt`, `glpGastro`, `awDiff`, `awCrico`, `awAsp`, `awPhys`, `awPhysTxt`, `awPlanA`–`awPlanD`, `expDAInf`, `povoc`, `cfs`, `hypoRisk`, `hypoChk`.
- Intra-op: `tubeConfirm`, `awChk`, `daTries`, `daWorked`, `efona`, `extubPlan`, `daFollow`, `ponvRx`, `ponvRisk`, `ponvCmp`, `monGaps`, `warming`, `tempSite`, `nmMonitor`, `nmSite`, `reversal`, `reversalDose`, `tofrExt`, `nmChk`, `crisis`.
- PACU: `handAccept`, `blockTime`, `blockReg`, `confNew`, `at4`, `tempChk`, `crisis`, `odsHome`, `odsSpinal`, `nxOrder`, `nxOrd`.
- Post-op: `pdphOnset`, `pdphPost`, `pdphAssoc`, `pdphNeedle`, `pdphRed`, `pdphChk`, `pdphRx`, `pdphFU`, `confNew`, `at4`.
- If agent CV added a `cfs` field to the cardiovascular section, or agent E an aspiration checklist, keep one of each.

Mock-data suggestions (`src/data.js`, `src/data2.js`) so the demo shows the prompts. My tests set their own values, so they keep passing either way.
- **C1** (in PACU, age 68): `preop.apfel = { f: 0, ns: 1, h: 0, op: 1 }`; `intra.tubeConfirm = ['Sustained waveform EtCO₂', 'Tube seen passing through the cords']`, `intra.nmMonitor = 'quant'`, `intra.tofrExt = '0.95'`, `intra.warming = ['Forced-air warmer']`, add `{ drug: 'Dexamethasone', dose: '8', unit: 'mg', route: 'IV' }` at +12 min to the drug log (2 of 2 recommended agents); `pacu.handAccept`, `pacu.handover` add `'Airway: device, grade, difficulty'`, `'Drug times: last opioid, antiemetic, next antibiotic, reversal + TOF ratio'`, `'O₂ device & flow'`, `'Escalation contact'`; `pacu.at4 = { alert: 0, amt4: 0, attn: 0, acute: 0 }`.
- **C2** (live emergency laparotomy): leave as is — it shows the live prompts (tube not confirmed, blocker without quantitative TOF, no warming).
- **C4** (child): `preop.povoc = { dur: 1, age: 1, strab: 0, hx: 0 }` → "POV risk ~30% — 2 antiemetics".
- **C6** (spinal + intrathecal morphine): `intra.techNote = 'Spinal L3-4, 25G pencil-point, 1 attempt'`, `pacu.blockTime = '09:15'`, `pacu.nxOrd = 'yes'`. For a PDPH demo: `postop.comps = ['Post-dural puncture headache']`, `pdphOnset: 'le5'`, `pdphPost: 'yes'`, `pdphRed: ['None']`, `pdphRx: ['Paracetamol + NSAID', 'Caffeine']`, `pdphFU: 'yes'`.
- **C7** (ODS, pre-op signed a week before surgery): `preop.recheck48 = 'yes'`, `preop.recheckBy = 'นพ.ธีรวัฒน์ สุขเกษม'`; `pacu.odsHome = ['Responsible adult escort', 'Written instructions with contact number', 'Next-day call booked']`.
- **C10** (semaglutide): `preop.glpInd = 'obesity'`, `glpDur = '3 เดือน'`, `glpEsc = 'no'`, `glpGI = 'no'`, `glpGastro = 'no'`.
- **C11** (hip fracture, frail): `preop.cfs = '6'`.
- **C16** (Apfel 4, two antiemetics): leave as is — it shows "fewer than recommended".
- One case with `intra.da = 'yes'` would show the new difficult-airway block, e.g. `daTries: [{ dev: 'Direct (Macintosh)', n: '2', res: 'fail' }, { dev: 'Video laryngoscope', n: '1', res: 'ok' }]`, `daWorked: 'Video laryngoscope + bougie'`, `extubPlan: 'awake'`, `daFollow: ['Patient told verbally and in writing', 'Airway alert card / form issued', 'Alert coded in HIS']`.

## 4. User-visible changes (for the change log)

1. STOP-BANG also reports high risk at 3–4 points when two or more of snoring, tiredness, observed apnea and high blood pressure come with male sex, BMI > 35 or neck ≥ 40 cm.
2. The Apfel score now says how many antiemetics to give and shows both the Thai (RCAT 2021) and the 2025 international risk bands. Children get a pediatric vomiting score (POVOC) instead. The intra-op record compares recommended with given antiemetics.
3. Recovery scores: "Modified PADSS (Chung 1995)" with clearer pain and bleeding levels, clearer Aldrete circulation wording. Thresholds are unchanged.
4. Monitoring: the minimum-standard text follows the ASA standards amended 15 October 2025, and the record lists monitoring gaps for the case (no quantitative TOF after a muscle relaxant, no capnography, temperature not every 30 minutes, no warming).
5. Airway: tube position confirmed by sustained waveform capnography, a warning after more than 3 intubation attempts, and fuller difficult-airway documentation (attempts per device, what worked, extubation plan, patient told, alert coded).
6. Pre-op airway strategy: predicted difficulty for facemask, supraglottic airway, intubation and front-of-neck access, aspiration risk, and Plans A–D.
7. Muscle relaxants: type of monitoring, reversal drug and dose, and the TOF ratio before extubation with a warning below 0.9.
8. Recovery room: handover list grouped by ISBAR, temperature ≥ 36 °C and block recovery in the discharge check, a ward monitoring order after spinal or epidural opioid, and day-surgery checks before going home.
9. Delirium screen (4AT) in recovery and at the post-op visit for patients aged 65 or over or with new confusion.
10. Prompts appear when anaphylaxis, local anesthetic toxicity or suspected malignant hyperthermia is recorded, with doses worked out from the recorded weight and the follow-up to arrange.
11. Post-op visit: structured assessment of post-dural-puncture headache with red flags, and a reminder to repeat the awareness questions at 24–48 hours.
12. Pre-op additions: malignant hyperthermia screening, bleeding history, frailty scale, hypothermia risk (RCAT 2024), GLP-1 drug details, and a reminder to re-check when the assessment is more than 48 hours old. WHO checklist wording corrected.

## 5. Sources actually used

All are in `SOURCES_STANDARDS` (`src/schemas-base.js`, 38 entries, each ≤ 300 characters), taken from section 5 of report F and section 6 of report E. No web research was done in this step. Entries say when the report read an abstract only, a secondary summary, or a copy not hosted by the publisher:
- Hosted or repository copies: DAS 2025 (Ecuadorian Society of Anesthesiology), Association of Anaesthetists monitoring standards 2021 (University of Dundee), day-case surgery 2019 (core.ac.uk), ESAIC 2025 pre-operative assessment (university repository), malignant hyperthermia QRH card (NHS trust), AHA/ACC text (third-party copy of the 2024 text), ESA 2018 (Portuguese translation).
- Secondary only: Aldrete wording (StatPearls), "3–4 agents" in the Fifth Consensus (NYSORA), 4-hour straight-leg raise (SALG), ASA 2022 difficult airway (APSF), ASA 2025 older adults, RCAT MH guideline 2026 (journal review).
- Abstract only: ASA 2023 and ESAIC 2023 neuromuscular guidelines, Apfel 1999, Eberhart 2004, Chung 2016, Banhiran 2014, PRODIGY 2020, Kuladee 2016, DAS extubation 2012, OAA neurological monitoring 2020.
- Thai sources: RCAT PONV 2021, RCAT ODS clinic 2021, RCAT ODS pain 2021, RCAT hypothermia 2024 (text cut off), RCAT/TASP acute pain 2019.
