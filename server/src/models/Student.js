const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    dob: { type: String, default: '' },
    gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer not to say'], default: 'Other' },
    bloodGroup: { type: String, default: 'O+' },
    address: { type: String, default: '' },
    guardian: {
      name: { type: String, default: '' },
      relation: { type: String, default: 'Parent' },
      phone: { type: String, default: '' },
    },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    year: { type: Number, required: true, min: 1, max: 6 },
    semester: { type: Number, default: 1, min: 1, max: 12 },
    status: {
      type: String,
      enum: ['active', 'on_leave', 'graduated', 'suspended'],
      default: 'active',
    },
    admissionDate: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    mentorName: { type: String, default: '' },
    avatarColor: { type: String, default: '#4f46e5' },
  },
  { timestamps: true }
);

studentSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});

studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);
