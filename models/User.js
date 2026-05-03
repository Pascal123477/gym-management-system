const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  // ✅ Added email: required for password reset links
  email: { type: String, required: true, unique: true }, 
  
  // ✅ NEW: Added phone field with unique constraint to refuse duplicates
  phone: { type: String, required: true, unique: true },

  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'receptionist'], default: 'receptionist' },

  // ✅ Added these for the Forgot Password logic
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date }
});

// We removed the .pre('save') block from here because 
// we are already hashing the password in authRoutes.js!

module.exports = mongoose.model('User', UserSchema);