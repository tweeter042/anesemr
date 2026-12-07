/* ===== v5 — Patient questionnaire in 14 languages =====
   Thai and English wording lives where the staff code reads it (PQ in screening.js, DASI_ITEMS, PT_UI below).
   The other twelve languages are one dictionary each (src/i18n/pt-<code>.js → PT_DICT.<code>), merged into the same objects by ptInstall().
   The twelve are AI translations that no native speaker has reviewed; Burmese, Lao and Khmer carry the least confidence
   (research/H-patient-i18n-a11y.md). Staff screens stay Thai / English. */
const PT_LANGS = [
  { c: 'th', own: 'ไทย', en: 'Thai', th: 'ไทย', tag: 'th', flag: 'th', tts: ['th-TH', 'th'], font: 'th', lh: 1.7 },
  { c: 'en', own: 'English', en: 'English', th: 'อังกฤษ', tag: 'en', flag: 'gb', tts: ['en-GB', 'en-US', 'en-AU', 'en-IN', 'en'] },
  { c: 'zh', own: '中文', en: 'Chinese', th: 'จีน', tag: 'zh-Hans', flag: 'cn', tts: ['zh-CN', 'cmn-Hans-CN', 'cmn-CN', 'zh-Hans-CN', 'zh'], font: 'zh' },
  { c: 'es', own: 'Español', en: 'Spanish', th: 'สเปน', tag: 'es', flag: 'es', tts: ['es-ES', 'es-US', 'es-MX', 'es-419', 'es'] },
  { c: 'ja', own: '日本語', en: 'Japanese', th: 'ญี่ปุ่น', tag: 'ja', flag: 'jp', tts: ['ja-JP', 'ja'], font: 'ja' },
  { c: 'my', own: 'မြန်မာ', en: 'Burmese', th: 'เมียนมา', tag: 'my', flag: 'mm', tts: ['my-MM', 'my'], font: 'my', lh: 2 },
  { c: 'ms', own: 'Bahasa Melayu', en: 'Malay', th: 'มาเลเซีย', tag: 'ms', flag: 'my', tts: ['ms-MY', 'ms'] },
  { c: 'lo', own: 'ລາວ', en: 'Lao', th: 'ลาว', tag: 'lo', flag: 'la', tts: ['lo-LA', 'lo'], font: 'lo', lh: 1.75 },
  { c: 'km', own: 'ខ្មែរ', en: 'Khmer', th: 'กัมพูชา', tag: 'km', flag: 'kh', tts: ['km-KH', 'km'], font: 'km', lh: 2 },
  { c: 'vi', own: 'Tiếng Việt', en: 'Vietnamese', th: 'เวียดนาม', tag: 'vi', flag: 'vn', tts: ['vi-VN', 'vi'] },
  { c: 'ru', own: 'Русский', en: 'Russian', th: 'รัสเซีย', tag: 'ru', flag: 'ru', tts: ['ru-RU', 'ru'] },
  { c: 'fr', own: 'Français', en: 'French', th: 'ฝรั่งเศส', tag: 'fr', flag: 'fr', tts: ['fr-FR', 'fr-CA', 'fr-BE', 'fr-CH', 'fr'] },
  { c: 'ko', own: '한국어', en: 'Korean', th: 'เกาหลี', tag: 'ko', flag: 'kr', tts: ['ko-KR', 'ko'], font: 'ko' },
  { c: 'id', own: 'Bahasa Indonesia', en: 'Indonesian', th: 'อินโดนีเซีย', tag: 'id', flag: 'id', tts: ['id-ID', 'in-ID', 'id', 'in'] }
];
const PT_LANG = Object.fromEntries(PT_LANGS.map(l => [l.c, l]));
const PT_CODES = PT_LANGS.map(l => l.c);
const ptLangOk = c => Object.prototype.hasOwnProperty.call(PT_LANG, c);
/* how staff screens name a patient's language: "Русский (รัสเซีย)" */
const ptLangName = c => { const l = PT_LANG[c]; return !l ? '' : l.c === S.lang ? l.own : `${l.own} (${S.lang === 'th' ? l.th : l.en})`; };

/* ---------- drug names: the local-language name first, the international name (INN) in brackets when it differs ----------
   zh / ru / es / fr follow the WHO INN lists, ja the Japanese Accepted Names, ko / vi / id / ms national usage.
   my / lo / km are phonetic transliterations with no official list behind them — the bracket is what makes them safe. */
const RX = {
  warfarin: { th: 'วาร์ฟาริน', zh: '华法林', es: 'warfarina', ja: 'ワルファリン', my: 'ဝါဖာရင်', lo: 'ວາຟາຣິນ', km: 'វ៉ាហ្វារីន', ru: 'варфарин', fr: 'warfarine', ko: '와파린' },
  aspirin: { th: 'แอสไพริน', zh: '阿司匹林', es: 'aspirina', ja: 'アスピリン', my: 'အက်စပရင်', lo: 'ແອສໄພຣິນ', km: 'អាស្ពីរីន', ru: 'аспирин', fr: 'aspirine', ko: '아스피린' },
  clopidogrel: { th: 'โคลพิโดเกรล', zh: '氯吡格雷', ja: 'クロピドグレル', my: 'ကလိုပီဒိုဂရယ်', lo: 'ໂຄລພິໂດເກຣນ', km: 'ក្លូពីដូហ្គ្រែល', ru: 'клопидогрел', ko: '클로피도그렐', id: 'klopidogrel' },
  semaglutide: { th: 'เซมากลูไทด์', zh: '司美格鲁肽', es: 'semaglutida', ja: 'セマグルチド', my: 'ဆီမာဂလူတိုက်', lo: 'ເຊມາກລູໄທດ໌', km: 'សេម៉ាគ្លូទីត', ru: 'семаглутид', fr: 'sémaglutide', ko: '세마글루티드', vi: 'semaglutid', id: 'semaglutid' },
  dapagliflozin: { th: 'ดาพากลิโฟลซิน', zh: '达格列净', es: 'dapagliflozina', ja: 'ダパグリフロジン', my: 'ဒါပါဂလီဖလိုဇင်', lo: 'ດາປາກລິໂຟລຊິນ', km: 'ដាប៉ាគ្លីហ្វ្លូហ្ស៊ីន', ru: 'дапаглифлозин', fr: 'dapagliflozine', ko: '다파글리플로진' },
  empagliflozin: { th: 'เอ็มพากลิโฟลซิน', zh: '恩格列净', es: 'empagliflozina', ja: 'エンパグリフロジン', my: 'အမ်ပါဂလီဖလိုဇင်', lo: 'ເອັມປາກລິໂຟລຊິນ', km: 'អឹមប៉ាគ្លីហ្វ្លូហ្ស៊ីន', ru: 'эмпаглифлозин', fr: 'empagliflozine', ko: '엠파글리플로진' },
  prednisolone: { th: 'เพรดนิโซโลน', zh: '泼尼松龙', es: 'prednisolona', ja: 'プレドニゾロン', my: 'ပရက်ဒနီဆိုလုန်း', lo: 'ເພຣດນິໂຊໂລນ', km: 'ព្រេដនីសូឡូន', ru: 'преднизолон', ko: '프레드니솔론', vi: 'prednisolon', id: 'prednisolon' },
  morphine: { th: 'มอร์ฟีน', zh: '吗啡', es: 'morfina', ja: 'モルヒネ', my: 'မော်ဖင်း', lo: 'ມໍຟີນ', km: 'ម័រហ្វីន', ms: 'morfin', ru: 'морфин', ko: '모르핀', vi: 'morphin', id: 'morfin' },
  tramadol: { th: 'ทรามาดอล', zh: '曲马多', ja: 'トラマドール', my: 'ထရာမာဒေါ', lo: 'ທຣາມາດອນ', km: 'ត្រាម៉ាដុល', ru: 'трамадол', ko: '트라마돌' },
  insulin: { th: 'อินซูลิน', zh: '胰岛素', es: 'insulina', ja: 'インスリン', my: 'အင်ဆူလင်', lo: 'ອິນຊູລິນ', km: 'អាំងស៊ុយលីន', ru: 'инсулин', fr: 'insuline', ko: '인슐린' }
};
const rxLocal = (d, lang) => (RX[d] && RX[d][lang]) || d;
/* Chinese and Japanese text takes full-width brackets with no space before them */
const rxName = (d, lang) => { const loc = rxLocal(d, lang); return loc.toLowerCase() === d ? loc : (lang === 'zh' || lang === 'ja') ? `${loc}（${d}）` : `${loc} (${d})`; };
/* replaces {warfarin}-style marks; other marks ({i}, {n}, {y}) are left for pu() */
const rxFill = (s, lang) => String(s).replace(/\{([a-z]+)\}/g, (m, d) => RX[d] ? rxName(d, lang) : m);

/* ---------- interface text (Thai, English); the other languages arrive as "u.<key>" in their dictionary ---------- */
const PT_UI = {
  brandSub: L('แบบสอบถามสำหรับผู้ป่วย', 'Patient questionnaire'),
  mock: L('ระบบทดลอง — ผู้ป่วยในระบบเป็นผู้ป่วยสมมติ กรุณาอย่ากรอกข้อมูลจริงของท่าน', 'Prototype — the patients here are fictitious. Please do not enter your real information.'),
  title: L('แบบสอบถามสุขภาพก่อนพบทีมวิสัญญี', 'Health questionnaire before your anesthesia visit'),
  langBtn: L('ภาษา', 'Language'),
  langTitle: L('เลือกภาษา', 'Choose your language'),
  toolsLabel: L('เครื่องมือช่วยอ่าน', 'Reading tools'),
  sizeLabel: L('ขนาดตัวอักษร', 'Text size'),
  sizeUp: L('เพิ่มขนาดตัวอักษร', 'Larger text'),
  sizeDown: L('ลดขนาดตัวอักษร', 'Smaller text'),
  listen: L('ฟัง', 'Listen'),
  listenPage: L('ฟังทั้งหน้า', 'Read page aloud'),
  stop: L('หยุดอ่าน', 'Stop reading'),
  noVoice: L('อุปกรณ์นี้ไม่มีเสียงอ่านสำหรับภาษานี้', 'This device has no voice for this language, so reading aloud is not available.'),
  options: L('ตัวเลือก', 'The choices are'),
  findIntro: L('กรอกเลขประจำตัวผู้ป่วย (HN) และปีเกิด เพื่อเริ่มตอบแบบสอบถาม', 'Enter the hospital number (HN) and year of birth to begin.'),
  hn: L('เลขประจำตัวผู้ป่วย (HN)', 'Hospital number (HN)'),
  yob: L('ปีเกิดของผู้ป่วย (พ.ศ.)', 'The patient\'s year of birth'),
  yobEx: L('เช่น {y}', 'For example {y}'),
  forWho: L('แบบสอบถามนี้สำหรับ', 'This questionnaire is for'),
  confirmYob: L('เพื่อยืนยันตัวตน กรุณาใส่ปีเกิดของผู้ป่วย (พ.ศ.)', 'To confirm the right person, enter the patient\'s year of birth'),
  intro: L('ใช้เวลาประมาณ 5–7 นาที คำตอบของท่านช่วยให้ทีมวิสัญญีวางแผนการดูแลได้ปลอดภัยขึ้น เจ้าหน้าที่จะทบทวนคำตอบกับท่านอีกครั้งในวันนัด', 'It takes about 5–7 minutes. Your answers help the anesthesia team plan safe care, and staff will go through them with you at your visit.'),
  proxyNote: L('ถ้าท่านตอบแทนผู้ป่วย (เช่น บุตรหลาน หรือผู้สูงอายุ) กรุณาตอบตามข้อมูลของผู้ป่วย', 'If you are answering for the patient (for example a child or an older relative), answer about the patient.'),
  start: L('เริ่มตอบแบบสอบถาม', 'Start'),
  next: L('ถัดไป', 'Next'),
  back: L('ย้อนกลับ', 'Back'),
  errNoMatch: L('ไม่พบข้อมูลที่ตรงกัน กรุณาตรวจ HN และปีเกิด', 'No match. Please check the HN and the year of birth.'),
  errYob: L('ปีเกิดไม่ตรงกับข้อมูลของโรงพยาบาล กรุณาลองอีกครั้ง หรือแจ้งเจ้าหน้าที่', 'That does not match our record. Please try again, or ask a member of staff.'),
  part: L('ส่วนที่ {i} / {n}', 'Part {i} / {n}'),
  required: L('ต้องตอบ', 'required'),
  pleaseAnswer: L('กรุณาตอบข้อนี้', 'Please answer this question'),
  missSummary: L('ยังมีข้อที่ต้องตอบอีก {n} ข้อ', 'Questions still to answer: {n}'),
  review: L('ตรวจคำตอบ', 'Review answers'),
  reviewTitle: L('ตรวจคำตอบก่อนส่ง', 'Check your answers'),
  reviewHelp: L('แตะชื่อส่วนเพื่อกลับไปแก้ไข', 'Tap a part to change an answer.'),
  edit: L('แก้ไข', 'Edit'),
  answered: L('ตอบครบแล้ว', 'Answered'),
  send: L('ส่งคำตอบ', 'Send my answers'),
  sending: L('กำลังส่ง…', 'Sending…'),
  errSend: L('ส่งคำตอบไม่สำเร็จ กรุณาตรวจสัญญาณอินเทอร์เน็ตแล้วกดส่งอีกครั้ง', 'Could not send. Check your connection and press send again.'),
  errSize: L('ส่งคำตอบไม่สำเร็จ: ข้อความที่พิมพ์ยาวเกินไป กรุณาย่อข้อความแล้วกดส่งอีกครั้ง', 'Could not send: the typed answers are too long. Please shorten them and press send again.'),
  doneTitle: L('ส่งคำตอบเรียบร้อยแล้ว', 'Your answers have been sent'),
  doneText: L('ขอบคุณค่ะ/ครับ ทีมวิสัญญีได้รับคำตอบของท่านแล้ว และจะทบทวนกับท่านอีกครั้งในวันนัด', 'Thank you. The anesthesia team has your answers and will go through them with you at your visit.'),
  done1: L('กรุณานำยาทั้งหมดที่ใช้ประจำ (รวมสมุนไพรและอาหารเสริม) มาด้วยในวันนัด', 'Please bring all your regular medicines (including herbs and supplements) to your visit.'),
  done2: L('หากมีไข้ ไอ หรือเป็นหวัดก่อนวันผ่าตัด กรุณาแจ้งคลินิก', 'If you get a fever, cough or cold before your operation, tell the clinic.'),
  done3: L('ยังไม่ต้องงดน้ำงดอาหาร จนกว่าจะได้รับคำแนะนำจากเจ้าหน้าที่', 'Do not start fasting until staff tell you when.'),
  handBack: L('ส่งเครื่องคืนเจ้าหน้าที่', 'Hand the device back to staff'),
  closePage: L('ปิดหน้านี้ได้เลย', 'You can close this page now.'),
  backStaff: L('กลับหน้าเข้าสู่ระบบของเจ้าหน้าที่', 'Back to the staff sign-in page'),
  demoFind: L('สำหรับทดลอง: ผู้ป่วยสมมติ HN 70482/68 เกิดปี {a} หรือ HN 70011/68 เกิดปี {b}', 'For the demo: fictitious patient HN 70482/68 born in {a}, or HN 70011/68 born in {b}.'),
  demoId: L('สำหรับทดลอง: ผู้ป่วยสมมติรายนี้เกิดปี {y}', 'For the demo: this fictitious patient was born in {y}.')
};
const PT_DICT = {};   /* filled by src/i18n/pt-<code>.js */

/* ---------- where each questionnaire string lives, as a key ---------- */
const PT_OPT_SHARED = { 'htCtl.yes': 'ctl.yes', 'dmCtl.yes': 'ctl.yes', 'thyCtl.yes': 'ctl.yes', 'htCtl.unk': 'yn.unk', 'dmCtl.unk': 'yn.unk', 'thyCtl.unk': 'yn.unk',
  'stairs.yes': 'can.yes', 'stairs.no': 'can.no', 'szWhen.lt3': 'when.lt3', 'dz.None': 'none', 'medGrp.None': 'none', 'teeth.None': 'none' };
const ptOptKey = (q, o) => q.t === 'yn' || q.o === PQ_YNU ? 'yn.' + o.v : q.o === PQ_WHEN ? 'when.' + o.v : PT_OPT_SHARED[q.k + '.' + o.v] || `o.${q.k}.${o.v}`;
/* every (key, object, field) that carries patient text — used to install the dictionaries and by the tests to prove nothing is missing */
function ptSlots() {
  const out = [], add = (key, obj) => out.push([key, obj]);
  PQ.forEach(s => { add('s.' + s.id, s.t); s.q.forEach(q => { add('q.' + q.k, q.l); (q.t === 'yn' ? PQ_YN : q.o || []).forEach(o => add(ptOptKey(q, o), o)); }); });
  /* v6: the follow-up question set (yes / no reuse the shared objects, which are already slots) */
  if (typeof FU_Q !== 'undefined') FU_Q.forEach(s => { add('fs.' + s.id, s.t); s.q.forEach(q => { add('fq.' + q.k, q.l); (q.o || []).forEach(o => add(`fo.${q.k}.${o.v}`, o)); }); });
  DASI_ITEMS.forEach((x, i) => add('d.' + i, x[1]));
  PT_CAN.forEach(o => add('can.' + o.v, o));
  Object.keys(PT_UI).forEach(k => add('u.' + k, PT_UI[k]));
  return out;
}
const PT_CAN = [{ v: 'yes', th: 'ได้', en: 'Yes' }, { v: 'no', th: 'ไม่ได้', en: 'No' }];   /* "can you …?" — stairs and the activity list */
const ptKeys = () => [...new Set(ptSlots().map(x => x[0]))];
/* Called once, after every dictionary has loaded: fills the drug names in Thai / English and adds the other languages to the same objects. */
/* French puts a non-breaking space before ? ! : ; so that the mark never starts a line on its own */
const ptTypo = (s, l) => l === 'fr' ? s.replace(/ ([?!:;])/g, '\u00A0$1') : s;
let PT_INSTALLED = false;
function ptInstall() {
  if (PT_INSTALLED) return; PT_INSTALLED = true;
  ptSlots().forEach(([key, obj]) => {
    ['th', 'en'].forEach(l => { if (typeof obj[l] === 'string') obj[l] = rxFill(obj[l], l); });
    PT_CODES.forEach(l => { const d = PT_DICT[l]; if (d && typeof d[key] === 'string') obj[l] = ptTypo(rxFill(d[key], l), l); });
  });
}
/* the html lang attribute of a patient language, and the year shown to the patient (Buddhist era in Thai, Gregorian elsewhere) */
const ptTag = l => (PT_LANG[l] || PT_LANG.th).tag;
const ptShowYear = (gy, l) => l === 'th' ? gy + 543 : gy;
/* interface text in the patient's language, with {marks} filled */
const pu = (key, vars) => { const o = PT_UI[key]; let s = o ? (o[S.plang || S.lang] ?? o.en ?? '') : ''; if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); }); return s; };

/* ---------- fonts: scripts the device may draw badly are loaded on demand ---------- */
const PT_FONT_CSS = {
  th: 'IBM+Plex+Sans+Thai+Looped:wght@400;500;600;700', lo: 'Noto+Sans+Lao+Looped:wght@400;500;600;700',
  km: 'Noto+Sans+Khmer:wght@400;500;600;700', my: 'Noto+Sans+Myanmar:wght@400;500;600;700'
};
function ptLoadFont(lang) {
  const fam = PT_FONT_CSS[(PT_LANG[lang] || {}).font]; if (!fam) return;
  const id = 'ptfont-' + lang; if (document.getElementById(id)) return;
  const el = document.createElement('link'); el.id = id; el.rel = 'stylesheet'; el.href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`;
  document.head.appendChild(el);
}

/* ---------- what the device remembers for the patient pages: text size only (the language is asked every time) ---------- */
const PT_SCALES = [1, 1.25, 1.5, 2];
const PT_PREF_KEY = 'anesemr.pt';
function ptPrefs() { try { const p = JSON.parse(localStorage.getItem(PT_PREF_KEY) || '{}'); return { scale: PT_SCALES.includes(p.scale) ? p.scale : 1 }; } catch (e) { return { scale: 1 }; } }
function ptSavePrefs(p) { try { localStorage.setItem(PT_PREF_KEY, JSON.stringify(p)); } catch (e) {} }

/* ---------- v5 sources: accessibility, languages, speech, drug names (full notes in research/H-patient-i18n-a11y.md) ---------- */
const SOURCES_PT = [
  'สภาดิจิทัลเพื่อเศรษฐกิจและสังคมแห่งประเทศไทย ร่วมกับมูลนิธิอินเทอร์เน็ตร่วมพัฒนาไทย และ สสส. แนวทางการพัฒนาเว็บที่ทุกคนเข้าถึงได้ TWCAG 2025 (อิง WCAG 2.2: ระดับ A ต้องทำ, AA ควรทำ, AAA ทำได้). https://digital.hcu.ac.th/wp-content/uploads/2025/05/Accessibility-Guideline-2025-V.3.1-Final.pdf',
  'สำนักงานพัฒนารัฐบาลดิจิทัล (สพร.). มาตรฐานเว็บไซต์ภาครัฐ เวอร์ชัน 3.0 — ฉบับร่างรับฟังความคิดเห็น ก.ค. 2566 (อย่างน้อยภาษาไทยและอังกฤษ, ปรับขนาดตัวอักษรได้, ควรเป็นไปตาม WCAG 2.1; ใช้เป็นข้อมูลประกอบเพราะยังเป็นร่าง). https://standard.dga.or.th/wp-content/uploads/2023/07/PH-GovWebsite3_v.01.pdf',
  'W3C. Web Content Accessibility Guidelines (WCAG) 2.2, W3C Recommendation, 5 Oct 2023; What\'s New in WCAG 2.2. https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/',
  'W3C WAI. Developing Websites for Older People: How WCAG 2.0 Applies. https://www.w3.org/WAI/older-users/developing/',
  'Thienmongkol R. การศึกษาลักษณะฟอนต์ที่เหมาะสมต่อประจักษภาพสำหรับผู้สูงวัยในบริบทตัวอักษรไทย บนหน้าจอแท็บเล็ตคอมพิวเตอร์. Veridian E-Journal 2017;10(3):1066–1082 (abstract read) — 128 presbyopic adults 60–69: reading at 20 pt about twice that at 16 pt; the largest text size here (36 px) is above that.',
  'Punsongserm R. Thai universal-design typeface legibility. J Accessibility and Design for All 14(1):1–31; Grafica 2026;14(27):75–83 (abstracts read) — the looped Thai typeface used here is the app\'s own choice, not a tested recommendation.',
  'Machado GM, Oliveira MM, Fernandes LAF. A physiologically-based model for simulation of color vision deficiency. IEEE TVCG 2009;15(6):1291–1298 — simulation used in the tests; Okabe M, Ito K. Color Universal Design (2008); Wong B. Nat Methods 2011;8:441.',
  'Apple. iOS and iPadOS feature availability — languages for VoiceOver / Live Speech / Read & Speak (Burmese, Lao, Khmer not listed). https://www.apple.com/ios/feature-availability/',
  'Google. Languages supported by TalkBack / Google text-to-speech (Khmer listed; Burmese and Lao not listed). https://support.google.com/accessibility/android/answer/11101402?hl=en',
  'W3C Web Speech API (speechSynthesis) — the voices are the device\'s own; measured on a Mac on 21 Nov 2026: Thai, English, Chinese, Spanish, Japanese, Malay, Vietnamese, Russian, French, Korean, Indonesian present; Burmese, Lao, Khmer absent.',
  'WHO. International Nonproprietary Names (INN) — names in Chinese, Russian, Spanish and French; Japanese Accepted Names (JAN); Korean, Vietnamese, Indonesian and Malay pharmacopoeia spelling (from model knowledge, not re-read this time). Burmese, Lao and Khmer drug names are transliterations, so the international name always follows in brackets.',
  'สำนักบริหารการสาธารณสุข สำนักงานปลัดกระทรวงสาธารณสุข. คู่มือการใช้ภาษา ไทย-อังกฤษ-เมียนมา-กัมพูชา สำหรับบุคลากรสาธารณสุข พิมพ์ครั้งที่ 3, 2559 (อ่าน 23 หน้าแรก — ใช้ตรวจศัพท์บางคำ). https://asean.skto.moph.go.th/public/pdf/manual/language/4language.pdf'
];
