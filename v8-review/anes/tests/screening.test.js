/* v4 — screening questionnaire, "internist first" rules, anesthesia triage, QR code. Logic checks through window.AnesEMR.v4. */
const { open } = require('./harness');
let jsQR; try { jsQR = require('jsqr'); } catch (e) { jsQR = null; }
(async () => {
  const t = await open({ lang: 'en' });
  const ev = (fn, arg) => t.page.evaluate(fn, arg);
  const ck = t.check;

  /* helpers that run inside the page */
  await ev(() => {
    const v4 = window.AnesEMR.v4, db = window.AnesEMR.state.db;
    window.BASE = x => Object.assign({ dz: ['None'], cp: 'no', sob: 'no', syn: 'no', adl: 'yes', stairs: 'yes', uri: 'no', smoke: 'never', snore: 'no', tired: 'no', apnea: 'no', medGrp: ['None'], allergy: 'no', prevAnes: 'no', famAnes: 'no', neck: 'no', teeth: ['None'], bleed: 'no', reflux: 'no', alcohol: 'none', subs: ['None'] }, x);
    window.OBJ = x => Object.assign({ sbp: 120, dbp: 76, spo2: 99, exam: ['None'], labAbn: ['None'] }, x);
    window.MAN = { p: db.P.P52 };       // man, 47 y
    window.WOMAN = { p: db.P.P53 };     // woman, 26 y
    window.TRI = (a, o, ctx) => { const r = v4.triageEval(a, o, ctx); return { asa: r.asa, route: r.route, why: r.why.map(w => w.id), force: r.ev.force.map(m => m.id), advise: r.ev.advise.map(m => m.id), complete: r.ev.complete, missing: r.ev.missing.map(q => q.k), probs: r.ev.probs, stop: r.ev.stop.score, dasi: r.ev.dasi }; };
  });

  /* ---- questionnaire structure ---- */
  const q = await ev(() => { const v4 = window.AnesEMR.v4; return { n: v4.PQ_ALL.length, keys: v4.PQ_ALL.map(x => x.k), bad: v4.PQ_ALL.filter(x => !(x.l && x.l.th && x.l.en && x.c && x.c.th && x.c.en)).map(x => x.k), badOpt: v4.PQ_ALL.filter(x => ['pick', 'multi'].includes(x.t) && !(x.o && x.o.length >= 2 && x.o.every(o => o.v && o.th && o.en))).map(x => x.k), multiNone: v4.PQ_ALL.filter(x => x.t === 'multi' && !x.o.some(o => o.v === 'None' || o.v === 'unk')).map(x => x.k), secs: v4.PQ.map(s => s.id) }; });
  ck('questionnaire has 9 parts and 40–60 questions', q.secs.length === 9 && q.n >= 40 && q.n <= 60, [q.secs, q.n]);
  ck('question keys are unique', new Set(q.keys).size === q.keys.length);
  ck('every question has patient and clinician wording in Thai and English', q.bad.length === 0, q.bad);
  ck('every choice has a value and both languages', q.badOpt.length === 0, q.badOpt);
  ck('every multi-choice question offers a "none" or "I do not know" answer', q.multiNone.length === 0, q.multiNone);

  /* ---- healthy adult ---- */
  let r = await ev(() => TRI(BASE({}), OBJ({}), { ...MAN, proc: 'inguinal' }));
  ck('healthy man, hernia repair: complete, no trigger, ASA 1, nurse anesthetist', r.complete && !r.force.length && !r.advise.length && r.asa === 1 && r.route === 'na', r);
  r = await ev(() => TRI(BASE({}), OBJ({}), { ...WOMAN, proc: 'breastMinor' }));
  ck('a woman of child-bearing age must answer the pregnancy question', !r.complete && r.missing.includes('preg'), r.missing);
  r = await ev(() => TRI(BASE({ preg: 'no' }), OBJ({}), { ...WOMAN, proc: 'breastMinor' }));
  ck('…and is complete once she has', r.complete && r.route === 'na', r);
  r = await ev(() => TRI(BASE({}), OBJ({}), { ...MAN, ods: true }));
  ck('day surgery adds the three social questions', ['care24', 'phone', 'near'].every(k => r.missing.includes(k)), r.missing);
  r = await ev(() => { const a = BASE({}); delete a.cp; delete a.medGrp; return TRI(a, OBJ({}), MAN); });
  ck('an unanswered question makes screening incomplete', !r.complete && r.missing.includes('cp') && r.missing.includes('medGrp'), r.missing);
  r = await ev(() => TRI(BASE({ dz: ['ht', 'dm'] }), OBJ({}), MAN));
  ck('ticking a disease asks its follow-up questions', ['htCtl', 'dmTx', 'dmCtl', 'admit6'].every(k => r.missing.includes(k)), r.missing);

  /* ---- stable disease does not force an internist (anti-goal) ---- */
  r = await ev(() => TRI(BASE({ dz: ['ht', 'dm'], htCtl: 'yes', dmTx: 'pills', dmCtl: 'yes', admit6: 'no' }), OBJ({ sbp: 138, dbp: 84, hba1c: 6.9 }), { ...MAN, proc: 'tka' }));
  ck('well-controlled hypertension and diabetes: no trigger, ASA 2, nurse anesthetist', r.complete && !r.force.length && r.asa === 2 && r.route === 'na', r);

  /* ---- the service's three rules ---- */
  r = await ev(() => TRI(BASE({ dz: ['copd'], lungEx: 'no', homeO2: 'no', admit6: 'no' }), OBJ({}), { ...MAN, proc: 'inguinal' }));
  ck('ASA 3 (COPD) → anesthesiologist', r.asa === 3 && r.route === 'md' && r.why.includes('a_asa3'), r);
  r = await ev(() => TRI(BASE({ preg: 'no' }), OBJ({}), { ...WOMAN, proc: 'thyroid', special: ['nim'] }));
  ck('healthy patient + non-routine airway device → anesthesiologist', r.asa === 1 && r.route === 'md' && r.why.length === 1 && r.why[0] === 'a_airdev', r);
  r = await ev(() => TRI(BASE({}), OBJ({}), { ...MAN, proc: 'whipple' }));
  ck('healthy patient + high-risk surgery (ESC tier) → anesthesiologist', r.asa === 1 && r.route === 'md' && r.why.includes('a_hisurg'), r);
  r = await ev(() => TRI(BASE({}), OBJ({}), { ...MAN, proc: 'inguinal', sRisk: 'high' }));
  ck('…also when the surgeon marks the operation high risk', r.route === 'md' && r.why.includes('a_hisurg'), r);
  r = await ev(() => TRI(BASE({}), OBJ({}), { ...MAN, proc: 'tka', sRisk: 'intermediate' }));
  ck('healthy patient + intermediate-risk surgery stays with the nurse anesthetist', r.route === 'na', r);
  r = await ev(() => TRI(BASE({}), OBJ({}), { ...MAN, special: ['None'] }));
  ck('"no special requirement" does not change the route', r.route === 'na', r);

  /* ---- internist-first triggers ---- */
  const forceCase = async (name, id, mk) => { const x = await ev(mk); ck(`required: ${name}`, x.force.includes(id) && x.route === 'md' && x.why.includes('a_med'), x); };
  await forceCase('chest pain in the past month', 'm_cp', () => TRI(BASE({ cp: 'yes' }), OBJ({}), MAN));
  await forceCase('new breathlessness / orthopnea / edema', 'm_sob', () => TRI(BASE({ sob: 'yes' }), OBJ({}), MAN));
  await forceCase('syncope or palpitations', 'm_syn', () => TRI(BASE({ syn: 'yes' }), OBJ({}), MAN));
  await forceCase('cannot do daily activities', 'm_adl', () => TRI(BASE({ adl: 'no' }), OBJ({}), MAN));
  await forceCase('BP 180/100', 'm_bp', () => TRI(BASE({}), OBJ({ sbp: 180, dbp: 100 }), MAN));
  await forceCase('BP 150/110', 'm_bp', () => TRI(BASE({}), OBJ({ sbp: 150, dbp: 110 }), MAN));
  await forceCase('HbA1c 8.0%', 'm_a1c', () => TRI(BASE({ dz: ['dm'], dmTx: 'pills', dmCtl: 'yes', admit6: 'no' }), OBJ({ hba1c: 8 }), MAN));
  await forceCase('heart event within 3 months', 'm_recent', () => TRI(BASE({ dz: ['heart'], hrt: ['mi'], hrtWhen: 'lt3', admit6: 'yes' }), OBJ({}), MAN));
  await forceCase('stroke within 3 months', 'm_recent', () => TRI(BASE({ dz: ['stroke'], strokeWhen: 'lt3', admit6: 'yes' }), OBJ({}), MAN));
  await forceCase('coronary stent 3–12 months ago', 'm_stent', () => TRI(BASE({ dz: ['heart'], hrt: ['stent'], hrtWhen: 'm3_12', admit6: 'no', medGrp: ['antiplt'] }), OBJ({}), MAN));
  await forceCase('anticoagulant', 'm_coag', () => TRI(BASE({ medGrp: ['anticoag'] }), OBJ({}), MAN));
  await forceCase('dialysis', 'm_dial', () => TRI(BASE({ dz: ['kidney'], dialysis: 'yes', admit6: 'no' }), OBJ({}), MAN));
  await forceCase('asthma exacerbation within 3 months', 'm_lung', () => TRI(BASE({ dz: ['asthma'], lungEx: 'yes', admit6: 'no' }), OBJ({}), MAN));
  await forceCase('SpO2 93%', 'm_spo2', () => TRI(BASE({}), OBJ({ spo2: 93 }), MAN));
  await forceCase('seizure within 3 months', 'm_sz', () => TRI(BASE({ dz: ['seizure'], szWhen: 'lt3', admit6: 'no' }), OBJ({}), MAN));
  await forceCase('murmur on examination', 'm_exam', () => TRI(BASE({}), OBJ({ exam: ['murmur'] }), MAN));
  await forceCase('abnormal ECG', 'm_lab', () => TRI(BASE({}), OBJ({ labAbn: ['ecg'] }), MAN));
  await forceCase('Hb 9.9 g/dL', 'm_lab', () => TRI(BASE({}), OBJ({ hb: 9.9 }), MAN));
  await forceCase('poor functional capacity + insulin-treated diabetes + intermediate-risk surgery', 'm_fc', () => TRI(BASE({ dz: ['dm'], dmTx: 'insulin', dmCtl: 'yes', admit6: 'no', stairs: 'no' }), OBJ({}), { ...MAN, proc: 'tka' }));
  const none = async (name, mk, ids) => { const x = await ev(mk); ck(`not required: ${name}`, !x.force.some(i => ids.includes(i)), x); return x; };
  await none('BP 179/109', () => TRI(BASE({}), OBJ({ sbp: 179, dbp: 109 }), MAN), ['m_bp']);
  await none('HbA1c 7.9%', () => TRI(BASE({ dz: ['dm'], dmTx: 'pills', dmCtl: 'yes', admit6: 'no' }), OBJ({ hba1c: 7.9 }), MAN), ['m_a1c']);
  await none('SpO2 94%', () => TRI(BASE({}), OBJ({ spo2: 94 }), MAN), ['m_spo2']);
  await none('Hb 10.0 and platelets 100', () => TRI(BASE({}), OBJ({ hb: 10, plt: 100 }), MAN), ['m_lab']);
  await none('tests "not done yet"', () => TRI(BASE({}), OBJ({ labAbn: ['notdone'] }), MAN), ['m_lab']);
  r = await none('stent more than a year ago on aspirin', () => TRI(BASE({ dz: ['heart'], hrt: ['stent'], hrtWhen: 'gt12', admit6: 'no', medGrp: ['antiplt'] }), OBJ({}), MAN), ['m_stent', 'm_recent', 'm_aplt']);
  ck('…but that patient is ASA 3 and gets the antiplatelet advice', r.asa === 3 && r.advise.includes('m_aplt'), r);
  r = await ev(() => TRI(BASE({ stairs: 'no' }), OBJ({}), { ...MAN, proc: 'inguinal' }));
  ck('poor functional capacity alone is advice, not a requirement', r.advise.includes('m_fc2') && !r.force.length && r.route === 'na', r);
  r = await ev(() => TRI(BASE({ dz: ['ht'], htCtl: 'no', admit6: 'no' }), OBJ({ sbp: 150, dbp: 90 }), MAN));
  ck('patient-reported "not controlled" without numbers is advice only', r.advise.includes('m_bpPt') && !r.force.length, r);
  r = await ev(() => { const d = {}; for (let i = 0; i < 12; i++) d['d' + i] = i < 4 ? window.AnesEMR.kb.DASI_ITEMS[i][0] : 0; return TRI(BASE({ stairs: 'unk', dasi: d }), OBJ({}), MAN); });
  ck('DASI ≤ 34 counts as poor functional capacity', r.dasi.done && r.dasi.score <= 34 && r.advise.includes('m_fc2'), r.dasi);

  /* ---- proposed anesthesiologist rules ---- */
  const md = async (name, id, mk) => { const x = await ev(mk); ck(`anesthesiologist: ${name}`, x.route === 'md' && x.why.includes(id), x); };
  await md('told the tube was difficult', 'a_da', () => TRI(BASE({ prevAnes: 'yes', anesProb: ['diffAirway'] }), OBJ({}), MAN));
  await md('limited mouth opening / neck movement', 'a_da', () => TRI(BASE({ neck: 'yes' }), OBJ({}), MAN));
  await md('blood relative with a serious anesthetic problem', 'a_hx', () => TRI(BASE({ famAnes: 'yes' }), OBJ({}), MAN));
  await md('suspected malignant hyperthermia', 'a_hx', () => TRI(BASE({ prevAnes: 'yes', anesProb: ['mh'] }), OBJ({}), MAN));
  await md('high STOP-BANG', 'a_osa', () => TRI(BASE({ snore: 'yes', tired: 'yes', apnea: 'yes', cpap: 'no', dz: ['ht'], htCtl: 'yes', admit6: 'no' }), OBJ({}), MAN));
  await md('pregnancy', 'a_preg', () => TRI(BASE({ preg: 'yes' }), OBJ({}), WOMAN));
  await md('infant under 1 year', 'a_inf', () => TRI(BASE({}), OBJ({}), { p: window.AnesEMR.state.db.P.P49, proc: 'pedHernia' }));
  await md('emergency request', 'a_emer', () => TRI(BASE({}), OBJ({}), { ...MAN, urgency: 'emergency' }));
  await md('planned ICU', 'a_spec', () => TRI(BASE({}), OBJ({}), { ...MAN, special: ['icu'] }));
  await md('anesthesiologist requested', 'a_req', () => TRI(BASE({}), OBJ({}), { ...MAN, special: ['req'] }));
  await md('difficult airway already on the problem list', 'a_da', () => TRI(BASE({}), OBJ({}), { ...MAN, comorbid: ['Goiter with airway compression'] }));
  r = await ev(() => TRI(BASE({ prevAnes: 'yes', anesProb: ['ponv'] }), OBJ({}), MAN));
  ck('previous PONV alone does not need an anesthesiologist', r.route === 'na', r);

  /* ---- rule levels can be changed (admin) ---- */
  r = await ev(() => { const db = window.AnesEMR.state.db, out = {}; db.rules.m_coag = 'advise'; out.adv = TRI(BASE({ medGrp: ['anticoag'] }), OBJ({}), MAN); db.rules.m_coag = 'off'; out.off = TRI(BASE({ medGrp: ['anticoag'] }), OBJ({}), MAN); delete db.rules.m_coag; out.back = TRI(BASE({ medGrp: ['anticoag'] }), OBJ({}), MAN); return out; });
  ck('a "required" rule set to "advise" no longer blocks', r.adv.advise.includes('m_coag') && !r.adv.force.length && r.adv.route === 'na', r.adv);
  ck('a rule set to "off" disappears, and the default comes back', !r.off.advise.includes('m_coag') && !r.off.force.includes('m_coag') && r.back.force.includes('m_coag'), [r.off, r.back]);
  r = await ev(() => { const db = window.AnesEMR.state.db, out = {}; out.def = TRI(BASE({}), OBJ({}), { ...MAN, proc: 'tka' }).route; db.rules.a_major = 'on'; out.on = TRI(BASE({}), OBJ({}), { ...MAN, proc: 'tka' }); delete db.rules.a_major; db.rules.a_airdev = 'off'; out.air = TRI(BASE({}), OBJ({}), { ...MAN, special: ['nim'] }).route; delete db.rules.a_airdev; return out; });
  ck('"every major operation" is off by default and can be switched on', r.def === 'na' && r.on.route === 'md' && r.on.why.includes('a_major'), r);
  ck('switching the airway-device rule off sends such a request to the nurse anesthetist', r.air === 'na', r.air);
  const rules = await ev(() => window.AnesEMR.v4.SCR_RULES.map(x => ({ id: x.id, g: x.g, def: x.def, user: !!x.user, ok: !!(x.l && x.l.th && x.l.en && x.src) })));
  ck('every rule has a label in both languages and a source', rules.every(x => x.ok), rules.filter(x => !x.ok));
  ck('exactly the three rules stated by the service are marked as theirs', rules.filter(x => x.user).map(x => x.id).join() === 'a_asa3,a_airdev,a_hisurg', rules.filter(x => x.user));
  ck('rule levels are valid', rules.every(x => x.g === 'med' ? ['force', 'advise'].includes(x.def) : ['on', 'off'].includes(x.def)));

  /* ---- preliminary ASA ---- */
  r = await ev(() => { const v4 = window.AnesEMR.v4; const f = (a, ctx) => v4.prelimASA(a, ctx || MAN).asa; return { hf: f(BASE({ dz: ['heart'], hrt: ['hf'], hrtWhen: 'gt12', admit6: 'no' })), smoker: f(BASE({ smoke: 'current' })), obese: f(BASE({ bw: '130', ht: '170' })), mi3: f(BASE({ dz: ['heart'], hrt: ['mi'], hrtWhen: 'lt3', admit6: 'yes' })), est: f(BASE({}), { ...MAN, asaEst: '3' }), dial: f(BASE({ dz: ['kidney'], dialysis: 'yes', admit6: 'no' })), pm: f(BASE({ dz: ['heart'], hrt: ['pm'], admit6: 'no' })) }; });
  ck('preliminary ASA: heart failure 3, smoker 2, BMI 45 → 3, MI < 3 months 4, dialysis 3, pacemaker 3', r.hf === 3 && r.smoker === 2 && r.obese === 3 && r.mi3 === 4 && r.dial === 3 && r.pm === 3, r);
  ck('the requester\'s ASA estimate can raise the preliminary ASA', r.est === 3, r.est);

  /* ---- the mock requests ---- */
  const mock = await ev(() => { const v4 = window.AnesEMR.v4, db = window.AnesEMR.state.db; return db.consults.map(c => { const g = v4.medGate(c), st = v4.scrState(c); return { id: c.id, status: c.status, src: c.src, route: v4.consultRoute(c), need: g.need, ok: g.ok, emergency: g.emergency, complete: st.complete, miss: st.miss.map(q => q.k).concat(st.objMiss), med: (c.med || {}).status, asa: g.tr.asa }; }); });
  const want = { PC1: 'md', PC2: 'md', PC3: 'md', PC4: 'md', PC5: 'md', PC6: 'md', PC7: 'na', PC8: 'na', PC9: 'md', PC10: 'md', PC11: 'md', PC12: 'md', PC13: 'na', PC14: 'md', PC15: 'md', PC16: 'na', PC17: 'md', PC18: 'md', PC19: 'md', PC20: 'md', PC21: 'na' };
  ck('21 mock requests, from OPD and IPD', mock.length === 21 && mock.some(c => c.src === 'opd') && mock.some(c => c.src === 'ipd'), mock.length);
  ck('every mock request is routed as intended', mock.every(c => want[c.id] === c.route), mock.filter(c => want[c.id] !== c.route).map(c => `${c.id}: ${c.route} (ASA ${c.asa})`));
  ck('every mock request has a complete screening', mock.every(c => c.complete), mock.filter(c => !c.complete).map(c => c.id + ': ' + c.miss.join(',')));
  ck('no request reached anesthesia past the internist gate', mock.filter(c => ['pending', 'ack', 'review', 'answered', 'closed'].includes(c.status)).every(c => c.ok), mock.filter(c => ['pending', 'ack', 'review', 'answered', 'closed'].includes(c.status) && !c.ok).map(c => c.id + ' ' + c.status));
  ck('requests waiting for the internist really need one', mock.filter(c => c.status === 'med').every(c => c.need && !c.ok && c.med === 'req') && mock.filter(c => c.status === 'med').length === 3, mock.filter(c => c.status === 'med'));
  ck('the emergency request skipped the internist step', mock.find(c => c.id === 'PC15').need && mock.find(c => c.id === 'PC15').emergency && mock.find(c => c.id === 'PC15').med === 'bypass', mock.find(c => c.id === 'PC15'));
  ck('the pathway states are all represented', ['med', 'medDone', 'pending', 'ack', 'review', 'answered', 'closed'].every(s => mock.some(c => c.status === s)), [...new Set(mock.map(c => c.status))]);
  r = await ev(() => { const v4 = window.AnesEMR.v4, db = window.AnesEMR.state.db, c = JSON.parse(JSON.stringify(db.consults.find(x => x.id === 'PC4'))); const d = new Date(); d.setDate(d.getDate() - 100); c.med.prior.date = d.toISOString().slice(0, 10); return { old: v4.medGate(c).ok, fresh: v4.medGate(db.consults.find(x => x.id === 'PC4')).ok, days: v4.MED_PRIOR_DAYS }; });
  ck('an internist result older than 90 days no longer opens the gate', r.fresh === true && r.old === false && r.days === 90, r);
  const pac = await ev(() => { const v4 = window.AnesEMR.v4; return Object.fromEntries(window.AnesEMR.state.db.pac.map(a => [a.id, v4.pacRoute(a)])); });
  ck('clinic appointments: not screened / nurse anesthetist / anesthesiologist as intended', pac.A9 === 'tbd' && pac.A4 === 'tbd' && pac.A10 === 'na' && pac.A7 === 'na' && pac.A11 === 'md' && pac.A8 === 'md' && pac.A5 === 'md' && pac.A2 === 'md' && !('A1' in pac), pac);

  /* ---- who may reply ---- */
  const rights = async (u, id) => { await ev(u2 => window.AnesEMR.login(u2), u); return ev(i => { const v4 = window.AnesEMR.v4, c = window.AnesEMR.state.db.consults.find(x => x.id === i); const x = v4.replyRight(c); return { can: !!x.can, direct: !!x.direct, cosign: v4.canCosign(c) }; }, id); };
  let a = await rights('na01', 'PC7'), b = await rights('na01', 'PC11'), c2 = await rights('sna01', 'PC7'), d = await rights('sna01', 'PC11'), e = await rights('res01', 'PC11'), f = await rights('anes01', 'PC11'), g = await rights('admin01', 'PC7'), h = await rights('surg01', 'PC7');
  ck('nurse anesthetist: may answer the ASA 1 request, not the anesthesiologist one', a.can && a.direct && !b.can, [a, b]);
  ck('student: may draft the ASA 1 request (needs co-signature), not the anesthesiologist one', c2.can && !c2.direct && !d.can, [c2, d]);
  ck('resident: may draft any request (needs co-signature); anesthesiologist answers directly', e.can && !e.direct && f.can && f.direct, [e, f]);
  ck('administrator and surgeon cannot answer', !g.can && !h.can, [g, h]);
  a = await rights('na01', 'PC13'); b = await rights('sna02', 'PC13'); f = await rights('anes01', 'PC13'); e = await rights('res01', 'PC13');
  ck('a student\'s reply can be co-signed by a nurse anesthetist or an anesthesiologist, not by a student or a resident', a.cosign && f.cosign && !b.cosign && !e.cosign, [a, b, f, e]);
  await ev(() => window.AnesEMR.login('anes01'));

  /* ---- QR code ---- */
  const qr = await ev(() => { const v4 = window.AnesEMR.v4; const mk = s => { const m = v4.qrMatrix(s); return m ? { size: m.size, ver: m.ver, rows: m.m.map(r => r.map(x => x ? 1 : 0).join('')) } : null; };
    const live = 'https://script.google.com/macros/s/AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq/exec?q=K7M2QX&p=P52&o=1';
    return { cases: [['short', 'AnesEMR'], ['live link', live], ['thai', 'แบบสอบถามผู้ป่วย AnesEMR'], ['200 chars', 'x'.repeat(200)], ['265 chars', 'y'.repeat(265)]].map(([n, s]) => ({ n, s, q: mk(s) })), tooLong: v4.qrMatrix('z'.repeat(400)), link: v4.pqLink('P52', 'K7M2QX', true), svg: v4.qrSVG(live).slice(0, 40) }; });
  ck('the patient link carries the code, the patient and the day-surgery flag', /\?q=K7M2QX&p=P52&o=1$/.test(qr.link), qr.link);
  ck('text too long for the supported sizes is refused rather than drawn wrongly', qr.tooLong === null);
  ck('QR renders as inline SVG', qr.svg.startsWith('<svg class="qr"'), qr.svg);
  if (!jsQR) ck('jsqr is installed for the decode check (run: npm install in tests/)', false);
  else for (const cse of qr.cases) {
    const m = cse.q, scale = 4, quiet = 4, n = (m.size + 2 * quiet) * scale, px = new Uint8ClampedArray(n * n * 4).fill(255);
    m.rows.forEach((row, y) => [...row].forEach((v, x) => { if (v === '1') for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) { const i = (((y + quiet) * scale + dy) * n + (x + quiet) * scale + dx) * 4; px[i] = px[i + 1] = px[i + 2] = 0; } }));
    const out = jsQR(px, n, n);
    ck(`QR decodes back to the same text: ${cse.n} (version ${m.ver})`, !!out && out.data === cse.s, out ? out.data.slice(0, 60) : 'not decoded');
  }
  await t.done();
})();
