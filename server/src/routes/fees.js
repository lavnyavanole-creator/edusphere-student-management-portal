const express = require('express');
const Fee = require('../models/Fee');
const { verifyJWT, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const { student = '', status = '' } = req.query;
    const filter = {};
    if (student) filter.student = student;
    if (status) filter.status = status;

    if (req.user.role === 'student' && req.user.studentRef) {
      filter.student = req.user.studentRef;
    }

    const fees = await Fee.find(filter)
      .populate({
        path: 'student',
        select: 'studentId firstName lastName email course',
        populate: { path: 'course', select: 'code name' },
      })
      .sort({ createdAt: -1 })
      .lean();

    res.json(fees);
  } catch (err) {
    next(err);
  }
});

router.post('/', verifyJWT, requireRole('admin'), async (req, res, next) => {
  try {
    const { studentId, semester, title, amountDue, dueDate } = req.body;
    if (!studentId || !semester || !title || !amountDue || !dueDate) {
      return res.status(400).json({ message: 'All fee invoice fields are required' });
    }
    const fee = await Fee.create({
      student: studentId,
      semester: Number(semester),
      title,
      amountDue: Number(amountDue),
      amountPaid: 0,
      dueDate,
      status: 'pending',
    });

    const populated = await Fee.findById(fee._id).populate({
      path: 'student',
      select: 'studentId firstName lastName email course',
      populate: { path: 'course', select: 'code name' },
    });

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/pay', verifyJWT, async (req, res, next) => {
  try {
    const fee = await Fee.findById(req.params.id);
    if (!fee) {
      return res.status(404).json({ message: 'Fee invoice not found' });
    }
    const isAdmin = req.user.role === 'admin';
    const isOwner = req.user.studentRef && String(req.user.studentRef) === String(fee.student);
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to pay this invoice' });
    }

    const remaining = Math.max(fee.amountDue - fee.amountPaid, 0);
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0 || amount > remaining) {
      return res.status(400).json({ message: `Payment amount must be between 1 and ${remaining}` });
    }

    const receiptNo = `RCPT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    fee.transactions.push({
      amount,
      date: new Date().toISOString().slice(0, 10),
      method: req.body.method || 'Bank Transfer',
      receiptNo,
      note: req.body.note || 'Portal payment',
    });
    fee.amountPaid += amount;
    fee.status = fee.amountPaid >= fee.amountDue ? 'paid' : 'partial';
    await fee.save();

    const populated = await Fee.findById(fee._id).populate({
      path: 'student',
      select: 'studentId firstName lastName email course',
      populate: { path: 'course', select: 'code name' },
    });

    res.json(populated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
