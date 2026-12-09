const express = require('express');
const Notice = require('../models/Notice');
const { verifyJWT, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const { category = '' } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (req.user.role === 'student') {
      filter.targetAudience = { $in: ['all', 'students'] };
    } else if (req.user.role === 'faculty') {
      filter.targetAudience = { $in: ['all', 'faculty'] };
    }

    const notices = await Notice.find(filter).sort({ pinned: -1, createdAt: -1 }).lean();
    res.json(notices);
  } catch (err) {
    next(err);
  }
});

router.post('/', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const { title, content, category, targetAudience, pinned } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    const notice = await Notice.create({
      title: title.trim(),
      content: content.trim(),
      category: category || 'General',
      targetAudience: targetAudience || 'all',
      pinned: Boolean(pinned),
      postedByName: req.user.name,
      postedBy: req.user._id,
    });
    res.status(201).json(notice);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/pin', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }
    notice.pinned = !notice.pinned;
    await notice.save();
    res.json(notice);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', verifyJWT, requireRole('admin', 'faculty'), async (req, res, next) => {
  try {
    const deleted = await Notice.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Notice not found' });
    }
    res.json({ message: 'Notice deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
