/* ===== v8 — Pictograms for the patient's questionnaires =====
   A small picture beside every question, every part of the questionnaire and every answer that names a thing (a disease, a medicine,
   an activity), so that a reader who reads slowly, reads another language or cannot see small print can find the question by its picture.
   Rules:
   - A picture never replaces words and never carries an answer: every one is decoration for a sentence that says the same
     (aria-hidden, not read aloud, not part of any control's name). Take every picture away and the questionnaire reads exactly as before.
   - Same drawing style as the staff icons (src/icons.js): 20 × 20 box, one line weight, round ends; pictures already drawn there are
     reused (PPIC first, then ICON).
   - No tick or cross is drawn on a "yes" or "no" answer: a tick beside an answer reads as "chosen".
   - Within one list of answers either every answer has a picture or none has (pqOptPics), so the words stay aligned. */
const PPIC = {
  /* conditions */
  bp: '<circle cx="7.5" cy="7.5" r="4.5"/><path d="M7.5 7.5l2-2M7.5 12v2.2A2.3 2.3 0 0 0 9.8 16.500H12"/><ellipse cx="14.7" cy="16.2" rx="2.7" ry="1.8"/>',
  sugar: '<rect x="3.5" y="3" width="8" height="14" rx="2"/><path d="M6 6.500h3M7.5 12.500v2M15 8.200c1.3 1.7 2.1 2.8 2.1 3.900a2.1 2.1 0 0 1-4.2 0c0-1.1.8-2.2 2.1-3.900z"/>',
  brain: '<path d="M10 4.700c-1-1.4-3.3-1.3-4.1.2-1.7.2-2.6 1.9-1.9 3.3-1 1-.9 2.7.2 3.5-.2 1.6 1.1 2.9 2.6 2.7.8 1.3 2.5 1.3 3.2.2zM10 4.700c1-1.4 3.3-1.3 4.1.2 1.7.2 2.6 1.9 1.9 3.3 1 1 .9 2.7-.2 3.5.2 1.6-1.1 2.9-2.6 2.7-.8 1.3-2.5 1.3-3.2.2M10 14.600V17.5"/>',
  inhaler: '<rect x="6.5" y="2.5" width="5" height="4.5" rx="1"/><path d="M5.5 7h7v6.500l-3.5 4H4l1.5-4.500zM15 9h2.500M15 11.500h2.500M15 14h1.5"/>',
  kidney: '<path d="M7.2 3.500c-2.5 0-4.2 2.5-4.2 6s1.5 7 3.8 7c1.5 0 2.2-1 2.2-2.4 0-1.3-.9-1.8-.9-3.700s1-2.3 1-4.100c0-1.6-.7-2.8-1.9-2.800zM12.8 3.500c2.5 0 4.2 2.5 4.2 6s-1.5 7-3.8 7c-1.5 0-2.2-1-2.2-2.4 0-1.3.9-1.8.9-3.700s-1-2.3-1-4.100c0-1.6.7-2.8 1.9-2.800z"/>',
  liver: '<path d="M2.8 8.800c0-2.6 2.6-4.3 6.2-4.300h5.500c1.8 0 2.8 1.1 2.8 2.7 0 2.9-3 4.1-5.6 5.1-2.2.9-3.5 2.9-5.4 2.9-2.3 0-3.5-3-3.5-6.400zM11.5 4.500v5"/>',
  thyroid: '<path d="M4.5 2.5v15M15.5 2.5v15M10 8.5v4"/><ellipse cx="7.9" cy="10.5" rx="2.1" ry="3.3"/><ellipse cx="12.1" cy="10.5" rx="2.1" ry="3.3"/>',
  drops: '<path d="M7.5 3c2.1 2.7 3.6 4.8 3.6 6.800a3.6 3.6 0 0 1-7.2 0c0-2 1.5-4.1 3.6-6.800zM14.5 10.500c1.2 1.6 2 2.7 2 3.800a2 2 0 0 1-4 0c0-1.1.8-2.2 2-3.800z"/>',
  seizure: '<path d="M4 9a6 6 0 1 1 10.6 3.9V17h-6v-2.5H7.2a1.7 1.7 0 0 1-1.7-1.700v-1.300L4 11z"/><path d="M10.8 5.5 8.5 9.300h3L9.3 13"/>',
  muscle: '<path d="M17 16.500H5.500c-1 0-1.5-.7-1.4-1.600L5 7.500h-.3c-.7 0-1.2-.5-1.2-1.200V4.700c0-.7.5-1.2 1.2-1.200h3.600c.7 0 1.2.5 1.2 1.200v1.600c0 .7-.5 1.2-1.2 1.200h-.1l.3 3.300c1-1.3 2.5-2 4.2-2 2.5 0 4.3 1.7 4.3 4.200z"/>',
  ribbon: '<path d="M7 6.200C7 4.4 8.3 3 10 3s3 1.4 3 3.200c0 2.7-3.8 6-6 10.800M7 6.200c0 2.7 3.8 6 6 10.8"/>',
  mind: '<path d="M4 9a6 6 0 1 1 10.6 3.900V17h-6v-2.500H7.200A1.7 1.7 0 0 1 5.5 12.800v-1.300L4 11z"/><path d="M10.3 11.300s-2.2-1.3-2.2-2.800a1.2 1.2 0 0 1 2.2-.6 1.2 1.2 0 0 1 2.2.600c0 1.5-2.2 2.8-2.2 2.800z"/>',
  none: '<circle cx="10" cy="10" r="7"/><path d="M6.5 10h7"/>',
  /* heart */
  mi: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M10.8 7.8 9 10.600h2.200l-1.5 2.7"/>',
  stent: '<path d="M2.5 7.500h15M2.5 12.500h15M5 7.500l2.5 5 2.5-5 2.5 5 2.5-5M5 12.500l2.5-5 2.5 5 2.5-5 2.5 5"/>',
  cabg: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M10 8.200v5.600M8.7 9.500h2.600M8.7 11.200h2.600M8.7 12.900h2.6"/>',
  hf: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M10 8.300c1 1.3 1.6 2.1 1.6 3a1.6 1.6 0 0 1-3.2 0c0-.9.6-1.7 1.6-3z"/>',
  valve: '<path d="M10 16.500S3.5 12.6 3.5 8.200A3.4 3.4 0 0 1 10 6.600a3.4 3.4 0 0 1 6.5 1.600c0 4.4-6.5 8.3-6.5 8.300z"/><path d="M6.5 9.5 10 12l3.5-2.5"/>',
  pacer: '<rect x="2.5" y="3.5" width="9" height="7.5" rx="2.2"/><path d="M5 7.200h4M11.5 6.500h1.800c2.2 0 3.7 1.7 3.7 4 0 2.8-1.9 5-4.5 5.8"/><circle cx="11.3" cy="16.5" r="1"/>',
  /* symptoms and activities */
  chest: '<circle cx="10" cy="4" r="2.2"/><path d="M4 17.500v-5.200c0-2.3 2.2-3.8 6-3.800s6 1.5 6 3.800v5.200M10 11.200v3.600M8.2 13h3.600M8.7 11.700l2.6 2.600M11.3 11.700l-2.6 2.6"/>',
  breath: '<circle cx="6" cy="6.5" r="2.8"/><path d="M2.5 17.500v-2.700c0-1.9 1.5-3.3 3.5-3.300s3.5 1.4 3.5 3.300v2.700M11.5 5.500H16M12 8.500h5.500M11.5 11.500H15"/>',
  dizzy: '<path d="M10 10.300a1 1 0 1 0 1-1 2.7 2.7 0 0 0-2.7 2.7 4.3 4.3 0 0 0 4.3 4.3 6 6 0 0 0 6-6 7.5 7.5 0 0 0-7.5-7.500A8.3 8.3 0 0 0 2.8 11"/>',
  shirt: '<path d="M7 3.5 2.8 6l1.8 3.200L6.5 8.200V16.500h7V8.200l1.9 1L17.2 6 13 3.500a3 3 0 0 1-6 0z"/>',
  stairs: '<path d="M2.5 17h3.700v-3.700h3.700V9.600h3.700V5.900h3.900M4 9l3-3M7 6H4.700M7 6v2.3"/>',
  walk: '<circle cx="11" cy="3.7" r="1.9"/><path d="M11 7.2 9.2 11.700l2.6 2.3.5 3.500M9.2 11.7 6.8 17.300M11 7.200l2.7 2.6 2.3-.300M10.4 8.500l-3 1L6.5 12"/>',
  run: '<circle cx="13" cy="3.7" r="1.9"/><path d="M12.3 7.2 9 8 7.2 10.800M12.3 7.200l-1.8 4.3 3 2.3.3 3.700M10.5 11.5 8.3 14.3 4 14.800M12.3 7.200l2.5 2.6 2.7-.5"/>',
  smoke: '<path d="M2.5 12.500h11v3h-11zM10.5 12.500v3M15.5 12.500v3M17.5 12.500v3M14.3 10c0-1.6 2-1.6 2-3.200s-1.5-1.6-1.5-3.3"/>',
  zzz: '<path d="M3 6.500h4.800L3 12h4.800M10.2 9.800h3.600l-3.6 4.200h3.600M14.7 3.500h2.800l-2.8 3.300h2.8"/>',
  yawn: '<circle cx="10" cy="10" r="7"/><path d="M6.2 8.500c.6.6 1.5.6 2.1 0M11.7 8.500c.6.6 1.5.6 2.1 0"/><ellipse cx="10" cy="13" rx="1.7" ry="2.1"/>',
  bedpause: '<path d="M2 17V9M2 14h16v3M18 14v-2a2 2 0 0 0-2-2H8.500v4M5.3 11.700h.01M11 2.500v4.300M14 2.500v4.3"/>',
  moon: '<path d="M16.3 12.300A7 7 0 0 1 7.7 3.700a7 7 0 1 0 8.6 8.600z"/>',
  leaf: '<path d="M4 16.500c0-7.2 4.2-12 12.7-12.5.3 8.6-4.2 13-11.4 12.700M4 16.500l6.7-6.7"/>',
  pilldrop: '<rect x="2" y="10" width="10.5" height="4.6" rx="2.3" transform="rotate(-35 7.2 12.3)"/><path d="M6.2 10.700l2.3 3.300M15 3.500c1.3 1.7 2.1 2.8 2.1 3.900a2.1 2.1 0 0 1-4.2 0c0-1.1.8-2.2 2.1-3.900z"/>',
  rash: '<rect x="3" y="4.5" width="14" height="11" rx="3.5"/><path d="M6.8 8.300h.01M10 7.700h.01M13.2 8.700h.01M7.7 11.300h.01M11.3 11h.01M9.5 13.200h.01M13.3 12.700h.01" stroke-width="2.4"/>',
  nausea: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8h.01M12.7 8h.01" stroke-width="2.2"/><path d="M6.5 13c1-1.3 2.3 1.3 3.5 0s2.5 1.3 3.5 0"/>',
  tooth: '<path d="M6.5 3.500c-2 0-3 1.5-3 3.500s.8 3 1.2 5c.3 1.7.5 4.5 1.6 4.5 1.2 0 1-3.5 2.2-3.500h3c1.2 0 1 3.5 2.2 3.5 1.1 0 1.3-2.8 1.6-4.5.4-2 1.2-3 1.2-5s-1-3.5-3-3.500c-1.5 0-2 .8-3.5.8s-2-.8-3.5-.8z"/>',
  toothloose: '<path d="M7.5 4.500c-1.6 0-2.4 1.2-2.4 2.800s.6 2.4 1 4c.2 1.4.4 3.7 1.3 3.7 1 0 .8-2.8 1.8-2.800h1.600c1 0 .8 2.8 1.8 2.8.9 0 1.1-2.3 1.3-3.7.4-1.6 1-2.4 1-4s-.8-2.8-2.4-2.800c-1.2 0-1.6.6-2.5.6s-1.3-.6-2.5-.6zM2 4.500l1.3 1.300M1.5 8h1.700M18 4.500l-1.3 1.300M18.5 8h-1.700M3.5 17.500c1.2-1 2.3 1 3.5 0M13 17.500c1.2-1 2.3 1 3.5 0"/>',
  denture: '<path d="M3 7.500C3 12.8 6 16.5 10 16.500s7-3.7 7-9zM3 7.500h14M6.5 7.500v3.300M10 7.500v3.800M13.5 7.500v3.300M4 11h12"/>',
  implant: '<path d="M6 3.500h8l-1.2 5H7.200zM10 8.500V17.500M7.7 10.700h4.600M8 13.200h4M8.5 15.700h3"/>',
  glass: '<path d="M6 3h8c0 4.2-1.5 6.8-4 6.800S6 7.2 6 3zM10 9.800V16.500M7 16.800h6M6.3 5.500h7.4"/>',
  ruler: '<rect x="7" y="2.5" width="6" height="15" rx="1"/><path d="M7 5.500h2.500M7 8.500h3.500M7 11.500h2.500M7 14.500h3.5"/>',
  toilet: '<path d="M5 3h4v6.500H5zM5 9.500h10.500a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4zM8 14.3 7 17.500h6l-1-3"/>',
  headache: '<circle cx="10" cy="11" r="6"/><path d="M7.7 10.500h.01M12.3 10.500h.01" stroke-width="2.2"/><path d="M7.5 14.200c1.5-1 3.5-1 5 0M10 1.500v2M6.2 2.500l.8 1.800M13.8 2.5 13 4.3"/>',
  pain: '<path d="M10 2.500l1.8 4.3 4.5-1.3-2.3 4 3.5 3-4.5.8.3 4.5-3.3-3-3.3 3 .3-4.5-4.5-.8 3.5-3-2.3-4 4.5 1.300z"/>',
  /* faces for "how much" scales — plain faces drawn for this app (not a published pain scale) */
  face0: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8.200h.01M12.7 8.200h.01" stroke-width="2.2"/><path d="M6.7 11.700c1.8 2.2 4.8 2.2 6.6 0"/>',
  face1: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8.200h.01M12.7 8.200h.01" stroke-width="2.2"/><path d="M7 12.700h6"/>',
  face2: '<circle cx="10" cy="10" r="7"/><path d="M7.3 8.200h.01M12.7 8.200h.01" stroke-width="2.2"/><path d="M6.7 13.500c1.8-1.8 4.8-1.8 6.6 0"/>',
  face3: '<circle cx="10" cy="10" r="7"/><path d="M6.3 7.200l2 1.200M13.7 7.200l-2 1.200M6.7 14c1.8-2.6 4.8-2.6 6.6 0zM16.5 13.500c.6.8 1 1.4 1 1.900a1 1 0 0 1-2 0c0-.5.4-1.1 1-1.900z"/>',
  /* housework, garden and sport (activity list) */
  dish: '<circle cx="8.5" cy="11.5" r="5.5"/><circle cx="8.5" cy="11.5" r="2.3"/><path d="M15.8 2v1.300M15.8 6v1.300M13.2 4.700h1.300M17.1 4.700h1.3"/>',
  broom: '<path d="M15 2.5 9.3 11M6.5 9.800l5 3.2-2.8 4.500H4.200L2.8 15z"/>',
  box: '<path d="M3.5 9.500h13V17.500h-13zM8.5 9.500v3h3v-3M10 7V2.500M7.8 4.5 10 2.300l2.2 2.2"/>',
  rake: '<path d="M10 2.500v9.300M4.5 11.800h11M4.5 11.800v3.700M7.3 11.800v3.700M10 11.800v3.700M12.7 11.800v3.700M15.5 11.800v3.7"/>',
  hearts: '<path d="M7.2 13.700S2.5 10.9 2.5 7.700a2.4 2.4 0 0 1 4.7-.9 2.4 2.4 0 0 1 4.7.900c0 3.2-4.7 6-4.7 6zM14 16.500s-1.8-1.1-2.7-2.600M14 16.500s3.5-2.1 3.5-4.500a1.8 1.8 0 0 0-3.5-.7"/>',
  ball: '<circle cx="10" cy="10" r="7"/><path d="M7.8 7.300h.01M10.5 6.300h.01M11.5 9h.01" stroke-width="2.2"/>',
  racket: '<ellipse cx="8" cy="7.5" rx="4.7" ry="5.2"/><path d="M11 11.7 16.8 17.500M4.5 5.300l6.3 4.300M5.3 9.8 9.5 3.3"/><circle cx="15.8" cy="5" r="1.3"/>'
};

/* picture of each part of the questionnaire */
const PQ_SEC_PIC = { gen: 'user', dz: 'steth', cv: 'heart', air: 'lungs', med: 'pill', anes: 'mask', oth: 'list', ods: 'home', end: 'chat', fa: 'thermo', fb: 'mask' };
/* picture of each question */
const PQ_PIC = {
  who: 'users', bw: 'scale', ht: 'ruler',
  dz: 'steth', dzOther: 'plus', htCtl: 'bp', dmTx: 'sugar', dmCtl: 'sugar', hrt: 'heart', hrtWhen: 'calendar', strokeWhen: 'calendar', lungEx: 'inhaler', homeO2: 'airway',
  dialysis: 'kidney', thyCtl: 'thyroid', szWhen: 'calendar', admit6: 'bed',
  cp: 'chest', sob: 'breath', syn: 'dizzy', adl: 'shirt', stairs: 'stairs', dasi: 'walk',
  uri: 'thermo', smoke: 'smoke', snore: 'zzz', tired: 'yawn', apnea: 'bedpause', cpap: 'mask',
  medGrp: 'pill', herbTxt: 'leaf', medsTxt: 'pill', allergy: 'rash', allergyTxt: 'rash',
  prevAnes: 'mask', anesProb: 'alert', famAnes: 'users', neck: 'airway', teeth: 'tooth',
  preg: 'baby', bleed: 'drops', reflux: 'flame', alcohol: 'glass', subs: 'leaf',
  care24: 'home', phone: 'phone', near: 'car', ask: 'chat',
  fPain: 'pain', fPainCtl: 'pill', fNv: 'nausea', fBleed: 'drops', fFever: 'thermo', fUrine: 'toilet', fDizzy: 'dizzy', fBreath: 'breath',
  fThroat: 'airway', fHead: 'headache', fNumb: 'syringe', fSat: 'star', fCall: 'phone', fNote: 'chat'
};
/* pictures of answers that name a thing. Yes / no / not sure answers have none, on purpose (see the rules above). */
const PQ_OPT_PIC = {
  who: { self: 'user', proxy: 'users' },
  dz: { ht: 'bp', dm: 'sugar', heart: 'heart', stroke: 'brain', asthma: 'inhaler', copd: 'lungs', kidney: 'kidney', liver: 'liver', thyroid: 'thyroid', blood: 'drops', seizure: 'seizure',
    muscle: 'muscle', cancer: 'ribbon', psych: 'mind', other: 'plus', None: 'none' },
  dmTx: { diet: 'meal', pills: 'pill', insulin: 'syringe' },
  hrt: { mi: 'mi', stent: 'stent', cabg: 'cabg', hf: 'hf', valve: 'valve', af: 'ecg', pm: 'pacer', unk: 'help' },
  medGrp: { anticoag: 'pilldrop', antiplt: 'pilldrop', glp1: 'syringe', sglt2: 'pill', steroid: 'pill', opioid: 'pill', sedative: 'moon', herb: 'leaf', unk: 'help', None: 'none' },
  anesProb: { ponv: 'nausea', diffAirway: 'airway', slowWake: 'clock', mh: 'thermo', allergyAnes: 'rash', other: 'plus', None: 'none' },
  teeth: { loose: 'toothloose', denture: 'denture', crown: 'implant', None: 'tooth' },
  alcohol: { none: 'none', some: 'glass', daily: 'calendar' },
  subs: { kratom: 'leaf', cannabis: 'leaf', other: 'vial', None: 'none' },
  fPain: { none: 'face0', mild: 'face1', mod: 'face2', sev: 'face3' },
  fSat: { good: 'face0', ok: 'face1', bad: 'face2' }
};
/* pictures of the twelve activities of the activity list (same order as DASI_ITEMS) */
const DASI_PIC = ['shirt', 'home', 'walk', 'stairs', 'run', 'dish', 'broom', 'box', 'rake', 'hearts', 'ball', 'racket'];

const ppicBody = k => PPIC[k] || ICON[k] || '';
/* one pictogram in its tile; kind: 'q' (question), 'o' (answer), 's' (part), 'h' (heading), 'd' (activity row) */
const ppic = (k, kind) => { const b = ppicBody(k); return b ? `<span class="pp-ic pp-${kind || 'q'}" aria-hidden="true"><svg class="ic" viewBox="0 0 20 20" focusable="false">${b}</svg></span>` : ''; };
const pqPic = q => ppic(PQ_PIC[q.k], 'q');
/* the pictures of a list of answers: all of them or none */
const pqOptPics = (q, opts) => { const m = PQ_OPT_PIC[q.k]; return m && opts.every(o => m[o.v] && ppicBody(m[o.v])) ? opts.map(o => ppic(m[o.v], 'o')) : null; };
/* the row of parts above a page of questions: where the reader is. Decoration for the sentence "part i of n" that stands beside it. */
function pqStepperHTML(secs, i) {
  return `<ol class="pq-steps" aria-hidden="true">${secs.map((s, j) => `<li class="${j < i ? 'done' : j === i ? 'now' : ''}">${ppic(j < i ? 'check' : PQ_SEC_PIC[s.id] || 'dot', 's')}</li>`).join('')}</ol>`;
}
/* picture strip under the question about the mouth and the neck: the same drawings the staff form uses (pics7.js) */
const pqFigHTML = q => q.k === 'neck' && typeof iigSVG === 'function' ? `<div class="pq-fig" aria-hidden="true">${iigSVG('lt3')}${neckSVG('limited')}</div>` : '';
