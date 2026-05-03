const express = require('express');
const router = express.Router();
const Payment = require('../../models/Payment');
const Attendance = require('../../models/Attendance');
const Member = require('../../models/Member');

// @route   GET /api/reports/dashboard
// @desc    Get total revenue, total members, and total check-ins
router.get('/dashboard', async (req, res) => {
  try {
    // 1. Calculate Total Revenue from Payments collection
    const payments = await Payment.find();
    const paymentRevenueFromCollection = payments.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

    // 2. Get all Members to calculate revenue stored in Member objects
    const members = await Member.find();
    
    // 🛠️ DEBUGGING: Checking subscription values specifically
    const totalSubFound = members.reduce((acc, curr) => acc + (Number(curr.subPrice) || 0), 0);
    console.log(`--- FINANCIAL AUDIT ---`);
    console.log(`Members Count: ${members.length}`);
    console.log(`Total Subscriptions Found: ${totalSubFound}`);
    console.log('-----------------------');

    // ✅ FIX: Calculate Registration Revenue (Using registrationFee)
    const registrationRevenue = members.reduce((acc, curr) => {
      const fee = curr.registrationFee || curr.price || 0;
      return acc + Number(fee);
    }, 0);

    // ✅ FIX: Calculate Subscription/Payment Revenue (Using subPrice from Member data)
    const membershipSubRevenue = members.reduce((acc, curr) => {
      const sub = curr.subPrice || 0;
      return acc + Number(sub);
    }, 0);

    // Total Payment Revenue is the sum of separate payment records + member subscription prices
    const totalPaymentRevenue = paymentRevenueFromCollection + membershipSubRevenue;

    // 3. Count Total Members
    const totalMembers = await Member.countDocuments();

    // 4. Count Total Successful Check-ins
    const totalCheckIns = await Attendance.countDocuments({ status: 'Access Granted' });

    // ✅ NEW: ANALYTICS - Hourly Attendance Heatmap
    // This groups check-ins by hour so the admin can see peak times
    const hourlyStats = await Attendance.aggregate([
      { $match: { status: 'Access Granted' } },
      {
        $group: {
          _id: { $hour: "$checkInTime" },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json({
      totalRevenue: totalPaymentRevenue + registrationRevenue,
      registrationRevenue,
      paymentRevenue: totalPaymentRevenue, 
      totalMembers,
      totalCheckIns,
      hourlyAttendance: hourlyStats, // Added for the analytics chart
      currency: "ZMW" 
    });

  } catch (error) {
    console.error('Report Dashboard Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;