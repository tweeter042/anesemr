# รายงานสรุป: ขยายเนื้อหาการ์ดหัวข้อ ASA & RCAT Anesthesia Hub

วันที่ 7 ธันวาคม 2569 · สถานะ: **ยังไม่ push / ยังไม่ deploy** (รอคำสั่ง)

## ผลรวม

- ขยายการ์ดครบทุกหมวดตามรูปแบบนำร่อง: ขั้นตอน ขนาดยาและตัวเลข ข้อควรระวัง เทียบไทยกับสากล และมีแหล่งอ้างอิงทุกข้อ
- ตรวจเนื้อหา 142 หัวข้อ: `check_content` PROBLEMS 0
- `orig/app.js` ยังเป็น 1379 บรรทัด (ไม่ได้แตะโค้ดแอป)
- ทดสอบทั้งจอคอม (1280 px) และมือถือ (390 px): ไม่มี error ไม่มีเนื้อหาล้นจอ, `test12_mac` PROBLEMS []

| หมวด | จำนวนการ์ด | สถานะ |
|---|---|---|
| RCAT (rcat 14, pa 8, pg 11, pr 3, st 4) | 40 | ✓ |
| ASA (std 4, us 2) | 6 | ✓ |
| ESAIC / ESRA | 18 + 1 | ✓ |
| ASRA | 16 | ✓ |
| UK และอื่นๆ (uk, intl) | 8 + 2 | ✓ |
| ERAS | 24 | ✓ |
| PROSPECT | 27 | ✓ |

## จุดที่ข้อมูลบนการ์ดเดิมไม่ตรงกับแหล่งจริง (แก้แล้ว หรือบันทึกไว้)

**ปีหรือชื่อไม่ตรง**
- std-preanesthesia: ป้ายบอก 2020 แต่ ASA แก้ล่าสุด 15 ต.ค. 2025 (เนื้อหาใช้ฉบับ 2025)
- std-obstetrics: ป้ายบอก 2021 แต่ ASA แก้ล่าสุด 20 ต.ค. 2026 (เนื้อหาใช้ฉบับ 2026)
- us-aha-acc-noncardiac-2026: ปีบนการ์ด 2024 แต่แนวทางเป็นฉบับ 2026 (JACC 2026;88:1543)
- asra-antithrombotic-5th-2025: ตีพิมพ์ RAPM 2026;51:1233; ข้อความ INR ≤1.4 สำหรับ warfarin เปลี่ยนเป็น "INR ปกติ" ตามแนวทาง
- asra-gastric-pocus-2025: ตีพิมพ์ RAPM 2026;51:723
- asra-pdph-guidelines-2023: ตีพิมพ์ RAPM 2024;49:471
- asra-icm-thromboembolism-2022: เป็นเอกสาร ICM-VTE (JBJS 2022) ไม่ใช่ของ ASRA
- asra-pediatric-ra-complications-2022: อยู่ใน J Clin Anesth 2022 ไม่ใช่ RAPM
- asra-obstetric-thrombocytopenia-2021: เป็นฉันทามติ SOAP ที่ ASRA รับรอง
- uk-aoa-day-surgery-2026: id บอก 2026 แต่แนวทางเป็นปี 2019 (กำลังทบทวน) คงปี 2019
- esra-antithrombotic-peds-it-morphine-2024: id บอก IT morphine และ 2024 แต่แหล่งจริงคือ ESAIC/ESRA 2022 + ESRA/ASRA เด็ก 2018
- ESAIC: แก้ชื่อเรื่อง cardiac-biomarkers, periop-arrest (เพิ่ม ESTES), perseus (เฉพาะ vascular access)
- ERAS gyn-onc: ข้อความเดิมอ้างฉบับ 2023 เปลี่ยนเป็นฉบับปรับปรุง 2026
- PROSPECT hallux valgus: ป้าย 2020 เปลี่ยนเป็นฉบับปรับปรุง 2026 (EJA 2026;43:11)
- PROSPECT ผ่าตัดเต้านมจากมะเร็ง: ป้าย 2020 เปลี่ยนเป็นฉบับปรับปรุง 2026 (Anaesthesia 2026;81:1710) ซึ่งเลิกแนะนำ gabapentin และ paravertebral ต่อเนื่อง

**ข้อความที่ลบออกเพราะไม่มีแหล่งยืนยัน**
- periop-arrest: CPR ท่าคว่ำ, diastolic 25 mmHg, auto-PEEP
- TXA joint 2019: ขนาดยา 1 g / 10–20 mg/kg และการปรับตามไต
- uk-nap6: glucagon และการระบุ co-amoxiclav
- ERAS esophagectomy: TEA, OLV, jejunostomy
- asra-pediatric-ra-controversial: แก้จาก "ต้องทำ test dose เสมอ" เป็น "ขึ้นกับดุลยพินิจ" ตามแนวทาง

## แหล่งที่อ่านได้เพียงบทคัดย่อ (การ์ดระบุไว้แล้ว)

- ERAS: colorectal 2025 (ใช้ฉบับ 2018 เพราะฉบับใหม่ถูก Cloudflare กั้น), CRS-HIPEC ส่วนที่ 2, esophagectomy, gastrectomy, head-neck, pancreatoduodenectomy, neonatal
- PROSPECT ทั้ง 27 ใบอ่านจากบทคัดย่อ PubMed (hip fracture ใช้หน้าสรุปของ ESRA เพิ่ม)
- PROSPECT inguinal hernia เป็นแนวทางปี 2012 (หลักฐานถึงปี 2009) การ์ดเตือนว่าควรตรวจหลักฐานใหม่
- ไม่ได้อ้อมระบบตรวจบอทของเว็บใดเลย

## การเทียบกับแนวทางไทย

- การ์ด ERAS ใช้การเทียบทั่วไปกับแนวทาง RCAT 2562 (งดน้ำงดอาหาร 8 ชม. เทียบกับ 2/6 ชม.)
- การ์ด PROSPECT และบางการ์ดที่ยังไม่พบแนวทางไทยที่ตรงกัน แสดงว่า "ยังไม่ได้ตรวจ" ไม่ได้แต่งขึ้น

## ขั้นต่อไป (รอคำสั่ง)

1. ตรวจทานเนื้อหาตามที่ต้องการ
2. เมื่อสั่ง: `clasp push` แล้ว deploy เป็นเวอร์ชันใหม่ของ deployment เดิม (URL เดิม) พร้อมบันทึก change log
