/**
 * Anes EMR — anesthesia record prototype (Thai / English).
 * All patient data is fictitious. Records live only in the viewer's browser, with ONE exception added in v4:
 * answers to the patient questionnaire (and, since v6, the patient's follow-up after surgery) are kept here for a short time
 * so that a phone can send them to a staff screen on another device. That store is small and self-cleaning: at most 60 answers, each at most 6 KB, deleted after 24 hours.
 * Anyone who has the web app link can write to it, so it must never hold real patient data.
 *
 * Redeploy without changing the URL:
 *   Deploy > Manage deployments > (pencil) Edit > Version: "New version" > Deploy
 */
var Q_MAX = 60;               // answers kept
var Q_TTL = 24 * 3600 * 1000; // 24 hours
var Q_LEN = 6000;             // characters per answer (as sent)
var Q_BYTES = 8000;           // bytes per answer (as stored) — a stored value may not exceed 9 KB, and Thai text takes 3 bytes per character

/* v5: the 14 patient languages (th en zh es ja my ms lo km vi ru fr ko id) */
var LANGS = ['th', 'en', 'zh', 'es', 'ja', 'my', 'ms', 'lo', 'km', 'vi', 'ru', 'fr', 'ko', 'id'];

function doGet(e) {
  var p = (e && e.parameter) || {}, boot = {};
  if (/^[A-Z0-9]{4,10}$/.test(p.q || '')) boot.q = p.q;
  if (/^P\d{1,4}$/.test(p.p || '')) boot.p = p.p;
  if (p.o === '1') boot.o = 1;
  if (p.app === 'patient') boot.app = 'patient';
  if (LANGS.indexOf(p.l) >= 0) boot.l = p.l;
  /* v6: i = the patient's instruction sheet, carried in the link itself as a short code (nothing is stored);
         f = follow-up after surgery: "1" plus letters for the technique (s spinal/epidural, b nerve block, g airway device) */
  if (/^1[0-9a-z]{9,57}$/.test(p.i || '')) boot.i = p.i;
  if (/^1[sbg]{0,3}$/.test(p.f || '')) boot.f = p.f;
  /* v10: c = chronic pain questionnaire answered by the patient: "1o" outpatient, "1i" inpatient */
  if (/^1[oi]$/.test(p.c || '')) boot.c = p.c;
  var html = HtmlService.createHtmlOutputFromFile('Index').getContent()
    .replace('/*__BOOT__*/', 'window.__BOOT__=' + JSON.stringify(boot) + ';');
  return HtmlService.createHtmlOutput(html)
    .setTitle('Anes EMR')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ---------- questionnaire store (called from the page with google.script.run) ---------- */

/** Save one questionnaire. Input: JSON string { code, pid, ods, lang, via, ans }. Returns { ok, at } or { ok:false, err }. */
function qPut(json) {
  if (typeof json !== 'string' || json.length > Q_LEN) return { ok: false, err: 'size' };
  var r;
  try { r = JSON.parse(json); } catch (err) { return { ok: false, err: 'json' }; }
  if (!r || !/^[A-Z0-9]{4,10}$/.test(r.code || '') || !/^P\d{1,4}$/.test(r.pid || '') || !r.ans || typeof r.ans !== 'object') return { ok: false, err: 'shape' };
  var rec = { code: r.code, pid: r.pid, at: new Date().toISOString(), ods: r.ods ? 1 : 0, lang: LANGS.indexOf(r.lang) >= 0 ? r.lang : 'th', via: r.via === 'kiosk' ? 'kiosk' : 'phone', ans: cleanAns_(r.ans) };
  if (r.kind === 'fu') rec.kind = 'fu';   // v6: follow-up after surgery (same store, same limits)
  if (r.kind === 'cp') { rec.kind = 'cp'; rec.set = r.set === 'i' ? 'i' : 'o'; }   // v10: chronic pain questionnaire (same store, same limits)
  var body = JSON.stringify(rec);
  if (bytes_(body) > Q_BYTES) return { ok: false, err: 'size' };
  var lock = LockService.getScriptLock();
  try { lock.waitLock(8000); } catch (err) { return { ok: false, err: 'busy' }; }
  try {
    var sp = PropertiesService.getScriptProperties(), now = Date.now(), keep = [], drop = [];
    readIndex_(sp).forEach(function (x) { (x[0] !== rec.code && now - new Date(x[2]).getTime() < Q_TTL ? keep : drop).push(x); });
    keep.push([rec.code, rec.pid, rec.at]);
    while (keep.length > Q_MAX) drop.push(keep.shift());
    drop.forEach(function (x) { if (x[0] !== rec.code) sp.deleteProperty('q_' + x[0]); });
    sp.setProperty('q_' + rec.code, body);
    writeIndex_(sp, keep);
  } catch (err) {
    return { ok: false, err: 'store' };   // e.g. the storage quota — the page tells the patient to try again
  } finally { lock.releaseLock(); }
  return { ok: true, at: rec.at };
}

/** List what is in the store: [[code, pid, at], ...] (no answers). */
function qList() {
  var now = Date.now();
  return readIndex_(null).filter(function (x) { return now - new Date(x[2]).getTime() < Q_TTL; });
}

/** Fetch up to 12 questionnaires by code. */
function qGet(codes) {
  if (!Array.isArray(codes)) return [];
  var sp = PropertiesService.getScriptProperties(), now = Date.now(), out = [];
  codes.slice(0, 12).forEach(function (c) {
    if (!/^[A-Z0-9]{4,10}$/.test(c || '')) return;
    var s = sp.getProperty('q_' + c);
    if (!s) return;
    try { var r = JSON.parse(s); if (now - new Date(r.at).getTime() < Q_TTL) out.push(r); } catch (err) {}
  });
  return out;
}

/* ---------- private helpers (names ending in _ cannot be called from the page) ---------- */
/** Length in bytes when stored (UTF-8). Text that cannot be encoded counts as too long. */
function bytes_(s) {
  try { return encodeURIComponent(s).replace(/%[0-9A-Fa-f]{2}/g, 'x').length; } catch (err) { return Infinity; }
}
function readIndex_(sp) {
  var s;
  if (sp) s = sp.getProperty('q_idx') || '[]';   // writer: always the stored copy
  else {                                         // readers: cached copy, so that polling does not spend the properties quota
    var cache = CacheService.getScriptCache();
    s = cache.get('q_idx');
    if (s == null) { s = PropertiesService.getScriptProperties().getProperty('q_idx') || '[]'; cache.put('q_idx', s, 21600); }
  }
  try { var a = JSON.parse(s); return Array.isArray(a) ? a : []; } catch (err) { return []; }
}
function writeIndex_(sp, idx) {
  var s = JSON.stringify(idx);
  sp.setProperty('q_idx', s);
  CacheService.getScriptCache().put('q_idx', s, 21600);
}
/** Keep only short, plain values under simple keys: text, numbers, true/false, lists of short text, and one level of numbers (the activity score). */
function cleanAns_(a) {
  var out = {}, n = 0;
  Object.keys(a).forEach(function (k) {
    if (n >= 80 || !/^[A-Za-z][A-Za-z0-9_]{0,15}$/.test(k)) return;
    var v = a[k];
    if (typeof v === 'string') out[k] = v.slice(0, 300);
    else if (typeof v === 'number' && isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
    else if (Array.isArray(v)) out[k] = v.filter(function (x) { return typeof x === 'string'; }).slice(0, 20).map(function (x) { return x.slice(0, 40); });
    else if (v && typeof v === 'object') {
      var o = {}, m = 0;
      Object.keys(v).forEach(function (kk) { if (m < 20 && /^[A-Za-z][A-Za-z0-9_]{0,7}$/.test(kk) && typeof v[kk] === 'number' && isFinite(v[kk])) { o[kk] = v[kk]; m++; } });
      out[k] = o;
    } else return;
    n++;
  });
  return out;
}
/** Empties the questionnaire store. Private on purpose (the page cannot call it): to run it by hand, remove the trailing underscore in the editor, run it, then put the underscore back. */
function clearQuestionnaireStore_() {
  var sp = PropertiesService.getScriptProperties();
  Object.keys(sp.getProperties()).forEach(function (k) { if (k.indexOf('q_') === 0) sp.deleteProperty(k); });
  CacheService.getScriptCache().remove('q_idx');
}
