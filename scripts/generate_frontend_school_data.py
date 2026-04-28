from __future__ import annotations

import csv
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
IMPORT_DIR = ROOT / "google-apps-script" / "import-data"
SRC_LIB = ROOT / "src" / "lib"


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def js(value) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2)


def split_teachers(value: str) -> list[str]:
    cleaned = (value or "").strip()
    if not cleaned:
        return []
    return [item.strip() for item in cleaned.split(" และ ") if item.strip()]


def build_classroom_rosters() -> str:
    classrooms = read_csv(IMPORT_DIR / "classrooms-import.csv")
    students = read_csv(IMPORT_DIR / "students-import.csv")
    teacher_directory_rows = read_csv(IMPORT_DIR / "teacher-directory.csv")

    rosters = []
    for classroom in classrooms:
        classroom_students = [
            {
                "id": row["student_id"],
                "student_no": row["student_no"],
                "first_name": row["first_name"],
                "last_name": row["last_name"],
                "classroom": classroom["classroom_label"],
                "email": "",
                "phone": "",
            }
            for row in students
            if row["classroom_key"] == classroom["classroom_key"]
        ]
        rosters.append(
            {
                "key": classroom["classroom_key"],
                "label": classroom["classroom_label"],
                "teachers": split_teachers(classroom["homeroom_teachers"]),
                "students": classroom_students,
            }
        )

    teacher_directory = [row["teacher_name"] for row in teacher_directory_rows if row.get("teacher_name")]

    return f"""import type {{ Student }} from "@/types";

export type ClassroomRoster = {{
  key: string;
  label: string;
  teachers: string[];
  students: Student[];
}};

export const teacherDirectory = {js(teacher_directory)};

export const classroomRosters: ClassroomRoster[] = {js(rosters)};
"""


def build_subject_catalog() -> str:
    subjects = read_csv(IMPORT_DIR / "subjects-import.csv")
    grouped: dict[str, list[dict[str, str]]] = {}
    for row in subjects:
        grouped.setdefault(row["classroom_key"], []).append(
            {
                "subject": row["subject_name"],
                "teacher": row["teacher_name"],
            }
        )

    ordered = {
        key: grouped[key]
        for key in sorted(grouped.keys(), key=lambda item: (item[0], int(item.split(".")[1])))
    }

    return f"""export type SubjectCatalogItem = {{
  subject: string;
  teacher: string;
}};

export const subjectCatalog: Record<string, SubjectCatalogItem[]> = {js(ordered)};

export function getSubjectsForClassroom(classroom: string) {{
  return subjectCatalog[normalizeClassroomCatalogKey(classroom)] ?? [];
}}

export function getTeacherForSubject(classroom: string, subject: string) {{
  return getSubjectsForClassroom(classroom).find((item) => item.subject === subject)?.teacher ?? "";
}}

export function normalizeClassroomCatalogKey(value: string) {{
  const input = value.trim().replace(/\\s+/g, "");
  if (!input) return "";

  if (subjectCatalog[input]) return input;

  const normalized = input
    .replace("อนุบาล", "อ")
    .replace("ประถมศึกษาปีที่", "ป.")
    .replace("ประถมปีที่", "ป.")
    .replace("ประถม", "ป.")
    .replace("มัธยมศึกษาปีที่", "ม.")
    .replace("มัธยมปีที่", "ม.")
    .replace("มัธยม", "ม.")
    .replace(/^ป(?=\\d)/, "ป.")
    .replace(/^ม(?=\\d)/, "ม.");

  if (subjectCatalog[normalized]) return normalized;

  const digits = normalized.match(/\\d+/)?.[0] ?? "";
  if (normalized.startsWith("ป") && digits) return `ป.${{digits}}`;
  if (normalized.startsWith("ม") && digits) return `ม.${{digits}}`;
  if (normalized.startsWith("อ") && digits) return `อ${{digits}}`;

  return normalized;
}}
"""


def main() -> None:
    (SRC_LIB / "classroom-rosters.ts").write_text(build_classroom_rosters(), encoding="utf-8")
    (SRC_LIB / "subject-catalog.ts").write_text(build_subject_catalog(), encoding="utf-8")
    print("Generated classroom-rosters.ts and subject-catalog.ts from import-data.")


if __name__ == "__main__":
    main()
