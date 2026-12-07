/* ===== v7 — Pictures for the preparation before surgery =====
   1. fasting bar: the cut-off times of the instruction sheet drawn along the hours before surgery
   2. medicine calendar: for each medicine, the days it is taken and the days it is not, up to the day of surgery
   3. ERAS rail: the three phases of the pathway, where the patient is now, and the items that are tied to a time
   Nothing here decides anything: the times come from insTimes() (pt-ins.js), the days from the app's drug table, the ERAS items
   from kb-eras.js. The pictures for patients carry no words at all (numbers, clock times, dates written by the browser in the
   patient's language, and icons), so they need no translation; the sentences beside them stay the thing to read. */
const P7C = { ink: '#17262B', ink2: '#3D4F55', pri: '#08535B', bad: '#8F1A11', ok: '#175C3A', warn: '#8A5A00', line: '#5F7177' };
const p7Ico = (k, x, y, size, color, sw) => `<g transform="translate(${x} ${y}) scale(${(size / 20).toFixed(3)})" fill="none" stroke="${color}" stroke-width="${sw || 1.7}" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ICON.dot}</g>`;
/* short weekday + day of the month, written by the browser in the given language; a long weekday name falls back to its narrow form */
function p7Day(dt, lang, part) {
  const tag = typeof ptTag === 'function' ? ptTag(lang) : lang, f = o => { try { return new Intl.DateTimeFormat(tag, o).format(dt); } catch (e) { return ''; } };
  let wd = f({ weekday: 'short' }).replace(/\.$/, ''); if ([...wd].length > 4) wd = f({ weekday: 'narrow' });
  const day = String(dt.getDate());
  return part === 'wd' ? wd : part === 'd' ? day : `${wd} ${day}`;
}

/* ---------- 1. fasting bar ---------- */
/* d = { date, sched, f: { glp, child } } (the instruction sheet's own data) → stops in order, segments and a time → position mapping */
function fast7Model(d) {
  const tm = insTimes(d), H = 3600e3, end = tm.base;
  const stops = tm.glp ? [{ at: tm.solid, k: 'solid', ic: 'meal' }, { at: tm.sweet, k: 'sweet', ic: 'cup' }, { at: tm.clear, k: 'clear', ic: 'cup' }]
    : [{ at: tm.heavy, k: 'heavy', ic: 'meal' }, { at: tm.light, k: 'light', ic: 'bowl' }, ...(d.f && d.f.child ? [{ at: tm.breast, k: 'breast', ic: 'baby' }] : []), { at: tm.clear, k: 'clear', ic: 'cup' }];
  stops.forEach((s, i) => { s.n = i + 1; });
  const start = new Date(stops[0].at.getTime() - 2 * H), cuts = [start, ...stops.map(s => s.at), end], raw = cuts.slice(1).map((c, i) => c - cuts[i]), tot = end - start;
  /* widths follow the hours, but no part is thinner than MIN of the bar (its number and icon must fit) */
  const MIN = 0.14; let w = raw.map(x => x / tot), fixed = new Set();
  for (let pass = 0; pass < w.length; pass++) { const small = w.map((x, i) => i).filter(i => !fixed.has(i) && w[i] < MIN); if (!small.length) break; small.forEach(i => fixed.add(i)); const free = 1 - fixed.size * MIN, sum = raw.reduce((a, x, i) => a + (fixed.has(i) ? 0 : x), 0); w = raw.map((x, i) => fixed.has(i) ? MIN : x / sum * free); }
  const cum = w.reduce((a, x) => a.concat(a[a.length - 1] + x), [0]);
  const pos = t => { const ms = +t; if (ms <= +cuts[0]) return 0; if (ms >= +end) return 1; const i = cuts.findIndex((c, j) => j < cuts.length - 1 && ms >= +c && ms < +cuts[j + 1]); return cum[i] + w[i] * (ms - cuts[i]) / raw[i]; };
  /* midnights inside the bar, and the days they separate */
  const nights = []; { const m = new Date(start); m.setHours(24, 0, 0, 0); while (+m < +end) { nights.push(new Date(m)); m.setDate(m.getDate() + 1); } }
  const edges = [start, ...nights, end], days = edges.slice(1).map((e, i) => ({ date: new Date(edges[i].getTime() + 1), a: pos(edges[i]), b: pos(e) }));
  return { tm, start, end, stops, cuts, w, cum, pos, nights, days, scaled: fixed.size > 0 };
}
/* the bar as a scalable picture. o = { lang, alt, marks: [{ at: Date, l }] (staff: what was actually recorded) } */
function fast7SVG(d, o = {}) {
  const m = fast7Model(d), lang = o.lang || S.lang, marks = (o.marks || []).filter(x => x.at && !isNaN(+x.at)), top = marks.length ? 6 + 12 * marks.length : 0;   /* one row of words per mark, so two marks close together do not collide */
  const W = 320, X0 = 5, BW = 310, by = 20 + top, bh = 34, X = f => X0 + f * BW, u = 'fb' + (++FG.seq), tone = ['#C6E3E7', '#D9EDEF', '#E8F4F5', '#F2F9FA'];
  const segs = m.w.map((w, i) => { const x = X(m.cum[i]), ww = w * BW, last = i === m.w.length - 1, cx = x + ww / 2, cy = by + bh / 2;
    return last ? `<rect x="${x.toFixed(1)}" y="${by}" width="${ww.toFixed(1)}" height="${bh}" fill="url(#${u}h)"/><circle cx="${cx.toFixed(1)}" cy="${cy}" r="10.5" fill="#fff" stroke="${P7C.bad}" stroke-width="1.6"/>${p7Ico('x', cx - 7, cy - 7, 14, P7C.bad, 2.4)}`
      : `<rect x="${x.toFixed(1)}" y="${by}" width="${ww.toFixed(1)}" height="${bh}" fill="${tone[Math.min(i, tone.length - 1)]}"/><circle cx="${(cx - 10.5).toFixed(1)}" cy="${cy}" r="8.6" fill="${P7C.pri}"/><text x="${(cx - 10.5).toFixed(1)}" y="${cy + 4}" text-anchor="middle" class="fb7-n">${m.stops[i].n}</text>${p7Ico(m.stops[i].ic, cx + 1, cy - 8.5, 17, P7C.pri)}`; }).join('');
  const seps = m.cum.slice(1, -1).map(f => `<path d="M${X(f).toFixed(1)} ${by} V${by + bh}" stroke="#fff" stroke-width="2"/>`).join('');
  /* clock times under the cuts, on two rows so that neighbours never touch */
  const lab = m.stops.map((s, i) => { const x = X(m.cum[i + 1]), row = i % 2, y = by + bh + (row ? 31 : 17); return `<path d="M${x.toFixed(1)} ${by + bh} V${y - 11}" stroke="${P7C.line}" stroke-width="1.2"/><text x="${x.toFixed(1)}" y="${y}" text-anchor="middle" class="fb7-t">${hm(s.at)}</text>`; }).join('');
  const endRow = m.stops.length % 2, ey = by + bh + (endRow ? 31 : 17);
  const endLab = `<path d="M${X(1)} ${by - 5} V${by + bh + 5}" stroke="${P7C.ink}" stroke-width="3" stroke-linecap="round"/>${p7Ico('clock', X(1) - 58, ey - 12, 14, P7C.ink, 1.9)}<text x="${X(1)}" y="${ey}" text-anchor="end" class="fb7-t end">${hm(m.end)}</text>`;
  const days = m.days.map(dd => { const a = X(dd.a), b = X(dd.b), wide = b - a; return wide < 34 ? '' : `<text x="${((a + b) / 2).toFixed(1)}" y="${12 + top}" text-anchor="middle" class="fb7-d">${esc(wide < 62 ? p7Day(dd.date, lang, 'd') : p7Day(dd.date, lang))}</text>`; }).join('')
    + m.nights.map(n => { const x = X(m.pos(n)); return `<path d="M${x.toFixed(1)} ${3 + top} V${by + bh}" stroke="${P7C.ink2}" stroke-width="1.2" stroke-dasharray="3 2.5"/>`; }).join('');
  const mk = marks.map((x, i) => { const before = +x.at < +m.start, f = m.pos(x.at), px = X(f), anchor = f < 0.14 ? 'start' : f > 0.86 ? 'end' : 'middle';
    return `<path d="M${px.toFixed(1)} ${by - 1} V${14 + i * 12}" stroke="${P7C.warn}" stroke-width="1.2"/><path d="M${px.toFixed(1)} ${by - 1} l-4.5 -7 h9 Z" fill="${P7C.warn}"/><text x="${(anchor === 'start' ? px - 5 : anchor === 'end' ? px + 5 : px).toFixed(1)}" y="${10 + i * 12}" text-anchor="${anchor}" class="fb7-m">${before ? '◀ ' : ''}${esc(x.l)}</text>`; }).join('');
  return `<svg class="fb7" viewBox="0 0 ${W} ${by + bh + 36}" ${o.alt ? `role="img" aria-label="${esc(o.alt)}"` : 'aria-hidden="true" focusable="false"'}><defs><pattern id="${u}h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#F6E3E1"/><path d="M0 0V7" stroke="${P7C.bad}" stroke-width="1.6" opacity=".55"/></pattern><clipPath id="${u}c"><rect x="${X0}" y="${by}" width="${BW}" height="${bh}" rx="8"/></clipPath></defs>
    ${days}<g clip-path="url(#${u}c)">${segs}${seps}</g><rect x="${X0}" y="${by}" width="${BW}" height="${bh}" rx="8" fill="none" stroke="${P7C.line}" stroke-width="1.2"/>${lab}${endLab}${mk}</svg>`;
}
/* staff: the plan for this case as clock times, with what was recorded on the day */
function fast7StaffHTML(r, c) {
  const cs = (c && c.c) || {}, p = (c && c.p) || {};
  const glp = NPO_glp(r, c).length > 0;
  if (r.npo !== 'rcat' && !glp) return '';
  if (!cs.date || !/^\d\d:\d\d$/.test(cs.start || '')) return `<span class="muted">${T('ยังไม่มีวันและเวลาผ่าตัดตามตาราง จึงยังแสดงเวลางดเป็นเวลานาฬิกาไม่ได้', 'No scheduled day and time of surgery yet, so the fasting times cannot be shown as clock times')}</span>`;
  const d = { date: cs.date, sched: cs.start, f: { glp, child: !!(p.dob && ageYMD(p.dob).y < 2) } }, m = fast7Model(d);
  const when = (dd, tt) => { if (!/^\d\d:\d\d$/.test(tt || '')) return null; if (dd) return new Date(`${dd}T${tt}:00`); const same = new Date(`${cs.date}T${tt}:00`); return +same <= +m.end ? same : new Date(+same - 864e5); };
  const food = when(r.npoSolidD, r.npoSolidT), fluid = when(r.npoClearD, r.npoClearT), marks = [food && { at: food, l: `${T('อาหาร/นมจริง', 'food / milk')} ${hm(food)}` }, fluid && { at: fluid, l: `${T('น้ำใสจริง', 'clear fluid')} ${hm(fluid)}` }].filter(Boolean);
  const NAME = { heavy: T('อาหารมื้อหลัก ของทอด ไขมันสูง', 'Full, fried or fatty meal'), light: T('อาหารเบา นม นมผง', 'Light meal, milk, formula'), breast: T('นมแม่', 'Breast milk'), clear: glp ? T('น้ำเปล่า ชา กาแฟดำไม่ใส่น้ำตาล', 'Water, tea or black coffee without sugar') : T('ของเหลวใส', 'Clear fluids'), solid: T('อาหารทุกชนิดและนม', 'All food, and milk'), sweet: T('เครื่องดื่มใสที่มีน้ำตาล', 'Clear drinks with sugar') };
  const dayOf = dt => ymd(dt) === cs.date ? '' : ` ${T('(วันก่อน)', '(the day before)')}`;
  const rows = m.stops.map(s => `<li><span class="fb7-k">${s.n}</span><span>${NAME[s.k]} — ${T('ได้ถึง', 'until')} <b>${hm(s.at)}</b>${dayOf(s.at)}</span></li>`).join('');
  const alt = `${T('เวลางดอาหารและน้ำ', 'Fasting times')}: ${m.stops.map(s => `${NAME[s.k]} ${T('ได้ถึง', 'until')} ${hm(s.at)}${dayOf(s.at)}`).join('; ')}; ${T('ผ่าตัด', 'surgery')} ${hm(m.end)}${marks.length ? '. ' + T('บันทึกจริง', 'Recorded') + ': ' + marks.map(x => x.l).join(', ') : ''}`;
  return fgBox(T('เวลางดอาหารและน้ำของผู้ป่วยรายนี้ เป็นเวลานาฬิกา', 'This patient\'s fasting times as clock times'), `<div class="fb7-wrap">${fast7SVG(d, { alt, marks })}<ol class="fb7-list">${rows}<li class="end"><span class="fb7-k x">${ico('x')}</span><span>${T('งดทุกอย่างทางปากหลัง', 'Nothing by mouth after')} <b>${hm(m.tm.clear)}</b> — ${T('ผ่าตัดตามตาราง', 'surgery scheduled for')} <b>${hm(m.end)}</b></span></li></ol></div>
    ${m.scaled ? `<p class="fgg-note">${T('ช่วงที่สั้นถูกขยายให้อ่านได้ ความกว้างของแต่ละช่วงจึงไม่ตรงกับจำนวนชั่วโมงทั้งหมด — ให้ดูเวลาที่เขียนไว้', 'Short parts are widened so they can be read, so the widths do not all match the hours — read the times.')}</p>` : ''}`,
    { ic: 'clock', kind: 'chart', src: glp ? T('ประกาศโรงพยาบาลศิริราช 6/2569 (ผู้ใช้ GLP-1 RA) — กฎเดียวกับใบคำแนะนำของผู้ป่วย', 'Siriraj announcement 6/2569 (GLP-1 RA users) — the same rule as the patient\'s instruction sheet') : T('แนวทางงดน้ำและอาหารของราชวิทยาลัยวิสัญญีแพทย์ฯ 2564 — เวลาเดียวกับใบคำแนะนำของผู้ป่วย', 'RCAT fasting guideline 2021 — the same times as the patient\'s instruction sheet'), note: T('นับถอยหลังจากเวลาผ่าตัดตามตาราง ถ้าเวลาเปลี่ยน เวลางดเปลี่ยนตาม', 'counted back from the scheduled time; if that changes, so do these times'), cls: 'fb7-fig' });
}

/* ---------- 2. medicine calendar ---------- */
/* meds = [{ name, a (cont | holdAM | nil | hold24 | stop | reduce | bridge | discuss), d (days, for stop) }], date = day of surgery (YYYY-MM-DD) */
/* A medicine that the catalogue's own name or class labels as given less often than daily (e.g. "GLP-1 RA (weekly)"). Its "as usual"
   days are drawn as ONE band, not as a tick per day — a tick on every day could be read as a dose every day. The catalogue has no
   dosing-frequency field, so only medicines labelled this way are recognised; for every other medicine a tick means "as usual on
   this day", and the words beside the picture say "as usual", never "every day". */
const med7Per = m => { const d = m.name ? DRUG[m.name] : (m.i != null ? DRUGS[m.i] : null); return !!d && /weekly|monthly|every \d/i.test(`${d.g} ${d.c}`); };
function med7Model(meds, date) {
  const need = m => m.a === 'stop' ? Math.max(1, m.d || 1) : m.a === 'hold24' ? 1 : 0, MAXN = 8;
  const n = Math.max(1, Math.min(MAXN, Math.max(0, ...meds.map(need)) + 1)), d0 = new Date(date + 'T12:00:00');
  const days = Array.from({ length: n + 1 }, (_, i) => addDay(d0, i - n));
  const rows = meds.map(m => { const k = need(m), ask = ['reduce', 'bridge', 'discuss'].includes(m.a);
    const cells = days.map((_, i) => { const before = n - i; return ask ? 'q' : m.a === 'cont' ? 'y' : (m.a === 'holdAM' || m.a === 'nil') ? (before === 0 ? 'n' : 'y') : before <= k ? 'n' : 'y'; });
    return { ...m, cells, per: med7Per(m), early: !ask && k > n, from: k ? addDay(d0, -k) : null }; });   /* early: it stopped before the first day shown */
  return { days, rows, n };
}
const MED7 = { cw: 320, pad: 2 };
/* one strip of day cells. cells = ['y' | 'n' | 'q'], days = Date[]; head = draw weekday + date instead of marks */
function med7Strip(cells, days, o = {}) {
  const n = days.length, cw = (MED7.cw - MED7.pad * 2) / n, h = o.head ? 34 : 36, lang = o.lang || S.lang, u = 'mc' + (++FG.seq);
  const cell = (c, i) => { const x = MED7.pad + i * cw, last = i === n - 1, cx = x + cw / 2;
    if (o.head) return `${last ? `<rect x="${(x + 1).toFixed(1)}" y="1" width="${(cw - 2).toFixed(1)}" height="${h - 2}" rx="5" fill="${P7C.pri}"/>` : ''}<text x="${cx.toFixed(1)}" y="13" text-anchor="middle" class="mc7-wd${last ? ' on' : ''}">${esc(p7Day(days[i], lang, 'wd'))}</text><text x="${cx.toFixed(1)}" y="28" text-anchor="middle" class="mc7-dn${last ? ' on' : ''}">${days[i].getDate()}</text>`;
    const box = c === 'y' ? `<rect x="${(x + 1.5).toFixed(1)}" y="1.5" width="${(cw - 3).toFixed(1)}" height="${h - 3}" rx="5" fill="#fff" stroke="${P7C.ok}" stroke-width="${last ? 2.4 : 1.3}"/>`
      : c === 'n' ? `<rect x="${(x + 1.5).toFixed(1)}" y="1.5" width="${(cw - 3).toFixed(1)}" height="${h - 3}" rx="5" fill="url(#${u}h)" stroke="${P7C.bad}" stroke-width="${last ? 2.4 : 1.3}"/>`
      : `<rect x="${(x + 1.5).toFixed(1)}" y="1.5" width="${(cw - 3).toFixed(1)}" height="${h - 3}" rx="5" fill="#FBF3E2" stroke="${P7C.warn}" stroke-width="${last ? 2.4 : 1.3}" stroke-dasharray="3 2.4"/>`;
    /* no text inside the cells (the dates stand in the strip above), so a medicine's line reads the same with or without its strip */
    return `${box}${c === 'n' ? `<circle cx="${cx.toFixed(1)}" cy="${h / 2}" r="10" fill="#fff"/>` : ''}${p7Ico(c === 'y' ? 'check' : c === 'n' ? 'x' : 'help', cx - 9, h / 2 - 9, 18, c === 'y' ? P7C.ok : c === 'n' ? P7C.bad : P7C.warn, 2.2)}`; };
  /* not-daily medicine: each run of "as usual" days is one band with one tick (data-run = number of days it spans) */
  const band = (i0, i1) => { const x0 = MED7.pad + i0 * cw, x1 = MED7.pad + (i1 + 1) * cw; return `<rect class="mc7-band" data-run="${i1 - i0 + 1}" x="${(x0 + 1.5).toFixed(1)}" y="1.5" width="${(x1 - x0 - 3).toFixed(1)}" height="${h - 3}" rx="5" fill="#fff" stroke="${P7C.ok}" stroke-width="1.3"/>${p7Ico('check', (x0 + x1) / 2 - 9, h / 2 - 9, 18, P7C.ok, 2.2)}`; };
  const body = () => { if (o.head) return days.map(cell).join(''); if (!o.per) return cells.map(cell).join('');
    let out = '', i = 0; while (i < n) { if (cells[i] === 'y') { let j = i; while (j + 1 < n && cells[j + 1] === 'y') j++; out += band(i, j); i = j + 1; } else { out += cell(cells[i], i); i++; } } return out; };
  return `<svg class="mc7-s${o.head ? ' head' : ''}${o.per ? ' per' : ''}" viewBox="0 0 ${MED7.cw} ${h}" ${o.alt ? `role="img" aria-label="${esc(o.alt)}"` : 'aria-hidden="true" focusable="false"'}><defs><pattern id="${u}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#FBEAE8"/><path d="M0 0V6" stroke="${P7C.bad}" stroke-width="1.3" opacity=".5"/></pattern></defs>${body()}${o.early ? `<path d="M${MED7.pad + 1} ${h / 2} l7 -6 v12 Z" fill="${P7C.bad}" stroke="#fff" stroke-width="1"/>` : ''}</svg>`;
}
/* staff: the whole calendar as one figure. rows come from the pre-operative medicine table (same data as the summary above it) */
function med7StaffHTML(meds, c) {
  const date = c && c.c ? c.c.date : '', list = (meds || []).filter(m => m.g).map(m => { const d = DRUG[m.g], a = m.ins || (d && d.ins) || ''; return a ? { name: m.g, s: m.s || '', a, d: a === 'stop' ? ((d && d.days) || 1) : 0 } : null; }).filter(Boolean);
  if (!list.length || !date) return '';
  const M = med7Model(list, date);
  const say = r => r.a === 'cont' ? (r.per ? T('ใช้ต่อตามกำหนดเดิมของยา (ยานี้ไม่ได้ใช้ทุกวัน)', 'continued on its own schedule (not a daily medicine)') : T('ใช้ต่อตามปกติ รวมเช้าวันผ่าตัด', 'continued as usual, including the morning of surgery')) : (r.a === 'holdAM' || r.a === 'nil') ? T('งดเฉพาะเช้าวันผ่าตัด', 'not taken on the morning of surgery only') : r.a === 'hold24' ? T('งดตั้งแต่วันก่อนผ่าตัด', 'not taken from the day before surgery') : r.a === 'stop' ? `${T('หยุดตั้งแต่', 'stopped from')} ${fmtDate(ymd(r.from))} (${r.d} ${T('วัน', 'd')})` : tx(INS[r.a]);
  return fgBox(T('ปฏิทินยาก่อนผ่าตัด', 'Medicine calendar before surgery'), `<div class="mc7"><div class="mc7-r head"><span class="mc7-nm">${T('วันที่ (ช่องขวาสุด = วันผ่าตัด)', 'Date (last column = day of surgery)')}</span>${med7Strip([], M.days, { head: true })}</div>
    ${M.rows.map(r => `<div class="mc7-r"><span class="mc7-nm"><b>${esc(r.name)}</b> <span class="muted small">${esc(r.s)}</span><span class="mc7-say">${say(r)}</span></span>${med7Strip(r.cells, M.days, { alt: `${r.name}: ${say(r)}`, early: r.early, per: r.per })}</div>`).join('')}</div>
    <p class="fgg-note"><span class="mc7-key">${ico('check')}${T('ใช้ยาตามปกติ', 'taken as usual')}</span> <span class="mc7-key n">${ico('x')}${T('ไม่ใช้ยา', 'not taken')}</span> <span class="mc7-key q">${ico('help')}${T('ตามคำสั่งเฉพาะราย', 'by individual order')}</span>${M.rows.some(r => r.early) ? ` <span class="mc7-key n">◀ ${T('หยุดก่อนวันแรกที่แสดง', 'stopped before the first day shown')}</span>` : ''}${M.rows.some(r => r.per && r.cells.includes('y')) ? ` <span class="mc7-key"><i class="mc7-kb"></i>${T('แถบยาวไม่แบ่งวัน = ยาที่ไม่ได้ใช้ทุกวัน ใช้ตามกำหนดเดิม', 'one long band = a medicine that is not taken daily: it keeps its own schedule')}</span>` : ''}</p><p class="fgg-note">${T('เครื่องหมายถูกหมายถึง "ใช้ตามปกติในวันนั้น" ไม่ได้หมายถึงต้องใช้ยาทุกวัน — ระบบไม่มีข้อมูลความถี่ของยาแต่ละตัว', 'A tick means "as usual on that day", not a dose every day — the app holds no dosing frequency for each medicine')}</p>`,
    { ic: 'calendar', kind: 'chart', note: T('วันที่หยุดคำนวณจากคำสั่งของยาแต่ละรายการในตารางด้านบน และวันผ่าตัดของ case นี้', 'stop days are worked out from each medicine\'s instruction in the table above and this case\'s day of surgery'), cls: 'mc7-fig' });
}
/* instruction dialog (staff): what the patient will see, with the medicines' names */
function med7InsHTML(d) {
  if (!d.meds.length) return '';
  const M = med7Model(d.meds, d.date);
  return `<div class="mc7 mc7-ins"><p class="small"><b>${T('ปฏิทินยาที่ผู้ป่วยจะเห็น', 'Medicine calendar the patient will see')}</b></p><div class="mc7-r head">${med7Strip([], M.days, { head: true })}</div>${M.rows.map(r => `<div class="mc7-r"><span class="mc7-nm">${esc(DRUGS[r.i].g)}</span>${med7Strip(r.cells, M.days, { alt: `${DRUGS[r.i].g}: ${tx(INS[r.a])}`, early: r.early, per: r.per })}</div>`).join('')}</div>`;
}

/* ---------- 3. ERAS rail ---------- */
/* numbers are read out of the items' own English sentences, so the rail cannot say something the list does not */
function eras7RailHTML(r, c) {
  const pc = procOf(r); if (!pc || !pc.eras || !ERAS[pc.eras]) return '';
  const e = ERAS[pc.eras], skip = e.skip || [], has = (k, id) => (ERAS_COMMON[k] || []).some(x => x.id === id && !skip.includes(id)), item = (k, id) => (ERAS_COMMON[k] || []).find(x => x.id === id), cnt = k => (ERAS_COMMON[k] || []).filter(x => !(x.id && skip.includes(x.id))).length;
  const st = c && c.c ? c.c.status : '', now = ['booked', 'preop', 'ready'].includes(st) ? 'pre' : st === 'intraop' ? 'intra' : ['pacu', 'ward', 'done'].includes(st) ? 'post' : '';
  const here = `<span class="pill ok">${ico('user')}${T('ผู้ป่วยอยู่ระยะนี้', 'the patient is here')}</span>`;
  const ph = (k, name) => ({ l: name, d: `${cnt(k)} ${T('ข้อ', 'items')}${now === k ? ' ' + here : ''}`, kind: now === k ? 'on' : '' });
  const timed = [];
  if (has('pre', 'smoke')) { const m = item('pre', 'smoke').l.en.match(/≥ (\d+) weeks/); if (m) timed.push({ l: T(`≥ ${m[1]} สัปดาห์ก่อน`, `≥ ${m[1]} weeks before`), d: T('หยุดบุหรี่และสุรา', 'stop smoking and alcohol') }); }
  if (has('pre', 'fast')) { const m = item('pre', 'fast').l.en.match(/until (\d+) h.*until (\d+) h/); if (m) { timed.push({ l: T(`${m[1]} ชม. ก่อนระงับความรู้สึก`, `${m[1]} h before anesthesia`), d: T('อาหารแข็งได้ถึงเวลานี้', 'solids until then') }); timed.push({ l: T(`${m[2]} ชม. ก่อน`, `${m[2]} h before`), d: T('น้ำใสได้ถึงเวลานี้', 'clear fluids until then') }); } }
  if (has('intra', 'abx')) { const m = item('intra', 'abx').l.en.match(/within (\d+) min/); if (m) timed.push({ l: T(`ภายใน ${m[1]} นาทีก่อนลงมีด`, `within ${m[1]} min before incision`), d: T('ยาปฏิชีวนะ', 'antibiotics'), kind: 'warn' }); }
  if (has('post', 'mob')) timed.push({ l: T('วันผ่าตัด – วันแรก', 'day 0–1'), d: T('ลุกเดิน', 'mobilize'), kind: 'end' });
  return `<div class="er7"><p class="fg-h">${T('สามระยะของ pathway', 'The three phases of the pathway')}</p>${fgRail([ph('pre', T('ก่อนผ่าตัด', 'Before surgery')), ph('intra', T('ระหว่างผ่าตัด', 'During surgery')), ph('post', T('หลังผ่าตัด', 'After surgery'))], { label: T('ระยะของ ERAS', 'ERAS phases') })}
    ${timed.length > 1 ? `<p class="fg-h" style="margin-top:10px">${T('ข้อที่ผูกกับเวลา (จากรายการด้านล่าง)', 'Items tied to a time (from the lists below)')}</p>${fgRail(timed, { label: T('ข้อที่ผูกกับเวลา', 'Items tied to a time') })}` : ''}</div>`;
}
