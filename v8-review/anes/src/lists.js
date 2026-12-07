/* ===== Option lists (from HIS-Anes spec + RCAT / ASA / international references) ===== */
const L = (th, en) => ({ th, en: en == null ? th : en });

const LISTS = {
  serviceTime: [
    { v: 'el_office', th: 'Elective (ในเวลาราชการ)', en: 'Elective (office hour)' },
    { v: 'el_ot', th: 'Elective (นอกเวลาราชการ)', en: 'Elective (overtime)' },
    { v: 'em_office', th: 'Emergency (ในเวลาราชการ)', en: 'Emergency (office hour)' },
    { v: 'em_ot', th: 'Emergency (นอกเวลาราชการ)', en: 'Emergency (overtime)' }
  ],
  consent: [
    { v: 'no', th: 'ไม่มี', en: 'No' },
    { v: 'verbal', th: 'วาจา', en: 'Verbal' },
    { v: 'written', th: 'ลายลักษณ์อักษร', en: 'Written' }
  ],
  wards: ['ODS', 'มว. 7B', 'ศัลยกรรมชาย 1', 'ศัลยกรรมหญิง 2', 'ออร์โธปิดิกส์ 9A', 'สูติกรรม 5', 'กุมารเวช 6', 'ประสาทศัลยศาสตร์ 10', 'SICU', 'MICU', 'ER', 'OPD'],
  services: ['General surgery', 'Vascular surgery', 'Plastic surgery', 'Colorectal surgery', 'Neurosurgery', 'Urosurgery', 'Cardiovascular thoracic surgery', 'Pediatric surgery', 'Orthopedics', 'Obstetrics', 'Gynecology', 'Ear, nose & throat surgery', 'Ophthalmology', 'Interventional neuroradiology', 'Body interventional radiology', 'Interventional cardiology', 'Interventional pulmonology', 'CT scan', 'MRI', 'Radiation therapy', 'Nuclear medicine', 'Endoscopy', 'Intubation', 'IV access', 'Central line', 'Arterial line'],
  rights: ['บัตรทอง (UC)', 'ข้าราชการ (CSMBS)', 'ประกันสังคม (SSS)', 'ชำระเงินเอง', 'รัฐวิสาหกิจ'],
  asa: ['1', '2', '3', '4', '5', '6'],
  ros: {
    neuro: { t: L('ระบบประสาทและจิตเวช', 'Neurological & psychological'), o: ['CVA/TIA > 3 mo', 'CVA/TIA < 3 mo', 'Alteration of consciousness', 'Sedated', 'Head injury', 'Intracranial bleed with mass effect', 'Increased intracranial pressure', 'Brain tumor', 'Delirium', 'Dementia', 'Psychosis', 'Depression', 'Anxiety disorder', 'Autism with severe limitations', 'Autism with mild limitations', 'Cerebral palsy', 'Delayed development', 'Epilepsy — well controlled', 'Epilepsy — poorly controlled', 'Myasthenia gravis', "Parkinson's disease", 'Multiple sclerosis', 'Guillain–Barré syndrome', 'Spinal cord injury', 'Brain/spinal cord malformation', 'Symptomatic hydrocephalus', 'Muscular dystrophy/myopathy', 'Peripheral neuropathy', 'Peripheral nerve injury', 'Acute hypoxic-ischemic encephalopathy'] },
    cvs: { t: L('ระบบหัวใจและหลอดเลือด', 'Cardiovascular'), o: ['Hypertension — well controlled', 'Hypertension — poorly controlled', 'Malignant hypertension', 'Hypotension', 'Vasopressor/inotrope used', 'Vasodilator used', 'Shock', 'Hypovolemia', 'Heart failure — EF > 40% (stable)', 'Heart failure — moderately reduced EF (30–40%)', 'Heart failure — severely reduced EF (< 30%)', 'Decompensated heart failure', 'MI > 3 mo', 'MI < 3 mo', 'Coronary artery disease / stent > 3 mo', 'Coronary stent < 3 mo', 'Ongoing cardiac ischemia / unstable angina', 'Cardiomyopathy', 'Hypertrophic cardiomyopathy', 'Valvular heart disease — mild/moderate', 'Severe valve dysfunction', 'Congenital heart disease — repaired', 'Congenital heart disease — unrepaired, stable', 'Congenital heart disease — symptomatic', 'Aortic aneurysm', 'Ruptured aortic aneurysm', 'Aortic dissection', 'Peripheral arterial disease', 'Pericardial effusion', 'Pulmonary hypertension', 'Atrial fibrillation', 'Premature ventricular complex', 'Tachycardia', 'Bradycardia', 'Atrioventricular block', 'Another arrhythmia', 'Arrhythmia — well controlled', 'Another abnormal ECG', 'Cardiomegaly', 'Presence of CIED', 'On mechanical circulatory support', 'On ECMO', 'Cardiac arrest', 'Post-cardiac arrest', 'Post-cardiac surgery'] },
    resp: { t: L('ทางเดินหายใจและระบบหายใจ', 'Airway & respiratory'), o: ['Mild lung disease', 'Asthma — well controlled', 'Asthma with exacerbation', 'COPD', 'Interstitial lung disease', 'Bronchiectasis', 'Cystic fibrosis', 'Allergic rhinitis', 'Recent URI', 'Pneumonia', 'ARDS', 'Acute respiratory failure', 'Severe respiratory distress', 'Pneumothorax', 'Pleural effusion', 'Pulmonary edema', 'Pulmonary embolism', 'Another abnormal chest imaging', 'Old TB', 'Snoring', 'OSA/OHS', 'Severe OSA', 'Potential difficult airway', 'History of difficult airway', 'Upper airway obstruction', 'Lower airway obstruction', 'Heavy smoker', 'On mechanical ventilator', 'On high flow oxygen therapy', 'On low flow oxygen therapy', 'On NIV/NIPPV (BiPAP/CPAP/APAP)', 'Tracheostomy status'] },
    gi: { t: L('ระบบทางเดินอาหารและตับ', 'Gastrointestinal & liver'), o: ['GERD', 'Full stomach', 'Risk of aspiration', 'Delayed gastric emptying', 'Dyspepsia', 'Bowel obstruction', 'GI bleeding', 'Ischemic bowel with cardiac disease / MODS', 'Jaundice', 'Abnormal LFT', 'Active hepatitis', 'Cirrhosis — Child-Pugh A', 'Cirrhosis — Child-Pugh B/C', 'Hepatic encephalopathy', 'Esophageal varices', 'Ascites', 'Hypoalbuminemia', 'Malnutrition', 'Long-term parenteral nutrition'] },
    renal: { t: L('ระบบไตและทางเดินปัสสาวะ', 'Renal & urinary'), o: ['Acute kidney injury', 'Chronic kidney disease (not on dialysis)', 'ESRD — on regular dialysis', 'ESRD — not on regular dialysis', 'On irregular/continuous hemodialysis', 'On peritoneal dialysis', 'Kidney transplant', 'Nephrotic syndrome', 'Urinary retention'] },
    heme: { t: L('ระบบโลหิตวิทยา', 'Hematological'), o: ['Anemia', 'Severe anemia (Hb < 8 g/dL)', 'Thalassemia', 'Thrombocytopenia', 'Thrombocytosis', 'Coagulopathy', 'Hemophilia / von Willebrand disease', 'Disseminated intravascular coagulation', 'Thrombophilia on anticoagulation', 'On antiplatelets', 'On anticoagulants', 'G6PD deficiency', 'Deep vein thrombosis', 'Hematologic malignancy'] },
    endo: { t: L('ระบบต่อมไร้ท่อและเมแทบอลิซึม', 'Endocrine & metabolic'), o: ['Diabetes — well controlled', 'Diabetes — poorly controlled', 'Insulin-dependent diabetes', 'Gestational diabetes — diet controlled', 'Gestational diabetes — insulin / complicated', 'Hyperglycemic crisis', 'Hypoglycemia', 'Diabetes insipidus', 'SIADH', 'Dyslipidemia', 'Obesity (BMI 30–39.9)', 'Morbid obesity (BMI ≥ 40)', 'Abnormal BMI percentile for age', 'Hypothyroid', 'Hyperthyroid', 'Goiter with airway compression', 'Hyperparathyroid', 'Hyponatremia', 'Hypernatremia', 'Hypokalemia', 'Hyperkalemia', 'Hypocalcemia', 'Hypercalcemia', 'Hypophosphatemia', 'Hypomagnesemia', 'Acidosis', 'Alkalosis', "Cushing's disease/syndrome", 'Adrenal insufficiency', 'Pheochromocytoma', 'Acromegaly', 'Inborn error of metabolism', 'Severe endocrinopathy (child)', 'Hypothermia', 'Hyperthermia'] },
    rheum: { t: L('ระบบรูมาติสซั่ม', 'Rheumatological'), o: ['Rheumatoid arthritis', 'Atlanto-axial instability', 'SLE', 'Systemic sclerosis', 'Ankylosing spondylitis', 'Gout', 'Spondyloarthritis', 'Vasculitis'] },
    msk: { t: L('ระบบกระดูกและกล้ามเนื้อ', 'Musculoskeletal'), o: ['Post-amputation', 'History of malignant hyperthermia', 'Malignant hyperthermia susceptibility', 'Kyphoscoliosis (restrictive)', 'Osteoporosis', 'Hip fracture', 'Massive trauma', 'Severe trauma (child)', 'Major burns'] },
    ob: { t: L('สูติศาสตร์และนรีเวช', 'Obstetrics & gynecology'), o: ['LMP', 'Pregnancy', 'Gestational hypertension — well controlled', 'Preeclampsia without severe features', 'Preeclampsia with severe features', 'HELLP / severe preeclampsia with adverse event', 'Eclampsia', 'Peripartum cardiomyopathy (EF < 40%)', 'Placenta previa / accreta spectrum', 'Peripartum hemorrhage with hemodynamic instability', 'Uterine rupture', 'Multiple pregnancy', 'Breastfeeding'], female: true },
    id: { t: L('โรคติดเชื้อ', 'Infectious diseases'), o: ['Sepsis', 'Septic shock', 'HIV infection', 'HPV infection (airway)', 'Hepatitis B infection', 'Hepatitis C infection', 'COVID-19 infection', 'Influenza infection', 'Tuberculosis infection', 'CRE/VRE/MDR infection', 'Pediculosis', 'Febrile illness'] },
    other: { t: L('อื่น ๆ', 'Other'), o: ['Preterm infant, PCA < 60 weeks', 'Active sequelae of prematurity', 'Elderly', 'Frailty', 'Social alcohol drinker', 'Alcohol dependence/abuse', 'Steroid use', 'Kratom use', 'Cannabis use', 'Substance abuse', 'Chronic pain / chronic opioid use', 'Cancer (oncologic state)', 'Cancer in remission', 'Advanced cancer', 'Post chemotherapy', 'Post radiation therapy', 'Increased intraocular pressure', 'Post organ transplantation', 'On immunosuppressants', 'Latex allergy', 'Brain death — organ donor'] }
  },
  anesMain: ['MAC', 'GA', 'RA', 'GA combined RA'],
  anesMainIntra: ['MAC', 'GA', 'RA', 'GA combined RA', 'GA due to failed RA', 'GA due to inadequate RA'],
  techniques: ['Adductor canal block', 'Arterial line', 'Brachial plexus block (axillary)', 'Brachial plexus block (infraclavicular)', 'Brachial plexus block (interscalene)', 'Brachial plexus block (supraclavicular)', 'Cardiac output monitoring', 'Cardiopulmonary bypass', 'Central line', 'Cervical plexus block', 'Clavipectoral block', 'Epidural analgesia', 'High flow anesthesia', 'Laryngeal mask airway', 'Low flow anesthesia', 'Medium flow anesthesia', 'Minimal flow anesthesia', 'Naso-endotracheal tube', 'Nasopharyngeal airway', 'Near-infrared spectroscopy', 'Oro-endotracheal tube', 'Oropharyngeal airway', 'Paravertebral block', 'PEC I/II block', 'Processed EEG monitoring', 'Popliteal sciatic block', 'Quadratus lumborum block', 'Scalp block', 'Serratus anterior plane block', 'Spinal block', 'Stellate ganglion block', 'Subgluteal sciatic block', 'Tracheostomy', 'Transversus abdominis plane block', 'Ultrasound', 'Undermask'],
  postopPain: ['Unnecessary', 'Oral analgesics', 'IV analgesics (as needed)', 'IV analgesics (continuous)', 'Peripheral nerve block (single)', 'Peripheral nerve block (continuous)', 'Intrathecal opioid', 'Epidural analgesia', 'PCEA', 'IV-PCA'],
  positions: ['Supine', 'Lawn chair', 'Frog leg', 'Trendelenburg', 'Reverse Trendelenburg', 'Lithotomy (standard)', 'Lithotomy (low)', 'Lithotomy (high)', 'Lithotomy (exaggerated)', 'Lateral decubitus', 'Flexed lateral (kidney)', 'Park bench', 'Prone', 'Jackknife', 'Kneeling', 'Sitting (standard)', 'Sitting (beach chair)', 'Fowler', 'Semi-Fowler'],
  sites: ['Head (intracranial)', 'Head (extracranial)', 'Eye', 'Nose', 'Oral', 'Neck', 'Breast', 'Chest wall', 'Intrathoracic (open surgery)', 'Intrathoracic (thoracoscopic)', 'Open heart', 'Upper extremity', 'Intra-abdomen (upper-open)', 'Intra-abdomen (upper-laparoscopic)', 'Intra-abdomen (lower-open)', 'Intra-abdomen (lower-laparoscopic)', 'Pelvic (open)', 'Pelvic (laparoscopic)', 'Lower extremity (hip)', 'Lower extremity (knee)', 'Lower extremity (other)', 'None'],
  providerRoles: [
    { v: 'staff', th: 'วิสัญญีแพทย์', en: 'Anesthesiologist' },
    { v: 'resident', th: 'แพทย์ประจำบ้านวิสัญญีวิทยา', en: 'Anesthesia resident' },
    { v: 'cnra', th: 'วิสัญญีพยาบาล', en: 'Nurse anesthetist' },
    { v: 'student', th: 'นักเรียนวิสัญญีพยาบาล', en: 'Student nurse anesthetist' }
  ],
  ease: [{ v: 'easy', th: 'ง่าย', en: 'Easy' }, { v: 'moderate', th: 'ปานกลาง', en: 'Moderate' }, { v: 'hard', th: 'ยาก', en: 'Hard' }],
  severity: [
    { v: 'A', th: 'A — มีเหตุการณ์ที่อาจทำให้เกิดความคลาดเคลื่อน', en: 'A — Circumstance with capacity to cause error' },
    { v: 'B', th: 'B — เกิดความคลาดเคลื่อน แต่ไม่ถึงผู้ป่วย', en: 'B — Error occurred, did not reach patient' },
    { v: 'C', th: 'C — ถึงผู้ป่วย แต่ไม่เกิดอันตราย', en: 'C — Reached patient, no harm' },
    { v: 'D', th: 'D — ถึงผู้ป่วย ต้องเฝ้าระวังเพื่อยืนยันว่าไม่เกิดอันตราย', en: 'D — Reached patient, needed monitoring to confirm no harm' },
    { v: 'E', th: 'E — อันตรายชั่วคราว ต้องให้การรักษา', en: 'E — Temporary harm, intervention required' },
    { v: 'F', th: 'F — อันตรายชั่วคราว ต้องนอนโรงพยาบาลนานขึ้น', en: 'F — Temporary harm, prolonged hospitalization' },
    { v: 'G', th: 'G — อันตรายถาวร', en: 'G — Permanent harm' },
    { v: 'H', th: 'H — ต้องช่วยชีวิต', en: 'H — Intervention to sustain life' },
    { v: 'I', th: 'I — เสียชีวิต', en: 'I — Death' }
  ],
  complications: ['Desaturation (SpO₂ < 90%)', 'Difficult intubation', 'Failed intubation', 'Esophageal intubation', 'Endobronchial intubation', 'Unplanned reintubation', 'Laryngospasm', 'Bronchospasm', 'Suspected pulmonary aspiration', 'Hypotension requiring treatment', 'Severe hypertension', 'Arrhythmia', 'Cardiac arrest', 'Drug error', 'Anaphylaxis / allergic reaction', 'Awareness', 'High / total spinal block', 'Failed / inadequate RA', 'LAST (local anesthetic systemic toxicity)', 'Massive blood loss', 'Transfusion reaction / blood mismatch', 'Suspected malignant hyperthermia', 'Hypothermia (< 36 °C)', 'Dental injury', 'Nerve injury', 'Pneumothorax', 'Delayed emergence', 'Coma / CVA / convulsion', 'Unplanned ICU admission', 'Equipment malfunction', 'Death'],
  pacuComplications: ['Hypoxemia', 'Upper airway obstruction', 'Laryngospasm', 'Bronchospasm', 'Reintubation', 'Hypotension', 'Hypertension', 'Bradycardia', 'Tachycardia', 'Arrhythmia', 'PONV', 'Shivering', 'Hypothermia', 'Emergence delirium', 'Delayed emergence', 'Residual neuromuscular blockade', 'High spinal block', 'Urinary retention', 'Surgical bleeding', 'Severe pain', 'Allergic reaction', 'Pruritus'],
  postopComplications: ['Sore throat', 'Hoarseness', 'Dental injury', 'PONV', 'Post-dural puncture headache', 'Backache', 'Nerve injury / paresthesia', 'Prolonged motor block', 'Urinary retention', 'Pruritus', 'Suspected awareness', 'Postoperative delirium', 'Respiratory depression', 'Myocardial ischemia', 'Corneal abrasion', 'Pressure injury from positioning', 'Phlebitis / IV site problem'],
  monitors: ['ECG', 'NIBP', 'SpO₂', 'EtCO₂', 'Temperature', 'Gas analyzer', 'Arterial line', 'CVP', 'Processed EEG (BIS)', 'Neuromuscular monitoring (TOF)', 'Urine catheter', 'NIRS', 'Cardiac output'],
  who: {
    signIn: ['Identity confirmed', 'Site marked', 'Consent', 'Anesthesia safety check', 'Pulse oximeter on', 'Allergy reviewed', 'Difficult airway/aspiration risk', 'Blood loss risk > 500 mL planned', 'Fasting status confirmed'],
    timeOut: ['Team introduced', 'Patient, site, procedure confirmed', 'Antibiotic within 60 min', 'Critical events reviewed', 'Imaging displayed'],
    signOut: ['Procedure recorded', 'Instrument/sponge/needle count', 'Specimen labeled', 'Equipment problems', 'Recovery concerns handed over']
  },
  airwayDevices: ['None', 'Facemask', 'Oral ETT', 'Nasal ETT', 'Double-lumen tube', 'LMA (2nd generation)', 'LMA (classic)', 'Tracheostomy tube'],
  laryngoscopy: ['Direct (Macintosh)', 'Direct (Miller)', 'Video laryngoscope', 'Flexible bronchoscope', 'Not applicable'],
  comorbid: ['Hypertension', 'Diabetes mellitus', 'Dyslipidemia', 'Coronary artery disease', 'Heart failure', 'Arrhythmia / AF', 'Valvular heart disease', 'Previous stroke', 'Asthma / COPD', 'OSA / snoring', 'CKD / dialysis', 'Cirrhosis', 'Thyroid disease', 'Anemia', 'Bleeding tendency', 'Pregnancy', 'Obesity (BMI ≥ 30)', 'Frailty / bedridden'],
  investigations: ['CBC', 'BUN/Cr', 'Electrolytes', 'Coagulogram', 'LFT', 'Blood glucose / HbA1c', 'Chest X-ray', 'ECG', 'Echocardiogram', 'Pulmonary function test', 'ABG', 'Thyroid function', 'CT / MRI airway'],
  consultTo: ['Internal medicine', 'Cardiology', 'Pulmonology', 'Nephrology', 'Endocrinology', 'Hematology', 'Neurology', 'Geriatrics'],
  medInstr: [
    { v: 'cont', th: 'ทานต่อจนถึงเช้าวันผ่าตัด', en: 'Continue incl. morning of surgery' },
    { v: 'holdAM', th: 'งดเช้าวันผ่าตัด', en: 'Hold on morning of surgery' },
    { v: 'stop', th: 'หยุดก่อนผ่าตัด (ระบุวัน)', en: 'Stop before surgery (specify days)' },
    { v: 'bridge', th: 'Bridging ตามแพทย์ผู้รักษา', en: 'Bridge per treating physician' },
    { v: 'discuss', th: 'ปรึกษาแพทย์เจ้าของไข้', en: 'Discuss with treating physician' }
  ],
  staffNames: ['พญ.ศิริพร กิตติคุณ', 'นพ.ธีรวัฒน์ สุขเกษม', 'พญ.ณิชา วัฒนกุล (R2)', 'นพ.ภาคิน ศรีอรุณ (R1)', 'คุณจันทร์เพ็ญ ทองดี (วพ.)', 'คุณสุดารัตน์ แสงจันทร์ (วพ.)', 'นวพ.ปวีณา ใจงาม'],
  drugs: ['Propofol', 'Thiopental', 'Etomidate', 'Ketamine', 'Midazolam', 'Diazepam', 'Fentanyl', 'Morphine', 'Pethidine', 'Remifentanil', 'Succinylcholine', 'Rocuronium', 'Cisatracurium', 'Atracurium', 'Vecuronium', 'Neostigmine', 'Sugammadex', 'Atropine', 'Glycopyrrolate', 'Ephedrine', 'Phenylephrine', 'Norepinephrine', 'Epinephrine', 'Nicardipine', 'Hydralazine', 'Esmolol', 'Lidocaine', 'Bupivacaine 0.5% heavy', 'Bupivacaine 0.5%', 'Levobupivacaine', 'Ropivacaine', 'Ondansetron', 'Dexamethasone', 'Metoclopramide', 'Paracetamol IV', 'Parecoxib', 'Cefazolin', 'Tranexamic acid', 'Oxytocin', 'Carbetocin', 'Calcium gluconate', 'Dexmedetomidine', 'Sevoflurane', 'Desflurane', 'Isoflurane', 'Nitrous oxide', 'Oxygen', 'Air', 'Naloxone', 'Insulin RI'],
  hospitalDrugs: ['Allopurinol', 'Amoxicillin', 'Aspirin', 'Ceftriaxone', 'Cefazolin', 'Co-trimoxazole', 'Diclofenac', 'Ibuprofen', 'Iodinated contrast', 'Latex', 'Morphine', 'Penicillin', 'Phenytoin', 'Carbamazepine', 'Sulfa', 'Tramadol', 'Vancomycin', 'Succinylcholine', 'Rocuronium', 'Chlorhexidine', 'อาหารทะเล', 'ไข่', 'ถั่ว', 'นมวัว'],
  apsModality: ['IV-PCA', 'PCEA', 'Continuous epidural', 'Continuous peripheral nerve block', 'Intrathecal morphine', 'IV continuous infusion'],
  apsSideEffects: ['Nausea', 'Vomiting', 'Pruritus', 'Urinary retention', 'Hypotension', 'Motor weakness', 'Numbness', 'Respiratory depression', 'Catheter site problem', 'Headache'],
  painChar: ['Burning', 'Shooting / electric', 'Stabbing', 'Aching', 'Throbbing', 'Cramping', 'Numbness', 'Pins and needles', 'Itching', 'Pressing'],
  painRegions: ['Head', 'Face', 'Neck', 'Shoulder (L)', 'Shoulder (R)', 'Arm (L)', 'Arm (R)', 'Hand (L)', 'Hand (R)', 'Chest', 'Upper back', 'Abdomen', 'Low back', 'Pelvis / perineum', 'Hip (L)', 'Hip (R)', 'Leg (L)', 'Leg (R)', 'Foot (L)', 'Foot (R)', 'Whole body'],
  chronicInterventions: ['Interlaminar epidural steroid injection', 'Transforaminal epidural steroid injection', 'Medial branch block / facet injection', 'Radiofrequency ablation', 'Pulsed radiofrequency', 'Stellate ganglion block', 'Celiac plexus block / neurolysis', 'Superior hypogastric plexus block', 'Lumbar sympathetic block', 'Trigger point injection', 'Peripheral nerve block', 'Intrathecal drug delivery', 'Spinal cord stimulation (refer)'],
  wardConsultType: [
    { v: 'iv', th: 'เปิดเส้นเลือดยาก', en: 'Difficult IV access' },
    { v: 'cvc', th: 'ใส่สายสวนหลอดเลือดดำส่วนกลาง', en: 'Central venous catheter' },
    { v: 'aline', th: 'ใส่สายวัดความดันในหลอดเลือดแดง', en: 'Arterial line' },
    { v: 'airway', th: 'ทางเดินหายใจ / ใส่ท่อช่วยหายใจ', en: 'Airway / intubation' },
    { v: 'sedation', th: 'ให้ยาระงับความรู้สึกนอกห้องผ่าตัด', en: 'Sedation for procedure' },
    { v: 'pain', th: 'ระงับปวด', en: 'Pain management' },
    { v: 'eval', th: 'ประเมินก่อนผ่าตัด (ผู้ป่วยใน)', en: 'Pre-anesthetic evaluation (inpatient)' },
    { v: 'other', th: 'อื่น ๆ', en: 'Other' }
  ],
  urgency: [
    { v: 'routine', th: 'ปกติ', en: 'Routine' },
    { v: 'urgent', th: 'ด่วน', en: 'Urgent' },
    { v: 'emergency', th: 'ด่วนมาก', en: 'Emergency' }
  ]
};

/* Syringe-label colour classes (ISO 26825 / ASA user-applied drug labels) */
const DRUG_CLASS = {
  induction: { c: '#FFE14D', th: 'ยานำสลบ', en: 'Induction agent', d: ['Propofol', 'Thiopental', 'Etomidate', 'Ketamine'] },
  benzo: { c: '#F7A14A', th: 'เบนโซไดอะซีปีน', en: 'Benzodiazepine', d: ['Midazolam', 'Diazepam'] },
  opioid: { c: '#7FD3F2', th: 'โอปิออยด์', en: 'Opioid', d: ['Fentanyl', 'Morphine', 'Pethidine', 'Remifentanil'] },
  nmb: { c: '#FF6B5B', th: 'ยาหย่อนกล้ามเนื้อ', en: 'Neuromuscular blocker', d: ['Succinylcholine', 'Rocuronium', 'Cisatracurium', 'Atracurium', 'Vecuronium'] },
  reversal: { c: 'repeating-linear-gradient(135deg,#FF6B5B 0 3px,#fff 3px 6px)', th: 'ยาแก้ฤทธิ์หย่อนกล้ามเนื้อ', en: 'NMB reversal', d: ['Neostigmine', 'Sugammadex'] },
  vasopressor: { c: '#CDA5D8', th: 'ยากระตุ้นความดัน', en: 'Vasopressor', d: ['Ephedrine', 'Phenylephrine', 'Norepinephrine', 'Epinephrine'] },
  hypotensive: { c: 'repeating-linear-gradient(135deg,#CDA5D8 0 3px,#fff 3px 6px)', th: 'ยาลดความดัน', en: 'Hypotensive agent', d: ['Nicardipine', 'Hydralazine', 'Esmolol'] },
  local: { c: '#C4C8CC', th: 'ยาชาเฉพาะที่', en: 'Local anesthetic', d: ['Lidocaine', 'Bupivacaine 0.5% heavy', 'Bupivacaine 0.5%', 'Levobupivacaine', 'Ropivacaine'] },
  anticholinergic: { c: '#A9D88B', th: 'แอนติโคลิเนอร์จิก', en: 'Anticholinergic', d: ['Atropine', 'Glycopyrrolate'] },
  antiemetic: { c: '#F6B2A6', th: 'ยาต้านอาเจียน', en: 'Antiemetic', d: ['Ondansetron', 'Dexamethasone', 'Metoclopramide'] },
  inhal: { c: '#E9E3C9', th: 'ยาดมสลบ / ก๊าซ', en: 'Inhalational / gas', d: ['Sevoflurane', 'Desflurane', 'Isoflurane', 'Nitrous oxide', 'Oxygen', 'Air'] },
  other: { c: '#FFFFFF', th: 'อื่น ๆ', en: 'Other', d: [] }
};
function drugClass(name) {
  for (const k in DRUG_CLASS) if (DRUG_CLASS[k].d.some(d => (name || '').toLowerCase().startsWith(d.toLowerCase().split(' ')[0]))) return k;
  return 'other';
}

/* CDC 2022 oral morphine milligram equivalent conversion factors */
const MME = { 'Morphine (oral)': 1, 'Oxycodone': 1.5, 'Codeine': 0.15, 'Tramadol': 0.2, 'Tapentadol': 0.4, 'Hydromorphone (oral)': 5, 'Fentanyl patch (mcg/h)': 2.4, 'Methadone': 4.7, 'Buprenorphine patch (mcg/h)': 0 };
