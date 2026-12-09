const express = require('express');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Result = require('../models/Result');
const Fee = require('../models/Fee');
const { verifyJWT, requireRole } = require('../middleware/auth');

const router = express.Router();
const AVATAR_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const { search = '', course = '', year = '', status = '', page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const filter = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }, { studentId: regex }];
    }
    if (course) filter.course = course;
    if (year) filter.year = Number(year);
    if (status) filter.status = status;

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('course', 'code name department')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Student.countDocuments(filter),
    ]);

    res.json({
      data: students,
      total,
      page: pageNum,
      totalPages: Math.max(Math.ceil(total / limitNum), 1),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', verifyJWT, async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('course').lean();
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const [attendance, results, fees] = await Promise.all([
      Attendance.find({ student: student._id }).sort({ date: -1 }).lean(),
      Result.find({ student: student._id }).populate('course', 'code name').sort({ semester: -1 }).lean(),
      Fee.find({ student: student._id }).sort({ semester: -1 }).lean(),
    ]);

    const totalClasses = attendance.length;
    const attendedClasses = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
    const attendanceRate = totalClasses > 0 ? Number(((attendedClasses / totalClasses) * 100).toFixed(1)) : 100;

    res.json({
      student,
      attendanceSummary: {
        totalClasses,
        attendedClasses,
        absentClasses: totalClasses - attendedClasses,
        attendanceRate,
        recentLogs: attendance.slice(0, 20),
      },
      results,
      fees,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.studentId) {
      const count = await Student.countDocuments();
      payload.studentId = `STU-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;
    }
    if (!payload.avatarColor) {
      payload.avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    }

    const created = await Student.create(payload);
    const populated = await Student.findById(created._id).populate('course', 'code name department');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('course', 'code name department');

    if (!updated) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', verifyJWT, requireRole('admin'), async (req, res, next) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Student not found' });
    }
    await Promise.all([
      Attendance.deleteMany({ student: deleted._id }),
      Result.deleteMany({ student: deleted._id }),
      Fee.deleteMany({ student: deleted._id }),
    ]);
    res.json({ message: 'Student and related records deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
