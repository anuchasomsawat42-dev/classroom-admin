from __future__ import annotations

import csv
import json
import re
from pathlib import Path

import openpyxl
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
ROSTER_XLSX = ROOT / "tmp-roster.xlsx"
SUBJECTS_PDF = ROOT / "tmp-subjects.pdf"
OUT_DIR = ROOT / "google-apps-script" / "import-data"


CLASSROOM_ORDER = {
    "อ1": 1,
    "อ2": 2,
    "อ3": 3,
    "ป.1": 4,
    "ป.2": 5,
    "ป.3": 6,
    "ป.4": 7,
    "ป.5": 8,
    "ป.6": 9,
    "ม.1": 10,
    "ม.2": 11,
    "ม.3": 12,
}


CLASSROOM_LABELS = {
    "อ1": "อนุบาล 1",
    "อ2": "อนุบาล 2",
    "อ3": "อนุบาล 3",
    "ป.1": "ป.1",
    "ป.2": "ป.2",
    "ป.3": "ป.3",
    "ป.4": "ป.4",
    "ป.5": "ป.5",
    "ป.6": "ป.6",
    "ม.1": "ม.1",
    "ม.2": "ม.2",
    "ม.3": "ม.3",
}


HOMEROOM_TEACHERS = {
    "ม.1": "ครูอนุชา สมสวัสดิ์ และครูมนัสวดี หิรัญนิล",
}


PREFIXES = [
    "เด็กหญิง",
    "เด็กชาย",
    "นางสาว",
    "นาย",
    "นาง",
]


def normalize_spaces(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip()


def normalize_classroom_key(raw: str) -> str:
    value = normalize_spaces(raw).replace(" ", "")
    mapping = {
        "อ1": "อ1",
        "อ2": "อ2",
        "อ3": "อ3",
        "อ.3": "อ3",
        "ป1": "ป.1",
        "ป.1": "ป.1",
        "ป2": "ป.2",
        "ป.2": "ป.2",
        "ป3": "ป.3",
        "ป.3": "ป.3",
        "ป4": "ป.4",
        "ป.4": "ป.4",
        "ป5": "ป.5",
        "ป.5": "ป.5",
        "ป6": "ป.6",
        "ป.6": "ป.6",
        "ม1": "ม.1",
        "ม.1": "ม.1",
        "ม2": "ม.2",
        "ม.2": "ม.2",
        "ม3": "ม.3",
        "ม.3": "ม.3",
    }
    return mapping.get(value, value)


def split_name(full_name: str) -> tuple[str, str, str]:
    cleaned = normalize_spaces(full_name)
    prefix = ""
    for item in PREFIXES:
        if cleaned.startswith(item):
            prefix = item
            cleaned = normalize_spaces(cleaned[len(item) :])
            break
    parts = cleaned.split(" ", 1)
    first_name = parts[0] if parts else ""
    last_name = parts[1] if len(parts) > 1 else ""
    return prefix, first_name, last_name


def parse_roster_workbook() -> tuple[list[dict], list[str]]:
    wb = openpyxl.load_workbook(ROSTER_XLSX, data_only=True)
    students: list[dict] = []
    teacher_names: list[str] = []

    for ws in wb.worksheets:
        if ws.title == "ครู":
            header_row = find_header_row(ws)
            if header_row:
                for row in ws.iter_rows(min_row=header_row + 1, values_only=True):
                    if not row or row[0] in (None, ""):
                        continue
                    if not isinstance(row[0], (int, float)):
                        continue
                    teacher_name = normalize_spaces(str(row[1] or ""))
                    if teacher_name:
                        teacher_names.append(teacher_name)
            continue

        classroom_key = normalize_classroom_key(ws.title)
        header_row = find_header_row(ws)
        if not header_row:
            continue

        for row in ws.iter_rows(min_row=header_row + 1, values_only=True):
            student_no = row[0] if row else None
            full_name = normalize_spaces(str(row[1] or "")) if len(row) > 1 else ""
            if student_no in (None, "") or not full_name:
                continue
            if not isinstance(student_no, (int, float)):
                continue

            prefix, first_name, last_name = split_name(full_name)
            students.append(
                {
                    "student_id": f"{classroom_key}-{int(student_no):03d}",
                    "student_no": str(int(student_no)),
                    "prefix": prefix,
                    "first_name": first_name,
                    "last_name": last_name,
                    "nickname": "",
                    "classroom_key": classroom_key,
                    "classroom_label": CLASSROOM_LABELS[classroom_key],
                    "parent_name": "",
                    "parent_phone": "",
                    "line_id": "",
                    "note": "",
                    "active": "Y",
                }
            )

    return students, teacher_names


def find_header_row(ws) -> int | None:
    for idx, row in enumerate(ws.iter_rows(min_row=1, max_row=min(ws.max_row, 20), values_only=True), start=1):
        if not row:
            continue
        first = normalize_spaces(str(row[0] or ""))
        second = normalize_spaces(str(row[1] or "")) if len(row) > 1 else ""
        if first.startswith("ที่") and "ชื่อ" in second:
            return idx
    return None


def parse_subject_pdf() -> list[dict]:
    reader = PdfReader(str(SUBJECTS_PDF))
    records: list[dict] = []
    current_buffer = ""
    line_pattern = re.compile(r"^(อ\d|ป\.\d|ม\.\d)\s+(.+?)\s+(\d+)\s+(ครู.+)$")

    for page in reader.pages:
        text = page.extract_text() or ""
        for raw_line in text.splitlines():
            line = normalize_spaces(raw_line)
            if not line or line in {"ชั้น วิชา จ านวนคาบ/สัปดาห์ ครูผู้สอน", "ชั้น วิชา จำนวนคาบ/สัปดาห์ ครูผู้สอน"}:
                continue
            line = (
                line.replace("จ านวน", "จำนวน")
                .replace("ค านวณ", "คำนวณ")
                .replace("ครสุรีรัตน์", "ครูสุรีรัตน์")
                .replace("ครูมนัวสวดี", "ครูมนัสวดี")
            )

            if re.match(r"^(อ\d|ป\.\d|ม\.\d)\s+", line):
                if current_buffer:
                    parsed = parse_subject_line(current_buffer, line_pattern)
                    if parsed:
                        records.append(parsed)
                current_buffer = line
            else:
                if current_buffer:
                    current_buffer = normalize_spaces(f"{current_buffer} {line}")

    if current_buffer:
        parsed = parse_subject_line(current_buffer, line_pattern)
        if parsed:
            records.append(parsed)

    deduped: list[dict] = []
    seen = set()
    for item in records:
        key = (item["classroom_key"], item["subject_name"], item["teacher_name"])
        if key in seen:
            continue
        seen.add(key)
        deduped.append(item)

    counters: dict[str, int] = {}
    for item in deduped:
        classroom_key = item["classroom_key"]
        counters[classroom_key] = counters.get(classroom_key, 0) + 1
        item["subject_id"] = f"SUB-{classroom_key}-{counters[classroom_key]:03d}"
    return deduped


def parse_subject_line(line: str, pattern: re.Pattern[str]) -> dict | None:
    match = pattern.match(line)
    if not match:
        return None
    classroom_key, subject_name, periods, teacher_name = match.groups()
    return {
        "subject_id": "",
        "classroom_key": classroom_key,
        "subject_name": normalize_spaces(subject_name),
        "teacher_name": normalize_spaces(teacher_name),
        "periods_per_week": periods,
        "active": "Y",
    }


def build_classrooms() -> list[dict]:
    rows = []
    for key, order in CLASSROOM_ORDER.items():
        rows.append(
            {
                "classroom_key": key,
                "classroom_label": CLASSROOM_LABELS[key],
                "homeroom_teachers": HOMEROOM_TEACHERS.get(key, ""),
                "level_order": str(order),
                "active": "Y",
            }
        )
    return rows


def write_csv(path: Path, rows: list[dict], headers: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=headers)
        writer.writeheader()
        writer.writerows(rows)


def to_js_array(rows: list[dict], pretty: bool = True) -> str:
    if pretty:
        return json.dumps(rows, ensure_ascii=False, indent=2)
    return json.dumps(rows, ensure_ascii=False, separators=(",", ":"))


def write_seed_data_gs(classrooms: list[dict], students: list[dict], subjects: list[dict]) -> None:
    target = ROOT / "google-apps-script" / "SeedData.gs"
    content = f"""const IMPORTED_CLASSROOMS = {to_js_array(classrooms)};

const IMPORTED_STUDENTS = {to_js_array(students)};

const IMPORTED_SUBJECTS = {to_js_array(subjects)};

function seedImportedMasterData() {{
  upsertRows_(APP.sheets.classrooms, 'classroom_key', IMPORTED_CLASSROOMS);
  upsertRows_(APP.sheets.students, 'student_id', IMPORTED_STUDENTS);
  upsertRows_(APP.sheets.subjects, 'subject_id', IMPORTED_SUBJECTS);
  return {{
    ok: true,
    classrooms: IMPORTED_CLASSROOMS.length,
    students: IMPORTED_STUDENTS.length,
    subjects: IMPORTED_SUBJECTS.length,
    message: 'นำเข้าข้อมูลหลักเรียบร้อยแล้ว'
  }};
}}
"""
    target.write_text(content, encoding="utf-8")


def chunked(rows: list[dict], size: int) -> list[list[dict]]:
    return [rows[index : index + size] for index in range(0, len(rows), size)]


def write_seed_chunks(classrooms: list[dict], students: list[dict], subjects: list[dict]) -> None:
    seed_dir = ROOT / "google-apps-script" / "seed-chunks"
    seed_dir.mkdir(parents=True, exist_ok=True)

    classroom_content = f"""const IMPORTED_CLASSROOMS = {to_js_array(classrooms)};

function seedImportedClassrooms() {{
  upsertRows_(APP.sheets.classrooms, 'classroom_key', IMPORTED_CLASSROOMS);
  return {{
    ok: true,
    classrooms: IMPORTED_CLASSROOMS.length,
    message: 'นำเข้าห้องเรียนเรียบร้อยแล้ว'
  }};
}}
"""
    (seed_dir / "SeedClassrooms.gs").write_text(classroom_content, encoding="utf-8")

    student_chunk_names: list[str] = []
    for index, group in enumerate(chunked(students, 12), start=1):
        chunk_name = f"IMPORTED_STUDENTS_{index}"
        student_chunk_names.append(chunk_name)
        content = f"const {chunk_name}={to_js_array(group, pretty=False)};\n"
        (seed_dir / f"SeedStudentsPart{index}.gs").write_text(content, encoding="utf-8")

    subject_chunk_names: list[str] = []
    for index, group in enumerate(chunked(subjects, 12), start=1):
        chunk_name = f"IMPORTED_SUBJECTS_{index}"
        subject_chunk_names.append(chunk_name)
        content = f"const {chunk_name}={to_js_array(group, pretty=False)};\n"
        (seed_dir / f"SeedSubjectsPart{index}.gs").write_text(content, encoding="utf-8")

    loader = f"""function seedImportedStudents() {{
  const allStudents = [].concat({", ".join(student_chunk_names)});
  upsertRows_(APP.sheets.students, 'student_id', allStudents);
  return {{
    ok: true,
    students: allStudents.length,
    message: 'นำเข้านักเรียนเรียบร้อยแล้ว'
  }};
}}

function seedImportedSubjects() {{
  const allSubjects = [].concat({", ".join(subject_chunk_names)});
  upsertRows_(APP.sheets.subjects, 'subject_id', allSubjects);
  return {{
    ok: true,
    subjects: allSubjects.length,
    message: 'นำเข้ารายวิชาเรียบร้อยแล้ว'
  }};
}}

function seedImportedAllChunks() {{
  const classroomResult = seedImportedClassrooms();
  const studentResult = seedImportedStudents();
  const subjectResult = seedImportedSubjects();
  return {{
    ok: true,
    classrooms: classroomResult.classrooms,
    students: studentResult.students,
    subjects: subjectResult.subjects,
    message: 'นำเข้าข้อมูลทั้งหมดเรียบร้อยแล้ว'
  }};
}}
"""
    (seed_dir / "SeedLoader.gs").write_text(loader, encoding="utf-8")


def main() -> None:
    students, teachers = parse_roster_workbook()
    subjects = parse_subject_pdf()
    classrooms = build_classrooms()

    teacher_rows = [{"teacher_name": name} for name in teachers]

    write_csv(
        OUT_DIR / "classrooms-import.csv",
        classrooms,
        ["classroom_key", "classroom_label", "homeroom_teachers", "level_order", "active"],
    )
    write_csv(
        OUT_DIR / "students-import.csv",
        students,
        [
            "student_id",
            "student_no",
            "prefix",
            "first_name",
            "last_name",
            "nickname",
            "classroom_key",
            "classroom_label",
            "parent_name",
            "parent_phone",
            "line_id",
            "note",
            "active",
        ],
    )
    write_csv(
        OUT_DIR / "subjects-import.csv",
        subjects,
        [
            "subject_id",
            "classroom_key",
            "subject_name",
            "teacher_name",
            "periods_per_week",
            "active",
        ],
    )
    write_csv(OUT_DIR / "teacher-directory.csv", teacher_rows, ["teacher_name"])
    write_seed_data_gs(classrooms, students, subjects)
    write_seed_chunks(classrooms, students, subjects)

    summary = {
        "classrooms": len(classrooms),
        "students": len(students),
        "subjects": len(subjects),
        "teachers": len(teacher_rows),
        "students_by_classroom": {
            key: sum(1 for row in students if row["classroom_key"] == key)
            for key in CLASSROOM_ORDER
        },
        "subjects_by_classroom": {
            key: sum(1 for row in subjects if row["classroom_key"] == key)
            for key in sorted({item["classroom_key"] for item in subjects}, key=lambda value: CLASSROOM_ORDER.get(value, 999))
        },
    }
    (OUT_DIR / "import-summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
