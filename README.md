# Google Sheets + Apps Script Classroom Admin

ชุดนี้เป็นเวอร์ชันใช้งานจริงกับ Google Sheet โดยออกแบบให้:

- ใช้ Google Sheet เป็นฐานข้อมูลกลาง
- ใช้ Google Apps Script เป็น Web App
- อัปโหลดรูปและไฟล์ขึ้น Google Drive โฟลเดอร์  
  `1MpM54vgaraLorafd-vbJwVl5LJJAYUrd`

## โครงชีตฐานข้อมูล

Apps Script จะสร้างชีตเหล่านี้ให้:

- `Settings`
- `Classrooms`
- `Students`
- `Subjects`
- `Attendance`
- `Scores`
- `Savings`
- `Homeroom`
- `Assignments`
- `AssignmentProgress`
- `Files`

## ฟีเจอร์ที่มีใน Web App

- หน้าแรกแยก ครู / นักเรียน
- ครูเข้าสู่ระบบด้วยรหัสผ่านจาก `Settings`
- Dashboard สรุปนักเรียน การมาเรียน คะแนนเฉลี่ย และงานค้าง
- เช็กชื่อรายวัน + ปุ่มมาทั้งหมด
- บันทึกคะแนน
- บันทึกออมเงิน
- บันทึกโฮมรูม
- ติดตามงานนักเรียน
- นักเรียนค้นหาข้อมูลของตัวเอง
- อัปโหลดรูป/ไฟล์ขึ้น Google Drive แล้วเก็บลิงก์ลงชีต

## วิธีติดตั้ง

1. เปิด Google Sheet เป้าหมาย
2. ไปที่ `Extensions > Apps Script`
3. วางไฟล์ `Code.gs`
4. สร้างไฟล์ HTML ชื่อ `Index` แล้ววาง `Index.html`
5. เปิด `Project Settings` แล้วเปิด `Show "appsscript.json" manifest file`
6. วาง `appsscript.json`
7. Run ฟังก์ชัน `setupClassroomWorkbook`
8. Deploy > New deployment > Web app
   - Execute as: `Me`
   - Who has access: `Anyone with the link`

## สิ่งที่ต้องมี

- บัญชี Google ที่ใช้ deploy ต้องมีสิทธิ์เขียนในโฟลเดอร์ Drive นี้
  [Google Drive Folder](https://drive.google.com/drive/folders/1MpM54vgaraLorafd-vbJwVl5LJJAYUrd?usp=sharing)

## หมายเหตุ

- รหัสผ่านครูเริ่มต้นคือ `1234`
- ถ้าคุณมีรายชื่อนักเรียนเดิมอยู่แล้ว ให้นำข้อมูลลงชีต `Students`
- ถ้าต้องการเพิ่มรายวิชาของแต่ละห้อง ให้ใส่ที่ชีต `Subjects`

## ชุดนำเข้าที่เตรียมไว้แล้ว

ผมแปลงข้อมูลจากไฟล์ต้นทางให้แล้วไว้ในโฟลเดอร์:

- `google-apps-script/import-data/classrooms-import.csv`
- `google-apps-script/import-data/students-import.csv`
- `google-apps-script/import-data/subjects-import.csv`
- `google-apps-script/import-data/teacher-directory.csv`
- `google-apps-script/import-data/import-summary.json`

ถ้าต้องการนำเข้าทีเดียวใน Apps Script ให้ใช้ไฟล์:

- `google-apps-script/SeedData.gs`

แล้วรันฟังก์ชัน `seedImportedMasterData()`

ข้อมูลที่เตรียมไว้จากไฟล์รอบนี้:

- ห้องเรียน `12` ห้อง
- นักเรียน `180` คน
- รายวิชา `177` รายการ
- รายชื่อครู `17` คน

## รับโฮมรูมจากเว็บเดิม

ถ้าต้องการให้เว็บ Next.js เดิมบันทึกโฮมรูมลง Google Sheet และเก็บรูปใน Google Drive:

1. เพิ่มไฟล์ `HomeroomApi.gs` ในโปรเจกต์ Apps Script
2. วางเนื้อหาจากไฟล์ `google-apps-script/HomeroomApi.gs`
3. Save และ Deploy เวอร์ชันใหม่ของ Web App

ฝั่งเว็บ Next.js จะเรียก `POST` ไปที่ URL นี้เพื่อ:

- บันทึกข้อมูลลงชีต `Homeroom`
- อัปโหลดรูปขึ้นโฟลเดอร์ Drive ที่ตั้งไว้
- ส่ง URL รูปจริงกลับมาที่หน้าเว็บ
