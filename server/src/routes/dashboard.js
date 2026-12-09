const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const Notice = require('../models/Notice');
const Result = require('../models/Result');
const { verifyJWT } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', verifyJWT, async (req, res, next) => {
  try {
    const [totalStudents, activeStudents, totalCourses, courses, students, attendanceAll, fees, notices, results] =
      await Promise.all([
        Student.countDocuments(),
        Student.countDocuments({ status: 'active' }),
        Course.countDocuments(),
        Course.find().lean(),
        Student.find().populate('course', 'code name').lean(),
        Attendance.find().lean(),
        Fee.find().populate('student', 'firstName lastName studentId').lean(),
        Notice.find().sort({ pinned: -1, createdAt: -1 }).limit(4).lean(),
        Result.find().lean(),
      ]);

    const studentsByCourse = courses.map((course) => {
      const count = students.filter((s) => s.course && String(s.course._id) === String(course._id)).length;
      return { code: course.code, name: course.name, count };
    });

    const statusCounts = { active: 0, on_leave: 0, graduated: 0, suspended: 0 };
    students.forEach((s) => {
      if (statusCounts[s.status] !== undefined) statusCounts[s.status] += 1;
    });

    const attendanceCounts = { present: 0, absent: 0, late: 0 };
    const perStudentAttendance = new Map();
    attendanceAll.forEach((rec) => {
      if (attendanceCounts[rec.status] !== undefined) attendanceCounts[rec.status] += 1;
      const sid = String(rec.student);
      if (!perStudentAttendance.has(sid)) perStudentAttendance.set(sid, { total: 0, attended: 0 });
      const entry = perStudentAttendance.get(sid);
      entry.total += 1;
      if (rec.status === 'present' || rec.status === 'late') entry.attended += 1;
    });

    const totalAttendanceRecords = attendanceAll.length;
    const avgAttendanceRate =
      totalAttendanceRecords > 0
        ? Number((((attendanceCounts.present + attendanceCounts.late) / totalAttendanceRecords) * 100).toFixed(1))
        : 0;

    const lowAttendanceStudents = students
      .map((s) => {
        const stats = perStudentAttendance.get(String(s._id));
        if (!stats || stats.total === 0) return null;
        const rate = Number(((stats.attended / stats.total) * 100).toFixed(1));
        return rate < 75
          ? {
              _id: s._id,
              studentId: s.studentId,
              name: `${s.firstName} ${s.lastName}`,
              courseCode: s.course?.code || '',
              rate,
            }
          : null;
      })
      .filter(Boolean);

    let totalFeeDue = 0;
    let totalFeeCollected = 0;
    let pendingFeeCount = 0;
    fees.forEach((f) => {
      totalFeeDue += f.amountDue;
      totalFeeCollected += f.amountPaid;
      if (f.status !== 'paid') pendingFeeCount += 1;
    });

    const avgGpa =
      results.length > 0
        ? Number((results.reduce((acc, r) => acc + (r.gpa || 0), 0) / results.length).toFixed(2))
        : 0;

    res.json({
      kpis: {
        totalStudents,
        activeStudents,
        totalCourses,
        avgAttendanceRate,
        totalFeeDue,
        totalFeeCollected,
        pendingFeeCount,
        avgGpa,
      },
      studentsByCourse,
      statusCounts,
      attendanceCounts,
      lowAttendanceStudents,
      recentNotices: notices,
      pendingFees: fees.filter((f) => f.status !== 'paid').slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
