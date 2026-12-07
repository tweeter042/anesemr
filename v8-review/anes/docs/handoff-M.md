# Handoff — agent M (medications), v3

Files changed: `src/kb-drugs.js` (rewritten), `tests/meds.test.js` (new). Nothing else touched.
Source of the content: `research/B-medications.md`, plus five cross-report items that point at my file (listed in 1c). No web research, nothing added from memory.

Result: catalogue **128 → 239 drugs** (111 added), 26 corrections applied, 15 select-box groups, 81 restart lines, 43 other-guidance lines, 94 rows marked `sec`, 36 citations in `SOURCES_MEDS`.

Last lines of the test runs (12 Nov 2026):
- `python3 build.py` → `Index.html 570 KB`
- `node tests/sweep.test.js` → `2/2 passed`
- `node tests/meds.test.js` → `101/101 passed` (16 deliberate breakages of the file were each caught by the test before I accepted it)

---

## 1. Report items applied

### 1a. Corrections B1–B26 — all 26 applied
| Item | What changed in the catalogue |
|---|---|
| B1 | GLP-1 RA / tirzepatide: every "(Siriraj: hold …)" removed; note = continue + Siriraj 6/2569 fasting rule (no solids 24 h, sugary clear liquids to 8 h, others to 4 h); daily agents "morning dose may be omitted"; other positions in `alt`; restart line |
| B2 | Apixaban, rivaroxaban, edoxaban: + CrCl < 30 day, neuraxial intervals by dose (36 h / 24 h / 72 h), dose-reduced AF caveat, restart line |
| B3 | Fish oil `stop`/14 → `cont`/0 |
| B4 | Naproxen 3 → 4 days; ibuprofen wording |
| B5 | Lithium: minor = continue, major = 24 h; 72 h in `alt`; restart line |
| B6 | SGLT2 inhibitors: one fuller note (COR 1), `alt` (UK, ANZ, SPAQI 2026), restart line |
| B7 | ACEI/ARB: one note for all, "if taken, proceed", restart line, RCAT/SPAQI/UKCPA in `alt` — **see 2a** |
| B8 | Warfarin: INR ≤ 1.4 day of surgery, normal INR for block, < 1.5 for catheter removal; named bridging indications; restart |
| B9 | Dabigatran: neuraxial intervals by CrCl; restart |
| B10 | Enoxaparin: doses spelled out; catheter and restart timing |
| B11 | P2Y12: block intervals, "ESC" attribution removed, UKCPA 7 days in `alt` (clopidogrel) |
| B12 | Prednisolone / hydrocortisone / dexamethasone: concrete cover doses; ACR/AAHKS difference in `alt`; restart |
| B13 | Metformin: RCAT cited first, restart with contrast rule, `alt` |
| B14 | Furosemide / HCTZ / spironolactone: RCAT default, SPAQI/UKCPA difference in `alt`, restart |
| B15 | Sacubitril/valsartan: SPAQI difference in `alt` |
| B16 | COC wording; oral HRT days 0 → 28; tamoxifen wording; restart |
| B17 | Selegiline note (key stays `discuss`) |
| B18 | Sildenafil: ED/BPH vs pulmonary hypertension |
| B19 | Naltrexone: wording, restart, reference no longer the buprenorphine paper |
| B20 | Senna `cont` → `holdAM`; lactulose stays `cont` with the laxative-only rule added |
| B21 | Tacrolimus / MMF indication split; adalimumab wording + restart |
| B22 | Insulin rows: label ADA 2026, marked `sec`; optional glycaemic targets exported as `MED_GLYCEMIC_TARGETS` (not displayed — request 3d) |
| B23 | Cilostazol: 2 days, first dose 6 h after catheter removal, 4th-edition label |
| B24 | Herbal rows: label `herb`, Siriraj ranges added to the note |
| B25 | Phentermine: "at least 4 days", "(or 7 per local policy)" removed, label SPAQI |
| B26 | Strengths added: aspirin 100 mg; rivaroxaban 2.5 mg; dabigatran 75 mg; semaglutide 1.7, 2 mg; dulaglutide 3, 4.5 mg |

### 1b. Other sections of report B
- **Section 2a (labels):** all applied. `rcat`, `ada`, `glp` (ISPCOP), `si`, `pause`, `asra`, `acr`, `aagbi`, `bup` (2021) fixed; `spaqi`, `ukcpa`, `nice`, `herb` added. Extra labels I needed so that each row cites what really says it: the SPAQI label with the statement named, e.g. `SPAQI consensus statements 2021–2022 (psychiatric 2022)`; `CHEST 2022`; `ASRA antithrombotic guideline, 4th ed. (2018; 5th-ed. value not verified)`; `ASRA Pain Medicine cannabis guideline 2023`; `Siriraj SGLT2 inhibitor guideline (27 Dec 2022)`; `Siriraj Pharmacy list of drugs to stop before surgery (ed. 19 Oct 2026)`; `Siriraj Pharmacy herb list`; `Local practice — no guideline opened`.
- **Section 2b (re-labelling):** all rows done; 51 drugs no longer cite RCAT. RCAT is now cited only for CCB, beta-blockers (with AHA/ACC), diuretics/MRA, sulfonylureas and metformin.
- **Section 3 (missing drugs):** all 93 rows added as 111 `D(...)` lines (grouped rows split into single products).
- **Section 4 (restart lines):** all 18 lines attached as `re` (81 drugs). The sulfonylurea/insulin meal-timing wording is labelled "(usual practice)" because the report says it is not sourced.
- **Section 6 (could not verify):** reflected by `sec: true` and by the reference text.

### 1c. Items from other reports that target `kb-drugs.js` (applied, please confirm)
| From | Applied as |
|---|---|
| A1 | Label `AHA/ACC 2026`; COR written 1 / 2a / 2b / 3 in all my notes (was I / IIa / IIb / III) |
| A34 | Metformin `alt`: "AHA/ACC 2026: continuing metformin peri-operatively is reasonable (2a)" |
| D12 | GLP-1 `alt`: "ERAS gynecologic oncology 2026: hold 1 week (weekly) or the day of surgery (daily), restart POD 1" |
| E42 | GLP-1 `alt`: "ESAIC 2025: hold weekly agents ≥ 1 week (2 weeks for obesity), daily agents on the day" |
| E28 | RCAT added to metformin; `alt` for lithium ("ESAIC 2018: 72 h") and selegiline ("ESAIC 2018: stop irreversible MAO inhibitors ≥ 2 weeks …"); ACEI/ARB shows both rules |

Because of D12 and E42 the GLP-1 `alt` does **not** say "all sources continue the drug" (report B's headline): two bodies advise holding it. Sources for these lines are in reports D (S21), E (S16, S17) and A (S8), not in `SOURCES_MEDS`.

---

## 2. Not applied, or applied differently — and why

### 2a. One decision for the coordinator: ACEI/ARB default
Report B7 says "keep the default" (`hold24`, AHA/ACC 2b). RCAT 2021 says omit only the morning dose. The contract says the Thai position is the default. These conflict, so I left the current behaviour (`hold24`, 1 day) and show "RCAT 2021 (Thai guideline), SPAQI 2022 and UKCPA: omit only the dose on the morning of surgery" as other guidance. This is the only RCAT-covered group whose default is not the RCAT rule.
To flip to Thai-first: in `kb-drugs.js` change `MED_RAS = ['hold24', 1]` to `['holdAM', 0]`, swap the texts of `MED_N.ras` and `MED_ALT.ras`; in `data.js` change `ins: 'hold24'` to `'holdAM'` on the Losartan row (line 32) and the Enalapril rows (lines 58 and 261); in `tests/meds.test.js` move the five ACEI/ARB names from `ADDED.hold24` to `ADDED.holdAM` and drop them from `ADD_DAYS`.

### 2b. Deviations from the report's table
| Item | Report | Done | Why |
|---|---|---|---|
| Heparin (unfractionated) | `stop`, 0 days | `discuss`, 0 days | The interval is in hours. `stop` is labelled "see days" and the test you specified requires stop ⇒ days > 0. The hour intervals are in the note |
| Nicorandil, Ranolazine | class `Other CV` | class `Antianginal` | `kb-inv.js` treats `Other CV` as "drug affecting K (… digoxin)" and would ask for electrolytes with a wrong reason |
| `aha` label | "keep, or AHA/ACC 2024 (reissued unchanged 2026)" | `AHA/ACC 2026` | Contract |
| `pause` label | `… / AHA/ACC 2024 Table 13` | `PAUSE 2019 / CHEST 2022 / AHA/ACC 2026` | Contract; the table number was checked only in the 2024 slide set |
| Naltrexone label | 2b: `spaqi` (analgesics 2021) | that label + "day counts from a secondary clinical review (Carlat Addiction Treatment Report)", `sec` | B19 and section 6 say the figures come from the secondary review |
| Allopurinol, sevelamer, cetirizine, PCSK9 inhibitors, TB drugs | "local practice or leave blank" | `Local practice — no guideline opened` | The reference must not be empty |
| Ertugliflozin | not on Siriraj lists | kept | Existing names may not be deleted |
| Lithium days | 1 ("use 3 if the team prefers SPAQI") | 1 | 72 h is shown as other guidance |

### 2c. Not applied (needs a file I do not own)
- B1 side effect: clear liquids stop at 4 h for GLP-1 users, not 2 h — request 3e.
- B22 optional HbA1c / glucose targets on the page — request 3d.
- Section 2c (citations in `views.js`) — request 3c.

### 2d. Things to know
- **`sec: true` on 94 rows.** Rule used: the default advice has no primary text behind it in the report (only [S], or abstract + summary). That covers every row whose only source is ADA 2026, ASRA 5th/4th ed., ACR/AAHKS 2022 or a SPAQI statement other than the cardiovascular one. Rows with a primary source for the main advice but block intervals from ASRA summaries (DOACs, warfarin, P2Y12) are not `sec`; their reference ends "— block intervals from secondary summaries".
- **Strengths of the added drugs are not verified** (report section 3 note), except those the report marks as seen in Siriraj lists. Nine products have no strength list because the report gives none: progestogen-only contraceptive, melatonin, vitamin B complex, vitamin C, vitamin D, zinc, magnesium, kratom, cannabis/CBD (cannabis also has a blank route).
- `LISTS.freq` gained `Every 8 weeks`, `Every 6 months`; `LISTS.route` gained `Vaginal` (both lists are defined in `kb-drugs.js`).
- New class strings: Antianginal, Heparin, Fondaparinux (factor Xa inhibitor), Alpha-glucosidase inhibitor, Meglitinide, Short-acting insulin, Insulin pump, Basal insulin + GLP-1 RA, NMDA antagonist, Muscle relaxant, Triptan, SNRI, Atypical antidepressant, Hypnotic, CNS stimulant, Methylxanthine, Progestogen, Aromatase inhibitor, Bisphosphonate, Antiresorptive, 5-alpha-reductase inhibitor, Beta-3 agonist, Antimuscarinic, mTOR inhibitor, Antituberculous, Electrolyte, Cannabinoid. No existing class string or generic name was renamed.
- New top-level names: `MED_SP`, `MED_SEC`, `MED_RE`, `MED_ALT`, `MED_GLP`, `MED_N`, `MED_RAS`, `MED_X`, `MED_SECMARK`, `MED_GLYCEMIC_TARGETS`, `DRUG_AREAS`, `DRUG_AREA_X`, `DRUG_AREA_OF`, `DRUG_OPTGROUPS`, `SOURCES_MEDS`.

---

## 3. Requests for files I do not own

### 3a. `src/styles.css` — class collision (visible defect, also hits ERAS/PROSPECT)
`secMark()` uses `class="pill sec"`, but `sec` is also the section class. `.sec` (line 185) and `.form .sec` (line 187) give the pill `padding:22px 0` / `16px 20px` and `border-radius:0`, so it renders as a 63-px dashed box. Replace line 378 with:
```css
.pill.sec,.form .pill.sec{background:#fff;border:1px dashed var(--ink3);border-radius:999px;color:var(--ink2);font-weight:500;font-size:11.5px;padding:1px 9px;margin:0}
```
My marker carries an inline guard (`MED_SECMARK`) so the medication table is correct either way; the ERAS and PROSPECT markers are not protected. After the CSS fix the `.replace(...)` in `MED_SECMARK` can be deleted.

### 3b. `src/app.js` — test hook
Add to `window.AnesEMR.kb`: `drugOptgroups, SOURCES_MEDS, MED_GLYCEMIC_TARGETS`. (`tests/meds.test.js` works without this and compares the page copy when it is there.)

### 3c. `src/views.js` — reference page
1. Sources list: add `${SOURCES_MEDS.map(s => `<li>${esc(s)}</li>`).join('')}` and delete the two hand-written lines it replaces — the RCAT line (430; wrong Thai title, no pages) and the "Kindel TL … ADA Standards of Care 2025" line (436).
2. Line 409, table "Drugs stopped days before surgery": `DRUGS.filter(d => d.days)` now returns 60 rows and includes `discuss` and `hold24` rows. Suggested: `DRUGS.filter(d => d.ins === 'stop')` (42 rows) and, as the third cell, `medAdvice({ g: d.g }, null)` so that other guidance, restart and the secondary-source marker show there too.
3. Line 410 heading "AHA/ACC 2024 — key points" → 2026, and COR as 1 / 2a / 2b / 3 to match the drug rows (also `helpers2.js` line 77, `helpers-cv.js`, `schemas-cv.js`, `kb-inv.js` comment).

### 3d. `src/views.js` — optional (B22)
Show `MED_GLYCEMIC_TARGETS.items` (two bilingual lines; `ref` = ADA 2026, `sec: true`) on the reference page, e.g. under a heading `T('เป้าหมายน้ำตาลก่อนผ่าตัด', 'Glycaemic targets before surgery')`.

### 3e. `src/schemas-prep.js` (agent E) — fasting note for GLP-1 users
`npoGuide` says clear liquids until 2 h. Add, or show when `(r.meds || []).some(m => DRUG[m.g] && /GLP-1/.test(DRUG[m.g].c))`:
```js
L('ผู้ป่วยที่ใช้ GLP-1 RA / tirzepatide: งดอาหารแข็ง 24 ชม. ดื่ม clear liquid ชนิดมีน้ำตาลได้ถึง 8 ชม. และชนิดอื่นได้ถึง 4 ชม. ก่อนระงับความรู้สึก (ประกาศศิริราช 6/2569; SPAQI 2025) — ไม่ใช้เกณฑ์ 2 ชม.',
  'Patients on a GLP-1 RA or tirzepatide: no solid food for 24 h; sugary clear liquids until 8 h and other clear liquids until 4 h before anesthesia (Siriraj announcement 6/2569; SPAQI 2025) — the 2-h rule does not apply.')
```
`/GLP-1/` matches the classes `GLP-1 RA (daily)`, `GLP-1 RA (weekly)`, `GIP/GLP-1 RA (weekly)` and `Basal insulin + GLP-1 RA`.

### 3f. `src/kb-inv.js` (agent E)
1. Line 17, coagulation tests: `/Vitamin K|DOAC|LMWH/i` → `/Vitamin K|DOAC|LMWH|Heparin|Fondaparinux/i`.
2. Line 15, electrolytes: `Other CV` also matches ivabradine; matching digoxin by name would be more accurate.

### 3g. Mock data — nothing required
All drugs, strengths and instruction keys used in `data.js` / `data2.js` still match the catalogue (tested). Optional demo row to show the new lines on a new drug: `Rx('Luseogliflozin', '5 mg', 1, 'OD', `${ymd(addDay(NOW, -4))} 08:00`)`.

---

## 4. User-visible changes (for the change log)
- The medication list grew from 128 to 239 drugs: more blood-pressure, heart, diabetes, insulin, psychiatric, Parkinson's, dementia, bone, urology and immune drugs, anti-TB and HIV drugs, and more herbal products (ฟ้าทะลายโจร, ถั่งเช่า, ตังกุย, kratom, cannabis).
- The drug picker is now sorted into 15 treatment areas with Thai and English headings, A–Z inside each.
- Advice can now show two extra lines: "Other guidance" where named guidelines differ, and "After surgery" for when to restart the drug.
- A small "secondary source" tag marks advice that was taken from summaries rather than read in the original guideline (94 drugs).
- GLP-1 drugs (semaglutide, liraglutide, dulaglutide, tirzepatide): the old "Siriraj: stop 7 days" note is gone. Advice is now to continue and take no solid food for 24 h (Siriraj policy of 30 June 2026), with the positions of other societies listed, including those that still stop the drug.
- Blood thinners: timing before spinal or epidural blocks now depends on dose and kidney function; restart times added; warfarin INR wording corrected.
- Fish oil no longer needs to be stopped (only considered before high-bleeding-risk surgery); naproxen is 4 days, not 3; senna is skipped on the morning of surgery; oral HRT is considered for stopping 4 weeks before major surgery.
- Steroids now give the actual hydrocortisone cover doses; SGLT2 inhibitors say what to do if the drug was not stopped.
- ACE inhibitors and ARBs: the note says what to do if a dose was taken by mistake and shows the RCAT rule (skip the morning dose) next to the AHA/ACC rule (24 hours).
- References corrected: 51 drugs no longer cite "RCAT 2021" for advice that guideline does not contain; labels updated to AHA/ACC 2026, ADA 2026, ASRA 5th edition (2025), buprenorphine guidance 2021, and ISPCOP instead of ISPOR.
- New strengths: aspirin 100 mg, rivaroxaban 2.5 mg, dabigatran 75 mg, semaglutide 1.7 and 2 mg, dulaglutide 3 and 4.5 mg.

---

## 5. Sources actually used
All from report B section 7; the same list, with how each was read, is in `SOURCES_MEDS` (36 entries, Thai sources first).
- Read in full: RCAT pre-anesthesia clinic guideline 2021 (Thai J Anesthesiol 47(4):388–394); Siriraj GLP-1 policy AS-00-4-027-00 (announcement 6/2569); Siriraj SGLT2 inhibitor guideline (27 Dec 2022); Siriraj Pharmacy drug and herb lists; AHA/ACC guideline (official slide set of the 2024 guideline; 2026 reissue doi:10.1161/CIR.0000000000001472); SPAQI cardiovascular statement 2022; UKCPA Handbook (46 monographs); UK consensus on GLP-1/SGLT2i 2025; Association of Anaesthetists glucocorticoid guideline 2020; NICE NG89; multisociety GLP-1 guidance 2024 (partial).
- Abstract only: SPAQI GLP-1 2025, SPAQI SGLT2i 2026, ANZ 2025, Korean 2026, Thai J Anesthesiol 2026 editorial, PAUSE 2019, CHEST 2022, SPAQI neurologic and rheumatologic/HIV 2022, buprenorphine 2021, ASRA cannabis 2023, Stop-or-Not, SPACE, POISE-3, RAS-inhibitor meta-analysis 2026, Epstein 2019.
- Secondary summaries only (rows marked `sec`): ASRA 5th ed. 2025, ASRA 4th ed. 2018, ADA Standards of Care 2026, ACR/AAHKS 2022, SPAQI endocrine, GI/pulmonary, psychiatric, analgesic and supplement statements, Carlat report (naltrexone).
- From other reports (not in `SOURCES_MEDS`): ESAIC 2025 and ESA 2018 pre-operative guidelines (report E, S17 and S16); ERAS gynecologic oncology 2026 (report D, S21); AHA slide set for metformin 2a (report A, S8).
