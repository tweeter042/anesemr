/* ===== v6 — Icons =====
   One line-icon set for the whole app: 20 × 20 box, 1.6 stroke, round ends (drawn for this app, no outside library).
   Rule: an icon never stands alone — it sits beside a word, and it never carries a meaning that colour alone would. */
const ICON = {
  /* navigation and places */
  home: '<path d="M3 10.5 10 4l7 6.5V17a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1z"/>',
  list: '<path d="M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01"/>',
  chat: '<path d="M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/>',
  clip: '<path d="M7 3h6v3H7zM5 5H4v12h12V5h-1M7 10h6M7 13h4"/>',
  clipok: '<path d="M7 3h6v3H7zM5 5H4v12h12V5h-1M7 11.5l2 2 4-4.5"/>',
  bed: '<path d="M2 16V6M2 12h16v4M18 12V9a2 2 0 0 0-2-2H9v5M5.5 9.5h.01"/>',
  pulse: '<path d="M2 10h4l2-5 4 10 2-5h4"/>',
  wave: '<path d="M2 12c2-4 4-4 6 0s4 4 6 0 3-3 4-2"/>',
  book: '<path d="M4 4h5a2 2 0 0 1 2 2v11a2 2 0 0 0-2-2H4zM16 4h-5a2 2 0 0 0-2 2v11a2 2 0 0 1 2-2h5z"/>',
  clock: '<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 2"/>',
  grid: '<path d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z"/>',
  user: '<circle cx="10" cy="7" r="3.2"/><path d="M3.5 17c.8-3.2 3.3-5 6.5-5s5.7 1.8 6.5 5"/>',
  users: '<circle cx="7.5" cy="7" r="2.8"/><path d="M2 16.5c.6-2.8 2.7-4.3 5.5-4.3s4.9 1.5 5.5 4.3M13 4.6a2.6 2.6 0 0 1 0 5M15 12.6c1.6.6 2.6 1.9 3 3.9"/>',
  usercheck: '<circle cx="8" cy="7" r="3"/><path d="M2.5 16.5c.7-3 2.8-4.5 5.5-4.5 1.2 0 2.3.3 3.2.9M12.5 14.5l1.8 1.8 3.2-3.6"/>',
  shield: '<path d="M10 2.5 16 5v5c0 3.8-2.5 6.4-6 7.5-3.5-1.1-6-3.7-6-7.5V5z"/><path d="m7.5 10 1.8 1.8 3.4-3.6"/>',
  log: '<path d="M5 3h10v14H5zM8 7h4M8 10h4M8 13h2"/>',
  out: '<path d="M8 4H4v12h4M12 6l4 4-4 4M16 10H8"/>',
  qr: '<path d="M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h2v2h-2zM15 15h2v2h-2zM12 16h1M16 12h1"/>',
  steth: '<path d="M5 3v5a3.5 3.5 0 0 0 7 0V3M8.5 11.5V14a3 3 0 0 0 6 0v-1"/><circle cx="14.5" cy="11.5" r="1.5"/>',
  phone: '<rect x="6" y="2.5" width="8" height="15" rx="1.6"/><path d="M9 14.5h2"/>',
  /* results */
  flask: '<path d="M8 3h4M8.5 3v5L4.6 15a1.6 1.6 0 0 0 1.4 2.4h8a1.6 1.6 0 0 0 1.4-2.4L11.5 8V3M6.6 13h6.8"/>',
  xray: '<rect x="3" y="2.5" width="14" height="15" rx="1.4"/><path d="M10 5v9.5M7 7.2c1 .5 2 .7 3 .7s2-.2 3-.7M6.5 10c1.2.5 2.3.7 3.5.7s2.3-.2 3.5-.7M7.2 12.8c.9.4 1.8.6 2.8.6s1.9-.2 2.8-.6"/>',
  lungs: '<path d="M10 3v7M10 10c-1.2-1-2.5-1.6-3-1.6C5 8.4 3 12 3 15.2c0 1.3.9 1.8 2 1.5l2.6-.8c.9-.3 1.4-1 1.4-2V10M10 10c1.2-1 2.5-1.6 3-1.6 2 0 4 3.6 4 6.8 0 1.3-.9 1.8-2 1.5l-2.6-.8c-.9-.3-1.4-1-1.4-2"/>',
  ecg: '<rect x="2.5" y="4" width="15" height="12" rx="1.6"/><path d="M4.5 10.5h2.6l1.2-3 2 6 1.4-4.2.8 1.2h3"/>',
  heart: '<path d="M10 16.5S3.5 12.6 3.5 8.2A3.4 3.4 0 0 1 10 6.6a3.4 3.4 0 0 1 6.5 1.6c0 4.4-6.5 8.3-6.5 8.3z"/>',
  scan: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/><path d="M10 3v2M10 15v2M3 10h2M15 10h2"/>',
  probe: '<path d="M8 2.5h4v5l1.5 2.5v1.5h-7V10L8 7.5zM6.5 14.5c1 .7 2.2 1 3.5 1s2.5-.3 3.5-1M5 17c1.5.7 3.2 1 5 1s3.5-.3 5-1"/>',
  spiro: '<path d="M3 16V4M3 16h14M5 14c1.5-8 4-9 6-6s3 5 5 5"/>',
  monitor: '<rect x="2.5" y="3.5" width="15" height="10.5" rx="1.6"/><path d="M7 17h6M10 14v3M5 9h2l1.2-2.4 1.8 4.4 1.2-2h3.8"/>',
  /* blood, drugs, equipment */
  drop: '<path d="M10 2.8s5 5.2 5 9a5 5 0 0 1-10 0c0-3.8 5-9 5-9z"/>',
  bag: '<path d="M8 2.5h4M10 2.5v2M6 4.5h8a1 1 0 0 1 1 1V14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5.5a1 1 0 0 1 1-1zM8 9.5h4M10 7.5v4"/>',
  syringe: '<path d="M13 3l4 4M15 5l-1.5 1.5M12 4.5l3.5 3.5-7 7H5v-3.5zM5 15l-2.5 2.5M9.5 7.5 11 9M7.5 9.5 9 11"/>',
  vial: '<path d="M7 2.5h6V5H7zM7.5 5v2L6 8.5V16a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 14 16V8.5L12.5 7V5M6 11h8M6 14h8"/>',
  pill: '<rect x="2.6" y="7" width="14.8" height="6" rx="3" transform="rotate(-35 10 10)"/><path d="M8.3 7.5l3.4 5"/>',
  lock: '<rect x="4.5" y="9" width="11" height="8" rx="1.6"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9M10 12.5V14"/>',
  box: '<path d="M3 6.5 10 3l7 3.5v7L10 17l-7-3.5zM3 6.5 10 10l7-3.5M10 10v7"/>',
  wrench: '<path d="M12.5 3.5a4 4 0 0 0-3.8 5.3L3.5 14 6 16.5l5.2-5.2a4 4 0 0 0 5.3-3.8L14 10l-2.5-.5L11 7z"/>',
  airway: '<path d="M8.5 2.5V10L5 16M11.5 2.5V10l3.5 6M8.5 5h3M8.5 7.5h3"/>',
  mask: '<path d="M5 6.5c1.5-1.6 3.2-2.3 5-2.3s3.5.7 5 2.3v4.2c0 3-2.2 5-5 5s-5-2-5-5zM8 9.5h4M10 13.5V16M3 8.5l2-1M17 8.5l-2-1"/>',
  scalpel: '<path d="M16.5 3.5c.6 2.6-.2 4.8-2.2 6.6L12 12 9.5 9.5zM9.5 9.5l-6 6L5 17l6-6"/>',
  thermo: '<path d="M10 3a1.6 1.6 0 0 1 1.6 1.6v6.6a3 3 0 1 1-3.2 0V4.6A1.6 1.6 0 0 1 10 3zM10 8v5.5"/>',
  scale: '<path d="M4 6.5h12l1 10H3zM7 6.5a3 3 0 0 1 6 0M10 10.5l1.5-2"/>',
  /* alerts and safety */
  alert: '<path d="M10 3 2.5 16h15zM10 8v4M10 14.2h.01"/>',
  card: '<rect x="2.5" y="4.5" width="15" height="11" rx="1.6"/><circle cx="7" cy="9" r="1.6"/><path d="M4.8 13c.4-1.2 1.2-1.8 2.2-1.8s1.8.6 2.2 1.8M11.5 8.5h4M11.5 11.5h3"/>',
  bolt: '<path d="M11 2.5 4.5 11H9l-1 6.5L15.5 9H11z"/>',
  flame: '<path d="M10 17.5c-3 0-5-2-5-4.8 0-2.2 1.4-3.4 2.4-5 .4 1 .9 1.6 1.6 2C9 7 9.6 4.6 11.6 2.5c.2 2.6 3.4 4.6 3.4 9 0 3.4-2 6-5 6z"/>',
  bell: '<path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 1.5h-13zM8.5 17.5h3"/>',
  flagi: '<path d="M5 17V3.5M5 4h9l-1.8 3L14 10H5"/>',
  target: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3.6"/><path d="M10 10h.01"/>',
  /* time and people */
  timer: '<circle cx="10" cy="11" r="6"/><path d="M8.5 2.5h3M10 2.5V5M10 8v3l2 1.5M15 6l1-1"/>',
  calendar: '<rect x="3" y="4.5" width="14" height="12.5" rx="1.6"/><path d="M3 8.5h14M7 2.5V6M13 2.5V6"/>',
  history: '<path d="M3.5 10a6.5 6.5 0 1 0 2-4.7M3.5 3.5v3h3M10 6.5V10l2.5 1.5"/>',
  call: '<path d="M5.2 3h2.6L9 6.4 7.3 7.7a9 9 0 0 0 5 5l1.3-1.7L17 12.2v2.6a1.7 1.7 0 0 1-1.8 1.7A12.4 12.4 0 0 1 3.5 4.8 1.7 1.7 0 0 1 5.2 3z"/>',
  baby: '<circle cx="10" cy="7" r="3.5"/><path d="M5 17c.5-3 2.4-4.6 5-4.6s4.5 1.6 5 4.6M8.8 6.8h.01M11.2 6.8h.01"/>',
  cap: '<path d="m2 8 8-4 8 4-8 4zM5.5 9.8V13c1.2 1.2 2.7 1.8 4.5 1.8s3.3-.6 4.5-1.8V9.8M18 8v4.5"/>',
  /* charts and ideas */
  chartl: '<path d="M3 3.5v13h14M5.5 13l3.2-4 2.8 2.4L16 6"/>',
  chartb: '<path d="M3 16.5h14M5.5 16.5V10M10 16.5V5M14.5 16.5V8"/>',
  bulb: '<path d="M7.5 14.5h5M8.5 17h3M6 9a4 4 0 1 1 6.5 3.1c-.6.5-.9 1-.9 1.7v.2H8.4v-.2c0-.7-.3-1.2-.9-1.7A4 4 0 0 1 6 9z"/>',
  star: '<path d="m10 3 2.1 4.4 4.9.7-3.5 3.4.8 4.8L10 14l-4.3 2.3.8-4.8L3 8.1l4.9-.7z"/>',
  inbox: '<path d="M3 11.5 5 4h10l2 7.5V16H3zM3 11.5h4l1 2h4l1-2h4"/>',
  /* instructions for patients */
  cup: '<path d="M5 4h10l-1 12.5H6zM5.5 8.5h9"/>',
  meal: '<path d="M5 3v5a2 2 0 0 0 4 0V3M7 3v14M14 3c-1.5 1.5-2 3.5-2 5.5 0 1.2.7 2 2 2zM14 10.5V17"/>',
  bowl: '<path d="M3 9.5h14a7 7 0 0 1-14 0zM7.5 17h5M8 6.5c-.8-1 .8-1.6 0-2.8M12 6.5c-.8-1 .8-1.6 0-2.8"/>',
  car: '<path d="M4 11l1.5-4.5h9L16 11M3 11h14v4H3zM5.5 15v1.5M14.5 15v1.5M6 13h.01M14 13h.01"/>',
  /* actions */
  plus: '<path d="M10 4v12M4 10h12"/>',
  check: '<path d="m4 10.5 4 4 8-9"/>',
  x: '<path d="m5 5 10 10M15 5 5 15"/>',
  search: '<circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.8 3.8"/>',
  filter: '<path d="M3 4.5h14l-5.5 6.5v5l-3 1.5V11z"/>',
  eye: '<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.4"/>',
  edit: '<path d="M4 16h3l9-9-3-3-9 9zM12 5l3 3"/>',
  sign: '<path d="M3 16.5h14M5 13.5l1-3L13.5 3 16 5.5 8.5 13z"/>',
  trash: '<path d="M4 6h12M8 6V3.5h4V6M6 6l.7 10.5h6.6L14 6M8.5 9v5M11.5 9v5"/>',
  refresh: '<path d="M16 10a6 6 0 1 1-1.8-4.3M16 3.5v3h-3"/>',
  link: '<path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.8-2.8a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.8 2.8a3 3 0 0 0 4.2 4.2l1-1"/>',
  copy: '<rect x="7" y="7" width="9.5" height="9.5" rx="1.5"/><path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5h7.5A1.5 1.5 0 0 1 13 4v.5"/>',
  print: '<path d="M6 7V3h8v4M6 14H4.5A1.5 1.5 0 0 1 3 12.5v-4A1.5 1.5 0 0 1 4.5 7h11A1.5 1.5 0 0 1 17 8.5v4a1.5 1.5 0 0 1-1.5 1.5H14M6 11.5h8V17H6z"/>',
  send: '<path d="M17 3 2.5 9 8 11l2 5.5zM8 11l4-4"/>',
  download: '<path d="M10 3v9.5M6 9l4 4 4-4M4 16.5h12"/>',
  zoomin: '<circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.8 3.8M9 6.5v5M6.5 9h5"/>',
  zoomout: '<circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.8 3.8M6.5 9h5"/>',
  contrast: '<circle cx="10" cy="10" r="7"/><path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor"/>',
  compare: '<path d="M10 3v14M4 6h3.5v8H4zM12.5 6H16v8h-3.5z"/>',
  globe: '<circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3c2.4 2.6 2.4 11.4 0 14M10 3c-2.4 2.6-2.4 11.4 0 14"/>',
  info: '<circle cx="10" cy="10" r="7"/><path d="M10 9v4.5M10 6.5h.01"/>',
  help: '<circle cx="10" cy="10" r="7"/><path d="M7.8 8a2.3 2.3 0 0 1 4.4.8c0 1.5-2.2 1.8-2.2 3.2M10 14.3h.01"/>',
  chevr: '<path d="m7.5 4.5 5.5 5.5-5.5 5.5"/>',
  chevl: '<path d="m12.5 4.5-5.5 5.5 5.5 5.5"/>',
  chevd: '<path d="m4.5 7.5 5.5 5.5 5.5-5.5"/>',
  up: '<path d="M10 4.5 16 15H4z" fill="currentColor"/>',
  down: '<path d="M10 15.5 4 5h12z" fill="currentColor"/>',
  dot: '<circle cx="10" cy="10" r="2.2" fill="currentColor"/>'
};
const ico = (k, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 20 20" aria-hidden="true" focusable="false">${ICON[k] || ICON.dot}</svg>`;
/* a word with its icon, for buttons and labels */
const icoT = (k, text) => `${ico(k)}<span>${text}</span>`;

/* which icon goes with a page (drawn in the page header) and with a form section */
const PAGE_ICON = {
  systems: 'grid', dash: 'home', cases: 'list', case: 'clip', consults: 'chat', consult: 'chat', consultNew: 'chat', pac: 'clip', pacItem: 'clip', preOpd: 'clip', preIpd: 'bed', pqList: 'phone',
  ward: 'bed', wardItem: 'bed', wardNew: 'bed', aps: 'pulse', apsItem: 'pulse', chronic: 'wave', chronicItem: 'wave', surgHome: 'chat', medHome: 'steth',
  adminUsers: 'users', adminRules: 'shield', adminLog: 'log', rules: 'shield', ref: 'book', changelog: 'clock',
  results: 'flask', resultsPt: 'flask', blood: 'drop', alerts: 'card', followup: 'call', incidents: 'alert', indicators: 'chartl', readiness: 'clipok', cdrugs: 'lock', logbook: 'cap', crisis: 'bolt', proposals: 'bulb'
};
const SEC_ICON = {
  case: 'card', hx: 'history', med: 'pill', vs: 'pulse', aw: 'airway', exam: 'steth', ros: 'steth', inv: 'flask', prep: 'clipok', plan: 'calendar', cied: 'heart', s: 'shield',
  time: 'clock', dx: 'clip', pos: 'bed', tech: 'syringe', air: 'airway', prov: 'users', agents: 'vial', io: 'drop', comp: 'alert', note: 'edit',
  arr: 'bed', obs: 'monitor', score: 'clipok', sym: 'wave', dc: 'out', v: 'eye', pain: 'wave', sat: 'star', out: 'flagi',
  req: 'chat', op: 'scalpel', pt: 'user', q: 'help', ack: 'usercheck', ass: 'clip', rec: 'bulb', ans: 'chat', eval: 'clipok', ods: 'home', opt: 'target', edu: 'book', dec: 'flagi',
  r: 'chat', a: 'usercheck', p: 'syringe', scr: 'shield', spec: 'star', who: 'usercheck', con: 'flagi', obj: 'steth', m: 'pill'
};
