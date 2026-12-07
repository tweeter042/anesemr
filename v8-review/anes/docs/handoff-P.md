# Handoff — agent P (PROSPECT, procedure categories, technique chips)

Files changed (only these): `src/kb-prospect.js`, `src/kb-procs.js`, `src/kb-tech.js`, new `tests/procs.test.js`.
Tests: `python3 build.py && node tests/sweep.test.js && node tests/procs.test.js` → sweep `2/2 passed`, procs `302/302 passed`.
Totals: 27 PROSPECT entries (25 kept + `appendicectomy` + `radProstateOpen`), 62 procedure categories (47 kept + 15 new), 76 technique chips (66 kept + 10 new).
New top-level identifiers: `PROSPECT_BASIC_NSAID`, `PROSPECT_BASIC_COLON`, `SOURCES_PROSPECT`, `PROC_MATCH`, `RISK_SRC`, `RISK_NOTE`.

## 1. Report items applied

**Report C (PROSPECT)**
- C1–C25: all 25 entries replaced with the report's corrected text (Thai + English), in the shape `PR(l, y, rec, tech, pain, not, x)`.
- C26: dexamethasone removed from the 11 entries where PROSPECT does not recommend it (lapColorectal, openColorectal, hipFracture, laminectomy, complexSpine, radProstate, openLiver, vats, thoracotomy, craniotomy, cleftPalate); added to hemorrhoid; doses added where the report gives them. A test enforces the allowed list.
- C27: `tech` is one first-choice set per entry; every alternative moved to `x.alt`. `Spinal block` is applied only for caesarean section.
- C28: journal issue year everywhere — laminectomy 2021, cleftPalate 2024, hallux 2026, lapSleeve 2026, thoracotomy 2026 (others unchanged). Each `src` contains the same year.
- C29: `BASIC` now says "unless contraindicated"; new `PROSPECT_BASIC_NSAID` (tonsil, appendicectomy) and `PROSPECT_BASIC_COLON` (both colorectal entries). The report's names `BASIC_NSAID` / `BASIC_COLON` got the required `PROSPECT_` prefix.
- C30: new PROSPECT entry `appendicectomy` and a procedure category with the same key.
- C32: applied, because the report shows the recommendations really differ (TAP block is first choice for laparoscopic/robotic surgery but listed as not recommended for open surgery; IV lidocaine or wound infiltration is for open surgery). `radProstate` = laparoscopic/robotic (applies TAP), new `radProstateOpen` (applies IV lidocaine), new category `prostatectomyOpen`. A note on the laparoscopic card points to the open category.
- Section 4 mapping M1–M11 and the cystectomy keyword: fixed (details in section 6 below). M12–M14 are "accept" in the report: no change.
- Section 4 chips K1–K8: all added (10 chips, list in section 3.5).
- `x.src` + `x.doi` on every entry (no DOI exists in the report for inguinal and hipFracture: `src` only).
- `x.sec: true` on the 23 entries the report verified only from the PROSPECT summary page / summary PDF and the PubMed abstract. Not marked (full text read, report C section 6): cesarean, thoracotomy, hallux, hipFracture.
- `SOURCES_PROSPECT`: 28 plain-text citations (longest 177 characters), built from the entries' `src`/`doi` so they cannot drift apart, plus the PROSPECT site and the 2021 THA paper.

**Report A**
- A14: comment in `kb-procs.js` now says the three tiers are ESC 2022 Table 5 (not AHA); `const RISK_SRC = 'ESC 2022'`; extra `RISK_NOTE` (bilingual, A14's corrected sentence + the AHA/ACC two-category sentence) for a tooltip if wanted.
- A15: hystLap low → int; gastrectomy high → int; thoracotomy/lobectomy high → int with a new `pneumonectomy` category = high.

**Report D (mapping only)**
- D18 sleeve gastrectomy → bariatric. D19 only radical/total cystectomy, cystoprostatectomy or cystectomy with conduit/neobladder/diversion → cystectomy. D20 hepatic and thyroid lobectomy no longer lung. D21 non-spinal "fusion" unmapped; scoliosis/deformity has its own category without ERAS. D22 breast free flap → `breastRecon`; "free flap" needs a head/neck word. D23 elective (staging/debulking/hysterectomy/"elective") and trauma laparotomy no longer `emergLap`.
- D30–D36: one category for each of R's seven new ERAS keys:

| New category | `eras:` | risk | grade | other |
|---|---|---|---|---|
| `leBypass` | `leBypass` | high | major | site lowerLimb |
| `crsHipec` | `crsHipec` | int | major | bleed, site abd, matched first |
| `vulvarVaginal` | `vulvar` | int | int | site perineum |
| `breastRecon` | `breastRecon` | low | major | site chest |
| `liverTx` | `liverTx` | high | major | bleed, site upperAbd, matched first |
| `neonatal` | `neonatal` | int | major | site abd, matched first |
| `traumaLap` | `trauma` | high | major | bleed, site abd, matched first |

Other new categories (no ERAS): `openChole` (int/int), `appendicectomy` (int/int, PROSPECT appendicectomy), `herniaOther` (low/int), `breastConserving` (low/int), `cervicalSpine` (int/major, closed, site neck), `spineDeformity` (int/major, bleed, closed, PROSPECT complexSpine), `prostatectomyOpen` (int/major, bleed, PROSPECT radProstateOpen), `pneumonectomy` (high/major, bleed, ERAS lung, PROSPECT thoracotomy).

**Risk and grade of the new categories are my choice — please confirm.** The reports leave them to the coordinator. I used the ESC logic report A describes (intraperitoneal → int; liver, aortic/limb revascularisation, perforated bowel → high; breast → low; major gynaecology → int).

## 2. Not applied, or applied differently, and why

- **C31** `vaginalTear`: skipped as instructed.
- **C2**: `alt` is empty for lapColorectal. IV lidocaine and intrathecal morphine are "no consensus" in PROSPECT, so they are text only, not offered as alternatives.
- **C9**: the "femoral nerve block, epidural" not-recommended line is worded "(from the 2021 PROSPECT recommendation)" instead of "(2021 recommendation, unchanged)". The report could not find it in the 2026 list (moderate confidence).
- **C22 / K1**: dexmedetomidine is recommended for craniotomy, but the report's ready line applies only the scalp block. I kept that; the chip is shown under alternatives (not auto-applied).
- **C30**: category key is `appendicectomy` (report suggested `appendectomy`; `tests/harness.js` shows `guessProc('Appendectomy') === 'appendicectomy'`). Risk is **int**, not the report's "low": report A15 says ESC's intraperitoneal examples are intermediate (cholecystectomy is int). `alt` is empty because the right technique depends on approach (TAP is recommended for open and not recommended for laparoscopic).
- **C-M5**: hiatal hernia repair is left uncategorised (report put it in `herniaOther`, lowerAbd, low risk). Site and tier would be wrong for an operation at the diaphragm. `herniaOther` has site `abd`, not `lowerAbd`.
- **C-M7**: `cervicalSpine` has site `neck` (report: `spine`) so the CIED default treats cautery as above the umbilicus.
- **C-M8**: lumpectomy / wide local excision / quadrantectomy go to a new `breastConserving` category (low, intermediate grade, no PROSPECT) instead of `breastMinor`. Moving them into `breastMinor` would have lowered their NICE grade from intermediate to minor and put cancer surgery under a "non-cancer" label.
- **Cystectomy keyword**: C's version also matched "partial cystectomy"; I followed D19 and left partial cystectomy uncategorised.
- **D22**: isolated neck dissection still maps to `headNeck` (this is D22's own regex; the card label says "with free flap"). Showing the ERAS card only when the text contains "flap" is not done (design choice, medium confidence in the report).
- **D32**: `vulvarVaginal` sits after `hystLap` and before `hystOpen`, so "laparoscopic-assisted vaginal hysterectomy" stays laparoscopic. The report said above both.
- **D33**: as the report says, mastectomy with immediate reconstruction maps to `breastRecon` (ERAS card, no PROSPECT breast card).
- **D35**: `neonatal` is guessed only when the text has "neonat…" plus laparotomy/intestin/bowel/resection/atresia/stoma; otherwise the user picks it. The report gives no keyword.
- **A15**: "VATS pneumonectomy" maps to `vats` (int), not high. Rare; first match wins.
- **K3**: chip is spelled `Intraperitoneal local anesthetic` (American, like every other chip), not "anaesthetic". English PROSPECT text was also normalised to "anesthesia/anesthetic"; guideline names in labels (Haemorrhoidectomy, Caesarean, Appendicectomy) are kept.
- **Report C "could not verify"** items stay unverified: adult-only scope of the inguinal hernia guideline, TSA anatomic vs reverse, "not recommended" tables published only as images.
- **Demo data** (not my files): see 3.4.

## 3. Requests for files I do not own

### 3.1 `src/styles.css` — bug that my data makes very visible
`.pill.sec` collides with the section class `.sec` (line 185: `padding:16px 20px; margin-bottom:14px; border-radius:var(--r2)`), so the "secondary source" pill renders as a large white box. It now appears on 23 PROSPECT cards. Fix, line 378:
```css
.pill.sec{background:#fff;border:1px dashed var(--ink3);color:var(--ink2);font-weight:500;font-size:11.5px;padding:1px 9px;margin:0;border-radius:999px}
```

### 3.2 `src/helpers2.js`
- `secMark()` text is wrong for PROSPECT: these 23 entries were checked against the official PROSPECT summary page and the paper's abstract, not a third-party summary. Suggested, when the entry is a PROSPECT one: pill `L('ตรวจจากบทสรุป/abstract', 'summary + abstract only')`, title `L('ตรวจกับหน้าสรุปของ PROSPECT และ abstract ของบทความ ยังไม่ได้อ่านบทความฉบับเต็ม', 'Checked against the PROSPECT summary page and the paper abstract; full paper not read')`.
- Alternatives heading: `x.alt` also holds second-line options and optional adjuncts (dexmedetomidine, magnesium). Suggested: `T('ทางเลือก / ยาเสริม (ไม่เพิ่มในแผนอัตโนมัติ)', 'Alternatives and optional adjuncts (not added to the plan automatically)')`.
- Optional: `title="${esc(tx(RISK_NOTE))}"` on the surgical-risk pill (A14 second sentence).
- `consultAutoHTML` still prints "AHA/ACC 2024" (line 77).

### 3.3 `src/app.js`, `src/views.js`
- Expose on `window.AnesEMR.kb`: `RISK_SRC, RISK_NOTE, RISK_L, GRADE_L, SOURCES_PROSPECT`. (`tests/procs.test.js` reads the source files when they are missing, so it passes either way.)
- Sources list in `V.ref`: replace the sentence "PROSPECT — ESRA procedure-specific postoperative pain management (esraeurope.org/prospect)." with `SOURCES_PROSPECT.map(s => `<li>${esc(s)}</li>`).join('')`.

### 3.4 `src/data.js`, `src/data2.js`
- data2.js line 157 (C13, ex-preterm infant, "Right herniotomy"): `proc: 'inguinal'` → `proc: 'pedHernia'`. Harmless today (the case is "booked", so the text is guessed as `pedHernia`), wrong if the status changes.
- Mock plans with a TAP block: C9, laparoscopic hemicolectomy (data2.js line 147) — PROSPECT 2024 lists TAP as not recommended, ERAS 2025 recommends it; C1, laparoscopic cholecystectomy (data.js lines 120 and 124) — PROSPECT lists TAP as second-line for patients at high risk of pain. I suggest leaving both as the clinician's choice; the colorectal card now states the difference.
- data2.js line 193 text "PROSPECT hip fracture 2024" is still correct.

### 3.5 `src/lists.js` (agent E)
- `LISTS.postopPain`: **no new chip needed.** Every `pain` chip used exists today.
- New technique chips are in `kb-tech.js` (which overwrites `LISTS.techniques`), exact strings: `Dexmedetomidine infusion`, `Suprazygomatic maxillary nerve block`, `Palatal nerve block`, `Intraperitoneal local anesthetic`, `Intercostal nerve block`, `Rhomboid intercostal block`, `Axillary nerve block (shoulder)`, `IV magnesium infusion`, `Transversalis fascia plane block`, `Epidural morphine (single dose)`. The group label "Upper limb & neck blocks" became "Upper limb, head & neck blocks" (`บล็อกเส้นประสาทแขน ศีรษะ และคอ`); no chip was renamed or removed.

### 3.6 `src/kb-eras.js` (agent R)
- My categories point at exactly: `leBypass`, `crsHipec`, `vulvar`, `breastRecon`, `liverTx`, `neonatal`, `trauma`. Until they exist, `erasHTML` returns an empty string for those categories (no error).
- Six PROSPECT notes quote the ERAS side from report D: colorectal 2025 (D2), liver 2022 (D6), hip & knee 2020 (D9), lumbar fusion 2021 (D10), gynecologic oncology 2026 (D12), lung 2019 (D14). If R words any of these differently, the notes in `kb-prospect.js` should follow.

### 3.7 `src/helpers-cv.js` (agent CV)
- The CIED default uses `site`: `abd` and `spine` count as below the umbilicus. That now includes `herniaOther` (umbilical/epigastric), `traumaLap`, `crsHipec`, scoliosis surgery. Consider treating `abd`/`spine` as "unknown — ask".
- Tier changes that affect the cardiac pathway: hystLap low → int; gastrectomy and thoracotomy/lobectomy high → int.

## 4. User-visible changes (for the change log)

1. แก้คำแนะนำ PROSPECT ทั้ง 25 หัตถการให้ตรงกับฉบับล่าสุด และเพิ่มการผ่าตัดไส้ติ่ง / All 25 PROSPECT pain cards corrected against the current recommendations; appendicectomy added.
2. แก้ข้อผิดพลาดสำคัญ: complex spine ไม่แนะนำ ESP block, ผ่าตัดหัวใจใช้ NSAID ได้ (ไม่แนะนำ COX-2), ผ่าตัดตับแบบเปิดไม่แนะนำ intrathecal morphine, hip fracture ไม่แนะนำ PENG block, hallux valgus ไม่แนะนำ popliteal block / Serious fixes: no ESP block for complex spine, NSAIDs are recommended after sternotomy (COX-2 inhibitors are not), no intrathecal morphine for open liver resection, no PENG block for hip fracture, no popliteal block for hallux valgus.
3. เอา dexamethasone ออกจาก 11 หัตถการที่ PROSPECT ไม่ได้แนะนำ / Dexamethasone removed from the 11 procedures where PROSPECT does not recommend it.
4. ปุ่ม "ใช้คำแนะนำนี้ในแผน" เพิ่มเฉพาะทางเลือกแรก 1 ชุด ทางเลือกอื่นแสดงให้เลือกเอง / "Apply to plan" now adds one first-choice set only; alternatives are shown but not added.
5. ทุกการ์ดมีรายการ "ไม่แนะนำ", เอกสารอ้างอิงพร้อม DOI และปีของวารสาร / Every card has a "not recommended" list, the paper citation with DOI, and the journal year.
6. เมื่อ PROSPECT กับ ERAS Society ไม่ตรงกัน (เช่น TAP block ในผ่าตัดลำไส้ใหญ่ผ่านกล้อง) การ์ดบอกความต่างไว้ชัดเจน / Where PROSPECT and the ERAS Society disagree (e.g. TAP block for laparoscopic colorectal surgery) the card says so.
7. ระบบเดากลุ่มการผ่าตัดถูกต้องขึ้น: sleeve gastrectomy, ovarian cystectomy, hepatic/thyroid lobectomy, ankle fusion, scoliosis, breast free flap, elective/trauma laparotomy ไม่ถูกจัดผิดกลุ่มอีก / Procedure auto-detection fixed: sleeve gastrectomy, ovarian cystectomy, hepatic or thyroid lobectomy, ankle fusion, scoliosis, breast free flap, and elective or trauma laparotomy no longer land in the wrong pathway.
8. เพิ่มกลุ่มการผ่าตัด 15 กลุ่ม (เช่น ไส้ติ่ง, ถุงน้ำดีแบบเปิด, กระดูกสันหลังส่วนคอ, ต่อมลูกหมากแบบเปิด, breast reconstruction, HIPEC, liver transplant, trauma laparotomy) / 15 new procedure categories (appendicectomy, open cholecystectomy, cervical spine, open prostatectomy, breast reconstruction, HIPEC, liver transplantation, trauma laparotomy and others).
9. ระดับความเสี่ยงการผ่าตัดระบุที่มาเป็น ESC 2022 และแก้ 3 รายการ (laparoscopic hysterectomy และ lobectomy = ปานกลาง, pneumonectomy = สูง, gastrectomy = ปานกลาง) / Surgical risk tier is labelled ESC 2022; three tiers corrected (laparoscopic hysterectomy and lobectomy intermediate, pneumonectomy high, gastrectomy intermediate).
10. เพิ่มเทคนิค 10 รายการ (เช่น dexmedetomidine infusion, suprazygomatic maxillary nerve block, intercostal nerve block) / 10 new technique chips (dexmedetomidine infusion, suprazygomatic maxillary nerve block, intercostal nerve block and others).

## 5. Sources used
All content comes from the research reports; nothing was added from memory and no web research was done.
- `/home/claude/anes/research/C-prospect.md` (whole file): PROSPECT summary pages on esraeurope.org and the 27 papers in its section 7. The exact citations are in `SOURCES_PROSPECT`.
- `/home/claude/anes/research/A-cardiac-cied.md` items A14–A15: ESC 2022 guideline on non-cardiac surgery, Table 5 (as reported there), and the AHA/ACC 2026 two-category statement.
- `/home/claude/anes/research/D-eras.md` items D1–D2, D6, D9, D10, D12, D14 (ERAS side of the difference notes), D18–D23 (mapping bugs), D30–D37 (new categories and scope).

## 6. Keyword changes in `kb-procs.js` (for review)

`guessProc` still returns the first match in list order, but four very specific rows are tested first (`pre: 1`: traumaLap, liverTx, crsHipec, neonatal), because their texts usually name smaller procedures too. The dropdown keeps a by-specialty order.

From the reports: lapColorectal, gastrectomy, liver, inguinal, thyroid, breast, laminectomy, hystLap, cleftPalate, cystectomy, thoracotomy, spineFusion, headNeck, emergLap, amputation.

Extra fixes not in the reports (same kind of bug; each has a row in the test table):
- `lap.*` no longer matches "laparotomy" in `lapChole` and `hystLap` (the report fixed this only for `lapColorectal`).
- `openChole` also takes "laparotomy … cholecystectomy" (the emergency-laparotomy guideline excludes cholecystectomy); "possible open conversion" stays laparoscopic; a cholecystectomy named next to a Whipple, hepatectomy, gastrectomy, colectomy or esophagectomy no longer wins.
- `appendicectomy` sits before `emergLap` ("perforated appendicitis") and yields to hysterectomy / staging / debulking texts.
- "effusion", "infusion", "transfusion" no longer count as spinal "fusion"; "fusion L4-5" (level after the word) still does.
- A perforation needs a GI word to count as emergency laparotomy (tympanic membrane perforation did).
- "Sleeve lobectomy" is lung, not bariatric. "Craniotomy for tumor debulking" is craniotomy, not gynae-oncology. Frontal/temporal/parotid lobectomy is not lung.
- `\beus\b`: "uterus" and "calcaneus" no longer map to GI endoscopy.
- Spelling/wording variants now recognised: pancreatoduodenectomy, coronary artery bypass grafting, shoulder replacement, emergency laparotomy, endovascular AAA repair, aortofemoral bypass, radical retropubic prostatectomy, lumpectomy for breast cancer.
- Behaviour change to know: a bare "Hernia repair" and "Inguinal lymph node dissection" are no longer guessed as open inguinal hernia repair (no category; the user picks).

Display labels changed, keys unchanged (so the dropdown matches the new scope): `emergLap` "Emergency laparotomy (non-trauma)", `gastrectomy` "Gastrectomy (non-bariatric)", `inguinal` "Open inguinal hernia repair", `breast` "Major oncological breast surgery (mastectomy / axillary dissection)", `prostatectomy` "Radical prostatectomy (laparoscopic / robotic)", `cystectomy` Thai label now says radical cystectomy, `amputation` "Lower-limb amputation / other open limb revascularization". PROSPECT card labels follow the report (e.g. "Elective caesarean section (neuraxial)", "Lumbar laminectomy (1–2 levels)").

Seen but left alone (not in the reports): "Thymectomy via sternotomy" maps to cardiac surgery; any "endoscopic …" maps to GI endoscopy; "Excision of …" falls to minor superficial surgery; toe/finger amputation is high risk; emergency colectomy gets the elective colorectal card.
