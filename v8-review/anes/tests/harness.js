/* Test harness: opens dist/Index.html in headless Chromium. Usage:
   const { open } = require('./harness');
   (async () => { const t = await open(); const x = await t.page.evaluate(() => window.AnesEMR.kb.guessProc('Appendectomy'));
     t.check('appendix maps', x === 'appendicectomy', x); await t.done(); })();            */
const { chromium } = require('playwright');
const path = require('path');
exports.open = async (opts = {}) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: opts.viewport || { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'dist', 'Index.html') + (opts.query || ''));
  await page.waitForFunction(() => window.AnesEMR && window.AnesEMR.kb, null, { timeout: 8000 }).catch(() => errors.push('App did not start (window.AnesEMR.kb missing) — syntax/runtime error in the bundle?'));
  await page.evaluate(l => { if (window.AnesEMR) window.AnesEMR.state.lang = l; }, opts.lang || 'en').catch(() => {});
  /* v4: the app opens on the sign-in page — tests sign in as an anesthesiologist unless told otherwise (opts.user / opts.noLogin) */
  if (!opts.noLogin) await page.evaluate(u => window.AnesEMR.login(u), opts.user || 'anes01').catch(e => errors.push('LOGIN ' + e.message));
  let fails = 0, n = 0;
  const check = (name, ok, detail) => { n++; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); };
  const go = async (v, p) => { await page.evaluate(([v, p]) => window.AnesEMR.go(v, p), [v, p || {}]); await page.waitForTimeout(60); while (await page.$('#modal:not([hidden])')) { await page.keyboard.press('Escape'); await page.waitForTimeout(60); } };
  const done = async () => { check('no page errors', errors.length === 0, errors.slice(0, 5)); await browser.close(); console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0); };
  return { browser, page, check, go, done, errors };
};
