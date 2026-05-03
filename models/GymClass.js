const mongoose = require('mongoose');

const GymClassSchema = new mongoose.Schema({
  className: { type: String, required: true },
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'Trainer', required: true },
  schedule: { type: String, required: true }, 
  capacity: { type: Number, default: 20 },
  enrolledMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }]
}, { timestamps: true });

module.exports = mongoose.model('GymClass', GymClassSchema);