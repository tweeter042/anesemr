/* ===== Decision support: pre-operative tests ===== */
/* Source tag shown after each reason; "Local rule" = this app's own rule, no guideline behind it; sec = read only from a secondary summary */
const INV_srcTag = (src, sec) => `<span class="muted small"${sec ? ` title="${T('อ่านจากบทสรุปทุติยภูมิ ยังไม่ได้ตรวจกับเอกสารต้นฉบับ', 'Read from a secondary summary; not checked against the primary text')}"` : ''}>[${src === INV_SRC.local ? T('เกณฑ์ของระบบ', 'Local rule') : esc(src)}${sec ? T(' · แหล่งทุติยภูมิ', ' · secondary source') : ''}]</span>`;
/* ---- Tests indicated for this patient (rules and sources: invRequired in kb-inv.js) ---- */
function invReqHTML(r, c) {
  const req = invRequired(r, c), notes = req.notes || [];
  const tail = (notes.length ? `<div class="ds"><p class="ds-h">${T('ข้อสังเกตสำหรับผู้ป่วยรายนี้', 'Notes for this patient')}</p><ul class="ds-list small">${notes.map(n => `<li>${esc(n.t)} ${INV_srcTag(n.src)}</li>`).join('')}</ul></div>` : '')
    + `<p class="help">${esc(tx(INV_NOT_ROUTINE))}</p><p class="help">${esc(tx(INV_HIV_NOTE))}</p>`
    + `<p class="ref">${T('ที่มาของแต่ละข้อระบุในวงเล็บ [ ] — RCAT 2021 ระบุเฉพาะ coagulogram (ประวัติเลือดออกผิดปกติ) และ LFT (ตัวเหลือง); "เกณฑ์ของระบบ" คือเกณฑ์ที่ไม่มีแนวทางที่ตรวจสอบแล้วรองรับโดยตรง; "แหล่งทุติยภูมิ" คืออ่านจากบทสรุป ยังไม่ได้ตรวจกับเอกสารต้นฉบับ; "พิจารณา" คือคำแนะนำระดับ consider', 'The source of each reason is in [ ] — RCAT 2021 itself names only a coagulogram (bleeding history) and LFT (jaundice); "Local rule" has no checked guideline behind it; "secondary source" was read from a summary, not the primary text; "consider" is a consider-level recommendation')}</p>`;
  if (!req.length) return box('ok', T('ไม่มีการตรวจที่มีข้อบ่งชี้', 'No test is indicated'), `<p>${T('ไม่พบข้อบ่งชี้จากอายุ โรค ยา หรือชนิดการผ่าตัด — ราชวิทยาลัยวิสัญญีแพทย์ฯ 2564: ไม่ส่งตรวจเป็นกิจวัตร', 'No indication from age, disease, drugs or surgery — RCAT 2021: nothing is ordered routinely')}</p>`) + tail;
  const tTest = T('การตรวจ', 'Test'), tInd = T('ข้อบ่งชี้ [ที่มา]', 'Indication [source]'), tSt = T('สถานะ', 'Status');
  const day = x => x.at ? ` <span class="muted small">${fmtDate(x.at)}</span>` : '';
  const status = x => x.have ? `<span class="pill ok">${T('มีผลแล้ว', 'Available')}</span>${day(x)}`
    : x.old ? `<span class="pill warn">${T('ผลเก่า — ตรวจซ้ำ?', 'Outdated — repeat?')}</span>${day(x)}`
      : x.opt ? `<span class="pill">${T('ตามดุลยพินิจ', 'Optional')}</span>` : `<span class="pill bad">${T('ยังไม่มี', 'Missing')}</span>`;
  const why = x => `<ul class="ds-list">${x.rs.map(q => `<li>${!x.opt && q.opt ? `<span class="pill">${T('พิจารณา', 'consider')}</span> ` : ''}${esc(q.t)} ${INV_srcTag(q.src, q.sec)}</li>`).join('')}</ul>`
    + (x.hint ? `<span class="ref">${esc(x.hint)}</span>` : '') + (x.done ? `<span class="ref">${T('บันทึกแล้ว', 'Recorded')}: ${esc(x.done)}</span>` : '');
  const missing = req.filter(x => !x.have && !x.opt && !x.old).length, old = req.filter(x => x.old).length;
  return `<div class="tblwrap"><table class="tbl ro invreq"><thead><tr><th style="width:25%">${tTest}</th><th>${tInd}</th><th style="width:180px">${tSt}</th></tr></thead><tbody>${req.map(x => `<tr><td data-label="${tTest}" style="white-space:normal"><b>${esc(x.l)}</b>${x.opt ? ` <span class="muted small">(${T('พิจารณา', 'consider')})</span>` : ''}</td><td data-label="${tInd}">${why(x)}</td><td data-label="${tSt}">${status(x)}</td></tr>`).join('')}</tbody></table></div>`
    + (missing ? `<p class="small bad-t">${T(`ยังขาดผล ${missing} รายการที่แนะนำให้ตรวจ`, `${missing} recommended test(s) have no result`)}</p>` : '')
    + (old ? `<p class="small"><span class="pill warn">${T(`ผลเก่าเกินช่วงที่ใช้ได้ ${old} รายการ`, `${old} result(s) older than the validity window`)}</span> <span class="muted">${T('เลือด 6 เดือนถ้าประวัติไม่เปลี่ยน (ASA 2012 · แหล่งทุติยภูมิ), ECG 12 เดือน และ HbA1c 3 เดือน (NICE NG45), echocardiography 12 เดือน (เกณฑ์ของระบบ)', 'blood 6 months if the history is unchanged (ASA 2012 · secondary source), ECG 12 months and HbA1c 3 months (NICE NG45), echocardiography 12 months (Local rule)')}</span></p>` : '') + tail;
}
