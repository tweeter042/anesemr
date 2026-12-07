/* v4 — users, levels, sign-in, system chooser, administration. */
const { open } = require('./harness');
(async () => {
  const t = await open({ lang: 'th', noLogin: true });
  const { page, check: ck } = t;
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const login = u => ev(x => window.AnesEMR.login(x), u);
  const st = () => ev(() => { const S = window.AnesEMR.state; return { user: S.user ? S.user.u : null, role: S.role, sys: S.sys, route: S.route.v, tiles: document.querySelectorAll('.systile').length, loginPage: !!document.querySelector('.login'), nav: !!document.querySelector('.nav') }; });
  const wait = ms => page.waitForTimeout(ms || 80);

  /* ---- sign-in page ---- */
  let s = await st();
  ck('the app opens on the sign-in page, with no staff screen behind it', s.loginPage && !s.nav && s.user === null, s);
  const users = await ev(() => window.AnesEMR.state.db.users.map(u => ({ u: u.u, level: u.level, th: u.name.th, en: u.name.en, unit: !!(u.unit.th && u.unit.en), active: u.active })));
  const by = k => users.filter(u => u.level === k);
  const LV = ['admin', 'staff', 'resident', 'cnra', 'student'];
  ck('five anesthesia levels, each with at least two accounts', LV.every(k => by(k).length >= 2), LV.map(k => k + ':' + by(k).length));
  ck('simulated users outside anesthesia: surgeons and internists', by('surgeon').length >= 2 && by('internist').length >= 2, [by('surgeon').length, by('internist').length]);
  ck('usernames are unique, lower-case, and every account has a name and unit in both languages', new Set(users.map(u => u.u)).size === users.length && users.every(u => /^[a-z0-9._-]{3,20}$/.test(u.u) && u.th && u.en && u.unit));
  const lv = await ev(() => window.AnesEMR.v4.LEVELS.map(l => [l.k, l.n || 0, l.th]));
  ck('levels are numbered 1–5 in the order the service gave', JSON.stringify(lv.slice(0, 5).map(l => [l[0], l[1]])) === JSON.stringify([['admin', 1], ['staff', 2], ['resident', 3], ['cnra', 4], ['student', 5]]) && lv[2][2] === 'แพทย์ประจำบ้านสาขาวิสัญญีวิทยา' && lv[4][2] === 'นักเรียนวิสัญญีพยาบาล', lv);
  const shown = await ev(() => [...document.querySelectorAll('.lg-grp')].map(g => g.querySelectorAll('.lg-u').length));
  ck('the sign-in page lists every sample account by level', shown.length === 7 && shown.slice(0, 5).every(n => n >= 2) && shown.reduce((a, b) => a + b, 0) === users.length, shown);
  ck('the demo password is shown and the page says sign-in is simulated', await ev(() => /demo/.test(document.querySelector('.login-card').innerText) && /จำลอง/.test(document.querySelector('.mockbar').innerText)));

  await page.fill('#li-u', 'anes01'); await page.fill('#li-pw', 'wrong'); await page.click('[data-act="login"]'); await wait();
  ck('wrong password: message, still signed out', (await ev(() => document.querySelector('#li-err').textContent)).length > 5 && (await st()).user === null);
  await page.fill('#li-u', 'nobody'); await page.fill('#li-pw', 'demo'); await page.click('[data-act="login"]'); await wait();
  ck('unknown username: message, still signed out', /ไม่พบ/.test(await ev(() => document.querySelector('#li-err').textContent)) && (await st()).user === null);
  await page.fill('#li-u', '  ANES01 '); await page.fill('#li-pw', 'demo'); await page.press('#li-pw', 'Enter'); await wait();
  s = await st();
  ck('typed sign-in (Enter key, any letter case) opens the system chooser', s.user === 'anes01' && s.route === 'systems' && s.sys === null && s.tiles === 9 && !s.loginPage, s);
  ck('the greeting shows the user and level', await ev(() => /ศิริพร/.test(document.querySelector('main h1').textContent) && /วิสัญญีแพทย์/.test(document.querySelector('.phead').innerText)));

  /* ---- system chooser ---- */
  const groups = await ev(() => [...document.querySelectorAll('.sysgrp')].map(g => [g.querySelector('h2').textContent, [...g.querySelectorAll('.systile')].map(b => b.dataset.sys)]));
  ck('systems are grouped: OR, pre-op clinic (OPD / IPD), pain clinic (acute / chronic), other, and (v6) patient data, then quality + safety + training', JSON.stringify(groups.map(g => g[1])) === JSON.stringify([['or'], ['preOpd', 'preIpd'], ['aps', 'chronic'], ['ward'], ['data'], ['qs', 'edu']]) && /Pre-op/.test(groups[1][0]) && /Pain/.test(groups[2][0]), groups);
  await page.click('.systile[data-sys="preOpd"]'); await wait();
  s = await st();
  ck('choosing a system opens it with its own menu', s.sys === 'preOpd' && s.route === 'preOpd' && await ev(() => [...document.querySelectorAll('.nav .nav-i')].map(a => a.dataset.go).join() === 'preOpd,pqList,rules,ref,proposals,changelog'), s);
  ck('the top bar shows the system, the user and a sign-out button', await ev(() => /Pre-op OPD/.test(document.querySelector('.syschip').textContent) && /ศิริพร/.test(document.querySelector('.userchip').textContent) && !!document.querySelector('.top [data-act="logout"]')));
  await page.click('.syschip'); await wait();
  ck('"switch system" returns to the chooser', (await st()).route === 'systems' && (await st()).sys === null);
  /* v6: three more systems — patient database, quality and safety, training */
  for (const [u, n] of [['res01', 9], ['na01', 9], ['sna01', 9], ['admin01', 10]]) { await login(u); s = await st(); ck(`${u}: ${n} systems to choose from`, s.tiles === n && s.route === 'systems', s); }
  await login('surg01'); s = await st();
  ck('a surgeon has one system and goes straight to it', s.sys === 'surg' && s.route === 'surgHome' && await ev(() => document.querySelector('.syschip').disabled), s);
  await login('med01'); s = await st();
  ck('an internist has one system and goes straight to it', s.sys === 'med' && s.route === 'medHome', s);

  /* ---- what each level may open ---- */
  const tryGo = async (v, p) => { await ev(([v2, p2]) => window.AnesEMR.go(v2, p2), [v, p || {}]); await wait(40); return (await st()).route; };
  await login('surg01');
  ck('a surgeon cannot open the OR, the clinic worklist or administration', (await tryGo('dash')) === 'surgHome' && (await tryGo('preOpd')) === 'surgHome' && (await tryGo('adminUsers')) === 'surgHome' && (await tryGo('case', { id: 'C1' })) === 'surgHome');
  await login('med01');
  ck('an internist cannot open the surgeon\'s or the anesthesia screens', (await tryGo('surgHome')) === 'medHome' && (await tryGo('cases')) === 'medHome');
  await login('na01');
  ck('a nurse anesthetist cannot open administration or the surgeon\'s system', (await tryGo('adminUsers')) === 'systems' && (await tryGo('surgHome')) === 'systems');
  await tryGo('consult', { id: 'PC14' }); s = await st();
  ck('opening an inpatient request switches to the IPD system', s.sys === 'preIpd' && s.route === 'consult', s);
  await tryGo('case', { id: 'C3', tab: 'preop' }); s = await st();
  ck('opening a case switches to the OR system', s.sys === 'or' && s.route === 'case', s);

  /* ---- session ---- */
  await login('na01'); await tryGo('preOpd');
  await page.reload(); await page.waitForFunction(() => window.AnesEMR && window.AnesEMR.v4); await wait(120);
  s = await st();
  ck('reloading keeps the user signed in, in the same system', s.user === 'na01' && s.sys === 'preOpd' && s.route === 'preOpd', s);
  await page.click('.top [data-act="logout"]'); await wait();
  ck('sign-out returns to the sign-in page', (await st()).loginPage && (await st()).user === null);
  await page.reload(); await page.waitForFunction(() => window.AnesEMR && window.AnesEMR.v4); await wait(120);
  ck('…and stays signed out after a reload', (await st()).loginPage);
  await ev(() => { window.AnesEMR.state.lang = 'th'; });

  /* ---- administration ---- */
  await login('admin01'); await page.click('.systile[data-sys="admin"]'); await wait();
  ck('admin: user table lists every account', await ev(() => document.querySelectorAll('#main table.tbl tbody tr').length === window.AnesEMR.state.db.users.length));
  ck('admin cannot deactivate or re-level their own account', await ev(() => { const me = window.AnesEMR.state.user.id; return document.querySelector(`[data-act="userToggle"][data-id="${me}"]`).disabled && document.querySelector(`select[data-id="${me}"]`).disabled; }));
  const addUser = async (u, n, lvl, d) => { await page.click('[data-act="userAdd"]'); await wait(); await page.fill('#nu-u', u); await page.fill('#nu-n', n); await page.selectOption('#nu-l', lvl); await page.fill('#nu-d', d || ''); await page.click('#modal .m-act .btn.pri'); await wait(); return ev(() => { const m = document.querySelector('#modal'); const e = m.hidden ? '' : document.querySelector('#nu-err').textContent; return e; }); };
  let err = await addUser('A!', 'x', 'cnra');
  ck('add user: invalid username is refused', err.length > 5, err); await page.keyboard.press('Escape'); await wait();
  err = await addUser('anes01', 'ซ้ำ', 'cnra');
  ck('add user: duplicate username is refused', /มีอยู่แล้ว/.test(err), err); await page.keyboard.press('Escape'); await wait();
  err = await addUser('na99', '', 'cnra');
  ck('add user: a name is required', err.length > 5, err); await page.keyboard.press('Escape'); await wait();
  err = await addUser('na99', 'คุณทดสอบ ระบบ (วพ.)', 'cnra', 'ห้องผ่าตัด');
  ck('add user: a valid new account appears in the table', err === '' && await ev(() => !!window.AnesEMR.state.db.users.find(u => u.u === 'na99' && u.level === 'cnra' && u.active) && [...document.querySelectorAll('#main code')].some(c => c.textContent === 'na99')));
  await ev(() => window.AnesEMR.logout()); await wait();
  await page.fill('#li-u', 'na99'); await page.fill('#li-pw', 'demo'); await page.click('[data-act="login"]'); await wait();
  s = await st();
  ck('the new account can sign in at its level', s.user === 'na99' && s.role === 'cnra' && s.tiles === 9, s);
  await login('admin01'); await tryGo('adminUsers');
  await page.selectOption('select[data-act-change="userLevel"][data-id="U-na99"]', 'student'); await wait();
  ck('admin changes a level', await ev(() => window.AnesEMR.state.db.users.find(u => u.u === 'na99').level === 'student'));
  await page.click('[data-act="userToggle"][data-id="U-na99"]'); await wait();
  const r = await login('na99');
  ck('a deactivated account cannot sign in', r.ok === false && /ระงับ/.test(r.err) && (await st()).user === 'admin01', r);
  await tryGo('adminUsers');
  await page.click('[data-act="userToggle"][data-id="U-admin02"]'); await wait();
  ck('one administrator may deactivate another…', await ev(() => window.AnesEMR.state.db.users.find(u => u.u === 'admin02').active === false));
  ck('…but the last active administrator is protected', await ev(() => document.querySelector('[data-act="userToggle"][data-id="U-admin01"]').disabled && window.AnesEMR.state.db.users.filter(u => u.level === 'admin' && u.active).length === 1));
  await page.click('[data-act="userToggle"][data-id="U-admin02"]'); await wait();
  await page.click('[data-act="userPw"][data-id="U-na01"]'); await wait();
  await tryGo('adminLog');
  const log = await ev(() => document.querySelector('#main table.tbl').innerText);
  ck('the activity log records sign-ins and user management', /na99/.test(log) && /เข้าสู่ระบบ/.test(log) && /รีเซ็ตรหัสผ่าน/.test(log) && /เปลี่ยนระดับ/.test(log), log.slice(0, 200));
  ck('the log page shows the questionnaire store status', await ev(() => /โหมดทดสอบในเครื่อง/.test(document.querySelector('#main .card').innerText)));

  /* rules */
  await tryGo('adminRules');
  ck('rules page: every rule has an editable level', await ev(() => document.querySelectorAll('select[data-act-change="ruleSet"]').length === window.AnesEMR.v4.SCR_RULES.length));
  const routeOf = id => ev(i => window.AnesEMR.v4.consultRoute(window.AnesEMR.state.db.consults.find(c => c.id === i)), id);
  const before = await routeOf('PC11');
  await page.selectOption('select[data-act-change="ruleSet"][data-id="a_airdev"]', 'off'); await wait();
  const off = await routeOf('PC11');
  ck('switching a rule off changes triage at once and marks the rule as changed', before === 'md' && off === 'na' && await ev(() => /แก้ไขแล้ว/.test(document.querySelector('select[data-id="a_airdev"]').closest('td').innerText)), [before, off]);
  await page.click('[data-act="rulesReset"]'); await wait();
  ck('"restore defaults" brings it back', (await routeOf('PC11')) === 'md' && await ev(() => Object.keys(window.AnesEMR.state.db.rules).length === 0));
  await tryGo('rules');
  ck('the read-only pathway page shows the steps, both rule tables, examples and sources', await ev(() => document.querySelectorAll('.pathway li').length === 5 && document.querySelectorAll('.rulestbl').length === 2 && document.querySelectorAll('.demo li').length === 10 && document.querySelectorAll('.srclist li').length >= 10 && !document.querySelector('select[data-act-change="ruleSet"]')));

  /* admin is read-only in clinical systems */
  await tryGo('consult', { id: 'PC7' });
  ck('admin: no reply or take buttons on a request; the reply form is read-only', await ev(() => !document.querySelector('[data-act="cfReply"],[data-act="cfAck"],[data-act="cfEscalate"]') && !!document.querySelector('[data-form="crep-PC7"].ro')));
  await tryGo('case', { id: 'C3', tab: 'preop' });
  ck('admin: the case record is read-only', await ev(() => !!document.querySelector('.form.ro') && !document.querySelector('[data-act="sign"]')));
  await tryGo('pacItem', { id: 'A10' });
  ck('admin: the clinic visit is read-only', await ev(() => !!document.querySelector('.form.ro') && !document.querySelector('[data-act="pacDone"]')));

  /* presentation examples switch account and open the screen */
  await login('anes01'); await tryGo('rules');
  await page.click('.demo [data-act="demoGo"][data-i="4"]'); await wait(120);
  s = await st();
  ck('a presentation example signs in with the right account and opens the screen', s.user === 'med01' && s.route === 'consult' && await ev(() => window.AnesEMR.state.route.p.id === 'PC9' && !!document.querySelector('[data-form="mrep-PC9"]')), s);

  /* reset demo data keeps the session */
  await login('na01'); await tryGo('preOpd');
  await ev(() => { window.AnesEMR.state.db.consults.length = 0; });
  await ev(() => document.querySelector('[data-act="reset"]').click()); await wait(); await page.click('#modal .m-act .btn.pri'); await wait(120);
  s = await st();
  ck('"reset demo data" restores the data and keeps the user signed in', s.user === 'na01' && await ev(() => window.AnesEMR.state.db.consults.length === 21 && window.AnesEMR.state.user === window.AnesEMR.state.db.users.find(u => u.u === 'na01')), s);

  /* every role opens every screen it may see, in both languages */
  for (const lang of ['th', 'en']) {
    await ev(l => { window.AnesEMR.state.lang = l; }, lang);
    let total = 0; const bad = [];
    for (const u of ['anes01', 'res01', 'na01', 'sna01', 'surg01', 'surg04', 'med02', 'admin02']) {
      await login(u);
      const info = await ev(() => { const d = window.AnesEMR.state.db; return { role: window.AnesEMR.state.role, consults: d.consults.map(c => c.id), pac: d.pac.map(x => x.id) }; });
      const routes = [['systems', {}], ['rules', {}], ['ref', {}], ['changelog', {}]];
      if (['staff', 'resident', 'cnra', 'student', 'admin'].includes(info.role)) { ['preOpd', 'preIpd'].forEach(v => ['mine', 'open', 'wait', 'done', 'all'].forEach(tab => routes.push([v, { tab }]))); routes.push(['pqList', {}], ['consults', {}], ['pac', {}], ['dash', {}], ['cases', {}], ['aps', {}], ['chronic', {}], ['ward', {}], ['consultNew', { src: 'opd' }], ['consultNew', { src: 'ipd' }]); info.pac.forEach(id => routes.push(['pacItem', { id }])); }
      if (info.role === 'surgeon') { ['todo', 'wait', 'done', 'all'].forEach(tab => routes.push(['surgHome', { tab }])); routes.push(['consultNew', { src: 'opd', new: '1' }], ['consultNew', { src: 'ipd', new: '1' }]); }
      if (info.role === 'internist') ['todo', 'done'].forEach(tab => routes.push(['medHome', { tab }]));
      if (info.role === 'admin') routes.push(['adminUsers', {}], ['adminRules', {}], ['adminLog', {}]);
      info.consults.forEach(id => routes.push(['consult', { id }]));
      for (const [v, p] of routes) { const n0 = t.errors.length; try { await t.go(v, p); } catch (e) { bad.push(`${u} ${v}${JSON.stringify(p)}: ${String(e.message).split('\n')[0]}`); } if (t.errors.length > n0) bad.push(`${u} ${v}${JSON.stringify(p)}: ${t.errors[t.errors.length - 1].slice(0, 160)}`); total++; }
    }
    ck(`[${lang}] ${total} screens across 8 accounts render without a runtime error`, bad.length === 0, bad.slice(0, 6));
  }
  await t.done();
})();
