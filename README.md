# AnesEMR — anesthesia record prototype (Thai / English)

Mock-data web app for Google Apps Script. All patients are fictitious; edits live only in the browser and reset on reload.

- Script ID: 1THR9xiyLzD_oQ7LwXREuQoGSae3SeziDTNTVpVyI6aZJLKxMAMCcFufg
- Web app URL: https://script.google.com/macros/s/AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq/exec
- Deployment ID: AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq

## Redeploy new code WITHOUT changing the URL

Editor: paste the new Index.html / Code.gs, Save, then
Deploy > Manage deployments > select "v1 AnesEMR mockup" > pencil (Edit) > Version: New version > Deploy.
Never use "New deployment" — that creates a different URL.

clasp (optional):
    clasp clone 1THR9xiyLzD_oQ7LwXREuQoGSae3SeziDTNTVpVyI6aZJLKxMAMCcFufg
    # copy dist/Index.html and dist/Code.gs into the clone, then
    clasp push
    clasp deploy --deploymentId AKfycbzrIIzMm85cEhRe2oQYmEgwjTPNqkjEzf9Dq3V6Y6qM1CCX6-qo7yrdJRCHw8YQ2kwq --description "v2"

## Source layout (edit src/, then `python3 build.py` → dist/)

- src/lists.js      option lists (from HIS-Anes-VJR spec) and syringe-label colour classes
- src/core.js       state, TH/EN helpers, schema-driven form engine, events
- src/data.js       mock patients, cases, consults, APS, chronic pain
- src/schemas.js    every form: pre-op, intra-op, recovery room, post-op, consult request/reply, PAC, ward consult, APS, chronic pain
- src/chart.js      anesthesia-record style vital-sign chart (SVG)
- src/helpers.js    clinical calculators and renderers (MAP ±20%, BMI, IBW/EBV, MABL, GCS, dental chart, body map)
- src/views.js      pages
- src/app.js        shell, navigation, actions
- src/styles.css    light minimal theme
- gas/Code.gs, gas/appsscript.json
