# v3 implementation contracts (read this first)

The app is a MOCK anesthesia EMR (Thai first, English second) for an anesthesiologist in Thailand. v3 applies the corrections and improvements found by the research reports in `/home/claude/anes/research/` (A–F). The user approved "apply all".

## How you work
- You work ONLY inside your own copy of the project: `/home/claude/anes-work/<YOUR NAME>/`. Never touch `/home/claude/anes/` (read the research reports there, nothing else) or another agent's copy.
- Edit ONLY the files listed as yours. Other agents own the other files; I merge everything afterwards. If you need a change in a file you do not own, do not make it — write it in your handoff note.
- Build: `python3 build.py` in your copy (writes `dist/Index.html`; files are concatenated in the order listed in build.py into one IIFE, so top-level `const`/`function` names are shared across files and must stay unique).
- Test: `node tests/sweep.test.js` must pass (opens every page in Thai and English). Write your own checks in `tests/<yourarea>.test.js` using `tests/harness.js` (`window.AnesEMR.kb` exposes the knowledge base and renderers; see the bottom of `src/app.js`). Tests must exit 0.
- Syntax check quickly with: `python3 build.py && node tests/sweep.test.js`.
- When done, write `docs/handoff-<YOUR NAME>.md` (in your copy) with: (1) report item IDs applied; (2) item IDs NOT applied and why; (3) requests for files you do not own (exact text: new option strings, CSS classes, mock-data fields, renderer changes); (4) user-visible changes in 5–12 plain-language bullets for the change log; (5) sources actually used.

## Rules for content
- Every user-visible string is bilingual: `L('ไทย', 'English')` (object) or `T('ไทย', 'English')` (immediate string). Follow the existing Thai style: Thai sentence, drug names and technical terms left in English. Escape user data with `esc()`.
- Thai first: when Thai guidance (RCAT, or a Thai hospital policy the research actually opened) differs from international guidance, the Thai position is the default and the other positions are shown as "other guidance", stated as a difference. Never present one society's rule as another's.
- Cite the source that really says it. Do not label something "RCAT 2021" unless the report confirms RCAT 2021 says it. The cardiac guideline label is exactly `AHA/ACC 2026` (the 2026 guideline, Circulation 2026;154:e413–e504, doi:10.1161/CIR.0000000000001472, reaffirms the 2024 guideline with unchanged recommendations).
- If a recommendation rests only on a secondary summary (the report marks these, e.g. [S] or "could not open primary"), keep it but mark it (see `sec` below) — do not present it as verified from the primary text.
- Apply what the report says; do not add clinical content from memory. If the report is ambiguous or you doubt an item, leave the current behaviour and list it under "not applied".
- Do NOT rename or delete existing option strings or keys (drug generic names, class strings, technique chips, review-of-systems strings, procedure keys, ERAS/PROSPECT keys, form field keys, score keys): mock data and other files refer to them. Adding new ones is fine. If a rename is truly needed, put it in the handoff note.
- No new libraries, no network calls, no localStorage. Keep code style (compact, one entry per line).
- CSS lives in `src/styles.css` (not yours). Reuse existing classes: `ds`, `ds ok|warn|bad`, `ds-h`, `ds-list`, `pill`, `pill ok|warn|bad`, `ref`, `muted`, `small`, `bad-t`, `advice ok|warn|bad`, `gnote`, `help`, `mini`, `tbl ro`, `callout`. New class needs go in the handoff note.

## Data shapes (keep these exactly; other files depend on them)
- Drug (`src/kb-drugs.js`): `D(g, c, s, r, ins, days, th, en, ref, x)` → `{ g, c, s, r, ins, days, n: L(th, en), ref, ...x }`. Optional `x`: `{ re: L(..) restart-after-surgery line, alt: L(..) other-guidance line, sec: true if only a secondary source supports it }`. `ins` is a key of `INS`. `medAdvice(row, ctx)` returns HTML (`<span class="advice ok|warn|bad">…</span>` + optional `<span class="alt">…</span>`, `<span class="restart">…</span>`, `<span class="ref">…</span>`).
- Procedure (`src/kb-procs.js`): `P(k, th, en, keywordRegex, { risk: 'low'|'int'|'high', grade: 'minor'|'int'|'major', eras, prospect, bleed, closed, site, cardiac })`; `guessProc(text)` returns the first matching key; `procOf(record)`.
- ERAS (`src/kb-eras.js`): `ERAS_COMMON = { pre: [{ id, l: L(..) }], intra: [...], post: [...] }` (short stable ids such as `carb`, `gdft`); `ERAS[key] = { l: 'label', y: 'year(s)', x: [L(..)], skip: [common ids not applicable], note: L(..) optional, src: 'short citation', doi: '10.…' }`.
- PROSPECT (`src/kb-prospect.js`): `PR(l, y, rec, tech, pain, not, x)` → `{ l, y, rec: [L], tech: [chip names — FIRST CHOICE ONLY, applied by the "Apply to plan" button], pain: [post-op pain chips applied], not: [L], ...x }`. Optional `x`: `{ alt: [chip names shown as alternatives, never auto-applied], note: L(..), src: 'short citation', doi: '10.…' }`. Chip names must exist in `TECH_GROUPS` (`src/kb-tech.js`) / `LISTS.postopPain` (`src/lists.js`).
- ASA (`src/kb-asa.js`): rule `{ p, min, g: 'a'|'p'|'o'|'*', ex, local }` (`local: true` = the app's own rule, not an ASA example); `asaFloor(record, patient)` → `{ min, why: [{ p, min, ex, local }] }`.
- Tests (`src/kb-inv.js`): `invRequired(record, ctx)` → `[{ k, l, why: [string], have: bool, opt: bool, src: 'short source label' }]`.
- Renderers keep their signatures: `cvRecHTML(r, c)`, `ciedRecHTML(r, c)`, `invReqHTML(r, c)` return HTML strings. `c` = `{ p: patient, c: case }`.
- Scores (`src/schemas-base.js`): `{ k, t: 'score', l, items: [{ k, l, o: [{ p, l }] }], max, interp(total, done, values) → { txt, tone }, h }`.
- Sources for the reference page: export a constant array of plain-text citations from one of your files, named `SOURCES_<AREA>` (e.g. `SOURCES_MEDS`), each ≤ 300 characters, real sources only.

## File ownership
| Agent | Files it may edit | Report |
|---|---|---|
| M | `src/kb-drugs.js`, `tests/meds.test.js` | B |
| P | `src/kb-prospect.js`, `src/kb-procs.js`, `src/kb-tech.js`, `tests/procs.test.js` | C (+ A14–A15, D mapping) |
| R | `src/kb-eras.js`, `tests/eras.test.js` | D |
| CV | `src/helpers-cv.js`, `src/schemas-cv.js`, `tests/cv.test.js` | A |
| E | `src/kb-asa.js`, `src/kb-inv.js`, `src/helpers-inv.js`, `src/schemas-inv.js`, `src/schemas-prep.js`, `src/lists.js`, `tests/asa-inv.test.js` | E |
| F | `src/schemas-base.js`, `src/schemas.js`, `src/kb-comp.js`, `tests/scores.test.js` | F |
The coordinator owns everything else (`core.js`, `helpers2.js`, `helpers.js`, `views.js`, `app.js`, `changelog.js`, `styles.css`, `data*.js`, `chart.js`, `build.py`).
