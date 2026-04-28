const APP = {
  schoolName: 'โรงเรียนไทยรัฐวิทยา๔๒',
  academicYear: '2569',
  teacherPassword: '1234',
  driveFolderId: '1MpM54vgaraLorafd-vbJwVl5LJJAYUrd',
  sheets: {
    settings: 'Settings',
    classrooms: 'Classrooms',
    students: 'Students',
    subjects: 'Subjects',
    attendance: 'Attendance',
    scores: 'Scores',
    savings: 'Savings',
    homeroom: 'Homeroom',
    assignments: 'Assignments',
    assignmentProgress: 'AssignmentProgress',
    files: 'Files'
  }
};

const SHEET_HEADERS = {
  Settings: ['key', 'value'],
  Classrooms: ['classroom_key', 'classroom_label', 'homeroom_teachers', 'level_order', 'active'],
  Students: ['student_id', 'student_no', 'prefix', 'first_name', 'last_name', 'nickname', 'classroom_key', 'classroom_label', 'parent_name', 'parent_phone', 'line_id', 'note', 'active'],
  Subjects: ['subject_id', 'classroom_key', 'subject_name', 'teacher_name', 'periods_per_week', 'active'],
  Attendance: ['record_id', 'classroom_key', 'attendance_date', 'student_id', 'status', 'note', 'updated_at'],
  Scores: ['score_id', 'classroom_key', 'student_id', 'assignment', 'midterm', 'final_exam', 'total', 'grade', 'updated_at'],
  Savings: ['saving_id', 'classroom_key', 'saving_date', 'student_id', 'amount', 'note', 'updated_at'],
  Homeroom: ['homeroom_id', 'classroom_key', 'homeroom_date', 'topic', 'note', 'image_urls', 'file_urls', 'updated_at'],
  Assignments: ['assignment_id', 'classroom_key', 'subject_name', 'teacher_name', 'title', 'description', 'due_date', 'link_url', 'attachment_urls', 'updated_at'],
  AssignmentProgress: ['progress_id', 'assignment_id', 'classroom_key', 'student_id', 'status', 'note', 'updated_at'],
  Files: ['file_id', 'module', 'record_id', 'file_name', 'file_url', 'mime_type', 'drive_file_id', 'created_at']
};

const DEFAULT_CLASSROOMS = [
  ['อ1', 'อนุบาล 1', '', 1, 'Y'],
  ['อ2', 'อนุบาล 2', '', 2, 'Y'],
  ['อ3', 'อนุบาล 3', '', 3, 'Y'],
  ['ป.1', 'ป.1', '', 4, 'Y'],
  ['ป.2', 'ป.2', '', 5, 'Y'],
  ['ป.3', 'ป.3', '', 6, 'Y'],
  ['ป.4', 'ป.4', '', 7, 'Y'],
  ['ป.5', 'ป.5', '', 8, 'Y'],
  ['ป.6', 'ป.6', '', 9, 'Y'],
  ['ม.1', 'ม.1', 'ครูอนุชา สมสวัสดิ์ และครูมนัสวดี หิรัญนิล', 10, 'Y'],
  ['ม.2', 'ม.2', '', 11, 'Y'],
  ['ม.3', 'ม.3', '', 12, 'Y']
];

const DEFAULT_SUBJECTS = [
  ['ม.1', 'ภาษาไทย', 'ครูวรัญรดา', 3],
  ['ม.1', 'คณิตศาสตร์', 'ครูสุมิตา', 3],
  ['ม.1', 'ภาษาอังกฤษ', 'ครูมนัสวดี', 3],
  ['ม.1', 'วิทยาศาสตร์', 'ครูอนุชา', 2],
  ['ม.1', 'สังคม', 'ครูนิยม', 3],
  ['ม.1', 'ประวัติศาสตร์', 'ครูนิยม', 1],
  ['ม.1', 'ศิลปะ', 'ครูพิมลพรรณ', 2],
  ['ม.1', 'สุขศึกษา', 'ครูสุรีรัตน์', 1],
  ['ม.1', 'พลศึกษา', 'ครูสุรีรัตน์', 1],
  ['ม.1', 'สื่อมวลชนศึกษา', 'ครูวรัญรดา', 2],
  ['ม.1', 'หน้าที่พลเมือง', 'ครูนิยม', 1],
  ['ม.1', 'แนะแนว', 'ครูนิยม', 1],
  ['ม.1', 'ชุมนุม', 'ครูอนุชา', 1],
  ['ม.1', 'ลูกเสือ', 'ครูอนุชาและครูมนัสวดี', 1],
  ['ม.1', 'สวดมนต์', 'ครูอนุชา', 1],
  ['ม.1', 'อังกฤษเพื่อการสื่อสาร', 'ครูมนัสวดี', 1],
  ['ม.1', 'วิทยาการคำนวณ', 'ครูธนาภรณ์', 1],
  ['ม.1', 'การงานอาชีพ', 'ครูธนาภรณ์', 2],
  ['ม.1', 'คอมพิวเตอร์', 'ครูธนาภรณ์', 2],
  ['ม.1', 'ลดเวลาเรียนเพิ่มเวลารู้', 'ครูมนัสวดี', 3]
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(APP.schoolName)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setupClassroomWorkbook() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEET_HEADERS).forEach(function(name) {
    const sheet = getOrCreateSheet_(spreadsheet, name, SHEET_HEADERS[name]);
    formatSheet_(sheet);
  });

  seedSettings_();
  seedClassrooms_();
  seedSubjects_();
  return { ok: true, message: 'เตรียมชีตเรียบร้อยแล้ว' };
}

function getBootstrapData() {
  const settings = readSettings_();
  const classrooms = getClassrooms_();
  return {
    schoolName: settings.school_name || APP.schoolName,
    academicYear: settings.academic_year || APP.academicYear,
    classrooms: classrooms,
    defaultClassroomKey: classrooms.length ? classrooms[0].classroom_key : '',
    teacherPasswordHint: 'ใช้รหัสครูที่ตั้งไว้ใน Settings'
  };
}

function getClassroomBundle(classroomKey) {
  const students = getStudentsByClassroom_(classroomKey);
  const subjects = getSubjectsByClassroom_(classroomKey);
  const attendance = readRows_(APP.sheets.attendance).filter(function(row) {
    return row.classroom_key === classroomKey;
  });
  const scores = readRows_(APP.sheets.scores).filter(function(row) {
    return row.classroom_key === classroomKey;
  });
  const savings = readRows_(APP.sheets.savings).filter(function(row) {
    return row.classroom_key === classroomKey;
  });
  const homeroom = readRows_(APP.sheets.homeroom).filter(function(row) {
    return row.classroom_key === classroomKey;
  }).sort(sortDescBy_('homeroom_date'));
  const assignments = readRows_(APP.sheets.assignments).filter(function(row) {
    return row.classroom_key === classroomKey;
  }).sort(sortAscBy_('due_date'));
  const assignmentProgress = readRows_(APP.sheets.assignmentProgress).filter(function(row) {
    return row.classroom_key === classroomKey;
  });

  return {
    classroom: getClassrooms_().find(function(item) { return item.classroom_key === classroomKey; }) || null,
    students: students,
    subjects: subjects,
    attendance: attendance,
    scores: scores,
    savings: savings,
    homeroom: homeroom,
    assignments: assignments,
    assignmentProgress: assignmentProgress,
    dashboard: buildDashboard_(students, attendance, scores, assignments, assignmentProgress)
  };
}

function searchStudents(query, classroomKey) {
  const needle = String(query || '').trim().toLowerCase();
  const allStudents = classroomKey ? getStudentsByClassroom_(classroomKey) : readRows_(APP.sheets.students);
  return allStudents.filter(function(student) {
    const haystack = [
      student.student_no,
      student.prefix,
      student.first_name,
      student.last_name,
      student.nickname,
      student.classroom_label
    ].join(' ').toLowerCase();
    return !needle || haystack.indexOf(needle) !== -1;
  }).slice(0, 30);
}

function getStudentPortalData(studentId) {
  const student = readRows_(APP.sheets.students).find(function(item) { return item.student_id === studentId; });
  if (!student) {
    return { student: null };
  }

  const attendance = readRows_(APP.sheets.attendance).filter(function(row) {
    return row.student_id === studentId;
  }).sort(sortDescBy_('attendance_date'));
  const score = readRows_(APP.sheets.scores).find(function(row) {
    return row.student_id === studentId;
  }) || null;
  const savings = readRows_(APP.sheets.savings).filter(function(row) {
    return row.student_id === studentId;
  }).sort(sortDescBy_('saving_date'));
  const assignmentProgress = readRows_(APP.sheets.assignmentProgress).filter(function(row) {
    return row.student_id === studentId;
  });
  const assignments = readRows_(APP.sheets.assignments).filter(function(item) {
    return item.classroom_key === student.classroom_key;
  }).map(function(assignment) {
    assignment.progress = assignmentProgress.find(function(progress) {
      return progress.assignment_id === assignment.assignment_id;
    }) || null;
    return assignment;
  });

  return {
    student: student,
    attendance: attendance,
    score: score,
    savings: savings,
    assignments: assignments
  };
}

function saveAttendance(classroomKey, attendanceDate, records) {
  const normalized = records.map(function(record) {
    return {
      record_id: findExistingRecordId_(APP.sheets.attendance, 'student_id', record.student_id, function(row) {
        return row.attendance_date === attendanceDate;
      }) || newId_('ATT'),
      classroom_key: classroomKey,
      attendance_date: attendanceDate,
      student_id: record.student_id,
      status: record.status || 'present',
      note: record.note || '',
      updated_at: isoNow_()
    };
  });
  upsertRows_(APP.sheets.attendance, 'record_id', normalized);
  return getClassroomBundle(classroomKey);
}

function markAllPresent(classroomKey, attendanceDate) {
  const records = getStudentsByClassroom_(classroomKey).map(function(student) {
    return {
      student_id: student.student_id,
      status: 'present',
      note: ''
    };
  });
  return saveAttendance(classroomKey, attendanceDate, records);
}

function saveScores(classroomKey, records) {
  const normalized = records.map(function(record) {
    const assignment = toNumber_(record.assignment);
    const midterm = toNumber_(record.midterm);
    const finalExam = toNumber_(record.final_exam);
    const total = assignment + midterm + finalExam;
    return {
      score_id: findExistingRecordId_(APP.sheets.scores, 'student_id', record.student_id) || newId_('SCR'),
      classroom_key: classroomKey,
      student_id: record.student_id,
      assignment: assignment,
      midterm: midterm,
      final_exam: finalExam,
      total: total,
      grade: getGrade_(total),
      updated_at: isoNow_()
    };
  });
  upsertRows_(APP.sheets.scores, 'score_id', normalized);
  return getClassroomBundle(classroomKey);
}

function saveSavings(classroomKey, savingDate, records) {
  const normalized = records.map(function(record) {
    return {
      saving_id: findExistingRecordId_(APP.sheets.savings, 'student_id', record.student_id, function(row) {
        return row.saving_date === savingDate;
      }) || newId_('SVG'),
      classroom_key: classroomKey,
      saving_date: savingDate,
      student_id: record.student_id,
      amount: toNumber_(record.amount),
      note: record.note || '',
      updated_at: isoNow_()
    };
  });
  upsertRows_(APP.sheets.savings, 'saving_id', normalized);
  return getClassroomBundle(classroomKey);
}

function saveHomeroomEntry(payload) {
  const row = {
    homeroom_id: payload.homeroom_id || newId_('HRM'),
    classroom_key: payload.classroom_key,
    homeroom_date: payload.homeroom_date,
    topic: payload.topic || '',
    note: payload.note || '',
    image_urls: JSON.stringify(payload.image_urls || []),
    file_urls: JSON.stringify(payload.file_urls || []),
    updated_at: isoNow_()
  };
  upsertRows_(APP.sheets.homeroom, 'homeroom_id', [row]);
  return getClassroomBundle(payload.classroom_key);
}

function saveAssignment(payload) {
  const row = {
    assignment_id: payload.assignment_id || newId_('ASM'),
    classroom_key: payload.classroom_key,
    subject_name: payload.subject_name || '',
    teacher_name: payload.teacher_name || '',
    title: payload.title || '',
    description: payload.description || '',
    due_date: payload.due_date || '',
    link_url: payload.link_url || '',
    attachment_urls: JSON.stringify(payload.attachment_urls || []),
    updated_at: isoNow_()
  };
  upsertRows_(APP.sheets.assignments, 'assignment_id', [row]);

  const students = getStudentsByClassroom_(payload.classroom_key);
  const existing = readRows_(APP.sheets.assignmentProgress).filter(function(item) {
    return item.assignment_id === row.assignment_id;
  });
  const nextProgress = students.map(function(student) {
    const found = existing.find(function(progress) { return progress.student_id === student.student_id; });
    return {
      progress_id: found ? found.progress_id : newId_('PRG'),
      assignment_id: row.assignment_id,
      classroom_key: payload.classroom_key,
      student_id: student.student_id,
      status: found ? found.status : 'pending',
      note: found ? found.note : '',
      updated_at: isoNow_()
    };
  });
  upsertRows_(APP.sheets.assignmentProgress, 'progress_id', nextProgress);
  return getClassroomBundle(payload.classroom_key);
}

function saveAssignmentProgress(classroomKey, assignmentId, records) {
  const normalized = records.map(function(record) {
    const existingId = findExistingRecordId_(APP.sheets.assignmentProgress, 'assignment_id', assignmentId, function(row) {
      return row.student_id === record.student_id;
    });
    return {
      progress_id: existingId || newId_('PRG'),
      assignment_id: assignmentId,
      classroom_key: classroomKey,
      student_id: record.student_id,
      status: record.status || 'pending',
      note: record.note || '',
      updated_at: isoNow_()
    };
  });
  upsertRows_(APP.sheets.assignmentProgress, 'progress_id', normalized);
  return getClassroomBundle(classroomKey);
}

function uploadDriveFile(payload) {
  const folder = DriveApp.getFolderById(APP.driveFolderId);
  const bytes = Utilities.base64Decode(payload.base64);
  const blob = Utilities.newBlob(bytes, payload.mimeType, payload.fileName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const row = {
    file_id: newId_('FIL'),
    module: payload.module || '',
    record_id: payload.record_id || '',
    file_name: payload.fileName,
    file_url: file.getUrl(),
    mime_type: payload.mimeType || '',
    drive_file_id: file.getId(),
    created_at: isoNow_()
  };
  appendRows_(APP.sheets.files, [row]);

  return row;
}

function getSubjectsByClassroom(classroomKey) {
  return getSubjectsByClassroom_(classroomKey);
}

function verifyTeacherPassword(password) {
  const settings = readSettings_();
  return String(password || '') === String(settings.teacher_password || APP.teacherPassword);
}

function getDriveFolderInfo() {
  const folder = DriveApp.getFolderById(APP.driveFolderId);
  return {
    id: folder.getId(),
    name: folder.getName(),
    url: folder.getUrl()
  };
}

function getOrCreateSheet_(spreadsheet, name, header) {
  let sheet = spreadsheet.getSheetByName(name);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(name);
  }
  if (!sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, header.length).setValues([header]);
  } else {
    const existingHeader = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    if (header.join('|') !== existingHeader.join('|')) {
      sheet.clear();
      sheet.getRange(1, 1, 1, header.length).setValues([header]);
    }
  }
  return sheet;
}

function formatSheet_(sheet) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight('bold').setBackground('#fee2e2');
  sheet.autoResizeColumns(1, Math.max(sheet.getLastColumn(), 1));
}

function seedSettings_() {
  const rows = [
    { key: 'school_name', value: APP.schoolName },
    { key: 'academic_year', value: APP.academicYear },
    { key: 'teacher_password', value: APP.teacherPassword },
    { key: 'drive_folder_id', value: APP.driveFolderId }
  ];
  upsertRows_(APP.sheets.settings, 'key', rows);
}

function seedClassrooms_() {
  const existing = readRows_(APP.sheets.classrooms);
  if (existing.length) return;
  const rows = DEFAULT_CLASSROOMS.map(function(item) {
    return {
      classroom_key: item[0],
      classroom_label: item[1],
      homeroom_teachers: item[2],
      level_order: item[3],
      active: item[4]
    };
  });
  appendRows_(APP.sheets.classrooms, rows);
}

function seedSubjects_() {
  const existing = readRows_(APP.sheets.subjects);
  if (existing.length) return;
  const rows = DEFAULT_SUBJECTS.map(function(item) {
    return {
      subject_id: newId_('SUB'),
      classroom_key: item[0],
      subject_name: item[1],
      teacher_name: item[2],
      periods_per_week: item[3],
      active: 'Y'
    };
  });
  appendRows_(APP.sheets.subjects, rows);
}

function readSettings_() {
  const rows = readRows_(APP.sheets.settings);
  return rows.reduce(function(result, row) {
    result[row.key] = row.value;
    return result;
  }, {});
}

function getClassrooms_() {
  return readRows_(APP.sheets.classrooms)
    .filter(function(row) { return row.active !== 'N'; })
    .sort(function(a, b) { return Number(a.level_order || 0) - Number(b.level_order || 0); });
}

function getStudentsByClassroom_(classroomKey) {
  return readRows_(APP.sheets.students)
    .filter(function(row) { return row.classroom_key === classroomKey && row.active !== 'N'; })
    .sort(function(a, b) { return Number(a.student_no || 0) - Number(b.student_no || 0); });
}

function getSubjectsByClassroom_(classroomKey) {
  return readRows_(APP.sheets.subjects)
    .filter(function(row) { return row.classroom_key === classroomKey && row.active !== 'N'; })
    .sort(function(a, b) { return String(a.subject_name || '').localeCompare(String(b.subject_name || '')); });
}

function buildDashboard_(students, attendance, scores, assignments, progressRows) {
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const todayAttendance = attendance.filter(function(row) { return row.attendance_date === today; });
  const countStatus = function(status) {
    return todayAttendance.filter(function(row) { return row.status === status; }).length;
  };
  const average = scores.length
    ? scores.reduce(function(sum, row) { return sum + toNumber_(row.total); }, 0) / scores.length
    : 0;
  const assignmentIds = assignments.map(function(item) { return item.assignment_id; });
  const pendingTasks = progressRows.filter(function(row) {
    return assignmentIds.indexOf(row.assignment_id) !== -1 &&
      (row.status === 'pending' || row.status === 'missing');
  }).length;

  return {
    studentCount: students.length,
    present: countStatus('present'),
    late: countStatus('late'),
    leave: countStatus('leave'),
    absent: countStatus('absent'),
    averageScore: Math.round(average * 10) / 10,
    pendingTasks: pendingTasks
  };
}

function appendRows_(sheetName, rows) {
  if (!rows.length) return;
  const sheet = requireSheet_(sheetName);
  const header = SHEET_HEADERS[sheetName];
  const values = rows.map(function(row) {
    return header.map(function(key) { return row[key] !== undefined ? row[key] : ''; });
  });
  sheet.getRange(sheet.getLastRow() + 1, 1, values.length, header.length).setValues(values);
}

function upsertRows_(sheetName, keyField, rows) {
  const sheet = requireSheet_(sheetName);
  const header = SHEET_HEADERS[sheetName];
  const existing = readRows_(sheetName);
  const indexById = {};
  existing.forEach(function(row, index) {
    indexById[row[keyField]] = index + 2;
  });

  rows.forEach(function(row) {
    const values = header.map(function(key) { return row[key] !== undefined ? row[key] : ''; });
    if (indexById[row[keyField]]) {
      sheet.getRange(indexById[row[keyField]], 1, 1, header.length).setValues([values]);
    } else {
      sheet.getRange(sheet.getLastRow() + 1, 1, 1, header.length).setValues([values]);
    }
  });
}

function readRows_(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const header = values.shift();
  return values
    .filter(function(row) {
      return row.join('') !== '';
    })
    .map(function(row) {
      return header.reduce(function(result, key, index) {
        result[key] = row[index];
        return result;
      }, {});
    });
}

function requireSheet_(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('ไม่พบชีต ' + sheetName + ' ในไฟล์ Google Sheet นี้');
  }
  return sheet;
}

function findExistingRecordId_(sheetName, fieldName, fieldValue, extraMatchFn) {
  const rows = readRows_(sheetName);
  const row = rows.find(function(item) {
    if (item[fieldName] !== fieldValue) return false;
    return extraMatchFn ? extraMatchFn(item) : true;
  });

  if (!row) return '';

  const idField = SHEET_HEADERS[sheetName][0];
  return row[idField];
}

function newId_(prefix) {
  return prefix + '-' + Utilities.getUuid();
}

function isoNow_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss");
}

function toNumber_(value) {
  return Number(value || 0);
}

function getGrade_(total) {
  if (total >= 80) return 'A';
  if (total >= 75) return 'B+';
  if (total >= 70) return 'B';
  if (total >= 65) return 'C+';
  if (total >= 60) return 'C';
  if (total >= 55) return 'D+';
  if (total >= 50) return 'D';
  return 'F';
}

function sortDescBy_(field) {
  return function(a, b) {
    return String(b[field] || '').localeCompare(String(a[field] || ''));
  };
}

function sortAscBy_(field) {
  return function(a, b) {
    return String(a[field] || '').localeCompare(String(b[field] || ''));
  };
}
