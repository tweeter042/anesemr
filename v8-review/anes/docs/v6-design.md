# v6 design (28 Nov 2026) — short version; research is in research/I-v6.md, running notes in docs/v6-plan.md

## Principles
- Existing identity stays (teal on cool grey, IBM Plex Sans Thai, Thai first + English). New things must look like they were always there.
- Every new clinical statement carries its source; Thai department documents are shown as "ตัวอย่างจากโรงพยาบาลมหาวิทยาลัยไทย", never as national rules. What could not be read is said so on the screen and in the change log.
- Mock data only. New records live in the browser (S.db) and reset on reload; the only thing that leaves the browser is what the patient sends (questionnaire, and now the post-op follow-up) through the existing small store.
- Nothing existing changes behaviour: p.labs / p.labsAt / p.cxr / p.ekg / p.echo / p.blood stay as the "latest result" snapshot (kb-inv.js reads them); p.flags.da stays.
- New CSS classes are prefixed per module (rs- results, sim- images, bl- blood, al- alerts, ins- instructions, fu- follow-up, ql- quality, rd- readiness, cd- controlled drugs, lb- logbook, cr- crisis, ch- charts, ix- icon extras) because .card .flag .pic .item .tab .legend .spark … are taken.

## Files (build order: icons after core; the rest before app.js)
icons.js · charts6.js (line/bar chart with hover, focus and table view) · simimg.js (SVG pictures) · results.js (repository + pages) · blood.js · alerts.js · pt-ins.js · pt-fu.js · i18n/pt6-{12 codes}.js (Object.assign into PT_DICT) · quality.js · readiness.js · logbook.js · crisis.js · v6nav.js (systems, routes, proposals page, sources) · styles: appended block in styles.css.

## Icons
ICON moves to icons.js (20×20, stroke 1.6, round caps). ~70 glyphs. Always beside text. Used in: menus, system tiles, page headers (PAGE_ICON by route, drawn by pageHead), count tiles, form section headers (SEC_ICON by section id), main buttons, result kinds, status marks (shape + word, never colour alone).

## Charts (dataviz skill)
Forms: stat tile with 12-month sparkline; line for change over time; ranked bars for incident types; meter for logbook progress. No pie, no dual axis. One series = teal #008A9B; comparison = orange #D9622B; third = violet #7A5AE0 (validator: all checks pass on white). Status colours stay the app's ok/warn/bad tokens and always come with a shape and a word. Lines 2 px, markers r 4 with 2 px white ring, hairline grid #E7ECED, text in ink tokens, hover + keyboard focus tooltip, "ดูเป็นตาราง" table for every chart.

## Results database
S.db.res[pid] = [{ id, kind: lab|cxr|ekg|echo|pft|ct|us, at, … }]
- lab: { vals: {Hb: 12.4, …}, src } ; LABS catalogue = panels, units, reference range (sex-specific where needed), example critical limits.
- pictures: { title, tech, find: L(), imp: L(), by, img: { t, o } } drawn by simimg.js; every picture says "ภาพจำลอง / Simulated image".
- Seeded from the existing snapshot (latest) + generated history (seeded RNG) + hand-written showcase trends; extra showcase studies (PFT, CT, US, echo).
- Adding a result (staff, in this browser) updates the snapshot: p.labs = analytes from records within 30 days before the newest record, p.labsAt = newest; p.cxr/p.ekg/p.echo = newest report text (+ …At).
- Screens: V.results (database home: search, filters, sample gallery) · V.resultsPt (one patient: timeline list + viewer; lab table by date with flags and trend chart; picture viewer with report, zoom, invert for X-ray, compare with previous) · buttons in the patient banner and in the pre-op "investigations" section.

## Blood readiness and anemia
p.bb = { abo, rh, screen: neg|pos|pending|none, sampleAt, xm (units crossmatched), note } parsed from p.blood for seeded patients. MSBOS_EX (example schedule by procedure key; rule from the Chiang Mai paper: T&S when Ti < 0.5 / %T < 30, else crossmatch 1.5 × Ti). bloodReady(case) → ok | ts | short | none | wait with reasons; anemia(p) by WHO 2024 with severity. Card in pre-op "preparation", chip on the OR board and case list, page V.blood (today's cases), mock actions (send group & screen, request crossmatch).

## Alert registry and card
S.db.alerts = [{ id, pid, type: da|mh|anaph|sux|aware|other, date, by, caseId, d: {type-specific fields}, status }]. Seeded from p.flags.da + examples. Banner chips, one pop-up per patient per session (replaces the DA-only pop-up, same wording for DA), OR board mark, page V.alerts, form, printable card (credit-card size, Thai front / English back) and A4 letter. Prompt to register from a recorded complication.

## Patient side (14 languages, reading aloud, text size — reuse v5 shell)
- Instruction sheet: link ?i=<payload>&l=xx. Payload (base36 text, no patient identity): version, surgery date, scheduled time, arrival time, flags (ODS, child feeds, spinal/block, GLP-1 four-hour rule, CPAP, inhaler …), medicines as [drug index in DRUGS, action, days]. ≤ 12 medicines so the QR stays within version 10. Staff: builder dialog from a case / clinic visit, QR + link + printable Thai/English sheet. Nothing is stored on the server.
- Follow-up: link ?q=CODE&p=Pn&f=1[sbg]&l=xx → PT.kind 'fu' → short question set → STORE.put({kind:'fu'}) → staff page V.followup: "ต้องโทรกลับ" (reasons), "ตอบแล้วปกติ", "ยังไม่ตอบ"; record the call; copy answers into the post-op visit.
- Code.gs: boot params i, f; stored record keeps kind ('pq' | 'fu'). Index rows gain a 4th element (kind).

## Quality, safety, training
- Incidents S.db.inc: from complications recorded in cases (auto, "needs review") + mock history + new reports. Review form follows PAAd Thai (related factors, contributing, mitigating, corrective strategies, preventability), HA severity A–I, status (reported → reviewed → M&M → closed). Indicators: 12 months of mock aggregates + current month; tiles + one detail chart + table; M&M list.
- Readiness S.db.rd[date][loc][list]: anesthesia machine (ASA 2008: 15 daily, 8 before each case), emergency cart, difficult-airway cart, MH kit, LAST kit; faults stay open until fixed. Controlled drugs S.db.cd: stock + transactions (receive, issue, use, waste with witness, return, count); reconciliation against each case's drug log.
- Logbook S.db.lb: counted from cases (providers) + mock history; example minimums (labelled, admin can edit); EPA 1–10 with entrustment level 1–5; sign-off by supervisor.
- Crisis manual: MH, LAST, anaphylaxis, CICO, massive hemorrhage, cardiac arrest; weight from the case or typed; steps with tick + time; repeating timers; "log into the anesthetic record" (events) and links to incident report and alert card. Source and its status on every card.

## Navigation
New systems: data "ฐานข้อมูลผู้ป่วย" (results, alerts) · qs "คุณภาพและความปลอดภัย" (incidents, indicators, readiness, controlled drugs, crisis manual) · edu "การฝึกอบรม" (logbook). OR system gains: blood readiness, post-op follow-up, crisis manual. Pre-op systems gain the instruction-sheet button. Shared views: resultsPt, crisis, proposals. External users (surgeon, internist) keep one system and reach results from the patient banner.

## Tests (new suites)
icons · results (repository, snapshot rule, pictures, viewer, trend, add) · blood · alerts · instructions (payload round trip, QR size, 14 languages) · followup (flags, store, staff list) · quality · readiness · logbook · crisis (every dose calculation) + i18n / a11y / layout / sweep / changelog / server / gasmode updated.
