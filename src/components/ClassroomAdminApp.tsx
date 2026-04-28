"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { classroomRosters } from "@/lib/classroom-rosters";
import { demoStudents, todayIso } from "@/lib/demo-data";
import { getGrade, getTotalScore } from "@/lib/grades";
import {
  getSubjectsForClassroom,
  getTeacherForSubject,
  normalizeClassroomCatalogKey
} from "@/lib/subject-catalog";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  type AssignmentProgress,
  type AssignmentStatus,
  type AssignmentTask,
  attendanceLabels,
  attendanceTone,
  type AttendanceRecord,
  type AttendanceStatus,
  type HomeroomEntry,
  type SavingRecord,
  type ScoreRecord,
  type Student,
  type StudentSummary
} from "@/types";

type TabKey =
  | "dashboard"
  | "students"
  | "attendance"
  | "tasks"
  | "scores"
  | "homeroom"
  | "savings"
  | "monthly";
type AccessMode = "teacher" | "student" | null;

const CLASSROOM_LEVEL = "มัธยมศึกษาปีที่ 1";
const ACADEMIC_YEAR = "2569";
const DEFAULT_CLASSROOM = "มัธยมศึกษาปีที่ 1";
const HOMEROOM_TEACHERS = "ครูอนุชา สมสวัสดิ์ และครูมนัสวดี หิรัญนิล";
const SCHOOL_DIRECTOR = "นายเมธา ภูมิเขต";
const DEMO_TEACHER_PASSWORD = "1234";
const DEFAULT_CLASSROOM_KEY = "ม1";
const HOMEROOM_STORAGE_KEY = "classroom-admin-homeroom-cache";
const ATTENDANCE_STORAGE_KEY = "classroom-admin-attendance-cache";
const UI_STATE_STORAGE_KEY = "classroom-admin-ui-state";

const tabs: { key: TabKey; label: string; icon: string }[] = [
  { key: "dashboard", label: "Dashboard", icon: "▦" },
  { key: "students", label: "นักเรียน", icon: "+" },
  { key: "attendance", label: "เช็กชื่อ", icon: "✓" },
  { key: "tasks", label: "ติดตามงาน", icon: "◫" },
  { key: "scores", label: "คะแนน", icon: "◑" },
  { key: "homeroom", label: "โฮมรูม", icon: "◎" },
  { key: "savings", label: "ออมเงิน", icon: "฿" },
  { key: "monthly", label: "พิมพ์สิ้นเดือน", icon: "✙" }
];

const thaiMonths = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม"
];

const emptyStudent = {
  student_no: "",
  first_name: "",
  last_name: "",
  classroom: DEFAULT_CLASSROOM,
  email: "",
  phone: ""
};

const emptyHomeroom = {
  homeroom_date: todayIso,
  topic: "",
  note: "",
  image_urls: [] as string[]
};

const emptyTaskForm = {
  title: "",
  subject: "",
  teacher_name: "",
  due_date: todayIso,
  description: "",
  link_url: ""
};

const assignmentStatusLabels: Record<AssignmentStatus, string> = {
  pending: "ยังไม่ส่ง",
  submitted: "ส่งแล้ว",
  checked: "ตรวจแล้ว",
  late: "ส่งช้า",
  missing: "ค้างส่ง"
};

const assignmentStatusTone: Record<AssignmentStatus, string> = {
  pending: "bg-slate-100 text-slate-700 ring-slate-200",
  submitted: "bg-sky-100 text-sky-700 ring-sky-200",
  checked: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  late: "bg-amber-100 text-amber-700 ring-amber-200",
  missing: "bg-rose-100 text-rose-700 ring-rose-200"
};

function createDemoTaskBundle(students: Student[], classroom: string) {
  const tasks: AssignmentTask[] = [
    {
      id: `task-${classroom}-1`,
      classroom,
      title: "แบบฝึกอ่านจับใจความ",
      subject: "ภาษาไทย",
      teacher_name: getTeacherForSubject(classroom, "ภาษาไทย"),
      description: "สรุปใจความสำคัญจากบทเรียน 5 บรรทัด พร้อมตอบคำถามท้ายบท",
      due_date: todayIso,
      link_url: ""
    },
    {
      id: `task-${classroom}-2`,
      classroom,
      title: "ใบงานเศษส่วนในชีวิตประจำวัน",
      subject: "คณิตศาสตร์",
      teacher_name: getTeacherForSubject(classroom, "คณิตศาสตร์"),
      description: "ทำใบงานหน้า 12-13 และถ่ายรูปส่งในคาบถัดไป",
      due_date: shiftDate(todayIso, 2),
      link_url: ""
    },
    {
      id: `task-${classroom}-3`,
      classroom,
      title: "สรุปการทดลองเรื่องแรงเสียดทาน",
      subject: "วิทยาศาสตร์",
      teacher_name: getTeacherForSubject(classroom, "วิทยาศาสตร์"),
      description: "เขียนผลการทดลองและแนบภาพอุปกรณ์ที่ใช้",
      due_date: shiftDate(todayIso, 5),
      link_url: ""
    }
  ];

  const statuses: AssignmentProgress[] = tasks.flatMap((task, taskIndex) =>
    students.map((student, studentIndex) => ({
      id: `progress-${task.id}-${student.id}`,
      assignment_id: task.id,
      student_id: student.id,
      status:
        taskIndex === 0
          ? studentIndex % 5 === 0
            ? "missing"
            : studentIndex % 3 === 0
              ? "late"
              : "submitted"
          : taskIndex === 1
            ? studentIndex % 4 === 0
              ? "submitted"
              : "pending"
            : studentIndex % 6 === 0
              ? "checked"
              : "pending",
      note: ""
    }))
  );

  return { tasks, statuses };
}

function normalizeImageUrls(value: HomeroomEntry["image_urls"] | string | null | undefined) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean).map(String);
      }
    } catch {
      return [value];
    }
  }

  return [];
}

function normalizeDateOnly(value: string | null | undefined) {
  const raw = String(value || "").trim();
  if (!raw) return todayIso;

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return toIsoDate(parsed);
  }

  return raw.slice(0, 10);
}

function compareStudentNo(a: Student, b: Student) {
  return String(a.student_no ?? "").localeCompare(String(b.student_no ?? ""), "th", {
    numeric: true
  });
}

function normalizeHomeroomEntry(entry: Partial<HomeroomEntry> & { id: string }): HomeroomEntry {
  const normalizedImageUrls = normalizeImageUrls(
    entry.image_urls as HomeroomEntry["image_urls"] | string | null | undefined
  );

  return {
    id: String(entry.id ?? ""),
    classroom: String(entry.classroom ?? ""),
    homeroom_date: normalizeDateOnly(entry.homeroom_date),
    topic: String(entry.topic ?? ""),
    note: String(entry.note ?? ""),
    image_url: entry.image_url ? String(entry.image_url) : normalizedImageUrls[0] ?? null,
    image_urls: normalizedImageUrls.length
      ? normalizedImageUrls.map((url) => String(url))
      : entry.image_url
        ? [String(entry.image_url)]
        : [],
    created_at: String(entry.created_at ?? new Date().toISOString())
  };
}

function normalizeAttendanceRecord(entry: Partial<AttendanceRecord> & { student_id: string }): AttendanceRecord {
  return {
    id: String(entry.id ?? crypto.randomUUID()),
    student_id: String(entry.student_id ?? ""),
    attendance_date: normalizeDateOnly(entry.attendance_date),
    status: (entry.status as AttendanceStatus) ?? "present",
    note: entry.note ? String(entry.note) : undefined
  };
}

export default function ClassroomAdminApp() {
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [accessMode, setAccessMode] = useState<AccessMode>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMobileHeaderCompact, setIsMobileHeaderCompact] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [email, setEmail] = useState("teacher@example.com");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSavingHomeroom, setIsSavingHomeroom] = useState(false);
  const [selectedClassroomKey, setSelectedClassroomKey] = useState(DEFAULT_CLASSROOM_KEY);
  const initialRoster =
    classroomRosters.find((classroom) => classroom.key === DEFAULT_CLASSROOM_KEY)?.students ??
    demoStudents;
  const [students, setStudents] = useState<Student[]>(initialRoster);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [scores, setScores] = useState<ScoreRecord[]>(
    initialRoster.map((student) => ({
      id: `score-${student.id}`,
      student_id: student.id,
      assignment: 0,
      midterm: 0,
      final_exam: 0
    }))
  );
  const [homeroomEntries, setHomeroomEntries] = useState<HomeroomEntry[]>([]);
  const [savingRecords, setSavingRecords] = useState<SavingRecord[]>([]);
  const initialTaskBundle = createDemoTaskBundle(initialRoster, DEFAULT_CLASSROOM);
  const [assignmentTasks, setAssignmentTasks] = useState<AssignmentTask[]>(initialTaskBundle.tasks);
  const [assignmentProgress, setAssignmentProgress] = useState<AssignmentProgress[]>(
    initialTaskBundle.statuses
  );
  const [attendanceDate, setAttendanceDate] = useState(todayIso);
  const [reportMonth, setReportMonth] = useState(todayIso.slice(0, 7));
  const [savingDate, setSavingDate] = useState(todayIso);
  const [savingMonth, setSavingMonth] = useState(todayIso.slice(0, 7));
  const [query, setQuery] = useState("");
  const [studentLookup, setStudentLookup] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [form, setForm] = useState(emptyStudent);
  const [homeroomForm, setHomeroomForm] = useState(emptyHomeroom);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [selectedTaskId, setSelectedTaskId] = useState(initialTaskBundle.tasks[0]?.id ?? "");
  const contentRef = useRef<HTMLElement | null>(null);
  const selectedClassroom =
    classroomRosters.find((classroom) => classroom.key === selectedClassroomKey) ??
    classroomRosters[0];
  const selectedClassLabel = selectedClassroom?.label ?? CLASSROOM_LEVEL;
  const selectedTeachers = selectedClassroom?.teachers?.length
    ? selectedClassroom.teachers.join(" และ ")
    : "ยังไม่ได้ระบุครูประจำชั้นในไฟล์";
  const selectedSubjectClassroom = useMemo(
    () => normalizeClassroomCatalogKey(selectedClassLabel || selectedClassroomKey),
    [selectedClassLabel, selectedClassroomKey]
  );
  const subjectOptions = useMemo(
    () => getSubjectsForClassroom(selectedSubjectClassroom),
    [selectedSubjectClassroom]
  );
  const classAssignments = useMemo(
    () => assignmentTasks.filter((task) => task.classroom === selectedClassLabel),
    [assignmentTasks, selectedClassLabel]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const raw = window.sessionStorage.getItem(UI_STATE_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as Partial<{
        accessMode: AccessMode;
        isLoggedIn: boolean;
        activeTab: TabKey;
        selectedClassroomKey: string;
      }>;

      if (parsed.selectedClassroomKey && parsed.selectedClassroomKey !== selectedClassroomKey) {
        handleClassroomChange(parsed.selectedClassroomKey);
      }

      if (parsed.accessMode === "student" || parsed.accessMode === "teacher") {
        setAccessMode(parsed.accessMode);

        if (parsed.accessMode === "teacher" && parsed.isLoggedIn) {
          setIsLoggedIn(true);
          if (parsed.activeTab && tabs.some((tab) => tab.key === parsed.activeTab)) {
            setActiveTab(parsed.activeTab);
          } else {
            setActiveTab("dashboard");
          }
        }
      }
    } catch {
      // Ignore malformed UI state and keep defaults.
    }

    try {
      window.localStorage.removeItem(UI_STATE_STORAGE_KEY);
    } catch {
      // Ignore cleanup failures.
    }
  }, []);

  useEffect(() => {
    if (!classAssignments.length) {
      setSelectedTaskId("");
      return;
    }

    if (!classAssignments.some((task) => task.id === selectedTaskId)) {
      setSelectedTaskId(classAssignments[0].id);
    }
  }, [classAssignments, selectedTaskId]);

  useEffect(() => {
    const onScroll = () => {
      const compact = window.innerWidth < 768 && window.scrollY > 96;
      const shouldShowTop = window.innerWidth < 768 && window.scrollY > 320;
      setIsMobileHeaderCompact(compact);
      setShowScrollTop(shouldShowTop);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!taskForm.subject) {
      if (taskForm.teacher_name) {
        setTaskForm((current) => ({ ...current, teacher_name: "" }));
      }
      return;
    }

    const mappedTeacher = subjectOptions.find((item) => item.subject === taskForm.subject)?.teacher ?? "";
    if (mappedTeacher && mappedTeacher !== taskForm.teacher_name) {
      setTaskForm((current) => ({ ...current, teacher_name: mappedTeacher }));
    }
  }, [subjectOptions, taskForm.subject, taskForm.teacher_name]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setAccessMode("teacher");
        setActiveTab("dashboard");
        setIsLoggedIn(true);
        void loadSupabaseData();
      }
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const raw = window.localStorage.getItem(HOMEROOM_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;

      const nextEntries = parsed
        .map((entry) => normalizeHomeroomEntry(entry))
        .filter((entry) => (entry.classroom || "") === selectedClassLabel)
        .sort((a, b) => String(b.homeroom_date).localeCompare(String(a.homeroom_date)));

      if (nextEntries.length) {
        setHomeroomEntries(nextEntries);
      }
    } catch {
      // Ignore broken local cache and continue with in-memory state.
    }
  }, [selectedClassLabel]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const raw = window.localStorage.getItem(HOMEROOM_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const otherClassEntries = Array.isArray(parsed)
        ? parsed.filter((entry) => (entry?.classroom || "") !== selectedClassLabel)
        : [];

      window.localStorage.setItem(
        HOMEROOM_STORAGE_KEY,
        JSON.stringify([...otherClassEntries, ...homeroomEntries])
      );
    } catch {
      // Best-effort cache only.
    }
  }, [homeroomEntries, selectedClassLabel]);

  useEffect(() => {
    if (isSupabaseConfigured || typeof window === "undefined") return;

    try {
      const raw = window.localStorage.getItem(ATTENDANCE_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;

      const studentIds = new Set(students.map((student) => student.id));
      const nextAttendance = parsed
        .map((entry) => normalizeAttendanceRecord(entry))
        .filter((entry) => studentIds.has(entry.student_id));

      setAttendance(nextAttendance);
    } catch {
      // Ignore broken cache and keep in-memory attendance.
    }
  }, [isSupabaseConfigured, students]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      window.sessionStorage.setItem(
        UI_STATE_STORAGE_KEY,
        JSON.stringify({
          accessMode,
          activeTab,
          selectedClassroomKey,
          isLoggedIn: accessMode === "teacher" ? isLoggedIn : false
        })
      );
    } catch {
      // Ignore storage failures and keep the app usable.
    }
  }, [accessMode, activeTab, isLoggedIn, selectedClassroomKey]);

  async function loadSupabaseData() {
    if (!supabase) return;

    const [
      { data: studentRows },
      { data: attendanceRows },
      { data: scoreRows },
      { data: homeroomRows },
      { data: savingRows },
      { data: taskRows },
      { data: progressRows }
    ] =
      await Promise.all([
        supabase.from("students").select("*").order("student_no", { ascending: true }),
        supabase.from("attendance").select("*").order("attendance_date", { ascending: true }),
        supabase.from("scores").select("*"),
        supabase.from("homeroom_entries").select("*").order("homeroom_date", { ascending: false }),
        supabase.from("saving_records").select("*").order("saving_date", { ascending: true }),
        supabase.from("assignment_tasks").select("*").order("due_date", { ascending: true }),
        supabase.from("assignment_progress").select("*")
      ]);

    if (studentRows) setStudents(studentRows);
    if (attendanceRows) setAttendance(attendanceRows);
    if (scoreRows) setScores(scoreRows);
    if (homeroomRows) setHomeroomEntries(homeroomRows);
    if (savingRows) setSavingRecords(savingRows);
    if (taskRows) setAssignmentTasks(taskRows);
    if (progressRows) setAssignmentProgress(progressRows);
  }

  async function loadHomeroomEntriesFromBridge(classroomKey: string, classroomLabel: string) {
    try {
      const response = await fetch("/api/homeroom-sync", {
        cache: "no-store"
      });

      const result = await response.json();
      if (!response.ok || !result?.ok || !Array.isArray(result?.entries)) {
        return;
      }

      const targetClassroom = normalizeClassroomCatalogKey(classroomLabel || classroomKey);
      const nextEntries = result.entries
        .map((entry: Partial<HomeroomEntry> & { id: string }) =>
          normalizeHomeroomEntry({
            ...entry,
            classroom: entry.classroom || classroomLabel
          })
        )
        .filter((entry: HomeroomEntry) => {
          const normalizedEntryClassroom = normalizeClassroomCatalogKey(entry.classroom || "");
          return !targetClassroom || normalizedEntryClassroom === targetClassroom;
        })
        .sort((a: HomeroomEntry, b: HomeroomEntry) =>
          String(b.homeroom_date).localeCompare(String(a.homeroom_date))
        );

      setHomeroomEntries(nextEntries);
    } catch {
      // Keep local cache/current state when Apps Script read endpoint is unavailable.
    }
  }

  useEffect(() => {
    if (isLoggedIn && isSupabaseConfigured) void loadSupabaseData();
  }, [attendanceDate, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn || isSupabaseConfigured || activeTab !== "homeroom") return;
    void loadHomeroomEntriesFromBridge(selectedClassroomKey, selectedClassLabel);
  }, [activeTab, isLoggedIn, isSupabaseConfigured, selectedClassLabel, selectedClassroomKey]);

  const summary = useMemo<StudentSummary[]>(() => {
    return students
      .map((student) => {
        const score = scores.find((item) => item.student_id === student.id);
        const total = getTotalScore(score?.assignment, score?.midterm, score?.final_exam);

        return {
          ...student,
          attendance: attendance.find(
            (item) => item.student_id === student.id && item.attendance_date === attendanceDate
          ),
          score,
          total,
          grade: getGrade(total)
        };
      })
      .filter((student) => {
        const haystack = `${student.student_no} ${student.first_name} ${student.last_name} ${student.classroom}`.toLowerCase();
        return haystack.includes(query.trim().toLowerCase());
      });
  }, [attendance, attendanceDate, query, scores, students]);

  const dashboard = useMemo(() => {
    const total = students.length || 1;
    const count = (status: AttendanceStatus) =>
      summary.filter((student) => student.attendance?.status === status).length;
    const average =
      summary.reduce((sum, student) => sum + student.total, 0) / (summary.length || 1);
    const classTaskIds = new Set(classAssignments.map((task) => task.id));
    const pendingTasks = assignmentProgress.filter(
      (item) =>
        classTaskIds.has(item.assignment_id) &&
        (item.status === "pending" || item.status === "missing")
    ).length;

    return {
      present: count("present"),
      absent: count("absent"),
      leave: count("leave"),
      late: count("late"),
      pendingTasks,
      attendanceRate: Math.round(((count("present") + count("late")) / total) * 100),
      average: Math.round(average * 10) / 10
    };
  }, [assignmentProgress, classAssignments, students.length, summary]);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      if (password !== DEMO_TEACHER_PASSWORD) {
        setMessage("รหัสครูไม่ถูกต้อง demo ใช้รหัส 1234");
        return;
      }

      setAccessMode("teacher");
      setActiveTab("dashboard");
      setIsLoggedIn(true);
      setMessage("เข้าสู่โหมดครู demo: เพิ่ม .env.local เพื่อใช้ Supabase จริง");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(error.message);
      return;
    }

    setAccessMode("teacher");
    setActiveTab("dashboard");
    setIsLoggedIn(true);
    await loadSupabaseData();
  }

  function handleClassroomChange(classroomKey: string) {
    const nextClassroom = classroomRosters.find((classroom) => classroom.key === classroomKey);
    if (!nextClassroom) return;

    setSelectedClassroomKey(classroomKey);
    setStudents(nextClassroom.students);
    setForm((current) => ({ ...current, classroom: nextClassroom.label }));
    setQuery("");
    setSelectedStudentId("");
    setStudentLookup("");
    setHomeroomEntries([]);
    setAttendance([]);
    setScores(
      nextClassroom.students.map((student) => ({
        id: `score-${student.id}`,
        student_id: student.id,
        assignment: 0,
        midterm: 0,
        final_exam: 0
      }))
    );
    setSavingRecords([]);
    const nextTaskBundle = createDemoTaskBundle(nextClassroom.students, nextClassroom.label);
    setAssignmentTasks(nextTaskBundle.tasks);
    setAssignmentProgress(nextTaskBundle.statuses);
    setSelectedTaskId(nextTaskBundle.tasks[0]?.id ?? "");
    setTaskForm({ ...emptyTaskForm, due_date: todayIso });
  }

  function leavePortal() {
    setAccessMode(null);
    setIsLoggedIn(false);
    setMessage("");
    setPassword("");
    setSelectedStudentId("");
    setStudentLookup("");
  }

  function handleTabChange(tab: TabKey) {
    setActiveTab(tab);
    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        const top = contentRef.current?.getBoundingClientRect().top ?? 0;
        window.scrollTo({
          top: window.scrollY + top - 88,
          behavior: "smooth"
        });
      }, 80);
    }
  }

  async function addStudent(event: FormEvent) {
    event.preventDefault();
    const newStudent: Student = {
      id: crypto.randomUUID(),
      student_no: form.student_no.trim(),
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      classroom: form.classroom.trim() || DEFAULT_CLASSROOM,
      email: form.email.trim(),
      phone: form.phone.trim()
    };

    if (!newStudent.student_no || !newStudent.first_name || !newStudent.last_name) return;

    setStudents((current) =>
      [...current, newStudent].sort(compareStudentNo)
    );
    setScores((current) => [
      ...current,
      { id: crypto.randomUUID(), student_id: newStudent.id, assignment: 0, midterm: 0, final_exam: 0 }
    ]);
    setForm(emptyStudent);

    if (isSupabaseConfigured && supabase) {
      await supabase.from("students").insert(newStudent);
      await supabase.from("scores").insert({
        student_id: newStudent.id,
        assignment: 0,
        midterm: 0,
        final_exam: 0
      });
    }
  }

  async function removeStudent(id: string) {
    setStudents((current) => current.filter((student) => student.id !== id));
    setScores((current) => current.filter((score) => score.student_id !== id));
    setAttendance((current) => current.filter((record) => record.student_id !== id));

    if (isSupabaseConfigured && supabase) {
      await supabase.from("students").delete().eq("id", id);
    }
  }

  async function setAttendanceStatus(studentId: string, status: AttendanceStatus) {
    const nextRecord: AttendanceRecord = {
      id: attendance.find(
        (item) => item.student_id === studentId && item.attendance_date === attendanceDate
      )?.id ?? crypto.randomUUID(),
      student_id: studentId,
      attendance_date: attendanceDate,
      status
    };

    setAttendance((current) => [
      ...current.filter(
        (item) => !(item.student_id === studentId && item.attendance_date === attendanceDate)
      ),
      nextRecord
    ]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from("attendance").upsert(nextRecord, {
        onConflict: "student_id,attendance_date"
      });
    }
  }

  async function saveAttendanceRecords() {
    const studentIds = new Set(students.map((student) => student.id));
    const classAttendance = attendance.filter((record) => studentIds.has(record.student_id));

    if (isSupabaseConfigured && supabase) {
      if (classAttendance.length) {
        await supabase.from("attendance").upsert(classAttendance, {
          onConflict: "student_id,attendance_date"
        });
      }
      setMessage(`บันทึกการเช็กชื่อวันที่ ${formatThaiDate(attendanceDate)} เรียบร้อยแล้ว`);
      return;
    }

    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(ATTENDANCE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        const otherRecords = Array.isArray(parsed)
          ? parsed
              .map((entry) => normalizeAttendanceRecord(entry))
              .filter((record) => !studentIds.has(record.student_id))
          : [];

        window.localStorage.setItem(
          ATTENDANCE_STORAGE_KEY,
          JSON.stringify([...otherRecords, ...classAttendance])
        );
      } catch {
        // Ignore cache write failures and keep UI usable.
      }
    }

    setMessage(`บันทึกการเช็กชื่อวันที่ ${formatThaiDate(attendanceDate)} เรียบร้อยแล้ว`);
  }

  async function updateScore(studentId: string, key: keyof Omit<ScoreRecord, "id" | "student_id">, value: number) {
    const existing = scores.find((score) => score.student_id === studentId);
    const nextScore: ScoreRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      student_id: studentId,
      assignment: existing?.assignment ?? 0,
      midterm: existing?.midterm ?? 0,
      final_exam: existing?.final_exam ?? 0,
      [key]: Number.isNaN(value) ? 0 : value
    };

    setScores((current) => [
      ...current.filter((score) => score.student_id !== studentId),
      nextScore
    ]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from("scores").upsert(nextScore, { onConflict: "student_id" });
    }
  }

  function handleHomeroomImage(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    Promise.all(files.map(readImageAsDataUrl)).then((imageUrls) => {
      setHomeroomForm((current) => ({
        ...current,
        image_urls: [...current.image_urls, ...imageUrls]
      }));
    });
    event.target.value = "";
  }

  async function addHomeroomEntry(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const topic = homeroomForm.topic.trim();
    const note = homeroomForm.note.trim();
    if (!topic || !note) {
      setMessage("กรุณากรอกหัวข้อโฮมรูมและบันทึกรายละเอียดให้ครบก่อน");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const draftEntry: HomeroomEntry = {
      id: crypto.randomUUID(),
      classroom: selectedClassLabel,
      homeroom_date: homeroomForm.homeroom_date,
      topic,
      note,
      image_url: homeroomForm.image_urls[0] ?? null,
      image_urls: homeroomForm.image_urls,
      created_at: new Date().toISOString()
    };

    let nextEntry = draftEntry;
    setIsSavingHomeroom(true);

    try {
      const syncResponse = await fetch("/api/homeroom-sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          classroom_key: selectedClassroomKey,
          classroom_label: selectedClassLabel,
          homeroom_date: homeroomForm.homeroom_date,
          topic,
          note,
          image_urls: homeroomForm.image_urls
        })
      });

      const syncResult = await syncResponse.json();
      if (!syncResponse.ok || !syncResult?.ok) {
        const details =
          syncResult?.details && typeof syncResult.details === "object" && "error" in syncResult.details
            ? String(syncResult.details.error || "")
            : "";
        throw new Error(
          [syncResult?.error || "บันทึกโฮมรูมไป Google ไม่สำเร็จ", details].filter(Boolean).join(": ")
        );
      }

      if (syncResult.entry) {
        nextEntry = {
          ...draftEntry,
          ...syncResult.entry
        };
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `บันทึกโฮมรูมไปชีต/Drive ไม่สำเร็จ: ${error.message}`
          : "บันทึกโฮมรูมไปชีต/Drive ไม่สำเร็จ"
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    } finally {
      setIsSavingHomeroom(false);
    }

    setHomeroomEntries((current) => [nextEntry, ...current]);
    setHomeroomForm({ ...emptyHomeroom, homeroom_date: homeroomForm.homeroom_date });
    setMessage("บันทึกโฮมรูมลงชีตและเก็บรูปใน Google Drive เรียบร้อยแล้ว");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (isSupabaseConfigured && supabase) {
      await supabase.from("homeroom_entries").insert(nextEntry);
    }
  }

  async function removeHomeroomEntry(id: string) {
    const previousEntries = homeroomEntries;
    setHomeroomEntries((current) => current.filter((entry) => entry.id !== id));

    if (isSupabaseConfigured && supabase) {
      await supabase.from("homeroom_entries").delete().eq("id", id);
      return;
    }

    try {
      const response = await fetch("/api/homeroom-sync", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id
        })
      });

      const result = await response.json();
      if (!response.ok || !result?.ok) {
        throw new Error(result?.error || "ลบบันทึกโฮมรูมไม่สำเร็จ");
      }
      setMessage("ลบบันทึกโฮมรูมเรียบร้อยแล้ว");
    } catch (error) {
      setHomeroomEntries(previousEntries);
      setMessage(
        error instanceof Error
          ? `ลบบันทึกโฮมรูมไม่สำเร็จ: ${error.message}`
          : "ลบบันทึกโฮมรูมไม่สำเร็จ"
      );
    }
  }

  async function updateSaving(studentId: string, savingDateValue: string, amount: number) {
    const existing = savingRecords.find(
      (record) => record.student_id === studentId && record.saving_date === savingDateValue
    );
    const nextRecord: SavingRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      student_id: studentId,
      saving_date: savingDateValue,
      amount: Number.isNaN(amount) ? 0 : Math.max(0, amount)
    };

    setSavingRecords((current) => [
      ...current.filter(
        (record) => !(record.student_id === studentId && record.saving_date === savingDateValue)
      ),
      nextRecord
    ]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from("saving_records").upsert(nextRecord, {
        onConflict: "student_id,saving_date"
      });
    }
  }

  async function addAssignmentTask(event: FormEvent) {
    event.preventDefault();
    const title = taskForm.title.trim();
    const subject = taskForm.subject.trim();
    if (!title || !subject || !taskForm.due_date) return;

    const nextTask: AssignmentTask = {
      id: crypto.randomUUID(),
      classroom: selectedClassLabel,
      title,
      subject,
      teacher_name: taskForm.teacher_name.trim(),
      description: taskForm.description.trim(),
      due_date: taskForm.due_date,
      link_url: taskForm.link_url.trim(),
      created_at: new Date().toISOString()
    };

    const nextProgress = students.map<AssignmentProgress>((student) => ({
      id: crypto.randomUUID(),
      assignment_id: nextTask.id,
      student_id: student.id,
      status: "pending",
      note: "",
      updated_at: new Date().toISOString()
    }));

    setAssignmentTasks((current) => [...current, nextTask].sort((a, b) => a.due_date.localeCompare(b.due_date)));
    setAssignmentProgress((current) => [...current, ...nextProgress]);
    setSelectedTaskId(nextTask.id);
    setTaskForm({ ...emptyTaskForm, due_date: todayIso });

    if (isSupabaseConfigured && supabase) {
      await supabase.from("assignment_tasks").insert(nextTask);
      await supabase.from("assignment_progress").insert(nextProgress);
    }
  }

  async function removeAssignmentTask(taskId: string) {
    setAssignmentTasks((current) => current.filter((task) => task.id !== taskId));
    setAssignmentProgress((current) =>
      current.filter((progress) => progress.assignment_id !== taskId)
    );

    if (isSupabaseConfigured && supabase) {
      await supabase.from("assignment_tasks").delete().eq("id", taskId);
    }
  }

  async function updateAssignmentStudentStatus(
    assignmentId: string,
    studentId: string,
    status: AssignmentStatus
  ) {
    const existing = assignmentProgress.find(
      (progress) => progress.assignment_id === assignmentId && progress.student_id === studentId
    );
    const nextRecord: AssignmentProgress = {
      id: existing?.id ?? crypto.randomUUID(),
      assignment_id: assignmentId,
      student_id: studentId,
      status,
      note: existing?.note ?? "",
      updated_at: new Date().toISOString()
    };

    setAssignmentProgress((current) => [
      ...current.filter(
        (progress) =>
          !(progress.assignment_id === assignmentId && progress.student_id === studentId)
      ),
      nextRecord
    ]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from("assignment_progress").upsert(nextRecord, {
        onConflict: "assignment_id,student_id"
      });
    }
  }

  function exportCsv() {
    const headers = [
      "student_no",
      "first_name",
      "last_name",
      "classroom",
      "assignment",
      "midterm",
      "final_exam",
      "total",
      "grade",
      "attendance"
    ];
    const rows = summary.map((student) =>
      [
        student.student_no,
        student.first_name,
        student.last_name,
        student.classroom,
        student.score?.assignment ?? 0,
        student.score?.midterm ?? 0,
        student.score?.final_exam ?? 0,
        student.total,
        student.grade,
        student.attendance ? attendanceLabels[student.attendance.status] : "-"
      ].map(csvCell)
    );
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `classroom-scores-${attendanceDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if ((!accessMode || accessMode === "teacher") && !isLoggedIn) {
    return (
      <main className="app-shell min-h-screen px-4 py-8">
        <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center justify-center">
          <div className="w-full">
            <div className="text-center">
              <div className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-white shadow-2xl shadow-sky-200/80 ring-8 ring-white/70">
                <img className="h-20 w-20 rounded-full object-contain" src="/school-logo.jpg" alt="ตราโรงเรียน" />
              </div>
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.45em] text-sky-600/80">
                ระบบธุรการชั้นเรียน
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-[0.08em] text-ink sm:text-4xl">
                โรงเรียนไทยรัฐวิทยา๔๒
              </h1>
            </div>

            <form onSubmit={handleLogin} className="mt-8 rounded-[2rem] bg-white/95 p-6 shadow-[0_28px_70px_rgba(125,163,219,0.18)] ring-1 ring-white/80 backdrop-blur sm:p-7">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-800">ยินดีต้อนรับ เข้าสู่ระบบ</h2>
                <p className="mt-2 text-sm text-slate-500">
                  เข้าสู่ระบบครูเพื่อจัดการข้อมูลชั้นเรียน
                </p>
              </div>

              <div className="mt-6 space-y-4">
                {isSupabaseConfigured ? (
                  <label className="block text-sm font-semibold text-slate-600">
                    ชื่อผู้ใช้งาน
                    <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 shadow-inner">
                      <span className="text-lg text-sky-600" aria-hidden>
                        ◌
                      </span>
                      <input
                        className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                        placeholder="ชื่อผู้ใช้งาน"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                    </div>
                  </label>
                ) : null}

                <label className="block text-sm font-semibold text-slate-600">
                  รหัสผ่าน
                  <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 shadow-inner">
                    <span className="text-lg text-sky-600" aria-hidden>
                      ◍
                    </span>
                    <input
                      className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                      placeholder="รหัสผ่าน"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </div>
                </label>
              </div>

              <button
                className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-sky-600 to-blue-500 px-4 py-3.5 text-base font-bold text-white shadow-lg shadow-sky-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-200/80"
                type="submit"
              >
                เข้าสู่ระบบ
              </button>

              <p className="mt-5 text-center text-sm text-slate-500">
                โหมด demo ใช้รหัสครู <span className="font-bold text-sky-700">{DEMO_TEACHER_PASSWORD}</span>
              </p>
              {message ? <p className="mt-4 text-center text-sm font-semibold text-sky-600">{message}</p> : null}
            </form>

            <div className="mt-6 text-center text-sm text-slate-500">
              <button className="font-semibold text-sky-700 underline underline-offset-4" onClick={() => setAccessMode("student")} type="button">
                สำหรับนักเรียน กดที่นี่
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (accessMode === "student") {
    return (
      <StudentPortalView
        attendance={attendance}
        assignmentProgress={assignmentProgress}
        assignmentTasks={classAssignments}
        leavePortal={leavePortal}
        lookup={studentLookup}
        savingRecords={savingRecords}
        scores={scores}
        selectedStudentId={selectedStudentId}
        selectedClassLabel={selectedClassLabel}
        setLookup={setStudentLookup}
        setSelectedStudentId={setSelectedStudentId}
        students={students}
      />
    );
  }

  return (
    <main className="app-shell min-h-screen overflow-x-hidden">
      <header className="cute-header">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-100">ระบบธุรการชั้นเรียน</p>
            <h1 className="text-2xl font-bold text-white">
              {selectedClassLabel} ปีการศึกษา {ACADEMIC_YEAR}
            </h1>
          </div>
          <div className="flex w-full flex-col gap-3 lg:w-auto sm:flex-row sm:items-center">
            <select
              className="field w-full min-w-0 sm:w-60"
              value={selectedClassroomKey}
              onChange={(event) => handleClassroomChange(event.target.value)}
            >
              {classroomRosters.map((classroom) => (
                <option key={classroom.key} value={classroom.key}>
                  {classroom.label}
                </option>
              ))}
            </select>
            <div
              className={`flex w-full flex-col gap-3 transition-all duration-300 sm:flex-row sm:items-center ${
                isMobileHeaderCompact
                  ? "max-h-0 overflow-hidden opacity-0 translate-y-1 pointer-events-none sm:max-h-none sm:overflow-visible sm:opacity-100 sm:translate-y-0 sm:pointer-events-auto"
                  : "max-h-56 opacity-100 translate-y-0"
              }`}
            >
              <input
                className="field w-full min-w-0 sm:w-72"
                placeholder="ค้นหาชื่อ เลขที่ หรือห้อง"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button className="soft-button w-full justify-center sm:w-auto" onClick={exportCsv} type="button">
                <span aria-hidden>⇩</span>
                Export CSV
              </button>
              <button className="soft-button w-full justify-center sm:w-auto" onClick={leavePortal} type="button">
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 overflow-x-hidden px-4 py-6 sm:px-6 lg:grid-cols-[220px_1fr]">
        <nav
          className={`cute-nav grid grid-cols-2 gap-2 transition-all duration-300 sm:grid-cols-3 lg:flex lg:flex-col ${
            isMobileHeaderCompact
              ? "max-h-0 overflow-hidden py-0 opacity-0 pointer-events-none lg:max-h-none lg:overflow-visible lg:p-2 lg:opacity-100 lg:pointer-events-auto"
              : "max-h-96 opacity-100"
          }`}
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`flex min-w-0 items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition sm:px-4 ${
                activeTab === tab.key
                  ? "bg-gradient-to-r from-sky-600 via-blue-500 to-indigo-400 text-white shadow-md shadow-sky-200"
                  : "bg-white/90 text-slate-600 ring-1 ring-sky-100 hover:bg-sky-50 hover:text-sky-700"
              }`}
              onClick={() => handleTabChange(tab.key)}
              type="button"
            >
              <span className="grid h-6 w-6 place-items-center rounded-md bg-white/15" aria-hidden>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          ))}
        </nav>

        <section ref={contentRef} className="min-w-0 overflow-x-hidden">
          {message ? (
            <div className="mb-4 rounded-lg border border-gold/70 bg-amber-50 px-4 py-3 text-sm text-slate-700">
              {message}
            </div>
          ) : null}

          {activeTab === "dashboard" ? (
            <DashboardView dashboard={dashboard} summary={summary} />
          ) : null}
          {activeTab === "students" ? (
            <StudentsView
              form={form}
              setForm={setForm}
              addStudent={addStudent}
              removeStudent={removeStudent}
              summary={summary}
            />
          ) : null}
          {activeTab === "attendance" ? (
            <AttendanceView
              attendanceDate={attendanceDate}
              onSave={saveAttendanceRecords}
              setAttendanceDate={setAttendanceDate}
              setAttendanceStatus={setAttendanceStatus}
              setAllPresent={() => {
                summary.forEach((student) => {
                  void setAttendanceStatus(student.id, "present");
                });
              }}
              summary={summary}
            />
          ) : null}
          {activeTab === "tasks" ? (
            <TaskTrackerView
              assignments={classAssignments}
              progress={assignmentProgress}
              selectedTaskId={selectedTaskId}
              setSelectedTaskId={setSelectedTaskId}
              subjectOptions={subjectOptions}
              students={students}
              taskForm={taskForm}
              setTaskForm={setTaskForm}
              addAssignmentTask={addAssignmentTask}
              removeAssignmentTask={removeAssignmentTask}
              updateAssignmentStudentStatus={updateAssignmentStudentStatus}
            />
          ) : null}
          {activeTab === "scores" ? (
            <ScoresView summary={summary} updateScore={updateScore} />
          ) : null}
          {activeTab === "homeroom" ? (
            <HomeroomView
              attendance={attendance}
              classLabel={selectedClassLabel}
              entries={homeroomEntries}
              form={homeroomForm}
              isSaving={isSavingHomeroom}
              message={message}
              onImageChange={handleHomeroomImage}
              onRemove={removeHomeroomEntry}
              onSubmit={addHomeroomEntry}
              setForm={setHomeroomForm}
              students={students}
              teacherNames={selectedTeachers}
            />
          ) : null}
          {activeTab === "savings" ? (
            <SavingsView
              savingDate={savingDate}
              savingMonth={savingMonth}
              records={savingRecords}
              setSavingDate={setSavingDate}
              setSavingMonth={setSavingMonth}
              students={students}
              classLabel={selectedClassLabel}
              teacherNames={selectedTeachers}
              updateSaving={updateSaving}
            />
          ) : null}
          {activeTab === "monthly" ? (
            <MonthlyReportView
              attendance={attendance}
              reportMonth={reportMonth}
              setReportMonth={setReportMonth}
              students={students}
              classLabel={selectedClassLabel}
              teacherNames={selectedTeachers}
            />
          ) : null}
        </section>
      </div>
      <button
        aria-label="กลับขึ้นด้านบน"
        className={`fixed bottom-5 right-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-r from-sky-600 via-blue-500 to-indigo-400 text-xl font-bold text-white shadow-lg shadow-sky-200 transition-all duration-300 md:hidden ${
          showScrollTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        type="button"
      >
        ↑
      </button>
    </main>
  );
}

function DashboardView({
  dashboard,
  summary
}: {
  dashboard: {
    present: number;
    absent: number;
    leave: number;
    late: number;
    pendingTasks: number;
    attendanceRate: number;
    average: number;
  };
  summary: StudentSummary[];
}) {
  const cards = [
    { label: "มาเรียน", value: dashboard.present, tone: "text-sky-700", accent: "from-sky-100 to-cyan-50" },
    { label: "ขาด", value: dashboard.absent, tone: "text-rose-700", accent: "from-rose-100 to-orange-50" },
    { label: "ลา", value: dashboard.leave, tone: "text-indigo-700", accent: "from-indigo-100 to-blue-50" },
    { label: "สาย", value: dashboard.late, tone: "text-amber-700", accent: "from-amber-100 to-yellow-50" },
    { label: "งานค้าง", value: dashboard.pendingTasks, tone: "text-cyan-700", accent: "from-cyan-100 to-sky-50" },
    { label: "อัตรามาเรียน", value: `${dashboard.attendanceRate}%`, tone: "text-blue-600", accent: "from-blue-100 to-indigo-50" },
    { label: "คะแนนเฉลี่ย", value: dashboard.average, tone: "text-indigo-700", accent: "from-indigo-100 to-sky-50" }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className={`cute-stat bg-gradient-to-br ${card.accent}`}>
            <p className="text-sm font-semibold text-slate-500">{card.label}</p>
            <p className={`mt-3 text-4xl font-bold ${card.tone}`}>{card.value}</p>
          </article>
        ))}
      </div>
      <StudentTable summary={summary} compact />
    </div>
  );
}

function StudentPortalView({
  attendance,
  assignmentProgress,
  assignmentTasks,
  leavePortal,
  lookup,
  savingRecords,
  scores,
  selectedStudentId,
  selectedClassLabel,
  setLookup,
  setSelectedStudentId,
  students
}: {
  attendance: AttendanceRecord[];
  assignmentProgress: AssignmentProgress[];
  assignmentTasks: AssignmentTask[];
  leavePortal: () => void;
  lookup: string;
  savingRecords: SavingRecord[];
  scores: ScoreRecord[];
  selectedStudentId: string;
  selectedClassLabel: string;
  setLookup: (value: string) => void;
  setSelectedStudentId: (value: string) => void;
  students: Student[];
}) {
  const matches = students.filter((student) => {
    const haystack = `${student.student_no} ${student.first_name} ${student.last_name} ${student.classroom}`.toLowerCase();
    return haystack.includes(lookup.trim().toLowerCase());
  });
  const selectedStudent =
    students.find((student) => student.id === selectedStudentId) ??
    (matches.length === 1 ? matches[0] : null);
  const studentAttendance = selectedStudent
    ? attendance
        .filter((record) => record.student_id === selectedStudent.id)
        .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date))
    : [];
  const studentSavings = selectedStudent
    ? savingRecords
        .filter((record) => record.student_id === selectedStudent.id)
        .sort((a, b) => b.saving_date.localeCompare(a.saving_date))
    : [];
  const score = selectedStudent ? scores.find((item) => item.student_id === selectedStudent.id) : undefined;
  const total = getTotalScore(score?.assignment, score?.midterm, score?.final_exam);
  const savingsTotal = studentSavings.reduce((sum, record) => sum + Number(record.amount || 0), 0);
  const attendanceSummary = getStudentAttendanceSummary(studentAttendance);
  const studentTasks = selectedStudent
    ? assignmentTasks
        .map((task) => ({
          task,
          progress: assignmentProgress.find(
            (item) => item.assignment_id === task.id && item.student_id === selectedStudent.id
          )
        }))
        .sort((a, b) => a.task.due_date.localeCompare(b.task.due_date))
    : [];
  const missingTasks = studentTasks.filter(({ progress }) => progress?.status === "missing").length;
  const doneTasks = studentTasks.filter(
    ({ progress }) => progress?.status === "submitted" || progress?.status === "checked"
  ).length;

  return (
    <main className="app-shell min-h-screen">
      <header className="cute-header">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-100">Student Portal</p>
            <h1 className="text-2xl font-bold text-white">ตรวจสอบข้อมูลนักเรียน</h1>
            <p className="mt-1 text-sm text-sky-50/90">
              {selectedClassLabel} ปีการศึกษา {ACADEMIC_YEAR}
            </p>
          </div>
          <button className="soft-button" onClick={leavePortal} type="button">กลับหน้าแรก</button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="cute-panel p-5">
          <h2 className="text-lg font-bold text-ink">ค้นหานักเรียน</h2>
          <p className="mt-1 text-sm text-slate-500">กรอกเลขที่ ชื่อ นามสกุล หรือห้อง เพื่อดูข้อมูลของตัวเอง</p>
          <input
            className="field mt-4"
            placeholder="เช่น 101 หรือชื่อของนักเรียน"
            value={lookup}
            onChange={(event) => {
              setLookup(event.target.value);
              setSelectedStudentId("");
            }}
          />
          {lookup.trim() ? (
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((student) => (
                <button
                  key={student.id}
                  className={`rounded-lg border px-4 py-3 text-left transition ${
                    selectedStudent?.id === student.id
                      ? "border-sky-300 bg-sky-50 text-sky-700"
                      : "border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50"
                  }`}
                  onClick={() => setSelectedStudentId(student.id)}
                  type="button"
                >
                  <p className="font-bold">{student.student_no}. {student.first_name} {student.last_name}</p>
                  <p className="text-sm text-slate-500">{student.classroom}</p>
                </button>
              ))}
              {!matches.length ? <p className="text-sm text-slate-500">ไม่พบนักเรียนที่ค้นหา</p> : null}
            </div>
          ) : null}
        </div>

        {selectedStudent ? (
          <div className="mt-6 space-y-6">
            <div className="grid gap-4 md:grid-cols-5">
              <article className="cute-stat bg-gradient-to-br from-blue-100 to-sky-50">
                <p className="text-sm font-semibold text-slate-500">นักเรียน</p>
                <p className="mt-2 text-xl font-bold text-sky-700">{selectedStudent.first_name}</p>
              </article>
              <article className="cute-stat bg-gradient-to-br from-emerald-100 to-teal-50">
                <p className="text-sm font-semibold text-slate-500">มาเรียน</p>
                <p className="mt-2 text-3xl font-bold text-emerald-700">{attendanceSummary.present}</p>
              </article>
              <article className="cute-stat bg-gradient-to-br from-rose-100 to-pink-50">
                <p className="text-sm font-semibold text-slate-500">ลา/ป่วย/ขาด</p>
                <p className="mt-2 text-2xl font-bold text-rose-700">
                  {attendanceSummary.leave}/{attendanceSummary.sick}/{attendanceSummary.absent}
                </p>
              </article>
              <article className="cute-stat bg-gradient-to-br from-sky-100 to-cyan-50">
                <p className="text-sm font-semibold text-slate-500">ยอดออมรวม</p>
                <p className="mt-2 text-3xl font-bold text-sky-700">{formatMoney(savingsTotal)}</p>
              </article>
              <article className="cute-stat bg-gradient-to-br from-cyan-100 to-sky-50">
                <p className="text-sm font-semibold text-slate-500">งานค้าง/ส่งแล้ว</p>
                <p className="mt-2 text-2xl font-bold text-cyan-700">
                  {missingTasks}/{doneTasks}
                </p>
              </article>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <StudentAttendanceCard records={studentAttendance} summary={attendanceSummary} />
              <StudentSavingCard records={studentSavings} />
            </div>
            <StudentScoreCard score={score} total={total} />
            <StudentTaskCard items={studentTasks} />
          </div>
        ) : null}
      </section>
    </main>
  );
}

function StudentAttendanceCard({
  records,
  summary
}: {
  records: AttendanceRecord[];
  summary: ReturnType<typeof getStudentAttendanceSummary>;
}) {
  return (
    <div className="cute-panel p-5">
      <h2 className="text-lg font-bold text-ink">การมาเรียน</h2>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[
          ["มา", summary.present, "text-emerald-700 bg-emerald-50"],
          ["สาย", summary.late, "text-amber-700 bg-amber-50"],
          ["ลา", summary.leave, "text-sky-700 bg-sky-50"],
          ["ป่วย", summary.sick, "text-violet-700 bg-violet-50"],
          ["ขาด", summary.absent, "text-rose-700 bg-rose-50"]
        ].map(([label, value, className]) => (
          <div key={label} className={`rounded-lg px-3 py-2 text-center ${className}`}>
            <p className="text-xs font-semibold">{label}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-2">
        {records.slice(0, 12).map((record) => (
          <div key={record.id} className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-2">
            <span className="text-sm text-slate-600">{formatThaiDate(record.attendance_date)}</span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${attendanceTone[record.status]}`}>
              {attendanceLabels[record.status]}
            </span>
          </div>
        ))}
        {!records.length ? <p className="text-sm text-slate-500">ยังไม่มีข้อมูลการมาเรียน</p> : null}
      </div>
    </div>
  );
}

function StudentSavingCard({ records }: { records: SavingRecord[] }) {
  return (
    <div className="cute-panel p-5">
      <h2 className="text-lg font-bold text-ink">การออมเงิน</h2>
      <div className="mt-4 space-y-2">
        {records.slice(0, 12).map((record) => (
          <div key={record.id} className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-2">
            <span className="text-sm text-slate-600">{formatThaiDate(record.saving_date)}</span>
            <span className="font-bold text-sky-700">{formatMoney(record.amount)} บาท</span>
          </div>
        ))}
        {!records.length ? <p className="text-sm text-slate-500">ยังไม่มีข้อมูลการออมเงิน</p> : null}
      </div>
    </div>
  );
}

function StudentScoreCard({ score, total }: { score?: ScoreRecord; total: number }) {
  return (
    <div className="cute-panel p-5">
      <h2 className="text-lg font-bold text-ink">คะแนน</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <ScoreMiniCard label="เก็บ" value={score?.assignment ?? 0} />
        <ScoreMiniCard label="กลางภาค" value={score?.midterm ?? 0} />
        <ScoreMiniCard label="ปลายภาค" value={score?.final_exam ?? 0} />
        <ScoreMiniCard label="รวม" value={`${total} (${getGrade(total)})`} />
      </div>
    </div>
  );
}

function StudentTaskCard({
  items
}: {
  items: { task: AssignmentTask; progress?: AssignmentProgress }[];
}) {
  return (
    <div className="cute-panel p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink">ติดตามงาน</h2>
          <p className="text-sm text-slate-500">ดูงานที่ได้รับ มีกำหนดส่ง และสถานะล่าสุดของตัวเอง</p>
        </div>
        <p className="text-sm font-semibold text-pink-600">{items.length} งาน</p>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {items.map(({ task, progress }) => (
          <article key={task.id} className="rounded-lg border border-pink-100 bg-white/85 p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-sky-600">{task.subject}</p>
                <h3 className="mt-1 text-base font-bold text-slate-800">{task.title}</h3>
                {task.teacher_name ? (
                  <p className="mt-1 text-xs font-semibold text-violet-600">ครูผู้สั่งงาน: {task.teacher_name}</p>
                ) : null}
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${assignmentStatusTone[progress?.status ?? "pending"]}`}>
                {assignmentStatusLabels[progress?.status ?? "pending"]}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{task.description || "ยังไม่มีรายละเอียดเพิ่มเติม"}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1">กำหนดส่ง {formatThaiDate(task.due_date)}</span>
              {task.link_url ? (
                <a className="rounded-full bg-pink-100 px-3 py-1 font-semibold text-pink-700" href={task.link_url} target="_blank" rel="noreferrer">
                  เปิดลิงก์งาน
                </a>
              ) : null}
            </div>
          </article>
        ))}
        {!items.length ? <p className="text-sm text-slate-500">ยังไม่มีงานที่มอบหมายในห้องนี้</p> : null}
      </div>
    </div>
  );
}

function ScoreMiniCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-white/80 p-4">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-pink-600">{value}</p>
    </div>
  );
}

function TaskTrackerView({
  assignments,
  progress,
  selectedTaskId,
  setSelectedTaskId,
  subjectOptions,
  students,
  taskForm,
  setTaskForm,
  addAssignmentTask,
  removeAssignmentTask,
  updateAssignmentStudentStatus
}: {
  assignments: AssignmentTask[];
  progress: AssignmentProgress[];
  selectedTaskId: string;
  setSelectedTaskId: (value: string) => void;
  subjectOptions: { subject: string; teacher: string }[];
  students: Student[];
  taskForm: typeof emptyTaskForm;
  setTaskForm: (value: typeof emptyTaskForm) => void;
  addAssignmentTask: (event: FormEvent) => void;
  removeAssignmentTask: (taskId: string) => void;
  updateAssignmentStudentStatus: (
    assignmentId: string,
    studentId: string,
    status: AssignmentStatus
  ) => void;
}) {
  const selectedTask =
    assignments.find((task) => task.id === selectedTaskId) ?? assignments[0] ?? null;
  const stats = assignments.reduce(
    (acc, task) => {
      const taskRows = progress.filter((item) => item.assignment_id === task.id);
      acc.total += 1;
      acc.pending += taskRows.filter((item) => item.status === "pending").length;
      acc.missing += taskRows.filter((item) => item.status === "missing").length;
      acc.done += taskRows.filter((item) => item.status === "submitted" || item.status === "checked").length;
      return acc;
    },
    { total: 0, pending: 0, missing: 0, done: 0 }
  );

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="cute-panel p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-sky-600">ระบบติดตามงานนักเรียน</p>
              <h2 className="text-2xl font-bold text-ink">งานแต่ละชิ้น สถานะของแต่ละคน ดูจบในหน้าเดียว</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                เหมาะกับใช้ตามงานค้าง งานที่ส่งแล้ว งานที่ตรวจแล้ว และงานที่ใกล้ถึงกำหนด
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm sm:w-64">
              <TaskStatPill label="งานทั้งหมด" value={stats.total} tone="bg-sky-100 text-sky-700" />
              <TaskStatPill label="ยังไม่ส่ง" value={stats.pending} tone="bg-slate-100 text-slate-700" />
              <TaskStatPill label="ค้างส่ง" value={stats.missing} tone="bg-rose-100 text-rose-700" />
              <TaskStatPill label="ส่งแล้ว" value={stats.done} tone="bg-emerald-100 text-emerald-700" />
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {assignments.map((task) => {
              const taskRows = progress.filter((item) => item.assignment_id === task.id);
              const doneCount = taskRows.filter(
                (item) => item.status === "submitted" || item.status === "checked"
              ).length;
              const percent = students.length ? Math.round((doneCount / students.length) * 100) : 0;

              return (
                <button
                  key={task.id}
                  className={`rounded-lg border p-4 text-left transition ${
                    selectedTask?.id === task.id
                      ? "border-sky-300 bg-gradient-to-br from-sky-50 to-blue-50 shadow-sm"
                      : "border-white/80 bg-white/85 hover:border-sky-200 hover:bg-sky-50/60"
                  }`}
                  onClick={() => setSelectedTaskId(task.id)}
                  type="button"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-sky-600">{task.subject}</p>
                      <h3 className="mt-1 text-base font-bold text-slate-800">{task.title}</h3>
                      {task.teacher_name ? (
                        <p className="mt-1 text-xs font-semibold text-indigo-600">ผู้สั่งงาน: {task.teacher_name}</p>
                      ) : null}
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-sky-100">
                      {percent}%
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                    {task.description || "ยังไม่มีรายละเอียดเพิ่มเติม"}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                      กำหนดส่ง {formatThaiDate(task.due_date)}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                      ส่งแล้ว {doneCount}/{students.length}
                    </span>
                  </div>
                </button>
              );
            })}
            {!assignments.length ? <p className="text-sm text-slate-500">ยังไม่มีงานในห้องนี้</p> : null}
          </div>
        </div>

        <form className="cute-panel p-5" onSubmit={addAssignmentTask}>
          <p className="text-sm font-semibold text-violet-600">เพิ่มงานใหม่</p>
          <h3 className="mt-1 text-xl font-bold text-ink">มอบหมายงานให้ทั้งห้อง</h3>
          <div className="mt-4 space-y-4">
            <label className="block text-sm font-semibold text-slate-700">
              ชื่องาน
              <input
                className="field mt-2"
                value={taskForm.title}
                onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-slate-700">
                รายวิชา
                <select
                  className="field mt-2"
                  value={taskForm.subject}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      subject: event.target.value,
                      teacher_name:
                        subjectOptions.find((item) => item.subject === event.target.value)?.teacher || ""
                    })
                  }
                >
                  <option value="">เลือกวิชา</option>
                  {subjectOptions.map((item) => (
                    <option key={item.subject} value={item.subject}>
                      {item.subject}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                กำหนดส่ง
                <input
                  className="field mt-2"
                  type="date"
                  value={taskForm.due_date}
                  onChange={(event) => setTaskForm({ ...taskForm, due_date: event.target.value })}
                />
              </label>
            </div>
            <label className="block text-sm font-semibold text-slate-700">
              ครูผู้สั่งงาน
              <input
                className="field mt-2 bg-sky-50"
                value={taskForm.teacher_name}
                onChange={(event) => setTaskForm({ ...taskForm, teacher_name: event.target.value })}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              รายละเอียด
              <textarea
                className="field mt-2 min-h-28 resize-y"
                value={taskForm.description}
                onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              ลิงก์งาน/ห้องเรียนออนไลน์
              <input
                className="field mt-2"
                placeholder="https://..."
                value={taskForm.link_url}
                onChange={(event) => setTaskForm({ ...taskForm, link_url: event.target.value })}
              />
            </label>
            <button className="primary-button w-full" type="submit">
              เพิ่มงานเข้าระบบ
            </button>
          </div>
        </form>
      </section>

      <section className="cute-panel p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-600">ติดตามรายบุคคล</p>
            <h3 className="text-xl font-bold text-ink">
              {selectedTask ? selectedTask.title : "เลือกงานจากด้านบน"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {selectedTask ? `กำหนดส่ง ${formatThaiDate(selectedTask.due_date)} • ${selectedTask.subject}` : "เมื่อเลือกงานแล้ว จะสามารถเปลี่ยนสถานะงานของนักเรียนแต่ละคนได้"}
            </p>
          </div>
          {selectedTask ? (
            <button className="soft-button" onClick={() => removeAssignmentTask(selectedTask.id)} type="button">
              ลบงานนี้
            </button>
          ) : null}
        </div>

        {selectedTask ? (
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="bg-gradient-to-r from-sky-50 via-blue-50 to-cyan-50 text-slate-600">
                  <th className="border border-sky-100 px-3 py-3 text-left">เลขที่</th>
                  <th className="border border-sky-100 px-3 py-3 text-left">ชื่อ - นามสกุล</th>
                  <th className="border border-sky-100 px-3 py-3 text-left">สถานะงาน</th>
                  <th className="border border-sky-100 px-3 py-3 text-left">สรุป</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const studentProgress =
                    progress.find(
                      (item) =>
                        item.assignment_id === selectedTask.id && item.student_id === student.id
                    ) ?? null;
                  const currentStatus = studentProgress?.status ?? "pending";

                  return (
                    <tr key={student.id} className="border-b border-sky-50">
                      <td className="border border-sky-100 px-3 py-3">{student.student_no}</td>
                      <td className="border border-sky-100 px-3 py-3 font-semibold text-slate-700">
                        {student.first_name} {student.last_name}
                      </td>
                      <td className="border border-sky-100 px-3 py-3">
                        <div className="flex flex-wrap gap-2">
                          {(Object.keys(assignmentStatusLabels) as AssignmentStatus[]).map((status) => (
                            <button
                              key={status}
                              className={`rounded-full px-3 py-1 text-xs font-bold ring-1 transition ${
                                currentStatus === status
                                  ? assignmentStatusTone[status]
                                  : "bg-white text-slate-500 ring-slate-200 hover:bg-slate-50"
                              }`}
                              onClick={() =>
                                void updateAssignmentStudentStatus(selectedTask.id, student.id, status)
                              }
                              type="button"
                            >
                              {assignmentStatusLabels[status]}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="border border-sky-100 px-3 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${assignmentStatusTone[currentStatus]}`}>
                          {assignmentStatusLabels[currentStatus]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        {selectedTask ? (
          <div className="mt-4 grid gap-3 md:hidden">
            {students.map((student) => {
              const studentProgress =
                progress.find(
                  (item) => item.assignment_id === selectedTask.id && item.student_id === student.id
                ) ?? null;
              const currentStatus = studentProgress?.status ?? "pending";

              return (
                <article
                  key={student.id}
                  className="rounded-lg border border-sky-100 bg-white/90 p-4 shadow-sm shadow-sky-100/70"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">เลขที่ {student.student_no}</p>
                      <h4 className="mt-1 text-sm font-bold text-slate-800">
                        {student.first_name} {student.last_name}
                      </h4>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${assignmentStatusTone[currentStatus]}`}
                    >
                      {assignmentStatusLabels[currentStatus]}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(Object.keys(assignmentStatusLabels) as AssignmentStatus[]).map((status) => (
                      <button
                        key={status}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 transition ${
                          currentStatus === status
                            ? assignmentStatusTone[status]
                            : "bg-white text-slate-500 ring-slate-200 hover:bg-slate-50"
                        }`}
                        onClick={() =>
                          void updateAssignmentStudentStatus(selectedTask.id, student.id, status)
                        }
                        type="button"
                      >
                        {assignmentStatusLabels[status]}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">ยังไม่มีงานให้ติดตามในห้องนี้</p>
        )}
      </section>
    </div>
  );
}

function TaskStatPill({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={`rounded-lg px-3 py-3 ${tone}`}>
      <p className="text-xs font-semibold">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function StudentsView({
  form,
  setForm,
  addStudent,
  removeStudent,
  summary
}: {
  form: typeof emptyStudent;
  setForm: (value: typeof emptyStudent) => void;
  addStudent: (event: FormEvent) => void;
  removeStudent: (id: string) => void;
  summary: StudentSummary[];
}) {
  return (
    <div className="space-y-6">
      <form onSubmit={addStudent} className="cute-panel p-5">
        <h2 className="text-lg font-bold text-ink">เพิ่มนักเรียน</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            ["student_no", "เลขที่"],
            ["first_name", "ชื่อ"],
            ["last_name", "นามสกุล"],
            ["classroom", "ห้อง"],
            ["email", "อีเมล"],
            ["phone", "โทรศัพท์"]
          ].map(([key, label]) => (
            <label key={key} className="text-sm font-semibold text-slate-600">
              {label}
              <input
                className="field mt-2"
                value={form[key as keyof typeof emptyStudent]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
            </label>
          ))}
        </div>
        <button className="primary-button mt-4" type="submit">
          <span aria-hidden>+</span>
          เพิ่มรายชื่อ
        </button>
      </form>

      <StudentTable summary={summary} onDelete={removeStudent} />
    </div>
  );
}

function AttendanceView({
  attendanceDate,
  onSave,
  setAllPresent,
  setAttendanceDate,
  setAttendanceStatus,
  summary
}: {
  attendanceDate: string;
  onSave: () => void;
  setAllPresent: () => void;
  setAttendanceDate: (value: string) => void;
  setAttendanceStatus: (studentId: string, status: AttendanceStatus) => void;
  summary: StudentSummary[];
}) {
  const statuses: AttendanceStatus[] = ["present", "late", "leave", "absent"];

  return (
    <div className="cute-panel p-5">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink">เช็กชื่อรายวัน</h2>
          <p className="mt-1 text-sm text-slate-500">เลือกสถานะ มา / ขาด / ลา / สาย</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <button className="primary-button" onClick={setAllPresent} type="button">
            <span aria-hidden>✓</span>
            เลือกมาทั้งหมด
          </button>
          <button className="soft-button" onClick={onSave} type="button">
            <span aria-hidden>💾</span>
            บันทึกการเช็กชื่อ
          </button>
          <label className="text-sm font-semibold text-slate-600">
            วันที่
            <input
              className="field mt-2"
              type="date"
              value={attendanceDate}
              onChange={(event) => setAttendanceDate(event.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="border-b border-slate-200 px-3 py-3">เลขที่</th>
              <th className="border-b border-slate-200 px-3 py-3">ชื่อ-นามสกุล</th>
              <th className="border-b border-slate-200 px-3 py-3">สถานะ</th>
              <th className="border-b border-slate-200 px-3 py-3">เลือก</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((student) => (
              <tr key={student.id}>
                <td className="border-b border-slate-100 px-3 py-3 font-semibold">{student.student_no}</td>
                <td className="border-b border-slate-100 px-3 py-3">
                  {student.first_name} {student.last_name}
                </td>
                <td className="border-b border-slate-100 px-3 py-3">
                  {student.attendance ? (
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${attendanceTone[student.attendance.status]}`}>
                      {attendanceLabels[student.attendance.status]}
                    </span>
                  ) : (
                    <span className="text-slate-400">ยังไม่เช็ก</span>
                  )}
                </td>
                <td className="border-b border-slate-100 px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    {statuses.map((status) => (
                      <button
                        key={status}
                        className={`rounded-lg px-3 py-2 text-xs font-bold ring-1 transition ${
                          student.attendance?.status === status
                            ? attendanceTone[status]
                            : "bg-white text-slate-600 ring-slate-200 hover:text-mint"
                        }`}
                        onClick={() => setAttendanceStatus(student.id, status)}
                        type="button"
                      >
                        {attendanceLabels[status]}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {summary.map((student) => (
          <article key={student.id} className="rounded-lg border border-sky-100 bg-white/90 p-4 shadow-sm shadow-sky-100/70">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">เลขที่ {student.student_no}</p>
                <h3 className="mt-1 text-sm font-bold text-slate-800">
                  {student.first_name} {student.last_name}
                </h3>
              </div>
              {student.attendance ? (
                <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${attendanceTone[student.attendance.status]}`}>
                  {attendanceLabels[student.attendance.status]}
                </span>
              ) : (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">ยังไม่เช็ก</span>
              )}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {statuses.map((status) => (
                <button
                  key={status}
                  className={`rounded-lg px-3 py-2.5 text-xs font-bold ring-1 transition ${
                    student.attendance?.status === status
                      ? attendanceTone[status]
                      : "bg-white text-slate-600 ring-slate-200 hover:text-sky-700"
                  }`}
                  onClick={() => setAttendanceStatus(student.id, status)}
                  type="button"
                >
                  {attendanceLabels[status]}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-5 flex justify-end md:hidden">
        <button className="primary-button w-full sm:w-auto" onClick={onSave} type="button">
          <span aria-hidden>💾</span>
          บันทึกการเช็กชื่อ
        </button>
      </div>
    </div>
  );
}

function ScoresView({
  summary,
  updateScore
}: {
  summary: StudentSummary[];
  updateScore: (
    studentId: string,
    key: keyof Omit<ScoreRecord, "id" | "student_id">,
    value: number
  ) => void;
}) {
  return (
    <div className="cute-panel p-5">
      <h2 className="text-lg font-bold text-ink">บันทึกคะแนน</h2>
      <p className="mt-1 text-sm text-slate-500">คะแนนเก็บ 30, กลางภาค 30, ปลายภาค 40 รวม 100 คะแนน</p>
      <div className="mt-5 hidden overflow-x-auto md:block">
        <table className="w-full min-w-[820px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="border-b border-slate-200 px-3 py-3">เลขที่</th>
              <th className="border-b border-slate-200 px-3 py-3">ชื่อ-นามสกุล</th>
              <th className="border-b border-slate-200 px-3 py-3">คะแนนเก็บ</th>
              <th className="border-b border-slate-200 px-3 py-3">กลางภาค</th>
              <th className="border-b border-slate-200 px-3 py-3">ปลายภาค</th>
              <th className="border-b border-slate-200 px-3 py-3">รวม</th>
              <th className="border-b border-slate-200 px-3 py-3">เกรด</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((student) => (
              <tr key={student.id}>
                <td className="border-b border-slate-100 px-3 py-3 font-semibold">{student.student_no}</td>
                <td className="border-b border-slate-100 px-3 py-3">
                  {student.first_name} {student.last_name}
                </td>
                {(["assignment", "midterm", "final_exam"] as const).map((key) => (
                  <td key={key} className="border-b border-slate-100 px-3 py-3">
                    <input
                      className="field w-24"
                      min={0}
                      max={key === "final_exam" ? 40 : 30}
                      type="number"
                      value={student.score?.[key] ?? 0}
                      onChange={(event) => updateScore(student.id, key, Number(event.target.value))}
                    />
                  </td>
                ))}
                <td className="border-b border-slate-100 px-3 py-3 text-lg font-bold text-ink">{student.total}</td>
                <td className="border-b border-slate-100 px-3 py-3">
                  <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-bold text-sky-700 ring-1 ring-sky-200">
                    {student.grade}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 space-y-3 md:hidden">
        {summary.map((student) => (
          <article key={student.id} className="rounded-lg border border-sky-100 bg-white/90 p-4 shadow-sm shadow-sky-100/70">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">เลขที่ {student.student_no}</p>
                <h3 className="mt-1 text-sm font-bold text-slate-800">
                  {student.first_name} {student.last_name}
                </h3>
              </div>
              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-700 ring-1 ring-sky-200">
                {student.grade}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {([
                ["assignment", "เก็บ"],
                ["midterm", "กลางภาค"],
                ["final_exam", "ปลายภาค"]
              ] as const).map(([key, label]) => (
                <label key={key} className="text-xs font-semibold text-slate-600">
                  {label}
                  <input
                    className="field mt-1"
                    min={0}
                    max={key === "final_exam" ? 40 : 30}
                    type="number"
                    value={student.score?.[key] ?? 0}
                    onChange={(event) => updateScore(student.id, key, Number(event.target.value))}
                  />
                </label>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-sky-50 px-3 py-2">
              <span className="text-sm font-semibold text-slate-600">รวม</span>
              <span className="text-lg font-bold text-sky-700">{student.total}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function HomeroomView({
  attendance,
  classLabel,
  entries,
  form,
  isSaving,
  message,
  onImageChange,
  onRemove,
  onSubmit,
  setForm,
  students,
  teacherNames
}: {
  attendance: AttendanceRecord[];
  classLabel: string;
  entries: HomeroomEntry[];
  form: typeof emptyHomeroom;
  isSaving: boolean;
  message: string;
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
  onSubmit: (event: FormEvent) => void;
  setForm: (value: typeof emptyHomeroom) => void;
  students: Student[];
  teacherNames: string;
}) {
  const [dailyPrintId, setDailyPrintId] = useState<string | null>(null);
  const [monthlyHomeroomMonth, setMonthlyHomeroomMonth] = useState(todayIso.slice(0, 7));
  const [historyDate, setHistoryDate] = useState(form.homeroom_date);
  const sortedStudents = [...students].sort(compareStudentNo);
  const normalizedClassLabel = normalizeClassroomCatalogKey(classLabel);
  const classEntries = entries.filter((entry) => {
    const normalizedEntryClassroom = normalizeClassroomCatalogKey(String(entry.classroom ?? ""));
    return !normalizedClassLabel || normalizedEntryClassroom === normalizedClassLabel;
  });
  const normalizedHistoryDate = normalizeDateOnly(historyDate);
  const selectedDateEntries = classEntries.filter(
    (entry) => normalizeDateOnly(entry.homeroom_date) === normalizedHistoryDate
  );
  const selectedMonth = normalizedHistoryDate.slice(0, 7);
  const [selectedYear, selectedMonthNumber] = selectedMonth.split("-").map(Number);
  const missingHomeroomDates =
    selectedYear && selectedMonthNumber
      ? getDaysInMonth(selectedYear, selectedMonthNumber).filter(
          (day) =>
            !isWeekend(day) &&
            !classEntries.some((entry) => normalizeDateOnly(entry.homeroom_date) === toIsoDate(day))
        )
      : [];

  function printDaily(entryId: string) {
    setDailyPrintId(entryId);
    window.setTimeout(() => printWithMode("printing-homeroom-daily", "portrait"), 80);
  }

  useEffect(() => {
    setHistoryDate(form.homeroom_date);
  }, [form.homeroom_date]);

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="cute-panel no-print p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">บันทึกโฮมรูม</h2>
            <p className="mt-1 text-sm text-slate-500">
              บันทึกว่าวันนี้โฮมรูมเรื่องอะไร พร้อมแนบรูปกิจกรรม
            </p>
          </div>
          <label className="text-sm font-semibold text-slate-600">
            วันที่
            <input
              className="field mt-2"
              type="date"
              value={form.homeroom_date}
              onChange={(event) => setForm({ ...form, homeroom_date: event.target.value })}
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-600">
              หัวข้อโฮมรูม
              <input
                className="field mt-2"
                placeholder="เช่น ระเบียบวินัย การแต่งกาย การเตรียมสอบ"
                value={form.topic}
                onChange={(event) => setForm({ ...form, topic: event.target.value })}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-600">
              บันทึกรายละเอียด
              <textarea
                className="field mt-2 min-h-36 resize-y"
                placeholder="สรุปเรื่องที่พูดคุย ข้อตกลง หรือสิ่งที่มอบหมายให้นักเรียน"
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
              />
            </label>
          </div>

          <div className="rounded-lg border border-dashed border-pink-200 bg-pink-50/70 p-3">
            <label className="block text-sm font-semibold text-slate-600">
              รูปภาพกิจกรรม
              <input
                className="mt-2 block w-full text-sm"
                accept="image/*"
                multiple
                type="file"
                onChange={onImageChange}
              />
            </label>
            <div className="mt-3 grid min-h-52 place-items-center overflow-hidden rounded-lg bg-white p-2 ring-1 ring-slate-200">
              {form.image_urls.length ? (
                <div className="grid w-full grid-cols-2 gap-2">
                  {form.image_urls.map((imageUrl, index) => (
                    <div key={`${imageUrl}-${index}`} className="group relative overflow-hidden rounded-lg">
                      <img className="aspect-[4/3] w-full object-cover" src={imageUrl} alt={`รูปกิจกรรมโฮมรูมที่เลือก ${index + 1}`} />
                      <button
                        className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-md bg-white/90 text-sm font-bold text-coral shadow-sm"
                        onClick={() =>
                          setForm({
                            ...form,
                            image_urls: form.image_urls.filter((_, imageIndex) => imageIndex !== index)
                          })
                        }
                        title="ลบรูป"
                        type="button"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="px-4 text-center text-sm text-slate-400">ยังไม่ได้เลือกรูป</span>
              )}
            </div>
            {form.image_urls.length ? (
              <button
                className="soft-button mt-3 w-full"
                onClick={() => setForm({ ...form, image_urls: [] })}
                type="button"
              >
                ลบรูปทั้งหมด
              </button>
            ) : null}
          </div>
        </div>

        <button className="primary-button mt-4 disabled:cursor-wait disabled:opacity-70" disabled={isSaving} type="submit">
          <span aria-hidden>＋</span>
          {isSaving ? "กำลังบันทึกโฮมรูม..." : "บันทึกโฮมรูม"}
        </button>
        {message ? (
          <div className="mt-3 rounded-lg border border-gold/70 bg-amber-50 px-4 py-3 text-sm text-slate-700">
            {message}
          </div>
        ) : null}
        <div
          className={`mt-3 rounded-lg px-4 py-3 text-sm font-semibold ${
            selectedDateEntries.length
              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          {selectedDateEntries.length
            ? `วันที่ ${formatThaiDate(normalizedHistoryDate)} บันทึกโฮมรูมแล้ว ${selectedDateEntries.length} รายการ`
            : `วันที่ ${formatThaiDate(normalizedHistoryDate)} ยังไม่ได้บันทึกโฮมรูม`}
        </div>
        {missingHomeroomDates.length ? (
          <div className="mt-3 rounded-lg border border-sky-100 bg-sky-50/80 px-4 py-3">
            <p className="text-sm font-semibold text-sky-700">วันที่ในเดือนนี้ที่ยังไม่ได้บันทึกโฮมรูม</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {missingHomeroomDates.map((day) => (
                <button
                  key={toIsoDate(day)}
                  className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200"
                  onClick={() => {
                    const nextDate = toIsoDate(day);
                    setForm({ ...form, homeroom_date: nextDate });
                    setHistoryDate(nextDate);
                  }}
                  type="button"
                >
                  {toThaiNumeral(day.getDate())}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </form>

      <div className="cute-panel p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">ประวัติโฮมรูมของวันที่เลือก</h2>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-slate-500">{selectedDateEntries.length} รายการ</span>
            <input
              className="field no-print w-44"
              type="date"
              value={historyDate}
              onChange={(event) => setHistoryDate(event.target.value)}
            />
            <input
              className="field no-print w-40"
              type="month"
              value={monthlyHomeroomMonth}
              onChange={(event) => setMonthlyHomeroomMonth(event.target.value)}
            />
            <button className="soft-button no-print" onClick={printHomeroomReport} type="button">
              <span aria-hidden>⎙</span>
              พิมพ์รายเดือน
            </button>
          </div>
        </div>
        {selectedDateEntries.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {selectedDateEntries.map((entry) => (
              <article key={entry.id} className="homeroom-card rounded-lg border border-sky-100 bg-white/95 p-4 shadow-sm shadow-sky-100/70">
                {getHomeroomImages(entry).length ? (
                  <div className="homeroom-images mb-3 grid gap-2 sm:grid-cols-2">
                    {getHomeroomImages(entry).map((imageUrl, index) => (
                      <img
                        key={`${entry.id}-${index}`}
                        className="aspect-[16/10] w-full rounded-lg object-cover"
                        src={imageUrl}
                        alt={`รูปกิจกรรม ${entry.topic} ${index + 1}`}
                      />
                    ))}
                  </div>
                ) : null}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-sky-600">{formatThaiDate(entry.homeroom_date)}</p>
                    <h3 className="mt-1 text-base font-bold text-ink">{entry.topic}</h3>
                  </div>
                  <button className="icon-button no-print shrink-0" onClick={() => onRemove(entry.id)} title="ลบบันทึก" type="button">
                    ×
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">{entry.note}</p>
                <button className="soft-button no-print mt-4" onClick={() => printDaily(entry.id)} type="button">
                  <span aria-hidden>⎙</span>
                  พิมพ์รายวัน
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-sky-50 px-4 py-8 text-center text-sm text-slate-500">
            ยังไม่มีบันทึกโฮมรูมในวันที่เลือก
          </div>
        )}
      </div>

      <HomeroomMonthlySummaryReport
        attendance={attendance}
        classLabel={classLabel}
        entries={classEntries}
        reportMonth={monthlyHomeroomMonth}
        students={sortedStudents}
        teacherNames={teacherNames}
      />

      {selectedDateEntries.map((entry) => (
        <HomeroomDailyReport
          key={`daily-${entry.id}`}
          attendance={attendance}
          classLabel={classLabel}
          entry={entry}
          isSelected={dailyPrintId === entry.id}
          students={sortedStudents}
          teacherNames={teacherNames}
        />
      ))}
    </div>
  );
}

function HomeroomMonthlySummaryReport({
  attendance,
  classLabel,
  entries,
  reportMonth,
  students,
  teacherNames
}: {
  attendance: AttendanceRecord[];
  classLabel: string;
  entries: HomeroomEntry[];
  reportMonth: string;
  students: Student[];
  teacherNames: string;
}) {
  const [year, month] = reportMonth.split("-").map(Number);
  const days = getDaysInMonth(year, month);
  const thaiYear = year + 543;
  const monthName = thaiMonths[month - 1] ?? "";
  const schoolDays = days.filter((day) => !isWeekend(day)).length;
  const monthlyEntries = entries.filter((entry) => entry.homeroom_date.startsWith(reportMonth));
  const activityImages = pickMonthlyHomeroomImages(monthlyEntries);

  return (
    <section className="homeroom-print print-sheet p-5">
      <img className="print-logo" src="/school-logo.jpg" alt="ตราโรงเรียน" />
      <div className="homeroom-monthly-header text-center">
        <h2 className="text-lg font-bold">
          สรุปบันทึกกิจกรรมโฮมรูม (Homeroom) ภาคเรียนที่ ๑ ปีการศึกษา {toThaiNumeral(ACADEMIC_YEAR)}
        </h2>
        <div className="mt-2 grid grid-cols-2 gap-6 text-left text-sm">
          <p>ชั้น {toThaiNumeral(classLabel)}</p>
          <p>ประจำเดือน {monthName} พ.ศ. {toThaiNumeral(thaiYear)}</p>
        </div>
      </div>

      <table className="homeroom-monthly-table mt-3 w-full border-collapse text-center text-[10px] text-slate-900">
        <thead>
          <tr>
            <th className="border border-slate-700 px-1 py-1" rowSpan={2}>ที่</th>
            <th className="border border-slate-700 px-1 py-1" rowSpan={2}>ชื่อ-สกุล</th>
            <th className="border border-slate-700 px-1 py-1" colSpan={days.length}>วันที่</th>
            <th className="border border-slate-700 px-1 py-1" rowSpan={2}>จำนวนวันเต็ม</th>
            <th className="border border-slate-700 px-1 py-1" rowSpan={2}>จำนวนมาเรียน</th>
            <th className="border border-slate-700 px-1 py-1" rowSpan={2}>ร้อยละ</th>
            <th className="border border-slate-700 px-1 py-1" colSpan={4}>รวม</th>
          </tr>
          <tr>
            {days.map((day) => (
              <th key={day.toISOString()} className="border border-slate-700 px-0.5 py-1">
                {isWeekend(day) ? weekendLabel(day) : toThaiNumeral(day.getDate())}
              </th>
            ))}
            {["ข", "ล", "ม", "ส"].map((label) => (
              <th key={label} className="border border-slate-700 px-1 py-1">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((student, index) => {
            const records = attendance.filter(
              (record) => record.student_id === student.id && record.attendance_date.startsWith(reportMonth)
            );
            const presentDays = records.filter((record) => record.status === "present" || record.status === "late").length;
            const absent = records.filter((record) => record.status === "absent").length;
            const leave = records.filter((record) => record.status === "leave").length;
            const present = records.filter((record) => record.status === "present").length;
            const late = records.filter((record) => record.status === "late").length;

            return (
              <tr key={student.id}>
                <td className="border border-slate-700 px-1 py-1">{toThaiNumeral(index + 1)}</td>
                <td className="border border-slate-700 px-1 py-1 text-left">
                  {student.first_name} {student.last_name}
                </td>
                {days.map((day) => (
                  <td key={day.toISOString()} className="border border-slate-700 px-0.5 py-1">
                    {isWeekend(day)
                      ? ""
                      : attendanceMark(records.find((record) => record.attendance_date === toIsoDate(day))?.status)}
                  </td>
                ))}
                <td className="border border-slate-700 px-1 py-1">{toThaiNumeral(schoolDays)}</td>
                <td className="border border-slate-700 px-1 py-1">{presentDays ? toThaiNumeral(presentDays) : ""}</td>
                <td className="border border-slate-700 px-1 py-1">{formatPercent(presentDays, schoolDays)}</td>
                <td className="border border-slate-700 px-1 py-1">{absent ? toThaiNumeral(absent) : ""}</td>
                <td className="border border-slate-700 px-1 py-1">{leave ? toThaiNumeral(leave) : ""}</td>
                <td className="border border-slate-700 px-1 py-1">{present ? toThaiNumeral(present) : ""}</td>
                <td className="border border-slate-700 px-1 py-1">{late ? toThaiNumeral(late) : ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="mt-4">
        <p className="mb-2 text-sm font-semibold">สรุปภาพกิจกรรมโฮมรูม (Homeroom)</p>
        <div className="grid min-h-48 grid-cols-2 gap-4">
          {[0, 1].map((index) => (
            <div key={index} className="grid aspect-square place-items-center border border-sky-400 text-sm">
              {activityImages[index] ? (
                <img className="h-full max-h-40 w-full object-cover" src={activityImages[index]} alt={`ภาพกิจกรรมโฮมรูม ${index + 1}`} />
              ) : (
                <span>รูปภาพ</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-8 text-center text-sm">
        <div>
          <p>ลงชื่อ....................................................................</p>
          <p>({teacherNames})</p>
          <p>ครูประจำชั้น</p>
        </div>
        <div>
          <p>ลงชื่อ....................................................................</p>
          <p>({SCHOOL_DIRECTOR})</p>
          <p>ผู้อำนวยการโรงเรียนไทยรัฐวิทยา๔๒ (บ้านเนินแร่ฯ)</p>
        </div>
      </div>
    </section>
  );
}

function HomeroomDailyReport({
  attendance,
  classLabel,
  entry,
  isSelected,
  students,
  teacherNames
}: {
  attendance: AttendanceRecord[];
  classLabel: string;
  entry: HomeroomEntry;
  isSelected: boolean;
  students: Student[];
  teacherNames: string;
}) {
  const dayRecords = attendance.filter((record) => record.attendance_date === entry.homeroom_date);
  const rows = Array.from({ length: 30 }, (_, index) => students[index] ?? null);
  const leftRows = rows.slice(0, 15);
  const rightRows = rows.slice(15, 30);
  const counts = {
    absent: countDailyStatus(students, dayRecords, "absent"),
    leave: countDailyStatus(students, dayRecords, "leave"),
    present: countDailyStatus(students, dayRecords, "present"),
    late: countDailyStatus(students, dayRecords, "late")
  };
  const totalStudents = students.length;
  const topics = buildHomeroomTopicLines(entry);
  const image = getHomeroomImages(entry)[0];

  return (
    <div className={`homeroom-daily-report ${isSelected ? "homeroom-daily-selected" : ""}`}>
          <section className="homeroom-daily-page print-sheet">
            <img className="print-logo" src="/school-logo.jpg" alt="ตราโรงเรียน" />
            <div className="homeroom-daily-header text-center">
              <h2 className="text-lg font-bold">
                บันทึกกิจกรรมโฮมรูม (Homeroom) ภาคเรียนที่ ๑ ปีการศึกษา {toThaiNumeral(ACADEMIC_YEAR)}
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-6 text-left text-sm">
                <p>ชั้น {toThaiNumeral(classLabel)}</p>
                <p>วันที่ {formatThaiDate(entry.homeroom_date)}</p>
              </div>
            </div>

            <table className="homeroom-daily-table mt-3 w-full border-collapse text-sm">
              <thead>
                <tr>
                  {["ที่", "ชื่อ-สกุล", "ขาด", "ลา", "มา", "สาย", "ที่", "ชื่อ-สกุล", "ขาด", "ลา", "มา", "สาย"].map(
                    (label, index) => (
                      <th key={`${label}-${index}`} className="border border-slate-700 px-1 py-1">
                        {label}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {leftRows.map((leftStudent, index) => {
                  const rightStudent = rightRows[index];
                  return (
                    <tr key={index}>
                      <DailyStudentCells attendance={dayRecords} number={index + 1} student={leftStudent} />
                      <DailyStudentCells attendance={dayRecords} number={index + 16} student={rightStudent} />
                    </tr>
                  );
                })}
              </tbody>
            </table>

              <HomeroomDailyFooter
                counts={counts}
                image={image}
                teacherNames={teacherNames}
                topics={topics}
                totalStudents={totalStudents}
              />
          </section>
    </div>
  );
}

function HomeroomDailyFooter({
  counts,
  image,
  teacherNames,
  topics,
  totalStudents
}: {
  counts: {
    absent: number;
    leave: number;
    present: number;
    late: number;
  };
  image?: string;
  teacherNames: string;
  topics: string[];
  totalStudents: number;
}) {
  return (
    <>
      <table className="homeroom-summary-table mt-3 w-full border-collapse text-center text-sm">
        <tbody>
          <tr>
            <td className="border border-slate-700 px-2 py-1 text-left">จำนวนนักเรียนทั้งหมด (คน)</td>
            <td className="border border-slate-700 px-2 py-1">ขาด</td>
            <td className="border border-slate-700 px-2 py-1">ลา</td>
            <td className="border border-slate-700 px-2 py-1">มา</td>
            <td className="border border-slate-700 px-2 py-1">สาย</td>
          </tr>
          <tr>
            <td className="border border-slate-700 px-2 py-1">{toThaiNumeral(totalStudents)}</td>
            <td className="border border-slate-700 px-2 py-1">{counts.absent ? toThaiNumeral(counts.absent) : ""}</td>
            <td className="border border-slate-700 px-2 py-1">{counts.leave ? toThaiNumeral(counts.leave) : ""}</td>
            <td className="border border-slate-700 px-2 py-1">{counts.present ? toThaiNumeral(counts.present) : ""}</td>
            <td className="border border-slate-700 px-2 py-1">{counts.late ? toThaiNumeral(counts.late) : ""}</td>
          </tr>
          <tr>
            <td className="border border-slate-700 px-2 py-1 text-left">ร้อยละ</td>
            <td className="border border-slate-700 px-2 py-1">{formatPercent(counts.absent, totalStudents)}</td>
            <td className="border border-slate-700 px-2 py-1">{formatPercent(counts.leave, totalStudents)}</td>
            <td className="border border-slate-700 px-2 py-1">{formatPercent(counts.present, totalStudents)}</td>
            <td className="border border-slate-700 px-2 py-1">{formatPercent(counts.late, totalStudents)}</td>
          </tr>
        </tbody>
      </table>

      <div className="mt-4 grid grid-cols-[1fr_170px] gap-4 text-sm">
        <div>
          <p className="mb-2 font-semibold">เรื่องที่โฮมรูม (Homeroom) ได้แก่</p>
          {topics.map((topic, index) => (
            <p key={index} className="border-b border-dotted border-slate-700 py-1">
              {toThaiNumeral(index + 1)}. {topic}
            </p>
          ))}
        </div>
        <div className="grid aspect-square min-h-[170px] place-items-center border border-sky-400 text-center">
          {image ? (
            <img className="h-full max-h-36 w-full object-cover" src={image} alt="รูปภาพกิจกรรมโฮมรูม" />
          ) : (
            <span>รูปภาพ</span>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-8 text-center text-sm">
        <div>
          <p>ลงชื่อ....................................................................</p>
          <p>({teacherNames})</p>
          <p>ครูประจำชั้น</p>
        </div>
        <div>
          <p>ลงชื่อ....................................................................</p>
          <p>({SCHOOL_DIRECTOR})</p>
          <p>ผู้อำนวยการโรงเรียนไทยรัฐวิทยา๔๒ (บ้านเนินแร่ฯ)</p>
        </div>
      </div>
    </>
  );
}

function DailyStudentCells({
  attendance,
  number,
  student
}: {
  attendance: AttendanceRecord[];
  number: number;
  student: Student | null;
}) {
  const status = student
    ? attendance.find((record) => record.student_id === student.id)?.status
    : undefined;

  return (
    <>
      <td className="w-8 border border-slate-700 px-1 py-1 text-center">{toThaiNumeral(number)}.</td>
      <td className="border border-slate-700 px-2 py-1">
        {student ? `${student.first_name} ${student.last_name}` : ""}
      </td>
      {(["absent", "leave", "present", "late"] as AttendanceStatus[]).map((item) => (
        <td key={item} className="w-9 border border-slate-700 px-1 py-1 text-center">
          {status === item ? "✓" : ""}
        </td>
      ))}
    </>
  );
}

function SavingsView({
  classLabel,
  savingDate,
  savingMonth,
  records,
  setSavingDate,
  setSavingMonth,
  students,
  teacherNames,
  updateSaving
}: {
  classLabel: string;
  savingDate: string;
  savingMonth: string;
  records: SavingRecord[];
  setSavingDate: (value: string) => void;
  setSavingMonth: (value: string) => void;
  students: Student[];
  teacherNames: string;
  updateSaving: (studentId: string, savingDateValue: string, amount: number) => void;
}) {
  const [year, month] = savingMonth.split("-").map(Number);
  const days = getDaysInMonth(year, month);
  const thaiYear = year + 543;
  const monthName = thaiMonths[month - 1] ?? "";
  const sortedStudents = [...students].sort(compareStudentNo);
  const dayTotal = sortedStudents.reduce(
    (sum, student) => sum + getSavingAmount(records, student.id, savingDate),
    0
  );

  return (
    <div className="space-y-6">
      <div className="cute-panel no-print p-5">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">บันทึกการออมเงิน</h2>
            <p className="mt-1 text-sm text-slate-500">
              กรอกยอดเงินออมรายวันของนักเรียน แล้วพิมพ์สรุปรายเดือนตามแบบฟอร์ม
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="text-sm font-semibold text-slate-600">
              วันที่บันทึก
              <input
                className="field mt-2"
                type="date"
                value={savingDate}
                onChange={(event) => setSavingDate(event.target.value)}
              />
            </label>
            <label className="text-sm font-semibold text-slate-600">
              เดือนที่พิมพ์
              <input
                className="field mt-2"
                type="month"
                value={savingMonth}
                onChange={(event) => setSavingMonth(event.target.value)}
              />
            </label>
            <button className="primary-button self-end" onClick={printSavingReport} type="button">
              <span aria-hidden>⎙</span>
              พิมพ์แบบออมเงิน
            </button>
          </div>
        </div>

        <div className="mb-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-gradient-to-br from-pink-100 to-rose-50 p-4">
            <p className="text-sm font-semibold text-slate-500">ยอดออมวันนี้</p>
            <p className="mt-2 text-3xl font-bold text-pink-600">{formatMoney(dayTotal)}</p>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-sky-100 to-cyan-50 p-4">
            <p className="text-sm font-semibold text-slate-500">นักเรียนทั้งหมด</p>
            <p className="mt-2 text-3xl font-bold text-sky-700">{students.length}</p>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-yellow-100 to-amber-50 p-4">
            <p className="text-sm font-semibold text-slate-500">เดือนรายงาน</p>
            <p className="mt-2 text-xl font-bold text-amber-700">
              {monthName} {toThaiNumeral(thaiYear)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="border-b border-slate-200 px-3 py-3">เลขที่</th>
                <th className="border-b border-slate-200 px-3 py-3">ชื่อ-นามสกุล</th>
                <th className="border-b border-slate-200 px-3 py-3">ยอดออม</th>
                <th className="border-b border-slate-200 px-3 py-3">รวมเดือนนี้</th>
              </tr>
            </thead>
            <tbody>
              {sortedStudents.map((student) => (
                <tr key={student.id}>
                  <td className="border-b border-slate-100 px-3 py-3 font-semibold">{student.student_no}</td>
                  <td className="border-b border-slate-100 px-3 py-3">
                    {student.first_name} {student.last_name}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3">
                    <input
                      className="field w-32"
                      min={0}
                      step="1"
                      type="number"
                      value={getSavingAmount(records, student.id, savingDate)}
                      onChange={(event) => updateSaving(student.id, savingDate, Number(event.target.value))}
                    />
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 font-bold text-pink-600">
                    {formatMoney(getStudentSavingTotal(records, student.id, savingMonth))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <section className="cute-panel print-sheet saving-report p-5">
        <img className="print-logo" src="/school-logo.jpg" alt="ตราโรงเรียน" />
        <div className="mb-3 text-center">
          <h2 className="text-lg font-bold">
            แบบบันทึกการออมเงิน ระดับชั้น{toThaiNumeral(classLabel)} ภาคเรียนที่ {toThaiNumeral(1)} ปีการศึกษา {toThaiNumeral(ACADEMIC_YEAR)}
          </h2>
          <p className="text-sm">
            ประจำเดือน {monthName} พ.ศ. {toThaiNumeral(thaiYear)}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="saving-table w-full min-w-[1120px] border-collapse text-center text-[11px] text-slate-900">
            <thead>
              <tr>
                <th className="w-10 border border-slate-500 px-1 py-1">ที่</th>
                <th className="w-56 border border-slate-500 px-1 py-1">ชื่อ</th>
                {days.map((day) => (
                  <th
                    key={day.toISOString()}
                    className={`w-6 border border-slate-500 px-0.5 py-1 ${isWeekend(day) ? "bg-slate-100" : ""}`}
                  >
                    {toThaiNumeral(day.getDate())}
                  </th>
                ))}
                <th className="w-12 border border-slate-500 px-1 py-1">รวม</th>
              </tr>
            </thead>
            <tbody>
              {sortedStudents.map((student, index) => (
                <tr key={student.id}>
                  <td className="border border-slate-500 px-1 py-1">{toThaiNumeral(index + 1)}</td>
                  <td className="border border-slate-500 px-2 py-1 text-left">
                    {student.first_name} {student.last_name}
                  </td>
                  {days.map((day) => (
                    <td
                      key={day.toISOString()}
                      className={`border border-slate-500 px-0.5 py-1 ${isWeekend(day) ? "bg-slate-100 text-[8px]" : ""}`}
                    >
                      {isWeekend(day) ? weekendLabel(day) : savingCell(records, student.id, toIsoDate(day))}
                    </td>
                  ))}
                  <td className="border border-slate-500 px-1 py-1 font-bold">
                    {formatSavingCell(getStudentSavingTotal(records, student.id, savingMonth))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="border border-slate-500 px-1 py-1 font-bold" colSpan={2}>
                  รวม
                </td>
                {days.map((day) => (
                  <td key={day.toISOString()} className="border border-slate-500 px-0.5 py-1 font-bold">
                    {isWeekend(day) ? "" : formatSavingCell(getDaySavingTotal(records, toIsoDate(day)))}
                  </td>
                ))}
                <td className="border border-slate-500 px-1 py-1 font-bold">
                  {formatSavingCell(getMonthSavingTotal(records, savingMonth))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 flex justify-end text-center text-sm">
          <div>
            <p>ลงชื่อ................................................ครูประจำชั้น</p>
            <p>{teacherNames}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function StudentTable({
  summary,
  compact = false,
  onDelete
}: {
  summary: StudentSummary[];
  compact?: boolean;
  onDelete?: (id: string) => void;
}) {
  return (
    <div className="cute-panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink">{compact ? "นักเรียนคะแนนสูงสุดล่าสุด" : "รายชื่อนักเรียน"}</h2>
        <span className="text-sm font-semibold text-slate-500">{summary.length} คน</span>
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="border-b border-slate-200 px-3 py-3">เลขที่</th>
              <th className="border-b border-slate-200 px-3 py-3">ชื่อ-นามสกุล</th>
              <th className="border-b border-slate-200 px-3 py-3">ห้อง</th>
              <th className="border-b border-slate-200 px-3 py-3">มาเรียน</th>
              <th className="border-b border-slate-200 px-3 py-3">คะแนนรวม</th>
              <th className="border-b border-slate-200 px-3 py-3">เกรด</th>
              {onDelete ? <th className="border-b border-slate-200 px-3 py-3">ลบ</th> : null}
            </tr>
          </thead>
          <tbody>
            {summary.map((student) => (
              <tr key={student.id}>
                <td className="border-b border-slate-100 px-3 py-3 font-semibold">{student.student_no}</td>
                <td className="border-b border-slate-100 px-3 py-3">
                  <div className="font-semibold text-slate-800">
                    {student.first_name} {student.last_name}
                  </div>
                  <div className="text-xs text-slate-500">{student.email || "-"}</div>
                </td>
                <td className="border-b border-slate-100 px-3 py-3">{student.classroom}</td>
                <td className="border-b border-slate-100 px-3 py-3">
                  {student.attendance ? attendanceLabels[student.attendance.status] : "-"}
                </td>
                <td className="border-b border-slate-100 px-3 py-3 font-bold">{student.total}</td>
                <td className="border-b border-slate-100 px-3 py-3">{student.grade}</td>
                {onDelete ? (
                  <td className="border-b border-slate-100 px-3 py-3">
                    <button className="icon-button" onClick={() => onDelete(student.id)} title="ลบนักเรียน" type="button">
                      ×
                    </button>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {summary.map((student) => (
          <article key={student.id} className="rounded-lg border border-pink-100 bg-white/90 p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">เลขที่ {student.student_no}</p>
                <h3 className="mt-1 text-sm font-bold text-slate-800">
                  {student.first_name} {student.last_name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{student.classroom}</p>
                <p className="mt-1 text-xs text-slate-400">{student.email || "-"}</p>
              </div>
              {onDelete ? (
                <button className="icon-button" onClick={() => onDelete(student.id)} title="ลบนักเรียน" type="button">
                  ×
                </button>
              ) : null}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <p className="text-[11px] font-semibold text-slate-500">มาเรียน</p>
                <p className="mt-1 text-sm font-bold text-slate-700">
                  {student.attendance ? attendanceLabels[student.attendance.status] : "-"}
                </p>
              </div>
              <div className="rounded-lg bg-pink-50 px-3 py-2">
                <p className="text-[11px] font-semibold text-slate-500">คะแนนรวม</p>
                <p className="mt-1 text-sm font-bold text-pink-700">{student.total}</p>
              </div>
              <div className="rounded-lg bg-emerald-50 px-3 py-2">
                <p className="text-[11px] font-semibold text-slate-500">เกรด</p>
                <p className="mt-1 text-sm font-bold text-emerald-700">{student.grade}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function readImageAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function normalizeGoogleDriveImageUrl(url: string) {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";

  const fileMatch = trimmed.match(/\/file\/d\/([^/]+)/);
  if (fileMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w1600`;
  }

  const idMatch = trimmed.match(/[?&]id=([^&]+)/);
  if (idMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w1600`;
  }

  return trimmed;
}

function getHomeroomImages(entry: HomeroomEntry) {
  if (entry.image_urls?.length) {
    return entry.image_urls.map((url) => normalizeGoogleDriveImageUrl(url)).filter(Boolean);
  }

  return entry.image_url ? [normalizeGoogleDriveImageUrl(entry.image_url)] : [];
}

function getStudentAttendanceSummary(records: AttendanceRecord[]) {
  return records.reduce(
    (summary, record) => {
      if (record.status === "present") summary.present += 1;
      if (record.status === "late") summary.late += 1;
      if (record.status === "absent") summary.absent += 1;
      if (record.status === "leave" && isSickLeave(record)) summary.sick += 1;
      if (record.status === "leave" && !isSickLeave(record)) summary.leave += 1;
      return summary;
    },
    { present: 0, late: 0, leave: 0, sick: 0, absent: 0 }
  );
}

function isSickLeave(record: AttendanceRecord) {
  return /ป่วย|sick/i.test(record.note ?? "");
}

function printHomeroomReport() {
  printWithMode("printing-homeroom", "landscape");
}

function countDailyStatus(
  students: Student[],
  records: AttendanceRecord[],
  status: AttendanceStatus
) {
  return students.filter((student) =>
    records.some((record) => record.student_id === student.id && record.status === status)
  ).length;
}

function formatPercent(count: number, total: number) {
  if (!total || !count) return "";
  return toThaiNumeral(`${Math.round((count / total) * 100)}%`);
}

function buildHomeroomTopicLines(entry: HomeroomEntry) {
  const topic = String(entry.topic ?? "");
  const note = String(entry.note ?? "");
  const lines = [topic, ...note.split(/\r?\n/)]
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3);

  while (lines.length < 3) lines.push("");
  return lines;
}

function pickMonthlyHomeroomImages(entries: HomeroomEntry[]) {
  return entries
    .filter((entry) => getHomeroomImages(entry).length)
    .sort((a, b) => stableHash(a.id) - stableHash(b.id))
    .slice(0, 2)
    .map((entry) => getHomeroomImages(entry)[0]);
}

function stableHash(value: string) {
  return value.split("").reduce((hash, char) => hash + char.charCodeAt(0), 0);
}

function toThaiNumeral(value: number | string) {
  const digits = ["๐", "๑", "๒", "๓", "๔", "๕", "๖", "๗", "๘", "๙"];
  return String(value).replace(/\d/g, (digit) => digits[Number(digit)]);
}

function printSavingReport() {
  printWithMode("printing-saving", "landscape");
}

function printMonthlyReport() {
  printWithMode("printing-monthly", "landscape");
}

function printWithMode(className: string, orientation: "portrait" | "landscape") {
  const style = document.createElement("style");
  style.id = "dynamic-print-page";
  style.textContent = `@media print { @page { size: A4 ${orientation}; margin: ${
    orientation === "portrait" ? "10mm" : "8mm"
  }; } }`;

  const cleanup = () => {
    document.body.classList.remove(className);
    style.remove();
    window.removeEventListener("afterprint", cleanup);
  };

  document.getElementById("dynamic-print-page")?.remove();
  document.head.appendChild(style);
  document.body.classList.add(className);
  window.addEventListener("afterprint", cleanup);
  window.setTimeout(() => window.print(), 100);
  window.setTimeout(cleanup, 10000);
}

function getSavingAmount(records: SavingRecord[], studentId: string, savingDateValue: string) {
  return records.find(
    (record) => record.student_id === studentId && record.saving_date === savingDateValue
  )?.amount ?? 0;
}

function getStudentSavingTotal(records: SavingRecord[], studentId: string, monthValue: string) {
  return records
    .filter((record) => record.student_id === studentId && record.saving_date.startsWith(monthValue))
    .reduce((sum, record) => sum + Number(record.amount || 0), 0);
}

function getDaySavingTotal(records: SavingRecord[], savingDateValue: string) {
  return records
    .filter((record) => record.saving_date === savingDateValue)
    .reduce((sum, record) => sum + Number(record.amount || 0), 0);
}

function getMonthSavingTotal(records: SavingRecord[], monthValue: string) {
  return records
    .filter((record) => record.saving_date.startsWith(monthValue))
    .reduce((sum, record) => sum + Number(record.amount || 0), 0);
}

function savingCell(records: SavingRecord[], studentId: string, savingDateValue: string) {
  return formatSavingCell(getSavingAmount(records, studentId, savingDateValue));
}

function formatSavingCell(value: number) {
  if (!value) return "";
  return toThaiNumeral(Number.isInteger(value) ? String(value) : value.toFixed(2));
}

function formatMoney(value: number) {
  return toThaiNumeral(new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(value));
}

function formatThaiDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return toThaiNumeral(date.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }));
}

function MonthlyReportView({
  attendance,
  classLabel,
  reportMonth,
  setReportMonth,
  students,
  teacherNames
}: {
  attendance: AttendanceRecord[];
  classLabel: string;
  reportMonth: string;
  setReportMonth: (value: string) => void;
  students: Student[];
  teacherNames: string;
}) {
  const [year, month] = reportMonth.split("-").map(Number);
  const days = getDaysInMonth(year, month);
  const thaiYear = year + 543;
  const monthName = thaiMonths[month - 1] ?? "";
  const schoolDays = days.filter((day) => !isWeekend(day)).length;
  const sortedStudents = [...students].sort(compareStudentNo);

  return (
    <div className="space-y-5">
      <div className="cute-panel no-print p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">พิมพ์แบบบันทึกการมาเรียนสิ้นเดือน</h2>
            <p className="mt-1 text-sm text-slate-500">
              ตารางรายเดือนตามฟอร์ม PDF พร้อมคอลัมน์วันที่ และสรุป ป / ล / ข / ส
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="text-sm font-semibold text-slate-600">
              เดือน
              <input
                className="field mt-2"
                type="month"
                value={reportMonth}
                onChange={(event) => setReportMonth(event.target.value)}
              />
            </label>
            <button className="primary-button self-end" onClick={printMonthlyReport} type="button">
              <span aria-hidden>⎙</span>
              พิมพ์ฟอร์ม
            </button>
          </div>
        </div>
      </div>

      <section className="cute-panel print-sheet monthly-report p-5">
        <img className="print-logo" src="/school-logo.jpg" alt="ตราโรงเรียน" />
        <div className="mb-3 text-center">
          <h2 className="text-lg font-bold">
            แบบบันทึกการมาเรียนของนักเรียน ชั้น{toThaiNumeral(classLabel)} ปีการศึกษา {toThaiNumeral(ACADEMIC_YEAR)}
          </h2>
          <p className="text-sm font-semibold">
            โรงเรียนไทยรัฐวิทยา๔๒ (บ้านเนินแร่ไพบูลย์ราษฎร์สงเคราะห์)
          </p>
          <p className="text-sm">
            เดือน {monthName} พ.ศ. {toThaiNumeral(thaiYear)}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="monthly-table w-full min-w-[1120px] border-collapse text-center text-[11px] text-slate-900">
            <thead>
              <tr>
                <th className="w-10 border border-slate-500 px-1 py-1" rowSpan={2}>
                  ที่
                </th>
                <th className="w-56 border border-slate-500 px-1 py-1" rowSpan={2}>
                  ชื่อ - นามสกุล
                </th>
                <th className="border border-slate-500 px-1 py-1" colSpan={days.length}>
                  วันที่
                </th>
                <th className="border border-slate-500 px-1 py-1" colSpan={4}>
                  รวม
                </th>
              </tr>
              <tr>
                {days.map((day) => (
                  <th
                    key={day.toISOString()}
                    className={`w-6 border border-slate-500 px-0.5 py-1 ${isWeekend(day) ? "bg-slate-100" : ""}`}
                  >
                    {toThaiNumeral(day.getDate())}
                  </th>
                ))}
                {["ป", "ล", "ข", "ส"].map((label) => (
                  <th key={label} className="w-7 border border-slate-500 px-1 py-1">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedStudents.map((student, index) => {
                const records = attendance.filter(
                  (record) =>
                    record.student_id === student.id &&
                    record.attendance_date.startsWith(reportMonth)
                );
                const getRecord = (day: Date) =>
                  records.find((record) => record.attendance_date === toIsoDate(day));
                const leaveCount = records.filter((record) => record.status === "leave").length;
                const absentCount = records.filter((record) => record.status === "absent").length;
                const lateCount = records.filter((record) => record.status === "late").length;

                return (
                  <tr key={student.id}>
                    <td className="border border-slate-500 px-1 py-1">{toThaiNumeral(index + 1)}</td>
                    <td className="border border-slate-500 px-2 py-1 text-left">
                      {student.first_name} {student.last_name}
                    </td>
                    {days.map((day) => (
                      <td
                        key={day.toISOString()}
                        className={`border border-slate-500 px-0.5 py-1 ${isWeekend(day) ? "bg-slate-100 text-[8px]" : ""}`}
                      >
                        {isWeekend(day) ? weekendLabel(day) : attendanceMark(getRecord(day)?.status)}
                      </td>
                    ))}
                    <td className="border border-slate-500 px-1 py-1">{toThaiNumeral(0)}</td>
                    <td className="border border-slate-500 px-1 py-1">{leaveCount ? toThaiNumeral(leaveCount) : ""}</td>
                    <td className="border border-slate-500 px-1 py-1">{absentCount ? toThaiNumeral(absentCount) : ""}</td>
                    <td className="border border-slate-500 px-1 py-1">{lateCount ? toThaiNumeral(lateCount) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-start justify-between gap-8 text-xs">
          <p>รวม {toThaiNumeral(schoolDays)} วัน</p>
          <div className="grid flex-1 grid-cols-2 gap-8 text-center">
            <div>
              <p>ลงชื่อ .........................................................</p>
              <p>({teacherNames})</p>
              <p>ครูประจำชั้น</p>
            </div>
            <div>
              <p>ลงชื่อ .........................................................</p>
              <p>({SCHOOL_DIRECTOR})</p>
              <p>ผู้อำนวยการโรงเรียนไทยรัฐวิทยา๔๒ (บ้านเนินแร่ฯ)</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function getDaysInMonth(year: number, month: number) {
  const total = new Date(year, month, 0).getDate();
  return Array.from({ length: total }, (_, index) => new Date(year, month - 1, index + 1));
}

function toIsoDate(day: Date) {
  const year = day.getFullYear();
  const month = String(day.getMonth() + 1).padStart(2, "0");
  const date = String(day.getDate()).padStart(2, "0");
  return `${year}-${month}-${date}`;
}

function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function isWeekend(day: Date) {
  return day.getDay() === 0 || day.getDay() === 6;
}

function weekendLabel(day: Date) {
  return day.getDay() === 0 ? "อา." : "ส.";
}

function attendanceMark(status?: AttendanceStatus) {
  if (status === "present") return "/";
  if (status === "leave") return "ล";
  if (status === "absent") return "ข";
  if (status === "late") return "ส";
  return "";
}

