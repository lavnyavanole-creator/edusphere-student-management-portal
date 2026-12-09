function calculateGrade(percentage) {
  if (percentage >= 90) return { grade: 'A+', gradePoint: 4.0 };
  if (percentage >= 80) return { grade: 'A', gradePoint: 3.7 };
  if (percentage >= 70) return { grade: 'B+', gradePoint: 3.3 };
  if (percentage >= 60) return { grade: 'B', gradePoint: 3.0 };
  if (percentage >= 50) return { grade: 'C', gradePoint: 2.3 };
  if (percentage >= 40) return { grade: 'D', gradePoint: 1.5 };
  return { grade: 'F', gradePoint: 0.0 };
}

function summarizeMarks(marks = []) {
  if (!marks.length) {
    return { marks: [], percentage: 0, gpa: 0 };
  }
  let totalScore = 0;
  let totalMax = 0;
  let totalPoints = 0;

  const normalized = marks.map((item) => {
    const maxScore = Number(item.maxScore) || 100;
    const score = Math.min(Math.max(Number(item.score) || 0, 0), maxScore);
    const pct = (score / maxScore) * 100;
    const { grade, gradePoint } = calculateGrade(pct);
    totalScore += score;
    totalMax += maxScore;
    totalPoints += gradePoint;
    return {
      subjectCode: item.subjectCode,
      subjectName: item.subjectName,
      score,
      maxScore,
      grade,
      gradePoint,
    };
  });

  const percentage = totalMax > 0 ? Number(((totalScore / totalMax) * 100).toFixed(1)) : 0;
  const gpa = Number((totalPoints / normalized.length).toFixed(2));
  return { marks: normalized, percentage, gpa };
}

module.exports = { calculateGrade, summarizeMarks };
