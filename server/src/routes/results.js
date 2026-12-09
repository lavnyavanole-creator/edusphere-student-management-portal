const express = require('express');
const Result = require('../models/Result');
const Student = require('../models/Student');
const { verifyJWT, requireRole } = require('../middleware/auth');
const { summarizeMarks } = require('../utils/grades');

const router = express.Router();

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const { student = '', course = '', semester = '', examType = '' } = req.query;
    const filter = {};
    if (student) filter.student = student;
    if (course) filter.course = course;
    if (semester) filter.semester = Number(semester);
    if (examType) filter.examType = examType;

    if (req.user.role === 'student' && req.user.studentRef) {
      filter.student = req.user.studentRef;
    }

    const results = await Result.find(filter)
      .populate('student', 'studentId firstName lastName year')
      .populate('course', 'code name')
      .sort({ createdAt: -1 })
      .lean();

    res.json(results);
  } catch (err) {
    next(err);
  }
});

router.post('/', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const { studentId, semester, examType, examDate, marks, remarks } = req.body;
    if (!studentId || !semester || !Array.isArray(marks) || !marks.length) {
      return res.status(400).json({ message: 'Student, semester, and at least one subject mark are required' });
    }
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const summary = summarizeMarks(marks);
    const created = await Result.create({
      student: student._id,
      course: student.course,
      semester: Number(semester),
      examType: examType || 'Final',
      examDate: examDate || new Date().toISOString().slice(0, 10),
      marks: summary.marks,
      percentage: summary.percentage,
      gpa: summary.gpa,
      remarks: remarks || '',
    });

    const populated = await Result.findById(created._id)
      .populate('student', 'studentId firstName lastName year')
      .populate('course', 'code name');

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const deleted = await Result.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Result not found' });
    }
    res.json({ message: 'Result deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
