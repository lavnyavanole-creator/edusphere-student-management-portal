const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Academic', 'Exam', 'Event', 'General', 'Urgent'],
      default: 'General',
    },
    targetAudience: {
      type: String,
      enum: ['all', 'students', 'faculty'],
      default: 'all',
    },
    pinned: { type: Boolean, default: false },
    postedByName: { type: String, default: 'Administration' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notice', noticeSchema);
