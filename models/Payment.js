const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  memberId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Member', 
    required: true 
  },
  subscriptionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Subscription', 
    required: true 
  },
  amount: { 
    type: Number, 
    required: true 
  },
  paymentMethod: { 
    type: String, 
    enum: ['Cash', 'Card', 'Mobile Money', 'Bank Transfer'], 
    default: 'Cash' 
  },
  transactionDate: { 
    type: Date, 
    default: Date.now 
  },
  receiptNumber: {
    type: String,
    unique: true,
    default: () => `REC-${Math.floor(100000 + Math.random() * 900000)}` // Generates a random receipt ID
  }
});

module.exports = mongoose.model('Payment', PaymentSchema);