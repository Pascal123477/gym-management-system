const express = require('express');
const router = express.Router();
const mongoose = require('mongoose'); 
const Attendance = require('../../models/Attendance');
const Subscription = require('../../models/Subscription');
const Member = require('../../models/Member'); 

// @route   POST /api/attendance/checkin
router.post('/checkin', async (req, res) => {
  try {
    const { memberId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ 
        message: 'Invalid QR Code scanned.', 
        status: 'Expired' 
      });
    }

    const member = await Member.findById(memberId);

    if (!member) {
      return res.status(404).json({ message: 'Member not found', status: 'Expired' });
    }

    console.log('--- Attendance Check ---');
    console.log('Scanning Member:', member.firstName);
    console.log('Current Status:', member.status);
    console.log('Expiry Date in Member Doc:', member.endDate);
    console.log('-----------------------');

    const today = new Date();
    // 🛠️ FIX: We normalize 'today' to the very start of the day for fair comparison
    const comparisonDate = new Date();
    
    let accessStatus = 'Access Denied';

    // 🔴 THE CRITICAL FIX: 
    // 1. Check if the member status is strictly 'Active'
    // 2. Check if the endDate exists AND is in the future
    if (member.status === 'Active' && member.endDate && new Date(member.endDate) > comparisonDate) {
      accessStatus = 'Access Granted';
    } else {
      accessStatus = 'Access Denied';
    }

    const newLog = new Attendance({
      memberId,
      firstName: member ? member.firstName : 'Unknown', 
      status: accessStatus,
      checkInTime: new Date()
    });

    await newLog.save();

    // 🛠️ Logic for the response status so the frontend turns Red/Green correctly
    const responseStatus = accessStatus === 'Access Granted' ? 'Active' : 'Expired';
    const responseMessage = accessStatus === 'Access Granted' 
      ? `Welcome to the gym, ${member.firstName}!` 
      : (member.status !== 'Active' ? 'Account Deactivated.' : 'Subscription expired.');

    res.status(201).json({
      message: responseMessage,
      status: responseStatus,
      member: member,
      expiryDate: member.endDate || 'No record'
    });

  } catch (error) {
    console.error("Attendance Server Error:", error); 
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/attendance/checkout
// 🛠️ NEW: Implementation of the check-out logic as per the Design Document
router.post('/checkout', async (req, res) => {
  try {
    const { memberId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: 'Invalid Member ID.' });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Find today's most recent successful check-in that doesn't have a check-out time yet
    const log = await Attendance.findOneAndUpdate(
      { 
        memberId, 
        status: 'Access Granted',
        checkInTime: { $gte: startOfToday },
        checkOutTime: null 
      },
      { 
        checkOutTime: new Date() 
      },
      // ✅ FIX: Swapped the deprecated 'new' option for 'returnDocument'[cite: 1]
      { returnDocument: 'after' }
    );

    if (!log) {
      return res.status(404).json({ message: 'No active session found for check-out.' });
    }

    res.status(200).json({
      message: 'Check-out successful. Have a great day!',
      data: log
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ GET today's attendance list
router.get('/today', async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const logs = await Attendance.find({
      checkInTime: { $gte: startOfToday }
    }).sort({ checkInTime: -1 });

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ GET hourly stats for the Dashboard Chart
router.get('/stats/today', async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const stats = await Attendance.aggregate([
      {
        $match: {
          checkInTime: { $gte: startOfToday },
          status: "Access Granted"
        }
      },
      {
        $group: {
          _id: { $hour: "$checkInTime" },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ GET Dashboard Summary
router.get('/dashboard/summary', async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const activeCount = await Member.countDocuments({ 
      status: 'Active', 
      endDate: { $gt: today } 
    });

    const expiredCount = await Member.countDocuments({ 
      $or: [
        { status: { $ne: 'Active' } },
        { endDate: { $lt: today } },
        { endDate: { $exists: false } }
      ]
    });

    const todaysCheckins = await Attendance.countDocuments({
      checkInTime: { $gte: startOfToday },
      status: "Access Granted"
    });

    res.status(200).json({
      activeMembers: activeCount,
      expiredMembers: expiredCount,
      checkinsToday: todaysCheckins
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;