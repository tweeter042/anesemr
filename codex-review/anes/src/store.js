/* ===== v4 — Boot parameters, shared questionnaire store (cross-device) and QR code =====
   Only patient questionnaire answers leave the browser. On Google Apps Script they go through google.script.run to a small
   bounded store (see gas/Code.gs: 60 answers, 24 h). Opened as a local file (tests), the same calls use localStorage instead. */
const APP_URL = 'https://script.google.com/macros/s/AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq/exec';
const GAS = (typeof google !== 'undefined' && google.script && google.script.run) ? google.script : null;
function parseQS(s) { const o = {}; String(s || '').replace(/^[?#]/, '').split('&').forEach(kv => { const i = kv.indexOf('='); if (i > 0) { try { o[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} } }); return o; }
function cleanBoot(b) { const o = {}; if (b && /^[A-Z0-9]{4,10}$/.test(b.q || '')) o.q = b.q; if (b && /^P\d{1,4}$/.test(b.p || '')) o.p = b.p; if (b && (b.o === 1 || b.o === '1')) o.o = 1; if (b && b.app === 'patient') o.app = 'patient'; if (b && PT_CODES.includes(b.l)) o.l = b.l;
  /* v6: i = instruction sheet (the sheet itself, as a short code) · f = follow-up after surgery (1 + technique letters) */
  if (b && /^1[0-9a-z]{9,57}$/.test(b.i || '')) o.i = b.i; if (b && /^1[sbg]{0,3}$/.test(b.f || '')) o.f = b.f; return o; }
let BOOT = cleanBoot(window.__BOOT__ || parseQS(location.search));
const baseURL = () => GAS ? APP_URL : location.href.split(/[?#]/)[0];
/* 'patient' = the separate patient questionnaire system; 'staff' = everything else */
let MODE = (BOOT.q || BOOT.i || BOOT.app === 'patient') ? 'patient' : 'staff';

const gasCall = (fn, ...args) => new Promise((res, rej) => { try { GAS.run.withSuccessHandler(res).withFailureHandler(e => rej(e))[fn](...args); } catch (e) { rej(e); } });
const QS_KEY = 'anesemr.qstore', QS_TTL = 24 * 3600e3;
function qsRead() { try { const all = JSON.parse(localStorage.getItem(QS_KEY) || '{}'), now = Date.now(); Object.keys(all).forEach(k => { if (now - new Date(all[k].at).getTime() > QS_TTL) delete all[k]; }); return all; } catch (e) { return {}; } }
const STORE = {
  mode: GAS ? 'server' : 'local',
  put(rec) {
    if (GAS) return gasCall('qPut', JSON.stringify(rec)).then(r => (r && r.ok) ? r : Promise.reject(new Error((r && r.err) || 'store')));
    try { const all = qsRead(), at = new Date().toISOString(); all[rec.code] = { ...rec, at }; localStorage.setItem(QS_KEY, JSON.stringify(all)); return Promise.resolve({ ok: true, at }); } catch (e) { return Promise.reject(e); }
  },
  list() { return GAS ? gasCall('qList') : Promise.resolve(Object.values(qsRead()).map(r => [r.code, r.pid, r.at])); },
  get(codes) { if (GAS) return gasCall('qGet', codes); const all = qsRead(); return Promise.resolve(codes.map(c => all[c]).filter(Boolean)); }
};

/* ---- staff side: merge answers into db.pq (latest answer per patient wins) ---- */
const SYNC = { seen: {}, busy: false, last: null, err: null, watch: null, n: 0 };
const isoLocal = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${ymd(d)} ${hm(d)}`; };
function pqMerge(rec) {
  if (!rec || !S.db || !S.db.P[rec.pid] || typeof rec.ans !== 'object' || rec.kind === 'fu') return false;
  const cur = S.db.pq[rec.pid];
  if (cur && cur.iso && cur.iso >= rec.at) return false;
  S.db.pq[rec.pid] = { pid: rec.pid, code: rec.code, iso: rec.at, at: isoLocal(rec.at), by: 'patient', via: rec.via === 'kiosk' ? 'kiosk' : 'phone', lang: ptLangOk(rec.lang) ? rec.lang : 'th', ods: !!rec.ods, ans: rec.ans };
  return true;
}
/* v5: the QR dialog for this patient closes itself whenever the answer arrives (watch or list poll, however late);
   another open dialog is left alone and the page is redrawn when it closes */
function onPqArrived(rec) {
  const p = S.db.P[rec.pid], lg = PT_LANG[rec.lang] || PT_LANG.th; SYNC.n++;
  if (typeof addLog === 'function') addLog('pq', L(`ได้รับแบบสอบถามที่ผู้ป่วยตอบเอง: ${ptName(p)} (HN ${p.hn}) ภาษา${lg.th}`, `Patient questionnaire received: ${ptName(p)} (HN ${p.hn}) in ${lg.en}`));
  if (MODE !== 'staff') return;   /* a clinic device lent to a patient shows nothing from the staff side */
  toast(T(`ได้รับแบบสอบถามจากผู้ป่วย: ${ptName(p)}`, `Questionnaire received: ${ptName(p)}`), 'ok');
  if (SYNC.watch && SYNC.watch.pid === rec.pid) stopWatch();
  if (!$('#modal').hidden && $(`#modal [data-qr-pid="${rec.pid}"]`)) closeModal();
  if (!S.user) return;
  const ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
  if (!$('#modal').hidden || typing) { S.pendingRender = !$('#modal').hidden; return; }
  S.keepScroll = true; render();
}
async function pqSync() {
  if (SYNC.busy || !S.db) return 0;
  SYNC.busy = true; let n = 0;
  try {
    const idx = (await STORE.list()) || [];
    const need = idx.filter(x => SYNC.seen[x[0]] !== x[2] && S.db.P[x[1]]).map(x => x[0]).slice(-12);
    if (need.length) ((await STORE.get(need)) || []).forEach(r => { SYNC.seen[r.code] = r.at; if (r.kind === 'fu') { if (fuMerge(r)) { n++; onFuArrived(r); } } else if (pqMerge(r)) { n++; onPqArrived(r); } });
    SYNC.last = nowHM(); SYNC.err = null;
  } catch (e) { SYNC.err = String((e && e.message) || e); }
  SYNC.busy = false;
  return n;
}
function stopWatch() { if (SYNC.watch) { clearInterval(SYNC.watch.t); SYNC.watch = null; } }
/* While the QR dialog is open: every 4 s for the first 5 minutes, then every 20 s up to 30 minutes (v4 stopped at 5 minutes) */
const WATCH_FAST = 4000, WATCH_SLOW = 20000, WATCH_FAST_FOR = 5 * 60e3, WATCH_MAX = 30 * 60e3;
function startWatch(pid, code) {
  stopWatch();
  const t0 = Date.now(); let last = 0;
  const tick = async () => {
    const w = SYNC.watch; if (!w || w.busy) return;
    const age = Date.now() - t0;
    if (age > WATCH_MAX || !$(`#modal:not([hidden]) [data-qr-pid="${pid}"]`)) { stopWatch(); return; }
    if (age > WATCH_FAST_FOR && Date.now() - last < WATCH_SLOW) return;
    last = Date.now(); w.busy = true;
    try { const r = ((await STORE.get([code])) || [])[0]; if (r && SYNC.watch) { SYNC.seen[r.code] = r.at; if (pqMerge(r)) onPqArrived(r); else stopWatch(); } } catch (e) { SYNC.err = String((e && e.message) || e); }
    if (SYNC.watch) SYNC.watch.busy = false;
  };
  SYNC.watch = { pid, code, t: setInterval(tick, WATCH_FAST), busy: false };
}
const PQ_POLL_VIEWS = ['preOpd', 'preIpd', 'pacItem', 'consult', 'consultNew', 'surgHome', 'systems', 'pac'];
setInterval(() => { if (S.user && S.db && typeof MODE !== 'undefined' && MODE === 'staff' && document.visibilityState === 'visible' && PQ_POLL_VIEWS.includes(S.route.v)) pqSync(); }, 45000);

const pqCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)]; return s; };
const pqLink = (pid, code, ods, lang) => `${baseURL()}?q=${code}&p=${pid}${ods ? '&o=1' : ''}${ptLangOk(lang) ? '&l=' + lang : ''}`;

/* =====================================================================
   QR code (model 2, byte mode, error correction level L, versions 1–10)
   ===================================================================== */
const QR_VER = [null, [26, 7, 1, 19, 0, 0], [44, 10, 1, 34, 0, 0], [70, 15, 1, 55, 0, 0], [100, 20, 1, 80, 0, 0], [134, 26, 1, 108, 0, 0], [172, 18, 2, 68, 0, 0], [196, 20, 2, 78, 0, 0], [242, 24, 2, 97, 0, 0], [292, 30, 2, 116, 0, 0], [346, 18, 2, 68, 2, 69]];
const QR_ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const QR_EXP = new Uint8Array(512), QR_LOG = new Uint8Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { QR_EXP[i] = x; QR_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11D; } for (let i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255]; })();
const qrMul = (a, b) => a && b ? QR_EXP[QR_LOG[a] + QR_LOG[b]] : 0;
function qrEC(data, n) {
  let gen = [1];
  for (let i = 0; i < n; i++) { const next = new Array(gen.length + 1).fill(0); gen.forEach((c, j) => { next[j] ^= c; next[j + 1] ^= qrMul(c, QR_EXP[i]); }); gen = next; }
  const rem = new Array(n).fill(0);
  data.forEach(b => { const f = b ^ rem.shift(); rem.push(0); for (let j = 0; j < n; j++) rem[j] ^= qrMul(gen[j + 1], f); });
  return rem;
}
function qrMatrix(text) {
  const bytes = [...new TextEncoder().encode(text)];
  let ver = 0;
  for (let v = 1; v <= 10; v++) { const d = QR_VER[v], cap = d[2] * d[3] + d[4] * d[5]; if (bytes.length + (v < 10 ? 2 : 3) <= cap) { ver = v; break; } }
  if (!ver) return null;
  const [total, ecLen, n1, d1, n2, d2] = QR_VER[ver], dataLen = n1 * d1 + n2 * d2;
  /* bit stream */
  const bits = [], put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
  put(0, Math.min(4, dataLen * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xEC; data.length < dataLen; pad ^= 0xEC ^ 0x11) data.push(pad);
  /* blocks + interleave */
  const blocks = []; let off = 0;
  for (let i = 0; i < n1 + n2; i++) { const len = i < n1 ? d1 : d2, d = data.slice(off, off + len); off += len; blocks.push({ d, e: qrEC(d, ecLen) }); }
  const cw = [];
  for (let i = 0; i < Math.max(d1, d2); i++) blocks.forEach(b => { if (i < b.d.length) cw.push(b.d[i]); });
  for (let i = 0; i < ecLen; i++) blocks.forEach(b => cw.push(b.e[i]));
  if (cw.length !== total) return null;
  /* function patterns */
  const size = 17 + 4 * ver, M = Array.from({ length: size }, () => new Array(size).fill(false)), F = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < size && y < size) { M[y][x] = !!v; F[y][x] = true; } };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); } };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const al = QR_ALIGN[ver];
  al.forEach((cy, i) => al.forEach((cx, j) => { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const bit = (v, i) => ((v >>> i) & 1) !== 0;
  const drawFormat = mask => {
    const d = (1 << 3) | mask; let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const b = ((d << 10) | rem) ^ 0x5412;
    for (let i = 0; i <= 5; i++) set(8, i, bit(b, i));
    set(8, 7, bit(b, 6)); set(8, 8, bit(b, 7)); set(7, 8, bit(b, 8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(b, i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(b, i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(b, i));
    set(8, size - 8, true);
  };
  drawFormat(0);
  if (ver >= 7) { let rem = ver; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25); const b = (ver << 12) | rem; for (let i = 0; i < 18; i++) { const a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit(b, i)); set(c, a, bit(b, i)); } }
  /* data */
  let k = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
      if (!F[y][x] && k < cw.length * 8) { M[y][x] = bit(cw[k >>> 3], 7 - (k & 7)); k++; }
    }
  }
  /* masks */
  const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const apply = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && MASK[m](x, y)) M[y][x] = !M[y][x]; };
  const penalty = () => {
    let p = 0, dark = 0;
    const line = get => { for (let a = 0; a < size; a++) { let run = 1, s = ''; for (let b = 0; b < size; b++) { const v = get(a, b); s += v ? '1' : '0'; if (b && v === get(a, b - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } for (const pat of ['10111010000', '00001011101']) { let i = -1; while ((i = s.indexOf(pat, i + 1)) >= 0) p += 40; } } };
    line((a, b) => M[a][b]); line((a, b) => M[b][a]);
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const v = M[y][x]; if (v === M[y][x + 1] && v === M[y + 1][x] && v === M[y + 1][x + 1]) p += 3; }
    M.forEach(r => r.forEach(v => { if (v) dark++; }));
    return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
  };
  let best = 0, bestP = Infinity;
  for (let m = 0; m < 8; m++) { apply(m); drawFormat(m); const p = penalty(); if (p < bestP) { bestP = p; best = m; } apply(m); }
  apply(best); drawFormat(best);
  return { size, ver, mask: best, m: M };
}
function qrSVG(text, px = 220) {
  const q = qrMatrix(text);
  if (!q) return `<p class="bad-t">${T('ข้อความยาวเกินกว่าจะสร้าง QR ได้', 'Text too long for a QR code')}</p>`;
  const n = q.size + 8; let d = '';
  q.m.forEach((row, y) => row.forEach((v, x) => { if (v) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" width="${px}" height="${px}" role="img" aria-label="QR code" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
