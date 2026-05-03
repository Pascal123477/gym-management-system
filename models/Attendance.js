const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  memberId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Member', 
    required: true 
  },
  checkInTime: { 
    type: Date, 
    default: Date.now 
  },
  // ADDED: Field to track when the member leaves the gym
  checkOutTime: { 
    type: Date, 
    default: null 
  },
  status: { 
    type: String, 
    enum: ['Access Granted', 'Access Denied'], 
    required: true 
  }
});

module.exports = mongoose.model('Attendance', AttendanceSchema);