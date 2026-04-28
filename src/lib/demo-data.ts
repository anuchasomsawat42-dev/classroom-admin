import type { AttendanceRecord, ScoreRecord, Student } from "@/types";

export const todayIso = new Date().toISOString().slice(0, 10);

export const demoStudents: Student[] = [
  {
    id: "stu-001",
    student_no: "101",
    first_name: "ปภาวดี",
    last_name: "แสงทอง",
    classroom: "ม.1",
    email: "papawadee@example.com",
    phone: "081-111-2233"
  },
  {
    id: "stu-002",
    student_no: "102",
    first_name: "ธนกฤต",
    last_name: "ใจดี",
    classroom: "ม.1",
    email: "thanakrit@example.com",
    phone: "082-222-3344"
  },
  {
    id: "stu-003",
    student_no: "103",
    first_name: "รินรดา",
    last_name: "วัฒนากุล",
    classroom: "ม.1",
    email: "rinrada@example.com",
    phone: "083-333-4455"
  },
  {
    id: "stu-004",
    student_no: "104",
    first_name: "ภาคิน",
    last_name: "ศรีสุข",
    classroom: "ม.1",
    email: "pakin@example.com",
    phone: "084-444-5566"
  },
  {
    id: "stu-005",
    student_no: "105",
    first_name: "ชาลิสา",
    last_name: "เพียรเรียน",
    classroom: "ม.1",
    email: "chalisa@example.com",
    phone: "085-555-6677"
  }
];

export const demoAttendance: AttendanceRecord[] = [
  { id: "att-001", student_id: "stu-001", attendance_date: todayIso, status: "present" },
  { id: "att-002", student_id: "stu-002", attendance_date: todayIso, status: "late" },
  { id: "att-003", student_id: "stu-003", attendance_date: todayIso, status: "present" },
  { id: "att-004", student_id: "stu-004", attendance_date: todayIso, status: "leave" },
  { id: "att-005", student_id: "stu-005", attendance_date: todayIso, status: "absent" }
];

export const demoScores: ScoreRecord[] = [
  { id: "score-001", student_id: "stu-001", assignment: 28, midterm: 24, final_exam: 32 },
  { id: "score-002", student_id: "stu-002", assignment: 25, midterm: 22, final_exam: 28 },
  { id: "score-003", student_id: "stu-003", assignment: 30, midterm: 26, final_exam: 35 },
  { id: "score-004", student_id: "stu-004", assignment: 20, midterm: 18, final_exam: 24 },
  { id: "score-005", student_id: "stu-005", assignment: 22, midterm: 17, final_exam: 21 }
];
