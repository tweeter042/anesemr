/* ---------- Complications (grouped) ---------- */
const COMP_GROUPS = [
  { l: L('ทางเดินหายใจและการหายใจ', 'Airway & respiratory'), o: ['Desaturation (SpO₂ < 90%)', 'Difficult mask ventilation', 'Difficult intubation', 'Failed intubation / CICO', 'Esophageal intubation', 'Endobronchial intubation', 'Unplanned reintubation', 'Accidental extubation', 'Laryngospasm', 'Bronchospasm', 'Suspected pulmonary aspiration', 'Airway fire', 'Negative-pressure pulmonary edema', 'Pneumothorax', 'Hypercapnia', 'Residual neuromuscular blockade'] },
  { l: L('หัวใจและหลอดเลือด', 'Cardiovascular'), o: ['Hypotension requiring treatment', 'Severe hypertension', 'Bradycardia', 'Tachyarrhythmia', 'New atrial fibrillation', 'Ventricular arrhythmia', 'Myocardial ischemia', 'Cardiac arrest', 'Pulmonary embolism', 'Venous air embolism', 'Massive blood loss', 'Bone cement implantation syndrome'] },
  { l: L('ระงับความรู้สึกเฉพาะส่วน', 'Regional anesthesia'), o: ['Failed / inadequate RA', 'High / total spinal block', 'LAST (local anesthetic systemic toxicity)', 'Accidental dural puncture', 'Vascular puncture', 'Nerve injury', 'Epidural hematoma (suspected)'] },
  { l: L('ยาและเลือด', 'Drug & transfusion'), o: ['Drug error', 'Anaphylaxis / allergic reaction', 'Transfusion reaction / blood mismatch', 'TRALI / TACO', 'Suspected malignant hyperthermia', 'Hyperkalemia', 'Hypoglycemia', 'Hyperglycemia > 180 mg/dL'] },
  { l: L('ระบบประสาท', 'Neurological'), o: ['Awareness', 'Delayed emergence', 'Emergence delirium', 'Coma / CVA / convulsion', 'Postoperative visual loss'] },
  { l: L('อุณหภูมิ ท่า และอุปกรณ์', 'Temperature, position & equipment'), o: ['Hypothermia (< 36 °C)', 'Hyperthermia', 'Dental injury', 'Corneal abrasion', 'Pressure injury', 'Positioning nerve injury', 'Burn (diathermy/warmer)', 'IV infiltration / extravasation', 'Equipment malfunction', 'Wrong site / wrong patient'] },
  { l: L('ผลลัพธ์', 'Outcome'), o: ['Unplanned ICU admission', 'Death'] }
];
/* v3: 'LAST' and 'Anaphylaxis' added to the recovery list so the crisis prompts (schemas-base.js SC_crisis) can be reached from PACU */
const PACU_COMP_GROUPS = [
  { l: L('ทางเดินหายใจ', 'Airway & breathing'), o: ['Hypoxemia', 'Upper airway obstruction', 'Laryngospasm', 'Bronchospasm', 'Reintubation', 'Residual neuromuscular blockade', 'Opioid-induced respiratory depression', 'Aspiration'] },
  { l: L('หัวใจและหลอดเลือด', 'Circulation'), o: ['Hypotension', 'Hypertension', 'Bradycardia', 'Tachycardia', 'Arrhythmia', 'Myocardial ischemia', 'Surgical bleeding'] },
  { l: L('ระบบประสาท', 'Neurological'), o: ['Emergence delirium', 'Delayed emergence', 'High spinal block', 'Prolonged motor block', 'Seizure', 'LAST (local anesthetic systemic toxicity)'] },
  { l: L('อาการอื่น', 'Comfort & other'), o: ['PONV', 'Severe pain', 'Shivering', 'Hypothermia', 'Urinary retention', 'Pruritus', 'Anaphylaxis', 'Allergic reaction', 'Hypoglycemia', 'Hyperglycemia'] }
];
const POSTOP_COMP_GROUPS = [
  { l: L('ทางเดินหายใจ', 'Airway'), o: ['Sore throat', 'Hoarseness', 'Dental injury', 'Lip / tongue injury', 'Respiratory depression', 'Postoperative pneumonia'] },
  { l: L('ระงับความรู้สึกเฉพาะส่วน', 'Neuraxial / regional'), o: ['Post-dural puncture headache', 'Backache', 'Prolonged motor block', 'Nerve injury / paresthesia', 'Transient neurological symptoms', 'Catheter site infection'] },
  { l: L('ทั่วไป', 'General'), o: ['PONV', 'Urinary retention', 'Pruritus', 'Suspected awareness', 'Postoperative delirium', 'Postoperative cognitive dysfunction', 'Corneal abrasion', 'Pressure injury from positioning', 'Phlebitis / IV site problem'] },
  { l: L('หัวใจและหลอดเลือด', 'Cardiovascular'), o: ['Myocardial injury (MINS / troponin rise)', 'Myocardial ischemia', 'New atrial fibrillation', 'Heart failure exacerbation', 'Stroke'] }
];
LISTS.complications = flat(COMP_GROUPS);
LISTS.pacuComplications = flat(PACU_COMP_GROUPS);
LISTS.postopComplications = flat(POSTOP_COMP_GROUPS);
