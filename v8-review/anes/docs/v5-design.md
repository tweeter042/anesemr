# v5 design — patient questionnaire for everyone (21 Nov 2026)

## Intent
The patient questionnaire becomes usable by any patient who walks into a Thai pre-anesthesia clinic: 14 languages chosen by flag, drug names the patient can read, questions that can be heard, text that can be enlarged, on a phone or a tablet, by children's guardians, adults, older people and people with colour-vision deficiency. Staff screens stay Thai / English.

## Goals
1. 14 languages (th en zh es ja my ms lo km vi ru fr ko id), picked from a grid of flag + the language's own name; changeable at any step.
2. Drug names: the local-language name first, the international name in brackets when it differs (user's choice).
3. Listen buttons (device voices, Web Speech API). When the device has no voice for the language the buttons are hidden and the patient is told in that language.
4. Text size control with four steps (100 / 125 / 150 / 200 %), remembered on the device; nothing overflows at 320 px wide with 200 % text.
5. Phone and tablet, portrait and landscape, touch targets ≥ 44 px.
6. WCAG 2.2 level AA (= TWCAG 2025), with AAA contrast (7:1), 44 px targets and a strong focus ring; no information by colour alone.

## Non-goals / anti-goals
- No translation of staff screens; no automatic translation of what the patient types.
- No cloud speech service (user's choice); no audio files.
- A flag must never be the only label of a language. A drug must never be shown only in a transliteration that has no standard (Latin name always follows).
- No claim that the translations are validated: twelve languages are AI translations and are labelled so on the staff side.

## Approaches considered
- **A. One dictionary file per language merged into the questionnaire definition at load (chosen).** Keys are stable (`q.cp`, `o.dz.ht`, `u.next`), Thai and English stay where the staff code reads them, a test can prove every key exists in every language, and a reviewer can be handed one file per language.
- B. Put all 14 languages inline in the question objects. Rejected: unreadable, and a reviewer cannot be given one language.
- C. Translate at run time through a service. Rejected: needs a key and a network, sends patient text out, and the result cannot be reviewed or tested.

## Parts
- `src/pt-i18n.js` — languages (code, own name, html `lang`, speech codes, font family), flags (inline SVG), drug-name table, Thai / English UI strings, `pu(key, vars)`, `rxFill(text, lang)`, `ptInstall()` merges `PT_DICT` into PQ, DASI and UI strings.
- `src/i18n/pt-<lang>.js` × 12 — `PT_DICT.<lang> = { key: text }`; drug names as `{warfarin}` placeholders.
- `src/pt-speech.js` — voice lookup, queue of short utterances, stop, availability state.
- `src/patient.js` — rewritten: language step, toolbar (language · text size · listen), native radio / checkbox inputs inside fieldset + legend, focus kept across updates, error summary, progress with text.
- `src/core.js` — `tx()` / `T()` use the patient language `S.plang` while the patient system is open.
- `src/screening.js` — Thai / English drug names by the same rule; optional question "who is answering".
- `src/store.js`, `src/worklists.js` — link parameter `l`, language shown to staff, QR dialog language preset, QR watch fix (slow phase to 30 min, close on arrival, redraw when a dialog closes after an arrival).
- `gas/Code.gs` — accepts `l` and the 14 language codes.
- CSS — a patient block in `em` units driven by `--pt-scale`; palette: ink #17262B, secondary #3D4F55, primary #08535B, error #8F1A11, border #5F7177 (all checked ≥ 7:1 for text, ≥ 3:1 for borders, also under simulated protan / deutan / tritan vision).

## Fonts
Thai: IBM Plex Sans Thai Looped (conventional looped letterforms); Lao: Noto Sans Lao Looped; Khmer: Noto Sans Khmer; Burmese: Noto Sans Myanmar — loaded from Google Fonts only when that language is chosen (also protects Burmese on phones whose system font is still Zawgyi). Other languages use the device's own UI fonts with `lang` set so that Chinese / Japanese / Korean glyph variants are right.

## Tests (new)
- `i18n.test.js` — every key in every language, placeholders, script of each string, drug-name rule, no leftover English.
- `a11y.test.js` — axe-core (WCAG 2.2 A + AA rules) on every patient step in several languages; contrast of every text / background pair; colour-vision simulation; keyboard-only run; focus kept; target sizes; `lang` attributes.
- `speech.test.js` — stand-in speechSynthesis: voice choice per language, queue, stop, no-voice message.
- `layout.test.js` — 14 languages × 4 text sizes × 320 / 390 / 768 / 1024 px, portrait and landscape: no sideways scrolling, no clipped text.
- existing suites updated for the new markup.

## Calls I made (to tell the user)
English = UK flag; Chinese = Simplified with China's flag; Spain's flag without the coat of arms and a simplified Angkor Wat on Cambodia's (icon size); year of birth asked as B.E. in Thai and as the Gregorian year elsewhere (both accepted); "who is answering" is optional; Thai patient text switches to a looped typeface; translations reviewed by nobody but the model.
