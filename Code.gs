/**
 * AnesEMR — anesthesia record prototype (Thai / English).
 * All patient data is fictitious and lives only in the viewer's browser.
 *
 * Redeploy without changing the URL:
 *   Deploy > Manage deployments > (pencil) Edit > Version: "New version" > Deploy
 */
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('AnesEMR — ต้นแบบเวชระเบียนวิสัญญี')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
