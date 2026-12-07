/* Agent P checks: procedure categories (guessProc), PROSPECT table, technique chips, surgical risk tiers.
   Run: python3 build.py && node tests/procs.test.js      (IDs in the group names refer to research reports A, C and D) */
const { open } = require('./harness');
const fs = require('fs'), path = require('path'), vm = require('vm');

// ---- operation text → expected category ('' = no automatic category, the user picks one) ----
const MAP = [
  ['C-M1 / D18 sleeve vs gastrectomy', [['Laparoscopic sleeve gastrectomy', 'bariatric'], ['Sleeve gastrectomy', 'bariatric'], ['Total gastrectomy', 'gastrectomy'], ['Laparoscopic distal gastrectomy with D2 dissection', 'gastrectomy'], ['Laparoscopic Roux-en-Y gastric bypass', 'bariatric'], ['Right upper sleeve lobectomy', 'thoracotomy']]],
  ['C-M2 laparotomy is not laparoscopy', [['Exploratory laparotomy with right hemicolectomy', 'openColorectal'], ['Laparoscopic right hemicolectomy', 'lapColorectal'], ['Robotic low anterior resection', 'lapColorectal'], ['Lap. sigmoidectomy', 'lapColorectal'], ['Open sigmoid colectomy', 'openColorectal'], ['Laparoscopic abdominoperineal resection', 'lapColorectal'], ['Abdominoperineal resection', 'openColorectal'], ['Exploratory laparotomy with total abdominal hysterectomy', 'hystOpen']]],
  ['C-M3 open cholecystectomy', [['Open cholecystectomy', 'openChole'], ['Laparoscopic converted to open cholecystectomy', 'openChole'], ['Exploratory laparotomy with cholecystectomy', 'openChole'], ['Laparoscopic cholecystectomy', 'lapChole'], ['Laparoscopic cholecystectomy (ODS)', 'lapChole'], ['Lap chole', 'lapChole'], ['Cholecystectomy', 'lapChole'], ['Laparoscopic cholecystectomy (possible open conversion)', 'lapChole'], ['Whipple operation with cholecystectomy', 'whipple'], ['Right hepatectomy with cholecystectomy', 'liver']]],
  ['C-M4 / D20 lobectomy of liver or thyroid is not lung', [['Thyroid lobectomy', 'thyroid'], ['Right thyroid lobectomy', 'thyroid'], ['Right hepatic lobectomy', 'liver'], ['Liver lobectomy', 'liver'], ['Right upper lobectomy', 'thoracotomy'], ['Right thoracotomy, lobectomy', 'thoracotomy'], ['VATS right upper lobectomy', 'vats'], ['Temporal lobectomy', ''], ['Craniotomy with frontal lobectomy', 'craniotomy']]],
  ['C-M5 hernia: PROSPECT covers open inguinal repair only', [['Laparoscopic inguinal hernia repair (TEP)', 'herniaOther'], ['Umbilical hernia repair', 'herniaOther'], ['Incisional hernia repair', 'herniaOther'], ['Open inguinal hernia repair (ODS)', 'inguinal'], ['Right inguinal herniorrhaphy', 'inguinal'], ['Lichtenstein repair', 'inguinal'], ['Right herniotomy', 'pedHernia'], ['Hiatal hernia repair', ''], ['Laparoscopic hiatal hernia repair with fundoplication', ''], ['Radical vulvectomy with bilateral inguinal lymph node dissection', 'vulvarVaginal']]],
  ['C-M6 laminectomy with fusion is complex spine', [['Laminectomy with posterolateral fusion L3-5', 'spineFusion'], ['Lumbar laminectomy L4-5', 'laminectomy'], ['Microdiscectomy L5-S1', 'laminectomy']]],
  ['C-M7 cervical spine', [['ACDF C5-6', 'cervicalSpine'], ['Posterior cervical laminectomy', 'cervicalSpine'], ['Cervical laminoplasty C3-6', 'cervicalSpine']]],
  ['C-M8 minor breast surgery', [['Lumpectomy with sentinel lymph node biopsy', 'breastConserving'], ['Wide excision of breast mass', 'breastConserving'], ['Wide local excision, left breast', 'breastConserving'], ['Lumpectomy for breast cancer', 'breastConserving'], ['Quadrantectomy', 'breastConserving'], ['Excision of right breast mass', 'breastMinor'], ['Excision of fibroadenoma', 'breastMinor'], ['Right modified radical mastectomy with sentinel lymph node biopsy', 'breast'], ['Simple mastectomy', 'breast'], ['Wide local excision with axillary lymph node dissection', 'breast']]],
  ['C-M9 uvulopalatoplasty is not cleft palate', [['Uvulopalatoplasty', ''], ['Cleft palate repair', 'cleftPalate'], ['Palatoplasty', 'cleftPalate']]],
  ['C-M10 robotic hysterectomy', [['Robotic hysterectomy', 'hystLap'], ['Total laparoscopic hysterectomy', 'hystLap'], ['TLH with BSO', 'hystLap'], ['Total abdominal hysterectomy', 'hystOpen']]],
  ['C-M11 / C30 appendicectomy', [['Laparoscopic appendectomy', 'appendicectomy'], ['Open appendectomy', 'appendicectomy'], ['Appendicectomy', 'appendicectomy'], ['Appendectomy', 'appendicectomy'], ['Laparoscopic appendectomy for perforated appendicitis', 'appendicectomy'], ['TAH with BSO and appendectomy', 'hystOpen']]],
  ['C-M12–M14 accepted mappings', [['Laparoscopic liver resection', 'liver'], ['Emergency cesarean section', 'cesarean'], ['Elective cesarean section', 'cesarean'], ['Cesarean section', 'cesarean']]],
  ['C32 open vs laparoscopic/robotic prostatectomy', [['Radical prostatectomy', 'prostatectomy'], ['Robotic-assisted laparoscopic radical prostatectomy', 'prostatectomy'], ['Open radical prostatectomy', 'prostatectomyOpen'], ['Radical retropubic prostatectomy', 'prostatectomyOpen'], ['Retropubic radical prostatectomy', 'prostatectomyOpen']]],
  ['D19 cystectomy', [['Laparoscopic ovarian cystectomy', ''], ['Thyroglossal duct cystectomy', ''], ['Pilonidal cystectomy', ''], ['Partial cystectomy', ''], ['Radical cystectomy with ileal conduit', 'cystectomy'], ['Robotic radical cystoprostatectomy', 'cystectomy'], ['Cystectomy with neobladder', 'cystectomy']]],
  ['D21 fusion and scoliosis', [['Ankle fusion', ''], ['Scoliosis correction', 'spineDeformity'], ['Posterior spinal fusion T4-L2 for scoliosis', 'spineDeformity'], ['L4-5 TLIF with posterior instrumentation', 'spineFusion'], ['Posterior lumbar interbody fusion L4-5', 'spineFusion'], ['Posterior instrumented fusion L2-L4', 'spineFusion'], ['Hallux valgus deformity correction', 'hallux']]],
  ['D22 / D33 free flaps', [['DIEP free flap breast reconstruction', 'breastRecon'], ['DIEP (deep inferior epigastric perforator) flap', 'breastRecon'], ['Mastectomy with immediate tissue expander reconstruction', 'breastRecon'], ['Hemiglossectomy with radial forearm free flap', 'headNeck'], ['Mandibulectomy with fibula free flap', 'headNeck'], ['Modified radical neck dissection', 'headNeck'], ['Anterolateral thigh free flap to left leg', ''], ['Total thyroidectomy with neck dissection', 'thyroid']]],
  ['D23 / D36 elective and trauma laparotomy', [['Exploratory laparotomy, TAH-BSO, staging', 'hystOpen'], ['Exploratory laparotomy, debulking surgery', 'hystOpen'], ['Elective exploratory laparotomy', ''], ['Trauma laparotomy with splenectomy', 'traumaLap'], ['Exploratory laparotomy for gunshot wound', 'traumaLap'], ['Exploratory laparotomy for stab wound abdomen', 'traumaLap'], ['Damage control laparotomy', 'traumaLap'], ['Exploratory laparotomy, Graham patch repair', 'emergLap'], ['Exploratory laparotomy', 'emergLap'], ['Emergency laparotomy for small bowel obstruction', 'emergLap'], ['Repair of perforated peptic ulcer', 'emergLap']]],
  ['D30 lower-extremity bypass', [['Femoro-popliteal bypass', 'leBypass'], ['Fem-pop bypass graft', 'leBypass'], ['Aortobifemoral bypass', 'openAortic'], ['Below-knee amputation', 'amputation'], ['CABG x3, cardiopulmonary bypass via femoral cannulation', 'cardiac']]],
  ['D31–D35 new ERAS categories', [['Cytoreductive surgery with HIPEC', 'crsHipec'], ['CRS + HIPEC (right hemicolectomy, cholecystectomy, peritonectomy)', 'crsHipec'], ['Vaginal hysterectomy', 'vulvarVaginal'], ['Radical vulvectomy', 'vulvarVaginal'], ['Anterior and posterior colporrhaphy', 'vulvarVaginal'], ['Laparoscopic-assisted vaginal hysterectomy', 'hystLap'], ['Orthotopic liver transplantation', 'liverTx'], ['Living donor liver transplantation (recipient hepatectomy)', 'liverTx'], ['Neonatal laparotomy with bowel resection', 'neonatal'], ['Neonatal herniotomy', 'pedHernia']]],
  ['A15 pneumonectomy split', [['Left pneumonectomy', 'pneumonectomy'], ['Thoracotomy with right pneumonectomy', 'pneumonectomy']]],
  ['other over-matching keywords fixed', [['Pancreatoduodenectomy', 'whipple'], ['Pancreaticoduodenectomy (Whipple)', 'whipple'], ['Dilatation and curettage of uterus', ''], ['ORIF calcaneus', ''], ['EUS-guided biopsy', 'endoscopy'], ['ERCP with stone extraction', 'endoscopy'], ['Endovascular AAA repair', 'evar'], ['EVAR', 'evar'], ['Open AAA repair with tube graft', 'openAortic'], ['Liver segmentectomy (segment 6)', 'liver'], ['Drainage of pleural effusion', ''], ['Thoracotomy with decortication for pleural effusion', 'thoracotomy'], ['Lumbar epidural infusion catheter placement', ''], ['Tympanoplasty for tympanic membrane perforation', ''], ['Hartmann procedure for perforated sigmoid diverticulitis', 'emergLap'], ['Craniotomy for tumor debulking', 'craniotomy'], ['Aortofemoral bypass', 'openAortic'], ['Superficial lobectomy of parotid gland', ''], ['Inguinal lymph node dissection', ''], ['Hernia repair', '']]],
  ['unchanged categories still map', [['Left total knee arthroplasty', 'tka'], ['Total hip arthroplasty', 'tha'], ['Bipolar hemiarthroplasty', 'hipFracture'], ['Proximal femoral nail antirotation (PFNA), right hip', 'hipFracture'], ['Hip fracture — pre-op analgesia', 'hipFracture'], ['Arthroscopic rotator cuff repair', 'rotatorCuff'], ['Reverse total shoulder arthroplasty', 'tsa'], ['Hallux valgus correction', 'hallux'], ['Total thyroidectomy', 'thyroid'], ['Hemorrhoidectomy', 'hemorrhoid'], ['Open right nephrectomy', 'nephrectomy'], ['TURP', 'turp'], ['Left frontal craniotomy with tumor removal', 'craniotomy'], ['Tonsillectomy and adenoidectomy', 'tonsil'], ['Phacoemulsification with IOL, left eye', 'cataract'], ['Phacoemulsification (ODS)', 'cataract'], ['Pars plana vitrectomy', 'vitreoretinal'], ['Carotid endarterectomy', 'carotid'], ['Left brachiocephalic AV fistula creation', 'avf'], ['CABG x3', 'cardiac'], ['Ivor Lewis esophagectomy', 'esophagectomy'], ['Total shoulder replacement', 'tsa'], ['Coronary artery bypass grafting', 'cardiac'], ['Breast-conserving surgery with SLNB', 'breastConserving'], ['Excision of lipoma at back', 'superficial'], ['Panniculectomy', ''], ['Multiple rib fractures (non-operative)', ''], ['', '']]]
];
// the 20 mock cases: operation text → category it must map to
const MOCK = { 'Laparoscopic cholecystectomy': 'lapChole', 'Exploratory laparotomy, Graham patch repair': 'emergLap', 'Left total knee arthroplasty': 'tka', 'Tonsillectomy and adenoidectomy': 'tonsil', 'Left frontal craniotomy with tumor removal': 'craniotomy', 'Elective cesarean section': 'cesarean', 'Excision of right breast mass': 'breastMinor', 'ERCP with stone extraction': 'endoscopy', 'Laparoscopic right hemicolectomy': 'lapColorectal', 'Laparoscopic sleeve gastrectomy': 'bariatric', 'Proximal femoral nail antirotation (PFNA), right hip': 'hipFracture', 'Right herniotomy': 'pedHernia', 'Emergency cesarean section': 'cesarean', 'Left brachiocephalic AV fistula creation': 'avf', 'Right modified radical mastectomy with sentinel lymph node biopsy': 'breast', 'VATS right upper lobectomy': 'vats', 'L4-5 TLIF with posterior instrumentation': 'spineFusion', 'Phacoemulsification with IOL, left eye': 'cataract', 'Total laparoscopic hysterectomy': 'hystLap' };

// ---- v2 baseline that must survive (keys, mappings, chips are stored in records / used by other files) ----
const ORIG = { lapChole: [0, 'lapChole'], lapColorectal: ['colorectal', 'lapColorectal'], openColorectal: ['colorectal', 'openColorectal'], emergLap: ['emergLap', 0], gastrectomy: ['gastrectomy', 0], whipple: ['pancreas', 0], liver: ['liver', 'openLiver'], esophagectomy: ['esophagectomy', 0], bariatric: ['bariatric', 'lapSleeve'], pedHernia: [0, 0], inguinal: [0, 'inguinal'], hemorrhoid: [0, 'hemorrhoid'], thyroid: [0, 0], breast: [0, 'breast'], breastMinor: [0, 0], tka: ['hipKnee', 'tka'], tha: ['hipKnee', 'tha'], hipFracture: [0, 'hipFracture'], laminectomy: [0, 'laminectomy'], spineFusion: ['spine', 'complexSpine'], rotatorCuff: [0, 'rotatorCuff'], tsa: [0, 'tsa'], hallux: [0, 'hallux'], cesarean: ['cesarean', 'cesarean'], hystLap: ['gyn', 'lapHyst'], hystOpen: ['gyn', 0], prostatectomy: [0, 'radProstate'], cystectomy: ['cystectomy', 0], nephrectomy: [0, 0], turp: [0, 0], vats: ['lung', 'vats'], thoracotomy: ['lung', 'thoracotomy'], craniotomy: [0, 'craniotomy'], tonsil: [0, 'tonsil'], cleftPalate: [0, 'cleftPalate'], headNeck: ['headNeck', 0], cataract: [0, 0], vitreoretinal: [0, 0], endoscopy: [0, 0], carotid: [0, 0], openAortic: ['vascular', 0], evar: [0, 0], amputation: [0, 0], avf: [0, 0], cardiac: ['cardiac', 'sternotomy'], superficial: [0, 0], other: [0, 0] };
const ORIG_PROSPECT = ['lapChole', 'lapColorectal', 'openColorectal', 'lapSleeve', 'inguinal', 'hemorrhoid', 'breast', 'tka', 'tha', 'hipFracture', 'laminectomy', 'complexSpine', 'rotatorCuff', 'tsa', 'hallux', 'cesarean', 'lapHyst', 'radProstate', 'openLiver', 'vats', 'thoracotomy', 'craniotomy', 'tonsil', 'cleftPalate', 'sternotomy'];
const ORIG_TECH = ['Oro-endotracheal tube', 'Naso-endotracheal tube', 'Double-lumen tube', 'Bronchial blocker', 'Laryngeal mask airway', 'Oropharyngeal airway', 'Nasopharyngeal airway', 'Undermask', 'Tracheostomy', 'Video laryngoscopy', 'Awake flexible bronchoscopic intubation', 'High-flow nasal oxygen', 'High flow anesthesia', 'Medium flow anesthesia', 'Low flow anesthesia', 'Minimal flow anesthesia', 'TIVA / TCI propofol', 'Arterial line', 'Central line', 'Pulmonary artery catheter', 'Cardiac output monitoring', 'Transesophageal echocardiography', 'Processed EEG monitoring', 'Near-infrared spectroscopy', 'Quantitative neuromuscular monitoring', 'Ultrasound', 'Spinal block', 'Epidural analgesia', 'Combined spinal-epidural', 'Caudal block', 'Intrathecal morphine', 'Brachial plexus block (interscalene)', 'Brachial plexus block (supraclavicular)', 'Brachial plexus block (infraclavicular)', 'Brachial plexus block (axillary)', 'Superior trunk block', 'Suprascapular nerve block', 'Cervical plexus block', 'Clavipectoral block', 'Scalp block', 'Stellate ganglion block', 'PEC I/II block', 'Serratus anterior plane block', 'Paravertebral block', 'Erector spinae plane block', 'Parasternal intercostal block', 'Transversus abdominis plane block', 'Quadratus lumborum block', 'Rectus sheath block', 'Ilioinguinal/iliohypogastric block', 'Pudendal nerve block', 'Femoral nerve block', 'Fascia iliaca block', 'PENG block', 'Adductor canal block', 'iPACK block', 'Popliteal sciatic block', 'Subgluteal sciatic block', 'Ankle block', 'Local infiltration analgesia (LIA)', 'Wound infiltration / wound catheter', 'IV lidocaine infusion', 'Ketamine infusion', 'Cardiopulmonary bypass', 'Controlled hypotension', 'Cell salvage'];
const NEW_TECH = ['Dexmedetomidine infusion', 'Suprazygomatic maxillary nerve block', 'Palatal nerve block', 'Intraperitoneal local anesthetic', 'Intercostal nerve block', 'Rhomboid intercostal block', 'Axillary nerve block (shoulder)', 'IV magnesium infusion', 'Transversalis fascia plane block', 'Epidural morphine (single dose)'];
const NEW_ERAS = ['leBypass', 'crsHipec', 'vulvar', 'breastRecon', 'liverTx', 'neonatal', 'trauma'];   // created by agent R in src/kb-eras.js
const SITES = ['head', 'neck', 'chest', 'upperAbd', 'abd', 'lowerAbd', 'perineum', 'spine', 'upperLimb', 'lowerLimb', 'other'];
const DEXA_OK = ['lapChole', 'lapSleeve', 'inguinal', 'hemorrhoid', 'breast', 'tka', 'tha', 'rotatorCuff', 'tsa', 'hallux', 'cesarean', 'lapHyst', 'tonsil'];   // C26
const YEARS = { lapChole: 2024, lapColorectal: 2024, openColorectal: 2024, appendicectomy: 2024, lapSleeve: 2026, inguinal: 2020, hemorrhoid: 2023, breast: 2026, tka: 2022, tha: 2026, hipFracture: 2024, laminectomy: 2021, complexSpine: 2021, rotatorCuff: 2019, tsa: 2026, hallux: 2026, cesarean: 2026, lapHyst: 2019, radProstate: 2021, radProstateOpen: 2021, openLiver: 2021, vats: 2022, thoracotomy: 2026, craniotomy: 2023, tonsil: 2021, cleftPalate: 2024, sternotomy: 2023 };   // journal issue year (C28)
const FULL_TEXT = ['cesarean', 'thoracotomy', 'hallux', 'hipFracture'];   // report C section 6: the only papers read in full → no sec mark

const srcDir = path.join(__dirname, '..', 'src');
const readSrc = f => fs.readFileSync(path.join(srcDir, f), 'utf8');
function fromSource() {   // RISK_SRC / SOURCES_PROSPECT straight from the source files (used when app.js does not expose them on kb)
  const ctx = { L: (th, en) => ({ th, en: en == null ? th : en }), LISTS: {}, flat: g => g.flatMap(x => x.o) };
  vm.createContext(ctx);
  return vm.runInContext(['kb-tech.js', 'kb-procs.js', 'kb-prospect.js'].map(readSrc).join('\n') + '\n;({ RISK_SRC, RISK_NOTE, RISK_L, SOURCES_PROSPECT })', ctx);
}

(async () => {
  const t = await open();
  const d = await t.page.evaluate(() => {
    const A = window.AnesEMR, kb = A.kb, db = A.state.db;
    return {
      procs: kb.PROCS.map(p => ({ k: p.k, th: p.l && p.l.th, en: p.l && p.l.en, risk: p.risk, grade: p.grade, eras: p.eras || 0, prospect: p.prospect || 0, site: p.site, re: p.kw instanceof RegExp })),
      procKeys: Object.keys(kb.PROC), listProcs: kb.LISTS.procs.map(o => o.v), prospect: kb.PROSPECT, eras: Object.keys(kb.ERAS),
      groups: kb.TECH_GROUPS.map(g => ({ th: g.l.th, en: g.l.en, o: g.o })), techniques: kb.LISTS.techniques, pain: kb.LISTS.postopPain,
      cases: db.cases.map(c => ({ id: c.id, op: (c.preop && c.preop.op) || c.surgeonOp, proc: (c.preop && c.preop.proc) || '', signed: !!(c.sign && c.sign.preop), status: c.status })),
      stored: [...db.cases.map(c => c.preop && c.preop.proc), ...db.consults.map(c => c.req && c.req.proc)].filter(Boolean),
      kbExtra: { RISK_SRC: kb.RISK_SRC, SOURCES_PROSPECT: kb.SOURCES_PROSPECT }
    };
  });
  const guess = list => t.page.evaluate(a => a.map(x => window.AnesEMR.kb.guessProc(x)), list);
  const P = Object.fromEntries(d.procs.map(p => [p.k, p])), PR = d.prospect, allTech = d.groups.flatMap(g => g.o);
  const en = a => (a || []).map(x => x.en).join(' | '), th = a => (a || []).map(x => x.th).join(' | ');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // 1. operation text → category
  for (const [group, rows] of MAP) {
    const got = await guess(rows.map(r => r[0]));
    rows.forEach((r, i) => t.check(`map [${group}] "${r[0]}" → ${r[1] || '(none)'}`, got[i] === r[1], got[i]));
  }
  t.check('guessProc tolerates null / undefined / numbers', same(await t.page.evaluate(() => [null, undefined, 42].map(x => window.AnesEMR.kb.guessProc(x))), ['', '', '']));
  t.check('guessProc never returns "other"', !(await guess(['other', 'Other / not listed', 'อื่น ๆ'])).includes('other'));

  // 2. mock data
  t.check('20 mock cases present', d.cases.length >= 20, d.cases.length);
  const mockGot = await guess(d.cases.map(c => c.op));
  d.cases.forEach((c, i) => {
    const want = MOCK[c.op];
    if (want) t.check(`mock ${c.id} "${c.op}" → ${want}`, mockGot[i] === want, mockGot[i]);
    else t.check(`mock ${c.id} "${c.op}" (text not in this table) maps to a real category`, !!P[mockGot[i]] && mockGot[i] !== 'other', mockGot[i]);
    if (c.proc) t.check(`mock ${c.id} stored category "${c.proc}" exists and agrees with the guess`, !!P[c.proc] && c.proc === mockGot[i], { stored: c.proc, guess: mockGot[i] });
  });
  t.check('every category key stored in mock cases/consults exists', d.stored.every(k => P[k]), d.stored.filter(k => !P[k]));

  // 3. PROCS integrity
  t.check('PROCS keys are unique', new Set(d.procs.map(p => p.k)).size === d.procs.length);
  t.check('PROC map and LISTS.procs cover exactly the PROCS rows', same(d.procKeys, d.procs.map(p => p.k)) && same(d.listProcs, d.procs.map(p => p.k)));
  t.check('every v2 procedure key is still there', Object.keys(ORIG).every(k => P[k]), Object.keys(ORIG).filter(k => !P[k]));
  t.check('v2 rows keep their ERAS / PROSPECT keys', Object.entries(ORIG).every(([k, v]) => P[k] && P[k].eras === v[0] && P[k].prospect === v[1]), Object.entries(ORIG).filter(([k, v]) => !P[k] || P[k].eras !== v[0] || P[k].prospect !== v[1]).map(x => x[0]));
  const bad = f => d.procs.filter(f).map(p => p.k);
  t.check('risk is low/int/high', !bad(p => !['low', 'int', 'high'].includes(p.risk)).length, bad(p => !['low', 'int', 'high'].includes(p.risk)));
  t.check('grade is minor/int/major', !bad(p => !['minor', 'int', 'major'].includes(p.grade)).length, bad(p => !['minor', 'int', 'major'].includes(p.grade)));
  t.check('site is a known region', !bad(p => !SITES.includes(p.site)).length, bad(p => !SITES.includes(p.site)));
  t.check('every row has a Thai and an English label and a RegExp keyword', !bad(p => !p.th || !p.en || !p.re).length, bad(p => !p.th || !p.en || !p.re));
  t.check('category labels are unique', new Set(d.procs.map(p => p.en)).size === d.procs.length && new Set(d.procs.map(p => p.th)).size === d.procs.length);
  t.check('every prospect: key exists in PROSPECT', !bad(p => p.prospect && !PR[p.prospect]).length, bad(p => p.prospect && !PR[p.prospect]));
  t.check('every PROSPECT entry is reachable from a category', Object.keys(PR).every(k => d.procs.some(p => p.prospect === k)), Object.keys(PR).filter(k => !d.procs.some(p => p.prospect === k)));
  t.check('every eras: key exists in ERAS or is one of the seven new names', !bad(p => p.eras && !d.eras.includes(p.eras) && !NEW_ERAS.includes(p.eras)).length, bad(p => p.eras && !d.eras.includes(p.eras) && !NEW_ERAS.includes(p.eras)));
  t.check('all seven new ERAS keys are reachable from a category', NEW_ERAS.every(k => d.procs.some(p => p.eras === k)), NEW_ERAS.filter(k => !d.procs.some(p => p.eras === k)));
  const erasOf = { leBypass: 'leBypass', crsHipec: 'crsHipec', vulvarVaginal: 'vulvar', breastRecon: 'breastRecon', liverTx: 'liverTx', neonatal: 'neonatal', traumaLap: 'trauma' };
  t.check('new ERAS categories point at the agreed keys', Object.entries(erasOf).every(([k, e]) => P[k] && P[k].eras === e), Object.entries(erasOf).filter(([k, e]) => !P[k] || P[k].eras !== e).map(x => x[0]));
  t.check('D20/D21/D22: scoliosis, cervical spine, breast lump, open cholecystectomy, other hernia carry no ERAS card', ['spineDeformity', 'cervicalSpine', 'breastMinor', 'openChole', 'herniaOther', 'pedHernia', 'amputation'].every(k => P[k] && !P[k].eras));
  t.check('C-M3/M5/M7/M8: open cholecystectomy, other hernia, cervical spine, breast-conserving surgery and breast lump carry no PROSPECT card', ['openChole', 'herniaOther', 'cervicalSpine', 'breastConserving', 'breastMinor', 'pedHernia', 'hystOpen', 'breastRecon'].every(k => P[k] && !P[k].prospect));
  t.check('C-M8: breast-conserving surgery keeps the v2 risk and grade of breast surgery (low / intermediate)', P.breastConserving && P.breastConserving.risk === 'low' && P.breastConserving.grade === 'int' && P.breast.grade === 'int' && P.breastMinor.grade === 'minor');
  t.check('C30: appendicectomy category → PROSPECT appendicectomy', P.appendicectomy && P.appendicectomy.prospect === 'appendicectomy');
  t.check('C32: open prostatectomy → radProstateOpen, laparoscopic/robotic → radProstate', P.prostatectomyOpen && P.prostatectomyOpen.prospect === 'radProstateOpen' && P.prostatectomy.prospect === 'radProstate');
  t.check('scoliosis keeps PROSPECT complex spine (C section 1)', P.spineDeformity && P.spineDeformity.prospect === 'complexSpine');

  // 4. surgical risk tiers (A14–A15)
  const src = fromSource(), procsSrc = readSrc('kb-procs.js');
  t.check('A14: RISK_SRC is "ESC 2022"', (d.kbExtra.RISK_SRC || src.RISK_SRC) === 'ESC 2022', d.kbExtra.RISK_SRC || src.RISK_SRC);
  t.check('A14: source comment no longer calls the tiers AHA', !/risk:\s*AHA/i.test(procsSrc) && /ESC 2022 Table 5/.test(procsSrc));
  t.check('A14: RISK_NOTE is bilingual and names both systems', !!src.RISK_NOTE && /ESC 2022/.test(src.RISK_NOTE.en) && /AHA\/ACC 2026/.test(src.RISK_NOTE.en) && /ESC 2022/.test(src.RISK_NOTE.th));
  t.check('A15: laparoscopic hysterectomy is intermediate', P.hystLap.risk === 'int', P.hystLap.risk);
  t.check('A15: thoracotomy / lobectomy is intermediate, pneumonectomy is high', P.thoracotomy.risk === 'int' && P.pneumonectomy && P.pneumonectomy.risk === 'high', [P.thoracotomy.risk, P.pneumonectomy && P.pneumonectomy.risk]);
  t.check('A15: gastrectomy is intermediate', P.gastrectomy.risk === 'int', P.gastrectomy.risk);
  t.check('A15: tiers the report confirmed are unchanged', same(['emergLap', 'whipple', 'liver', 'esophagectomy', 'cystectomy', 'openAortic', 'amputation'].map(k => P[k].risk), Array(7).fill('high')) && same(['thyroid', 'breast', 'breastMinor', 'rotatorCuff', 'hallux', 'turp', 'cataract', 'vitreoretinal', 'inguinal', 'pedHernia', 'hemorrhoid', 'superficial'].map(k => P[k].risk), Array(12).fill('low')) && same(['lapChole', 'tha', 'hipFracture', 'laminectomy', 'spineFusion', 'prostatectomy', 'nephrectomy', 'hystOpen', 'craniotomy', 'headNeck', 'carotid', 'evar'].map(k => P[k].risk), Array(12).fill('int')));
  await t.go('case', { id: d.cases[0].id, tab: 'preop' });
  t.check('risk pill on the pre-op page names ESC 2022', await t.page.evaluate(() => [...document.querySelectorAll('.pill')].some(x => /ESC 2022/.test(x.textContent))));

  // 5. technique chips
  t.check('no existing technique chip was renamed or removed', ORIG_TECH.every(c => allTech.includes(c)), ORIG_TECH.filter(c => !allTech.includes(c)));
  t.check('C section 4 K1–K8: new chips exist', NEW_TECH.every(c => allTech.includes(c)), NEW_TECH.filter(c => !allTech.includes(c)));
  t.check('technique chips are unique and LISTS.techniques is the flat list', new Set(allTech).size === allTech.length && same(d.techniques, allTech));
  t.check('every technique group has a Thai and an English label', d.groups.every(g => g.th && g.en && g.o.length));

  // 6. PROSPECT table: shape
  const keys = Object.keys(PR), isL = x => x && typeof x.th === 'string' && typeof x.en === 'string' && x.th.trim() && x.en.trim();
  t.check('all 25 v2 PROSPECT keys kept; appendicectomy and radProstateOpen added', ORIG_PROSPECT.every(k => PR[k]) && !!PR.appendicectomy && !!PR.radProstateOpen, ORIG_PROSPECT.filter(k => !PR[k]));
  t.check('C31 vaginalTear not added', !PR.vaginalTear);
  const each = (name, f) => t.check(name, keys.every(k => f(PR[k], k)), keys.filter(k => !f(PR[k], k)));
  each('entries have label, year, rec[], tech[], pain[], not[]', p => typeof p.l === 'string' && p.l && Number.isInteger(p.y) && [p.rec, p.tech, p.pain, p.not].every(Array.isArray) && p.rec.length >= 3);
  each('rec / not / note lines are bilingual', p => p.rec.every(isL) && p.not.every(isL) && (!p.note || isL(p.note)));
  each('tech chips exist in TECH_GROUPS', p => p.tech.every(c => allTech.includes(c)));
  each('alt chips exist in TECH_GROUPS', p => (p.alt || []).every(c => allTech.includes(c)));
  each('pain chips exist in LISTS.postopPain', p => p.pain.every(c => d.pain.includes(c)));
  each('no chip is both in tech and in alt', p => !(p.alt || []).some(c => p.tech.includes(c)));
  each('no duplicate chips inside tech / alt / pain', p => [p.tech, p.alt || [], p.pain].every(a => new Set(a).size === a.length));
  each('every entry cites its paper (src); doi looks like a DOI', (p, k) => typeof p.src === 'string' && p.src.length > 15 && p.src.length < 120 && (p.doi ? /^10\.\d{4,9}\/\S+$/.test(p.doi) : ['inguinal', 'hipFracture'].includes(k)));
  each('C28: year is the journal issue year and appears in the citation', (p, k) => p.y === YEARS[k] && p.src.includes(String(p.y)));
  each('sec marks exactly the entries not read in full text (report C section 6)', (p, k) => (p.sec === true) === !FULL_TEXT.includes(k));
  each('C26: dexamethasone is recommended only where PROSPECT recommends it', (p, k) => /dexamethasone/i.test(en(p.rec)) === DEXA_OK.includes(k) && /dexamethasone/i.test(th(p.rec)) === DEXA_OK.includes(k));
  each('C27: "Spinal block" is applied only for caesarean section', (p, k) => p.tech.includes('Spinal block') === (k === 'cesarean'));
  each('C29: basic analgesia line says "unless contraindicated" wherever the shared line is used', p => !/^Paracetamol \+ NSAID(\/COX-2 inhibitor)? \(pre\/intra-op/.test(p.rec[0].en));

  // 7. PROSPECT table: the serious corrections
  const chips = k => [...PR[k].tech, ...(PR[k].alt || [])];
  t.check('C12 complex spine: no ESP chip, no wound-infiltration chip; ketamine is the applied chip', !chips('complexSpine').includes('Erector spinae plane block') && !chips('complexSpine').includes('Wound infiltration / wound catheter') && same(PR.complexSpine.tech, ['Ketamine infusion']), chips('complexSpine'));
  t.check('C12 complex spine: ESP, wound infiltration and dexamethasone are listed as not recommended; epidural is recommended', /ESP block/.test(en(PR.complexSpine.not)) && /wound infiltration/.test(en(PR.complexSpine.not)) && /Dexamethasone/.test(en(PR.complexSpine.not)) && /epidural analgesia/i.test(en(PR.complexSpine.rec)) && !PR.complexSpine.pain.includes('IV-PCA'));
  t.check('C25 sternotomy: recommends paracetamol + NSAID (not "avoid NSAIDs"); COX-2 inhibitors not recommended', /Paracetamol \+ non-selective NSAID/.test(PR.sternotomy.rec[0].en) && !/avoid NSAID/i.test(en(PR.sternotomy.rec)) && !/เลี่ยง NSAID/.test(th(PR.sternotomy.rec)) && /COX-2/.test(en(PR.sternotomy.not)), PR.sternotomy.rec[0].en);
  t.check('C19 open liver: no intrathecal morphine or wound catheter chip; epidural applied, subcostal TAP as the alternative', !chips('openLiver').includes('Intrathecal morphine') && !chips('openLiver').includes('Wound infiltration / wound catheter') && !PR.openLiver.pain.includes('Intrathecal opioid') && same(PR.openLiver.tech, ['Epidural analgesia']) && (PR.openLiver.alt || []).includes('Transversus abdominis plane block'), chips('openLiver'));
  t.check('C19 open liver: intrathecal morphine listed as not recommended', /Intrathecal morphine/.test(en(PR.openLiver.not)) && /Continuous wound infiltration/.test(en(PR.openLiver.not)));
  t.check('C2 laparoscopic colorectal: TAP is neither applied nor an alternative; wound infiltration is first-line', !chips('lapColorectal').includes('Transversus abdominis plane block') && same(PR.lapColorectal.tech, ['Wound infiltration / wound catheter']) && !PR.lapColorectal.pain.includes('Peripheral nerve block (single)') && /TAP/.test(en(PR.lapColorectal.not)), chips('lapColorectal'));
  t.check('C2 laparoscopic colorectal: the ERAS 2025 difference is stated in a note (both languages)', !!PR.lapColorectal.note && /ERAS Society colorectal 2025/.test(PR.lapColorectal.note.en) && /recommends a TAP block/.test(PR.lapColorectal.note.en) && /ERAS Society colorectal 2025/.test(PR.lapColorectal.note.th) && /TAP/.test(PR.lapColorectal.note.th));
  t.check('C2/C3 colorectal: NSAID for colonic surgery only', /colonic surgery only/.test(PR.lapColorectal.rec[0].en) && /colonic surgery only/.test(PR.openColorectal.rec[0].en));
  t.check('C3 open colorectal: epidural first; IV lidocaine / TAP / wound infusion are alternatives', same(PR.openColorectal.tech, ['Epidural analgesia']) && ['IV lidocaine infusion', 'Transversus abdominis plane block', 'Wound infiltration / wound catheter'].every(c => PR.openColorectal.alt.includes(c)));
  t.check('C1 lap cholecystectomy: TAP/ESP are second-line alternatives, not "not recommended"', ['Erector spinae plane block', 'Transversus abdominis plane block', 'Intraperitoneal local anesthetic'].every(c => PR.lapChole.alt.includes(c)) && !/TAP|ESP/.test(en(PR.lapChole.not)) && same(PR.lapChole.tech, ['Wound infiltration / wound catheter']));
  t.check('C4 sleeve gastrectomy: TAP block added; gabapentinoids no longer advised', PR.lapSleeve.tech.includes('Transversus abdominis plane block') && /Gabapentinoids/.test(en(PR.lapSleeve.not)));
  t.check('C6 haemorrhoidectomy: perianal infiltration withdrawn, dexamethasone added', /Perianal local anesthetic infiltration/.test(en(PR.hemorrhoid.not)) && !/perianal/i.test(en(PR.hemorrhoid.rec)) && same(PR.hemorrhoid.tech, ['Pudendal nerve block']));
  t.check('C7 breast: one block applied, the equivalent options are alternatives', same(PR.breast.tech, ['PEC I/II block']) && ['Serratus anterior plane block', 'Erector spinae plane block', 'Paravertebral block'].every(c => PR.breast.alt.includes(c)) && /^Major/.test(PR.breast.l));
  t.check('C8 TKA: adductor canal block + LIA only', same(PR.tka.tech, ['Adductor canal block', 'Local infiltration analgesia (LIA)']));
  t.check('C9 THA: a single block is applied; LIA is only an alternative (never block + LIA together)', same(PR.tha.tech, ['PENG block']) && PR.tha.alt.includes('Local infiltration analgesia (LIA)') && PR.tha.alt.includes('Fascia iliaca block'));
  t.check('C10 hip fracture: PENG is not a chip and is listed as not recommended; fascia iliaca applied, femoral as alternative', !chips('hipFracture').includes('PENG block') && /PENG block/.test(en(PR.hipFracture.not)) && same(PR.hipFracture.tech, ['Fascia iliaca block']) && PR.hipFracture.alt.includes('Femoral nerve block'));
  t.check('C11 laminectomy: dexamethasone listed as not recommended', /Dexamethasone/.test(en(PR.laminectomy.not)));
  t.check('C13 rotator cuff: suprascapular block is an alternative, not applied with interscalene', same(PR.rotatorCuff.tech, ['Brachial plexus block (interscalene)']) && PR.rotatorCuff.alt.includes('Suprascapular nerve block'));
  t.check('C14 TSA: no superior trunk block; single-shot block; catheter not recommended', !chips('tsa').includes('Superior trunk block') && !PR.tsa.pain.includes('Peripheral nerve block (continuous)') && /Continuous interscalene catheter/.test(en(PR.tsa.not)) && !/superior trunk/i.test(en(PR.tsa.rec)));
  t.check('C15 hallux valgus: popliteal sciatic block is not a chip and is listed as not recommended', !chips('hallux').includes('Popliteal sciatic block') && /Popliteal sciatic block/.test(en(PR.hallux.not)) && same(PR.hallux.tech, ['Ankle block']) && PR.hallux.alt.includes('Wound infiltration / wound catheter'));
  t.check('C16 caesarean: scope in the label; intrathecal morphine applied; new 2026 blocks offered as alternatives', /Elective/.test(PR.cesarean.l) && same(PR.cesarean.tech, ['Spinal block', 'Intrathecal morphine']) && ['Transversalis fascia plane block', 'Ilioinguinal/iliohypogastric block', 'Epidural morphine (single dose)'].every(c => PR.cesarean.alt.includes(c)) && PR.cesarean.not.length >= 3);
  t.check('C17 laparoscopic hysterectomy: port-site infiltration is not applied and is listed as not recommended', !PR.lapHyst.tech.length && !(PR.lapHyst.alt || []).length && /Port-site infiltration/.test(en(PR.lapHyst.not)));
  t.check('C18/C32 prostatectomy: TAP for laparoscopic/robotic only; IV lidocaine for open; TAP not offered for open', same(PR.radProstate.tech, ['Transversus abdominis plane block']) && same(PR.radProstateOpen.tech, ['IV lidocaine infusion']) && !chips('radProstateOpen').includes('Transversus abdominis plane block') && /TAP block/.test(en(PR.radProstateOpen.not)) && !!PR.radProstate.note);
  t.check('C32: the note on the laparoscopic/robotic card names the open category exactly as the dropdown shows it', PR.radProstate.note.en.includes(P.prostatectomyOpen.en) && PR.radProstate.note.th.includes(P.prostatectomyOpen.th), [P.prostatectomyOpen.en, P.prostatectomyOpen.th]);
  t.check('C20 VATS: one block applied (ESP), paravertebral is the alternative; epidural not recommended', same(PR.vats.tech, ['Erector spinae plane block']) && PR.vats.alt.includes('Paravertebral block') && /Thoracic epidural/.test(en(PR.vats.not)));
  t.check('C21 thoracotomy: epidural applied alone; paravertebral is the alternative; no PCEA + continuous block together', same(PR.thoracotomy.tech, ['Epidural analgesia']) && PR.thoracotomy.alt.includes('Paravertebral block') && !(PR.thoracotomy.pain.includes('PCEA') && PR.thoracotomy.pain.includes('Peripheral nerve block (continuous)')));
  t.check('C22 craniotomy: dexmedetomidine recommended; scalp block applied', /dexmedetomidine/i.test(en(PR.craniotomy.rec)) && same(PR.craniotomy.tech, ['Scalp block']));
  t.check('C24 cleft palate: maxillary nerve block applied, palatal block as alternative', same(PR.cleftPalate.tech, ['Suprazygomatic maxillary nerve block']) && PR.cleftPalate.alt.includes('Palatal nerve block'));
  t.check('C30 appendicectomy: nothing applied automatically (depends on approach)', !PR.appendicectomy.tech.length && !(PR.appendicectomy.alt || []).length && /Laparoscopic: intraperitoneal/.test(en(PR.appendicectomy.rec)) && /Open: pre-operative unilateral TAP/.test(en(PR.appendicectomy.rec)));
  t.check('notes that state a difference name the other body', keys.filter(k => PR[k].note && /^Differs/.test(PR[k].note.en)).every(k => /ERAS Society/.test(PR[k].note.en) && /ERAS Society/.test(PR[k].note.th)) && ['lapColorectal', 'openLiver'].every(k => /^Differs/.test(PR[k].note.en)));

  // 8. SOURCES_PROSPECT
  const S = d.kbExtra.SOURCES_PROSPECT || src.SOURCES_PROSPECT;
  t.check('SOURCES_PROSPECT is an array of plain-text citations ≤ 300 characters', Array.isArray(S) && S.length >= 26 && S.every(x => typeof x === 'string' && x.length > 20 && x.length <= 300 && !/[<>]/.test(x)), Array.isArray(S) ? S.filter(x => typeof x !== 'string' || x.length > 300).length : S);
  t.check('SOURCES_PROSPECT covers the paper behind every entry', keys.every(k => S.some(x => x.includes(PR[k].src) && (!PR[k].doi || x.includes(PR[k].doi)))), keys.filter(k => !S.some(x => x.includes(PR[k].src))));
  t.check('SOURCES_PROSPECT has no duplicate lines', new Set(S).size === S.length);

  // 9. rendering: every category, both languages
  const render = await t.page.evaluate(() => {
    const A = window.AnesEMR, kb = A.kb, keep = A.state.lang, out = { err: [], empty: [], noRef: [], thSame: [] };
    for (const lang of ['th', 'en']) {
      A.state.lang = lang;
      for (const p of kb.PROCS) {
        try {
          const h = kb.prospectHTML({ proc: p.k, tech: [], pain: [] }); kb.erasHTML({ proc: p.k });
          if (p.prospect && !h.includes('PROSPECT')) out.empty.push(lang + ':' + p.k);
          if (p.prospect && !h.includes(kb.PROSPECT[p.prospect].src.replace(/&/g, '&amp;').replace(/'/g, '&#39;')) && !h.includes(kb.PROSPECT[p.prospect].src)) out.noRef.push(lang + ':' + p.k);
          if (!p.prospect && h) out.empty.push(lang + ':' + p.k + ' (unexpected card)');
        } catch (e) { out.err.push(lang + ':' + p.k + ' ' + e.message); }
      }
    }
    A.state.lang = 'th'; const a = kb.prospectHTML({ op: 'Laparoscopic right hemicolectomy' }); A.state.lang = 'en'; const b = kb.prospectHTML({ op: 'Laparoscopic right hemicolectomy' });
    out.noteTh = /ERAS Society colorectal 2025/.test(a) && /ต่างจาก/.test(a); out.noteEn = /Differs from ERAS Society colorectal 2025/.test(b); out.guessCard = /Laparoscopic colorectal surgery \(2024\)/.test(b);
    A.state.lang = keep; return out;
  });
  t.check('PROSPECT and ERAS cards render for every category in Thai and English', !render.err.length && !render.empty.length, [...render.err, ...render.empty].slice(0, 6));
  t.check('PROSPECT card shows the paper citation', !render.noRef.length, render.noRef.slice(0, 6));
  t.check('laparoscopic colorectal card (guessed from the operation text) shows the ERAS difference note in both languages', render.noteTh && render.noteEn && render.guessCard, render);

  // 10. "Apply to plan" adds the first-choice set only (C27), end to end
  const cand = d.cases.find(c => !c.signed && c.status === 'preop' && P[MOCK[c.op]] && P[MOCK[c.op]].prospect && (PR[P[MOCK[c.op]].prospect].alt || []).length && PR[P[MOCK[c.op]].prospect].tech.length);
  t.check('a mock pre-op case with a PROSPECT card that has alternatives is available', !!cand, d.cases.map(c => c.id + ':' + c.status));
  if (cand) {
    const p = PR[P[MOCK[cand.op]].prospect];
    await t.go('case', { id: cand.id, tab: 'preop' });
    const btn = await t.page.$('button[data-act="applyProspect"]:not([disabled])');
    t.check(`${cand.id}: "Apply to plan" button is shown`, !!btn);
    if (btn) {
      const before = await t.page.evaluate(id => { const r = window.AnesEMR.state.db.cases.find(c => c.id === id).preop; return { tech: r.tech || [], pain: r.pain || [] }; }, cand.id);
      await btn.click(); await t.page.waitForTimeout(120);
      const after = await t.page.evaluate(id => { const r = window.AnesEMR.state.db.cases.find(c => c.id === id).preop; return { tech: r.tech || [], pain: r.pain || [] }; }, cand.id);
      t.check(`${cand.id}: plan now holds exactly the first-choice chips`, same(after.tech.filter(c => !before.tech.includes(c)).sort(), p.tech.filter(c => !before.tech.includes(c)).sort()) && p.tech.every(c => after.tech.includes(c)) && p.pain.every(c => after.pain.includes(c)), after);
      t.check(`${cand.id}: no alternative chip was added`, !p.alt.some(c => after.tech.includes(c) && !before.tech.includes(c)), after.tech);
    }
  }
  await t.done();
})();
