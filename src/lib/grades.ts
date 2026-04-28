export function clampScore(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

export function getTotalScore(assignment = 0, midterm = 0, finalExam = 0) {
  return clampScore(assignment) + clampScore(midterm) + clampScore(finalExam);
}

export function getGrade(total: number) {
  if (total >= 80) return "A";
  if (total >= 75) return "B+";
  if (total >= 70) return "B";
  if (total >= 65) return "C+";
  if (total >= 60) return "C";
  if (total >= 55) return "D+";
  if (total >= 50) return "D";
  return "F";
}
