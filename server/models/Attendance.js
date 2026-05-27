const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true,
    trim: true
  },
  attended: {
    type: Number,
    default: 0,
    min: 0
  },
  total: {
    type: Number,
    default: 0,
    min: 0
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Attendance', AttendanceSchema);
