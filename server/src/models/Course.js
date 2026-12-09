const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    credits: { type: Number, default: 3, min: 1, max: 10 },
    semester: { type: Number, default: 1, min: 1, max: 12 },
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    durationYears: { type: Number, default: 4, min: 1, max: 6 },
    annualFee: { type: Number, default: 4500, min: 0 },
    description: { type: String, default: '' },
    subjects: [subjectSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
