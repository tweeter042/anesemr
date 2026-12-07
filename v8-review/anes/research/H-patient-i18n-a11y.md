# H — Patient questionnaire: languages, drug names, speech, text size, accessibility (v5 research, 21 Nov 2026)

Legend: P = page or document read (through the web-fetch reader), A = abstract only, S = seen in search results only, K = from the model's own knowledge (not re-read this time).

## 1. Accessibility standards (Thai first)

| # | Source | Read | What it says that the design uses |
|---|---|---|---|
| H1 | สภาดิจิทัลเพื่อเศรษฐกิจและสังคมแห่งประเทศไทย ร่วมกับมูลนิธิอินเทอร์เน็ตร่วมพัฒนาไทย และ สสส. **แนวทางการพัฒนาเว็บที่ทุกคนเข้าถึงได้ TWCAG 2025** (cover: "WCAG Version 2.2"). https://digital.hcu.ac.th/wp-content/uploads/2025/05/Accessibility-Guideline-2025-V.3.1-Final.pdf | P (to about 3.3.5) | Thai guideline that follows WCAG 2.2; level A = minimum that must be done, AA = should, AAA = may. Criteria as WCAG: 1.4.1 colour not the only means; 1.4.3 contrast 4.5:1 (large text 3:1); 1.4.6 contrast 7:1 (AAA); 1.4.4 text to 200 %; 1.4.10 reflow at 320 CSS px; 1.4.11 non-text contrast 3:1; 1.3.4 orientation; 2.5.5 target 44 × 44 CSS px (AAA); 3.1.1 language of page; 3.1.2 language of parts; 3.3.1–3.3.4 forms. No Thai-only criterion (no font, no size control, no contrast switch). Mandatory status not stated. |
| H2 | Same body. **TWCAG 2022** (WCAG 2.1). https://www.bde.go.th/assets/portals/1/files/AccessibilityGuideline.pdf | P (part) | Earlier edition; same structure. |
| H3 | สพร. (DGA). **มาตรฐานเว็บไซต์ภาครัฐ เวอร์ชัน 3.0** — DRAFT for public hearing, July 2023 (cover says not to be circulated; the final text was not found). https://standard.dga.or.th/wp-content/uploads/2023/07/PH-GovWebsite3_v.01.pdf | P | Section 8.1: at least two languages (Thai, English) and "สามารถเพิ่มหรือลดขนาดตัวอักษรได้" (text size can be increased or reduced); 8.7: should conform to WCAG 2.1; appendix: responsive design for phones and tablets. Used only as background because it is a draft. |
| H4 | W3C. **WCAG 2.2**, Recommendation 5 Oct 2023; "What's New in WCAG 2.2". https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ | P | New in 2.2: 2.4.11 Focus Not Obscured (AA); 2.5.7 Dragging (AA); **2.5.8 Target Size (Minimum) 24 × 24 CSS px (AA)**; 3.2.6 Consistent Help (A); **3.3.7 Redundant Entry (A)**; **3.3.8 Accessible Authentication (AA)** — no cognitive function test unless an alternative or a mechanism helps; 2.4.13 Focus Appearance (AAA): 2 px perimeter, 3:1. 4.1.1 Parsing removed. |
| H5 | W3C WAI. **Developing Websites for Older People: How WCAG 2.0 Applies**. https://www.w3.org/WAI/older-users/developing/ | P (most) | Older users' needs mapped to WCAG: text size 1.4.4; spacing and line length 1.4.8; colour 1.4.1; contrast 1.4.3 / 1.4.6; text-to-speech relies on 1.1.1 and 1.3.1; links 2.4.4; focus 2.4.7; larger click areas (label technique H44); keyboard 2.1.1; no time limits 2.2.1; moving content 2.2.2; plain language 3.1.5; consistent navigation 3.2.3; instructions 3.3.2; error identification and suggestion 3.3.1 / 3.3.3. |
| H6 | W3C. Making Content Usable for People with Cognitive and Learning Disabilities (COGA). | K | One thing per screen, clear steps, visible progress, undo, no memory tests. |

**Target adopted for the patient system:** WCAG 2.2 level AA (= TWCAG 2025 "should"), plus these AAA items where they cost nothing: text contrast ≥ 7:1 (1.4.6), targets ≥ 44 × 44 CSS px (2.5.5), focus indicator ≥ 2 px at ≥ 3:1 (2.4.13).

## 2. Older readers, children, Thai type

| # | Source | Read | Finding |
|---|---|---|---|
| H7 | Thienmongkol R. การศึกษาลักษณะฟอนต์ที่เหมาะสมต่อประจักษภาพสำหรับผู้สูงวัยในบริบทตัวอักษรไทย บนหน้าจอแท็บเล็ตคอมพิวเตอร์. Veridian E-Journal, Silpakorn Univ. 2017;10(3):1066–1082. https://he02.tci-thaijo.org/index.php/Veridian-E-Journal/article/view/104736 | A | 128 presbyopic adults aged 60–69, tablet screen, 13 Thai national fonts. Reading scores at 20 pt were about twice those at 16 pt (best 29.6 % at 16 pt vs 59 % at 20 pt). No minimum size stated. → the size control must reach the 20-pt class (about 27 px). |
| H8 | Punsongserm R. J Accessibility and Design for All 14(1):1–31. https://raco.cat/index.php/JACCES/article/view/428811 ; Grafica 2026;14(27):75–83, doi:10.5565/rev/grafica.423. https://revistes.uab.cat/grafica/article/view/v14-n27-punsongserm | A | A Thai universal-design face with distinctive letterforms was more legible than Cordia New / TH Sarabun New (also in older adults) and than two roman-style (loopless) faces. Nothing found that tests looped vs loopless directly. → looped Thai letterforms for patients is this app's choice, not a research finding. |

## 3. Colour-vision deficiency

| # | Source | Read | Use |
|---|---|---|---|
| H9 | Okabe M, Ito K. Color Universal Design (2008); Wong B. Points of view: Color blindness. Nat Methods 2011;8:441. Palette listed at https://mk.bcgsc.ca/colorblind/palettes.mhtml | S / K | Palette that stays distinguishable in protan / deutan / tritan vision: blue #0072B2, vermillion #D55E00, bluish green #009E73, orange #E69F00, sky blue #56B4E9, yellow #F0E442, reddish purple #CC79A7. Never code by colour alone (WCAG 1.4.1). |
| H10 | Machado GM, Oliveira MM, Fernandes LAF. A physiologically-based model for simulation of color vision deficiency. IEEE TVCG 2009;15(6):1291–8. | K | Simulation matrices (severity 1.0) used in tests/a11y.test.js to check that every state pair that matters still differs by ≥ 3:1 in luminance and by shape. |

## 4. Text to speech on patients' devices (the user chose device voices)

| Platform | Source | Read | th en zh es ja ms vi ru fr ko id | km | my | lo |
|---|---|---|---|---|---|---|
| The user's Mac (Chrome 156-based pane, 181 voices) | measured 21 Nov 2026 with speechSynthesis.getVoices() | — | yes (all 11) | no | no | no |
| iOS / iPadOS 26 | Apple, feature availability → "Accessibility: VoiceOver, Live Speech, Read & Speak". https://www.apple.com/ios/feature-availability/ | P | yes (all 11) | not listed | not listed | not listed |
| Android (Google text-to-speech used by TalkBack) | Google, "Languages supported by TalkBack". https://support.google.com/accessibility/android/answer/11101402?hl=en | P | yes (all 11) | yes (Khmer, Cambodia) | not listed | not listed |

→ Burmese and Lao have no voice on common devices; Khmer only on Android. The page must detect this, hide the listen buttons and say so in the patient's language. Web Speech API: speak() needs a tap first; voices load late (voiceschanged); Android may report "in" for Indonesian and "_" in codes; long utterances can be cut off on desktop Chrome → speak one sentence at a time.

Apps Script frame (measured on the live page): sandbox = allow-scripts allow-same-origin allow-forms allow-modals allow-popups …; allow = accelerometer, autoplay, clipboard, fullscreen, … Speech synthesis has no permission-policy feature, so it is expected to work after a tap — to be confirmed on the published page.

## 5. Drug names (user's rule: local language + international name in brackets)

Nine substances are named in the questionnaire. Official multilingual names exist for some languages only:

| INN (en) | th | zh (WHO INN) | ja (JAN) | ko | ru (WHO INN) | es (WHO INN) | fr (WHO INN) | vi | id | ms |
|---|---|---|---|---|---|---|---|---|---|---|
| warfarin | วาร์ฟาริน | 华法林 | ワルファリン | 와파린 | варфарин | warfarina | warfarine | warfarin | warfarin | warfarin |
| aspirin (acetylsalicylic acid) | แอสไพริน | 阿司匹林 | アスピリン | 아스피린 | аспирин | aspirina | aspirine | aspirin | aspirin | aspirin |
| clopidogrel | โคลพิโดเกรล | 氯吡格雷 | クロピドグレル | 클로피도그렐 | клопидогрел | clopidogrel | clopidogrel | clopidogrel | klopidogrel | clopidogrel |
| semaglutide | เซมากลูไทด์ | 司美格鲁肽 | セマグルチド | 세마글루티드 | семаглутид | semaglutida | sémaglutide | semaglutid | semaglutid | semaglutide |
| dapagliflozin | ดาพากลิโฟลซิน | 达格列净 | ダパグリフロジン | 다파글리플로진 | дапаглифлозин | dapagliflozina | dapagliflozine | dapagliflozin | dapagliflozin | dapagliflozin |
| empagliflozin | เอ็มพากลิโฟลซิน | 恩格列净 | エンパグリフロジン | 엠파글리플로진 | эмпаглифлозин | empagliflozina | empagliflozine | empagliflozin | empagliflozin | empagliflozin |
| prednisolone | เพรดนิโซโลน | 泼尼松龙 | プレドニゾロン | 프레드니솔론 | преднизолон | prednisolona | prednisolone | prednisolon | prednisolon | prednisolone |
| morphine | มอร์ฟีน | 吗啡 | モルヒネ | 모르핀 | морфин | morfina | morphine | morphin | morfin | morfin |
| tramadol | ทรามาดอล | 曲马多 | トラマドール | 트라마돌 | трамадол | tramadol | tramadol | tramadol | tramadol | tramadol |

Status: all cells K (model knowledge of WHO INN lists, Japanese Accepted Names, Korean, Vietnamese and Indonesian pharmacopoeia spelling). Not re-read from the primary lists this time.

**Burmese, Lao, Khmer:** no official local-script list of drug names was found; searches in those scripts for "warfarin / aspirin" returned nothing usable. The names in the app are phonetic transliterations by the model and are always followed by the international name in Latin letters (the user's choice), which is what is printed on the box in those countries.

## 6. Medical vocabulary for Burmese, Khmer, Lao

| # | Source | Read | Use |
|---|---|---|---|
| H11 | สำนักบริหารการสาธารณสุข สำนักงานปลัดกระทรวงสาธารณสุข. **คู่มือการใช้ภาษา ไทย-อังกฤษ-เมียนมา-กัมพูชา สำหรับบุคลากรสาธารณสุข**, พิมพ์ครั้งที่ 3, 2559. https://asean.skto.moph.go.th/public/pdf/manual/language/4language.pdf | P (pp. 1–23 of ~97; the Burmese text is in the old Zawgyi encoding and the Khmer in a legacy font, so glyphs could not be copied) | Thai-letter pronunciations confirmed these terms: Burmese သွေးပေါင်ချိန် (blood pressure), ကိုယ်အလေးချိန် (weight), အရပ်အမြင့် (height), ဟုတ်တယ် / မဟုတ်ဘူး (yes / no), မသေချာဘူး (not sure); Khmer លើសឈាម, ទម្ងន់, កម្ពស់, មែន / មិនមែន, មិនច្បាស់, គ្រាប់ (tablet). |
| H12 | สพฉ. (NIEMS), 2017: handbook of patient symptoms in English, Chinese, Japanese, Burmese and Malay (reported by The Nation, 21 May 2017). https://www.nationthailand.com/in-focus/30315871 | P (news report only) | Thai precedent for multilingual history taking; handbook itself not found. |
| H13 | Bangkok Hospital, Khmer and Burmese editions of its health articles (each page is labelled "Translated by AI"). e.g. https://www.bangkokhospital.com/km/bangkok-heart/content/coronary-artery-disease , https://www.bangkokhospital.com/my/bangkok/content/metabolic-syndrome-risks-prevention | P | Usage check only (machine-translated pages). Khmer: ជំងឺលើសឈាម, សម្ពាធឈាម, ជំងឺទឹកនោមផ្អែម, ជំងឺបេះដូង, គាំងបេះដូង, ជំងឺខ្សោយបេះដូង, បេះដូងលោតខុសចង្វាក់, ជំងឺតម្រងនោម, ទីរ៉ូអ៊ីត, មហារីក, ឈឺទ្រូង, ក្អក, គ្រុនក្តៅ, វេជ្ជបណ្ឌិត / គ្រូពេទ្យ, អ្នកជំងឺ, មន្ទីរពេទ្យ, ថ្នាំ, មានផ្ទៃពោះ, ការវះកាត់, ថ្នាំសន្លប់, ជក់បារី, ស្រា, ទម្ងន់. Burmese: သွေးတိုးရောဂါ, ဆီးချိုရောဂါ, နှလုံးရောဂါ, လေဖြတ်ခြင်း, အဆုတ်ရောဂါ, ကျောက်ကပ်ရောဂါ, အသည်းရောဂါ, သိုင်းရွိုက်, အသက်ရှူကြပ်ခြင်း, သတိလစ်ခြင်း, နှလုံးတုန်ခြင်း, ချောင်းဆိုးခြင်း, အဖျား, ဆရာဝန်, လူနာ, ဆေးရုံ, ဆေး, ဘေးထွက်ဆိုးကျိုး, ကိုယ်အလေးချိန်. |

**Not found:** a professionally translated or validated pre-anaesthesia questionnaire in Burmese, Khmer or Lao (NSW "A patient's guide to anaesthesia" exists in other languages; its language list could not be read). Lao pages could not be opened at all. → The twelve new languages are AI translations. Chinese, Spanish, Japanese, Russian, French, Korean, Vietnamese, Indonesian, Malay: good confidence. Burmese, Khmer, Lao: lower confidence; must be reviewed by a native speaker before any real use. DASI has licensed official translations; the wording here is not one of them.

## 7. Flags
Drawn in the page as SVG from the public construction rules (K): Thailand 1:1:2:1:1 stripes; United Kingdom Union Flag; China one large and four small stars; Spain 1:2:1 bands (civil flag without arms); Japan disc 3/5 of height; Myanmar three bands and a white star; Malaysia 14 stripes, canton with crescent and 14-point star; Laos 1:2:1 bands with white disc; Cambodia 1:2:1 bands with a simplified Angkor Wat; Vietnam star; Russia; France; South Korea taegeuk and four trigrams; Indonesia. Emoji flags are not used because Windows does not draw them. The flag is decoration (aria-hidden); the language's own name is the label, because a flag alone does not identify a language (W3C i18n advice).
