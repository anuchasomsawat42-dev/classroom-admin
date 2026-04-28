import type { Student } from "@/types";

export type ClassroomRoster = {
  key: string;
  label: string;
  teachers: string[];
  students: Student[];
};

export const teacherDirectory = [
  "นางสาวนิยม กิมาวัฒน์",
  "นางพรประภา บุตรสนม",
  "นางรัตนา อนันตชาติ",
  "นางสาววรรณภา อภิชาติวงศา",
  "นางสาวศศิธร ศรีเสน่ห์",
  "นางสาวสุมิตา ประเสริฐสิน",
  "นายปิยาภาส บวรศรีมุกดา",
  "นางสาวธันย์ชนก สรรพาณิชย์",
  "นางสาวธนาภรณ์ โคตะมัง",
  "นางสาวนันทิกานต์ บุนนาค",
  "นางสาวมนัสวดี หิรัญนิล",
  "นางสาวพิมลพรรณ นนทะคำจันทร์",
  "นางสาววรัญรดา ก้อนพรหม",
  "นางสาวลลิตา ตะยุนรัมย์",
  "นางสาวสุรีรัตน์ โรจน์รุ่งศศิธร",
  "นางสาววิชุดา สุขมณี",
  "นายอนุชา สมสวัสดิ์"
];

export const classroomRosters: ClassroomRoster[] = [
  {
    "key": "อ1",
    "label": "อนุบาล 1",
    "teachers": [],
    "students": [
      {
        "id": "อ1-001",
        "student_no": "1",
        "first_name": "อดิศร",
        "last_name": "ญาติจันทึก",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-002",
        "student_no": "2",
        "first_name": "ธัญกฤษฎิ์",
        "last_name": "จันทะแสง",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-003",
        "student_no": "3",
        "first_name": "ศักดิ์ชัย",
        "last_name": "ไชยะไกสอน",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-004",
        "student_no": "4",
        "first_name": "สุนินทา",
        "last_name": "บุญมา",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-005",
        "student_no": "5",
        "first_name": "ไพรินทร์",
        "last_name": "สำเภาพี",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-006",
        "student_no": "6",
        "first_name": "ชฎารัตน์",
        "last_name": "เจริญมี",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-007",
        "student_no": "7",
        "first_name": "นลินญา",
        "last_name": "แซ่อึ๊ง",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-008",
        "student_no": "8",
        "first_name": "ฐานิดา",
        "last_name": "อไพพอน",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ1-009",
        "student_no": "9",
        "first_name": "จรัลพิพัศ",
        "last_name": "เย็นแย้ม",
        "classroom": "อนุบาล 1",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "อ2",
    "label": "อนุบาล 2",
    "teachers": [],
    "students": [
      {
        "id": "อ2-001",
        "student_no": "1",
        "first_name": "ธนันชัย",
        "last_name": "ตันชนะ",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-002",
        "student_no": "2",
        "first_name": "ชนันธร",
        "last_name": "สลาม",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-003",
        "student_no": "3",
        "first_name": "ธนพนธ์",
        "last_name": "มะโหรี",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-004",
        "student_no": "4",
        "first_name": "ศิริชัย",
        "last_name": "พิบูลพงษ์",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-005",
        "student_no": "5",
        "first_name": "ณัฏฐกิตติ์",
        "last_name": "บุญตา",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-006",
        "student_no": "6",
        "first_name": "มาร์ติน",
        "last_name": "เซ็นโต๊ะ",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-007",
        "student_no": "7",
        "first_name": "จิรายุ",
        "last_name": "อรุณสวัสดิ์",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-008",
        "student_no": "8",
        "first_name": "ณัฐภัทร",
        "last_name": "ขำทองทับ",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-009",
        "student_no": "9",
        "first_name": "ชินภัทร",
        "last_name": "สุขสิริ",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-010",
        "student_no": "10",
        "first_name": "ณัฐธิดา",
        "last_name": "จันทะกุล",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-011",
        "student_no": "11",
        "first_name": "ปิยาพร",
        "last_name": "บุญนนท์",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-012",
        "student_no": "12",
        "first_name": "พัชริตา",
        "last_name": "ฟุ้งโล้",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-013",
        "student_no": "13",
        "first_name": "วัชรี",
        "last_name": "วรรณทรัพย์",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-014",
        "student_no": "14",
        "first_name": "สุพิชชา",
        "last_name": "คำพัฒน์",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-015",
        "student_no": "15",
        "first_name": "จิรสุดา",
        "last_name": "มลประเสริฐ",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ2-016",
        "student_no": "16",
        "first_name": "ขวัญใจ",
        "last_name": "หนูสุข",
        "classroom": "อนุบาล 2",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "อ3",
    "label": "อนุบาล 3",
    "teachers": [],
    "students": [
      {
        "id": "อ3-001",
        "student_no": "1",
        "first_name": "กนกวรรณ",
        "last_name": "ฉายลับ",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-002",
        "student_no": "2",
        "first_name": "สภัทร์ตรา",
        "last_name": "พุ่มพา",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-003",
        "student_no": "3",
        "first_name": "ธนดล",
        "last_name": "บุญรัตน์",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-004",
        "student_no": "4",
        "first_name": "ปาลิตา",
        "last_name": "อ่อนโพธา",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-005",
        "student_no": "5",
        "first_name": "ณัฏฐธิดา",
        "last_name": "พรหมวิชัย",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-006",
        "student_no": "6",
        "first_name": "สาธิษฐ์",
        "last_name": "",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-007",
        "student_no": "7",
        "first_name": "เดชาธร",
        "last_name": "ศิลาพล",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-008",
        "student_no": "8",
        "first_name": "กัญญาพัชร",
        "last_name": "โพล้งเศรษฐี",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-009",
        "student_no": "9",
        "first_name": "วิน",
        "last_name": "ชวน",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-010",
        "student_no": "10",
        "first_name": "ณัฐภูมิ",
        "last_name": "เชื้อเสนา",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-011",
        "student_no": "11",
        "first_name": "ฟ้า",
        "last_name": "จันทร์ดวงดี",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-012",
        "student_no": "12",
        "first_name": "ยอดสพล",
        "last_name": "เขตชำนิ",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      },
      {
        "id": "อ3-013",
        "student_no": "13",
        "first_name": "ภคิณ",
        "last_name": "นิลศิริ",
        "classroom": "อนุบาล 3",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ป.1",
    "label": "ป.1",
    "teachers": [],
    "students": [
      {
        "id": "ป.1-001",
        "student_no": "1",
        "first_name": "ชนาธิป",
        "last_name": "เกล้ากระโทก",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-002",
        "student_no": "2",
        "first_name": "นนทพัทธ์",
        "last_name": "เกิดอยู่",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-003",
        "student_no": "3",
        "first_name": "จิดาภา",
        "last_name": "อิทธิรัตนกุล",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-004",
        "student_no": "4",
        "first_name": "ภาคิน",
        "last_name": "ญาติจันทึก",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-005",
        "student_no": "5",
        "first_name": "ทัศนัย",
        "last_name": "อ่อนหอม",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-006",
        "student_no": "6",
        "first_name": "อาชวิน",
        "last_name": "มัติโก",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-007",
        "student_no": "7",
        "first_name": "พิชญ์สุดา",
        "last_name": "ศิลารักษ์",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-008",
        "student_no": "8",
        "first_name": "ธิติมา",
        "last_name": "แดงเหลือบ",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-009",
        "student_no": "9",
        "first_name": "ธนดล",
        "last_name": "ชมสาร",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-010",
        "student_no": "10",
        "first_name": "พีรพัฒน์",
        "last_name": "ฟุ้งโล้",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-011",
        "student_no": "11",
        "first_name": "กัญญาวีร์",
        "last_name": "ไพระหงษ์",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-012",
        "student_no": "12",
        "first_name": "ณัฐรุจา",
        "last_name": "คำมา",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-013",
        "student_no": "13",
        "first_name": "ชนะพันธุ์",
        "last_name": "พุ่มโพธิ์",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-014",
        "student_no": "14",
        "first_name": "กุลพัทธ์",
        "last_name": "ขวัญเมือง",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-015",
        "student_no": "15",
        "first_name": "วรินภร",
        "last_name": "สุทธิบูรณ์",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-016",
        "student_no": "16",
        "first_name": "ภากร",
        "last_name": "ลักษณวิเศษกุล",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-017",
        "student_no": "17",
        "first_name": "ชนาธิป",
        "last_name": "พานถม",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-018",
        "student_no": "18",
        "first_name": "นภัสกร",
        "last_name": "ดอเซาะ",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-019",
        "student_no": "19",
        "first_name": "รพีภัทร",
        "last_name": "ขำทองทับ",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.1-020",
        "student_no": "20",
        "first_name": "อภิวันณ์",
        "last_name": "ทิวาวรรณ์",
        "classroom": "ป.1",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ป.2",
    "label": "ป.2",
    "teachers": [],
    "students": [
      {
        "id": "ป.2-001",
        "student_no": "1",
        "first_name": "นุชเนตร",
        "last_name": "เกล้ากระโทก",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-002",
        "student_no": "2",
        "first_name": "ธีรดนย์",
        "last_name": "อุพล",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-003",
        "student_no": "3",
        "first_name": "ชนาภัทร",
        "last_name": "วิทิตภาคย์",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-004",
        "student_no": "4",
        "first_name": "วีรากร",
        "last_name": "สลาม",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-005",
        "student_no": "5",
        "first_name": "กิตติศักดิ์",
        "last_name": "ศรีเสน",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-006",
        "student_no": "6",
        "first_name": "วรสิทธิ์",
        "last_name": "ดาสี",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-007",
        "student_no": "7",
        "first_name": "ตรีวิทย์",
        "last_name": "สารพันธ์",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-008",
        "student_no": "8",
        "first_name": "พรนิภา",
        "last_name": "วรรณทรัพย์",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-009",
        "student_no": "9",
        "first_name": "วิภารัตน์",
        "last_name": "พุ่มพา",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-010",
        "student_no": "10",
        "first_name": "ภัทรวดี",
        "last_name": "คำหมื่นสุข",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-011",
        "student_no": "11",
        "first_name": "พชร",
        "last_name": "สมพงศ์",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-012",
        "student_no": "12",
        "first_name": "วรวัชร",
        "last_name": "แซ่ลิ้ม",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-013",
        "student_no": "13",
        "first_name": "ญาณวุฒิ",
        "last_name": "ถาวรวัฒน์",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-014",
        "student_no": "14",
        "first_name": "ณัฐชานนท์",
        "last_name": "จันทะกุล",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.2-015",
        "student_no": "15",
        "first_name": "จักรภัทร",
        "last_name": "แซ่อึ๊ง",
        "classroom": "ป.2",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ป.3",
    "label": "ป.3",
    "teachers": [],
    "students": [
      {
        "id": "ป.3-001",
        "student_no": "1",
        "first_name": "ติณณา",
        "last_name": "ธานี",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-002",
        "student_no": "2",
        "first_name": "ธีรตา",
        "last_name": "พรหมมา",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-003",
        "student_no": "3",
        "first_name": "กัลยรัตน์",
        "last_name": "ศิริชล",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-004",
        "student_no": "4",
        "first_name": "พณา",
        "last_name": "สงคราม",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-005",
        "student_no": "5",
        "first_name": "จิตติมนต์",
        "last_name": "แซ่บุ๊ณ",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-006",
        "student_no": "6",
        "first_name": "กัญญาภัค",
        "last_name": "จันทร์ศิรินาวิน",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-007",
        "student_no": "7",
        "first_name": "จิรภัทร",
        "last_name": "เกิดอยู่",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-008",
        "student_no": "8",
        "first_name": "กฤตชญานินทร์",
        "last_name": "แน่นหนา",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-009",
        "student_no": "9",
        "first_name": "พัชญ์พิดา",
        "last_name": "ม่วงพู",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-010",
        "student_no": "10",
        "first_name": "กันทรากร",
        "last_name": "มัสตัน",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-011",
        "student_no": "11",
        "first_name": "กันตพล",
        "last_name": "เหลืองอ่อน",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-012",
        "student_no": "12",
        "first_name": "สุภัสสร",
        "last_name": "ดอเซาะ",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-013",
        "student_no": "13",
        "first_name": "อลิสา",
        "last_name": "หมั่นคง",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-014",
        "student_no": "14",
        "first_name": "สิรวิชญ์",
        "last_name": "ประยูรสุข",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-015",
        "student_no": "15",
        "first_name": "ธนดล",
        "last_name": "ศิลาดล",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.3-016",
        "student_no": "16",
        "first_name": "ศศินิภา",
        "last_name": "เกลี้ยงเจริญ",
        "classroom": "ป.3",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ป.4",
    "label": "ป.4",
    "teachers": [],
    "students": [
      {
        "id": "ป.4-001",
        "student_no": "1",
        "first_name": "ภานุวัตร",
        "last_name": "ศรียา",
        "classroom": "ป.4",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.4-002",
        "student_no": "2",
        "first_name": "ธนภัทร",
        "last_name": "วงษาศิลป์ชัย",
        "classroom": "ป.4",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.4-003",
        "student_no": "3",
        "first_name": "ประภัสสรา",
        "last_name": "เรืองศรี",
        "classroom": "ป.4",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.4-004",
        "student_no": "4",
        "first_name": "กัญณัฐฎ์",
        "last_name": "อุ้ยโสภา",
        "classroom": "ป.4",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.4-005",
        "student_no": "5",
        "first_name": "เม่นฮัว",
        "last_name": "เกน",
        "classroom": "ป.4",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.4-006",
        "student_no": "6",
        "first_name": "ณิชาภัทร",
        "last_name": "ขำทองทับ",
        "classroom": "ป.4",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.4-007",
        "student_no": "7",
        "first_name": "รดาพร",
        "last_name": "ราชครุฑ",
        "classroom": "ป.4",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ป.5",
    "label": "ป.5",
    "teachers": [],
    "students": [
      {
        "id": "ป.5-001",
        "student_no": "1",
        "first_name": "ธนากร",
        "last_name": "เกล้ากระโทก",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-002",
        "student_no": "2",
        "first_name": "กันณภัทร",
        "last_name": "มัสตัน",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-003",
        "student_no": "3",
        "first_name": "ธนาธิป",
        "last_name": "ดอเซาะ",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-004",
        "student_no": "4",
        "first_name": "จัสมิน",
        "last_name": "ญาติจันทึก",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-005",
        "student_no": "5",
        "first_name": "ธีรภัทร์",
        "last_name": "พรหมมา",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-006",
        "student_no": "6",
        "first_name": "นัทธพงศ์",
        "last_name": "ลีละบุตร",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-007",
        "student_no": "7",
        "first_name": "ศิรประภา",
        "last_name": "พิบูลพงษ์",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-008",
        "student_no": "8",
        "first_name": "มินดา",
        "last_name": "หมั่นดี",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-009",
        "student_no": "9",
        "first_name": "ณิชกานต์",
        "last_name": "มังกรคุนธี",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.5-010",
        "student_no": "10",
        "first_name": "ศศิธร",
        "last_name": "นิคมเขตต์",
        "classroom": "ป.5",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ป.6",
    "label": "ป.6",
    "teachers": [],
    "students": [
      {
        "id": "ป.6-001",
        "student_no": "1",
        "first_name": "นนทพัทธิ์",
        "last_name": "คำหมื่นสุข",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-002",
        "student_no": "2",
        "first_name": "อนพัทย์",
        "last_name": "บัวแก้ว",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-003",
        "student_no": "3",
        "first_name": "สุวรรณา",
        "last_name": "แน่นนันท์",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-004",
        "student_no": "4",
        "first_name": "รัชชานนท์",
        "last_name": "มานชู",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-005",
        "student_no": "5",
        "first_name": "ปุณณดา",
        "last_name": "มูลศรี",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-006",
        "student_no": "6",
        "first_name": "ณัชชา",
        "last_name": "ศรจันทร์",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-007",
        "student_no": "7",
        "first_name": "รพีภัทร",
        "last_name": "เทพี",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-008",
        "student_no": "8",
        "first_name": "ค้ำคูณ",
        "last_name": "วันเอเลาะ",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-009",
        "student_no": "9",
        "first_name": "วศิน",
        "last_name": "สำเภาพี",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-010",
        "student_no": "10",
        "first_name": "ธัญญารัตน์",
        "last_name": "พูนทวีเมธารักษ์",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-011",
        "student_no": "11",
        "first_name": "ชนพร",
        "last_name": "พุ่มโพธิ์",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-012",
        "student_no": "12",
        "first_name": "ธันยพร",
        "last_name": "ตันชนะ",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      },
      {
        "id": "ป.6-013",
        "student_no": "13",
        "first_name": "จักรินทร์",
        "last_name": "คิสาลัง",
        "classroom": "ป.6",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ม.1",
    "label": "ม.1",
    "teachers": [
      "ครูอนุชา สมสวัสดิ์ และครูมนัสวดี หิรัญนิล"
    ],
    "students": [
      {
        "id": "ม.1-001",
        "student_no": "1",
        "first_name": "วรรษพร",
        "last_name": "อุมา",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-002",
        "student_no": "2",
        "first_name": "สุรทิน",
        "last_name": "ปานหว่าง",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-003",
        "student_no": "3",
        "first_name": "วิกานดา",
        "last_name": "แน่นนันท์",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-004",
        "student_no": "4",
        "first_name": "สุนิสา",
        "last_name": "คำบุบผา",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-005",
        "student_no": "5",
        "first_name": "ณัฐณิชา",
        "last_name": "เตียรถ์วัฒนานนท์",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-006",
        "student_no": "6",
        "first_name": "พิมพ์ผกา",
        "last_name": "นักเคน",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-007",
        "student_no": "7",
        "first_name": "กิตติรัตน์",
        "last_name": "แซ่ลิ้ม",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-008",
        "student_no": "8",
        "first_name": "ปัญญา",
        "last_name": "มินโด",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-009",
        "student_no": "9",
        "first_name": "ธนากร",
        "last_name": "ราชพิทักษ์",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-010",
        "student_no": "10",
        "first_name": "ปริญญา",
        "last_name": "ปาสาจัง",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-011",
        "student_no": "11",
        "first_name": "อารักษ์",
        "last_name": "ธรรมชาติ",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-012",
        "student_no": "12",
        "first_name": "ปรียาดา",
        "last_name": "ถาวรวัฒน์",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-013",
        "student_no": "13",
        "first_name": "จิรกิตติ์",
        "last_name": "คูหา",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-014",
        "student_no": "14",
        "first_name": "ศศิประภา",
        "last_name": "นิคมเขตต์",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-015",
        "student_no": "15",
        "first_name": "วุฒิชัย",
        "last_name": "ลาเลี่ยง",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-016",
        "student_no": "16",
        "first_name": "พงศพัศ",
        "last_name": "แย้มสุวรรณกุล",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-017",
        "student_no": "17",
        "first_name": "ภัทรพงษ์",
        "last_name": "หอมจันทร์",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-018",
        "student_no": "18",
        "first_name": "ธนภัทร",
        "last_name": "มะตัง",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-019",
        "student_no": "19",
        "first_name": "จิราธิวัฒน์",
        "last_name": "เชี่ยวชาญชัยกุล",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-020",
        "student_no": "20",
        "first_name": "สุภัคชญา",
        "last_name": "สมสา",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-021",
        "student_no": "21",
        "first_name": "สุดเขตฐ์",
        "last_name": "สมสา",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-022",
        "student_no": "22",
        "first_name": "คเณศ",
        "last_name": "จุ่นละอุ่น",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-023",
        "student_no": "23",
        "first_name": "ณรงค์ฤทธิ์",
        "last_name": "เศรษฐผล",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.1-024",
        "student_no": "24",
        "first_name": "ชาญศักดิ์",
        "last_name": "พลตื้อ",
        "classroom": "ม.1",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ม.2",
    "label": "ม.2",
    "teachers": [],
    "students": [
      {
        "id": "ม.2-001",
        "student_no": "1",
        "first_name": "อินทนนท์",
        "last_name": "สุทธิบูรณ์",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-002",
        "student_no": "2",
        "first_name": "ดารากานต์",
        "last_name": "บุญเสริม",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-003",
        "student_no": "3",
        "first_name": "หฤทชนัน",
        "last_name": "วงศ์นิกร",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-004",
        "student_no": "4",
        "first_name": "ภัคพิดา",
        "last_name": "ขำทองทับ",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-005",
        "student_no": "5",
        "first_name": "ปรเมษฐ์",
        "last_name": "ต่อเงิน",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-006",
        "student_no": "6",
        "first_name": "ภานุวัฒน์",
        "last_name": "ขวัญใจ",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-007",
        "student_no": "7",
        "first_name": "ธนบัตร",
        "last_name": "อินทศรี",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-008",
        "student_no": "8",
        "first_name": "อาทิตญา",
        "last_name": "พรมหู",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-009",
        "student_no": "9",
        "first_name": "อำภาพร",
        "last_name": "นะจ๊ะ",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-010",
        "student_no": "10",
        "first_name": "อธิพัชร์",
        "last_name": "พูนทวีเมธารักษ์",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-011",
        "student_no": "11",
        "first_name": "เบญญา",
        "last_name": "มาช้าง",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-012",
        "student_no": "12",
        "first_name": "ธนัญชนก",
        "last_name": "ตันชนะ",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-013",
        "student_no": "13",
        "first_name": "วรรณกาญจน์",
        "last_name": "ยานนาวา",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.2-014",
        "student_no": "14",
        "first_name": "กัณฑ์การ์น",
        "last_name": "หล้ามา",
        "classroom": "ม.2",
        "email": "",
        "phone": ""
      }
    ]
  },
  {
    "key": "ม.3",
    "label": "ม.3",
    "teachers": [],
    "students": [
      {
        "id": "ม.3-001",
        "student_no": "1",
        "first_name": "ศุภกร",
        "last_name": "ศิริมงคล",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-002",
        "student_no": "2",
        "first_name": "เกียรติศักดิ์",
        "last_name": "อ้วนพลี",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-003",
        "student_no": "3",
        "first_name": "สิทธิชัย",
        "last_name": "ขำทองทับ",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-004",
        "student_no": "4",
        "first_name": "ณิชานันท์",
        "last_name": "หอมละออ",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-005",
        "student_no": "5",
        "first_name": "วศินี",
        "last_name": "นะมุน",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-006",
        "student_no": "6",
        "first_name": "สุธาสินี",
        "last_name": "วัฒนประกอบกิจ",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-007",
        "student_no": "7",
        "first_name": "วนิดา",
        "last_name": "ลาเลี่ยง",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-008",
        "student_no": "8",
        "first_name": "ธนวัฒน์",
        "last_name": "หอมไสย",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-009",
        "student_no": "9",
        "first_name": "ธัญจิรา",
        "last_name": "เซ็นโต๊ะ",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-010",
        "student_no": "10",
        "first_name": "ฐิติวรดา",
        "last_name": "บินสอัด",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-011",
        "student_no": "11",
        "first_name": "เดชนะ",
        "last_name": "จิตรสุพร",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-012",
        "student_no": "12",
        "first_name": "อธิพันธ์",
        "last_name": "เหลืองอ่อน",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-013",
        "student_no": "13",
        "first_name": "ประเสริฐ",
        "last_name": "บุญนนท์",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-014",
        "student_no": "14",
        "first_name": "ณัฐพล",
        "last_name": "แก้วโท",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-015",
        "student_no": "15",
        "first_name": "รวิภาส",
        "last_name": "ฟุ้งโล้",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-016",
        "student_no": "16",
        "first_name": "อนงค์นารถ",
        "last_name": "บุญทา",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-017",
        "student_no": "17",
        "first_name": "ศิริรัตรย์",
        "last_name": "อาหะหมัด",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-018",
        "student_no": "18",
        "first_name": "ณัฐดนัย",
        "last_name": "คุชิตา",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-019",
        "student_no": "19",
        "first_name": "ชลลดา",
        "last_name": "ราชพิทักษ์",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-020",
        "student_no": "20",
        "first_name": "คณิศร",
        "last_name": "แดงเหลือบ",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-021",
        "student_no": "21",
        "first_name": "ธีรเมธ",
        "last_name": "เหลือมนอก",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-022",
        "student_no": "22",
        "first_name": "ธนวินท์",
        "last_name": "พิมพ์จันทร์",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      },
      {
        "id": "ม.3-023",
        "student_no": "23",
        "first_name": "สิรินญา",
        "last_name": "ประมงคล",
        "classroom": "ม.3",
        "email": "",
        "phone": ""
      }
    ]
  }
];
