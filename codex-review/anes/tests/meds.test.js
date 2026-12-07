/* Medication catalogue checks (agent M — research report B-medications.md).
   Run: python3 build.py && node tests/meds.test.js
   Page checks use window.AnesEMR.kb; things the page does not expose (R labels, SOURCES_MEDS) are read from src/kb-drugs.js in a sandbox. */
const { open } = require('./harness');
const fs = require('fs'), path = require('path'), vm = require('vm');

const SRC = path.resolve(__dirname, '..', 'src', 'kb-drugs.js');
function loadStatic() {
  const sb = { LISTS: {}, L: (th, en) => ({ th, en: en == null ? th : en }) };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(SRC, 'utf8') + '\n;this.__x = { R, SOURCES_MEDS, DRUGS, drugOptgroups, glyc: typeof MED_GLYCEMIC_TARGETS === "undefined" ? null : MED_GLYCEMIC_TARGETS };', sb);
  return sb.__x;
}

/* v2 generic names and class strings — none may disappear (mock data and other files refer to them) */
const V2_NAMES = ['Amlodipine', 'Nifedipine (SR)', 'Diltiazem', 'Atenolol', 'Bisoprolol', 'Metoprolol', 'Carvedilol', 'Propranolol', 'Enalapril', 'Lisinopril', 'Ramipril', 'Losartan',
  'Valsartan', 'Telmisartan', 'Candesartan', 'Sacubitril/valsartan', 'Furosemide', 'Hydrochlorothiazide', 'Spironolactone', 'Hydralazine', 'Doxazosin', 'Clonidine',
  'Isosorbide mononitrate', 'Ivabradine', 'Digoxin', 'Amiodarone', 'Atorvastatin', 'Simvastatin', 'Rosuvastatin', 'Ezetimibe', 'Aspirin', 'Clopidogrel', 'Ticagrelor',
  'Prasugrel', 'Cilostazol', 'Warfarin', 'Apixaban', 'Rivaroxaban', 'Edoxaban', 'Dabigatran', 'Enoxaparin', 'Metformin', 'Glipizide', 'Gliclazide', 'Glimepiride',
  'Pioglitazone', 'Sitagliptin', 'Linagliptin', 'Empagliflozin', 'Dapagliflozin', 'Canagliflozin', 'Ertugliflozin', 'Liraglutide', 'Semaglutide (weekly injection)',
  'Semaglutide (oral)', 'Dulaglutide', 'Tirzepatide', 'Insulin glargine', 'Insulin NPH', 'Premixed insulin 70/30', 'Insulin aspart', 'Levetiracetam', 'Sodium valproate',
  'Phenytoin', 'Carbamazepine', 'Levodopa/carbidopa', 'Pyridostigmine', 'Sertraline', 'Fluoxetine', 'Escitalopram', 'Amitriptyline', 'Selegiline', 'Lithium', 'Quetiapine',
  'Lorazepam', 'Gabapentin', 'Pregabalin', 'Paracetamol', 'Ibuprofen', 'Naproxen', 'Celecoxib', 'Tramadol', 'Morphine sulfate (SR)', 'Fentanyl (transdermal)', 'Methadone',
  'Buprenorphine', 'Naltrexone (oral)', 'Salbutamol inhaler', 'Budesonide/formoterol', 'Fluticasone/salmeterol', 'Tiotropium', 'Montelukast', 'Levothyroxine', 'Methimazole',
  'Prednisolone', 'Hydrocortisone', 'Dexamethasone (chronic)', 'Omeprazole', 'Pantoprazole', 'Famotidine', 'Tamsulosin', 'Sildenafil', 'Allopurinol', 'Sevelamer',
  'Methotrexate', 'Hydroxychloroquine', 'Tofacitinib', 'Adalimumab', 'Tacrolimus', 'Mycophenolate mofetil', 'Combined oral contraceptive', 'Estradiol (HRT)', 'Tamoxifen',
  'Fish oil (omega-3)', 'Ginkgo biloba', 'Garlic extract', 'Ginseng', 'Turmeric (curcumin)', 'Vitamin E', 'Ferrous fumarate', 'Folic acid', 'Calcium carbonate',
  'Phentermine', 'Tenofovir/emtricitabine', 'Prenatal multivitamin', 'Lactulose', 'Senna', 'Cetirizine'];
const V2_CLASS_OF = { Amlodipine: 'CCB', Atenolol: 'Beta-blocker', Enalapril: 'ACE inhibitor', Losartan: 'ARB', 'Sacubitril/valsartan': 'ARNI', Furosemide: 'Diuretic', Hydrochlorothiazide: 'Diuretic', Spironolactone: 'MRA',
  Digoxin: 'Other CV', Warfarin: 'Vitamin K antagonist', Apixaban: 'DOAC (Xa inhibitor)', Dabigatran: 'DOAC (thrombin inhibitor)', Enoxaparin: 'LMWH', Metformin: 'Biguanide', Empagliflozin: 'SGLT2 inhibitor',
  Ibuprofen: 'NSAID', Naproxen: 'NSAID', Prednisolone: 'Glucocorticoid', Hydrocortisone: 'Glucocorticoid', 'Dexamethasone (chronic)': 'Glucocorticoid', 'Semaglutide (weekly injection)': 'GLP-1 RA (weekly)', Liraglutide: 'GLP-1 RA (daily)' };

/* Drugs added from report section 3 (93 table rows → 111 products): instruction key → names; days in ADD_DAYS (default 0) */
const ADDED = {
  hold24: ['Moclobemide'],
  cont: ['Nebivolol', 'Verapamil', 'Isosorbide dinitrate', 'Nicorandil', 'Ranolazine', 'Fenofibrate', 'Gemfibrozil', 'Evolocumab', 'Alirocumab', 'Dipyridamole',
    'Letrozole', 'Anastrozole', 'Estradiol (transdermal or vaginal)', 'Progestogen-only contraceptive', 'Denosumab', 'Finasteride', 'Dutasteride', 'Mirabegron',
    'Donepezil', 'Rivastigmine', 'Memantine', 'Venlafaxine', 'Duloxetine', 'Mirtazapine', 'Trazodone', 'Risperidone', 'Olanzapine', 'Haloperidol', 'Aripiprazole',
    'Clonazepam', 'Diazepam', 'Alprazolam', 'Zolpidem', 'Lamotrigine', 'Topiramate', 'Baclofen', 'Tizanidine', 'Sumatriptan', 'Pramipexole', 'Ropinirole',
    'Azathioprine', 'Cyclosporine', 'Leflunomide', 'Sulfasalazine', 'Colchicine', 'Dolutegravir-based ART', 'Isoniazid', 'Rifampicin', 'Pyrazinamide', 'Ethambutol',
    'Potassium chloride', 'Melatonin', 'Vitamin B complex', 'Vitamin C', 'Vitamin D', 'Zinc', 'Magnesium'],
  holdAM: ['Perindopril', 'Captopril', 'Irbesartan', 'Azilsartan', 'Olmesartan', 'Vildagliptin', 'Alogliptin', 'Saxagliptin', 'Acarbose', 'Repaglinide', 'Alendronate', 'Solifenacin', 'Oxybutynin', 'Methylphenidate', 'Theophylline'],
  stop: ['Ticlopidine', 'Tinzaparin', 'Bemiparin', 'Luseogliflozin', 'Raloxifene', 'Tadalafil', 'Baricitinib', 'Upadacitinib', 'Kratom', 'Andrographis (ฟ้าทะลายโจร)', "St John's wort",
    'Ginger (extract)', 'Cordyceps (ถั่งเช่า)', 'Dong quai (ตังกุย)', 'Evening primrose oil', 'Glucosamine', 'Coenzyme Q10', 'Saw palmetto'],
  reduce: ['Insulin detemir', 'Insulin degludec', 'Insulin pump (CSII)', 'Insulin glargine + lixisenatide', 'Insulin degludec + liraglutide'],
  nil: ['Insulin lispro', 'Insulin glulisine', 'Regular human insulin'],
  /* Heparin: the report says stop / 0 days (interval is in hours); "stop" needs a day count in this app, so it is filed under "discuss" */
  discuss: ['Heparin (unfractionated)', 'Fondaparinux', 'Rasagiline', 'Clozapine', 'Sirolimus', 'Everolimus', 'Etanercept', 'Infliximab', 'Rituximab', 'Tocilizumab', 'Secukinumab', 'Cannabis / CBD']
};
const ADD_DAYS = { Moclobemide: 1, Ticlopidine: 10, Tinzaparin: 1, Bemiparin: 1, Luseogliflozin: 3, Raloxifene: 7, Tadalafil: 1,
  Baricitinib: 3, Upadacitinib: 3, Kratom: 14, 'Andrographis (ฟ้าทะลายโจร)': 14, "St John's wort": 14, 'Ginger (extract)': 14, 'Cordyceps (ถั่งเช่า)': 14, 'Dong quai (ตังกุย)': 14,
  'Evening primrose oil': 14, Glucosamine: 14, 'Coenzyme Q10': 14, 'Saw palmetto': 14 };

const THAI = /[฀-๿]/;
const txt = d => [d.n.th, d.n.en, d.ref, d.alt ? d.alt.th + ' ' + d.alt.en : '', d.re ? d.re.th + ' ' + d.re.en : ''].join(' | ');

(async () => {
  const t = await open({ lang: 'en' });
  const { page, check } = t;
  const st = loadStatic();
  const kb = await page.evaluate(() => { const k = window.AnesEMR.kb; return { ins: Object.keys(k.INS), drugs: k.DRUGS, medInstr: k.LISTS.medInstr.map(o => o.v), routes: k.LISTS.route, exposed: { sources: !!k.SOURCES_MEDS, groups: !!k.drugOptgroups } }; });
  const D = kb.drugs, by = Object.fromEntries(D.map(d => [d.g, d]));
  const names = D.map(d => d.g);
  const bad = f => D.filter(f).map(d => d.g).slice(0, 8);

  /* ---- 1. shape of every row ---- */
  check('catalogue has the v2 drugs plus the 111 added ones', D.length === V2_NAMES.length + 111, D.length);
  check('every drug has a valid INS key', bad(d => !kb.ins.includes(d.ins)).length === 0, bad(d => !kb.ins.includes(d.ins)));
  check('days is a whole number ≥ 0', bad(d => !Number.isInteger(d.days) || d.days < 0).length === 0, bad(d => !Number.isInteger(d.days) || d.days < 0));
  check('Thai note is non-empty and written in Thai', bad(d => !d.n || !d.n.th || !THAI.test(d.n.th)).length === 0, bad(d => !d.n || !d.n.th || !THAI.test(d.n.th)));
  check('English note is non-empty and has no Thai text', bad(d => !d.n || !d.n.en || !d.n.en.trim() || THAI.test(d.n.en)).length === 0, bad(d => !d.n || !d.n.en || THAI.test(d.n.en)));
  check('reference is a non-empty string', bad(d => typeof d.ref !== 'string' || !d.ref.trim()).length === 0, bad(d => typeof d.ref !== 'string' || !d.ref.trim()));
  check('generic names are unique', new Set(names).size === names.length, names.filter((g, i) => names.indexOf(g) !== i));
  check('"stop" always carries a day count', bad(d => d.ins === 'stop' && !(d.days > 0)).length === 0, bad(d => d.ins === 'stop' && !(d.days > 0)));
  check('continue / hold-morning / reduce / omit-while-NPO rows have 0 days', bad(d => ['cont', 'holdAM', 'reduce', 'nil'].includes(d.ins) && d.days !== 0).length === 0, bad(d => ['cont', 'holdAM', 'reduce', 'nil'].includes(d.ins) && d.days !== 0));
  check('strengths are a list of strings; route is a known route (or blank)', bad(d => !Array.isArray(d.s) || d.s.some(x => typeof x !== 'string' || !x) || (d.r !== '' && !kb.routes.includes(d.r))).length === 0, bad(d => !Array.isArray(d.s) || (d.r !== '' && !kb.routes.includes(d.r))));
  const badX = d => ['re', 'alt'].some(k => k in d && !(d[k] && d[k].th && THAI.test(d[k].th) && d[k].en && !THAI.test(d[k].en))) || ('sec' in d && d.sec !== true);
  check('optional re / alt are bilingual and sec is true when present', bad(badX).length === 0, bad(badX));
  check('instruction select offers every INS key', kb.ins.every(k => kb.medInstr.includes(k)), kb.medInstr);

  /* ---- 2. nothing the rest of the app relies on has gone ---- */
  check('all 128 v2 generic names still exist', V2_NAMES.every(g => by[g]), V2_NAMES.filter(g => !by[g]));
  check('class strings that other code matches on are unchanged', Object.entries(V2_CLASS_OF).every(([g, c]) => by[g] && by[g].c === c), Object.entries(V2_CLASS_OF).filter(([g, c]) => !by[g] || by[g].c !== c));
  const used = await page.evaluate(() => {
    const out = [], seen = new Set();
    const walk = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
      for (const [k, v] of Object.entries(o)) { if ((k === 'meds' || k === 'medRec') && Array.isArray(v)) v.forEach(r => { if (r && typeof r.g === 'string') out.push({ g: r.g, s: r.s, ins: r.ins }); }); walk(v); } };
    walk(window.AnesEMR.state.db); return out;
  });
  check('mock data has medication rows to check', used.length > 20, used.length);
  check('every drug named in the mock data exists', used.every(r => by[r.g]), [...new Set(used.filter(r => !by[r.g]).map(r => r.g))]);
  check('every strength used in the mock data is still offered', used.every(r => !by[r.g] || !r.s || by[r.g].s.includes(r.s)), used.filter(r => by[r.g] && r.s && !by[r.g].s.includes(r.s)).slice(0, 5));
  const off = used.filter(r => by[r.g] && r.ins && r.g !== 'Aspirin' && r.ins !== by[r.g].ins);
  check('mock-data instructions agree with the catalogue (no spurious "differs" warning in the demo)', off.length === 0, off.slice(0, 5));
  const cls = [...new Set(D.map(d => d.c))];
  const only = (re, allowed) => cls.filter(c => re.test(c)).every(c => allowed.includes(c));
  check('new class names do not trip the renal-test rule', only(/ACE|ARB|ARNI|Diuretic|MRA|SGLT2|NSAID|Biguanide/i, ['ACE inhibitor', 'ARB', 'ARNI', 'Diuretic', 'MRA', 'SGLT2 inhibitor', 'NSAID', 'Biguanide']), cls.filter(c => /ACE|ARB|ARNI|Diuretic|MRA|SGLT2|NSAID|Biguanide/i.test(c)));
  check('new class names do not trip the electrolyte-test rule', only(/ACE|ARB|ARNI|Diuretic|MRA|Other CV/i, ['ACE inhibitor', 'ARB', 'ARNI', 'Diuretic', 'MRA', 'Other CV']) && D.filter(d => d.c === 'Other CV').map(d => d.g).sort().join() === 'Digoxin,Ivabradine', D.filter(d => d.c === 'Other CV').map(d => d.g));
  check('coagulation-test and steroid rules still match only their classes', only(/Vitamin K|DOAC|LMWH/i, ['Vitamin K antagonist', 'DOAC (Xa inhibitor)', 'DOAC (thrombin inhibitor)', 'LMWH']) && only(/Glucocorticoid/i, ['Glucocorticoid']));

  /* ---- 3. corrections B1–B26 ---- */
  const glp = D.filter(d => /GLP-1/.test(d.c) && !/insulin/i.test(d.c));
  check('B1 GLP-1 RA: five agents, all "continue", 0 days', glp.length === 5 && glp.every(d => d.ins === 'cont' && d.days === 0), glp.map(d => [d.g, d.ins]));
  check('B1 no "Siriraj: hold" text left for GLP-1 drugs', glp.every(d => !/Siriraj:\s*hold|ศิริราช:\s*(งด|หยุด)|hold 7 days|หยุด 7 วัน|SiPAC/i.test(txt(d))), glp.filter(d => /Siriraj:\s*hold|ศิริราช:\s*(งด|หยุด)|hold 7 days|หยุด 7 วัน/i.test(txt(d))).map(d => d.g));
  check('B1 GLP-1 note gives the 24-h no-solids rule and cites the 2026 Siriraj announcement', glp.every(d => /no solid food for 24 h/.test(d.n.en) && /งดอาหารแข็ง 24 ชม\./.test(d.n.th) && /Siriraj Hospital announcement 6\/2569 \(30 Jun 2026\)/.test(d.ref)));
  check('B1 daily agents say the morning dose may be omitted; weekly agents do not', /morning of surgery may be omitted/.test(by.Liraglutide.n.en) && /morning of surgery may be omitted/.test(by['Semaglutide (oral)'].n.en) && !/may be omitted/.test(by.Dulaglutide.n.en));
  check('B2 DOAC neuraxial intervals by dose and renal adjustment', /≥ 36 h after prophylactic 2\.5 mg bid/.test(by.Apixaban.n.en) && /≥ 24 h after prophylactic ≤ 10 mg\/day \(30 h if CrCl < 30\)/.test(by.Rivaroxaban.n.en) && /≥ 72 h \(30 mg and 60 mg/.test(by.Edoxaban.n.en) && ['Apixaban', 'Rivaroxaban', 'Edoxaban'].every(g => /add 1 day if CrCl < 30/.test(by[g].n.en) && by[g].ins === 'stop' && by[g].days === 2 && by[g].re));
  check('B3 fish oil: continue, 0 days, not "stop 2 weeks", not SiPAC', by['Fish oil (omega-3)'].ins === 'cont' && by['Fish oil (omega-3)'].days === 0 && /Need not be stopped/.test(by['Fish oil (omega-3)'].n.en) && !/SiPAC/.test(by['Fish oil (omega-3)'].ref), by['Fish oil (omega-3)']);
  check('B4 naproxen 4 days, ibuprofen 1 day (both "discuss")', by.Naproxen.days === 4 && by.Naproxen.ins === 'discuss' && /stop 4 days/.test(by.Naproxen.n.en) && by.Ibuprofen.days === 1 && /stop 1 day/.test(by.Ibuprofen.n.en), [by.Naproxen.days, by.Ibuprofen.days]);
  check('B5 lithium: 24 h default, 72 h shown as other guidance, restart line', by.Lithium.ins === 'stop' && by.Lithium.days === 1 && /72 h/.test(by.Lithium.alt.en) && /SPAQI/.test(by.Lithium.alt.en) && !!by.Lithium.re);
  const sg = D.filter(d => d.c === 'SGLT2 inhibitor');
  check('B6 SGLT2 inhibitors: stop 3 days (ertugliflozin 4), restart and other-guidance lines', sg.length === 5 && sg.every(d => d.ins === 'stop' && d.days === (d.g === 'Ertugliflozin' ? 4 : 3) && d.re && /UK consensus 2025/.test(d.alt.en) && /ANZ/.test(d.alt.en) && /SPAQI 2026/.test(d.alt.en)) && /Stop 4 days/.test(by.Ertugliflozin.n.en), sg.map(d => [d.g, d.days]));
  const ras = D.filter(d => d.c === 'ACE inhibitor' || d.c === 'ARB');
  check('B7 ACEI/ARB: 12 drugs share one note and restart line; RCAT (Thai) rule is the default and the AHA/ACC 24-h option is other guidance', ras.length === 12 && new Set(ras.map(d => d.n.en + d.ins + d.days)).size === 1 && ras.every(d => d.ins === 'holdAM' && d.days === 0 && /^RCAT/.test(d.ref) && /morning of surgery \(RCAT 2021\)/.test(d.n.en) && /HFrEF: continue \(AHA\/ACC 2026, 2a\)/.test(d.n.en) && /within 48 h/.test(d.re.en) && /AHA\/ACC 2026/.test(d.alt.en) && /\(2b\)/.test(d.alt.en)), ras.length);
  check('B8 warfarin: normal INR for neuraxial block, < 1.5 for catheter removal', /normal INR for neuraxial or deep block and < 1\.5 to remove a catheter/.test(by.Warfarin.n.en) && !/≤ 1\.4 for neuraxial/.test(by.Warfarin.n.en) && by.Warfarin.days === 5 && /evening of surgery or day \+1/.test(by.Warfarin.re.en));
  check('B9 dabigatran: neuraxial intervals by CrCl', /≥ 72 h if CrCl ≥ 50, ≥ 120 h if CrCl 30–49, avoid if CrCl < 30/.test(by.Dabigatran.n.en) && by.Dabigatran.days === 2);
  check('B10 enoxaparin: prophylactic 12 h / treatment 24 h, next dose ≥ 4 h after catheter removal', /≥ 12 h before neuraxial/.test(by.Enoxaparin.n.en) && /≥ 24 h before surgery or block/.test(by.Enoxaparin.n.en) && /≥ 4 h after catheter removal/.test(by.Enoxaparin.re.en));
  check('B11 P2Y12 inhibitors: days 5 / 3 / 7, block intervals, no ESC attribution', by.Clopidogrel.days === 5 && by.Ticagrelor.days === 3 && by.Prasugrel.days === 7 && /5–7 days before neuraxial/.test(by.Clopidogrel.n.en) && /5 days before neuraxial/.test(by.Ticagrelor.n.en) && /7–10 days before neuraxial/.test(by.Prasugrel.n.en) && !/ESC/.test(txt(by.Ticagrelor)));
  check('B12 glucocorticoids: hydrocortisone 100 mg then 200 mg/24 h; dexamethasone 6–8 mg alternative', /100 mg IV at induction, then 200 mg\/24 h/.test(by.Prednisolone.n.en) && /Never omit/.test(by.Hydrocortisone.n.en) && /6–8 mg IV/.test(by['Dexamethasone (chronic)'].n.en) && /double the usual oral dose for 48 h/.test(by.Prednisolone.re.en) && /ACR\/AAHKS 2022/.test(by.Prednisolone.alt.en));
  check('B13 metformin: hold (RCAT first), restart with the contrast rule, other guidance shown', by.Metformin.ins === 'holdAM' && /^RCAT/.test(by.Metformin.ref) && /48 h after iodinated contrast if eGFR 30–60/.test(by.Metformin.re.en) && /UKCPA/.test(by.Metformin.alt.en));
  check('B14 diuretics/MRA: RCAT hold is the default; SPAQI/UKCPA difference stated', ['Furosemide', 'Hydrochlorothiazide', 'Spironolactone'].every(g => by[g].ins === 'holdAM' && /^RCAT/.test(by[g].ref) && /UKCPA/.test(by[g].alt.en) && by[g].re) && /continue thiazides/.test(by.Hydrochlorothiazide.alt.en));
  check('B15 sacubitril/valsartan: continue, SPAQI difference stated', by['Sacubitril/valsartan'].ins === 'cont' && /SPAQI 2022/.test(by['Sacubitril/valsartan'].alt.en));
  check('B16 oestrogens: COC and oral HRT 28 days ("discuss"); tamoxifen usually continued', by['Combined oral contraceptive'].days === 28 && by['Estradiol (HRT)'].days === 28 && by['Estradiol (HRT)'].ins === 'discuss' && by.Tamoxifen.days === 0 && /usually continue/.test(by.Tamoxifen.n.en) && /NICE NG89/.test(by['Estradiol (HRT)'].ref));
  check('B17 selegiline: continue and inform, with the drugs to avoid', by.Selegiline.ins === 'discuss' && /avoid pethidine, tramadol and indirect sympathomimetics/.test(by.Selegiline.n.en) && /UKCPA/.test(by.Selegiline.ref));
  check('B18 sildenafil: ED/BPH omit ≥ 24 h, pulmonary hypertension continue', by.Sildenafil.ins === 'stop' && by.Sildenafil.days === 1 && /pulmonary hypertension: continue \(COR 1\)/.test(by.Sildenafil.n.en) && /pulmonary hypertension only/.test(by.Sildenafil.ref));
  check('B19 naltrexone: 72 h, not cited to the buprenorphine paper, marked secondary', by['Naltrexone (oral)'].days === 3 && !/buprenorphine/i.test(by['Naltrexone (oral)'].ref) && by['Naltrexone (oral)'].sec === true && /3–7 opioid-free days/.test(by['Naltrexone (oral)'].re.en));
  check('B20 senna: hold on the morning; lactulose stays "continue"', by.Senna.ins === 'holdAM' && by.Lactulose.ins === 'cont');
  check('B21 immunosuppressants: indication split and restart', /withhold 1 week/.test(by.Tacrolimus.n.en) && /withhold 1 week/.test(by['Mycophenolate mofetil'].n.en) && /14 days after surgery/.test(by.Adalimumab.re.en) && by.Tacrolimus.ins === 'cont');
  const insu = D.filter(d => /insulin/i.test(d.c));
  check('B22 insulin rows cite ADA 2026 or SPAQI, never ADA 2025', insu.length === 12 && insu.every(d => /ADA Standards of Care 2026|SPAQI/.test(d.ref)) && D.every(d => !/ADA Standards of Care 2025/.test(d.ref)));
  check('B23 cilostazol: 2 days, first dose 6 h after catheter removal, 4th-edition figure flagged', by.Cilostazol.days === 2 && /6 h after catheter removal/.test(by.Cilostazol.re.en) && /4th ed/.test(by.Cilostazol.ref) && by.Cilostazol.sec === true);
  check('B24 herbal products: 14 days, new reference label', ['Ginkgo biloba', 'Garlic extract', 'Ginseng', 'Turmeric (curcumin)', 'Vitamin E'].every(g => by[g].ins === 'stop' && by[g].days === 14 && by[g].ref === st.R.herb) && D.every(d => !/SiPAC/.test(txt(d))));
  check('B25 phentermine: at least 4 days, "7 per local policy" removed', by.Phentermine.days === 4 && /at least 4 days/.test(by.Phentermine.n.en) && !/7 per local policy|7 วัน/.test(by.Phentermine.n.en + by.Phentermine.n.th));
  check('B26 strengths added', by.Aspirin.s.includes('100 mg') && by.Rivaroxaban.s.includes('2.5 mg') && by.Dabigatran.s.includes('75 mg') && ['1.7 mg', '2 mg'].every(s => by['Semaglutide (weekly injection)'].s.includes(s)) && ['3 mg', '4.5 mg'].every(s => by.Dulaglutide.s.includes(s)));
  check('B26 existing first strengths (defaults used by mock data) are kept', by.Aspirin.s[0] === '81 mg' && by['Semaglutide (weekly injection)'].s.includes('2.4 mg') && by.Apixaban.s.includes('2.5 mg'));

  /* ---- 4. reference labels (report section 2) ---- */
  const all = D.map(txt).join('\n') + '\n' + st.SOURCES_MEDS.join('\n');
  const file = fs.readFileSync(SRC, 'utf8');
  check('cardiac label is exactly "AHA/ACC 2026"', st.R.aha === 'AHA/ACC 2026' && by.Atorvastatin.ref === 'AHA/ACC 2026' && D.filter(d => d.ref.includes('AHA/ACC 2026')).length >= 30, by.Atorvastatin.ref);
  check('no label says "AHA/ACC 2024"', !/AHA\/ACC 2024/.test(all) && !/AHA\/ACC 2024/.test(file) && !/reaffirmed 2026/.test(all));
  check('fifth GLP-1 society is ISPCOP, not ISPOR', !/ISPOR/.test(all) && !/ISPOR/.test(file) && glp.every(d => /ISPCOP/.test(d.ref)) && /ISPCOP/.test(st.R.glp));
  check('no drug is labelled "RCAT 2021" alone', D.every(d => d.ref !== 'RCAT 2021') && st.R.rcat === 'RCAT pre-anesthesia clinic guideline 2021');
  const rc = D.filter(d => d.ref.includes(st.R.rcat));
  check('RCAT is cited only for the groups it covers', rc.length >= 11 && rc.every(d => ['CCB', 'Beta-blocker', 'Diuretic', 'MRA', 'Sulfonylurea', 'Biguanide', 'ACE inhibitor', 'ARB'].includes(d.c)), rc.filter(d => !['CCB', 'Beta-blocker', 'Diuretic', 'MRA', 'Sulfonylurea', 'Biguanide', 'ACE inhibitor', 'ARB'].includes(d.c)).map(d => d.g));
  check('labels fixed: ADA 2026, ASRA 5th ed. (2025), buprenorphine 2021, PAUSE/CHEST, glucocorticoid societies', st.R.ada === 'ADA Standards of Care 2026 (Sec. 16)' && /5th ed\. \(2025\)/.test(st.R.asra) && /2021/.test(st.R.bup) && !/2023/.test(st.R.bup) && /^PAUSE 2019 \/ CHEST 2022/.test(st.R.pause) && /RCP\/Society for Endocrinology 2020/.test(st.R.aagbi) && /2021/.test(by.Buprenorphine.ref));
  check('new labels exist: SPAQI, UKCPA, NICE NG89, herb', st.R.spaqi === 'SPAQI consensus statements 2021–2022' && st.R.ukcpa === 'UKCPA Handbook of Perioperative Medicines' && st.R.nice === 'NICE NG89 (2018, amended 2021)' && st.R.herb === 'SPAQI 2021 (supplements); Siriraj Pharmacy herb list');
  const relabel = { spaqi: ['Levetiracetam', 'Sodium valproate', 'Phenytoin', 'Carbamazepine', 'Levodopa/carbidopa', 'Pyridostigmine', 'Sertraline', 'Fluoxetine', 'Escitalopram', 'Amitriptyline', 'Quetiapine', 'Lorazepam', 'Gabapentin', 'Pregabalin', 'Paracetamol', 'Tramadol', 'Morphine sulfate (SR)', 'Fentanyl (transdermal)', 'Methadone', 'Salbutamol inhaler', 'Budesonide/formoterol', 'Fluticasone/salmeterol', 'Tiotropium', 'Montelukast', 'Omeprazole', 'Pantoprazole', 'Famotidine', 'Lactulose', 'Senna', 'Phentermine', 'Levothyroxine', 'Methimazole', 'Tamsulosin', 'Tenofovir/emtricitabine', 'Isosorbide mononitrate', 'Digoxin', 'Amiodarone', 'Naltrexone (oral)', 'Sildenafil'],
    ukcpa: ['Selegiline', 'Lithium', 'Ibuprofen', 'Naproxen', 'Celecoxib', 'Tamoxifen', 'Ferrous fumarate', 'Ivabradine', 'Ezetimibe', 'Combined oral contraceptive', 'Estradiol (HRT)'],
    nice: ['Combined oral contraceptive', 'Estradiol (HRT)'], herb: ['Folic acid', 'Calcium carbonate', 'Prenatal multivitamin', 'Fish oil (omega-3)', 'Ginkgo biloba', 'Garlic extract', 'Ginseng', 'Turmeric (curcumin)', 'Vitamin E'],
    acr: ['Tacrolimus', 'Mycophenolate mofetil'], local: ['Allopurinol', 'Sevelamer', 'Cetirizine'], aha: ['Empagliflozin', 'Dapagliflozin', 'Canagliflozin', 'Ertugliflozin', 'Hydralazine', 'Doxazosin', 'Clonidine'] };
  const wrong = Object.entries(relabel).flatMap(([k, gs]) => gs.filter(g => !by[g].ref.includes(st.R[k])).map(g => `${g} → ${k}`));
  check('section 2b: every drug carries the label the report assigns', wrong.length === 0, wrong);

  /* ---- 5. drugs added from section 3 ---- */
  const added = Object.entries(ADDED).flatMap(([ins, gs]) => gs.map(g => ({ g, ins, days: ADD_DAYS[g] || 0 })));
  check('section 3 list holds 111 products', added.length === 111 && new Set(added.map(a => a.g)).size === 111, added.length);
  check('every section-3 drug is present', added.every(a => by[a.g]), added.filter(a => !by[a.g]).map(a => a.g));
  const mism = added.filter(a => by[a.g] && (by[a.g].ins !== a.ins || by[a.g].days !== a.days)).map(a => `${a.g}: ${by[a.g].ins}/${by[a.g].days}`);
  check('section-3 drugs have the instruction key and days from the report', mism.length === 0, mism);
  check('catalogue = v2 names + section-3 names, nothing else', names.every(g => V2_NAMES.includes(g) || added.some(a => a.g === g)), names.filter(g => !V2_NAMES.includes(g) && !added.some(a => a.g === g)));
  check('added drugs reuse the existing class strings', ['Perindopril', 'Captopril'].every(g => by[g].c === 'ACE inhibitor') && ['Irbesartan', 'Azilsartan', 'Olmesartan'].every(g => by[g].c === 'ARB') && ['Tinzaparin', 'Bemiparin'].every(g => by[g].c === 'LMWH') && by.Luseogliflozin.c === 'SGLT2 inhibitor' && by.Ticlopidine.c === 'P2Y12 inhibitor' && by['Heparin (unfractionated)'].c === 'Heparin' && /^Fondaparinux/.test(by.Fondaparinux.c) && by.Vildagliptin.c === 'DPP-4 inhibitor' && by['Insulin detemir'].c === 'Basal insulin');
  check('rows that rest on secondary summaries are marked (and primary-verified ones are not)', ['Enoxaparin', 'Tinzaparin', 'Heparin (unfractionated)', 'Fondaparinux', 'Insulin glargine', 'Vildagliptin', 'Sertraline', 'Omeprazole', 'Tofacitinib', 'Etanercept', 'Theophylline', 'Raloxifene', 'Dolutegravir-based ART'].every(g => by[g].sec === true) && ['Amlodipine', 'Atenolol', 'Losartan', 'Warfarin', 'Metformin', 'Empagliflozin', 'Semaglutide (weekly injection)', 'Prednisolone', 'Lithium', 'Donepezil', 'Baclofen', 'Luseogliflozin'].every(g => !by[g].sec), D.filter(d => d.sec).length);
  check('rows with no guideline say so instead of citing one', ['Evolocumab', 'Alirocumab', 'Isoniazid', 'Rifampicin', 'Pyrazinamide', 'Ethambutol', 'Allopurinol', 'Sevelamer', 'Cetirizine'].every(g => by[g].ref === st.R.local && !by[g].sec));
  check('restart lines from section 4 are attached', ['Apixaban', 'Dabigatran', 'Warfarin', 'Enoxaparin', 'Clopidogrel', 'Empagliflozin', 'Losartan', 'Metformin', 'Semaglutide (weekly injection)', 'Glipizide', 'Insulin glargine', 'Furosemide', 'Prednisolone', 'Lithium', 'Adalimumab', 'Tofacitinib', 'Estradiol (HRT)', 'Raloxifene', 'Naltrexone (oral)', 'Methylphenidate', 'Levodopa/carbidopa', 'Pramipexole'].every(g => by[g].re && by[g].re.en.length > 10), D.filter(d => d.re).length);
  check('unsourced restart wording is labelled as usual practice', /usual practice/.test(by.Glipizide.re.en) && /แนวปฏิบัติทั่วไป/.test(by.Glipizide.re.th) && /usual practice/.test(by['Insulin aspart'].re.en));
  check('other-guidance lines name their source', D.filter(d => d.alt).length >= 40 && D.filter(d => d.alt).every(d => /RCAT|SPAQI|UKCPA|UK consensus|UK practice|AHA\/ACC|ACR\/AAHKS|ASRA|ESAIC|Multisociety/.test(d.alt.en)), D.filter(d => d.alt && !/RCAT|SPAQI|UKCPA|UK consensus|UK practice|AHA\/ACC|ACR\/AAHKS|ASRA|ESAIC|Multisociety/.test(d.alt.en)).map(d => d.g));

  /* ---- 6. medAdvice ---- */
  const adv = (row, ctx, lang) => page.evaluate(([row, ctx, lang]) => { const S = window.AnesEMR.state, old = S.lang; S.lang = lang || 'en'; try { return window.AnesEMR.kb.medAdvice(row, ctx); } finally { S.lang = old; } }, [row, ctx || null, lang || 'en']);
  const a1 = await adv({ g: 'Semaglutide (weekly injection)' });
  const pos = s => a1.indexOf(s);
  check('medAdvice: advice → other guidance → restart → reference, in that order', pos('<span class="advice ok">') === 0 && pos('<span class="alt">') > 0 && pos('<span class="restart">') > pos('<span class="alt">') && pos('<span class="ref">') > pos('<span class="restart">'), a1.slice(0, 120));
  check('medAdvice: labels for other guidance and restart (English)', /<span class="alt"><b>Other guidance:<\/b>/.test(a1) && /<span class="restart"><b>After surgery:<\/b>/.test(a1) && !/class="pill/.test(a1));
  const a1th = await adv({ g: 'Semaglutide (weekly injection)' }, null, 'th');
  check('medAdvice: Thai labels and Thai text', /<b>แนวทางอื่น:<\/b>/.test(a1th) && /<b>หลังผ่าตัด:<\/b>/.test(a1th) && /งดอาหารแข็ง 24 ชม\./.test(a1th) && /<b>ทานต่อ รวมเช้าวันผ่าตัด:<\/b>/.test(a1th));
  const a2 = await adv({ g: 'Enoxaparin' }), a2th = await adv({ g: 'Enoxaparin' }, null, 'th');
  check('medAdvice: secondary-source marker inside the reference when sec is true', /<span class="ref">[^<]*<span class="pill[^"]*"[^>]*>[^<]*secondary[^<]*<\/span><\/span>$/i.test(a2) && /ทุติยภูมิ/.test(a2th) && /<span class="advice bad">/.test(a2) && /<span class="restart">/.test(a2) && !/<span class="alt">/.test(a2), a2.slice(-200));
  const a3 = await adv({ g: 'Amlodipine' });
  check('medAdvice: plain row has only advice and reference', a3 === '<span class="advice ok"><b>Continue incl. morning of surgery:</b> Continue CCB through the morning of surgery</span><span class="ref">RCAT pre-anesthesia clinic guideline 2021</span>', a3);
  check('medAdvice: unknown drug returns an empty string', (await adv({ g: 'Not a drug' })) === '' && (await adv({})) === '');
  const a4 = await adv({ g: 'Metformin', ins: 'cont' });
  check('medAdvice: "chosen instruction differs" warning kept', /<span class="bad-t">Chosen instruction \(Continue incl\. morning of surgery\) differs from the recommendation/.test(a4) && /<span class="advice ok">/.test(a4) && !/bad-t/.test(await adv({ g: 'Metformin', ins: 'holdAM' })));
  const a5 = await adv({ g: 'Aspirin', ins: 'cont' }, { c: { preop: { ros_cvs: ['Coronary artery disease / stent > 3 mo'] } } });
  const closedProc = await page.evaluate(() => (Object.values(window.AnesEMR.kb.PROC).find(p => p.closed) || {}).k);
  const a6 = await adv({ g: 'Aspirin', ins: 'stop' }, { c: { preop: { proc: closedProc, ros_cvs: ['Coronary artery disease / stent > 3 mo'] } } });
  const a7 = await adv({ g: 'Aspirin' });
  check('medAdvice: aspirin context logic kept (stent → continue; closed-space → stop 7 days; no "differs" warning)', !!closedProc && /Coronary stent: continue \(COR 1\)/.test(a5) && /Closed-space surgery: stop 7 days/.test(a6) && !/bad-t/.test(a5 + a6) && /primary prevention: stop 4–5 days/.test(a7), [closedProc, a5.slice(0, 90), a6.slice(0, 90)]);
  const a8 = await adv({ g: 'Apixaban' });
  check('medAdvice: text is HTML-escaped', /CrCl &lt; 30/.test(a8) && !/CrCl < 30/.test(a8) && /St John&#39;s wort|Stop 2 weeks/.test(await adv({ g: "St John's wort" })));
  const allAdv = await page.evaluate(() => { const k = window.AnesEMR.kb, S = window.AnesEMR.state, old = S.lang, out = []; for (const lang of ['th', 'en']) { S.lang = lang; k.DRUGS.forEach(d => { const h = k.medAdvice({ g: d.g }, null); if (!/^<span class="advice (ok|warn|bad)"><b>[^<]+:<\/b> [^<]+<\/span>(<span class="alt"><b>[^<]+:<\/b> [^<]+<\/span>)?(<span class="restart"><b>[^<]+:<\/b> [^<]+<\/span>)?<span class="ref">[^<]+(<span class="pill[^"]*"[^>]*>[^<]+<\/span>)?<\/span>$/.test(h) || /undefined|\[object/.test(h) || !!d.alt !== /class="alt"/.test(h) || !!d.re !== /class="restart"/.test(h) || !!d.sec !== /class="pill/.test(h)) out.push(lang + ':' + d.g); }); } S.lang = old; return out; });
  check('medAdvice: every drug renders the contract markup in Thai and English', allAdv.length === 0, allAdv.slice(0, 6));

  /* ---- 7. select-box groups ---- */
  const groups = await page.evaluate(() => { let fn = null; const seen = new Set(); const walk = o => { if (fn || !o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (o.k === 'g' && typeof o.groups === 'function') { fn = o.groups; return; } Object.values(o).forEach(walk); }; walk(window.AnesEMR.kb.SCHEMA); return fn ? fn() : null; });
  check('drugOptgroups is wired to the medication table and returns [{ l, o }]', Array.isArray(groups) && groups.every(g => g.l && Array.isArray(g.o) && g.o.every(x => typeof x === 'string')), groups && groups.length);
  check('12–16 therapeutic areas with bilingual labels', groups.length >= 12 && groups.length <= 16 && groups.every(g => g.l.th && g.l.en && g.l.en !== 'Other') && groups.filter(g => g.l.th !== g.l.en).length >= groups.length - 1, groups.map(g => g.l.en));
  const flat = groups.flatMap(g => g.o);
  check('every drug appears exactly once in the select box', flat.length === D.length && new Set(flat).size === D.length && flat.every(g => by[g]), flat.length);
  check('alphabetical inside each group', groups.every(g => g.o.every((x, i) => i === 0 || g.o[i - 1].localeCompare(x, 'en', { sensitivity: 'base' }) <= 0)), groups.filter(g => !g.o.every((x, i) => i === 0 || g.o[i - 1].localeCompare(x, 'en', { sensitivity: 'base' }) <= 0)).map(g => g.l.en));
  const areaOf = g => groups.find(x => x.o.includes(g)).l.en;
  check('drugs sit in sensible areas', /blood pressure/.test(areaOf('Losartan')) && /anticoagulants/.test(areaOf('Fondaparinux')) && areaOf('Insulin pump (CSII)') === 'Insulin' && /Diabetes/.test(areaOf('Tirzepatide')) && /Psychiatry/.test(areaOf('Moclobemide')) && /Neurology/.test(areaOf('Selegiline')) && /Herbal/.test(areaOf('Kratom')) && /Herbal/.test(areaOf('Cannabis / CBD')) && /Rheumatology/.test(areaOf('Colchicine')) && /urology/.test(areaOf('Tadalafil')), [areaOf('Moclobemide'), areaOf('Selegiline')]);
  check('static copy of the groups matches the page', JSON.stringify(st.drugOptgroups()) === JSON.stringify(groups));

  /* ---- 8. sources ---- */
  const src = st.SOURCES_MEDS;
  check('SOURCES_MEDS is a list of plain-text citations', Array.isArray(src) && src.length >= 20 && src.every(s => typeof s === 'string' && s.trim().length > 40 && !/[<>]/.test(s)), src.length);
  check('each citation is at most 300 characters', src.every(s => s.length <= 300), src.filter(s => s.length > 300).map(s => s.length + ': ' + s.slice(0, 40)));
  check('sources are unique and start with the Thai ones', new Set(src).size === src.length && /ราชวิทยาลัยวิสัญญีแพทย์แห่งประเทศไทย/.test(src[0]) && /ศิริราช/.test(src[1]), src[0].slice(0, 40));
  check('sources name the key documents', ['10.1161/CIR.0000000000001472', '10.1016/j.mayocp.2022.03.039', '10.1111/anae.16541', '10.1007/s00464-024-11263-2', '10.1136/rapm-2024-105766', '10.2337/dc26-S016', '10.1111/anae.14963', '10.1002/acr.24893', 'NICE NG89', 'Handbook of Perioperative Medicines'].every(x => src.some(s => s.includes(x))));
  check('sources that were not read in full say so', src.filter(s => /rapm-2024-105766|dc26-S016/.test(s)).every(s => /primary text not opened/.test(s)) && src.every(s => /\[[^\]]+\]$/.test(s)));
  if (kb.exposed.sources) { const ps = await page.evaluate(() => window.AnesEMR.kb.SOURCES_MEDS); check('page exposes the same SOURCES_MEDS', JSON.stringify(ps) === JSON.stringify(src)); }
  check('glycemic targets (B22, optional) are bilingual and marked secondary', !st.glyc || (st.glyc.sec === true && st.glyc.items.length === 2 && st.glyc.items.every(x => THAI.test(x.th) && !THAI.test(x.en)) && /100–180 mg\/dL/.test(st.glyc.items[1].en)));

  /* ---- 9. the medication table in the page ---- */
  const target = await page.evaluate(() => { const d = window.AnesEMR.state.db; const has = (c, re) => ((c.preop && c.preop.meds) || d.P[c.pid].meds || []).some(m => re.test(m.g || '')); const c = d.cases.find(c => has(c, /Semaglutide|Liraglutide|Dulaglutide|Tirzepatide/)) || d.cases.find(c => has(c, /./)); return c ? c.id : null; });
  check('a case with medications exists in the mock data', !!target, target);
  for (const lang of ['th', 'en']) {
    await page.evaluate(l => { window.AnesEMR.state.lang = l; }, lang);
    await t.go('case', { id: target, tab: 'preop' });
    const dom = await page.evaluate(() => { const s = document.querySelector('select[data-tc="g"]'); if (!s) return null; return { groups: [...s.querySelectorAll('optgroup')].map(o => o.label), options: s.querySelectorAll('optgroup option').length, value: s.value, alt: document.querySelectorAll('.tcell-ro .alt').length, restart: document.querySelectorAll('.tcell-ro .restart').length, ref: document.querySelectorAll('.tcell-ro .ref').length }; });
    check(`[${lang}] drug select shows the therapeutic areas in the page language`, !!dom && dom.groups.length === groups.length && dom.groups.every((l, i) => l === groups[i].l[lang]) && dom.options === D.length, dom && dom.groups.slice(0, 3));
    check(`[${lang}] advice cells render reference lines`, !!dom && dom.ref >= 1, dom);
  }
  /* choose a drug whose name has an apostrophe and a secondary-source marker; the row must pick up its defaults */
  const sel = 'select[data-tc="g"][data-ti="0"]';
  await page.selectOption(sel, "St John's wort"); await page.waitForTimeout(150);
  const row = await page.evaluate(() => { const g = document.querySelector('select[data-tc="g"][data-ti="0"]'); const tr = g.closest('tr'); const v = k => { const e = tr.querySelector(`[data-tc="${k}"]`); return e ? e.value : null; }; const pill = tr.querySelector('.ref .pill'); return { g: g.value, s: v('s'), r: v('r'), ins: v('ins'), adv: tr.querySelector('.tcell-ro').textContent, pillH: pill ? Math.round(pill.getBoundingClientRect().height) : null }; });
  check('choosing a drug fills strength, route and instruction from the catalogue', row.g === "St John's wort" && row.s === 'capsule' && row.r === 'PO' && row.ins === 'stop' && /Stop 2 weeks/.test(row.adv), row);
  check('secondary-source marker renders as a small pill', row.pillH !== null && row.pillH > 8 && row.pillH < 30, row.pillH);
  await page.selectOption(sel, 'Cannabis / CBD'); await page.waitForTimeout(150);
  const row2 = await page.evaluate(() => { const tr = document.querySelector('select[data-tc="g"][data-ti="0"]').closest('tr'); return { s: tr.querySelector('[data-tc="s"]').value, r: tr.querySelector('[data-tc="r"]').value, ins: tr.querySelector('[data-tc="ins"]').value, sum: (document.querySelector('.medsum') || {}).textContent || '' }; });
  check('a product without a listed strength or route leaves those blank', row2.s === '' && row2.r === '' && row2.ins === 'discuss' && /Cannabis \/ CBD/.test(row2.sum) && !/undefined/.test(row2.sum), row2);
  await page.selectOption(sel, 'Luseogliflozin'); await page.waitForTimeout(150);
  const sum = await page.evaluate(() => (document.querySelector('.medsum .ms-stop') || {}).textContent || '');
  check('patient summary shows a stop date for a newly added "stop" drug', /Luseogliflozin 2\.5 mg/.test(sum) && /\(3 d\)/.test(sum), sum.slice(0, 160));

  await t.done();
})();
