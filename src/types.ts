export type AttendanceStatus = "present" | "absent" | "leave" | "late";

export type Student = {
  id: string;
  student_no: string;
  first_name: string;
  last_name: string;
  classroom: string;
  email?: string | null;
  phone?: string | null;
};

export type AttendanceRecord = {
  id: string;
  student_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  note?: string | null;
};

export type ScoreRecord = {
  id: string;
  student_id: string;
  assignment: number;
  midterm: number;
  final_exam: number;
};

export type HomeroomEntry = {
  id: string;
  classroom?: string | null;
  homeroom_date: string;
  topic: string;
  note: string;
  image_url?: string | null;
  image_urls?: string[] | null;
  created_at?: string;
};

export type SavingRecord = {
  id: string;
  student_id: string;
  saving_date: string;
  amount: number;
};

export type AssignmentStatus =
  | "pending"
  | "submitted"
  | "checked"
  | "late"
  | "missing";

export type AssignmentTask = {
  id: string;
  classroom: string;
  title: string;
  subject: string;
  teacher_name?: string | null;
  description?: string | null;
  due_date: string;
  link_url?: string | null;
  created_at?: string;
};

export type AssignmentProgress = {
  id: string;
  assignment_id: string;
  student_id: string;
  status: AssignmentStatus;
  note?: string | null;
  updated_at?: string;
};

export type StudentSummary = Student & {
  attendance?: AttendanceRecord;
  score?: ScoreRecord;
  total: number;
  grade: string;
};

export const attendanceLabels: Record<AttendanceStatus, string> = {
  present: "มา",
  absent: "ขาด",
  leave: "ลา",
  late: "สาย"
};

export const attendanceTone: Record<AttendanceStatus, string> = {
  present: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  absent: "bg-rose-100 text-rose-800 ring-rose-200",
  leave: "bg-sky-100 text-sky-800 ring-sky-200",
  late: "bg-amber-100 text-amber-800 ring-amber-200"
};
