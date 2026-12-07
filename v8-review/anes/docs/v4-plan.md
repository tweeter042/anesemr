# v4 working notes (keep updated — read this first after any context reset)

## Request (14 Nov 2026, in Thai) and answers
1. Users + levels: admin, anesthesiologist, anesthesiology resident, nurse anesthetist, student nurse anesthetist; >= 2 usernames per level.
2. Pre-op consultation: simulated SURGEON user fills the request from IPD and OPD, incl. a SCREENING questionnaire that the surgeon or the patient must complete before consulting anesthesia. If screening says "see internist first" -> internist consult is FORCED before the anesthesia consult; if an internist result already exists -> can send to anesthesia directly. Anesthesia triage: preliminary ASA 1-2 -> nurse anesthetist may take it; ASA 3 or special requirement (non-routine airway device, high-risk surgery even in a low-risk patient) -> anesthesiologist.
3. OPD/ODS pre-op clinic: questionnaire answered by the PATIENT first in a SEPARATE system, result linked into the anesthesiologist / nurse anesthetist screen.
4. After login choose the system first: OR, Pre-op clinic (OPD / IPD), Pain clinic (Acute / Chronic).
5. More sample patients.

User's answers (AskUserQuestion):
- Patient questionnaire link = CROSS-DEVICE (phone -> staff screen): QR code; answers kept temporarily on the Apps Script side; anyone with the link can send -> mock data only.
- Screening questions + internist criteria = DRAFT FROM GUIDELINES (RCAT 2021, AHA/ACC 2026 ...), source on every item, rules page so they can be reviewed.
- Proceed = BUILD ALL AND PUBLISH as v4 on the same link (explicit approval to publish).

Reply to the user in THAI. Standing rules still apply: same web app URL; change log entry per release (date, AI model, AI version, model ID); Thai guidance first; mock data only; no hospital branding; the user's email is private.
No subagents (not requested this time) — do the work inline.

## My calls (told to the user; they did not object)
- Extra simulated users outside anesthesia: surgeon, internist, patient. Admin gets a user-management page.
- Login is a simulation (demo password shown on screen), not real authentication.
- "Special requirements" start from the user's two (non-routine airway device; high-risk surgery) + my proposed list, all shown in the app for review.
- Emergency consults bypass the internist gate (go straight to the anesthesiologist) — tell the user.

## Architecture decisions
- New source files (appended to build order): users.js, screening.js, store.js (transport + QR), patient.js, consultflow.js, data3.js. Minimal edits to existing files.
- Server (gas/Code.gs): doGet injects boot params (q, p, o) by string replace of a placeholder; store functions for google.script.run: qPut, qList, qGet (ScriptProperties + CacheService + LockService; cap 60 entries, 24 h expiry, <= 6 KB each, strict validation). No ScriptApp calls (avoid new scopes). Web app URL is hard-coded in the client (it never changes).
- Client transport: google.script.run when present, else localStorage fallback (same browser) — used by tests.
- Conservative polling (quota): fast only while a QR dialog is open; slow on worklists; manual refresh button.
- QR encoder written in-app (byte mode); verified in tests by decoding with jsQR.

## Status log
- [14 Nov] Context read: app.js, core.js form engine, views consult/pac, schemas consultReq/consultRep/pac, data.js shapes, ROS vocabulary + ASA floors, PROC risk tiers. 37 patients, 20 cases, 6 consults, 6 PAC, 4 ward, 5 APS, 5 chronic in v3.
- NEXT: research (task 23) -> research/G-screening-triage.md -> docs/v4-design.md -> build.
- [14 Nov, later] User said: the mock-up will be presented to the ANESTHESIA TEAM first → add a "presentation examples" card (which account to use for each step); keep every rule sourced and switchable (admin) for discussion.
- [14 Nov] Research done → research/G-screening-triage.md. Design → docs/v4-design.md.
- [14 Nov] BUILT (all compile, 0 runtime errors over every route × 8 users × TH/EN): src/screening.js (PQ, scrEval, prelimASA, triageEval, SCR_RULES, SCHEMA.pq/scrObj, SOURCES_SCREEN), src/store.js (BOOT, MODE, STORE server/local, pqSync/watch, qrMatrix/qrSVG), src/users.js (LEVELS, seedUsers, SYSTEMS, login, V.systems, V.rules, admin views), src/consultflow.js (consult model, medGate, replyRight, V.consultNew/V.consult/V.preIpd/V.consults/V.surgHome/V.medHome, ACTS cf*), src/worklists.js (V.preOpd, V.pacItem, V.pqList, pqPanelHTML, ACTS pq*/pac*), src/patient.js (PT, ptEnter, patientShell), src/data3.js (buildDB3: users, P38–P58, PC7–PC21, A7–A12, pq seeds, C21–C23, W5, K6), gas/Code.gs (doGet boot injection + qPut/qList/qGet). Edited: core.js (S.user/S.sys, prefs, me()), app.js (shell, bottom nav, render gate, go_ guard, init, hooks window.AnesEMR.login/logout/patient/v4), views.js (tasks), styles.css (v4 block), build.py order, index.template.html (/*__BOOT__*/ placeholder), tests/harness.js (auto sign-in anes01; opts.user/noLogin/query), tests/scores.test.js (v4 allow-list for consultReq.special).
- Existing 9 suites pass after the changes.
- TODO: screenshots review → presentation examples card → changelog v4 + README + reference sources → new test suites (users, screening incl. QR decode + Code.gs fakes, pathway UI, patient) + sweep/layout new routes → deploy (Code.gs = Monaco model file_1.js, Index.html = file_2.html; same deployment, New version) → verify live incl. cross-device store → deliver files, project doc.
- [15 Nov] Tests finished. 16 suites, 1,562 checks, all pass: asa-inv 246, changelog 28, cv 237, demo 26, eras 75, gasmode 27, layout 27, meds 102, pathway 85, patient 50, procs 305, scores 145, screening 91, server 34, sweep 30, users 54.
  New in this stretch: tests/patient.test.js, tests/gasmode.test.js (real doGet over the built page + a stand-in google.script.run that runs the real qPut/qList/qGet), tests/demo.test.js (the ten presentation examples), sweep/layout extended to every level, sign-in and the patient system.
  Fixes found by them: yes/no answers were shown as stored values ("no") on the patient's review page and in the answers table → pqLabel; long links broke phone width in two source lists; the top bar wrapped on phones and tablets after v4 added the system chip (breakpoints reworked, short username on narrow tablets); internist page reordered (request and full answers folded); STOP-BANG shown as "n/8, neck not yet measured"; Code.gs: byte limit (8,000) and refused writes reported as { ok:false, err:'store' }; client fallback google.script.url.getLocation when the server did not pass link parameters.
  Test-only lesson: do not touch localStorage inside a Playwright init script (the Storage object can end up private to the page → flaky cross-page checks).
- [15 Nov] Change-log date for v4 set to 2026-11-15 (release day). User repeated: the mock-up is presented to the ANESTHESIA TEAM first → link to the pathway/examples page added on the system chooser.
- [15 Nov, 20:43 Bangkok] DEPLOYED: same deployment, "v4 AnesEMR mockup", Apps Script Version 4 (Nov 15, 2026, 8:43 PM). Index.html SHA-256 6e7875f1…278700 (1,274,649 bytes / 1,031,999 chars), Code.gs SHA-256 cab75de8…afc2d5 (6,435 bytes). dist/ rebuilt from src/ on 16 Nov is byte-identical to both.
- [15 Nov 20:47 and 23:58] LIVE CHECKS (browser pane on the user's Mac): sign-in page and sample-account sign-in (na01), system chooser, Pre-op OPD list, QR dialog (code + link), patient link ?q=CODE&p=P52&o=1 → patient system with masked name (server boot line works), nine parts answered incl. Thai free text, send OK, QR dialog on the staff tab closed by itself, row became "answered 23:58", visit page showed the allergy flag, STOP-BANG 1/8, ASA 1 → nurse anesthetist; change-log page shows v4 · 15 Nov 2026 · Claude Fable 5.2 · claude-fable-5-2 · Apps Script version 4. No authorization prompt.
- [16 Nov ~00:05] CLEAN-UP: the two test questionnaires (P13 code MWCZ3U from 20:47, P52 code QRHXFX from 23:58) and q_idx deleted through Project Settings > Script Properties, so the 10:30 and 13:40 clinic patients show "not answered" again (presentation example 2 relies on that). Three temporary Drive uploads moved to trash.
- A mistaken second upload on 16 Nov (date changed to 16 Nov before I had seen that Version 4 already existed) was stopped before saving: nothing was changed in the project. The release date stays 15 Nov 2026.
- FOUND IN THE LIVE CHECK, NOT FIXED (needs the user's go-ahead for another release): QR dialog fast polling stops after 5 minutes; a later answer arrives with the 45-s list poll + toast but the dialog stays open and the list is not redrawn until "Fetch latest answers". Proposed v4.1: slow polling up to 30 min, close the dialog on arrival, redraw when a dialog closes after an arrival. Optional: an admin button to empty the store (needs a new public server function) or a browser-side "ignore answers before now" tied to "reset sample data".
- DONE AFTER THAT: deliverables (Index-v4.html, Code-v4.gs, AnesEMR-source-v4.zip) to the chat and ~/Downloads/AnesEMR; project doc claude/anesemr-web-app.md rewritten for v4.
