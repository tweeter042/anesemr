import pathlib, shutil
root = pathlib.Path(__file__).parent
src, dist = root/'src', root/'dist'
order = ['lists.js','core.js','icons.js','kb-asa.js','kb-tech.js','kb-comp.js','kb-drugs.js','kb-procs.js','kb-eras.js','kb-prospect.js','kb-inv.js','kb-airway.js','pics7.js','regfigs7.js','data.js','data2.js',
         'schemas-base.js','schemas-cv.js','schemas-inv.js','schemas-prep.js','schemas.js','chart.js','helpers.js','helpers2.js','helpers-cv.js','helpers-inv.js','charts6.js','simimg.js','figs7.js','results.js','changelog.js','views.js',
         'screening.js','flags.js','pt-i18n.js','i18n/pt-zh.js','i18n/pt-es.js','i18n/pt-ja.js','i18n/pt-my.js','i18n/pt-ms.js','i18n/pt-lo.js','i18n/pt-km.js','i18n/pt-vi.js','i18n/pt-ru.js','i18n/pt-fr.js','i18n/pt-ko.js','i18n/pt-id.js', 'i18n/pt6-zh.js', 'i18n/pt6-es.js', 'i18n/pt6-ja.js', 'i18n/pt6-my.js', 'i18n/pt6-ms.js', 'i18n/pt6-lo.js', 'i18n/pt6-km.js', 'i18n/pt6-vi.js', 'i18n/pt6-ru.js', 'i18n/pt6-fr.js', 'i18n/pt6-ko.js', 'i18n/pt6-id.js',
         'store.js','pt-speech.js','users.js','consultflow.js','worklists.js','patient.js','pqic8.js','pt-ins.js','prepfigs7.js','pt-fu.js','data3.js','results-ui.js','blood.js','alerts.js','quality.js','readiness.js','logbook.js','crisis.js','crfigs7.js','riskfigs7.js','painfigs7.js','orfigs7.js','qfigs7.js','v6nav.js', 'v7nav.js','adv8.js','app.js']
js = '\n'.join(f'/* ---- {f} ---- */\n' + (src/f).read_text() for f in order)
js = "(function(){'use strict';\n" + js + "\n})();"
css = (src/'styles.css').read_text()
html = (src/'index.template.html').read_text().replace('/*CSS*/', css).replace('/*JS*/', js)
assert '</script>' not in js
# a syntax error anywhere would stop the whole app from starting: check the bundle before writing it
import subprocess, tempfile, os
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t: t.write(js)
r = subprocess.run(['node', '--check', t.name], capture_output=True, text=True); os.unlink(t.name)
if r.returncode: raise SystemExit('SYNTAX ERROR in the bundle:\n' + r.stderr[:1500])
(dist/'Index.html').write_text(html)
for f in ['Code.gs','appsscript.json']: shutil.copy(root/'gas'/f, dist/f)
print('Index.html', len(html.encode())//1024, 'KB')
