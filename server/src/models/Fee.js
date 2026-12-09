const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    method: { type: String, enum: ['Card', 'Bank Transfer', 'UPI', 'Cash'], default: 'Bank Transfer' },
    receiptNo: { type: String, required: true },
    note: { type: String, default: '' },
  },
  { _id: true }
);

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    title: { type: String, required: true, trim: true },
    amountDue: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    dueDate: { type: String, required: true },
    status: {
      type: String,
      enum: ['paid', 'partial', 'pending', 'overdue'],
      default: 'pending',
    },
    transactions: { type: [transactionSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Fee', feeSchema);
