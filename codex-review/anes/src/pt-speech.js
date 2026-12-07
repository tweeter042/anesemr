/* ===== v5 — Reading aloud with the device's own voices (Web Speech API) =====
   Uses whatever voices the phone, tablet or computer already has; nothing is installed. Burmese and Lao have no voice on
   current iPhones, iPads, Macs or most Android phones, and Khmer only on some Android phones: when the device has no voice
   for the chosen language, the listen buttons are hidden and the patient is told so in that language.
   Privacy: some browsers offer network voices (text is sent to the vendor to be spoken). A device voice is preferred, and the
   patient's own answers are read back only with a device voice — questions and choices are fixed text, answers are not. */
const SP = {
  on: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function',
  busy: false, what: '', run: 0, dead: false, keep: null, timer: null, local: false
};
const SP_RATE = 0.9;   /* a little slower than the default: easier for older listeners and for a second language */
const spNorm = s => String(s || '').replace(/_/g, '-').toLowerCase();
function spList() { try { return SP.on ? (window.speechSynthesis.getVoices() || []) : []; } catch (e) { return []; } }
/* the best voice for a patient language: exact region first (th-TH), then the language alone; a device voice before a network one */
function spVoice(lang) {
  const L = PT_LANG[lang], vs = spList(); if (!L || !vs.length) return null;
  const rank = v => (v.localService !== false ? 2 : 0) + (v.default ? 1 : 0);
  for (const code of L.tts) {
    const c = code.toLowerCase(), whole = !c.includes('-');
    const hit = vs.filter(v => { const vl = spNorm(v.lang); return whole ? vl.split('-')[0] === c && !(c === 'zh' && /hk|mo|yue/.test(vl)) : vl === c; });
    if (hit.length) return hit.sort((a, b) => rank(b) - rank(a))[0];
  }
  return null;
}
/* 'yes' a voice is listed · 'maybe' the browser speaks but has not listed its voices (yet) · 'no' nothing to speak with */
function spState(lang) { if (!SP.on || SP.dead) return 'no'; if (!spList().length) return 'maybe'; return spVoice(lang) ? 'yes' : 'no'; }
const spLocal = lang => { const v = spVoice(lang); return !!v && v.localService !== false; };

/* split long text into pieces a voice will not cut off (some engines stop after about 15 seconds) */
function spChunks(text) {
  const out = []; let s = String(text || '').replace(/\s+/g, ' ').trim();
  while (s.length > 180) {
    const head = s.slice(0, 180);
    let cut = Math.max(...['. ', '? ', '! ', '; ', '。', '？', '！', '။', '។', '၊', ', ', '、', '，'].map(m => head.lastIndexOf(m) + m.trimEnd().length));
    if (cut < 60) cut = head.lastIndexOf(' ');
    if (cut < 60) cut = 180;
    out.push(s.slice(0, cut).trim()); s = s.slice(cut).trim();
  }
  if (s) out.push(s);
  return out;
}
/* items: [{ t: text, el: id of the element to highlight while it is read }] */
function spSay(items, lang, what) {
  if (!SP.on) return;
  spStop(true);
  const synth = window.speechSynthesis, v = spVoice(lang), L = PT_LANG[lang] || PT_LANG.th;
  const list = []; items.forEach(x => spChunks(x.t).forEach(t => list.push({ t, el: x.el })));
  if (!list.length) return;
  const run = ++SP.run; let started = false;
  SP.busy = true; SP.what = what || ''; spUI();
  list.forEach((x, i) => {
    const u = new window.SpeechSynthesisUtterance(x.t);
    u.lang = v ? v.lang : L.tts[0]; if (v) u.voice = v; u.rate = SP_RATE;
    u.onstart = () => { started = true; if (run === SP.run) spMark(x.el); };
    u.onend = u.onerror = () => { if (run === SP.run && i === list.length - 1) spDone(); };
    try { synth.speak(u); } catch (e) { spDone(); }
  });
  try { if (synth.paused) synth.resume(); } catch (e) {}
  /* Chrome on a computer stops network voices after ~15 s unless nudged; Android treats pause() as stop, so not there */
  if (v && v.localService === false && !/Android/i.test(navigator.userAgent)) SP.keep = setInterval(() => { try { if (synth.speaking && !synth.paused) { synth.pause(); synth.resume(); } } catch (e) {} }, 9000);
  /* a browser that promised speech but never starts has nothing to speak with: say so instead of staying silent */
  SP.timer = setTimeout(() => { if (run === SP.run && !started && !v) { SP.dead = true; spStop(); } }, 4000);   /* with a listed voice, a slow start is left alone */
}
function spDone() { clearInterval(SP.keep); clearTimeout(SP.timer); SP.keep = SP.timer = null; SP.busy = false; SP.what = ''; spMark(null); spUI(); }
function spStop(quiet) {
  SP.run++; clearInterval(SP.keep); clearTimeout(SP.timer); SP.keep = SP.timer = null;
  if (SP.on) { try { const s = window.speechSynthesis; if (s.speaking || s.pending) s.cancel(); } catch (e) {} }
  SP.busy = false; SP.what = ''; spMark(null); if (!quiet) spUI();
}
function spMark(id) {
  document.querySelectorAll('.sp-now').forEach(e => e.classList.remove('sp-now'));
  const el = id && document.getElementById(id); if (!el) return;
  el.classList.add('sp-now');
  const r = el.getBoundingClientRect();
  if (r.bottom > window.innerHeight || r.top < 0) el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
/* updates the page in place (no redraw, so focus stays where it is) */
function spUI() {
  const root = document.querySelector('.ptapp'); if (!root || !S.plang) return;
  const st = spState(S.plang);
  root.classList.toggle('sp-no', st === 'no'); root.classList.toggle('sp-busy', SP.busy);
  document.querySelectorAll('.ptapp [data-say]').forEach(b => {
    const on = SP.busy && SP.what === b.dataset.say, all = b.dataset.say === 'all';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const ic = b.querySelector('.ptic'), lb = b.querySelector('.lbl');
    if (ic) ic.innerHTML = on ? PICON.stop : PICON.spk;
    if (lb) lb.textContent = on ? pu('stop') : pu(all ? 'listenPage' : 'listen');
  });
}
if (SP.on) {
  try { window.speechSynthesis.addEventListener('voiceschanged', () => { SP.dead = false; spUI(); }); } catch (e) { window.speechSynthesis.onvoiceschanged = () => { SP.dead = false; spUI(); }; }
  /* leaving the page or the patient system stops the voice */
  window.addEventListener('pagehide', () => spStop(true));
}

/* small inline icons for the patient pages (decorative: every button also has text) */
const PICON = {
  spk: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 9.2h3.8L12.5 5v14l-5.2-4.2H3.5z" fill="currentColor"/><path d="M15.6 8.7a4.6 4.6 0 0 1 0 6.6M18.2 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 12h17M12 3c2.8 3.2 2.8 14.8 0 18M12 3c-2.8 3.2-2.8 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.8 1.8 20.6h20.4z" fill="currentColor"/><path d="M12 9.2v5.4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.4" fill="#fff"/></svg>',
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.6 4.4 4.4L19 7.4" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
