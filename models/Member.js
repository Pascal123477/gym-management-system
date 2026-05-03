const mongoose = require('mongoose');

// The Schema defines the structure of the data
const MemberSchema = new mongoose.Schema({
  firstName: { 
    type: String, 
    required: true,
    trim: true 
  },
  lastName: { 
    type: String, 
    required: true,
    trim: true 
  },
  phone: { 
    type: String, 
    required: true, 
    unique: true // ⚠️ This is likely why it won't save if the number exists!
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  // ✅ Added fields to match your Financial Reports and Receipts
  price: {
    type: Number,
    default: 0
  },
  registrationFee: {
    type: Number,
    default: 0
  },
  subPrice: {
    type: Number,
    default: 0
  },
  amountPaid: {
    type: Number,
    default: 0
  },
  planType: {
    type: String,
    default: 'Monthly'
  },
  // ✅ Added fields for subscription tracking
  endDate: {
    type: Date,
    default: null // ✅ Ensure this is null until a subscription is added
  },
  status: { 
    type: String, 
    enum: ['Active', 'Expired', 'Inactive'], 
    // 🛠️ Removed default: 'Active' to prevent it from overriding your Pending logic
  },
  dateJoined: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  timestamps: true,
  // ✅ ADDED THIS: This ensures that when you call res.json(member), 
  // all fields (even if 0) are included in the output for the frontend
  toJSON: { getters: true, virtuals: true },
  toObject: { getters: true, virtuals: true }
}); 

// Export the model so the rest of the app can use it
module.exports = mongoose.model('Member', MemberSchema);