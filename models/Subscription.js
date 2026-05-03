const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
  memberId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Member', // This links the subscription to a specific member
    required: true 
  },
  planType: { 
    type: String, 
    enum: ['Monthly', 'Quarterly', 'Annual'], 
    required: true 
  },
  startDate: { 
    type: Date, 
    default: Date.now 
  },
  endDate: { 
    type: Date, 
    required: true // We will calculate this based on the planType
  },
  // ✅ This is the field name! We must use 'amountPaid' in the routes.
  amountPaid: { 
    type: Number, 
    required: true 
  },
  // ✅ Added status to track financial standing of this specific record
  status: { 
    type: String, 
    enum: ['Active', 'Expired'], 
    default: 'Active' 
  }
});

// ✅ THE FAIL-SAFE EXPORT:
// 1. We check if the model already exists to avoid "OverwriteModelError"
// 2. We force 'subscriptions' as the 3rd argument to stop the "Ghost Collection" issue.
module.exports = mongoose.models.Subscription || mongoose.model('Subscription', SubscriptionSchema, 'subscriptions');