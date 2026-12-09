const express = require('express');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { verifyJWT, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const { course = '', date = '', subjectCode = '', student = '' } = req.query;
    const filter = {};
    if (course) filter.course = course;
    if (date) filter.date = date;
    if (subjectCode) filter.subjectCode = subjectCode.toUpperCase();
    if (student) filter.student = student;

    if (req.user.role === 'student' && req.user.studentRef) {
      filter.student = req.user.studentRef;
    }

    const records = await Attendance.find(filter)
      .populate('student', 'studentId firstName lastName year')
      .populate('course', 'code name')
      .sort({ date: -1 })
      .lean();

    res.json(records);
  } catch (err) {
    next(err);
  }
});

router.get('/report', verifyJWT, async (req, res, next) => {
  try {
    const { course = '' } = req.query;
    const studentFilter = {};
    if (course) studentFilter.course = course;
    if (req.user.role === 'student' && req.user.studentRef) {
      studentFilter._id = req.user.studentRef;
    }

    const [students, logs] = await Promise.all([
      Student.find(studentFilter).populate('course', 'code name').sort({ studentId: 1 }).lean(),
      Attendance.find(course ? { course } : {}).lean(),
    ]);

    const grouped = new Map();
    logs.forEach((log) => {
      const id = String(log.student);
      if (!grouped.has(id)) grouped.set(id, { present: 0, absent: 0, late: 0, total: 0 });
      const stats = grouped.get(id);
      stats.total += 1;
      stats[log.status] += 1;
    });

    const report = students.map((s) => {
      const stats = grouped.get(String(s._id)) || { present: 0, absent: 0, late: 0, total: 0 };
      const attended = stats.present + stats.late;
      const percentage = stats.total > 0 ? Number(((attended / stats.total) * 100).toFixed(1)) : 100;
      return {
        studentId: s._id,
        rollNo: s.studentId,
        name: `${s.firstName} ${s.lastName}`,
        courseCode: s.course?.code || '',
        year: s.year,
        ...stats,
        percentage,
        atRisk: stats.total > 0 && percentage < 75,
      };
    });

    res.json(report);
  } catch (err) {
    next(err);
  }
});

router.post('/bulk', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const { courseId, subjectCode, date, records } = req.body;
    if (!courseId || !subjectCode || !date || !Array.isArray(records) || !records.length) {
      return res.status(400).json({ message: 'courseId, subjectCode, date, and records are required' });
    }

    const ops = records.map((rec) => ({
      updateOne: {
        filter: {
          student: rec.studentId,
          subjectCode: subjectCode.toUpperCase().trim(),
          date,
        },
        update: {
          $set: {
            student: rec.studentId,
            course: courseId,
            subjectCode: subjectCode.toUpperCase().trim(),
            date,
            status: rec.status,
            markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);
    res.json({ message: `Saved attendance for ${records.length} students` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
