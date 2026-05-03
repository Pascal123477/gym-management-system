const express = require('express');
const router = express.Router();
const mongoose = require('mongoose'); 
const Subscription = require('../../models/Subscription');
const Member = require('../../models/Member'); 

// @route   POST /api/subscriptions/add
// @desc    Add a subscription and calculate expiry date
router.post('/add', async (req, res) => { // ✅ Added 'async' back here
  try {
    const { memberId, planType, amountPaid } = req.body;

    // 🛠️ DEBUG LOG: Check which database we are actually talking to
    console.log('--- 🚀 STARTING SUBSCRIPTION PROCESS ---');
    console.log('Target Member ID:', memberId);
    console.log('DB Name:', mongoose.connection.name);

    // 1. Logic to calculate the End Date
    let startDate = new Date();
    let endDate = new Date();

    if (planType === 'Monthly') {
      endDate.setDate(startDate.getDate() + 30);
    } else if (planType === 'Quarterly') {
      endDate.setDate(startDate.getDate() + 90);
    } else if (planType === 'Annual') {
      endDate.setDate(startDate.getDate() + 365);
    }

    // 2. Create the subscription record
    const newSubscription = new Subscription({
      memberId: new mongoose.Types.ObjectId(memberId.trim()), 
      planType,
      startDate,
      endDate,
      amountPaid,
      status: 'Active' 
    });

    // 3. Save with Truth Check
    const savedSub = await newSubscription.save(); // ✅ Syntax error fixed
    
    console.log('--- 🔎 THE TRUTH CHECK ---');
    console.log('1. Connection State:', mongoose.connection.readyState); 
    console.log('2. Database Name:', mongoose.connection.name); 
    console.log('3. Saved to Collection:', savedSub.constructor.collection.name);
    
    // Check real-time count in the database
    const realCount = await mongoose.connection.db.collection(savedSub.constructor.collection.name).countDocuments();
    console.log('4. Real Docs in this collection:', realCount);
    console.log('-------------------------');

    // 4. UPDATE MEMBER STATUS
    const updatedMember = await Member.findByIdAndUpdate(
      memberId.trim(), 
      { status: 'Active' }, 
      { new: true }
    );
    
    if (updatedMember) {
      console.log('✅ Member Status Updated:', updatedMember.status);
    } else {
      console.log('⚠️ Warning: Member ID not found in gymDB');
    }

    res.status(201).json({
      message: 'Subscription added successfully',
      subscription: savedSub
    });

  } catch (error) {
    console.log("❌ CRITICAL ERROR IN SUBSCRIPTION ROUTE:");
    console.error("General Error:", error.message);
    
    res.status(500).json({ 
      error: "Failed to save subscription", 
      details: error.message 
    });
  }
});

module.exports = router;