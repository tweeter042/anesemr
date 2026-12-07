/* ===== v7 — test hooks for the pictures and graphs (the wiring into each screen lives next to that screen's own code) ===== */
/* what was read for the pictures of v7 (how each was read is said at the end of the line) */
const SOURCES_V7 = [
  'ภาควิชาวิสัญญีวิทยา คณะแพทยศาสตร์ศิริราชพยาบาล. การดูแลผู้ป่วยที่เกิดปฏิกิริยาภูมิแพ้ระหว่างการให้การระงับความรู้สึก (AS-00-4-008-05) ตารางที่ 1: modified Ring and Messmer four-step grading scale และการรักษาตามระดับ — ภาพระดับความรุนแรงของการ์ด anaphylaxis [full text]',
  'NYSORA. Spinal Anesthesia (เว็บ; เผยแพร่ 13 ก.ย. 2561 ปรับปรุง 13 มี.ค. 2569) — จุดสังเกตของระดับการชา T4 (หัวนม) T6 (xiphoid) T10 (สะดือ) และ Table 5 ระดับการชาตามชนิดการผ่าตัด [อ่านข้อความที่อ้าง 29 พ.ย. 2569]',
  'Chang A, Dua A. Peripheral Nerve Blocks. StatPearls [Internet]. NCBI Bookshelf NBK459210; updated 4 May 2025 — บริเวณที่ nerve block แต่ละชนิดครอบคลุม [full text]',
  'Anesthesia Procedure Guide: Module I, Peripheral Nerve Blocks. Texas Wesleyan University (open educational resource, Pressbooks; 2025) — ข้อบ่งชี้ตามบริเวณของ nerve block แต่ละชนิด [full text; ไม่ระบุผู้แต่ง]',
  'Khan ZH, Kashfi A, Ebrahimkhani E. A comparison of the upper lip bite test with modified Mallampati classification. Anesth Analg 2003;96:595–9. doi:10.1097/00000539-200302000-00053 — นิยาม upper lip bite test class I–III [abstract]',
  'Hlatky MA, et al. A brief self-administered questionnaire to determine functional capacity (the Duke Activity Status Index). Am J Cardiol 1989;64:651–4. doi:10.1016/0002-9149(89)90496-7 [abstract]',
  'Wijeysundera DN, et al. Integration of the Duke Activity Status Index into preoperative risk evaluation. Br J Anaesth 2020;124:261–70. doi:10.1016/j.bja.2019.11.025 — จุดตัด DASI 34 [abstract]',
  'ภาพและกราฟอื่นของ v7 (แผนภาพคู่มือภาวะวิกฤต แถบเวลางดอาหาร ปฏิทินยา ERAS คะแนนความเสี่ยง ผังขั้นตอน แนวโน้มก่อนผ่าตัด กราฟระงับปวด ห้องผ่าตัด ห้องพักฟื้น คุณภาพ และการฝึกอบรม) วาดจากข้อมูลและเกณฑ์ที่มีอยู่แล้วในระบบ — ดูแหล่งอ้างอิงของแต่ละหัวข้อด้านบน · นิยามของ thyromental distance และ interincisor gap เป็นความรู้ทั่วไป ไม่ได้อ่านจากแหล่งใดในรอบนี้'
];
/* mock data for v7 (fictitious) — called at the end of buildDB3(), after v6Seed */
function v7Seed(db) {
  /* regional anesthesia: side of the block read from the operation's name, height of the spinal block */
  (db.cases || []).forEach(c => { const i = c.intra || {}, tech = i.tech || []; if (!tech.length) return;
    if (rg7Pnb(tech) && !i.blockSide) { const op = `${c.surgeonOp || ''} ${c.surgeonDx || ''}`; i.blockSide = /\bright\b/i.test(op) ? 'R' : /\bleft\b/i.test(op) ? 'L' : 'B'; }
    if (rg7Nx(tech) && !i.blockLevel && i.anesStart) { const cs = /cesarean/i.test(c.surgeonOp || ''); i.blockLevel = cs ? 'T4' : 'T8'; if (c.pacu && c.pacu.arrive && !c.pacu.sensLevel) c.pacu.sensLevel = cs ? 'T8' : 'T10'; } });
  /* ward readings before surgery for in-patients still waiting: blood pressure three times a day for three days, and capillary glucose
     four times a day when the patient has diabetes. Drawn around the patient's own latest values so the graph and the form agree. */
  db.obs7 = {};
  const at = (d, hm) => `${ymd(addDay(NOW, d))} ${hm}`;
  db.cases.filter(c => ['booked', 'preop', 'ready'].includes(c.status) && !/ODS|OPD/i.test(`${c.ward || ''}`)).forEach((c, ci) => {
    const p = db.P[c.pid]; if (!p || db.obs7[p.id]) return;
    const v = p.vitals || {}, r = rng(700 + ci * 13), ros = JSON.stringify(Object.keys(c.preop || {}).filter(k => /^ros_/.test(k)).map(k => c.preop[k])), meds = (p.meds || []).map(m => m.g).join(' ');
    const s0 = num(v.sbp) || 128, d0 = num(v.dbp) || 76, poorBP = /Hypertension — poorly|Preeclampsia/i.test(ros), dm = /Diabetes/i.test(ros) || /insulin|metformin|gliclazide|glipizide|gliflozin|gliptin|glutide/i.test(meds), poorDM = /Diabetes — poorly/i.test(ros);
    const out = [];
    for (let d = -3; d <= 0; d++) ['06:00', '14:00', '22:00'].forEach((hm, k) => { if (d === 0 && k > 0) return; const drift = poorBP ? (-d) * 6 : (-d) * 2; out.push({ at: at(d, hm), sbp: Math.round(s0 + drift + (r() - 0.5) * 18), dbp: Math.round(d0 + drift * 0.5 + (r() - 0.5) * 10), hr: Math.round((num(v.hr) || 76) + (r() - 0.5) * 12) }); });
    if (dm) for (let d = -3; d <= 0; d++) ['07:00', '11:00', '17:00', '21:00'].forEach((hm, k) => { if (d === 0 && k > 0) return; const base = poorDM ? 205 + (-d) * 14 : 132; out.push({ at: at(d, hm), glu: Math.round(base + (k === 0 ? -14 : k === 1 ? 22 : k === 2 ? 30 : 8) + (r() - 0.5) * (poorDM ? 44 : 26)) }); });
    db.obs7[p.id] = out.sort((a, b) => a.at < b.at ? -1 : 1);
  });
  /* acute pain service: earlier rounds, so each patient has a course to draw (the latest round of each patient is left as it was) */
  const yest = ymd(addDay(NOW, -1)), d2 = ymd(addDay(NOW, -2)), aps = id => (db.aps || []).find(a => a.id === id), early = (a, list) => { if (!a || !a.rounds.length) return; const by = a.rounds[0].by; a.rounds = list.map(r => ({ se: [], plan: 'continue', by, ...r })).concat(a.rounds).sort((x, y) => x.at < y.at ? -1 : 1); };
  early(aps('S1'), [{ at: `${yest} 12:00`, pod: 0, nrsR: 4, nrsM: 6, sed: '1', rr: 16, spo2: 97 }]);
  early(aps('S2'), [{ at: `${yest} 22:00`, pod: 0, nrsR: 3, nrsM: 6, sed: '1', rr: 13, spo2: 95, use: '20/16/16 mg', se: ['Nausea'] }, { at: `${TODAY} 02:00`, pod: 1, nrsR: 3, nrsM: 5, sed: 'S', rr: 12, spo2: 94, use: '28/22/22 mg' }]);
  early(aps('S3'), [{ at: `${d2} 17:00`, pod: 0, nrsR: 5, nrsM: 7, sed: '0', rr: 18, spo2: 97, site: 'clean' }, { at: `${yest} 16:00`, pod: 1, nrsR: 3, nrsM: 5, sed: '0', rr: 17, spo2: 97, site: 'clean' }]);
  early(aps('S4'), [{ at: `${d2} 18:00`, pod: 0, nrsR: 2, nrsM: 4, sed: '0', rr: 18, spo2: 96, sbp: 110, dbp: 66, site: 'clean' }, { at: `${yest} 16:30`, pod: 1, nrsR: 3, nrsM: 6, sed: '0', rr: 19, spo2: 95, sbp: 106, dbp: 64, site: 'clean' }]);
  const s5 = aps('S5'); if (s5 && s5.rounds.length === 1) { const t0 = new Date(String(s5.rounds[0].at).replace(' ', 'T')), tt = new Date(t0.getTime() - 120 * 60000); early(s5, [{ at: `${ymd(tt)} ${hm(tt)}`, pod: 0, nrsR: 6, nrsM: 9, sed: '0', rr: 22, spo2: 95, note: 'ก่อนทำ nerve block' }]); }
  /* theatre list: a planned start and a planned length for every case (sample figures), so the day can be drawn as planned against actual */
  const planOf = op => /hemicolectomy|gastrectomy|whipple|esophag|lobectomy|TLIF|craniotomy|CABG|valve/i.test(op) ? 210 : /hip|knee|PFNA|arthroplasty|mastectomy|thyroid|hysterectomy|nephrectomy/i.test(op) ? 120 : /cesarean|cholecystectomy|hernia|append|fistula/i.test(op) ? 75 : /cataract|excision|biopsy|cysto|D&C/i.test(op) ? 45 : 90;
  db.cases.forEach((c, ci) => { const i = c.intra || {}, a0 = or7Min(i.anesStart), a1 = or7Min(i.anesEnd), st = or7Min(c.start); if (st == null) return;
    if (a0 != null) { const late = [0, 5, 10, 20, 0, 25][ci % 6]; c.sched7 = or7HM(Math.max(0, Math.floor((a0 - late) / 15) * 15)); }
    c.plan7 = a0 != null && a1 != null && a1 > a0 ? Math.max(30, Math.round((a1 - a0) * [0.85, 1, 1.1, 0.75, 1.05][ci % 5] / 15) * 15) : planOf(`${c.surgeonOp || ''} ${(c.preop || {}).op || ''}`); });
  /* a list is planned without overlaps: in each theatre a case that has not started ends its planned window 15 minutes before the next planned start */
  const byRoom = {}; db.cases.forEach(c => { if (or7Min(c.sched7 || c.start) != null) (byRoom[`${c.date}|${String(c.or).split('/')[0]}`] = byRoom[`${c.date}|${String(c.or).split('/')[0]}`] || []).push(c); });
  Object.values(byRoom).forEach(l => { l.sort((x, y) => or7Min(x.sched7 || x.start) - or7Min(y.sched7 || y.start)); l.forEach((c, k) => { const nx = l[k + 1]; if (!nx || (c.intra && c.intra.anesEnd)) return; const gap = or7Min(nx.sched7 || nx.start) - or7Min(c.sched7 || c.start) - 15; if (gap >= 30 && c.plan7 > gap) c.plan7 = Math.floor(gap / 15) * 15; }); });
  /* recovery room: observations between arrival and the last one on file (interpolated), each with a nausea level */
  db.cases.forEach((c, ci) => { const o = c.pacu && c.pacu.obs; if (!o || o.length !== 2) return; const a = o[0], b = o[1], t0 = or7Min(a.t), t1 = or7Min(b.t); if (t0 == null || t1 == null || t1 - t0 < 10) return;
    const mid = f => { const r = { t: or7HM(Math.round((t0 + (t1 - t0) * f) / 5) * 5) }; ['sbp', 'dbp', 'hr', 'rr', 'spo2', 'pain', 'ald'].forEach(k => { if (typeof a[k] === 'number' && typeof b[k] === 'number') r[k] = Math.round(a[k] + (b[k] - a[k]) * f); }); r.sed = f < 0.5 ? a.sed : b.sed; return r; };
    const sick = c.pacu.ponv === 'nausea' || c.pacu.ponv === 'vomit' || ci % 4 === 1, rows = [a, mid(1 / 3), mid(2 / 3), b];
    rows.forEach((r, k) => { if (r.nv == null) r.nv = sick ? ['1', '1', '0', '0'][k] : '0'; });
    c.pacu.obs = rows; });
  /* quality and training: three more weeks of readiness history (before the week v6 already has), five earlier months of controlled-drug use,
     and the earlier EPA assessments of each resident (the latest assessment stays the first in the list, as before) */
  if (db.rd && db.rd.hist) { const r = rng(4242), total = (db.rd.hist[0] || {}).total || 20, first = (db.rd.hist[0] || {}).date || TODAY, d0 = new Date(first + 'T12:00:00'); db.rd.hist7 = [];
    for (let i = 21; i >= 1; i--) { const miss = r() < 0.28 ? 1 + Math.floor(r() * 3) : 0; db.rd.hist7.push({ date: ymd(addDay(d0, -i)), total, done: total - miss, faults: r() < 0.22 ? 1 + (r() < 0.25 ? 1 : 0) : 0 }); } }
  if (db.cd) { const r = rng(5151), base = { fentanyl: 208, morphine: 86, pethidine: 22, ketamine: 14, midazolam: 96, ephedrine: 118 }; db.cd.month7 = [];
    for (let i = 5; i >= 1; i--) { const d = new Date(NOW.getFullYear(), NOW.getMonth() - i, 1); db.cd.month7.push({ ym: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, n: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * (0.82 + r() * 0.36))])) }); } }
  Object.entries(db.lb || {}).forEach(([u, lb], ui) => { const r = rng(6100 + ui * 7), months = Math.max(1, Math.round((NOW - new Date(lb.start + 'T00:00:00')) / (30.4 * 864e5)));
    Object.values(lb.epa || {}).forEach(a => { if (!a.length || a.length > 1) return; let lv = a[0].lv, when = Math.round((NOW - new Date(a[0].at + 'T00:00:00')) / 864e5);
      for (let k = 0; k < 3 && lv > 1; k++) { when += 90 + Math.floor(r() * 60); if (when > months * 30.4) break; lv = Math.max(1, lv - (r() < 0.75 ? 1 : 0)); a.push({ lv, by: a[0].by, at: ymd(addDay(NOW, -when)), note: '' }); } }); });
  /* chronic pain clinic: the opioid dose (MME per day) recorded at each visit; the last visit carries today's total from the medication list */
  (db.chronic || []).forEach(k => { const now = Math.round(mmeTotal(k.meds)), n = k.visits.length; k.visits.forEach((v, i) => { if (v.mme == null) v.mme = now ? Math.max(0, Math.round(now * (k.id === 'K2' ? 0.55 + 0.45 * i / Math.max(1, n - 1) : 1.35 - 0.35 * i / Math.max(1, n - 1)) / 5) * 5) : 0; }); if (n) k.visits[n - 1].mme = now; });
}
function V7_HOOKS() {
  const pick = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  return pick({ FG, FG_BODY, fgBox, fgFold, fgFlow, fgGauge, fgCols, fgBody, fgBodyView, fgRegionName, fgStrip, fgUnits, fgRail, CR_FIG, crFigHTML, crNeckSVG, crPacks,
    iigSVG, ulbtSVG, tmdSVG, neckSVG, bromageSVG, AW7_IIG, AW7_ULBT, AW7_TMD, AW7_NECK, DERM7, derm7Parse, derm7Where, derm7SVG, derm7HTML, BLK7, BLK7_SIDES, blk7Known, blk7Regs, blk7HTML, blk7RefHTML, rg7Nx, rg7Pnb, v7Seed,
    fast7Model, fast7SVG, fast7StaffHTML, med7Model, med7Per, med7Strip, med7StaffHTML, med7InsHTML, eras7RailHTML, p7Day,
    SC7, sc7FigHTML, APFEL_PCT, POVOC_PCT, RCRI_RATE, STOPBANG_BANDS, fgSteps, cv7State, cv7FlowHTML, cf7FlowHTML, cv7Sum, PRE7, pre7Obs, pre7Charts, pre7TrendsHTML, risk7Tiles,
    pain7ApsHTML, pain7ChronicHTML, pain7MmeSeries, BM7, bm7View, bodyMap7,
    or7Min, or7HM, or7Model, or7TimelineHTML, rec7HTML, REC7_NV,
    qf7Matrix, QF7_SEV, qf7IncData, qf7IncHTML, qf7RdHTML, qf7CdData, qf7CdHTML, qf7EpaSVG, qf7EpaHTML, SOURCES_V7 });
}
