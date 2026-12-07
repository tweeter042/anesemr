# C. PROSPECT

Reviewed 12 Nov 2026. Scope: `BASIC` / `DEXA` / `RESCUE` and the `PROSPECT` table (src/kb.js 360–391), `PROCS` mapping (276–327), technique chips (`TECH_GROUPS` kb.js 55–64, `LISTS.postopPain` lists.js 37). No project file was changed.

**How each item was verified.** "Site" = PROSPECT web page or its summary PDF on esraeurope.org, opened in this session. "Paper" = the journal article (according to PubMed: abstract, or PMC full text where free), opened in this session. DOIs are in section 7. Web pages were read through a fetch tool that summarises, so every important point was cross-checked against a second source where one existed; confidence is stated per item.

**One behaviour that drives many corrections.** `ACTS.applyProspect` (helpers2.js 124–131) adds *every* chip in `tech[]` and `pain[]` to the plan. So `tech[]` must be one coherent first-choice set. Alternatives ("A or B") belong in the text, not in `tech[]` (see C27).

Priority tags: **P1** = contradicts PROSPECT, **P2** = outdated or incomplete, **P3** = wording/cosmetic.

---

## 1. Current PROSPECT procedure list (procedure | year of latest recommendation | URL)

The listing page (https://esraeurope.org/prospect/) shows 27 procedures. The year in the site label is the review/search year; the paper is usually published 1–3 years later. The app uses the publication year, which is fine (see C28). The site carries a banner saying recommendations are being updated.

| # | Procedure (site label) | Site year | Latest paper | App key (app year) | Summary page |
|---|---|---|---|---|---|
| 1 | Total Shoulder Arthroplasty ("New") | 2026 | Mrazek, Anaesthesia 2026 (online 22 Oct 2026) | `tsa` (2026) | https://esraeurope.org/prospect/procedures/total-shoulder-arthroplasty-2026/summary-recommendations-43/ |
| 2 | Oncological Breast Surgery ("New") | 2024 | Desai, Anaesthesia 2026;81:1710–1730 | `breast` (2026) | https://esraeurope.org/prospect/procedures/oncological-breast-surgery-2024/summary-recommendations-42/ |
| 3 | Total Hip Arthroplasty ("New") | 2024 | Carella, Anaesthesia 2026 (online 20 Jul 2026) | `tha` (2026) | https://esraeurope.org/prospect/procedures/total-hip-arthroplasty-2024/summary-recommendations-41/ |
| 4 | Appendicectomy | 2022 | Freys, Eur J Anaesthesiol 2024;41:174–187 | **missing** | https://esraeurope.org/prospect/procedures/appendicectomy-2022/summary-recommendations-31/ |
| 5 | Caesarean Section | 2024 | Crowe, Anaesthesia 2026;81:819–839 | `cesarean` (2026) | https://esraeurope.org/prospect/procedures/caesarean-section-2024/summary-recommendations-40/ |
| 6 | Cleft Palate Surgery | 2023 | Suleiman, Reg Anesth Pain Med 2024;49:635–641 (online Dec 2023) | `cleftPalate` (2023) | https://esraeurope.org/prospect/procedures/cleft-palate-surgery-2023/summary-recommendations-30/ |
| 7 | Complex Spine Surgery | 2020 | Waelkens, Eur J Anaesthesiol 2021;38:985–994 | `complexSpine` (2021) | https://esraeurope.org/prospect/procedures/complex-spine-surgery-2020/summary-recommendations-22/ |
| 8 | Craniotomy | 2021 | Mestdagh, Eur J Anaesthesiol 2023;40:747–757 | `craniotomy` (2023) | https://esraeurope.org/prospect/procedures/craniotomy-2021/summary-recommendations-28/ |
| 9 | Haemorrhoidectomy | 2022 | Bikfalvi, Eur J Anaesthesiol Intensive Care 2023;2(3):e0023 | `hemorrhoid` (2023) | https://esraeurope.org/prospect/procedures/haemorrhoidectomy-2022/summary-recommendations-27/ |
| 10 | Hallux Valgus Repair Surgery | 2024 | Wust, Eur J Anaesthesiol 2026;43:11–18 (online Oct 2025) | `hallux` (2025) | https://esraeurope.org/prospect/procedures/new-hallux-valgus-repair-surgery/summary-recommendations-38/ |
| 11 | Hip Fracture Repair Surgery | 2021 | Pissens, Acta Anaesthesiol Belg 2024;75:15–31 | `hipFracture` (2024) | https://esraeurope.org/prospect/procedures/new-hip-fracture-repair-surgery-2021/summary-recommendations-33/ |
| 12 | Inguinal Hernia Repair (open) | 2019 | Coppens, Acta Anaesthesiol Belg 2020;71:45–56 | `inguinal` (2020) | https://esraeurope.org/prospect/procedures/inguinal-hernia-repair-2019/summary-recommendations-17/ |
| 13 | Laminectomy | 2020 | Peene, Eur Spine J 2021;30:2925–2935 (online Nov 2020) | `laminectomy` (2020) | https://esraeurope.org/prospect/procedures/laminectomy-2020/summary-recommendations-19/ |
| 14 | Laparoscopic Cholecystectomy | 2022 | Bourgeois, Eur J Anaesthesiol 2024;41:841–855 | `lapChole` (2024) | https://esraeurope.org/prospect/procedures/laparoscopic-cholecystectomy-2022/summary-recommendations-36/ |
| 15 | Laparoscopic Colorectal Surgery | 2022 | Lirk, Eur J Anaesthesiol 2024;41:161–173 | `lapColorectal` (2024) | https://esraeurope.org/prospect/procedures/laparoscopic-colorectal-surgery-2022/summary-recommendations-32/ |
| 16 | Laparoscopic Hysterectomy | 2018 | Lirk, Reg Anesth Pain Med 2019;44:425–436 (site literature update Jan 2020: no change) | `lapHyst` (2019) | https://esraeurope.org/prospect/procedures/laparoscopic-hysterectomy-2018/summary-recommendations-10/ |
| 17 | Laparoscopic Sleeve Gastrectomy | 2024 | Debel, Eur J Anaesthesiol 2026;43:19–33 (online Oct 2025) | `lapSleeve` (2025) | https://esraeurope.org/prospect/procedures/new-laparoscopic-sleeve-gastrectomy/summary-recommendations-37/ |
| 18 | Open Colorectal Surgery | 2022 | Uten, Eur J Anaesthesiol 2024;41:363–366 | `openColorectal` (2024) | https://esraeurope.org/prospect/procedures/open-colorectal-surgery-2022/summary-recommendations-34/ |
| 19 | Open Liver Resection | 2019 | Dieu, Reg Anesth Pain Med 2021;46:433–445 | `openLiver` (2021) | https://esraeurope.org/prospect/procedures/open-liver-resection-2019/summary-recommendations-21/ |
| 20 | Open Thoracotomy | 2024 | Lemoine, Anaesthesia 2026;81:541–555 (title says "2025") | `thoracotomy` (2025) | https://esraeurope.org/prospect/procedures/new-open-thoracotomy/summary-recommendations-39/ |
| 21 | Prostatectomy (open + laparoscopic/robotic) | 2020 | Lemoine, Anaesth Crit Care Pain Med 2021;40:100922 | `radProstate` (2021) | https://esraeurope.org/prospect/procedures/prostatectomy-2020/summary-recommendations-25/ |
| 22 | Rotator Cuff Repair Surgery | 2019 | Toma, Anaesthesia 2019;74:1320–1331 | `rotatorCuff` (2019) | https://esraeurope.org/prospect/procedures/rotator-cuff-repair-surgery-2019/summary-recommendations-13/ |
| 23 | Sternotomy (cardiac surgery) | 2020 | Maeßen, Eur J Anaesthesiol 2023;40:758–768 | `sternotomy` (2023) | https://esraeurope.org/prospect/procedures/sternotomy-2020/summary-recommendations-29/ |
| 24 | Tonsillectomy | 2019 | Aldamluji, Anaesthesia 2021;76:947–961 (online Nov 2020) | `tonsil` (2021) | https://esraeurope.org/prospect/procedures/tonsillectomy-2019/summary-recommendations-18/ |
| 25 | Total Knee Arthroplasty | 2020 | Lavand'homme, Eur J Anaesthesiol 2022;39:743–757 | `tka` (2022) | https://esraeurope.org/prospect/procedures/total-knee-arthroplasty-2020/summary-recommendations-26/ |
| 26 | Vaginal Delivery with Perineal Tears or Episiotomy | 2023 | Luxey, Reg Anesth Pain Med 2025;50:503–513 | **missing** | https://esraeurope.org/prospect/procedures/vaginal-delivery-with-perineal-tears-or-episiotomy-2023/summary-recommendations-35/ |
| 27 | Video-Assisted Thoracoscopic Surgery | 2021 | Feray, Anaesthesia 2022;77:311–325 | `vats` (2022) | https://esraeurope.org/prospect/procedures/video-assisted-thoracoscopic-surgery-2021/summary-recommendations-24/ |

Not on the current list (old pages only): Abdominal Hysterectomy 2006, Herniorraphy 2004, Thoracotomy 2015 (the last two are labelled archived on the site).

No PROSPECT guideline exists (site list + PubMed searches 2019–Nov 2026): thyroidectomy, nephrectomy, ACL reconstruction, ankle fracture, breast reconstruction/augmentation. Robotic prostatectomy is covered inside Prostatectomy 2021. Scoliosis surgery (any age) is covered inside Complex Spine 2021; there is no separate paediatric spinal-fusion guideline.

---

## 2. Corrections to existing entries

Ready-to-paste lines use two new shared constants (define next to `BASIC`; see C29):

```js
const BASIC_NSAID = L('Paracetamol + NSAID ถ้าไม่มีข้อห้าม (ก่อนหรือระหว่างผ่าตัด ต่อเนื่องหลังผ่าตัด)', 'Paracetamol + NSAID unless contraindicated (pre/intra-op, continued post-op)');
const BASIC_COLON = L('Paracetamol ทุกราย + NSAID/COX-2 inhibitor เฉพาะผ่าตัด colon (ผ่าตัด rectum ไม่แนะนำ — กังวล anastomotic leak)', 'Paracetamol for all + NSAID/COX-2 inhibitor for colonic surgery only (not rectal surgery — anastomotic-leak concern)');
```

### C1 `lapChole` — P2
- Wrong: the `not` line lists TAP/ESP as "not recommended". PROSPECT lists them as *second-line* for patients at high risk of pain. The real not-recommended list is missing. Intraperitoneal LA is an accepted alternative to port-site infiltration (do not combine).
```js
lapChole: PR('Laparoscopic cholecystectomy', 2024, [BASIC, DEXA,
  L('Port-site infiltration ด้วย long-acting LA (ควรทำก่อนลงแผล) หรือ intraperitoneal LA instillation — เลือกอย่างเดียว ไม่ทำร่วมกัน (เสี่ยง LAST)', 'Port-site infiltration with long-acting LA (ideally pre-incision) or intraperitoneal LA instillation — one, not both (LAST risk)'),
  L('Second-line เฉพาะผู้ที่คาดว่าปวดมาก (ปวดเรื้อรัง, ใช้ opioid ประจำ, ผ่าตัดซ้ำ): ESP block หรือ TAP block', 'Second-line only for high pain risk (chronic pain, chronic opioid use, redo surgery): ESP or TAP block'),
  L('ศัลยกรรม: 3-port, pneumoperitoneum < 12 mmHg, นำถุงน้ำดีออกทาง umbilical port, ล้าง saline และดูดลมออกให้หมด', 'Surgical: three-port, pneumoperitoneum < 12 mmHg, umbilical-port extraction, saline irrigation and aspiration of residual gas'),
  RESCUE],
  ['Wound infiltration / wound catheter'], ['Oral analgesics', 'IV analgesics (as needed)'],
  [L('IV lidocaine, IV ketamine, IV dexmedetomidine, gabapentinoids (ผลข้างเคียง)', 'IV lidocaine, IV ketamine, IV dexmedetomidine, gabapentinoids (side effects)'),
   L('Spinal/epidural, paravertebral block', 'Spinal or epidural anaesthesia, paravertebral block'),
   L('Quadratus lumborum block, rectus sheath block (หลักฐานไม่พอ)', 'Quadratus lumborum and rectus sheath blocks (insufficient evidence)'),
   L('Opioid-free anesthesia; single-port/mini-port; ใส่ drain เป็นกิจวัตร', 'Opioid-free anaesthesia; single-port or mini-port techniques; routine drains')]),
```
- Source: Site (summary page, 2022 label) + Paper abstract (Bourgeois 2024, PMID 39129451). Confidence: high.

### C2 `lapColorectal` — P1
- Wrong: (a) TAP block is shown as recommended and is the applied chip; PROSPECT 2024 lists truncal blocks as *not recommended* (inconsistent evidence). (b) `DEXA` is not a PROSPECT recommendation here (not mentioned on the page, the PDF or the abstract). (c) NSAID/COX-2 is recommended for colonic surgery only; rectal surgery gets paracetamol alone. (d) IV lidocaine and intrathecal morphine: no consensus.
```js
lapColorectal: PR('Laparoscopic colorectal surgery', 2024, [BASIC_COLON,
  L('Port-site (wound) infiltration เป็น first-line', 'Port-site (wound) infiltration as first-line'),
  L('IV lidocaine: ไม่มี consensus — พิจารณาได้เมื่อให้ basic analgesia ไม่ได้', 'IV lidocaine: no consensus — may be considered when basic analgesia cannot be given'),
  L('Intrathecal morphine: ไม่มี consensus (PROSPECT ไม่ให้คำแนะนำ)', 'Intrathecal morphine: no consensus (no PROSPECT recommendation)'),
  RESCUE],
  ['Wound infiltration / wound catheter'], ['Oral analgesics', 'IV analgesics (as needed)'],
  [L('Epidural analgesia', 'Epidural analgesia'),
   L('Truncal blocks เช่น TAP block (หลักฐานไม่สอดคล้องกัน)', 'Truncal blocks such as TAP (inconsistent evidence)'),
   L('Intraperitoneal LA (ใช้ได้เฉพาะเมื่อให้ basic analgesia/IV lidocaine ไม่ได้)', 'Intraperitoneal LA (only if basic analgesia or IV lidocaine cannot be given)'),
   L('Deep neuromuscular blockade เพื่อลดปวด', 'Deep neuromuscular blockade for analgesia')]),
```
- Source: Site (summary page + English summary PDF) + Paper abstract (Lirk 2024, PMID 38298101). Confidence: high (full text not accessible; page, PDF and abstract agree).
- Side effect: the ERAS colorectal card in the app says "spinal/TAP/IV lidocaine" for laparoscopic surgery. The two societies differ; that is real, not an app error (ERAS not checked here).

### C3 `openColorectal` — P2
- Wrong: `DEXA` is not part of the PROSPECT recommendation (not mentioned). NSAID/COX-2 for colonic surgery only. Alternatives when epidural is not feasible are incomplete: IV lidocaine, pre-operative bilateral TAP block, or continuous pre-peritoneal infusion. Safety rule missing: never two local-anaesthetic routes at once.
```js
openColorectal: PR('Open colorectal surgery', 2024, [BASIC_COLON,
  L('First-line: continuous thoracic epidural analgesia', 'First-line: continuous thoracic epidural analgesia'),
  L('ถ้าทำ epidural ไม่ได้: IV lidocaine หรือ bilateral TAP block ก่อนผ่าตัด หรือ continuous pre-peritoneal wound infusion', 'If epidural is not feasible: IV lidocaine, or pre-operative bilateral TAP block, or continuous pre-peritoneal wound infusion'),
  L('ห้ามให้ local anesthetic สองทางพร้อมกัน (เช่น IV lidocaine + block หรือ wound infusion)', 'Never give local anaesthetic by two routes at once (e.g. IV lidocaine with a block or wound infusion)'),
  RESCUE],
  ['Epidural analgesia'], ['Epidural analgesia', 'IV analgesics (as needed)'],
  [L('Pregabalin, duloxetine, dexmedetomidine (หลักฐานไม่พอ)', 'Pregabalin, duloxetine, dexmedetomidine (insufficient evidence)'),
   L('ESP block, bilateral rectus sheath block (หลักฐานไม่พอ)', 'ESP block, bilateral rectus sheath block (insufficient evidence)')]),
```
- Source: Site (summary page) + Paper abstract (Uten 2024, PMID 38420876). Confidence: high.

### C4 `lapSleeve` — P2
- Outdated: the 2025 update adds bilateral TAP block (ultrasound- or laparoscopic-guided) to port-site infiltration. Gabapentinoids are no longer advised. `not` list is empty.
```js
lapSleeve: PR('Laparoscopic sleeve gastrectomy', 2025, [BASIC, DEXA,
  L('Bilateral TAP block (ultrasound-guided หรือ laparoscopic-guided)', 'Bilateral TAP block (ultrasound- or laparoscopic-guided)'),
  L('Port-site infiltration ก่อนลงแผล (ใช้ร่วมกับ TAP ได้ — ระวังขนาด LA รวม)', 'Pre-incisional port-site infiltration (may be combined with TAP — watch the total LA dose)'),
  RESCUE],
  ['Transversus abdominis plane block', 'Wound infiltration / wound catheter'], ['Oral analgesics', 'IV analgesics (as needed)', 'Peripheral nerve block (single)'],
  [L('Gabapentinoids (ไม่แนะนำแล้ว — ผลข้างเคียง)', 'Gabapentinoids (no longer advised — side effects)'),
   L('IV ketamine, IV lidocaine, IV magnesium, dexmedetomidine, opioid-free anesthesia', 'IV ketamine, IV lidocaine, IV magnesium, dexmedetomidine, opioid-free anaesthesia'),
   L('ESP block, quadratus lumborum block, intraperitoneal LA', 'ESP block, quadratus lumborum block, intraperitoneal LA')]),
```
- Source: Site (summary page) + Paper abstract (Debel 2025, PMID 41078236). Confidence: high.
- Note: this card also shows for gastric bypass (PROCS `bariatric`); PROSPECT studied sleeve gastrectomy only.

### C5 `inguinal` — P3
- Mostly correct. Missing: TAP block as an accepted block, field block as sole anaesthetic or adjunct to GA, mesh repair, and the not-recommended list. Scope is open repair (laparoscopic TEP/TAPP is not covered).
```js
inguinal: PR('Open inguinal hernia repair', 2020, [BASIC, DEXA,
  L('Wound infiltration และ/หรือ ilioinguinal/iliohypogastric block หรือ TAP block', 'LA wound infiltration and/or ilioinguinal/iliohypogastric block or TAP block'),
  L('Field block ± wound infiltration ใช้เป็นวิธีระงับความรู้สึกหลัก หรือเสริม GA', 'Field block ± wound infiltration as the sole anaesthetic or as an adjunct to GA'),
  L('ศัลยกรรม: mesh repair', 'Surgical: mesh rather than non-mesh repair'),
  RESCUE],
  ['Ilioinguinal/iliohypogastric block', 'Wound infiltration / wound catheter'], ['Oral analgesics', 'Peripheral nerve block (single)'],
  [L('Gabapentinoids (หลักฐานไม่สอดคล้องกัน), clonidine', 'Gabapentinoids (inconsistent evidence), clonidine'),
   L('Epidural analgesia, paravertebral block (ได้ผลแต่ invasive)', 'Epidural analgesia, paravertebral block (effective but invasive)'),
   L('IV lidocaine infusion; สารเสริมใน wound infiltration; TENS', 'IV lidocaine infusion; adjuncts to wound infiltration; TENS')]),
```
- Source: Site (summary page, pre-/intra-operative page, English summary PDF, publication page). Paper not opened (journal not in PubMed). Confidence: moderate–high.

### C6 `hemorrhoid` — P1
- Wrong: perianal LA infiltration is shown as an alternative; the 2023 update withdrew it (lack of evidence). Missing: single-dose IV dexamethasone (systemic steroid is recommended), topical diltiazem / sucralfate / GTN, botulinum toxin. Oral metronidazole is no longer recommended (topical is).
```js
hemorrhoid: PR('Haemorrhoidectomy', 2023, [BASIC,
  L('Dexamethasone IV ครั้งเดียว (0.1–0.2 mg/kg อาจช่วยลดปวดเพิ่ม)', 'Single dose IV dexamethasone (0.1–0.2 mg/kg may add analgesia)'),
  L('Bilateral pudendal nerve block (ระวัง nerve injury โดยเฉพาะ blind technique)', 'Bilateral pudendal nerve block (risk of nerve injury, especially with a blind technique)'),
  L('ยาทาเฉพาะที่: metronidazole, diltiazem, sucralfate หรือ glyceryl trinitrate; ยาระบาย', 'Topical metronidazole, diltiazem, sucralfate or glyceryl trinitrate; laxatives'),
  L('Botulinum toxin ฉีดเฉพาะที่ (ทางเลือก — ราคาสูง)', 'Local botulinum toxin injection (option — cost)'),
  RESCUE],
  ['Pudendal nerve block'], ['Oral analgesics', 'Peripheral nerve block (single)'],
  [L('Perianal LA infiltration (ไม่มีหลักฐานเฉพาะหัตถการ)', 'Perianal local anaesthetic infiltration (lack of procedure-specific evidence)'),
   L('Oral metronidazole (หลักฐานขัดแย้ง — ใช้ชนิดทาแทน)', 'Oral metronidazole (conflicting evidence — use topical instead)'),
   L('Intrathecal hydrophilic opioid หรือเลือก spinal anesthesia เพื่อหวังผลระงับปวดหลังผ่าตัด (หลักฐานจำกัด)', 'Intrathecal hydrophilic opioid, or spinal anaesthesia chosen for postoperative analgesia (limited evidence)')]),
```
- Source: Site (summary page + English summary PDF) + Paper abstract (Bikfalvi 2023, PMID 39917290). Confidence: high.
- Note: the spinal line is about analgesic benefit; it does not forbid spinal anaesthesia as the anaesthetic.

### C7 `breast` — P2
- Outdated/over-simplified: the 2026 update covers *major* oncological breast surgery only (lumpectomy, wide local excision, segmentectomy, quadrantectomy excluded). Six single-shot options are considered equivalent: ESP, PECS II (interpectoral + pectoserratus), superficial or deep serratus anterior plane, thoracic paravertebral, or local infiltration. Continuous paravertebral block and gabapentin are no longer recommended. Physiotherapy before and after surgery is recommended. `tech[]` applies two alternative blocks at once.
```js
breast: PR('Major oncological breast surgery', 2026, [BASIC, DEXA,
  L('Single-shot regional 1 วิธี (ถือว่าเทียบเท่ากัน): PECS II, serratus anterior plane, ESP, thoracic paravertebral block หรือ local infiltration', 'One single-shot regional technique (considered equivalent): PECS II, serratus anterior plane, ESP, thoracic paravertebral block, or local infiltration analgesia'),
  L('เสริม wound infiltration ร่วมกับ block ได้ (ระวังขนาด LA รวม)', 'Wound infiltration may be added to a block (keep within the maximum LA dose)'),
  L('กายภาพบำบัดก่อนและหลังผ่าตัด', 'Physiotherapy before and after surgery'),
  RESCUE],
  ['PEC I/II block'], ['Oral analgesics', 'Peripheral nerve block (single)'],
  [L('Gabapentin (ไม่แนะนำแล้ว — ผลข้างเคียง)', 'Gabapentin (no longer recommended — adverse effects)'),
   L('Continuous paravertebral block / wound catheter (single-shot เพียงพอ)', 'Continuous paravertebral block or wound catheter (single-shot is sufficient)'),
   L('IV ketamine, lidocaine, magnesium, dexmedetomidine; perineural adjuncts', 'IV ketamine, lidocaine, magnesium, dexmedetomidine; perineural adjuncts')]),
```
- Source: Site (summary page) + Paper abstract (Desai 2026, PMID 42581686). Confidence: high.
- Default chip is a choice between equivalents; `PEC I/II block` matches the demo mastectomy case (data2.js 164).

### C8 `tka` — P2
- Wrong chip: `Spinal block` is auto-applied, but PROSPECT makes no anaesthetic-technique recommendation for TKA. Missing: dexamethasone dose (≥ 10 mg), the restricted place of intrathecal morphine, and gabapentinoids / ketamine / dexmedetomidine / sciatic block in the not-recommended list.
```js
tka: PR('Total knee arthroplasty', 2022, [BASIC,
  L('Dexamethasone IV ≥ 10 mg ครั้งเดียวระหว่างผ่าตัด', 'Single intra-operative dose of IV dexamethasone ≥ 10 mg'),
  L('Single-shot adductor canal block + periarticular LIA', 'Single-shot adductor canal block + periarticular LIA'),
  L('Intrathecal morphine 100 mcg: เฉพาะผู้ป่วยในที่ทำ spinal และทำ ACB/LIA ไม่ได้ทั้งคู่', 'Intrathecal morphine 100 mcg only for in-patients under spinal when neither ACB nor LIA is possible'),
  RESCUE],
  ['Adductor canal block', 'Local infiltration analgesia (LIA)'], ['Oral analgesics', 'Peripheral nerve block (single)'],
  [L('Femoral nerve block, sciatic nerve block (กระทบการฟื้นตัว)', 'Femoral and sciatic nerve blocks (impair functional recovery)'),
   L('Epidural analgesia', 'Epidural analgesia'),
   L('Gabapentinoids, ketamine, dexmedetomidine', 'Gabapentinoids, ketamine, dexmedetomidine'),
   L('Continuous LIA / intra-articular infusion; continuous ACB ไม่ดีกว่า single-shot', 'Continuous LIA or intra-articular infusion; continuous ACB no better than single-shot')]),
```
- Source: Site (summary page + pre-/intra-operative page) + Paper abstract (Lavand'homme 2022, PMID 35852550). Confidence: high.
- iPACK and genicular nerve block are not mentioned by PROSPECT; do not add them to this entry.

### C9 `tha` — P1
- Wrong: `tech[]` applies LIA + PENG + spinal together. PROSPECT 2026 says do not combine a block with LIA, and makes no anaesthetic-technique recommendation. Hierarchy is wrong: first choice is single-shot *supra-inguinal* fascia iliaca block or pre-operative PENG block; LIA is the fallback. Infra-inguinal fascia iliaca block is not recommended.
```js
tha: PR('Total hip arthroplasty', 2026, [BASIC,
  L('Dexamethasone IV ครั้งเดียว ≤ 10 mg', 'Single dose IV dexamethasone ≤ 10 mg'),
  L('Single-shot supra-inguinal fascia iliaca block หรือ PENG block ก่อนผ่าตัด', 'Single-shot supra-inguinal fascia iliaca block or pre-operative PENG block'),
  L('ถ้าทำ block ไม่ได้: single-shot LIA (ไม่ทำ block ร่วมกับ LIA)', 'If blocks are not feasible: single-shot LIA (do not combine a block with LIA)'),
  L('Intrathecal morphine ≤ 100 mcg: พิจารณาได้ถ้าทำ spinal และเป็นผู้ป่วยใน', 'Intrathecal morphine ≤ 100 mcg may be considered with spinal anaesthesia in in-patients'),
  RESCUE],
  ['PENG block'], ['Oral analgesics', 'Peripheral nerve block (single)'],
  [L('Gabapentinoids', 'Gabapentinoids'),
   L('Infra-inguinal fascia iliaca block, lumbar plexus block, quadratus lumborum block, lumbar ESP block', 'Infra-inguinal fascia iliaca, lumbar plexus, quadratus lumborum and lumbar ESP blocks'),
   L('Femoral nerve block, epidural analgesia (คำแนะนำปี 2021 ยังคงเดิม)', 'Femoral nerve block, epidural analgesia (2021 recommendation, unchanged)'),
   L('Continuous LIA; LIA ร่วมกับ block; dexamethasone ซ้ำหลังผ่าตัด', 'Continuous LIA; LIA combined with blocks; repeat postoperative dexamethasone')]),
```
- Source: Site (summary page) + Paper abstracts (Carella 2026, PMID 42473710; Anger 2021, PMID 34015859 for femoral/epidural). Confidence: high (moderate for the femoral/epidural line, which rests on the 2021 abstract plus "core recommendations unchanged").
- Default chip: `PENG block` or `Fascia iliaca block` are equal; the existing fascia iliaca chip does not say "supra-inguinal", so PENG is the safer default.

### C10 `hipFracture` — P1
- Wrong: PENG block is listed as recommended and auto-applied; PROSPECT lists it as *not recommended* (limited evidence). `DEXA` is not a PROSPECT recommendation (no RCTs found). `Spinal block` is auto-applied although the choice of anaesthesia should rest on non-pain factors. Recommended blocks are single-shot femoral nerve block or fascia iliaca block.
```js
hipFracture: PR('Hip fracture repair surgery', 2024, [
  L('Single-shot femoral nerve block หรือ fascia iliaca block (แนะนำ supra-inguinal) ก่อนผ่าตัด; ใส่ catheter เฉพาะเมื่อคาดว่าผ่าตัดล่าช้า', 'Pre-operative single-shot femoral nerve block or fascia iliaca block (supra-inguinal preferred); catheter only if surgery is likely to be delayed'),
  L('Paracetamol + NSAID/COX-2 inhibitor (ชั่งความเสี่ยงไต หัวใจ ทางเดินอาหารในผู้สูงอายุ)', 'Paracetamol + NSAID/COX-2 inhibitor (weigh renal, cardiac and GI risk in older patients)'),
  L('Spinal หรือ GA — เลือกตามปัจจัยอื่นที่ไม่ใช่ความปวด', 'Spinal or general anaesthesia — choose on factors other than pain'),
  RESCUE],
  ['Fascia iliaca block'], ['Peripheral nerve block (single)', 'Oral analgesics'],
  [L('PENG block (หลักฐานยังจำกัด)', 'PENG block (limited procedure-specific evidence so far)'),
   L('Local infiltration analgesia; epidural', 'Local infiltration analgesia; epidural anaesthesia or analgesia'),
   L('Catheter (continuous block) เป็นกิจวัตร', 'Routine continuous catheter techniques'),
   L('Dexmedetomidine / clonidine (IV หรือผสมใน block)', 'Dexmedetomidine or clonidine (IV or as block adjuvant)')]),
```
- Source: Site (summary page + English summary PDF) + Paper (Pissens 2024, journal PDF opened). Confidence: high.
- Demo text data2.js 193 (fascia iliaca *catheter* in a patient on apixaban, "PROSPECT hip fracture 2024") is consistent: a catheter is acceptable when surgery is delayed.

### C11 `laminectomy` — P1
- Wrong: `DEXA` is listed; PROSPECT lists dexamethasone/corticosteroids as *not recommended* (limited evidence). Scope is one- or two-level lumbar laminectomy. `not` list is empty.
```js
laminectomy: PR('Lumbar laminectomy (1–2 levels)', 2020, [BASIC,
  L('Wound instillation/infiltration ด้วย LA ก่อนปิดแผล', 'Surgical wound instillation or infiltration with LA before closure'),
  RESCUE],
  ['Wound infiltration / wound catheter'], ['Oral analgesics', 'IV analgesics (as needed)'],
  [L('Dexamethasone / corticosteroids (หลักฐานจำกัด)', 'Dexamethasone or other corticosteroids (limited procedure-specific evidence)'),
   L('Gabapentinoids, intrathecal opioids (ได้ผลแต่เสี่ยงผลข้างเคียง)', 'Gabapentinoids and intrathecal opioids (effective but significant risks)'),
   L('Epidural analgesia, paravertebral block, IV magnesium, transdermal fentanyl', 'Epidural analgesia, paravertebral block, IV magnesium, transdermal fentanyl')]),
```
- Source: Site (summary page) + Paper abstract (Peene, PMID 33247353). Confidence: high. Year left at 2020 (online Nov 2020; journal issue 2021 — see C28).

### C12 `complexSpine` — P1 (most serious)
- Wrong: ESP block and wound infiltration are shown as recommended, and `Erector spinae plane block` is auto-applied; PROSPECT lists both as *not recommended* (limited evidence). `DEXA` is *not recommended* (no procedure-specific evidence). Missing recommendation: postoperative epidural analgesia (LA ± opioid, catheter placed by the surgeon). Ketamine is recommended (not "consider") but only intra-operatively.
```js
complexSpine: PR('Complex spine surgery', 2021, [BASIC,
  L('Ketamine IV infusion ขนาดต่ำระหว่างผ่าตัด (ไม่ให้ต่อหลังผ่าตัด)', 'Intra-operative low-dose IV ketamine infusion (not continued postoperatively)'),
  L('Epidural analgesia หลังผ่าตัด (LA ± opioid; ศัลยแพทย์วาง catheter ก่อนปิดแผล) — พิจารณาเป็นราย ๆ', 'Postoperative epidural analgesia (LA ± opioid; catheter placed by the surgeon before closure) — individualise'),
  RESCUE],
  ['Ketamine infusion'], ['IV analgesics (as needed)'],
  [L('Gabapentinoids, IV methadone (เสี่ยงผลข้างเคียง)', 'Gabapentinoids, IV methadone (risk of adverse effects)'),
   L('ESP block, thoracolumbar interfascial plane block, wound infiltration/infusion (หลักฐานจำกัด)', 'ESP block, thoracolumbar interfascial plane block, wound infiltration or infusion (limited evidence)'),
   L('Dexamethasone, IV lidocaine, dexmedetomidine, IV magnesium', 'Dexamethasone, IV lidocaine, dexmedetomidine, IV magnesium'),
   L('Intrathecal opioid; epidural opioid อย่างเดียว', 'Intrathecal opioids; epidural opioids alone')]),
```
- Source: Site (summary page) + Paper abstract (Waelkens 2021, PMID 34397527). Confidence: high.
- Scope: thoracolumbar instrumentation, laminectomy ≥ 3 levels, scoliosis surgery. `IV-PCA` was in `pain[]`; PROSPECT only says opioids for rescue. Keep `IV-PCA` only as a local choice.

### C13 `rotatorCuff` — P3
- Over-simplified: PROSPECT favours continuous over single-shot interscalene block (both recommended). Suprascapular ± axillary nerve block is an alternative, not first choice, so `Suprascapular nerve block` must not be auto-applied together with interscalene. Arthroscopic technique and the not-recommended list are missing.
```js
rotatorCuff: PR('Rotator cuff repair', 2019, [BASIC, DEXA,
  L('Interscalene block — continuous (แนะนำมากกว่า) หรือ single-shot', 'Interscalene block — continuous (favoured) or single-shot'),
  L('ทางเลือก (ไม่ใช่ first choice): suprascapular nerve block ± axillary nerve block', 'Alternative, not first choice: suprascapular nerve block ± axillary nerve block'),
  L('ผ่าตัดแบบ arthroscopic เมื่อทำได้', 'Arthroscopic technique where possible'),
  RESCUE],
  ['Brachial plexus block (interscalene)'], ['Peripheral nerve block (single)', 'Oral analgesics'],
  [L('Gabapentin ก่อนผ่าตัด (หลักฐานจำกัด)', 'Pre-operative gabapentin (limited evidence)'),
   L('Perineural adjuncts (opioid, steroid, magnesium, clonidine)', 'Perineural adjuncts (opioids, glucocorticoids, magnesium, clonidine)'),
   L('Subacromial / intra-articular injection', 'Subacromial or intra-articular injection'),
   L('Stellate ganglion block, cervical epidural', 'Stellate ganglion block, cervical epidural block')]),
```
- Source: Site (summary page + English summary PDF) + Paper abstract (Toma 2019, PMID 31392721). Confidence: high.
- If the unit runs catheters, use `'Peripheral nerve block (continuous)'` in `pain[]` instead of `(single)`.

### C14 `tsa` — P1
- Wrong: superior trunk block is shown as an option and auto-applied; the 2026 guideline does not mention it anywhere (summary page, summary PDF, abstract), and its only regional recommendation is the interscalene block with LIA as the alternative. `pain[]` applies a *continuous* block; PROSPECT recommends a single bolus and lists the catheter under not recommended (conflicting evidence). Missing: dexamethasone dose 8–10 mg, LIA as the alternative.
```js
tsa: PR('Total shoulder arthroplasty', 2026, [BASIC,
  L('Dexamethasone IV 8–10 mg ครั้งเดียวระหว่างผ่าตัด', 'Single intra-operative dose of IV dexamethasone 8–10 mg'),
  L('Single-shot interscalene block ด้วย long-acting LA (bupivacaine/ropivacaine)', 'Single-shot interscalene block with long-acting LA (bupivacaine or ropivacaine)'),
  L('ทางเลือกเมื่อมีข้อห้ามหรือไม่มีผู้ชำนาญ: local infiltration analgesia', 'Alternative if contraindicated or no expertise: local infiltration analgesia'),
  RESCUE],
  ['Brachial plexus block (interscalene)'], ['Peripheral nerve block (single)', 'Oral analgesics'],
  [L('Continuous interscalene catheter (หลักฐานขัดแย้ง)', 'Continuous interscalene catheter (conflicting evidence)'),
   L('Liposomal bupivacaine (block หรือ infiltration)', 'Liposomal bupivacaine (block or infiltration)'),
   L('Opioid-free protocol; methylprednisolone 6 วัน', 'Opioid-free protocol; six-day methylprednisolone course')]),
```
- Source: Site (summary page + English summary PDF, all 15 not-recommended rows) + Paper abstract (Mrazek 2026, PMID 42910655). Confidence: high.

### C15 `hallux` — P1
- Wrong: popliteal sciatic block is shown as an alternative and auto-applied with the ankle block. PROSPECT: ankle block first choice, *wound infiltration* as the alternative; popliteal sciatic block is not recommended because the patient cannot walk without crutches. Missing: dexamethasone dose, minimally invasive surgery (the one change in the update).
```js
hallux: PR('Hallux valgus repair', 2025, [BASIC,
  L('Dexamethasone IV 0.1–0.2 mg/kg ระหว่างผ่าตัด', 'Intra-operative IV dexamethasone 0.1–0.2 mg/kg'),
  L('Ankle block (single-shot) เป็น first choice — ทำภายใต้ sedation', 'Single-shot ankle block as first choice (perform under sedation)'),
  L('ทางเลือก: wound infiltration ด้วย LA', 'Alternative: local anaesthetic wound infiltration'),
  L('ศัลยกรรม: minimally invasive / percutaneous osteotomy', 'Surgical: minimally invasive or percutaneous osteotomy rather than open'),
  RESCUE],
  ['Ankle block'], ['Peripheral nerve block (single)', 'Oral analgesics'],
  [L('Popliteal sciatic block (ระงับปวดใกล้เคียงกัน แต่เดินไม่ได้หากไม่ใช้ไม้ค้ำ)', 'Popliteal sciatic block (similar analgesia but no walking without crutches)'),
   L('Continuous popliteal catheter; perineural magnesium; liposomal bupivacaine', 'Continuous popliteal catheter; perineural magnesium; liposomal bupivacaine')]),
```
- Source: Site (summary page) + Paper full text (Wust, PMC12700695). Confidence: high.

### C16 `cesarean` — P2
- Content is right for 2026. Add: scope (elective, neuraxial), dexamethasone timing (after delivery), the two blocks added in 2026 (ilioinguinal/iliohypogastric, transversalis fascia), continuous wound infusion, surgical items, and the not-recommended list (currently empty).
```js
cesarean: PR('Elective caesarean section (neuraxial)', 2026, [
  L('Intrathecal morphine 50–100 mcg (หรือ epidural morphine 2–3 mg เมื่อใช้ epidural เป็นวิธีหลัก)', 'Intrathecal morphine 50–100 mcg (or epidural morphine 2–3 mg when an epidural is the primary technique)'),
  L('Paracetamol (กินก่อนผ่าตัด หรือ IV หลังคลอด) + NSAID หลังคลอด ให้ต่อเนื่องตามเวลา', 'Paracetamol (oral pre-op or IV after delivery) + NSAID after delivery, continued regularly'),
  L('Dexamethasone 8–10 mg IV หลังคลอด', 'Dexamethasone 8–10 mg IV after delivery'),
  L('ถ้าไม่ได้ neuraxial morphine: wound infiltration / continuous wound infusion และ/หรือ block (TAP, QL, ESP, ilioinguinal/iliohypogastric, transversalis fascia)', 'If no neuraxial morphine: wound infiltration / continuous wound infusion and/or a block (TAP, QL, ESP, ilioinguinal/iliohypogastric, transversalis fascia)'),
  L('ศัลยกรรม: Joel-Cohen incision, ไม่เย็บปิด peritoneum, abdominal binder; TENS เสริมได้', 'Surgical: Joel-Cohen incision, non-closure of peritoneum, abdominal binder; TENS as adjunct'),
  L('Oral opioid เฉพาะ rescue', 'Oral opioids for rescue only')],
  ['Spinal block', 'Intrathecal morphine'], ['Intrathecal opioid', 'Oral analgesics'],
  [L('Gabapentin', 'Gabapentin'),
   L('Intrathecal dexmedetomidine/clonidine; IV dexmedetomidine, magnesium, midazolam, esketamine', 'Intrathecal dexmedetomidine or clonidine; IV dexmedetomidine, magnesium, midazolam, esketamine'),
   L('Epidural infusion / PCEA หลังผ่าตัด', 'Postoperative epidural infusion or PCEA'),
   L('Intraperitoneal LA; สารเสริมใน nerve block; lidocaine patch', 'Intraperitoneal LA; nerve-block adjuvants; lidocaine patch')]),
```
- Source: Site (summary page) + Paper full text (Crowe 2026, PMC13161748, Boxes 1–2). Confidence: high.
- Not covered by PROSPECT: emergency caesarean and caesarean under GA (demo case data2.js 158 is an emergency caesarean).

### C17 `lapHyst` — P1
- Wrong: port-site infiltration is shown as recommended and auto-applied; PROSPECT lists it as *not recommended* (no procedure-specific evidence), with TAP block and intraperitoneal LA. Dexamethasone dose (8–10 mg) can be added.
```js
lapHyst: PR('Laparoscopic hysterectomy', 2019, [BASIC,
  L('Dexamethasone IV 8–10 mg ครั้งเดียว ก่อนผ่าตัด/หลัง induction', 'Single dose IV dexamethasone 8–10 mg pre-operatively / after induction'),
  RESCUE],
  [], ['Oral analgesics', 'IV analgesics (as needed)'],
  [L('Port-site infiltration (ไม่มีหลักฐานเฉพาะหัตถการ)', 'Port-site infiltration (no procedure-specific evidence)'),
   L('TAP block (หลักฐานไม่สอดคล้องกัน); intraperitoneal LA (ไม่ได้ประโยชน์)', 'TAP block (inconsistent evidence); intraperitoneal LA (no clinically significant benefit)'),
   L('Pregabalin, ketamine, IV lidocaine, dexmedetomidine', 'Pregabalin, ketamine, IV lidocaine, dexmedetomidine'),
   L('Epidural analgesia เป็นกิจวัตร (เป็นทางเลือกสำรองเท่านั้น)', 'Routine epidural analgesia (reserve option only)')]),
```
- Source: Site (summary page; literature update 2020 page: no change) + Paper abstract (Lirk 2019, PMID 30914471). Confidence: high.

### C18 `radProstate` — P1
- Wrong: `DEXA` is not a PROSPECT recommendation (not mentioned on the page or the summary PDF). Wound infiltration is recommended for *open* surgery only; for laparoscopic/robotic surgery the first choice is a bilateral TAP block. IV lidocaine infusion (open surgery) is missing. Epidural and intrathecal opioid are not recommended.
- Minimal fix (one entry, nothing auto-applied that could be wrong):
```js
radProstate: PR('Radical prostatectomy (laparoscopic/robotic or open)', 2021, [BASIC,
  L('Laparoscopic/robotic: bilateral TAP block ตอนเสร็จผ่าตัด (first choice)', 'Laparoscopic/robotic: bilateral TAP block at the end of surgery (first choice)'),
  L('Open: IV lidocaine infusion ระหว่างผ่าตัด (ไม่ให้ร่วมกับ LA infiltration); ถ้าไม่ใช้ lidocaine ให้ทำ wound infiltration', 'Open: intra-operative IV lidocaine infusion (not with LA infiltration); if no lidocaine, wound infiltration'),
  RESCUE],
  [], ['IV analgesics (as needed)', 'Oral analgesics'],
  [L('Epidural analgesia; intrathecal opioid', 'Epidural analgesia; intrathecal opioids'),
   L('TAP block ใน open surgery (ผลขัดแย้ง)', 'TAP block for open surgery (conflicting results)'),
   L('Gabapentin, dexmedetomidine, magnesium (IV หรือ wound), rectus sheath block', 'Gabapentin, dexmedetomidine, magnesium (IV or wound), rectus sheath block')]),
```
- Better fix: split into two entries so the button applies the right chip (see C32).
- Source: Site (summary page + summary PDF 2021) + Paper abstract (Lemoine 2021, PMID 34197976). Confidence: high.

### C19 `openLiver` — P1 (serious)
- Wrong: intrathecal morphine and continuous wound infusion are shown as the recommended techniques and are auto-applied; PROSPECT lists *both* under not recommended (limited procedure-specific evidence). `DEXA` is not recommended (no procedure-specific evidence). The actual recommendation is thoracic epidural analgesia *or* bilateral oblique subcostal TAP blocks.
```js
openLiver: PR('Open liver resection', 2021, [
  L('Paracetamol + NSAID ให้ตามเวลา ถ้าไม่มีข้อห้าม (อาจต้องปรับขนาด paracetamol หลังตัดตับมากหรือมีโรคตับ)', 'Scheduled paracetamol + NSAID unless contraindicated (paracetamol dose may need adjusting after major resection or with liver disease)'),
  L('Thoracic epidural analgesia หรือ bilateral oblique subcostal TAP block (single-shot และ/หรือ catheter)', 'Thoracic epidural analgesia or bilateral oblique subcostal TAP blocks (single-shot and/or catheter)'),
  RESCUE],
  ['Epidural analgesia'], ['Epidural analgesia', 'IV analgesics (as needed)'],
  [L('Intrathecal morphine (หลักฐานเฉพาะหัตถการจำกัด)', 'Intrathecal morphine (limited procedure-specific evidence)'),
   L('Continuous wound infiltration, quadratus lumborum block, continuous paravertebral block', 'Continuous wound infiltration, quadratus lumborum block, continuous paravertebral block'),
   L('Dexamethasone, ketamine, gabapentinoids, IV lidocaine (ไม่มีหลักฐาน)', 'Dexamethasone, ketamine, gabapentinoids, IV lidocaine (no procedure-specific evidence)'),
   L('Dexmedetomidine, IV magnesium ระหว่างผ่าตัด', 'Intra-operative dexmedetomidine or IV magnesium')]),
```
- Source: Site (summary page) + Paper abstract (Dieu 2021, PMID 33436442). Confidence: high.
- The two options are equal in PROSPECT. If the unit avoids epidurals after hepatectomy, use `tech: ['Transversus abdominis plane block']`, `pain: ['Peripheral nerve block (single)', 'IV analgesics (as needed)']`.
- The old text matches the app's ERAS liver line (intrathecal morphine / wound catheter). The ERAS card may keep that; the PROSPECT card must not.

### C20 `vats` — P1
- Wrong: `DEXA` is listed; PROSPECT lists corticosteroids as *not recommended* (no procedure-specific evidence). `tech[]` applies paravertebral and ESP together. Missing: IV dexmedetomidine infusion; gabapentinoids, IV lidocaine, magnesium, intercostal block and surgical-site infiltration in the not-recommended list.
```js
vats: PR('Video-assisted thoracoscopic surgery', 2022, [BASIC,
  L('First choice: paravertebral block หรือ ESP block (single-shot หรือ catheter)', 'First choice: paravertebral block or erector spinae plane block (single-shot or catheter)'),
  L('Second choice: serratus anterior plane block', 'Second choice: serratus anterior plane block'),
  L('Dexmedetomidine IV infusion ระหว่างผ่าตัด โดยเฉพาะเมื่อให้ basic analgesia หรือ regional ไม่ได้ (เลี่ยงในโรคหัวใจรุนแรง/conduction defect)', 'Intra-operative IV dexmedetomidine infusion, especially when basic or regional analgesia cannot be given (avoid in severe cardiac disease or conduction disorders)'),
  RESCUE],
  ['Erector spinae plane block'], ['Peripheral nerve block (single)', 'IV analgesics (as needed)'],
  [L('Thoracic epidural analgesia', 'Thoracic epidural analgesia'),
   L('Corticosteroids / dexamethasone (ไม่มีหลักฐานเฉพาะหัตถการ)', 'Corticosteroids including dexamethasone (no procedure-specific evidence)'),
   L('Gabapentinoids, IV lidocaine, IV magnesium', 'Gabapentinoids, IV lidocaine, IV magnesium'),
   L('Intercostal nerve block, surgical-site infiltration, subpleural catheter', 'Intercostal nerve block, surgical-site infiltration, subpleural catheter')]),
```
- Source: Site (summary page + pre-/intra-operative page) + Paper abstract (Feray 2022, PMID 34739134). Confidence: high.
- Default chip: ESP or paravertebral are both first choice; ESP matches the demo VATS case (data2.js 166).

### C21 `thoracotomy` — P1
- Wrong: `DEXA` is listed; the 2026 paper lists IV dexamethasone as *not recommended* for analgesia. `tech[]` applies epidural and paravertebral together, and `pain[]` applies PCEA plus a continuous nerve block. Missing: second-line blocks (ESP, rhomboid intercostal, intercostal nerve block), fallback (cryoanalgesia/acupuncture), not-recommended list (gabapentinoids, ketamine, magnesium, dexmedetomidine, serratus anterior plane block).
```js
thoracotomy: PR('Open thoracotomy', 2025, [BASIC,
  L('First-line: thoracic epidural (LA + lipophilic opioid) หรือ paravertebral block แบบใส่ catheter', 'First-line: thoracic epidural analgesia (LA + lipophilic opioid) or paravertebral block with a catheter'),
  L('ถ้าทำไม่ได้: ESP block, rhomboid intercostal block หรือ intercostal nerve block', 'If neither is possible: erector spinae plane, rhomboid intercostal or intercostal nerve block'),
  L('ถ้าทำ regional ไม่ได้เลย: cryoanalgesia หรือ acupuncture (หลักฐานระดับต่ำ)', 'If no regional technique is possible: cryoanalgesia or acupuncture (low-level evidence)'),
  RESCUE],
  ['Epidural analgesia'], ['Epidural analgesia', 'IV analgesics (as needed)'],
  [L('IV dexamethasone เพื่อระงับปวด (ให้เพื่อ PONV ได้)', 'IV dexamethasone for analgesia (may still be given for PONV)'),
   L('Gabapentinoids, IV ketamine, IV magnesium, IV dexmedetomidine', 'Gabapentinoids, IV ketamine, IV magnesium, IV dexmedetomidine'),
   L('Serratus anterior plane block (หลักฐานไม่สอดคล้องกัน)', 'Serratus anterior plane block (inconsistent evidence)'),
   L('สารเสริมใน epidural/block (dexmedetomidine, magnesium, dexamethasone); phrenic nerve block; TENS', 'Epidural or block adjuvants (dexmedetomidine, magnesium, dexamethasone); phrenic nerve block; TENS')]),
```
- Source: Site (summary page) + Paper full text (Lemoine 2026, PMC12973352, Tables 1–2). Confidence: high.
- Year left at 2025 (the paper's own title says 2025; journal issue 2026 — see C28).

### C22 `craniotomy` — P1
- Wrong: `DEXA` is listed as an analgesic; PROSPECT does not recommend systemic dexamethasone for pain here (it only lists dexamethasone as a *block adjuvant* under not recommended). Missing: intra-operative IV dexmedetomidine infusion (recommended), the rule not to combine scalp block with infiltration, gabapentinoids in the not-recommended list.
```js
craniotomy: PR('Elective craniotomy', 2023, [
  L('Paracetamol + NSAID/COX-2 inhibitor (ถ้าไม่มีข้อห้าม)', 'Paracetamol + NSAID/COX-2 inhibitor unless contraindicated'),
  L('Dexmedetomidine IV infusion ระหว่างผ่าตัด (ระวัง bradycardia, hypotension, sedation)', 'Intra-operative IV dexmedetomidine infusion (watch bradycardia, hypotension, sedation)'),
  L('Scalp block หรือ incision-site infiltration ด้วย long-acting LA — เลือกอย่างเดียว ไม่ทำร่วมกัน', 'Scalp nerve block or incision-site infiltration with long-acting LA — one, not both'),
  RESCUE],
  ['Scalp block'], ['Oral analgesics', 'IV analgesics (as needed)'],
  [L('Gabapentinoids', 'Gabapentinoids'),
   L('IV lidocaine, IV magnesium ระหว่างผ่าตัด', 'Intra-operative IV lidocaine or magnesium'),
   L('สารเสริมใน LA (dexamethasone, clonidine, dexmedetomidine, hyaluronidase)', 'LA adjuvants (dexamethasone, clonidine, dexmedetomidine, hyaluronidase)'),
   L('Metamizole, flupirtine, sumatriptan', 'Metamizole, flupirtine, sumatriptan')]),
```
- Source: Site (summary page) + Paper abstract (Mestdagh 2023, PMID 37417808). Confidence: high.
- Dexamethasone given for cerebral oedema or PONV is outside this card; do not present it as a PROSPECT analgesic.

### C23 `tonsil` — P3
- Correct but thin. PROSPECT names NSAIDs (not COX-2 inhibitors). Missing: adjuncts (acupuncture, honey), second-line drugs when basic analgesics are contraindicated, not-recommended list.
```js
tonsil: PR('Tonsillectomy', 2021, [BASIC_NSAID, DEXA,
  L('เสริม: acupuncture (ระหว่าง/หลังผ่าตัด), น้ำผึ้งหลังผ่าตัด', 'Adjuncts: acupuncture (intra/post-op) and postoperative honey'),
  L('ถ้าให้ basic analgesia ไม่ได้: gabapentinoid ก่อนผ่าตัด, dexmedetomidine หรือ ketamine ระหว่างผ่าตัด (ketamine เฉพาะเด็ก)', 'If basic analgesics are contraindicated: pre-op gabapentinoid, intra-op dexmedetomidine or ketamine (ketamine in children only)'),
  RESCUE],
  [], ['Oral analgesics'],
  [L('Peritonsillar infiltration / topical LA (ออกฤทธิ์สั้น กังวลผลข้างเคียงรุนแรง)', 'Peritonsillar infiltration or topical LA (short-lived; concern about serious side effects)'),
   L('Dexamethasone ซ้ำหลังผ่าตัด; magnesium; ketamine ชนิดกิน/ทา', 'Repeat postoperative dexamethasone; magnesium sulphate; oral or topical ketamine')]),
```
- Source: Site (summary page + English summary PDF) + Paper abstract (Aldamluji 2021, PMID 33201518). Confidence: high.

### C24 `cleftPalate` — P1
- Wrong: `DEXA` is listed; PROSPECT lists dexamethasone as *not recommended* (limited procedure-specific evidence). Missing: palatal nerve block as the alternative, dexmedetomidine (block additive or IV). No chip is applied because none exists (see section 4, K2).
```js
cleftPalate: PR('Cleft palate repair (children)', 2023, [
  L('Paracetamol + NSAID/COX-2 inhibitor ให้ตามเวลา', 'Scheduled paracetamol + NSAID/COX-2 inhibitor'),
  L('Suprazygomatic maxillary nerve block ก่อนลงแผล; ถ้าทำไม่ได้ใช้ palatal nerve block', 'Pre-incisional suprazygomatic maxillary nerve block; if not possible, palatal nerve block'),
  L('Dexmedetomidine: ผสมใน LA ของ maxillary nerve block หรือให้ IV แทน', 'Dexmedetomidine as an additive to the maxillary nerve block or, alternatively, IV'),
  RESCUE],
  [], ['Oral analgesics'],
  [L('Dexamethasone เพื่อระงับปวด (หลักฐานจำกัด)', 'Dexamethasone for analgesia (limited procedure-specific evidence)'),
   L('LA infiltration ที่แผล (หลักฐานจำกัด)', 'Local anaesthetic infiltration (limited evidence)'),
   L('Sphenopalatine ganglion block, IV lidocaine, ketamine infiltration', 'Sphenopalatine ganglion block, IV lidocaine, ketamine infiltration')]),
```
- After adding the chip in K2: `tech: ['Suprazygomatic maxillary nerve block']`, `pain: ['Peripheral nerve block (single)', 'Oral analgesics']`.
- Source: Site (summary page) + Paper abstract (Suleiman, PMID 38124208). Confidence: high. Year: online Dec 2023, issue 2024.

### C25 `sternotomy` — P1
- Wrong: "Paracetamol; avoid NSAIDs" contradicts PROSPECT, which recommends paracetamol *and* NSAIDs unless contraindicated. What PROSPECT does not recommend is COX-2-specific inhibitors. Missing: IV magnesium or dexmedetomidine as optional adjuncts; not-recommended list (epidural, intrathecal opioids, gabapentinoids, ketamine, lidocaine).
```js
sternotomy: PR('Cardiac surgery via median sternotomy', 2023, [
  L('Paracetamol + NSAID (non-selective, ระยะสั้น) ถ้าไม่มีข้อห้าม — ไม่แนะนำ COX-2 inhibitor', 'Paracetamol + non-selective NSAID (short course) unless contraindicated — COX-2 inhibitors not recommended'),
  L('Parasternal block หรือ surgical-site infiltration', 'Parasternal block or surgical-site infiltration'),
  L('IV magnesium หรือ dexmedetomidine infusion ระหว่างผ่าตัด: พิจารณาเสริม โดยเฉพาะเมื่อให้ basic analgesia ไม่ได้', 'Intra-operative IV magnesium or dexmedetomidine infusion may be considered, especially when basic analgesics are not given'),
  RESCUE],
  ['Parasternal intercostal block'], ['IV analgesics (as needed)', 'Peripheral nerve block (single)'],
  [L('COX-2 inhibitors', 'COX-2-specific inhibitors'),
   L('Thoracic epidural; intrathecal opioid', 'Thoracic epidural analgesia; intrathecal opioids'),
   L('Gabapentinoids, ketamine, lidocaine infusion, methadone, nefopam', 'Gabapentinoids, ketamine, lidocaine infusion, methadone, nefopam')]),
```
- Source: Site (summary page) + Paper abstract (Maeßen 2023, PMID 37501517). Confidence: high.
- If the hospital's own policy is to avoid NSAIDs after cardiac surgery, show that as a local note, not as PROSPECT.

### C26 Cross-check matrix (use to audit any future edit)

R = recommended, (R) = conditional / may be considered, NR = listed as not recommended, — = not addressed. ITM = intrathecal morphine.

| Key | Dexamethasone | Gabapentinoid | Ketamine | IV lidocaine | Magnesium | Dexmedetomidine | Regional: first choice → alternative | ITM / neuraxial |
|---|---|---|---|---|---|---|---|---|
| lapChole | R | NR | NR | NR | — | NR | port-site infiltration or intraperitoneal LA → ESP/TAP second-line | spinal/epidural NR |
| lapColorectal | — | — | — | no consensus | — | — | port-site infiltration; truncal blocks NR | ITM no consensus; epidural NR |
| openColorectal | — | NR (pregabalin) | — | R if no epidural | — | NR | thoracic epidural → IV lidocaine / bilateral TAP / pre-peritoneal infusion | — |
| lapSleeve | R | NR | NR | NR | NR | NR | TAP + port-site infiltration | — |
| inguinal | R | NR | — | NR | — | — | infiltration and/or II/IH or TAP | epidural NR |
| hemorrhoid | R | — | — | — | — | — | bilateral pudendal block; perianal infiltration NR | intrathecal opioid NR |
| breast | R | NR (gabapentin) | NR | NR | NR | NR | one of PECS II / SAP / ESP / TPVB / LIA | — |
| tka | R ≥ 10 mg | NR | NR | — | — | NR | ACB + LIA; femoral, sciatic NR | ITM 100 mcg (restricted); epidural NR |
| tha | R ≤ 10 mg | NR | — | — | — | NR | supra-inguinal FICB or PENG → LIA | ITM ≤ 100 mcg (R) |
| hipFracture | — | — | — | — | — | NR | single-shot femoral or fascia iliaca; PENG NR | ITM not tested; epidural NR |
| laminectomy | NR | NR | — | — | NR | — | wound instillation/infiltration | intrathecal opioid NR; epidural NR |
| complexSpine | NR | NR | R (intra-op) | NR | NR | NR | postoperative epidural; ESP, wound infiltration NR | intrathecal opioid NR |
| rotatorCuff | R | NR (gabapentin) | — | — | — | — | interscalene (continuous > single) → suprascapular ± axillary | cervical epidural NR |
| tsa | R 8–10 mg | — | — | — | — | — | single-shot interscalene → LIA; catheter NR | — |
| hallux | R 0.1–0.2 mg/kg | — | — | — | NR (perineural) | — | ankle block → wound infiltration; popliteal sciatic NR | — |
| cesarean | R 8–10 mg | NR (gabapentin) | NR (esketamine) | — | NR | NR | if no ITM: wound infiltration/infusion and/or TAP, QL, ESP, II/IH, TFP | ITM 50–100 mcg R; epidural morphine 2–3 mg |
| lapHyst | R 8–10 mg | NR (pregabalin) | NR | NR | — | NR | none; port-site infiltration, TAP NR | epidural reserve only |
| radProstate | — | NR (gabapentin) | — | R (open) | NR | NR | TAP (lap/robotic); wound infiltration (open) | intrathecal opioid NR; epidural NR |
| openLiver | NR | NR | NR | NR | NR | NR | thoracic epidural or bilateral subcostal TAP | ITM NR |
| vats | NR | NR | — | NR | NR | R | paravertebral or ESP → serratus anterior | epidural NR |
| thoracotomy | NR | NR | NR | — | NR | NR | epidural or paravertebral catheter → ESP / rhomboid / intercostal | — |
| craniotomy | — (NR as LA adjuvant) | NR | — | NR | NR | R | scalp block or incision-site infiltration | — |
| tonsil | R | (R) if basic contraindicated | (R) children | — | NR | (R) | none; peritonsillar infiltration NR | — |
| cleftPalate | NR | — | NR (infiltration) | NR | — | R (additive or IV) | suprazygomatic maxillary block → palatal block | — |
| sternotomy | — | NR | NR | NR | (R) | (R) | parasternal block / infiltration | epidural NR; intrathecal opioid NR |

`DEXA` is therefore valid only in: lapChole, lapSleeve, inguinal, hemorrhoid (add), breast, tka, tha, rotatorCuff, tsa, hallux, cesarean, lapHyst, tonsil. Remove it from: lapColorectal, openColorectal, hipFracture, laminectomy, complexSpine, radProstate, openLiver, vats, thoracotomy, craniotomy, cleftPalate.

### C27 `tech[]` / `pain[]` apply alternatives together — P1 (design)
- Current entries that add mutually exclusive or non-PROSPECT chips with one click: breast (PECS + paravertebral), tha (LIA + PENG + spinal), hipFracture (fascia iliaca + PENG + spinal), tka (spinal), complexSpine (ESP), rotatorCuff (interscalene + suprascapular), tsa (interscalene + superior trunk + continuous), hallux (ankle + popliteal), openLiver (ITM + wound catheter), vats (paravertebral + ESP), thoracotomy (epidural + paravertebral; PCEA + continuous block).
- Rule used in all replacement lines above: `tech[]` = the single first-choice set; alternatives stay in the text. `Spinal block` is kept only for `cesarean`.

### C28 Year convention — P3
- No year is wrong: all 25 match either the online-first year or the journal issue year. The replacement lines above keep the app's years unchanged.
- The app mixes the two conventions. Five entries use the online year while the issue is a year later: laminectomy (2020 / 2021), cleftPalate (2023 / 2024), hallux (2025 / 2026), lapSleeve (2025 / 2026), thoracotomy (2025 in the title / 2026). The others (e.g. tonsil 2021, vats 2022) use the issue year.
- Optional, for one rule (journal issue year): set laminectomy 2021, cleftPalate 2024, hallux 2026, lapSleeve 2026, thoracotomy 2026. The site label year (section 1) is the review year and is always older; do not use it.

### C29 Shared constants — P3
- `BASIC`: add "unless contraindicated": `L('Paracetamol + NSAID/COX-2 inhibitor ถ้าไม่มีข้อห้าม (ก่อนหรือระหว่างผ่าตัด ต่อเนื่องหลังผ่าตัด)', 'Paracetamol + NSAID/COX-2 inhibitor unless contraindicated (pre/intra-op, continued post-op)')`.
- Add `BASIC_NSAID` and `BASIC_COLON` (top of this section). `DEXA` and `RESCUE` are correct as written.

---

## 3. New entries to add

### C30 `appendicectomy` (new; real gap)
- Label: Appendicectomy (laparoscopic / open; adults and children). Year: 2024 (site label 2022).
```js
appendicectomy: PR('Appendicectomy (laparoscopic / open)', 2024, [BASIC_NSAID,
  L('แนะนำผ่าตัดผ่านกล้องแบบ 3-port (ปวดน้อยกว่าแบบเปิด)', 'Three-port laparoscopic approach preferred (less pain than open)'),
  L('Laparoscopic: intraperitoneal LA instillation', 'Laparoscopic: intraperitoneal local anaesthetic instillation'),
  L('Open: unilateral TAP block ก่อนผ่าตัด; ถ้าทำไม่ได้ pre-incisional LA infiltration', 'Open: pre-operative unilateral TAP block; if not possible, pre-incisional LA infiltration'),
  L('ใช้ได้ทั้งเด็กและผู้ใหญ่ (ผู้ใหญ่ใช้ COX-2 inhibitor แทน NSAID ได้)', 'Applies to children and adults (a COX-2 inhibitor may replace the NSAID in adults)'),
  RESCUE],
  [], ['Oral analgesics', 'IV analgesics (as needed)'],
  [L('Dexamethasone, ketamine ก่อนผ่าตัด (หลักฐานจำกัด)', 'Pre-operative dexamethasone or ketamine (limited procedure-specific evidence)'),
   L('TAP / quadratus lumborum block ในการผ่าตัดผ่านกล้อง; IV lidocaine', 'TAP or quadratus lumborum block for laparoscopic appendicectomy; IV lidocaine'),
   L('Continuous wound infiltration (open); single-incision laparoscopy', 'Continuous wound infiltration (open); single-incision laparoscopy')]),
```
- Tech chips: none auto-applied (depends on approach). Pain chips: `Oral analgesics`, `IV analgesics (as needed)`.
- PROCS: no category exists. Add e.g. `P('appendectomy', 'ผ่าตัดไส้ติ่ง', 'Appendicectomy', /append(ic)?ectomy/i, { risk: 'low', grade: 'int', prospect: 'appendicectomy', site: 'lowerAbd' })` (risk/grade are my suggestion; coordinator to confirm).
- Source: Site (summary page) + Paper abstract (Freys 2024, PMID 38214556). Confidence: high.

### C31 `vaginalTear` (optional; only if the app gets a labour/obstetric analgesia module)
- Label: Vaginal delivery with perineal tear or episiotomy. Year: 2025 (site label 2023).
```js
vaginalTear: PR('Vaginal delivery with perineal tear / episiotomy', 2025, [
  L('Paracetamol + NSAID ชนิดกิน เป็น first-line', 'Oral paracetamol + NSAID as first-line'),
  L('Ice pack / cold gel pad ที่ฝีเย็บ', 'Perineal ice or chemical cold packs'),
  L('Epidural morphine ≤ 2 mg เฉพาะรายที่มี labour epidural และ severe tear (ต้องเฝ้าระวังการหายใจ)', 'Epidural morphine ≤ 2 mg only with a labour epidural in place and a severe tear (respiratory monitoring required)'),
  L('เสริม: TENS, acupuncture; เย็บแบบ continuous suture', 'Adjuvants: TENS, acupuncture; continuous rather than interrupted suture'),
  RESCUE],
  [], ['Oral analgesics'],
  [L('Pudendal nerve block, perineal LA infiltration, topical LA/ointment (หลักฐานไม่พอ)', 'Pudendal nerve block, perineal LA infiltration, topical LA or ointments (insufficient evidence)')]),
```
- PROCS: none (not an operating-theatre procedure). Source: Site (summary page) + Paper abstract (Luxey 2025, PMID 38772634). Confidence: high.

### C32 `radProstateOpen` (optional split of C18)
- Keep `radProstate` for laparoscopic/robotic with `tech: ['Transversus abdominis plane block']`, `pain: ['IV analgesics (as needed)', 'Oral analgesics', 'Peripheral nerve block (single)']`, and drop the "Open:" line.
```js
radProstateOpen: PR('Open radical prostatectomy', 2021, [BASIC,
  L('IV lidocaine infusion ระหว่างผ่าตัด (จำกัดถึงช่วงหลังผ่าตัดทันที; ไม่ให้ร่วมกับ LA infiltration)', 'Intra-operative IV lidocaine infusion (limit to the immediate postoperative period; not with LA infiltration)'),
  L('ถ้าไม่ใช้ IV lidocaine: wound infiltration', 'If IV lidocaine is not used: wound infiltration'),
  RESCUE],
  ['IV lidocaine infusion'], ['IV analgesics (as needed)', 'Oral analgesics'],
  [L('Epidural analgesia; intrathecal opioid', 'Epidural analgesia; intrathecal opioids'),
   L('TAP block (ผลขัดแย้งใน open surgery), rectus sheath block', 'TAP block (conflicting results in open surgery), rectus sheath block'),
   L('Gabapentin, dexmedetomidine, magnesium', 'Gabapentin, dexmedetomidine, magnesium')]),
```
- PROCS: new category `prostatectomyOpen` placed before `prostatectomy`, kw `/(\bopen\b|retropubic).*radical prostatectomy|radical prostatectomy.*\bopen\b/i`. Source: as C18.

### Asked about but not PROSPECT topics (do not add as PROSPECT)
- Abdominal hysterectomy: only an old 2006 review, not on the current list. Keep `hystOpen` unmapped.
- Thyroidectomy, nephrectomy, ACL reconstruction, ankle fracture, breast reconstruction/augmentation: no PROSPECT guideline as of 12 Nov 2026.
- Hip fracture, liver resection: already in the app. Robotic prostatectomy: inside C18. Paediatric spinal fusion: inside `complexSpine` (scoliosis surgery).

---

## 4. Mapping fixes and missing technique chips

### Mapping (`PROCS` → `prospect:`)
All 25 `prospect:` keys resolve and no entry is unreferenced. The problems below were found by running the current keyword list against sample operation names (read-only test).

| # | Operation text | Maps now | Problem | Fix |
|---|---|---|---|---|
| M1 | "Laparoscopic sleeve gastrectomy", "Sleeve gastrectomy" | `gastrectomy` (no PROSPECT, ERAS gastrectomy) | the lookahead in the `gastrectomy` keyword looks *after* the word, but "sleeve" comes before it | new `gastrectomy` keyword |
| M2 | "Exploratory laparotomy with right hemicolectomy" | `lapColorectal` + PROSPECT | `lap.*` matches "laparotomy" | new `lapColorectal` keyword |
| M3 | "Open cholecystectomy", "… converted to open cholecystectomy" | `lapChole` + PROSPECT | PROSPECT is laparoscopic only | add `openChole` (no prospect) before `lapChole` |
| M4 | "Thyroid lobectomy", "Right hepatic lobectomy" | `thoracotomy` + PROSPECT | bare `lobectomy` in the thoracotomy keyword | extend `thyroid` and `liver` keywords (both come first) |
| M5 | "Laparoscopic inguinal hernia repair (TEP)", "Umbilical hernia repair", "Incisional hernia repair" | `inguinal` + PROSPECT | PROSPECT covers open inguinal repair only | add `herniaOther` (no prospect) before `inguinal`; narrow `inguinal` |
| M6 | "Laminectomy with posterolateral fusion L3-5" | `laminectomy` + PROSPECT laminectomy | belongs to complex spine | new `laminectomy` keyword |
| M7 | "ACDF …", "Posterior cervical laminectomy" | `laminectomy` + PROSPECT | both spine guidelines are lumbar / thoracolumbar | add `cervicalSpine` (no prospect) before `laminectomy` |
| M8 | "Lumpectomy …", "Wide excision of breast mass" | `breast` + PROSPECT | the 2026 guideline excludes minor breast surgery | move these words to `breastMinor` |
| M9 | "Uvulopalatoplasty" | `cleftPalate` + PROSPECT | paediatric cleft guideline | word boundary in `cleftPalate` keyword |
| M10 | "Robotic hysterectomy" | `hystOpen` (no PROSPECT) | robot-assisted laparoscopy fits `lapHyst` | add `robot` to `hystLap` keyword |
| M11 | "Laparoscopic appendectomy", "Open appendectomy" | none | no category | add `appendectomy` (C30) |
| M12 | "Laparoscopic liver resection" | `liver` + `openLiver` | PROSPECT is open resection | accept; card label says "Open liver resection" |
| M13 | "Emergency cesarean section", caesarean under GA | `cesarean` + PROSPECT | PROSPECT is elective + neuraxial | accept; new label says so (C16) |
| M14 | Gastric bypass | `bariatric` + `lapSleeve` | PROSPECT is sleeve only | accept; card label says so |

Keywords for M1–M10 (tested together with the unchanged ones on 82 operation names, 0 mismatches). Risk/grade/site values for the new categories are suggestions.

```js
// changed keywords (same position in PROCS)
lapColorectal: /(laparoscop|robot|\blap\b\.?).*(colect|anterior resection|sigmoid)/i
gastrectomy:   /^(?!.*sleeve).*gastrectomy/i
liver:         /hepatectomy|liver resection|(hepatic|liver) lobectomy|segmentectomy.*liver/i
inguinal:      /inguinal hern|lichtenstein|herniorrhaphy|hernioplasty/i
thyroid:       /thyroidectomy|thyroid lobectomy/i
breast:        /mastectomy|breast cancer|axillary (lymph node )?dissection/i
breastMinor:   /breast (mass|lump)|fibroadenoma|lumpectomy|wide (local )?excision.*breast|breast.*wide (local )?excision/i
laminectomy:   /^(?!.*(fusion|tlif|plif|instrument)).*(laminectomy|discectomy)/i
hystLap:       /(tlh|(lap|robot).*hysterectomy)/i
cleftPalate:   /cleft palate|\bpalatoplasty/i
cystectomy:    /(radical|partial|total)\s+cystectomy|cystoprostatectomy/i

// new categories (insert BEFORE the named one; first match wins)
// before lapChole:
P('openChole', 'ผ่าตัดถุงน้ำดีแบบเปิด', 'Open cholecystectomy', /\bopen\b.*cholecystectomy|cholecystectomy.*\bopen\b/i, { risk: 'int', grade: 'int', site: 'upperAbd' }),
// before pedHernia:
P('appendectomy', 'ผ่าตัดไส้ติ่ง', 'Appendicectomy', /append(ic)?ectomy/i, { risk: 'low', grade: 'int', prospect: 'appendicectomy', site: 'lowerAbd' }),
// before inguinal:
P('herniaOther', 'ผ่าตัดไส้เลื่อนผ่านกล้อง / ไส้เลื่อนผนังหน้าท้อง', 'Laparoscopic or ventral hernia repair', /(laparoscop|\blap\b|\btep\b|\btapp\b|robot).*hern|hern.*(\btep\b|\btapp\b)|(umbilical|incisional|ventral|epigastric|femoral|hiatal).*hern/i, { risk: 'low', grade: 'int', site: 'lowerAbd' }),
// before laminectomy:
P('cervicalSpine', 'ผ่าตัดกระดูกสันหลังส่วนคอ', 'Cervical spine surgery', /\bacdf\b|cervical.*(discectomy|fusion|laminectomy|laminoplasty)|(discectomy|fusion|laminectomy).*cervical/i, { risk: 'int', grade: 'major', closed: 1, site: 'spine' }),
// before prostatectomy (only if C32 is adopted):
P('prostatectomyOpen', 'ผ่าตัดต่อมลูกหมากแบบเปิด', 'Open radical prostatectomy', /(\bopen\b|retropubic).*radical prostatectomy|radical prostatectomy.*\bopen\b/i, { risk: 'int', grade: 'major', prospect: 'radProstateOpen', bleed: 1, site: 'lowerAbd' }),
```

Demo data (explicit `proc`, not guessed):
- data2.js 157: "Right herniotomy" in the ex-preterm infant has `proc: 'inguinal'`, so the open inguinal hernia PROSPECT card (dexamethasone, NSAID, block) shows for an infant. The earlier PROSPECT hernia review (2012) was explicitly in adults; I could not confirm that the 2020 update applies to infants. Should be `pedHernia`.
- data.js 120/124 and data2.js 147: the laparoscopic hemicolectomy plans contain `Transversus abdominis plane block`, which C2 moves to "not recommended". Either leave it as the clinician's choice or change to wound infiltration.
- Outside PROSPECT but found by the same test: "Ovarian cystectomy" and "Thyroglossal duct cystectomy" map to `cystectomy` (radical cystectomy, high risk, ERAS card). The `cystectomy` keyword in the block above fixes this; it also stops "cholecystectomy" falling into `cystectomy` if `lapChole` is ever narrowed.

### Missing technique chips (`TECH_GROUPS`)
| # | Chip to add | Group | Needed by |
|---|---|---|---|
| K1 | `Dexmedetomidine infusion` | Other | craniotomy (recommended), vats, sternotomy, cleftPalate (IV option) |
| K2 | `Suprazygomatic maxillary nerve block`, `Palatal nerve block` | Upper limb & neck blocks (or a new head-and-neck group) | cleftPalate first choice / alternative |
| K3 | `Intraperitoneal local anaesthetic` | Other | lapChole (alternative), appendicectomy (laparoscopic) |
| K4 | `Intercostal nerve block` (optional: `Rhomboid intercostal block`) | Chest wall & abdominal blocks | thoracotomy second-line |
| K5 | `Axillary nerve block (shoulder)` | Upper limb & neck blocks | rotatorCuff alternative. Not the same as the existing `Brachial plexus block (axillary)` |
| K6 | `IV magnesium infusion` (low priority) | Other | sternotomy optional adjunct |
| K7 | `Transversalis fascia plane block` (low priority) | Chest wall & abdominal blocks | cesarean alternative when no neuraxial morphine |
| K8 | `Epidural morphine (single dose)` (low priority) | Neuraxial | cesarean under epidural/CSE; vaginalTear |

Not needed:
- `Genicular nerve block`, and auto-adding `iPACK block`: neither is mentioned in PROSPECT TKA 2022.
- "Superficial parasternal block": the existing `Parasternal intercostal block` chip covers the sternotomy recommendation.
- `Intrathecal morphine`, `Fascia iliaca block`, `Femoral nerve block`, `PENG block`, `Ankle block`, `Scalp block`, `Pudendal nerve block`, `IV lidocaine infusion`, `Ketamine infusion` already exist. Every chip name used in the replacement lines exists today.
- `Superior trunk block` stays in the list but must leave the `tsa` entry.
- `Fascia iliaca block`: PROSPECT recommends the supra-inguinal approach (THA, hip fracture) and lists infra-inguinal as not recommended for THA. Renaming the chip would touch stored demo data, so the approach is stated in the text instead.

---

## 5. Verified correct (one line each)

- lapChole: year 2024; `BASIC`; `DEXA`; port-site infiltration; low-pressure pneumoperitoneum; rescue opioids; both chip lists.
- lapColorectal: year 2024; epidural not recommended; port-site infiltration recommended.
- openColorectal: year 2024; thoracic epidural first-line; continuous wound (pre-peritoneal) infusion as an alternative; `Epidural analgesia` chip.
- lapSleeve: year 2025 (online; issue Jan 2026); `BASIC`; `DEXA`; port-site infiltration.
- inguinal: year 2020; `BASIC`; `DEXA`; ilioinguinal/iliohypogastric block or wound infiltration; chips.
- hemorrhoid: year 2023; `BASIC`; pudendal block; topical metronidazole; laxatives; rescue opioids.
- breast: year 2026; `BASIC`; `DEXA`; paravertebral / PECS II / serratus anterior blocks and wound infiltration are all among the 2026 options.
- tka: year 2022; `BASIC`; `DEXA`; adductor canal block + periarticular LIA; femoral block and epidural not recommended.
- tha: year 2026; `BASIC`; `DEXA`; LIA, fascia iliaca and PENG all appear in the 2026 guideline (order corrected in C9).
- hipFracture: year 2024; fascia iliaca / femoral block before surgery; paracetamol; NSAID caution in older patients; spinal as an option; rescue opioids.
- laminectomy: year 2020 (online; issue 2021); `BASIC`; wound infiltration; rescue opioids; `Wound infiltration / wound catheter` chip.
- complexSpine: year 2021; `BASIC`; intra-operative IV ketamine; `Ketamine infusion` chip.
- rotatorCuff: year 2019; `BASIC`; `DEXA`; interscalene block, with suprascapular ± axillary as the alternative.
- tsa: year 2026; `BASIC`; `DEXA`; interscalene block.
- hallux: year 2025; `BASIC`; `DEXA`; ankle block as first choice.
- cesarean: year 2026; intrathecal morphine 50–100 mcg; epidural morphine 2–3 mg; paracetamol + NSAID after delivery; dexamethasone 8–10 mg; wound infiltration or TAP/QL/ESP when no intrathecal morphine; all four chips.
- lapHyst: year 2019; `BASIC`; `DEXA`; rescue opioids.
- radProstate: year 2021; `BASIC`; wound infiltration (true for open surgery).
- openLiver: year 2021; paracetamol (dose may need adjusting) and NSAID as the basic analgesics.
- vats: year 2022; `BASIC`; paravertebral or ESP block; serratus anterior as the alternative; thoracic epidural not recommended.
- thoracotomy: year 2025 (as in the paper's title; issue 2026); `BASIC`; thoracic epidural or paravertebral block as first-line.
- craniotomy: year 2023; paracetamol + NSAID; scalp block or incision-site infiltration; `Scalp block` chip.
- tonsil: year 2021; paracetamol + NSAID; `DEXA`; rescue opioids; no regional technique.
- cleftPalate: paracetamol + NSAID; suprazygomatic maxillary nerve block; year 2023 (online).
- sternotomy: year 2023; paracetamol; parasternal block; rescue opioids; `Parasternal intercostal block` chip.
- `RESCUE` ("opioids for rescue only") is stated in every PROSPECT guideline checked.
- Every `tech[]` name is in `TECH_GROUPS`; every `pain[]` name is in `LISTS.postopPain`.

---

## 6. Could not verify

- Full text was opened for only four papers (caesarean 2026, thoracotomy 2026, hallux 2026, hip fracture 2024). For all others I relied on the PROSPECT page / summary PDF plus the PubMed abstract, which agreed in every case.
  - No free full text: lap cholecystectomy 2024, lap colorectal 2024 (publisher page returned an error), open colorectal 2024, appendicectomy 2024, sleeve gastrectomy 2025, THA 2026, TSA 2026, breast 2026, sternotomy 2023, craniotomy 2023, laminectomy, prostatectomy 2021, lap hysterectomy 2019.
  - Free PMC full text exists but was not opened: rotator cuff, tonsillectomy, TKA, VATS, complex spine, open liver, cleft palate, haemorrhoid surgery.
- Open inguinal hernia: whether the 2020 update is limited to adults was not confirmed (the 2012 PROSPECT review was in adults).
- Open inguinal hernia paper (Acta Anaesthesiol Belg 2020): not in PubMed; only the PROSPECT pages and summary PDF were read. Whether spinal anaesthesia is formally "not recommended" for hernia repair is unclear (one page summary said neuraxial techniques, the PDF table lists only epidural analgesia), so it is left out of C5.
- "Not recommended" tables that the site shows only as images (VATS, rotator cuff, tonsillectomy, inguinal hernia, haemorrhoidectomy, TSA, hallux, thoracotomy, caesarean): the one image fetch tried (TSA) failed, so the images were not read. The lists were taken from summary PDFs (TSA, rotator cuff, tonsillectomy, inguinal hernia, haemorrhoidectomy), full text (hallux, thoracotomy, caesarean) or the pre-/intra-operative page (VATS).
- TSA 2026: whether the scope is anatomic, reverse or both is not stated on the page or in the abstract.
- THA 2026: femoral nerve block and epidural are not in the 2026 not-recommended list I could read; the line in C9 rests on the 2021 abstract plus the 2026 statement that core recommendations are unchanged.
- Dexamethasone dose: PROSPECT gives no dose for lapChole, lapSleeve, inguinal, rotatorCuff, tonsil, breast. The app's "single dose" wording is right; do not add a number.
- Archived pages (Abdominal Hysterectomy 2006, Herniorraphy 2004, Thoracotomy 2015): existence confirmed, content not reviewed.
- ERAS lines were not checked (out of scope). Where ERAS and PROSPECT cards will now differ (liver, laparoscopic colorectal), I did not verify the ERAS side.
- Web pages were read through a summarising fetch tool; individual wording may be paraphrased. Items marked "high" were confirmed by two independent sources.

---

## 7. Sources opened

PROSPECT site (esraeurope.org), all opened 12 Nov 2026:
- Listing: https://esraeurope.org/prospect/ ; publications list: https://esraeurope.org/about-prospect/
- Summary pages for all 27 procedures (URLs in section 1), plus the publication pages for TSA, breast, appendicectomy, caesarean, cleft palate, craniotomy, haemorrhoidectomy, lap colorectal, open colorectal, thoracotomy, sternotomy, vaginal delivery, inguinal hernia.
- Sub-pages: inguinal hernia pre-/intra-operative and postoperative; lap hysterectomy postoperative and "Literature update 2020"; VATS pre-/intra-operative; TKA pre-/intra-operative; abdominal hysterectomy 2006 summary.
- Summary PDFs: TSA (2026/10/Summary-recommendations_TSA_EN.pdf), haemorrhoidectomy (2023/06/…Haemorrhoidectomy_2022_EN.pdf), inguinal hernia (2020/08/…Hernia-repair_2019_ENG.pdf), rotator cuff (2019/10/…Rotator-cuff-repair_surgery_EN.pdf), tonsillectomy (2020/12/…Tonsillectomy_2019_EN.pdf), hip fracture (2024/03/…Hip-fracture-repair-surgery_2023_EN.pdf), prostatectomy (2021/11/…Prostatectomy_2021_EN_v1.0.pdf), lap colorectal (2024/04/…Laparoscopic-colorectal-surgery_EN.pdf) — all under https://esraeurope.org/wp-content/uploads/

Papers (according to PubMed; A = abstract, FT = PMC full text):
- Caesarean 2026 — Crowe et al., Anaesthesia 2026;81:819–839. PMID 41693258, PMC13161748 (FT). https://doi.org/10.1111/anae.70141
- Open thoracotomy 2026 — Lemoine et al., Anaesthesia 2026;81:541–555. PMID 41521792, PMC12973352 (FT). https://doi.org/10.1111/anae.70123
- Hallux valgus 2026 — Wust et al., Eur J Anaesthesiol 2026;43:11–18. PMID 41122054, PMC12700695 (FT). https://doi.org/10.1097/EJA.0000000000002302
- Hallux valgus 2020 — Korwin-Kochanowska et al., Reg Anesth Pain Med 2020;45:702–708. PMID 32595141 (A). https://doi.org/10.1136/rapm-2020-101479
- TSA 2026 — Mrazek et al., Anaesthesia 2026 (online 22 Oct 2026). PMID 42910655 (A). https://doi.org/10.1111/anae.70427
- THA 2026 — Carella et al., Anaesthesia 2026 (online 20 Jul 2026). PMID 42473710 (A). https://doi.org/10.1111/anae.70299
- THA 2021 — Anger et al., Anaesthesia 2021;76:1082–1097. PMID 34015859 (A). https://doi.org/10.1111/anae.15498
- Breast 2026 — Desai et al., Anaesthesia 2026;81:1710–1730. PMID 42581686 (A). https://doi.org/10.1111/anae.70313
- Breast 2020 — Jacobs et al., Anaesthesia 2020;75:664–673. PMID 31984479 (A). https://doi.org/10.1111/anae.14964
- Sleeve gastrectomy 2025 — Debel et al., Eur J Anaesthesiol 2026;43:19–33. PMID 41078236 (A). https://doi.org/10.1097/EJA.0000000000002296
- Sleeve gastrectomy 2019 — Macfater et al., World J Surg 2019;43:1571–1580. PMID 30719556 (A). https://doi.org/10.1007/s00268-019-04934-y
- Lap cholecystectomy 2024 — Bourgeois et al., Eur J Anaesthesiol 2024;41:841–855. PMID 39129451 (A). https://doi.org/10.1097/EJA.0000000000002047
- Lap colorectal 2024 — Lirk et al., Eur J Anaesthesiol 2024;41:161–173. PMID 38298101 (A). https://doi.org/10.1097/EJA.0000000000001945
- Open colorectal 2024 — Uten et al., Eur J Anaesthesiol 2024;41:363–366. PMID 38420876 (A). https://doi.org/10.1097/EJA.0000000000001978
- Appendicectomy 2024 — Freys et al., Eur J Anaesthesiol 2024;41:174–187. PMID 38214556 (A). https://doi.org/10.1097/EJA.0000000000001953
- Vaginal delivery 2025 — Luxey et al., Reg Anesth Pain Med 2025;50:503–513. PMID 38772634 (A). https://doi.org/10.1136/rapm-2024-105478
- Cleft palate — Suleiman et al., Reg Anesth Pain Med 2024;49:635–641. PMID 38124208 (A). https://doi.org/10.1136/rapm-2023-105024
- Sternotomy — Maeßen et al., Eur J Anaesthesiol 2023;40:758–768. PMID 37501517 (A). https://doi.org/10.1097/EJA.0000000000001881
- Craniotomy — Mestdagh et al., Eur J Anaesthesiol 2023;40:747–757. PMID 37417808 (A). https://doi.org/10.1097/EJA.0000000000001877
- Haemorrhoid surgery — Bikfalvi et al., Eur J Anaesthesiol Intensive Care 2023;2(3):e0023. PMID 39917290 (A). https://doi.org/10.1097/EA9.0000000000000023
- TKA — Lavand'homme et al., Eur J Anaesthesiol 2022;39:743–757. PMID 35852550 (A). https://doi.org/10.1097/EJA.0000000000001691
- VATS — Feray et al., Anaesthesia 2022;77:311–325. PMID 34739134 (A). https://doi.org/10.1111/anae.15609
- Laminectomy — Peene et al., Eur Spine J 2021;30:2925–2935. PMID 33247353 (A). https://doi.org/10.1007/s00586-020-06661-8
- Complex spine — Waelkens et al., Eur J Anaesthesiol 2021;38:985–994. PMID 34397527 (A). https://doi.org/10.1097/EJA.0000000000001448
- Prostatectomy — Lemoine et al., Anaesth Crit Care Pain Med 2021;40:100922. PMID 34197976 (A). https://doi.org/10.1016/j.accpm.2021.100922
- Tonsillectomy — Aldamluji et al., Anaesthesia 2021;76:947–961. PMID 33201518 (A). https://doi.org/10.1111/anae.15299
- Open liver resection — Dieu et al., Reg Anesth Pain Med 2021;46:433–445. PMID 33436442 (A). https://doi.org/10.1136/rapm-2020-101933
- Caesarean 2021 — Roofthooft et al., Anaesthesia 2021;76:665–680. PMID 33370462 (A). https://doi.org/10.1111/anae.15339
- Rotator cuff — Toma et al., Anaesthesia 2019;74:1320–1331. PMID 31392721 (A). https://doi.org/10.1111/anae.14796
- Lap hysterectomy — Lirk et al., Reg Anesth Pain Med 2019;44:425–436. PMID 30914471 (A). https://doi.org/10.1136/rapm-2018-100024
- PROSPECT methodology update — Joshi et al., Anaesthesia 2023;78:1386–1392. PMID 37751453 (A). https://doi.org/10.1111/anae.16135
- Hip fracture — Pissens et al., Acta Anaesthesiol Belg 2024;75:15–31 (journal PDF opened): http://www.actaanaesthesiologica.be/assets/267/ActaAnaesthBelg-75-15.pdf
- Open inguinal hernia — Coppens et al., Acta Anaesthesiol Belg 2020;71:45–56 (citation from the PROSPECT publication page; paper itself not opened).

PubMed searches run (2019–2026) for further PROSPECT guidelines: corporate author "PROSPECT Working Group"; PROSPECT + pain + recommendations/guideline in title; Joshi GP + PROSPECT 2024–2026; PROSPECT/procedure-specific + ACL, ankle fracture, thyroidectomy, nephrectomy, abdominal hysterectomy, breast reconstruction/augmentation, scoliosis, spinal fusion. No guideline beyond the 27 above was found.

Project files read (not modified): src/kb.js, src/lists.js, src/helpers2.js, src/schemas.js, src/data.js, src/data2.js.
