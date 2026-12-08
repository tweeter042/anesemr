# Anes EMR — anesthesia record prototype (Thai / English)

Mock-data web app for Google Apps Script. All patients are fictitious; edits live only in the browser and reset on reload.
One exception since v4: answers to the patient questionnaire pass through a small temporary store on the Apps Script side, so that a phone can
send them to a staff screen on another device (see "Patient questionnaire and the shared store"). Never enter real patient data.

- Script ID: 1THR9xiyLzD_oQ7LwXREuQoGSae3SeziDTNTVpVyI6aZJLKxMAMCcFufg
- Web app URL: https://script.google.com/macros/s/AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq/exec
- Deployment ID: AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq

## Redeploy new code WITHOUT changing the URL

Editor: paste the new Index.html AND Code.gs (since v4 Code.gs holds the questionnaire store and passes the link's parameters to the page —
the two files must come from the same build), Save, then
Deploy > Manage deployments > select the existing deployment > pencil (Edit) > Version: New version > Deploy.
Never use "New deployment" — that creates a different URL. The web app URL is also written into the page (`APP_URL` in src/store.js) because the
QR codes for patients point at it.

Code.gs uses only HtmlService, PropertiesService, CacheService and LockService — none of them needs an authorization scope, so a new version
does not ask the owner to approve anything. `tests/server.test.js` fails if another service is added.

clasp (optional):
    clasp clone 1THR9xiyLzD_oQ7LwXREuQoGSae3SeziDTNTVpVyI6aZJLKxMAMCcFufg
    # copy dist/Index.html and dist/Code.gs into the clone, then
    clasp push
    clasp deploy --deploymentId AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq --description "v2"

## Source layout (edit src/, then `python3 build.py` → dist/)

build.py concatenates the files below, in this order, into one script inside dist/Index.html.

- src/lists.js            option lists (from the HIS-Anes-VJR spec), review-of-systems items, syringe-label colour classes
- src/core.js             state, TH/EN helpers, schema-driven form engine (ASA floor, picture choices, grouped chips, card tables), events
- src/kb-asa.js           ASA PS example rules (ASA-approved examples force the floor; the app's own rules are advisory)
- src/kb-tech.js          anesthetic technique chips by category
- src/kb-comp.js          complication lists (intra-op, PACU, post-op)
- src/kb-drugs.js         generic-drug catalogue (239 drugs) with pre-op instruction, other guidance, restart advice and source
- src/kb-procs.js         procedure categories: keyword matching, ESC 2022 surgical risk tier, grade, ERAS / PROSPECT links
- src/kb-eras.js          ERAS Society pathways (23) and the shared ERAS items
- src/kb-prospect.js      PROSPECT procedure-specific pain recommendations (27)
- src/kb-inv.js           pre-operative test rules (each reason carries its source), DASI
- src/kb-airway.js        Cormack–Lehane and Mallampati drawings
- src/data.js, data2.js   mock patients, cases, consults, clinic, ward, APS and chronic pain records
- src/schemas-base.js     shared form helpers and scores (STOP-BANG, Apfel, POVOC, Aldrete, Modified PADSS, 4AT …)
- src/schemas-cv.js       pre-op sections: cardiovascular evaluation (AHA/ACC 2026), CIED, RCRI
- src/schemas-inv.js      pre-op section: investigations
- src/schemas-prep.js     pre-op section: preparation and fasting (RCAT fasting guideline 2021)
- src/schemas.js          all other forms: pre-op, intra-op, recovery room, post-op, consult request/reply, PAC, ward consult, APS, chronic pain
- src/chart.js            anesthesia-record style vital-sign chart (SVG)
- src/helpers.js          clinical calculators and renderers (MAP, BMI, IBW/EBV, MABL, GCS, dental chart, body map)
- src/helpers2.js         problem list, medication summary, ERAS and PROSPECT cards, consult auto-summary
- src/helpers-cv.js       cardiac pathway and CIED recommendations
- src/helpers-inv.js      investigation checklist
- src/changelog.js        CHANGE LOG data: version, date of change, AI model, AI version, model ID, changes, known limits
- src/views.js            pages (incl. Reference & scores, Change log)
- src/screening.js        v4: patient questionnaire (PQ), clinician findings, special anesthesia requirements, the rule catalogue (SCR_RULES, every
                          rule with its source), internist triggers (scrEval), preliminary ASA and triage (triageEval)
- src/store.js            v4: link parameters, the shared questionnaire store (google.script.run on Apps Script, localStorage when opened as a
                          file), polling, and the QR code encoder
- src/users.js            v4: sample users and levels, sign-in, systems and their menus, system chooser, presentation examples, rules page, admin pages
- src/consultflow.js      v4: the pre-op consultation pathway — new request (surgeon), internist step, triage, reply rights, co-signature, lists
- src/worklists.js        v4: pre-op clinic worklist (OPD/ODS), clinic visit with the patient's answers, QR dialog, questionnaire list
- src/patient.js          v4/v5: the separate patient system (language picker, identity check, questions, review, send; text size, listen
                          buttons, native radio / check boxes, focus kept on redraw, error summary)
- src/flags.js            v5: 14 national flags as inline SVG — GENERATED by tools/gen_flags.py (edit the generator, not the file)
- src/pt-i18n.js          v5: the 14 languages, drug names per language (RX, rule: local name + international name in brackets), patient
                          interface text (PT_UI, Thai/English), ptInstall() which merges the dictionaries, fonts, text-size steps, sources
- src/i18n/pt-<code>.js   v5: one dictionary per language (zh es ja my ms lo km vi ru fr ko id): PT_DICT.<code> = { key: text } — the same
                          191 keys in every file; drug names as {warfarin}-style marks filled from RX
- src/pt-speech.js        v5: reading aloud with the device's voices (voice choice, short pieces, stop, no-voice state), patient icons
- src/data3.js            v4: more mock patients, consultations in every state of the pathway, clinic appointments, seeded questionnaires
- src/icons.js            v6: 91 line icons (ICON, ico), the icon of each page (PAGE_ICON) and of each form section (SEC_ICON)
- src/charts6.js          v6: charts — line chart with read-out, keyboard access and table view (ch6Line), sparkline, ranked bars, meter
- src/simimg.js           v6: simulated pictures drawn by the app: chest X-ray, 12-lead EKG, echo, flow–volume loop, CT, ultrasound
- src/results.js          v6: results repository (db.res), laboratory catalogue with example ranges and critical limits, templates, seeding
- src/results-ui.js       v6: results database pages (V.results, V.resultsPt), viewers, add-result dialog
- src/blood.js            v6: blood readiness (type and screen / crossmatch, example blood-order schedule) and anemia (WHO 2024)
- src/alerts.js           v6: anesthesia alert registry, alert card and letter, pop-up, printModal()
- src/pt-ins.js           v6: the patient's instruction sheet before surgery — the sheet travels inside the link (?i=CODE&l=xx)
- src/pt-fu.js            v6: follow-up after surgery by the patient (?q=CODE&p=PID&f=1sbg), staff list, call record, copy to the post-op visit
- src/i18n/pt6-<code>.js  v6: the 83 new patient texts per language, merged into PT_DICT.<code> (274 keys in all)
- src/quality.js          v6: incident registry (db.inc; complications in records enter by themselves), review, M&M list, 13 indicators
- src/readiness.js        v6: daily readiness checks (ASA 2008 machine checkout, carts, kits) and the controlled-drug register
- src/logbook.js          v6: trainee logbook — counts from records, example minimums, 10 EPAs × 5 levels, sign-off
- src/crisis.js           v6: crisis manual, six cards; crDoses(w, age) holds every number shown
- src/v6nav.js            v6: the new systems (data, qs, edu) and menu entries, seeding (v6Seed), patient-header buttons, source lists
                          for the reference page (SOURCES_V6), the proposals page, test hooks (window.AnesEMR.v6)
- src/pics7.js            v7: airway-test pictures (interincisor gap, upper lip bite test, thyromental distance, neck movement) and the
                          four Bromage pictures; the option lists that carry them (AW7_*); nausea options for the recovery table (REC7_NV)
- src/regfigs7.js         v7: block height on the body (DERM7, derm7SVG — only T4, T6, T10 are tied to landmarks) and nerve-block areas
                          (BLK7: 17 blocks, each with the source words it is drawn from; blk7HTML asks for the side)
- src/figs7.js            v7: THE FIGURE KIT every picture is built with — fgFold (folding picture), fgSteps / fgFlow (pathways), fgGauge
                          (banded scale), fgCols (columns by score), fgBody (body outline, front and back), fgStrip, fgUnits, fgRail
- src/prepfigs7.js        v7: fasting bar (fast7Model, fast7SVG), medicine calendar (med7Model, med7Strip), ERAS phase rail — for staff
                          screens and, without words, for the patient's instruction sheet
- src/crfigs7.js          v7: the overview picture of each crisis card (crFigHTML); every number comes from crDoses / CR_DEF
- src/riskfigs7.js        v7: risk scores as pictures (SC7, sc7FigHTML), the cardiac path of this patient (cv7State, cv7FlowHTML), the
                          consultation pathway (cf7FlowHTML), pre-op trends (pre7TrendsHTML), the one-page risk summary (V.riskSum)
- src/painfigs7.js        v7: APS graphs (pain at rest / on movement, sedation, respiratory rate), chronic pain graphs (pain score, MME),
                          the pain body map (bodyMap7 — same stored values as before)
- src/orfigs7.js          v7: the theatre day on a timeline (or7Model, or7TimelineHTML) and the recovery-room graphs (rec7HTML)
- src/qfigs7.js           v7: incidents by kind and severity, readiness over four weeks, controlled drugs per month, EPA progress
- src/v7nav.js            v7: mock data for the graphs (v7Seed, called after v6Seed), SOURCES_V7 for the reference page, test hooks
                          (window.AnesEMR.v7)
- src/adv8.js             v8: the preparation-advice sheet after the clinic visit (ADV8 topics and their sources, adv8Facts, adv8Model,
                          adv8Render, print; test hooks V8_HOOKS) — written in another chat; see its header before changing it
- src/pt-pics8.js         v8.1: pictures of the patient's questionnaires — 56 pictograms (PPIC, same format as icons.js), which picture
                          each question, part, answer and activity gets (PQ_PIC, PQ_SEC_PIC, PQ_OPT_PIC, DASI_PIC), the rule for answers
                          (pqOptPics: a picture of its own for every answer that names a thing, none for "none / other / do not know",
                          no pictures at all when two would be the same), the row of parts (pqStepperHTML). RULES AT THE TOP OF THE FILE.
- src/app.js              shell, navigation, actions, test hooks (window.AnesEMR.kb, .v4, .v5, .v6, .v7, .v8, .login, .logout, .patient)
- src/styles.css          light minimal theme; desktop sidebar ≥ 1024, tablet icon rail 641–1023, phone drawer + bottom bar ≤ 640
- src/index.template.html page skeleton; `/*__BOOT__*/` is replaced by Code.gs with the link's parameters (must appear exactly once)
- src/v10.js, abx10.js    v10: positions and surgical-site picture, airway devices, fluids, monitoring, APS methods, one OR system filtered by
  place, Premium system, antibiotic prophylaxis (abx10.js), diagnosis from the surgical team, local-anesthesia cases.
- src/h10.js              v10: Brugada (lists, alert, ECG templates), mechanical circulatory support, the sample patients P105–P167
  (h10Seed, called before the v6 pass) and the patients a user adds (kept in localStorage, key anesemr.userSamples.v10).
- src/cp10.js             v10: chronic pain questionnaire answered by the patient through a QR link (`?c=1o` outpatient, `?c=1i` inpatient).
  gas/Code.gs passes `c` and keeps `kind: 'cp'`, so Code.gs changed in v10.
- src/info10.js           v10: SCALE_INFO (what each scale measures, how to read it, its source), the "about this scale" fold under every
  scored field, and srcLinkHTML, which gives every source on the reference page a link.
- src/k10.js              v10: the six systems of the proposals page: sedation outside the OR (`nora`), labour analgesia (`labour`), team
  allocation (`team`, rules in db.team.rules, edited by the administrator), anemia before surgery (`anemia`), the equipment register
  (`equip`) and the crisis drill log (`drills`), the last two inside the quality system. kSeedPre adds people before the v6 pass.
- gas/Code.gs             doGet (serves the page, passes validated link parameters) and the questionnaire store: qPut, qList, qGet
- gas/appsscript.json     manifest (web app: execute as the deploying user, anyone can open)

## Users, levels and systems (v4)

Sign-in is simulated (no real authentication). Every sample account uses the password `demo`; the sign-in page lists them and signs in on one tap.

| Level | Accounts | Can do |
|---|---|---|
| 1 Administrator | admin01, admin02 | users, levels, rule settings, activity log; clinical systems read-only |
| 2 Anesthesiologist | anes01, anes02, anes03 | everything clinical; answers any consultation; co-signs; changes the route |
| 3 Anesthesiology resident | res01, res02, res03 | answers any consultation as a draft — needs an anesthesiologist's co-signature |
| 4 Nurse anesthetist | na01, na02, na03 | answers consultations triaged to a nurse anesthetist; escalates; co-signs a student's reply on those |
| 5 Student nurse anesthetist | sna01, sna02 | drafts on nurse-anesthetist consultations — needs a co-signature |
| (simulated, outside anesthesia) Surgeon | surg01–surg04 | sends consultations from OPD / IPD, completes the screening, sends to the internist |
| (simulated, outside anesthesia) Internist | med01, med02 | answers the pre-anesthesia medical consultation |

After sign-in the user chooses a system: Operating room, Pre-op clinic OPD/ODS, Pre-op consultations IPD, Acute pain, Chronic pain, Ward
consultations (anesthesia levels); Surgeon; Internist; Administration. Each system has its own menu; the chip in the top bar switches system.

v6 adds three systems for the anesthesia levels and administrators — Patient database (results, alert registry), Quality and safety
(incident registry, indicators, readiness checks, controlled-drug register, crisis manual) and Training (logbook): 9 systems for the
anesthesia team, 10 for administrators. Who may do what in v6:

| v6 function | Who |
|---|---|
| add a result, register an alert | anesthesia levels (alerts: not students) |
| give the instruction sheet, issue a follow-up QR, record the call | anesthesia levels |
| report an incident | anesthesia levels; review / M&M / close: anesthesiologists and administrators |
| readiness checks | anesthesia levels (administrators read only) |
| controlled-drug register | anesthesiologists, residents, nurse anesthetists (students and administrators read only) |
| sign off logbook cases | anesthesiologists; nurse anesthetists for students · EPA levels: anesthesiologists · example minimums: administrators |
| crisis manual | anesthesia levels; writes into the record while the patient is in theatre or recovery |

## Pre-op consultation pathway (v4)

1. The surgeon sends a request from OPD or IPD and states any special anesthesia requirement.
2. The screening questionnaire (answered by the patient, or filled in by the surgeon) and the clinician findings must be complete.
3. A trigger at level "required" forces an internist consultation first — sent here, or an existing result recorded (≤ 90 days). Emergencies skip it.
4. Triage: preliminary ASA 1–2 and no special requirement → a nurse anesthetist may take it; ASA ≥ 3, a non-routine airway device or
   high-risk surgery → an anesthesiologist (the service's own rules), plus proposed rules. Triage is recomputed live from the current rules.
5. The anesthesia team replies; a nurse anesthetist can always escalate; trainee replies need a co-signature.

Every rule, its source and its level are on the page "Pathway and screening rules" (Help menu); an administrator can switch each rule
(Administration → Screening and triage rules). The same page has ten presentation examples that open with the right account.
Research notes: research/G-screening-triage.md. Design notes: docs/v4-design.md, docs/v4-plan.md.

## Patient questionnaire and the shared store (v4, languages v5)

- The patient system is the same page opened with `?q=CODE&p=PATIENT[&o=1][&l=LANG]` (from the QR code a staff member shows) or `?app=patient`.
  It shows only the questionnaire: language picker (skipped when the link carries `l=`), identity check by year of birth, plain-language
  questions, review, send. Languages: th en zh es ja my ms lo km vi ru fr ko id. The QR dialog can preset the language.
- v5 accessibility: target WCAG 2.2 level AA (the basis of the Thai TWCAG 2025), text contrast ≥ 7:1, targets ≥ 44 × 44 px, text size in four
  steps (remembered on the device under `anesemr.pt`), states shown by shape and words as well as colour, reading aloud with the device's
  voices (hidden, with a note in the patient's language, when the device has none — Burmese and Lao on most devices).
- To add or change a patient text: Thai and English live in src/screening.js (PQ) / src/kb-inv.js (DASI) / src/pt-i18n.js (PT_UI); every other
  language in src/i18n/pt-<code>.js under the same key. `tests/i18n.test.js` fails if any language is missing a key.
- On Apps Script the answers go through `google.script.run` to script properties: one property per questionnaire plus an index. Limits: 60
  questionnaires, 24 hours, 6,000 characters as sent, 8,000 bytes as stored; keys and values are whitelisted (`cleanAns_`). Staff screens poll the
  index (cached) and fetch only what is new: while a QR dialog is open, every 4 s for one code for 5 minutes and then every 20 s up to
  30 minutes (v5); every 45 s on the pre-op lists; and on demand.
- What is stored: the code, the internal patient id (P…), the language, the answers and the server time. No name and no HN.
- Anyone who has the web app link can write to this store. It is for mock data only. To empty it by hand (for example after a rehearsal,
  because answers stay for 24 hours on every device): Apps Script editor > Project Settings > Script Properties > Edit script properties >
  delete every `q_…` row (the `q_idx` row too) > Save. Or rename `clearQuestionnaireStore_` without the trailing underscore, run it, and
  rename it back. The cached index can list a deleted code for up to 6 hours; nothing is shown for it.
- Opened as a local file (tests) the same calls use localStorage, so two pages in one browser behave like two devices.

## Change log

The app has a Change log page (Help → Change log; also the version tag in the top bar). For every release add ONE entry at the top of
`CHANGELOG` in src/changelog.js: version, date of change, AI model, AI version, model ID, Apps Script version, request, changes, known limits.
`tests/changelog.test.js` checks that every entry is complete.

| Version | Date of change | AI model | AI version | Model ID | Apps Script version |
|---|---|---|---|---|---|
| v8.1 | 6 Dec 2026 | Claude Fable | 5.2 | claude-fable-5-2 | 11 |
| v8 | 6 Dec 2026 | Claude Opus | 5.5 | claude-opus-5-5 | 10 |
| v7 | 29 Nov 2026 | Claude Fable | 5.2 | claude-fable-5-2 | 9 |
| v6.1 | 29 Nov 2026 | Claude Fable | 5.2 | claude-fable-5-2 | 8 |
| v6 | 28 Nov 2026 | Claude Fable | 5.2 | claude-fable-5-2 | 7 |
| v5.1 | 22 Nov 2026 | Claude Opus | 5.5 | claude-opus-5-5 | 6 |
| v5 | 22 Nov 2026 | Claude Opus (first part: Claude Fable) | 5.5 (5.2) | claude-opus-5-5 (claude-fable-5-2) | 5 |
| v4 | 15 Nov 2026 | Claude Fable | 5.2 | claude-fable-5-2 | 4 |
| v3 | 13 Nov 2026 | Claude Fable | 5.2 | claude-fable-5-2 | 3 |
| v2 | 5 Nov 2026 | Claude Opus | 5.5 | claude-opus-5-5 | 2 |
| v1 | 4 Nov 2026 | Claude Opus | 5.5 | claude-opus-5-5 | 1 |

The AI model is the one configured for the Claude session that made the change. When the session's model changes part-way through a
release, the entry's `also` field records the earlier model and what it made (v5).

- v1: first mock-up — pre-op, intra-op, recovery, post-op, consultation, PAC, ward, APS, chronic pain.
- v2: ASA floor from problem list; generic-name drug lists; indication-based tests; AHA/ACC cardiac pathway; CIED; ERAS and PROSPECT cards;
  categorized techniques; airway pictures; 12 new cases; phone/tablet layout.
- v3: every guideline-based item re-checked against its source (research reports in research/, hand-off notes in docs/); errors fixed and newer
  editions applied; drug list 128 → 239; ERAS 16 → 23 pathways; PROSPECT 25 → 27 procedures; new safety prompts; change log page; test suites.
- v4: signed-in users with five levels and a system chooser; gated pre-op consultation pathway (surgeon → internist when required → nurse
  anesthetist or anesthesiologist by triage); separate patient questionnaire linked across devices by QR code; 21 more patients and 15 more
  consultations.
- v5: the patient questionnaire in 14 languages chosen from flags; drug names in the language + the international name in brackets; reading
  aloud with the device's voices; four text sizes; WCAG 2.2 AA design (native inputs, keyboard, focus kept, error summary, nothing by colour
  alone, contrast ≥ 7:1, 44 px targets); optional "who is answering"; the QR dialog waits up to 30 minutes and closes itself on a late answer.
- v5.1: two fixes found in the live check of v5 — a pressed "listen" button keeps its dark fill (hover colours only for a mouse; a tap on a
  phone left the button pale with white text), and long answers go one per line on phones.

- v6: a results database (laboratory with trends, chest X-ray, EKG, imaging; every picture drawn by the app and labelled simulated), 91 icons,
  and eight systems: instructions before surgery sent to the patient, blood readiness and anemia, follow-up after surgery by the patient,
  anesthesia alert registry and card, incident registry and quality indicators, crisis manual, daily readiness checks with the
  controlled-drug register, trainee logbook. Three new systems on the chooser (patient database; quality and safety; training);
  60 patients, 25 cases. gas/Code.gs changed too (link parameters i and f; record kind 'fu').
- v6.1: three fixes found in the live check of v6 — answers on a phone no longer split a word (a column of answers is at least as wide
  as the longest answer needs: `--ow` on `.pq-opts`, set in ptChoiceHTML; this also repairs the v5 questionnaire), the chooser shows 19
  logbook items, and on tablets the change-log table drops its squeezed summary column (the summary is now the first line of each
  release below).
  Index.html only; Code.gs is the same as v6.
- v7: pictures and graphs across the app, every one drawn by the app from the same data as the words beside it — an overview picture on
  each of the six crisis cards; airway tests and the Bromage score chosen from pictures; block height on the body and nerve-block areas
  (two new fields: highest sensory level before the operation, side of the nerve block); a fasting bar and a medicine calendar on staff
  screens and, without words, on the patient's sheet in 14 languages; an ERAS phase rail; risk scores as banded scales and columns; the
  cardiac evaluation as this patient's path; the consultation pathway; pre-op trends and a printable one-page risk summary (route
  `riskSum`); graphs for APS, chronic pain, the theatre day, recovery, incidents, readiness, controlled drugs and EPA progress.
  Fixed on the way: the instruction dialog warns when the case's fasting order is not "per RCAT" (the sheet always gives the RCAT times);
  the reference page no longer overflows a phone in English; three older accessibility defects found by the new checks (form-table
  controls had no name for screen readers — core.js tableHTML; tables that scroll sideways could not be reached from the keyboard —
  scrollRegions() in app.js; legend symbols of the vital-signs chart). Index.html only; Code.gs is the same as v6.
- v8 (published 6 Dec 2026, 14:16, from ANOTHER chat, Claude Opus 5.5): a preparation-advice sheet after the clinic visit (page
  `prepAdv`, src/adv8.js: 31 topics chosen from the patient's own conditions and assessment, large black-and-white print, A4 / "Save as
  PDF"), a monthly review of its content, a first set of icons in the patient questionnaire (src/pqic8.js). Reviewed by Codex (round 1).
- v8.1 (same day, this chat, Claude Fable 5.2): v8 and this chat's work merged. The advice sheet and everything v8 added outside the
  questionnaire are byte-identical to v8 (the v8 source was rebuilt from its draft archive plus the lines read from the live page, and
  the rebuilt bundle had the SHA-256 of the live file, 2500285a…2265, before the merge). v8's questionnaire icons (pqic8.js) are REPLACED
  by src/pt-pics8.js: a picture for every question of the questionnaire and of the follow-up (62 questions; 77 pictures, 56 new), for
  answers that name a thing (33 answers in six lists) and for each of the 12 activities; a row of marks for "part i of n" instead of
  the bar; accessibility work to WCAG 2.2 on the patient system (axe-core at A + AA + AAA finds nothing; every text size on 320–390 px;
  forced colours; keyboard; line spacing; an old defect of the activity list at large text). The first build of that work was reviewed
  by two independent reviewers (a code reviewer and an accessibility specialist); both said "revise" and the user chose every group of
  fixes. Theatre timeline of v7: two lanes, bars never on one another (in v7 a tap could open the wrong case), axis never before midnight.
  Index.html only; Code.gs is the same as v6.
  LESSON: two chats worked on the same release at once. Before building on "the last release", hash the editor's files and read
  Manage deployments FIRST (README, "Redeploy"), and read the Project doc — do not trust a status noted earlier in the same chat.

## Tests

    python3 build.py
    for t in tests/*.test.js; do node "$t" | tail -1; done

Needs Node with Playwright (headless Chromium), and once `cd tests && npm install` (jsqr, used to read back the app's QR codes; axe-core,
the accessibility checker). For Burmese, Khmer and Lao glyphs in screenshots install Noto fonts (e.g. `apt-get install fonts-noto-core`).
The harness signs in as anes01 unless told otherwise (`open({ user, noLogin, query, now })`). `now: 'HH:MM'` makes the page's clock
stand at that time today — use it for anything that depends on the hour (the sample theatre list does).

- sweep       every page, record and list tab in Thai and English, as each user level; sign-in page; every part of the patient system
- layout      no sideways scroll at 390 and 768 px for every level; QR dialog; patient system; top bar on one row at 19 widths
- changelog, meds, procs, eras, cv, asa-inv, scores   (v2–v3 content)
- screening   questionnaire structure, internist triggers, triage rules and their switches, preliminary ASA, routes of the mock requests, QR decode
- users       sign-in, levels, systems and what each level may open, admin pages
- pathway     the consultation pathway end to end in the browser (flows A–G), clinic visit, lists
- demo        the ten presentation examples: each opens with its account on its screen, and the screen shows what the example says
- patient     the patient system on a phone and its link to a staff page (two pages, shared local store), kiosk mode, bad links
- server      gas/Code.gs against stand-in Google services: link parameters (v6: also i and f), store limits, cleaning, expiry, byte
              size, refused writes, v6: record kind 'fu' kept and any other kind dropped
- i18n        v5: all 191 texts in all 14 languages, right script per language, Burmese in Unicode, drug-name rule, every page walked in
              every language with no Thai / English interface text left, digits typed on local keyboards
- speech      v5: reading aloud with a stand-in speech engine: voice choice, wording, stop, missing voices, late voices, a dead engine,
              answers read back only with a device voice
- a11y        v5: axe-core (WCAG 2.2 A + AA) on every page in 5 languages at 100 % and 200 %; colour contrast and colour-vision simulation;
              states by shape; keyboard with focus kept; 44 px targets; text spacing; reduced motion; 672-combination layout matrix
- qrwatch     v5: the QR dialog's waiting with a fast-forwarded clock (12-minute late answer, 30-minute end, another dialog open)
- gasmode     the page as Apps Script serves it: the real doGet over the built page, and a stand-in google.script.run that runs the real
              qPut / qList / qGet, so the phone → store → staff screen path runs without a network
              (v6: also the instruction-sheet link, which calls nothing, and the follow-up link → store → "fetch latest answers")
- results     v6: repository and the "latest result" rule, pictures, viewers, trend chart, adding a result
- blood       v6: blood readiness states, example blood-order schedule, anemia grading, theatre board marks
- alerts      v6: registry, pop-up once per patient, card and letter, print, who may edit
- instructions v6: the code in the link (round trip, bad codes, size), fasting clock times incl. the GLP-1 rule, medicine groups and stop
              dates, the sheet in 14 languages, reading aloud, text size, staff dialog, print in the chosen language
- followup    v6: questions by technique, the 13 call-back rules, the urgent warning, phone → store → staff list, call record, copy to the visit
- quality     v6: registry from complications, report, review, M&M, indicators (values in range, chart, table)
- readiness   v6: checklists (ASA 2008 items), faults and fixes, pre-case check; drug register: reconciliation, waste / return / issue /
              count / receive with their rules, who may record
- logbook     v6: what a record counts towards, totals, sign-off, EPA assessment, example minimums edited by an administrator
- crisis      v6: EVERY dose from crDoses (adult, child, caps), card content, ticks, timers, writing into the record, links, phone, English
- a11y6       v6: axe-core (WCAG 2.2 AA) on the instruction sheet, the follow-up, every new staff page and every new dialog
- wordwrap    v6.1: no word is split across lines in the patient system on phones (320 and 390 px) in the seven languages written in
              Latin or Cyrillic letters and in Thai; yes / no stay side by side at 390 px; a tablet keeps columns

- figs7       v7: the figure kit and the crisis pictures — every dose, cut-off and percentage in a picture equals the one in the text
              of the card; fold state kept; text alternatives; phone width
- regional7   v7: airway pictures store the same values as before; block height (parse, order, landmarks, comparison in recovery);
              nerve-block areas only for blocks with a source, side asked when missing, "no picture" said for the others
- prep7       v7: fasting bar against insTimes (incl. the GLP-1 rule and midnight), medicine calendar against the stop days, the
              patient's sheet in 14 languages has pictures without words, reading aloud unchanged, ERAS rail
- risk7       v7: gauges and columns against the score tables; the cardiac path gives the same end as the written advice over more
              than 1,000 made-up patients; consultation pathway; pre-op trends; the one-page summary
- pain7       v7: APS and chronic pain graphs against the records, reference lines = the alert rule, body map round trip
- or7         v7: theatre timeline (planned windows never overlap, live and finished cases, now line, table view), recovery graphs
- quality7    v7: incident matrix totals, readiness history, controlled drugs per month against the register, EPA progress
- a11y7       v7: axe-core (WCAG 2.2 AA) on every page that got a picture, at 1280 px (Thai) and 390 px (English), with every folded
              picture and table view opened first; every drawing named or hidden on purpose; scrolling tables reachable by keyboard;
              form-table controls named; off-path steps told apart by shape, not by fading

- adv8        v8: the preparation-advice sheet — which topics a patient gets and why, fasting and medicines equal to the instruction
              link, large print, black and white, print, phone width, axe-core; and (adapted in v8.1) that the questionnaire has
              hidden pictures beside its words
- ptpics8     v8.1: pictures of the patient's questionnaires — tables (every question, distinct pictures in a list, nothing that looks
              like a control), names of answers read from the accessibility tree in English and Thai, read-aloud, contrast, every
              text size on 320 / 360 / 390 px in four languages (no overflow, no stranded picture, pictures shrink before they
              leave, no answer squeezed), activity list with missing answers, keyboard, forced colours, more contrast, axe-core at
              A + AA + AAA + best practice on every step (also with error messages shown and in forced colours), follow-up
- or7         v8.1 additions: the clock is pinned (10:25) and the collision checks run again at 07:30, 14:25, 16:00 and 23:30 — no
              bar on another, none past the end of the day or past "now", a resize without a redraw fits the bars again

tests/run-all.sh runs every suite and prints the tally of each (`./run-all.sh name …` for some). Several suites take minutes: run it
with nohup and read the output file.

## Known limits (v8.1; the limits of v8's advice sheet are in its change-log entry)

- The pictures have NOT been tested with patients. Whether a reader recognises each one is unknown; some are symbols one must already
  know (ribbon = cancer, drops = blood disease, heart with sound waves = valve). A short test with 5–8 Thai and migrant patients
  should come before real use. No meaning depends on a picture alone: every picture stands beside words.
- No claim of WCAG conformance. Checked: axe-core (A, AA, AAA, best practice) and the project's own tests, in headless Chromium.
  Not checked: real screen readers (NVDA, VoiceOver, TalkBack), screen magnifiers, a Windows high-contrast theme on a real machine,
  browsers on real phones. Some AAA criteria were not assessed (e.g. 3.1.5 reading level).
- Page title (WCAG 2.4.2): always "Anes EMR — ต้นแบบเวชระเบียนวิสัญญี", whatever the patient's language or step. Set in
  src/index.template.html and Code.gs (setTitle); inside the Apps Script frame only Code.gs can change what the tab shows. Not done.
- On a 320 px screen (and in English at 360 px) the listen button stands under the question, not beside it. The three answers about
  the treatment of diabetes stand one per line on a tablet. The two drawings of the mouth / neck question keep the staff form's style.
- Theatre timeline: a bar moved or shortened so as not to lie on another is not at its true time; the dashed outline, the bar's name
  and the table view are.
- The accessibility work of v8.1 covers the patient system and the timeline only; staff pages (the advice-sheet page of v8 included)
  were not audited again.
- tests/adv8.test.js is the DRAFT version of v8's suite (31 checks; v8's change log speaks of 32): the final file of the other chat was
  not available. It passes against the final v8 code.

## Known limits (v7)

- The pictures are simple drawings made for this app, not anatomical plates. Block height is tied to landmarks only at T4 (nipple line),
  T6 (xiphoid) and T10 (umbilicus), as the source says; L1 at the groin is general anatomy; the other levels are evenly spaced and labelled
  approximate. Nerve-block areas are approximate regions, not dermatome maps. The rhythm strips on the cardiac-arrest card are drawings,
  not for diagnosis.
- Eighteen of the 35 nerve-block chips have no picture, because no readable source naming their area was found; the app says "no picture"
  for them. No Thai source was found for block-height landmarks or nerve-block areas (NYSORA, StatPearls and an open Texas Wesleyan
  University guide are used). The help text for thyromental distance and interincisor gap is general knowledge, not read from a source;
  the upper lip bite test classes were checked against the abstract of Khan 2003.
- The patient's sheet has the fasting bar and the medicine calendar but no ERAS timeline: that needs new medical text in 14 languages,
  checked by native readers first. At the largest text size on a narrow phone the pictures on the sheet are small (they follow the width
  of the screen; the text still grows).
- The medicine calendar holds no dosing frequency. A tick means "as usual on that day"; only medicines whose own name or class in the
  catalogue says "weekly" (three GLP-1 RAs) are drawn as one band (med7Per). Methotrexate, alendronate, denosumab, PCSK9 inhibitors and
  other not-daily medicines are still drawn with a tick per day — a frequency field in kb-drugs.js would be the real fix.
- The DASI gauge shows the score against the cut-off 34 only; no new conversion to METs is shown beyond what the form already had.
- Everything the graphs show is fictitious: ward blood pressure and glucose, earlier APS rounds, the opioid dose of each chronic-pain
  visit, planned start and length of each case, the added recovery observations, 21 earlier days of readiness checks, five earlier months
  of controlled-drug use, earlier EPA assessments.
- The incident matrix groups events by the label of the list they come from (incGroupOf); the intra-op, recovery and post-op
  complication lists name similar groups differently ("Airway & respiratory" / "Airway & breathing"), so such rows stand apart — as they
  already did in the registry's own table.
- Two new stored fields (intra-op `blockLevel`, `blockSide`) and one new column (recovery observations `nv`) exist only in the browser,
  like every other edit.

## Known limits (v6)

- Could not be opened, and said so on screen: DAS 2025 full text and charts (front-of-neck steps use DAS 2015 as previously known), the PAAd
  Thai incidence tables (no national benchmark is shown), the Royal College's table of minimum experience and that of the nurse anesthetist
  course (logbook minimums are EXAMPLES), Thai FDA controlled-drug form codes (none named), the Association of Anaesthetists machine checklist.
- The Siriraj and Ramathibodi documents behind the crisis manual are single-hospital guidelines, not national rules. The manual is a
  demonstration, not a medical device.
- Laboratory reference ranges and critical limits, the blood-order schedule, cart and kit lists and past indicator numbers are examples or
  fictitious. Every picture is simulated.
- The 83 new patient texts × 12 languages are unreviewed AI translations (Burmese, Lao, Khmer the least certain).
- An instruction link can be read by anyone who holds it (times and medicines, no name or hospital number). Follow-up answers use the same
  temporary store as the questionnaire (24 h, writable by anyone with the link).
- Added results, readiness checks, the drug register, incident reviews and logbook sign-offs live in the browser only.

## Known limits (v5)

- The 12 new languages are AI translations that no native speaker or medical translator has reviewed (Burmese, Lao and Khmer the least
  certain). Burmese, Lao and Khmer drug names are transliterations (no official lists were found), always followed by the international name.
- Reading aloud depends on the device: no Burmese or Lao voice on iPhone, iPad, Mac or most Android phones; Khmer only on some Android
  phones. Speech inside the Apps Script page frame was confirmed on the published page (Vietnamese voice on a Mac, 22 Nov 2026).
- Fonts for Thai (looped), Lao, Khmer and Burmese come from Google Fonts; offline, the device's own fonts are used.

## Known limits (v4)

- Sign-in is a simulation. Users added and rules changed by an administrator live in that browser only.
- No national rule was found on which patients a nurse anesthetist may assess alone; "ASA 1–2 → nurse anesthetist" is the service's own rule.
  Cut-offs with no guideline number behind them are tagged "App example (local)": Hb < 10 g/dL, platelets < 100,000, SpO₂ < 94 %, eGFR < 30,
  infant < 1 year, 90-day validity of an older internist result.
- Not read (scanned PDFs): the SiPAC referral-criteria document and Si-RLU 2567. Several papers were read as abstracts only (tagged in the app).
- The Thai wording of the patient questionnaire and of DASI is this app's own translation and has not been validated.
- The live path through Apps Script (google.script.run, script properties) is covered by stand-ins in the tests and by a manual check after
  each deployment — see docs/v4-plan.md.
- (Fixed in v5) QR dialog: the fast check stopped five minutes after the dialog was opened, so a later answer left the dialog open and the
  list stale until "Fetch latest answers". v5 keeps checking every 20 s up to 30 minutes, closes the dialog on arrival from any check, and
  redraws the list when another dialog closes.

## Known limits of the clinical content (v3)

- The content is a summary for a prototype. Check it against the source guideline and hospital policy before any clinical use.
- Some primary texts could not be opened during the review (ADA 2026 hospital section, ASRA 5th edition, some ERAS papers, DAS 2025); items that
  rest on an abstract or a secondary summary are tagged in the app.
- RCAT documents not read: 2019 pre-anesthesia advisory; monitoring, recovery, record and consent standards (rcat.org could not be opened by the tool).
- Strengths of the drugs added in v3 were not checked against a hospital formulary. The Thai 4AT wording is not the validated version.
