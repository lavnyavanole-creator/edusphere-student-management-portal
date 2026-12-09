const mongoose = require('mongoose');

const subjectMarkSchema = new mongoose.Schema(
  {
    subjectCode: { type: String, required: true, trim: true, uppercase: true },
    subjectName: { type: String, required: true, trim: true },
    score: { type: Number, required: true, min: 0 },
    maxScore: { type: Number, default: 100, min: 1 },
    grade: { type: String, default: 'A' },
    gradePoint: { type: Number, default: 4.0 },
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    examType: { type: String, enum: ['Midterm', 'Final', 'Practical'], default: 'Final' },
    examDate: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    marks: { type: [subjectMarkSchema], default: [] },
    percentage: { type: Number, default: 0 },
    gpa: { type: Number, default: 0 },
    remarks: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Result', resultSchema);
