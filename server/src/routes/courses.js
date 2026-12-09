const express = require('express');
const Course = require('../models/Course');
const Student = require('../models/Student');
const { verifyJWT, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const [courses, counts] = await Promise.all([
      Course.find().sort({ code: 1 }).lean(),
      Student.aggregate([{ $group: { _id: '$course', enrolledCount: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.enrolledCount]));
    const enriched = courses.map((course) => ({
      ...course,
      enrolledCount: countMap.get(String(course._id)) || 0,
    }));
    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

router.post('/', verifyJWT, requireRole('admin'), async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({ ...course.toObject(), enrolledCount: 0 });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', verifyJWT, requireRole('admin'), async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json(course);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', verifyJWT, requireRole('admin'), async (req, res, next) => {
  try {
    const enrolled = await Student.countDocuments({ course: req.params.id });
    if (enrolled > 0) {
      return res.status(400).json({ message: 'Cannot delete a course with enrolled students' });
    }
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json({ message: 'Course deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
