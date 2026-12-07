/* ===== v8 — More pictures in the patient questionnaire =====
   Each part of the questionnaire, many questions and the answers that name a condition, medicine or habit get a line picture.
   WCAG: every picture sits beside its words and is hidden from screen readers (aria-hidden) — the words carry the meaning, so the
   reading-aloud text, the accessible names and the 14 translations are unchanged; the pictures use the text colour (contrast as the text)
   and never colour alone. New icons are drawn for this app in the same 20 × 20, 1.6-stroke style as icons.js. */
Object.assign(ICON, {
  kidney: '<path d="M9 3.5C5.8 3.2 3.5 5.8 3.5 9.6c0 3.9 2.2 6.9 5 6.9 2.1 0 2.8-1.6 2.1-3.1-.6-1.3-1.6-1.9-1.6-3.3S10 8 10.5 6.6C11 5 10.6 3.6 9 3.5zM11 10.2h3.2l2.3 3.3"/>',
  liver: '<path d="M3 7.5c3.5-2.5 9.5-3.4 14-2.3-.8 5.4-5 9.7-10.2 10.3C4.6 13.5 3 10.6 3 7.5zM9 6l1.2 4"/>',
  brain: '<path d="M10 4.2v12M10 4.6C9.2 3.6 7.9 3.2 6.7 3.6 5.4 4 4.6 5.3 4.8 6.6 3.5 7.1 2.8 8.6 3.3 10c-.8 1-.7 2.6.3 3.5.1 1.6 1.5 2.8 3.1 2.7.9.6 2.2.6 3.3 0M10 4.6c.8-1 2.1-1.4 3.3-1 1.3.4 2.1 1.7 1.9 3 1.3.5 2 2 1.5 3.4.8 1 .7 2.6-.3 3.5-.1 1.6-1.5 2.8-3.1 2.7-.9.6-2.2.6-3.3 0M6.5 8.5c1 0 1.8.6 2 1.5M13.5 8.5c-1 0-1.8.6-2 1.5"/>',
  thyroid: '<path d="M10 6.5v8M10 9.5C9.2 6.6 6.8 5.2 5 6.2c-1.9 1.1-1.5 5.3.6 6.9 1.8 1.4 4.4.6 4.4-1.8M10 9.5c.8-2.9 3.2-4.3 5-3.3 1.9 1.1 1.5 5.3-.6 6.9-1.8 1.4-4.4.6-4.4-1.8"/>',
  tooth: '<path d="M6.3 3.2c-2 0-3.3 1.6-3.3 3.8 0 2.9 1.4 3.9 1.9 6.7.4 2.3.9 3.3 1.6 3.3s1.2-1.2 1.5-3c.3-1.6.8-2.6 2-2.6s1.7 1 2 2.6c.3 1.8.8 3 1.5 3s1.2-1 1.6-3.3c.5-2.8 1.9-3.8 1.9-6.7 0-2.2-1.3-3.8-3.3-3.8-1.5 0-2.3.9-3.7.9S7.8 3.2 6.3 3.2z"/>',
  moon: '<path d="M15.5 12.6A6.3 6.3 0 0 1 7.4 4.5a6.3 6.3 0 1 0 8.1 8.1z"/>',
  cig: '<path d="M2.5 11.5h11.5v3H2.5zM15.5 11.5v3M17.5 11.5v3M14.3 8.8c0-1.8 1.8-1.8 1.8-3.6M16.6 8.8c0-1.8 1.8-1.8 1.8-3.6"/>',
  leaf: '<path d="M4 16.2C4 9 8.6 4.6 16.3 3.8c0 7.6-4.4 12.4-12.3 12.4zM4 16.2l6.8-6.8"/>',
  bottle: '<path d="M8 2.6h4M8.6 2.6v3.8L6.2 9v8.4h7.6V9l-2.4-2.6V2.6M6.2 12h7.6"/>',
  ribbon: '<path d="M10 2.8a2.9 2.9 0 0 0-2.9 2.9c0 1.9 2.9 5 2.9 5s2.9-3.1 2.9-5A2.9 2.9 0 0 0 10 2.8zM8.4 9.2 5 17l2.5-.9 1 2.4L10.5 12M11.6 9.2 15 17l-2.5-.9-1 2.4L9.5 12"/>',
  stairs: '<path d="M2.5 17h4v-4h4V9h4V5h3"/>',
  arm: '<path d="M3.5 15.5c.6-3.5 2.3-5.4 4.4-6.4l.8-3.4c.3-1.1 1.4-1.7 2.5-1.4l1.2.3-1.3 3.6c2.4.6 4.4 2.7 4.4 5.3 0 2.2-1.8 3.5-4.6 3.5H5.2c-1 0-1.8-.7-1.7-1.5z"/>'
});
const PQ8_SEC = { gen: 'user', dz: 'clipok', cv: 'stairs', air: 'lungs', med: 'pill', anes: 'mask', oth: 'info', ods: 'home', end: 'chat' };
const PQ8_Q = { who: 'users', bw: 'scale', ht: 'scale', htCtl: 'pulse', dmTx: 'drop', dmCtl: 'drop', hrt: 'heart', hrtWhen: 'calendar', strokeWhen: 'calendar', lungEx: 'lungs', homeO2: 'lungs', dialysis: 'kidney', thyCtl: 'thyroid', szWhen: 'calendar', admit6: 'bed',
  cp: 'heart', sob: 'lungs', syn: 'alert', adl: 'user', stairs: 'stairs', dasi: 'pulse', uri: 'thermo', smoke: 'cig', snore: 'moon', tired: 'moon', apnea: 'moon', cpap: 'mask',
  medGrp: 'pill', herbTxt: 'leaf', medsTxt: 'pill', allergy: 'alert', allergyTxt: 'alert', prevAnes: 'mask', anesProb: 'mask', famAnes: 'users', neck: 'user', teeth: 'tooth',
  preg: 'user', bleed: 'drop', reflux: 'bowl', alcohol: 'bottle', subs: 'leaf', care24: 'users', phone: 'call', near: 'home', ask: 'chat', dz: 'clipok', dzOther: 'edit' };
const PQ8_O = {
  dz: { ht: 'pulse', dm: 'drop', heart: 'heart', stroke: 'brain', asthma: 'lungs', copd: 'lungs', kidney: 'kidney', liver: 'liver', thyroid: 'thyroid', blood: 'vial', seizure: 'bolt', muscle: 'arm', cancer: 'ribbon', psych: 'chat', other: 'plus', None: 'check' },
  dmTx: { diet: 'meal', pills: 'pill', insulin: 'syringe' },
  medGrp: { anticoag: 'drop', antiplt: 'drop', glp1: 'syringe', sglt2: 'pill', steroid: 'pill', opioid: 'pill', sedative: 'moon', herb: 'leaf', unk: 'help', None: 'check' },
  smoke: { never: 'check', ex: 'history', current: 'cig' },
  anesProb: { ponv: 'drop', diffAirway: 'airway', slowWake: 'clock', mh: 'flame', allergyAnes: 'alert', other: 'plus', None: 'check' },
  teeth: { loose: 'tooth', denture: 'tooth', crown: 'tooth', None: 'check' },
  alcohol: { none: 'check', some: 'bottle', daily: 'bottle' },
  subs: { kratom: 'leaf', cannabis: 'leaf', other: 'pill', None: 'check' },
  who: { self: 'user', proxy: 'users' }
};
const pq8Ic = (k, cls) => k && ICON[k] ? `<span class="${cls}" aria-hidden="true">${ico(k)}</span>` : '';
const pq8QIc = qk => pq8Ic(PQ8_Q[qk], 'pq-qic');
const pq8OIc = (qk, v) => pq8Ic((PQ8_O[qk] || {})[v], 'pq-oic');
const pq8SIc = sid => pq8Ic(PQ8_SEC[sid], 'pq-sic');
