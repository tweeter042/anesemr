# Code review request — AnesEMR v8 (draft, not published)

AnesEMR is a mock-data anesthesia EMR prototype (Google Apps Script web app; one bundled page). `python3 build.py` concatenates src/*.js
in the order listed in build.py into ONE function scope inside dist/Index.html. Thai/English UI. Never real patient data.

## What changed (diff: v8.diff; full source: AnesEMR-source-v8-draft.zip → anes/)
1. src/adv8.js (new): after the pre-anesthesia clinic visit, staff open a page (route `prepAdv`) that builds a printable
   preparation-advice sheet for the patient (print or "Save as PDF", A4). Topics (31) are switched on by facts from the patient
   questionnaire (S.db.pq), the pre-op assessment (case.preop: ros_* lists, scores), the clinic record (S.db.pac[].rec), the medicine
   list (DRUG classes), patient record (age, allergies, Hb) and anesthesia alerts. Fasting times and medicine instructions reuse the
   v6 instruction-link functions (insDraft, insTimes, insClock, insMedName in src/pt-ins.js). Large print, black-and-white for a
   monochrome laser printer. Print: the sheet is copied to a top-level #a8-print and `html.pr-a8` hides everything else.
2. src/pqic8.js (new) + src/patient.js: line icons in the patient questionnaire (sections, questions, answers), aria-hidden,
   beside their words (WCAG 2.2 AA).
3. Wiring: worklists.js (button on the clinic visit), app.js (saving the clinic assessment opens the sheet; test hooks v8),
   v6nav.js (button in the patient banner), styles.css, build.py order, changelog, tests/adv8.test.js.

All 40 test suites pass (Playwright + axe-core).

## Please review for
1. Bugs: logic errors in adv8Facts (wrong or missed topics, false positives from regexes on ros_* strings and drug classes),
   null/undefined (patient without questionnaire, without case, without clinic appointment), operator precedence, TDZ in the
   single-scope bundle, event listeners added at load, print clean-up.
2. Security: XSS — every value inserted into HTML must be escaped (esc()); data come from patient answers (free text such as
   allergyTxt, herbTxt) and records.
3. Clinical-content safety of the advice text (lay Thai/English): anything that could mislead a patient, contradict the
   medicine table, or is missing a source.
4. Accessibility (WCAG 2.2 AA) and print: large print, monochrome, page breaks.
5. Performance and readability.

For each issue: file and line, severity CRITICAL / WARNING / SUGGESTION, the problem, how to fix.
End with VERDICT: APPROVED or VERDICT: REVISE. Do NOT modify any file (read-only review).
