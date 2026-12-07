# AnesEMR v4 — design (14 Nov 2026)

Intent: turn the mock-up from "one screen with a role switch" into a believable multi-user hospital system: named users with levels, a system chooser after login, a gated pre-op consultation pathway (surgeon → screening → internist if needed → nurse anesthetist or anesthesiologist), and a separate patient-facing questionnaire whose answers reach the staff screen from another device.

Non-goals: real authentication, real patient data, real HIS integration, cross-device sync of anything except the patient questionnaire.
Anti-goals: forcing an internist consult for stable well-controlled disease; presenting the app's own cut-offs as if a guideline said them; breaking the web app URL.

## Approaches considered
1. Same-browser only (no server state) — simplest, rejected by the user.
2. Shared store on the Apps Script side for questionnaire answers only (CHOSEN) — one small bounded store, QR link opens patient mode; everything else stays in the browser.
3. Full shared backend (Google Sheet) for all records — out of scope; changes "browser only" for every module.

## Modules (new files, appended to the build order before app.js)
`screening.js` → `store.js` → `users.js` → `consultflow.js` → `patient.js` → `data3.js` (order in build.py: after `changelog.js`/`views.js`, before `app.js`).

### users.js
- `db.users`: `{ id, u (username), name: L(), level, unit: L(), active, last }`. Levels: admin(1), staff(2, anesthesiologist), resident(3), cnra(4, nurse anesthetist), student(5); simulated outside users: surgeon, internist. >= 2 users per level.
- Demo password `demo` for every account, printed on the login page. `login(u, pw)`, `logout()`, session `{uid, sys}` kept in prefs.
- `S.user`, `S.role = user.level` (existing code keeps using `ROLES[S.role]`), `me()` = user name.
- `SYSTEMS`: or, preOpd, preIpd, aps, chronic, ward, admin (admin only), surg (surgeon only), med (internist only). `V.systems` chooser (grouped tiles with counts). One-system roles skip the chooser. Each system has its own nav; Help (reference, rules, change log) is shared. Routes outside the current system switch the system automatically when the role may enter it.
- Admin: `adminUsers` (add user, change level, activate/deactivate, mock password reset), `adminRules` (switch each screening / triage rule off / advise / force), `adminLog` (activity log + store status). Admin is read-only in clinical systems.

### screening.js
- `PQ`: questionnaire sections/items, each with patient wording `l` and clinician wording `c`; types yn / pick / multi / num / text; visibility `w(ans, ctx)`.
- `scrEval(ans, obj, ctx)` → `{ complete, missing, probs (ROS strings), med: [{id, lvl, l, src}], anes: [{id, l, src}], notes, stop, dasi, bmi }`.
- `SCR_RULES`: catalogue with id, group (med | anes), default level, label, source tag, `user: true` for the three rules the user specified. Admin overrides live in `db.rules`.
- Internist-first (group med): default `force` only where a source gives a concrete trigger (RCAT 2021 step 4, AHA/ACC 2026, ADA 2026) or the event is recent/unstable; patient-reported "not well controlled" alone = `advise`. Numeric cut-offs not in any source are tagged local.
- Anesthesia triage: `prelimASA()` = max(ASA floor from the problem list, screening-derived floors, surgeon's estimate). Route `md` when: ASA >= 3 (user), non-routine airway device (user), high-risk surgery (user), plus proposed rules (difficult airway, personal/family anesthetic complication or MH, high OSA risk, special requirements, infant < 1 y / ex-preterm, pregnancy, emergency, internist-first case, request for an anesthesiologist). Otherwise `na`.
- Emergency requests bypass the internist gate (flagged) and go to the anesthesiologist.
- An existing internist result counts when it is <= 90 days old (local rule).

### store.js
- Boot params: `window.__BOOT__` (server-injected) → else `google.script.url.getLocation` → else `location.search`.
- Transport: `google.script.run` (`qPut`, `qList`, `qGet`) when present; otherwise a localStorage store (same browser; used by tests).
- Record: `{ code, pid, at, ods, lang, ans }`. Staff merge into `db.pq[pid]` (latest wins). Polling: every 4 s for one code while the QR dialog is open (max 5 min); every 45 s on pre-op worklists while visible; manual refresh button.
- `qrSVG(text)`: QR encoder (byte mode, level L, versions 1–10), verified by decoding in tests.

### patient.js (separate UI — "ระบบแบบสอบถามผู้ป่วย")
Entry: QR/link `?q=CODE&p=PID[&o=1]`, or "สำหรับผู้ป่วย" on the login page (HN + birth year). Steps: confirm identity (birth year in B.E., demo hint shown) → notice (mock, do not enter real data) → sections → review → submit → thank-you. Thai / English, phone first, big targets.

### consultflow.js
- Consult object adds: `src` (opd | ipd), `scr {by, byName, at, ans, obj, code}`, `med {status: none|req|done|prior|bypass, why, reqAt, reqBy, q, rep, repAt, repBy, prior}`, `tri {asa, route, why, ovr}`, `esc`, `owner`, `log[]`.
- Status: `med` (waiting for internist) → `medDone` (internist replied; surgeon sends on) → `pending` → `ack` → (`review` when a trainee replied) → `answered` → `closed`.
- Surgeon (system surg): home list, new request for OPD or IPD, screening block (patient answers via QR, or the surgeon fills it), objective findings, live result (ASA, route, internist triggers), buttons gated by completeness and the internist gate.
- Internist (system med): worklist + reply form (assessment, risk, recommendations, conclusion — worded as risk assessment and plan, not "clearance").
- Anesthesia: preOpd worklist (clinic appointments + OPD consults, questionnaire column, QR button, route badge), preIpd worklist; consult view shows screening panel, internist reply, triage banner; who may reply: staff any; resident any but goes to `review`; cnra only route `na`; student only route `na` and goes to `review`; a nurse anesthetist who records ASA >= 3 / difficult airway must escalate; staff may override the route with a reason.
- Clinic visit (`pacItem`): questionnaire panel (flags, review stamp, import into the assessment) + triage banner.

### data3.js
`buildDB3()` wraps `buildDB2()`: users, rules, log, pq; tags the 6 old consults; adds ~18 patients, ~12 consults in every state, clinic appointments, pre-answered questionnaires, extra OR cases, APS / chronic / ward items.

### Server (gas/Code.gs)
`doGet(e)` validates `q`, `p`, `o`, `app` and injects `window.__BOOT__`. `qPut(json)`, `qList()`, `qGet(codes)`: ScriptProperties (one property per answer + index) with CacheService for the index and LockService for writes; cap 60 answers, 24 h expiry, <= 6 KB each, whitelisted key/value shapes. No new OAuth scopes.

## Tests
New suites: `users.test.js`, `screening.test.js` (rules, gates, triage), `consultflow.test.js` (UI flow per role), `patient.test.js` (patient app, local store across two pages, QR decode with jsQR). Harness logs in as `anes01` by default. Existing 9 suites must keep passing; sweep and layout get the new routes.

## Calls I made (tell the user)
- Emergency bypass of the internist gate.
- 90-day validity of an older internist result; cut-offs tagged local (Hb < 10, platelets < 100,000, SpO2 < 94%, eGFR < 30, infant < 1 y).
- Trainee replies need a co-sign before they reach the surgeon.
- Admin cannot edit clinical records.
- DASI block appears only when the stairs question is not "yes" or cardiac / lung / stroke disease is ticked.
