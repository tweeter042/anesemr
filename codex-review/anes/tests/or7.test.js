/* v7 — the theatre day as a timeline (planned window against what happened, per room) and the recovery stay as graphs
   (Aldrete, pain, nausea). Bars are placed from the same times the case list shows; the graphs read the observation table. */
const { open } = require('./harness');
(async () => {
  const t = await open({ user: 'anes01', lang: 'en' });
  const { check, page } = t;
  const ev = (f, a) => page.evaluate(f, a);

  /* ---------- the model, with made-up cases and a fixed "now" ---------- */
  const md = await ev(() => { const V = window.AnesEMR.v7, mk = (id, or, start, plan, a0, a1, status, sched) => ({ id, pid: 'P1', or, start, plan7: plan, sched7: sched, status, preop: {}, intra: { anesStart: a0, anesEnd: a1 } });
    const M = V.or7Model([mk('b', '501/2', '10:30', 60, '', '', 'ready'), mk('a', '501/1', '08:00', 90, '08:20', '10:10', 'pacu', '08:00'), mk('c', '503/1', '09:00', 120, '09:05', '', 'intraop', '09:00'), mk('d', '503/2', '', 60, '', '', 'booked'), mk('e', 'EYE/1', '06:10', 45, '', '', 'ready')], 11 * 60 + 30);
    const pick = x => ({ id: x.c.id, sched: x.sched, pEnd: x.pEnd, a0: x.a0, a1: x.a1, live: x.live, done: x.done, late: x.late, over: x.over });
    return { rooms: M.rooms.join(), r501: M.rows['501'].map(pick), r503: M.rows['503'].map(pick), n: M.list.length, t0: M.t0, t1: M.t1, hm: [V.or7HM(0), V.or7HM(605), V.or7HM(1439)].join(), min: [V.or7Min('08:05'), V.or7Min('8:05'), V.or7Min(''), V.or7Min('x')].join() }; });
  check('timeline model: one row per theatre, cases in order of planned start; a case without a time is left out; the axis runs in whole hours and reaches back to an early start', md.rooms === '501,503,EYE' && md.r501.map(x => x.id).join() === 'a,b' && md.n === 4 && md.t0 === 300 && md.t1 === 1020 && md.hm === '00:00,10:05,23:59' && md.min === '485,485,,', md);
  check('…a finished case knows it started 20 min late and ran 20 min over its plan; a case in theatre runs up to "now" and is 25 min over; a waiting case has only its planned window', md.r501[0].late === 20 && md.r501[0].over === 20 && md.r501[0].done && md.r501[0].a1 === 610 && md.r503[0].live && md.r503[0].a1 === 690 && md.r503[0].over === 25 && md.r503[0].late === 5 && md.r501[1].a0 === null && md.r501[1].pEnd === 690 && md.r501[1].over === null, [md.r501, md.r503]);

  /* ---------- sample data ---------- */
  const sd = await ev(() => { const db = window.AnesEMR.state.db, V = window.AnesEMR.v7, timed = db.cases.filter(c => V.or7Min(c.start) != null), by = {};
    timed.forEach(c => { const k = c.date + '|' + String(c.or).split('/')[0]; (by[k] = by[k] || []).push(c); });
    let overlap = 0, tight = 0; Object.values(by).forEach(l => { l.sort((a, b) => V.or7Min(a.sched7 || a.start) - V.or7Min(b.sched7 || b.start)); l.forEach((c, i) => { const nx = l[i + 1]; if (!nx || (c.intra && c.intra.anesStart)) return; const gap = V.or7Min(nx.sched7 || nx.start) - V.or7Min(c.sched7 || c.start); if (gap < 45) { tight++; return; } if (gap < c.plan7) overlap++; }); });
    const started = timed.filter(c => c.intra && V.or7Min(c.intra.anesStart) != null);
    return { n: timed.length, plan: timed.every(c => c.plan7 >= 30 && c.plan7 % 15 === 0), overlap, tight, sched: started.length > 3 && started.every(c => V.or7Min(c.sched7) <= V.or7Min(c.intra.anesStart) && V.or7Min(c.intra.anesStart) - V.or7Min(c.sched7) <= 40),
      obs: db.cases.filter(c => c.pacu && c.pacu.obs && c.pacu.obs.length).map(c => ({ id: c.id, n: c.pacu.obs.length, nv: c.pacu.obs.every(o => ['0', '1', '2'].includes(o.nv)), order: c.pacu.obs.every((o, i, l) => !i || V.or7Min(l[i - 1].t) <= V.or7Min(o.t)) })), c1: db.cases.find(c => c.id === 'C6').pacu.obs.map(o => `${o.t} ${o.pain}/${o.ald}`) }; });
  check('sample list: every timed case has a planned length (quarter-hours, at least 30 min); waiting cases in one theatre do not overlap unless the list itself books two less than 45 min apart (one such pair); a started case was planned at or up to 40 min before it began', sd.n > 15 && sd.plan && sd.overlap === 0 && sd.tight <= 1 && sd.sched, [sd.n, sd.plan, sd.overlap, sd.tight, sd.sched]);
  check('sample recovery stays have four observations in time order, each with a nausea level; the first and the last are the ones on file before (cesarean: 10:25 pain 1 / Aldrete 9 … 10:55 pain 2 / Aldrete 10)', sd.obs.length >= 5 && sd.obs.every(o => o.n === 4 && o.nv && o.order) && sd.c1[0] === '10:25 1/9' && sd.c1[3] === '10:55 2/10', sd);

  /* ---------- on the dashboard ---------- */
  await t.go('dash');
  const dv = await ev(() => { const V = window.AnesEMR.v7, S = window.AnesEMR.state, fig = document.querySelector('.or7-fig'), today = S.db.cases.filter(c => c.date === new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) && V.or7Min(c.start) != null);
    const bars = [...fig.querySelectorAll('.or7-bar')], tr = fig.querySelector('ol.or7-track'), W = tr.getBoundingClientRect(), hours = [...fig.querySelectorAll('.or7-ax span')].map(s => +s.textContent), t0 = hours[0] * 60, t1 = hours[hours.length - 1] * 60;
    const pos = b => { const r = b.getBoundingClientRect(), row = b.closest('ol').getBoundingClientRect(); return [(r.left - row.left) / row.width, (r.right - row.left) / row.width]; };
    const chk = bars.map(b => { const c = S.db.cases.find(x => x.id === b.dataset.id), a0 = V.or7Min(c.intra && c.intra.anesStart), s = V.or7Min(c.sched7 || c.start), exp = ((a0 != null ? a0 : s) - t0) / (t1 - t0), [l] = pos(b); return Math.abs(l - exp) < 0.004 || (!!b.style.marginLeft && l > exp);   /* v8: a bar moved after the one before it starts later than its time, never earlier */ });
    const live = bars.filter(b => b.classList.contains('live')), now = fig.querySelector('.or7-now'), nowX = now ? (now.getBoundingClientRect().left - now.closest('ol').getBoundingClientRect().left) / now.closest('ol').getBoundingClientRect().width : null;
    return { has: !!fig, n: bars.length, today: today.length, rooms: fig.querySelectorAll('.or7-row:not(.or7-axrow):not(.or7-nowrow)').length, expRooms: new Set(today.map(c => String(c.or).split('/')[0])).size, placed: chk.every(Boolean), kinds: ['plan', 'live', 'done'].map(k => bars.filter(b => b.classList.contains(k)).length), st: ['intraop'].map(s => today.filter(c => c.status === s).length), plans: fig.querySelectorAll('.or7-plan').length,
      liveEndsNow: live.length && nowX != null ? live.every(b => Math.abs(pos(b)[1] - nowX) < 0.01) : null, nowL: (fig.querySelector('.or7-nowl') || {}).textContent, labels: bars.slice(0, 30).map(b => b.getAttribute('aria-label')), rows: fig.querySelectorAll('details tbody tr').length, key: fig.querySelector('.or7-key').innerText.replace(/\s+/g, ' '), foot: fig.querySelector('.fg-foot').textContent, above: !!(fig.compareDocumentPosition(document.querySelector('.room')) & 4), firstId: bars[0].dataset.id }; });
  check('dashboard: the timeline stands above the board, with one row per theatre in use today and one bar per timed case', dv.has && dv.n === dv.today && dv.rooms === dv.expRooms && dv.above && dv.rows === dv.n, [dv.n, dv.today, dv.rooms, dv.expRooms]);
  check('every bar starts where its time says (actual start if the case has begun, planned start otherwise) unless it had to move after the bar before it; cases in theatre are striped and end at the "now" line', dv.placed && dv.kinds[1] === dv.st[0] && (dv.liveEndsNow === null || dv.liveEndsNow) && dv.plans >= dv.kinds[0], [dv.placed, dv.kinds, dv.st, dv.liveEndsNow]);
  check('each bar is a button that says the whole story in words (theatre, patient, operation, planned and actual times, state); the picture has a key in words and a table view; it says the plan figures are samples', dv.labels.every(l => /^(\d+ )?.+ · theatre [\w ]+\/?\d* · .+ · planned \d\d:\d\d(–\d\d:\d\d)?( · actual \d\d:\d\d–(\d\d:\d\d|…))? · (finished|in theatre now|not started)/.test(l)) && /planned window\s+in theatre \(up to now\)\s+finished \(actual time\)/.test(dv.key) && /sample figures/.test(dv.foot) && /^now \d\d:\d\d$/.test(dv.nowL || 'now 00:00'), dv.labels.slice(0, 3));
  const nm = await ev(() => [...document.querySelectorAll('.or7-bar')].map(b => { const vis = b.innerText.replace(/\s+/g, ' ').trim(), lab = b.getAttribute('aria-label'); return lab.startsWith(vis) && vis.length > 2 && b.title === lab; }));
  check('the spoken name of every bar starts with exactly what the bar shows (number and patient), so voice control and screen readers agree with the screen', nm.length > 5 && nm.every(Boolean), nm.filter(x => !x).length);
  await page.click(`.or7-bar[data-id="${dv.firstId}"]`); await page.waitForTimeout(120);
  check('touching a bar opens that case', await ev(id => window.AnesEMR.state.route.v === 'case' && window.AnesEMR.state.route.p.id === id, dv.firstId));

  /* v8: no bar lies on another — whatever the time of day. Two lanes (plan above, actual below); within a lane a bar that would
     start inside the one before it is moved after it. Checked on today's list, and on a list bent so that it must collide. */
  const noOverlap = () => ev(() => { const bars = [...document.querySelectorAll('.or7-bar')], R = b => b.getBoundingClientRect(), hit = [], wrong = [], out = [];
    bars.forEach((a, i) => { const ra = R(a), tr = R(a.closest('ol')); bars.slice(i + 1).forEach(b => { const rb = R(b); if (a.closest('ol') === b.closest('ol') && ra.left < rb.right - 0.5 && rb.left < ra.right - 0.5 && ra.top < rb.bottom - 0.5 && rb.top < ra.bottom - 0.5) hit.push(a.dataset.id + '/' + b.dataset.id); });
      a.scrollIntoView({ block: 'center' }); const rc = R(a), top = document.elementFromPoint(rc.left + rc.width / 2, rc.top + rc.height / 2); if (!(top && (top === a || a.contains(top)))) wrong.push(a.dataset.id); if (ra.right > tr.right + 1 || ra.left < tr.left - 1) out.push(a.dataset.id); if (ra.width < 24 || ra.height < 24) out.push(a.dataset.id + ' small'); });
    const lanes = [...document.querySelectorAll('ol.or7-track')].every(t => { const p = [...t.querySelectorAll('.or7-bar.plan')].map(b => Math.round(R(b).top - R(t).top)), a = [...t.querySelectorAll('.or7-bar.live,.or7-bar.done')].map(b => Math.round(R(b).top - R(t).top)); return p.every(y => y < 10) && a.every(y => y >= 27); });
    return { n: bars.length, hit, wrong, out, lanes }; });
  await t.go('dash'); await page.evaluate(() => window.scrollTo(0, 0)); const ov = await noOverlap();
  check('today\'s list: plans sit in the upper lane and actual times in the lower one; no two bars of a theatre touch, each bar is what a tap on its middle reaches, and all stay inside the day', ov.n > 5 && ov.lanes && ov.hit.length === 0 && ov.wrong.length === 0 && ov.out.length === 0, ov);
  const bent = await ev(() => { const S = window.AnesEMR.state, V = window.AnesEMR.v7, today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), cs = S.db.cases.filter(c => c.date === today && V.or7Min(c.start) != null).slice(0, 4); if (cs.length < 4) return null;
    /* four cases in one theatre: one finished late, one in theatre, two waiting that are booked at the very same minute */
    cs.forEach((c, i) => { c.or = 'T9/' + (i + 1); c.sched7 = ['09:00', '09:30', '10:00', '10:00'][i]; c.start = c.sched7; c.plan7 = 30; c.intra = c.intra || {}; });
    Object.assign(cs[0].intra, { anesStart: '09:00', anesEnd: '10:20' }); cs[0].status = 'pacu'; Object.assign(cs[1].intra, { anesStart: '10:21', anesEnd: '' }); cs[1].status = 'intraop';
    [2, 3].forEach(i => { cs[i].intra.anesStart = ''; cs[i].intra.anesEnd = ''; cs[i].status = 'ready'; }); window.AnesEMR.go('dash'); return cs.map(c => c.id); });
  await page.waitForTimeout(150); const ov2 = await noOverlap();
  const firstTap = bent ? await ev(id => { const b = document.querySelector(`.or7-bar[data-id="${id}"]`); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return (t.closest('.or7-bar') || {}).dataset.id; }, bent[0]) : null;
  check('a list bent to collide (a case that ran 50 minutes over, the next one already in theatre, two waiting cases booked at the same minute): still no bar on another, and a tap on the finished case reaches the finished case', !!bent && ov2.hit.length === 0 && ov2.wrong.length === 0 && ov2.out.length === 0 && firstTap === bent[0], [ov2, firstTap]);
  await page.reload(); await page.waitForFunction(() => window.AnesEMR); await page.evaluate(() => { window.AnesEMR.state.lang = 'en'; window.AnesEMR.login('anes01'); });

  /* narrow screen: the timeline scrolls inside its own box, an hour keeps a usable width, every bar is a big enough target */
  await page.setViewportSize({ width: 390, height: 844 }); await t.go('dash');
  const pn = await ev(() => { const o = document.querySelector('.or7'), tr = o.querySelector('ol.or7-track'), hrs = o.querySelectorAll('.or7-ax span').length - 1, bars = [...o.querySelectorAll('.or7-bar')].map(b => b.getBoundingClientRect()), now = o.querySelector('.or7-now'), ob = o.getBoundingClientRect(), room = o.querySelector('.or7-row:not(.or7-axrow) .or7-room').getBoundingClientRect();
    return { page: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrolls: o.scrollWidth > o.clientWidth + 20, perHour: tr.getBoundingClientRect().width / hrs, minW: Math.min(...bars.map(r => r.width)), minH: Math.min(...bars.map(r => r.height)), nowIn: now ? now.getBoundingClientRect().left > ob.left + 44 && now.getBoundingClientRect().left < ob.right : null, moved: o.scrollLeft, roomLeft: Math.round(room.left - ob.left), hint: getComputedStyle(document.querySelector('.or7-hint')).display }; });
  check('phone: the page itself is not wider than the screen; the timeline scrolls sideways in its box with at least 44 px per hour; the theatre names stay at the left', pn.page <= 0 && pn.scrolls && pn.perHour >= 43.5 && pn.roomLeft <= 1 && pn.hint !== 'none', pn);
  check('phone: every bar is at least 24 × 24 px (WCAG 2.2 target size) and the "now" line is brought into view', pn.minW >= 24 && pn.minH >= 24 && (pn.nowIn === null || pn.nowIn), pn);
  await ev(() => { document.querySelector('.or7-fig details').open = true; }); await page.waitForTimeout(80);
  check('phone: opening the table view does not make the page wider than the screen', await ev(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0);
  await page.setViewportSize({ width: 1280, height: 900 });
  check('desktop: no hint to slide sideways is shown', await ev(() => getComputedStyle(document.querySelector('.or7-hint')).display) === 'none');

  /* ---------- recovery ---------- */
  await t.go('case', { id: 'C1', tab: 'pacu' });
  const rc = await ev(() => { const fig = document.querySelector('.rec7-fig'), c = window.AnesEMR.state.db.cases.find(x => x.id === 'C1'), sec = k => fig.querySelector(`[data-rec7="${k}"]`), hits = k => [...sec(k).querySelectorAll('.ch6-hit')].map(h => h.getAttribute('aria-label'));
    const cols = [...document.querySelectorAll('[data-sec="obs"] table thead th')].map(th => th.textContent.trim()), nvSel = document.querySelector('[data-sec="obs"] select[data-tc="nv"]');
    return { st: c.status, kinds: [...fig.querySelectorAll('[data-rec7]')].map(x => x.dataset.rec7).join(), obs: c.pacu.obs.map(o => `${o.t}|${o.ald}|${o.pain}|${o.nv}`), ald: hits('ald'), pain: hits('pain'), nv: hits('nv'), refs: sec('ald').querySelectorAll('line[stroke-dasharray="2 4"]').length, note: sec('ald').querySelector('.fgg-note').textContent, nvNote: sec('nv').querySelector('.fgg-note').textContent, cols, nvOpts: nvSel ? [...nvSel.options].map(o => o.textContent).join('|') : '', bpChart: !!document.querySelector('.pacu-trend svg'), order: !!(document.querySelector('.pacu-trend').compareDocumentPosition(fig) & 4), yTop: [...sec('ald').querySelectorAll('.ch6-ax')].map(x => x.textContent).filter(x => /^\d+$/.test(x)).join() }; });
  check('recovery form: under the blood-pressure chart, three small charts — Aldrete, pain, nausea — on fixed scales, each point reading the value of its observation', rc.kinds === 'ald,pain,nv' && rc.bpChart && rc.order && rc.yTop === '0,2,4,6,8,10' && rc.obs.every((o, i) => { const [tm, a, p, n] = o.split('|'); return rc.ald[i] === `${tm}, Aldrete ${a}` && rc.pain[i] === `${tm}, Pain ${p}` && rc.nv[i] === `${tm}, Level ${n}`; }), [rc.obs, rc.ald, rc.nv]);
  check('the Aldrete line at 9 is the score\'s own discharge level; the nausea scale is explained in words (0 none, 1 nausea, 2 vomiting); the observation table has the new nausea column', rc.refs === 1 && /discharge level is a score of 9 or more/.test(rc.note) && /0 = none · 1 = nausea · 2 = vomiting/.test(rc.nvNote) && rc.cols.includes('Nausea') && rc.nvOpts === '—|None|Nausea|Vomiting', [rc.cols, rc.nvOpts]);
  const editable = rc.st === 'pacu';
  if (editable) { await page.fill('[data-sec="obs"] input[data-tc="pain"][data-ti="3"]', '8'); await page.selectOption('[data-sec="obs"] select[data-tc="nv"][data-ti="3"]', '2'); await page.waitForTimeout(150); }
  const rc2 = await ev(() => { const fig = document.querySelector('.rec7-fig'), last = k => [...fig.querySelectorAll(`[data-rec7="${k}"] .ch6-hit`)].pop().getAttribute('aria-label'); return { pain: last('pain'), nv: last('nv'), tri: fig.querySelectorAll('[data-rec7="nv"] .ch6-plot path[fill="#B42318"]').length }; });
  check('typing a new pain score or choosing "Vomiting" in the table redraws the charts at once (vomiting changes the point\'s shape)', !editable || (/Pain 8$/.test(rc2.pain) && /Level 2/.test(rc2.nv) && rc2.tri === 1), [editable, rc2]);
  const none = await ev(() => { const V = window.AnesEMR.v7; return [V.rec7HTML({ obs: [] }, {}), V.rec7HTML({ obs: [{ t: '10:00', ald: 9, pain: 2 }] }, {}), V.rec7HTML({ obs: [{ t: '23:50', ald: 8 }, { t: '00:10', ald: 9 }] }, {}).includes('data-rec7="ald"')]; });
  check('fewer than two observations → no chart; a stay across midnight is drawn in time order', none[0] === '' && none[1] === '' && none[2] === true, none.slice(0, 2));

  /* ---------- phone ---------- */
  await page.setViewportSize({ width: 390, height: 800 }); await t.go('dash');
  const ph = await ev(() => ({ wide: document.documentElement.scrollWidth > innerWidth + 1, names: [...document.querySelectorAll('.or7-bar span')].every(s => getComputedStyle(s).display === 'none'), w: Math.round(document.querySelector('.or7').getBoundingClientRect().width) }));
  await t.go('case', { id: 'C1', tab: 'pacu' });
  const ph2 = await ev(() => document.documentElement.scrollWidth > innerWidth + 1);
  check('on a phone the timeline keeps the case numbers and drops the names (they are in the board below and in each bar\'s label); nothing is wider than the screen', !ph.wide && ph.names && ph.w <= 390 && !ph2, [ph, ph2]);
  await t.done();
})();
