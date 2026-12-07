# v5 working notes (keep updated — read this first after any context reset)

## Request (21 Nov 2026, in Thai): "ระบบแบบสอบถามสำหรับผู้ป่วย" (the patient questionnaire system)
1. Translations in many languages: Thai, English, Chinese, Spanish, Japanese, Myanmar (Burmese), Malaysia (Malay), Lao, Cambodia (Khmer), Vietnamese, Russian, French, South Korea (Korean), Indonesian — with NATIONAL FLAG icons to choose from.
2. Drug names in the questionnaire written in that language, not based on English.
3. A text-to-speech system.
4. A button to change the text size (for older people with poor eyesight).
5. Tablet and mobile compatible.
6. Web page designed to the standard, usable by everyone — children, adults, older people — including colour-blind people.

## User's answers (AskUserQuestion, 21 Nov)
- Drug names = LOCAL LANGUAGE + INTERNATIONAL NAME IN BRACKETS, e.g. "วาร์ฟาริน (warfarin)".
- Text to speech = THE DEVICE'S OWN VOICES (Web Speech API). Checked on the user's Mac (Chrome-156-based pane, 181 voices): th, en, zh, es, ja, ms, vi, ru, fr, ko, id present; NO voice for my (Burmese), lo (Lao), km (Khmer) → hide the listen button and tell the patient in that language.
- Proceed = BUILD ALL AND PUBLISH AS v5 on the same link (explicit approval to publish), incl. the QR dialog fix left open from v4.

Standing rules still apply: same web app URL; change-log entry per release (date of deployment in Thai time, AI model, AI version, model ID); Thai guidance first, then international; mock data only; no hospital branding; reply in Thai; the user's email is private. No subagents except the `web-fetch` agent type for reading pages (WebFetch is gone; WebSearch must be loaded with ToolSearch).

## My calls (tell the user in the summary)
- English flag = United Kingdom; Chinese = Simplified (flag of China), Mandarin voice; Spanish = Spain flag; flags drawn as inline SVG (emoji flags do not render on Windows).
- First screen of the patient system = language picker (flag + the language's own name); the choice can be changed any time from the top bar. Staff can preselect a language in the QR dialog (link parameter `l`).
- Year of birth: Thai asks for B.E.; the other languages ask for the Gregorian year; both are accepted everywhere. Western digits in every language.
- Translations of the 12 new languages are AI translations, not reviewed by native speakers; Burmese, Lao and Khmer have the lowest confidence. Shown on the staff side (rules page / change log / README), not on the patient page.
- A child's questionnaire is answered by a parent/guardian: the identity step asks who is answering (patient / someone on the patient's behalf) and stores it.
- Staff pages stay Thai/English. Free text typed by the patient is shown as typed, with the language named.
- Accessibility target: WCAG 2.2 level AA (contrast aimed at AAA 7:1 for text), Thai standard to be confirmed by research.

## Environment notes (21 Nov)
- Working tree /home/claude/anes intact = deployed v4 (see docs/v4-plan.md). 16 suites / 1,562 checks.
- Built-in browser is now driven with `mcp__remote-devices__Claude_Browser__browser_repl` (Playwright-like; `tab.page.evaluate` runs in the TOP frame only; inside the Apps Script frame use tab.screenshot() + tab.click(x, y)). Old Claude_Browser__* tools are gone.
- Apps Script frame: sandbox has allow-scripts/allow-same-origin/...; `allow` lists autoplay etc. Speech synthesis has no permission-policy feature → expected to work in the frame after a tap; MUST be checked live.

## Status log
- [21 Nov] Request received, questions answered, notes written. NEXT: task list → research (accessibility standards TH + WCAG 2.2 + older users + colour vision; TTS language support; drug names per language; medical terms for my/lo/km) → docs/v5-design.md → build.
- [21 Nov, later] DONE: research (research/H-patient-i18n-a11y.md), design (docs/v5-design.md), fonts for tests (`apt-get update && apt-get install -y --no-install-recommends fonts-noto-core` — repeat after a container reset), flags (tools/gen_flags.py → src/flags.js, checked by eye), src/pt-i18n.js (PT_LANGS, RX, rxFill, PT_UI, PT_DICT, ptSlots/ptKeys/ptInstall, pu, fonts, PT_SCALES, prefs), src/screening.js (drug placeholders `{warfarin}` etc. in th/en; new optional question `who` first in section gen).
  Dictionaries written: zh, es, ja, ko. STILL TO WRITE (same key set as src/i18n/pt-zh.js): my, ms, lo, km, vi, ru, fr, id.
  NOT YET DONE: build.py order (… 'screening.js','store.js','flags.js','pt-i18n.js','i18n/pt-*.js' ×12,'pt-speech.js','users.js','consultflow.js','worklists.js','patient.js','data3.js','app.js'); ptInstall() call; S.plang in tx/T (core.js); patient.js rewrite (lang step, toolbar, native inputs, focus, error summary); pt-speech.js; styles (em-based patient block, palette); store.js (`l` param, 14 codes, pqLink &l=, startWatch slow phase 30 min); worklists.js (QR dialog language, close on arrival); Code.gs whitelist; tests (i18n, a11y with axe-core, speech, layout matrix; update patient/gasmode/sweep/layout/server); change log v5; README; deploy (check Manage deployments + editor hashes FIRST); deliver; project doc.
- [22 Nov] The user re-sent the same request after switching the session model to Claude Opus 5.5 (claude-opus-5-5); work continued on the agreed answers. The change log records v5 as Claude Opus 5.5 with `also: Claude Fable 5.2` (research, 12 translations, flags, drug table).
- [22 Nov] BUILT AND TESTED: all 12 dictionaries (191 keys each), wiring (build order: flags/pt-i18n/dictionaries BEFORE store.js because cleanBoot uses PT_CODES), S.plang in tx/T, patient.js rewrite, pt-speech.js, em-based CSS (class names .ptflag / .ptic — `.flag` and `.pic` were already taken by staff styles), store.js (l param, lang kept, watch 4 s × 5 min then 20 s to 30 min, QR dialog closes on any arrival, pendingRender), worklists.js (QR language select, language shown), Code.gs (LANGS whitelist), change log v5 (date 2026-11-22, gas 5), rules-page card, SOURCES_PT on the reference page, README.
  Tests: 20 suites, 1,749 checks, all passing (new: i18n 103, speech 23, a11y 31 incl. axe-core + 672-combination layout matrix, qrwatch 10; updated: patient 61, gasmode 29, server 37, layout 27, sweep 30, changelog 32).
  NEXT: deploy as Apps Script version 5 on the same deployment (check Manage deployments + editor hashes FIRST), live checks (language picker, a translated questionnaire, speech in the frame, phone → staff arrival, QR language preset), remove test records from Script Properties, deliver files, update the project doc.
- [22 Nov 15:52] DEPLOYED v5 = Apps Script Version 5 on the same deployment (AKfycbzrIIzMm85c…YQ2kwq). Before: Manage deployments showed Version 4 (15 Nov 20:43) and the editor held the v4 files (hashes cab75de… / 6e7875f…). Transport: Drive upload (file reference) → Drive viewer text pages → SHA-256 check → window.name → Monaco setValue → Save → reload + hash check → Deploy > Manage deployments > Edit > New version.
- [22 Nov 16:04] LIVE CHECK v5: picker with 14 flags; Khmer page renders and (Mac has no Khmer voice) hides the listen buttons with the Khmer note; `l=vi` link opens in Vietnamese; Vietnamese voice speaks inside the Apps Script frame (outline appears, button returns to "Nghe" at the end); all 9 parts answered by keyboard/taps and sent (code EBKWUK, P13); the staff list check picked it up, the open QR dialog for P13 (another code, T3SCU7) closed by itself, the row showed answered + 1 trigger (anticoagulant), the visit showed "Tiếng Việt (เวียดนาม)" and the typed question as typed.
  Found: (1) a pressed listen button under :hover (sticks after a tap on phones) showed white text on the pale hover fill; (2) long answers squeezed into two narrow columns on a phone.
- [22 Nov 16:21] DEPLOYED v5.1 = Apps Script Version 6 (hover rules only for a fine pointer, pressed:hover stays dark; `.pq-opts.long` one per line when a label is wider than ~20 Latin letters). Change-log entry v5.1 (gas 6). Tests: 20 suites, 1,756 checks, all passing (a11y +3, changelog +4). Live: Thai "who" answers one per line; pressed "หยุดอ่าน" dark with white text; stop works.
- [22 Nov] CLEAN-UP: Script Properties rows q_EBKWUK and q_idx deleted (store empty); Drive copies (v5 Index, v5 Code, v5.1 Index) moved to trash. Note: the QR language list could not be driven in the remote browser pane (native select popup) — covered by tests/patient.test.js instead.
  NEXT: deliver Index-v5.1.html, Code-v5.gs, AnesEMR-source-v5.1.zip (chat + ~/Downloads/AnesEMR); update the project doc; final summary in Thai.
