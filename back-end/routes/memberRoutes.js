const express = require('express');
const router = express.Router();
const Member = require('../../models/Member');
const mongoose = require('mongoose');

// 1. ROUTE: Get member counts for Dashboard
router.get('/count', async (req, res) => {
  try {
    const totalCount = await Member.countDocuments();
    const activeCount = await Member.countDocuments({ status: 'Active' });

    res.json({ 
      total: totalCount, 
      active: activeCount 
    });
  } catch (error) {
    res.status(500).json({ total: 0, active: 0, error: error.message });
  }
});

// 2. ROUTE: Register a new member
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, phone, email, status, price, registrationFee } = req.body;

    let existingMember = await Member.findOne({ phone });
    if (existingMember) {
      return res.status(400).json({ message: "A member with this phone number already exists." });
    }

    const money = Number(registrationFee || price || 0);

    const newMember = new Member({ 
      firstName, 
      lastName, 
      phone, 
      email,
      registrationFee: money,
      amountPaid: money,
      price: money, 
      status: status || 'Active',
      dateJoined: new Date(),
      endDate: null 
    });
    
    await newMember.save();

    res.status(201).json({ message: "Member registered successfully!", member: newMember });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. ROUTE: Get all members (The Professional Lookup Fix)
router.get('/', async (req, res) => {
  try {
    const reRegThreshold = new Date();
    reRegThreshold.setMonth(reRegThreshold.getMonth() - 6); 

    const currentDb = mongoose.connection.name || "Connection Not Ready";

    const collections = await mongoose.connection.db.listCollections().toArray();
    const colNames = collections.map(c => c.name);
    const targetCol = colNames.find(n => n.toLowerCase() === 'subscriptions') || 'subscriptions';

    const members = await Member.aggregate([
      {
        $addFields: {
          memberIdStr: { $toString: "$_id" }, 
          memberIdObj: { $toObjectId: "$_id" } 
        }
      },
      {
        $lookup: {
          from: targetCol,
          let: { mIdStr: "$memberIdStr", mIdObj: "$memberIdObj" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $or: [
                    { $eq: ["$memberId", "$$mIdStr"] },
                    { $eq: ["$memberId", "$$mIdObj"] }
                  ]
                }
              }
            }
          ],
          as: 'subHistory'
        }
      },
      {
        $addFields: {
          latestSub: { $arrayElemAt: [{ $reverseArray: "$subHistory" }, 0] },
          subCount: { $size: "$subHistory" }
        }
      },
      {
        $addFields: {
          needsReRegistration: {
            $cond: {
              if: { $gt: ["$subCount", 0] },
              then: { $lt: ["$latestSub.endDate", reRegThreshold] },
              else: { $lt: ["$dateJoined", reRegThreshold] }
            }
          }
        }
      },
      {
        $project: {
          firstName: 1,
          lastName: 1,
          phone: 1,
          email: 1,
          status: 1,
          needsReRegistration: 1,
          updatedAt: 1,
          createdAt: 1,
          planType: { 
            $ifNull: ["$latestSub.planType", { $ifNull: ["$planType", "N/A"] }] 
          },
          // ✅ FIXED: Checks lookup history first, then falls back to Member's own endDate
          endDate: { 
            $ifNull: ["$latestSub.endDate", { $ifNull: ["$endDate", null] }] 
          }, 
          registrationFee: { 
            $ifNull: ["$registrationFee", { $ifNull: ["$price", 0] }] 
          }, 
          subPrice: { 
            $ifNull: ["$latestSub.amountPaid", { $ifNull: ["$subPrice", 0] }] 
          }
        }
      }
    ]);
    
    console.log(`--- 🛠️ PRO SYSTEM CHECK ---`);
    console.log(`Current DB: ${currentDb}`);
    console.log(`Collection Used: ${targetCol}`);
    const actualCount = await mongoose.connection.db.collection(targetCol).countDocuments();
    console.log(`Actual Docs in DB: ${actualCount}`);

    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. ROUTE: Update member status
router.patch('/:id', async (req, res) => {
  try {
    const memberId = req.params.id.trim();
    const updatedMember = await Member.findByIdAndUpdate(
      memberId, 
      { status: req.body.status }, 
      { returnDocument: 'after' } 
    );

    if (!updatedMember) return res.status(404).json({ message: "Member not found" });
    res.json(updatedMember);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. ROUTE: Delete a member permanently
router.delete('/:id', async (req, res) => {
  try {
    const memberId = req.params.id.trim();
    const deletedMember = await Member.findByIdAndDelete(memberId);
    if (!deletedMember) return res.status(404).json({ message: "Member not found" });
    res.json({ message: "Member deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. ROUTE: Update member details
router.put('/:id', async (req, res) => {
  try {
    const memberId = req.params.id.trim();
    const updatedMember = await Member.findByIdAndUpdate(
      memberId,
      req.body,
      { returnDocument: 'after', runValidators: true } 
    );
    if (!updatedMember) return res.status(404).json({ message: "Member not found" });
    res.json(updatedMember);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;