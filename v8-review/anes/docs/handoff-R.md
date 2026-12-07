# Handoff — agent R (ERAS pathways)

Files changed (only these): `src/kb-eras.js` (rewritten), `tests/eras.test.js` (new). Written 12 Nov 2026.
Source of every clinical statement: research report `research/D-eras.md` (plus `research/C-prospect.md` items C2, C3, C8, C9, C12, C17, C19, C20, C21 for the "differs from PROSPECT" notes). No web research was done by this agent and nothing was added from memory.

Test results (last line of each run):
- `python3 build.py` → `Index.html 549 KB`
- `node tests/sweep.test.js` → `2/2 passed`
- `node tests/eras.test.js` → `75/75 passed`

## What the file now contains
- `ERAS_COMMON = { pre, intra, post }`, each an array of `{ id, l: L(th, en) }` — 24 items. Ids:
  `edu prehab smoke anemia nutri fast carb premed` · `short vent nmt fluid gdft temp ponv analg abx vte ng` · `oral mob cath glu audit`.
- `ERAS` — 23 entries: the 16 existing keys (unchanged names) + `leBypass`, `crsHipec`, `vulvar`, `breastRecon`, `liverTx`, `neonatal`, `trauma`. Every entry has `l` (label, still contains the year because the renderer prints only `l`), `y` (string), `x` (3–5 bilingual lines), `skip` (array, may be empty), `src`, `doi`, and where needed `note` and `sec: true`.
- `SOURCES_ERAS` — 43 plain-text citations, longest 264 characters; each ends with how it was read (full text / abstract only / secondary / not read).
- Two helper constants: `ERAS_SKIP_EMERG`, `ERAS_SKIP_NEONATE` (shared skip lists).
- `doi` holds ONE DOI: that of the first document named in `src` (for multi-part guidelines, Part 1; for cardiac, the 2024 consensus). All DOIs of all parts are in `SOURCES_ERAS`.

## (1) Report items applied
- **D1–D17** (all 16 existing entries): labels/years, corrected `x` lines taken from the report's ready-to-use lines (99 of the report's lines are used verbatim; the rest differ only as listed under "Deliberate small changes").
  - D1 colorectal label `ERAS colorectal (2025)`; D2 lines replaced.
  - D3 emergency laparotomy lines replaced; scope note.
  - D4 gastrectomy `(2014)` + lines; D5 pancreas lines; D6 liver lines; D7 esophagectomy lines (NG decompression is recommended → common NG item hidden).
  - D8 bariatric (no "ramped", antiemetics from 3 classes, lean body weight, no routine carbohydrate loading); D9 hip/knee (LIA knee only, no stand-alone dexamethasone, addendum on warming in the note); D10 spine (tranexamic acid, ketamine/ESP removed; day 0 mobilisation).
  - D11 cesarean `(2025 update)` + lines; D12 gyn `ERAS gynecologic oncology (2026 update)` + lines + cervical-cancer scope note; D13 cystectomy `(2013)`, alvimopan removed, Thai = English; D14 lung (ESP removed); D15 head & neck (vasopressor/tracheostomy lines removed); D16 `ERAS/SVS open aortic surgery (2022)` + lines; D17 `ERAS cardiac surgery (2019; joint consensus 2024)` + lines.
- **D24–D29** (`ERAS_COMMON`): D24 carbohydrate drink optional / not for emergencies / diabetes caveat; D25 anemia wording; D26 goal-directed therapy only for high-risk cases; D27 explicit PONV rule; D28 quantitative neuromuscular monitoring (TOF ratio ≥ 0.9) and ventilation numbers; D29 NG/drain exceptions and glucose target. The report's optional premedication wording (end of section 3) is applied too.
- **D30–D36**: seven new entries with exactly the requested keys.
- `sec: true` on entries the report could read only from an abstract or a secondary review: `gastrectomy`, `pancreas`, `cesarean`, `cystectomy`, `headNeck`, `liverTx`, `neonatal` (neonatal: the 2020 guideline was read in full, the 2024 one only as an abstract — marked and explained in its note).

### Notes written (`note`)
- PROSPECT differences, stated as differences between the two bodies: `colorectal` (TAP block — C2; open surgery epidural strength — C3), `liver` (C19), `hipKnee` (C8, C9), `spine` (C12), `gyn` (C17), `lung` (C20, C21).
- Scope limits: `emergLap`, `spine`, `gyn` (cervical cancer / minimally invasive surgery), `headNeck`, `leBypass`, `breastRecon`, `neonatal`, `trauma`.
- What was not verified: `colorectal` (2026 corrigendum not read), `gastrectomy`, `pancreas`, `cesarean`, `cystectomy`, `headNeck`, `vulvar`, `liverTx`, `neonatal`, `trauma` (paper 3 not read).
- `cardiac`: 2019 guideline + 2024 consensus, clear-liquid difference (2 h vs 2–4 h).

### Skip lists (which common items each card hides, and why)
Basis: **R** = the report says the item is not recommended / an exception for that pathway; **O** = the pathway's own line (from the report) gives a different rule on the same topic, so the generic line would contradict it; **S** = cannot apply because of what the pathway is (emergency surgery, neonates) — this last group is my inference, not a report statement; delete the ids if you disagree.

| Key | skip | Basis |
|---|---|---|
| colorectal | fluid, gdft | O/R (D26: slightly positive balance; routine goal-directed therapy not required) |
| emergLap | carb, ng · prehab, smoke, anemia, fast | R (D3, D24, D29) · S |
| pancreas | ng | R (D29: drains are placed and removed early) |
| liver | fluid, glu | O (low CVP; glucose < 8.3 mmol/L instead of > 180 mg/dL) |
| esophagectomy | ng, vent | R (D7) · O (own two-lung / one-lung numbers) |
| bariatric | carb, ponv | R (D8d) · O (antiemetics from 3 classes) |
| hipKnee | carb, cath | R (D9d) · O (no routine urinary catheter) |
| spine | carb, prehab, gdft, cath | R (D10d, D26) · O (no routine urinary catheter) |
| cesarean | ponv | O (dual antiemetics for all) |
| gyn | ponv | O (> 2 agents) |
| cystectomy | ng | O (2013 text: early NG removal) |
| lung | vent, ng, cath | O (one-lung ventilation; chest drain rule; no routine urinary catheter) |
| vascular | carb | O (D16: non-diabetics only) |
| cardiac | temp | O (bypass-specific temperature limits) |
| crsHipec | temp | O (hypothermia during CRS, hyperthermia during HIPEC) |
| liverTx | ng | O ("may be omitted" is weaker than "avoid") |
| trauma | prehab, smoke, anemia, fast, carb · fluid | S · O (resuscitation / massive transfusion line) |
| neonatal | everything except edu, analg, audit | S (the common list comes from adult guidelines) |
| gastrectomy, headNeck, leBypass, vulvar, breastRecon | — | |

### Deliberate small changes to the report's ready-to-use lines
- Four common lines are split so that half of a line can be hidden: D24 → `fast` + `carb`; D26 → `fluid` + `gdft`; D28 line 1 → `short` + `vent`; the old "antibiotics; VTE prophylaxis" line → `abx` + `vte`. Wording is the report's, cut at the semicolon ("not universal" / "not routinely for every case" added from the D24/D26 headings).
- `emergLap` glucose line: added "(about 140–180 mg/dL)" after "7.7–10 mmol/L" (same range, stated in D29; Thai users read mg/dL).
- English spelling made American like the rest of the app (mobilize, minimize, favoring, "operating room"). Thai: "ก่อนระงับความรู้สึก" instead of "ก่อนดมยา"; "หลังตัดต่อ rectum"; `gyn` Thai PEEP now carries "cmH2O" like the English; the neonatal antibiotic line is worded differently from the common one.

## (2) Report items NOT applied, and why
- **D18–D23** (procedure → pathway mapping bugs): in `src/kb-procs.js`, owned by agent P. See requests below.
- **D12, "for the medication module"** (ERAS gyn-onc 2026: hold GLP-1 receptor agonist on the day of surgery if daily, one week if weekly, restart POD 1): belongs to `src/kb-drugs.js` (agent M). Not put on the ERAS card because the Thai default for GLP-1 is decided in the medication module.
- **D2 "other 2025 points"** — quadratus lumborum block not recommended; no specific prehabilitation regimen: the report lists them as background, not as card lines; left out to keep the card to five lines. Glucose, TOF and carbohydrate points are covered by the common items.
- **D15 "show vasopressor/tracheostomy as local practice"**: the lines are removed (the ERAS card has no place for non-ERAS lines); the note says why.
- **D34 secondary-only items** (no thoracic epidural, goal-directed fluids, thromboelastography-guided thromboprophylaxis in liver transplantation): kept out of `x`; given in the note, marked "not confirmed in the guideline text".
- **D37**: nothing to add (no ERAS Society guideline for those procedures).
- **Section 6 (could not verify)**: no intrathecal morphine dose is shown anywhere in this file; the colorectal corrigendum and the cesarean corrigendum are named as "not read".
- **D8(a)** was applied ("ramped positioning" removed) although the report's confidence is medium (tables of the bariatric guideline were not readable).
- **Doubts left as they were (not covered by the report, so behaviour unchanged):**
  - "Avoid routine NG tubes and drains" still shows on `cardiac`, `headNeck`, `breastRecon` (drains are usual there in practice). Add `'ng'` to their `skip` if you agree.
  - "Early oral intake" still shows on `esophagectomy` and `headNeck`; the report did not check the feeding items of those guidelines.
  - Ventilation / neuromuscular-monitoring common items still show on `cesarean` (they apply only under general anesthesia).

## (3) Requests for files I do not own

### `src/kb-procs.js` (agent P) — point procedures at the new keys
Use exactly these `eras:` values (the keys exist now; `tests/eras.test.js` fails if a row points at a key that does not exist):
- lower-extremity bypass row → `eras: 'leBypass'` (not on `amputation`; report D30)
- cytoreductive surgery ± HIPEC row → `eras: 'crsHipec'` (D31)
- vulvar / vaginal surgery row → `eras: 'vulvar'` (the ERAS key is `vulvar`, even if the procedure key is `vulvarVaginal`; D32)
- breast reconstruction row → `eras: 'breastRecon'` (not on `breast` / `breastMinor`; D33)
- liver transplantation row → `eras: 'liverTx'` (D34)
- neonatal surgery row, if one is added → `eras: 'neonatal'`; `pedHernia` must stay without `eras` (D35)
- trauma laparotomy row, if one is added → `eras: 'trauma'` (D36)
- D18–D23 regex fixes as written in the report (sleeve gastrectomy → `bariatric`; "cystectomy" only when radical; hepatic/thyroid lobectomy not → `lung`; non-lumbar fusion and scoliosis not → `spine`; breast free flap not → `headNeck`; elective/trauma "exploratory laparotomy" not → `emergLap`).
- The six "differs from PROSPECT" notes assume the PROSPECT entries are corrected as report C says (C2, C3, C8, C9, C12, C17, C19, C20, C21). If one of those was not applied, tell the coordinator so the matching sentence in `kb-eras.js` can be adjusted.

### `src/styles.css` + `src/helpers2.js` (coordinator) — the "secondary source" mark is drawn wrongly inside forms
`secMark()` uses `class="pill sec"`. `sec` is also the class of form sections, so `.form .sec{border:0;border-radius:0;margin:0;padding:22px 0;…}` (styles.css line 187) and the mobile rule `.form .sec{padding:18px 0}` (line 477) apply to the pill: it is drawn 64 px tall with square corners (measured: 101 × 64 px in English, 67 × 64 px in Thai). Fix by renaming the class, in both places:
- helpers2.js `secMark`: `class="pill sec"` → `class="pill srcmark"`
- styles.css line 378: `.pill.sec{…}` → `.pill.srcmark{background:#fff;border:1px dashed var(--ink3);color:var(--ink2);font-weight:500;font-size:11.5px}`

(`tests/eras.test.js` does not depend on the class name.)
Suggested tooltip text, because for ERAS the mark also covers "guideline abstract only":
`T('อ้างอิงจากบทคัดย่อหรือบทสรุปทุติยภูมิ ยังไม่ได้ตรวจกับเอกสารฉบับเต็ม', 'Based on an abstract or a secondary summary; not checked against the full text')`.

### `src/views.js` and `src/app.js` (coordinator) — sources
- Reference page (`V.ref`, the "Sources" list): replace the generic line "ERAS® Society procedure-specific guidelines (erassociety.org)" with the list, e.g. `${SOURCES_ERAS.map(s => `<li>${esc(s)}</li>`).join('')}` (43 lines — a collapsed `<details>` may be kinder).
- `window.AnesEMR.kb` (bottom of app.js): add `SOURCES_ERAS` so tests can read it from the page (my test currently evaluates `src/kb-eras.js` directly to read it).

### `src/helpers2.js` (coordinator) — nothing required
The renderer already handles `skip`, `note`, `sec`, `src`, `doi`. Two things to know: (a) list items and notes are inserted as HTML without escaping; my strings contain "<" and ">" only before a space or digit (safe), and the test fails if any string could be parsed as a tag or entity; (b) every card keeps at least one item in each of the three common columns, so no column is empty.

### `src/kb-drugs.js` (agent M) — optional
ERAS gyn-onc 2026 position on GLP-1 receptor agonists (see D12) could be shown as "other guidance" on the GLP-1 rows.

### `src/data*.js` (coordinator) — nothing required
Mock case C9 (laparoscopic right hemicolectomy) has a TAP block in its plan: that agrees with ERAS 2025; the PROSPECT difference is explained in the note on the ERAS card.

## (4) User-visible changes (for the change log)
- The colorectal ERAS card now follows the 2025 guideline: TAP block (no epidural) for keyhole surgery, NSAID caution after rectal surgery, updated fluid and bowel-preparation advice.
- Labels and years corrected: cesarean → 2025 update, gynecologic oncology → 2026 update, cardiac → 2019 guideline plus 2024 consensus; gastrectomy (2014) and cystectomy (2013) now show their year and say that they are old.
- Lines that the guidelines do not contain were removed: tranexamic acid (spine), alvimopan (cystectomy), "ramped position" (bariatric), ESP block (lung), vasopressor and tracheostomy lines (head & neck); local infiltration analgesia is now stated for knee only.
- The gynecology card no longer says "minimally invasive when feasible" for everyone: it names the cervical-cancer exception.
- The shared ERAS list was corrected: carbohydrate drink is optional (not in emergencies, caution in diabetes); goal-directed fluid therapy only for high-risk cases; an explicit PONV rule; quantitative neuromuscular monitoring (TOF ratio ≥ 0.9); ventilation 6–8 mL/kg; treat glucose above 180 mg/dL.
- Each card hides shared items that do not apply to that operation (for example no carbohydrate drink for emergency laparotomy, bariatric, hip/knee and spine surgery; no "avoid NG tube" for esophagectomy).
- Seven new ERAS pathways: lower-extremity bypass, cytoreductive surgery ± HIPEC, vulvar and vaginal surgery, breast reconstruction, liver transplantation, neonatal surgery, trauma (ERATIC).
- Every card shows its source (citation and DOI). Cards that could be checked only from an abstract or a secondary review carry a "secondary source" mark: gastrectomy, pancreas, cesarean, cystectomy, head & neck, liver transplantation, neonatal.
- Notes on the cards state scope limits and where PROSPECT gives different advice (colorectal, liver, hip/knee, spine, lung, gynecology).
- Emergency laparotomy card: rapid-sequence induction doses, ventilation settings, neuromuscular monitoring and glucose range added; it now says it does not cover trauma, vascular emergencies, appendectomy or cholecystectomy.

## (5) Sources actually used
All through report D (I opened no source myself); the report's read status is repeated at the end of each line of `SOURCES_ERAS`.
- ERAS Society guidelines: colorectal 2025 (+ corrigendum, not read); emergency laparotomy parts 1–3 (2021–2023); gastrectomy 2014 (abstract); pancreatoduodenectomy 2019 (abstract); liver 2022; esophagectomy 2019; bariatric 2021; hip & knee 2020 + addendum; lumbar fusion 2021; cesarean 2025 parts 1–3 (abstracts) and 2018–2019 (abstracts); gynecologic oncology 2026; cystectomy 2013 (abstract); lung 2019; head & neck 2017 (abstract); open aortic 2022; cardiac 2019 and joint consensus 2024; lower-extremity bypass 2023; CRS ± HIPEC 2020 parts I–II; vulvar/vaginal 2020 (in part); breast reconstruction 2017; liver transplantation 2022 (abstract); neonatal intestinal 2020 and neonatal perioperative care 2024 (abstract); ERATIC 2025 papers 1–2 (paper 3 not read); LMIC abdominal/pelvic 2022.
- Secondary: BJA 2026 cross-guideline review; Perioper Med 2025 Society overview; reviews for gastrectomy, pancreas, liver transplantation, cystectomy, head & neck, lung; ObG Project summary of the 2025 cesarean update.
- PROSPECT positions quoted in notes: report C items C2, C3, C8, C9, C12, C17, C19, C20, C21 (their citations belong in agent P's source list).

## Tests (`tests/eras.test.js`, 75 checks)
Keys (16 old + 7 new, no others); bundle built from current source; shape of every entry and of `ERAS_COMMON`; skip ids valid; bilingual text, drug-name parity between Thai and English; one regression check per correction (D1–D17, D24–D29), labels of D30–D36, `sec` set; `SOURCES_ERAS` (≤ 300 characters, every entry DOI cited); identifier naming; every procedure row points at an existing ERAS key; rendering of case C9 (pre-op tab, section "plan") in Thai and English — card present, own lines, note, shown and hidden common items; rendering of all 23 pathways in both languages. It prints one `INFO` line listing ERAS keys that no procedure row uses yet (the seven new keys, until agent P's mappings are merged).
